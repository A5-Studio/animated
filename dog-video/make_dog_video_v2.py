"""Puppy video with the same Excel-like UI as the mouse video (pip_excel_vertical),
fitted inside the Shorts/Reels/TikTok safe area. Colors are shown as hex codes.
usage: python3 make_dog_video_v2.py [--subject dog|cat] [out.mp4] [--preview DIR]"""
import os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont
from subjects import pick
SUBJ = pick(); ART = SUBJ["mod"]
draw, PALETTE, N = ART.draw, ART.PALETTE, ART.N
from make_dog_video import schedule, make_audio, col, INTRO, OUTRO_S, FPS, W, H, SAFE

F = "/usr/share/fonts/truetype/dejavu/"
def font(sz, bold=False): return ImageFont.truetype(F + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), sz)

GREEN, DKGREEN = (33, 115, 70), (24, 90, 54)
GRIDC, HDR, HDRTXT = (218, 220, 224), (243, 243, 243), (90, 90, 90)
DARK = (20, 24, 28)
rgb = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in PALETTE.items()}

X0, X1 = SAFE[0], SAFE[2]
Y_TITLE, Y_TABS, Y_RIB, Y_FX = 350, 394, 430, 510
CELL, RH = 22, 40
TOP_HDR = 548; GY = TOP_HDR + 22; GB = GY + CELL * N
GX = X0 + RH
VIS_COLS = (X1 - GX) // CELL                      # 39 visible columns, art uses A..AF
Y_SHEETS = GB + 2; Y_STATUS = Y_SHEETS + 34; Y_CAP = Y_STATUS + 30
assert Y_CAP + 140 <= SAFE[3], Y_CAP

