"""Per-frame voice level (0-1) of public/source.mp4 -> src/level.json, drives the sound-wave icons."""
import json, subprocess, numpy as np
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/source.mp4', '-ac', '1', '-ar', '48000', '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.int16).astype(float) / 32768
n = 1600  # one frame at 30 fps
db = 20 * np.log10(np.sqrt([np.mean(x[i:i + n] ** 2) for i in range(0, len(x) - n + 1, n)]) + 1e-9)
lo, hi = np.percentile(db, 15), np.percentile(db, 97)
v = np.clip((db - lo) / (hi - lo), 0, 1)
json.dump([round(float(a), 2) for a in v], open('src/level.json', 'w'))
print(len(v), 'frames')
