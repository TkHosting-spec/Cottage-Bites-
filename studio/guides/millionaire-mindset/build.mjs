// Millionaire Mindset: builds the PDF. Cover = a blueprint elevation of six stacked levels topped by the brand star.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');

const here = path.dirname(new URL(import.meta.url).pathname);
let html = fs.readFileSync(path.join(here, 'guide.html'), 'utf8');
const dims = (x1, y1, x2, y2, label) => `<g stroke="#397DFF" stroke-width=".25" fill="none"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line x1="${x1 - 1.4}" y1="${y1}" x2="${x1 + 1.4}" y2="${y1}"/><line x1="${x2 - 1.4}" y1="${y2}" x2="${x2 + 1.4}" y2="${y2}"/></g><text x="${x1 + 2.4}" y="${(y1 + y2) / 2}" font-family="MN" font-size="2.3" fill="#8DB5FF" letter-spacing=".2">${label}</text>`;
let levels = '';
const names = ['FOUNDATION · TIME', 'OWNERSHIP', 'SETBACKS = DATA', 'OPPORTUNITY', 'MONEY SYSTEM', 'AUTOMATION'];
for (let i = 0; i < 6; i++) {
  const w = 92 - i * 6.5, x = 105 - w / 2, y = 178 - i * 20, on = i === 0;
  levels += `<rect x="${x}" y="${y}" width="${w}" height="16.5" fill="${i === 0 ? 'rgba(57,125,255,.38)' : 'rgba(57,125,255,.08)'}" stroke="#397DFF" stroke-width=".4"/>`;
  levels += `<g stroke="#397DFF" stroke-width=".18" opacity=".7">${Array.from({length: Math.floor(w / 6)}, (_, k) => `<line x1="${x + 3 + k * 6}" y1="${y + 3}" x2="${x + 3 + k * 6}" y2="${y + 13.5}"/>`).join('')}</g>`;
  levels += `<text x="${x + 3}" y="${y + 10}" font-family="MN" font-size="2.6" fill="#DCE7FA" letter-spacing=".25">L${i + 1}  ${names[i]}</text>`;
  levels += dims(x + w + 6, y, x + w + 6, y + 16.5, `0${i + 1}`);
}
const cx = 105, cy = 46, S = 15;
const star = [1, 0.5, 0.2].map((k, i) => { const s = S * k, t = s * 0.075; const p = [[0, -s], [t, -t], [s, 0], [t, t], [0, s], [-t, t], [-s, 0], [-t, -t]].map(([x, y]) => `${cx + x},${cy + y}`).join(' '); return `<polygon points="${p}" fill="${['#397DFF', '#8DB5FF', '#FFFFFF'][i]}"/>`; }).join('');
const svg = `<svg viewBox="0 0 210 297" preserveAspectRatio="none"><defs><radialGradient id="g"><stop offset="0" stop-color="#397DFF" stop-opacity=".5"/><stop offset="1" stop-color="#397DFF" stop-opacity="0"/></radialGradient></defs>
<circle cx="${cx}" cy="${cy}" r="30" fill="url(#g)"/>
<g stroke="#397DFF" stroke-width=".3" opacity=".6"><line x1="105" y1="62" x2="105" y2="78" stroke-dasharray="1 1.4"/><line x1="10" y1="198" x2="200" y2="198"/><line x1="10" y1="196" x2="10" y2="200"/><line x1="200" y1="196" x2="200" y2="200"/></g>
<text x="105" y="203.5" text-anchor="middle" font-family="MN" font-size="2.2" fill="#8DB5FF" letter-spacing=".3">GROUND LEVEL · START HERE</text>
${levels}${star}</svg>`;
const cover = `<section class="cover">${svg}<div class="t">Millionaire Habits OS<br>Drawing 01 / 09<br>Sheet: The Foundation</div><h1>Millionaire<br>Mindset<span>The Foundation of Your Success</span></h1><div class="b"><span>Six levels · one build</span><span>by Tk</span></div></section>`;
html = html.replace('<!--COVER-->', cover);
const tmp = path.join(here, '.build.html');
fs.writeFileSync(tmp, html);
const b = await chromium.launch();
const pg = await b.newPage();
await pg.goto('file://' + tmp);
await pg.evaluate(() => document.fonts.ready);
const out = process.argv[2];
await pg.pdf({path: out, format: 'A4', printBackground: true, preferCSSPageSize: true, displayHeaderFooter: true, headerTemplate: '<span></span>',
  footerTemplate: '<div style="width:100%;padding:0 20mm 0 24mm;font-family:Courier,monospace;font-size:7px;letter-spacing:.2em;color:#5C7299;display:flex;justify-content:space-between;text-transform:uppercase"><span>Millionaire Mindset · Millionaire Habits OS</span><span class="pageNumber"></span></div>'});
await b.close(); fs.unlinkSync(tmp);
console.log('wrote', out);
