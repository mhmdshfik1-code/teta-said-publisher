"""episodes.json + vo/durs3.json -> <id>.html, <id>_T.json, <id>_mix.json (formats read by review.py / check.js)"""
import json,html,sys,numpy as np,soundfile as sf
from vo3 import segs
LABEL={'نفخ':'blow','خبطة':'thud','تقليب_ورق':'paper shuffle','ضحك':'laugh','لخبطة':'mix-up','باب':'door','كرسي':'chair','كوباية':'clink','فاااه':'aaah','ريح':'wind','خبطة_وش':'facepalm','أوووه':'ooooh','ووش':'whoosh','بوب':'pop','احم':'ahem','تنهيدة':'sigh','شهقة':'gasp','قلب_كارت':'card flip','شفطة_شاي':'sip','كليك':'click'}
COL={'narr':'#5B7083','teta':'#8E3B46','kevin':'#D35400'};NAME={'narr':'MEANING','teta':'TETA','kevin':'KEVIN'}
ACC=dict(zip(['22_sea','23_gravel','24_bath','25_camel','26_leaky','27_elder','28_shore','29_applause','30_jar','31_neighbor','20_cats','21_liar','39_soup','40_snow','41_menu'],['#7CC6DB','#F2C14E','#F2B6A0','#E9B44C','#8CCB9B','#F6C1C7','#FFD29D','#F2C14E','#E9A07A','#8CCB9B','#F2B6A0','#F6C1C7','#F2C14E','#7CC6DB','#F2B6A0']))
BEAT={'22_sea':3.0,'23_gravel':3.0,'24_bath':3.0,'25_camel':3.1,'26_leaky':3.0,'27_elder':2.9,'28_shore':3.3,'29_applause':3.2,'30_jar':3.2,'31_neighbor':3.3,'20_cats':3.2,'21_liar':3.4,'39_soup':3.3,'40_snow':3.4,'41_menu':3.5}
# (sound, time, x, y) : every effect gets a card with its name
def fx(i,T):
  B=T['beat'];P=T['punch']
  return {'22_sea':[('ووش',0,90,560),('خبطة',.6,640,1060),('بوب',B,110,520),('بوب',B+.35,420,440),('بوب',B+.7,730,520),('ضحك',B+.85,90,1240),('ووش',B+2.0,560,560),('نفخ',P-1.15,90,1240),('شفطة_شاي',T['tag']+.75,640,1180)],
  '23_gravel':[('كوباية',0,640,560),('كرسي',B,90,520),('خبطة',B+.35,560,560),('لخبطة',B+.95,90,620),('كوباية',B+1.6,600,480),('كوباية',P-1.4,90,540),('شهقة',P-.85,90,1240),('شفطة_شاي',T['mean']-.55,120,1180)],
  '24_bath':[('لخبطة',0,90,520),('بوب',B,60,1240),('كليك',B+.45,640,1230),('بوب',B+.7,380,1290),('كليك',B+1.15,60,1240),('بوب',B+1.4,640,1230),('تنهيدة',B+1.75,330,1290),('باب',P,90,520),('شفطة_شاي',T['mean']-.5,640,1180)],
  '25_camel':[('كرسي',0,90,1240),('ووش',T['teta'],90,520),('كليك',B+.1,90,470),('احم',B+.45,560,470),('كوباية',B+1.4,620,1240),('شهقة',B+2.1,90,1240),('تنهيدة',P-1.2,360,1290),('بوب',T['tag']+.35,620,480),('شفطة_شاي',T['mean']-.5,120,1180)],
  '26_leaky':[('نفخ',0,620,520),('بوب',B,90,520),('بوب',B+.4,640,460),('بوب',B+.8,90,640),('ووش',B+1.0,560,1240),('فاااه',B+1.5,90,1180),('شفطة_شاي',T['mean']-.5,120,1180)],
  '27_elder':[('كليك',.05,560,1240),('باب',B,90,470),('خبطة',B+.55,600,520),('لخبطة',B+1.15,90,1180),('بوب',B+1.85,600,440),('شهقة',B+2.1,90,520),('احم',P-1.0,620,1240),('خبطة',T['tag']+.05,90,480),('شفطة_شاي',T['mean']-.5,640,1180)],
  '28_shore':[('ووش',0,560,480),('ووش',B,90,480),('خبطة',B+.55,560,480),('لخبطة',B+1.05,90,560),('ووش',B+1.6,600,1240),('أوووه',B+1.75,90,1240),('ضحك',T['mean']-1.1,90,1200)],
  '29_applause':[('ووش',.1,90,470),('ووش',1.15,600,480),('ووش',B+.1,90,470),('لخبطة',B+.9,600,470),('خبطة_وش',B+1.75,90,520),('أوووه',B+2.3,620,1240),('ضحك',T['tag']+.5,90,1240),('شفطة_شاي',T['mean']-.35,640,1180)],
  '30_jar':[('كوباية',.1,640,480),('كوباية',T['kevin']+.2,640,480),('شهقة',B+.3,90,470),('خبطة',B+1.45,640,560),('خبطة',B+1.8,90,560),('خبطة',B+2.15,340,450),('تنهيدة',P-.7,90,1240),('ووش',T['tag'],620,480),('شفطة_شاي',T['mean']-.5,640,1180)],
  '31_neighbor':[('نفخ',.1,640,1180),('كرسي',B,90,470),('خبطة',B+.55,90,600),('ووش',B+.95,620,470),('فاااه',B+1.35,620,1260),('بوب',B+2.35,620,560),('خبطة',B+2.75,90,500),('شفطة_شاي',T['mean']-.5,90,1180)],
  '20_cats':[('كوباية',.05,640,520),('ووش',.45,90,480),('بوب',B,90,470),('بوب',B+.35,640,470),('بوب',B+.7,360,600),('ووش',B+1.1,640,600),('بوب',B+2.2,620,440),('شهقة',B+2.35,90,1240),('كوباية',P+.9,640,1240),('شفطة_شاي',T['mean']-.5,640,1180)],
  '21_liar':[('احم',.1,640,480),('ووش',B,90,480),('نفخ',B+.6,640,520),('باب',B+1.35,90,520),('لخبطة',B+2.0,90,640),('خبطة',B+2.55,560,470),('تنهيدة',P-.6,90,1250),('كليك',T['tag']+.1,640,480),('شفطة_شاي',T['mean']-.45,90,1180)],
  '39_soup':[('بوب',.05,640,520),('ووش',T['teta']+.5,90,500),('بوب',B+.1,90,470),('تقليب_ورق',B+.75,560,470),('لخبطة',B+1.5,90,600),('شهقة',B+2.1,60,1240),('كليك',T['tag']+.75,90,520),('شفطة_شاي',T['mean']-.35,640,1180)],
  '40_snow':[('ووش',.1,90,520),('ووش',T['teta']+.3,90,470),('تنهيدة',B+.25,90,1250),('كوباية',B+1.0,620,520),('كوباية',B+1.55,90,600),('بوب',B+2.5,620,470),('شفطة_شاي',T['mean']-.35,640,1180)],
  '41_menu':[('ووش',.05,90,500),('خبطة',T['teta']+.85,90,520),('تقليب_ورق',B,540,1300),('بوب',B+.45,90,1300),('بوب',B+.95,300,1300),('بوب',B+1.45,760,1300),('ووش',B+2.05,620,500),('شهقة',B+2.5,60,1240),('شفطة_شاي',T['mean']-.35,640,1180)]}[i]
