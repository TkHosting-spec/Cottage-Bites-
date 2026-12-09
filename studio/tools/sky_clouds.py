"""Moving-sky cloud layers for the reel kit's LiveSky (client, 9 Dec 2026: "that background is just too still").
The stars are drawn live in Remotion (a 3D field with depth and parallax); these are the two cloud planes behind them,
in the profile banner's colours (sky ~ rgb 9,12,19, lighter navy clouds ~ 18,24,38, a touch of the banner's blue glow).
No vignette is baked in: the dark corners are a fixed overlay in LiveSky, so the clouds can drift under it.
  clouds.png  opaque far haze (the banner's navy sky with soft large clouds)
  nebula.png  RGBA nearer wisps (navy with faint blue), drifting faster than the haze for depth
usage: python3 tools/sky_clouds.py <out_dir> [W H seed]
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

out = sys.argv[1]
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) >= 4 else (1600, 2700)
seed = int(sys.argv[4]) if len(sys.argv) >= 5 else 909
rng = np.random.default_rng(seed)
os.makedirs(out, exist_ok=True)


def fbm(h, w, octaves):
    """smooth multi-octave noise in 0..1 at (h, w), built small and upscaled"""
    acc = np.zeros((h, w), np.float32)
    for sig, amp in octaves:
        acc += amp * gaussian_filter(rng.standard_normal((h, w)).astype(np.float32), sig)
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    return acc


def up(a):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 65535).astype(np.uint16)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 65535


h8, w8 = H // 8, W // 8
# far haze: the banner sky with big soft clouds
cl = up(fbm(h8, w8, [(30, 1.0), (11, 0.45), (4, 0.12)]))
BG = np.array([9, 12, 19], np.float32)
NAVY = np.array([19, 26, 41], np.float32)
hz = BG + (NAVY - BG) * (cl ** 1.7)[..., None]
hz += rng.normal(0, 0.6, hz.shape)
Image.fromarray(np.clip(hz, 0, 255).astype(np.uint8)).save(os.path.join(out, 'clouds.png'))

# nearer wisps: ridged noise gives filaments; alpha low so the banner stays dark
base = fbm(h8, w8, [(34, 1.0), (12, 0.35)])
ridge = 1 - np.abs(fbm(h8, w8, [(22, 1.0), (7, 0.3)]) * 2 - 1)
wisp = up(np.clip(base * 1.6 - 0.62, 0, 1) ** 1.3 * ridge ** 3.0)
blue = up(fbm(h8, w8, [(26, 1.0)]))
col = np.array([30, 42, 70], np.float32)[None, None] * (1 - blue[..., None] ** 2) + np.array([40, 66, 128], np.float32)[None, None] * (blue[..., None] ** 2)
alpha = np.clip(wisp * 0.5, 0, 0.42)
rgba = np.concatenate([col, (alpha * 255)[..., None]], axis=2)
Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA').save(os.path.join(out, 'nebula.png'))
print('wrote', out, W, H)
