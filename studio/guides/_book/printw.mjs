// Prints a landscape guide (<slug>/wide.html) at the original 900 x 507.36 pt size and checks overflow.
// usage: node guides/_book/printw.mjs <slug> <out.pdf> [pngDir]
import path from 'node:path';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const here = path.dirname(new URL(import.meta.url).pathname);
const [slug, out, pngDir] = process.argv.slice(2);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1200, height: 677}});
const errs = [];
pg.on('pageerror', (e) => errs.push(String(e)));
pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto('file://' + path.join(here, '..', slug, 'wide.html'));
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(600);
const over = await pg.evaluate(() => [...document.querySelectorAll('.pg')].map((p, i) => {
  const r = p.getBoundingClientRect(); let bad = [];
  p.querySelectorAll('.cols2').forEach((c) => { if (c.scrollWidth > c.clientWidth + 2) bad.push('cols'); });
  p.querySelectorAll('.in *, .sp-l *, .sp-r *').forEach((c) => { const q = c.getBoundingClientRect(); if (q.height && q.width && (q.bottom > r.bottom - 44 || q.right > r.right - 8)) bad.push((c.className || c.tagName) + ''); });
  return bad.length ? `${i + 1}:${[...new Set(bad)].slice(0, 3).join(',')}` : 0; }).filter(Boolean));
const n = await pg.evaluate(() => document.querySelectorAll('.pg').length);
await pg.pdf({path: out, printBackground: true, preferCSSPageSize: true});
if (pngDir) {
  fs.mkdirSync(pngDir, {recursive: true});
  for (const f of fs.readdirSync(pngDir)) fs.unlinkSync(path.join(pngDir, f));
  const els = await pg.$$('.pg');
  for (let i = 0; i < els.length; i++) await els[i].screenshot({path: path.join(pngDir, `p${String(i + 1).padStart(2, '0')}.png`)});
}
await b.close();
console.log(JSON.stringify({slug, pages: n, overflow: over, errors: errs}));
