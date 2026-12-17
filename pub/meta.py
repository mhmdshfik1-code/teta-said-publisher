"""Facebook Page Reels + Instagram Reels + Threads video, one Meta app (Mohammed's choice 2026-12-18).
Video source: raw.githubusercontent.com of this PUBLIC repo (Meta servers fetch the file by URL).
- Facebook Page Reels: POST /{page}/video_reels upload_phase=start -> rupload.facebook.com (bytes, offset/file_size headers)
  -> upload_phase=finish video_state=PUBLISHED (developers.facebook.com/docs/video-api/guides/reels-publishing).
- Instagram (Instagram API with Instagram Login, no Page link needed): POST /me/media media_type=REELS upload_type=resumable
  -> rupload.facebook.com/ig-api-upload bytes
  -> poll status_code -> /me/media_publish (developers.facebook.com/docs/instagram-platform/content-publishing).
- Threads: POST /me/threads media_type=VIDEO -> poll status -> /me/threads_publish
  (developers.facebook.com/docs/threads/create-posts).
AI disclosure is in every caption (common.DISCLOSURE). Each platform has its own state key, so the back catalogue
goes out 1/day per platform starting from the oldest episode.
Env (GitHub Secrets): FB_PAGE_TOKEN, IG_TOKEN, THREADS_TOKEN."""
import os, sys, json, time, argparse, requests
from common import next_item, mark, caption, gh_out, DISCLOSURE

RAW = "https://raw.githubusercontent.com/mhmdshfik1-code/teta-said-publisher/main/"
FB, IG, TH = "https://graph.facebook.com/v25.0/", "https://graph.instagram.com/v25.0/", "https://graph.threads.net/v1.0/"
TOK = {"facebook": "FB_PAGE_TOKEN", "instagram": "IG_TOKEN", "threads": "THREADS_TOKEN"}


def tok(p):
    t = os.environ.get(TOK[p], "").strip()
    if not t:
        print(f"skip {p}: secret {TOK[p]} not set"); return None
    return t


def j(r, what):
    try:
        d = r.json()
    except Exception:
        sys.exit(f"{what}: HTTP {r.status_code} {r.text[:300]}")
    if r.status_code >= 400 or "error" in d:
        sys.exit(f"{what} failed: {json.dumps(d)[:800]}")
    return d


def video_url(m):
    rel = m["_dir"].relative_to(m["_dir"].parent.parent).as_posix()
    return RAW + rel + "/video.mp4"


def long_caption(m):
    return caption({**m, "hashtags": [t for t in m["hashtags"] if t != "shorts"]}, 2200)


def short_caption(m, limit=500):
    """Threads: 500 chars max. Keep proverb, meaning, English equivalent, disclosure; drop tags until it fits."""
    tags = [t for t in m["hashtags"] if t != "shorts"]
    while True:
        txt = f"{m['hook']}\n\n{m['meaning']}\nEnglish: {m['equiv']}\n\n{DISCLOSURE}"
        if tags:
            txt += "\n" + " ".join("#" + t for t in tags)
        if len(txt) <= limit or not tags:
            return txt[:limit]
        tags.pop()


def wait(url, t, field, ok="FINISHED", tries=15):
    s = {}
    for _ in range(tries):
        s = j(requests.get(url, params={"fields": field, "access_token": t}, timeout=30), "status")
        v = s.get(field)
        if isinstance(v, dict):  # facebook: status{video_status,...}
            v = v.get("video_status")
        print("status", s)
        if v in (ok, "ready", "FINISHED", "PUBLISHED"):
            return s
        if v in ("ERROR", "EXPIRED", "error"):
            sys.exit(f"container failed: {s}")
        time.sleep(30)
    sys.exit(f"not ready after {tries * 30}s: {s}")


