"""Flat, simple crown icon (after the client's reference): five peaks with round tips, a curved base, and an oval
ring beneath. Silver #D9E3F2; the centre tip in Electric Blue #397DFF. No realism. 100 grid.
usage: python3 tools/crown_flat.py <outdir>
"""
import math
import os
import sys

from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
SILVER, BLUE = '#D9E3F2', '#397DFF'
# base: curved bottom from (24,64) to (76,64), bulging down to y=68
bottom = [(24 + 52 * t, 64 + 4 * math.sin(math.pi * t)) for t in [i / 24 for i in range(25)]][::-1]
top = [(19, 40), (31, 54), (35, 33), (44, 52), (50, 24), (56, 52), (65, 33), (69, 54), (81, 40), (76, 64)]
body = Polygon([(24, 64)] + top[:-1] + bottom).buffer(0.6, join_style='round').buffer(-0.6)
tips = [(19, 40, 3.1), (35, 33, 3.1), (65, 33, 3.1), (81, 40, 3.1)]
balls = unary_union([Point(x, y - 3.6).buffer(r, 64) for x, y, r in tips])
centre = Point(50, 24 - 4.2).buffer(3.7, 64)
ring_o = Point(0, 0).buffer(1, 128)
from shapely.affinity import scale, translate
ring = translate(scale(ring_o, 27, 5.2), 50, 75).difference(translate(scale(ring_o, 23.6, 2.6), 50, 75.4))


def path(g):
    d = []
    for p in getattr(g, 'geoms', [g]):
        for r in [p.exterior, *p.interiors]:
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in r.coords) + ' Z')
    return ' '.join(d)


silver_parts = unary_union([body, balls, ring])
vb = 'viewBox="12 12 76 76"'
for name, cb, cc in (('crown-flat-color', SILVER, BLUE), ('crown-flat-silver', SILVER, SILVER), ('crown-flat-obsidian', '#090B10', '#090B10')):
    open(os.path.join(out, name + '.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" {vb} width="2048" height="2048"><path fill="{cb}" fill-rule="evenodd" d="{path(silver_parts)}"/><path fill="{cc}" d="{path(centre)}"/></svg>')
print('ok')
