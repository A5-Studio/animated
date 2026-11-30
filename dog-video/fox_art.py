"""32x32 pixel-art fox face (original design), 6 colors."""
from art_common import N, ell, tri, blank, paint, outline, put
PALETTE = {0: "D6ECF3", 1: "2B2320", 2: "E8772E", 3: "FFF6EC", 4: "5A3A2A", 5: "F49CAE"}
# 0 pale blue, 1 outline/eyes/nose, 2 orange fur, 3 cream cheeks, 4 dark ear tips, 5 pink tongue

def draw(blink=False, alt=False):
    g = blank()
    paint(g, tri(4, 1.5, 3.5, 15, 14, 9), 2)          # ears
    paint(g, tri(28, 1.5, 28.5, 15, 18, 9), 2)
    paint(g, ell(16, 15.5, 11.5, 7.5), 2)             # head
    paint(g, tri(5, 15, 27, 15, 16, 29.5), 2)         # snout (V shape)
    for y in range(N):                                # dark ear tips
        for x in range(N):
            if g[y][x] == 2 and y < 6: g[y][x] = 4
    paint(g, tri(6, 7, 6, 13, 11, 11), 3)             # inner ears
    paint(g, tri(26, 7, 26, 13, 21, 11), 3)
    paint(g, tri(4.5, 16, 15, 19, 15, 27), 3)         # white cheeks
    paint(g, tri(27.5, 16, 17, 19, 17, 27), 3)
    paint(g, ell(16, 25.5, 2.5, 3), 3)
    g = outline(g)
    for ex in (11, 20):                               # eyes
        if blink:
            put(g, [(ex - 1, 16), (ex, 16), (ex + 1, 16)], 1)
        else:
            put(g, [(ex, 14), (ex + 1, 14), (ex, 15), (ex + 1, 15), (ex, 16), (ex + 1, 16)], 1)
            put(g, [(ex, 14)], 3)
    put(g, [(15, 26), (16, 26), (15, 27), (16, 27)], 1)   # nose
    if alt:
        put(g, [(15, 28), (16, 28)], 5)
    return g
