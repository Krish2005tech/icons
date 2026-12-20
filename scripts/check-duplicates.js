// Perceptual near-duplicate check: renders every asset to a 32x32 grayscale+alpha
// thumbnail in Chrome, subtracts the category's mean image (so shared scaffolding like
// app-icon tiles or empty-state cards doesn't count) and reports pairs whose residuals
// have cosine similarity above the threshold. Usage: node scripts/check-duplicates.js [0.92]
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import { existsSync } from 'node:fs';

const threshold = +(process.argv[2] || 0.92);
const executablePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).find((p) => existsSync(p));
const server = await createServer({ server: { port: 5198 }, logLevel: 'error' });
await server.listen();
const browser = await puppeteer.launch({ executablePath, headless: true });
try {
  const page = await browser.newPage();
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle0' });
  const pairs = await page.evaluate(async (threshold) => {
    const manifest = await (await fetch('./manifest.json')).json();
    const S = 32;
    const canvas = Object.assign(document.createElement('canvas'), { width: S, height: S });
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const vecs = [];
    for (const m of manifest) {
      const img = new Image();
      img.src = m.file;
      await img.decode();
      ctx.clearRect(0, 0, S, S);
      ctx.drawImage(img, 0, 0, S, S);
      const d = ctx.getImageData(0, 0, S, S).data;
      const v = new Float32Array(S * S * 2);
      for (let i = 0, j = 0; i < d.length; i += 4, j += 2) {
        v[j] = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / 255 * (d[i + 3] / 255);
        v[j + 1] = d[i + 3] / 255;
      }
      vecs.push({ m, v });
    }
    const means = {};
    for (const { m, v } of vecs) {
      const e = means[m.category] || (means[m.category] = { n: 0, v: new Float32Array(v.length) });
      e.n++;
      for (let i = 0; i < v.length; i++) e.v[i] += v[i];
    }
    for (const { m, v } of vecs) {
      const e = means[m.category];
      let norm = 0;
      for (let i = 0; i < v.length; i++) { v[i] -= e.v[i] / e.n; norm += v[i] * v[i]; }
      norm = Math.sqrt(norm) || 1;
      for (let i = 0; i < v.length; i++) v[i] /= norm;
    }
    const out = [];
    for (let a = 0; a < vecs.length; a++) for (let b = a + 1; b < vecs.length; b++) {
      if (vecs[a].m.category !== vecs[b].m.category) continue;
      const x = vecs[a].v, y = vecs[b].v;
      let dot = 0;
      for (let i = 0; i < x.length; i++) dot += x[i] * y[i];
      if (dot > threshold) out.push([vecs[a].m.id, vecs[b].m.id, +dot.toFixed(4)]);
    }
    return out.sort((p, q) => q[2] - p[2]);
  }, threshold);
  console.log(`${pairs.length} pair(s) with similarity above ${threshold}:`);
  for (const p of pairs) console.log(`  ${p[2]}  ${p[0]}  ~  ${p[1]}`);
} finally {
  await browser.close();
  await server.close();
}
