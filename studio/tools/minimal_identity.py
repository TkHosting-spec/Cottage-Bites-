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
    """Night sky for a window of the reference field. Stars are drawn as crisp Gaussian points (no dust), the
    brightest with fine four-point glints; navy glow over deep obsidian. Supersampled 3x for maximum sharpness."""
    S = 3
    w, h = W * S, H * S
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn, yn = xx / w, yy / h
    asp = W / H
    d = np.sqrt(((xn - glow_c[0]) * asp) ** 2 + (yn - glow_c[1]) ** 2)
    glow = np.exp(-(d / glow_r) ** 2 * 1.9)
    core = np.exp(-(d / (glow_r * 0.42)) ** 2 * 2.0)
    vig = np.clip(1.0 - (d / (glow_r * 2.6)) ** 2, 0.0, 1.0)
    NAVY = np.array([10, 26, 72], np.float32)
    DEEP = np.array([4, 6, 11], np.float32)  # obsidian, darkened at the edges
    col = DEEP[None, None] * (0.55 + 0.45 * vig[..., None]) + (OBS - DEEP)[None, None] * vig[..., None]
    col = col + (GRAPH - OBS)[None, None] * (glow[..., None] * 0.55)
    col = col + NAVY[None, None] * glow[..., None] * 0.95 + BLUE[None, None] * core[..., None] * 0.08
    acc = np.zeros((h, w, 3), np.float32)
    k = math.sqrt((W * H) / (2560 * 1440))
    # keep only real stars: drop the faint specks that read as dust
    kept = [st for st in stars if st[2] > 0.36 and u0 <= st[0] < u0 + uw and v0 <= st[1] < v0 + vh]
    # rank by original brightness (ties broken deterministically by position); only the top few get glints
    order = sorted(range(len(kept)), key=lambda i: (-kept[i][2], kept[i][0] * 7.3 + kept[i][1] * 3.1))
    n_glint = max(6, int(22 * uw))
    glint = set(order[:n_glint])
    for idx, (sx, sy, b, cool) in enumerate(kept):
        px = (sx - u0) / uw * w
        py = (sy - v0) / vh * h
        c = (SILVER * (1 - cool * 0.3) + BLUE * cool * 0.3) / 255.0
        sig = (0.5 + 0.9 * b ** 2.4) * S * k  # core size
        amp = 255.0 * min(1.25, 0.45 + b * 0.95)
        R = int(sig * 6 + 3)
        x0, x1 = max(0, int(px) - R), min(w, int(px) + R + 1)
        y0, y1 = max(0, int(py) - R), min(h, int(py) + R + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        gx = xx[y0:y1, x0:x1] - px
        gy = yy[y0:y1, x0:x1] - py
        r2 = gx * gx + gy * gy
        val = np.exp(-r2 / (2 * sig * sig)) + 0.12 * np.exp(-r2 / (2 * (sig * 3.2) ** 2))
        if idx in glint:  # fine four-point glint on the brightest few, echoing the crown's star
            L = sig * 6.5
            T = max(0.6 * S, sig * 0.22)
            spike = np.exp(-np.abs(gx) / L) * np.exp(-(gy * gy) / (2 * T * T)) + np.exp(-np.abs(gy) / (L * 1.25)) * np.exp(-(gx * gx) / (2 * T * T))
            val = val + 0.45 * spike
            R2 = int(L * 4)
            # extend the spikes beyond the core patch
            X0, X1 = max(0, int(px) - R2), min(w, int(px) + R2 + 1)
            Y0, Y1 = max(0, int(py) - R2), min(h, int(py) + R2 + 1)
            GX = xx[Y0:Y1, X0:X1] - px
            GY = yy[Y0:Y1, X0:X1] - py
            sp = np.exp(-np.abs(GX) / L) * np.exp(-(GY * GY) / (2 * T * T)) + np.exp(-np.abs(GY) / (L * 1.25)) * np.exp(-(GX * GX) / (2 * T * T))
            mask = np.ones_like(sp)
            mask[y0 - Y0:y1 - Y0, x0 - X0:x1 - X0] = 0
            acc[Y0:Y1, X0:X1] += (0.45 * sp * mask * amp)[..., None] * c
        acc[y0:y1, x0:x1] += (val * amp)[..., None] * c
    fade = 1 - 0.55 * core
    if clear:
        cx0, cy0, cx1, cy1 = (v * S for v in clear)
        fx = np.clip(np.minimum(xx - cx0, cx1 - xx) / (40 * S), 0, 1)
        fy = np.clip(np.minimum(yy - cy0, cy1 - yy) / (24 * S), 0, 1)
        fade = fade * (1 - fx * fy)
    out_img = col + acc * fade[..., None]
    out_img = 255 * (1 - np.exp(-np.clip(out_img, 0, None) / 255 * 1.4)) / (1 - math.exp(-1.4))  # soft shoulder: no clipped blobs
    return Image.fromarray(np.clip(out_img, 0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)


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
crown_cy = 610
banner_sky = sky(BW, BH, glow_c=(0.5, crown_cy / BH), glow_r=0.36, clear=(700, 720, 1860, 960))
place(banner_sky, 230, BW / 2, crown_cy).save(os.path.join(out, 'sky-banner-2560x1440.png'))

# profile: the same sky (centre window of the same field), the same glow, the same crown at ~60 %
N = 2048
win = RH / RW  # square window in reference units
prof_sky = sky(N, N, u0=0.5 - win / 2, v0=0.0, uw=win, vh=1.0, glow_c=(0.5, 0.51), glow_r=0.4)
prof = place(prof_sky, round(N * 0.5), N / 2, N * 0.515)
prof.save(os.path.join(out, 'profile-picture-2048.png'))
prof.resize((1024, 1024), Image.LANCZOS).save(os.path.join(out, 'profile-picture-1024.png'))
print('done')
