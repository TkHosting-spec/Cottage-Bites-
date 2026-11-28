"""Recolour a raster guide page into the Tk♛ × Millionaire Habits OS palette.
Luminance is preserved (so text and layout stay legible); neutrals map onto an Obsidian → Graphite → Silver ramp,
saturated colour (the old theme accents, illustrations, photos) maps onto an Electric Blue ramp.
Usage: recolor_guide.py in.png out.png"""
import sys
import numpy as np
from PIL import Image

def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.float32) / 255

NEUTRAL = [(0.00, '#090B10'), (0.10, '#0E121A'), (0.22, '#171D29'), (0.40, '#33405A'), (0.62, '#8492AC'), (0.84, '#D9E3F2'), (1.00, '#F5F8FD')]
BLUE = [(0.00, '#070D1C'), (0.15, '#0F2350'), (0.35, '#1F4FB8'), (0.55, '#397DFF'), (0.78, '#8DB5FF'), (1.00, '#E6EFFF')]

def ramp(L, stops):
    xs = np.array([s[0] for s in stops], dtype=np.float32)
    cs = np.stack([hexrgb(s[1]) for s in stops])
    return np.stack([np.interp(L, xs, cs[:, c]) for c in range(3)], axis=-1)

def recolor(img):
    a = np.asarray(img.convert('RGB'), dtype=np.float32) / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    Y = lin @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    L = np.where(Y <= 0.0031308, Y * 12.92, 1.055 * np.power(np.maximum(Y, 1e-9), 1 / 2.4) - 0.055)  # perceptual-ish
    mx, mn = a.max(-1), a.min(-1)
    chroma = mx - mn
    sat = chroma / np.maximum(mx, 1e-4)
    w = np.clip((chroma - 0.10) / 0.30, 0, 1) * np.clip((sat - 0.12) / 0.35, 0, 1)
    w = w * np.clip((L - 0.16) / 0.22, 0, 1)  # dark saturated tones (hair, shadows) stay neutral
    w = w * w * (3 - 2 * w)
    out = ramp(L, NEUTRAL) * (1 - w[..., None]) + ramp(L, BLUE) * w[..., None]
    return Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))

def recolor_pdf(src, dst, tmpdir):
    import glob, os, subprocess
    os.makedirs(tmpdir, exist_ok=True)
    for f in glob.glob(os.path.join(tmpdir, '*')):
        os.remove(f)
    subprocess.run(['pdfimages', '-png', src, os.path.join(tmpdir, 'p')], check=True)
    pages = [recolor(Image.open(f)) for f in sorted(glob.glob(os.path.join(tmpdir, 'p-*.png')))]
    pages[0].save(dst, save_all=True, append_images=pages[1:], resolution=150.0, quality=93, optimize=True)
    return len(pages)


if __name__ == '__main__':
    if sys.argv[1].lower().endswith('.pdf'):
        print(recolor_pdf(sys.argv[1], sys.argv[2], sys.argv[3]), 'pages')
    else:
        recolor(Image.open(sys.argv[1])).save(sys.argv[2])
