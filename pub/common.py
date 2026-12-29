"""Shared helpers: queue, state, captions. No secrets in this file."""
import json, os, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUEUE = ROOT / "queue"
QUEUE_LONG = ROOT / "queue_long"  # weekly 16:9 compilations (YouTube only)
STATE = ROOT / "state" / "posted.json"
DISCLOSURE = "AI-generated · Made with AI"


def load_state():
    return json.loads(STATE.read_text()) if STATE.exists() else {}


def save_state(st):
    STATE.parent.mkdir(exist_ok=True)
    STATE.write_text(json.dumps(st, ensure_ascii=False, indent=1) + "\n")


def items():
    out = []
    for d in sorted(QUEUE.iterdir()):
        meta = d / "post.json"
        if d.is_dir() and meta.exists():
            m = json.loads(meta.read_text())
            m["_dir"] = d
            out.append(m)
    return out


KW = datetime.timezone(datetime.timedelta(hours=3))  # Kuwait, UTC+3


def in_window(now=None):
    """Scheduled runs may post only 17:00-23:45 Kuwait. A run that GitHub starts after midnight must not
    use up the new day's single post, and one that starts too close to midnight could finish in the next day."""
    n = (now or datetime.datetime.now(KW)).astimezone(KW)
    return datetime.time(17, 0) <= n.time() < datetime.time(23, 45)


def posted_today(st, platform):
    """True if this platform already got a post on today's Kuwait date.
    Cron fires hours late, so one late run + the next run can land in the same day;
    this keeps 1 post/day and keeps the queue from draining twice as fast."""
    today = datetime.datetime.now(KW).date()
    for v in st.get(platform, {}).values():
        at = v.get("at")
        if at and datetime.datetime.fromisoformat(at.replace("Z", "+00:00")).astimezone(KW).date() == today:
            return True
    return False


def next_item(platform, only_id=None):
    st = load_state()
    if not only_id and posted_today(st, platform):
        print(f"skip {platform}: already posted today (Kuwait)")
        return None
    for m in items():
        if only_id and m["id"] != only_id:
            continue
        if not m.get("review_passed"):
            print(f"skip {m['id']}: review not passed")
            continue
        if not (m["_dir"] / "thumb.jpg").exists():
            print(f"skip {m['id']}: no thumb.jpg"); continue
        if m["id"] in st.get(platform, {}) and not only_id:
            continue
        return m
    return None


def mark(platform, item_id, info):
    st = load_state()
    info["at"] = datetime.datetime.utcnow().isoformat(timespec="seconds") + "Z"
    st.setdefault(platform, {})[item_id] = info
    save_state(st)


def caption(m, limit=None):
    tags = " ".join("#" + t for t in m["hashtags"])
    txt = f"{m['hook']}\n\n{m['meaning']}\nEnglish: {m['equiv']}\n\n{DISCLOSURE}\n{tags}"
    if limit and len(txt) > limit:
        raise SystemExit(f"caption too long {len(txt)}>{limit}")
    return txt


def gh_out(key, val):
    p = os.environ.get("GITHUB_STEP_SUMMARY")
    if p:
        with open(p, "a") as f:
            f.write(f"- **{key}**: {val}\n")
    print(f"{key}: {val}")


def next_long():
    """Weekly compilation: first unposted item whose Friday date (Kuwait) has come,
    once every episode inside it is already up on YouTube. Separate 'youtube_long' key,
    so it never uses up the daily Short slot."""
    st = load_state()
    if posted_today(st, "youtube_long"):
        print("skip long: already posted today (Kuwait)"); return None
    if not QUEUE_LONG.exists():
        return None
    today = datetime.datetime.now(KW).date().isoformat()
    for d in sorted(QUEUE_LONG.iterdir()):
        meta = d / "post.json"
        if not (d.is_dir() and meta.exists()):
            continue
        m = json.loads(meta.read_text()); m["_dir"] = d
        if m["id"] in st.get("youtube_long", {}):
            continue
        if m["date"] > today:
            print(f"long {m['id']}: waits for {m['date']} (today {today} Kuwait)"); return None
        if not m.get("review_passed") or not (d / "thumb.jpg").exists():
            print(f"skip long {m['id']}: review/thumb missing"); continue
        missing = [e for e in m["episodes"] if e not in st.get("youtube", {})]
        if missing:
            print(f"long {m['id']}: waits, episodes not on YouTube yet: {missing}"); return None
        return m
    return None


if __name__ == "__main__":
    import sys
    if sys.argv[1:] == ["window"]:
        print("yes" if in_window() else "no")
