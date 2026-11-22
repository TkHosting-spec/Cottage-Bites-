// Cinematic banner type: MILLIONAIRE HABITS OS + ENGINEER YOUR OWN GREATNESS. set beneath the lit crown (Outfit).
// usage: node tools/cine_type.js <render.png> <out.png> <W> <H> <nameTopPx> <scale>
const {chromium} = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [src, out, W, H, top, sc] = process.argv.slice(2);
  const s = +sc;
  const fonts = path.resolve(__dirname, '..', 'public', 'fonts3d');
  const img = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  const html = `<!doctype html><html><head><style>
  @font-face{font-family:'Outfit';src:url('file://${fonts}/Outfit_500Medium.ttf');font-weight:500}
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#000}
  .bg{position:absolute;inset:0;background:url('${img}') center/cover}
  .n{position:absolute;top:${top}px;width:100%;text-align:center;font-family:'Outfit';font-weight:500;font-size:${64 * s}px;letter-spacing:.2em;padding-left:.2em;line-height:1;color:#E6ECF6;text-shadow:0 0 ${20 * s}px rgba(0,0,0,.9)}
  .t{position:absolute;top:${+top + 92 * s}px;width:100%;text-align:center;font-family:'Outfit';font-weight:500;font-size:${25 * s}px;letter-spacing:.42em;padding-left:.42em;line-height:1;color:#C9D3E3;text-shadow:0 0 ${14 * s}px rgba(0,0,0,.95)}
  </style></head><body><div class="bg"></div><div class="n">MILLIONAIRE HABITS OS</div><div class="t">ENGINEER YOUR OWN GREATNESS.</div></body></html>`;
  const tmp = out + '.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: +W, height: +H}});
  await p.goto('file://' + path.resolve(tmp)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({path: out}); await b.close(); fs.unlinkSync(tmp); console.log('wrote', out);
})();