def base_ui():
    im = Image.new("RGB", (W, H), DARK); d = ImageDraw.Draw(im)
    d.text((W // 2, 272), "Pixel art in Excel", font=font(52, True), fill="white", anchor="mm")
    d.text((W // 2, 326), "1,024 cells · colored one by one from A1", font=font(28), fill=(170, 220, 190), anchor="mm")
    # title bar
    d.rectangle([X0, Y_TITLE, X1, Y_TABS], fill=GREEN)
    d.text((X0 + 18, Y_TITLE + 22), "AutoSave  ●", font=font(18), fill="white", anchor="lm")
    d.text(((X0 + X1) // 2, Y_TITLE + 22), SUBJ["file"] + " - Excel", font=font(22, True), fill="white", anchor="mm")
    d.text((X1 - 18, Y_TITLE + 22), "—  ☐  ✕", font=font(20), fill="white", anchor="rm")
    # ribbon tabs
    d.rectangle([X0, Y_TABS, X1, Y_RIB], fill=DKGREEN)
    x = X0 + 18
    for i, t in enumerate(["File", "Home", "Insert", "Draw", "Page Layout", "Formulas", "Data"]):
        f = font(18, i == 1)
        if i == 1:
            w = d.textlength(t, font=f); d.rectangle([x - 8, Y_TABS + 5, x + w + 8, Y_RIB], fill=(245, 245, 245))
        d.text((x, Y_TABS + 19), t, font=f, fill=GREEN if i == 1 else "white", anchor="lm")
        x += d.textlength(t, font=f) + 26
    # ribbon body
    d.rectangle([X0, Y_RIB, X1, Y_FX], fill=(245, 245, 245))
    d.line([X0, Y_FX, X1, Y_FX], fill=GRIDC, width=2)
    for name, a, b in [("Clipboard", X0 + 10, X0 + 150), ("Font", X0 + 160, X0 + 470),
                       ("Alignment", X0 + 480, X0 + 650), ("Styles", X0 + 660, X1 - 10)]:
        d.text(((a + b) // 2, Y_FX - 12), name, font=font(14), fill=(110, 110, 110), anchor="mm")
        if b < X1 - 10: d.line([b + 4, Y_RIB + 8, b + 4, Y_FX - 6], fill=GRIDC)
    d.rounded_rectangle([X0 + 30, Y_RIB + 10, X0 + 70, Y_RIB + 54], 4, fill="white", outline=GRIDC)
    d.rounded_rectangle([X0 + 40, Y_RIB + 16, X0 + 60, Y_RIB + 48], 2, outline=(80, 80, 80), width=2)
    d.rectangle([X0 + 45, Y_RIB + 12, X0 + 55, Y_RIB + 19], fill=(80, 80, 80))
    d.text((X0 + 110, Y_RIB + 32), "Paste", font=font(16), fill=(60, 60, 60), anchor="mm")
    d.rounded_rectangle([X0 + 170, Y_RIB + 8, X0 + 310, Y_RIB + 32], 3, fill="white", outline=GRIDC)
    d.text((X0 + 177, Y_RIB + 20), "Calibri", font=font(15), fill="black", anchor="lm")
    d.rounded_rectangle([X0 + 316, Y_RIB + 8, X0 + 360, Y_RIB + 32], 3, fill="white", outline=GRIDC)
    d.text((X0 + 338, Y_RIB + 20), "11", font=font(15), fill="black", anchor="mm")
    for i, t in enumerate(["B", "I", "U"]):
        d.text((X0 + 186 + i * 34, Y_RIB + 50), t, font=font(19, True), fill=(60, 60, 60), anchor="mm")
    for i in range(3):
        y = Y_RIB + 16 + i * 11
        d.line([X0 + 520, y, X0 + 575 - i * 11, y], fill=(90, 90, 90), width=3)
    d.rounded_rectangle([X0 + 675, Y_RIB + 12, X1 - 20, Y_RIB + 52], 4, fill="white", outline=GRIDC)
    d.text(((X0 + 675 + X1 - 20) // 2, Y_RIB + 32), "Conditional Formatting", font=font(13), fill=(60, 60, 60), anchor="mm")
    # formula bar
    d.rectangle([X0, Y_FX + 2, X1, TOP_HDR - 2], fill="white")
    d.rectangle([X0 + 8, Y_FX + 6, X0 + 108, Y_FX + 36], outline=GRIDC)
    d.text((X0 + 122, Y_FX + 21), "✕  ✓   fx", font=font(17), fill=(110, 110, 110), anchor="lm")
    d.line([X0, TOP_HDR - 1, X1, TOP_HDR - 1], fill=GRIDC)
    # headers + grid (white sheet area)
    d.rectangle([X0, TOP_HDR, X1, GB], fill="white")
    d.rectangle([X0, TOP_HDR, X1, GY], fill=HDR)
    d.rectangle([X0, GY, GX, GB], fill=HDR)
    for c in range(VIS_COLS):
        d.text((GX + c * CELL + CELL // 2, TOP_HDR + 11), col(c), font=font(10 if c >= 26 else 12), fill=HDRTXT, anchor="mm")
    for r in range(N):
        d.text((X0 + RH // 2, GY + r * CELL + CELL // 2), str(r + 1), font=font(12), fill=HDRTXT, anchor="mm")
    for i in range(VIS_COLS + 1):
        d.line([GX + i * CELL, TOP_HDR, GX + i * CELL, GB], fill=GRIDC)
    for i in range(N + 1):
        d.line([X0, GY + i * CELL, GX + VIS_COLS * CELL, GY + i * CELL], fill=GRIDC)
    d.polygon([(GX - 5, GY - 3), (GX - 5, GY - 15), (GX - 17, GY - 3)], fill=(190, 190, 190))
    # sheet tabs
    d.rectangle([X0, Y_SHEETS, X1, Y_STATUS], fill=(240, 240, 240))
    d.text((X0 + 18, Y_SHEETS + 17), "◀  ▶", font=font(16), fill=(120, 120, 120), anchor="lm")
    d.rectangle([X0 + 90, Y_SHEETS, X0 + 200, Y_STATUS - 2], fill="white")
    d.line([X0 + 90, Y_STATUS - 3, X0 + 200, Y_STATUS - 3], fill=GREEN, width=3)
    d.text((X0 + 145, Y_SHEETS + 16), SUBJ["tab"], font=font(17, True), fill=GREEN, anchor="mm")
    d.text((X0 + 226, Y_SHEETS + 16), "Sheet2    ⊕", font=font(16), fill=(90, 90, 90), anchor="lm")
    d.rectangle([X0, Y_STATUS, X1, Y_CAP], fill=(243, 243, 243))
    return im

def box(c, r):
    x, y = GX + c * CELL, GY + r * CELL
    return [x, y, x + CELL, y + CELL]

def overlay(img, n, finished, k):
    d = ImageDraw.Draw(img)
    idx = max(0, min(n, N * N) - 1); r, c = divmod(idx, N)
    name = f"{col(c)}{r + 1}" if n else "A1"
    d.text((X0 + 58, Y_FX + 21), name, font=font(17), fill="black", anchor="mm")
    hexc = "#" + PALETTE[k]
    if n:
        d.text((X0 + 215, Y_FX + 21), f'=FILL("{hexc}")', font=font(17), fill="black", anchor="lm")
    # fill-color "A" with current color bar (Font group)
    d.text((X0 + 420, Y_RIB + 22), "A", font=font(19, True), fill=(60, 60, 60), anchor="mm")
    d.rectangle([X0 + 405, Y_RIB + 36, X0 + 435, Y_RIB + 43], fill=rgb[k] if n else (255, 255, 255), outline=(160, 160, 160))
    if n and not finished:
        x0, y0, x1, y1 = box(c, r)
        d.rectangle([x0, TOP_HDR + 18, x1, GY], fill=GREEN)
        d.rectangle([GX - 4, y0, GX, y1], fill=GREEN)
        d.rectangle([x0 - 2, y0 - 2, x1 + 2, y1 + 2], outline=GREEN, width=3)
        d.rectangle([x1 - 2, y1 - 2, x1 + 4, y1 + 4], fill=GREEN, outline="white")
    shown = N * N if finished else n
    d.text((X0 + 18, Y_STATUS + 15), "Coloring…" if n and not finished else "Ready", font=font(16), fill=(60, 60, 60), anchor="lm")
    d.text((X1 - 18, Y_STATUS + 15), f"Count: {shown:,} / 1,024     ───●───  100%", font=font(16), fill=(60, 60, 60), anchor="rm")
    # bottom caption (inside safe area)
    pct = shown / (N * N)
    d.rounded_rectangle([X0 + 60, Y_CAP + 20, X1 - 60, Y_CAP + 46], 13, fill=(55, 60, 66))
    d.rounded_rectangle([X0 + 60, Y_CAP + 20, X0 + 60 + max(26, int((X1 - X0 - 120) * pct)), Y_CAP + 46], 13, fill=(76, 190, 120))
    d.text((W // 2, Y_CAP + 84), SUBJ["meet"] if finished else f"{int(pct * 100)}%  ·  cell {name}",
           font=font(40, True), fill="white", anchor="mm")
    d.text((W // 2, Y_CAP + 124), "Made with 32 × 32 Excel cells", font=font(24), fill=(170, 220, 190), anchor="mm")

def render(out_video, preview_dir=None):
    ui = base_ui(); canvas = ui.copy(); cd = ImageDraw.Draw(canvas)
    img = draw(); sched = schedule()
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p",
                           "-crf", "18", "-preset", "medium", out_video], stdin=subprocess.PIPE)
    def emit(f, tag=None):
        ff.stdin.write(f.tobytes())
        if preview_dir and tag: f.save(os.path.join(preview_dir, tag))
    for t in range(INTRO):
        f = canvas.copy(); overlay(f, 0, False, 0); emit(f, SUBJ["prefix"] + "v2_p0_intro.png" if t == 10 else None)
    done = 0
    for t, n in enumerate(sched):
        while done < n:
            r, c = divmod(done, N); x0, y0, x1, y1 = box(c, r)
            cd.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=rgb[img[r][c]]); done += 1
        r, c = divmod(done - 1, N)
        f = canvas.copy(); overlay(f, done, False, img[r][c])
        emit(f, {60: SUBJ["prefix"] + "v2_p1_row1.png", len(sched) * 2 // 3: SUBJ["prefix"] + "v2_p2_mid.png"}.get(t))
    for t in range(OUTRO_S * FPS):
        s = t / FPS
        g = SUBJ["outro"](ART, s, any(a <= s < a + 0.15 for a in (1.0, 1.4, 3.2)))
        f = ui.copy(); d = ImageDraw.Draw(f)
        for r in range(N):
            for c in range(N):
                x0, y0, x1, y1 = box(c, r); d.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=rgb[g[r][c]])
        overlay(f, N * N, True, g[N - 1][N - 1])
        emit(f, SUBJ["prefix"] + "v2_p3_done.png" if t == 10 else None)
    ff.stdin.close(); ff.wait()
    return sched

if __name__ == "__main__":
    args = sys.argv[1:]; prev = None
    if "--preview" in args:
        i = args.index("--preview"); prev = args[i + 1]; del args[i:i + 2]; os.makedirs(prev, exist_ok=True)
    out = args[0] if args else os.path.join(SUBJ["out_dir"], SUBJ["video"])
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    tmp = tempfile.mkdtemp()
    sched = render(os.path.join(tmp, "v.mp4"), prev)
    make_audio(sched, os.path.join(tmp, "a.wav"), SUBJ["sound"])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(tmp, "v.mp4"), "-i", os.path.join(tmp, "a.wav"),
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
