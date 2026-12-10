# Automate the Ordinary: audio credits

- **Voiceover:** Algenib (en-GB) through Manus, raw read `ordinary_raw.mp3`, paced with `tools/looking2_pace.py`
  (gaps from `gaps.json`; breaths and natural pauses kept, one uniform 1.12× tempo, no pitch change). Word times
  mapped from a Whisper transcript of the raw read with `tools/pace_map.py`, checked against the speech energy.
- **Score:** an original composition written in code (`tools/soundtrack_ordinary.py`) as MIDI and played by the
  **MuseScore General SoundFont** (Debian package `musescore-general-soundfont`), rendered with FluidSynth.
  D minor, resolving to D major. The same small negotiation, over and over, until it is designed once: a "this or
  that?" neighbour-note pair on harp and celesta for every hanger considered, a rattling pizzicato wave for "over
  three hundred times", the same note for every fold, bowl and trainer. The coin is a glockenspiel trill between two
  notes, landing on a suspension that never resolves. Willpower drains as a falling pizzicato line, one note per
  struck match, until "empty" is near silence. Morning you is a sleepy clarinet and a grumbling bassoon (a yawn on
  "tired", a music-box lullaby back into bed). Night falls on a flute as the moon rises, the key turns to B-flat and
  evening you strikes once: one full chord, then a breath. The defaults are a steady clockwork pulse that runs itself
  (M / W / F climb a triad, the padlock closes the cadence); the switch locks on a horn chord; the cloud of switches
  is scattered celesta that falls away until three notes lock into one chord. The energy flows on as the main theme
  (strings and choir through the skill, the project and the thing you want), and the final line climbs
  G minor – B-flat – C to D major on "day". The music winds down with the shutdown.
  - SoundFont licence: MIT (Adaptation for MuseScore_General © 2018–2021 S. Christian Collins), with parts in the
    public domain or CC0: ensemble strings from Versilian Studios Chamber Orchestra 2.1.1 Community Edition (CC0,
    Sam Gossner, Simon Dalzell, Elan Hickler/Soundemote); Splendid Grand piano (public domain); MuseScore Drumline
    samples (CC0); VCSL cymbals (CC0). Free for commercial use; no attribution required in the video.
- **Sound design:** 100 % original, synthesised in code (`tools/audiolib.py`): stage lights, wire hangers along the
  rail, folded shirts landing, bowls, trainers, a coin flicked, spinning and wobbling on its edge, the matchbox
  drawer, ten match strikes and flares, burnt matches dropping, a nine o'clock chime, the empty box rattling, the
  duvet, the gavel's knock and its rings across the floor, clothes on the chair, the turntable's ratchet, trainers
  sliding into their cubbies, the padlock, a pen writing, the lamp switch, the big toggle, its lock, a cloud of small
  switches, the book's page, six bricks, the telescope's beam, the star, the power-down.
- **Mix:** voice −16 LUFS, music ducked under the voice, master −14 LUFS integrated / −1.2 dBTP.
