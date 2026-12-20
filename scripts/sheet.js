// Dev helper: renders a contact sheet PNG of assets with headless Chrome.
// Usage: node scripts/sheet.js <outDir> <filterRegex> [cellPx]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const [outDir, filter = '.', cell = '72'] = process.argv.slice(2);
const re = new RegExp(filter);
const items = JSON.parse(readFileSync(join(root, 'assets/manifest.json'), 'utf8')).filter((m) => re.test(m.id) || re.test(m.category));
const cols = +(process.argv[5] || 12), c = +cell;
const html = `<html><body style="margin:0;font:9px sans-serif;background:#fff;display:grid;grid-template-columns:repeat(${cols},${c + 28}px)">` +
  items.map((m) => `<div style="padding:4px;text-align:center;overflow:hidden"><img style="width:${c}px;height:${c}px;object-fit:contain;background:#eee" src="file:///${join(root, 'assets', m.file).replace(/\\/g, '/')}"><div>${m.id}</div></div>`).join('') + '</body></html>';
const htmlPath = join(outDir, 'sheet.html');
writeFileSync(htmlPath, html);
const h = Math.ceil(items.length / cols) * (c + 24) + 10;
const png = join(outDir, 'sheet.png');
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless', '--disable-gpu', '--allow-file-access-from-files', `--screenshot=${png}`, `--window-size=${cols * (c + 28)},${h}`, htmlPath], { stdio: 'ignore' });
console.log(png, items.length);
