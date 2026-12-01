"""32x32 pixel-art owl (original design), 6 colors."""
from art_common import N, ell, tri, blank, paint, outline, put
PALETTE = {0: "E3E0F5", 1: "2A2420", 2: "8B5E3C", 3: "D9B38C", 4: "FFFFFF", 5: "F2A33A"}
# 0 lavender, 1 outline/pupils, 2 brown feathers, 3 tan face/belly, 4 white eye discs, 5 orange beak/iris

def draw(blink=False, alt=False):
    g = blank()
    paint(g, tri(5, 2, 4.5, 12, 13, 9), 2)            # ear tufts
    paint(g, tri(27, 2, 27.5, 12, 19, 9), 2)
    paint(g, ell(16, 18, 11.5, 11.5), 2)              # round body/head
    paint(g, ell(16, 27, 7, 4.5), 3)                  # belly
    g = outline(g)
    for x, y in [(13, 25), (14, 26), (15, 25), (17, 25), (18, 26), (19, 25), (16, 28), (15, 29), (17, 29)]:
        g[y][x] = 2                                   # belly feather marks
    paint(g, ell(10.5, 15.5, 4.6, 4.6), 3)            # face discs
    paint(g, ell(21.5, 15.5, 4.6, 4.6), 3)
    for i, cx in enumerate((10.5, 21.5)):
        closed = blink or (alt and i == 0)            # alt = wink with the left eye
        if closed:
            for x in range(int(cx) - 2, int(cx) + 3): g[15][x] = 1
        else:
            paint(g, ell(cx, 15.5, 3.4, 3.4), 4)      # white eye
            paint(g, ell(cx, 15.5, 2.1, 2.1), 5)      # orange iris
            c = int(cx)
            put(g, [(c - 1 if i == 0 else c, 15), (c if i == 0 else c + 1, 15),
                    (c - 1 if i == 0 else c, 16), (c if i == 0 else c + 1, 16)], 1)
            put(g, [(c - 1 if i == 0 else c, 15)], 4)
    put(g, [(15, 19), (16, 19), (15, 20), (16, 20), (15, 21), (16, 21), (16, 22)], 5)  # beak
    return g
