"""The opening take (IMG_5390) is landscape while every other take is portrait.
Render just its pieces, cut exactly as build_source.py cuts them, as a landscape clip.

Usage: python3 scripts/build_intro.py <folder with IMG_*.MOV>   -> public/intro.mp4 (1280x720, same timeline start)
"""
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_source as b  # noqa: E402

src_dir = Path(sys.argv[1])
ps = [p for p in b.pieces(src_dir) if p[1] == "IMG_5390"]
tmp = b.ROOT / "public/_intro"
tmp.mkdir(exist_ok=True)
lst, t = [], 0.0
for i, (_, clip, s, e) in enumerate(ps):
    n = round((e - s) * b.FPS)
    v = tmp / f"{i:03d}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{s:.3f}", "-i", str(src_dir / f"{clip}.MOV"), "-frames:v", str(n), "-an",
                    "-vf", f"{b.HDR},fps={b.FPS},scale=1280:720:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "fast", str(v)], check=True)
    lst.append(f"file '{v.name}'")
    t += n / b.FPS
(tmp / "list.txt").write_text("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"), "-c", "copy", str(b.ROOT / "public/intro.mp4")], check=True)
for p in tmp.iterdir():
    p.unlink()
tmp.rmdir()
print(f"intro.mp4 {t:.3f}s from {len(ps)} pieces")
