// Favicons: 32x32, bold shapes only, readable at 16x16.
// Each glyph appears in two looks: on a solid container, and as a bare bold mark.
import { NS, shapes, tags, COLORS } from '../lib.js';

const L = (ch, d) => [ch, `${ch} letter monogram`, d, 'letter'];
const D = (n, word, d) => [`${word}`, `${n} number digit`, d, 'digit'];
const S = (n, concept, d) => [n, concept, d, 'symbol'];

const GLYPHS = [
  L('a', 'M10 23l6-14 6 14;M12.5 18h7'), L('b', 'M11 9h5.5a3.5 3.5 0 0 1 0 7H11z;M11 16h6.5a3.5 3.5 0 0 1 0 7H11z'),
  L('c', 'M21.5 11a7 7 0 1 0 0 10'), L('d', 'M11 9h4a7 7 0 0 1 0 14h-4z'), L('e', 'M21 9H11v14h10;M11 16h8'),
  L('f', 'M21 9H11v14;M11 16h8'), L('g', 'M21.5 11a7 7 0 1 0 1 6.5V16h-5'), L('h', 'M10 9v14;M22 9v14;M10 16h12'),
  L('i', 'M16 9v14;M12 9h8;M12 23h8'), L('j', 'M20 9v9a5 5 0 0 1-10 0'), L('k', 'M11 9v14;M21 9l-9 8;M14.5 14.5L21 23'),
  L('l', 'M11 9v14h10'), L('m', 'M9 23V9l7 9 7-9v14'), L('n', 'M10 23V9l12 14V9'), L('o', 'c 16 16 7'),
  L('p', 'M11 23V9h5.5a4 4 0 0 1 0 8H11'), L('q', 'c 16 15.5 6.5;M18 19l4.5 4.5'), L('r', 'M11 23V9h5.5a4 4 0 0 1 0 8H11;M16 17l5 6'),
  L('s', 'M21 11c-1-1.5-3-2-5-2-3 0-5 1.5-5 3.5 0 4.5 10 2.5 10 7 0 2-2 3.5-5 3.5-2 0-4-.5-5-2'), L('t', 'M9 9h14;M16 9v14'),
  L('u', 'M10 9v8a6 6 0 0 0 12 0V9'), L('v', 'M9 9l7 14 7-14'), L('w', 'M8 9l3 14 5-9 5 9 3-14'), L('x', 'M10 9l12 14;M22 9L10 23'),
  L('y', 'M9 9l7 8 7-8;M16 17v6'), L('z', 'M10 9h12L10 23h12'),
  D(0, 'zero', 'e 16 16 5.5 7'), D(1, 'one', 'M12 12l5-3v14;M12 23h9'), D(2, 'two', 'M11 12a5 4 0 0 1 10 0c0 4-10 6-10 11h10'),
  D(3, 'three', 'M11 9h10l-5 5.5a4.2 4.2 0 1 1-5 6'), D(4, 'four', 'M19 23V9L10 19h12'), D(5, 'five', 'M21 9h-9l-1 6.5a5 4.5 0 1 1-.5 6'),
  D(6, 'six', 'M20 9.5c-6 0-9 4-9 8.5a5 5 0 1 0 5-5c-2 0-4 1-5 3'), D(7, 'seven', 'M10 9h12l-7 14'),
  D(8, 'eight', 'c 16 12.5 3.5;c 16 19.5 4'), D(9, 'nine', 'M12 22.5c6 0 9-4 9-8.5a5 5 0 1 0-5 5c2 0 4-1 5-3'),
  S('bolt', 'bolt energy power', '*M18 5l-8 12h5.5L14 27l8-12h-5.5z'),
  S('heart', 'heart love like', '*M16 25s-9-5.5-9-11.5a4.5 4.5 0 0 1 9-1.5 4.5 4.5 0 0 1 9 1.5c0 6-9 11.5-9 11.5z'),
  S('star', 'star favorite rating', '*M16 6l3 6.2 6.8.9-5 4.7 1.3 6.7L16 21.2l-6.1 3.3 1.3-6.7-5-4.7 6.8-.9z'),
  S('check', 'check done success', 'M9.5 16.5l4.5 4.5 9-10'),
  S('plus', 'plus add new', 'M16 9v14;M9 16h14'),
  S('play', 'play video media', '*M12 8.5v15l12-7.5z'),
  S('leaf', 'leaf eco nature', '*M8 24c0-10 5-15 16-16 0 10-5 16-16 16z'),
  S('drop', 'drop water liquid', '*M16 5s-7.5 8-7.5 13a7.5 7.5 0 0 0 15 0C23.5 13 16 5 16 5z'),
  S('flame', 'flame fire hot', '*M16 27a7.5 7.5 0 0 0 7.5-7.5c0-4.5-3.5-6.5-4-11-2 1.5-3 3.5-3 6-1-1-1.5-2.5-1.5-4.5-3 2.5-5.5 6-5.5 9.5A7.5 7.5 0 0 0 16 27z'),
  S('moon', 'moon night dark', '*M24 19.5A9 9 0 1 1 12.5 8a7 7 0 0 0 11.5 11.5z'),
  S('sun', 'sun day bright', '*c 16 16 5;M16 5v2;M16 25v2;M5 16h2;M25 16h2'),
  S('bell', 'bell alert notify', '*M10 21v-6a6 6 0 0 1 12 0v6l2 2H8z;*c 16 25.5 2'),
  S('house', 'house home property', '*M16 6l10 9h-3v10H9V15H6z'),
  S('pin', 'pin location map', '*M16 28s-8-7.5-8-14a8 8 0 0 1 16 0c0 6.5-8 14-8 14zm0-17a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
  S('bookmark', 'bookmark save read', '*M10 6h12v21l-6-5-6 5z'),
  S('crown', 'crown royal premium', '*M6 11l5 4.5L16 8l5 7.5 5-4.5-2 13H8z'),
  S('diamond', 'diamond gem jewel', '*M16 5l10 11-10 11L6 16z'),
  S('arrow-up', 'arrow up growth', 'M16 24V9;M9.5 15L16 8.5l6.5 6.5'),
  S('music', 'music note sound', '*c 11.5 22 3.5;*c 21.5 20 3.5;M15 22V9l10-2v13'),
  S('chat', 'chat message talk', '*M6 9a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9l-6 5v-5H8a2 2 0 0 1-2-2z'),
  S('lock', 'lock secure private', '*r 8.5 15 15 12 2;M12 15v-3a4 4 0 0 1 8 0v3'),
  S('key', 'key access login', '*c 11 16 5.5;M15 16h11;M22 16v4.5;M25.5 16v3.5'),
  S('eye', 'eye vision view', '*M3 16s5-8.5 13-8.5S29 16 29 16s-5 8.5-13 8.5S3 16 3 16zm13-4.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z'),
  S('cloud', 'cloud sky storage', '*M10 25a6 6 0 0 1-.8-12A8 8 0 0 1 24 13.5a5.8 5.8 0 0 1-.5 11.5z'),
  S('cross', 'cross close cancel', 'M10 10l12 12;M22 10L10 22'),
  S('triangle', 'triangle shape delta', '*M16 6l11 19H5z'),
  S('wave', 'wave water flow', 'M5 13c3-3 5-3 7 0s4 3 7 0 5-3 7 0;M5 20c3-3 5-3 7 0s4 3 7 0 5-3 7 0'),
  S('spark', 'spark shine magic', '*M16 4c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z'),
  S('code', 'code dev brackets', 'M12 10l-6 6 6 6;M20 10l6 6-6 6'),
  S('power', 'power on switch', 'M16 6.5v8.5;M10.3 10.3a8 8 0 1 0 11.4 0'),
  S('smile', 'smile happy face', 'M10 18a7 7 0 0 0 12 0;M11.5 11.5v1.5;M20.5 11.5v1.5'),
  S('paw', 'paw pet animal', '*c 16 21 5;*c 8.5 14.5 2.5;*c 12.5 9.5 2.5;*c 19.5 9.5 2.5;*c 23.5 14.5 2.5'),
  S('anchor', 'anchor marine harbor', 'c 16 8.5 2.5;M16 11v15;M10.5 15h11;M7 18a9 9 0 0 0 18 0'),
  S('target', 'target goal focus', 'c 16 16 9;*c 16 16 4'),
  S('infinity', 'infinity loop endless', 'M16 16c-2.5-3.5-4.5-5-7-5a5 5 0 0 0 0 10c2.5 0 4.5-1.5 7-5s4.5-5 7-5a5 5 0 0 1 0 10c-2.5 0-4.5-1.5-7-5z'),
  S('hash', 'hash tag number', 'M8 13h16;M8 20h16;M14 7l-2 19;M21 7l-2 19'),
  S('shield', 'shield security guard', '*M16 27.5s9.5-4.5 9.5-11.5V8.5L16 5 6.5 8.5V16c0 7 9.5 11.5 9.5 11.5z'),
  S('peak', 'mountain peak outdoors', '*M3 25l9-14 5 7 3-4 9 11z'),
  S('tree', 'tree pine forest', '*M16 4l8.5 11.5h-4.5l5.5 7.5H6.5l5.5-7.5H7.5z;M16 23v5'),
  S('bulb', 'bulb idea light', '*M16 4.5a7.5 7.5 0 0 0-4.5 13.5V21h9v-3A7.5 7.5 0 0 0 16 4.5z;M13 25.5h6'),
  S('flag', 'flag goal finish', '*M9 5h15l-3.5 5.5L24 16H11.5v11H9z'),
  S('book', 'book read learn', '*M5 8c3.5-1.5 7.5-1.5 10.2 1v17c-2.7-2.5-6.7-2.5-10.2-1z;*M27 8c-3.5-1.5-7.5-1.5-10.2 1v17c2.7-2.5 6.7-2.5 10.2-1z'),
  S('camera', 'camera photo snap', '*M4 11a2 2 0 0 1 2-2h4l2-3h8l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm12 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z'),
  S('planet', 'planet space orbit', '*c 16 16 6.5;M6 22.5c-2.5-2 3-7 10-10.5S27.5 7 28 9.5'),
];

const PAL = ['blue', 'red', 'green', 'violet', 'orange', 'teal', 'pink', 'indigo', 'amber', 'cyan', 'rose', 'emerald', 'purple', 'sky', 'slate', 'fuchsia', 'lime', 'navy'];
const CONTAINERS = {
  rounded: (c) => `<rect width="32" height="32" rx="7" fill="${c}"/>`,
  circle: (c) => `<circle cx="16" cy="16" r="16" fill="${c}"/>`,
  squircle: (c) => `<path d="M16 0c12.8 0 16 3.2 16 16s-3.2 16-16 16S0 28.8 0 16 3.2 0 16 0z" fill="${c}"/>`,
  hexagon: (c) => `<path d="M16 .5l13.4 7.75v15.5L16 31.5 2.6 23.75V8.25z" fill="${c}"/>`,
};
const CNAMES = Object.keys(CONTAINERS);

const g = (spec, color, sw, t = '') =>
  `<g${t ? ` transform="${t}"` : ''} fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd">${shapes(spec, color)}</g>`;

export default function () {
  const out = [];
  GLYPHS.forEach(([name, concept, spec, kind], i) => {
    const sw = kind === 'symbol' ? 3.5 : 4;
    // Look 1: white glyph on a solid container
    const c1 = PAL[i % PAL.length], cont = CNAMES[i % CNAMES.length];
    // hexagons clip corners, so shrink the glyph slightly inside them
    const t1 = cont === 'hexagon' || cont === 'circle' ? 'translate(16 16) scale(.86) translate(-16 -16)' : '';
    out.push({
      name: `fav-${name}-${cont}`, title: `${name} favicon (${cont})`, category: 'favicon',
      tags: tags(concept.split(' ').slice(0, 2), 'favicon', c1, 'solid'),
      svg: `<svg ${NS} viewBox="0 0 32 32" width="32" height="32">${CONTAINERS[cont](COLORS[c1])}${g(spec, '#fff', sw, t1)}</svg>`,
    });
    // Look 2: bare, heavier glyph in colour on transparent
    if (out.length >= 150) return;
    const c2 = PAL[(i * 5 + 7) % PAL.length];
    const sc = kind === 'symbol' ? 1.12 : 1.4;
    out.push({
      name: `fav-${name}-bold`, title: `${name} favicon (bold)`, category: 'favicon',
      tags: tags(concept.split(' ').slice(0, 2), 'favicon', c2, 'transparent'),
      svg: `<svg ${NS} viewBox="0 0 32 32" width="32" height="32">${g(spec, COLORS[c2], kind === 'symbol' ? 3.6 : 3.4, `translate(16 16) scale(${sc}) translate(-16 -16)`)}</svg>`,
    });
  });
  return out.slice(0, 150);
}
