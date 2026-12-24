"""محلل الاحتفاظ (فريق v3، بند 6). Read-only. Writes out/v3/retention.json.
YouTube: Analytics API, one video per request, metrics=audienceWatchRatio,relativeRetentionPerformance,
dimensions=elapsedVideoTimeRatio (https://developers.google.com/youtube/analytics/sample-requests).
No curve available (API off / TikTok): the average watch second is mapped to the sentence spoken at that second.
Needs out/v3/transcripts.json (tools/v3/transcribe.py) and out/success/stats_tiktok.json."""
import json, pathlib, sys, datetime as dt
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pub"))


def sentence_at(tr, t):
    """Sentence being spoken at second t; between sentences = the last one finished."""
    seg = [s for s in tr["segments"] if s["start"] <= t]
    return seg[-1]["text"] if seg else "(قبل أول كلمة)"


def curve_facts(rows, dur, tr=None):
    """rows: [[ratio, watchRatio, relative]] -> loss in first 3s and the steepest one-second drop."""
    pts = [(r[0] * dur, r[1]) for r in sorted(rows)]

    def at(t):
        if t <= pts[0][0]:
            return pts[0][1]
        for (a, x), (b, y) in zip(pts, pts[1:]):
            if a <= t <= b:
                return x + (y - x) * (t - a) / (b - a) if b > a else y
        return pts[-1][1]
    drops = [(at(s) - at(s + 1), s) for s in range(int(dur - 1) + 1)]
    d, s = max(drops)
    out = {"start_ratio": round(pts[0][1], 3), "lost_first_3s": round(pts[0][1] - at(3), 3),
           "biggest_drop": round(d, 3), "drop_from_s": s, "drop_to_s": s + 1}
    if tr:
        out["line_at_drop"] = sentence_at(tr, s)
    return out


def main():
    import requests
    from yt import access_token
    from common import load_state
    tr = json.loads((ROOT / "out/v3/transcripts.json").read_text())
    now = dt.datetime.now(dt.timezone.utc)
    st = load_state()
    H = {"Authorization": "Bearer " + access_token()}
    res = {"at": now.isoformat(timespec="seconds"), "youtube": {}, "tiktok": {}}
    for ep, v in st.get("youtube", {}).items():
        r = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers=H, timeout=30, params={
            "ids": "channel==MINE", "startDate": v["at"][:10], "endDate": now.date().isoformat(),
            "metrics": "audienceWatchRatio,relativeRetentionPerformance", "dimensions": "elapsedVideoTimeRatio",
            "filters": "video==" + v["url"].rsplit("/", 1)[1]})
        if r.status_code in (401, 403):
            res["youtube_error"] = {"http": r.status_code, "message": r.json()["error"]["message"][:300]}
            break
        r.raise_for_status()
        rows = r.json().get("rows") or []
        res["youtube"][ep] = curve_facts(rows, tr[ep]["dur"], tr[ep]) if rows and ep in tr else {"rows": len(rows)}
    f = ROOT / "out/success/stats_tiktok.json"
    posts = json.loads(f.read_text())["posts"] if f.exists() else {}
    for ep, p in posts.items():
        m = {x["type"]: x["value"] for x in p.get("metrics") or []}
        w = m.get("averageTimeWatched")
        if not w or ep not in tr:
            continue
        at = st["tiktok"][ep]["at"]
        age = (now - dt.datetime.fromisoformat(at.replace("Z", "+00:00"))).total_seconds() / 3600
        res["tiktok"][ep] = {"views": m.get("views"), "likes": m.get("reactions"), "comments": m.get("comments"),
                             "shares": m.get("shares"), "avg_watch_s": round(w, 2), "dur": tr[ep]["dur"],
                             "age_h": round(age, 1), "line_at_avg": sentence_at(tr[ep], w)}
    out = ROOT / "out/v3"; out.mkdir(parents=True, exist_ok=True)
    (out / "retention.json").write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
