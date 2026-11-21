# Audio Provenance & Licensing Record — *The Confidence Loop*

**Project:** Millionaire Habits OS · Project 03 · Confidence Accelerator — *The Confidence Loop* (70 s, 9:16, 120 fps)
**Date produced:** 21 November 2026

## Summary

| Question | Answer |
|---|---|
| Third-party music used? | **No** |
| Samples / sample packs / stock SFX used? | **No.** Zero recorded audio of any kind. |
| Online AI music or SFX services used? | **No** |
| Recognisable melodies, songs or film-score quotations? | **No.** Original composition (B minor → D major, 120 BPM). |
| Attribution required? | **No** |
| Cleared for commercial use (monetised YouTube, ads, promos)? | **Yes.** No third-party rights exist in the audio. |
| Content ID risk | **Minimal.** The audio is newly synthesised and cannot match third-party reference files. |

## How the audio was made

All sound is generated mathematically by `studio/tools/soundtrack_confidence.py`, using the shared engine `studio/tools/audiolib.py`. The instruments are:
- **Musical:** felt piano, Karplus–Strong plucks, supersaw pads, ensemble strings and a formant choir texture.
- **Percussion and impacts:** drums and cinematic impacts.
- **Sound design:** footsteps (modelled thud plus scuff), a stretched-line "creak" (bowed sawtooth under strain), the snap (filtered crack plus glass partials), tape-rewind sweeps, evidence "confirm" chimes, heartbeat, whooshes and risers.
- **Space:** synthetic convolution reverbs.

No audio file is read as input.

- **Timing:** taken from `studio/src/confidence/timeline.json`, the same file that drives the animation. Every footstep, rewind, opportunity door, evidence card and loop-station pass is computed from the animation's own motion formulas. Sync QC on the SFX stem: median error 2 ms.
- **Deterministic:** fixed seeds, so re-running the generator reproduces the files.
- **Regenerate:** `python3 tools/soundtrack_confidence.py src/confidence/timeline.json audio/confidence-loop`

## Software used (tools only; no licence obligations attach to the audio produced)

| Tool | Role | Licence |
|---|---|---|
| NumPy | Signal generation | BSD-3-Clause |
| SciPy | Filters, convolution, WAV I/O | BSD-3-Clause |
| FFmpeg | 24-bit packing, AAC encode, mux, EBU R128 measurement | LGPL/GPL (tool use only) |

## Delivered assets

| File | Description | Spec |
|---|---|---|
| `master.wav` | Final mix, YouTube master | 48 kHz / 24-bit stereo, −14.0 LUFS-I, −1.2 dBTP, LRA 10.2 LU, 70.000 s |
| `music.wav` | Score stem (pre-limiter, mix level) | 48 kHz / 24-bit stereo |
| `sfx.wav` | Sound-design stem (pre-limiter, mix level) | 48 kHz / 24-bit stereo |
| `vo-bed.wav` | Narration bed (−6 dB, presence band dipped) | 48 kHz / 24-bit stereo |
| `cues.json` | Every scheduled cue and the short-term loudness curve | JSON |

## Notes

- **Copyright ownership:** whether purely machine-generated audio attracts copyright varies by jurisdiction. This affects whether *you* can register or enforce copyright in the track. It does not affect your right to use it. This note is general information, not legal advice.
- **Content ID:** don't register this soundtrack with Content ID or music-distribution services unless you intend to, so your own uploads aren't flagged.
- `master.wav` SHA-256 `6974c72713e50b1f91d366885c479ef70670a3ec05357e6a7bbe1d2a6015fa8c`
- `music.wav` SHA-256 `f9160494e59d3513f6e0533d097875b0024008a359088c3e88980baa574a8049`
- `sfx.wav` SHA-256 `9b5d4d5860906fffd452bca85c86f96f9102f20b0442f3ebb956649ab7440b3b`
- `vo-bed.wav` SHA-256 `2f8f4a7ef10c68ff2d77756447586545b6f15c28e386f873821674e7c89b0416`
