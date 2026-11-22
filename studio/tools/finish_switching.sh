#!/usr/bin/env bash
# Finishing pass for The Hidden Cost of Switching: temporal denoise + gentle grade + contrast-adaptive sharpen
# on each rendered chunk as it lands, then concat + mux the master audio into the delivery files.
set -euo pipefail
cd "$(dirname "$0")/.."
D=out/hc-chunks
VF="hqdn3d=8:6:14:12,eq=contrast=1.04:saturation=1.08:gamma=1.05,cas=0.35,scale=in_range=full:out_range=limited,format=yuv420p"
while :; do
  n=0
  for i in 0 1 2 3 4 5 6 7; do
    [ -s $D/f$i.mp4 ] && { n=$((n+1)); continue; }
    [ -s $D/c$i.mp4 ] || continue
    ffmpeg -v error -y -i $D/c$i.mp4 -vf "$VF" -c:v libx264 -preset slow -crf 15 -fps_mode passthrough \
      -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an $D/f$i.tmp.mp4
    mv $D/f$i.tmp.mp4 $D/f$i.mp4
    echo "finished $i $(date +%T)" >> $D/progress.txt
    n=$((n+1))
  done
  [ $n -eq 8 ] && break
  sleep 60
done
printf "file 'f%d.mp4'\n" 0 1 2 3 4 5 6 7 > $D/flist.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/flist.txt -i audio/hidden-cost/master.wav -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -t 70 -movflags +faststart out/the-hidden-cost-of-switching.mp4
ffmpeg -v error -y -i out/the-hidden-cost-of-switching.mp4 -vf "fps=60" -c:v libx264 -preset slow -crf 18 -maxrate 40M -bufsize 80M \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart out/the-hidden-cost-of-switching-60fps-social.mp4
echo "FINAL DONE $(date +%T)" >> $D/progress.txt
