"""Blur each private row (Pinned/Recents in the menu, every session on the Code page)
of the Claude app screen recording, one box per line of text.

Usage: python3 scripts/blur_screenrec.py <ScreenRecording.MP4>   -> public/img/claude-code.mp4
Boxes are in the 586x1268 output space, measured from the recording.
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
H = 1268
MENU, CODE = "between(t,1.25,3.2)", "gte(t,3.45)"
boxes = [(84, y - 21, x1, y + 21, MENU) for y, x1 in
         [(570, 300), (645, 336), (720, 312), (795, 288), (870, 446), (945, 444), (1085, 440)]]
# rows partly under the floating avatar / New session button: blur only the visible part
boxes += [(84, 1139, 226, 1181, MENU), (226, 1137, 440, 1160, MENU), (84, 1226, 420, 1256, MENU)]
for y, t1, s1 in [(464, 556, 516), (571, 360, 516), (677, 432, 478), (784, 456, 476),
                  (891, 496, 516), (997, 538, 200), (1104, 362, 328)]:
    boxes.append((92, y - 22, t1, y + 20, CODE))                 # session title
    boxes.append((92, y + 19, s1, min(H, y + 55), CODE))         # session subtitle
boxes += [(330, 1123, 516, 1154, CODE),                          # subtitle above the button
          (92, 1188, 330, 1232, CODE), (330, 1206, 486, 1232, CODE),  # last title, around the button
          (92, 1231, 516, H, CODE)]
# while the screens slide in, the rows move: blur the whole list for those few frames
big = [(0, 476, 500, H, "between(t,1.05,1.25)+between(t,3.2,3.45)"), (0, 430, 586, H, "between(t,3.2,3.45)")]
allb = boxes + big
fc = f"[0:v]scale=586:{H},fps=30,split={len(allb) + 1}[b0]" + "".join(f"[s{i}]" for i in range(len(allb))) + ";"
for i, (x0, y0, x1, y1, _) in enumerate(allb):
    w, h = (x1 - x0) // 2 * 2, (y1 - y0) // 2 * 2
    fc += f"[s{i}]crop={w}:{h}:{x0}:{y0},boxblur={'8:8:4:8' if i < len(boxes) else '14:3'}[c{i}];"
cur = "b0"
for i, (x0, y0, _, _, en) in enumerate(allb):
    fc += f"[{cur}][c{i}]overlay={x0}:{y0}:enable='{en}'[o{i}];"
    cur = f"o{i}"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-an", "-filter_complex", fc.rstrip(";"),
                "-map", f"[{cur}]", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p",
                str(ROOT / "public/img/claude-code.mp4")], check=True)
