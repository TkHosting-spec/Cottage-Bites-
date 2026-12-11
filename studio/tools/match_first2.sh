#!/usr/bin/env bash
# Final delivery encode, TikTok / social safe, with the exact LOOK of the first two shorts
# (Who Owns Your First Hour?, Why You Never Feel Good Enough).
# Remotion renders untagged limited-range YUV built with the BT.601 matrix. Players guess BT.709 for HD, which lifts blacks and shifts blues.
# This converts through RGB (so the colours stay exactly as designed) and writes a standard, fully tagged file:
#   H.264 High @ L4.2, yuv420p, BT.709 limited range, 1080x1920, source fps (60), CRF 12, AAC audio copied, faststart.
# (The old delivery was full-range yuvj420p tagged bt470bg: looked right locally but is non-standard for TikTok's transcoder.)
# usage: tools/match_first2.sh <render.mp4>   (replaces the file in place, audio copied)
set -euo pipefail
in="$1"; tmp="${in%.mp4}.tmp-first2.mp4"
ffmpeg -v error -y -i "$in" -vf "scale=in_range=tv:in_color_matrix=bt601:out_range=pc:flags=accurate_rnd+full_chroma_int,format=rgb24,scale=out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -crf 12 -preset slow -profile:v high -level 4.2 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a copy -movflags +faststart "$tmp"
mv "$tmp" "$in"
ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range,color_space -of csv=p=0 "$in"
