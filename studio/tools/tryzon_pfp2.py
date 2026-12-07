"""tryzon profile picture options (v2): four 1080x1080 marks in the tryzon look
(white line art on black, soft glow, spotlight, dot grid), all centred for TikTok's circle crop.
usage: python3 tools/tryzon_pfp2.py  ->  out/tryzon/pfp/tryzon-pfp-{a,b,c,d}.png + a contact sheet"""
import math, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

OUT = 'out/tryzon/pfp'
os.makedirs(OUT, exist_ok=True)
SS = 2                      # supersample
N = 1080 * SS
C = N // 2
FONT = None
for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
    if os.path.exists(f):
        FONT = f
for f in ['node_modules/@fontsource/outfit/files/outfit-latin-800-normal.woff', '/usr/share/fonts/truetype/outfit/Outfit-ExtraBold.ttf']:
    if os.path.exists(f) and f.endswith('.ttf'):
        FONT = f


def font(sz):
    return ImageFont.truetype(FONT, sz * SS) if FONT else ImageFont.load_default()


def base(spot=True):
    im = Image.new('RGB', (N, N), (3, 3, 3))
    d = ImageDraw.Draw(im)
    g = 44 * SS
    for x in range(g // 2, N, g):
        for y in range(g // 2, N, g):
            d.ellipse([x - 2 * SS, y - 2 * SS, x + 2 * SS, y + 2 * SS], fill=(24, 24, 24))
    if spot:
        cone = Image.new('L', (N, N), 0)
        cd = ImageDraw.Draw(cone)
        cd.polygon([(C - 90 * SS, 0), (C + 90 * SS, 0), (C + 380 * SS, N - 150 * SS), (C - 380 * SS, N - 150 * SS)], fill=34)
        cone = cone.filter(ImageFilter.GaussianBlur(40 * SS))
        im = Image.composite(Image.new('RGB', (N, N), (255, 255, 255)), im, cone)
    return im


def glow(im, layer, r1=18, r2=60, k1=1.0, k2=0.7):
    """add a white line-art layer (L mode) with two glow passes"""
    w = Image.new('RGB', (N, N), (255, 255, 255))
    for r, k in ((r2, k2), (r1, k1)):
        b = layer.filter(ImageFilter.GaussianBlur(r * SS)).point(lambda v: int(min(255, v * k)))
        im = Image.composite(w, im, b)
    return Image.composite(w, im, layer)


def vignette(im):
    v = Image.new('L', (N, N), 0)
    vd = ImageDraw.Draw(v)
    for i in range(60):
        r = N * 0.75 * (1 - i / 60)
        vd.ellipse([C - r, C - r, C + r, C + r], fill=int(220 * (1 - i / 60) ** 2.2))
    v = ImageChops.invert(v.filter(ImageFilter.GaussianBlur(30 * SS)))
    return Image.composite(im, Image.new('RGB', (N, N), (0, 0, 0)), v)


def finish(im, name):
    im = vignette(im).resize((1080, 1080), Image.LANCZOS)
    im.save(f'{OUT}/tryzon-pfp-{name}.png')
    return im


def s(v):
    return int(v * SS)


def figure(d, cx, gy, sc=1.0, fill=255):
    """the tryzon figure (same shape as the videos): round head + rounded bust, arms up (cheer)"""
    hr = 52 * sc
    d.ellipse([cx - s(hr), gy - s(260 * sc) - s(hr), cx + s(hr), gy - s(260 * sc) + s(hr)], fill=fill)
    bw, bh = 84 * sc, 92 * sc
    d.rounded_rectangle([cx - s(bw), gy - s(bh + bw), cx + s(bw), gy], radius=s(bw), fill=fill)
    d.rectangle([cx - s(bw), gy - s(bh), cx + s(bw), gy], fill=fill)
    for sg in (-1, 1):
        pts = [(cx + sg * s(58 * sc), gy - s(128 * sc)), (cx + sg * s(128 * sc), gy - s(246 * sc)), (cx + sg * s(146 * sc), gy - s(330 * sc))]
        d.line(pts, fill=fill, width=s(28 * sc), joint='curve')
        for p in (pts[0], pts[-1]):
            d.ellipse([p[0] - s(14 * sc), p[1] - s(14 * sc), p[0] + s(14 * sc), p[1] + s(14 * sc)], fill=fill)


def coin(d, cx, cy, r, w=7, label=True):
    d.ellipse([cx - s(r), cy - s(r), cx + s(r), cy + s(r)], outline=255, width=s(w))
    d.ellipse([cx - s(r * 0.78), cy - s(r * 0.78), cx + s(r * 0.78), cy + s(r * 0.78)], outline=150, width=s(max(2, w * 0.4)))
    if label:
        f = font(int(r * 1.05))
        d.text((cx, cy + s(r * 0.04)), '$', font=f, fill=255, anchor='mm')


# A: the glowing figure in the spotlight, arms up, a coin rising above it
im = base()
L = Image.new('L', (N, N), 0)
d = ImageDraw.Draw(L)
gy = C + s(300)
d.line([(C - s(330), gy), (C + s(330), gy)], fill=150, width=s(4))
figure(d, C, gy, 1.15)
coin(d, C, C - s(300), 92, 9)
for i in range(10):
    a = i / 10 * math.tau
    r0, r1 = 125, 150
    d.line([(C + s(math.cos(a) * r0), C - s(300) + s(math.sin(a) * r0)), (C + s(math.cos(a) * r1), C - s(300) + s(math.sin(a) * r1))], fill=200, width=s(6))
A = finish(glow(im, L), 'a')

# B: hourglass whose falling sand turns into coins (time -> money), inside a thin ring
im = base()
L = Image.new('L', (N, N), 0)
d = ImageDraw.Draw(L)
d.ellipse([C - s(420), C - s(420), C + s(420), C + s(420)], outline=110, width=s(4))
hw, hh = 190, 280
top, bot = C - s(hh), C + s(hh)
d.line([(C - s(hw + 30), top), (C + s(hw + 30), top)], fill=255, width=s(16))
d.line([(C - s(hw + 30), bot), (C + s(hw + 30), bot)], fill=255, width=s(16))
for sg in (-1, 1):
    d.line([(C + sg * s(hw), top), (C + sg * s(24), C), (C + sg * s(hw), bot)], fill=255, width=s(12), joint='curve')
d.polygon([(C - s(120), top + s(80)), (C + s(120), top + s(80)), (C, C - s(30))], fill=230)   # sand left on top
d.line([(C, C - s(20)), (C, C + s(90))], fill=230, width=s(6))                                # the trickle
for i, (dx, dy) in enumerate([(0, 0), (-70, 10), (70, 10), (-35, -50), (35, -50), (0, -100)]):
    coin(d, C + s(dx), bot - s(60) + s(dy), 36, 5, label=i == 0 or i == 5)
B = finish(glow(im, L), 'b')

# C: bold TZ monogram in a ring, letter-spaced TRYZON underneath
im = base()
L = Image.new('L', (N, N), 0)
d = ImageDraw.Draw(L)
d.ellipse([C - s(380), C - s(380), C + s(380), C + s(380)], outline=255, width=s(10))
d.ellipse([C - s(350), C - s(350), C + s(350), C + s(350)], outline=90, width=s(3))
d.text((C, C - s(40)), 'TZ', font=font(330), fill=255, anchor='mm')
tf = font(46)
txt = 'TRYZON'
sp = s(26)
widths = [d.textlength(ch, font=tf) for ch in txt]
x = C - (sum(widths) + sp * (len(txt) - 1)) / 2
for ch, w in zip(txt, widths):
    d.text((x, C + s(200)), ch, font=tf, fill=190, anchor='lm')
    x += w + sp
Cc = finish(glow(im, L, 14, 50, 0.9, 0.6), 'c')

# D: coin that turns into a clock: left half a $ coin, right half a clock face with hands
im = base()
L = Image.new('L', (N, N), 0)
d = ImageDraw.Draw(L)
R0 = 330
d.ellipse([C - s(R0), C - s(R0), C + s(R0), C + s(R0)], outline=255, width=s(14))
d.line([(C, C - s(R0)), (C, C + s(R0))], fill=120, width=s(4))
left = Image.new('L', (N, N), 0)
ld = ImageDraw.Draw(left)
ld.text((C - s(165), C + s(6)), '$', font=font(300), fill=255, anchor='mm')
ld.rectangle([C, 0, N, N], fill=0)
L = ImageChops.lighter(L, left)
d = ImageDraw.Draw(L)
for i in range(12):
    a = i / 12 * math.tau - math.pi / 2
    if math.cos(a) < -0.01:
        continue
    r0, r1 = (R0 - 70, R0 - 30) if i % 3 == 0 else (R0 - 52, R0 - 30)
    d.line([(C + s(math.cos(a) * r0), C + s(math.sin(a) * r0)), (C + s(math.cos(a) * r1), C + s(math.sin(a) * r1))], fill=255, width=s(10 if i % 3 == 0 else 6))
d.line([(C, C), (C + s(170), C - s(120))], fill=255, width=s(16))
d.line([(C, C), (C + s(40), C + s(210))], fill=255, width=s(10))
d.ellipse([C - s(20), C - s(20), C + s(20), C + s(20)], fill=255)
D = finish(glow(im, L), 'd')

# contact sheet with circle-crop previews (what TikTok shows)
sheet = Image.new('RGB', (4 * 560 + 40, 640), (20, 20, 20))
sd = ImageDraw.Draw(sheet)
mask = Image.new('L', (520, 520), 0)
ImageDraw.Draw(mask).ellipse([0, 0, 519, 519], fill=255)
for i, (im, n) in enumerate([(A, 'A  figure'), (B, 'B  hourglass'), (Cc, 'C  TZ ring'), (D, 'D  coin-clock')]):
    t = im.resize((520, 520), Image.LANCZOS)
    sheet.paste(t, (20 + i * 560 + 20, 30), mask)
    sd.text((20 + i * 560 + 280, 590), n, fill=(230, 230, 230), anchor='mm', font=ImageFont.truetype(FONT, 34) if FONT else None)
sheet.save(f'{OUT}/tryzon-pfp-options.png')
print('ok', FONT)
