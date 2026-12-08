#!/bin/bash
# 4K60 master of WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE, rendered in chunks (video only), then joined and muxed.
set -e
cd "$(dirname "$0")/.."
OUT=out/ambition; mkdir -p $OUT/chunks
TOTAL=$(node -e "const t=require('./src/ambition/timeline.json');console.log(Math.round(t.duration*60))")
STEP=2400
for ((a=0; a<TOTAL; a+=STEP)); do
  b=$((a+STEP-1)); [ $b -ge $TOTAL ] && b=$((TOTAL-1))
  f=$OUT/chunks/c$(printf %05d $a).mp4
  [ -f $f.done ] && continue
  for try in 1 2; do
    if npx remotion render AmbitionDocRender $f --frames=$a-$b --muted --concurrency=4 --crf=12 --image-format=jpeg --jpeg-quality=94 --log=error --timeout=120000; then echo ok > $f.done; break; fi
  done
  rm -rf /tmp/remotion-webpack-bundle-*
  echo "chunk $a-$b of $TOTAL done $(date +%T)"
done
ls $OUT/chunks/c*.mp4 | sort | sed "s#^#file '$PWD/#; s#\$#'#" > $OUT/chunks/list.txt
# house colour encoding (match_first2: full-range yuvj420p, pc / bt470bg) is applied in this same master encode
# glow pass in post: only the bright line-art glows (threshold), like the in-browser SVG glow on the scene layer, so the navy background stays deep (richer palette), then the master encode with the final mix
ffmpeg -y -loglevel error -stats -f concat -safe 0 -i $OUT/chunks/list.txt -i public/ambition/final.wav \
  -filter_complex "[0:v]format=gbrp,split[a][b];[b]scale=1920:1080:flags=area,curves=all='0/0 0.33/0 1/1',gblur=sigma=6,scale=3840:2160:flags=bicubic[g];[a][g]blend=all_mode=screen:all_opacity=0.75,scale=out_range=pc:out_color_matrix=bt601,format=yuvj420p[v]" \
  -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 19 -profile:v high -colorspace bt470bg -color_range pc -r 60 -c:a aac -b:a 320k -movflags +faststart -shortest \
  $OUT/when-your-ambition-exceeds-your-self-image-4k60.mp4
echo "MASTER DONE $(date +%T)"
