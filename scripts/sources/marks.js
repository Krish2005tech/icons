// Abstract / geometric marks and logos: 120x120, flat, 2-3 colour palettes.
import { NS, tags, COLORS } from '../lib.js';

const f = (n) => +n.toFixed(1);
const rad = (deg) => (deg * Math.PI) / 180;
const pt = (cx, cy, r, deg) => `${f(cx + r * Math.cos(rad(deg - 90)))} ${f(cy + r * Math.sin(rad(deg - 90)))}`;
const svg = (body, defs = '') => `<svg ${NS} viewBox="0 0 120 120" width="120" height="120">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
const PALS = [
  ['indigo', 'pink', 'amber'], ['teal', 'navy', 'lime'], ['orange', 'violet', 'sky'], ['rose', 'slate', 'yellow'],
  ['emerald', 'blue', 'fuchsia'], ['purple', 'cyan', 'orange'], ['red', 'navy', 'amber'], ['sky', 'emerald', 'rose'],
  ['fuchsia', 'indigo', 'lime'], ['amber', 'teal', 'red'],
];
const C = (p, i) => COLORS[p[i]];

const families = {
  petal: { concept: 'flower radial', vars: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], make: (n, p) =>
    svg(Array.from({ length: n }, (_, k) => `<ellipse cx="60" cy="${f(60 - 13 - 30 / Math.sqrt(n))}" rx="${f(Math.max(7, 26 - n * 1.6))}" ry="${f(13 + 30 / Math.sqrt(n))}" fill="${C(p, k % 2)}" fill-opacity=".8" transform="rotate(${f((360 / n) * k)} 60 60)"/>`).join('') + `<circle cx="60" cy="60" r="${f(4 + n * 0.6)}" fill="${C(p, 2)}"/>`) },
  orbit: { concept: 'rings orbit', vars: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12], make: (n, p) =>
    svg(Array.from({ length: n }, (_, k) => `<circle cx="${pt(60, 60, 8 + n * 1.2, (360 / n) * k).split(' ')[0]}" cy="${pt(60, 60, 8 + n * 1.2, (360 / n) * k).split(' ')[1]}" r="${f(36 - n * 1.4)}" fill="none" stroke="${C(p, k % 3)}" stroke-width="${n > 7 ? 3 : 5}"/>`).join('')) },
  dots: { concept: 'dots grid', vars: ['1010101010101010101010101', '0010001110111110111000100', '1000101010001000101010001', '1111110001100011000111111', '0111010001100011000101110', '1100011000001000001100011', '0000000100011100111111111', '1000011000111001111011111', '0010001010100010101000100', '1111101110001000000000000'],
    names: ['checker', 'diamond', 'x', 'frame', 'ring', 'corners', 'pyramid', 'ramp', 'lattice', 'funnel'], make: (pat, p) =>
    svg([...pat].map((b, k) => b === '1' ? `<circle cx="${20 + (k % 5) * 20}" cy="${20 + Math.floor(k / 5) * 20}" r="7.5" fill="${C(p, (k % 5 + Math.floor(k / 5)) % 3)}"/>` : '').join('')) },
  stripes: { concept: 'stripes lines', vars: [[3, 0], [4, 45], [5, 90], [6, 30], [7, -45], [8, 0], [9, 60], [10, 15], [5, -20], [12, 90]], make: ([n, a], p, id) =>
    svg(`<g clip-path="url(#${id})" transform="rotate(${a} 60 60)">${Array.from({ length: n * 2 }, (_, k) => k % 2 ? '' : `<rect x="0" y="${f(6 + (108 / (n * 2)) * k)}" width="120" height="${f(108 / (n * 2))}" fill="${C(p, (k / 2) % 2)}"/>`).join('')}</g><circle cx="60" cy="60" r="52" fill="none" stroke="${C(p, 2)}" stroke-width="4"/>`,
      `<clipPath id="${id}"><circle cx="60" cy="60" r="52"/></clipPath>`) },
  nest: { concept: 'polygon nested', vars: [[3, 3, 0], [4, 3, 0], [5, 3, 0], [6, 3, 0], [3, 5, 180], [4, 4, 45], [6, 4, 30], [8, 3, 22.5], [5, 4, 36], [7, 3, 0]], make: ([s, layers, rot], p) =>
    svg(Array.from({ length: layers }, (_, l) => {
      const r = 54 - l * (44 / layers);
      return `<polygon points="${Array.from({ length: s }, (_, k) => pt(60, 62, r, (360 / s) * k + rot * l)).join(' ')}" fill="${l === layers - 1 ? C(p, 2) : 'none'}" stroke="${C(p, l % 2)}" stroke-width="5" stroke-linejoin="round"/>`;
    }).join('')) },
  chevron: { concept: 'chevron direction', vars: [[2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [2, 90], [3, 90], [4, 90], [5, 90], [3, 45]], make: ([n, a], p) =>
    svg(`<g transform="rotate(${a} 60 60)">${Array.from({ length: n }, (_, k) => { const y = 60 + (k - (n - 1) / 2) * (70 / n) + 12; return `<path d="M${f(22)} ${f(y)}L60 ${f(y - 26)}L${f(98)} ${f(y)}" fill="none" stroke="${C(p, k % 3)}" stroke-width="${f(Math.max(6, 30 / n))}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('')}</g>`) },
  pinwheel: { concept: 'pinwheel spin', vars: [3, 4, 5, 6, 7, 8, 9, 10, 12, 16], make: (n, p) =>
    svg(Array.from({ length: n }, (_, k) => { const a = (360 / n) * k; return `<path d="M60 60L${pt(60, 60, 54, a)}A54 54 0 0 1 ${pt(60, 60, 54, a + 360 / n / 1.6)}z" fill="${C(p, k % 3)}"/>`; }).join('') + `<circle cx="60" cy="60" r="6" fill="#fff"/>`) },
  mosaic: { concept: 'mosaic tiles', vars: ['0123', '1032', '2301', '0000', '0202', '3210', '1111', '0312', '2020', '1230'], make: (code, p) =>
    svg([...code].map((o, k) => {
      const x = 8 + (k % 2) * 54, y = 8 + Math.floor(k / 2) * 54, cx = x + (o === '1' || o === '2' ? 52 : 0), cy = y + (o === '2' || o === '3' ? 52 : 0);
      return `<rect x="${x}" y="${y}" width="52" height="52" rx="4" fill="${C(p, (k + 1) % 3)}" fill-opacity=".25"/><path d="M${cx} ${cy}L${cx === x ? x + 52 : x} ${cy}A52 52 0 0 ${o === '0' || o === '2' ? 1 : 0} ${cx} ${cy === y ? y + 52 : y}z" fill="${C(p, k % 3)}"/>`;
    }).join('')) },
  burst: { concept: 'sunburst rays', vars: [[8, 20], [10, 28], [12, 14], [14, 24], [16, 18], [18, 30], [20, 10], [24, 22], [28, 16], [32, 26]], make: ([n, inner], p) =>
    svg(Array.from({ length: n }, (_, k) => `<path d="M${pt(60, 60, inner + 6, (360 / n) * k)}L${pt(60, 60, k % 2 ? 46 : 54, (360 / n) * k)}" stroke="${C(p, k % 2)}" stroke-width="${f(Math.max(2.5, 40 / n))}" stroke-linecap="round"/>`).join('') + `<circle cx="60" cy="60" r="${inner}" fill="${C(p, 2)}"/>`) },
  arcs: { concept: 'arcs concentric', vars: [[3, 270, 0], [4, 180, 45], [3, 180, 90], [5, 240, 30], [4, 300, 90], [3, 120, 60], [5, 90, 72], [4, 200, 135], [3, 330, 120], [6, 160, 30]], make: ([n, sweep, step], p) =>
    svg(Array.from({ length: n }, (_, k) => { const r = 52 - k * (40 / n); const a0 = k * step; return `<path d="M${pt(60, 60, r, a0)}A${f(r)} ${f(r)} 0 ${sweep > 180 ? 1 : 0} 1 ${pt(60, 60, r, a0 + sweep)}" fill="none" stroke="${C(p, k % 3)}" stroke-width="${f(Math.max(5, 26 / n))}" stroke-linecap="round"/>`; }).join('')) },
};

export default function () {
  const out = [];
  Object.entries(families).forEach(([fam, F], fi) => {
    F.vars.forEach((v, vi) => {
      const p = PALS[(vi + fi * 3) % PALS.length];
      const label = F.names ? F.names[vi] : Array.isArray(v) ? v.join('-').replace(/\./g, 'p').replace(/--/g, '-n') : String(v);
      const name = `mark-${fam}-${label}`;
      out.push({ name, title: `${fam} mark ${label}`, category: 'mark', tags: tags(F.concept, 'logo', 'mark', p[0]), svg: F.make(v, p, `c-${name}`) });
    });
  });
  return out;
}
