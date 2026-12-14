"""A/B: v1 vs v2 by code. Inputs: v2/out/snapshots.jsonl, v2/ab_labels.json {"episode_id": "v1"|"v2"}.
Metric per episode = views at the first snapshot >= 24h and >= 72h after posting (linear interpolation between snapshots).
Completion %, new followers, saves, shares = "مش متاح" until YouTube Analytics API is enabled (see v2/AUDIT.md).
Decision rule (v2/AB_TEST.md): v2 wins only if median 72h views >= 1.5x v1 AND >= 5 v2 episodes AND v2 wins
in >= 60% of random pairs. Otherwise: no replacement."""
import json, sys, random, statistics as st, datetime as dt
P = lambda s: dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
rows = [json.loads(l) for l in open("v2/out/snapshots.jsonl")]
labels = json.load(open("v2/ab_labels.json"))
def at_hours(ep, h):
    pts = sorted([(0.0, 0)] + [((P(r["at"]) - P(r["posted"])).total_seconds() / 3600, r["views"]) for r in rows if r["id"] == ep])  # 0 views at post time
    for (h0, v0), (h1, v1) in zip(pts, pts[1:]):
        if h0 <= h <= h1: return v0 + (v1 - v0) * (h - h0) / max(1e-9, h1 - h0)
    return None  # not enough snapshots yet
res = {}
for arm in ("v1", "v2"):
    eps = [e for e, a in labels.items() if a == arm]
    for h in (24, 72):
        vals = [v for v in (at_hours(e, h) for e in eps) if v is not None]
        res[f"{arm}_{h}h"] = dict(n=len(vals), median=st.median(vals) if vals else None, mean=round(st.mean(vals), 1) if vals else None)
a = [at_hours(e, 72) for e, x in labels.items() if x == "v1"]; b = [at_hours(e, 72) for e, x in labels.items() if x == "v2"]
a = [x for x in a if x is not None]; b = [x for x in b if x is not None]
if a and b:
    random.seed(1); wins = sum(random.choice(b) > random.choice(a) for _ in range(10000)) / 10000
    ratio = (st.median(b) / st.median(a)) if st.median(a) else float("inf")
    res["v2_pair_win_rate"] = wins; res["median_ratio_72h"] = round(ratio, 2)
    res["decision"] = "v2 wins -> ask Mohammed (card)" if len(b) >= 5 and ratio >= 1.5 and wins >= 0.6 else "no replacement yet"
res["not_available"] = ["completion %", "new followers per video", "saves", "shares"]
print(json.dumps(res, indent=1, ensure_ascii=False))
