// Prints a landscape slide guide to PDF. usage: node guides/build.mjs <slug> <out.pdf>
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const here = path.dirname(new URL(import.meta.url).pathname);
const [slug, out] = process.argv.slice(2);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1280, height: 720}});
const errs = [];
pg.on('pageerror', (e) => errs.push(String(e)));
await pg.goto('file://' + path.join(here, slug, 'guide.html'));
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(400);
// overflow check: any slide whose content spills past its box
const over = await pg.evaluate(() => [...document.querySelectorAll('.s:not(.cover)')].map((s, i) => {
  const r = s.getBoundingClientRect(); let bad = 0;
  s.querySelectorAll(':scope > *:not(svg.sky):not(.ft):not(.fullart)').forEach((c) => { const q = c.getBoundingClientRect(); if (q.bottom > r.bottom - 60 || q.right > r.right + 1) bad++; });
  return bad ? i + 2 : 0; }).filter(Boolean));
await pg.pdf({path: out, width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true});
await b.close();
console.log('wrote', out, 'slides:', await (async () => 0)(), 'overflow slides:', JSON.stringify(over), 'errors:', JSON.stringify(errs));
