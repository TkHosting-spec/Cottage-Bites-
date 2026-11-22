"""Tk♛ signature symbol: lifestyle-brand exploration (identity v3).

Five genuinely different approaches to the crown and the Tk monogram, each built from exact geometry and
real letterforms (Bodoni Moda, SIL OFL 1.1), on a 100 × 100 grid (y down).

usage: python3 tools/identity_symbols.py brand/identity/symbol-concepts
"""
import json
import os
import sys

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from shapely.affinity import scale as sscale, translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'brand', 'identity', 'symbol-concepts')
os.makedirs(OUT, exist_ok=True)
SILVER, BLUE, OBS = '#D9E3F2', '#397DFF', '#090B10'


# ---------------------------------------------------------------- font outlines → shapely
def glyph_poly(font_file, ch, size, x, y, steps=10):
    """Glyph outline as a shapely geometry at (x, baseline y), cap-size units, y down."""
    f = TTFont(os.path.join(ROOT, 'brand', 'fonts', font_file))
    gs = f.getGlyphSet()
    upm = f['head'].unitsPerEm
    pen = DecomposingRecordingPen(gs)
    gs[f.getBestCmap()[ord(ch)]].draw(pen)
    k = size / upm
    rings, cur = [], []
    last = (0, 0)

    def P(pt):
        return (x + pt[0] * k, y - pt[1] * k)
    for op, args in pen.value:
        if op == 'moveTo':
            cur = [P(args[0])]
            last = args[0]
        elif op == 'lineTo':
            cur.append(P(args[0]))
            last = args[0]
        elif op in ('qCurveTo', 'curveTo'):
            pts = [last, *args]
            if op == 'qCurveTo':
                # expand implied on-curve points of a TrueType quadratic spline
                ctrl = list(args[:-1])
                end = args[-1]
                segs = []
                p0 = last
                for i, c in enumerate(ctrl):
                    nxt = end if i == len(ctrl) - 1 else ((c[0] + ctrl[i + 1][0]) / 2, (c[1] + ctrl[i + 1][1]) / 2)
                    segs.append((p0, c, nxt))
                    p0 = nxt
                for a, c, b in segs:
                    for s in range(1, steps + 1):
                        t = s / steps
                        cur.append(P(((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1])))
                last = end
            else:
                a, c1, c2, b = pts[0], pts[1], pts[2], pts[3]
                for s in range(1, steps + 1):
                    t = s / steps
                    mt = 1 - t
                    cur.append(P((mt ** 3 * a[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t ** 3 * b[0],
                                  mt ** 3 * a[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t ** 3 * b[1])))
                last = b
        elif op in ('closePath', 'endPath'):
            if len(cur) > 2:
                rings.append(Polygon(cur).buffer(0))
            cur = []
    # even-odd assembly: outer contours minus counters
    rings.sort(key=lambda r: -r.area)
    geom = Polygon()
    for r in rings:
        geom = geom.symmetric_difference(r)
    return geom


def tri(cx, base_y, w, h):
    return Polygon([(cx - w / 2, base_y), (cx, base_y - h), (cx + w / 2, base_y)])


# ---------------------------------------------------------------- the five concepts
def c1_couture():
    """1. Couture monogram: a Bodoni T with an italic k tucked beneath its arm; three hairline spires rise from the crossbar."""
    T = glyph_poly('bodoni-moda-latin-500-normal.woff', 'T', 86, 14, 84)
    k = glyph_poly('bodoni-moda-latin-500-italic.woff', 'k', 58, 50, 84)
    minx, miny, maxx, maxy = T.bounds
    spires = unary_union([tri(minx + 3.2, miny + 0.4, 3.4, 11), tri((minx + maxx) / 2, miny + 0.4, 4.2, 19), tri(maxx - 3.2, miny + 0.4, 3.4, 11)])
    body = unary_union([T, k.difference(T.buffer(1.4)), spires.difference(tri((minx + maxx) / 2, miny + 0.4, 4.2, 19))])
    return body, tri((minx + maxx) / 2, miny + 0.4, 4.2, 19)


def c2_ligature():
    """2. Crowned ligature: one glyph where the T's crossbar is the crown and its stem is shared with the k."""
    crown = Polygon([(20, 38), (20, 20), (33, 29), (45, 12), (57, 29), (70, 20), (70, 38)])
    stem = box(40, 38, 50, 86)
    arm = LineString([(47, 66), (74, 46)]).buffer(4.6, cap_style='flat')
    leg = LineString([(53, 62), (76, 86)]).buffer(4.8, cap_style='flat')
    k = unary_union([arm, leg]).intersection(box(0, 0, 100, 86)).difference(box(0, 0, 50, 100))
    gem = Polygon([(45, 22), (49, 28), (45, 34), (41, 28)])
    return unary_union([crown.difference(gem.buffer(1.3)), stem, k]), gem


def c3_eclipse():
    """3. Eclipse crown: a ring of light whose crest breaks into crown points; a blue corona on the shadow side."""
    ring = Point(50, 54).buffer(33, 160).difference(Point(50, 54).buffer(30.2, 160))
    crest = Polygon([(31, 28), (31, 14), (40.5, 22), (50, 7), (59.5, 22), (69, 14), (69, 28)])
    crest = crest.difference(Point(50, 54).buffer(30.2, 160))
    corona = Point(50, 54).buffer(36.5, 160).difference(Point(47.6, 51.2).buffer(35.2, 160)).intersection(box(0, 54, 100, 100))
    return unary_union([ring, crest]), corona


def c4_monument():
    """4. Monument: three arched portals of stepped height carved as one block; the crown read as architecture."""
    def arch(cx, top, w, base=80):
        return unary_union([box(cx - w / 2, top + w / 2, cx + w / 2, base), Point(cx, top + w / 2).buffer(w / 2, 96).intersection(box(0, 0, 100, top + w / 2))])
    solid = box(16, 36, 84, 82)
    solid = unary_union([solid, Point(50, 36).buffer(19, 128).intersection(box(0, 0, 100, 36))])
    doors = unary_union([arch(30, 50, 10), arch(70, 50, 10), arch(50, 40, 12)])
    body = solid.difference(doors)
    light = arch(50, 40, 12).buffer(-1.2)
    return body, light.intersection(box(0, 66, 100, 80))


def c5_contrast():
    """5. Contrast crown: three Didone wedges (hairline rising, heavy falling) on a thick/thin double band."""
    def wedge(cx, top, w, base=64):
        return Polygon([(cx - w * 0.5, base), (cx - 0.5, top), (cx + 0.5, top), (cx + w * 0.5, base), (cx + w * 0.5 - w * 0.62, base)])
    body = unary_union([wedge(26, 32, 14), wedge(50, 16, 17), wedge(74, 32, 14), box(18, 67, 82, 72.5)])
    hair = box(18, 75.5, 82, 76.7)
    return body, hair


CONCEPTS = {'1-couture-monogram': c1_couture, '2-crowned-ligature': c2_ligature, '3-eclipse-crown': c3_eclipse, '4-monument': c4_monument, '5-contrast-crown': c5_contrast}


def path(geom):
    polys = getattr(geom, 'geoms', [geom])
    d = []
    for p in polys:
        if p.is_empty or p.geom_type != 'Polygon':
            continue
        for ring in [p.exterior, *p.interiors]:
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in ring.coords) + ' Z')
    return ' '.join(d)


