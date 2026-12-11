"""Crops each ORIGINAL guide cover's artwork and colour-maps it into the house palette (navy -> Electric Blue -> glow).
usage: python3 tools/guide_cover_art.py   (writes guides/_shared/cover-art/<slug>.jpg)"""
import numpy as np
from PIL import Image
SRC = '../site/assets/covers/'
OUT = 'guides/_shared/cover-art/'
# slug: (side, gain)  side = which side of the original cover the art sits on
COVERS = {
  'millionaire-mindset': ('right', 1.0), 'confidence-accelerator': ('left', .80), 'daily-habits': ('left', .92),
  'morning-mastery': ('left', 1.0), 'focus-os': ('left', 1.0), 'zero-decision': ('left', .80),
  'invisible-skill': ('left', 1.0), 'self-sabotage': ('right', .95), 'first-online-dollar': ('left', .80),
}
STOPS = [(0.0, (9, 11, 16)), (0.30, (16, 30, 70)), (0.62, (47, 102, 224)), (0.88, (141, 181, 255)), (1.0, (217, 227, 242))]
def lut():
    xs = np.linspace(0, 1, 256); out = np.zeros((256, 3), np.uint8)
    for c in range(3): out[:, c] = np.interp(xs, [s[0] for s in STOPS], [s[1][c] for s in STOPS])
    return out
L = lut()
for slug, (side, gain) in COVERS.items():
    im = Image.open(SRC + slug + '.webp').convert('RGB')
    box = (0, 0, 450, 675) if side == 'left' else (750, 0, 1200, 675)
    a = im.crop(box).resize((900, 1350), Image.LANCZOS).convert('L')
    v = np.asarray(a).astype(np.float32) / 255.0
    v = np.clip(v * gain, 0, 1) ** 1.12
    idx = (v * 255).astype(np.uint8)
    Image.fromarray(L[idx]).save(OUT + slug + '.jpg', quality=93)
    print(slug, side)
