"""Millionaire Habits OS emblem (no letters): five abstract concepts inspired by the client's starfield.

100 × 100 grid, y down. Each concept = silver body + one Electric Blue element. No typography, no hidden letters.
usage: python3 tools/emblem_concepts.py brand/identity/emblem-concepts
"""
import math
import os
import sys

from shapely.affinity import rotate, scale as sscale, translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

OUT = sys.argv[1] if len(sys.argv) > 1 else 'brand/identity/emblem-concepts'
os.makedirs(OUT, exist_ok=True)
SILVER, BLUE = '#D9E3F2', '#397DFF'


def star(cx, cy, R, r_ratio=0.24, points=4, rot=0.0, stretch=1.0):
    """Concave star; stretch > 1 lengthens the vertical rays (a guiding star)."""
    pts = []
    for i in range(points * 2):
        a = rot + i * math.pi / points - math.pi / 2
        rad = R if i % 2 == 0 else R * r_ratio
        sx = 1.0
        sy = stretch if (i % 2 == 0 and abs(math.sin(a)) > 0.9) else 1.0
        pts.append((cx + math.cos(a) * rad * sx, cy + math.sin(a) * rad * sy))
    return Polygon(pts)


def annulus(cx, cy, r, t):
    return Point(cx, cy).buffer(r, 192).difference(Point(cx, cy).buffer(r - t, 192))


def c_diamond_ring():
    """A. Diamond Ring: an eclipse drawn as a single ring; at one point the light breaks through as a star."""
    a = math.radians(-40)
    sx, sy = 50 + math.cos(a) * 30, 52 + math.sin(a) * 30
    ring = annulus(50, 52, 31.5, 4.4).difference(Point(sx, sy).buffer(9.5))
    return ring, star(sx, sy, 11.5, 0.2)


def c_summit():
    """B. Summit: a mountain cut from one solid, its face split by a path of light; a star holds the zenith."""
    peak = Polygon([(16, 80), (50, 30), (84, 80)])
    path = LineString([(50, 80), (50, 42)]).buffer(1.6, cap_style='flat')
    shoulder = Polygon([(50, 30), (66, 53.5), (58, 56), (50, 44)])
    body = peak.difference(path).difference(shoulder.buffer(-0.01))
    return body, star(50, 17, 10, 0.22, stretch=1.25)


def c_meridian():
    """C. Meridian: a horizon disc split by a meridian line rising beyond it to a single star (direction, self-mastery)."""
    disc = Point(50, 60).buffer(26, 192)
    upper = disc.intersection(box(0, 0, 100, 60))
    lower = annulus(50, 60, 26, 3.8).intersection(box(0, 60, 100, 100))
    line = box(48.6, 26, 51.4, 86)
    body = unary_union([upper.difference(box(48.1, 0, 51.9, 100)), lower, line.difference(Point(50, 21).buffer(6))])
    return body, star(50, 18, 9.5, 0.22, stretch=1.2)


def c_ascent():
    """D. Ascent: three nested arcs opening upward, each higher than the last, releasing a star at the top."""
    arcs = []
    for i, (r, t) in enumerate([(33, 4.2), (24, 4.2), (15, 4.2)]):
        arcs.append(annulus(50, 58 - i * 4, r, t).intersection(box(0, 58 - i * 4 - 2, 100, 100)))
    return unary_union(arcs), star(50, 26, 10, 0.22, stretch=1.2)


def c_gate():
    """E. Gate: two monoliths leaning together into a pointed arch; a star appears in the opening, the way through."""
    left = Polygon([(22, 84), (33, 84), (49, 26), (44, 26)])
    right = Polygon([(78, 84), (67, 84), (51, 26), (56, 26)])
    base = box(18, 86.5, 82, 90)
    return unary_union([left, right, base]), star(50, 60, 10.5, 0.22, stretch=1.15)


CONCEPTS = {'A-diamond-ring': c_diamond_ring, 'B-summit': c_summit, 'C-meridian': c_meridian, 'D-ascent': c_ascent, 'E-gate': c_gate}


def path(g):
    d = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.is_empty:
            continue
        for ring in [p.exterior, *p.interiors]:
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in ring.coords) + ' Z')
    return ' '.join(d)


