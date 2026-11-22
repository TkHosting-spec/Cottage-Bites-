"""Seam crown v2: the signature (one symmetric crown split by an Electric Blue seam) with more craft.
Concepts on a 100 grid; the chosen one is exported to brand/symbol/ (SVG) and src/brand/seam.json (3D, with holes).

usage: python3 tools/seam_v2.py concepts <dir>   |   python3 tools/seam_v2.py final <name>
"""
import json
import os
import sys

from shapely.affinity import translate
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SILVER, BLUE, OBS = '#D9E3F2', '#397DFF', '#090B10'
SLIT, SEAMW = 2.4, 1.5


def crown5(base=64, apex=16, mid=28, outer=36, v_in=46, v_out=50, w=34):
    """Five peaks: centre apex, two inner, two outer; symmetric about x = 50."""
    pts = [(50 - w, base), (50 - w, outer), (50 - w * 0.62, v_out), (50 - w * 0.5, mid), (50 - w * 0.25, v_in), (50, apex),
           (50 + w * 0.25, v_in), (50 + w * 0.5, mid), (50 + w * 0.62, v_out), (50 + w, outer), (50 + w, base)]
    return Polygon(pts)


def crown3(base=66, apex=20, outer=34, valley=51, w=32):
    return Polygon([(50 - w, base), (50 - w, outer), (50 - w * 0.47, valley), (50, apex), (50 + w * 0.47, valley), (50 + w, outer), (50 + w, base)])


def engrave(poly, inset=3.4, t=0.75, keep=None):
    """An engraved line running parallel to the outline: craft detail that survives at small sizes as texture."""
    inner = poly.buffer(-inset, join_style='mitre')
    groove = inner.exterior.buffer(t / 2, join_style='mitre') if not inner.is_empty else Polygon()
    if keep is not None:
        groove = groove.difference(keep)
    return poly.difference(groove)


def split(geom, seam_span=(0, 100)):
    slit = box(50 - SLIT / 2, -10, 50 + SLIT / 2, 110)
    seam = geom.buffer(0).intersection(box(50 - SEAMW / 2, seam_span[0], 50 + SEAMW / 2, seam_span[1]))
    return geom.difference(slit), seam


def v2a():
    """A. Five peaks + floating band: crown and band both split by one continuous seam."""
    c = crown5()
    band = box(16, 69, 84, 77)
    body, seam = split(unary_union([c, band]))
    return body, unary_union([seam, box(50 - SEAMW / 2, 64, 50 + SEAMW / 2, 69)])


def v2b():
    """B. Five peaks, engraved inner line, floating band: the most crafted version."""
    c = engrave(crown5(), keep=box(43, 0, 57, 33))
    band = engrave(box(16, 69, 84, 78), 1.9, 0.7)
    body, seam = split(unary_union([c, band]))
    return body, unary_union([seam, box(50 - SEAMW / 2, 64, 50 + SEAMW / 2, 69)])


def v2c():
    """C. The original three peaks, refined: engraved inner line, floating band, diamond cut at each outer tip."""
    c = engrave(crown3(base=62))
    tips = unary_union([Polygon([(x, 34 - 6), (x + 2.6, 34 - 3), (x, 34), (x - 2.6, 34 - 3)]) for x in (18, 82)])
    band = engrave(box(18, 67, 82, 76), 1.9, 0.7)
    body, seam = split(unary_union([c, band, translate(tips, 0, -1.2)]))
    return body, unary_union([seam, box(50 - SEAMW / 2, 62, 50 + SEAMW / 2, 67)])


C = {'A-five-peaks-band': v2a, 'B-five-peaks-engraved': v2b, 'C-three-peaks-engraved': v2c}


def path(g):
    d = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.is_empty:
            continue
        for r in [p.exterior, *p.interiors]:
            d.append('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in r.coords) + ' Z')
    return ' '.join(d)


def centre(b, s):
    x0, y0, x1, y1 = unary_union([b, s]).bounds
    dx, dy = 50 - (x0 + x1) / 2, 50 - (y0 + y1) / 2
    return translate(b, dx, dy), translate(s, dx, dy)


def svg(b, s, fb=SILVER, fs=BLUE, size=None):
    sz = f' width="{size}" height="{size}"' if size else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"{sz}><path fill="{fb}" fill-rule="evenodd" d="{path(b)}"/><path fill="{fs}" d="{path(s)}"/></svg>'


if sys.argv[1] == 'concepts':
    os.makedirs(sys.argv[2], exist_ok=True)
    for n, f in C.items():
        open(os.path.join(sys.argv[2], f'{n}.svg'), 'w').write(svg(*centre(*f())))
else:
    b, s = centre(*C[sys.argv[2]]())
    out = os.path.join(ROOT, 'brand', 'symbol')
    for name, (fb, fs) in {'tk-seam-color': (SILVER, BLUE), 'tk-seam-mono-silver': (SILVER, SILVER), 'tk-seam-mono-obsidian': (OBS, OBS)}.items():
        open(os.path.join(out, f'{name}.svg'), 'w').write(svg(b, s, fb, fs, 1024))

    def rings(g):
        return [{'outer': [[round(x, 3), round(y, 3)] for x, y in p.exterior.coords], 'holes': [[[round(x, 3), round(y, 3)] for x, y in i.coords] for i in p.interiors]}
                for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon' and not p.is_empty]
    json.dump({'body': rings(b), 'seam': rings(s), 'bounds': unary_union([b, s]).bounds}, open(os.path.join(ROOT, 'src', 'brand', 'seam.json'), 'w'))
    print('exported', sys.argv[2])
