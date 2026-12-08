"""tryzon profile banner v2, "zoomed out": the channel's white line-art world seen from far away.
A long horizon of small glowing objects (money tree, coin stack, hourglass, the profile-photo figure under a coin, laptop chart,
house, rising arrow) under a quiet night sky, with the wordmark small in the middle and lots of black space. Same look as the
videos and profile photos: black, faint dot grid, soft spotlight, glowing white line art.
usage: python3 tools/tryzon_banner2.py <outdir>
Writes tryzon-banner-zoomed-2560x1440.png (YouTube: wordmark + horizon inside the 1546x423 centre safe area; the
world keeps going across the full TV width) and tryzon-banner-zoomed-1500x500.png (X / generic header)."""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SS = 2  # supersample


def font(size, bold=True):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(p, int(size))


def spaced(d, cx, y, text, f, track, fill=255):
    ws = [d.textlength(ch, font=f) for ch in text]
    x = cx - (sum(ws) + track * (len(text) - 1)) / 2
    for ch, w in zip(text, ws):
        d.text((x, y), ch, font=f, fill=fill)
        x += w + track


class Pen:
    def __init__(self, d, k, w):
        self.d, self.k, self.w = d, k, w  # k = pixel scale, w = line width (design px)

    def P(self, x, y):
        return (x * self.k, y * self.k)

    def line(self, pts, fill=255, w=None):
        self.d.line([self.P(*p) for p in pts], fill=fill, width=max(1, int((w or self.w) * self.k)), joint='curve')

    def circle(self, x, y, r, fill=255, w=None, solid=False):
        b = [self.P(x - r, y - r), self.P(x + r, y + r)]
        if solid:
            self.d.ellipse(b, fill=fill)
        else:
            self.d.ellipse(b, outline=fill, width=max(1, int((w or self.w) * self.k)))

    def rect(self, x0, y0, x1, y1, fill=255, w=None, rad=0):
        self.d.rounded_rectangle([self.P(x0, y0), self.P(x1, y1)], radius=rad * self.k, outline=fill, width=max(1, int((w or self.w) * self.k)))

    def text(self, x, y, s, size, fill=255):
        f = font(size * self.k)
        tw = self.d.textlength(s, font=f)
        self.d.text((x * self.k - tw / 2, y * self.k - size * self.k * 0.62), s, font=f, fill=fill)


# ---- the objects (design units; base = horizon y, each sits on it) ----
def tree(p, x, b, s):
    p.line([(x, b), (x, b - 70 * s)])
    p.line([(x, b - 40 * s), (x - 22 * s, b - 62 * s)])
    p.line([(x, b - 50 * s), (x + 20 * s, b - 72 * s)])
    p.circle(x, b - 92 * s, 34 * s)
    for dx, dy in ((-14, -98), (12, -84), (2, -112), (-20, -78), (18, -106)):
        p.circle(x + dx * s, b + dy * s, 6.5 * s, w=p.w * 0.8)


def coins(p, x, b, s):
    for j, n in enumerate((2, 4, 6)):
        cx = x + (j - 1) * 30 * s
        for i in range(n):
            y = b - 6 * s - i * 11 * s
            p.d.ellipse([p.P(cx - 12 * s, y - 5 * s), p.P(cx + 12 * s, y + 5 * s)], outline=255, width=max(1, int(p.w * 0.85 * p.k)))


def hourglass(p, x, b, s):
    h, w2 = 92 * s, 30 * s
    p.line([(x - w2 - 6 * s, b), (x + w2 + 6 * s, b)])
    p.line([(x - w2 - 6 * s, b - h), (x + w2 + 6 * s, b - h)])
    p.line([(x - w2, b - h), (x, b - h / 2), (x - w2, b)])
    p.line([(x + w2, b - h), (x, b - h / 2), (x + w2, b)])
    p.d.polygon([p.P(x - w2 * 0.6, b - h * 0.8), p.P(x + w2 * 0.6, b - h * 0.8), p.P(x, b - h / 2 - 4 * s)], fill=200)
    p.line([(x, b - h / 2), (x, b - 14 * s)], w=p.w * 0.6)
    for dx in (-12, 0, 12):
        p.circle(x + dx * s, b - 8 * s, 6 * s, w=p.w * 0.7)


def coinclock(p, x, b, s):
    r = 58 * s
    cy = b - r - 4 * s
    p.circle(x, cy, r)
    p.line([(x, cy - r), (x, cy + r)], w=p.w * 0.7)
    p.text(x - r * 0.45, cy + 2 * s, '$', 52 * s)
    for k in range(6):
        a = -math.pi / 2 + k * math.pi / 6
        p.line([(x + math.cos(a) * r * 0.82, cy + math.sin(a) * r * 0.82), (x + math.cos(a) * r * 0.95, cy + math.sin(a) * r * 0.95)], w=p.w * 0.8)
    p.line([(x, cy), (x + r * 0.62, cy - r * 0.4)])
    p.line([(x, cy), (x + r * 0.12, cy + r * 0.58)], w=p.w * 0.8)
    p.circle(x, cy, 3.5 * s, solid=True)


