"""Shopify store covers: nine consistent 1500x787 guide covers in the house look (banner night sky, Electric Blue star,
Inter Tight, crown mark). usage: python3 tools/store_covers.py <out_dir>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]; FD = '/tmp/claude-0/covers/fonts/'
S = 2; W, H = 1500 * S, 787 * S
GUIDES = [
 ('millionaire-mindset', 'Mindset', 'Millionaire Mindset', 'The Foundation of Your Success', 1),
 ('confidence-accelerator', 'Mindset', 'Confidence Accelerator', 'Build Unshakeable Self-Belief', 2),
 ('self-sabotage', 'Mindset', 'Why You Keep Self-Sabotaging Yourself', 'Break the Loop', 3),
 ('daily-habits', 'Daily system', 'Daily Habits & Routines', 'Small Actions, Big Results', 4),
 ('morning-mastery', 'Daily system', 'Morning Mastery', 'Start Your Day Like a Millionaire', 5),
 ('focus-os', 'Daily system', 'The Focus OS', 'Eliminate Distractions and Execute Daily', 6),
 ('zero-decision', 'Daily system', 'Zero-Decision Living', 'Master Progress Without Overthinking', 7),
 ('invisible-skill', 'Daily system', "The Invisible Skill You're Missing", 'Finally Follow Through', 8),
 ('first-online-dollar', 'Income', 'Make Your First Online Dollar', 'In 24 Hours Using AI', 9),
]
font = lambda w, s: ImageFont.truetype(FD + f'it{w}.ttf', int(s * S))
BLUE, GLOW, CARD, DIM = (57, 125, 255), (141, 181, 255), (233, 238, 246), (138, 150, 173)

def sky(seed, cx, cy):
    rng = np.random.default_rng(seed)
    base = np.zeros((H, W, 3), np.float32); base[:] = (9, 11, 16)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = np.exp(-(((xx - cx) / (W * 0.30)) ** 2 + ((yy - cy) / (H * 0.55)) ** 2))
    base += g[..., None] * np.array([14, 40, 110], np.float32) * 0.9
    vig = 1 - 0.55 * np.clip((((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.75)) ** 2) - 0.35, 0, 1)
    base *= vig[..., None]
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(520):
        x, y = rng.uniform(0, W), rng.uniform(0, H); r = rng.choice([1.0, 1.3, 1.8, 2.6], p=[.5, .3, .15, .05]) * S / 1.5
        a = int(rng.uniform(60, 215)); d.ellipse([x - r, y - r, x + r, y + r], fill=(217, 227, 242, a))
    return im

def star(im, cx, cy, size, rot):
    glow = Image.new('RGBA', im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - size * 1.1, cy - size * 1.1, cx + size * 1.1, cy + size * 1.1], fill=(57, 125, 255, 60))
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.55)); im.alpha_composite(glow)
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    for k, (sc, col) in enumerate([(1.0, (57, 125, 255, 200)), (0.55, (141, 181, 255, 255)), (0.22, (255, 255, 255, 255))]):
        s = size * sc; t = s * 0.07
        pts = []
        for i in range(4):
            a = rot + i * np.pi / 2; b = a + np.pi / 4
            pts += [(cx + np.cos(a) * s, cy + np.sin(a) * s), (cx + np.cos(b) * t * 1.7, cy + np.sin(b) * t * 1.7)]
        ld.polygon(pts, fill=col)
    im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(0.6 * S)))
    return im

def ring(im, cx, cy, r, a, w=2):
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    ld.ellipse([cx - r, cy - r * 0.34, cx + r, cy + r * 0.34], outline=(141, 181, 255, a), width=w * S)
    im.alpha_composite(layer.filter(ImageFilter.GaussianBlur(0.8))); return im

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w_ in words:
        t = (cur + ' ' + w_).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w_
    lines.append(cur); return lines

crown = Image.open('../site/assets/crown.png').convert('RGBA')
for slug, layer, name, sub, n in GUIDES:
    cx, cy = int(W * 0.78), int(H * 0.5)
    im = sky(n * 17, cx, cy).convert('RGBA')
    for k in range(3 + (n % 3)): ring(im, cx, cy + (k - 2) * 8 * S, (150 + 95 * k) * S, 150 - 36 * k)
    im = star(im, cx, cy, 190 * S, 0.0)
    d = ImageDraw.Draw(im, 'RGBA')
    L = 120 * S
    ch = crown.resize((int(64 * S * crown.width / crown.height), 64 * S), Image.LANCZOS)
    im.alpha_composite(ch, (L, 88 * S))
    d.text((L + ch.width + 22 * S, 108 * S), 'MILLIONAIRE HABITS OS', font=font(500, 20), fill=(217, 227, 242, 200), spacing=0)
    d.text((L, 262 * S), f'{n:02d}  ·  {layer.upper()}', font=font(600, 22), fill=BLUE + (255,))
    big = font(700, 84 if len(name) < 24 else 66)
    lines = wrap(d, name, big, 780 * S)[:3]
    y = 312 * S
    for i, ln in enumerate(lines):
        if i == len(lines) - 1 and ' ' in ln:
            head, last = ln.rsplit(' ', 1); d.text((L, y), head + ' ', font=big, fill=CARD + (255,))
            d.text((L + d.textlength(head + ' ', font=big), y), last, font=big, fill=GLOW + (255,))
        else: d.text((L, y), ln, font=big, fill=CARD + (255,))
        y += int((96 if len(name) < 24 else 76) * S)
    d.text((L, y + 14 * S), sub, font=font(300, 34), fill=(217, 227, 242, 215))
    d.text((L, H - 96 * S), f'GUIDE {n} OF 9   ·   PDF', font=font(500, 17), fill=(138, 150, 173, 255))
    im.convert('RGB').resize((1500 * 2 // 2 * 1, 787), Image.LANCZOS) if False else None
    im.convert('RGB').save(f'{OUT}/{slug}.jpg', quality=90, subsampling=0)
    print(slug)
