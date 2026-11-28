# A Bigger Income Doesn't Guarantee a Richer Life (long-form documentary)

- **Format:** 3840×2160, native 120 fps, 547.0 s (9:07), 65,640 frames, H.264 plus AAC.
- **Identity:** brand palette (navy #0F131C, panels #182030, silver #D9E3F2, Electric Blue #397DFF / #8DB5FF / #1F4FB8), Prata plus Raleway, guide cards, numbered badges, moonlit mountains, starfield. No human figures.
- **Structure:** intro, Ch1 Income Is Not Wealth, Ch2 The Lifestyle Inflation Trap, Ch3 The Psychology of Spending, Ch4 Consumption vs Ownership, Ch5 What You Keep, Ch6 Time, Patience and Compounding, Ch7 Building a Wealth System, Conclusion: What Makes a Life Rich? No promotion, no CTA, no end card.

## Files
- `script_src.txt`, `script.json`: narration (1,255 words).
- `RESEARCH_NOTES.md`: sources, caveats and illustrative calculations (`tools/richer_numbers.py` reproduces every figure).
- `src/richer/Scenes.tsx`: 28 parametric scenes. `Doc.tsx`: the composition (cuts, dissolves, camera push and drift). `Thumb.tsx`: 1280×720 thumbnail.
- `tools/richer_timeline.py`: paragraph timings to `timeline.json` (153 shots, mean 3.58 s).
- `tools/soundtrack_richer.py`: score, SFX and final mix. Credits are in `audio/richer/AUDIO_CREDITS.md`.

## Rebuild
```
python3 tools/richer_timeline.py audio/richer/vo/timings.json 547.0
python3 tools/soundtrack_richer.py src/richer/timeline.json audio/richer/vo/timings.json audio/richer/vo/richer-vo-algenib.mp3 audio/richer
npx remotion render RicherDoc out/richer/video.mp4 --scale=2 --muted   # chunked in practice
npx remotion still RicherThumb out/richer/thumbnail-1280x720.png
```
