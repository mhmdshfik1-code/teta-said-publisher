# Weekly 16:9 compilation: python3 comp.py <comp_id> [--stills]
# new Teta/Kevin bits (intro, links, outro) + that week's episodes framed 16:9 (cut before each episode's own outro)
import json,sys,os,subprocess,html,shutil,re
sys.path.insert(0,'..');os.chdir(os.path.dirname(os.path.abspath(__file__)))
import numpy as np,soundfile as sf
ROOT='..';Q='/home/claude/teta-said-publisher/queue'
LABEL={'نفخ':'blow','خبطة':'thud','تقليب_ورق':'paper shuffle','ضحك':'laugh','لخبطة':'mix-up','باب':'door','كرسي':'chair','كوباية':'clink','فاااه':'aaah','ريح':'wind','خبطة_وش':'facepalm','أوووه':'ooooh','ووش':'whoosh','بوب':'pop','احم':'ahem','تنهيدة':'sigh','شهقة':'gasp','قلب_كارت':'card flip','شفطة_شاي':'sip','كليك':'click'}
COL={'narr':'#5B7083','teta':'#8E3B46','kevin':'#D35400'};NAME={'narr':'NARRATOR','teta':'TETA','kevin':'KEVIN'}
V={'narr':(9,0.95),'teta':(7,0.88),'kevin':(6,1.0)}
AR_WORD={3:'تلات',4:'أربع',5:'خمس',6:'ست',7:'سبع',8:'تمن'}
_tts=None
def tts(text,who,path):
  global _tts
  if _tts is None:
    import sherpa_onnx;d=ROOT+'/kokoro-en-v0_19/'
    _tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data'),num_threads=4)))
  sid,sp=V[who];a=_tts.generate(text,sid=sid,speed=sp);sf.write(path,a.samples,a.sample_rate);return len(a.samples)/a.sample_rate
def chunks(text,maxc=40):
  out=[];cur=''
  for x in text.split():
    if cur and len(cur)+1+len(x)>maxc: out.append(cur);cur=x
    else: cur=(cur+' '+x).strip()
  return out+([cur] if cur else [])
def envelope(p):
  a,sr=sf.read(p);hop=sr//30;n=len(a)//hop+1
  r=np.array([np.sqrt(np.mean(a[i*hop:(i+1)*hop]**2)) if len(a[i*hop:(i+1)*hop]) else 0 for i in range(n)])
  return [round(float(x),3) for x in (r/(r.max() or 1))]
def run(a): subprocess.run(a,check=True)
def dur(p): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
ENC=['-c:v','libx264','-pix_fmt','yuv420p','-r','30','-crf','20','-preset','medium','-c:a','aac','-b:a','160k','-ar','48000','-ac','2']

def bit_cfg(c,key,bit,E,W):
  os.makedirs(f'{W}/vo',exist_ok=True);t=0.5;speech=[];caps=[];vo=[];starts=[]
  tm=[[0,'calm']];km=[[0,'happy']]
  for i,(who,text,tmood,kmood) in enumerate(bit['lines']):
    p=f'{W}/vo/{key.replace(">","-")}_{i}.wav';d=tts(text,who,p);starts.append(t)
    speech.append(dict(who=who,t0=t,t1=t+d,env=envelope(p)));vo.append((p,t))
    tm.append([t,tmood]);km.append([t,kmood])
    cs=chunks(text);tot=sum(len(x) for x in cs);tt=t
    for x in cs:
      L=d*len(x)/tot;caps.append([round(tt,3),round(tt+L+(0.25 if x==cs[-1] else 0),3),NAME[who],COL[who],html.escape(x)]);tt+=L
    t+=d+0.35
  end=round(t+0.6,3);fx=[]
  for j,(name,idx) in enumerate(bit['sfx']):
    at=starts[idx]-0.3 if idx>=0 else end-1.2
    at=max(0.1,at);x,y=((330,250) if j%2==0 else (1250,250));fx.append(dict(name=name,label=LABEL[name],t=round(at,3),x=x,y=y,rot=-6 if j%2==0 else 6))
  n=len(c['episodes'])
  if key=='intro':
    card=f'<h3>THIS WEEK</h3><div class="big">{n} PROVERBS</div><div class="en">taken very literally</div><div class="ar">{AR_WORD[n]} أمثال بالحرف</div>'
  elif key=='outro':
    card='<h3>THAT\'S THE WEEK</h3><div class="big">SUBSCRIBE</div><div class="en">A new proverb every day</div><div class="sm">Made with AI · visuals &amp; voices</div>'
  else:
    nxt=key.split('>')[1];e=E[nxt];i=c['episodes'].index(nxt)+1
    card=f'<h3>UP NEXT · {i} OF {n}</h3><div class="ar">{e["ar"]}</div><div class="en">“{html.escape(e["literal"])}”</div>'
  cfg=dict(week=c['week'],card=card,caps=caps,speech=speech,fx=fx,tetaMood=tm,kevinMood=km,end=end)
  text=[l[1] for l in bit['lines']]
  return cfg,vo,text

