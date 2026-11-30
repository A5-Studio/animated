"""Join VO parts into public/vo.wav (-14 LUFS) and write src/timing.ts.

usage: python3 scripts/build_vo.py id1=part1.wav id2=part2a.m4a+part2b.m4a ...

- a part may be several clips joined with "+" (INNER gap between them)
- every clip is cleaned the same way (80 Hz high-pass, light FFT denoise) and
  levelled to -16 LUFS first, so clips from different sessions match
- captions use the script's spelling: scripts/script_lines.json ({id: text}) is
  aligned word by word to Whisper's timestamps

- 0.3 s of silence before the first part, GAP (default 0.3 s) between parts,
  TAIL (default 2.2 s) after the last one so the comment CTA can breathe
- two-pass ffmpeg loudnorm to -14 LUFS / -1 dBTP
- word timestamps from faster-whisper (medium, Indonesian), tagged per part
"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SR = 48000
LEAD, GAP, TAIL = 0.3, float(os.environ.get("GAP", "0.2")), float(os.environ.get("TAIL", "2.0"))
INNER = float(os.environ.get("INNER", "0.12"))


CLEAN = "highpass=f=80,afftdn=nr=10:nf=-45,loudnorm=I=-16:TP=-2:LRA=11,atempo=" + os.environ.get("TEMPO", "1.07")


def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-af", CLEAN, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768


PAUSE = float(os.environ.get("PAUSE", "0.15"))  # pauses inside a clip are shortened to this


def trim(a, floor_db=-28, min_pause=0.25, edge=0.05):
    """Cut leading/trailing silence and shorten pauses longer than min_pause to PAUSE.
    Silence = 20 ms frames more than floor_db below the loudest frame."""
    hop = int(0.02 * SR)
    n = len(a) // hop
    if n < 3:
        return a
    rms = np.sqrt(np.mean(a[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    loud = rms > rms.max() * 10 ** (floor_db / 20)
    idx = np.where(loud)[0]
    if not len(idx):
        return a
    first, last = idx[0], idx[-1]
    keep, i = [], first
    while i <= last:
        if loud[i]:
            keep.append(i); i += 1
            continue
        j = i
        while j <= last and not loud[j]:
            j += 1
        run = j - i
        if run * 0.02 > min_pause:
            half = int(PAUSE / 0.02 / 2)
            keep += list(range(i, i + half)) + list(range(j - half, j))
        else:
            keep += list(range(i, j))
        i = j
    e = int(edge / 0.02)
    keep = list(range(max(0, first - e), first)) + keep + list(range(last + 1, min(n, last + 1 + e)))
    return np.concatenate([a[k * hop:(k + 1) * hop] for k in keep])


ids, paths = zip(*(arg.split("=", 1) for arg in sys.argv[1:]))
def part(spec):
    clips = [trim(load(c)) for c in spec.split("+")]
    gap = np.zeros(int(INNER * SR), np.float32)
    return np.concatenate([x for c in clips for x in (c, gap)][:-1])


parts = [part(p) for p in paths]
out, spans, t = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
for i, a in enumerate(parts):
    spans.append((t, t + len(a) / SR))
    out.append(a)
    t += len(a) / SR
    gap = GAP if i + 1 < len(parts) else TAIL
    out.append(np.zeros(int(gap * SR), np.float32))
    t += gap
mix = np.concatenate(out)
raw_path = os.path.join(ROOT, "public", "vo_raw.wav")
with wave.open(raw_path, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())

target = "I=-14:TP=-1:LRA=11"
r = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw_path, "-af", f"loudnorm={target}:print_format=json", "-f", "null", "-"], capture_output=True, text=True)
m = json.loads(r.stderr[r.stderr.rindex("{"): r.stderr.rindex("}") + 1])
af = (f"loudnorm={target}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
vo_path = os.path.join(ROOT, "public", "vo.wav")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw_path, "-af", af, "-ar", str(SR), "-ac", "1", vo_path], check=True)
os.remove(raw_path)

from faster_whisper import WhisperModel
model = WhisperModel("medium", device="cpu", compute_type="int8")
a16 = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", vo_path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
a16 = np.frombuffer(a16, dtype=np.int16).astype(np.float32) / 32768
segs, _ = model.transcribe(a16, language="id", word_timestamps=True, beam_size=5)
words = []
for sg in segs:
    for w in sg.words:
        mid = (w.start + w.end) / 2
        p = next((i for i, (a, b) in enumerate(spans) if a - 0.2 <= mid <= b + 0.2), None)
        if p is not None:
            words.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": ids[p]})

# captions use the script's spelling, timed by Whisper's words
import difflib, re
script_path = os.path.join(HERE, "script_lines.json")
if os.path.exists(script_path):
    script = json.load(open(script_path))
    norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
    aligned = []
    for pid in ids:
        heard = [w for w in words if w["p"] == pid]
        want = script.get(pid, "").split()
        if not want or not heard:
            aligned += heard
            continue
        sm = difflib.SequenceMatcher(None, [norm(w) for w in want], [norm(w["w"]) for w in heard])
        times = [None] * len(want)
        for op, a0, a1, b0, b1 in sm.get_opcodes():
            if op == "equal" or (op == "replace" and a1 - a0 == b1 - b0):
                for k in range(a1 - a0):
                    times[a0 + k] = (heard[b0 + k]["s"], heard[b0 + k]["e"])
        span = spans[ids.index(pid)]
        known = [(i, tm) for i, tm in enumerate(times) if tm]
        for i in range(len(want)):  # spread unmatched words between their neighbours
            if times[i]:
                continue
            prev = max([k for k in known if k[0] < i], default=(-1, (span[0], span[0])), key=lambda k: k[0])
            nxt = min([k for k in known if k[0] > i], default=(len(want), (span[1], span[1])), key=lambda k: k[0])
            frac = (i - prev[0]) / (nxt[0] - prev[0])
            st = prev[1][1] + frac * (nxt[1][0] - prev[1][1])
            times[i] = (round(st, 3), round(st + 0.2, 3))
        aligned += [{"w": w, "s": tm[0], "e": tm[1], "p": pid} for w, tm in zip(want, times)]
    words = aligned

with open(os.path.join(ROOT, "src", "timing.ts"), "w") as fh:
    fh.write("// Generated by scripts/build_vo.py. Do not edit by hand.\n")
    fh.write(f"export const TOTAL_SEC = {t:.3f};\n")
    fh.write("export const PARTS: Record<string, { s: number; e: number }> = " + json.dumps({k: {"s": round(a, 3), "e": round(b, 3)} for k, (a, b) in zip(ids, spans)}) + ";\n")
    fh.write("export const WORDS: { w: string; s: number; e: number; p: string }[] = " + json.dumps(words, ensure_ascii=False) + ";\n")
print(f"vo.wav {t:.2f}s, {len(words)} words")
