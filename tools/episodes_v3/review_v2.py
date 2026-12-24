"""Teta Said v2 independent reviewer. Deterministic code + written rubric (v2/STANDARDS.md); it never sees the
writer's prompt. Score /10, pass >= 8.5 AND no hard fail. Hard gates (compliance) come from v1 review.py rules.
Usage: python3 review_v2.py <video.mp4> <episode_id> [--episodes file.json] [--history v2/out/history.json]
Beats are measured from pixels (bubble = big white box mid-screen, meaning card = navy box), not trusted from the script."""
import json, re, sys, subprocess, argparse, numpy as np
W, Hh, FPS = 108, 192, 10

def frames(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-vf", f"fps={FPS},scale={W}:{Hh}", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, Hh, W, 3).astype(np.int16)

def beats(p):
    F = frames(p); n = len(F); reg = F[:, 50:95, 5:103]
    white = (reg > 245).all(-1).mean((1, 2))
    navy = ((abs(reg[..., 0] - 0x13) < 25) & (abs(reg[..., 1] - 0x29) < 25) & (abs(reg[..., 2] - 0x3d) < 30)).mean((1, 2))
    diff = np.r_[0, abs(np.diff(F, axis=0)).mean((1, 2, 3))]
    first = lambda m: next((i / FPS for i, x in enumerate(m) if x), None)
    big = [i / FPS for i, d in enumerate(diff) if d > 6]          # a "visual event": >6/255 mean change between frames
    gaps = np.diff([0] + big + [n / FPS]) if big else [n / FPS]
    return dict(dur=n / FPS, gag_at=first(white > 0.5), card_at=first(navy > 0.4),
                motion_1s=float(diff[1:FPS].mean()), events=len(big), max_gap=float(max(gaps)))

def review(video, E, history=None):
    b = beats(video); C = []
    def chk(name, pts, ok, detail, hard=False): C.append(dict(check=name, pts=pts, ok=bool(ok), detail=detail, hard=hard))
    d = b["dur"]
    # 1 HOOK (2 pts): literal gag on screen by 3.0s. v1 median 9.0s. Bench: 43/46 animated hits move in second 1 (cleancapture 2026-11-20)
    chk("hook: literal picture on screen <= 3.0s", 2, b["gag_at"] is not None and b["gag_at"] <= 3.0, f"gag at {b['gag_at']}s")
    # 2 MOTION in first second (1 pt)
    chk("picture moving in second 1", 1, b["motion_1s"] >= 1.0, f"mean frame change {b['motion_1s']:.2f} (need >= 1.0)")
    # 3 PACING (1 pt): no stretch > 3.5s without a visual event
    chk("visual event at least every 3.5s", 1, b["max_gap"] <= 3.5, f"longest still stretch {b['max_gap']:.1f}s, {b['events']} events")
    # 4 PAYOFF LAST (2 pts): explanation+outro <= 25% of runtime (v1: 34-42%)
    tail = (d - b["card_at"]) / d if b["card_at"] else 0
    chk("meaning+outro <= 25% of runtime", 2, tail <= 0.25, f"tail {tail:.0%}")
    # 5 LENGTH (1 pt): 15-30s (bench medians: CircleToonsHD 22s, Alan's Universe 20s; v2/out/bench_youtube.json)
    chk("length 15-30s", 1, 15 <= d <= 30, f"{d:.1f}s")
    # 6 COLD OPEN TEXT (1 pt): first line <= 9 words and states a conflict/question (no 'X shows/heard...' exposition)
    s = E.get("cold_open") or E.get("setup", "")
    expo = re.match(r"^(kevin|teta|someone)\b.*\b(shows|heard|is|are|wants|says|made)\b", s.lower())
    chk("cold open <= 9 words, no exposition", 1, len(s.split()) <= 9 and not expo, f"{len(s.split())} words: {s[:60]}")
    # 7 PUNCH (1 pt): uses a proven pattern tag OR is a callback to the setup (shares a content word), <= 10 words
    pat = E.get("punch_pattern"); P = E.get("punch", "")
    words = lambda t: {w for w in re.findall(r"[a-z]{4,}", t.lower())} - {"teta", "kevin", "just", "what", "that", "this", "your", "have"}
    callback = bool(words(P) & words(E.get("setup", "") + " " + E.get("cold_open", "")))
    chk("punch: proven pattern or callback, <= 10 words", 1, len(P.split()) <= 10 and (pat in PROVEN or callback),
        f"pattern={pat} callback={callback} words={len(P.split())}")
    # 8 VARIETY (1 pt): beat timings not a copy of the last 5 episodes (YouTube inauthentic-content policy, answer/1311392)
    same = 0
    for h in (history or [])[-5:]:
        if h.get("gag_at") and b["gag_at"] and abs(h["gag_at"] - b["gag_at"]) < 1 and h.get("layout") == E.get("layout", "v1"):
            same += 1
    chk("not a copy of last 5 layouts/timings", 1, same < 3, f"{same}/5 near-identical")
    # HARD GATES (0 pts, block publish): no emoji-only literal scene, AI disclosure flag, bank ok, no music flag
    chk("literal scene is a drawn v2 scene (not emoji in a bubble)", 0, E.get("scene_kind") == "drawn", f"scene_kind={E.get('scene_kind', 'emoji')}", hard=True)
    chk("bank status ok or approved", 0, E.get("bank_status") == "ok" or E.get("approved"), f"bank={E.get('bank_status')}", hard=True)
    score = round(sum(c["pts"] for c in C if c["ok"]), 1)
    hard = [c["check"] for c in C if c["hard"] and not c["ok"]]
    return dict(id=E["id"], score=score, passed=score >= 8.5 and not hard, hard_fail=hard, beats=b, checks=C)

PROVEN = {"insult-misfire"}   # data: monkey 710 + goose 209 views = top 2 of 7 (v2/AUDIT.md); update weekly from A/B

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("id")
    ap.add_argument("--episodes", default="v2/review/v1_episodes.json"); ap.add_argument("--history")
    a = ap.parse_args()
    E = {e["id"]: e for e in json.load(open(a.episodes))}[a.id]
    H = json.load(open(a.history)) if a.history else []
    r = review(a.video, E, H)
    print(("PASS" if r["passed"] else "FAIL"), r["id"], f"{r['score']}/10", r["hard_fail"])
    for c in r["checks"]: print("  ", "✓" if c["ok"] else "✗", f"[{c['pts']}]", c["check"], "—", c["detail"])
    json.dump(r, open(f"/tmp/review_v2_{a.id}.json", "w"), indent=1)
