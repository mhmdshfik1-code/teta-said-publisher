"""Instagram Reels + Threads video publisher (distribution fix, ready before tokens exist).
IG: Instagram API with Instagram Login -> no Facebook Page link needed ("This API setup does not require a Facebook
Page to be linked", developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login, checked 2026-12-14).
Own account only -> Standard Access, App Review "Not required" (.../instagram-platform/app-review, checked 2026-12-14).
Flow (.../instagram-platform/content-publishing, checked 2026-12-14): POST /{ig}/media media_type=REELS video_url
(must be publicly hosted -> raw.githubusercontent.com of this PUBLIC repo) -> poll status_code -> POST /{ig}/media_publish.
Optional trial_params = Instagram Trial Reels (shown to non-followers first) -> used by the v2 A/B test.
Threads: graph.threads.net/v1.0/me/threads media_type=VIDEO -> threads_publish (developers.facebook.com/docs/threads/create-posts).
Env: IG_TOKEN, THREADS_TOKEN (GitHub Secrets). Usage: python meta.py ig|threads <queue_dir> [--trial] [--dry]"""
import os, sys, json, time, argparse, requests
REPO_RAW = "https://raw.githubusercontent.com/mhmdshfik1-code/teta-said-publisher/main/"
IG, TH = "https://graph.instagram.com/v25.0/", "https://graph.threads.net/v1.0/"
AI = "\n\nAI-generated · Made with AI #AIgenerated #صنع_بالذكاء_الاصطناعي"

def caption(m):
    return (m["hook"] + "\n\n" + m["meaning"] + "\nEnglish: " + m["equiv"] + AI + "\n" +
            " ".join("#" + h for h in m["hashtags"] if h != "shorts"))[:2200]

def wait(url, tok, field="status_code", ok="FINISHED", tries=10):
    for _ in range(tries):
        s = requests.get(url, params={"fields": field + ",status", "access_token": tok}, timeout=30).json()
        if s.get(field) == ok: return s
        if s.get(field) in ("ERROR", "EXPIRED"): sys.exit(f"container failed: {s}")
        time.sleep(60)
    sys.exit("container not ready after 10 min")

def ig(qdir, m, trial, dry):
    tok = os.environ.get("IG_TOKEN", "").strip()
    body = {"media_type": "REELS", "video_url": REPO_RAW + qdir.rstrip("/") + "/video.mp4", "caption": caption(m),
            "share_to_feed": "true", "thumb_offset": str(m.get("thumb_ms", 3000)), "access_token": tok}
    if trial: body["trial_params"] = json.dumps({"graduation_strategy": "SS_PERFORMANCE"})
    if dry: print(json.dumps({k: v for k, v in body.items() if k != "access_token"}, ensure_ascii=False, indent=1)); return
    c = requests.post(IG + "me/media", data=body, timeout=60).json()
    if "id" not in c: sys.exit(f"IG create failed: {c}")
    wait(IG + c["id"], tok)
    p = requests.post(IG + "me/media_publish", data={"creation_id": c["id"], "access_token": tok}, timeout=60).json()
    link = requests.get(IG + p.get("id", ""), params={"fields": "permalink", "access_token": tok}, timeout=30).json()
    print("instagram:", p, link.get("permalink"))
    return {"id": p.get("id"), "url": link.get("permalink"), "trial": trial}

def threads(qdir, m, dry):
    tok = os.environ.get("THREADS_TOKEN", "").strip()
    body = {"media_type": "VIDEO", "video_url": REPO_RAW + qdir.rstrip("/") + "/video.mp4",
            "text": caption(m)[:500], "access_token": tok}
    if dry: print(json.dumps({k: v for k, v in body.items() if k != "access_token"}, ensure_ascii=False, indent=1)); return
    c = requests.post(TH + "me/threads", data=body, timeout=60).json()
    if "id" not in c: sys.exit(f"Threads create failed: {c}")
    wait(TH + c["id"], tok, field="status", ok="FINISHED")
    p = requests.post(TH + "me/threads_publish", data={"creation_id": c["id"], "access_token": tok}, timeout=60).json()
    print("threads:", p); return {"id": p.get("id")}

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("platform", choices=["ig", "threads"]); ap.add_argument("qdir")
    ap.add_argument("--trial", action="store_true"); ap.add_argument("--dry", action="store_true"); a = ap.parse_args()
    m = json.load(open(os.path.join(a.qdir, "post.json")))
    print(ig(a.qdir, m, a.trial, a.dry) if a.platform == "ig" else threads(a.qdir, m, a.dry))
