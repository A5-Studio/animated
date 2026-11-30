"""32x32 pixel-art panda face (original design), 5 colors."""
from art_common import N, ell, blank, paint, outline, put
PALETTE = {0: "CDEFD9", 1: "222326", 2: "F7F7F2", 3: "C9CCD1", 4: "F4A3B4"}
# 0 mint background, 1 black, 2 white fur, 3 soft grey shading, 4 pink cheeks/tongue

def draw(blink=False, alt=False):
    g = blank()
    paint(g, ell(7, 8.5, 4.2, 4.2), 1)               # ears
    paint(g, ell(25, 8.5, 4.2, 4.2), 1)
    paint(g, ell(16, 18, 12.5, 10.5), 2)             # head
    paint(g, ell(16, 24.5, 6.5, 3.6), 3)             # soft muzzle shadow
    paint(g, ell(16, 23.5, 5.5, 3.2), 2)
    g = outline(g)
    paint(g, ell(7.5, 8.5, 2, 2), 3)                 # inner ears (grey)
    paint(g, ell(24.5, 8.5, 2, 2), 3)
    for cx in (10.5, 21.5):                          # eye patches
        paint(g, ell(cx, 17.5, 3.2, 3.8), 1)
    for ex in (10, 21):                              # eyes inside patches
        if blink:
            put(g, [(ex, 17), (ex + 1, 17)], 3)
        else:
            put(g, [(ex, 16), (ex + 1, 16), (ex, 17)], 2)
    put(g, [(14, 21), (15, 21), (16, 21), (17, 21), (15, 22), (16, 22)], 1)   # nose
    put(g, [(15, 23), (16, 23), (14, 24), (13, 24), (17, 24), (18, 24)], 1)   # mouth
    put(g, [(7, 22), (8, 22), (23, 22), (24, 22)], 4)                         # cheeks
    if alt:
        put(g, [(15, 25), (16, 25), (15, 26), (16, 26)], 4)                   # tongue
    return g
