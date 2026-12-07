# Never Miss Twice: audio credits

All audio is original. There are no samples, loops, stock music or third-party recordings.

- **Mix (45 s cut, client request):** voice only. There is no music and no sound effects (the background sound was removed). `tools/soundtrack_twice.py` normalises the narrator to −14 LUFS / −1.2 dBTP with a short fade at the end. The earlier procedural score is in git history.
- **Voice:** the series narrator (Algenib, en-GB, same style prompt) via the Manus "Claude voices" chat, read with motivational conviction (client request).
  - House pace with `tools/twice_pace.py`: long pauses trimmed, a uniform pitch-preserving 1.15× tempo and short joins.
  - Two lines were dropped from the read to fit 45 s (the cracked-phone line and "Missed the morning?"); the full timings are in `audio/twice/twice-raw-full.json`.
  - The last line splits after "Never miss twice." and holds briefly before the crown card.

- **Score version (client, 7 Dec 2026):** `tools/soundtrack_twice_score.py` adds the house score (template `soundtrack_first1k.py`: felt piano, supersaw pad, sub bass, soft tick pulse, one steady section, crown bell). Voice at −16 LUFS, score 8 dB under, master −14 LUFS / −1.2 dBTP. Same voice and length as the voice-only cut.
