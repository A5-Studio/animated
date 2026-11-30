"""Original YouTube profile logos (800x800, circle-safe) for a pixel-art-in-spreadsheet channel."""
from PIL import Image, ImageDraw, ImageFont

S = 800
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
BG, TEAL, YEL, GRID = (20, 24, 28), (42, 157, 143), (244, 211, 94), (60, 68, 76)
COL = {"E": (138, 110, 90), "F": (138, 110, 90), "P": (244, 167, 185), "M": (242, 227, 207),
       "N": (244, 120, 150), "O": (43, 43, 43), "W": (255, 255, 255)}
PIP = ["................",
       ".EEEE......EEEE.",
       "EEPPEE....EEPPEE",
       "EPPPPE....EPPPPE",
       "EPPPPFFFFFFPPPPE",
       "EEPPFFFFFFFFPPEE",
       ".EEFFFFFFFFFFEE.",
       "...FFWFFFFWFF...",
       "...FFOFFFFOFF...",
       "...FFFMMMMFFF...",
       "....FMMNNMMF....",
       "....FMMMMMMF....",
       ".....FMMMMF.....",
       "......FFFF......",
       "................",
       "................"]

def font(n): return ImageFont.truetype(FONT, n)

def grid(d, x0, y0, n, cell, color=GRID, w=2):
    for i in range(n + 1):
        d.line([x0 + i * cell, y0, x0 + i * cell, y0 + n * cell], fill=color, width=w)
        d.line([x0, y0 + i * cell, x0 + n * cell, y0 + i * cell], fill=color, width=w)

def selection(d, x, y, cell, color=TEAL):
    d.rectangle([x - 4, y - 4, x + cell + 4, y + cell + 4], outline=color, width=8)
    d.rectangle([x + cell - 4, y + cell - 4, x + cell + 12, y + cell + 12], fill=color, outline=BG, width=3)

def logo_a():
    """Pip's head painted into spreadsheet cells, with headers + active-cell selection."""
    im = Image.new("RGB", (S, S), BG); d = ImageDraw.Draw(im)
    cell, n = 30, 16
    x0, y0 = (S - n * cell) // 2 + 14, (S - n * cell) // 2 + 20
    d.rectangle([x0 - 34, y0 - 34, x0 + n * cell, y0], fill=(35, 40, 46))
    d.rectangle([x0 - 34, y0, x0, y0 + n * cell], fill=(35, 40, 46))
    for i in range(n):
        d.text((x0 + i * cell + cell // 2, y0 - 17), "ABCDEFGHIJKLMNOP"[i], font=font(15), fill=(140, 150, 160), anchor="mm")
        d.text((x0 - 17, y0 + i * cell + cell // 2), str(i + 1), font=font(13), fill=(140, 150, 160), anchor="mm")
    for r, row in enumerate(PIP):
        for c, ch in enumerate(row):
            if ch != ".":
                d.rectangle([x0 + c * cell, y0 + r * cell, x0 + (c + 1) * cell, y0 + (r + 1) * cell], fill=COL[ch])
    grid(d, x0, y0, n, cell)
    selection(d, x0 + 12 * cell, y0 + 13 * cell, cell, YEL)
    return im

def logo_b():
    """Pixel monogram 'PX' built from cells, one cell still being filled."""
    im = Image.new("RGB", (S, S), TEAL); d = ImageDraw.Draw(im)
    P = ["111.", "1..1", "111.", "1...", "1..."]
    X = ["1...1", ".1.1.", "..1..", ".1.1.", "1...1"]
    cell, cols, rows = 52, 10, 5
    x0, y0 = (S - cols * cell) // 2, (S - rows * cell) // 2 - 30
    d.rectangle([x0, y0, x0 + cols * cell, y0 + rows * cell], fill="white")
    for r in range(rows):
        row = P[r] + "." + X[r]
        for c, ch in enumerate(row):
            if ch == "1" and not (r == 4 and c == 9):
                d.rectangle([x0 + c * cell, y0 + r * cell, x0 + (c + 1) * cell, y0 + (r + 1) * cell], fill=BG)
    for i in range(cols + 1):
        d.line([x0 + i * cell, y0, x0 + i * cell, y0 + rows * cell], fill=(205, 212, 218), width=3)
    for i in range(rows + 1):
        d.line([x0, y0 + i * cell, x0 + cols * cell, y0 + i * cell], fill=(205, 212, 218), width=3)
    selection(d, x0 + 9 * cell, y0 + 4 * cell, cell, YEL)
    d.rectangle([x0 + 9 * cell + 3, y0 + 4 * cell + 3, x0 + 10 * cell - 3, y0 + 5 * cell - 3], fill=(120, 130, 140))
    d.text((S // 2, y0 + rows * cell + 80), "= FILL( )", font=font(46), fill=BG, anchor="mm")
    return im

def logo_c():
    """Minimal: a pixel heart in a 3x3-block sheet icon with a fill-handle corner."""
    im = Image.new("RGB", (S, S), YEL); d = ImageDraw.Draw(im)
    tile = 440; x0 = y0 = (S - tile) // 2
    d.rounded_rectangle([x0 + 14, y0 + 18, x0 + tile + 14, y0 + tile + 18], 40, fill=(200, 165, 60))
    d.rounded_rectangle([x0, y0, x0 + tile, y0 + tile], 40, fill="white")
    d.rounded_rectangle([x0, y0, x0 + tile, y0 + 70], 40, fill=TEAL)
    d.rectangle([x0, y0 + 40, x0 + tile, y0 + 70], fill=TEAL)
    H = [".11.11.", "1111111", "1111111", ".11111.", "..111..", "...1..."]
    cell = 44; hx, hy = x0 + (tile - 7 * cell) // 2, y0 + 110
    for r, row in enumerate(H):
        for c, ch in enumerate(row):
            if ch == "1":
                d.rectangle([hx + c * cell, hy + r * cell, hx + (c + 1) * cell, hy + (r + 1) * cell], fill=(231, 76, 92))
    for i in range(8):
        d.line([hx + i * cell, hy, hx + i * cell, hy + 6 * cell], fill=(225, 225, 225), width=2)
    for i in range(7):
        d.line([hx, hy + i * cell, hx + 7 * cell, hy + i * cell], fill=(225, 225, 225), width=2)
    d.rectangle([hx + 3 * cell - 3, hy + 5 * cell - 3, hx + 4 * cell + 3, hy + 6 * cell + 3], outline=TEAL, width=6)
    d.rectangle([hx + 4 * cell - 6, hy + 6 * cell - 6, hx + 4 * cell + 10, hy + 6 * cell + 10], fill=TEAL)
    return im

def circle_preview(im, size=360):
    small = im.resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0); ImageDraw.Draw(mask).ellipse([0, 0, size, size], fill=255)
    out = Image.new("RGB", (size, size), "white"); out.paste(small, (0, 0), mask); return out

if __name__ == "__main__":
    logos = {"A_pip_cells": logo_a(), "B_px_monogram": logo_b(), "C_pixel_heart": logo_c()}
    for k, im in logos.items():
        im.save(f"logo_{k}.png")
    sheet = Image.new("RGB", (3 * 400 + 40, 480), "white"); d = ImageDraw.Draw(sheet)
    for i, (k, im) in enumerate(logos.items()):
        sheet.paste(circle_preview(im), (40 + i * 400, 40))
        d.text((40 + i * 400 + 180, 440), k.replace("_", " ", 1).split(" ")[0], font=font(30), fill=BG, anchor="mm")
    sheet.save("logo_options_preview.png")
