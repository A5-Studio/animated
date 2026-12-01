"""Vertical 1080x1920 video: Excel-like sheet colored cell by cell from A1 until a
32x32 puppy appears. Everything sits inside the Shorts/Reels/TikTok safe area
(SAFE below); outside it there is only plain background.
usage: python3 make_dog_video.py [out.mp4] [--preview DIR]"""
import math, subprocess, sys, wave, os, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from dog_art import draw, PALETTE, NAMES, N

W, H, FPS = 1080, 1920, 30
SAFE = (60, 240, 960, 1480)                 # x0, y0, x1, y1 kept clear of app UI
INTRO, SLOW_STEP, FILL_S, OUTRO_S = int(1.5 * FPS), 4, 30, 5
F = "/usr/share/fonts/truetype/dejavu/"
def font(sz, bold=False): return ImageFont.truetype(F + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), sz)
def col(letter_idx):
    s = ""; i = letter_idx + 1
    while i: i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s

GREEN, DKGREEN = (33, 115, 70), (24, 90, 54)
GRIDC, HDR, HDRTXT = (218, 220, 224), (243, 243, 243), (90, 90, 90)
PAGE, YEL, RED = (24, 28, 33), (244, 211, 94), (231, 76, 92)
rgb = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in PALETTE.items()}

WX0, WX1, WY0 = SAFE[0], SAFE[2], 420        # app window
CELL, RH = 24, 40
GX = WX0 + (WX1 - WX0 - (RH + CELL * N)) // 2 + RH
TOP_HDR = 622; GY = TOP_HDR + 24; GB = GY + CELL * N
TABS_Y = GB + 2; STATUS_Y = TABS_Y + 30; WY1 = STATUS_Y + 30
assert WY1 <= SAFE[3], WY1

