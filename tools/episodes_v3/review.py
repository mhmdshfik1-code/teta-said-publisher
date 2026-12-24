"""Automated pre-publish reviewer. Usage: python3 review.py <id> [...]
Pass = score >= 8/10 AND no hard fail. Writes review/<id>.json + review/<id>_sheet.jpg"""
import json,subprocess,sys,re,os,ast
SFX_OK={'ووش','بوب','احم','تنهيدة','شهقة','قلب_كارت','كليك','خبطة','كرسي','شفطة_شاي','كوباية','باب','تقليب_ورق','فاااه','أوووه','ضحك','نفخ','ريح','خبطة_وش','لخبطة'}
BANNED_EN=r"\b(god|allah|jesus|prophet|bible|quran|koran|church|mosque|temple|pray|prayer|religio\w*|muslim|christian|jew\w*|hindu|devil|satan|hell|heaven|paradise|president|government|minister|election|vote|parliament|politic\w*|war|army|military|israel\w*|palestin\w*|gaza|iran|russia|ukraine|america|usa|china|kuwait|saudi|qatar|uae|trump|biden|sisi|stupid|idiot|retard\w*|moron|dumb|lame|deaf|blind|crazy|insane|mental|cripple\w*|fat|kill|dead|die|died|drug\w*|beer|wine|alcohol|sex\w*|naked)\b"
BANNED_AR=['الله','رب','الجامع','المسجد','الكنيسة','إبليس','الجنة','النار','الشيطان','رئيس','حكومة','حرب','جيش','أعمى','أطرش','مجنون','الأعور']
ALLOW_EN={'died'}  # none by default; add only with Mohammed's approval
def load_bank():
  src=open('bank.py').read();m=re.search(r'B=\[(.*)\]',src,re.S);B=ast.literal_eval('['+m.group(1)+']');return {b[0]:b[4] for b in B}
def approvals(): return json.load(open('approvals.json')) if os.path.exists('approvals.json') else {}
def ffprobe(p):
  o=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',p],capture_output=True,text=True).stdout);return o
def loud(p):
  e=subprocess.run(['ffmpeg','-nostats','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
  m=re.findall(r'I:\s+(-?[\d.]+) LUFS',e);return float(m[-1]) if m else None
def silences(p,end):
  e=subprocess.run(['ffmpeg','-nostats','-i',p,'-af','silencedetect=n=-40dB:d=2.0','-f','null','-'],capture_output=True,text=True).stderr
  st=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',e)];return [s for s in st if s<end-2.5]
def review(id):
  E={e['id']:e for e in json.load(open('episodes.json'))}[id];M=json.load(open(id+'_mix.json'));v=f'out/{id}.mp4'
  C=[];H=[]  # (name, ok, detail), hard
  def chk(n,ok,d='',hard=False):
    C.append(dict(check=n,ok=bool(ok),detail=d,hard=hard))
  pr=ffprobe(v);vs=[s for s in pr['streams'] if s['codec_type']=='video'][0];au=[s for s in pr['streams'] if s['codec_type']=='audio']
  dur=float(pr['format']['duration'])
  chk('duration 20-35s',20<=dur<=35,f'{dur:.1f}s')
  chk('1080x1920 @30fps',vs['width']==1080 and vs['height']==1920 and vs['r_frame_rate']=='30/1',f"{vs['width']}x{vs['height']} {vs['r_frame_rate']}")
  L=loud(v) if au else None;chk('audio present, loudness -16..-12 LUFS',L is not None and -16<=L<=-12,f'{L} LUFS')
  sil=silences(v,dur);chk('no dead air >2s',not sil,f'silence at {sil}' if sil else 'ok')
  bad=[f for f,_ in M['fx'] if f not in SFX_OK];chk('sfx whitelist only (no music, no لمعة/صرصار)',not bad,str(bad) if bad else f"{len(M['fx'])} sfx ok",hard=True)
  text=' '.join([E['setup'],E['literal'],E['kevin'],E['punch'],E['meaning'],E['equiv']]).lower()
  hits=[w for w in set(re.findall(BANNED_EN,text)) if w not in ALLOW_EN]+[w for w in BANNED_AR if re.search(r'(^|\s|ال)'+w+r'($|\s)',E['ar'])]
  chk('content filter (politics/religion/countries/insults/disability)',not hits,str(hits) if hits else 'clean',hard=True)
  bank=load_bank();ap=approvals();st=bank.get(E['ar'])
  chk('proverb in bank and ok (or approved by Mohammed)',st=='ok' or ap.get(E['ar'])=='approved',f'bank status: {st}',hard=True)
  dom=json.loads(subprocess.run(['node','check.js',id],capture_output=True,text=True,check=True).stdout.strip().splitlines()[-1])
  chk('AI disclosure: "AI-generated" on every frame + "Made with AI" at end',not dom['ai_missing'] and dom['madewithai'],f"missing at {dom['ai_missing'][:5]} madewithai={dom['madewithai']}",hard=True)
  chk('captions on every spoken moment + every sfx has its name card',not dom['cap_missing'] and not dom['fx_missing'],f"cap gaps {dom['cap_missing'][:5]} fx gaps {dom['fx_missing'][:5]}")
  chk('layout: no overlaps/overflow, handle shown, no JS errors',not dom['overlap'] and dom['handle'] and not dom['errs'],f"{dom['overlap'][:3]} {dom['errs'][:2]}")
  score=sum(c['ok'] for c in C);hard=[c['check'] for c in C if c['hard'] and not c['ok']]
  res=dict(id=id,score=f'{score}/{len(C)}',passed=score>=8 and not hard,hard_fail=hard,checks=C)
  imgs=[f'review/{id}_{i}.jpg' for i in range(6)]
  subprocess.run(['ffmpeg','-y','-loglevel','error']+sum([['-i',x] for x in imgs],[])+['-filter_complex',''.join(f'[{i}]' for i in range(6))+'hstack=6,scale=2400:-1',f'review/{id}_sheet.jpg'])
  json.dump(res,open(f'review/{id}.json','w'),ensure_ascii=False,indent=1);return res
if __name__=='__main__':
  for id in sys.argv[1:]:
    r=review(id);print(('PASS' if r['passed'] else 'FAIL'),id,r['score'],r['hard_fail'])
    for c in r['checks']: print('  ','✓' if c['ok'] else '✗',c['check'],'—',c['detail'])
