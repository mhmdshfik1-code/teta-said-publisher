import json,subprocess,sys,os,shutil
from master import finish
BANNED={'لمعة','صرصار'}
for i in sys.argv[1:]:
  M=json.load(open(i+'_mix.json'));shutil.rmtree('fr_'+i,ignore_errors=True);subprocess.run(['node','cap3.js',i],check=True)
  ins=[];fl=[];n=0
  for p,t,v in [(p,t,1.0) for p,t in M['vo']]+[(f'sfx/{f}.mp3',t,.35) for f,t in M['fx']]:
    assert not any(b in p for b in BANNED)
    ins+=['-i',p];n+=1;fl.append(f'[{n}]aformat=channel_layouts=mono:sample_rates=48000,adelay={int(t*1000)},volume={v}[a{n}]')
  fl.append(''.join(f'[a{k+1}]' for k in range(n))+f'amix=inputs={n}:normalize=0,apad,atrim=0:{M["end"]},loudnorm=I=-14:TP=-1.5,aresample=48000[o]')
  os.makedirs('out',exist_ok=True)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'fr_{i}/%05d.jpg']+ins+['-filter_complex',';'.join(fl),'-map','0:v','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium',f'out/{i}_silent.mp4','-map','[o]','-c:a','pcm_f32le',f'out/{i}_mix.wav'],check=True)
  print(finish(f'out/{i}_silent.mp4',f'out/{i}.mp4',f'out/{i}_mix.wav',seed=i));os.remove(f'out/{i}_silent.mp4')   # loudness, peak, room tone; keeps _mix.wav for queue3
  shutil.rmtree('fr_'+i);print('done',i,flush=True)
