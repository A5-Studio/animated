"""Render a vertical (1080x1920) video of an Excel-like sheet being colored
cell by cell from A1 until the 64x64 mouse "Pip" appears, then Pip waves."""
import math, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from make_mouse import draw, PALETTE, FRAMES, N
from openpyxl.utils import get_column_letter

W, H, FPS = 1080, 1920, 30
F = "/usr/share/fonts/truetype/dejavu/"
def font(sz, bold=False):
    return ImageFont.truetype(F + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), sz)

GREEN, DKGREEN = (33, 115, 70), (24, 90, 54)
GRIDC, HDR, HDRTXT = (218, 220, 224), (243, 243, 243), (90, 90, 90)
rgb = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in PALETTE.items()}

CELL, RH = 16, 40                       # cell size, row-header width
GX = (W - (RH + CELL * N)) // 2 + RH    # grid left
TOP_HDR = 470                           # column header y
GY = TOP_HDR + 24                       # grid top
GB = GY + CELL * N

def base_ui():
    im = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(im)
    # caption area
    d.rectangle([0, 0, W, 200], fill=(20, 24, 28))
    d.text((W // 2, 78), "Pixel art in Excel", font=font(64, True), fill="white", anchor="mm")
    d.text((W // 2, 150), "4,096 cells · colored one by one from A1", font=font(34), fill=(170, 220, 190), anchor="mm")
    # title bar
    d.rectangle([0, 200, W, 260], fill=GREEN)
    d.text((24, 230), "AutoSave  ●", font=font(22), fill="white", anchor="lm")
    d.text((W // 2, 230), "pip_mouse.xlsx - Excel", font=font(26, True), fill="white", anchor="mm")
    d.text((W - 24, 230), "—  ☐  ✕", font=font(24), fill="white", anchor="rm")
    # ribbon tabs
    d.rectangle([0, 260, W, 305], fill=DKGREEN)
    x = 24
    for i, t in enumerate(["File", "Home", "Insert", "Draw", "Page Layout", "Formulas", "Data"]):
        f = font(22, i == 1)
        if i == 1:
            w = d.textlength(t, font=f)
            d.rectangle([x - 10, 266, x + w + 10, 305], fill=(245, 245, 245))
            d.text((x, 284), t, font=f, fill=GREEN, anchor="lm")
        else:
            d.text((x, 284), t, font=f, fill="white", anchor="lm")
        x += d.textlength(t, font=f) + 32
    # ribbon body
    d.rectangle([0, 305, W, 410], fill=(245, 245, 245))
    d.line([0, 410, W, 410], fill=GRIDC, width=2)
    groups = [("Clipboard", 20, 190), ("Font", 200, 560), ("Alignment", 570, 800), ("Styles", 810, 1060)]
    for name, a, b in groups:
        d.text(((a + b) // 2, 395), name, font=font(16), fill=(110, 110, 110), anchor="mm")
        d.line([b + 4, 315, b + 4, 400], fill=GRIDC)
    d.rounded_rectangle([40, 318, 100, 378], 6, fill="white", outline=GRIDC)
    d.rounded_rectangle([56, 328, 84, 370], 3, outline=(80, 80, 80), width=3)
    d.rectangle([64, 323, 76, 333], fill=(80, 80, 80))
    d.text((140, 348), "Paste", font=font(18), fill=(60, 60, 60), anchor="mm")
    d.rounded_rectangle([210, 318, 380, 346], 3, fill="white", outline=GRIDC)
    d.text((218, 332), "Calibri", font=font(17), fill="black", anchor="lm")
    d.rounded_rectangle([386, 318, 440, 346], 3, fill="white", outline=GRIDC)
    d.text((413, 332), "11", font=font(17), fill="black", anchor="mm")
    for i, t in enumerate(["B", "I", "U"]):
        d.text((228 + i * 40, 365), t, font=font(22, True), fill=(60, 60, 60), anchor="mm")
    for i in range(3):
        y = 330 + i * 12
        d.line([600, y, 660 - i * 12, y], fill=(90, 90, 90), width=3)
    d.rounded_rectangle([830, 322, 1040, 376], 4, fill="white", outline=GRIDC)
    d.text((935, 349), "Conditional Formatting", font=font(15), fill=(60, 60, 60), anchor="mm")
    # formula bar
    d.rectangle([0, 418, W, 460], fill="white")
    d.rectangle([10, 422, 130, 456], outline=GRIDC)
    d.text((146, 439), "✕  ✓   fx", font=font(19), fill=(110, 110, 110), anchor="lm")
    d.line([0, 464, W, 464], fill=GRIDC)
    # column headers
    d.rectangle([GX - RH, TOP_HDR, GX + CELL * N, GY], fill=HDR)
    for c in range(N):
        x = GX + c * CELL
        d.text((x + CELL // 2, TOP_HDR + 12), get_column_letter(c + 1), font=font(9 if c >= 26 else 11), fill=HDRTXT, anchor="mm")
        d.line([x, TOP_HDR, x, GY], fill=GRIDC)
    # row headers
    d.rectangle([GX - RH, GY, GX, GB], fill=HDR)
    for r in range(N):
        y = GY + r * CELL
        d.text((GX - RH // 2, y + CELL // 2), str(r + 1), font=font(10), fill=HDRTXT, anchor="mm")
        d.line([GX - RH, y, GX, y], fill=GRIDC)
    d.polygon([(GX - 6, GY - 4), (GX - 6, GY - 18), (GX - 20, GY - 4)], fill=(190, 190, 190))
    # empty grid
    for i in range(N + 1):
        d.line([GX + i * CELL, GY, GX + i * CELL, GB], fill=GRIDC)
        d.line([GX, GY + i * CELL, GX + CELL * N, GY + i * CELL], fill=GRIDC)
    # sheet tabs + status bar
    ty = GB + 14
    d.rectangle([0, ty, W, ty + 46], fill=(240, 240, 240))
    d.text((24, ty + 23), "◀  ▶", font=font(18), fill=(120, 120, 120), anchor="lm")
    d.rectangle([110, ty, 240, ty + 42], fill="white")
    d.line([110, ty + 42, 240, ty + 42], fill=GREEN, width=4)
    d.text((175, ty + 21), "Player", font=font(20, True), fill=GREEN, anchor="mm")
    for i in range(1, 6):
        d.text((260 + (i - 1) * 64 + 24, ty + 21), f"F{i}", font=font(19), fill=(90, 90, 90), anchor="mm")
    d.text((620, ty + 21), "…   ⊕", font=font(20), fill=(90, 90, 90), anchor="lm")
    sy = ty + 46
    d.rectangle([0, sy, W, sy + 40], fill=(243, 243, 243))
    return im

def cell_box(c, r):
    x, y = GX + c * CELL, GY + r * CELL
    return [x, y, x + CELL, y + CELL]

def count_at(t, total_frames):
    """Cells filled after frame t: slow start (1/frame), then speeding up.
    Longer videos color the whole first row (64 cells) one at a time."""
    slow = 64 if total_frames >= 20 * FPS else 40
    if t < slow:
        return t + 1
    u = (t - slow) / (total_frames - slow)
    return min(N * N, slow + 1 + round((N * N - slow - 1) * (u ** 1.35)))

def main(out, fill_seconds=15):
    ui = base_ui()
    target = draw(0)
    canvas = ui.copy()
    cd = ImageDraw.Draw(canvas)
    FILL_FRAMES = fill_seconds * FPS
    HOLD = 4 * FPS
    status_y = GB + 14 + 46 + 20
    ffm = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264",
                            "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
                            "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    done = 0

    def overlay(img, idx, k, finished, frame_grid=None):
        d = ImageDraw.Draw(img)
        r, c = divmod(min(idx, N * N - 1), N)
        name = f"{get_column_letter(c + 1)}{r + 1}"
        d.text((70, 439), name, font=font(20), fill="black", anchor="mm")
        hexc = "#" + PALETTE[k]
        d.text((230, 439), f'=FILL("{hexc}")', font=font(20), fill="black", anchor="lm")
        # fill-color bucket in ribbon showing current color
        d.text((493, 336), "A", font=font(20, True), fill=(60, 60, 60), anchor="mm")
        d.rectangle([476, 366, 512, 374], fill=rgb[k])
        # header highlight
        if not finished:
            x0, y0, x1, y1 = cell_box(c, r)
            d.rectangle([x0, TOP_HDR + 20, x1, GY], fill=GREEN)
            d.rectangle([GX - 4, y0, GX, y1], fill=GREEN)
            d.rectangle([x0 - 2, y0 - 2, x1 + 2, y1 + 2], outline=GREEN, width=3)
            d.rectangle([x1 - 1, y1 - 1, x1 + 4, y1 + 4], fill=GREEN, outline="white")
        # status bar
        n = idx + 1 if not finished else N * N
        msg = "Ready" if finished else "Coloring…"
        d.text((24, status_y), msg, font=font(19), fill=(60, 60, 60), anchor="lm")
        d.text((W - 24, status_y), f"Count: {n:,} / 4,096      ─────●───  100%", font=font(19), fill=(60, 60, 60), anchor="rm")
        # bottom caption + progress bar
        by = status_y + 50
        d.rectangle([0, by - 20, W, H], fill=(20, 24, 28))
        pct = n / (N * N)
        d.rounded_rectangle([80, by + 40, W - 80, by + 72], 16, fill=(55, 60, 66))
        d.rounded_rectangle([80, by + 40, 80 + max(32, int((W - 160) * pct)), by + 72], 16, fill=(76, 190, 120))
        d.text((W // 2, by + 120), f"{int(pct * 100)}%  ·  cell {name}" if not finished else "Meet Pip!",
               font=font(44, True), fill="white", anchor="mm")
        d.text((W // 2, by + 185), "Made with 64 × 64 Excel cells", font=font(28), fill=(170, 220, 190), anchor="mm")

    # intro: 1s empty sheet
    for t in range(FPS):
        f = canvas.copy(); overlay(f, 0, 0, False); ffm.stdin.write(f.tobytes())
    for t in range(FILL_FRAMES):
        n = count_at(t, FILL_FRAMES)
        while done < n:
            r, c = divmod(done, N)
            x0, y0, x1, y1 = cell_box(c, r)
            cd.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=rgb[target[r][c]])
            done += 1
        f = canvas.copy()
        r, c = divmod(done - 1, N)
        overlay(f, done - 1, target[r][c], False)
        ffm.stdin.write(f.tobytes())
    # outro: Pip waves (cycle the 8 frames, no gridline gaps)
    grids = [draw(i) for i in range(FRAMES)]
    for t in range(HOLD):
        g = grids[(t // 4) % FRAMES] if t >= FPS // 2 else target
        f = ui.copy(); d = ImageDraw.Draw(f)
        for r in range(N):
            for c in range(N):
                x0, y0, x1, y1 = cell_box(c, r)
                d.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=rgb[g[r][c]])
        overlay(f, N * N - 1, g[N - 1][N - 1], True)
        ffm.stdin.write(f.tobytes())
    ffm.stdin.close(); ffm.wait()

if __name__ == "__main__":
    # usage: python3 make_video.py [out.mp4] [fill_seconds]
    main(sys.argv[1] if len(sys.argv) > 1 else "pip_excel_vertical.mp4",
         int(sys.argv[2]) if len(sys.argv) > 2 else 15)
