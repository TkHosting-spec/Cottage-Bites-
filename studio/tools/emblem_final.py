"""Millionaire Habits OS emblem, the Diamond Ring: final vectors + 3D geometry (no letters)."""
import json
import os
import sys

sys.argv = [sys.argv[0], '/tmp/_emblem_unused']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import emblem_concepts as E  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'brand', 'identity', 'emblem')
os.makedirs(OUT, exist_ok=True)
body, starp = E.centre(*E.final_emblem(), target=80)
for name, (fb, fs) in {'emblem-color': (E.SILVER, E.BLUE), 'emblem-silver': (E.SILVER, E.SILVER), 'emblem-obsidian': ('#090B10', '#090B10'),
                       'emblem-obsidian-blue': ('#090B10', E.BLUE)}.items():
    open(os.path.join(OUT, f'{name}.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="1024" height="1024"><path fill="{fb}" fill-rule="evenodd" d="{E.path(body)}"/><path fill="{fs}" d="{E.path(starp)}"/></svg>')


def rings(g):
    return [{'outer': [[round(x, 3), round(y, 3)] for x, y in p.exterior.coords], 'holes': [[[round(x, 3), round(y, 3)] for x, y in i.coords] for i in p.interiors]}
            for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']


json.dump({'body': rings(body), 'spire': rings(starp), 'bounds': body.union(starp).bounds}, open(os.path.join(ROOT, 'src', 'brand', 'emblem.json'), 'w'))
print('emblem bounds', [round(v, 1) for v in body.union(starp).bounds])
