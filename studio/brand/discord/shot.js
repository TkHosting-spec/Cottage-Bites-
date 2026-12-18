const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const M={icon:[1024,1024],banner:[1920,1080],splash:[1920,1080],header:[1600,640]};
for(const m of Object.keys(M)){const p=await b.newPage({viewport:{width:M[m][0],height:M[m][1]}});
await p.goto('file://'+__dirname+'/art.html#'+m);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await p.screenshot({path:__dirname+'/'+m+'.png'});await p.close();}await b.close();})();
