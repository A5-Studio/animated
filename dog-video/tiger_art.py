"""32x32 pixel-art tiger face (original design), 6 colors."""
from art_common import N, ell, blank, paint, outline, put
PALETTE = {0: "D8F0EE", 1: "231F20", 2: "F08A24", 3: "FFF7EA", 4: "F29BA8", 5: "B7D63A"}
# 0 pale teal, 1 outline/stripes, 2 orange fur, 3 white cheeks/brows, 4 pink nose/tongue, 5 green eyes

def draw(blink=False, alt=False):
    g = blank()
    paint(g, ell(7, 8, 3.8, 3.8), 2)                  # ears
    paint(g, ell(25, 8, 3.8, 3.8), 2)
    paint(g, ell(16, 17.5, 12.5, 10.5), 2)            # head
    paint(g, ell(11, 22.5, 5.2, 3.6), 3)              # white cheeks
    paint(g, ell(21, 22.5, 5.2, 3.6), 3)
    g = outline(g)
    paint(g, ell(7.3, 8.3, 1.8, 1.8), 3)              # inner ears
    paint(g, ell(24.7, 8.3, 1.8, 1.8), 3)
    for x, top, bot in ((13, 9, 12), (16, 8, 13), (19, 9, 12)):   # forehead stripes
        for y in range(top, bot): g[y][x] = 1
    for y in (15, 18):                                # side stripes
        put(g, [(4, y), (5, y), (6, y), (27, y), (26, y), (25, y)], 1)
    put(g, [(9, 13), (10, 13), (11, 13), (20, 13), (21, 13), (22, 13)], 3)   # white brows
    for ex in (10, 21):                               # eyes
        if blink:
            put(g, [(ex - 1, 16), (ex, 16), (ex + 1, 16)], 1)
        else:
            put(g, [(ex - 1, 15), (ex, 15), (ex - 1, 16), (ex, 16)], 5)
            put(g, [(ex + 1, 15), (ex + 1, 16)], 1) if ex == 10 else put(g, [(ex - 2, 15), (ex - 2, 16)], 1)
            put(g, [(ex, 15) if ex == 10 else (ex - 1, 15)], 1)
    put(g, [(14, 20), (15, 20), (16, 20), (17, 20), (15, 21), (16, 21)], 4)   # nose
    put(g, [(15, 22), (16, 22), (14, 23), (13, 23), (17, 23), (18, 23)], 1)   # mouth
    if alt:
        put(g, [(15, 24), (16, 24)], 4)                   # tongue
    return g
