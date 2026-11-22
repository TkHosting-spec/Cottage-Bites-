# Audio Provenance & Licensing Record: *The Hidden Cost of Switching*

**Project:** Millionaire Habits OS · Project 05 · The Focus OS: *The Hidden Cost of Switching* (70 s, 9:16, 120 fps)
**Date produced:** 22 November 2026

## Summary

| Question | Answer |
|---|---|
| Third-party music used? | **No** |
| Samples, sample packs or stock SFX used? | **No.** No recorded audio of any kind. |
| Online AI music or SFX services used? | **No** |
| Recognisable melodies, songs or film-score quotations? | **No.** Original composition: D (focus) → dissonant D/D#/C cycle (tension) → C# cluster (fracture) → D major (control and resolution), 100–120 BPM. |
| Attribution required? | **No** |
| Cleared for commercial use (monetised YouTube, ads, promos)? | **Yes.** No third-party rights exist in the audio. |
| Content ID risk | **Minimal.** The audio is newly synthesised, so it cannot match third-party reference files. |

## How the audio was made

All sound is generated mathematically by `studio/tools/soundtrack_switching.py`, using the shared engine `studio/tools/audiolib.py`. No audio file is read as input.

**Instruments**
- **Music:** felt piano, plucks, supersaw pads, strings, a choir texture, bass and a detuned "wavering" pad (for the struggle to refocus).
- **Sound design** (all original synthesis, none of it any platform's real alert sound):
  - typing clicks;
  - struck-glass notification tones;
  - phone buzz;
  - window pops and suction closes;
  - floor crackle, rumble and glass shatters;
  - shard pass-bys;
  - the chamber's ascending glass ticks;
  - block thuds;
  - muffled knocks as distractions meet the glass;
  - whooshes, risers and impacts.
- **Space:** synthetic convolution reverbs.

**Timing and sync.** Every cue comes from `studio/src/switching/timeline.json`, the same file that drives the 3D animation. This covers:
- the notification that breaks focus;
- each interruption and window pop in the switching cycle;
- the crack, the split and the type shattering;
- the snap-away versus the slow return;
- each window closing;
- the chamber rising;
- every block of the compounding tower;
- the final impact.

Sync QC on the SFX stem (`tools/qc_sync.py`) measured a median error of 2 ms across 49 transient cues; all were within about one 30 fps frame.

**Mix and master.**
- Integrated loudness is −14.0 LUFS (YouTube reference), with a true-peak ceiling of −1.2 dBTP.
- The dynamic arc is deliberate:
  - calm concentration;
  - a sudden drop when the notification lands;
  - rising tension through the switching cycle;
  - the fracture;
  - a heavy, effortful return;
  - controlled rhythm as focus is rebuilt;
  - the final impact.

**Deterministic.** Fixed seeds mean re-running the generator reproduces the files.

**Regenerate:** `python3 tools/soundtrack_switching.py src/switching/timeline.json audio/hidden-cost`

## Software used (tools only; no licence obligations attach to the audio produced)

| Tool | Role | Licence |
|---|---|---|
| NumPy | Signal generation | BSD-3-Clause |
| SciPy | Filters, convolution, WAV I/O | BSD-3-Clause |
| FFmpeg | 24-bit packing, AAC encode, mux, EBU R128 measurement | LGPL/GPL (tool use only) |

## Delivered assets

| File | Content |
|---|---|
| `master.wav` | Final stereo master, 48 kHz / 24-bit |
| `music.wav` | Music stem |
| `sfx.wav` | Sound-effects stem |
| `vo-bed.wav` | Bed with the voice band carved out, −6 dB, in case a voiceover is added later |
| `cues.json` | Every cue time, plus the loudness measurements |

## Visual assets

All visuals are real-time 3D generated in code (Three.js / React Three Fiber in `studio/src/switching/`): procedurally modelled geometry, PBR materials, procedural textures, a procedural reflection environment, shadow-mapped lights, volumetric beam shaders, Voronoi fracture geometry and extruded 3D type. There are no stock images, stock footage or third-party graphics. The typeface is Outfit (SIL Open Font License), bundled locally as TTF files. The palette and design language are taken from The Focus OS guide.
