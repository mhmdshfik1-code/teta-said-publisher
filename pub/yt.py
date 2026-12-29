"""YouTube Data API v3 upload (resumable) with AI (altered/synthetic) disclosure.
Docs: https://developers.google.com/youtube/v3/docs/videos/insert (checked 2026-12-05)
Env: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN"""
import os, sys, json, argparse, requests
from common import next_item, next_long, mark, caption, gh_out

TOKEN_URL = "https://oauth2.googleapis.com/token"


def access_token():
    r = requests.post(TOKEN_URL, data={
        "client_id": os.environ["YT_CLIENT_ID"].strip(),
        "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
        "refresh_token": os.environ["YT_REFRESH_TOKEN"].strip(),
        "grant_type": "refresh_token"}, timeout=30)
    if r.status_code != 200:
        sys.exit(f"token refresh failed {r.status_code}: {r.text[:300]}")
    return r.json()["access_token"]


def channel(tok):
    r = requests.get("https://www.googleapis.com/youtube/v3/channels",
                     params={"part": "snippet", "mine": "true"},
                     headers={"Authorization": f"Bearer {tok}"}, timeout=30)
    r.raise_for_status()
    it = r.json().get("items", [])
    return [(c["id"], c["snippet"]["title"], c["snippet"].get("customUrl")) for c in it]


def upload(tok, m, privacy, long=False):
    title = m["yt_title"][:100]
    body = {
        "snippet": {
            "title": title,
            "description": m["description"][:5000] if long else caption(m, 5000),
            "tags": m["hashtags"] + m.get("tags", []),
            "categoryId": "23",  # Comedy
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            "privacyStatus": privacy,
            "selfDeclaredMadeForKids": False,
            "containsSyntheticMedia": True,
            "embeddable": True,
        },
    }
    path = m["_dir"] / "video_tiktok.mp4"  # thumbnail as first frame (fallback cover until custom thumbs allowed)
    if long or not path.exists():
        path = m["_dir"] / "video.mp4"
    size = path.stat().st_size
    r = requests.post(
        "https://www.googleapis.com/upload/youtube/v3/videos",
        params={"uploadType": "resumable", "part": "snippet,status"},
        headers={"Authorization": f"Bearer {tok}",
                 "Content-Type": "application/json; charset=UTF-8",
                 "X-Upload-Content-Type": "video/mp4",
                 "X-Upload-Content-Length": str(size)},
        data=json.dumps(body), timeout=60)
    if r.status_code != 200:
        sys.exit(f"init failed {r.status_code}: {r.text[:500]}")
    loc = r.headers["Location"]
    with open(path, "rb") as f:
        r = requests.put(loc, data=f, headers={"Content-Type": "video/mp4",
                                                "Content-Length": str(size)}, timeout=600)
    if r.status_code not in (200, 201):
        sys.exit(f"upload failed {r.status_code}: {r.text[:500]}")
    return r.json()


def set_thumb(tok, m, vid):
    """thumbnails.set after processing succeeded (docs: developers.google.com/youtube/v3/docs/thumbnails/set, 2026-12-05).
    Needs channel Intermediate features (phone verification) -> 403 otherwise."""
    import time
    for _ in range(20):
        r = requests.get("https://www.googleapis.com/youtube/v3/videos",
                         params={"part": "processingDetails", "id": vid},
                         headers={"Authorization": f"Bearer {tok}"}, timeout=30).json()
        st = r["items"][0].get("processingDetails", {}).get("processingStatus")
        if st == "succeeded":
            break
        time.sleep(15)
    with open(m["_dir"] / "thumb.jpg", "rb") as f:
        r = requests.post("https://www.googleapis.com/upload/youtube/v3/thumbnails/set",
                          params={"videoId": vid, "uploadType": "media"},
                          headers={"Authorization": f"Bearer {tok}", "Content-Type": "image/jpeg"},
                          data=f.read(), timeout=120)
    return r.status_code, (r.text[:300] if r.status_code != 200 else "ok")


