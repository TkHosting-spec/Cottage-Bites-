"""Unique stylised crown concepts (minimal, not realistic). 100 x 100 grid; flat facet shading only.

A. Faceted: every peak is a cut gem, split into a lit plane and a shadow plane; the centre peak carries a
   negative-space four-point star filled with Electric Blue; the band is cut into alternating facets.
B. Ascent chevrons: three nested chevrons rising into a crown, each stepped higher (growth), blue star at the apex.
C. Blade crown: five blades flaring outward from a curved band like a sunburst, the centre blade split by a blue seam.
usage: python3 tools/crown_concepts.py <outdir>
"""
import math
import os
import sys

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
L1, L2, L3, D1, D2 = '#F4F7FC', '#D9E3F2', '#AEBBD0', '#7D8BA3', '#5B6880'
BLUE, BLUE_L = '#397DFF', '#8FB4FF'


def P(pts, fill):
    return f'<polygon points="{" ".join(f"{x:.2f},{y:.2f}" for x, y in pts)}" fill="{fill}"/>'


def star(cx, cy, R, r=0.2, stretch=1.3):
    p = []
    for i in range(8):
        a = i * math.pi / 4 - math.pi / 2
        rad = (R * (stretch if i % 4 == 0 else 1)) if i % 2 == 0 else R * r
        p.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    return p


