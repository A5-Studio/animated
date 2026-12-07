# usage: master.py in out [voice]   two-pass loudnorm to -14 LUFS / -1.5 dBTP; 'voice' adds the cleanup chain
import json,subprocess,sys,re
inp,out=sys.argv[1],sys.argv[2]
CH="highpass=f=80,afftdn=nf=-30:nr=10,equalizer=f=250:t=q:w=1:g=-2.5,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=9000:t=h:w=2000:g=1.5,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=4," if len(sys.argv)>3 else ""
CH+="aresample=48000"
err=subprocess.run(['ffmpeg','-hide_banner','-i',inp,'-af',CH+',loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
m=json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',err).group(0))
ln=f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
subprocess.run(['ffmpeg','-v','error','-y','-i',inp,'-af',CH+','+ln,'-c:v','copy','-c:a','aac','-b:a','320k','-ac','2','-movflags','+faststart',out],check=True)
r=subprocess.run(['ffmpeg','-hide_banner','-i',out,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
s=r[r.rindex('Summary'):]
print('in',m['input_i'],'LUFS ->', ' '.join(re.findall(r'(I:\s+[-\d.]+ LUFS|LRA:\s+[\d.]+ LU|Peak:\s+[-\d.]+ dBFS)',s)))
