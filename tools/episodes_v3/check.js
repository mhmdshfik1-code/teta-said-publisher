// DOM checks over time for review.py
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const id=process.argv[2];const T=JSON.parse(fs.readFileSync(id+'_T.json'));const M=JSON.parse(fs.readFileSync(id+'_mix.json'));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.goto('file://'+process.cwd()+'/'+id+'.html');await p.evaluate(()=>document.fonts.ready);
const R={errs,ai_missing:[],cap_missing:[],fx_missing:[],overlap:[],madewithai:false,handle:false};
const box=s=>{const e=document.querySelector(s);if(!e||e.style.display=='none'||getComputedStyle(e).display=='none')return null;const r=e.getBoundingClientRect();return r.width?{t:r.top,b:r.bottom,l:r.left,r:r.right}:null};
for(let t=0;t<T.end;t+=0.5){
 const s=await p.evaluate(([t,M])=>{render(t);
  const g=s=>{const e=document.querySelector(s);if(!e)return null;if(getComputedStyle(e).display=='none'||e.style.display=='none')return null;const r=e.getBoundingClientRect();return r.width?{t:r.top,b:r.bottom,l:r.left,r:r.right}:null};
  const ai=document.getElementById('ai');const aiOk=ai&&ai.innerText.trim()=='AI-generated'&&getComputedStyle(ai).display!='none';
  const speaking=M.speech.some(([w,a,b])=>t>=a&&t<b);const cap=document.getElementById('cap').innerText.trim();
  const fxDue=M.fx.filter(([n,ft])=>t>=ft+0.2&&t<ft+1.0).length;const fxVis=[...document.querySelectorAll('[data-fx]')].filter(e=>e.style.display!='none').length;
  const top=g('#top'),bub=g('#bubble'),card=g('.card'),capb=g('#cap span.t'),outro=g('#outro');
  const ov=[];if(top&&bub&&top.b>bub.t-5)ov.push('top/bubble');if(top&&card&&top.b>card.t-5)ov.push('top/card');
  if(card&&capb&&card.b>capb.t)ov.push('card/caption');if(outro&&capb&&outro.b>capb.t)ov.push('outro/caption');if(capb&&(capb.l<0||capb.r>1080))ov.push('caption-width');
  const out=document.getElementById('outro');
  return {aiOk,capOk:!speaking||cap.length>0,fxOk:fxVis>=fxDue,ov,mwa:out&&out.style.display!='none'&&out.innerText.includes('Made with AI'),handle:document.getElementById('handle').innerText.includes('Teta Said')}},[t,M]);
 if(!s.aiOk)R.ai_missing.push(t);if(!s.capOk)R.cap_missing.push(t);if(!s.fxOk)R.fx_missing.push(t);if(s.ov.length)R.overlap.push([t,s.ov]);if(s.mwa)R.madewithai=true;if(s.handle)R.handle=true}
fs.mkdirSync('review',{recursive:true});
const pts=[0.2,T.teta+1,T.kevin+2,T.punch+0.8,T.mean+1.5,T.out+1];for(let i=0;i<pts.length;i++){await p.evaluate(t=>render(t),pts[i]);await p.screenshot({path:`review/${id}_${i}.jpg`,type:'jpeg',quality:70})}
console.log(JSON.stringify(R));await b.close()})();
