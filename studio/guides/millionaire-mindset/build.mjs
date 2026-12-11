// Millionaire Mindset: prints the landscape slide guide to PDF. usage: node build.mjs <out.pdf>
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const here = path.dirname(new URL(import.meta.url).pathname);
const b = await chromium.launch();
const pg = await b.newPage({viewport: {width: 1280, height: 720}});
await pg.goto('file://' + path.join(here, 'guide.html'));
await pg.evaluate(() => document.fonts.ready);
await pg.waitForTimeout(400);
await pg.pdf({path: process.argv[2], width: '1280px', height: '720px', printBackground: true, preferCSSPageSize: true});
await b.close();
console.log('wrote', process.argv[2]);
