#!/usr/bin/env bash
# Renders The Hidden Cost of Switching (8,400 frames, native 120 fps) in 8 chunks, then concatenates them losslessly.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p out/hc-chunks
for i in 0 1 2 3 4 5 6 7; do
  a=$((i * 1050)); b=$((a + 1049))
  f=out/hc-chunks/c$i.mp4
  [ -s "$f" ] && { echo "chunk $i exists"; continue; }
  npx remotion render Switching "$f.tmp.mp4" --frames=$a-$b --props='{"withAudio":false}' --crf=16 --image-format=jpeg --jpeg-quality=95 --concurrency=4 --muted --timeout=240000 >> out/hc-chunks/log.txt 2>&1 \
    || npx remotion render Switching "$f.tmp.mp4" --frames=$a-$b --props='{"withAudio":false}' --crf=16 --image-format=jpeg --jpeg-quality=95 --concurrency=4 --muted --timeout=480000 >> out/hc-chunks/log.txt 2>&1
  mv "$f.tmp.mp4" "$f"
  echo "chunk $i done $(date +%T)" >> out/hc-chunks/progress.txt
done
printf "file 'c%d.mp4'\n" 0 1 2 3 4 5 6 7 > out/hc-chunks/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/hc-chunks/list.txt -c copy out/the-hidden-cost-of-switching.render-source.mp4
echo "ALL DONE $(date +%T)" >> out/hc-chunks/progress.txt