def chunks(text,maxc=24):
  out=[];cur=''
  for x in text.split():
    if cur and (len(cur)+1+len(x)>maxc or (cur[-1] in '.!?' and len(cur)>5)): out.append(cur);cur=x
    else: cur=(cur+' '+x).strip()
  return out+[cur]
def envelope(p):
  a,sr=sf.read(p);h=sr//30;r=np.array([np.sqrt(np.mean(a[i:i+h]**2)) for i in range(0,len(a),h)]);return [round(float(x),3) for x in r/(r.max() or 1)]
if __name__=='__main__':
  D=json.load(open('vo/durs3.json'));tpl=open('ep3.html').read()
  for e in json.load(open('episodes.json')):
    if len(sys.argv)>1 and e['id'] not in sys.argv[1:]: continue
    i=e['id'];d=D[i];T={'setup':.12}
    T['teta']=T['setup']+d['setup']+.35;T['kevin']=T['teta']+d['teta']+.3;T['beat']=T['kevin']+d['kevin']+.15;T['punch']=T['beat']+BEAT[i]
    T['tag']=T['punch']+d['punch']+.4;T['mean']=T['tag']+d['tag']+.8;T['eq']=T['mean']+d['meaning']+.2;T['out']=T['eq']+d['equiv']+.15;T['end']=T['out']+.95
    tail=T['end']-T['mean'];lack=max(3.1*tail,20.25-tail)-T['mean']   # joke first: meaning+outro stay under 25% of the runtime
    if lack>0:
      for k in ('punch','tag'): T[k]+=lack*.5
      for k in ('mean','eq','out','end'): T[k]+=lack
    T={k:round(v,3) for k,v in T.items()}
    at={'setup':T['setup'],'meaning':T['mean']+.08,'equiv':T['eq']+.05}
    speech=[];caps=[];vo=[];text=[]
    for k,who,tt in segs(e):
      if k=='outro': continue
      if k=='equiv': tt='Or: '+e['equiv']
      t0=at.get(k,T.get(k));dur=d[k];p=f'vo/{i}_{k}.wav';vo.append((p,t0));text.append(tt)
      speech.append(dict(who=who,t0=t0,t1=t0+dur,env=envelope(p)))
      cs=chunks(tt);tot=sum(len(c) for c in cs);x=t0
      for c in cs:
        L=dur*len(c)/tot;caps.append([round(x,3) if c!=cs[0] else round(t0-.12,3),round(x+L+(.2 if c is cs[-1] else 0),3),NAME[who],COL[who],html.escape(c)]);x+=L
    F=[dict(name=n,t=round(t,3),x=x,y=y,label=LABEL[n],rot=-5 if k%2 else 5) for k,(n,t,x,y) in enumerate(fx(i,T))]
    F.append(dict(name='قلب_كارت',t=T['mean'],x=620,y=340,label=LABEL['قلب_كارت'],rot=4));F.append(dict(name='كليك',t=T['out'],x=640,y=1060,label=LABEL['كليك'],rot=-4))
    lit='“'+html.escape(e['literal'],quote=False).replace(e['hl'],'<b>'+e['hl']+'</b>',1)+'”'
    cfg=dict(id=i,T=T,ar=e['ar'],litHtml=lit,meanShort=html.escape(e['meaning'],quote=False),equiv=html.escape(e['equiv'],quote=False),caps=caps,speech=speech,fx=F,accent=ACC[i])
    open(i+'.html','w').write(tpl.replace('<script>\nconst C','<script>window.CFG='+json.dumps(cfg,ensure_ascii=False)+';</script><script>\nconst C',1))
    json.dump({**T,'lit':T['teta']},open(i+'_T.json','w'))
    json.dump(dict(vo=vo,fx=[(f['name'],f['t']) for f in F],end=T['end'],caps=caps,speech=[(s['who'],s['t0'],s['t1']) for s in speech],text=text),open(i+'_mix.json','w'),ensure_ascii=False)
    print(i,'end',T['end'],'tail %.1f%%'%(100*(T['end']-T['mean'])/T['end']),T)
