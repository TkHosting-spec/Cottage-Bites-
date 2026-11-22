"""Tk♛ Seam symbol: final vector + 3D geometry.

Construction on a 100 × 100 grid: one symmetric crown silhouette (outer peaks at y 34, centre apex at y 22,
valleys at y 51, base at y 70, width 64), split on its central axis by a 3.2-unit slit; a 1.6-unit Electric
Blue seam sits inside the slit. Outputs SVGs (colour, mono-silver, mono-obsidian, on-obsidian tile) to
brand/symbol/ and the geometry to src/brand/seam.json for 3D extrusion.
"""
import json
import os
import sys

sys.argv = [sys.argv[0], '/tmp/_unused_concepts']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import symbol_concepts as C  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'brand', 'symbol')
os.makedirs(OUT, exist_ok=True)
body, seam = C.centre(*C.r2_seam())
halves = list(body.geoms)
halves.sort(key=lambda g: g.bounds[0])


def svg(fill_body, fill_seam, bg=None, size=100):
    b = f'<rect width="100" height="100" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="{size}" height="{size}">{b}'
            f'<path fill="{fill_body}" d="{C.path(body)}"/><path fill="{fill_seam}" d="{C.path(seam)}"/></svg>')


for name, args in {'tk-seam-color': (C.SILVER, C.BLUE), 'tk-seam-mono-silver': (C.SILVER, C.SILVER), 'tk-seam-mono-obsidian': (C.OBS, C.OBS),
                   'tk-seam-on-obsidian': (C.SILVER, C.BLUE, C.OBS, 1024)}.items():
    open(os.path.join(OUT, f'{name}.svg'), 'w').write(svg(*args))
geo = {'halves': [[list(map(lambda v: round(v, 4), p)) for p in h.exterior.coords] for h in halves],
       'seam': [list(map(lambda v: round(v, 4), p)) for p in seam.exterior.coords], 'bounds': body.union(seam).bounds}
json.dump(geo, open(os.path.join(ROOT, 'src', 'brand', 'seam.json'), 'w'))
print('symbol written; bounds', [round(v, 2) for v in geo['bounds']])
