"""Public details of the scout's top 5 (hook + structure): auto-captions via yt-dlp when YouTube allows it, and the
video's own preview stills. Research only: prints to the run log, never commits or reuses anyone's text or images.
pip install yt-dlp"""
import base64, json, pathlib, re, subprocess, tempfile, requests
ROOT = pathlib.Path(__file__).resolve().parents[2]
top = json.loads((ROOT / "out/v3/scout.json").read_text())["top5"]
for r in top:
    print("=====", r["id"], r["mult"], r["title"])
    with tempfile.TemporaryDirectory() as t:
        p = subprocess.run(["yt-dlp", "--skip-download", "--write-auto-subs", "--write-subs", "--sub-langs", "en.*,ar.*",
                            "--sub-format", "vtt", "-o", t + "/v", r["url"]], capture_output=True, text=True)
        subs = sorted(pathlib.Path(t).glob("*.vtt"))
        if subs:
            seen = []
            for line in subs[0].read_text().splitlines():
                line = re.sub(r"<[^>]+>", "", line).strip()
                if line and line not in seen[-3:]:
                    seen.append(line)
            print("\n".join(seen)[:2500])
        else:
            print("no captions:", p.stderr.strip()[-300:])
    for n in (1, 2, 3):
        g = requests.get(f"https://i.ytimg.com/vi/{r['id']}/hq{n}.jpg", timeout=30)
        if g.ok:
            print(f"STILL {r['id']} {n} {base64.b64encode(g.content).decode()}")
