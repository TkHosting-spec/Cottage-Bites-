# Generates film-grain tiles (soft, luminance-only) used as an animated overlay.
import numpy as np
from PIL import Image, ImageFilter
import sys, os
out = sys.argv[1]
rng = np.random.default_rng(7)
for i in range(8):
    n = rng.normal(128, 38, (960, 540)).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(n, 'L').filter(ImageFilter.GaussianBlur(0.6))
    im.save(os.path.join(out, f'g{i}.png'), optimize=True)
