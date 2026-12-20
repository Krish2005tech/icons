// End-to-end checks in a real browser (Chrome/Edge via puppeteer-core):
//  - colour modes (B&W, grayscale, invert, monochrome) verified pixel by pixel
//  - PNG / WebP / JPG exports decode with the right size and type
//  - ICO header + embedded PNGs, favicon pack zip contents
//  - UI: virtualised grid, search, chips, modal keyboard navigation
// Usage: npm run test:export   (set CHROME_PATH to override the browser)
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';

const CANDIDATES = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const executablePath = CANDIDATES.find((p) => existsSync(p));
if (!executablePath) { console.error('No Chrome/Edge found; set CHROME_PATH'); process.exit(1); }

const SAMPLE = ['rocket', 'cloud-sun', 'shopping-cart', 'app-camera', 'app-heart', 'fav-a-rounded', 'fav-bolt-bold',
  'mark-petal-6', 'mark-mosaic-0123', 'illo-rocket-phone-hero', 'illo-cat-plane-duo', 'app-music-notes'];

const server = await createServer({ server: { port: 5199, strictPort: false }, logLevel: 'error' });
await server.listen();
const url = server.resolvedUrls.local[0];
const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox'] });
let failed = 0;
const check = (ok, msg) => { console.log(`${ok ? '  ✓' : '  ✗'} ${msg}`); if (!ok) failed++; };

