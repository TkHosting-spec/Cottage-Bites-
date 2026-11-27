// Renders branded X quote cards (1080x1350) from cards.json using Playwright.
// Usage: node tools/quote_cards.js <cards.json> <outdir>
const {chromium} = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const [,, cardsFile, outDir] = process.argv;
const cards = JSON.parse(fs.readFileSync(cardsFile, 'utf8'));
const font = w => 'data:font/ttf;base64,' + fs.readFileSync(path.join(root, `public/fonts3d/Outfit_${w}.ttf`)).toString('base64');
// Official Tk♛ crown (matches the X profile picture): crown, Electric Blue star, halo.
const seamURI = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'brand/identity/crown-signature/crown-signature-transparent-2048.png')).toString('base64');
const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const html = c => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Outfit;font-weight:300;src:url(${font('300Light')})}
@font-face{font-family:Outfit;font-weight:500;src:url(${font('500Medium')})}
@font-face{font-family:Outfit;font-weight:700;src:url(${font('700Bold')})}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;background:#090B10;overflow:hidden}
body{font-family:Outfit;color:#D9E3F2;position:relative}
canvas{position:absolute;inset:0}
.haze{position:absolute;inset:0;background:radial-gradient(900px 700px at 78% 18%,rgba(57,125,255,.13),transparent 60%),radial-gradient(1100px 900px at 10% 95%,rgba(23,29,41,.95),transparent 70%)}
.kicker{position:absolute;top:120px;left:110px;font-weight:500;font-size:28px;letter-spacing:.32em;color:#397DFF;text-transform:uppercase}
.rule{position:absolute;top:172px;left:110px;width:72px;height:3px;background:#397DFF}
.quote{position:absolute;left:110px;right:110px;top:50%;transform:translateY(-54%);font-weight:500;font-size:${c.size||92}px;line-height:1.12;letter-spacing:-.02em}
.quote b{font-weight:700;color:#397DFF}
.src{position:absolute;left:110px;right:110px;bottom:250px;font-weight:300;font-size:30px;color:rgba(217,227,242,.62);letter-spacing:.02em}
.foot{position:absolute;left:110px;right:110px;bottom:110px;display:flex;align-items:center;gap:26px;border-top:1px solid rgba(217,227,242,.16);padding-top:44px}
.foot img{height:92px;width:92px;object-fit:contain;margin:-14px 0}
.foot .n{font-weight:500;font-size:28px;letter-spacing:.06em}
.foot .b{font-weight:300;font-size:22px;letter-spacing:.34em;color:rgba(217,227,242,.7);text-transform:uppercase}
</style></head><body>
<canvas id="s" width="1080" height="1350"></canvas><div class="haze"></div>
<div class="kicker">${esc(c.kicker)}</div><div class="rule"></div>
<div class="quote">${esc(c.quote).replace(/\*([^*]+)\*/g,'<b>$1</b>')}</div>
<div class="src">${esc(c.source)}</div>
<div class="foot"><img src="${seamURI}"><div><div class="n">Tk♛</div><div class="b">Millionaire Habits OS</div></div></div>
<script>
let seed=${c.seed||7};const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
const g=document.getElementById('s').getContext('2d');
for(let i=0;i<420;i++){const x=r()*1080,y=r()*1350,s=r()<.06?1.6:r()*.9+.3,a=r()*.55+.1;g.fillStyle='rgba(217,227,242,'+a+')';g.beginPath();g.arc(x,y,s,0,7);g.fill();}
</script></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1080,height:1350}, deviceScaleFactor:1});
  for (const c of cards) {
    await p.setContent(html(c), {waitUntil:'load'}); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({path: path.join(outDir, c.file), type:'png'});
    console.log('wrote', c.file);
  }
  await b.close();
})();
