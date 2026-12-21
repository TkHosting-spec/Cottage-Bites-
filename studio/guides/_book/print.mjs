// Prints a portrait book guide to PDF and checks every page for overflow.
// usage: node guides/_book/print.mjs <slug> <out.pdf> [pngDir]
import path from 'node:path';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const here = path.dirname(new URL(import.meta.url).pathname);
const [slug, out, pngDir] = process.argv.slice(2);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 672, height: 960}});
const errs = [];
pg.on('pageerror', (e) => errs.push(String(e)));
pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await pg.goto('file://' + path.join(here, '..', slug, 'book.html'));
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(500);
const over = await pg.evaluate(() => [...document.querySelectorAll('.pg')].map((p, i) => {
  const r = p.getBoundingClientRect(); const inn = p.querySelector('.in'); if (!inn) return 0;
  let bad = 0;
  inn.querySelectorAll('*').forEach((c) => { const q = c.getBoundingClientRect(); if (q.height && (q.bottom > r.bottom - 52 || q.right > r.right - 20)) bad++; });
  return bad ? i + 1 : 0; }).filter(Boolean));
const n = await pg.evaluate(() => document.querySelectorAll('.pg').length);
await pg.pdf({path: out, width: '7in', height: '10in', printBackground: true, preferCSSPageSize: true});
if (pngDir) {
  fs.mkdirSync(pngDir, {recursive: true});
  const els = await pg.$$('.pg');
  for (let i = 0; i < els.length; i++) await els[i].screenshot({path: path.join(pngDir, `p${String(i + 1).padStart(2, '0')}.png`)});
}
await b.close();
console.log(JSON.stringify({out, pages: n, overflow: over, errors: errs}));
