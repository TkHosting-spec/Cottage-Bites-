# Audio credits: THE HABITS YOU REPEAT ARE DECIDING YOUR FUTURE

All audio is original. There are no samples, sound libraries, stock music, AI music services or third-party recordings.

- **Score:** house sound (Wealth Is Quieter v2 style), generated in code by `tools/soundtrack_repeat.py` using `tools/audiolib.py`.
  - Instruments: felt-piano arpeggios, warm supersaw pad, sub bass, soft tick pulse, and a kick added from chapter 5.
  - Key plan: D minor while the problem is explained (intro to chapter 3), lifting to D major for the answers (chapter 4 to the conclusion). A closing strings-and-pad swell leads into the end card.
- **Sound design:** procedural, same tool.
  - A soft whoosh on every camera flight between stages.
  - Wood clicks on counting and stacking scenes, ticks and a bell on counters, bells on loops, risers on growth curves, blips on environment scenes.
  - Boom and shimmer on chapter cards; a crown bell and shimmer on the Tk♛ end card.
- **Voiceover:** the house narrator, generated via Manus ("Claude voices" task), voice Algenib, en-GB, using the same style prompt as the series.
  - House pace: one uniform pitch-preserving 1.15× tempo, over-long pauses trimmed, 0.16 s joins, 1.2 s structural pauses before chapter cards. The final line ends at 1.0× after a 0.65 s pause.
  - Tool: `tools/repeat_pace.py`.
- **Mix:** voice at −16 LUFS, score about 8 dB under and ducked and carved around the narration. Master at −14 LUFS integrated, −1.2 dBTP.
- **Files:**
  - `audio/repeat/final-mix.wav`
  - stems: `music-stem.wav`, `sfx-stem.wav`, `vo-stem.wav`
  - cue list: `cues.json`
