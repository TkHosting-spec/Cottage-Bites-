"""Composite the quiet star layer into the dark areas of a render (never over the crown, seam or type).
usage: python3 tools/add_stars.py <render.png> <stars.png> <out.png> [strength]
"""
import sys

import numpy as np
from PIL import Image

img = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
st = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((img.shape[1], img.shape[0]), Image.LANCZOS)).astype(np.float32) / 255
k = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
lum = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
mask = np.clip(1 - (lum - 0.06) / 0.12, 0, 1)[..., None]  # only where the image is dark
# also hold stars back from bright neighbours (soft halo around the subject)
from PIL import ImageFilter
bright = Image.fromarray((np.clip(lum * 4, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(10))
mask *= 1 - (np.asarray(bright, np.float32) / 255)[..., None]
out = 1 - (1 - img) * (1 - st * k * mask)  # screen blend
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(sys.argv[3])
print('wrote', sys.argv[3])
