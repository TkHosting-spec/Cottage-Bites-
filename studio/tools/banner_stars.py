"""Starfield layers that match the current profile banner (crown + MILLIONAIRE HABITS OS on a dense night sky).
Measured from the banner: ~1,240 stars per Mpx at 2560 px wide (most faint pinpoints, ~16 % bright), silver-white with a
few cool-blue ones, over a navy haze (median rgb 8,12,19 with soft lighter clouds). Rescaled here to phone viewing size.
Writes three PNGs (oversized so the layers can drift without showing an edge):
  haze.png   opaque navy haze (house bg #090B10 with soft deep-navy clouds)
  far.png    RGBA dense faint pinpoints (slow parallax)
  near.png   RGBA the brighter stars (faster parallax); the twinkling glints are drawn live in Remotion
usage: python3 tools/banner_stars.py <out_dir> [W H seed]
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

out = sys.argv[1]
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) >= 4 else (1240, 2200)
seed = int(sys.argv[4]) if len(sys.argv) >= 5 else 2026
rng = np.random.default_rng(seed)
os.makedirs(out, exist_ok=True)
S = 3  # supersample
SILVER = np.array([217, 227, 242], np.float32) / 255
COOL = np.array([141, 181, 255], np.float32) / 255


def layer(n, b_lo, b_hi, sig_lo, sig_hi, pw):
    acc = np.zeros((H * S, W * S, 3), np.float32)
    a = np.zeros((H * S, W * S), np.float32)
    xs, ys = rng.uniform(0, W * S, n), rng.uniform(0, H * S, n)
    u = rng.random(n) ** pw
    bs = b_lo + (b_hi - b_lo) * u
    sigs = (sig_lo + (sig_hi - sig_lo) * u) * S
    cool = rng.random(n) < 0.12
    for x, y, b, sg, cl in zip(xs, ys, bs, sigs, cool):
        R = int(sg * 4 + 2)
        x0, x1, y0, y1 = max(0, int(x) - R), min(W * S, int(x) + R + 1), max(0, int(y) - R), min(H * S, int(y) + R + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        g = np.exp(-((gx - x) ** 2 + (gy - y) ** 2) / (2 * sg * sg)) * b
        a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], g)
        c = SILVER * 0.75 + COOL * 0.25 if cl else SILVER
        acc[y0:y1, x0:x1] = np.where((g > 1e-3)[..., None], c, acc[y0:y1, x0:x1])
    rgba = np.concatenate([acc, np.clip(a, 0, 1)[..., None]], axis=2)
    img = Image.fromarray((rgba * 255).astype(np.uint8), 'RGBA').resize((W, H), Image.LANCZOS)
    return img


area = W * H / 1e6
# faint pinpoints (the dust that makes the banner feel deep) and the brighter, crisper stars
layer(int(4200 * area), 0.30, 0.72, 0.40, 0.56, 1.6).save(os.path.join(out, 'far.png'))
layer(int(560 * area), 0.72, 1.0, 0.52, 0.92, 2.4).save(os.path.join(out, 'near.png'))
# navy haze: house bg with soft, large deep-navy clouds (like the banner's sky)
n = rng.standard_normal((H // 8, W // 8))
cloud = gaussian_filter(n, 18) + 0.6 * gaussian_filter(rng.standard_normal((H // 8, W // 8)), 7)
cloud = (cloud - cloud.min()) / (cloud.max() - cloud.min())
cloud = np.asarray(Image.fromarray((cloud * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
BG = np.array([9, 12, 19], np.float32)      # banner sky, measured: centre ~ (11,14,21)
NAVY = np.array([18, 24, 38], np.float32)   # its lighter clouds
hz = BG + (NAVY - BG) * (cloud ** 1.6)[..., None]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.62)) ** 2)
vig = 1 - 0.62 * np.clip((r - 0.45) / 0.6, 0, 1) ** 1.5  # the banner's dark corners (~3,5,8)
hz *= vig[..., None]
hz += rng.normal(0, 0.6, hz.shape)  # dither against banding
Image.fromarray(np.clip(hz, 0, 255).astype(np.uint8)).save(os.path.join(out, 'haze.png'))
print('wrote', out)
