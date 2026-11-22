"""Minimal profile picture: the crown alone on pure black, ~56% of the frame, optically centred.

usage: python3 tools/profile_minimal.py <crown_rgba.png> <out.png> <size> [fraction]
"""
import sys

from PIL import Image

src, out, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
frac = float(sys.argv[4]) if len(sys.argv) > 4 else 0.56
c = Image.open(src).convert('RGBA')
c = c.crop(c.getbbox())  # tight crop to the crown
k = frac * N / max(c.width, c.height)
c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
bg = Image.new('RGBA', (N, N), (0, 0, 0, 255))
# optical centre: crowns read top-heavy (spires, star), so sit the mass a touch low
bg.alpha_composite(c, ((N - c.width) // 2, round((N - c.height) / 2 + N * 0.015)))
bg.convert('RGB').save(out)
print('wrote', out, c.size)
