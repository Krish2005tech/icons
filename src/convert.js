// Client-side conversion: colour modes, rasterising, ICO encoding and favicon packs.
import JSZip from 'jszip';

export { JSZip };

export const COLOR_MODES = ['original', 'bw', 'grayscale', 'invert', 'mono'];
export const RASTER_SIZES = [16, 32, 64, 128, 256, 512, 1024];
export const ICO_SIZES = [16, 32, 48, 256];

const svgCache = new Map();
export async function fetchSvg(item) {
  if (!svgCache.has(item.id)) svgCache.set(item.id, fetch(item.file).then((r) => {
    if (!r.ok) throw new Error(`Failed to load ${item.file}`);
    return r.text();
  }));
  return svgCache.get(item.id);
}

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => +(v / 255).toFixed(4));
};

const LUMA = '0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0';

// SVG filter primitives for each colour mode. Everything uses sRGB maths so
// thresholds and tints match what the user sees.
function filterMarkup(mode, mono) {
  switch (mode) {
    case 'grayscale':
      return `<feColorMatrix type="saturate" values="0"/>`;
    case 'bw':
      // luminance, then hard threshold at 50% -> pure black or pure white
      return `<feColorMatrix type="matrix" values="${LUMA}"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/></feComponentTransfer>`;
    case 'invert':
      return `<feComponentTransfer><feFuncR type="table" tableValues="1 0"/><feFuncG type="table" tableValues="1 0"/><feFuncB type="table" tableValues="1 0"/></feComponentTransfer>`;
    case 'mono': {
      // luminance mapped onto a single hue: black -> chosen colour, white stays white
      const [r, g, b] = hexToRgb(mono || '#4f46e5');
      return `<feColorMatrix type="matrix" values="${LUMA}"/><feComponentTransfer><feFuncR type="table" tableValues="${r} 1"/><feFuncG type="table" tableValues="${g} 1"/><feFuncB type="table" tableValues="${b} 1"/></feComponentTransfer>`;
    }
    default:
      return '';
  }
}

const SVGNS = 'http://www.w3.org/2000/svg';

/** Returns { svg, width, height } with the colour mode and background baked in. */
export function transformSvg(text, { mode = 'original', mono, bg = 'transparent' } = {}) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = doc.documentElement;
  const vb = (svg.getAttribute('viewBox') || '0 0 24 24').split(/[\s,]+/).map(Number);
  const [vx, vy, vw, vh] = vb;
  if (mode !== 'original') {
    const defs = doc.createElementNS(SVGNS, 'defs');
    defs.innerHTML = `<filter xmlns="${SVGNS}" id="gv-color" filterUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}" color-interpolation-filters="sRGB">${filterMarkup(mode, mono)}</filter>`;
    const g = doc.createElementNS(SVGNS, 'g');
    g.setAttribute('filter', 'url(#gv-color)');
    while (svg.firstChild) g.appendChild(svg.firstChild);
    svg.appendChild(defs);
    svg.appendChild(g);
  }
  if (bg && bg !== 'transparent') {
    const rect = doc.createElementNS(SVGNS, 'rect');
    for (const [k, v] of Object.entries({ x: vx, y: vy, width: vw, height: vh, fill: bg })) rect.setAttribute(k, v);
    svg.insertBefore(rect, svg.firstChild);
  }
  return { svg: new XMLSerializer().serializeToString(svg), width: vw, height: vh };
}

/** Object URL for an SVG string (caller revokes it). */
export function svgDataUrl(svgText) {
  return URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
}

async function loadImage(svgText, w, h) {
  // Re-declare intrinsic size so the browser rasterises the vector at full resolution.
  const sized = svgText.replace(/<svg\b([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg\b([^>]*?)\sheight="[^"]*"/, '<svg$1')
    .replace(/<svg\b/, `<svg width="${w}" height="${h}"`);
  const url = svgDataUrl(sized);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Rasterise to a canvas. `square` letterboxes non-square art into a size x size canvas
 * (needed for ICO / favicons); otherwise width = size and height follows the aspect ratio.
 */
export async function rasterize(t, size, { square = false, fill } = {}) {
  const aspect = t.height / t.width;
  const cw = size, ch = square ? size : Math.max(1, Math.round(size * aspect));
  let dw = cw, dh = Math.round(cw * aspect);
  if (dh > ch) { dh = ch; dw = Math.round(ch / aspect); }
  const img = await loadImage(t.svg, dw, dh);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, cw, ch); }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.round((cw - dw) / 2), Math.round((ch - dh) / 2), dw, dh);
  return canvas;
}

