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


# ---------------------------------------------------------------- double-meaning crowns
def v3_arrows():
    """D. Ascent: every peak is an arrowhead pointing up; the centre arrow's shaft is the blue seam. Crown = growth."""
    def arrow(cx, tip, w, shaft_w, base):
        # a sharp, elongated arrowhead with swept-back barbs: long tip, barbs that hook down past the shaft join
        h = w * 1.55
        head = Polygon([(cx, tip), (cx + w, tip + h), (cx + shaft_w / 2, tip + h * 0.78), (cx - shaft_w / 2, tip + h * 0.78), (cx - w, tip + h)])
        return unary_union([head, box(cx - shaft_w / 2, tip + h * 0.7, cx + shaft_w / 2, base)])
    base = 62
    c = unary_union([arrow(50, 10, 10, 5.2, base), arrow(31, 24, 7.6, 4.2, base), arrow(69, 24, 7.6, 4.2, base),
                     arrow(16, 36, 5.8, 3.4, base), arrow(84, 36, 5.8, 3.4, base), box(12, base - 4.5, 88, base)])
    band = box(12, 65.5, 88, 72.5)
    body, seam = split(unary_union([c, band]))
    return body, unary_union([seam, box(50 - SEAMW / 2, base, 50 + SEAMW / 2, 65.5)])


def v3_skyline():
    """E. Empire: the peaks are spired towers of a skyline, tallest at the centre. Crown = building an empire."""
    base = 62
    def tower(cx, top, w):
        return unary_union([box(cx - w / 2, top + w * 0.9, cx + w / 2, base), Polygon([(cx - w / 2, top + w * 0.9), (cx, top), (cx + w / 2, top + w * 0.9)])])
    c = unary_union([tower(50, 12, 12), tower(36, 26, 9), tower(64, 26, 9), tower(24, 36, 8), tower(76, 36, 8), tower(14.5, 44, 6), tower(85.5, 44, 6), box(11.5, base - 4, 88.5, base)])
    # window slots on the central tower: engraved
    win = unary_union([box(47.6, y, 52.4, y + 2.4) for y in (32, 38, 44, 50)])
    c = c.difference(win.difference(box(49.2, 0, 50.8, 100)))
    band = box(11.5, 66, 88.5, 75)
    body, seam = split(unary_union([c, band]))
    return body, unary_union([seam, box(50 - SEAMW / 2, base, 50 + SEAMW / 2, 66)])


def v3_flame():
    """F. Ignition: the peaks curve inward like flames rising from the band. Crown = drive, fire, ambition."""
    import math
    base = 62
    def flame(cx, top, w, lean):
        pts = []
        for i in range(41):
            t = i / 40
            y = base - (base - top) * t
            half = w * math.sin(math.pi * (1 - t) ** 0.85 * 0.5 + 0.0) * (1 - t) ** 0.35
            x = cx + lean * t ** 2
            pts.append((x - half, y))
        for i in range(40, -1, -1):
            t = i / 40
            y = base - (base - top) * t
            half = w * math.sin(math.pi * (1 - t) ** 0.85 * 0.5) * (1 - t) ** 0.35
            x = cx + lean * t ** 2
            pts.append((x + half, y))
        return Polygon(pts).buffer(0)
    c = unary_union([flame(50, 12, 8.5, 0), flame(33, 26, 7.5, 5), flame(67, 26, 7.5, -5), flame(19, 38, 6.5, 6), flame(81, 38, 6.5, -6), box(12, base - 5, 88, base)])
    band = box(12, 66, 88, 75)
    body, seam = split(unary_union([c, band]))
    return body, unary_union([seam, box(50 - SEAMW / 2, base, 50 + SEAMW / 2, 66)])


C.update({'D-ascent-arrows': v3_arrows, 'E-empire-skyline': v3_skyline, 'F-ignition-flames': v3_flame})


def v4_compound(gap=1.3, growth=1.27, facet=False):
    """G. The Compound Crown: seven slender blades (seven days), heights compounding from the outside in
    (each x growth), separated by hairline gaps; the blue seam through the tallest centre blade; a slim band."""
    base = 64
    n = 7
    total_w = 76.0
    bw = (total_w - gap * (n - 1)) / n
    hs = [18 * growth ** min(i, n - 1 - i) for i in range(n)]
    blades = []
    for i in range(n):
        x0 = 12 + i * (bw + gap)
        x1 = x0 + bw
        cx = (x0 + x1) / 2
        top = base - hs[i] - 8
        # slender blade: straight sides, long pointed tip
        blades.append(Polygon([(x0, base), (x0, top + bw * 1.2), (cx, top), (x1, top + bw * 1.2), (x1, base)]))
    c = unary_union(blades)
    band = box(12, base + 3.2, 88, base + 8.8)
    foot = box(16, base + 10.6, 84, base + 11.8)
    body, seam = split(unary_union([c, band, foot]))
    return body, unary_union([seam, box(50 - SEAMW / 2, base, 50 + SEAMW / 2, base + 3.2)])


C.update({'G-compound-crown': v4_compound, 'G2-compound-steeper': lambda: v4_compound(1.3, 1.36), 'G3-compound-tight': lambda: v4_compound(0.8, 1.27)})


def v4_elegant(gap=1.2, growth=1.36, fan=4.2):
    """G4. The Compound Crown, refined: seven tapered blades with long fine points, heights compounding toward the
    centre, fanning gently outward from the centre like a crown opening; the blue seam through the tallest blade."""
    import math
    from shapely.affinity import rotate
    base = 64
    n = 7
    total_w = 74.0
    bw = (total_w - gap * (n - 1)) / n
    hs = [17 * growth ** min(i, n - 1 - i) for i in range(n)]
    blades = []
    for i in range(n):
        x0 = 13 + i * (bw + gap)
        x1 = x0 + bw
        cx = (x0 + x1) / 2
        top = base - hs[i] - 9
        shoulder = top + bw * 1.15
        t = bw * 0.1  # taper: the blade narrows toward the shoulder
        b = Polygon([(x0, base), (x0 + t, shoulder), (cx, top), (x1 - t, shoulder), (x1, base)])
        k = i - (n - 1) / 2
        blades.append(rotate(b, -k * fan, origin=(cx, base)) if k else b)
    c = unary_union(blades).intersection(box(0, 0, 100, base + 0.01))
    band = box(11, base + 3.0, 89, base + 8.2)
    foot = box(17, base + 10.0, 83, base + 11.0)
    body, seam = split(unary_union([c, band, foot]))
    return body, unary_union([seam, box(50 - SEAMW / 2, base, 50 + SEAMW / 2, base + 3.0)])


C.update({'G4-compound-elegant': lambda: v4_elegant(1.2, 1.36, 2.2), 'G5-compound-elegant-wide': lambda: v4_elegant(1.4, 1.36, 3.4)})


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
