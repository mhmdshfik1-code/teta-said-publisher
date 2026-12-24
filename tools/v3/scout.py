"""الكشّاف (فريق v3، بند 3): multiplier = video views / its own channel's median, last 20 Shorts per channel.
YouTube Data API v3, read-only. Never ranks by raw views. Channels with < 8 Shorts are dropped.
Reads tools/v3/scout_channels.json (ordered candidates; the first 8 usable ones are kept).
Writes out/v3/scout.json. Usage: python tools/v3/scout.py"""
import json, pathlib, re, statistics as st, sys, datetime as dt, requests
ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pub"))
API = "https://www.googleapis.com/youtube/v3/"
KEEP, LAST, MIN_VIDEOS, MIN_MULT, MIN_AGE_H, SHORT_MAX_S = 8, 20, 8, 3.0, 72, 180


def secs(d):
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d or "")
    return sum(int(x or 0) * k for x, k in zip(m.groups(), (86400, 3600, 60, 1))) if m else None


def rank(channels, now):
    """channels: {handle: {title, videos:[{id,title,published,dur,views,...}]}} -> (kept, dropped, ranked)."""
    kept, dropped, rows = {}, {}, []
    for h, c in channels.items():
        if c.get("error"):
            dropped[h] = c["error"]; continue
        # videos younger than 72h are still collecting views: they would drag the median and look like flops
        v = [x for x in c["videos"] if (now - x["published_dt"]).total_seconds() >= MIN_AGE_H * 3600]
        v = sorted(v, key=lambda x: x["published_dt"], reverse=True)[:LAST]
        if len(v) < MIN_VIDEOS:
            dropped[h] = f"only {len(v)} Shorts older than {MIN_AGE_H}h (< {MIN_VIDEOS})"; continue
        if len(kept) == KEEP:
            dropped[h] = "spare (already 8 channels)"; continue
        med = st.median(x["views"] for x in v)
        if med <= 0:
            dropped[h] = "median 0"; continue
        kept[h] = {"title": c["title"], "subs": c.get("subs"), "sampled": len(v), "median_views": med}
        rows += [{**{k: y for k, y in x.items() if k != "published_dt"}, "channel": c["title"], "handle": h,
                  "median": med, "mult": round(x["views"] / med, 2)} for x in v]
    rows.sort(key=lambda r: -r["mult"])
    return kept, dropped, rows


def fetch(h, get):
    key = "id" if h.startswith("UC") else "forHandle"
    c = get("channels", part="snippet,statistics,contentDetails", **{key: h}).get("items")
    if not c:
        return {"error": "handle not found"}
    c = c[0]
    pl = get("playlistItems", part="contentDetails", maxResults=50,
             playlistId=c["contentDetails"]["relatedPlaylists"]["uploads"]).get("items", [])
    ids = [i["contentDetails"]["videoId"] for i in pl]
    vs = get("videos", part="snippet,statistics,contentDetails", id=",".join(ids)).get("items", []) if ids else []
    out = []
    for v in vs:
        d = secs(v["contentDetails"].get("duration"))
        if not d or d > SHORT_MAX_S or "viewCount" not in v["statistics"]:
            continue
        s = v["statistics"]
        out.append({"id": v["id"], "url": "https://youtube.com/shorts/" + v["id"], "title": v["snippet"]["title"],
                    "description": v["snippet"].get("description", "")[:300], "published": v["snippet"]["publishedAt"],
                    "published_dt": dt.datetime.fromisoformat(v["snippet"]["publishedAt"].replace("Z", "+00:00")),
                    "dur": d, "views": int(s["viewCount"]), "likes": int(s.get("likeCount", 0)),
                    "comments": int(s.get("commentCount", 0))})
    return {"title": c["snippet"]["title"], "subs": int(c["statistics"].get("subscriberCount", 0)), "videos": out}


def main():
    from yt import access_token
    H = {"Authorization": "Bearer " + access_token()}

    def get(path, **p):
        r = requests.get(API + path, params=p, headers=H, timeout=30)
        if r.status_code == 404:
            return {}
        r.raise_for_status()
        return r.json()
    now = dt.datetime.now(dt.timezone.utc)
    cand = json.loads((ROOT / "tools/v3/scout_channels.json").read_text())
    kept, dropped, rows = rank({c["handle"]: fetch(c["handle"], get) for c in cand}, now)
    res = {"at": now.isoformat(timespec="seconds"), "source": "YouTube Data API v3",
           "rule": f"views / channel median of last {LAST} Shorts older than {MIN_AGE_H}h",
           "channels": kept, "dropped": dropped,
           "top5": [r for r in rows if r["mult"] >= MIN_MULT][:5], "next": rows[5:20]}
    out = ROOT / "out/v3"; out.mkdir(parents=True, exist_ok=True)
    (out / "scout.json").write_text(json.dumps(res, ensure_ascii=False, indent=1) + "\n")
    print(json.dumps(res, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
