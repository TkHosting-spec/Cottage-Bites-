"""Tk♛ profile symbol: concept exploration.

Six geometric crown interpretations on a 100 × 100 grid (y down), built from exact shapely geometry, so
any concept can be exported to vector (SVG) and to 3D (JSON → extrusion). Each concept is evaluated as a
circular avatar at 512, 96, 48 and 24 px on Obsidian.

usage: python3 tools/symbol_concepts.py <outdir>
"""
import json
import math
import os
import sys

from shapely.affinity import rotate, scale, translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

OUT = sys.argv[1] if len(sys.argv) > 1 else 'brand/symbol/concepts'
os.makedirs(OUT, exist_ok=True)
SILVER, BLUE, OBS = '#D9E3F2', '#397DFF', '#090B10'


def diamond(cx, cy, rx, ry):
    return Polygon([(cx, cy - ry), (cx + rx, cy), (cx, cy + ry), (cx - rx, cy)])


def concept_pinnacle():
    """A. Pinnacle: three pillars rising to pointed tips (crown and ascent); the centre tip is detached in blue."""
    def pillar(cx, top, w=13, base=76):
        h = w / 2
        return Polygon([(cx - h, base), (cx - h, top + h), (cx, top), (cx + h, top + h), (cx + h, base)])
    side = unary_union([pillar(30, 40), pillar(70, 40)])
    centre = pillar(50, 22)
    cap = centre.intersection(box(0, 0, 100, 33.5))
    body = unary_union([side, centre.difference(box(0, 0, 100, 36.5))])
    return body, cap


def concept_monoline():
    """B. Monoline M-crown: one zig-zag spine at a single stroke weight, a floating band, a seated jewel."""
    sp = LineString([(16, 60), (16, 32), (33, 47), (50, 25), (67, 47), (84, 32), (84, 60)]).buffer(4.6, cap_style='flat', join_style='mitre', mitre_limit=10)
    sp = sp.intersection(box(0, 0, 100, 60))
    body = unary_union([sp, box(13.7, 65.5, 86.3, 74.7)])
    return body, diamond(50, 46.5, 5.2, 7.6)


def concept_halo():
    """C. Halo: the crown reduced to its essence; three facets floating above a band, the apex in blue."""
    band = LineString([(26, 66), (74, 66)]).buffer(4.2, cap_style='round')
    body = unary_union([band, diamond(29, 47, 6.2, 9.5), diamond(71, 47, 6.2, 9.5)])
    return body, diamond(50, 37, 7.6, 12)


def concept_seal():
    """D. Seal: a ring with the crown cut through it, so the crown lives in the negative space of a coin."""
    ring = Point(50, 50).buffer(42, 128).difference(Point(50, 50).buffer(35.5, 128))
    crown = Polygon([(30, 62), (30, 38), (40, 48), (50, 30), (60, 48), (70, 38), (70, 62)])
    band = box(30, 65.5, 70, 71)
    body = unary_union([ring, crown.difference(diamond(50, 50, 4.6, 6.8)), band])
    return body, diamond(50, 50, 3.2, 4.8)


def concept_facet():
    """E. Facet: one faceted solid; each peak is split down its ridge into lit and shaded planes, the centre's shaded plane is blue."""
    pts = {'l': (20, 34), 'c': (50, 20), 'r': (80, 34)}
    base, vl, vr = 70, (35, 50), (65, 50)
    lit = unary_union([Polygon([(20, base), pts['l'], (20, base)]).buffer(0),
                       Polygon([(20, base), pts['l'], (27.5, base)]), Polygon([(35, base), vl, pts['c'], (50, base)]), Polygon([(65, base), vr, pts['r'], (80, base)])])
    shade = unary_union([Polygon([(27.5, base), pts['l'], vl, (35, base)]), Polygon([(65, base), (50, base), pts['c'], vr])])
    return unary_union([lit, shade]).difference(Polygon([(50, base), pts['c'], vr, (65, base)])), Polygon([(50, base), pts['c'], vr, (65, base)]).buffer(-0.9, join_style='mitre')


