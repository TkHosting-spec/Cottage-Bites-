"""
Thumbnail — THE PSYCHOLOGY OF WEALTH (poster treatment matched to the documentary).

Title-card typography (Prata + Raleway, gold eyebrow and rule), an engraved gold-duotone
portrait (re-engraved from the user-supplied reference; rights confirmed by the user) and the
film's 'invisible foundation' architecture drawn as gold blueprint lines behind it.

usage: python3 tools/thumb_title.py <reference.jpg> <out_dir>
"""
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REF, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
W, H = 2560, 1440
FT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts-ttf")
rng = np.random.default_rng(11)
GOLD_HI, GOLD, GOLD_MID, GOLD_DEEP = (251, 241, 194), (240, 224, 128), (217, 182, 87), (169, 131, 47)
BONE, ASH, MUTE = (236, 233, 226), (181, 178, 171), (138, 138, 143)


def font(name, size):
    return ImageFont.truetype(os.path.join(FT, f"{name}.ttf"), size)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def palette(v, stops):
    out = np.zeros(v.shape + (3,), np.float32)
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        m = (v >= p0) & (v <= p1)
        t = ((v - p0) / (p1 - p0))[m][:, None]
        out[m] = np.array(c0) * (1 - t) + np.array(c1) * t
    return out


gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)

# ---------------------------------------------------------------- 1. ground: charcoal with a gold key light behind the portrait
bg = np.full((H, W, 3), 13, np.float32)
key = np.exp(-(((gx - W * 0.765) / (W * 0.26)) ** 2 + ((gy - H * 0.42) / (H * 0.45)) ** 2))
floor = np.exp(-(((gx - W * 0.7) / (W * 0.4)) ** 2 + ((gy - H * 1.05) / (H * 0.22)) ** 2))
bg += key[..., None] * np.array([150, 124, 64]) * 0.55
bg += floor[..., None] * np.array([120, 96, 50]) * 0.35
canvas = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert("RGBA")

# ---------------------------------------------------------------- 2. the invisible foundation: gold blueprint architecture
arch = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ad = ImageDraw.Draw(arch)
ox, oy, s = W * 0.765, H * 0.66, 1.0
pitch, yaw = math.radians(28), math.radians(36)


def P(x, h, z):
    x1 = x * math.cos(yaw) - z * math.sin(yaw)
    z1 = x * math.sin(yaw) + z * math.cos(yaw)
    return (ox + x1 * s, oy + (z1 * math.sin(pitch) - h * math.cos(pitch)) * s)


def box(x, z, w, d, h0, h1, col, width):
    c = [(x - w / 2, z - d / 2), (x + w / 2, z - d / 2), (x + w / 2, z + d / 2), (x - w / 2, z + d / 2)]
    for hh in (h0, h1):
        ad.line([P(a, hh, b) for a, b in c] + [P(c[0][0], hh, c[0][1])], fill=col, width=width)
    for a, b in c:
        ad.line([P(a, h0, b), P(a, h1, b)], fill=col, width=width)


# foundation stones (below the ground line) — the beliefs
for i in range(9):
    box(-260 + (i % 3) * 260, -260 + (i // 3) * 260, 245, 245, -160, -40, GOLD_MID + (210,), 3)
# ground plane
g = [P(-470, 0, -470), P(470, 0, -470), P(470, 0, 470), P(-470, 0, 470)]
ad.line(g + [g[0]], fill=BONE + (150,), width=3)
# structure built on top — decisions, behaviour, outcomes
for f in range(3):
    h0 = f * 200
    for (cx, cz) in [(-300, -300), (300, -300), (300, 300), (-300, 300)]:
        box(cx, cz, 34, 34, h0, h0 + 180, GOLD + (190,), 3)
    box(0, 0, 660, 660, h0 + 180, h0 + 200, GOLD_HI + (200,) if f == 2 else GOLD + (170,), 3)
glow = arch.filter(ImageFilter.GaussianBlur(10))
canvas = Image.alpha_composite(canvas, glow)
canvas = Image.alpha_composite(canvas, Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 0)), arch, 0.38))

