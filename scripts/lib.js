// Shared helpers for authoring IconVault SVGs.
// Shapes are written in a compact shorthand, one per ";"-separated token:
//   M...            raw path data          c cx cy r        circle
//   r x y w h [rx]  rect                   e cx cy rx ry    ellipse
//   l x1 y1 x2 y2   line                   pg x,y x,y ...   polygon
// Prefix a token with "*" to fill it instead of stroking it.
// A first token "@<transform>" wraps everything in <g transform="...">.

export const NS = 'xmlns="http://www.w3.org/2000/svg"';

export function shapes(spec, fill = 'currentColor') {
  const toks = spec.split(';').map((t) => t.trim()).filter(Boolean);
  let wrap = null;
  if (toks[0] && toks[0].startsWith('@')) wrap = toks.shift().slice(1);
  const out = toks.map((tok) => {
    let filled = false;
    if (tok[0] === '*') { filled = true; tok = tok.slice(1).trim(); }
    const fa = filled ? ` fill="${fill}" stroke="none"` : '';
    if (/^[Mm]/.test(tok)) return `<path d="${tok}"${fa}/>`;
    const [k, ...n] = tok.split(/\s+/);
    switch (k) {
      case 'c': return `<circle cx="${n[0]}" cy="${n[1]}" r="${n[2]}"${fa}/>`;
      case 'e': return `<ellipse cx="${n[0]}" cy="${n[1]}" rx="${n[2]}" ry="${n[3]}"${fa}/>`;
      case 'r': return `<rect x="${n[0]}" y="${n[1]}" width="${n[2]}" height="${n[3]}"${n[4] ? ` rx="${n[4]}"` : ''}${fa}/>`;
      case 'l': return `<line x1="${n[0]}" y1="${n[1]}" x2="${n[2]}" y2="${n[3]}"${fa}/>`;
      case 'pg': return `<polygon points="${n.join(' ')}"${fa}/>`;
      default: throw new Error(`Unknown shape token "${tok}" in spec: ${spec}`);
    }
  }).join('');
  return wrap ? `<g transform="${wrap}">${out}</g>` : out;
}

export const tagify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Build a tag list: concept tags first, then fixed tags; dedupe, cap at 5.
export function tags(concept, ...fixed) {
  const list = (Array.isArray(concept) ? concept : concept.split(/\s+/)).map(tagify).filter(Boolean);
  const out = [];
  for (const t of [...list.slice(0, 5 - fixed.length), ...fixed.map(tagify)]) if (t && !out.includes(t)) out.push(t);
  return out;
}

// Named colour palettes, reused across categories.
export const COLORS = {
  red: '#ef4444', orange: '#f97316', amber: '#f59e0b', yellow: '#eab308', lime: '#84cc16',
  green: '#22c55e', emerald: '#10b981', teal: '#14b8a6', cyan: '#06b6d4', sky: '#0ea5e9',
  blue: '#3b82f6', indigo: '#6366f1', violet: '#8b5cf6', purple: '#a855f7', fuchsia: '#d946ef',
  pink: '#ec4899', rose: '#f43f5e', slate: '#475569', brown: '#92400e', navy: '#1e3a8a',
};

// Two-stop gradients for app icons: [name, from, to]
export const GRADIENTS = [
  ['purple', '#6d28d9', '#c084fc'], ['blue', '#1d4ed8', '#60a5fa'], ['teal', '#0f766e', '#5eead4'],
  ['orange', '#c2410c', '#fdba74'], ['pink', '#be185d', '#f9a8d4'], ['green', '#15803d', '#86efac'],
  ['red', '#b91c1c', '#fca5a5'], ['indigo', '#3730a3', '#a5b4fc'], ['amber', '#b45309', '#fcd34d'],
  ['cyan', '#0e7490', '#67e8f9'], ['sunset', '#e11d48', '#f59e0b'], ['ocean', '#1e40af', '#06b6d4'],
  ['forest', '#14532d', '#65a30d'], ['berry', '#701a75', '#ec4899'], ['night', '#0f172a', '#475569'],
  ['mint', '#047857', '#a7f3d0'], ['peach', '#ea580c', '#fecdd3'], ['lavender', '#7c3aed', '#f0abfc'],
  ['lime', '#4d7c0f', '#d9f99d'], ['coral', '#dc2626', '#fb923c'], ['aurora', '#059669', '#6366f1'],
  ['grape', '#4c1d95', '#7c3aed'], ['sky', '#0284c7', '#bae6fd'], ['gold', '#a16207', '#fde047'],
  ['slate', '#334155', '#94a3b8'],
];

// UI icon: 24x24, 2px round stroke, currentColor so it can be recoloured.
export const uiSvg = (spec) =>
  `<svg ${NS} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes(spec)}</svg>`;

export function uiIcons(raw, group) {
  return raw.map(([name, concept, spec]) => {
    const words = concept.split(/\s+/).filter((w) => w !== group).slice(0, 2);
    const solid = spec.split(';').every((t) => t.trim().startsWith('*') || t.trim().startsWith('@'));
    return { name, category: 'ui', tags: tags([...words, group], 'ui-icon', solid ? 'solid' : 'outline'), svg: uiSvg(spec) };
  });
}