def figure(p, x, b, s):
    # the profile photo (A): a solid figure, arms raised, under a glowing coin
    p.d.rounded_rectangle([p.P(x - 26 * s, b - 58 * s), p.P(x + 26 * s, b)], radius=26 * s * p.k, fill=255)
    p.d.rectangle([p.P(x - 26 * s, b - 20 * s), p.P(x + 26 * s, b)], fill=255)
    p.circle(x, b - 82 * s, 16 * s, solid=True)
    p.line([(x - 18 * s, b - 52 * s), (x - 34 * s, b - 92 * s), (x - 38 * s, b - 112 * s)], w=p.w * 2.4)
    p.line([(x + 18 * s, b - 52 * s), (x + 34 * s, b - 92 * s), (x + 38 * s, b - 112 * s)], w=p.w * 2.4)
    cy = b - 158 * s
    p.circle(x, cy, 22 * s)
    p.circle(x, cy, 16 * s, w=p.w * 0.6)
    p.text(x, cy + 2 * s, '$', 22 * s)
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        p.line([(x + math.cos(a) * 32 * s, cy + math.sin(a) * 32 * s), (x + math.cos(a) * 42 * s, cy + math.sin(a) * 42 * s)], w=p.w * 0.8)


def laptop(p, x, b, s):
    p.rect(x - 52 * s, b - 82 * s, x + 52 * s, b - 14 * s, rad=5 * s)
    p.line([(x - 66 * s, b - 6 * s), (x + 66 * s, b - 6 * s)])
    p.line([(x - 66 * s, b - 6 * s), (x - 52 * s, b - 14 * s)])
    p.line([(x + 66 * s, b - 6 * s), (x + 52 * s, b - 14 * s)])
    p.line([(x - 38 * s, b - 28 * s), (x - 16 * s, b - 42 * s), (x + 2 * s, b - 34 * s), (x + 36 * s, b - 68 * s)])
    p.line([(x + 24 * s, b - 68 * s), (x + 36 * s, b - 68 * s), (x + 36 * s, b - 56 * s)])


def house(p, x, b, s):
    p.line([(x - 44 * s, b), (x - 44 * s, b - 56 * s), (x, b - 92 * s), (x + 44 * s, b - 56 * s), (x + 44 * s, b)])
    p.line([(x - 54 * s, b - 48 * s), (x, b - 92 * s), (x + 54 * s, b - 48 * s)])
    p.rect(x - 11 * s, b - 34 * s, x + 11 * s, b)
    p.rect(x + 18 * s, b - 46 * s, x + 34 * s, b - 30 * s, w=p.w * 0.8)


def bars(p, x, b, s):
    for i, h in enumerate((22, 38, 56, 80)):
        bx = x - 42 * s + i * 24 * s
        p.rect(bx, b - h * s, bx + 15 * s, b)
    p.line([(x - 46 * s, b - 34 * s), (x - 10 * s, b - 58 * s), (x + 10 * s, b - 52 * s), (x + 46 * s, b - 106 * s)])
    p.line([(x + 30 * s, b - 106 * s), (x + 46 * s, b - 106 * s), (x + 46 * s, b - 90 * s)])


def moon(p, x, y, s):
    p.circle(x, y, 26 * s)
    p.d.ellipse([p.P(x - 14 * s, y - 32 * s), p.P(x + 38 * s, y + 20 * s)], fill=0)  # crescent cut (night = earning while asleep)


