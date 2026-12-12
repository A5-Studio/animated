"""Trim the VO takes, squeeze dead air, join them into public/vo.wav and
write src/timing.json (scene + caption word times on the output timeline).

usage: python3 scripts/build_vo.py <dir with 33.m4a..39.m4a>
"""
import difflib, json, subprocess, sys
import numpy as np

SR = 48000
VO = sys.argv[1]

# take -> (trim start, trim end) in source seconds: speech only, outro chatter dropped
TAKES = [
    (33, 0.80, 6.66), (41, 1.15, 10.25), (40, 1.02, 12.05), (36, 0.85, 8.20),
    (37, 0.95, 8.42), (42, 0.88, 6.50), (43, 0.38, 9.85),
]
# scene index for each take (scene 6 = takes 42 + 43)
SCENE_OF = {33: 1, 41: 2, 40: 3, 36: 4, 37: 5, 42: 6, 43: 6}
GAP_BETWEEN = 0.22   # pause kept between takes
MAX_PAUSE = 0.16     # internal pauses longer than this are squeezed to it
SIL_DB, SIL_MIN = -40.0, 0.28

# caption words per take, in spoken order; whisper's word times are matched by index
WORDS = {
    33: "Bulan depan Migu udah mulai MPASI, dan jujur masih banyak banget yang belum aku tahu.",
    41: "Makanya hari ini aku datang ke FamFest dari @momscorner.nwip Cek IG-nya ya, karena event-nya masih ada sampai besok.",
    40: "Di sini aku ikut kelas “Nutrisi Anak dan Solusi GTM” dari dr. Dimple, spesialis anak, biar persiapan MPASI nanti lebih matang.",
    36: "Banyak banget insight baru soal jadwal makan, tekstur, sampai berbagai masalah seputar MPASI.",
    37: "Ternyata, detail-detail kayak gini tuh penting banget dipahami dari awal sebelum mulai MPASI.",
    42: "Aku ikut event ini karena dapet akses dari Parent Circle Nutriclub.",
    43: "Kamu bisa cek Instagram @nutriclub_id buat join Parent Circle di bio mereka biar nggak ketinggalan info event seru lainnya.",
}


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def silences(a):
    h = SR // 100  # 10 ms
    db = np.array([20 * np.log10(np.sqrt(np.mean(a[i:i + h] ** 2)) + 1e-9) for i in range(0, len(a) - h, h)])
    out, start = [], None
    for i, quiet in enumerate(db < SIL_DB):
        if quiet and start is None: start = i
        if not quiet and start is not None:
            if (i - start) / 100 >= SIL_MIN: out.append((start / 100, i / 100))
            start = None
    return out


def norm(x):
    return "".join(c for c in x.lower() if c.isalnum())


def align(toks, wt):
    """Map caption tokens onto whisper words through a character-level diff."""
    ws = "".join(norm(w) for w, _, _ in wt)
    ctime = []  # time of every char of ws
    for w, a, b in wt:
        n = len(norm(w))
        ctime += [a + (b - a) * (i + .5) / max(n, 1) for i in range(n)]
    cs = "".join(norm(t) for t in toks)
    m = difflib.SequenceMatcher(None, cs, ws, autojunk=False)
    cmap = [None] * len(cs)
    for blk in m.get_matching_blocks():
        for i in range(blk.size): cmap[blk.a + i] = ctime[blk.b + i]
    # fill gaps by interpolation
    known = [i for i, v in enumerate(cmap) if v is not None]
    for i in range(len(cmap)):
        if cmap[i] is None:
            lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
            if lo is None: cmap[i] = cmap[hi]
            elif hi is None: cmap[i] = cmap[lo]
            else: cmap[i] = cmap[lo] + (cmap[hi] - cmap[lo]) * (i - lo) / (hi - lo)
    out, pos = [], 0
    for t in toks:
        n = len(norm(t)); out.append((cmap[pos], cmap[pos + n - 1])); pos += n
    return out


def transcribe(a16):
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(a16, language="id", word_timestamps=True)
    return [(w.word, w.start, w.end) for s in segs for w in s.words]


out, words, scenes, t = [], [], {}, 0.0
fade = int(0.012 * SR)
for take, a0, a1 in TAKES:
    full = load(f"{VO}/{take}.m4a")
    clip = full[int(a0 * SR):int(a1 * SR)].copy()
    clip[:fade] *= np.linspace(0, 1, fade); clip[-fade:] *= np.linspace(1, 0, fade)
    # keep-map: list of (src_from, src_to) inside clip, squeezing long pauses
    keep, cur = [], 0.0
    for s0, s1 in silences(clip):
        if s1 - s0 > MAX_PAUSE:
            mid = (s0 + s1) / 2
            keep.append((cur, mid - MAX_PAUSE / 2)); cur = mid + MAX_PAUSE / 2
    keep.append((cur, len(clip) / SR))

    def remap(x):  # clip-time -> output-time offset within this take
        acc = 0.0
        for k0, k1 in keep:
            if x <= k1: return acc + max(0.0, x - k0)
            acc += k1 - k0
        return acc

    pieces = []
    for k0, k1 in keep:
        p = clip[int(k0 * SR):int(k1 * SR)].copy()
        n = min(int(0.008 * SR), len(p) // 2)
        p[:n] *= np.linspace(0, 1, n); p[-n:] *= np.linspace(1, 0, n)
        pieces.append(p)
    seg = np.concatenate(pieces)

    a16 = clip[::3]  # 16 kHz for whisper
    wt = transcribe(a16)
    toks = WORDS[take].split()
    times = align(toks, wt)
    sc = SCENE_OF[take]
    first = True
    for tok, (w0, w1) in zip(toks, times):
        if first: w0 = 0.02; first = False
        words.append({"w": tok, "s": round(t + remap(w0), 3), "e": round(t + remap(min(w1, len(clip) / SR)), 3), "scene": sc, "take": take})
    scenes.setdefault(sc, [t, 0])
    scenes[sc][1] = t + len(seg) / SR
    out.append(seg)
    t += len(seg) / SR
    out.append(np.zeros(int(GAP_BETWEEN * SR), np.float32)); t += GAP_BETWEEN

audio = np.concatenate(out)
audio = audio / max(1e-6, np.abs(audio).max()) * 0.89
pcm = (audio * 32767).astype(np.int16).tobytes()
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                "-af", "highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-15:TP=-1.5",
                "-ar", str(SR), "public/vo.wav"], input=pcm, check=True)
json.dump({"total": round(t, 3), "scenes": {k: [round(v[0], 3), round(v[1], 3)] for k, v in scenes.items()}, "words": words},
          open("src/timing.json", "w"), indent=1)
print("total", round(t, 2), {k: [round(v[0], 2), round(v[1], 2)] for k, v in scenes.items()})
