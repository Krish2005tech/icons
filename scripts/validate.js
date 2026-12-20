// Validates every SVG in assets/svg and the manifest.
// Checks: XML parses, root <svg> with a viewBox, no <image>/<script>/<foreignObject>,
// no event handlers, no external href/url() references, size limit, and manifest tag rules.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { XMLValidator, XMLParser } from 'fast-xml-parser';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const svgDir = join(root, 'assets', 'svg');
const MAX_BYTES = 3 * 1024;
const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });

const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);

const files = existsSync(svgDir) ? readdirSync(svgDir).filter((f) => f.endsWith('.svg')) : [];
for (const f of files) {
  const text = readFileSync(join(svgDir, f), 'utf8');
  const size = statSync(join(svgDir, f)).size;
  if (size > MAX_BYTES) err(f, `too large (${size} bytes > ${MAX_BYTES})`);
  const ok = XMLValidator.validate(text);
  if (ok !== true) { err(f, `XML parse error: ${ok.err.msg} (line ${ok.err.line})`); continue; }
  const doc = parser.parse(text);
  const svg = doc.svg;
  if (!svg) { err(f, 'root element is not <svg>'); continue; }
  const vb = svg.viewBox;
  if (!vb || !/^\s*-?[\d.]+[\s,]+-?[\d.]+[\s,]+[\d.]+[\s,]+[\d.]+\s*$/.test(vb)) err(f, 'missing or invalid viewBox');
  if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(text)) err(f, 'missing SVG namespace');
  if (/<\s*(image|script|foreignObject|iframe|use)\b/i.test(text)) err(f, 'forbidden element (<image>, <script>, <foreignObject>, <iframe> or <use>)');
  if (/\son[a-z]+\s*=/i.test(text)) err(f, 'event handler attribute');
  for (const m of text.matchAll(/(?:xlink:)?href\s*=\s*"([^"]*)"/g)) if (!m[1].startsWith('#')) err(f, `external href "${m[1]}"`);
  for (const m of text.matchAll(/url\(([^)]*)\)/g)) if (!m[1].trim().replace(/['"]/g, '').startsWith('#')) err(f, `external url(${m[1]})`);
  if (/@import|<style/i.test(text)) err(f, 'embedded stylesheet');
  if (/font-family|<text/i.test(text)) err(f, 'uses text/fonts');
}

// Manifest checks
const manifestPath = join(root, 'assets', 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : [];
const ids = new Set();
const CATS = new Set(['ui', 'app-icon', 'favicon', 'illustration', 'mark']);
for (const m of manifest) {
  const where = `manifest[${m.id}]`;
  for (const k of ['id', 'name', 'category', 'tags', 'file']) if (m[k] === undefined) err(where, `missing ${k}`);
  if (ids.has(m.id)) err(where, 'duplicate id');
  ids.add(m.id);
  if (!CATS.has(m.category)) err(where, `unknown category ${m.category}`);
  if (!existsSync(join(root, 'assets', m.file))) err(where, `file not found ${m.file}`);
  const t = m.tags || [];
  if (t.length < 3 || t.length > 5) err(where, `has ${t.length} tags (need 3-5)`);
  if (new Set(t).size !== t.length) err(where, 'duplicate tags');
  for (const tag of t) if (!tag || tag !== tag.toLowerCase() || /\s/.test(tag)) err(where, `bad tag "${tag}"`);
}
for (const f of files) if (!ids.has(f.replace(/\.svg$/, ''))) err(f, 'not listed in manifest');

const counts = {};
for (const m of manifest) counts[m.category] = (counts[m.category] || 0) + 1;
console.log(`Checked ${files.length} SVG files, ${manifest.length} manifest entries`, counts);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n` + errors.join('\n'));
  process.exit(1);
}
console.log('All assets valid.');
