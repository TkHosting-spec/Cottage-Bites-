// Banner typography compositor: sets MILLIONAIRE HABITS OS above the crown and the tagline beneath the dais,
// over the Cycles render, using the brand's editorial faces (Bodoni Moda, Cormorant Garamond; SIL OFL 1.1).
// usage: node tools/banner_compose.js <render.png> <out.png> [nameTopPx] [tagTopPx]
const {chromium} = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const [src, out, nameTop = '548', tagTop = '900'] = process.argv.slice(2);
  const fonts = path.resolve(__dirname, '..', 'public', 'fonts-editorial');
  const img = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  const html = `<!doctype html><html><head><style>
    @font-face{font-family:'Bodoni Moda';src:url('file://${fonts}/bodoni-moda-latin-400-normal.woff2');font-weight:400}
    @font-face{font-family:'Cormorant Garamond';src:url('file://${fonts}/cormorant-garamond-latin-500-normal.woff2');font-weight:500}
    html,body{margin:0;width:2560px;height:1440px;overflow:hidden;background:#000}
    .bg{position:absolute;inset:0;background:url('${img}') center/cover}
    .veil{position:absolute;left:50%;transform:translateX(-50%);border-radius:50%;filter:blur(40px);background:rgba(2,4,10,0.38)}
    .name{position:absolute;left:0;width:100%;text-align:center;font-family:'Bodoni Moda';font-weight:400;font-size:74px;letter-spacing:0.26em;padding-left:0.26em;line-height:1;
      background:linear-gradient(180deg,#ffffff 0%,#e3eaf6 45%,#a9b6cb 100%);-webkit-background-clip:text;color:transparent;
      filter:drop-shadow(0 2px 14px rgba(0,0,0,0.75))}
    .tag{position:absolute;left:0;width:100%;display:flex;justify-content:center;align-items:center;gap:30px;font-family:'Cormorant Garamond';font-weight:500;font-size:27px;letter-spacing:0.52em;
      color:#dfe7f3;filter:drop-shadow(0 1px 8px rgba(0,0,0,0.85))}
    .rule{width:90px;height:1.5px;background:linear-gradient(90deg,rgba(57,125,255,0),#397DFF)}
    .rule.r{background:linear-gradient(90deg,#397DFF,rgba(57,125,255,0))}
  </style></head><body>
    <div class="bg"></div>
    <div class="veil" style="top:${+nameTop - 40}px;width:1500px;height:150px"></div>
    <div class="veil" style="top:${+tagTop - 30}px;width:1100px;height:100px"></div>
    <div class="name" style="top:${nameTop}px">MILLIONAIRE HABITS OS</div>
    <div class="tag" style="top:${tagTop}px"><div class="rule"></div><span style="padding-left:0.52em">ENGINEER YOUR OWN GREATNESS.</span><div class="rule r"></div></div>
  </body></html>`;
  const tmp = out + '.html';
  fs.writeFileSync(tmp, html);
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 2560, height: 1440}});
  await p.goto('file://' + path.resolve(tmp));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({path: out});
  await b.close();
  fs.unlinkSync(tmp);
  console.log('wrote', out);
})();
