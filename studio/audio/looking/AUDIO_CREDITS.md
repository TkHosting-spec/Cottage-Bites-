# The Price of Looking Successful: audio credits

- **Voice:** Algenib (en-GB, house style prompt: deep, slightly gravelly British documentary storyteller), generated via the Manus "Claude voices" task.
  - Raw read: `looking_raw.mp3` (70.1 s, line times in `raw_lines.json`).
  - House pace applied with `tools/looking_pace.py`: long pauses tightened, one uniform pitch-preserving atempo 1.15×, 0.24 s joins and a few breaths. Result: `voice.wav`, 58.1 s.
  - Word times for the on-screen writing: `tools/looking_words.py` (pause-aligned, no speech model) → `src/looking/words.json`.
- **Score and sound design:** 100 % original, generated in code by `tools/soundtrack_looking.py` (house synth library `tools/audiolib.py`). No samples, loops or third-party recordings.
  - **Music:** the house groove in E minor at 108 BPM (Em–C–G–D): soft kick, light snaps, airy hats, sub bass, plucked chords, a warm pad, one steady section ducking gently under the voice; a sparse felt-piano figure in the voice's rests; at the end card it resolves to G major with a felt-piano arpeggio.
  - **Sound design:** one sound for every on-screen action:
    - coins landing one per word; the house front's gloss, its creak as it turns and the hollow knock of a board;
    - the pay rise ticking up and draining away; the flat, car and watch drawing in, price tags;
    - the stage light switching on, seats lighting up, the push-in boom;
    - the street's windows, the camera shutter and the likes, the watch glint, the meeting card;
    - the seats going dark, every seat's car payment popping up;
    - flat lines, payments stepping down; the same pay, the key, ten years rolling;
    - coins growing quietly, the house front landing, the strain as it squeezes coins out, falling flat, the coins springing back;
    - the crown bell.
- **Levels (house template):** voice −16 LUFS, score and SFX about 8 dB under, master −14 LUFS integrated, −1.2 dBTP.
