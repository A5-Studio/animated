"""Render the screen recording with timed zooms into a 452x978 layer.
Usage: python3 zoom.py <input.mp4> <output.mp4>
Keyframes: (time s, zoom, center x, center y) in source pixels (1170x2532)."""
import subprocess, sys
from PIL import Image
SRC_W, SRC_H, OUT_W, OUT_H, FPS = 1170, 2532, 452, 978, 30
K = [  # holds are pairs of identical keyframes; moves between them are eased
 (0.0,1,585,1266),(0.4,1,585,1266),(1.0,1.7,585,2250),(2.5,1.7,585,2250),
 (3.1,1.45,585,1980),(4.8,1.45,585,1980),(5.4,1,585,1266),
 (5.6,1,585,1266),(6.2,1.5,585,860),(7.6,1.5,585,860),(8.2,1,585,1266),
 (8.8,1,585,1266),(9.4,1.6,585,1600),(16.4,1.6,585,1600),
 (17.9,1.45,585,1980),(21.1,1.45,585,1980),(21.6,1,585,1266),
 (21.9,1,585,1266),(22.4,1.5,585,920),(23.3,1.5,585,920),(23.4,1.2,620,900),
 (24.0,1.35,650,760),(99,1.35,650,760)]
def ease(u): return u*u*(3-2*u)
def at(t):
    for a,b in zip(K,K[1:]):
        if t<=b[0]:
            u=ease(max(0,min(1,(t-a[0])/(b[0]-a[0]))))
            return [a[i]+(b[i]-a[i])*u for i in (1,2,3)]
    return K[-1][1:]
inp,out=sys.argv[1:3]
dec=subprocess.Popen(['ffmpeg','-v','error','-i',inp,'-vf',f'fps={FPS}','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{OUT_W}x{OUT_H}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
n=0;fs=SRC_W*SRC_H*3
while True:
    buf=dec.stdout.read(fs)
    if len(buf)<fs: break
    z,cx,cy=at(n/FPS); w,h=SRC_W/z,SRC_H/z
    x=min(max(cx-w/2,0),SRC_W-w); y=min(max(cy-h/2,0),SRC_H-h)
    im=Image.frombuffer('RGB',(SRC_W,SRC_H),buf).resize((OUT_W,OUT_H),Image.LANCZOS,box=(x,y,x+w,y+h))
    enc.stdin.write(im.tobytes()); n+=1
enc.stdin.close(); enc.wait(); print(n,'frames')
