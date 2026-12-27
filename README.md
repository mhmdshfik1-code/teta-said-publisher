# Teta Said publisher
Scheduled publishing for «تيتا قالت | Teta Said». Keys live only in GitHub Secrets.

- `queue/<date>_<id>/` = `video.mp4` + `post.json` (only `review_passed: true` items are posted, in folder order).
- `state/posted.json` = what went where (written by the workflow).
- `publish.yml`: daily 11:17 UTC + backup 13:17 UTC (GitHub starts them 4-7 h late, so posts land about 18:00-21:30 Kuwait), one item per platform. Manual run: platform `check | youtube | tiktok | all | buffer-schema`.
- YouTube: Data API v3, category Comedy (23), English, `containsSyntheticMedia: true`, not made for kids.
- TikTok: Buffer API, AI-generated flag on, caption carries "AI-generated · Made with AI".
- `yt-auth.yml`: one-time OAuth (step `url`, then `exchange` with the redirect URL).
- No music in any video. Every caption has the AI disclosure line.

## Weekly YouTube compilation (16:9, YouTube only)
- `queue_long/<friday>_<id>/` = video.mp4 (1920x1080, ~4 min), thumb.jpg (1280x720), post.json (episodes, title, description with chapters, review).
- Posted by `yt.py --long` (step "youtube weekly compilation" in publish.yml, platform `all` or `long`) on the first run on/after its Friday (Kuwait), only once every episode in it is already on YouTube. Own state key `youtube_long`, so the 1 Short/day is untouched.
- Built with `tools/compilation/` (comp.py renders new Teta/Kevin intro + links + outro and frames each episode 16:9; make_long.py reviews and writes the queue folder). Needs the production pipeline (Kokoro, fonts, Playwright, ffmpeg).
