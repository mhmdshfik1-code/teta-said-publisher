"""30-day realistic scenarios (ALL = تقدير). Base numbers from v2/out/audit_numbers.json (real)."""
import json
a = json.load(open("v2/out/audit_numbers.json"))
base_median = a["youtube_median"]           # 69 views/video on YouTube (real, 2026-12-14)
days = 30
S = {  # per-video median views per platform (assumption), platforms live, extra hit
 "worst":  dict(yt=40,  tt=50,  ig=0,   th=0,  hit=0,      follow_rate=0.002),   # Meta still blocked, v1 format
 "mid":    dict(yt=150, tt=150, ig=300, th=30, hit=20000,  follow_rate=0.004),   # Meta live by day 7, v2 hooks, 1 small hit
 "best":   dict(yt=500, tt=500, ig=800, th=80, hit=300000, follow_rate=0.006)}   # v2 lands + one viral episode
out = {}
for k, s in S.items():
    meta_days = days if k == "worst" else days - 7
    views = days * (s["yt"] + s["tt"]) + meta_days * (s["ig"] + s["th"]) + s["hit"]
    out[k] = dict(views_30d=views, followers_30d=round(views * s["follow_rate"]),
                  ypp_progress_pct=round(100 * min(1, s["yt"] * days / 10_000_000), 2))
print(json.dumps({"base_youtube_median": base_median, "scenarios": out,
                  "ypp_rule": "1,000 subs + 10M Shorts views/90d (support.google.com/youtube/answer/72851, 2026-12-14)"}, indent=1))
json.dump(out, open("v2/out/scenarios.json", "w"), indent=1)
