# Millionaire Habits OS — Motion Studio

Remotion (React) production system for the Millionaire Habits OS video series.

## Projects
| ID | Product | Title | Composition |
|----|---------|-------|-------------|
| 01 | Millionaire Mindset | The Hours Problem (70s, 9:16) | `HoursProblem` |

## Render
```bash
npm install
python3 tools/soundtrack_hours.py src/hours/timeline.json audio/hours-problem   # original score + SFX, stems, master
cp audio/hours-problem/master.wav public/audio/hours-problem.wav
npx remotion render HoursProblem out/the-hours-problem.mp4
# or, without re-rendering picture: mux the master onto the existing video (video stream copied)
ffmpeg -i out/the-hours-problem.v1-original-audio.mp4 -i audio/hours-problem/master.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart out/the-hours-problem.mp4
```
`src/hours/timeline.json` is the single source of timing for both visuals and audio.
Fonts (Prata, Raleway) are bundled locally from @fontsource; grain tiles via `tools/grain.py`.

## Audio
All audio is original and generated in code. See `audio/hours-problem/AUDIO_CREDITS.md` for provenance, licensing and asset hashes.
QC: `python3 tools/qc_sync.py audio/hours-problem/sfx.wav audio/hours-problem/cues.json`
