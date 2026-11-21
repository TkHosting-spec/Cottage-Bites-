# Audio Provenance & Licensing Record — *The Hours Problem*

**Project:** Millionaire Habits OS · Project 01 · Millionaire Mindset — *The Hours Problem* (70 s, 9:16)
**Soundtrack version:** v2 (replaces the v1 placeholder bed)
**Date produced:** 21 November 2026

## Summary

| Question | Answer |
|---|---|
| Third-party music used? | **No** |
| Samples / sample packs / stock SFX used? | **No.** Zero recorded audio of any kind. |
| Online AI music or SFX services used? | **No** |
| Recognisable melodies, songs or film-score quotations? | **No.** Original composition (D minor → D major, 120 BPM). |
| Attribution required? | **No** |
| Cleared for commercial use (monetised YouTube, ads, promos)? | **Yes.** No third-party rights exist in the audio. |
| Content ID risk | **Minimal.** The audio is newly synthesised and unique. It cannot match any reference file held by a third party. |

## How the audio was made

Every sound in the soundtrack is generated mathematically by `studio/tools/soundtrack_hours.py`. That includes the pads, strings, felt piano, plucks, bass, choir texture, drums, ticks, whooshes, impacts, risers and reverbs. The script uses oscillators (band-limited sawtooth and sine), filtered noise, Karplus–Strong string modelling and synthetic convolution reverbs. No audio file is read as input.

- **Composition and sound design:** written for this video and timed from `studio/src/hours/timeline.json`, the same timing file the animation uses.
- **Deterministic:** the generator uses a fixed random seed. Re-running it reproduces bit-identical files (verified).
- **Regenerate:** `python3 tools/soundtrack_hours.py src/hours/timeline.json audio/hours-problem`

## Software used (tools only; no licence obligations attach to the audio produced)

| Tool | Role | Licence |
|---|---|---|
| NumPy | Signal generation | BSD-3-Clause |
| SciPy | Filters, convolution, WAV I/O | BSD-3-Clause |
| FFmpeg | 24-bit packing, AAC encode, mux, EBU R128 measurement | LGPL/GPL (tool use only) |
| Remotion | Video project (audio reference only) | Remotion License (free for individuals and companies of up to three people) |

## Delivered assets

| File | Description | Spec | SHA-256 |
|---|---|---|---|
| `master.wav` | Final mix, YouTube master | 48 kHz / 24-bit stereo, −14.0 LUFS-I, −1.2 dBTP, 70.000 s | `aa2331422285d23f66e4b5b6c2197e059e81549b0dbe161edf18fe79eb4ad8ce` |
| `music.wav` | Score stem (pre-limiter, mix level) | 48 kHz / 24-bit stereo | `252e0e83e6894efcc5b5282c878b373b37a007348c2344c56a76813b137fdfeb` |
| `sfx.wav` | Sound design and low-frequency textures stem (pre-limiter, mix level) | 48 kHz / 24-bit stereo | `17fc96f2a7ade8edf2db13ccf90f1bbdbf5c8471dffce7ef4737fa0863715a8a` |
| `vo-bed.wav` | Narration bed (−6 dB, presence band dipped) | 48 kHz / 24-bit stereo, −19.6 LUFS-I | `b8f6fc1bc8be8fc957272f5db73fce267c6e8132b67935175c8d92df2d016802` |
| `cues.json` | All 172 scheduled cues and the short-term loudness curve | JSON | — |

## Notes

- **Copyright ownership:** whether purely machine-generated audio attracts copyright varies by jurisdiction. For example, the US Copyright Office requires human authorship for registration. This affects whether *you* can register or enforce copyright in the track. It does not affect your right to use it, because no third party holds rights in it. This note is general information, not legal advice.
- **Content ID:** to avoid false claims against your own uploads, don't register this soundtrack with Content ID or music-distribution services unless you intend to.
