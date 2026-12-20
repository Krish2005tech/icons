import './style.css';
import { openModal, closeModal, isModalOpen } from './modal.js';

const CATEGORIES = [
  ['all', 'All'], ['ui', 'UI icons'], ['app-icon', 'App icons'], ['favicon', 'Favicons'],
  ['illustration', 'Illustrations'], ['mark', 'Marks & logos'],
];

const $ = (id) => document.getElementById(id);
const els = {
  q: $('q'), chips: $('activeChips'), suggest: $('suggest'), tabs: $('tabs'), grid: $('grid'),
  wrap: $('gridWrap'), count: $('count'), empty: $('empty'), popular: $('popular'), theme: $('themeBtn'),
};

const state = { items: [], filtered: [], chips: [], category: 'all', tagFreq: new Map(), suggestIdx: -1 };

// ---------- search ----------
function indexItem(m) {
  const words = new Set([...m.tags, ...m.id.split('-'), ...m.name.toLowerCase().split(/[^a-z0-9]+/)].filter(Boolean));
  return { ...m, _words: [...words], _name: m.name.toLowerCase() + ' ' + m.id };
}

const terms = () => [...state.chips, ...els.q.value.toLowerCase().split(/[\s,]+/).filter(Boolean)];

// A term matches when an asset has a tag/word starting with it, or its name contains it.
const matches = (item, term) => item._words.some((w) => w.startsWith(term)) || item._name.includes(term);

function applyFilter() {
  const t = terms();
  state.filtered = state.items.filter((it) =>
    (state.category === 'all' || it.category === state.category) && t.every((term) => matches(it, term)));
  els.count.textContent = `${state.filtered.length.toLocaleString()} of ${state.items.length.toLocaleString()} assets`;
  els.empty.hidden = state.filtered.length > 0;
  updateTabCounts(t);
  grid.reset();
}

function updateTabCounts(t) {
  for (const [key] of CATEGORIES) {
    const n = state.items.filter((it) => (key === 'all' || it.category === key) && t.every((term) => matches(it, term))).length;
    const badge = els.tabs.querySelector(`[data-cat="${key}"] .n`);
    if (badge) badge.textContent = n;
  }
}

function renderChips() {
  els.chips.innerHTML = state.chips.map((c) => `<button class="chip active" data-chip="${c}" title="Remove filter">${c}<span aria-hidden="true">×</span></button>`).join('');
}

export function addChip(tag) {
  tag = tag.toLowerCase();
  if (!state.chips.includes(tag)) state.chips.push(tag);
  renderChips();
  applyFilter();
}

function setSearch(tag) {
  state.chips = [];
  els.q.value = '';
  state.category = 'all';
  renderTabs();
  addChip(tag);
}

function renderSuggest() {
  const parts = els.q.value.toLowerCase().split(/[\s,]+/);
  const last = parts[parts.length - 1];
  if (!last) { els.suggest.hidden = true; return; }
  const scope = state.filtered.length ? state.filtered : state.items;
  const counts = new Map();
  for (const it of scope) for (const tg of it.tags) if (tg.includes(last) && !state.chips.includes(tg)) counts.set(tg, (counts.get(tg) || 0) + 1);
  const list = [...counts].sort((a, b) => (b[0].startsWith(last) - a[0].startsWith(last)) || b[1] - a[1]).slice(0, 8);
  if (!list.length) { els.suggest.hidden = true; return; }
  state.suggestIdx = -1;
  els.suggest.innerHTML = list.map(([tg, n], i) => `<button class="chip" role="option" data-tag="${tg}" data-i="${i}">${tg}<span class="n">${n}</span></button>`).join('');
  els.suggest.hidden = false;
}

function acceptSuggestion(tag) {
  const parts = els.q.value.split(/[\s,]+/);
  parts.pop();
  els.q.value = parts.join(' ') + (parts.length ? ' ' : '');
  els.suggest.hidden = true;
  addChip(tag);
  els.q.focus();
}

// ---------- category tabs & popular tags ----------
function renderTabs() {
  els.tabs.innerHTML = CATEGORIES.map(([key, label]) =>
    `<button class="tab${state.category === key ? ' on' : ''}" data-cat="${key}" role="tab" aria-selected="${state.category === key}">${label}<span class="n"></span></button>`).join('');
}

