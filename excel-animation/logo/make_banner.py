"""2560x1440 YouTube banner matching logo B (PX monogram). Key content stays in
the 1546x423 center safe area that shows on every device."""
import sys
from PIL import Image, ImageDraw, ImageFont
from make_logo import TEAL, YEL, BG, PIP, COL, FONT

W, H = 2560, 1440
SX0, SY0, SX1, SY1 = (W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

def main(title=None):
    im = Image.new("RGB", (W, H), TEAL); d = ImageDraw.Draw(im)
    # faint full-bleed spreadsheet grid
    g = 40
    for x in range(0, W, g): d.line([x, 0, x, H], fill=(52, 168, 154), width=2)
    for y in range(0, H, g): d.line([0, y, W, y], fill=(52, 168, 154), width=2)
    # scattered "already colored" cells for texture (outside the text area)
    import random; rnd = random.Random(7)
    for _ in range(140):
        cx, cy = rnd.randrange(W // g), rnd.randrange(H // g)
        x, y = cx * g, cy * g
        if SX0 - 40 < x < SX1 + 40 and SY0 - 40 < y < SY1 + 40: continue
        c = rnd.choice([(31, 125, 114), (31, 125, 114), (60, 185, 170), YEL])
        d.rectangle([x + 2, y + 2, x + g - 1, y + g - 1], fill=c)

    # PX monogram (same construction as logo B), left of safe area
    P = ["111.", "1..1", "111.", "1...", "1..."]
    X = ["1...1", ".1.1.", "..1..", ".1.1.", "1...1"]
    cell, cols, rows = 56, 10, 5
    x0, y0 = SX0 + 20, (H - rows * cell) // 2
    d.rectangle([x0, y0, x0 + cols * cell, y0 + rows * cell], fill="white")
    for r in range(rows):
        for c, ch in enumerate(P[r] + "." + X[r]):
            if ch == "1" and not (r == 4 and c == 9):
                d.rectangle([x0 + c * cell, y0 + r * cell, x0 + (c + 1) * cell, y0 + (r + 1) * cell], fill=BG)
    for i in range(cols + 1): d.line([x0 + i * cell, y0, x0 + i * cell, y0 + rows * cell], fill=(205, 212, 218), width=3)
    for i in range(rows + 1): d.line([x0, y0 + i * cell, x0 + cols * cell, y0 + i * cell], fill=(205, 212, 218), width=3)
    sx, sy = x0 + 9 * cell, y0 + 4 * cell
    d.rectangle([sx + 3, sy + 3, sx + cell - 3, sy + cell - 3], fill=(120, 130, 140))
    d.rectangle([sx - 5, sy - 5, sx + cell + 5, sy + cell + 5], outline=YEL, width=10)
    d.rectangle([sx + cell - 5, sy + cell - 5, sx + cell + 15, sy + cell + 15], fill=YEL, outline=BG, width=3)

    # text block
    tx = x0 + cols * cell + 60
    head = title or "Pixel art, one cell at a time"
    size = 64
    while ImageFont.truetype(FONT, size).getlength(head) > SX1 - tx - 20: size -= 2
    d.text((tx, H // 2 - 80), head, font=ImageFont.truetype(FONT, size), fill="white", anchor="lm")
    d.rounded_rectangle([tx, H // 2 - 20, tx + 280, H // 2 + 44], 10, fill=BG)
    d.text((tx + 140, H // 2 + 12), "= FILL( )", font=ImageFont.truetype(FONT, 38), fill=YEL, anchor="mm")
    d.text((tx, H // 2 + 100), "Spreadsheet pixel art  ·  new videos weekly",
           font=ImageFont.truetype(REG, 36), fill=(225, 245, 240), anchor="lm")

    # Pip sprite just right of the safe area (shows on desktop and TV, cropped on phones)
    pc = 16; px, py = SX1 + 90, (H - 14 * pc) // 2
    d.rectangle([px - 20, py - 20, px + 16 * pc + 20, py + 14 * pc + 20], fill=(31, 125, 114))
    for r, row in enumerate(PIP):
        for c, ch in enumerate(row):
            if ch != ".":
                d.rectangle([px + c * pc, py + r * pc, px + (c + 1) * pc - 1, py + (r + 1) * pc - 1], fill=COL[ch])
    return im

if __name__ == "__main__":
    title = sys.argv[1] if len(sys.argv) > 1 else None
    im = main(title)
    im.save("banner_B.png")
    # preview with safe-area outline (not for upload)
    p = im.copy(); ImageDraw.Draw(p).rectangle([SX0, SY0, SX1, SY1], outline=(255, 80, 80), width=6)
    p.resize((1280, 720)).save("banner_B_safe_area_preview.png")
