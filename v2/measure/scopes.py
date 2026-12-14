"""Which OAuth scopes does the current YT refresh token have (tokeninfo; no secret printed)?
Then try the YouTube Analytics API (needs yt-analytics.readonly) for per-video retention."""
import os, sys, json, requests, datetime as dt
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "pub"))
from yt import access_token
tok = access_token()
info = requests.get("https://oauth2.googleapis.com/tokeninfo", params={"access_token": tok}, timeout=30).json()
print("scopes:", info.get("scope"))
r = requests.get("https://youtubeanalytics.googleapis.com/v2/reports", headers={"Authorization": f"Bearer {tok}"},
                 params={"ids": "channel==MINE", "startDate": "2026-12-01", "endDate": dt.date.today().isoformat(),
                         "metrics": "views,averageViewDuration,averageViewPercentage,subscribersGained,shares",
                         "dimensions": "video", "sort": "-views", "maxResults": 25}, timeout=30)
print("analytics:", r.status_code, r.text[:600])
os.makedirs("v2/out", exist_ok=True)
json.dump({"at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"), "scopes": info.get("scope"),
           "analytics_status": r.status_code, "analytics": r.json() if r.ok else r.text[:300]},
          open("v2/out/yt_analytics.json", "w"), ensure_ascii=False, indent=1)
