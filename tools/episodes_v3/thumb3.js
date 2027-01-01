// node thumb3.js : thumbs/<id>.jpg for every id in covers.json {id:[timeExpr, coverHtml]}
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const C=JSON.parse(fs.readFileSync('covers.json'));fs.mkdirSync('thumbs',{recursive:true});const b=await chromium.launch();
const ids=process.argv.length>2?process.argv.slice(2):Object.keys(C);
await Promise.all(ids.map(async id=>{const T=JSON.parse(fs.readFileSync(id+'_T.json')),[k,h]=C[id];const t=Function('T','return '+k)(T);
const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+process.cwd()+'/'+id+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.evaluate(([t,h])=>{window.COVER=1;render(t,h)},[t,h]);await p.screenshot({path:`thumbs/${id}.jpg`,type:'jpeg',quality:92})}));await b.close()})();
