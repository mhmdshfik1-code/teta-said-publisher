"""Shared helpers: queue, state, captions. No secrets in this file."""
import json, os, pathlib, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
QUEUE = ROOT / "queue"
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


def next_item(platform, only_id=None):
    st = load_state()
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
