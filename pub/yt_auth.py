"""One-time YouTube OAuth (Desktop client, loopback redirect).
step url:      writes out/yt_auth_url.txt (client_id is public by design)
step exchange: code -> refresh token, encrypted with auth/claude_pub.pem -> out/yt_token.enc (never printed)
Docs: https://developers.google.com/identity/protocols/oauth2/native-app (checked 2026-12-05)"""
import os, sys, subprocess, urllib.parse, requests
from common import ROOT

REDIRECT = "http://127.0.0.1:8080"
SCOPES = " ".join("https://www.googleapis.com/auth/" + x for x in (
    "youtube.upload", "youtube.readonly",
    "yt-analytics.readonly",  # retention curve per second (tools/v3/retention.py)
    "youtube.force-ssl"))     # first comment (free gift link) and comment replies
cid = os.environ["YT_CLIENT_ID"].strip()
out = ROOT / "out"; out.mkdir(exist_ok=True)

if sys.argv[1] == "url":
    q = urllib.parse.urlencode({"client_id": cid, "redirect_uri": REDIRECT, "response_type": "code",
                                "scope": SCOPES, "access_type": "offline", "prompt": "consent select_account"})
    (out / "yt_auth_url.txt").write_text("https://accounts.google.com/o/oauth2/v2/auth?" + q + "\n")
    print("client_id looks like:", cid[:6] + "..." + cid[-28:] if cid.endswith(".apps.googleusercontent.com") else "BAD FORMAT")
else:
    for raw in os.environ["CODE"].split():
        code = urllib.parse.parse_qs(urllib.parse.urlparse(raw).query).get("code", [raw])[0] if "code=" in raw else raw
        r = requests.post("https://oauth2.googleapis.com/token", data={
            "client_id": cid, "client_secret": os.environ["YT_CLIENT_SECRET"].strip(),
            "code": code, "redirect_uri": REDIRECT, "grant_type": "authorization_code"}, timeout=30)
        print("try", code[:12], r.status_code, r.text[:120] if r.status_code != 200 else "OK")
        if r.status_code == 200:
            break
    if r.status_code != 200:
        (out / "yt_auth_error.txt").write_text(r.text[:500])
        sys.exit(f"exchange failed {r.status_code}: {r.text[:300]}")
    j = r.json()
    rt = j.get("refresh_token")
    if not rt:
        sys.exit("no refresh_token returned")
    print("scopes:", j.get("scope"))
    enc = subprocess.run(["openssl", "pkeyutl", "-encrypt", "-pubin", "-inkey", str(ROOT / "auth/claude_pub.pem"),
                          "-pkeyopt", "rsa_padding_mode:oaep", "-pkeyopt", "rsa_oaep_md:sha256"],
                         input=rt.encode(), capture_output=True, check=True).stdout
    import base64
    (out / "yt_token.enc").write_text(base64.b64encode(enc).decode() + "\n")
    print("encrypted refresh token written")