def svg(body, name):
    open(os.path.join(out, name), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="2048" height="2048">{body}</svg>')


# ---- A. Faceted gem crown
def faceted():
    b = []
    base, top_band = 64, 66
    peaks = [(12, 30, 20), (31, 22, 9), (50, 8, 0), (69, 22, -9), (88, 30, -20)]  # x, tip y, lean
    valleys = [(21.5, 48), (40.5, 44), (59.5, 44), (78.5, 48)]
    xs = [12] + [v[0] for v in valleys] + [88]
    for i, (x, ty, _) in enumerate(peaks):
        lft = (xs[i] if i else 12, valleys[i - 1][1] if i else base) if i else (12, base)
        rgt = (valleys[i][0], valleys[i][1]) if i < 4 else (88, base)
        if i == 0:
            lft = (12, base)
        tip = (x, ty)
        mid_base = (x, base)
        # lit plane (left) and shadow plane (right) of each peak, meeting on the ridge
        b.append(P([lft, tip, mid_base, (lft[0], base)], L1 if i < 2 else (L2 if i == 2 else L3)))
        b.append(P([tip, rgt, (rgt[0], base), mid_base], D1 if i < 2 else (L3 if i == 2 else D2)))
    # negative-space star in the centre peak, filled blue
    b.append(P(star(50, 33, 6.2), BLUE))
    # band: alternating facets
    n = 8
    w = 76 / n
    for i in range(n):
        x0 = 12 + i * w
        b.append(P([(x0, top_band), (x0 + w, top_band), (x0 + w * 0.5, top_band + 6)], L2 if i % 2 == 0 else L1))
        b.append(P([(x0, top_band), (x0 + w * 0.5, top_band + 6), (x0, top_band + 12)], D1))
        b.append(P([(x0 + w, top_band), (x0 + w, top_band + 12), (x0 + w * 0.5, top_band + 6)], L3))
        b.append(P([(x0, top_band + 12), (x0 + w * 0.5, top_band + 6), (x0 + w, top_band + 12)], D2 if i % 2 else D1))
    return ''.join(b)


# ---- B. Ascent chevrons
def chevrons():
    b = []
    def chev(cx, ty, w, h, t, lit, dark):
        tip = (cx, ty)
        ol, orr = (cx - w, ty + h), (cx + w, ty + h)
        il, ir = (cx - w + t * 1.4, ty + h), (cx + w - t * 1.4, ty + h)
        inner = (cx, ty + t * 2.2)
        b.append(P([tip, inner, il, ol], lit))
        b.append(P([tip, orr, ir, inner], dark))
    chev(24, 34, 13, 20, 4.4, L2, D1)
    chev(76, 34, 13, 20, 4.4, L2, D1)
    chev(50, 18, 18, 30, 5.2, L1, L3)
    b.append(P([(10, 60), (90, 60), (86, 70), (14, 70)], L2))
    b.append(P([(14, 70), (86, 70), (84, 74), (16, 74)], D1))
    b.append(P(star(50, 7, 5.8), BLUE))
    return ''.join(b)


# ---- C. Blade crown
def blades():
    b = []
    cx, cy = 50, 92
    for ang, ln, wd in ((-52, 50, 9), (-27, 60, 10), (0, 74, 12), (27, 60, 10), (52, 50, 9)):
        a = math.radians(ang - 90)
        n = (math.cos(a + math.pi / 2), math.sin(a + math.pi / 2))
        r0 = 30
        p0 = (cx + math.cos(a) * r0, cy + math.sin(a) * r0)
        tip = (cx + math.cos(a) * ln, cy + math.sin(a) * ln)
        l = (p0[0] - n[0] * wd / 2, p0[1] - n[1] * wd / 2)
        r = (p0[0] + n[0] * wd / 2, p0[1] + n[1] * wd / 2)
        if ang == 0:
            b.append(P([l, tip, (50 - 0.9, p0[1])], L1))
            b.append(P([(50 + 0.9, p0[1]), tip, r], L3))
            b.append(P([(50 - 0.8, p0[1]), (50, tip[1] + 6), (50 + 0.8, p0[1])], BLUE))
        else:
            b.append(P([l, tip, p0], L1 if ang < 0 else L2))
            b.append(P([p0, tip, r], D1 if ang < 0 else L3))
    # curved band
    arc_o = [(cx + math.cos(math.radians(t)) * 34, cy + math.sin(math.radians(t)) * 34) for t in range(-150, -29, 3)]
    arc_i = [(cx + math.cos(math.radians(t)) * 27, cy + math.sin(math.radians(t)) * 27) for t in range(-30, -151, -3)]
    b.append(P(arc_o + arc_i, L2))
    b.append(P(star(50, 9, 5.2), BLUE_L))
    return f'<g transform="translate(0,-6)">{"".join(b)}</g>'


svg(faceted(), 'A-faceted.svg')
svg(chevrons(), 'B-ascent-chevrons.svg')
svg(blades(), 'C-blade-crown.svg')
print('ok')


# ---- A2. Faceted crown, refined: true crown silhouette, every peak a cut gem (lit / shadow planes on a ridge),
#      a faceted band with one blue cut stone at the centre, the four-point star above the apex.
def faceted2():
    b = []
    base = 62
    # outline points along the top: valley, peak, valley ...
    peaks = [(12, 30), (31, 24), (50, 10), (69, 24), (88, 30)]
    vals = [(21.5, 47), (40.5, 44), (59.5, 44), (78.5, 47)]
    for i, (px, py) in enumerate(peaks):
        lv = vals[i - 1] if i > 0 else (12, base)
        rv = vals[i] if i < 4 else (88, base)
        foot = (px, base)
        lit = [L1, L1, L1, L2, L2][i] if i != 2 else L1
        sh = [D1, D1, L3, D2, D2][i]
        if i == 0:
            b.append(P([(12, base), (px, py), foot], lit))
        else:
            b.append(P([lv, (px, py), foot, (lv[0], base)], lit))
        if i == 4:
            b.append(P([(px, py), (88, base), foot], sh))
        else:
            b.append(P([(px, py), rv, (rv[0], base), foot], sh))
        # a small faceted diamond tip on each outer peak
        if i != 2:
            r = 2.6
            b.append(P([(px, py - r * 2.2), (px + r, py - r * 1.1), (px, py), (px - r, py - r * 1.1)], L1))
            b.append(P([(px, py - r * 2.2), (px + r, py - r * 1.1), (px, py)], L3))
    # valley shading wedges give depth where planes meet
    for vx, vy in vals:
        b.append(P([(vx - 2.2, base), (vx, vy), (vx + 2.2, base)], D2))
    # band: a thin lit rim, then six facets, with the blue stone in the middle
    b.append(P([(10, base + 2), (90, base + 2), (90, base + 4.2), (10, base + 4.2)], L1))
    y0, y1 = base + 4.2, base + 15
    n = 6
    w = 80 / n
    for i in range(n):
        x0 = 10 + i * w
        b.append(P([(x0, y0), (x0 + w, y0), (x0 + w * 0.5, (y0 + y1) / 2)], L2))
        b.append(P([(x0, y0), (x0 + w * 0.5, (y0 + y1) / 2), (x0, y1)], L3))
        b.append(P([(x0 + w, y0), (x0 + w, y1), (x0 + w * 0.5, (y0 + y1) / 2)], D1))
        b.append(P([(x0, y1), (x0 + w * 0.5, (y0 + y1) / 2), (x0 + w, y1)], D2))
    b.append(P([(10, y1), (90, y1), (90, y1 + 2), (10, y1 + 2)], L3))
    # blue cut stone at the centre of the band
    cx, cy, rx, ry = 50, (y0 + y1) / 2, 5.2, 5.6
    b.append(P([(cx, cy - ry), (cx + rx, cy), (cx, cy + ry), (cx - rx, cy)], BLUE))
    b.append(P([(cx, cy - ry), (cx + rx, cy), (cx, cy)], BLUE_L))
    b.append(P([(cx - rx, cy), (cx, cy + ry), (cx, cy)], '#2858C0'))
    # star above the apex: two-tone facets
    st = star(50, 1.5, 6.0)
    b.append(P(st, BLUE))
    b.append(P([st[0], st[1], (50, 1.5), st[7]], BLUE_L))
    return f'<g transform="translate(0,6)">{"".join(b)}</g>'


svg(faceted2(), 'A2-faceted-refined.svg')
