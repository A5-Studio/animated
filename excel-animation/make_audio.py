"""Synthesize an original soundtrack for pip_excel_vertical.mp4:
a light chiptune loop + a click for each frame where cells get colored,
plus a success chime when Pip is finished. Writes a stereo WAV.
usage: python3 make_audio.py [out.wav] [fill_seconds]   (video = 1 + fill + 4 s)"""
import sys, wave
import numpy as np
from make_video import count_at, FPS

SR = 44100
FILL_S = int(sys.argv[2]) if len(sys.argv) > 2 else 15
DUR = 1 + FILL_S + 4.0
INTRO, FILL = FPS, FILL_S * FPS
out = np.zeros(int(SR * DUR))

def note_hz(n):  # MIDI -> Hz
    return 440 * 2 ** ((n - 69) / 12)

def tone(freq, length, vol, wave_type="square", decay=6.0):
    t = np.arange(int(SR * length)) / SR
    if wave_type == "square":
        w = np.sign(np.sin(2 * np.pi * freq * t)) * 0.5 + 0.5 * np.sin(2 * np.pi * freq * t)
    elif wave_type == "tri":
        w = 2 / np.pi * np.arcsin(np.sin(2 * np.pi * freq * t))
    else:
        w = np.sin(2 * np.pi * freq * t)
    env = np.exp(-decay * t) * np.minimum(1, t * 400)
    return w * env * vol

def add(sig, at):
    i = int(at * SR)
    j = min(len(out), i + len(sig))
    if i < len(out):
        out[i:j] += sig[: j - i]

# --- music: original 4-chord loop at 120 bpm (C - Am - F - G) ---
beat = 0.5
chords = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]
bass = [36, 33, 29, 31]
music_end = INTRO / FPS + FILL / FPS
bar = 0
t = 0.0
while t < music_end:
    ch = chords[bar % 4]
    add(tone(note_hz(bass[bar % 4]), beat * 4, 0.10, "tri", 1.2), t)
    pattern = [0, 1, 2, 1, 0, 2, 1, 2]           # eighth-note arpeggio
    for k, p in enumerate(pattern):
        add(tone(note_hz(ch[p] + 12), 0.22, 0.035, "square", 9), t + k * beat / 2)
    for k in range(4):                           # soft hi-hat
        noise = np.random.default_rng(bar * 4 + k).uniform(-1, 1, int(SR * 0.04))
        add(noise * np.exp(-np.arange(len(noise)) / SR * 90) * 0.02, t + k * beat + beat / 2)
    t += beat * 4
    bar += 1
# fade the music out right before the finish
fs, fe = int((music_end - 0.4) * SR), int(music_end * SR)
out[fs:fe] *= np.linspace(1, 0, fe - fs)
out[fe:] = 0

# --- clicks: one per frame where new cells were colored; pitch rises with progress ---
prev = 0
for f in range(FILL):
    n = count_at(f, FILL)
    if n > prev:
        at = (INTRO + f) / FPS
        prog = n / 4096
        vol = 0.22 if n <= 64 and f < 64 else 0.09            # louder single clicks at the start
        click = tone(1400 + 1400 * prog, 0.025, vol, "sine", 160)
        noise = np.random.default_rng(f).uniform(-1, 1, len(click)) * np.exp(-np.arange(len(click)) / SR * 300) * vol * 0.5
        add(click + noise, at)
    prev = n

# --- finish chime: rising arpeggio + sustained chord ---
end = music_end
for k, n in enumerate([72, 76, 79, 84]):
    add(tone(note_hz(n), 0.6, 0.12, "tri", 4), end + k * 0.09)
for n in (60, 64, 67, 72):
    add(tone(note_hz(n), 3.0, 0.05, "sine", 1.0), end + 0.4)
# tiny squeaks while Pip waves
for k in range(3):
    add(tone(note_hz(88 + k), 0.12, 0.05, "sine", 20), end + 1.2 + k * 0.8)

out = out / max(1e-9, np.abs(out).max()) * 0.85
st = np.stack([out, out], axis=1)
pcm = (st * 32767).astype(np.int16)
with wave.open(sys.argv[1] if len(sys.argv) > 1 else "soundtrack.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