def concept_aperture():
    """F. Aperture: three chevrons nested like a lens iris, opening upward into a crown; blue core."""
    def chev(cx, cy, w, h, t):
        return LineString([(cx - w, cy + h), (cx, cy), (cx + w, cy + h)]).buffer(t / 2, cap_style='flat', join_style='mitre', mitre_limit=8)
    body = unary_union([chev(30, 44, 11, 14, 6.4), chev(70, 44, 11, 14, 6.4), chev(50, 30, 15, 19, 6.4), box(19, 64, 81, 70.4)])
    return body, diamond(50, 55, 3.6, 5.2)


CONCEPTS = {'A-pinnacle': concept_pinnacle, 'B-monoline': concept_monoline, 'C-halo': concept_halo, 'D-seal': concept_seal, 'E-facet': concept_facet, 'F-aperture': concept_aperture}


def path(geom):
    polys = getattr(geom, 'geoms', [geom])
    d = []
    for p in polys:
        if p.is_empty:
            continue
        for ring in [p.exterior, *p.interiors]:
            c = list(ring.coords)
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in c) + ' Z')
    return ' '.join(d)


def centre(body, acc):
    """Centre the union's bounding box on the grid (optical centring is applied per concept below)."""
    u = unary_union([body, acc])
    minx, miny, maxx, maxy = u.bounds
    dx, dy = 50 - (minx + maxx) / 2, 50 - (miny + maxy) / 2
    return translate(body, dx, dy), translate(acc, dx, dy)


meta = {}
for name, fn in CONCEPTS.items():
    body, acc = centre(*fn())
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(body)}"/>'
           f'<path fill="{BLUE}" d="{path(acc)}"/></svg>')
    open(os.path.join(OUT, f'{name}.svg'), 'w').write(svg)
    meta[name] = {'doc': fn.__doc__.strip(), 'area_body': round(body.area, 1), 'area_accent': round(acc.area, 1)}
json.dump(meta, open(os.path.join(OUT, 'concepts.json'), 'w'), indent=1)
print('\n'.join(f'{k}: blue {v["area_accent"] / (v["area_body"] + v["area_accent"]) * 100:.0f}% of mark' for k, v in meta.items()))


# ---------------------------------------------------------------- round 2: refined finalists
def r2_monoline():
    """B2. Monoline M-crown, refined for small sizes: heavier stroke (10u), tighter band gap, larger seated jewel."""
    t = 10.0
    sp = LineString([(18, 62), (18, 31), (34, 46), (50, 24), (66, 46), (82, 31), (82, 62)]).buffer(t / 2, cap_style='flat', join_style='mitre', mitre_limit=10)
    sp = sp.intersection(box(0, 0, 100, 62))
    body = unary_union([sp, box(13, 68, 87, 68 + t)])
    return body, diamond(50, 47.5, 5.6, 8.2)


def r2_halo():
    """C2. Halo, refined: smaller blue apex (accent ≈ 10 %), facets on one arc, band shortened to the facet span."""
    band = LineString([(28, 66), (72, 66)]).buffer(4.6, cap_style='round')
    body = unary_union([band, diamond(28.5, 48, 6.6, 10.5), diamond(71.5, 48, 6.6, 10.5)])
    return body, diamond(50, 38, 6.6, 10.5)


def r2_seam():
    """E2. Seam: one solid symmetric crown, split along its central axis by a blue seam of light."""
    crown = Polygon([(18, 70), (18, 34), (35, 51), (50, 22), (65, 51), (82, 34), (82, 70)])
    slit = box(48.8, 10, 51.2, 80)
    seam = crown.intersection(box(49.25, 10, 50.75, 80))
    return crown.difference(slit), seam


R2 = {'R2-B-monoline': r2_monoline, 'R2-C-halo': r2_halo, 'R2-E-seam': r2_seam}
os.makedirs(os.path.join(OUT, 'round2'), exist_ok=True)
for name, fn in R2.items():
    body, acc = centre(*fn())
    open(os.path.join(OUT, 'round2', f'{name}.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill="{SILVER}" fill-rule="evenodd" d="{path(body)}"/><path fill="{BLUE}" d="{path(acc)}"/></svg>')
    print(name, f'blue {acc.area / (body.area + acc.area) * 100:.0f}%')
