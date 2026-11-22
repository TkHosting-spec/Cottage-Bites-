"""Profile picture compositor: designed background (sapphire depth, engraved guilloché rosette, warm/cool light)
under the Cycles crown render (transparent).

usage: python3 tools/profile_compose.py <crown_rgba.png> <out.png> <size>
"""
import math
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out, N = sys.argv[1], sys.argv[2], int(sys.argv[3])
S = N * 2  # draw the line work at 2× and downsample for clean hairlines
y, x = np.mgrid[0:S, 0:S].astype(np.float32) / S
cx, cy = 0.5, 0.47


def radial(px, py, r):
    return np.clip(1 - np.sqrt((x - px) ** 2 + (y - py) ** 2) / r, 0, 1)


# base: obsidian, a sapphire well of depth behind the crown, a champagne breath top-left, a cool rim lower right
col = np.zeros((S, S, 3), np.float32)
col += np.array([5, 7, 12], np.float32)
col += np.array([16, 34, 92], np.float32)[None, None] * (radial(cx, cy, 0.62) ** 1.8)[..., None]
col += np.array([46, 34, 20], np.float32)[None, None] * (radial(0.12, 0.08, 0.55) ** 2.2)[..., None]
col += np.array([10, 28, 80], np.float32)[None, None] * (radial(0.92, 0.95, 0.5) ** 2.0)[..., None]
bg = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))

# engraved guilloché rosette: interlaced epitrochoid rings, like the engine-turning on a fine watch dial
line = Image.new('L', (S, S), 0)
d = ImageDraw.Draw(line)
for ring in range(26):
    R0 = S * (0.16 + ring * 0.0145)
    A = S * 0.006 * (1 + ring * 0.05)
    k = 18
    for phase in (0.0, math.pi / k):
        pts = []
        for i in range(721):
            t = 2 * math.pi * i / 720
            r = R0 + A * math.sin(k * t + phase)
            pts.append((cx * S + math.cos(t) * r, cy * S + math.sin(t) * r))
        alpha = int(255 * 0.11 * (1 - ring / 30))
        d.line(pts, fill=alpha, width=max(1, S // 1400))
line = line.filter(ImageFilter.GaussianBlur(S / 4000))
silver = Image.new('RGB', (S, S), (190, 205, 230))
bg = Image.composite(silver, bg, line)
bg = bg.resize((N, N), Image.LANCZOS)

# vignette for focus
v = np.clip(1 - (np.sqrt((np.mgrid[0:N, 0:N][1] / N - 0.5) ** 2 + (np.mgrid[0:N, 0:N][0] / N - 0.5) ** 2) - 0.32) * 0.9, 0.62, 1)
bg = Image.fromarray((np.asarray(bg).astype(np.float32) * v[..., None]).astype(np.uint8))

crown = Image.open(src).convert('RGBA').resize((N, N), Image.LANCZOS)
bg = bg.convert('RGBA')
bg.alpha_composite(crown)
bg.convert('RGB').save(out)
print('wrote', out)