const toBlob = (canvas, type, quality) => new Promise((res, rej) =>
  canvas.toBlob((b) => (b ? res(b) : rej(new Error(`${type} encoding not supported by this browser`))), type, quality));

/** Encode PNG blobs into a PNG-compressed multi-size .ico file. */
export async function encodeIco(entries /* [{size, blob}] */) {
  const datas = await Promise.all(entries.map((e) => e.blob.arrayBuffer()));
  const headerSize = 6 + 16 * entries.length;
  const total = headerSize + datas.reduce((s, d) => s + d.byteLength, 0);
  const buf = new ArrayBuffer(total);
  const view = new DataView(buf);
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, entries.length, true);
  let offset = headerSize;
  entries.forEach((e, i) => {
    const p = 6 + i * 16;
    view.setUint8(p, e.size >= 256 ? 0 : e.size); // width (0 means 256)
    view.setUint8(p + 1, e.size >= 256 ? 0 : e.size); // height
    view.setUint8(p + 2, 0); // palette colours
    view.setUint8(p + 3, 0); // reserved
    view.setUint16(p + 4, 1, true); // colour planes
    view.setUint16(p + 6, 32, true); // bits per pixel
    view.setUint32(p + 8, datas[i].byteLength, true);
    view.setUint32(p + 12, offset, true);
    new Uint8Array(buf, offset, datas[i].byteLength).set(new Uint8Array(datas[i]));
    offset += datas[i].byteLength;
  });
  return new Blob([buf], { type: 'image/x-icon' });
}

async function squarePng(t, size, fill) {
  return toBlob(await rasterize(t, size, { square: true, fill }), 'image/png');
}

export async function makeIco(t, sizes = ICO_SIZES) {
  const entries = [];
  for (const size of sizes) entries.push({ size, blob: await squarePng(t, size) });
  return encodeIco(entries);
}

/** Produce the export for one format. Returns { blob, ext }. */
export async function exportAsset(text, opts) {
  const { format, size } = opts;
  const t = transformSvg(text, opts);
  if (format === 'svg') return { blob: new Blob([t.svg], { type: 'image/svg+xml' }), ext: 'svg' };
  if (format === 'ico') return { blob: await makeIco(t), ext: 'ico' };
  const type = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg' }[format];
  // JPG has no alpha channel: flatten onto white unless a background was chosen.
  const fill = format === 'jpg' && (!opts.bg || opts.bg === 'transparent') ? '#ffffff' : undefined;
  const canvas = await rasterize(t, size, { fill });
  const blob = await toBlob(canvas, type, format === 'png' ? undefined : 0.92);
  if (blob.type !== type) throw new Error(`${format.toUpperCase()} encoding not supported by this browser`);
  return { blob, ext: format };
}

export const FAVICON_SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
`;

/** Build favicon.zip: ico, PNGs at 16/32/180/192/512, webmanifest, svg and the HTML snippet. */
export async function makeFaviconPack(text, opts, appName = 'My App') {
  const t = transformSvg(text, opts);
  const zip = new JSZip();
  zip.file('favicon.ico', await makeIco(t));
  zip.file('favicon.svg', t.svg);
  zip.file('favicon-16x16.png', await squarePng(t, 16));
  zip.file('favicon-32x32.png', await squarePng(t, 32));
  // iOS draws transparent touch icons on black, so flatten onto white when no background is set.
  const opaque = opts.bg && opts.bg !== 'transparent' ? undefined : '#ffffff';
  zip.file('apple-touch-icon.png', await squarePng(t, 180, opaque));
  zip.file('android-chrome-192x192.png', await squarePng(t, 192));
  zip.file('android-chrome-512x512.png', await squarePng(t, 512));
  const theme = opts.bg && opts.bg !== 'transparent' ? opts.bg : '#ffffff';
  zip.file('site.webmanifest', JSON.stringify({
    name: appName, short_name: appName,
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    theme_color: theme, background_color: theme, display: 'standalone',
  }, null, 2));
  zip.file('favicon-snippet.html', FAVICON_SNIPPET);
  return zip.generateAsync({ type: 'blob' });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
