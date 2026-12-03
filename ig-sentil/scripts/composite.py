"""Composite the portrait clip into the Instagram feed UI.

The clip is cropped to a 16:9 window and placed in the post area. Below the
post's bottom edge, only the hand/forearm is drawn (skin-colour mask, single
connected component that crosses the edge), so the hand "breaks out" of the
post while the body stays inside.

usage: python3 scripts/composite.py <frames_dir> <audio.wav> <out.mp4>
frames_dir holds the clip as 0001.png... at 1080x1920 (ffmpeg -i clip.mov frames/%04d.png)
"""
import cv2, numpy as np, subprocess, sys, os, glob

FR, AUDIO, OUT = sys.argv[1:4]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1080, 1920
POST_Y, POST_H = 770, 608          # post rect in the output (16:9, full width)
SRC_Y0 = 90                        # top of the 16:9 crop in the source
EDGE = SRC_Y0 + POST_H             # source row that sits on the post's bottom edge
OFF = POST_Y - SRC_Y0              # source row -> output row
X_MIN, X_MAX = 110, 800            # columns the flicking arm moves in
POP_FROM, POP_TO = 100, 290        # frames where the break-out is allowed

bg = cv2.imread(f"{HERE}/build/ui_bg.png")
top = cv2.imread(f"{HERE}/build/ui_top.png", cv2.IMREAD_UNCHANGED)
top_a = top[..., 3:4].astype(np.float32) / 255
top_c = top[..., :3].astype(np.float32)
cap = cv2.imread(f"{HERE}/build/ui_caption.png", cv2.IMREAD_UNCHANGED)
CAP_Y0, CAP_Y1 = 1560, 1615        # caption line rows; the hand hitting them makes it shake
CAP_C = (520, 1588)                # pivot for the small wobble rotation

def draw_caption(out, amp, k):
    """alpha-blend the caption layer, shaken by amp px (damped jitter)."""
    dx = amp * np.sin(k * 2.4)
    dy = amp * 0.35 * np.cos(k * 3.7)
    M = cv2.getRotationMatrix2D(CAP_C, amp * 0.18 * np.sin(k * 1.9), 1.0)
    M[:, 2] += (dx, dy)
    c = cv2.warpAffine(cap, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
    a = c[..., 3:4].astype(np.float32) / 255
    return out * (1 - a) + c[..., :3].astype(np.float32) * a

def hand_mask(im):
    """float mask (source coords, full frame) of the arm below/around the edge."""
    y0, y1 = EDGE - 60, min(H, EDGE + (H - POST_Y - POST_H) + 10)
    ycc = cv2.cvtColor(im[y0:y1], cv2.COLOR_BGR2YCrCb)
    Y, Cr, Cb = cv2.split(ycc)
    m = ((Cr > 135) & (Cr < 180) & (Cb > 80) & (Cb < 130) & (Y > 50)).astype(np.uint8)
    m[:, :X_MIN] = 0; m[:, X_MAX:] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    e = EDGE - y0
    best, best_area = 0, 0
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if y > e or y + h < e + 15:      # must cross the edge
            continue
        below = (lab[e:] == i).sum()
        if below > best_area:
            best, best_area = i, below
    full = np.zeros((H, W), np.float32)
    if best_area < 400:
        return full, 0
    comp = (lab == best).astype(np.uint8)
    # fill holes (gaps between fingers stay open; enclosed holes close)
    cnts, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    comp = cv2.drawContours(np.zeros_like(comp), cnts, -1, 1, -1)
    full[y0:y1] = comp
    return full, best_area

files = sorted(glob.glob(f"{FR}/*.png"))
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24",
    "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-i", AUDIO, "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT], stdin=subprocess.PIPE)

prev = None
amp, touched, hit_prev = 0.0, False, 0.0
for k, f in enumerate(files):
    im = cv2.imread(f)
    out = bg.astype(np.float32)
    out[POST_Y:POST_Y + POST_H] = im[SRC_Y0:EDGE]

    hit, mo = 0.0, None
    if POP_FROM <= k <= POP_TO:
        m, area = hand_mask(im)
        # soften temporal flicker a little
        if prev is not None:
            m = np.maximum(m, prev * 0.5) if area else m
        prev = m
        ramp = min(1.0, (k - POP_FROM) / 4, (POP_TO - k) / 4)
        m = cv2.GaussianBlur(m, (0, 0), 1.6) * ramp
        m[:EDGE] = 0                                     # inside the post it's already drawn
        # shift source -> output rows
        mo = np.zeros((H, W), np.float32); so = np.zeros((H, W, 3), np.float32)
        n = H - (EDGE + OFF)
        mo[EDGE + OFF:] = m[EDGE:EDGE + n]
        so[EDGE + OFF:] = im[EDGE:EDGE + n]
        hit = float(mo[CAP_Y0:CAP_Y1].sum())
    # shake once, on the flick: the first frame the fingertips jump into the caption text
    # (overlap with the caption rows grows by >300 px in one frame; frame 152 in this clip).
    # The slow approach before it and every contact after it do nothing.
    if not touched and hit - hit_prev > 300:
        touched, amp = True, 13.0
        print('caption shake at frame', k, flush=True)
    else:
        amp *= 0.82
    hit_prev = hit
    out = draw_caption(out, amp if amp > 0.3 else 0.0, k)
    if mo is not None:
        # soft drop shadow on the UI for depth
        sh = cv2.GaussianBlur(np.roll(np.roll(mo, 18, 0), 10, 1), (0, 0), 14) * 0.28
        sh[:POST_Y + POST_H] = 0
        out *= (1 - sh[..., None])
        out = out * (1 - mo[..., None]) + so * mo[..., None]

    out = out * (1 - top_a) + top_c * top_a
    ff.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
    if k % 50 == 0:
        print(k, len(files), flush=True)
ff.stdin.close(); ff.wait()
print("done", OUT)
