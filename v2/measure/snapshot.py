"""Append one YouTube stats snapshot per run to v2/out/snapshots.jsonl (for 24h/72h A/B numbers). Read-only."""
import os, sys, json, datetime as dt, requests
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "pub"))
from yt import access_token
from common import load_state
tok = access_token(); H = {"Authorization": f"Bearer {tok}"}
st = load_state()
ids = {v["url"].rsplit("/", 1)[1]: (k, v["at"]) for k, v in st.get("youtube", {}).items()}
v = requests.get("https://www.googleapis.com/youtube/v3/videos", params={"part": "statistics", "id": ",".join(ids)},
                 headers=H, timeout=30).json()
now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
os.makedirs("v2/out", exist_ok=True)
with open("v2/out/snapshots.jsonl", "a") as f:
    for i in v.get("items", []):
        k, at = ids[i["id"]]; s = i["statistics"]
        f.write(json.dumps({"at": now, "id": k, "posted": at, "platform": "youtube", "views": int(s.get("viewCount", 0)),
                            "likes": int(s.get("likeCount", 0)), "comments": int(s.get("commentCount", 0))}) + "\n")
print("snapshot rows:", len(v.get("items", [])))
