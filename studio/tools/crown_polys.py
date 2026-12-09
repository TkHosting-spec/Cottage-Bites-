"""Trace the current crown (public/quiet2/crown.png) into ordered polylines for the light-thread sculptures:
outer silhouette, inner outline band, the small star and the halo ring. Output in crown pixels scaled to a crown
600 units wide, centred on x=0, star tip at the top; json: {"polys": [[[x,y],...],...], "star": [x,y], "size": s}.
usage: python3 tools/crown_polys.py <out.json>"""
import json
import sys

import contourpy
import numpy as np
from PIL import Image

im = np.asarray(Image.open('public/quiet2/crown.png').convert('RGBA')).astype(float) / 255
al = im[..., 3]
lum = (im[..., 0] * 0.3 + im[..., 1] * 0.59 + im[..., 2] * 0.11)
# downsample 2x for smoother contours
def down(a):
    return a.reshape(1024, 2, 1024, 2).mean(axis=(1, 3))
A = down(al)
dark = down(((lum < 0.35) & (al > 0.6)).astype(float))
S = 600 / (1937 - 110) * 2  # units per downsampled px

def simplify(pts, eps=1.2):
    if len(pts) < 3:
        return pts
    a, b = pts[0], pts[-1]
    if np.linalg.norm(b - a) < 1e-6:  # closed loop: split at the farthest point
        i = int(np.argmax(np.linalg.norm(pts - a, axis=1)))
        return np.vstack([simplify(pts[:i + 1], eps)[:-1], simplify(pts[i:], eps)])
    u = b - a
    d = np.abs(u[0] * (pts[:, 1] - a[1]) - u[1] * (pts[:, 0] - a[0])) / (np.linalg.norm(u) + 1e-9)
    i = int(np.argmax(d))
    if d[i] > eps:
        return np.vstack([simplify(pts[:i + 1], eps)[:-1], simplify(pts[i:], eps)])
    return np.vstack([a, b])

out = []
for field, lev, minlen in [(A, 0.5, 40), (dark, 0.5, 30)]:
    gen = contourpy.contour_generator(z=field, name='serial')
    for line in gen.lines(lev):
        if len(line) < minlen:
            continue
        line = simplify(np.asarray(line), 0.8)
        pts = [[round((x - 512) * S, 1), round((y) * S - 0, 1)] for x, y in line]
        out.append(pts)
star = [round((1023.5 / 2 - 512) * S, 1), round(204.6 / 2 * S, 1)]
json.dump({'polys': out, 'star': star, 'size': round(2048 / 2 * S, 1)}, open(sys.argv[1], 'w'))
print(len(out), 'polys', sum(len(p) for p in out), 'pts', 'star', star, 'size', 2048 / 2 * S)
