// node guides2/_rt/build.mjs <slug> <out.pdf>  : renders guides2/<slug>/index.html, checks overflow, writes PDF
import path from 'node:path'; import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const here = path.dirname(new URL(import.meta.url).pathname);
const [slug, out] = process.argv.slice(2);
const b = await chromium.launch(); const pg = await b.newPage({viewport: {width: 1200, height: 677}});
const errs = []; pg.on('pageerror', (e) => errs.push(String(e))); pg.on('requestfailed', (r) => errs.push('missing ' + r.url()));
await pg.goto('file://' + path.join(here, '..', slug, 'index.html')); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(500);
const over = await pg.evaluate(() => [...document.querySelectorAll('.pg')].map((s, i) => { const r = s.getBoundingClientRect(); const bad = [];
  s.querySelectorAll('h1,h2,h3,h4,p,li,td,th,.ck,.box,.card').forEach((c) => { const q = c.getBoundingClientRect(); if (q.width && (q.bottom > r.bottom - 4 || q.right > r.right - 2 || q.top < r.top) && !c.closest('.bleed')) bad.push((c.textContent || '').trim().slice(0, 30)); });
  s.querySelectorAll('.ov').forEach((c) => { if (c.scrollHeight > c.clientHeight + 2) bad.push('scroll:' + (c.textContent || '').trim().slice(0, 30)); });
  return bad.length ? {page: i + 1, bad: bad.slice(0, 3)} : null; }).filter(Boolean));
await pg.pdf({path: out, width: '1200px', height: '676.16px', printBackground: true, preferCSSPageSize: true});
await b.close(); console.log(JSON.stringify({slug, overflow: over, errors: errs}));
