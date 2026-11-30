"""32x32 pixel-art elephant face (original design), 6 colors."""
from art_common import N, ell, blank, paint, outline, put
PALETTE = {0: "FDE8D7", 1: "2C2F38", 2: "A3B1C2", 3: "7E8C9E", 4: "F4A3B4", 5: "FFFFFF"}
# 0 peach background, 1 outline/eyes, 2 grey skin, 3 dark grey wrinkles, 4 pink inner ears/cheeks, 5 white tusks

def draw(blink=False, alt=False):
    g = blank()
    er = 6.6 if alt else 6.0                          # ears flap out a little on alt
    paint(g, ell(6.5, 14, er, 9), 2)                  # ears
    paint(g, ell(25.5, 14, er, 9), 2)
    paint(g, ell(16, 13.5, 8.5, 8), 2)                # head
    for y in range(17, 28):                           # trunk
        for x in range(14, 18): g[y][x] = 2
    put(g, [(18, 26), (19, 26), (18, 27), (19, 27), (19, 25), (20, 25), (20, 24)], 2)  # curl
    g = outline(g)
    paint(g, ell(6.5, 14, er - 2.8, 6), 4)            # inner ears
    paint(g, ell(25.5, 14, er - 2.8, 6), 4)
    for y in (20, 23, 26):                            # trunk wrinkles
        put(g, [(15, y), (16, y)], 3)
    put(g, [(12, 19), (12, 20), (11, 20)], 5)         # tusks
    put(g, [(19, 19), (19, 20), (20, 20)], 5)
    put(g, [(10, 16), (11, 16), (20, 16), (21, 16)], 4)   # cheeks
    for ex in (11, 19):                               # eyes (2 wide, with shine)
        if blink:
            put(g, [(ex - 1, 13), (ex, 13), (ex + 1, 13)], 1)
        else:
            put(g, [(ex, 12), (ex + 1, 12), (ex, 13), (ex + 1, 13), (ex, 14), (ex + 1, 14)], 1)
            put(g, [(ex, 12)], 5)
    return g
