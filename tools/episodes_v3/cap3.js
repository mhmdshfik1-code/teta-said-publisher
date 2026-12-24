// node cap3.js <id> : renders all frames with 4 pages in parallel; plus thumb if spec passed
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const id=process.argv[2],T=JSON.parse(fs.readFileSync(id+'_T.json')),N=Math.ceil(T.end*30),W=4;fs.mkdirSync('fr_'+id,{recursive:true});
await Promise.all([...Array(W)].map(async(_,w)=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e.message);process.exit(1)});
await p.goto('file://'+process.cwd()+'/'+id+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
for(let i=w;i<N;i+=W){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:`fr_${id}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:92})}await b.close()}))})();
