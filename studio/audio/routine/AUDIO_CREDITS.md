# Your Routine Is Exposing You: audio credits

- **Voiceover:** Algenib (en-GB) through Manus, raw read `routine_raw.mp3`, paced with `tools/looking2_pace.py`
  (gaps from `gaps.json`; breaths and natural pauses kept, one uniform 1.12× tempo, no pitch change).
- **Score:** an original composition written in code (`tools/soundtrack_routine.py`) as MIDI and played by the
  **MuseScore General SoundFont** (Debian package `musescore-general-soundfont`), rendered with FluidSynth.
  E minor for the gap between what you say and what you do, near silence on "Intentions are free", G major for the
  person who works one hour a night, a low pulse under "your habits are already showing", piano alone on "So look at
  today", G major on the final line, then the music winds down with the shutdown.
  - SoundFont licence: MIT (Adaptation for MuseScore_General © 2018–2021 S. Christian Collins), with parts in the
    public domain or CC0: ensemble strings from Versilian Studios Chamber Orchestra 2.1.1 Community Edition (CC0,
    Sam Gossner, Simon Dalzell, Elan Hickler/Soundemote); Splendid Grand piano (public domain); MuseScore Drumline
    samples (CC0); VCSL cymbals (CC0). Free for commercial use; no attribution required in the video.
- **Sound design:** 100 % original, synthesised in code (`tools/audiolib.py`).
- **Mix:** voice −16 LUFS, music ducked under the voice, master −14 LUFS integrated / −1.2 dBTP.
