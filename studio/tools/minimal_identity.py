"""Minimal matching identity: the client's starfield (re-drawn crisply at full resolution from the original
star positions) blended into the brand palette, a restrained Electric Blue glow, and the same crown in both assets.

Palette: Obsidian #090B10 · Graphite #171D29 · Silver #D9E3F2 · Electric Blue #397DFF

usage: python3 tools/minimal_identity.py <starfield.jpg> <crown_rgba.png> <outdir>
writes: sky-banner-2560x1440.png (sky + glow + crown, no type), profile-picture-1024.png
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ref_p, crown_p, out = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
OBS = np.array([9, 11, 16], np.float32)
GRAPH = np.array([23, 29, 41], np.float32)
SILVER = np.array([217, 227, 242], np.float32)
BLUE = np.array([57, 125, 255], np.float32)

# ------------------------------------------------------------------ 1. extract the client's stars (position, brightness, tint)
ref = np.asarray(Image.open(ref_p).convert('RGB')).astype(np.float32)
RH, RW = ref.shape[:2]
lum = ref @ np.array([0.299, 0.587, 0.114], np.float32)
pad = np.pad(lum, 1, mode='edge')
neigh = np.max(np.stack([pad[dy:dy + RH, dx:dx + RW] for dy in range(3) for dx in range(3) if (dy, dx) != (1, 1)]), 0)
peaks = np.argwhere((lum > 46) & (lum >= neigh))
stars = []
for y, x in peaks:
    b = lum[y, x] / 255.0
    r, g, bl = ref[y, x]
    cool = np.clip((bl - r) / 80.0, 0, 1)  # how blue-white the original star is
    stars.append((x / RW, y / RH, b, cool))
print(f'{len(stars)} stars extracted from the reference')


def sky(W, H, u0=0.0, v0=0.0, uw=1.0, vh=1.0, glow_c=(0.5, 0.5), glow_r=0.42, seed=1, clear=None):
    """Paint the sky for a window (u0, v0, uw, vh) of the reference field at W × H."""
    S = 2  # supersample for clean star discs
    w, h = W * S, H * S
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn, yn = xx / w, yy / h
    asp = W / H
    # base: obsidian, a graphite haze band, and the blue glow behind the crown (blending in, not a neon ring)
    d = np.sqrt(((xn - glow_c[0]) * asp) ** 2 + (yn - glow_c[1]) ** 2)
    glow = np.exp(-(d / glow_r) ** 2 * 2.2)
    core = np.exp(-(d / (glow_r * 0.45)) ** 2 * 2.0)
    haze = np.exp(-(d / (glow_r * 1.9)) ** 2 * 1.6)
    col = OBS[None, None] + (GRAPH - OBS)[None, None] * haze[..., None] * 0.9
    col = col + BLUE[None, None] * (glow[..., None] * 0.20 + core[..., None] * 0.10)
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
    # stars, re-drawn crisply; silver-white with the original blue tint kept, dimmed slightly inside the glow
    layer = Image.new('RGB', (w, h), (0, 0, 0))
    dr = ImageDraw.Draw(layer)
    k = math.sqrt((W * H) / (2560 * 1440))
    for (sx, sy, b, cool) in stars:
        if not (u0 <= sx < u0 + uw and v0 <= sy < v0 + vh):
            continue
        px = (sx - u0) / uw * w
        py = (sy - v0) / vh * h
        rad = (0.42 + 1.05 * b ** 2.0) * S * k
        c = SILVER * (1 - cool * 0.35) + BLUE * cool * 0.35
        a = min(1.0, 0.55 + b * 0.8)
        cc = tuple(int(v * a) for v in c)
        dr.ellipse((px - rad, py - rad, px + rad, py + rad), fill=cc)
        if b > 0.85:  # only the very brightest get a faint halo
            hr = rad * 2.6
            dr.ellipse((px - hr, py - hr, px + hr, py + hr), fill=tuple(int(v * 0.12) for v in c))
    halo = layer.filter(ImageFilter.GaussianBlur(S * 1.2))
    layer = Image.fromarray(np.clip(np.asarray(layer, np.float32) + np.asarray(halo, np.float32) * 0.5, 0, 255).astype(np.uint8))
    # stars fade gently near the crown so the glow reads clean
    fade = 1 - 0.65 * core
    if clear:  # keep the stars out from behind the type (x0, y0, x1, y1 in output pixels), soft edges
        x0, y0, x1, y1 = (v * S for v in clear)
        fx = np.clip(np.minimum(xx - x0, x1 - xx) / (40 * S), 0, 1)
        fy = np.clip(np.minimum(yy - y0, y1 - yy) / (24 * S), 0, 1)
        fade = fade * (1 - fx * fy)
    st = np.asarray(layer, np.float32) * fade[..., None]
    out_img = np.clip(np.asarray(img, np.float32) + st, 0, 255).astype(np.uint8)
    return Image.fromarray(out_img).resize((W, H), Image.LANCZOS)


crown = Image.open(crown_p).convert('RGBA')
crown = crown.crop(crown.getbbox())


def place(img, width, cx, cy):
    k = width / crown.width
    c = crown.resize((round(crown.width * k), round(crown.height * k)), Image.LANCZOS)
    base = img.convert('RGBA')
    base.alpha_composite(c, (round(cx - c.width / 2), round(cy - c.height / 2)))
    return base.convert('RGB')


# banner: crown in the upper part of the safe strip, type added afterwards beneath it
BW, BH = 2560, 1440
crown_cy = 645
banner_sky = sky(BW, BH, glow_c=(0.5, crown_cy / BH), glow_r=0.36, clear=(820, 780, 1740, 930))
place(banner_sky, 270, BW / 2, crown_cy).save(os.path.join(out, 'sky-banner-2560x1440.png'))

# profile: the same sky (centre window of the same field), the same glow, the same crown at ~60 %
N = 2048
win = RH / RW  # square window in reference units
prof_sky = sky(N, N, u0=0.5 - win / 2, v0=0.0, uw=win, vh=1.0, glow_c=(0.5, 0.51), glow_r=0.5)
prof = place(prof_sky, round(N * 0.5), N / 2, N * 0.515)
prof.resize((1024, 1024), Image.LANCZOS).save(os.path.join(out, 'profile-picture-1024.png'))
print('done')
