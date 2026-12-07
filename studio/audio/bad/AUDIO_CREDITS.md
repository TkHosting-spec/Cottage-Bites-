# Be Bad at Something: audio credits

All audio is original. There are no samples, loops, stock music or third-party recordings.

- **Mix (60 s motivational cut, client request):** voice only. There is no music and no sound effects (the background sound was removed). `tools/soundtrack_bad.py` normalises the narrator to −14 LUFS / −1.2 dBTP with a short fade at the end. The earlier procedural score is in git history (`tools/soundtrack_bad.py` before this cut).
- **Voice:** the series narrator (Algenib, en-GB, same style prompt) via the Manus "Claude voices" chat, read with motivational conviction (client request).
  - House pace with `tools/bad_pace.py`: long pauses trimmed, a uniform pitch-preserving 1.15× tempo and short joins.
  - One line was dropped from the read to fit 60 s ("There's no shortcut past the beginning. The only way out is through."); the full timings are in `audio/bad/bad-raw-full.json`.
  - The last line splits after "Let yourself be a beginner." and holds briefly before the crown card.

- **Score version (client, 7 Dec 2026):** `tools/soundtrack_bad_score.py` adds the house score (template `soundtrack_first1k.py`: felt piano, supersaw pad, sub bass, soft tick pulse, one steady section, crown bell). Voice at −16 LUFS, score 8 dB under, master −14 LUFS / −1.2 dBTP. Same voice and length as the voice-only cut.
