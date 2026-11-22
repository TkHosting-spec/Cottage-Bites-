"""Tk♛ × Millionaire Habits OS — logo system generator.

Builds the geometric crown symbol, the Tk♛ wordmark and the brand lockups as pure-vector SVG
(text converted to outlines from Outfit, SIL OFL 1.1), plus a brand sheet HTML for PNG export.

Crown construction: see the crown section below and brand/BRAND_IDENTITY.md.
"""
import os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'brand', 'logo')
os.makedirs(OUT, exist_ok=True)
FONT = {w: TTFont(os.path.join(ROOT, 'public', 'fonts3d', f'Outfit_{w}.ttf')) for w in ('300Light', '500Medium', '700Bold')}

OBSIDIAN, GRAPHITE, SILVER, BLUE = '#090B10', '#171D29', '#D9E3F2', '#397DFF'

# ---------- crown ----------
# Monoline construction: one zig-zag spine (which also reads as an 'M', for Millionaire) drawn at a
# single stroke weight close to the Tk stems, mitred joins, legs cut flat; a floating band of the same
# weight under an 8-unit gap; a diamond jewel seated in the centre valley.
import json
from shapely.geometry import LineString, box, Polygon
from shapely.ops import unary_union

STROKE = 14.0
SPINE = [(6, 60), (6, 18), (34, 42), (60, 8), (86, 42), (114, 18), (114, 60)]
_spine = LineString(SPINE).buffer(STROKE / 2, cap_style='flat', join_style='mitre', mitre_limit=10)
_spine = _spine.intersection(box(-10, -10, 130, 60))
CROWN = unary_union([_spine, box(-1, 69, 121, 69 + STROKE)])
JEWEL = Polygon([(60, 31), (68, 43.5), (60, 56), (52, 43.5)])
MINX, MINY, MAXX, MAXY = CROWN.bounds
CW, CH = MAXX - MINX, MAXY - MINY


def _rings(geom):
    polys = getattr(geom, 'geoms', [geom])
    return [list(pg.exterior.coords) for pg in polys] + [list(i.coords) for pg in polys for i in pg.interiors]


def poly(pts, s=1.0, ox=0.0, oy=0.0):
    return 'M' + ' L'.join(f'{ox + (x - MINX) * s:.2f} {oy + (y - MINY) * s:.2f}' for x, y in pts) + ' Z'


def crown_paths(s, ox, oy, fill, jewel):
    """SVG elements for the crown scaled by s, top-left at (ox, oy); height CH*s."""
    body = f'<path fill="{fill}" fill-rule="evenodd" d="{" ".join(poly(r, s, ox, oy) for r in _rings(CROWN))}"/>'
    body += f'<path fill="{jewel or fill}" d="{poly(list(JEWEL.exterior.coords), s, ox, oy)}"/>'
    return body


# geometry export for the 3D pipeline (construction units, y down, origin top-left)
os.makedirs(os.path.join(ROOT, 'src', 'brand'), exist_ok=True)
with open(os.path.join(ROOT, 'src', 'brand', 'crown.json'), 'w') as _fh:
    json.dump({'crown': [[(round(x - MINX, 3), round(y - MINY, 3)) for x, y in r] for r in _rings(CROWN)],
               'jewel': [(round(x - MINX, 3), round(y - MINY, 3)) for x, y in JEWEL.exterior.coords],
               'width': CW, 'height': CH, 'stroke': STROKE}, _fh)


# ---------- text to outlines ----------
def text_path(txt, weight, size, x, y, tracking=0.0):
    f = FONT[weight]
    gs = f.getGlyphSet()
    cmap = f.getBestCmap()
    upm = f['head'].unitsPerEm
    sc = size / upm
    d = []
    cx = x
    for ch in txt:
        if ch == ' ':
            cx += f['hmtx']['space'][0] * sc + tracking * size
            continue
        g = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (sc, 0, 0, -sc, cx, y))
        gs[g].draw(tp)
        d.append(pen.getCommands())
        cx += f['hmtx'][g][0] * sc + tracking * size
    return ' '.join(d), cx - tracking * size


