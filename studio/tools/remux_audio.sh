#!/bin/bash
# Swap a finished video's soundtrack for a new mix without re-rendering the picture.
# usage: tools/remux_audio.sh <video.mp4> <final.wav>
set -e
v="$1"; a="$2"; tmp="${v%.mp4}.remux.mp4"
ffmpeg -v error -y -i "$v" -i "$a" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest -movflags +faststart "$tmp"
mv "$tmp" "$v"
