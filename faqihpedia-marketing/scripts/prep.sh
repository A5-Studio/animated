#!/usr/bin/env bash
# Build public/source.mp4 from the raw phone clip (IMG_5300.MOV):
# - crop ~9% off the bottom (keeps 9:16), 30fps
# - denoise (RNNoise model bd.rnnn from richardpl/arnndn-models + light FFT denoise), then -14 LUFS
set -euo pipefail
IN="$1"; HERE="$(cd "$(dirname "$0")" && pwd)"
ffmpeg -y -i "$IN" \
  -vf "crop=982:1746:49:0,scale=1080:1920:flags=lanczos,fps=30" \
  -af "arnndn=m=$HERE/bd.rnnn:mix=0.85,afftdn=nr=8:nf=-45:tn=1,highpass=f=90,acompressor=threshold=-24dB:ratio=3:attack=5:release=80:makeup=4,loudnorm=I=-14:TP=-1.5:LRA=7" \
  -ar 48000 -c:v libx264 -crf 16 -preset fast -c:a aac -b:a 192k "$HERE/../public/source.mp4"
