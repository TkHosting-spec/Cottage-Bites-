"""Place the Cycles crown render onto the symbol-free backgrounds, add a soft contact glow, then the quiet stars.

usage: python3 tools/place_crown.py <crown.png> <bg.png> <stars.png> <out.png> <crown_width_px> <cx> <cy>
(cx, cy, width in output pixels)
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

crown_p, bg_p, stars_p, out = sys.argv[1:5]
cw, cx, cy = float(sys.argv[5]), float(sys.argv[6]), float(sys.argv[7])
bg = Image.open(bg_p).convert('RGBA')
c = Image.open(crown_p).convert('RGBA')
# remove the near-transparent residue Cycles leaves around the object (it reads as a faint dark box)
r, g, bb, al = c.split()
al = al.point(lambda v: 0 if v < 10 else min(255, int((v - 10) * 255 / 245)))
c = Image.merge('RGBA', (r, g, bb, al))
c = c.crop(c.getbbox())
k = cw / c.width
c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
pos = (round(cx - c.width / 2), round(cy - c.height / 2))
# a faint cool halo behind the crown so it sits in the light rather than floating
# blur on the full canvas (blurring the tight crop clips the halo into a visible rectangle)
full_a = Image.new('L', bg.size, 0)
full_a.paste(c.split()[3], pos)
a = full_a.filter(ImageFilter.GaussianBlur(max(2, cw * 0.06)))
halo = Image.new('RGBA', bg.size, (120, 150, 210, 0))
halo.putalpha(a.point(lambda v: int(v * 0.22)))
bg.alpha_composite(halo)
bg.alpha_composite(c, pos)
tmp = out + '.tmp.png'
bg.convert('RGB').save(tmp)
# stars last, held back from bright areas (the add_stars logic)
img = np.asarray(Image.open(tmp)).astype(np.float32) / 255
st = np.asarray(Image.open(stars_p).convert('RGB').resize(bg.size, Image.LANCZOS)).astype(np.float32) / 255
lum = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
mask = np.clip(1 - (lum - 0.06) / 0.12, 0, 1)[..., None]
bright = Image.fromarray((np.clip(lum * 4, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(10))
mask *= 1 - (np.asarray(bright, np.float32) / 255)[..., None]
res = 1 - (1 - img) * (1 - st * mask)
Image.fromarray((np.clip(res, 0, 1) * 255).astype(np.uint8)).save(out)
import os
os.remove(tmp)
print('wrote', out)
