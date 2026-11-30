"""Build a 64x64 pixel-art animation of an original cartoon mouse ("Pip") in Excel.

Each frame sheet (F1..F8) is a 64x64 grid starting at A1, filled with colors.
Cells hold a color code (hidden by number format) so the Player sheet can
show any frame: change Player!BN1 (1-8) or run the PlayPip macro.
"""
import math
from openpyxl import Workbook
from openpyxl.styles import PatternFill
from openpyxl.formatting.rule import FormulaRule
from openpyxl.utils import get_column_letter

N = 64
FRAMES = 8
PALETTE = {
    0: "8FD3FF",  # sky
    1: "6BBF59",  # grass
    2: "8A6E5A",  # fur
    3: "F2E3CF",  # muzzle / belly
    4: "F4A7B9",  # inner ear / nose
    5: "2B2B2B",  # outline / eyes
    6: "FFFFFF",  # eye shine
    7: "2A9D8F",  # teal hoodie
    8: "F4D35E",  # yellow buttons / sun
    9: "4F8F3F",  # dark grass
    10: "6B5444",  # dark fur (shading, tail)
}


def ellipse(cx, cy, rx, ry):
    return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


def draw(f):
    g = [[0] * N for _ in range(N)]
    t = f / FRAMES * 2 * math.pi
    bob = round(math.sin(t * 2) * 0.8)          # body bob
    blink = f == 5                               # blink on frame 6
    wave = math.sin(t) * 0.7                     # arm angle swing
    tail = math.sin(t) * 3                       # tail swish

    def paint(shape, c):
        for y in range(N):
            for x in range(N):
                if shape(x, y):
                    g[y][x] = c

    # background: sun + grass
    paint(ellipse(54, 8, 5, 5), 8)
    for x in range(N):
        h = 52 + round(math.sin(x / 4) * 1)
        for y in range(h, N):
            g[y][x] = 9 if (x + y + f) % 7 == 0 else 1

    # tail: wavy curve to the right
    for i in range(18):
        tx = 40 + i
        ty = 46 - i // 2 + round(math.sin(i / 3 + t) * tail / 3)
        if 0 <= tx < N and 0 <= ty < N:
            g[ty][tx] = 10
            if ty + 1 < N:
                g[ty + 1][tx] = 10

    b = bob
    # feet
    paint(ellipse(26, 52 + b, 4, 2), 10)
    paint(ellipse(38, 52 + b, 4, 2), 10)
    # body (hoodie) + belly
    paint(ellipse(32, 42 + b, 10, 10), 7)
    paint(ellipse(32, 44 + b, 5, 6), 3)
    g[38 + b][32] = 8
    g[41 + b][32] = 8

    # left arm (static, resting)
    paint(ellipse(21, 43 + b, 3, 5), 7)
    paint(ellipse(21, 48 + b, 2, 2), 2)
    # right arm (waving): segment from shoulder
    sx, sy = 41, 38 + b
    ang = -math.pi / 3 + wave
    for s in range(10):
        ax = sx + round(math.cos(ang) * s)
        ay = sy + round(math.sin(ang) * s)
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                if 0 <= ax + dx < N and 0 <= ay + dy < N:
                    g[ay + dy][ax + dx] = 7
    hx, hy = sx + round(math.cos(ang) * 11), sy + round(math.sin(ang) * 11)
    paint(ellipse(hx, hy, 2, 2), 2)

    # ears: tall ovals tilted out to the sides (not round discs)
    paint(ellipse(18, 16 + b, 6, 8), 2)
    paint(ellipse(46, 16 + b, 6, 8), 2)
    paint(ellipse(18, 17 + b, 3.5, 5.5), 4)
    paint(ellipse(46, 17 + b, 3.5, 5.5), 4)

    # head: wide pear shape tapering to a pointed snout
    paint(ellipse(32, 24 + b, 11, 9), 2)
    paint(ellipse(32, 30 + b, 7, 5), 2)
    paint(ellipse(32, 31 + b, 5, 3.5), 3)
    # nose
    paint(ellipse(32, 29 + b, 1.6, 1.2), 4)
    # eyes
    for ex in (27, 37):
        if blink:
            for dx in (-1, 0, 1):
                g[23 + b][ex + dx] = 5
        else:
            paint(ellipse(ex, 23 + b, 1.6, 2.2), 5)
            g[22 + b][ex] = 6
    # mouth
    g[33 + b][31] = 5
    g[33 + b][33] = 5
    g[34 + b][32] = 5
    # whiskers
    for i in range(6):
        for side in (-1, 1):
            x = 32 + side * (6 + i)
            g[30 + b - (i // 3)][x] = 5
            g[32 + b + (i // 3)][x] = 5
    return g


def main(out):
    wb = Workbook()
    wb.remove(wb.active)
    fills = {k: PatternFill("solid", fgColor=v) for k, v in PALETTE.items()}

    def square(ws):
        for c in range(1, N + 1):
            ws.column_dimensions[get_column_letter(c)].width = 2.0
        for r in range(1, N + 1):
            ws.row_dimensions[r].height = 11.25
        ws.sheet_view.showGridLines = False
        ws.sheet_view.zoomScale = 85

    # Player sheet first
    player = wb.create_sheet("Player")
    for f in range(FRAMES):
        ws = wb.create_sheet(f"F{f + 1}")
        square(ws)
        g = draw(f)
        for y in range(N):
            for x in range(N):
                cell = ws.cell(row=y + 1, column=x + 1, value=g[y][x])
                cell.fill = fills[g[y][x]]
                cell.number_format = ";;;"

    square(player)
    last = get_column_letter(N)
    rng = f"A1:{last}{N}"
    for y in range(1, N + 1):
        for x in range(1, N + 1):
            ref = f"{get_column_letter(x)}{y}"
            refs = ",".join(f"F{i}!{ref}" for i in range(1, FRAMES + 1))
            c = player.cell(row=y, column=x, value=f"=CHOOSE($BN$1,{refs})")
            c.number_format = ";;;"
    for k, v in PALETTE.items():
        player.conditional_formatting.add(
            rng, FormulaRule(formula=[f"A1={k}"], fill=fills[k], stopIfTrue=True)
        )
    player["BM1"] = "Frame:"
    player["BN1"] = 1
    player["BM3"] = "Type 1-8 in BN1, or run macro PlayPip (see PlayPip.bas)."
    player.column_dimensions["BM"].width = 8
    wb.save(out)


if __name__ == "__main__":
    import sys
    main(sys.argv[1] if len(sys.argv) > 1 else "pip_mouse_animation.xlsx")
