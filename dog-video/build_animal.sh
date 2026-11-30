#!/usr/bin/env bash
# Build everything for one animal: video, thumbnails, and the Short with cover.
# usage: ./build_animal.sh panda|fox|elephant|cat|dog [preview_dir]
set -euo pipefail
cd "$(dirname "$0")"
s="$1"; prev="${2:-}"
out=$(python3 -c "import subjects as m; d=m.SUBJECTS['$s']; print(d['out_dir'], d['video'], d['prefix'])")
read -r dir video prefix <<<"$out"
python3 make_dog_video_v2.py --subject "$s" ${prev:+--preview "$prev"}
python3 make_thumbnail.py --subject "$s"
ffmpeg -v error -y -loop 1 -framerate 30 -t 0.5 -i "$dir/${prefix}thumbnail_shorts_1080x1920.png" -i "$dir/$video" \
  -filter_complex "[0:v]format=yuv420p,setsar=1[c];[1:v]setsar=1[m];[c][m]concat=n=2:v=1:a=0[v];[1:a]adelay=500|500[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k \
  -movflags +faststart "$dir/${video%_vertical.mp4}_short_with_cover.mp4"
rm -rf __pycache__
