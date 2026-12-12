# python3 make_long.py week1 -> publisher queue_long/<date>_<id>/ (video.mp4, thumb.jpg, post.json) + review
import json,sys,os,re,subprocess,shutil
os.chdir(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,'..')
from review import BANNED_EN,ffprobe,loud,silences,SFX_OK
PUB='/home/claude/teta-said-publisher'
def ts(x): x=int(x);return f'{x//60}:{x%60:02d}'
for cid in sys.argv[1:]:
  C={c['id']:c for c in json.load(open('comps.json'))}[cid];M=json.load(open(f'meta_{cid}.json'))
  E={e['id']:e for e in json.load(open('../episodes.json'))};v=f'out_{cid}.mp4'
  # chapters from segment durations (proverb chapter starts at its UP NEXT bit)
  t=0;ch=[];eps=C['episodes']
  for k,d in M['segments']:
    if k=='intro': ch.append((t,'Intro: Teta & Kevin'))
    elif '>' in k or (k.startswith('EP:') and k[3:]==eps[0]):
      e=E[k.split('>')[1] if '>' in k else eps[0]];ch.append((t,f'{e["ar"]} · {e["equiv"]}'))
    elif k=='outro': ch.append((t,'Which one got you?'))
    t+=d
  if ch[1][0]-ch[0][0]<10: ch.pop(1)  # chapters need >=10s
  ch=[(round(a),b) for a,b in ch];ch[0]=(0,ch[0][1])
  checks=[]
  def chk(n,ok,d,hard=False): checks.append(dict(check=n,ok=bool(ok),detail=d,hard=hard))
  pr=ffprobe(v);vs=[s for s in pr['streams'] if s['codec_type']=='video'][0];dur=float(pr['format']['duration'])
  chk('duration 3-5 min',180<=dur<=300,f'{dur:.1f}s')
  chk('1920x1080 @30fps',vs['width']==1920 and vs['height']==1080 and vs['r_frame_rate']=='30/1',f"{vs['width']}x{vs['height']} {vs['r_frame_rate']}")
  L=loud(v);chk('loudness -16..-12 LUFS',L is not None and -16<=L<=-12,f'{L} LUFS')
  sil=silences(v,dur);chk('no dead air >2s',not sil,str(sil) if sil else 'ok')
  bad=[f for f in M['fx'] if f not in SFX_OK];chk('sfx whitelist only, no music',not bad,str(bad) if bad else f"{len(M['fx'])} sfx ok",hard=True)
  txt=' '.join(x for x in M['text'] if ' ' in x).lower();hits=set(re.findall(BANNED_EN,txt))
  chk('content filter on new lines',not hits,str(hits) if hits else 'clean',hard=True)
  q={d.split('_',1)[1]:d for d in os.listdir(PUB+'/queue')}
  nr=[e for e in eps if not json.load(open(f"{PUB}/queue/{q[e]}/post.json")).get('review_passed')]
  chk('every episode passed its own review',not nr,str(nr) if nr else f'{len(eps)} ok',hard=True)
  dom=M['dom'];ai=[k for k,x in dom.items() if x['ai_missing']];cap=[k for k,x in dom.items() if x['cap_missing']];er=[k for k,x in dom.items() if x['errs']]
  chk('AI-generated on every frame of new bits + Made with AI in outro (episode frames carry their own)',not ai,str(ai) if ai else 'ok',hard=True)
  chk('captions for every spoken word in new bits',not cap,str(cap) if cap else 'ok')
  chk('no JS errors',not er,str(er) if er else 'ok')
  newsec=sum(d for k,d in M['segments'] if not k.startswith('EP:'));chk('new material share',newsec/dur>=0.2,f'{newsec:.0f}s of {dur:.0f}s = {100*newsec/dur:.0f}%')
  score=sum(c['ok'] for c in checks);hard=[c['check'] for c in checks if c['hard'] and not c['ok']];passed=score>=len(checks)-1 and not hard
  n=len(eps);wk=C['week']
  lines=[f"{a} {b}" for a,b in [(ts(x),y) for x,y in ch]]
  meanings='\n'.join(f"• {E[e]['ar']}\n  “{E[e]['literal']}” → {E[e]['equiv']}" for e in eps)
  desc=(f"تيتا بتقول المثل، وكيفن بياخده بالحرف 😂 تجميعة الأسبوع {wk}: {n} أمثال مصرية في 4 دقايق.\n"
        f"Teta says the proverb, Kevin takes it literally. Week {wk}: {n} Arabic proverbs, plus brand-new Teta & Kevin moments between them.\n\n"
        "Chapters\n"+'\n'.join(lines)+"\n\nThe proverbs\n"+meanings+
        "\n\nNew proverb every day: subscribe to Teta Said.\n\nAI-generated · Made with AI (visuals & voices)\n"
        "#tetasaid #arabicproverbs #امثال_شعبية #امثال #proverbs #comedy")
  title=f"{['','','','تلات','أربع','خمس','ست','سبع','تمن'][n]} أمثال مصرية بالحرف 😂 | Kevin took {n} Arabic proverbs literally · Week {wk}"
  assert len(title)<=100,len(title)
  d=f"{PUB}/queue_long/{C['date']}_{cid}";os.makedirs(d,exist_ok=True)
  shutil.copy(v,d+'/video.mp4')
  subprocess.run(['node','thumbw.js',f'thumb_{cid}.json','/tmp/th.png'],check=True)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/th.png','-q:v','2',d+'/thumb.jpg'],check=True)
  post=dict(id=cid,kind='compilation',date=C['date'],episodes=eps,review_passed=passed,review_score=f'{score}/{len(checks)}',
            yt_title=title,description=desc,hashtags=['tetasaid','arabicproverbs','امثال_شعبية','امثال','proverbs','funny','comedy'],
            tags=['Teta Said','Arabic proverbs','Egyptian proverbs','proverbs literally','compilation'],review=checks)
  json.dump(post,open(d+'/post.json','w'),ensure_ascii=False,indent=1)
  print(('PASS' if passed else 'FAIL'),cid,post['review_score'],hard,'| title',len(title),'| desc',len(desc),'| thumb',os.path.getsize(d+'/thumb.jpg'))
  for c in checks: print('  ','✓' if c['ok'] else '✗',c['check'],'—',c['detail'])
  print(desc[:900])
