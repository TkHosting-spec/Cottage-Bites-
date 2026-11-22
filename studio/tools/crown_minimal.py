"""Minimal crown icon (not realistic): one bold geometric silhouette in brushed silver, a separate band,
and a single Electric Blue four-point star above the centre peak. 100 × 100 grid.

usage: python3 tools/crown_minimal.py <outdir>
"""
import math
import os
import sys

from shapely.geometry import Point, Polygon, box
from shapely.ops import unary_union

out = sys.argv[1]
os.makedirs(out, exist_ok=True)

# body: five peaks (centre tallest), valleys softly rounded, each peak tipped with a small round
peaks = [(14, 34), (32, 26), (50, 14), (68, 26), (86, 34)]
valleys = [(23, 50), (41, 46), (59, 46), (77, 50)]
pts = [(14, 66)]
for i, p in enumerate(peaks):
    pts.append(p)
    if i < len(valleys):
        pts.append(valleys[i])
pts.append((86, 66))
body = Polygon(pts).buffer(1.2, join_style='round').buffer(-1.2, join_style='mitre')
tips = unary_union([Point(x, y - 3.2).buffer(3.2 if x == 50 else 2.6, 64) for x, y in peaks if x != 50])
band = box(14, 70, 86, 79).buffer(1.0)
crown = unary_union([body, tips, band])


def star(cx, cy, R, r=0.2, stretch=1.3):
    p = []
    for i in range(8):
        a = i * math.pi / 4 - math.pi / 2
        rad = (R * (stretch if i % 4 == 0 else 1)) if i % 2 == 0 else R * r
        p.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    return Polygon(p)


st = star(50, 4.5, 6.5)


def path(g):
    d = []
    for p in getattr(g, 'geoms', [g]):
        for ring in [p.exterior, *p.interiors]:
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in ring.coords) + ' Z')
    return ' '.join(d)


defs = '''<defs>
<linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="#F4F7FC"/><stop offset="0.48" stop-color="#D9E3F2"/><stop offset="1" stop-color="#9AA8BE"/>
</linearGradient>
<linearGradient id="band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6EDF7"/><stop offset="1" stop-color="#A3B0C4"/></linearGradient>
<linearGradient id="blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FAAFF"/><stop offset="1" stop-color="#397DFF"/></linearGradient>
</defs>'''
vb = 'viewBox="4 -6 92 92"'
body_d = path(unary_union([body, tips]))
svg_color = f'<svg xmlns="http://www.w3.org/2000/svg" {vb} width="2048" height="2048">{defs}<path fill="url(#silver)" d="{body_d}"/><path fill="url(#band)" d="{path(band)}"/><path fill="url(#blue)" d="{path(st)}"/></svg>'
open(os.path.join(out, 'crown-minimal-color.svg'), 'w').write(svg_color)
for name, c, s in (('silver', '#D9E3F2', '#D9E3F2'), ('obsidian', '#090B10', '#090B10'), ('flat-color', '#D9E3F2', '#397DFF')):
    open(os.path.join(out, f'crown-minimal-{name}.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" {vb} width="2048" height="2048"><path fill="{c}" d="{path(crown)}"/><path fill="{s}" d="{path(st)}"/></svg>')
print('ok')