def cap_height(weight, size):
    f = FONT[weight]
    gs = f.getGlyphSet()
    bp = BoundsPen(gs)
    gs[f.getBestCmap()[ord('T')]].draw(bp)
    return bp.bounds[3] * size / f['head'].unitsPerEm


def svg(w, h, body, bg=None):
    b = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}">{b}{body}</svg>'


def save(name, s):
    with open(os.path.join(OUT, name), 'w') as fh:
        fh.write(s)


# ---------- Tk♛ wordmark ----------
def wordmark(size, x, y, fill, jewel):
    """'Tk' in Outfit Bold, tight tracking, followed by the crown seated on the baseline at 0.62 cap height."""
    d, end = text_path('Tk', '700Bold', size, x, y, tracking=-0.035)
    ch = cap_height('700Bold', size)
    cs = ch * 0.74 / CH
    gap = size * 0.09
    out = f'<path fill="{fill}" d="{d}"/>' + crown_paths(cs, end + gap, y - CH * cs, fill, jewel)
    return out, end + gap + CW * cs


variants = {
    'dark': dict(bg=OBSIDIAN, fg=SILVER, jewel=BLUE),
    'light': dict(bg=SILVER, fg=OBSIDIAN, jewel=BLUE),
    'mono-silver': dict(bg=None, fg=SILVER, jewel=None),
    'silver-blue': dict(bg=None, fg=SILVER, jewel=BLUE),
    'mono-obsidian': dict(bg=None, fg=OBSIDIAN, jewel=None),
}

for name, v in variants.items():
    # symbol
    save(f'crown-symbol-{name}.svg', svg(CW + 40, CH + 40, crown_paths(1, 20, 20, v['fg'], v['jewel']), v['bg']))
    # wordmark
    body, wend = wordmark(200, 30, 190, v['fg'], v['jewel'])
    save(f'tk-wordmark-{name}.svg', svg(wend + 30, 240, body, v['bg']))
    # product lockup: Millionaire Habits OS primary, Tk♛ as signature
    pad = 60
    t1, e1 = text_path('MILLIONAIRE HABITS OS', '500Medium', 64, pad, 150, tracking=0.16)
    t2, e2 = text_path('DESIGN YOUR MIND. MASTER YOUR EXECUTION.', '300Light', 22, pad, 205, tracking=0.32)
    sig, se = wordmark(34, pad, 70, v['fg'], v['jewel'])
    W = max(e1, e2) + pad
    rule = f'<rect x="{pad}" y="176" width="{W - 2 * pad:.1f}" height="1.5" fill="{v["fg"]}" opacity="0.35"/>'
    acc = f'<rect x="{pad}" y="176" width="64" height="1.5" fill="{v["jewel"] or v["fg"]}"/>'
    save(f'lockup-millionaire-habits-os-{name}.svg', svg(W, 250, f'{sig}<path fill="{v["fg"]}" d="{t1}"/>{rule}{acc}<path fill="{v["fg"]}" opacity="0.8" d="{t2}"/>', v['bg']))
    # creator signature lockup: Tk♛ | MILLIONAIRE HABITS OS (horizontal)
    wb, we = wordmark(96, 40, 120, v['fg'], v['jewel'])
    t3, e3 = text_path('MILLIONAIRE HABITS OS', '500Medium', 26, we + 64, 106, tracking=0.2)
    div = f'<rect x="{we + 32:.1f}" y="44" width="1.5" height="84" fill="{v["fg"]}" opacity="0.4"/>'
    save(f'lockup-signature-{name}.svg', svg(e3 + 40, 160, f'{wb}{div}<path fill="{v["fg"]}" d="{t3}"/>', v['bg']))

# watermark: small crown + Tk, silver at 45 %
wb, we = wordmark(48, 8, 58, SILVER, None)
save('watermark-tk.svg', svg(we + 8, 72, f'<g opacity="0.45">{wb}</g>'))
print('wrote', len(os.listdir(OUT)), 'files to', OUT)
