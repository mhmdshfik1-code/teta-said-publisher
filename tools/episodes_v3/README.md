# v3 episodes: drawn scenes, joke on frame 1
Same characters as v1 (`chars.js`: only extra arm poses added). Each episode is its own staged world in `scenes3.js`, not a bubble template.
Needs the v1 folder contents next to it (project files `code/`: `fonts/`, `sfx/`, `bank.py`, `kokoro-en-v0_19/`; see its README) plus Playwright and ffmpeg.

1. `episodes.json`: script. `cold_open` is Kevin's first line (<= 9 words), `tag` is Teta's last word (she never explains).
2. `scenes3.js`: `SC[id] = {cam, draw(t), shake, accent}`. Keep the first shot mostly white paper with the literal gag on it.
3. `python3 vo3.py [id]`, `python3 build3.py [id]` (timing keeps meaning + outro under 25%), `node stills3.js <id>` to look.
4. `python3 render3.py <id>` (about 30 s each; `master.py` finishes the sound: -14 LUFS, true peak <= -1 dBTP, quiet room tone), then `python3 review.py <id>` and `python3 review_v2.py out/<id>.mp4 <id> --episodes episodes.json`; copy `/tmp/review_v2_<id>.json` to `review/<id>_v2.json`. `python3 hear.py` checks speech and quiet gaps.
5. `node thumb3.js`, then `python3 queue3.py <repo> [id ...]`: refuses anything that failed either reviewer or `final_check.py`.
6. `python3 final_check.py <repo> [id ...]` on the queued files, every batch: transcribes the speech (faster-whisper large-v3-turbo, local) against the script and reads the Arabic proverb off the picture. If the tool cannot be installed it says NOT CHECKED and publishing goes on.
   One bad line: hear it alone first, make a new take, then `python3 patch_line.py in.mp4 out.mp4 line.wav <start> <end>` for `video.mp4`, and again with times +0.1 s for `video_tiktok.mp4`. After a repair do not re-render that episode from the script, or the old line comes back.
   Known voice traits: Kevin's "Ooh." alone comes out as "Do/Ew" (write "Ooh, this ..." with a comma). Teta's two-word lines can get an extra "a" in front (generate with a word after it, then cut).
