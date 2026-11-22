"""
Thumbnail — The Psychology of Wealth: the supplied reference's composition, graded into the
documentary's identity (charcoal, grey and champagne gold; Prata and Raleway) — gold glow, engraved money portrait, motion-blurred chromatic headline, glitch
slices, scattered thin captions).

The portrait is re-engraved from the user-supplied reference image (rights confirmed by
the user): an original line-engraving pass at full resolution, purple duotone, glitch and
light are all generated here.

usage: python3 tools/thumb_engraved.py <reference.jpg> <out_dir>
"""
import os
import sys

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

REF, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
W, H = 2560, 1440
FT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts-ttf")
rng = np.random.default_rng(7)


def font(name, size):
    return ImageFont.truetype(os.path.join(FT, f"{name}.ttf"), size)


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def lerp_palette(v, stops):
    """v in [0,1] → RGB via colour stops [(pos, (r,g,b))]."""
    out = np.zeros(v.shape + (3,), dtype=np.float32)
    for i in range(len(stops) - 1):
        p0, c0 = stops[i]
        p1, c1 = stops[i + 1]
        m = (v >= p0) & (v <= p1)
        t = ((v - p0) / (p1 - p0))[m][:, None]
        out[m] = np.array(c0) * (1 - t) + np.array(c1) * t
    return out


# ---------------------------------------------------------------- 1. portrait: crop, upscale, re-engrave
ref = Image.open(REF).convert("RGB")
crop = ref.crop((202, 84, 528, 414))  # portrait + hand + note fragment (side captions and headline excluded)
scale = 1240 / crop.height
pw, ph = int(crop.width * scale), int(crop.height * scale)
up = crop.resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=3, percent=120, threshold=2))
a = np.asarray(up).astype(np.float32) / 255.0
lum = 0.3 * a[..., 0] + 0.55 * a[..., 1] + 0.15 * a[..., 2]
lum = (lum - np.percentile(lum, 2)) / (np.percentile(lum, 99.5) - np.percentile(lum, 2))
lum = np.clip(lum, 0, 1)
soft = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255

# engraving: fine lines whose width follows darkness, gently warped by the form (intaglio feel)
yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
period = 5.0
warp = 9.0 * soft + 3.0 * np.sin(xx / 140.0)
phase = (yy + warp) / period
pattern = 0.5 + 0.5 * np.cos(2 * np.pi * phase)
dark = 1 - soft
ink = smoothstep(dark - 0.18, dark + 0.18, pattern)  # 1 = paper, 0 = ink
# a second, crossing line set in the deepest shadows (cross-hatching)
pattern2 = 0.5 + 0.5 * np.cos(2 * np.pi * ((xx * 0.7 + yy * 0.7 + 6 * soft) / 9.0))
deep = smoothstep(0.55, 0.85, dark)
ink = ink * (1 - deep * (1 - smoothstep(dark - 0.3, dark + 0.05, pattern2)))
engraved = np.clip(0.36 * ink + 0.64 * lum, 0, 1)

duo = lerp_palette(engraved, [(0.0, (10, 10, 11)), (0.30, (40, 37, 33)), (0.58, (122, 104, 66)), (0.82, (217, 182, 87)), (1.0, (251, 241, 194))])

# feather the portrait into darkness (sides and top), keep the base for the glow
my, mx = np.mgrid[0:ph, 0:pw].astype(np.float32)
ex = np.abs(mx - pw * 0.52) / (pw * 0.5)
ey = (my / ph)
mask = smoothstep(1.02, 0.72, ex) * smoothstep(0.0, 0.1, ey)
portrait = Image.fromarray(np.clip(duo, 0, 255).astype(np.uint8))
pmask = Image.fromarray((mask * 255).astype(np.uint8))

# ---------------------------------------------------------------- 2. stage: black + violet glow
gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)
glow = np.exp(-(((gx - W * 0.5) / (W * 0.42)) ** 2 + ((gy - H * 1.02) / (H * 0.36)) ** 2))
glow2 = np.exp(-(((gx - W * 0.5) / (W * 0.65)) ** 2 + ((gy - H * 1.1) / (H * 0.6)) ** 2))
haze = np.exp(-(((gx - W * 0.72) / (W * 0.3)) ** 2 + ((gy - H * 0.0) / (H * 0.25)) ** 2))
bg = np.zeros((H, W, 3), np.float32)
bg += glow2[..., None] * np.array([80, 68, 44]) * 0.45
bg += glow[..., None] * np.array([226, 196, 120]) * 0.55
bg += haze[..., None] * np.array([70, 68, 64]) * 0.3
canvas = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8))

px = (W - pw) // 2 + 20
py = H - ph + 30
canvas.paste(portrait, (px, py), pmask)

