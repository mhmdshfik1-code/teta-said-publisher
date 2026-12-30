"""Package reviewed episodes into the publisher queue. Refuses anything that did not pass both reviewers.
Usage: python3 queue3.py <repo> [id ...]"""
import json,sys,pathlib,subprocess,shutil
from master import finish
from final_check import check
R=pathlib.Path(sys.argv[1]);E={e['id']:e for e in json.load(open('episodes.json'))};M=json.load(open('meta.json'))
for i,m in M.items():
  if len(sys.argv)>2 and i not in sys.argv[2:]: continue
  e=E[i];a=json.load(open(f'review/{i}.json'));b=json.load(open(f'review/{i}_v2.json'))
  if not(a['passed'] and b['passed'] and b['score']>=8.5): print('NOT QUEUED',i);continue
  ok,notes=check(e,f'out/{i}.mp4')   # what is said and what is written, read back from the finished file
  if notes: print(i,*notes)
  if not ok: print('NOT QUEUED',i,'- repair the line with patch_line.py');continue
  assert len(m['title'])<=90,(i,len(m['title']))
  d=R/'queue'/f"{m['date']}_{i}";d.mkdir(parents=True,exist_ok=True)
  shutil.copy(f'out/{i}.mp4',d/'video.mp4');shutil.copy(f'thumbs/{i}.jpg',d/'thumb.jpg')
  subprocess.run(['ffmpeg','-y','-v','error','-loop','1','-framerate','30','-t','0.1','-i',f'thumbs/{i}.jpg','-i',f'out/{i}.mp4','-filter_complex',
   '[0:v]scale=1080:1920,setsar=1,format=yuv420p[a];[1:v]setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0[v]','-map','[v]','-c:v','libx264','-crf','20','-preset','medium','-r','30',f'out/{i}_tt.mp4'],check=True)
  finish(f'out/{i}_tt.mp4',str(d/'video_tiktok.mp4'),f'out/{i}_mix.wav',lead=.1,seed=i)
  p=dict(id=i,review_passed=True,review_score=a['score'],review_v2_score=f"{b['score']}/10",proverb_ar=e['ar'],yt_title=m['title'],
    hook=f"{e['ar']} {m['emoji']}\nArabic proverb, taken literally: \"{e['literal'].rstrip('.')}\"\n{m['line']}",
    meaning='Meaning: '+e['meaning'],equiv=e['equiv'],hashtags=['shorts','tetasaid','arabicproverb','arabmom','امثال_شعبية','امثال','funny','animation'],thumb_ms=300,format='v3',layout=e['layout'])
  (d/'post.json').write_text(json.dumps(p,ensure_ascii=False,indent=1)+'\n');print('queued',d.name)
