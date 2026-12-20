// App icons: 512x512 rounded squares with a gradient and a white central glyph.
// Glyph geometry comes from the authored UI set; each glyph is used once.
import { NS, shapes, tags, GRADIENTS } from '../lib.js';

const sets = ['ui-system', 'ui-media', 'ui-devices', 'ui-social', 'ui-commerce', 'ui-weather', 'ui-files', 'ui-arrows'];
const SKIP = /^(arrow|chevron|caret|minus|plus|close|check$|more-|sort|corner|trend-down|collapse|expand|columns|sidebar|toggle|volume-low|battery-low|file-minus|folder-minus|user-minus|stop$|skip-back|rewind|zoom-out|exit-full|wifi-off|cloud-off|bell-off|microphone-off|eye-off|unlink|meh|frown|thumbs-down|swap|navigation|move|redo|undo|rotate|repeat-one|chats$|chat-square|log-out)/;

const STYLES = ['flat', 'plate', 'shadow', 'tile', 'radial'];
const DIRS = [['0', '0', '1', '1'], ['0', '1', '1', '0'], ['0', '0', '0', '1'], ['1', '0', '0', '1']];

function glyph(spec, stroke, sw, scale, extra = '') {
  return `<g transform="translate(256 256) scale(${scale}) translate(-12 -12)" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${extra}>${shapes(spec, stroke)}</g>`;
}

export default async function () {
  const pool = [];
  for (const s of sets) pool.push(...(await import(`./${s}.js`)).raw.filter(([n]) => !SKIP.test(n)));
  if (pool.length < 250) throw new Error(`only ${pool.length} glyphs available for app icons`);
  return pool.slice(0, 250).map(([name, concept, spec], i) => {
    const [pal, a, b] = GRADIENTS[i % GRADIENTS.length];
    const style = STYLES[(i + Math.floor(i / GRADIENTS.length)) % STYLES.length];
    const d = DIRS[Math.floor(i / 5) % DIRS.length];
    const id = `g-${name}`;
    let defs, body;
    if (style === 'radial') {
      defs = `<radialGradient id="${id}" cx="0.3" cy="0.25" r="0.9"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient>`;
    } else {
      defs = `<linearGradient id="${id}" x1="${d[0]}" y1="${d[1]}" x2="${d[2]}" y2="${d[3]}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    }
    const bg = `<rect width="512" height="512" rx="114" fill="url(#${id})"/>`;
    if (style === 'flat') body = glyph(spec, '#fff', 1.8, 11);
    else if (style === 'plate') body = `<circle cx="256" cy="256" r="168" fill="#fff" fill-opacity=".18"/>` + glyph(spec, '#fff', 1.9, 9.5);
    else if (style === 'shadow') body = `<g transform="translate(10 14)">${glyph(spec, '#000', 1.8, 10.5, ' stroke-opacity=".22"')}</g>` + glyph(spec, '#fff', 1.8, 10.5);
    else if (style === 'tile') body = `<rect x="104" y="104" width="304" height="304" rx="76" fill="#fff"/>` + glyph(spec, a, 2, 8.5);
    else body = `<path d="M0 360c120-60 300-60 512-10v48a114 114 0 0 1-114 114H114A114 114 0 0 1 0 398z" fill="#fff" fill-opacity=".12"/>` + glyph(spec, '#fff', 1.7, 10.5);
    const svg = `<svg ${NS} viewBox="0 0 512 512" width="512" height="512"><defs>${defs}</defs>${bg}${body}</svg>`;
    const concepts = concept.split(' ').slice(0, 2);
    return { name: `app-${name}`, title: `${name.replace(/-/g, ' ')} app icon`, category: 'app-icon', tags: tags(concepts, 'app-icon', pal, style === 'tile' ? 'tile' : 'gradient'), svg };
  });
}
