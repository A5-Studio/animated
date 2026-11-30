"""Shared drawing helpers for the 32x32 animal faces."""
N = 32
def ell(cx, cy, rx, ry):
    return lambda x, y: ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1
def tri(ax, ay, bx, by, cx, cy):
    def inside(x, y):
        px, py = x + .5, y + .5
        d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by)
        d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy)
        d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay)
        return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))
    return inside
def blank(): return [[0] * N for _ in range(N)]
def paint(g, shape, c):
    for y in range(N):
        for x in range(N):
            if shape(x, y): g[y][x] = c
def outline(g, c=1):
    """Cells touching the background (or the edge) become the outline color."""
    out = [row[:] for row in g]
    for y in range(N):
        for x in range(N):
            if g[y][x] and any(not (0 <= x + dx < N and 0 <= y + dy < N) or g[y + dy][x + dx] == 0
                               for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y][x] = c
    return out
def put(g, pts, c):
    for x, y in pts: g[y][x] = c
