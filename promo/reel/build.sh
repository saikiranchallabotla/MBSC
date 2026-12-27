#!/bin/bash
# ./build.sh makes the English reel, TE=1 ./build.sh the Telugu one (needs Playwright, ffmpeg, Python with numpy)
set -e; out=mbsc-reel${TE:+-telugu}.mp4; cd "$(dirname "$0")"; rm -rf frames
python3 music.py
pids=(); for k in 0 1 2 3; do node shoot.js frames seg $k 4 & pids+=($!); done; for p in "${pids[@]}"; do wait $p; done
[ "$(ls frames | wc -l)" = 1050 ]
/usr/bin/ffmpeg -v error -y -framerate 30 -i frames/%04d.jpg -i music.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 18 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -af "loudnorm=I=-14:TP=-1.5" -ar 48000 -t 35 -movflags +faststart "$out"
