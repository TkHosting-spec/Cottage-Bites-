"""Signature crown (flat vector, crafted): the reference silhouette with concave curved peaks, round tips,
an engraved inline parallel to the outline, a silver metallic gradient, the brand's four-point star as the centre
finial, a star cut into the band, and an oval ring. 100 grid.  usage: python3 tools/crown_signature.py <outdir>
"""
import math
import os
import sys

from shapely.affinity import scale, translate
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

out = sys.argv[1]
os.makedirs(out, exist_ok=True)


def arc(p0, p1, sag, n=14):
    """Points on a curve from p0 to p1 bowed inward (toward the crown centre) by sag."""
    (x0, y0), (x1, y1) = p0, p1
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    nx, ny = -dy / L, dx / L
    return [(x0 + dx * t + nx * sag * 4 * t * (1 - t), y0 + dy * t + ny * sag * 4 * t * (1 - t)) for t in [i / n for i in range(n + 1)]]


tips = [(19, 39), (35, 32), (50, 22), (65, 32), (81, 39)]
vals = [(30, 53), (43, 51), (57, 51), (70, 53)]
pts = [(24, 64)]
seq = [tips[0], vals[0], tips[1], vals[1], tips[2], vals[2], tips[3], vals[3], tips[4]]
pts += arc((24, 64), tips[0], -1.2)[1:]
for a, b in zip(seq, seq[1:]):
    pts += arc(a, b, 1.6)[1:]
pts += arc(tips[4], (76, 64), -1.2)[1:]
pts += [(24 + 52 * t, 64 + 4.2 * math.sin(math.pi * t)) for t in [i / 30 for i in range(30, -1, -1)]]
body = Polygon(pts).buffer(0.5, join_style='round').buffer(-0.5)
inline = body.buffer(-2.6, join_style='mitre')
groove = inline.exterior.buffer(0.42) if not inline.is_empty else Polygon()


def star(cx, cy, R, r=0.2, stretch=1.3):
    p = []
    for i in range(8):
        a = i * math.pi / 4 - math.pi / 2
        rad = (R * (stretch if i % 4 == 0 else 1)) if i % 2 == 0 else R * r
        p.append((cx + math.cos(a) * rad, cy + math.sin(a) * rad))
    return Polygon(p)


band_star = star(50, 59.5, 2.6)
body_cut = body.difference(groove).difference(band_star)
balls = unary_union([Point(x, y - 3.4).buffer(2.9, 64) for x, y in tips if x != 50])
finial = star(50, 22 - 6.4, 6.2, 0.24, 1.3)
O = Point(0, 0).buffer(1, 160)
ring = translate(scale(O, 27, 5.0), 50, 74.5).difference(translate(scale(O, 24.2, 2.9), 50, 74.9))


def path(g):
    d = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.is_empty:
            continue
        for r in [p.exterior, *p.interiors]:
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in r.coords) + ' Z')
    return ' '.join(d)


defs = '''<defs>
<linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.38" stop-color="#E4EBF6"/><stop offset="0.62" stop-color="#B9C5D8"/><stop offset="1" stop-color="#8E9BB2"/></linearGradient>
<linearGradient id="sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.47" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.38"/><stop offset="0.53" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2F6FC"/><stop offset="1" stop-color="#9AA8BE"/></linearGradient>
<radialGradient id="bs" cx="0.5" cy="0.35" r="0.6"><stop offset="0" stop-color="#BFD4FF"/><stop offset="0.45" stop-color="#5C95FF"/><stop offset="1" stop-color="#397DFF"/></radialGradient>
</defs>'''
vb = 'viewBox="12 8 76 76"'
silver = unary_union([body_cut, balls])
color = (f'<svg xmlns="http://www.w3.org/2000/svg" {vb} width="2048" height="2048">{defs}'
         f'<path fill="url(#ag)" fill-rule="evenodd" d="{path(silver)}"/>'
         f'<clipPath id="cp"><path fill-rule="evenodd" d="{path(silver)}"/></clipPath>'
         f'<g clip-path="url(#cp)"><rect x="-20" y="-20" width="140" height="140" fill="url(#sh)" transform="rotate(-18 50 45)"/></g>'
         f'<path fill="url(#rg)" fill-rule="evenodd" d="{path(ring)}"/>'
         f'<path fill="url(#bs)" d="{path(finial)}"/><path fill="#397DFF" d="{path(band_star)}" opacity="0.0"/></svg>')
open(os.path.join(out, 'crown-signature-color.svg'), 'w').write(color)
for n, c, s in (('silver', '#D9E3F2', '#D9E3F2'), ('obsidian', '#090B10', '#090B10')):
    open(os.path.join(out, f'crown-signature-{n}.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" {vb} width="2048" height="2048"><path fill="{c}" fill-rule="evenodd" d="{path(unary_union([silver, ring]))}"/><path fill="{s}" d="{path(finial)}"/></svg>')
print('ok')
