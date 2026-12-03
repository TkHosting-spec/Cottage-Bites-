#!/bin/bash
# 4K60 master of THE HABITS YOU REPEAT ARE DECIDING YOUR FUTURE, rendered in chunks (video only), then joined and muxed.
set -e
cd "$(dirname "$0")/.."
OUT=out/repeat; mkdir -p $OUT/chunks
TOTAL=$(node -e "const t=require('./src/repeat/timeline.json');console.log(Math.round(t.duration*60))")
STEP=2400
for ((a=0; a<TOTAL; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=$OUT/chunks/c$(printf %05d $a).mp4
  [ -f $f.done ] && continue
  for try in 1 2; do
    if npx remotion render HabitsDocRender $f --frames=$a-$b --muted --concurrency=4 --crf=12 --image-format=jpeg --jpeg-quality=94 --log=error --timeout=120000; then echo ok > $f.done; break; fi
  done
  rm -rf /tmp/remotion-webpack-bundle-*
  echo "chunk $a-$b of $TOTAL done $(date +%T)"
done
ls $OUT/chunks/c*.mp4 | sort | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/chunks/list.txt
# glow pass in post (same look as the in-browser SVG glow, ~8x cheaper), then the master encode with the final mix
ffmpeg -y -loglevel error -stats -f concat -safe 0 -i $OUT/chunks/list.txt -i public/repeat/final.wav \
  -filter_complex "[0:v]format=gbrp,split[a][b];[b]gblur=sigma=12.6[g];[a][g]blend=all_mode=screen:all_opacity=0.6,format=yuv420p[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 16 -profile:v high -r 60 -c:a aac -b:a 320k -movflags +faststart -shortest \
  $OUT/the-habits-you-repeat-are-deciding-your-future-4k60.mp4
echo "MASTER DONE $(date +%T)"
