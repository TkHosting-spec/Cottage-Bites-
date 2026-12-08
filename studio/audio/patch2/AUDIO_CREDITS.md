# patch2 (Patch Notes · Bug #002 "Just checking my phone"): audio credits

All audio is original. There are no samples, loops, stock music or third-party recordings.

- **Score:** the house score generated in code by `tools/soundtrack_patch2.py` (template `soundtrack_first1k.py`): felt-piano arpeggios over a supersaw pad and sub bass with a soft tick pulse, one steady section, crown bell on the end card. Voice at −16 LUFS, score 8 dB under, master −14 LUFS / −1.2 dBTP.
- **SFX family (rotation pick: glass and water):** synthesised water drops (short upward sine sweeps) synced to the drops leaving the jar, a glassy run as the jar refills, soft taps and ticks for the phone and alarm.
- **Series signature:** the two-note rising patch chime (A5 → E6 bells + shimmer) as the jar floods blue, softer again on "Patch installed".
- **Voice:** the series narrator (Algenib, en-GB, same style prompt) via the Manus "Claude voices" chat, motivational-mentor delivery.
  - House pace with `tools/patch2_pace.py` (same as #001): uniform pitch-preserving 1.15× tempo, 153 wpm; only pauses over 0.6 s are trimmed.
  - The last line splits after "Patch installed." and holds briefly before the crown card.
