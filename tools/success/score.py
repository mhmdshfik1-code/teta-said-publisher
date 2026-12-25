"""«النجاح يتعاد» scoring (rule: Mohammed 2026-12-15).
score = (share*3 + save*2 + comment*1.5 + like*0.5) / views * 1000 ; × (0.5 + completion) when completion known.
Window: posted in last 14 days AND >= 72h old. Posts < 10% of the platform's average views are dropped.
Baseline only if < 10 eligible posts or < 7 distinct publishing days.
Inputs: state/posted.json, out/stats_youtube.json, out/success/stats_tiktok.json (optional), out/success/stats_meta.json (optional).
Output: out/success/score_<UTC date>.json  (+ stdout)."""
import json, pathlib, sys, datetime as dt
ROOT = pathlib.Path(__file__).resolve().parents[2]
NOW = dt.datetime.fromisoformat(sys.argv[1].replace("Z", "+00:00")) if len(sys.argv) > 1 else dt.datetime.now(dt.timezone.utc)
W = {"share": 3, "save": 2, "comment": 1.5, "like": 0.5}


def ts(s):
    return dt.datetime.fromisoformat(s.replace("Z", "+00:00"))


def load(p):
    p = ROOT / p
    return json.loads(p.read_text()) if p.exists() else {}


state = load("state/posted.json")
yt = load("out/stats_youtube.json").get("videos", {})
tt = load("out/success/stats_tiktok.json").get("posts", {})
import subprocess
DUR = {}
for d in (ROOT / "queue").glob("*_*"):
    f = d / "video.mp4"
    if f.exists():
        try:
            DUR[d.name.split("_", 1)[1]] = round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout), 2)
        except Exception as e:
            print(f"warning: no duration for {d.name}: {e}", file=sys.stderr)
if not DUR:
    sys.exit("no video durations (is ffprobe installed?): TikTok completion would be dropped from every score")
rows = []
for plat, posts in state.items():
    if plat not in ("youtube", "tiktok", "instagram", "facebook", "threads"):
        continue
    for ep, v in posts.items():
        if not v.get("at"):
            continue
        age_h = (NOW - ts(v["at"])).total_seconds() / 3600
        r = {"platform": plat, "ep": ep, "at": v["at"], "age_h": round(age_h, 1), "url": v.get("url"),
             "views": None, "reach": None, "like": None, "comment": None, "share": None, "save": None,
             "completion": None, "source": None}
        if plat == "youtube" and v.get("url"):
            s = yt.get(v["url"].rsplit("/", 1)[1])
            if s:
                r.update(views=int(s["viewCount"]), like=int(s.get("likeCount", 0)), comment=int(s.get("commentCount", 0)),
                         privacy=s.get("privacy"), source="YouTube Data API v3 public stats (share/save/completion not exposed)")
        if plat == "tiktok":
            m = {x["type"]: x["value"] for x in (tt.get(ep) or {}).get("metrics") or []}
            if m:
                r.update(views=m.get("views"), reach=m.get("reach"), like=m.get("reactions"), comment=m.get("comments"),
                         share=m.get("shares"), save=m.get("saves"), avg_watch_s=m.get("averageTimeWatched"),
                         source="Buffer API post.metrics (updated " + str((tt.get(ep) or {}).get("metricsUpdatedAt")) + ")")
                dur = DUR.get(ep)
                if dur and m.get("averageTimeWatched") is not None and m.get("views"):
                    r["completion"] = round(min(1.0, m["averageTimeWatched"] / dur), 3)
                    r["completion_note"] = f"estimate: avg watch {m['averageTimeWatched']}s / video {dur}s"
        r["in_window"] = 72 <= age_h <= 14 * 24
        rows.append(r)

elig = [r for r in rows if r["in_window"] and r["views"] is not None]
out = {"run_at": NOW.isoformat(timespec="seconds"), "rule": "score=(share*3+save*2+comment*1.5+like*0.5)/views*1000 ×(0.5+completion)",
       "all_posts": rows, "ranked": [], "dropped_low_views": [], "zero_view_alerts": []}
by_plat = {}
for r in elig:
    by_plat.setdefault(r["platform"], []).append(r)
for plat, lst in by_plat.items():
    avg = sum(r["views"] for r in lst) / len(lst)
    for r in lst:
        r["platform_avg_views"] = round(avg, 1)
        if r["views"] == 0:
            out["zero_view_alerts"].append(f'{plat}:{r["ep"]}')
        if r["views"] < 0.10 * avg or r["views"] == 0:
            out["dropped_low_views"].append(f'{plat}:{r["ep"]} ({r["views"]} < 10% of {avg:.1f})'); continue
        num = sum((r[k] or 0) * w for k, w in W.items())
        sc = num / r["views"] * 1000
        if r["completion"] is not None:
            sc *= 0.5 + r["completion"]
        r["score"] = round(sc, 2)
        out["ranked"].append(r)
out["ranked"].sort(key=lambda r: (-r["score"], -r["views"]))
out["top3"] = [f'{r["platform"]}:{r["ep"]} score={r["score"]} views={r["views"]}' for r in out["ranked"][:3]]
out["bottom3"] = [f'{r["platform"]}:{r["ep"]} score={r["score"]} views={r["views"]}' for r in out["ranked"][-3:][::-1]]
days = sorted({ts(r["at"]).date().isoformat() for r in rows})
out["eligible_posts"] = len(elig)
out["eligible_by_platform"] = {p: len(l) for p, l in by_plat.items()}
out["distinct_publish_days"] = len(days)
out["publish_days"] = days
out["baseline_only"] = len(elig) < 10 or len(days) < 7
out["platforms_without_metrics"] = sorted({r["platform"] for r in rows if r["views"] is None})
(ROOT / "out" / "success").mkdir(parents=True, exist_ok=True)
(ROOT / "out" / "success" / f"score_{NOW.date().isoformat()}.json").write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
print(json.dumps({k: v for k, v in out.items() if k != "all_posts"}, indent=1, ensure_ascii=False))
