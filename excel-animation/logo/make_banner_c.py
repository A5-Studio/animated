"""2560x1440 YouTube banner matching logo C (pixel heart card). Key content stays
in the 1546x423 center safe area that shows on every device.
usage: python3 make_banner_c.py ["Channel Name"]"""
import sys, random
from PIL import Image, ImageDraw, ImageFont
from make_logo import TEAL, YEL, BG, PIP, COL, FONT

W, H = 2560, 1440
SX0, SY0, SX1, SY1 = (W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
RED, SHADOW, DARK = (231, 76, 92), (200, 165, 60), (40, 34, 20)
HEART = [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."]

def heart_card(d, x0, y0, tile):
    """Same design as logo C, scaled to a tile of `tile` px."""
    k = tile / 440
    d.rounded_rectangle([x0 + 14 * k, y0 + 18 * k, x0 + tile + 14 * k, y0 + tile + 18 * k], 40 * k, fill=SHADOW)
    d.rounded_rectangle([x0, y0, x0 + tile, y0 + tile], 40 * k, fill="white")
    d.rounded_rectangle([x0, y0, x0 + tile, y0 + 70 * k], 40 * k, fill=TEAL)
    d.rectangle([x0, y0 + 40 * k, x0 + tile, y0 + 70 * k], fill=TEAL)
    cell = 44 * k; hx, hy = x0 + (tile - 7 * cell) / 2, y0 + 110 * k
    for r, row in enumerate(HEART):
        for c, ch in enumerate(row):
            if ch == "1":
                d.rectangle([hx + c * cell, hy + r * cell, hx + (c + 1) * cell, hy + (r + 1) * cell], fill=RED)
    for i in range(8): d.line([hx + i * cell, hy, hx + i * cell, hy + 6 * cell], fill=(225, 225, 225), width=2)
    for i in range(7): d.line([hx, hy + i * cell, hx + 7 * cell, hy + i * cell], fill=(225, 225, 225), width=2)
    w = max(4, round(6 * k))
    d.rectangle([hx + 3 * cell - 3, hy + 5 * cell - 3, hx + 4 * cell + 3, hy + 6 * cell + 3], outline=TEAL, width=w)
    d.rectangle([hx + 4 * cell - 6 * k, hy + 6 * cell - 6 * k, hx + 4 * cell + 10 * k, hy + 6 * cell + 10 * k], fill=TEAL)

def main(title=None):
    im = Image.new("RGB", (W, H), YEL); d = ImageDraw.Draw(im)
    g = 40
    for x in range(0, W, g): d.line([x, 0, x, H], fill=(232, 198, 80), width=2)
    for y in range(0, H, g): d.line([0, y, W, y], fill=(232, 198, 80), width=2)
    rnd = random.Random(11)
    for _ in range(150):
        x, y = rnd.randrange(W // g) * g, rnd.randrange(H // g) * g
        if SX0 - 60 < x < SX1 + 380 and SY0 - 60 < y < SY1 + 60: continue
        c = rnd.choice([RED, TEAL, "white", (232, 198, 80), (232, 198, 80)])
        d.rectangle([x + 2, y + 2, x + g - 1, y + g - 1], fill=c)

    tile = 360
    cx, cy = SX0 + 30, (H - tile) // 2 - 8
    heart_card(d, cx, cy, tile)

    tx = cx + tile + 90
    head = title or "Pixel art, one cell at a time"
    size = 72
    while ImageFont.truetype(FONT, size).getlength(head) > SX1 - tx - 20: size -= 2
    d.text((tx, H // 2 - 90), head, font=ImageFont.truetype(FONT, size), fill=DARK, anchor="lm")
    d.rounded_rectangle([tx, H // 2 - 26, tx + 280, H // 2 + 40], 12, fill=TEAL)
    d.text((tx + 140, H // 2 + 7), "= FILL( )", font=ImageFont.truetype(FONT, 38), fill="white", anchor="mm")
    d.text((tx, H // 2 + 100), "Spreadsheet pixel art  ·  new videos weekly",
           font=ImageFont.truetype(REG, 38), fill=(90, 72, 20), anchor="lm")

    # Pip just right of the safe area (desktop/TV only)
    pc = 16; px, py = SX1 + 100, (H - 14 * pc) // 2
    d.rounded_rectangle([px - 24, py - 24, px + 16 * pc + 24, py + 14 * pc + 24], 20, fill="white")
    for r, row in enumerate(PIP):
        for c, ch in enumerate(row):
            if ch != ".":
                d.rectangle([px + c * pc, py + r * pc, px + (c + 1) * pc - 1, py + (r + 1) * pc - 1], fill=COL[ch])
    return im

if __name__ == "__main__":
    im = main(sys.argv[1] if len(sys.argv) > 1 else None)
    im.save("banner_C.png")
    p = im.copy(); ImageDraw.Draw(p).rectangle([SX0, SY0, SX1, SY1], outline=(255, 60, 60), width=6)
    p.resize((1280, 720)).save("banner_C_safe_area_preview.png")
