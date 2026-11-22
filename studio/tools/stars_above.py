"""Add the quiet starfield to the dark sky of a cinematic render: only above the horizon, faded inside bright light.
usage: python3 tools/stars_above.py <render.png> <stars.png> <out.png> <horizon_frac> [strength]
"""
import sys

import numpy as np
from PIL import Image, ImageFilter

img = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32) / 255
H, W = img.shape[:2]
st = np.asarray(Image.open(sys.argv[2]).convert('RGB').resize((W, H), Image.LANCZOS)).astype(np.float32) / 255
hz = float(sys.argv[4]) * H
k = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
yy = np.arange(H, dtype=np.float32)[:, None]
sky = np.clip((hz - yy) / (0.06 * H), 0, 1)  # soft fade toward the horizon
lum = img @ np.array([0.2126, 0.7152, 0.0722], np.float32)
blur = np.asarray(Image.fromarray((np.clip(lum * 3, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(W / 200)), np.float32) / 255
light = np.clip(1 - blur * 1.6, 0, 1)  # fewer stars where the beam is bright
m = (sky * light)[..., None]
out = 1 - (1 - img) * (1 - st * k * m)
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(sys.argv[3])
print('wrote', sys.argv[3])
