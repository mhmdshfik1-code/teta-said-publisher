import json,subprocess,sys,os,shutil
BANNED={'لمعة','صرصار'}
for i in sys.argv[1:]:
  M=json.load(open(i+'_mix.json'));shutil.rmtree('fr_'+i,ignore_errors=True);subprocess.run(['node','cap3.js',i],check=True)
  ins=[];fl=[];n=0
  for p,t,v in [(p,t,1.0) for p,t in M['vo']]+[(f'sfx/{f}.mp3',t,.35) for f,t in M['fx']]:
    assert not any(b in p for b in BANNED)
    ins+=['-i',p];n+=1;fl.append(f'[{n}]aformat=channel_layouts=mono:sample_rates=48000,adelay={int(t*1000)},volume={v}[a{n}]')
  fl.append(''.join(f'[a{k+1}]' for k in range(n))+f'amix=inputs={n}:normalize=0,apad,atrim=0:{M["end"]},loudnorm=I=-14:TP=-1.5[o]')
  os.makedirs('out',exist_ok=True)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','30','-i',f'fr_{i}/%05d.jpg']+ins+['-filter_complex',';'.join(fl),'-map','0:v','-map','[o]','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-c:a','aac','-b:a','160k','-ar','48000','-shortest','-movflags','+faststart',f'out/{i}.mp4'],check=True)
  shutil.rmtree('fr_'+i);print('done',i,flush=True)
