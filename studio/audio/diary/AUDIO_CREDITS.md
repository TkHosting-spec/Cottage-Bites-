# Your Bank App Is a Diary: audio credits

- **Voice:** Algenib (en-GB, house style prompt: deep, slightly gravelly British documentary storyteller), generated via the Manus "Claude voices" task.
  - Raw read: `diary_raw.mp3` (68.7 s).
  - House pace applied with `tools/diary_pace.py`: long pauses tightened, one uniform pitch-preserving atempo 1.15×, 0.24 s joins and a few breaths. Result: `voice.wav`, 56.3 s.
- **Score and sound design:** 100 % original, generated in code by `tools/soundtrack_diary.py` (house synth library `tools/audiolib.py`). No samples, loops or third-party recordings.
  - **Music:** the approved reel groove: 110 BPM, B minor (Bm–G–D–A), soft kick, light snaps, airy hats, sub bass, plucked chords, a warm pad. It is one steady section that ducks gently under the voice. At the end card it resolves to D major with a felt-piano arpeggio.
  - **UI sound design:** one sound for every on-screen action:
    - phone: tap, app open, hourglass flip, scroll ticks;
    - diary: page flips, pen on paper, clock hands, the bag landing, the battery powering down, the recurring charges;
    - Saturday: cups, bows;
    - excuses and receipt: bubbles popping, the receipt printer;
    - two cups clinking, the 365 days ticking, the plane, the safety net catching the bills;
    - the delete jiggle, coins into the jar, the strap;
    - the crown bell.
- **Levels (house template):** voice −16 LUFS, score and SFX about 8 dB under, master −14 LUFS integrated, −1.2 dBTP.
