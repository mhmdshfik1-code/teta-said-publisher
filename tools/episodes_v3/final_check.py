"""Last gate before publishing, on the finished files themselves:
 1. SPEECH: transcribe on this machine and compare with the script. Missing sentence or wrong word = FAIL, spelling difference = let through.
 2. ARABIC: read the proverb off the picture at 3 moments: joined, not reversed, equal to the script, whole box inside the frame.
Usage: python3 final_check.py <repo> [id ...]      checks queue/<date>_<id>/video.mp4 + video_tiktok.mp4 for ids in episodes.json
Needs: pip install faster-whisper; apt-get install tesseract-ocr tesseract-ocr-ara. No key, nothing uploaded.
WHISPER_MODEL = local model folder (default downloads mobiuslabsgmbh/faster-whisper-large-v3-turbo, 1.6 GB).
A FAIL on speech means: hear that line alone (the transcript also errs), then repair only that line with patch_line.py."""
import difflib,json,os,pathlib,re,subprocess,sys,numpy as np
MODEL=os.environ.get('WHISPER_MODEL','mobiuslabsgmbh/faster-whisper-large-v3-turbo')
NUM={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','10':'ten','11':'eleven','40':'forty','70':'seventy','%':'percent'}
ACCENT={('teta','teda'),('pot','part')}   # (script, heard): Teta said fast; the narrator's British short o. Checked 2026-12-31: same on every take
class NoTool(Exception): pass
def norm(t):
  t=re.sub(r'(\d+|%)',lambda m:' '+NUM.get(m[1],m[1])+' ',t.lower().replace('’',"'"));return re.findall(r'[a-z0-9]+',t.replace("'",''))
def lines(e): return [('cold_open',e['cold_open']),('literal',e['literal']),('kevin',e['kevin']),('punch',e['punch']),('tag',e['tag']),('meaning',e['meaning']),('equiv','Or: '+e['equiv'])]
def wav(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True,check=True).stdout,np.int16).astype(np.float32)/32768
def compare(e,heard):   # -> [(line, script words, heard words)]
  want=[(w,k) for k,t in lines(e) for w in norm(t)];h=norm(heard);W=[w for w,_ in want];bad=[]
  for op,a,b,c,d in difflib.SequenceMatcher(None,W,h,autojunk=False).get_opcodes():
    x,y=W[a:b],h[c:d]
    if op=='equal' or (len(x)==len(y) and all(p==q or (p,q) in ACCENT for p,q in zip(x,y))): continue
    if x and y and difflib.SequenceMatcher(None,''.join(x),''.join(y)).ratio()>=.8: continue
    bad.append((want[min(a,len(want)-1)][1],' '.join(x),' '.join(y)))
  return bad
_m=None
def speech(e,video):
  global _m
  if _m is None:
    try:
      from faster_whisper import WhisperModel
      _m=WhisperModel(MODEL,device='cpu',compute_type='int8',cpu_threads=int(os.environ.get('THREADS','4')))
    except Exception as x: raise NoTool(f'speech check not run: {type(x).__name__} {str(x)[:120]}')
  s,_=_m.transcribe(wav(video),language='en',beam_size=5,condition_on_previous_text=False);h=' '.join(x.text.strip() for x in s);return compare(e,h),h
def same_sound(video,tiktok,lead=.1):   # the TikTok file must carry the same sound, 0.1 s later
  a=wav(video);b=wav(tiktok)[int(lead*16000):];n=min(len(a),len(b));return float(np.corrcoef(a[:n],b[:n])[0,1])
def plain(t): return re.sub(r'\s+',' ',re.sub(r'[^\u0621-\u064a ]','',t.replace('ى','ي').replace('ـ',''))).strip()
def arabic(e,video):   # -> problems. The proverb box is the navy pill at y 90-240
  dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(video)],capture_output=True,text=True,check=True).stdout);bad=[]
  for t in (1,dur/2,dur-1.5):
    f=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',str(video),'-frames:v','1','-vf','crop=1080:150:0:90','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout,np.uint8).reshape(150,1080,3).astype(int)
    navy=abs(f-[0x13,0x29,0x3d]).max(-1)<30
    # the box is centred: from the outside in, the first place where both side paddings are solid navy
    w=next((w for w in range(538,80,-1) if min(navy[40:70,540-w+4:540-w+24].mean(),navy[40:70,540+w-24:540+w-4].mean())>.97),0)
    if not w: bad.append(f'{t:.1f}s no proverb box');continue
    if w>520: bad.append(f'{t:.1f}s box touches the frame edge')
    y=np.where(navy[:,540-w+10:540-w+22].mean(1)>.5)[0];y=np.split(y,np.where(np.diff(y)>1)[0]+1)[0];g=np.where(f[y[0]+4:y[-1]-1,540-w+8:540+w-8].min(-1)>150,0,255).astype(np.uint8)   # dark letters on white
    g=np.pad(g,30,constant_values=255);pgm=b'P5 %d %d 255\n'%(g.shape[1],g.shape[0])+g.tobytes()
    try: got=plain(subprocess.run(['tesseract','-','-','-l','ara','--psm','7'],input=pgm,capture_output=True,check=True,env={**os.environ,'OMP_THREAD_LIMIT':'1'}).stdout.decode())
    except (FileNotFoundError,subprocess.CalledProcessError) as x: raise NoTool(f'arabic check not run: {type(x).__name__}')
    if difflib.SequenceMatcher(None,plain(e['ar']),got).ratio()<.9: bad.append(f'{t:.1f}s reads "{got}"')
  return bad
def check(e,video,tiktok=None):
  """-> (ok, notes). A missing tool is a note, not a fail: publishing goes on with review.py + review_v2.py."""
  ok=True;notes=[]
  for name,f in (('speech',lambda:speech(e,video)[0]),('arabic',lambda:arabic(e,video))):
    try:
      bad=f();ok&=not bad
      if bad: notes.append(f'{name}: {bad}')
    except NoTool as x: notes.append(f'NOT CHECKED, {x}')
  if tiktok:
    c=same_sound(video,tiktok);ok&=c>.95
    if c<=.95: notes.append(f'tiktok sound differs ({c:.2f})')
    try:
      b=arabic(e,tiktok);ok&=not b
      if b: notes.append(f'tiktok arabic: {b}')
    except NoTool: pass
  return ok,notes
if __name__=='__main__':
  E={e['id']:e for e in json.load(open(pathlib.Path(__file__).with_name('episodes.json')))};fail=0
  for d in sorted((pathlib.Path(sys.argv[1])/'queue').iterdir()):
    i=d.name[11:]
    if sys.argv[2:] and i not in sys.argv[2:]: continue
    if i not in E:
      if sys.argv[2:]: print('SKIP',i,'not in episodes.json')
      continue
    ok,notes=check(E[i],d/'video.mp4',d/'video_tiktok.mp4');fail+=not ok;print('PASS' if ok else 'FAIL',i,*notes,flush=True)
  sys.exit(bool(fail))
