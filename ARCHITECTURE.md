# Teta Said publisher — architecture

## Publishing (v1)
- `queue/<date>_<id>/` (video.mp4, video_tiktok.mp4, thumb.jpg, post.json) → `.github/workflows/publish.yml` (hourly cron, scheduled runs post only 17:00-23:45 Kuwait, 1 post/platform/Kuwait-day) → `pub/yt.py` (YouTube Data API) + `pub/buffer_tt.py` (TikTok via Buffer GraphQL). State in `state/posted.json`.
- Weekly 16:9 compilation: `queue_long/`, `tools/compilation/`, posted by `yt.py --long` on Fridays.

## Weekly rule «النجاح يتعاد» (Mohammed, 2026-12-15) — every Friday
1. **Pull numbers** (`.github/workflows/success-weekly.yml`, read-only, never posts): every post from the last 14 days that is ≥ 72 h old, on every live platform.
   - YouTube: `pub/yt.py --stats` (Data API public stats). YouTube Analytics API (completion) is not enabled yet.
   - TikTok: `tools/success/buffer_stats.py` → Buffer `post.metrics` (views, reach, reactions, comments, shares, avg watch time).
   - Instagram/Facebook/Threads: Graph API insights once Meta publishing is live; fallback = public like_count/comments_count/views.
   - Missing insights permission = one step for Mohammed (notification), continue with the fallback.
   - Zero/odd-low views → don't analyse; run the "are posts actually arriving?" check first (token, app mode, privacy, account type, silent rejections).
2. **Score by code** (`tools/success/score.py`): `score = (share*3 + save*2 + comment*1.5 + like*0.5) / views * 1000`, × `(0.5 + completion)` when completion is known (TikTok completion = avg watch ÷ video length, an estimate). Posts under 10 % of the platform's average views are dropped. Top 3 / bottom 3 → `out/success/score_<date>.json` and project file `متابعة/النجاح_يتعاد/<date>.md`.
3. **Why it won/lost**: hook (first 3 s), topic, format, length, character, post time, caption + one sentence each → `متابعة/مكتبة_الكسبانين.md` (accumulates weekly).
4. **Variants, 30/70**: 30 % of next week's posts = variants of winners, 70 % new ideas. 3 variants per winner: (a) same idea new hook, (b) same hook/format new topic, (c) part 2 / reply to best comment / same situation with another character or place. Never repost the same video or caption. A pattern that loses 3 weeks in a row stops and goes under «مايتعملش تاني». Variants enter the normal production + review + publish queue without Mohammed's approval.
5. **Fixed rules**: no music/rhythm/melody (comedy SFX whitelist only), AI disclosure on every post, no third-party brands or real names/numbers, same characters and clean comedy, zero budget, every number by code (uncertain = «تقدير»).
6. **Report**: one line on the board status page; notify Mohammed only for a step he must do or an access problem. Fewer than 10 eligible posts or fewer than 7 publishing days → baseline only, state the first real comparison date.

First run 2026-12-15: baseline only (10 eligible posts, 6 publishing days). First real comparison Friday 2026-12-18.
Scoring needs `ffprobe` for TikTok completion; `score.py` now stops with an error when it is missing (2026-12-25: the runner had none and completion was silently dropped).

## Team v3 (Mohammed, 2026-12-25)
Eight roles own every script: channel manager, scout, writer, packaging, editor, independent reviewer, publisher, retention and audience analyst. Mapping, rules and cadence: `v3/TEAM.md`. It extends v2 and «النجاح يتعاد»; it replaces neither.
- `v3/صوت_المشروع.md`: voice file, read by every role first. `v3/تصليح_الأسبوع.md`: the single fix of the week + baseline. `v3/scout/<date>.md`: Thursday scout reports.
- `.github/workflows/v3-team.yml` (Thursday 08:23 Kuwait, read-only): YouTube and TikTok stats → `tools/v3/transcribe.py` → `retention.py` → `scout.py` → `out/v3/`.
- `retention.py` uses the YouTube Analytics curve once the API is enabled and the token carries `yt-analytics.readonly`; until then it maps TikTok's average watch second to the sentence spoken there.
- v3 episodes (drawn scenes, from `22_sea` on): `tools/episodes_v3/` (README there), packaged by `queue3.py`, which refuses anything that failed either reviewer.
- New episodes need both reviews: compliance (`review.py`) and quality (`v2/review/review_v2.py`, ≥ 8.5).