def centre(body, acc, target=60):
    u = unary_union([body, acc])
    minx, miny, maxx, maxy = u.bounds
    s = target / max(maxx - minx, maxy - miny)
    body, acc = sscale(body, s, s, origin=(0, 0)), sscale(acc, s, s, origin=(0, 0))
    u = unary_union([body, acc])
    minx, miny, maxx, maxy = u.bounds
    dx, dy = 50 - (minx + maxx) / 2, 50 - (miny + maxy) / 2
    return translate(body, dx, dy), translate(acc, dx, dy)


if __name__ == '__main__':
    meta = {}
    for name, fn in CONCEPTS.items():
        body, acc = centre(*fn())
        open(os.path.join(OUT, f'{name}.svg'), 'w').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(body)}"/><path fill="{BLUE}" d="{path(acc)}"/></svg>')
        meta[name] = fn.__doc__.strip()
    json.dump(meta, open(os.path.join(OUT, 'concepts.json'), 'w'), indent=1)
    print('\n'.join(meta))


# ---------------------------------------------------------------- round 2: refine the couture monogram for small sizes
def wedge(cx, base, w, h, lean=0.62):
    """Didone spire: hairline rising edge, heavy falling edge."""
    return Polygon([(cx - w * 0.5, base), (cx - 0.35, base - h), (cx + 0.35, base - h), (cx + w * 0.5, base)])


def r2(t_weight, k_weight, spire_w, spire_h, k_size=60, k_x=49.5, didone=False):
    T = glyph_poly(f'bodoni-moda-latin-{t_weight}-normal.woff', 'T', 86, 14, 84)
    k = glyph_poly(f'bodoni-moda-latin-{k_weight}-italic.woff', 'k', k_size, k_x, 84)
    minx, miny, maxx, maxy = T.bounds
    cx = (minx + maxx) / 2
    make = wedge if didone else (lambda c, b, w, h: tri(c, b, w, h))
    sides = unary_union([make(minx + spire_w * 0.62, miny + 0.5, spire_w, spire_h * 0.58), make(maxx - spire_w * 0.62, miny + 0.5, spire_w, spire_h * 0.58)])
    centre_sp = make(cx, miny + 0.5, spire_w * 1.2, spire_h)
    return unary_union([T, k.difference(T.buffer(1.6)), sides]), centre_sp


R2 = {
    'R2a-couture-700': lambda: r2('700', '500', 4.6, 20),
    'R2b-couture-didone': lambda: r2('700', '500', 6.0, 21, didone=True),
    'R2c-couture-500-tall': lambda: r2('500', '500', 4.2, 24, k_size=62),
}
if __name__ == '__main__':
    os.makedirs(os.path.join(OUT, 'round2'), exist_ok=True)
    for name, fn in R2.items():
        body, acc = centre(*fn())
        open(os.path.join(OUT, 'round2', f'{name}.svg'), 'w').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(body)}"/><path fill="{BLUE}" d="{path(acc)}"/></svg>')
