// node thumb.js <spec.json> <out.png>
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const spec=JSON.parse(fs.readFileSync(process.argv[2]));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+__dirname+'/thumb.html');await p.evaluate(s=>render(s),spec);
await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
await (await p.$('#t')).screenshot({path:process.argv[3]});
if(errs.length){console.error(errs);process.exit(1)}await b.close()})();