def centre(body, acc, target=62):
    u = unary_union([body, acc])
    x0, y0, x1, y1 = u.bounds
    k = target / max(x1 - x0, y1 - y0)
    body, acc = sscale(body, k, k, origin=(0, 0)), sscale(acc, k, k, origin=(0, 0))
    x0, y0, x1, y1 = unary_union([body, acc]).bounds
    return translate(body, 50 - (x0 + x1) / 2, 50 - (y0 + y1) / 2), translate(acc, 50 - (x0 + x1) / 2, 50 - (y0 + y1) / 2)


if __name__ == '__main__':
    for n, fn in CONCEPTS.items():
        b, a = centre(*fn())
        open(os.path.join(OUT, f'{n}.svg'), 'w').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(b)}"/><path fill="{BLUE}" d="{path(a)}"/></svg>')
        print(n, '-', fn.__doc__.split(':')[0])


# ---------------------------------------------------------------- round 2: develop the Diamond Ring
def crescent_ring(cx, cy, R, t_max, t_min, a_break, gap_r):
    """A ring whose weight swells opposite the break and thins toward it: light wrapping an eclipsed disc."""
    pts_o, pts_i = [], []
    N = 360
    for i in range(N + 1):
        a = a_break + 2 * math.pi * i / N
        # distance from the break (0 at the break, 1 opposite)
        d = (1 - math.cos(a - a_break)) / 2
        t = t_min + (t_max - t_min) * d ** 1.4
        pts_o.append((cx + math.cos(a) * R, cy + math.sin(a) * R))
        pts_i.append((cx + math.cos(a) * (R - t), cy + math.sin(a) * (R - t)))
    ring = Polygon(pts_o + pts_i[::-1]).buffer(0)
    sx, sy = cx + math.cos(a_break) * (R - t_min / 2), cy + math.sin(a_break) * (R - t_min / 2)
    return ring.difference(Point(sx, sy).buffer(gap_r)), (sx, sy)


def r2a():
    """A1. Crescent ring: weight swells to 9 opposite the break, thins to 2; four-point star at the break."""
    ring, (sx, sy) = crescent_ring(50, 50, 32, 9.0, 2.2, math.radians(-42), 9)
    return ring, star(sx, sy, 12, 0.2)


def r2b():
    """A2. Crescent ring with a guiding star: longer vertical rays, the star breaks the ring at the zenith-right."""
    ring, (sx, sy) = crescent_ring(50, 52, 31, 10.0, 2.4, math.radians(-50), 9.5)
    return ring, star(sx, sy, 13, 0.18, stretch=1.35)


def r2c():
    """A3. Double eclipse: a heavy crescent ring and a fine inner orbit; star at the break."""
    ring, (sx, sy) = crescent_ring(50, 50, 32, 8.5, 2.2, math.radians(-42), 9)
    inner = annulus(50, 50, 21.5, 1.4).difference(Point(sx, sy).buffer(15))
    return unary_union([ring, inner]), star(sx, sy, 11.5, 0.2)


R2 = {'R2-A1-crescent-ring': r2a, 'R2-A2-guiding-star': r2b, 'R2-A3-double-eclipse': r2c}
if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'round2'), exist_ok=True)
    for n, fn in R2.items():
        b, a = centre(*fn())
        open(os.path.join(OUT, 'round2', f'{n}.svg'), 'w').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(b)}"/><path fill="{BLUE}" d="{path(a)}"/></svg>')


# ---------------------------------------------------------------- final: uniform-ring Diamond Ring (no crescent: a full eclipse ring)
def final_emblem():
    """The Diamond Ring: a complete eclipse ring of constant weight (5.6u); at 45° upper right the light breaks
    through as a four-point star with lengthened vertical rays, the single moment of brilliance."""
    a = math.radians(-45)
    R, t = 31.0, 5.6
    sx, sy = 50 + math.cos(a) * (R - t / 2), 52 + math.sin(a) * (R - t / 2)
    ring = annulus(50, 52, R, t).difference(Point(sx, sy).buffer(9.6))
    return ring, star(sx, sy, 13.2, 0.19, stretch=1.22)


if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'final'), exist_ok=True)
    b, a = centre(*final_emblem(), target=64)
    open(os.path.join(OUT, 'final', 'diamond-ring.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(b)}"/><path fill="{BLUE}" d="{path(a)}"/></svg>')
