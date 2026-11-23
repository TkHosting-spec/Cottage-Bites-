"""Signature identity: crafted crown on a rich night sky.
Sky = obsidian base, navy/graphite nebula (multi-octave cloud noise, two drifting layers), a soft halo behind the
crown, thin silver orbit ellipses around it, the client's stars at two depths (crisp near, soft far), vignette.
usage: python3 tools/signature_identity.py <outdir>
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(ROOT, 'tools', 'minimal_identity.py')).read()
src = src[:src.index('crown = Image.open(crown_p)')]
sys.argv = ['x', os.path.join(ROOT, 'brand', 'identity', 'starfield-reference.jpg'), '/dev/null', OUT]
exec(compile(src, 'minimal_identity', 'exec'))  # gives: stars, sky(), RW, RH, palette

OBS_ = np.array([9, 11, 16], np.float32)
GRA_ = np.array([23, 29, 41], np.float32)
NAV_ = np.array([14, 32, 86], np.float32)
BLU_ = np.array([57, 125, 255], np.float32)
SIL_ = np.array([217, 227, 242], np.float32)


def fbm(W, H, seed, base=3, octaves=6):
    r = np.random.default_rng(seed)
    acc = np.zeros((H, W), np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        gw, gh = max(2, int(base * 2 ** o * W / H)), max(2, int(base * 2 ** o))
        g = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        acc += np.asarray(g, np.float32) / 255 * amp
        tot += amp
        amp *= 0.55
    return acc / tot


def night(W, H, cx, cy, seed, u0=0, v0=0, uw=1, vh=1, halo_r=0.36):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    asp = W / H
    d = np.sqrt(((xx / W - cx) * asp) ** 2 + (yy / H - cy) ** 2)
    n1 = fbm(W, H, seed, 2.2)
    n2 = fbm(W, H, seed + 7, 4.0)
    cloud = np.clip((n1 - 0.42) * 2.4, 0, 1) ** 1.6  # wispy nebula bands
    wisp = np.clip((n2 - 0.5) * 3.0, 0, 1) ** 2
    halo = np.exp(-(d / halo_r) ** 2 * 2.2)
    core = np.exp(-(d / (halo_r * 0.35)) ** 2 * 2.0)
    vig = np.clip(1 - (np.sqrt(((xx / W - 0.5) * asp) ** 2 + (yy / H - 0.5) ** 2) / (0.62 * max(asp, 1))) ** 2.2, 0, 1)
    col = OBS_ * 0.55 + (OBS_ * 0.45) * vig[..., None]
    col += GRA_ * (cloud * 0.28)[..., None] * (0.4 + 0.6 * vig[..., None])
    col += NAV_ * (cloud * 0.28 + wisp * 0.12)[..., None] * (0.3 + 0.7 * halo[..., None])
    col += NAV_ * (halo * 0.55)[..., None] + BLU_ * (core * 0.07)[..., None]
    col = col * (0.42 + 0.58 * vig[..., None]) * 0.82
    img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
    # orbit ellipses: thin silver lines around the crown, fading toward the edges
    S2 = 2
    ov = Image.new('L', (W * S2, H * S2), 0)
    dr = ImageDraw.Draw(ov)
    for i, (rx, ry, a) in enumerate(((0.30, 0.135, 70), (0.42, 0.19, 45), (0.56, 0.255, 28))):
        R = rx * H * S2
        dr.ellipse((cx * W * S2 - R * 1.0, cy * H * S2 - ry * H * S2, cx * W * S2 + R * 1.0, cy * H * S2 + ry * H * S2), outline=a, width=max(2, int(1.3 * S2 * H / 1440)))
    ov = ov.resize((W, H), Image.LANCZOS)
    ovf = np.asarray(ov, np.float32) / 255 * np.exp(-(d / (halo_r * 1.7)) ** 2)[...]
    base = np.asarray(img, np.float32) + SIL_[None, None] * ovf[..., None] * 0.3
    # stars: crisp near layer from the client's field; a soft far layer (blurred, dimmer) for depth
    acc = np.zeros((H * 3, W * 3, 3), np.float32)
    k = math.sqrt((W * H) / (2560 * 1440))
    sel = [s for s in stars if u0 <= s[0] < u0 + uw and v0 <= s[1] < v0 + vh]
    for (sx, sy, b, cool) in sel:
        px, py = (sx - u0) / uw * W * 3, (sy - v0) / vh * H * 3
        c = (SIL_ * (1 - cool * 0.3) + BLU_ * cool * 0.3) / 255
        if b < 0.36:
            continue
        sig = (0.5 + 0.9 * b ** 2.4) * 3 * k
        amp = 255 * min(1.2, 0.5 + b * 0.85)
        R = int(sig * 6 + 2)
        x0, x1, y0, y1 = max(0, int(px) - R), min(W * 3, int(px) + R + 1), max(0, int(py) - R), min(H * 3, int(py) + R + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        acc[y0:y1, x0:x1] += (np.exp(-((gx - px) ** 2 + (gy - py) ** 2) / (2 * sig * sig)) * amp)[..., None] * c
    near = np.asarray(Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), np.float32)
    r = np.random.default_rng(seed + 3)
    far = np.zeros((H, W), np.float32)
    n = int(W * H / 900)
    far[r.integers(0, H, n), r.integers(0, W, n)] = r.random(n) * 160
    far = np.asarray(Image.fromarray(far.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1 * k)), np.float32) * 2.2
    fade = 1 - 0.6 * core
    out = base + (near + far[..., None] * (SIL_ / 255)) * fade[..., None]
    out = 255 * (1 - np.exp(-np.clip(out, 0, None) / 255 * 1.3)) / (1 - math.exp(-1.3))
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


crown = Image.open(os.path.join(ROOT, 'brand', 'identity', 'crown-signature', 'crown-signature-transparent-2048.png')).convert('RGBA')
crown = crown.crop(crown.getbbox())


def place(img, width, cx, cy, glow=True):
    k = width / crown.width
    c = crown.resize((round(crown.width * k), round(crown.height * k)), Image.LANCZOS)
    b = img.convert('RGBA')
    pos = (round(cx - c.width / 2), round(cy - c.height / 2))
    if glow:  # faint silver-blue bloom hugging the crown
        a = Image.new('L', b.size, 0)
        a.paste(c.split()[3], pos)
        a = a.filter(ImageFilter.GaussianBlur(width * 0.05))
        g = Image.new('RGBA', b.size, (130, 165, 235, 0))
        g.putalpha(a.point(lambda v: int(v * 0.22)))
        b.alpha_composite(g)
    b.alpha_composite(c, pos)
    return b.convert('RGB')


N = 2048
win = RH / RW
p = night(N, N, 0.5, 0.5, 11, u0=0.5 - win / 2, uw=win, halo_r=0.42)
p = place(p, N * 0.5, N / 2, N * 0.5)
p.save(os.path.join(OUT, 'profile-picture-2048.png'))
p.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'profile-picture-1024.png'))

BW, BH = 2560, 1440
CW, NAME_W, GAP = 150, 807, 84
x0 = (BW - (CW + GAP + NAME_W)) / 2
ccx = x0 + CW / 2
b = night(BW, BH, ccx / BW, 0.5, 23, halo_r=0.2)
# keep the name area calm: soften stars/orbits behind the type
bn = np.asarray(b, np.float32)
yy, xx = np.mgrid[0:BH, 0:BW].astype(np.float32)
nx0, nx1 = x0 + CW + GAP - 40, x0 + CW + GAP + NAME_W + 40
m = np.clip(np.minimum(xx - nx0, nx1 - xx) / 50, 0, 1) * np.clip(np.minimum(yy - 670, 770 - yy) / 30, 0, 1)
calm = np.asarray(Image.fromarray(bn.astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), np.float32) * 0.8
b = Image.fromarray((bn * (1 - m[..., None]) + calm * m[..., None]).astype(np.uint8))
b = place(b, CW, ccx, BH / 2 - 5)
# thin silver divider between crown and name
d = ImageDraw.Draw(b)
dx = round(x0 + CW + GAP / 2)
for yy_ in range(668, 773):
    a = 1 - abs(yy_ - 720) / 52
    v = int(60 + 120 * a)
    d.point((dx, yy_), fill=(v, int(v * 1.04), int(v * 1.12)))
b.save(os.path.join(OUT, 'banner-sky-2560x1440.png'))
open(os.path.join(OUT, 'name_x.txt'), 'w').write(str(round(x0 + CW + GAP)))
print('done')
