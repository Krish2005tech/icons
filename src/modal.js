import {
  fetchSvg, transformSvg, exportAsset, makeFaviconPack, downloadBlob, rasterize, svgDataUrl, RASTER_SIZES,
} from './convert.js';

const FORMATS = [['svg', 'SVG'], ['png', 'PNG'], ['ico', 'ICO'], ['webp', 'WebP'], ['jpg', 'JPG']];
const MODES = [['original', 'Original'], ['bw', 'Black & White'], ['grayscale', 'Grayscale'], ['invert', 'Invert'], ['mono', 'Monochrome']];
const BGS = [['transparent', 'Transparent'], ['#ffffff', 'White'], ['#000000', 'Black'], ['custom', 'Custom']];
const CAT_LABEL = { ui: 'UI icon', 'app-icon': 'App icon', favicon: 'Favicon', illustration: 'Illustration', mark: 'Mark / logo' };

const opts = { format: 'png', size: 512, mode: 'original', mono: '#4f46e5', bgChoice: 'transparent', bgCustom: '#fde68a' };
const root = document.getElementById('modal');
let current = null, ctx = null, previewUrl = null, lastFocus = null, renderToken = 0;

const seg = (name, list, val) => `<div class="seg" data-name="${name}" role="radiogroup">${list.map(([v, l]) =>
  `<button type="button" role="radio" data-v="${v}" aria-checked="${String(v) === String(val)}" class="${String(v) === String(val) ? 'on' : ''}">${l}</button>`).join('')}</div>`;

root.innerHTML = `
  <div class="backdrop" data-close></div>
  <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="mTitle" tabindex="-1">
    <button class="icon-btn close" data-close aria-label="Close (Esc)" title="Close (Esc)">✕</button>
    <div class="stage">
      <button class="nav prev" data-nav="-1" aria-label="Previous asset (←)" title="Previous (←)">‹</button>
      <div class="preview checker"><img id="mPreview" alt=""></div>
      <button class="nav next" data-nav="1" aria-label="Next asset (→)" title="Next (→)">›</button>
      <div class="pos" id="mPos"></div>
    </div>
    <div class="side">
      <h2 id="mTitle"></h2>
      <p class="meta" id="mMeta"></p>
      <div class="tags" id="mTags"></div>
      <div class="field"><span class="flabel">Format</span><div id="fFormat"></div></div>
      <div class="field" id="sizeField"><span class="flabel">Size <small id="sizeNote"></small></span><div id="fSize"></div></div>
      <div class="field"><span class="flabel">Colour</span><div class="row"><div id="fMode"></div><input type="color" id="monoColor" aria-label="Monochrome colour" title="Monochrome colour"></div></div>
      <div class="field"><span class="flabel">Background</span><div class="row"><div id="fBg"></div><input type="color" id="bgColor" aria-label="Custom background colour" title="Custom background colour"></div></div>
      <div class="actual" id="actualWrap"><span class="flabel">Actual size</span><div class="checker small"><img id="mActual" alt="Actual size preview"></div><small id="actualNote"></small></div>
      <div class="actions">
        <button class="btn primary" id="dlBtn">Download</button>
        <button class="btn" id="copyBtn">Copy SVG code</button>
        <button class="btn" id="packBtn" title="favicon.ico, PNGs at 16/32/180/192/512, site.webmanifest and the HTML snippet">Download favicon pack</button>
      </div>
      <p class="err" id="mErr" hidden></p>
    </div>
  </div>`;

const q = (id) => root.querySelector(`#${id}`);
const bgValue = () => (opts.bgChoice === 'custom' ? opts.bgCustom : opts.bgChoice);

function renderControls() {
  q('fFormat').innerHTML = seg('format', FORMATS, opts.format);
  q('fSize').innerHTML = seg('size', RASTER_SIZES.map((s) => [s, s]), opts.size);
  q('fMode').innerHTML = seg('mode', MODES, opts.mode);
  q('fBg').innerHTML = seg('bg', BGS, opts.bgChoice);
  q('monoColor').value = opts.mono;
  q('monoColor').disabled = opts.mode !== 'mono';
  q('bgColor').value = opts.bgCustom;
  q('bgColor').disabled = opts.bgChoice !== 'custom';
  const raster = !['svg', 'ico'].includes(opts.format);
  q('sizeField').classList.toggle('disabled', !raster);
  q('sizeNote').textContent = opts.format === 'svg' ? '(vector — any size)' : opts.format === 'ico' ? '(contains 16, 32, 48, 256)' : '';
  q('actualWrap').hidden = !raster;
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { t.hidden = true; }, 1800);
}

function showError(e) {
  const el = q('mErr');
  el.textContent = e ? `Error: ${e.message || e}` : '';
  el.hidden = !e;
}

