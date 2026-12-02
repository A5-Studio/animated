"""Cut the tutorial takes into one tight talking-head track.

Usage: python3 scripts/build_source.py <folder with IMG_*.MOV> <transcript.json>

  public/source.mp4   720x1280 @30fps SDR (iPhone HLG tone-mapped), no audio
  public/voice.wav    matching audio, -14 LUFS
  src/timeline.json   part boundaries + every word in OUTPUT seconds

EDL below keeps the last good take of every line. Inside each range, pauses
longer than MAX_PAUSE are shortened to KEEP_PAUSE so the video stays tight.
transcript.json is faster-whisper output: {clip: [{w: [[word, start, end], ...]}]}
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
FPS, W, H, SR = 30, 720, 1280, 48000  # the takes are portrait (1080x1920 after the rotation flag)
MAX_PAUSE, KEEP_PAUSE = 0.45, 0.28
LUFS = -14

# (part, clip, start, end) in source seconds
EDL = [
    ("intro", "IMG_5390", 1.20, 15.00),     # title, "kalian left dulu", ganti layout + snap
    ("intro", "IMG_5394", 1.40, 7.20),      # dipecah jadi 3 bagian
    ("alat", "IMG_5395", 0.00, 16.60),      # 3 alat utama: Claude Pro, GitHub (Drive line here is a bad take)
    ("alat", "IMG_5400", 0.50, 8.70),       # Google Drive, good take
    ("alat", "IMG_5403", 0.00, 12.30),      # alat tambahan
    ("setup", "IMG_5405", 0.80, 8.90),      # menu Code ("pastikan Claude sudah terinstall" dropped: wrong step)
    ("setup", "IMG_5405", 13.70, 17.95),    # konek GitHub + Drive
    ("setup", "IMG_5405", 29.70, 34.45),    # install alat pendukung "yang ada di tahap sebelumnya" (2nd take; the 1st is cut off)
    ("setup", "IMG_5405", 47.90, 55.70),    # tiga folder (last take; the false start "Lalu di..." before it dropped)
    ("setup", "IMG_5408", 0.00, 6.10),      # Reference (5405's version is cut off)
    ("setup", "IMG_5410", 0.50, 6.10),      # Assets (5408's version is cut off)
    ("setup", "IMG_5412", 1.10, 5.30),      # Output
    ("produksi", "IMG_5413", 0.90, 9.60),   # ends before the cut-off "terus mau..."
    ("produksi", "IMG_5414", 1.60, 10.10),   # dialog, logo, minta edit
    ("produksi", "IMG_5414", 22.10, 29.10),  # second take of "kalau sudah selesai ... MP4"; "Begitu sampai ... siap aku upload" dropped (5419 says it better)
    ("produksi", "IMG_5419", 1.50, 10.70),
    ("penutup", "IMG_5420", 1.30, 9.00),
    ("penutup", "IMG_5421", 1.10, 5.40),
    ("penutup", "IMG_5422", 0.80, 6.50),
]

# background noise (kids playing in the next room): RNNoise speech model + a light FFT denoise
DENOISE = f"highpass=f=80,arnndn=m={ROOT / 'scripts/models/sh.rnnn'}:mix=0.9,afftdn=nr=10:nf=-42,"

HDR = ("zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,"
       "zscale=t=bt709:m=bt709:r=tv")


def silences(path):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af",
                          f"silencedetect=noise=-38dB:d={MAX_PAUSE}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    out, start = [], None
    for line in log.splitlines():
        if "silence_start:" in line:
            start = float(line.split("silence_start:")[1].split()[0])
        elif "silence_end:" in line and start is not None:
            out.append((start, float(line.split("silence_end:")[1].split()[0])))
            start = None
    return out


def pieces(src_dir):
    """EDL ranges split around long pauses -> [(part, clip, s, e)]"""
    out = []
    for part, clip, s, e in EDL:
        cur = s
        for a, b in silences(src_dir / f"{clip}.MOV"):
            a2, b2 = a + KEEP_PAUSE / 2, b - KEEP_PAUSE / 2
            if b2 - a2 <= 0 or b2 <= s or a2 >= e:
                continue
            if a2 > cur:
                out.append((part, clip, cur, a2))
            cur = max(cur, b2)
        if e - cur > 0.05:
            out.append((part, clip, cur, e))
    return out


def main():
    src_dir, tx = Path(sys.argv[1]), json.load(open(sys.argv[2]))
    ps = pieces(src_dir)
    tmp = ROOT / "public/_parts"
    tmp.mkdir(exist_ok=True)
    lst, audio, words, parts, t = [], [], [], [], 0.0
    for i, (part, clip, s, e) in enumerate(ps):
        f = src_dir / f"{clip}.MOV"
        n = round((e - s) * FPS)  # whole frames so audio and video stay in sync
        d = n / FPS
        v = tmp / f"{i:03d}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s:.3f}", "-i", str(f), "-frames:v", str(n), "-an",
                        "-vf", f"{HDR},fps={FPS},scale={W}:{H}:flags=lanczos,format=yuv420p",
                        "-c:v", "libx264", "-crf", "16", "-preset", "fast", str(v)], check=True)
        lst.append(f"file '{v.name}'")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{s:.3f}", "-t", f"{d:.3f}", "-i", str(f),
                              "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.float32).copy()
        a = np.pad(a, (0, max(0, int(round(d * SR)) - len(a))))[: int(round(d * SR))]
        fade = int(0.012 * SR)
        a[:fade] *= np.linspace(0, 1, fade)
        a[-fade:] *= np.linspace(1, 0, fade)
        audio.append(a)
        for seg in tx[f"{clip}.MOV"]:
            for w, ws, we in seg["w"]:
                if s <= ws < e:
                    words.append({"w": w.strip(), "t": round(t + ws - s, 3), "part": part})
        if not parts or parts[-1]["id"] != part:
            parts.append({"id": part, "s": round(t, 3)})
        parts[-1]["e"] = round(t + d, 3)
        t += d
    (tmp / "list.txt").write_text("\n".join(lst))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"),
                    "-c", "copy", "-movflags", "+faststart", str(ROOT / "public/source.mp4")], check=True)
    mix = np.concatenate(audio)
    rawp = tmp / "mix.wav"
    sf.write(str(rawp), mix / max(1.0, np.abs(mix).max()), SR, subtype="FLOAT")
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(rawp), "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    gain = LUFS + 1.2 - float(log[log.rindex("I:"):].split()[1])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(rawp), "-af",
                    f"{DENOISE}volume={gain:.2f}dB,alimiter=limit=0.89:attack=2:release=60:level=disabled",
                    "-c:a", "pcm_s16le", str(ROOT / "public/voice.wav")], check=True)
    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()
    (ROOT / "src/timeline.json").write_text(json.dumps({"total": round(t, 3), "parts": parts, "words": words},
                                                         indent=0, ensure_ascii=False))
    print(f"{len(ps)} pieces, {t:.1f}s")


if __name__ == "__main__":
    main()
