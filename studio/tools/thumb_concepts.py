"""
THINK RICHER — thumbnail concepts for The Psychology of Wealth.

A: The Opened Mind — the engraved money portrait (re-engraved from the user-supplied reference;
   rights confirmed by the user), the top of the head lifted like a lid, gold light pouring out.
B: The Maze Mind — an original head profile filled with a generated labyrinth; one gold route.

usage: python3 tools/thumb_concepts.py <reference.jpg> <out_dir>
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
GOLD_HI, GOLD, GOLD_MID, GOLD_DEEP = (251, 241, 194), (240, 224, 128), (217, 182, 87), (169, 131, 47)
BONE = (240, 237, 230)
gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)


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


def engrave(img, period=5.0):
    a = np.asarray(img).astype(np.float32) / 255
    lum = 0.3 * a[..., 0] + 0.55 * a[..., 1] + 0.15 * a[..., 2]
    lum = np.clip((lum - np.percentile(lum, 2)) / (np.percentile(lum, 99.5) - np.percentile(lum, 2)), 0, 1)
    soft = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    pat = 0.5 + 0.5 * np.cos(2 * np.pi * ((yy + 9 * soft + 3 * np.sin(xx / 140)) / period))
    ink = smoothstep((1 - soft) - 0.18, (1 - soft) + 0.18, pat)
    return np.clip(0.4 * ink + 0.6 * lum, 0, 1)


GOLD_DUO = [(0.0, (9, 9, 10)), (0.30, (40, 37, 33)), (0.58, (125, 106, 66)), (0.82, (220, 186, 92)), (1.0, GOLD_HI)]
GREY_DUO = [(0.0, (8, 8, 9)), (0.35, (44, 44, 46)), (0.7, (128, 126, 122)), (1.0, (226, 223, 216))]


def gold_fill(canvas, mask_img, box):
    """Paste a vertical gold gradient through an L mask at box (x, y)."""
    w, h = mask_img.size
    t = np.linspace(0, 1, h)[:, None, None]
    grad = np.array(GOLD_HI) * (1 - t) ** 2 + np.array(GOLD) * 2 * t * (1 - t) + np.array(GOLD_DEEP) * t ** 2
    grad = np.clip(np.broadcast_to(grad, (h, w, 3)), 0, 255).astype(np.uint8)
    canvas.paste(Image.fromarray(grad), box, mask_img)


def headline(canvas, x, y, size, lines, shadow=True):
    """Bold stacked headline; lines = [(text, 'bone'|'gold')]."""
    f = font("raleway-900", size)
    lh = int(size * 0.92)
    if shadow:
        sh = Image.new("L", canvas.size, 0)
        sd = ImageDraw.Draw(sh)
        for i, (t, _) in enumerate(lines):
            sd.text((x, y + i * lh), t, font=f, fill=255)
        sh = sh.filter(ImageFilter.GaussianBlur(28))
        dark = Image.new("RGB", canvas.size, (0, 0, 0))
        canvas.paste(dark, (0, 0), sh.point(lambda v: int(v * 0.85)))
    d = ImageDraw.Draw(canvas)
    for i, (t, col) in enumerate(lines):
        yy = y + i * lh
        if col == "gold":
            bb = d.textbbox((x, yy), t, font=f)
            m = Image.new("L", (bb[2] - bb[0] + 8, bb[3] - bb[1] + 8), 0)
            ImageDraw.Draw(m).text((x - bb[0] + 4, yy - bb[1] + 4), t, font=f, fill=255)
            gold_fill(canvas, m, (bb[0] - 4, bb[1] - 4))
        else:
            d.text((x, yy), t, font=f, fill=BONE)


def finish(canvas, name, grain=6):
    c = np.asarray(canvas.convert("RGB")).astype(np.float32)
    c += np.random.default_rng(3).normal(0, grain, (H, W, 1))
    vig = smoothstep(1.35, 0.5, np.sqrt(((gx - W * 0.5) / (W * 0.62)) ** 2 + ((gy - H * 0.5) / (H * 0.6)) ** 2))
    c *= (0.55 + 0.45 * vig)[..., None]
    img = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
    img.save(os.path.join(OUT, f"{name}-2560x1440.png"))
    img.resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, f"{name}-1280x720.png"))
    img.resize((1280, 720), Image.LANCZOS).save(os.path.join(OUT, f"{name}-1280x720.jpg"), quality=93)
    img.resize((246, 138), Image.LANCZOS).save(os.path.join(OUT, f"{name}-mobile.png"))  # YouTube mobile feed / sidebar scale


# =============================================================== A — THE OPENED MIND
def concept_a():
    ref = Image.open(REF).convert("RGB")
    crop = ref.crop((202, 84, 528, 414))
    ph = 1560
    pw = int(crop.width * ph / crop.height)
    up = crop.resize((pw, ph), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=3, percent=120, threshold=2))
    duo = palette(engrave(up), GOLD_DUO)
    my, mx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    # silhouette: the reference's dark ground falls away so only head, hand and note remain
    ua = np.asarray(up.filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255
    sil = smoothstep(0.16, 0.30, ua.max(axis=2))
    alpha = smoothstep(1.0, 0.72, np.abs(mx - pw * 0.52) / (pw * 0.5)) * np.maximum(sil, (my > ph * 0.45))
    portrait = Image.fromarray(np.dstack([np.clip(duo, 0, 255).astype(np.uint8), (alpha * 255).astype(np.uint8)]), "RGBA")

    # slice: a clean, slightly tilted cut across the crown
    cut_y0, cut_y1 = int(ph * 0.19), int(ph * 0.165)  # left, right — across the crown, above the fingertips
    top_mask = Image.new("L", (pw, ph), 0)
    ImageDraw.Draw(top_mask).polygon([(0, 0), (pw, 0), (pw, cut_y1), (0, cut_y0)], fill=255)
    lid = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    lid.paste(portrait, (0, 0), top_mask)
    base = portrait.copy()
    base.paste((0, 0, 0, 0), (0, 0, pw, ph), top_mask)

    px = int(W * 0.69 - pw * 0.52)
    py = H - ph + 300  # tight framing: the head fills the right of frame
    cut_cx = px + pw * 0.5
    cut_cy = py + (cut_y0 + cut_y1) / 2

    canvas = Image.new("RGBA", (W, H), (11, 11, 12, 255))
    # backdrop: cool grey haze top-left, deep black elsewhere (contrast for the gold)
    bg = np.zeros((H, W, 3), np.float32) + 11
    bg += np.exp(-(((gx - W * 0.12) / (W * 0.35)) ** 2 + ((gy - H * 0.55) / (H * 0.5)) ** 2))[..., None] * np.array([18, 18, 20])
    canvas = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert("RGBA")

    # light pouring out of the mind: core glow + volumetric rays + sparks
    light = np.zeros((H, W, 3), np.float32)
    core = np.exp(-(((gx - cut_cx) / 420) ** 2 + ((gy - cut_cy) / 120) ** 2))
    halo = np.exp(-(((gx - cut_cx) / 900) ** 2 + ((gy - (cut_cy - 160)) / 520) ** 2))
    light += core[..., None] * np.array([255, 240, 190]) * 1.2
    light += halo[..., None] * np.array([230, 180, 80]) * 0.65
    rays = Image.new("L", (W, H), 0)
    rd = ImageDraw.Draw(rays)
    for k in range(17):
        ang = math.radians(-90 + (k - 8) * 9.5 + (k % 3 - 1) * 2)
        L = 1700
        spread = math.radians(1.6 + (k % 4) * 0.8)
        p0 = (cut_cx + (k - 8) * 18, cut_cy)
        pa = (p0[0] + L * math.cos(ang - spread), p0[1] + L * math.sin(ang - spread))
        pb = (p0[0] + L * math.cos(ang + spread), p0[1] + L * math.sin(ang + spread))
        rd.polygon([p0, pa, pb], fill=70 + (k % 5) * 25)
    rays = np.asarray(rays.filter(ImageFilter.GaussianBlur(18))).astype(np.float32) / 255
    fall = smoothstep(cut_cy + 40, cut_cy - 900, gy)  # fade with distance upward; nothing below the cut
    light += (rays * fall * (gy < cut_cy + 30))[..., None] * np.array([255, 214, 120]) * 0.9
    rng = np.random.default_rng(5)
    sparks = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(sparks)
    for _ in range(220):
        d = rng.uniform(40, 900) ** 1.0
        a = math.radians(-90 + rng.normal(0, 28))
        x, y = cut_cx + d * math.cos(a) + rng.normal(0, 60), cut_cy + d * math.sin(a)
        r = rng.uniform(1.5, 5.5) * (1 - d / 1100)
        sd.ellipse((x - r, y - r, x + r, y + r), fill=int(255 * (1 - d / 1000)))
    sp = np.asarray(sparks.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
    light += sp[..., None] * np.array([255, 236, 170])
    c = np.asarray(canvas.convert("RGB")).astype(np.float32)
    c = 255 - (255 - c) * (1 - np.clip(light / 255, 0, 1))  # screen blend
    canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).convert("RGBA")

    # the head (base), lit from its opened crown
    canvas.alpha_composite(base, (px, py))
    # the lid: lifted, tilted back on a hinge at the left, its underside in shadow
    lid_rot = lid.rotate(17, resample=Image.BICUBIC, center=(pw * 0.2, cut_y0), expand=False)
    la = np.asarray(lid_rot).astype(np.float32)
    # underside catches the light from the opened mind: warm the lid toward its cut edge
    ly, lx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    lit = smoothstep(cut_y1 - 300, cut_y1 + 40, ly + (lx - pw * 0.2) * math.tan(math.radians(-17)))
    la[..., :3] = 255 - (255 - la[..., :3]) * (1 - 0.55 * lit[..., None] * np.array([1.0, 0.85, 0.5]))
    la[..., 3] *= (lx > pw * 0.24)  # drop stray fragments behind the hinge
    canvas.alpha_composite(Image.fromarray(la.astype(np.uint8), "RGBA"), (px - 30, py - 150))

    # incandescent rim along the cut
    rim = Image.new("L", (W, H), 0)
    ImageDraw.Draw(rim).line([(px + pw * 0.14, py + cut_y0 - 2), (px + pw * 0.9, py + cut_y1 - 2)], fill=255, width=10)
    rim = np.asarray(rim.filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
    c = np.asarray(canvas.convert("RGB")).astype(np.float32)
    c = 255 - (255 - c) * (1 - rim[..., None] * np.array([1.0, 0.92, 0.7]))
    # light spilling down over the brow
    spill = np.exp(-(((gx - cut_cx) / 520) ** 2 + ((gy - (cut_cy + 160)) / 220) ** 2)) * (gy > cut_cy)
    c = 255 - (255 - c) * (1 - spill[..., None] * np.array([0.35, 0.3, 0.16]))
    canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))

    headline(canvas, 130, 470, 236, [("THINK", "bone"), ("RICHER.", "gold")])
    finish(canvas, "concept-a-opened-mind")


# =============================================================== B — THE MAZE MIND
def concept_b():
    canvas = Image.new("RGB", (W, H), (11, 11, 12))
    # original head profile (facing left), drawn as a smooth closed curve
    pts = [(1480, 1440), (1500, 1250), (1470, 1150), (1420, 1100), (1395, 1060), (1410, 1020), (1385, 990), (1400, 960), (1370, 925),
           (1395, 890), (1355, 860), (1330, 800), (1360, 760), (1400, 720), (1420, 640), (1440, 540), (1500, 430), (1600, 340), (1740, 290),
           (1890, 285), (2040, 330), (2160, 420), (2240, 540), (2270, 680), (2250, 820), (2190, 950), (2150, 1060), (2160, 1200), (2200, 1440)]
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    m = np.asarray(mask) > 128
    # labyrinth (recursive backtracker) on a grid clipped by the head
    cs = 46
    cols, rows = W // cs, H // cs
    inside = np.zeros((rows, cols), bool)
    for r in range(rows):
        for c_ in range(cols):
            y, x = r * cs + cs // 2, c_ * cs + cs // 2
            inside[r, c_] = m[min(H - 1, y), min(W - 1, x)]
    rng = np.random.default_rng(9)
    walls = {}
    seen = np.zeros_like(inside)
    start = (rows - 1, int(1840 / cs))
    while not inside[start]:
        start = (start[0] - 1, start[1])
    stack = [start]
    seen[start] = True
    parent = {start: None}
    while stack:
        r, c_ = stack[-1]
        nb = [(r + dr, c_ + dc) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= r + dr < rows and 0 <= c_ + dc < cols and inside[r + dr, c_ + dc] and not seen[r + dr, c_ + dc]]
        if nb:
            n = nb[rng.integers(len(nb))]
            walls[frozenset(((r, c_), n))] = False
            seen[n] = True
            parent[n] = (r, c_)
            stack.append(n)
        else:
            stack.pop()
    d = ImageDraw.Draw(canvas)
    for r in range(rows):
        for c_ in range(cols):
            if not inside[r, c_]:
                continue
            x, y = c_ * cs, r * cs
            for (dr, dc, seg) in ((0, 1, ((x + cs, y), (x + cs, y + cs))), (1, 0, ((x, y + cs), (x + cs, y + cs)))):
                n = (r + dr, c_ + dc)
                open_ = walls.get(frozenset(((r, c_), n)), True) is False
                if not open_:
                    d.line(seg, fill=(72, 72, 76), width=5)
    # golden route: from the neck to the centre of the mind
    goal = (int(560 / cs), int(1840 / cs))
    best = min(parent.keys(), key=lambda q: abs(q[0] - goal[0]) + abs(q[1] - goal[1]))
    route = []
    q = best
    while q is not None:
        route.append((q[1] * cs + cs // 2, q[0] * cs + cs // 2))
        q = parent[q]
    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).line(route, fill=255, width=34, joint="curve")
    gl = np.asarray(glow.filter(ImageFilter.GaussianBlur(22))).astype(np.float32) / 255
    c = np.asarray(canvas).astype(np.float32)
    c = 255 - (255 - c) * (1 - gl[..., None] * np.array([0.95, 0.75, 0.3]))
    canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
    ImageDraw.Draw(canvas).line(route, fill=GOLD_HI, width=12, joint="curve")
    gx0, gy0 = route[0]
    halo = np.exp(-(((gx - gx0) / 90) ** 2 + ((gy - gy0) / 90) ** 2))
    c = np.asarray(canvas).astype(np.float32)
    c = 255 - (255 - c) * (1 - halo[..., None] * np.array([1, 0.9, 0.6]))
    canvas = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8))
    headline(canvas, 130, 470, 236, [("THINK", "bone"), ("RICHER.", "gold")])
    finish(canvas, "concept-b-maze-mind")


if __name__ == '__main__':
    concept_a()
    if '--all' in sys.argv:
        concept_b()
print("ok")