RENDER_JS=r'''const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [html,cfgp,outd,mode]=process.argv.slice(2);const cfg=JSON.parse(fs.readFileSync(cfgp));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
await p.addInitScript(c=>{window.CFG=c},cfg);await p.goto('file://'+html);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
fs.mkdirSync(outd,{recursive:true});const N=Math.ceil(cfg.end*30);const chk={ai_missing:[],cap_missing:[]};
const ts=mode=='stills'?[1.0,cfg.end/2,cfg.end-0.8].map(x=>Math.round(x*30)):[...Array(N).keys()];
for(const i of ts){const t=i/30;await p.evaluate(t=>render(t),t);
 const r=await p.evaluate(t=>{const a=document.getElementById('ai');const v=a&&a.offsetParent!==null&&getComputedStyle(a).opacity>0.9;
  const sp=window.CFG.speech.some(s=>t>=s.t0&&t<s.t1);const cap=document.getElementById('cap').textContent.trim().length>0;return {v,sp,cap}},t);
 if(!r.v)chk.ai_missing.push(t);if(r.sp&&!r.cap)chk.cap_missing.push(t);
 await p.screenshot({path:`${outd}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:90})}
chk.errs=errs;fs.writeFileSync(outd+'/check.json',JSON.stringify(chk));await b.close()})();'''
PANEL_JS=r'''const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [html,specp,out]=process.argv.slice(2);const s=JSON.parse(fs.readFileSync(specp));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+html);await p.evaluate(s=>render(s),s);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:out});await b.close()})();'''

