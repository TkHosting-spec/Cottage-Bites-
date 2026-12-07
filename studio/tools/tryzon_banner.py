"""tryzon banners in the profile-photo look: black, faint dot grid, soft spotlight, glowing white type.
usage: python3 tools/tryzon_banner.py <outdir>
Writes tryzon-banner-2560x1440.png (YouTube; all content inside the 1546x423 centre safe area)
and tryzon-banner-1500x500.png (X / generic header)."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import os, sys, glob

out = sys.argv[1]
os.makedirs(out, exist_ok=True)


def font(size, bold=True):
    pats = ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']
    pats += glob.glob('/usr/share/fonts/**/*Montserrat*Bold*.ttf', recursive=True)
    for p in pats:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def spaced(d, cx, y, text, f, track, layer_fill=255):
    ws = [d.textlength(ch, font=f) for ch in text]
    total = sum(ws) + track * (len(text) - 1)
    x = cx - total / 2
    for ch, w in zip(text, ws):
        d.text((x, y), ch, font=f, fill=layer_fill)
        x += w + track


def banner(W, H, scale, name):
    img = Image.new('RGB', (W, H), (3, 3, 3))
    d = ImageDraw.Draw(img)
    step = int(44 * scale)
    for y in range(step // 2, H, step):
        for x in range(step // 2, W, step):
            r = 1.3 * scale
            d.ellipse([x - r, y - r, x + r, y + r], fill=(26, 26, 26))
    cx, cy = W / 2, H / 2
    # spotlight cone from top centre
    cone = Image.new('L', (W, H), 0)
    ImageDraw.Draw(cone).polygon([(cx - 90 * scale, 0), (cx + 90 * scale, 0), (cx + 620 * scale, H), (cx - 620 * scale, H)], fill=22)
    cone = cone.filter(ImageFilter.GaussianBlur(50 * scale))
    img = Image.composite(Image.new('RGB', (W, H), (255, 255, 255)), img, cone)
    # type layer
    lay = Image.new('L', (W, H), 0)
    ld = ImageDraw.Draw(lay)
    big, mid = font(int(120 * scale)), font(int(30 * scale), bold=False)
    spaced(ld, cx, cy - 105 * scale, 'TRYZON', big, 34 * scale)
    # thin rule
    ld.rounded_rectangle([cx - 150 * scale, cy + 40 * scale, cx + 150 * scale, cy + 43 * scale], radius=2, fill=170)
    spaced(ld, cx, cy + 66 * scale, 'MONEY  ·  TIME  ·  HABITS', mid, 9 * scale, 200)
    glow = lay.filter(ImageFilter.GaussianBlur(22 * scale)).point(lambda v: int(v * 0.6))
    glow2 = lay.filter(ImageFilter.GaussianBlur(60 * scale)).point(lambda v: int(v * 0.35))
    white = Image.new('RGB', (W, H), (255, 255, 255))
    for m in (glow2, glow, lay):
        img = Image.composite(white, img, m)
    # small grey handle under the tagline
    d = ImageDraw.Draw(img)
    sm = font(int(24 * scale), bold=False)
    t = 'MORE ON @THEMHOS'
    spaced(d, cx, cy + 122 * scale, t, sm, 6 * scale, (122, 122, 122))
    # vignette
    vig = Image.new('L', (W, H), 0)
    ImageDraw.Draw(vig).ellipse([-W * 0.15, -H * 0.6, W * 1.15, H * 1.6], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(min(W, H) * 0.25))
    img = Image.composite(img, Image.new('RGB', (W, H), (0, 0, 0)), vig)
    p = os.path.join(out, name)
    img.save(p)
    print('saved', p)


banner(2560, 1440, 1.0, 'tryzon-banner-2560x1440.png')   # content spans ~cy-105..cy+150 -> inside 423px safe height
banner(1500, 500, 0.95, 'tryzon-banner-1500x500.png')
