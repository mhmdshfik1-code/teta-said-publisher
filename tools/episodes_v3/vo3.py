"""Voice lines for v3 episodes (Kokoro). Narrator speaks only the meaning; Kevin opens cold."""
import json,os,sys,numpy as np,soundfile as sf,sherpa_onnx
d='kokoro-en-v0_19/'
V={'narr':(9,1.15),'teta':(7,0.88),'kevin':(6,1.08)}
def segs(e):
  return [('setup','kevin',e['cold_open']),('teta','teta',e['literal']),('kevin','kevin',e['kevin']),('punch','kevin',e['punch']),
          ('tag','teta',e['tag']),('meaning','narr',e['meaning']),('equiv','narr','Or: '+e['equiv']),('outro','narr','Follow Teta Said.')]
def trim(a,sr,th=0.012):
  i=np.where(np.abs(a)>th)[0];return a[max(0,i[0]-int(.02*sr)):i[-1]+int(.06*sr)]
if __name__=='__main__':
  tts=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data'),num_threads=4)))
  os.makedirs('vo',exist_ok=True);D=json.load(open('vo/durs3.json')) if os.path.exists('vo/durs3.json') else {}
  for e in json.load(open('episodes.json')):
    if len(sys.argv)>1 and e['id'] not in sys.argv[1:]: continue
    D[e['id']]={}
    for k,who,text in segs(e):
      sid,sp=V[who];a=tts.generate(text,sid=sid,speed=sp);s=trim(np.array(a.samples),a.sample_rate)
      sf.write(f"vo/{e['id']}_{k}.wav",s,a.sample_rate);D[e['id']][k]=round(len(s)/a.sample_rate,3)
    print(e['id'],D[e['id']])
  json.dump(D,open('vo/durs3.json','w'),indent=1)