def banner(W, H, name, horizon, title_y, s, xs, safe_note):
    k = SS
    w, h = W * k, H * k
    img = Image.new('RGB', (w, h), (3, 3, 3))
    d = ImageDraw.Draw(img)
    step = 44 * k
    for y in range(step // 2, h, step):
        for x in range(step // 2, w, step):
            r = 1.3 * k
            d.ellipse([x - r, y - r, x + r, y + r], fill=(22, 22, 22))
    cx = W / 2
    # soft spotlight over the middle
    cone = Image.new('L', (w, h), 0)
    ImageDraw.Draw(cone).polygon([((cx - 120) * k, 0), ((cx + 120) * k, 0), ((cx + 700) * k, h), ((cx - 700) * k, h)], fill=18)
    cone = cone.filter(ImageFilter.GaussianBlur(60 * k))
    img = Image.composite(Image.new('RGB', (w, h), (255, 255, 255)), img, cone)
    # sky: small stars (dim), a few brighter
    sky = ImageDraw.Draw(img)
    rnd = random.Random(7)
    for _ in range(int(W * H / 9000)):
        x, y = rnd.random() * W, rnd.random() * (horizon - 40)
        r = 0.6 + rnd.random() ** 3 * 1.6
        v = int(60 + rnd.random() * 110)
        sky.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=(v, v, v))

    lay = Image.new('L', (w, h), 0)
    p = Pen(ImageDraw.Draw(lay), k, 3.0 * s)
    # horizon line, fading at the ends
    hl = Image.new('L', (w, h), 0)
    ImageDraw.Draw(hl).line([(0, horizon * k), (w, horizon * k)], fill=150, width=int(1.6 * k))
    fade = Image.linear_gradient('L').rotate(90, expand=True).resize((w, h))
    fade = Image.eval(fade, lambda v: int(255 * math.sin(math.pi * v / 255) ** 0.8))
    lay.paste(Image.composite(hl, lay, Image.eval(fade, lambda v: v)), (0, 0))
    p = Pen(ImageDraw.Draw(lay), k, 3.0 * s)
    objs = [tree, coins, hourglass, figure, laptop, house, bars]
    for f, x in zip(objs, xs):
        f(p, x, horizon, s * (1.15 if f is figure else 1.0))
    # a dotted path running along the ground between the objects
    pd = ImageDraw.Draw(lay)
    for x in range(int(xs[0]), int(xs[-1]), 14):
        if all(abs(x - ox) > 70 * s for ox in xs):
            pd.ellipse([(x - 1.6) * k, (horizon + 22 * s - 1.6) * k, (x + 1.6) * k, (horizon + 22 * s + 1.6) * k], fill=110)
    moon(p, xs[-1] - 40 * s, horizon - 250 * s, s)
    # wordmark
    big, mid = font(96 * s * k), font(24 * s * k, bold=False)
    spaced(ImageDraw.Draw(lay), cx * k, (title_y - 64 * s) * k, 'TRYZON', big, 28 * s * k)
    ImageDraw.Draw(lay).rounded_rectangle([(cx - 120 * s) * k, (title_y + 50 * s) * k, (cx + 120 * s) * k, (title_y + 52.5 * s) * k], radius=k, fill=170)
    spaced(ImageDraw.Draw(lay), cx * k, (title_y + 68 * s) * k, 'MONEY  ·  TIME  ·  HABITS', mid, 8 * s * k, 200)

    glow = lay.filter(ImageFilter.GaussianBlur(14 * k * s)).point(lambda v: int(v * 0.65))
    glow2 = lay.filter(ImageFilter.GaussianBlur(44 * k * s)).point(lambda v: int(v * 0.35))
    white = Image.new('RGB', (w, h), (255, 255, 255))
    for m in (glow2, glow, lay):
        img = Image.composite(white, img, m)
    # floor reflection of the line art, faint
    refl = lay.crop((0, int((horizon - 160 * s) * k), w, int(horizon * k))).transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(3 * k))
    rg = Image.linear_gradient('L').resize(refl.size).point(lambda v: int((255 - v) * 0.22))
    refl = Image.composite(refl, Image.new('L', refl.size, 0), rg)
    img.paste(Image.composite(white.crop((0, 0) + refl.size), img.crop((0, int(horizon * k), w, int(horizon * k) + refl.size[1])), refl), (0, int(horizon * k)))
    # vignette
    vig = Image.new('L', (w, h), 0)
    ImageDraw.Draw(vig).ellipse([-w * 0.2, -h * 0.6, w * 1.2, h * 1.6], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(min(w, h) * 0.22))
    img = Image.composite(img, Image.new('RGB', (w, h), (0, 0, 0)), vig)
    img = img.resize((W, H), Image.LANCZOS)
    path = os.path.join(OUT, name)
    img.save(path)
    print('saved', path, safe_note)


# YouTube 2560x1440: safe area x 507..2053, y 508..931. Wordmark ~ y 560..690, horizon at 880 -> objects 760..880.
banner(2560, 1440, 'tryzon-banner-zoomed-2560x1440.png', horizon=884, title_y=560, s=0.9,
       xs=[330, 640, 900, 1280, 1660, 1920, 2230], safe_note='(centre objects inside the safe area; outer ones show on TV/desktop)')
# 1500x500 header (X crops the lower-left for the avatar, so keep the left-bottom quiet-ish)
banner(1500, 500, 'tryzon-banner-zoomed-1500x500.png', horizon=430, title_y=150, s=0.62,
       xs=[150, 330, 500, 750, 1000, 1170, 1360], safe_note='')
