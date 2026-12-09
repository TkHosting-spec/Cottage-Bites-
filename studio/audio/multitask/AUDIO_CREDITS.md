# Multitasking Is a Terrible Flex: audio credits

- **Voiceover:** Algenib (en-GB) through Manus, raw read `multitask_raw.mp3`, paced with `tools/looking2_pace.py`
  (gaps from `gaps.json`; breaths and natural pauses kept, one uniform 1.12× tempo, no pitch change).
- **Score:** an original composition written in code (`tools/soundtrack_multitask.py`) as MIDI and played by the
  **MuseScore General SoundFont** (Debian package `musescore-general-soundfont`), rendered with FluidSynth.
  E minor. Attention scattered, then gathered: a celesta note for every tab that opens, a restless pizzicato
  ostinato, marimba notes jumping between registers for every message, envelope and bell; the ostinato doubles on
  "jump back to the tab" and the whole orchestra drops out on "forget". Six o'clock sinks and slows; "what did you
  actually finish?" is one unresolved piano note over silence. The middle is a quiet pulse with phrases that stop
  halfway, a quieter pluck for every switch, ten tubes that each stop halfway up. "I do it too" turns wry and light
  (C major, a mock-heroic horn on "important"); "needed everywhere" is tremolo, timpani and a low accent on every tug,
  ending on a hollow fifth. Then the clearing: one piano note for one thing, a chord that loses a note at every cut,
  the timer's steady pulse for the hour; the scattered notes become one legato line, the pieces land on a rising
  harp, "finished" arrives on G major and the final line climbs C – D to E major on "finish". The music winds down
  with the shutdown.
  - SoundFont licence: MIT (Adaptation for MuseScore_General © 2018–2021 S. Christian Collins), with parts in the
    public domain or CC0: ensemble strings from Versilian Studios Chamber Orchestra 2.1.1 Community Edition (CC0,
    Sam Gossner, Simon Dalzell, Elan Hickler/Soundemote); Splendid Grand piano (public domain); MuseScore Drumline
    samples (CC0); VCSL cymbals (CC0). Free for commercial use; no attribution required in the video.
- **Sound design:** 100 % original, synthesised in code (`tools/audiolib.py`): the laptop waking, twelve tab clicks,
  message pops and tones, the envelope, the notification bell, the lid sagging, glass cards and tubes filling, the
  stopwatch counting, the reply sent and read, lines of light pulled taut, tugging and snapping, the phone sliding
  away, the kitchen timer winding, ticking and ringing, jigsaw pieces clicking in, the DONE tray, the power-down.
- **Mix:** voice −16 LUFS, music ducked under the voice, master −14 LUFS integrated / −1.2 dBTP.
