"""TikTok via Buffer GraphQL API (https://developers.buffer.com, checked 2026-12-05).
Upload: POST https://uploads.buffer.com/uploads (tus single request <=100MB) -> asset id
Post:   createPost(channelId, text, schedulingType: automatic, mode, assets:[{video:{id}}], metadata.tiktok)
Env: BUFFER_API_KEY"""
import os, sys, json, base64, time, argparse, requests
from common import next_item, mark, caption, gh_out, ROOT

API = "https://api.buffer.com"
UP = "https://uploads.buffer.com/uploads"


def H():
    return {"Authorization": "Bearer " + os.environ["BUFFER_API_KEY"].strip()}


def gql(q, v=None):
    r = requests.post(API, json={"query": q, "variables": v or {}},
                      headers={**H(), "Content-Type": "application/json"}, timeout=60)
    if r.status_code != 200:
        sys.exit(f"buffer {r.status_code}: {r.text[:800]}")
    j = r.json()
    if j.get("errors"):
        sys.exit("buffer errors: " + json.dumps(j["errors"])[:1500])
    return j["data"]


def org_and_channel():
    d = gql("{ account { organizations { id name } } }")
    for o in d["account"]["organizations"]:
        ch = gql("query($o: OrganizationId!){ channels(input:{organizationId:$o}){ id service name displayName isDisconnected } }",
                 {"o": o["id"]})["channels"]
        for c in ch:
            gh_out("buffer channel", f"{c['service']} {c.get('name')} disconnected={c.get('isDisconnected')}")
            if c["service"] == "tiktok":
                return o["id"], c
    sys.exit("no tiktok channel in Buffer")


def introspect():
    names = ["CreatePostInput", "PostInputMetaData", "ShareMode", "SchedulingType", "PostStatus",
             "AssetInput", "AssetsInput", "VideoAssetInput", "PostInput"]
    out = {}
    q = """query($n:String!){ __type(name:$n){ name kind enumValues{name} inputFields{ name type{ name kind ofType{ name kind ofType{name kind} } } } } }"""
    for n in names:
        out[n] = gql(q, {"n": n})["__type"]
    # follow metadata input types (tiktok)
    md = out.get("PostInputMetaData") or {}
    for f in (md.get("inputFields") or []):
        t = f["type"]
        while t.get("ofType") and not t.get("name"):
            t = t["ofType"]
        if t.get("name"):
            out[t["name"]] = gql(q, {"n": t["name"]})["__type"]
    p = ROOT / "out" / "buffer_schema.json"
    p.parent.mkdir(exist_ok=True)
    p.write_text(json.dumps(out, indent=1))
    for k, v in out.items():
        if not v:
            print("##", k, None); continue
        print("##", k, [e["name"] for e in (v.get("enumValues") or [])])
        for f in v.get("inputFields") or []:
            t, chain = f["type"], []
            while t:
                chain.append(t.get("name") or t["kind"]); t = t.get("ofType")
            print("   ", f["name"], "/".join(chain))


def upload(org, path):
    size = path.stat().st_size
    meta = "filename " + base64.b64encode(path.name.encode()).decode() + \
           ",organizationId " + base64.b64encode(org.encode()).decode()
    with open(path, "rb") as f:
        r = requests.post(UP, data=f, timeout=600, headers={
            **H(), "Tus-Resumable": "1.0.0",
            "Content-Type": "application/offset+octet-stream",
            "Upload-Length": str(size), "Upload-Metadata": meta})
    if r.status_code not in (200, 201):
        sys.exit(f"upload {r.status_code}: {r.text[:500]}")
    a = r.json()
    print("upload resp", {k: v for k, v in a.items() if k in ("id", "status", "type")} if isinstance(a, dict) else a)
    a = a.get("asset", a)
    aid = a["id"]
    # wait until ready
    wait = 5
    for _ in range(12):
        st = (a.get("status") or "").lower()
        if st == "ready":
            return aid
        time.sleep(wait); wait = min(wait * 2, 60)
        d = gql("query($i:[AssetId!]!,$o:OrganizationId!){ assets(input:{ids:$i, organizationId:$o}){ id status } }",
                {"i": [aid], "o": org})
        lst = d["assets"] if isinstance(d["assets"], list) else d["assets"].get("edges", [])
        a = lst[0] if lst else {}
        a = a.get("node", a)
        print("asset", a)
    sys.exit(f"asset not ready: {a}")


def post(m, mode):
    org, ch = org_and_channel()
    tt = m["_dir"] / "video_tiktok.mp4"  # thumbnail baked in as first 0.1s -> cover frame
    aid = upload(org, tt if tt.exists() else m["_dir"] / "video.mp4")
    text = caption(m, 2200)
    inp = {"channelId": ch["id"], "text": text, "schedulingType": "automatic", "mode": mode,
           "aiAssisted": True, "needsApproval": False,
           "assets": [{"video": {"id": aid, "metadata": {"thumbnailOffset": (33 if tt.exists() else int(m.get("thumb_ms", 3000)))}}}],
           "metadata": {"tiktok": {"title": m["yt_title"][:90], "isAiGenerated": True}}}
    d = gql("""mutation($i: CreatePostInput!){ createPost(input:$i){
        ... on PostActionSuccess { post { id status shareMode externalLink } }
        ... on MutationError { message } } }""", {"i": inp})
    res = d["createPost"]
    if "post" not in res:
        sys.exit("createPost error: " + json.dumps(res))
    return res["post"]


def status(pid):
    return gql("query($i:PostId!){ post(input:{id:$i}){ id status externalLink error{ message } } }", {"i": pid})["post"]


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--introspect", action="store_true")
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--status")
    ap.add_argument("--id")
    ap.add_argument("--mode", default="shareNow")
    a = ap.parse_args()
    if a.introspect:
        org_and_channel(); introspect(); sys.exit(0)
    if a.check_only:
        org_and_channel(); sys.exit(0)
    if a.status:
        print(status(a.status)); sys.exit(0)
    m = next_item("tiktok", a.id)
    if not m:
        gh_out("tiktok", "queue empty"); sys.exit(0)
    p = post(m, a.mode)
    gh_out("tiktok", f"{m['id']} -> buffer post {p}")
    mark("tiktok", m["id"], {"buffer_post": p["id"], "status": p.get("status"), "url": None})  # first: a later error must not cause a second post
    for _ in range(10):
        time.sleep(30)
        s = status(p["id"])
        if s.get("externalLink") or (s.get("status") or "").lower() in ("sent", "error"):
            break
    gh_out("tiktok status", s)
    mark("tiktok", m["id"], {"buffer_post": p["id"], "status": s.get("status"), "url": s.get("externalLink")})
    if s.get("error"):
        sys.exit("tiktok publish error: " + json.dumps(s["error"]))
