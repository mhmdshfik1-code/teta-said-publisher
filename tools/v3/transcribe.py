"""Per-second transcript of every queue video (faster-whisper base.en, local CPU, free).
Writes out/v3/transcripts.json; episodes already in it are skipped. pip install faster-whisper"""
import json, pathlib, subprocess
import numpy as np
from faster_whisper import WhisperModel
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "out/v3/transcripts.json"


def audio(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def main():
    have = json.loads(OUT.read_text()) if OUT.exists() else {}
    todo = [d for d in sorted((ROOT / "queue").iterdir()) if (d / "video.mp4").exists() and d.name.split("_", 1)[1] not in have]
    model = WhisperModel("base.en", device="cpu", compute_type="int8") if todo else None
    for d in todo:
        segs, info = model.transcribe(audio(d / "video.mp4"), word_timestamps=True)
        sents, cur = [], []
        for w in (w for s in segs for w in s.words):
            cur.append(w)
            if w.word.strip()[-1:] in ".?!":
                sents.append(cur); cur = []
        if cur:
            sents.append(cur)
        have[d.name.split("_", 1)[1]] = {"dur": round(info.duration, 2), "segments": [
            {"start": round(float(s[0].start), 2), "end": round(float(s[-1].end), 2),
             "text": "".join(w.word for w in s).strip()} for s in sents]}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(have, ensure_ascii=False, indent=1) + "\n")
    print(len(todo), "new,", len(have), "total")


if __name__ == "__main__":
    main()
