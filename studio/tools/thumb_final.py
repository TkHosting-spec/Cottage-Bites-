"""
Final thumbnail — THE PSYCHOLOGY OF WEALTH.

Built on the base artwork the user supplied (figure, gold blocks, "WEALTH"). This script erases
the base's original captions and resets them to match the documentary, in matching type:
Spectral (serif, OFL) for the title and side labels, Montserrat (sans, OFL) for the subtitle.

Edit TEXT below and re-run:
    python3 tools/thumb_final.py <base.png> <out_dir>
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts-ttf")
CREAM = (250, 242, 224)

# ---------------------------------------------------------------- text, in base-image pixels (2816x1584)
# erase: boxes whose cream text is removed. Each text item: lines, font, cap height, anchor, alignment, tracking (em), x-scale.
ERASE = [(1050, 100, 1750, 240), (370, 495, 800, 610), (2030, 455, 2400, 512), (400, 1228, 2400, 1336), (860, 1368, 1960, 1430)]
TEXT = [
    dict(lines=["MINDSET"], font="spectral-700", cap=99, x=1400, y=121, lead=0, align="center", track=0.02),
    dict(lines=["THE INVISIBLE", "FOUNDATION"], font="spectral-500", cap=33, x=381, y=508, lead=56, align="left", track=0.06),
    dict(lines=["HABITS COMPOUND"], font="spectral-500", cap=29, x=2379, y=469, lead=0, align="right", track=0.06),
    dict(lines=["THE PSYCHOLOGY OF WEALTH"], font="spectral-700", cap=78, x=1399, y=1242, lead=0, align="center", track=0.0, xscale=0.9),
    dict(lines=["HOW YOUR THINKING SHAPES YOUR FINANCIAL FUTURE"], font="montserrat-400", cap=29, x=1399, y=1385, lead=0, align="center", track=0.12),
]

img = Image.open(BASE).convert("RGB")
W, H = img.size
a = np.asarray(img).astype(np.float32)

# ---------------------------------------------------------------- 1. erase the old captions (masked diffusion fill + matched grain)
mask = np.zeros((H, W), bool)
for x0, y0, x1, y1 in ERASE:
    region = a[y0:y1, x0:x1]
    mask[y0:y1, x0:x1] = region.max(2) > 42  # text and its anti-aliased edge
m = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15))) > 0
known = (~m).astype(np.float32)
fill = a * known[..., None]
wsum = known.copy()
est = a.copy()
for r in (64, 32, 16, 8, 4):  # coarse-to-fine normalised convolution
    num = np.asarray(Image.fromarray(np.clip(fill, 0, 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r))).astype(np.float32)
    # normalise by blurred weight (computed in float via a scaled 8-bit proxy)
    den = np.asarray(Image.fromarray((wsum * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r))).astype(np.float32) / 255
    ok = den > 0.05
    est[m & ok] = (num[m & ok] / den[m & ok][:, None])
rng = np.random.default_rng(4)
sample = a[1460:1560, 600:900]  # plain background patch for grain statistics
grain = rng.normal(0, sample.std(axis=(0, 1)).mean() * 0.9, (H, W, 1))
soft = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32)[..., None] / 255
out = a * (1 - soft) + (est + grain) * soft
canvas = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


# ---------------------------------------------------------------- 2. set the new type
def text_layer(line, f, track, xscale):
    adv = [f.getlength(ch) + track * f.size for ch in line]
    width = int(sum(adv) - track * f.size) + 20
    asc, desc = f.getmetrics()
    lay = Image.new("L", (width, asc + desc + 20), 0)
    d = ImageDraw.Draw(lay)
    x = 10
    for ch, ad in zip(line, adv):
        d.text((x, 10), ch, font=f, fill=255)
        x += ad
    if xscale != 1:
        lay = lay.resize((int(lay.width * xscale), lay.height), Image.LANCZOS)
    return lay


for t in TEXT:
    path = os.path.join(FT, t["font"] + ".woff")
    probe = ImageFont.truetype(path, 200)
    hb = probe.getbbox("H")
    f = ImageFont.truetype(path, round(200 * t["cap"] / (hb[3] - hb[1])))
    capTop = f.getbbox("H")[1]
    for i, line in enumerate(t["lines"]):
        lay = text_layer(line, f, t["track"], t.get("xscale", 1))
        bb = lay.getbbox()
        if t["align"] == "left":
            x = t["x"] - bb[0]
        elif t["align"] == "right":
            x = t["x"] - bb[2]
        else:
            x = t["x"] - (bb[0] + bb[2]) // 2
        y = t["y"] + i * t["lead"] - 10 - capTop
        canvas.paste(Image.new("RGB", lay.size, CREAM), (x, y), lay)

canvas.save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-2816x1584.png"))
yt = canvas.resize((1280, 720), Image.LANCZOS)
yt.save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-1280x720.png"))
yt.save(os.path.join(OUT, "the-psychology-of-wealth-thumbnail-1280x720.jpg"), quality=93)
canvas.resize((246, 138), Image.LANCZOS).save(os.path.join(OUT, "mobile.png"))
print("ok")