# ---------------------------------------------------------------- 3. engraved portrait (gold duotone)
ref = Image.open(REF).convert("RGB")
crop = ref.crop((202, 84, 528, 414))
scale = 1360 / crop.height
pw, ph = int(crop.width * scale), int(crop.height * scale)
up = crop.resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=3, percent=120, threshold=2))
a = np.asarray(up).astype(np.float32) / 255
lum = 0.3 * a[..., 0] + 0.55 * a[..., 1] + 0.15 * a[..., 2]
lum = np.clip((lum - np.percentile(lum, 2)) / (np.percentile(lum, 99.5) - np.percentile(lum, 2)), 0, 1)
soft = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
pattern = 0.5 + 0.5 * np.cos(2 * np.pi * ((yy + 9 * soft + 3 * np.sin(xx / 140)) / 5.0))
dark = 1 - soft
ink = smoothstep(dark - 0.18, dark + 0.18, pattern)
engraved = np.clip(0.36 * ink + 0.64 * lum, 0, 1)
duo = palette(engraved, [(0.0, (10, 10, 11)), (0.30, (38, 35, 31)), (0.58, (120, 102, 64)), (0.82, (217, 182, 87)), (1.0, GOLD_HI)])
my, mx = np.mgrid[0:ph, 0:pw].astype(np.float32)
mask = smoothstep(1.0, 0.7, np.abs(mx - pw * 0.52) / (pw * 0.5)) * smoothstep(0.0, 0.08, my / ph)
alpha = (mask * 255).astype(np.uint8)
portrait = Image.fromarray(np.dstack([np.clip(duo, 0, 255).astype(np.uint8), alpha]), "RGBA")
canvas.alpha_composite(portrait, (int(W * 0.765 - pw * 0.52), H - ph + 40))

# ---------------------------------------------------------------- 4. title card typography (left)
d = ImageDraw.Draw(canvas)
x0 = 150
d.text((x0 + 4, 300), "A  DOCUMENTARY", font=font("raleway-600", 40), fill=GOLD_MID)


def tracked(draw, x, y, text, f, fill_fn, sp):
    for ch in text:
        draw_ch = ch
        w = f.getlength(draw_ch)
        fill_fn(x, y, draw_ch, f)
        x += w + sp
    return x


def solid(col):
    return lambda x, y, ch, f: d.text((int(round(x)), int(round(y))), ch, font=f, fill=col)


def gold_text(x, y, ch, f):
    x, y = int(round(x)), int(round(y))
    if ch == ' ':
        return
    # vertical gold gradient fill for a glyph
    bb = d.textbbox((x, y), ch, font=f)
    w, h = bb[2] - bb[0] + 4, bb[3] - bb[1] + 4
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).text((x - bb[0] + 2, y - bb[1] + 2), ch, font=f, fill=255)
    t = np.linspace(0, 1, h)[:, None]
    grad = np.array(GOLD_HI) * np.clip(1 - t * 1.6, 0, 1)[..., None] + np.array(GOLD) * np.clip(1 - np.abs(t - 0.45) * 2.5, 0, 1)[..., None] + np.array(GOLD_DEEP) * np.clip((t - 0.4) * 1.7, 0, 1)[..., None]
    grad = np.clip(np.broadcast_to(grad, (h, w, 3)), 0, 255).astype(np.uint8)
    canvas.paste(Image.fromarray(grad), (bb[0] - 2, bb[1] - 2), m)


d.text((x0, 380), "THE", font=font("prata", 92), fill=ASH)
tracked(d, x0 - 6, 488, "PSYCHOLOGY", font("prata", 166), solid(BONE), 5)
tracked(d, x0 - 6, 690, "OF WEALTH", font("prata", 166), gold_text, 7)
d.line([(x0, 918), (x0 + 520, 918)], fill=GOLD_MID, width=4)
d.rectangle((x0 + 516, 911, x0 + 530, 925), fill=GOLD)
sub = font("raleway-300", 52)
d.text((x0, 970), "How your thinking shapes", font=sub, fill=ASH)
d.text((x0, 1036), "your financial future", font=sub, fill=ASH)

# ---------------------------------------------------------------- 5. finish: grain + vignette
c = np.asarray(canvas.convert("RGB")).astype(np.float32)
c += rng.normal(0, 7, (H, W, 1))
vig = smoothstep(1.3, 0.55, np.sqrt(((gx - W * 0.5) / (W * 0.62)) ** 2 + ((gy - H * 0.5) / (H * 0.62)) ** 2))
c *= (0.6 + 0.4 * vig)[..., None]
final = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
final.save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-2560x1440.png"))
final.resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-1280x720.jpg"), quality=92)
final.resize((320, 180), Image.LANCZOS).save(os.path.join(OUT, "title-mobile.png"))
print("ok")