def verify(tok, vid):
    r = requests.get("https://www.googleapis.com/youtube/v3/videos",
                     params={"part": "status,snippet,processingDetails", "id": vid},
                     headers={"Authorization": f"Bearer {tok}"}, timeout=30)
    r.raise_for_status()
    it = r.json()["items"][0]
    return {"privacy": it["status"]["privacyStatus"],
            "upload": it["status"].get("uploadStatus"),
            "synthetic": it["status"].get("containsSyntheticMedia"),
            "madeForKids": it["status"].get("madeForKids"),
            "category": it["snippet"]["categoryId"],
            "channel": it["snippet"]["channelTitle"]}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--privacy", default="public", choices=["public", "unlisted", "private"])
    ap.add_argument("--id")
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--verify")
    ap.add_argument("--thumb-only", help="video id: set thumbnail for queue item --id")
    ap.add_argument("--no-mark", action="store_true")
    ap.add_argument("--stats", action="store_true", help="write out/stats_youtube.json")
    ap.add_argument("--long", action="store_true", help="weekly 16:9 compilation from queue_long/")
    a = ap.parse_args()
    tok = access_token()
    for c in channel(tok):
        gh_out("channel", c)
    if a.verify:
        r = requests.get("https://www.googleapis.com/youtube/v3/videos",
                         params={"part": "status,snippet,contentDetails,processingDetails", "id": a.verify},
                         headers={"Authorization": f"Bearer {tok}"}, timeout=30)
        print(json.dumps(r.json(), ensure_ascii=False, indent=1)[:4000]); sys.exit(0)
    if a.thumb_only:
        from common import items
        m = [x for x in items() if x["id"] == a.id][0]
        print(set_thumb(tok, m, a.thumb_only)); sys.exit(0)
    if a.stats:
        H = {"Authorization": f"Bearer {tok}"}
        c = requests.get("https://www.googleapis.com/youtube/v3/channels",
                         params={"part": "statistics", "mine": "true"}, headers=H, timeout=30).json()
        from common import load_state, ROOT
        st = load_state()
        ids = [v["url"].rsplit("/", 1)[1] for k in ("youtube", "youtube_long") for v in st.get(k, {}).values()]
        v = requests.get("https://www.googleapis.com/youtube/v3/videos",
                         params={"part": "statistics,status", "id": ",".join(ids)}, headers=H, timeout=30).json()
        out = {"at": __import__("datetime").datetime.utcnow().isoformat(timespec="seconds") + "Z",
               "channel": [i["statistics"] for i in c.get("items", [])],
               "videos": {i["id"]: {**i["statistics"], "privacy": i["status"]["privacyStatus"]} for i in v.get("items", [])}}
        (ROOT / "out").mkdir(exist_ok=True)
        (ROOT / "out" / "stats_youtube.json").write_text(json.dumps(out, indent=1) + "\n")
        print(json.dumps(out, indent=1)); sys.exit(0)
    if a.check_only:
        sys.exit(0)
    if a.long:
        m = next_long()
        if not m:
            gh_out("youtube long", "nothing due"); sys.exit(0)
        v = upload(tok, m, a.privacy, long=True)
        url = f"https://youtu.be/{v['id']}"
        if not a.no_mark:
            mark("youtube_long", m["id"], {"url": url, "privacy": a.privacy})  # first: a later error must not cause a second upload
        tcode, tmsg = set_thumb(tok, m, v["id"])
        gh_out("youtube long thumbnail", f"{tcode} {tmsg}")
        info = verify(tok, v["id"])
        gh_out("youtube long", f"{m['id']} -> {url} {info}")
        if not a.no_mark:
            mark("youtube_long", m["id"], {"url": url, "privacy": a.privacy, "thumb": tcode, **info})
        sys.exit(0)
    m = next_item("youtube", a.id)
    if not m:
        gh_out("youtube", "queue empty")
        sys.exit(0)
    v = upload(tok, m, a.privacy)
    url = f"https://youtube.com/shorts/{v['id']}"
    if not a.no_mark:
        mark("youtube", m["id"], {"url": url, "privacy": a.privacy})  # first: a later error must not cause a second upload
    tcode, tmsg = set_thumb(tok, m, v["id"])
    gh_out("youtube thumbnail", f"{tcode} {tmsg}")
    info = verify(tok, v["id"])
    gh_out("youtube", f"{m['id']} -> {url} {info}")
    if info["synthetic"] is False:
        sys.exit("containsSyntheticMedia came back False")
    # API does not echo the field on read (seen 2026-12-05); flag was sent on insert.
    if not a.no_mark:
        mark("youtube", m["id"], {"url": url, "privacy": a.privacy, "thumb": tcode, **info})
    if tcode != 200:
        print("WARNING thumbnail not set (video is up). 403 = channel needs phone verification")