const exportOpts = () => ({ format: opts.format, size: opts.size, mode: opts.mode, mono: opts.mono, bg: bgValue() });

async function renderPreview() {
  const token = ++renderToken;
  try {
    const text = await fetchSvg(current);
    if (token !== renderToken) return;
    const t = transformSvg(text, exportOpts());
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = svgDataUrl(t.svg);
    const pv = q('mPreview');
    pv.onload = () => root.querySelector('.preview').classList.remove('skeleton');
    pv.src = previewUrl;
    q('mMeta').textContent = `${CAT_LABEL[current.category]} · ${t.width}×${t.height} viewBox · ${(new Blob([text]).size / 1024).toFixed(1)} KB`;
    if (!['svg', 'ico'].includes(opts.format)) {
      const canvas = await rasterize(t, opts.size, { fill: opts.format === 'jpg' && bgValue() === 'transparent' ? '#fff' : undefined });
      if (token !== renderToken) return;
      const img = q('mActual');
      img.src = canvas.toDataURL();
      const shown = Math.min(canvas.width, 128);
      img.style.width = `${shown}px`;
      img.style.imageRendering = canvas.width <= 64 ? 'pixelated' : 'auto';
      q('actualNote').textContent = `${canvas.width}×${canvas.height}px${canvas.width > 128 ? ' (scaled to fit)' : ''}`;
    }
    showError(null);
  } catch (e) { showError(e); }
}

function fileBase() {
  const suffix = opts.mode === 'original' ? '' : `-${opts.mode}`;
  return `${current.id}${suffix}`;
}

async function withBusy(btn, fn) {
  btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = 'Working…';
  try { await fn(); showError(null); } catch (e) { showError(e); } finally { btn.disabled = false; btn.textContent = label; }
}

root.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) return closeModal();
  const nav = e.target.closest('[data-nav]');
  if (nav) return ctx.onNav(+nav.dataset.nav);
  const tag = e.target.closest('[data-tag]');
  if (tag) return ctx.onTag(tag.dataset.tag);
  const b = e.target.closest('.seg button');
  if (b) {
    const name = b.parentElement.dataset.name, v = b.dataset.v;
    if (name === 'format') opts.format = v;
    if (name === 'size') opts.size = +v;
    if (name === 'mode') opts.mode = v;
    if (name === 'bg') opts.bgChoice = v;
    renderControls();
    renderPreview();
  }
});
q('monoColor').addEventListener('input', (e) => { opts.mono = e.target.value; renderPreview(); });
q('bgColor').addEventListener('input', (e) => { opts.bgCustom = e.target.value; renderPreview(); });

q('dlBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const text = await fetchSvg(current);
  const { blob, ext } = await exportAsset(text, exportOpts());
  const sized = ['svg', 'ico'].includes(ext) ? '' : `-${opts.size}`;
  downloadBlob(blob, `${fileBase()}${sized}.${ext}`);
}));
q('copyBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const { svg } = transformSvg(await fetchSvg(current), exportOpts());
  try { await navigator.clipboard.writeText(svg); } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: svg });
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  toast('SVG code copied');
}));
q('packBtn').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
  const blob = await makeFaviconPack(await fetchSvg(current), exportOpts(), current.name);
  downloadBlob(blob, `${fileBase()}-favicon-pack.zip`);
}));

document.addEventListener('keydown', (e) => {
  if (root.hidden) return;
  if (e.key === 'Escape') { e.preventDefault(); closeModal(); }
  else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.type !== 'color') {
    e.preventDefault();
    ctx.onNav(e.key === 'ArrowRight' ? 1 : -1);
  }
});

export function openModal(item, context) {
  if (root.hidden) lastFocus = document.activeElement;
  current = item;
  ctx = context;
  q('mTitle').textContent = item.name;
  q('mPos').textContent = `${context.index + 1} / ${context.total}`;
  q('mTags').innerHTML = item.tags.map((t) => `<button class="chip" data-tag="${t}" title="Search “${t}”">#${t}</button>`).join('');
  q('mPreview').alt = item.name;
  const preview = root.querySelector('.preview');
  preview.classList.toggle('wide', item.category === 'illustration');
  if (item.id !== preview.dataset.id) { preview.dataset.id = item.id; preview.classList.add('skeleton'); q('mPreview').removeAttribute('src'); }
  root.dataset.cat = item.category;
  renderControls();
  renderPreview();
  if (root.hidden) {
    root.hidden = false;
    document.body.classList.add('noscroll');
    root.querySelector('.dialog').focus();
  }
}

export function closeModal() {
  if (root.hidden) return;
  root.hidden = true;
  document.body.classList.remove('noscroll');
  if (lastFocus) lastFocus.focus();
}

export const isModalOpen = () => !root.hidden;
