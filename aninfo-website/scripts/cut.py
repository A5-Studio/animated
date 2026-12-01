"""Cut dead air and retakes from the talking-head clip, tone-map it to SDR,
and close with the separately recorded closing VO.

usage: python3 scripts/cut.py <IMG_5364.MOV> public/source.mp4 scripts/cuts.json \\
         "<Jl Kujang No. 5 28.m4a>" "<Jalan Rawajati Barat III No. 53 7.m4a>"

AI (An Info) editing rules: drop every silence >= MIN_GAP (keeping PAD on each side),
keep only the clean take of repeated lines, first frame = first word.
The clip stops before its own outro; the closing is the new VO (no picture of its own:
the video holds its last frame, which the 'anim' layout keeps off screen).
Writes the kept ranges (clip seconds) to cuts.json.
"""
import json, os, re, subprocess, sys

SRC, OUT = sys.argv[1], sys.argv[2]
CUTS = sys.argv[3] if len(sys.argv) > 3 else 'cuts.json'
VO1 = sys.argv[4] if len(sys.argv) > 4 else None  # "dengan analogi tadi ... coba jawab di komentar ya"
VO2 = sys.argv[5] if len(sys.argv) > 5 else None  # "Jangan lupa like dan follow sebelum scroll konten lain."

# (start, end, cut_silence)
KEEP = [
    (0.72, 75.95, True),     # bangunan, tanah/server, hosting, koordinat/IP ... "itu kan susah diingat."
    # 76.2-93.2: three broken takes of the domain line, dropped
    (93.78, 114.06, True),   # clean take: "Makanya website agar mudah diakses ... domain buat website."
    (114.06, 116.10, False), # room tone kept on purpose: the recap of all analogies starts here
    # 117.0 to the end (the clip's own outro takes): dropped, the closing is the new VO
]
# closing VO pieces: (file, start, end), joined with short gaps
VO_PIECES = [
    (VO1, 1.00, 4.82),  # "dengan analogi tadi, apakah kamu makin ngerti konsep website?"
    (VO1, 5.39, 6.72),  # "coba jawab di komentar ya" (the trailing "sebelum" at 8.3 s is dropped)
    (VO2, 0.72, 3.85),  # "Jangan lupa like dan follow sebelum scroll konten lain."
]
VO_GAP = [0.0, 0.30, 0.40]  # silence before each piece
VO_GAIN_DB = -4.8           # the VO is recorded ~4.8 LU louder than the clip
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

ENC = ['-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-r', '30', '-pix_fmt', 'yuv420p',
       '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2']

MAIN = OUT + '.main.mp4'
if not (os.environ.get('REUSE_MAIN') and os.path.exists(MAIN)):  # REUSE_MAIN=1 skips the slow steps 1-2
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
                    '-af', f"aselect='{expr}',asetpts=N/SR/TB", *ENC, MAIN], check=True)
    os.remove(TMP)
main_dur = sum(b - a for a, b in ranges)

if VO1 and VO2:
    # 3) the closing: VO pieces with short gaps, under the clip's last frame held still
    vo_dur = sum(b - a + g for (_, a, b), g in zip(VO_PIECES, VO_GAP))
    # 3a) build the VO track on its own first (one filter graph per piece is more robust than one big graph)
    pieces = []
    for i, ((f, a, b), gap) in enumerate(zip(VO_PIECES, VO_GAP)):
        w = f'{OUT}.vo{i}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af',
                        f'atrim={a}:{b},asetpts=N/SR/TB,aresample=48000,pan=stereo|c0=c0|c1=c0,highpass=f=80,volume={VO_GAIN_DB}dB,'
                        f'afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse,adelay={int(gap * 1000)}|{int(gap * 1000)}',
                        '-c:a', 'pcm_s16le', w], check=True)
        pieces.append(w)
    VO = OUT + '.vo.wav'
    lst = OUT + '.vo.txt'
    open(lst, 'w').write(''.join(f"file '{os.path.abspath(w)}'\n" for w in pieces))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', VO], check=True)
    # 3b) clip audio + VO after it; the picture holds the clip's last frame
    ms = int(main_dur * 1000)
    fc = f'[0:a]apad=pad_dur={vo_dur + 0.5}[ma];[1:a]adelay={ms}|{ms}[vod];[ma][vod]amix=inputs=2:duration=first:normalize=0[a];' \
         f'[0:v]tpad=stop_mode=clone:stop_duration={vo_dur + 0.5}[v]'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', MAIN, '-i', VO, '-filter_complex', fc,
                    '-map', '[v]', '-map', '[a]', *ENC, '-t', f'{main_dur + vo_dur + 0.5:.3f}', '-movflags', '+faststart', OUT], check=True)
    for w in pieces + [VO, lst]:
        os.remove(w)
    os.remove(MAIN)
    print(f'closing VO starts at {main_dur:.2f}s, {vo_dur:.2f}s long')
else:
    os.replace(MAIN, OUT)

json.dump(ranges, open(CUTS, 'w'), indent=1)
print(f'{len(ranges)} segments, {main_dur:.2f}s of the clip kept')
