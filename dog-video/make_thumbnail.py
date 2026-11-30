"""Thumbnails for the puppy video: 1280x720 (YouTube) and 1080x1920 (Shorts cover,
text kept inside the safe area). Uses the channel's logo C colors."""
from PIL import Image, ImageDraw, ImageFont
import os
from subjects import pick
SUBJ = pick(); ART = SUBJ["mod"]
draw, PALETTE, N = ART.draw, ART.PALETTE, ART.N
from make_dog_video import col

F = "/usr/share/fonts/truetype/dejavu/"
def font(sz, bold=True): return ImageFont.truetype(F + ("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"), sz)
YEL, YEL_LINE, RED, TEAL, DARK, GREEN = (244, 211, 94), (232, 198, 80), (231, 76, 92), (42, 157, 143), (40, 34, 20), (33, 115, 70)
NCOLORS = len({v for row in draw() for v in row})   # colors actually used in the picture
rgb = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in PALETTE.items()}

def background(w, h):
    im = Image.new("RGB", (w, h), YEL); d = ImageDraw.Draw(im)
    for x in range(0, w, 40): d.line([x, 0, x, h], fill=YEL_LINE, width=2)
    for y in range(0, h, 40): d.line([0, y, w, y], fill=YEL_LINE, width=2)
    return im, d

def sheet_card(im, x0, y0, cell):
    """White spreadsheet card: green title strip, formula bar, headers, finished puppy."""
    d = ImageDraw.Draw(im); g = draw()
    hdr, rh, top, fx = int(cell * 1.1), int(cell * 1.7), int(cell * 1.9), int(cell * 1.9)
    w, h = rh + N * cell, top + fx + hdr + N * cell
    d.rounded_rectangle([x0 + 14, y0 + 18, x0 + w + 14 + 16, y0 + h + 18 + 16], 22, fill=(200, 165, 60))
    d.rounded_rectangle([x0 - 8, y0 - 8, x0 + w + 8, y0 + h + 8], 22, fill="white")
    d.rounded_rectangle([x0 - 8, y0 - 8, x0 + w + 8, y0 + top], 22, fill=GREEN)
    d.rectangle([x0 - 8, y0 + top - 14, x0 + w + 8, y0 + top], fill=GREEN)
    d.text((x0 + w // 2, y0 + top // 2 - 4), SUBJ["file"], font=font(int(cell * 1.05)), fill="white", anchor="mm")
    fy = y0 + top
    sc, sr = SUBJ["sel"]; sel_hex = "#" + PALETTE[g[sr][sc]]
    d.text((x0 + 10, fy + fx // 2), f"{col(sc)}{sr + 1}", font=font(int(cell * 0.85), False), fill="black", anchor="lm")
    d.text((x0 + rh + cell * 4, fy + fx // 2), f'=FILL("{sel_hex}")', font=font(int(cell * 0.85), False), fill="black", anchor="lm")
    d.line([x0, fy + fx - 1, x0 + w, fy + fx - 1], fill=(218, 220, 224), width=2)
    gy, gx = fy + fx + hdr, x0 + rh
    d.rectangle([x0, fy + fx, x0 + w, gy], fill=(243, 243, 243)); d.rectangle([x0, gy, gx, gy + N * cell], fill=(243, 243, 243))
    for c in range(N):
        d.text((gx + c * cell + cell / 2, fy + fx + hdr / 2), col(c), font=font(max(8, int(cell * (0.45 if c >= 26 else 0.55))), False), fill=(110, 110, 110), anchor="mm")
    for r in range(N):
        d.text((x0 + rh / 2, gy + r * cell + cell / 2), str(r + 1), font=font(max(8, int(cell * 0.5)), False), fill=(110, 110, 110), anchor="mm")
    for r in range(N):
        for c in range(N):
            d.rectangle([gx + c * cell, gy + r * cell, gx + (c + 1) * cell, gy + (r + 1) * cell], fill=rgb[g[r][c]])
    for i in range(N + 1):
        d.line([gx + i * cell, gy, gx + i * cell, gy + N * cell], fill=(170, 200, 225), width=1)
        d.line([gx, gy + i * cell, gx + N * cell, gy + i * cell], fill=(170, 200, 225), width=1)
    # active cell on the tongue with fill handle
    sx, sy = gx + sc * cell, gy + sr * cell
    d.rectangle([sx - 3, sy - 3, sx + cell + 3, sy + cell + 3], outline=GREEN, width=max(3, cell // 5))
    d.rectangle([sx + cell - 3, sy + cell - 3, sx + cell + 7, sy + cell + 7], fill=GREEN, outline="white", width=2)
    return w, h

def pill(d, x, y, text, size, bg, fg, anchor="l"):
    f = font(size); tw = d.textlength(text, font=f); pad = size * 0.45
    x0 = x if anchor == "l" else x - tw / 2 - pad
    d.rounded_rectangle([x0, y, x0 + tw + 2 * pad, y + size * 1.55], size * 0.4, fill=bg)
    d.text((x0 + pad, y + size * 0.78), text, font=f, fill=fg, anchor="lm")

def outlined(d, xy, text, f, fill, stroke=8, anchor="lm"):
    d.text(xy, text, font=f, fill=fill, anchor=anchor, stroke_width=stroke, stroke_fill="white")

def landscape():
    im, d = background(1280, 720)
    sheet_card(im, 60, 56, 17)
    tx = 720
    pill(d, tx, 70, "EXCEL AN ART", 30, DARK, YEL)
    w1, w2 = SUBJ["title"].split()
    size = 118
    while max(font(size).getlength(w) for w in (w1, w2)) > 1280 - 40 - tx: size -= 4
    outlined(d, (tx - 4, 220), w1, font(size), DARK)
    outlined(d, (tx - 4, 340), w2, font(size), RED)
    outlined(d, (tx, 445), "made in Excel", font(52), DARK, 6)
    pill(d, tx, 510, "1,024 cells", 44, TEAL, "white")
    pill(d, tx, 600, f"{NCOLORS} colors", 36, "white", DARK)
    im.save(os.path.join(SUBJ["out_dir"], SUBJ["prefix"] + "thumbnail_youtube_1280x720.png"))

def portrait():
    im, d = background(1080, 1920)
    SAFE = (60, 240, 960, 1480)
    pill(d, 540, 262, "EXCEL AN ART", 34, DARK, YEL, anchor="c")
    size = 118
    while font(size).getlength(SUBJ["title"]) + 20 > SAFE[2] - SAFE[0] - 20: size -= 2
    outlined(d, (540, 410), SUBJ["title"], font(size), RED, 10, "mm")
    outlined(d, (540, 510), "made in Excel", font(62), DARK, 7, "mm")
    cell = 20; w = int(cell * 1.7) + N * cell
    _, h = sheet_card(im, (1080 - w) // 2, 590, cell)
    assert 590 + h + 8 < 1380, 590 + h
    pill(d, 540, 1392, f"1,024 cells · {NCOLORS} colors", 44, TEAL, "white", anchor="c")
    im.save(os.path.join(SUBJ["out_dir"], SUBJ["prefix"] + "thumbnail_shorts_1080x1920.png"))
    return SAFE

if __name__ == "__main__":
    os.makedirs(SUBJ["out_dir"], exist_ok=True)
    landscape(); portrait()
