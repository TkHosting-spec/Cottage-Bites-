# tryzon3 (Pay Yourself First): audio credits

All audio is original. There are no samples, loops, stock music or third-party recordings, so it is free for commercial use.

- **Score:** the house score generated in code by `tools/soundtrack_tryzon3.py` (same engine as tryzon2, `tools/audiolib.py`): felt-piano arpeggios over a soft supersaw pad and sub bass with a light tick pulse, one steady F major section, a warm swell and bell on the end card.
- **Sound design:** one sound per on-screen action, timed from the picture's own event times (`src/tryzon3/timeline.json`): coin clinks, phone dings, pipe gurgles, calendar page flicks, pen ticks, number-badge pops, the AUTO switch, the padlock, a soft thud on the cross.
- **Levels (client, 10 Dec 2026):** voice −16 LUFS, music bed −21.5 LUFS ducked at most 4 dB under the voice, SFX −26 LUFS, master −14 LUFS / −1.2 dBTP.
- **Voice:** the same narrator (Algenib, en-GB, same style prompt) via the Manus "Claude voices" chat, conversational read.
  - Raw read: `payfirst.mp3`, line times `tryzon3-raw.json`, Whisper word times `tryzon3-words-raw.json`.
  - Human pacing with `tools/looking2_pace.py` (breaths and pauses kept, long pauses softly compressed, line gaps in `gaps.json`, one uniform pitch-preserving 1.12× tempo); word times mapped with `tools/pace_map.py` → `tryzon3-words.json`.
