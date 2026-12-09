# Monday Doesn't Create Momentum: audio credits

- **Voiceover:** Algenib (en-GB) through Manus, raw read `monday_raw.mp3`, paced with `tools/looking2_pace.py`
  (gaps from `gaps.json`; breaths and natural pauses kept, one uniform 1.15× tempo, no pitch change).
- **Score:** an original composition written in code (`tools/soundtrack_monday.py`) as MIDI and played by the
  **MuseScore General SoundFont** (Debian package `musescore-general-soundfont`), rendered with FluidSynth.
  D major. A night-time celesta for Sunday and a hopeful rising "plan" theme that plays every time a fresh start
  is made; Monday at full strength, then the week drains it (the ostinato slows, the harmony turns minor, a violin
  fades into the distance); one flat repeated note for "exactly who you were last Friday"; the plan theme again on
  Sunday night, softer and unresolved. A harp fills the balloon and a falling line lets it out. From "but what
  actually changes your life" a steady pulse starts, every day that pushes the wheel adds a layer, through the rain
  of the day you don't want to, until the final line lands the plan theme in full on "momentum". The music winds
  down with the shutdown.
  - SoundFont licence: MIT (Adaptation for MuseScore_General © 2018–2021 S. Christian Collins), with parts in the
    public domain or CC0: ensemble strings from Versilian Studios Chamber Orchestra 2.1.1 Community Edition (CC0,
    Sam Gossner, Simon Dalzell, Elan Hickler/Soundemote); Splendid Grand piano (public domain); MuseScore Drumline
    samples (CC0); VCSL cymbals (CC0). Free for commercial use; no attribution required in the video.
- **Sound design:** 100 % original, synthesised in code (`tools/audiolib.py`): calendar pages, the alarm and its
  snooze, rolling digits, dumbbell clanks and slides, the phone, torn-off pages, the balloon filling and leaking,
  day blocks hitting the wheel, the wheel's ratchet (integrated from the same speed as the picture), rain, the
  power-down.
- **Mix:** voice −16 LUFS, music ducked under the voice, master −14 LUFS integrated / −1.2 dBTP.