def base_ui():
    im = Image.new("RGB", (W, H), PAGE); d = ImageDraw.Draw(im)
    d.text((W // 2, 272), "EXCEL AN ART", font=font(30, True), fill=YEL, anchor="mm")
    d.text((W // 2, 326), "A puppy in 1,024 cells", font=font(52, True), fill="white", anchor="mm")
    # window
    d.rounded_rectangle([WX0, WY0, WX1, WY1], 14, fill="white")
    d.rounded_rectangle([WX0, WY0, WX1, WY0 + 50], 14, fill=GREEN)
    d.rectangle([WX0, WY0 + 30, WX1, WY0 + 50], fill=GREEN)
    d.text((WX0 + 22, WY0 + 25), "● ● ●", font=font(16), fill=(200, 235, 215), anchor="lm")
    d.text(((WX0 + WX1) // 2, WY0 + 25), "puppy.xlsx", font=font(22, True), fill="white", anchor="mm")
    # tabs
    d.rectangle([WX0, WY0 + 50, WX1, WY0 + 86], fill=DKGREEN)
    x = WX0 + 20
    for i, t in enumerate(["File", "Home", "Insert", "Formulas", "Data", "View"]):
        f = font(19, i == 1)
        if i == 1:
            w = d.textlength(t, font=f); d.rectangle([x - 8, WY0 + 55, x + w + 8, WY0 + 86], fill=(245, 245, 245))
        d.text((x, WY0 + 70), t, font=f, fill=GREEN if i == 1 else "white", anchor="lm")
        x += d.textlength(t, font=f) + 28
    # ribbon: palette swatches (only 6 colors)
    d.rectangle([WX0, WY0 + 86, WX1, WY0 + 156], fill=(245, 245, 245))
    d.text((WX0 + 22, WY0 + 121), "Fill colors", font=font(18), fill=(90, 90, 90), anchor="lm")
    for k in PALETTE:
        sx = WX0 + 150 + k * 78
        d.rounded_rectangle([sx, WY0 + 98, sx + 48, WY0 + 132], 6, fill=rgb[k], outline=(190, 190, 190))
        d.text((sx + 24, WY0 + 145), NAMES[k], font=font(13), fill=(100, 100, 100), anchor="mm")
    d.line([WX0, WY0 + 156, WX1, WY0 + 156], fill=GRIDC, width=2)
    # formula bar
    d.rectangle([WX0 + 10, WY0 + 164, WX0 + 110, WY0 + 198], outline=GRIDC)
    d.text((WX0 + 124, WY0 + 181), "fx", font=font(19, True), fill=(120, 120, 120), anchor="lm")
    # headers + grid
    d.rectangle([GX - RH, TOP_HDR, GX + CELL * N, GY], fill=HDR)
    d.rectangle([GX - RH, GY, GX, GB], fill=HDR)
    for c in range(N):
        d.text((GX + c * CELL + CELL // 2, TOP_HDR + 12), col(c), font=font(12 if c >= 26 else 14), fill=HDRTXT, anchor="mm")
    for r in range(N):
        d.text((GX - RH // 2, GY + r * CELL + CELL // 2), str(r + 1), font=font(13), fill=HDRTXT, anchor="mm")
    for i in range(N + 1):
        d.line([GX + i * CELL, TOP_HDR if i else TOP_HDR, GX + i * CELL, GB], fill=GRIDC)
        d.line([GX - RH, GY + i * CELL, GX + CELL * N, GY + i * CELL], fill=GRIDC)
    # sheet tab + status bar
    d.rectangle([WX0, TABS_Y, WX1, STATUS_Y], fill=(240, 240, 240))
    d.rectangle([WX0 + 70, TABS_Y, WX0 + 190, STATUS_Y - 2], fill="white")
    d.line([WX0 + 70, STATUS_Y - 3, WX0 + 190, STATUS_Y - 3], fill=GREEN, width=3)
    d.text((WX0 + 130, TABS_Y + 14), "Puppy", font=font(17, True), fill=GREEN, anchor="mm")
    d.rounded_rectangle([WX0, STATUS_Y, WX1, WY1], 14, fill=(243, 243, 243))
    d.rectangle([WX0, STATUS_Y, WX1, STATUS_Y + 14], fill=(243, 243, 243))
    return im

def box(c, r):
    x, y = GX + c * CELL, GY + r * CELL
    return [x, y, x + CELL, y + CELL]

def schedule():
    """Cells colored after each fill frame: row 1 one cell every 4 frames, then a steady ramp."""
    out, n = [], 0
    for i in range(N):                       # first row, slowly
        for _ in range(SLOW_STEP): out.append(n + (1 if _ == SLOW_STEP - 1 else 0) + 0)
        n += 1
    out = [min(i // SLOW_STEP + 1, N) for i in range(N * SLOW_STEP)]
    rest, frames = N * N - N, FILL_S * FPS
    for t in range(1, frames + 1):
        u = t / frames
        out.append(N + round(rest * (0.55 * u + 0.45 * u * u)))   # gentle speed-up
    return out

def overlay(img, n, finished, k_cur):
    d = ImageDraw.Draw(img)
    idx = max(0, min(n, N * N) - 1)
    r, c = divmod(idx, N)
    name = f"{col(c)}{r + 1}" if n else "A1"
    d.text((WX0 + 60, WY0 + 181), name, font=font(19), fill="black", anchor="mm")
    if n and not finished:
        d.text((WX0 + 160, WY0 + 181), f'=FILL("{NAMES[k_cur]}")', font=font(19), fill="black", anchor="lm")
        sx = WX0 + 150 + k_cur * 78
        d.rounded_rectangle([sx - 4, WY0 + 94, sx + 52, WY0 + 136], 8, outline=GREEN, width=4)
        x0, y0, x1, y1 = box(c, r)
        d.rectangle([x0, TOP_HDR + 20, x1, GY], fill=GREEN)
        d.rectangle([GX - 4, y0, GX, y1], fill=GREEN)
        d.rectangle([x0 - 2, y0 - 2, x1 + 2, y1 + 2], outline=GREEN, width=4)
        d.rectangle([x1 - 2, y1 - 2, x1 + 5, y1 + 5], fill=GREEN, outline="white")
    shown = N * N if finished else n
    d.text((WX0 + 20, STATUS_Y + 15), "Ready" if finished or not n else "Coloring…", font=font(17), fill=(70, 70, 70), anchor="lm")
    d.text((WX1 - 20, STATUS_Y + 15), f"Count: {shown:,} / 1,024", font=font(17), fill=(70, 70, 70), anchor="rm")
    # progress bar under the headline
    pct = shown / (N * N)
    d.rounded_rectangle([SAFE[0] + 120, 372, SAFE[2] - 120, 392], 10, fill=(55, 60, 66))
    d.rounded_rectangle([SAFE[0] + 120, 372, SAFE[0] + 120 + max(20, int((SAFE[2] - SAFE[0] - 240) * pct)), 392], 10,
                        fill=RED if finished else (76, 190, 120))

def render(out_video, preview_dir=None):
    ui = base_ui(); canvas = ui.copy(); cd = ImageDraw.Draw(canvas)
    img = draw(); sched = schedule()
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                           "-crf", "18", "-preset", "medium", out_video], stdin=subprocess.PIPE)
    frames_out = []
    def emit(f, tag=None):
        ff.stdin.write(f.tobytes())
        if preview_dir and tag: f.save(os.path.join(preview_dir, tag))
    for t in range(INTRO):
        f = canvas.copy(); overlay(f, 0, False, 0); emit(f, "p0_intro.png" if t == 10 else None)
    done = 0
    for t, n in enumerate(sched):
        while done < n:
            r, c = divmod(done, N); x0, y0, x1, y1 = box(c, r)
            cd.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=rgb[img[r][c]]); done += 1
        r, c = divmod(done - 1, N)
        f = canvas.copy(); overlay(f, done, False, img[r][c])
        emit(f, {60: "p1_row1.png", len(sched) // 2: "p2_half.png"}.get(t))
    # outro: blink twice, tongue tucks in and out
    outro = OUTRO_S * FPS
    for t in range(outro):
        s = t / FPS
        blink = any(a <= s < a + 0.15 for a in (1.0, 1.4, 3.2))
        tongue = not (2.0 <= s < 2.6)
        g = draw(blink, tongue)
        f = ui.copy(); d = ImageDraw.Draw(f)
        for r in range(N):
            for c in range(N):
                x0, y0, x1, y1 = box(c, r); d.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=rgb[g[r][c]])
        overlay(f, N * N, True, 0)
        emit(f, "p3_done.png" if t == 10 else None)
    ff.stdin.close(); ff.wait()
    return sched

# ---------------- audio (all synthesized, original) ----------------
SR = 44100
def tone(freq, length, vol, kind="sine", decay=6.0):
    t = np.arange(int(SR * length)) / SR
    s = np.sin(2 * np.pi * freq * t)
    w = {"sine": s, "tri": 2 / np.pi * np.arcsin(s), "square": 0.5 * np.sign(s) + 0.5 * s}[kind]
    return w * np.exp(-decay * t) * np.minimum(1, t * 400) * vol
def hz(n): return 440 * 2 ** ((n - 69) / 12)

def make_audio(sched, out_wav, sound="woof"):
    total = (INTRO + len(sched) + OUTRO_S * FPS) / FPS
    out = np.zeros(int(SR * total) + SR)
    def add(sig, at):
        i = int(at * SR); j = min(len(out), i + len(sig)); out[i:j] += sig[:j - i]
    fill_end = (INTRO + len(sched)) / FPS
    beat = 60 / 96                                   # relaxed 96 bpm
    chords = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
    bass = [36, 33, 29, 31]
    t, bar = 0.0, 0
    while t < fill_end:
        ch = chords[bar % 4]
        add(tone(hz(bass[bar % 4]), beat * 4, 0.10, "tri", 1.0), t)
        for k, p in enumerate([0, 1, 2, 1, 0, 2, 1, 2]):
            add(tone(hz(ch[p] + 12), 0.3, 0.03, "tri", 6), t + k * beat / 2)
        t += beat * 4; bar += 1
    fs, fe = int((fill_end - 0.6) * SR), int(fill_end * SR)
    out[fs:fe] *= np.linspace(1, 0, fe - fs); out[fe:] = 0
    prev = 0
    for f, n in enumerate(sched):
        if n > prev:
            prog = n / (N * N)
            vol = 0.22 if n <= N else 0.08
            add(tone(1200 + 1200 * prog, 0.03, vol, "sine", 140), (INTRO + f) / FPS)
        prev = n
    for k, n in enumerate([72, 76, 79, 84]):
        add(tone(hz(n), 0.6, 0.12, "tri", 4), fill_end + k * 0.1)
    for n in (60, 64, 67, 72):
        add(tone(hz(n), 3.0, 0.05, "sine", 1.0), fill_end + 0.45)
    end = fill_end + 1.7
    def glide(f0, f1, f2, length, vol, harm=0.3, at=end):
        t = np.arange(int(SR * length)) / SR; u = t / length
        f = f0 + (f1 - f0) * np.sin(np.pi * np.minimum(u, .5)) + (f2 - f1) * np.maximum(0, u - .5) * 2
        ph = 2 * np.pi * np.cumsum(f) / SR
        add((np.sin(ph) + harm * np.sin(2 * ph) + harm / 2 * np.sin(3 * ph)) * np.sin(np.pi * u) ** .7 * vol, at)
    if sound == "woof":                              # two little "woof" blips
        for k, at in enumerate((1.6, 1.85)):
            add(tone(hz(57 - k * 2), 0.18, 0.12, "square", 12), fill_end + at)
    elif sound == "meow":                            # rising then falling glide
        glide(520, 900, 400, 0.45, 0.12)
    elif sound == "squeak":                          # panda: three soft high chirps
        for k in range(3): glide(1100, 1500, 1200, 0.09, 0.08, 0.1, end + k * 0.14)
    elif sound == "yip":                             # fox: two quick yips
        for k in range(2): glide(700, 1300, 900, 0.12, 0.11, 0.4, end + k * 0.2)
    elif sound == "trumpet":                         # elephant: brassy rising toot
        glide(220, 520, 440, 0.7, 0.10, 0.9)
    elif sound == "grunt":                           # koala: two soft low grunts
        for k in range(2): glide(160, 210, 150, 0.22, 0.14, 0.8, end + k * 0.3)
    elif sound == "hoot":                            # owl: "hoo-hoo"
        for k in range(2): glide(380, 420, 330, 0.3, 0.12, 0.1, end + k * 0.4)
    elif sound == "moo":                             # cow: long low glide
        glide(140, 190, 120, 0.9, 0.14, 0.9)
    elif sound == "roar":                            # tiger: short growl with noise
        t = np.arange(int(SR * 0.6)) / SR
        rnd = np.random.default_rng(3).uniform(-1, 1, len(t))
        f = 110 + 60 * np.sin(np.pi * t / 0.6)
        ph = 2 * np.pi * np.cumsum(f) / SR
        env = np.sin(np.pi * t / 0.6) ** 0.6
        add((np.sign(np.sin(ph)) * 0.5 + 0.5 * rnd * np.abs(np.sin(ph))) * env * 0.12, end)
    out = out[:int(SR * total)]
    out = out / np.abs(out).max() * 0.85
    pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

if __name__ == "__main__":
    args = sys.argv[1:]
    prev_dir = None
    if "--preview" in args:
        i = args.index("--preview"); prev_dir = args[i + 1]; del args[i:i + 2]
        os.makedirs(prev_dir, exist_ok=True)
    out = args[0] if args else "puppy_excel_vertical.mp4"
    tmp = tempfile.mkdtemp()
    sched = render(os.path.join(tmp, "v.mp4"), prev_dir)
    make_audio(sched, os.path.join(tmp, "a.wav"))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(tmp, "v.mp4"), "-i", os.path.join(tmp, "a.wav"),
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
