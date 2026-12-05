# Teta Said publisher
Scheduled publishing for «تيتا قالت | Teta Said». Keys live only in GitHub Secrets.

- `queue/<date>_<id>/` = `video.mp4` + `post.json` (only `review_passed: true` items are posted, in folder order).
- `state/posted.json` = what went where (written by the workflow).
- `publish.yml`: daily 16:00 UTC (19:00 Kuwait), one item per platform. Manual run: platform `check | youtube | tiktok | all | buffer-schema`.
- YouTube: Data API v3, category Comedy (23), English, `containsSyntheticMedia: true`, not made for kids.
- TikTok: Buffer API, AI-generated flag on, caption carries "AI-generated · Made with AI".
- `yt-auth.yml`: one-time OAuth (step `url`, then `exchange` with the redirect URL).
- No music in any video. Every caption has the AI disclosure line.
