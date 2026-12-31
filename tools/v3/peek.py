"""Preview stills (25/50/75%) of the scout's top 5, to describe hook and structure. Research only: base64 in the run log,
never committed or reused. YouTube refuses yt-dlp from GitHub runners (403, 2026-12-24), so there are no captions here."""
import base64, json, pathlib, requests
ROOT = pathlib.Path(__file__).resolve().parents[2]
for r in [{"id": i} for i in ("YtnYukvo_Wo", "dgw0MUTPY-M", "Gb5iU-jo4L8", "-yV6-VMkdcs")]:
    for n in (1, 2, 3):
        g = requests.get(f"https://i.ytimg.com/vi/{r['id']}/hq{n}.jpg", timeout=30)
        if g.ok:
            print(f"STILL {r['id']} {n} {base64.b64encode(g.content).decode()}")
