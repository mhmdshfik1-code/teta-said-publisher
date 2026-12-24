// node stills3.js <id> [t1,t2,...] -> stills/<id>.jpg contact sheet
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const id=process.argv[2],T=JSON.parse(fs.readFileSync(id+'_T.json'));
const ts=process.argv[3]?process.argv[3].split(',').map(Number):[0,.5,1.4,T.teta+1,T.kevin+.8,T.beat+.35,T.beat+1,T.beat+1.7,T.beat+2.3,T.punch+.9,T.tag+.5,T.mean+1,T.eq+.8,T.out+.5];
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:.35});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/'+id+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
fs.mkdirSync('stills',{recursive:true});const im=[];for(const t of ts){await p.evaluate(t=>render(t),t);im.push('data:image/jpeg;base64,'+(await p.screenshot({type:'jpeg',quality:85})).toString('base64'))}
const q=await b.newPage({viewport:{width:7*380,height:Math.ceil(ts.length/7)*672}});await q.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;background:#888">'+im.map(s=>`<img src="${s}" style="width:376px;margin:1px 2px">`).join(''));await q.waitForTimeout(200);
await q.screenshot({path:'stills/'+id+'.jpg',type:'jpeg',quality:85});await b.close()})();
