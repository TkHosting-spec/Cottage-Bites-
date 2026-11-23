// MILLIONAIRE HABITS OS beside the crown (Outfit Medium, silver). usage: node tools/flat_banner_type.js <sky.png> <out.png> <nameX>
const {chromium} = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [src, out, nx] = process.argv.slice(2);
  const fonts = path.resolve(__dirname, '..', 'public', 'fonts3d');
  const img = 'data:image/png;base64,' + fs.readFileSync(src).toString('base64');
  const html = `<!doctype html><html><head><style>@font-face{font-family:'Outfit';src:url('file://${fonts}/Outfit_500Medium.ttf');font-weight:500}
  html,body{margin:0;width:2560px;height:1440px;overflow:hidden}.bg{position:absolute;inset:0;background:url('${img}')}
  .n{position:absolute;left:${nx}px;top:720px;transform:translateY(-50%);font-family:'Outfit';font-weight:500;font-size:84px;letter-spacing:.12em;line-height:1;white-space:nowrap;background:linear-gradient(180deg,#FFFFFF 0%,#E4EBF6 40%,#B9C5D8 70%,#9AA8BE 100%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 0 18px rgba(0,0,0,.6))}
  </style></head><body><div class="bg"></div><div class="n" id="n">MILLIONAIRE HABITS OS</div></body></html>`;
  const tmp = out + '.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 2560, height: 1440}});
  await p.goto('file://' + path.resolve(tmp)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  const w = await p.evaluate(() => document.getElementById('n').getBoundingClientRect().width);
  await p.screenshot({path: out}); await b.close(); fs.unlinkSync(tmp); console.log('name width', Math.round(w));
})();