# chromatic fringe on the portrait (subtle RGB split)
c = np.asarray(canvas).astype(np.float32)
c[..., 0] = np.roll(c[..., 0], 4, axis=1) * 0.5 + c[..., 0] * 0.5
c[..., 2] = np.roll(c[..., 2], -4, axis=1) * 0.5 + c[..., 2] * 0.5
canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))

# glitch slices across the eyes/hand band: displaced strips + translucent violet panels
slices = [(py + int(ph * 0.31), 18, 26), (py + int(ph * 0.45), 12, -22)]
for (y0, h, dx) in slices:
    strip = canvas.crop((px + int(pw * 0.25), y0, px + int(pw * 0.8), y0 + h))
    canvas.paste(strip, (px + int(pw * 0.25) + dx, y0))
over = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(over)
for (x0, y0, x1, y1, al) in [(px + int(pw * 0.42), py + int(ph * 0.24), px + int(pw * 0.84), py + int(ph * 0.33), 46), (px + int(pw * 0.55), py + int(ph * 0.14), px + int(pw * 0.63), py + int(ph * 0.46), 30)]:
    od.rectangle((x0, y0, x1, y1), fill=(240, 224, 128, int(al * 0.45)), outline=(240, 224, 128, 150), width=2)
canvas = Image.alpha_composite(canvas.convert("RGBA"), over).convert("RGB")

# glow wash over the shoulders (light in front, as in the reference)
c = np.asarray(canvas).astype(np.float32)
front = np.exp(-(((gx - W * 0.5) / (W * 0.36)) ** 2 + ((gy - H * 1.0) / (H * 0.2)) ** 2))
c = c + front[..., None] * np.array([210, 175, 100]) * 0.3
canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))

# ---------------------------------------------------------------- 3. headline: motion-blurred, RGB-split lowercase
word = "WEALTH"
hf = font("prata", 196)
tw = hf.getbbox(word)[2]
tx, ty = (W - tw) // 2, 72
layer = Image.new("L", (W, 420), 0)
dl = ImageDraw.Draw(layer)
sp = 26  # title tracking, as in the film
widths = [hf.getlength(ch) for ch in word]
tx = int((W - (sum(widths) + sp * (len(word) - 1))) / 2)
xx_ = tx
for ch, cw in zip(word, widths):
    dl.text((xx_, 40), ch, font=hf, fill=255)
    xx_ += cw + sp
L = np.asarray(layer).astype(np.float32) / 255
trail = np.zeros_like(L)
for k in range(1, 46):
    w = (1 - k / 46) ** 2.2 * 0.05
    trail += np.roll(L, k * 4, axis=1) * w * 1.3 + np.roll(L, -k * 4, axis=1) * w * 0.7
trail = np.asarray(Image.fromarray(np.clip(trail * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
c = np.asarray(canvas).astype(np.float32)
region = c[ty - 40 : ty - 40 + 420]
red = np.roll(L, -5, axis=1)
cyan = np.roll(L, 5, axis=1)
region += trail[..., None] * np.array([236, 220, 170]) * 0.7
region += red[..., None] * np.array([255, 190, 90]) * 0.22
region += cyan[..., None] * np.array([110, 90, 50]) * 0.25
gy_t = np.linspace(0, 1, region.shape[0])[:, None, None]
goldfill = np.array([251, 241, 194]) * (1 - gy_t) + np.array([200, 160, 70]) * gy_t
region = region * (1 - L[..., None]) + goldfill * L[..., None]
c[ty - 40 : ty - 40 + 420] = region
canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))

# ---------------------------------------------------------------- 4. scattered captions (lines from the documentary)
d = ImageDraw.Draw(canvas)
qf = font("raleway-300", 54)


def caption(cx, cy, lines):
    hgt = 70
    for i, ln in enumerate(lines):
        w = d.textlength(ln, font=qf)
        d.text((cx - w / 2, cy + i * hgt), ln, font=qf, fill=(236, 233, 226))


caption(430, 520, ["Same salary.", "Different future."])
caption(2140, 520, ["Losses hurt", "twice as much."])
caption(390, 1000, ["66 days,", "not 21."])
caption(2170, 1000, ["We see what", "we look for."])

# ---------------------------------------------------------------- 5. finish: grain + vignette
c = np.asarray(canvas).astype(np.float32)
grain = rng.normal(0, 9, (H, W, 1))
c += grain
vig = smoothstep(1.25, 0.55, np.sqrt(((gx - W / 2) / (W * 0.6)) ** 2 + ((gy - H / 2) / (H * 0.62)) ** 2))
c *= (0.55 + 0.45 * vig)[..., None]
final = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
final.save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-2560x1440.png"))
final.resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-1280x720.jpg"), quality=92)
final.resize((320, 180), Image.LANCZOS).save(os.path.join(OUT, "gold-mobile.png"))
print("ok")
