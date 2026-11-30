"""32x32 pixel-art puppy face (original design), 6 colors."""
N = 32
PALETTE = {
    0: "BDE0FE",  # background (light sky)
    1: "3B2A20",  # outline, eyes, nose
    2: "D9A066",  # tan fur
    3: "8F5A3C",  # brown ears + eye patch
    4: "F5E6C8",  # cream muzzle / blaze / eye shine
    5: "F28B9B",  # pink tongue
}
NAMES = {0: "Sky", 1: "Outline", 2: "Fur", 3: "Ears", 4: "Cream", 5: "Tongue"}

def _ell(cx, cy, rx, ry):
    return lambda x, y: ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1

def draw(blink=False, tongue=True):
    g = [[0] * N for _ in range(N)]
    def paint(shape, c):
        for y in range(N):
            for x in range(N):
                if shape(x, y): g[y][x] = c
    paint(_ell(16, 16.5, 10.5, 10), 2)          # head
    paint(_ell(16, 26, 6, 3), 2)                # cheeks/chin
    paint(_ell(5.5, 15.5, 3.6, 8), 3)           # floppy ears
    paint(_ell(26.5, 15.5, 3.6, 8), 3)
    paint(_ell(20.5, 13.5, 3.2, 3.2), 6)        # eye patch (temp code 6)
    paint(_ell(16, 10, 1.6, 4.5), 4)            # blaze
    paint(_ell(16, 21.5, 6.2, 4.6), 4)          # muzzle
    if tongue:
        paint(_ell(16, 26.2, 1.8, 2.4), 5)
    # outline: colored cell touching background
    out = [row[:] for row in g]
    for y in range(N):
        for x in range(N):
            if g[y][x] and any(not (0 <= x + dx < N and 0 <= y + dy < N) or g[y + dy][x + dx] == 0
                               for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y][x] = 1
    # outline where the ears meet the head
    for y in range(N):
        for x in range(N):
            if g[y][x] == 3 and any(0 <= x + dx < N and g[y][x + dx] in (2, 4, 6) for dx in (1, -1)):
                out[y][x] = 1
    g = [[3 if v == 6 else v for v in row] for row in out]
    # nose + mouth
    for x, y in [(15, 18), (16, 18), (14, 19), (15, 19), (16, 19), (17, 19), (15, 20), (16, 20),
                 (15, 21), (16, 21), (14, 22), (17, 22), (13, 22), (18, 22), (12, 21), (19, 21)]:
        g[y][x] = 1
    # eyes
    for ex in (11, 20):
        if blink:
            g[14][ex - 1] = g[14][ex] = g[14][ex + 1] = 1
        else:
            for x, y in [(ex - 1, 13), (ex, 13), (ex - 1, 14), (ex, 14), (ex - 1, 15), (ex, 15)]:
                g[y][x] = 1
            g[13][ex - 1] = 4
    return g
