"""Tk♛ monogram (identity v3), final: exports vectors and 3D geometry.

Bodoni Moda 700 'T' + Bodoni Moda 500 italic 'k' tucked under the arm, three Didone spires on the crossbar,
the centre spire in Electric Blue. Outputs brand/identity/symbol/*.svg (+ transparent PNGs later) and src/brand/monogram.json.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import identity_symbols as S  # noqa: E402

ROOT = S.ROOT
OUT = os.path.join(ROOT, 'brand', 'identity', 'symbol')
os.makedirs(OUT, exist_ok=True)
body, spire = S.centre(*S.r2('700', '500', 6.0, 21, didone=True), target=80)


def svg(fb, fs, bg=None):
    b = f'<rect width="100" height="100" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1024" height="1024">{b}<path fill="{fb}" fill-rule="evenodd" d="{S.path(body)}"/><path fill="{fs}" d="{S.path(spire)}"/></svg>'


for name, a in {'tk-monogram-color': (S.SILVER, S.BLUE), 'tk-monogram-silver': (S.SILVER, S.SILVER), 'tk-monogram-obsidian': (S.OBS, S.OBS),
                'tk-monogram-obsidian-blue': (S.OBS, S.BLUE)}.items():
    open(os.path.join(OUT, f'{name}.svg'), 'w').write(svg(*a))


def rings(g):
    out = []
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type == 'Polygon' and not p.is_empty:
            out.append({'outer': [[round(x, 3), round(y, 3)] for x, y in p.exterior.coords], 'holes': [[[round(x, 3), round(y, 3)] for x, y in i.coords] for i in p.interiors]})
    return out


json.dump({'body': rings(body), 'spire': rings(spire), 'bounds': body.union(spire).bounds}, open(os.path.join(ROOT, 'src', 'brand', 'monogram.json'), 'w'))
print('monogram bounds', [round(v, 1) for v in body.union(spire).bounds])