def build(cid,stills=False):
  C={c['id']:c for c in json.load(open('comps.json'))}[cid]
  E={e['id']:e for e in json.load(open(ROOT+'/episodes.json'))}
  W=os.path.abspath(f'work_{cid}');os.makedirs(W,exist_ok=True)
  open(W+'/render.js','w').write(RENDER_JS);open(W+'/panel.js','w').write(PANEL_JS)
  qdir={d.split('_',1)[1]:f'{Q}/{d}' for d in os.listdir(Q)}
  order=['intro'];eps=C['episodes']
  for i,e in enumerate(eps):
    order.append('EP:'+e)
    if i<len(eps)-1: order.append(f'{e}>{eps[i+1]}')
  order.append('outro')
  segs=[];alltext=[];allfx=[];checks={}
  for k in order:
    sp=f'{W}/seg_{len(segs):02d}.mp4'
    if k.startswith('EP:'):
      e=k[3:];T=json.load(open(f'{ROOT}/{e}_T.json'));pj=json.load(open(qdir[e]+'/post.json'))
      assert pj.get('review_passed'),e
      i=eps.index(e)+1;hl=E[e]['hl']
      spec=dict(i=i,n=len(eps),ar=E[e]['ar'],thought='Literally… <span style="color:#E36414">'+html.escape(hl)+'</span>?',mood='imagine')
      json.dump(spec,open(f'{W}/p_{e}.json','w'),ensure_ascii=False)
      run(['node',W+'/panel.js',os.path.abspath('panel.html'),f'{W}/p_{e}.json',f'{W}/p_{e}.png'])
      if stills: segs.append((k,None,round(T['out']-0.05,3)));continue
      cut=round(T['out']-0.05,3)
      run(['ffmpeg','-y','-loglevel','error','-loop','1','-framerate','30','-i',f'{W}/p_{e}.png','-i',qdir[e]+'/video.mp4','-filter_complex',
           f'[1:v]scale=608:1080,setsar=1[v];[0:v][v]overlay=656:0:shortest=1,trim=0:{cut},setpts=PTS-STARTPTS[o];[1:a]atrim=0:{cut},asetpts=PTS-STARTPTS[a]',
           '-map','[o]','-map','[a]','-t',str(cut)]+ENC+[sp])
      alltext.append(e)
    else:
      cfg,vo,text=bit_cfg(C,k,C['bits'][k],E,W);alltext+=text;allfx+=[f['name'] for f in cfg['fx']]
      cp=f'{W}/cfg_{len(segs):02d}.json';json.dump(cfg,open(cp,'w'),ensure_ascii=False)
      fd=f'{W}/fr_{len(segs):02d}';shutil.rmtree(fd,ignore_errors=True)
      run(['node',W+'/render.js',os.path.abspath('link.html'),cp,fd]+(['stills'] if stills else []))
      checks[k]=json.load(open(fd+'/check.json'))
      if stills: segs.append((k,fd,cfg['end']));continue
      ins=[];flt=[];n=0
      for p,t in vo: ins+=['-i',p];flt.append(f'[{n+1}]aformat=channel_layouts=mono,adelay={int(t*1000)}|{int(t*1000)}[a{n}]');n+=1
      for f in cfg['fx']: ins+=['-i',f'{ROOT}/sfx/{f["name"]}.mp3'];flt.append(f'[{n+1}]aformat=channel_layouts=mono,adelay={int(f["t"]*1000)}|{int(f["t"]*1000)},volume=0.35[a{n}]');n+=1
      flt.append(''.join(f'[a{i}]' for i in range(n))+f'amix=inputs={n}:normalize=0,apad,atrim=0:{cfg["end"]},loudnorm=I=-14:TP=-1.5[aout]')
      run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'{fd}/%05d.jpg']+ins+['-filter_complex',';'.join(flt),'-map','0:v','-map','[aout]','-t',str(cfg['end'])]+ENC+[sp])
      shutil.rmtree(fd)
    segs.append((k,sp,dur(sp)))
  if stills: return segs,checks
  lst=f'{W}/list.txt';open(lst,'w').write(''.join(f"file '{p}'\n" for _,p,_ in segs))
  out=f'out_{cid}.mp4';run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',lst,'-c','copy','-movflags','+faststart',out])
  # chapters
  t=0;ch=[]  # each proverb's chapter starts at its 'UP NEXT' bit
  for k,_,d in segs:
    if k=='intro': ch.append((t,'Intro: Teta & Kevin'))
    elif '>' in k: e=E[k.split('>')[1]];ch.append((t,f'{e["ar"]} · {e["equiv"]}'))
    elif k.startswith('EP:') and k[3:]==eps[0]: e=E[eps[0]];ch.append((t,f'{e["ar"]} · {e["equiv"]}'))
    elif k=='outro': ch.append((t,'Which one got you?'))
    t+=d
  meta=dict(id=cid,segments=[(k,round(d,3)) for k,_,d in segs],chapters=[(round(a,2),b) for a,b in ch],text=alltext,fx=allfx,dom=checks,total=round(t,2))
  json.dump(meta,open(f'meta_{cid}.json','w'),ensure_ascii=False,indent=1);print(cid,'total',round(t,1),'s');return meta
if __name__=='__main__':
  r=build(sys.argv[1],'--stills' in sys.argv)
  if '--stills' in sys.argv: print(json.dumps(r[1])[:500])
