"""Final sound for a video: room tone under everything, -14 LUFS, true peak <= -1 dBTP. The picture is copied, not re-encoded.
Loudness and peak are measured on the finished AAC, because encoding adds peaks that the mix does not show.
Room tone is filtered random noise made here: no tune, no beat, no licence.
Usage: python3 master.py <video> <out.mp4> [--audio file] [--lead seconds]     --audio = other sound source, --lead = room tone before it
       python3 master.py --measure <video> ..."""
import argparse,os,re,subprocess,tempfile,zlib,numpy as np
SR=48000;TARGET=-14.0;TOL=.2;PEAK=-1.0;ROOM=-50.0   # LUFS, LU, dBTP, dBFS rms
def ff(*a,**k): return subprocess.run(['ffmpeg','-hide_banner','-nostdin','-y',*map(str,a)],check=True,capture_output=True,**k)
def load(p): return np.frombuffer(ff('-v','error','-i',p,'-vn','-ac',1,'-ar',SR,'-f','f32le','-').stdout,np.float32).astype(float)
def samples(p):   # picture length in audio samples: frames / fps
  o=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-count_packets','-show_entries','stream=nb_read_packets,r_frame_rate','-of','default=nw=1',p],check=True,capture_output=True,text=True).stdout
  d=dict(l.split('=') for l in o.split());a,b=map(int,d['r_frame_rate'].split('/'));return round(int(d['nb_read_packets'])*b/a*SR)
def measure(p):
  e=ff('-nostats','-i',p,'-vn','-af','ebur128=peak=true,silencedetect=n=-60dB:d=0.3','-f','null','-').stderr.decode()
  return dict(lufs=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]),peak=float(re.findall(r'Peak:\s+(-?[\d.]+|-inf) dBFS',e)[-1]),dead=[float(x) for x in re.findall(r'silence_duration: ([\d.]+)',e)])
def ok(m): return abs(m['lufs']-TARGET)<=.5 and m['peak']<=PEAK and not m['dead']
def room(n,seed):   # pink-ish noise, 120-3500 Hz so a phone speaker can play it
  f=np.fft.rfftfreq(n,1/SR);g=np.random.default_rng(seed).standard_normal(n)
  s=np.where(f>0,1/np.sqrt(np.maximum(f,1)),0)/np.sqrt(1+(120/np.maximum(f,1))**4)/np.sqrt(1+(f/3500)**4)
  x=np.fft.irfft(np.fft.rfft(g)*s,n);x*=10**(ROOM/20)/np.sqrt(np.mean(x**2))
  k=int(.03*SR);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);return x
def finish(video,out,audio=None,lead=0.0,seed='room'):
  n=samples(video);x=load(audio or video);x=np.r_[np.zeros(round(lead*SR)),x][:n];x=np.r_[x,np.zeros(n-len(x))]
  r=room(n,zlib.crc32(seed.encode()));gain=0.0;ceil=-1.5
  with tempfile.TemporaryDirectory() as d:
    for _ in range(12):
      raw=(x*10**(gain/20)+r).astype(np.float32).tobytes()
      ff('-v','error','-i',video,'-f','f32le','-ar',SR,'-ac',1,'-i','pipe:0','-map','0:v','-map','1:a','-c:v','copy',
         '-af',f'aresample=192000,alimiter=limit={10**(ceil/20):.5f}:attack=5:release=80:level=0:latency=1,aresample={SR}',
         '-c:a','aac','-b:a','192k','-ar',SR,'-movflags','+faststart',f'{d}/o.mp4',input=raw)
      m=measure(f'{d}/o.mp4');low=TARGET-m['lufs']
      if m['peak']<=PEAK and abs(low)<=TOL: break
      if m['peak']>PEAK: ceil-=min(.5,max(.1,m['peak']-PEAK))
      if abs(low)>TOL: gain+=low
    if not ok(m): raise SystemExit(f'sound not on target, nothing written: {video} {m}')
    t=out+'.tmp';open(t,'wb').write(open(f'{d}/o.mp4','rb').read());os.replace(t,out)
  return m|dict(gain=round(gain,2),ceiling=round(ceil,2))
if __name__=='__main__':
  a=argparse.ArgumentParser();a.add_argument('files',nargs='+');a.add_argument('--audio');a.add_argument('--lead',type=float,default=0);a.add_argument('--measure',action='store_true');a=a.parse_args()
  if a.measure:
    for p in a.files: print('OK ' if ok(measure(p)) else 'BAD',p,measure(p))
  else: print(a.files[1],finish(a.files[0],a.files[1],a.audio,a.lead,os.path.basename(a.files[1])))
