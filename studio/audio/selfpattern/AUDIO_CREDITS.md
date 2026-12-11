# A Pattern Is Not a Personality: audio credits

- **Voiceover:** Algenib (en-GB) through Manus ("Claude voices" chat), raw read `pattern_raw.mp3`, paced with `tools/looking2_pace.py`
  (gaps from `gaps.json`; breaths and natural pauses kept, one uniform 1.15× tempo, no pitch change). Word times mapped
  from a Whisper transcript of the raw read with `tools/pace_map.py`.
- **Score:** an original composition written in code (`tools/soundtrack_selfpattern.py`) as MIDI and played by the
  **MuseScore General SoundFont** (Debian package `musescore-general-soundfont`, MIT; VSCO strings CC0, Splendid Grand piano
  public domain), rendered with FluidSynth. D minor, resolving to D major. A record on repeat is the same four piano notes
  every turn; each label lands on a falling bassoon note; the worn groove is a repeating marimba and pizzicato figure that
  speeds up and builds to a dissonant tutti, then silence; the pile is single low notes; the peel is silence and one warm
  major chord; the ball on its loop is a six-note pizzicato lap; the switch lifts it to major on a harp run; the needle
  lands on a blank record and the new theme climbs to D major on "change", then winds down with the shutdown.
- **Sound design:** original, synthesised in code (`tools/audiolib.py`): vinyl crackle, needle, label maker, stuck labels,
  tape, peel, rolling ball, lever, ripple pings, thuds, glass crack, shutdown. Nothing sampled or third-party.
- **Mix (client, 10 Dec 2026):** voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS,
  master -14 LUFS / -1.2 dBTP.
