# comfortcost: audio credits

All audio is original. There are no samples, loops, stock music or third-party recordings.

- **Mix (client: no background sound, always):** voice only. There is no music, no sound effects and no ambience; the crown card is silent. `tools/soundtrack_comfortcost.py` normalises the narrator to −14 LUFS / −1.2 dBTP with a short end fade.
- **Voice:** the series narrator (Algenib, en-GB, same style prompt) via the Manus "Claude voices" chat, with a motivational delivery (client request).
  - House pace with `tools/comfortcost_pace.py`: pauses inside lines tightened, a uniform pitch-preserving 1.15× tempo and short joins, timed to the client's target length.
  - The last line splits at its first sentence pause and holds briefly before the crown card.