function renderPopular() {
  // popular = most common concept tags (skip category, style and colour words)
  const skip = new Set(['ui-icon', 'outline', 'app-icon', 'favicon', 'illustration', 'mark', 'logo', 'solid', 'gradient', 'tile', 'transparent',
    ...'red orange amber yellow lime green emerald teal cyan sky blue indigo violet purple fuchsia pink rose slate navy brown sunset ocean forest berry night mint peach lavender coral aurora grape gold plum'.split(' ')]);
  const top = [...state.tagFreq].filter(([t]) => !skip.has(t)).sort((a, b) => b[1] - a[1]).slice(0, 14);
  els.popular.innerHTML = '<span class="label">Popular:</span>' + top.map(([t]) => `<button class="chip ghost" data-tag="${t}">${t}</button>`).join('');
}

// ---------- virtualised grid ----------
const grid = (() => {
  const GAP = 12;
  let cols = 1, cell = 120, rowH = 150, rendered = [-1, -1], raf = 0;
  const nodes = new Map();

  function measure() {
    const w = els.grid.clientWidth;
    const target = w < 520 ? 96 : 128;
    cols = Math.max(2, Math.floor((w + GAP) / (target + GAP)));
    cell = (w - GAP * (cols - 1)) / cols;
    rowH = cell + 34 + GAP;
  }

  function layout() {
    const rows = Math.ceil(state.filtered.length / cols);
    els.grid.style.height = `${Math.max(0, rows * rowH - GAP)}px`;
  }

  function render() {
    raf = 0;
    const top = els.grid.getBoundingClientRect().top + window.scrollY;
    const viewTop = window.scrollY - top, viewBottom = viewTop + window.innerHeight;
    const first = Math.max(0, Math.floor(viewTop / rowH) - 2);
    const last = Math.min(Math.ceil(state.filtered.length / cols), Math.ceil(viewBottom / rowH) + 2);
    if (first === rendered[0] && last === rendered[1]) return;
    rendered = [first, last];
    const keep = new Set();
    const frag = document.createDocumentFragment();
    for (let i = first * cols; i < Math.min(state.filtered.length, last * cols); i++) {
      const it = state.filtered[i];
      keep.add(it.id);
      let n = nodes.get(it.id);
      if (!n) {
        n = document.createElement('button');
        n.className = `tile cat-${it.category}`;
        n.dataset.id = it.id;
        n.title = `${it.name}\n${it.tags.join(', ')}`;
        n.innerHTML = `<span class="thumb skeleton"><img data-src="${it.file}" alt="${it.name}" decoding="async" draggable="false"></span><span class="label">${it.name}</span>`;
        nodes.set(it.id, n);
        frag.appendChild(n);
        lazy.observe(n);
      } else if (!n.isConnected) { frag.appendChild(n); if (!n.dataset.loaded) lazy.observe(n); }
      const r = Math.floor(i / cols), c = i % cols;
      n.style.cssText = `width:${cell}px;transform:translate(${c * (cell + GAP)}px,${r * rowH}px)`;
      n.querySelector('.thumb').style.height = `${cell}px`;
    }
    els.grid.appendChild(frag);
    for (const [id, n] of nodes) if (!keep.has(id) && n.isConnected) { lazy.unobserve(n); n.remove(); }
  }

  // Lazy loading: a thumbnail is fetched only when its tile comes within 300px of the
  // viewport. Until it decodes, the tile shows a shimmering skeleton.
  const lazy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const tile = e.target;
      lazy.unobserve(tile);
      if (tile.dataset.loaded) continue;
      tile.dataset.loaded = '1';
      const img = tile.querySelector('img');
      const thumb = tile.querySelector('.thumb');
      img.onload = () => { thumb.classList.remove('skeleton'); tile.classList.add('loaded'); };
      img.onerror = () => { thumb.classList.remove('skeleton'); thumb.classList.add('broken'); };
      img.src = img.dataset.src;
    }
  }, { rootMargin: '300px 0px' });

  const schedule = () => { if (!raf) raf = requestAnimationFrame(render); };
  window.addEventListener('scroll', schedule, { passive: true });
  // React to width changes only, one frame later: setting the grid height can toggle the
  // scrollbar, and doing that synchronously inside the observer causes a resize loop.
  let lastW = 0;
  new ResizeObserver(([e]) => {
    const w = Math.round(e.contentRect.width);
    if (w === lastW) return;
    lastW = w;
    requestAnimationFrame(() => { measure(); layout(); rendered = [-1, -1]; schedule(); });
  }).observe(els.grid);

  return {
    reset() { measure(); layout(); rendered = [-1, -1]; render(); },
    // keep the modal's current asset visible behind it
    reveal(index) {
      const top = els.grid.getBoundingClientRect().top + window.scrollY + Math.floor(index / cols) * rowH;
      if (top < window.scrollY + 80 || top + rowH > window.scrollY + window.innerHeight) window.scrollTo({ top: top - 160 });
    },
  };
})();

