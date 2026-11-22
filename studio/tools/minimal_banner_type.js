// Minimal banner type: the two lines beneath the crown, Bodoni Moda + Cormorant Garamond, silver on the sky.
// usage: node tools/minimal_banner_type.js <sky.png> <out.png>
const {chromium} = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [src, out] = process.argv.slice(2);
  const fonts = path.resolve(__dirname, '..', 'public', 'fonts-editorial');
  const img = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  const html = `<!doctype html><html><head><style>
  @font-face{font-family:'Bodoni Moda';src:url('file://${fonts}/bodoni-moda-latin-400-normal.woff2')}
  @font-face{font-family:'Cormorant Garamond';src:url('file://${fonts}/cormorant-garamond-latin-500-normal.woff2');font-weight:500}
  html,body{margin:0;width:2560px;height:1440px;overflow:hidden}
  .bg{position:absolute;inset:0;background:url('${img}')}
  .n{position:absolute;top:800px;width:100%;text-align:center;font-family:'Bodoni Moda';font-size:64px;letter-spacing:0.3em;padding-left:0.3em;line-height:1;color:#D9E3F2}
  .t{position:absolute;top:896px;width:100%;display:flex;justify-content:center;align-items:center;gap:28px;font-family:'Cormorant Garamond';font-weight:500;font-size:24px;letter-spacing:0.55em;color:#D9E3F2;opacity:.82}
  .r{width:70px;height:1.5px;background:#397DFF;opacity:.9}
  </style></head><body><div class="bg"></div><div class="n">MILLIONAIRE HABITS OS</div>
  <div class="t"><div class="r"></div><span style="padding-left:.55em">ENGINEER YOUR OWN GREATNESS.</span><div class="r"></div></div></body></html>`;
  const tmp = out + '.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 2560, height: 1440}});
  await p.goto('file://' + path.resolve(tmp)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({path: out}); await b.close(); fs.unlinkSync(tmp); console.log('wrote', out);
})();
