import json,subprocess,re
SP=1/0.7
PRE,POST=0.10,0.14
words=json.load(open('words.json'))
clips=['01','02','03','04','05','06','07']
drop={'01':[(16.6,23.72)]}  # first take of "Sejajar sama ... CapCut" (retake follows)
segs=[]
for c in clips:
    log=subprocess.run(['ffmpeg','-i',f'wav/{c}.wav','-af','silencedetect=n=-35dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
    st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]
    en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'wav/{c}.wav']))
    sil=list(zip(st,en+[dur]*(len(st)-len(en))))
    speech=[];cur=0
    for a,b in sil:
        if a>cur: speech.append((cur,a))
        cur=b
    if cur<dur: speech.append((cur,dur))
    out=[]
    for a,b in speech:
        a=max(0,a-PRE);b=min(dur,b+POST)
        for da,db in drop.get(c,[]):
            if a<da<b: b=da
            if a<db<b and a>=da-0.01: a=db
            if da<=a and b<=db: a=b
        if b-a>0.15: out.append([a,b])
    # merge overlaps
    m=[]
    for s in out:
        if m and s[0]<=m[-1][1]+0.02: m[-1][1]=max(m[-1][1],s[1])
        else: m.append(s)
    for a,b in m: segs.append((c,round(a,3),round(b,3)))
t=0;edl=[]
for c,a,b in segs:
    n=round((b-a)/SP*30); b=round(a+n/30*SP,4); d=n/30; edl.append(dict(clip=c,a=a,b=b,o=round(t,3))); t+=d
print('total out',round(t,2))
for e in edl: print(e)
# map words
cap=[]
for e in edl:
    for w in words[e['clip']]:
        mid=(w[0]+w[1])/2
        if e['a']<=mid<=e['b']:
            cap.append([round(e['o']+(max(w[0],e['a'])-e['a'])/SP,3),round(e['o']+(min(w[1],e['b'])-e['a'])/SP,3),w[2].strip(),e['clip']])
json.dump(dict(edl=edl,words=cap,total=t),open('edl.json','w'),ensure_ascii=False,indent=0)
# ffmpeg, one segment at a time
import os
os.makedirs('seg',exist_ok=True)
lst=[]
for k,e in enumerate(edl):
    d=e['b']-e['a']
    vf=f"setpts=(PTS-STARTPTS)/{SP},scale=1080:1920:flags=lanczos,fps=30,setsar=1"
    af=f"aresample=48000,atempo={SP},apad,atrim=0:{d/SP},afade=t=in:d=0.012,afade=t=out:st={d/SP-0.015}:d=0.015"
    p=f'seg/{k:02d}.mov'
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(e['a']),'-t',str(d),'-i',f"src/{e['clip']}.mov",'-vf',vf,'-af',af,'-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-c:a','pcm_s16le','-ar','48000','-ac','1','-t',str(d/SP),p],check=True)
    lst.append(f"file '{p}'")
open('seg.txt','w').write('\n'.join(lst))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i','seg.txt','-c','copy','cut_raw.mov'],check=True)