// ---------- events ----------
let qTimer;
els.q.addEventListener('input', () => {
  renderSuggest();
  clearTimeout(qTimer);
  qTimer = setTimeout(applyFilter, 60);
});
els.q.addEventListener('keydown', (e) => {
  const opts = [...els.suggest.querySelectorAll('button')];
  if (!els.suggest.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    state.suggestIdx = (state.suggestIdx + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
    opts.forEach((o, i) => o.classList.toggle('focus', i === state.suggestIdx));
  } else if (e.key === 'Enter') {
    if (!els.suggest.hidden && state.suggestIdx >= 0) acceptSuggestion(opts[state.suggestIdx].dataset.tag);
    else { els.suggest.hidden = true; applyFilter(); }
  } else if (e.key === 'Backspace' && !els.q.value && state.chips.length) {
    state.chips.pop();
    renderChips();
    applyFilter();
  } else if (e.key === 'Escape') {
    els.suggest.hidden = true;
    els.q.blur();
  }
});
els.q.addEventListener('blur', () => setTimeout(() => { els.suggest.hidden = true; }, 150));
els.suggest.addEventListener('mousedown', (e) => e.preventDefault());
els.suggest.addEventListener('click', (e) => { const b = e.target.closest('[data-tag]'); if (b) acceptSuggestion(b.dataset.tag); });
els.chips.addEventListener('click', (e) => {
  const b = e.target.closest('[data-chip]');
  if (!b) return;
  state.chips = state.chips.filter((c) => c !== b.dataset.chip);
  renderChips();
  applyFilter();
});
$('searchBox').addEventListener('click', (e) => { if (!e.target.closest('[data-chip]')) els.q.focus(); });
els.popular.addEventListener('click', (e) => { const b = e.target.closest('[data-tag]'); if (b) addChip(b.dataset.tag); });
els.tabs.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cat]');
  if (!b) return;
  state.category = b.dataset.cat;
  renderTabs();
  applyFilter();
});
els.grid.addEventListener('click', (e) => {
  const t = e.target.closest('.tile');
  if (t) showAsset(state.filtered.findIndex((it) => it.id === t.dataset.id));
});

function showAsset(index) {
  if (index < 0 || index >= state.filtered.length) return;
  grid.reveal(index);
  openModal(state.filtered[index], {
    index, total: state.filtered.length,
    onNav: (d) => showAsset((index + d + state.filtered.length) % state.filtered.length),
    onTag: (tag) => { closeModal(); setSearch(tag); },
  });
}

document.addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if (e.key === '/' && !typing && !isModalOpen()) { e.preventDefault(); els.q.focus(); els.q.select(); }
});

els.theme.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('gv-theme', next);
});

// ---------- boot ----------
(async function init() {
  // skeleton placeholders while the manifest loads
  els.grid.classList.add('booting');
  els.grid.innerHTML = '<div class="tile skel"><span class="thumb skeleton"></span><span class="label skeleton-line"></span></div>'.repeat(24);
  els.count.innerHTML = '<span class="skeleton-line" style="width:120px"></span>';
  const res = await fetch('./manifest.json');
  els.grid.classList.remove('booting');
  els.grid.innerHTML = '';
  const manifest = await res.json();
  state.items = manifest.map(indexItem);
  for (const it of state.items) for (const t of it.tags) state.tagFreq.set(t, (state.tagFreq.get(t) || 0) + 1);
  const params = new URLSearchParams(location.search);
  if (params.get('q')) els.q.value = params.get('q');
  renderTabs();
  renderPopular();
  applyFilter();
})();
