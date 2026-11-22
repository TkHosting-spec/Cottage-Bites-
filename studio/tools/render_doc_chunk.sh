#!/bin/bash
# Renders one contiguous chunk of the 4K/120 documentary master (video only; audio is muxed at assembly).
# usage: tools/render_doc_chunk.sh <index 1-6>
set -e
cd "$(dirname "$0")/.."
TOTAL=$(python3 -c "import json,math; print(math.ceil(json.load(open('src/doc/timeline.json'))['duration']*120))")
SIZE=24000
I=$1
START=$(( (I-1)*SIZE ))
END=$(( I*SIZE - 1 ))
if [ $END -ge $TOTAL ]; then END=$(( TOTAL - 1 )); fi
echo "chunk $I: frames $START-$END of $TOTAL"
npx remotion render PsychologyOfWealth out/pow-chunks/chunk$I.mp4 --frames=$START-$END --muted \
  --concurrency=4 --crf=16 --image-format=jpeg --jpeg-quality=95 --color-space=bt709 --pixel-format=yuv420p --log=error
echo "chunk $I done"
