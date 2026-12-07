import json,sys
from faster_whisper import WhisperModel
import numpy as np,wave
def load(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel('medium',device='cpu',compute_type='int8')
out={}
for i in ['01','02','03','04','05','06','07']:
    segs,_=m.transcribe(load(f'wav/{i}.wav'),language='id',word_timestamps=True,vad_filter=False)
    words=[]
    for s in segs:
        for w in s.words: words.append([round(w.start,2),round(w.end,2),w.word])
    out[i]=words
    print(i,' '.join(w[2] for w in words),flush=True)
json.dump(out,open('words.json','w'),ensure_ascii=False,indent=0)
