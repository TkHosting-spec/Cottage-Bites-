#!/usr/bin/env bash
# Re-encode a Remotion render to the exact colour encoding of the first two shorts (Who Owns Your First Hour?,
# Why You Never Feel Good Enough): full-range yuvj420p, tagged pc / bt470bg. Untagged limited-range yuv420p
# (renders from Value onward) gets decoded with the wrong matrix/range by many players: lifted blacks, shifted blues.
# usage: tools/match_first2.sh <render.mp4>   (replaces the file in place, audio copied)
set -euo pipefail
in="$1"; tmp="${in%.mp4}.tmp-first2.mp4"
ffmpeg -v error -y -i "$in" -vf "scale=in_range=tv:out_range=pc:in_color_matrix=bt601:out_color_matrix=bt601,format=yuvj420p" \
  -c:v libx264 -crf 13 -preset slow -profile:v high -colorspace bt470bg -color_range pc -c:a copy -movflags +faststart "$tmp"
mv "$tmp" "$in"
ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range,color_space -of csv=p=0 "$in"
