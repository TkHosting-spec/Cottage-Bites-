// Minimal banner type: the two lines beneath the crown, Bodoni Moda + Cormorant Garamond, silver on the sky.
// usage: node tools/minimal_banner_type.js <sky.png> <out.png>
const {chromium} = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [src, out] = process.argv.slice(2);
  const fonts = path.resolve(__dirname, '..', 'public', 'fonts-editorial');
  const img = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  const html = `<!doctype html><html><head><style>
  @font-face{font-family:'Bodoni Moda';src:url('file://${fonts}/bodoni-moda-latin-400-normal.woff2')}
  @font-face{font-family:'Bodoni Moda';src:url('file://${fonts}/bodoni-moda-latin-500-normal.woff2');font-weight:500}
  html,body{margin:0;width:2560px;height:1440px;overflow:hidden}
  .bg{position:absolute;inset:0;background:url('${img}')}
  .n{position:absolute;top:762px;width:100%;text-align:center;font-family:'Bodoni Moda';font-weight:500;font-size:84px;letter-spacing:0.22em;padding-left:0.22em;line-height:1;color:#F2F6FC;text-shadow:0 0 24px rgba(0,0,0,.9),0 2px 6px rgba(0,0,0,.8)}
  .t{position:absolute;top:884px;width:100%;display:flex;justify-content:center;align-items:center;gap:30px;font-family:'Bodoni Moda';font-weight:500;font-size:36px;letter-spacing:0.36em;color:#E4EBF6;text-shadow:0 0 18px rgba(0,0,0,.95),0 1px 4px rgba(0,0,0,.9)}
  .r{width:90px;height:2px;background:#397DFF}
  </style></head><body><div class="bg"></div><div class="n">MILLIONAIRE HABITS OS</div>
  <div class="t"><div class="r"></div><span style="padding-left:.36em">ENGINEER YOUR OWN GREATNESS.</span><div class="r"></div></div></body></html>`;
  const tmp = out + '.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 2560, height: 1440}});
  await p.goto('file://' + path.resolve(tmp)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({path: out}); await b.close(); fs.unlinkSync(tmp); console.log('wrote', out);
})();
