"""Weekly «النجاح يتعاد»: TikTok metrics via Buffer GraphQL (read-only).
Introspects the Post type, then asks every metric-looking field for each posted buffer id.
Writes out/success/stats_tiktok.json. Env: BUFFER_API_KEY"""
import os, sys, json, pathlib, requests
ROOT = pathlib.Path(__file__).resolve().parents[2]
API = "https://api.buffer.com"
H = {"Authorization": "Bearer " + os.environ.get("BUFFER_API_KEY", "").strip(), "Content-Type": "application/json"}


def gql(q, v=None):
    r = requests.post(API, json={"query": q, "variables": v or {}}, headers=H, timeout=60)
    try:
        return r.status_code, r.json()
    except Exception:
        return r.status_code, {"raw": r.text[:500]}


def tfields(name):
    _, j = gql("query($n:String!){ __type(name:$n){ name fields{ name type{ name kind ofType{ name kind ofType{ name kind } } } } } }", {"n": name})
    t = (j.get("data") or {}).get("__type") or {}
    out = {}
    for f in t.get("fields") or []:
        ty = f["type"]
        while ty.get("ofType"):
            ty = ty["ofType"] if ty["kind"] in ("NON_NULL", "LIST") else ty
            if ty["kind"] not in ("NON_NULL", "LIST"):
                break
        out[f["name"]] = (ty.get("name"), ty.get("kind"))
    return out


def sel(name, depth=0):
    """selection set for scalar fields of an object type (2 levels)."""
    parts = []
    for f, (tn, k) in tfields(name).items():
        if k in ("SCALAR", "ENUM"):
            parts.append(f)
        elif k == "OBJECT" and depth < 1:
            s = sel(tn, depth + 1)
            if s:
                parts.append(f + "{" + s + "}")
    return " ".join(parts)


def main():
    res = {"post_fields": tfields("Post"), "posts": {}, "errors": []}
    hits = [f for f in res["post_fields"] if any(w in f.lower() for w in ("stat", "metric", "insight", "analytic", "engag", "view", "like", "share", "comment", "save", "reach"))]
    res["metric_fields"] = hits
    st = json.loads((ROOT / "state" / "posted.json").read_text())
    q_extra = []
    for f in hits:
        tn, k = res["post_fields"][f]
        q_extra.append(f if k in ("SCALAR", "ENUM") else f + "{" + (sel(tn) or "__typename") + "}")
    q = "query($i:PostId!){ post(input:{id:$i}){ id status externalLink sentAt " + " ".join(q_extra) + " } }"
    res["query"] = q
    for ep, v in st.get("tiktok", {}).items():
        code, j = gql(q, {"i": v["buffer_post"]})
        if j.get("errors"):
            res["errors"].append({ep: j["errors"][:2]})
            code, j = gql("query($i:PostId!){ post(input:{id:$i}){ id status externalLink } }", {"i": v["buffer_post"]})
        res["posts"][ep] = (j.get("data") or {}).get("post") or {"http": code, "body": str(j)[:300]}
    (ROOT / "out" / "success").mkdir(parents=True, exist_ok=True)
    (ROOT / "out" / "success" / "stats_tiktok.json").write_text(json.dumps(res, indent=1, ensure_ascii=False) + "\n")
    print(json.dumps(res, indent=1, ensure_ascii=False)[:20000])


if __name__ == "__main__":
    main()
