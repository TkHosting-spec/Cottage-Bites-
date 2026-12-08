# patch1 (Patch Notes · Bug #001 "I'll start Monday"): audio credits

All audio is original. There are no samples, loops, stock music or third-party recordings.

- **Score:** the house score generated in code by `tools/soundtrack_patch1.py` (template `soundtrack_first1k.py`): felt-piano arpeggios over a supersaw pad and sub bass with a soft tick pulse, one steady section, crown bell on the end card. Voice at −16 LUFS, score 8 dB under, master −14 LUFS / −1.2 dBTP.
- **SFX family (rotation pick: paper and ink):** soft taps for writing and pages, ticks for calendar flips, whooshes for the blot and the reset.
- **Series signature:** the two-note rising patch chime (A5 → E6 bells + shimmer) when the bar resumes, softer again on "Patch installed".
- **Voice:** the series narrator (Algenib, en-GB, same style prompt) via the Manus "Claude voices" chat, motivational-mentor delivery.
  - House pace with `tools/patch1_pace.py`: uniform pitch-preserving 1.15× tempo (160 wpm, in line with Perm/ZeroDec). This read came in brisker, so only pauses over 0.6 s are trimmed.
  - The last line splits after "Patch installed." and holds briefly before the crown card.
