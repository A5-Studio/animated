"""Cut every clip in src/edit.json out of the raw footage into public/clips/<id>.mp4.

usage: python3 scripts/prep_clips.py <raw footage dir>
Each clip gets a 0.5 s handle on both sides (transitions overlap) and its last
frame is held if the source runs out.
"""
import json, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

RAW = sys.argv[1]
E = json.load(open("src/edit.json"))
HANDLE = 0.5


def job(c):
    dur = c["to"] - c["from"] + 2 * HANDLE
    start = max(0.0, c["in"] - HANDLE)
    pre = HANDLE - (c["in"] - start)  # handle we could not take from the source -> pad at the front
    if c.get("screen"):
        # play the recording up to srcEnd, then hold that frame (no WhatsApp)
        # blur the other people's usernames/avatars visible on the profile page
        blur = "".join(
            f"[v{i}]split[a{i}][b{i}];[b{i}]crop={r['w']}:{r['h']}:{r['x']}:{r['y']},boxblur=28:4[c{i}];"
            f"[a{i}][c{i}]overlay={r['x']}:{r['y']}:enable='between(t,{r['from']},{r['to']})'[v{i+1}];"
            for i, r in enumerate(c.get("censor", [])))
        n = len(c.get("censor", []))
        sk = c.get("skip")  # [from, to] of the recording to drop (blank loading page)
        skip = f"select='not(between(t,{sk[0]},{sk[1]}))',setpts=N/FRAME_RATE/TB," if sk else ""
        vf = (f"[0:v]null[v0];{blur}[v{n}]trim=0:{c['srcEnd']},setpts=PTS-STARTPTS,{skip}fps=30,scale=888:1920:flags=lanczos,"
              f"tpad=start_duration={HANDLE}:start_mode=clone:stop_duration={dur}:stop_mode=clone")
        args = ["-i", f"{RAW}/{c['src']}"]
    else:
        vf = (f"fps=30,scale=1080:1920:flags=lanczos,eq=saturation=1.08:contrast=1.03,"
              f"tpad=start_duration={pre:.3f}:start_mode=clone:stop_duration=2:stop_mode=clone")
        args = ["-ss", f"{start:.3f}", "-i", f"{RAW}/{c['src']}"]
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-t", f"{dur:.3f}", "-an",
                    "-filter_complex" if c.get("screen") else "-vf", vf,
                    "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
                    "-g", "15", f"public/clips/{c['id']}.mp4"], check=True)
    return c["id"]


with ThreadPoolExecutor(4) as ex:
    for i in ex.map(job, E["clips"]): print("ok", i)
