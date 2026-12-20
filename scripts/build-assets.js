// Writes every authored asset to assets/svg/*.svg and assets/manifest.json.
// Usage: node scripts/build-assets.js
import { readdirSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'scripts', 'sources');
const outDir = join(root, 'assets', 'svg');

const ORDER = ['ui', 'app', 'favicon', 'illustration', 'mark'];
const files = readdirSync(srcDir).filter((f) => f.endsWith('.js'))
  .sort((a, b) => ORDER.findIndex((p) => a.startsWith(p)) - ORDER.findIndex((p) => b.startsWith(p)) || a.localeCompare(b));

const all = [];
for (const f of files) {
  const mod = await import(pathToFileURL(join(srcDir, f)).href);
  const items = typeof mod.default === 'function' ? await mod.default() : mod.default;
  for (const it of items) all.push({ ...it, source: f });
}

const errors = [];
const names = new Set();
const hashes = new Map();
for (const a of all) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.name)) errors.push(`bad name ${a.name}`);
  if (names.has(a.name)) errors.push(`duplicate name ${a.name} (${a.source})`);
  names.add(a.name);
  const h = createHash('sha1').update(a.svg.replace(/id="[^"]*"|url\(#[^)]*\)/g, '')).digest('hex');
  if (hashes.has(h)) errors.push(`identical artwork: ${a.name} == ${hashes.get(h)}`);
  hashes.set(h, a.name);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
const manifest = all.map((a) => {
  writeFileSync(join(outDir, `${a.name}.svg`), a.svg + '\n');
  return { id: a.name, name: a.title || a.name.replace(/-/g, ' '), category: a.category, tags: a.tags, file: `svg/${a.name}.svg` };
});
writeFileSync(join(root, 'assets', 'manifest.json'), JSON.stringify(manifest, null, 0).replace(/},{/g, '},\n{') + '\n');

const counts = {};
for (const m of manifest) counts[m.category] = (counts[m.category] || 0) + 1;
console.log(`Wrote ${manifest.length} assets`, counts);
