"""32x32 pixel-art kitten face (original orange tabby design), 6 colors."""
N = 32
PALETTE = {
    0: "D7E3FC",  # background (soft lavender)
    1: "2E2A33",  # outline, eyes, whiskers
    2: "F4A259",  # orange fur
    3: "D9772B",  # tabby stripes
    4: "FFF1DC",  # cream muzzle / eye shine
    5: "F7A1B5",  # pink ears, nose, tongue
}

def _ell(cx, cy, rx, ry):
    return lambda x, y: ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1

def _tri(ax, ay, bx, by, cx, cy):
    def inside(x, y):
        px, py = x + .5, y + .5
        d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
        d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
        d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
        return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))
    return inside

def draw(blink=False, mlem=False):
    g = [[0] * N for _ in range(N)]
    def paint(shape, c):
        for y in range(N):
            for x in range(N):
                if shape(x, y): g[y][x] = c
    paint(_tri(4.5, 3.5, 4, 15, 14, 11), 2)          # ears
    paint(_tri(27.5, 3.5, 28, 15, 18, 11), 2)
    paint(_ell(16, 18.5, 11.5, 9.5), 2)              # head
    paint(_tri(6.5, 7.5, 6.5, 13.5, 11.5, 11.5), 5)  # inner ears
    paint(_tri(25.5, 7.5, 25.5, 13.5, 20.5, 11.5), 5)
    paint(_ell(16, 23.5, 6, 4), 4)                   # muzzle
    out = [row[:] for row in g]                      # outline against background
    for y in range(N):
        for x in range(N):
            if g[y][x] and any(not (0 <= x + dx < N and 0 <= y + dy < N) or g[y + dy][x + dx] == 0
                               for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y][x] = 1
    g = out
    for x in (13, 16, 19):                           # forehead stripes
        for y in range(10, 14 if x == 16 else 13):
            g[y][x] = 3
    for y in (19, 22):                               # cheek stripes
        for x in (6, 7, 8): g[y][x] = 3
        for x in (23, 24, 25): g[y][x] = 3
    for ex in (11, 20):                              # eyes
        if blink:
            for x in (ex - 1, ex, ex + 1): g[18][x] = 1
        else:
            for x in (ex - 1, ex, ex + 1):
                for y in (17, 18, 19): g[y][x] = 1
            g[17][ex - 1] = 4
    for x, y in [(15, 21), (16, 21), (15, 22), (16, 22)]:   # nose
        g[y][x] = 5
    for x, y in [(15, 23), (16, 23), (14, 24), (13, 24), (17, 24), (18, 24)]:  # mouth
        g[y][x] = 1
    if mlem:
        for x, y in [(15, 25), (16, 25), (15, 26), (16, 26)]: g[y][x] = 5
    for y in (22, 24):                               # whiskers out past the cheeks
        for x in list(range(1, 5)) + list(range(27, 31)): g[y][x] = 1
    return g
