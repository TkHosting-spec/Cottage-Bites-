# Millionaire Habits OS — Motion Studio

Remotion (React) production system for the Millionaire Habits OS video series.

## Projects
| ID | Product | Title | Composition |
|----|---------|-------|-------------|
| 01 | Millionaire Mindset | The Hours Problem (70s, 9:16, 30 fps) | `HoursProblem` |
| 02 | Daily Habits & Routines | The Compound Effect (70s, 9:16, native 120 fps) | `CompoundEffect` (review cut: `CompoundEffectReview`, 30 fps) |
| 03 | Confidence Accelerator | The Confidence Loop (70s, 9:16, native 120 fps) | `ConfidenceLoop` (review cut: `ConfidenceLoopReview`, 30 fps) |
| 04 | Morning Mastery | The First-Hour Advantage (70s, 9:16, native 120 fps) | `FirstHour` (review cut: `FirstHourReview`, 30 fps) |
| 05 | The Focus OS | The Hidden Cost of Switching (70s, 9:16, native 120 fps, real-time 3D) | `Switching` (review cut: `SwitchingReview`, 30 fps) |
| DOC | Millionaire Mindset | The Psychology of Wealth (17:54, 16:9, 4K UHD, native 120 fps) | `PsychologyOfWealth` (review: `PsychologyOfWealthReview`, 720p30) |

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

## Project 02 — The Compound Effect (120 fps)
Every animated value is a continuous function of time (`t = frame / fps`), so the 120 fps master contains
genuinely distinct frames, and the 30 fps review composition renders the identical timeline.
```bash
python3 tools/soundtrack_compound.py src/compound/timeline.json audio/compound-effect   # original score + SFX
cp audio/compound-effect/master.wav public/audio/compound-effect.wav
npx remotion render CompoundEffectReview out/compound-review.mp4 --scale=0.5            # fast review
npx remotion render CompoundEffect out/the-compound-effect-120fps.mp4 --crf=16 --image-format=jpeg --jpeg-quality=95
python3 tools/qc_frames.py out/the-compound-effect-120fps.mp4                         # 8,400 unique frames check
python3 tools/qc_sync.py audio/compound-effect/sfx.wav audio/compound-effect/cues.json
```
Source: `src/compound/` (world/camera/projection, generative roots & tree, overlay typography). Audio provenance: `audio/compound-effect/AUDIO_CREDITS.md`.

## Project 03 — The Confidence Loop (120 fps)
```bash
python3 tools/soundtrack_confidence.py src/confidence/timeline.json audio/confidence-loop
cp audio/confidence-loop/master.wav public/audio/confidence-loop.wav
npx remotion render ConfidenceLoop out/the-confidence-loop.render-source.mp4 --crf=16 --image-format=jpeg --jpeg-quality=95
# delivery encode: broadcast-range BT.709 + mastered audio
ffmpeg -i out/the-confidence-loop.render-source.mp4 -i audio/confidence-loop/master.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 14 -fps_mode passthrough \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -t 70 -movflags +faststart out/the-confidence-loop.mp4
python3 tools/qc_frames.py out/the-confidence-loop.mp4
```
Source: `src/confidence/` (threshold corridor, figure choreography, evidence network, living loop, overlay).

## Documentary — The Psychology of Wealth (4K UHD, 120 fps)
Docs: `docs/psychology-of-wealth/` (narration script, cue sheet, subtitles, SOURCES claim register, audio credits).
```bash
python3 tools/doc_timeline.py docs/psychology-of-wealth/script.json src/doc/timeline.json   # [--measured durations.json] after recording
python3 tools/soundtrack_doc.py src/doc/timeline.json audio/psychology-of-wealth
python3 tools/doc_captions.py src/doc/timeline.json docs/psychology-of-wealth
for i in 1 2 3 4 5 6; do tools/render_doc_chunk.sh $i; done                                # ~9 h on 4 CPUs (measured ~4 fps)
# assemble: concat chunks (stream copy) + score + subtitle track — see tools/assemble_doc.sh
```

## Project 04 — The First-Hour Advantage (120 fps)
```bash
python3 tools/soundtrack_firsthour.py src/morning/timeline.json audio/first-hour
cp audio/first-hour/master.wav public/audio/first-hour.wav
npx remotion render FirstHour out/the-first-hour-advantage.render-source.mp4 --crf=16 --image-format=jpeg --jpeg-quality=95
ffmpeg -i out/the-first-hour-advantage.render-source.mp4 -i audio/first-hour/master.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 14 -fps_mode passthrough \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -t 70 -movflags +faststart out/the-first-hour-advantage.mp4
python3 tools/qc_frames.py out/the-first-hour-advantage.mp4
```
Source: `src/morning/`. `timeline.json` drives both the picture and the audio. `theme.ts` holds the palette sampled from the guide. `lib.tsx` holds the kinetic type, seven-segment clock, guide-style cards and the cover sun. Each scene lives in its own file, `S1`–`S6`.

## Project 05 — The Hidden Cost of Switching (real-time 3D, 120 fps)
Real-time PBR 3D with Three.js and React Three Fiber, rendered through Remotion with software WebGL. It uses:
- physically based materials and a procedural studio reflection environment;
- soft shadow maps and a rect-area monitor light;
- a volumetric lamp beam shader and Voronoi fracture geometry;
- extruded 3D type (Outfit TTF);
- post-processing: depth of field, bloom, then a grade pass (vignette, grain, chromatic aberration, whip blur).

```bash
python3 tools/soundtrack_switching.py src/switching/timeline.json audio/hidden-cost
cp audio/hidden-cost/master.wav public/audio/hidden-cost.wav
tools/render_switching_chunks.sh          # 8 × 1,050-frame chunks (~3.2 s/frame on 4 CPUs), then a lossless concat
ffmpeg -i out/the-hidden-cost-of-switching.render-source.mp4 -i audio/hidden-cost/master.wav -map 0:v -map 1:a \
  -vf "scale=in_range=full:out_range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 14 -fps_mode passthrough \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 320k -t 70 -movflags +faststart out/the-hidden-cost-of-switching.mp4
```
Source files in `src/switching/`:
- `timeline.json`: drives the picture and the sound.
- `camera.ts`: the shot list, as spline camera moves.
- `models.tsx`: the 3D asset library.
- `fracture.ts`: Voronoi slab fracture.
- `Type3D.tsx`: extruded per-glyph type.
- `textures.ts`: the live UI screens.
- `Post.tsx`: the post-processing chain.
- `Switching.tsx`: the scene orchestration.

**Hardware note:** no GPU is available here. Blender Cycles measured 52 s per frame, which is about 121 hours for this film, and Eevee needs a GPU. That's why this production uses rasterised PBR rather than path tracing.
