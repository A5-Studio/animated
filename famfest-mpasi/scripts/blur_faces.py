"""Blur bystanders' faces in a clip with OpenCV's YuNet face detector.

usage: python3 scripts/blur_faces.py <in.mov> <out.mp4> <yunet.onnx> [band_until_s band_y0 band_y1]

Detections are padded and held for a few frames either side, so the blur does
not flicker. An optional horizontal band is blurred from t=0 until band_until_s:
it covers faces too small or hidden for the detector (heads behind a counter).
"""
import subprocess, sys
import cv2
import numpy as np

src, dst, model = sys.argv[1:4]
band = tuple(float(x) for x in sys.argv[4:7]) if len(sys.argv) >= 7 else None
HOLD = 6       # frames a detection is kept on either side
PAD = 0.45     # padding around a face box, fraction of its size
MIN_SCORE = 0.6

cap = cv2.VideoCapture(src)
fps = cap.get(cv2.CAP_PROP_FPS)
frames = []
while True:
    ok, fr = cap.read()
    if not ok: break
    if fr.shape[1] > fr.shape[0]: fr = cv2.rotate(fr, cv2.ROTATE_90_CLOCKWISE)
    frames.append(fr)
h, w = frames[0].shape[:2]
det = cv2.FaceDetectorYN.create(model, "", (w, h), 0.5, 0.3, 5000)
dets = []
for fr in frames:
    _, faces = det.detect(fr)
    dets.append([f[:4] for f in (faces if faces is not None else []) if f[-1] >= MIN_SCORE])

proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}",
                         "-r", f"{fps}", "-i", "-", "-c:v", "libx264", "-crf", "14", "-preset", "medium",
                         "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
for i, fr in enumerate(frames):
    out = fr.copy()
    blurred = cv2.GaussianBlur(fr, (0, 0), 28)
    mask = np.zeros((h, w), np.uint8)
    for j in range(max(0, i - HOLD), min(len(frames), i + HOLD + 1)):
        for x, y, bw, bh in dets[j]:
            cx, cy = x + bw / 2, y + bh / 2
            ax, ay = bw * (0.5 + PAD), bh * (0.5 + PAD)
            cv2.ellipse(mask, (int(cx), int(cy)), (int(ax), int(ay)), 0, 0, 360, 255, -1)
    if band and i / fps < band[0]:
        mask[int(band[1]):int(band[2]), :] = 255
    mask = cv2.GaussianBlur(mask, (0, 0), 6)[..., None] / 255.0
    out = (blurred * mask + fr * (1 - mask)).astype(np.uint8)
    proc.stdin.write(out.tobytes())
proc.stdin.close(); proc.wait()
print("frames", len(frames), "with faces", sum(1 for d in dets if d))
