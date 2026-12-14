"""v2 benchmarks: public channel stats via YouTube Data API v3 (channels.list forHandle, playlistItems, videos.list).
Docs: https://developers.google.com/youtube/v3/docs/channels/list (checked 2026-12-14).
Writes v2/out/bench_youtube.json. Read-only."""
import os, sys, json, re, statistics as st, datetime as dt, requests
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "pub"))
from yt import access_token
# "@handle" or "q:search words" (search.list, first channel hit; title is recorded so a wrong hit is visible)
HANDLES = sys.argv[1:] or ["@ZackDFilms", "@CircleToonsHD", "@alanchikinchow", "q:Masameer Myrkott",
                           "q:Dulla Mulla", "q:Keemokazi", "q:Hayla Ghazal", "@tetasaidit"]
tok = access_token(); H = {"Authorization": f"Bearer {tok}"}
API = "https://www.googleapis.com/youtube/v3/"
def secs(d):
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    return sum(int(x or 0) * k for x, k in zip(m.groups(), (3600, 60, 1))) if m else None
out = {"at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "source": "YouTube Data API v3", "channels": {}}
for h in HANDLES:
    if h.startswith("q:"):
        sr = requests.get(API + "search", params={"part": "snippet", "type": "channel", "q": h[2:], "maxResults": 1}, headers=H, timeout=30).json()
        cid = sr["items"][0]["snippet"]["channelId"] if sr.get("items") else "none"
        c = requests.get(API + "channels", params={"part": "snippet,statistics,contentDetails", "id": cid}, headers=H, timeout=30).json()
    else:
        c = requests.get(API + "channels", params={"part": "snippet,statistics,contentDetails", "forHandle": h}, headers=H, timeout=30).json()
    if not c.get("items"):
        out["channels"][h] = {"error": "handle not found"}; continue
    c = c["items"][0]; up = c["contentDetails"]["relatedPlaylists"]["uploads"]
    pl = requests.get(API + "playlistItems", params={"part": "contentDetails", "playlistId": up, "maxResults": 50}, headers=H, timeout=30).json()
    ids = [i["contentDetails"]["videoId"] for i in pl.get("items", [])]
    vs = requests.get(API + "videos", params={"part": "snippet,statistics,contentDetails", "id": ",".join(ids)}, headers=H, timeout=30).json().get("items", [])
    rows = []
    for v in vs:
        d = secs(v["contentDetails"]["duration"]); s = v["statistics"]
        if d is None or d > 180: continue  # shorts only (<=3 min)
        rows.append({"title": v["snippet"]["title"][:90], "published": v["snippet"]["publishedAt"], "dur": d,
                     "views": int(s.get("viewCount", 0)), "likes": int(s.get("likeCount", 0)), "comments": int(s.get("commentCount", 0))})
    rows.sort(key=lambda r: r["published"], reverse=True); r20 = rows[:20]
    pub = sorted(dt.datetime.fromisoformat(r["published"].replace("Z", "+00:00")) for r in r20)
    span = (pub[-1] - pub[0]).days if len(pub) > 1 else None
    med = lambda k: st.median([r[k] for r in r20]) if r20 else None
    tv = max(1, sum(r["views"] for r in r20))
    out["channels"][h] = {
        "title": c["snippet"]["title"], "handle": c["snippet"].get("customUrl"), "subs": int(c["statistics"].get("subscriberCount", 0)),
        "videos": int(c["statistics"].get("videoCount", 0)), "shorts_sampled": len(r20),
        "median_views": med("views"), "median_dur_s": med("dur"),
        "like_rate_pct": round(100 * sum(r["likes"] for r in r20) / tv, 2),
        "comment_rate_pct": round(100 * sum(r["comments"] for r in r20) / tv, 3),
        "posts_per_week": round(7 * (len(pub) - 1) / span, 1) if span else None,
        "post_hours_utc": [p.hour for p in pub],
        "sample_titles": [r["title"] for r in r20[:6]]}
os.makedirs("v2/out", exist_ok=True)
json.dump(out, open("v2/out/bench_youtube.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1))