def post_facebook(m, t):
    page = j(requests.get(FB + "me", params={"fields": "id,name", "access_token": t}, timeout=30), "fb me")
    s = j(requests.post(FB + page["id"] + "/video_reels", data={"upload_phase": "start", "access_token": t}, timeout=60),
          "fb start")
    vid = s["video_id"]
    f = m["_dir"] / "video.mp4"  # send the bytes directly (no dependence on the raw URL being fetchable)
    with open(f, "rb") as fh:
        up = j(requests.post(s.get("upload_url") or f"https://rupload.facebook.com/video-upload/v25.0/{vid}", data=fh,
                             headers={"Authorization": "OAuth " + t, "offset": "0", "file_size": str(f.stat().st_size)},
                             timeout=600), "fb upload")
    print("fb upload", up)
    f = j(requests.post(FB + page["id"] + "/video_reels", data={
        "upload_phase": "finish", "video_id": vid, "video_state": "PUBLISHED",
        "description": long_caption(m), "access_token": t}, timeout=60), "fb finish")
    print("fb finish", f)
    s = {}
    for _ in range(20):
        s = j(requests.get(FB + vid, params={"fields": "status,permalink_url", "access_token": t}, timeout=30), "fb status")
        st = s.get("status", {})
        print("fb status", st)
        if st.get("video_status") == "ready" and (st.get("publishing_phase") or {}).get("status") == "complete":
            break
        if st.get("video_status") == "error":
            sys.exit(f"fb video error: {s}")
        time.sleep(30)
    url = s.get("permalink_url") or f"https://www.facebook.com/reel/{vid}"
    if url.startswith("/"):
        url = "https://www.facebook.com" + url
    return {"id": vid, "page": page["name"], "url": url, "status": s.get("status")}


def post_instagram(m, t):
    c = j(requests.post(IG + "me/media", data={
        "media_type": "REELS", "upload_type": "resumable", "caption": long_caption(m),
        "share_to_feed": "true", "thumb_offset": str(m.get("thumb_ms", 3000)), "access_token": t}, timeout=60), "ig create")
    f = m["_dir"] / "video.mp4"  # resumable upload = bytes direct to Meta (raw URL serves octet-stream)
    with open(f, "rb") as fh:
        up = j(requests.post(c.get("uri") or f"https://rupload.facebook.com/ig-api-upload/v25.0/{c['id']}", data=fh,
                             headers={"Authorization": "OAuth " + t, "offset": "0", "file_size": str(f.stat().st_size)},
                             timeout=600), "ig upload")
    print("ig upload", up)
    wait(IG + c["id"], t, "status_code")
    p = j(requests.post(IG + "me/media_publish", data={"creation_id": c["id"], "access_token": t}, timeout=60), "ig publish")
    link = requests.get(IG + p["id"], params={"fields": "permalink", "access_token": t}, timeout=30).json()
    return {"id": p["id"], "url": link.get("permalink")}


def post_threads(m, t):
    c = j(requests.post(TH + "me/threads", data={
        "media_type": "VIDEO", "video_url": video_url(m), "text": short_caption(m), "access_token": t}, timeout=60),
        "threads create")
    wait(TH + c["id"], t, "status")
    p = j(requests.post(TH + "me/threads_publish", data={"creation_id": c["id"], "access_token": t}, timeout=60),
          "threads publish")
    link = requests.get(TH + p["id"], params={"fields": "permalink", "access_token": t}, timeout=30).json()
    return {"id": p["id"], "url": link.get("permalink")}


def check(p, t):
    if p == "facebook":
        d = requests.get(FB + "me", params={"fields": "id,name,link", "access_token": t}, timeout=30).json()
    elif p == "instagram":
        d = requests.get(IG + "me", params={"fields": "user_id,username,account_type", "access_token": t}, timeout=30).json()
    else:
        d = requests.get(TH + "me", params={"fields": "id,username", "access_token": t}, timeout=30).json()
    gh_out(p + " account", json.dumps(d, ensure_ascii=False)[:300])
    if "error" in d:
        sys.exit(1)


POST = {"facebook": post_facebook, "instagram": post_instagram, "threads": post_threads}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("platform", choices=list(POST))
    ap.add_argument("--id"); ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--no-mark", action="store_true"); ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    if a.dry:
        m = next_item(a.platform, a.id)
        if m:
            print(video_url(m)); print(long_caption(m)); print("---"); print(short_caption(m))
        sys.exit(0)
    t = tok(a.platform)
    if not t:
        sys.exit(0)
    if a.check_only:
        check(a.platform, t); sys.exit(0)
    m = next_item(a.platform, a.id)
    if not m:
        gh_out(a.platform, "nothing to post"); sys.exit(0)
    res = POST[a.platform](m, t)
    gh_out(a.platform, f"{m['id']} -> {res.get('url')}")
    if not a.no_mark:
        mark(a.platform, m["id"], res)