try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => check(false, `page error: ${e.message}`));
  await page.setViewport({ width: 1280, height: 900 });
  const svgRequests = new Set();
  page.on('request', (r) => { if (/\/svg\/[^/]+\.svg$/.test(r.url())) svgRequests.add(r.url()); });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => document.querySelectorAll('.tile.loaded').length >= 24, { timeout: 10000 }).catch(() => {});
  const lazyStats = await page.evaluate(() => ({
    loaded: document.querySelectorAll('.tile.loaded').length,
    skeletons: document.querySelectorAll('.thumb.skeleton').length,
  }));

  console.log('Conversions:');
  const results = await page.evaluate(async (ids) => {
    const c = await import('/src/convert.js');
    const JSZip = c.JSZip;
    const manifest = await (await fetch('./manifest.json')).json();
    const pixels = async (text, mode, extra = {}) => {
      const t = c.transformSvg(text, { mode, ...extra });
      const cv = await c.rasterize(t, 96);
      return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    };
    const decode = async (blob) => { const b = await createImageBitmap(blob); return [b.width, b.height]; };
    const out = [];
    for (const id of ids) {
      const item = manifest.find((m) => m.id === id);
      const text = await c.fetchSvg(item);
      const r = { id, category: item.category };
      const orig = await pixels(text, 'original');
      const bw = await pixels(text, 'bw');
      const gray = await pixels(text, 'grayscale');
      const inv = await pixels(text, 'invert');
      const mono = await pixels(text, 'mono', { mono: '#ff0000' });
      let invEdge = 0, opaque = 0, bwBad = 0, grayBad = 0, invBad = 0, monoBad = 0, colourful = 0;
      for (let i = 0; i < orig.length; i += 4) {
        if (orig[i + 3] !== 255) continue;
        opaque++;
        if (Math.max(orig[i], orig[i + 1], orig[i + 2]) - Math.min(orig[i], orig[i + 1], orig[i + 2]) > 30) colourful++;
        if (bw[i + 3] === 255 && !((bw[i] === 0 || bw[i] === 255) && bw[i] === bw[i + 1] && bw[i] === bw[i + 2])) bwBad++;
        if (gray[i + 3] === 255 && (Math.abs(gray[i] - gray[i + 1]) > 1 || Math.abs(gray[i] - gray[i + 2]) > 1)) grayBad++;
        if (inv[i + 3] === 255 && [0, 1, 2].some((k) => Math.abs(inv[i + k] - (255 - orig[i + k])) > 3)) {
          // filtered layers can be resampled slightly differently at shape edges; only interior pixels must match exactly
          const W = 96 * 4, same = (j) => j >= 0 && j < orig.length && [0, 1, 2, 3].every((k) => Math.abs(orig[j + k] - orig[i + k]) <= 2);
          if ([i - 4, i + 4, i - W, i + W].every(same)) invBad++; else invEdge++;
        }
        if (mono[i + 3] === 255 && (Math.abs(mono[i + 1] - mono[i + 2]) > 1 || mono[i] < 254)) monoBad++;
      }
      Object.assign(r, { invEdge, opaque, colourful, bwBad, grayBad, invBad, monoBad });
      // raster formats
      r.formats = {};
      for (const format of ['png', 'webp', 'jpg']) {
        const { blob } = await c.exportAsset(text, { format, size: 128, mode: 'bw' });
        r.formats[format] = [blob.type, ...(await decode(blob))];
      }
      // svg export bakes the filter in and stays valid XML
      const { blob: svgBlob } = await c.exportAsset(text, { format: 'svg', mode: 'bw', bg: '#000000' });
      const svgOut = await svgBlob.text();
      r.svgOk = !new DOMParser().parseFromString(svgOut, 'image/svg+xml').querySelector('parsererror') && svgOut.includes('feComponentTransfer') && svgOut.includes('fill="#000000"');
      // ico
      const { blob: ico } = await c.exportAsset(text, { format: 'ico', mode: 'original' });
      const dv = new DataView(await ico.arrayBuffer());
      const n = dv.getUint16(4, true);
      const entries = [];
      for (let k = 0; k < n; k++) {
        const p = 6 + k * 16, off = dv.getUint32(p + 12, true);
        entries.push({ w: dv.getUint8(p) || 256, png: dv.getUint32(off) === 0x89504e47 });
      }
      r.ico = { type: dv.getUint16(2, true), entries };
      out.push(r);
    }
    // favicon pack for one asset
    const fav = manifest.find((m) => m.id === ids[5]);
    const zipBlob = await c.makeFaviconPack(await c.fetchSvg(fav), { mode: 'original', bg: 'transparent' }, 'Test');
    const zip = await JSZip.loadAsync(zipBlob);
    const files = Object.keys(zip.files).sort();
    const sizes = {};
    for (const f of files.filter((f) => f.endsWith('.png'))) sizes[f] = await decode(new Blob([await zip.file(f).async('uint8array')], { type: 'image/png' }));
    const manifestJson = JSON.parse(await zip.file('site.webmanifest').async('string'));
    return { out, pack: { files, sizes, icons: manifestJson.icons.length } };
  }, SAMPLE);

  for (const r of results.out) {
    console.log(` ${r.id} (${r.category}, ${r.opaque} opaque px)`);
    check(r.opaque > 0, 'renders visible pixels');
    check(r.bwBad === 0, `B&W output is pure black/white (${r.bwBad} bad px)`);
    check(r.grayBad === 0, `grayscale has no colour (${r.grayBad} bad px)`);
    check(r.invBad === 0 && r.invEdge < r.opaque * 0.02, `invert = 255 - original (${r.invBad} interior mismatches, ${r.invEdge} anti-aliased edge px)`);
    check(r.monoBad === 0, `monochrome #ff0000 maps to red-white scale (${r.monoBad} bad px)`);
    const exp = r.category === 'illustration' ? [128, 96] : [128, 128];
    for (const [fmt, [type, w, h]] of Object.entries(r.formats)) {
      check(type === { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg' }[fmt] && w === exp[0] && h === exp[1], `${fmt.toUpperCase()} ${type} ${w}x${h}`);
    }
    check(r.svgOk, 'SVG export with B&W + black background is valid and baked');
    check(r.ico.type === 1 && r.ico.entries.map((e) => e.w).join() === '16,32,48,256' && r.ico.entries.every((e) => e.png), `ICO with ${r.ico.entries.map((e) => e.w).join('/')} PNG entries`);
  }
  console.log(' favicon pack:', results.pack.files.join(', '));
  const need = ['favicon.ico', 'favicon-16x16.png', 'favicon-32x32.png', 'apple-touch-icon.png', 'android-chrome-192x192.png', 'android-chrome-512x512.png', 'site.webmanifest', 'favicon-snippet.html'];
  check(need.every((f) => results.pack.files.includes(f)), 'pack contains all required files');
  const s = results.pack.sizes;
  check(s['favicon-16x16.png'][0] === 16 && s['favicon-32x32.png'][0] === 32 && s['apple-touch-icon.png'][0] === 180 && s['android-chrome-192x192.png'][0] === 192 && s['android-chrome-512x512.png'][0] === 512, 'pack PNG sizes are 16/32/180/192/512');

  console.log('UI:');
  check(svgRequests.size > 0 && svgRequests.size < 150, `lazy loading: only ${svgRequests.size} thumbnails fetched on first paint (of 1060)`);
  check(lazyStats.loaded > 0, `${lazyStats.loaded} visible tiles loaded and faded in, ${lazyStats.skeletons} still showing skeleton`);
  const tiles = await page.$$eval('.tile', (t) => t.length);
  check(tiles > 20 && tiles < 400, `grid is virtualised (${tiles} tiles in DOM for 1000+ assets)`);
  await page.keyboard.press('/');
  check(await page.evaluate(() => document.activeElement.id === 'q'), '"/" focuses search');
  await page.keyboard.type('cloud');
  await page.waitForSelector('#suggest:not([hidden]) .chip');
  const sugg = await page.$$eval('#suggest .chip', (c) => c.map((x) => x.dataset.tag));
  check(sugg.includes('cloud'), `suggestions shown (${sugg.slice(0, 5).join(', ')})`);
  await page.keyboard.type(' rain');
  await new Promise((r) => setTimeout(r, 200));
  const cnt = await page.$eval('#count', (e) => e.textContent);
  const titles = await page.$$eval('.tile', (t) => t.map((x) => x.title.toLowerCase()));
  check(titles.length > 0 && titles.every((n) => n.includes('cloud') && n.includes('rain')), `multi-term AND search: ${cnt}, every hit matches both terms`);
  await page.evaluate(() => { document.getElementById('q').value = ''; document.getElementById('q').dispatchEvent(new Event('input')); });
  await page.click('[data-tag="weather"]').catch(async () => { await page.evaluate(() => document.querySelector('#popular [data-tag]').click()); });
  await new Promise((r) => setTimeout(r, 200));
  const chips = await page.$$eval('#activeChips .chip', (c) => c.map((x) => x.dataset.chip));
  check(chips.length > 0, `clickable tag chip added filter: ${chips.join(', ')}`);
  await page.evaluate(() => { document.querySelectorAll('#activeChips .chip').forEach((c) => c.click()); });
  await page.click('[data-cat="illustration"]');
  await new Promise((r) => setTimeout(r, 100));
  const cats = await page.$$eval('.tile', (t) => [...new Set(t.map((x) => x.className.match(/cat-(\S+)/)[1]))]);
  check(cats.length === 1 && cats[0] === 'illustration', 'category tab filters grid');
  await page.click('.tile');
  await page.waitForSelector('#modal:not([hidden])');
  const first = await page.$eval('#mTitle', (e) => e.textContent);
  await page.keyboard.press('ArrowRight');
  const second = await page.$eval('#mTitle', (e) => e.textContent);
  check(first !== second, `→ navigates to next asset (${first} → ${second})`);
  await page.keyboard.press('ArrowLeft');
  check((await page.$eval('#mTitle', (e) => e.textContent)) === first, '← navigates back');
  await page.click('[data-name="mode"] [data-v="bw"]');
  await page.click('[data-name="format"] [data-v="png"]');
  await page.click('[data-name="size"] [data-v="256"]');
  await new Promise((r) => setTimeout(r, 500));
  check(await page.$eval('#mActual', (i) => i.naturalWidth === 256), 'live raster preview at chosen size');
  await page.screenshot({ path: `${process.env.SHOT_DIR || tmpdir()}/glyphvault-modal.png` });
  await page.keyboard.press('Escape');
  check(await page.$eval('#modal', (m) => m.hidden), 'Esc closes modal');
  await page.click('[data-cat="all"]');
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.click('#themeBtn');
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  check(before !== after && ['dark', 'light'].includes(after), `theme toggles (${before} → ${after})`);
  if (after !== 'dark') await page.click('#themeBtn');
  await page.screenshot({ path: `${process.env.SHOT_DIR || tmpdir()}/glyphvault-grid-dark.png` });
  await page.click('#themeBtn');
} finally {
  await browser.close();
  await server.close();
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
