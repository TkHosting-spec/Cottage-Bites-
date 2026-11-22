"""Quiet star layer from the client's starfield: crisp but dim points on black (used additively), no glints.
usage: python3 tools/star_layer.py <starfield.jpg> <out.png> <W> <H> [window: u0 v0 uw vh] [gain]
"""
import math
import sys

import numpy as np
from PIL import Image

ref, out, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
u0, v0, uw, vh = map(float, sys.argv[5:9]) if len(sys.argv) >= 9 else (0, 0, 1, 1)
gain = float(sys.argv[9]) if len(sys.argv) >= 10 else 0.5
r = np.asarray(Image.open(ref).convert('RGB')).astype(np.float32)
RH, RW = r.shape[:2]
lum = r @ np.array([0.299, 0.587, 0.114], np.float32)
pad = np.pad(lum, 1, mode='edge')
neigh = np.max(np.stack([pad[dy:dy + RH, dx:dx + RW] for dy in range(3) for dx in range(3) if (dy, dx) != (1, 1)]), 0)
peaks = np.argwhere((lum > 46) & (lum >= neigh))
S = 3
w, h = W * S, H * S
acc = np.zeros((h, w, 3), np.float32)
k = math.sqrt((W * H) / (2560 * 1440))
SILVER = np.array([217, 227, 242], np.float32) / 255
BLUE = np.array([57, 125, 255], np.float32) / 255
for y, x in peaks:
    b = lum[y, x] / 255
    if b < 0.36:
        continue
    sx, sy = x / RW, y / RH
    if not (u0 <= sx < u0 + uw and v0 <= sy < v0 + vh):
        continue
    px, py = (sx - u0) / uw * w, (sy - v0) / vh * h
    cool = np.clip((r[y, x, 2] - r[y, x, 0]) / 80, 0, 1)
    c = SILVER * (1 - cool * 0.3) + BLUE * cool * 0.3
    sig = (0.62 + 1.0 * b ** 2.2) * S * k
    amp = 255 * gain * (0.55 + 0.9 * b)
    R = int(sig * 6 + 2)
    x0, x1, y0, y1 = max(0, int(px) - R), min(w, int(px) + R + 1), max(0, int(py) - R), min(h, int(py) + R + 1)
    if x0 >= x1 or y0 >= y1:
        continue
    gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    r2 = (gx - px) ** 2 + (gy - py) ** 2
    acc[y0:y1, x0:x1] += (np.exp(-r2 / (2 * sig * sig)) * amp)[..., None] * c
Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS).save(out)
print('wrote', out)
