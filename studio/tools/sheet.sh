#!/bin/bash
# usage: sheet.sh video out.jpg frame1 frame2 ... (labels each tile with its frame number)
V=$1; O=$2; shift 2; T=$(mktemp -d)
for fr in "$@"; do
  ffmpeg -loglevel error -y -i "$V" -vf "select=eq(n\,$fr),drawtext=text='$fr':x=10:y=10:fontsize=28:fontcolor=red" -vframes 1 "$T/$(printf %05d $fr).png"
done
montage "$T"/*.png -tile 3x -geometry +4+4 -background '#555' "$O"; rm -rf "$T"
