# The First Version Is Supposed to Be Bad: audio credits

- **Voiceover:** Algenib (en-GB) through Manus, raw read `firstver_raw.mp3`, paced with `tools/looking2_pace.py`
  (gaps from `gaps.json`; breaths and natural pauses kept, one uniform 1.12× tempo, no pitch change). Word times
  mapped from a Whisper transcript of the raw read with `tools/pace_map.py`, snapped to the speech energy and checked
  by hand.
- **Score:** an original composition written in code (`tools/soundtrack_firstver.py`) as MIDI and played by the
  **MuseScore General SoundFont** (Debian package `musescore-general-soundfont`), rendered with FluidSynth.
  F minor, resolving to F major. Something only gets good by being made, badly, then again. The idea lights up as a
  bright celesta chord and turns minor as the dust settles, one falling harp note for each month of daylight. "Properly
  good, first time" is a cold tremolo chord with nothing moving in it. The research is six rising plucks; the tutorial
  is a marimba loop that snaps back every time the progress bar wraps; the logo is a harp glissando drawn up, wiped
  down and drawn up again. The drawer shuts and everything is muffled to one low chord. The truth: violins climb as the
  paper plane launches, stall, fall in a pizzicato run and land on a deadpan low piano on "bad". The firsts are wry
  (a pizzicato walk, a lopsided marimba for the clunky pot, two glockenspiel dings for the two clicks, a sighing oboe
  for "one was you", a celesta for the one heart). "Honestly" is the oboe over warm strings. Planning rises with the
  arrow and drops out on "But"; the compass is scattered celesta that never settles. Putting it out brings a pulse,
  seven rising plucks for the week and a swell into what people want. The chisel striking air is near silence; the
  clay lands on a full chord and each cut is a note. Then the main theme: every plane launch a step higher, version
  ten soaring on violins and horns, and the final line breathes after "version" and climbs B-flat – C to F major on
  "better". The music winds down with the shutdown.
  - SoundFont licence: MIT (Adaptation for MuseScore_General © 2018–2021 S. Christian Collins), with parts in the
    public domain or CC0: ensemble strings from Versilian Studios Chamber Orchestra 2.1.1 Community Edition (CC0,
    Sam Gossner, Simon Dalzell, Elan Hickler/Soundemote); Splendid Grand piano (public domain); MuseScore Drumline
    samples (CC0); VCSL cymbals (CC0). Free for commercial use; no attribution required in the video.
- **Sound design:** 100 % original, synthesised in code (`tools/audiolib.py`): stage lights, the bulb's glass and
  filament hum, a cobweb spun, daylight sweeping, the stanchions and the velvet rope, tools on the pegboard, the
  tutorial's loop blips, a pen drawing and an eraser rubbing, the drawer sliding and shutting, paper folding, the
  plane's launch, flutter, crumple and crash, the potter's wheel and wet clay, a tally counter and a mouse click, a
  like popping, the scale's brass pans and creak, the blueprint's thud and unroll, the arrow's rise and fall, the
  compass ticking round, the bulb landing in the light, a week of blips, confused bloops, the plinth, a chisel through
  empty air, the clay landing and three cuts with chips, ten paper planes launching and landing, the power-down.
- **Mix** (client, 10 Dec 2026: music more audible, but not too much): voice −16 LUFS, music bed −21.5 LUFS ducked at
  most 4 dB under the voice, SFX −26 LUFS, master −14 LUFS integrated / −1.2 dBTP.
