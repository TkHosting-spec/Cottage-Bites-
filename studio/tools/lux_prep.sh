#!/bin/bash
# Upscale the Cycles frames (864x1536) to 1080x1920 for LuxFilm1: lanczos + a light unsharp, skipping frames already done.
# usage: tools/lux_prep.sh [shot ...]   (default: every shot in out/luxury/frames)
cd "$(dirname "$0")/.."
SRC=out/luxury/frames; DST=public/luxury/seq
SHOTS=${@:-$(ls $SRC)}
for s in $SHOTS; do
  mkdir -p $DST/$s
  for f in $SRC/$s/[0-9]*.jpg; do
    o=$DST/$s/$(basename $f)
    [ -s "$o" ] && [ "$o" -nt "$f" ] && continue
    [ $(stat -c %s "$f") -lt 1000 ] && continue  # Blender's placeholder for a frame still rendering
    nice -n 15 ffmpeg -y -loglevel error -i "$f" -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.45:5:5:0" -q:v 2 "$o"
  done
  echo "$s: $(ls $DST/$s | wc -l) frames"
done
