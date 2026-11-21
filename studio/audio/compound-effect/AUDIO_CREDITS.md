# Audio Provenance & Licensing Record — *The Compound Effect*

**Project:** Millionaire Habits OS · Project 02 · Daily Habits & Routines — *The Compound Effect* (70 s, 9:16, 120 fps)
**Date produced:** 21 November 2026

## Summary

| Question | Answer |
|---|---|
| Third-party music used? | **No** |
| Samples / sample packs / stock SFX used? | **No.** Zero recorded audio of any kind. |
| Online AI music or SFX services used? | **No** |
| Recognisable melodies, songs or film-score quotations? | **No.** Original composition (E minor → G major, 120 BPM). |
| Attribution required? | **No** |
| Cleared for commercial use (monetised YouTube, ads, promos)? | **Yes.** No third-party rights exist in the audio. |
| Content ID risk | **Minimal.** The audio is newly synthesised and cannot match third-party reference files. |

## How the audio was made

All sound is generated mathematically by `studio/tools/soundtrack_compound.py`, using the shared engine `studio/tools/audiolib.py`. The instruments are:
- **Musical:** marimba (additive modal synthesis), felt piano, Karplus–Strong plucks, supersaw pads, ensemble strings and a formant choir texture.
- **Percussion and impacts:** drums and cinematic impacts.
- **Sound design:** water-drop "plink" (pitch-swept resonator), root "crackle" (stochastic micro-impulses), whooshes and risers.
- **Space:** synthetic convolution reverbs.

No audio file is read as input.

- **Timing:** taken from `studio/src/compound/timeline.json`, the same file that drives the animation. Sync QC: median error 1 ms, worst case 26 ms, across 79 transient cues.
- **Deterministic:** fixed seeds, so re-running the generator reproduces the files.
- **Regenerate:** `python3 tools/soundtrack_compound.py src/compound/timeline.json audio/compound-effect`

## Software used (tools only; no licence obligations attach to the audio produced)

| Tool | Role | Licence |
|---|---|---|
| NumPy | Signal generation | BSD-3-Clause |
| SciPy | Filters, convolution, WAV I/O | BSD-3-Clause |
| FFmpeg | 24-bit packing, AAC encode, mux, EBU R128 measurement | LGPL/GPL (tool use only) |

## Delivered assets

| File | Description | Spec |
|---|---|---|
| `master.wav` | Final mix, YouTube master | 48 kHz / 24-bit stereo, −14.0 LUFS-I, −1.2 dBTP, LRA 8.9 LU, 70.000 s |
| `music.wav` | Score stem (pre-limiter, mix level) | 48 kHz / 24-bit stereo |
| `sfx.wav` | Sound-design stem (pre-limiter, mix level) | 48 kHz / 24-bit stereo |
| `vo-bed.wav` | Narration bed (−6 dB, presence band dipped) | 48 kHz / 24-bit stereo |
| `cues.json` | Every scheduled cue and the short-term loudness curve | JSON |

## Notes

- **Copyright ownership:** whether purely machine-generated audio attracts copyright varies by jurisdiction. This affects whether *you* can register or enforce copyright in the track. It does not affect your right to use it. This note is general information, not legal advice.
- **Content ID:** don't register this soundtrack with Content ID or music-distribution services unless you intend to, so your own uploads aren't flagged.
- `master.wav` SHA-256 `2661bebd2605d19917e2e6fa0429fab0ef23221c61d2f1ab8cec6eb19b529d3a`
- `music.wav` SHA-256 `3c4c4c8f8743c2c77f129c6325166626f2a29a0081afaed9448732f8777e084d`
- `sfx.wav` SHA-256 `1f7905567168f13e1f90bb0ae564fdbdad9093b74ba8eb93b86ca806549fcc51`
- `vo-bed.wav` SHA-256 `a1fb03bdcef84f0344fb6cbac46d392265671abc0dcbf47f6789933781a2935a`
