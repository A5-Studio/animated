"""Pick the good takes, cut dead air, speed up 1.07x, write cut_raw.mov + scripts/edl.json.

Run from dictate-anak/ with work/raw/IMG_*.MOV, work/wav/IMG_*.wav (16 kHz mono) and
scripts/words.json (faster-whisper word timestamps per clip).
The phone audio is outdoor (fan, birds), so ffmpeg silencedetect finds nothing:
speech is found from a 50 ms RMS envelope instead (on = 6 dB above the clip's
10th-percentile floor), gaps over 0.4 s are cut.
"""
import json, os, subprocess, wave
import numpy as np

SP = 1.07
H, GAP, PRE, POST, MERGE = 0.05, 0.40, 0.10, 0.16, 0.25
# Takes used, in order. Dropped: 5915/5917/5918 (false starts of the opening line),
# 5916 (full opening take, 5919 is cleaner and ends on "Text."), 5923 ("Makanya fitur…", cut off).
CLIPS = ['5919', '5920', '5921', '5922', '5926', '5927', '5930']
END = {'5926': 5.65, '5922': 12.45}  # keep the tail of "terus-terusan"; 5922 ends in noise after "anak"
FIX = {'prom': 'prompt', 'nge': 'nge', '-take': 'tik', 'cloud': 'Claude', 'diktet,': 'dictate,',
       'Dictate': 'dictate', 'Voice': 'voice', 'Text.': 'text.', 'hape': 'HP'}

words = json.load(open('scripts/words.json'))

def speech(c):
    w = wave.open(f'work/wav/IMG_{c}.wav')
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    h = int(16000 * H)
    r = 20 * np.log10(np.sqrt(np.convolve(x**2, np.ones(h) / h, 'same')[::h]) + 1e-9)
    idx = np.where(r > np.percentile(r, 10) + 6)[0]
    dur = len(x) / 16000
    out, a, p = [], idx[0], idx[0]
    for i in idx[1:]:
        if (i - p) * H > GAP: out.append([a * H, (p + 1) * H]); a = i
        p = i
    out.append([a * H, (p + 1) * H])
    out = [[max(0, a - PRE), min(dur, b + POST)] for a, b in out if b - a > 0.1]
    if c in END: out[-1][1] = min(dur, END[c])
    m = []
    for s in out:
        if m and s[0] - m[-1][1] < MERGE: m[-1][1] = s[1]
        else: m.append(s)
    return m

edl, t = [], 0.0
for c in CLIPS:
    for a, b in speech(c):
        n = round((b - a) / SP * 30); b = a + n / 30 * SP
        edl.append(dict(clip=c, a=round(a, 4), b=round(b, 4), o=round(t, 4))); t += n / 30
print('total out', round(t, 2), 's,', len(edl), 'segments')

cap = []
for e in edl:
    for i, (wa, wb, tx) in enumerate(words['IMG_' + e['clip']]):
        if i == 0 and wa == 0: wa = e['a']  # whisper puts the first word at 0.0
        mid = (wa + wb) / 2
        if e['a'] <= mid <= e['b']:
            cap.append([round(e['o'] + (max(wa, e['a']) - e['a']) / SP, 3),
                        round(e['o'] + (min(wb, e['b']) - e['a']) / SP, 3), FIX.get(tx, tx), e['clip']])
json.dump(dict(edl=edl, words=cap, total=t), open('scripts/edl.json', 'w'), ensure_ascii=False, indent=0)

os.makedirs('seg', exist_ok=True)
lst = []
for k, e in enumerate(edl):
    d = e['b'] - e['a']
    vf = f"setpts=(PTS-STARTPTS)/{SP},scale=1080:1920:flags=lanczos,fps=30,setsar=1"
    af = f"aresample=48000,atempo={SP},apad,atrim=0:{d/SP},afade=t=in:d=0.012,afade=t=out:st={d/SP-0.015}:d=0.015"
    p = f'seg/{k:02d}.mov'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(e['a']), '-t', str(d), '-i', f"work/raw/IMG_{e['clip']}.MOV",
                    '-vf', vf, '-af', af, '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', '-pix_fmt', 'yuv420p',
                    '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '1', '-t', str(d / SP), p], check=True)
    lst.append(f"file '{p}'")
open('seg/list.txt', 'w').write('\n'.join(l.replace('seg/', '') for l in lst))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'seg/list.txt', '-c', 'copy', 'cut_raw.mov'], check=True)
