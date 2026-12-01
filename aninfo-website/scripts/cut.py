"""Cut dead air and retakes from the talking-head clip and tone-map it to SDR.

usage: python3 scripts/cut.py <IMG_5364.MOV> public/source.mp4 [cuts.json]

AI (An Info) editing rules: drop every silence >= MIN_GAP (keeping PAD on each side),
keep only the clean take of repeated lines, first frame = first word.
Writes the kept ranges (source seconds) to cuts.json so the transcript can be remapped.
"""
import json, os, re, subprocess, sys

SRC, OUT = sys.argv[1], sys.argv[2]
CUTS = sys.argv[3] if len(sys.argv) > 3 else 'cuts.json'

# (start, end, cut_silence)
KEEP = [
    (0.72, 75.95, True),     # bangunan, tanah/server, hosting, koordinat/IP ... "itu kan susah diingat."
    # 76.2-93.2: three broken takes of the domain line, dropped
    (93.78, 114.06, True),   # clean take: "Makanya website agar mudah diakses ... domain buat website."
    (114.06, 116.10, False), # room tone kept on purpose: the recap of all analogies starts here
    # 117.0-122.6: "Mungkin penjelasanku segitu..." trails off, dropped
    # 125.9-135.5: first outro take, dropped (the last take is used, as asked)
    (138.50, 141.60, True),  # last outro take: "Kalau kamu yang baru tahu konsep website dengan"
    # 141.60-142.38: "penjelasan tadi" (stumble), dropped
    (142.38, 146.30, True),  # "analogi tadi apakah makin jelas atau makin bingung, coba jawab di komentar."
    # 147.0-148.6: first "Kalau udah jelas," (repeated), dropped
    (149.10, 152.75, True),  # "kalau udah jelas, boleh tinggalin komen sebelum scroll konten lain."
]
MIN_GAP, PAD = 0.28, 0.10

log = subprocess.run(
    ['ffmpeg', '-hide_banner', '-i', SRC, '-af', 'silencedetect=n=-30dB:d=%s' % MIN_GAP, '-f', 'null', '-'],
    capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
ends = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = list(zip(starts, ends))

ranges = []
for a, b, cut in KEEP:
    cur = a
    if cut:
        for s0, s1 in sil:
            if s0 + PAD > cur and s1 - PAD < b and s1 - s0 >= MIN_GAP:
                ranges.append((cur, s0 + PAD))
                cur = s1 - PAD
    ranges.append((cur, b))
ranges = [(round(a, 3), round(b, 3)) for a, b in ranges if b - a > 0.05]

# 1) tone-map iPhone HLG -> SDR at output size (ffmpeg auto-rotates the portrait clip)
TMP = OUT + '.sdr.mov'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-vf',
                'scale=1080:1920,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,'
                'zscale=t=bt709:m=bt709:r=tv,format=yuv420p', '-map', '0:v:0', '-map', '0:a:0',
                '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-c:a', 'pcm_s16le', TMP], check=True)
# 2) keep only the speech ranges
expr = '+'.join(f'between(t,{a},{b})' for a, b in ranges)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', TMP,
                '-vf', f"select='{expr}',setpts=N/FRAME_RATE/TB",
                '-af', f"aselect='{expr}',asetpts=N/SR/TB",
                '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-r', '30', '-c:a', 'aac', '-b:a', '192k',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                '-movflags', '+faststart', OUT], check=True)
os.remove(TMP)
json.dump(ranges, open(CUTS, 'w'), indent=1)
total = sum(b - a for a, b in ranges)
print(f'{len(ranges)} segments, {total:.2f}s kept')
