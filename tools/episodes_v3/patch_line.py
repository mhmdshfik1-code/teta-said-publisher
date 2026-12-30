"""Replace ONE spoken line in a finished video. Picture, captions, timing and every other sound stay as they are.
Usage: python3 patch_line.py <in.mp4> <out.mp4> <line.wav> <start> <end>     start/end = old line in seconds, with only room tone under it
The new line gets the old line's loudness and must fit in its place. Same sound targets as master.py."""
import os,subprocess,sys,tempfile,numpy as np
from master import SR,PEAK,ff,load,measure,ok,room,samples
def loud(x): h=SR//50;r=np.array([np.sqrt(np.mean(x[k:k+h]**2)) for k in range(0,len(x)-h,h)]);return np.sqrt(np.mean(r[r>r.max()*.1]**2))
def patch(src,out,wav,t0,t1):
  n=samples(src);x=load(src)[:n];x=np.r_[x,np.zeros(n-len(x))];a,b=int(t0*SR),int(t1*SR);y=load(wav)
  if len(y)>b-a: raise SystemExit(f'new line {len(y)/SR:.2f}s is longer than its place {t1-t0:.2f}s')
  y=y*loud(x[a:b])/loud(y);k=int(.01*SR);y[:k]*=np.linspace(0,1,k);y[-k:]*=np.linspace(1,0,k)
  new=room(b-a,7);new[:len(y)]+=y;f=np.linspace(0,1,k);new[:k]=new[:k]*f+x[a:a+k]*f[::-1];new[-k:]=new[-k:]*f[::-1]+x[b-k:b]*f
  x[a:b]=new;ceil=-1.2
  with tempfile.TemporaryDirectory() as d:
    for _ in range(8):
      ff('-v','error','-i',src,'-f','f32le','-ar',SR,'-ac',1,'-i','pipe:0','-map','0:v','-map','1:a','-c:v','copy',
         '-af',f'aresample=192000,alimiter=limit={10**(ceil/20):.5f}:attack=5:release=80:level=0:latency=1,aresample={SR}',
         '-c:a','aac','-b:a','192k','-ar',SR,'-movflags','+faststart',f'{d}/o.mp4',input=x.astype(np.float32).tobytes())
      m=measure(f'{d}/o.mp4')
      if m['peak']<=PEAK: break
      ceil-=.15
    if not ok(m): raise SystemExit(f'sound not on target, nothing written: {m}')
    open(out+'.tmp','wb').write(open(f'{d}/o.mp4','rb').read());os.replace(out+'.tmp',out)
  return m
if __name__=='__main__': print(sys.argv[2],patch(*sys.argv[1:4],float(sys.argv[4]),float(sys.argv[5])))
