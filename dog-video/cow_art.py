"""32x32 pixel-art cow face (original design), 6 colors."""
from art_common import N, ell, blank, paint, outline, put
PALETTE = {0: "DFF2D8", 1: "2A2A2A", 2: "F7F5F0", 3: "F4B6C2", 4: "D97A8F", 5: "F2DFA7"}
# 0 light green, 1 outline/spots/eyes, 2 white face, 3 pink muzzle, 4 dark pink nostrils, 5 cream horns

def draw(blink=False, alt=False):
    g = blank()
    ey = 10 if alt else 12                            # ears flick up on alt
    paint(g, ell(9.5, 5, 1.8, 3), 5)                  # horns
    paint(g, ell(22.5, 5, 1.8, 3), 5)
    paint(g, ell(4.5, ey, 4.2, 2.3), 2)               # ears
    paint(g, ell(27.5, ey, 4.2, 2.3), 2)
    paint(g, ell(16, 15, 9.5, 9), 2)                  # head
    paint(g, ell(16, 23.5, 8.5, 5.5), 3)              # muzzle
    g = outline(g)
    paint(g, ell(4.5, ey, 2.4, 1), 3)                 # inner ears
    paint(g, ell(27.5, ey, 2.4, 1), 3)
    paint(g, ell(21.5, 11, 3.6, 3.4), 1)              # spots
    paint(g, ell(10, 9, 2.2, 2), 1)
    for ex in (11, 20):                               # eyes (shine shows inside the spot)
        if blink:
            put(g, [(ex - 1, 15), (ex, 15), (ex + 1, 15)], 1)
        else:
            put(g, [(ex, 14), (ex + 1, 14), (ex, 15), (ex + 1, 15)], 1)
            put(g, [(ex, 14)], 2)
    put(g, [(12, 22), (13, 22), (12, 23), (13, 23), (19, 22), (20, 22), (19, 23), (20, 23)], 4)  # nostrils
    put(g, [(14, 26), (15, 26), (16, 26), (17, 26)], 4)   # mouth
    return g
