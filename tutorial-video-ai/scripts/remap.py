"""Map times on the previous cut's timeline to the current one (same clips, edited EDL).

Usage: python3 scripts/remap.py <old build_source.py> <folder with IMG_*.MOV> [t ...]
Importable: remap(t) -> new time (a time inside a dropped range snaps to where that range was).
"""
import importlib.util
import sys
from pathlib import Path


def _timeline(mod, src):
    out, t = [], 0.0
    for part, clip, s, e in mod.pieces(src):
        d = round((e - s) * mod.FPS) / mod.FPS
        out.append((clip, s, s + d, t))
        t += d
    return out


def load(path):
    spec = importlib.util.spec_from_file_location(Path(path).stem, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def make(old_py, new_py, src):
    old, new = _timeline(load(old_py), src), _timeline(load(new_py), src)

    def remap(t):
        for clip, a, b, o in old:
            if o <= t < o + (b - a):
                ct = a + (t - o)  # time inside the clip
                best = None
                for c2, a2, b2, o2 in new:
                    if c2 != clip:
                        continue
                    if a2 <= ct < b2:
                        return round(o2 + (ct - a2), 3)
                    if ct < a2 and (best is None or a2 < best[0]):
                        best = (a2, o2)  # dropped: snap to the next kept piece of the same clip
                if best:
                    return round(best[1], 3)
                return None
        return round(t + (new[-1][3] + new[-1][2] - new[-1][1]) - (old[-1][3] + old[-1][2] - old[-1][1]), 3)

    return remap


if __name__ == "__main__":
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    r = make(sys.argv[1], str(Path(__file__).resolve().parent / "build_source.py"), Path(sys.argv[2]))
    for t in sys.argv[3:]:
        print(t, "->", r(float(t)))
