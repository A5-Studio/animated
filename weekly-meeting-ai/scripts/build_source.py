"""Prepare the talking-head clip for the Remotion comp.

Reads the original iPhone clip (HLG/HDR, 1920x1080) and the AI voice lines in
public/voices/, then writes:

  public/source.mp4   talking head, SDR, 1024x576 @30fps, no audio. Where an AI
                      line needs more room than the pause that was left for it,
                      the pause is stretched by playing the "listening" frames
                      back and forth (ping-pong) so the shot never freezes.
  public/voice.wav    full mix: the user's mic (stretched the same way) + AI lines
  src/timeline.json   cue times in OUTPUT seconds for captions, speakers, emoji

Usage: python3 scripts/build_source.py <original.MOV>
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
W, H = 1024, 576
SR = 48000

# User's speech, source seconds (from silencedetect -35dB) -> caption text.
USER = [
    (2.80, 5.08, "Oke, kita mulai ya weekly meeting-nya."),
    (5.89, 8.24, "Dari sosmed dulu, gimana sentimen minggu lalu?"),
    (10.91, 12.34, "Gak usah dibaca dong emojinya."),
    (13.82, 15.72, "Tadi gimana bisa 100%?"),
    (18.09, 19.51, "Hah? Kok gitu caranya?"),
    (20.45, 23.02, "Yaudah, nanti kita ngobrol dulu."),
    (23.85, 26.40, "Kita lanjut ke copywriter. Kita mau ada campaign,"),
    (27.29, 29.39, "kamu udah siap belum copy-nya?"),
    (30.73, 33.34, "Oke, 50 ya. Yang pertama gimana contohnya?"),
    (35.32, 36.95, "Oke, kalau yang kedua?"),
    (38.05, 39.58, "Hah? Kok mirip?"),
    (40.51, 43.61, "Bikinnya yang beda-beda dong. Jangan-jangan 50 sama semua itu."),
    (44.60, 47.80, "Kamu bikin itu lagi dulu. Kita lanjut ke desainer lah."),
    (49.25, 51.91, "Gimana desain buat KV campaign kita?"),
    (54.11, 57.97, "Hah? Kok makanan lubang-lubang? Kita kan brand sepatu."),
    (59.09, 59.88, "Gimana sih kamu?"),
    (61.31, 67.22, "Oke, lanjut ke performance marketing. Silakan, gimana ROAS minggu lalu?"),
    (68.33, 68.80, "Halo?"),
    (70.73, 71.10, "Apa?"),
    (72.23, 72.61, "Hah?"),
]
SRC_END = 76.17

# AI lines: id, who, text, the pause they go in (source s: user stops, user resumes)
AI = [
    ("S1", "sosmed", "Seratus persen positif, Mas! Emoji api. Emoji hati.", 8.24, 10.91),
    ("S2", "sosmed", "Siap, Mas. Emoji hormat.", 12.34, 13.82),
    ("S3", "sosmed", "Komen yang negatif udah saya hapus, Mas.", 15.72, 18.09),
    ("C1", "copywriter", "Udah dong, Mas! Ada lima puluh.", 29.39, 30.73),
    ("C2", "copywriter", "Bukan sekadar sepatu, tapi sebuah perjalanan.", 33.34, 35.32),
    ("C3", "copywriter", "Bukan sekadar perjalanan, tapi sebuah sepatu.", 36.95, 38.05),
    ("D1", "desainer", "Udah dong, Mas! Saya udah siapin banyak gambar makanan lubang-lubang.", 51.91, 54.11),
    ("D2", "desainer", "Kayaknya limitnya habis, Mas.", 68.57, 70.73),
]
LEAD, TAIL = 0.15, 0.25  # silence before / after an AI line inside the pause
AI_GAIN_DB = 6.0  # AI voices sit this much above the user's mic
LUFS = -12.5  # gain target; lands at about -14 LUFS after the limiter (Reels/TikTok)

# Emoji reactions: (line id, word that triggers it, emoji, who)
REACT = [
    ("S1", "api", "🔥", "sosmed"),
    ("S1", "hati", "❤️", "sosmed"),
    ("S2", "hormat", "🫡", "sosmed"),
    ("S3", "hapus", "🗑️", "sosmed"),
    ("D1", "lubang", "🍩", "desainer"),
    ("D1", "lubang", "🧀", "desainer"),
]


def dur(p):
    return sf.info(str(p)).duration


# ---------------------------------------------------------------- time map
# Each stretched pause is a region [a, b] (source) that plays for b-a+hold (output).
regions = []
for lid, who, text, g0, g1 in AI:
    d = dur(ROOT / "public/voices" / f"{lid}.wav")
    hold = max(0.0, LEAD + d + TAIL - (g1 - g0))
    if hold > 0:
        regions.append((g0 + 0.02, g1 - 0.02, round(hold, 3)))


def to_out(t):
    """source seconds -> output seconds (t must not be inside a region)"""
    off = 0.0
    for a, b, h in regions:
        if t >= b:
            off += h
        elif t > a:
            return a + off + (t - a) * (b - a + h) / (b - a)
    return t + off


def legs(L, T):
    """odd number of ping-pong legs whose playback speed is closest to 1x"""
    best = min((1, 3, 5, 7), key=lambda n: abs(math.log(n * L / T)))
    return best


def to_src(u):
    """output seconds -> source seconds (ping-pong inside stretched pauses)"""
    off = 0.0
    for a, b, h in regions:
        ua = a + off
        L, T = b - a, b - a + h
        if u < ua:
            return u - off
        if u < ua + T:
            n = legs(L, T)
            x = (u - ua) / (T / n)
            k = int(x)
            f = x - k
            return a + L * (f if k % 2 == 0 else 1 - f)
        off += h
    return u - off


OUT_END = to_out(SRC_END)


# ---------------------------------------------------------------- video
def build_video(src):
    tmp = ROOT / "public/_frames.raw"
    vf = (
        f"zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,"
        f"tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,"
        f"fps={FPS},scale={W}:{H}:flags=lanczos,format=rgb24"
    )
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", vf, "-f", "rawvideo", str(tmp)], check=True)
    fr = np.memmap(tmp, dtype=np.uint8, mode="r").reshape(-1, H, W, 3)
    n_out = int(round(OUT_END * FPS))
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
         "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(ROOT / "public/source.mp4")],
        stdin=subprocess.PIPE,
    )
    for k in range(n_out):
        i = min(len(fr) - 1, max(0, int(round(to_src(k / FPS) * FPS))))
        enc.stdin.write(fr[i].tobytes())
    enc.stdin.close()
    enc.wait()
    del fr
    tmp.unlink()


# ---------------------------------------------------------------- audio
def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def rms(x):
    return float(np.sqrt(np.mean(x ** 2)) + 1e-9)


def build_audio(src):
    mic = load(src)
    n = int(OUT_END * SR) + SR
    u = np.arange(n) / SR
    idx = np.clip((np.vectorize(to_src, otypes=[float])(u[::48]) * SR).astype(int), 0, len(mic) - 1)
    idx = np.repeat(idx, 48)[:n] + np.tile(np.arange(48), len(idx))[:n]  # 1ms blocks keep pitch
    out = mic[np.clip(idx, 0, len(mic) - 1)].copy()
    speech = np.concatenate([mic[int(a * SR):int(b * SR)] for a, b, _ in USER])
    target = rms(speech)
    cues = []
    for lid, who, text, g0, g1 in AI:
        v = load(ROOT / "public/voices" / f"{lid}.wav")
        v = v / rms(v) * target * 10 ** (AI_GAIN_DB / 20)
        s = to_out(g0) + LEAD
        i = int(s * SR)
        out[i:i + len(v)] += v
        cues.append({"id": lid, "who": who, "text": text, "s": round(s, 3), "e": round(s + len(v) / SR, 3)})
    raw = ROOT / "public/_mix.wav"
    sf.write(str(raw), out / max(1.0, np.abs(out).max()), SR, subtype="FLOAT")
    # one static gain to the target loudness (keeps the AI/user balance), then a peak limiter
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(raw), "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    measured = float(log[log.rindex("I:"):].split()[1])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af",
                    f"volume={LUFS - measured:.2f}dB,alimiter=limit=0.89:attack=2:release=60:level=disabled",
                    "-ar", str(SR), "-c:a", "pcm_s16le", str(ROOT / "public/voice.wav")], check=True)
    raw.unlink()
    return cues


# ---------------------------------------------------------------- emoji timing
def reactions(cues):
    from faster_whisper import WhisperModel

    m = WhisperModel("small", device="cpu", compute_type="int8")
    by_id = {c["id"]: c for c in cues}
    words = {}
    for lid in {r[0] for r in REACT}:
        a16 = load(ROOT / "public/voices" / f"{lid}.wav")[::3]  # 48k -> 16k
        segs, _ = m.transcribe(a16, language="id", word_timestamps=True)
        words[lid] = [(w.word.strip(" .,!?").lower(), w.start, w.end) for s in segs for w in s.words]
    out, used = [], {}
    for lid, word, emoji, who in REACT:
        c = by_id[lid]
        hits = [w for w in words[lid] if w[0].startswith(word)]
        k = used.get((lid, word), 0)
        used[(lid, word)] = k + 1
        if hits:
            t = c["s"] + hits[min(k, len(hits) - 1)][1] + 0.25 * k
        else:  # fall back to the word's position in the text
            t = c["s"] + (c["e"] - c["s"]) * c["text"].lower().find(word) / len(c["text"])
        out.append({"who": who, "emoji": emoji, "t": round(t, 3)})
    return out


if __name__ == "__main__":
    src = sys.argv[1]
    audio_only = "--audio-only" in sys.argv
    cues = build_audio(src)
    user = [{"who": "kamu", "text": t, "s": round(to_out(a), 3), "e": round(to_out(b), 3)} for a, b, t in USER]
    tl = {
        "fps": FPS,
        "clipEnd": round(OUT_END, 3),
        "user": user,
        "ai": cues,
        "reactions": reactions(cues),
        "stretched": [{"s": round(to_out(a), 3), "e": round(to_out(b), 3)} for a, b, h in regions],
    }
    (ROOT / "src/timeline.json").write_text(json.dumps(tl, indent=1, ensure_ascii=False))
    print("regions", regions, "clip end", OUT_END)
    if not audio_only:
        build_video(src)
