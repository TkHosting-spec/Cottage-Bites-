# Thumbnail — "THINK RICHER." (The Opened Mind)

**Final:** `out/thumbnails/final/the-psychology-of-wealth-thumbnail-1280x720.jpg` (YouTube upload, under 2 MB), with a 1280×720 PNG and a 2560×1440 master PNG.

**Concept:** the engraved banknote portrait (wealth) with the top of the head lifted open (psychology) and gold light pouring out of the mind (curiosity: what's inside?). Two words: THINK RICHER. Palette: the guide's black, grey and gold, with gold used only on the light, the portrait and "RICHER."

**Explored and rejected:** B "The Maze Mind", a labyrinth head with one gold route; at phone size it didn't read as a head. Earlier title-only and violet glitch versions were too quiet or off-palette.

**Mobile check (246×138):** grabs attention ✔ · subject instant ✔ · curiosity ✔ · one focal point (the light at the crown) ✔ · stands out (high-contrast gold on black) ✔

**Editable source:** `tools/thumb_concepts.py` plus `tools/fonts-ttf/`. Fully procedural (Python, NumPy, Pillow).
Rebuild: `python3 tools/thumb_concepts.py <reference.jpg> out/thumbnails/concepts` (add `--all` for concept B).
Settings to adjust: headline text and size in `headline(...)`, cut height `cut_y0/cut_y1`, lid tilt and lift (`rotate(17)`, `(px - 30, py - 150)`), ray count and intensity, and portrait framing `px/py/ph`.
Portrait: re-engraved from the reference image you supplied (you confirmed the rights).
