# audio check: does an independent ear (whisper) hear the script? + quiet gaps before the meaning card
import json,sys,subprocess,re,difflib,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('base.en',device='cpu',compute_type='int8');E=[e for e in json.load(open('episodes.json')) if len(sys.argv)<2 or e['id'] in sys.argv[1:]]
for e in E:
  i=e['id'];a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'out/{i}.mp4','-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
  s,_=m.transcribe(a.astype(np.float32));h=' '.join(x.text.strip() for x in s)
  want=' '.join(json.load(open(i+'_mix.json'))['text']);n=lambda t:re.findall(r"[a-z0-9']+",t.lower())
  T=json.load(open(i+'_T.json'));r=np.array([np.sqrt(np.mean(a[k:k+800]**2)) for k in range(0,len(a),800)])>.01
  g=b=0;at=0
  for k,x in enumerate(r[:int(T['mean']*20)]):
    g=0 if x else g+1
    if g>b:b,at=g,k
  print(i,'match %.0f%%'%(100*difflib.SequenceMatcher(None,n(want),n(h)).ratio()),'first sound %.2fs'%(np.argmax(r)/20),'longest quiet %.2fs ending %.1f'%(b/20,at/20),'\n   ',h)
