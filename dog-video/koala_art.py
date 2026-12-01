"""32x32 pixel-art koala face (original design), 5 colors."""
from art_common import N, ell, blank, paint, outline, put
PALETTE = {0: "FCE4EC", 1: "2B2E33", 2: "9AA5B1", 3: "E6EAEE", 4: "F4A3B4"}
# 0 pale pink background, 1 outline/eyes/nose, 2 grey fur, 3 light ear fluff, 4 pink cheeks/tongue

def draw(blink=False, alt=False):
    g = blank()
    paint(g, ell(6, 11, 5.8, 5.8), 2)                 # big fluffy ears
    paint(g, ell(26, 11, 5.8, 5.8), 2)
    paint(g, ell(16, 18.5, 10.5, 9.5), 2)             # head
    g = outline(g)
    paint(g, ell(6.3, 11.3, 3.4, 3.4), 3)             # ear fluff
    paint(g, ell(25.7, 11.3, 3.4, 3.4), 3)
    paint(g, ell(16, 20, 2.7, 3.8), 1)                # big nose
    put(g, [(15, 17)], 2)
    put(g, [(15, 18)], 3)                             # nose shine
    for ex in (10, 21):                               # eyes
        if blink:
            put(g, [(ex - 1, 17), (ex, 17), (ex + 1, 17)], 1)
        else:
            put(g, [(ex, 16), (ex + 1, 16), (ex, 17), (ex + 1, 17)], 1)
            put(g, [(ex, 16)], 3)
    put(g, [(14, 25), (15, 25), (16, 25), (17, 25)], 1)   # mouth
    put(g, [(8, 21), (9, 21), (22, 21), (23, 21)], 4)     # cheeks
    if alt:
        put(g, [(15, 26), (16, 26)], 4)                   # tongue
    return g
