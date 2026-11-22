# Audio Provenance & Licensing Record: *The First-Hour Advantage*

**Project:** Millionaire Habits OS · Project 04 · Morning Mastery: *The First-Hour Advantage* (70 s, 9:16, 120 fps)
**Date produced:** 22 November 2026

## Summary

| Question | Answer |
|---|---|
| Third-party music used? | **No** |
| Samples, sample packs or stock SFX used? | **No.** No recorded audio of any kind. |
| Online AI music or SFX services used? | **No** |
| Recognisable melodies, songs or film-score quotations? | **No.** Original composition: A minor (anticipation) → C major (resolution), 109–120 BPM. |
| Attribution required? | **No** |
| Cleared for commercial use (monetised YouTube, ads, promos)? | **Yes.** No third-party rights exist in the audio. |
| Content ID risk | **Minimal.** The audio is newly synthesised, so it cannot match third-party reference files. |

## How the audio was made

All sound is generated mathematically by `studio/tools/soundtrack_firsthour.py`, using the shared engine `studio/tools/audiolib.py`. No audio file is read as input.

**Instruments**
- **Music:** felt piano, plucks, supersaw pads, strings, a choir texture, bass and a granular "chaos" bed.
- **Sound design:** clock ticks, an LED digit flip, phone buzz, notification pips (original two-tone sine design, not any platform's alert sound), water pour, pen scratches, block thuds, a glass snap, heartbeat, whooshes, risers, reverse swells and cinematic impacts.
- **Space:** synthetic convolution reverbs.

**Timing and sync.** Every cue comes from `studio/src/morning/timeline.json`, the same file that drives the animation. This covers:
- the clock flip and the three close-up cuts;
- each word slam;
- all 12 notifications and 16 distractions;
- the decision freeze and the tether cut;
- every action in the momentum sequence, plus the block drops and timer ticks;
- the first-hour pulse and the arpeggio as the rows lock in;
- the dive, the reveal, the hard cut and the final hit.

Sync QC on the SFX stem (`tools/qc_sync.py`) measured a median error of 2 ms across 84 transient cues; all were within one 30 fps frame.

**Mix and master.**
- Integrated loudness is −14.0 LUFS (YouTube reference), with a true-peak ceiling of −1.2 dBTP.
- The dynamic arc is deliberate:
  - anticipation;
  - a build;
  - silence for the moment of decision;
  - a second build;
  - a climax at the sunrise reveal;
  - a hard cut to near-silence;
  - the final "COUNT." hit.

**Deterministic.** Fixed seeds mean re-running the generator reproduces the files.

**Regenerate:** `python3 tools/soundtrack_firsthour.py src/morning/timeline.json audio/first-hour`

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

All visuals are generated in code (React/SVG in `studio/src/morning/`). There are no stock images, stock footage or third-party graphics. The typeface is Barlow (SIL Open Font License), bundled locally. The palette and design language are taken from the Morning Mastery guide.
