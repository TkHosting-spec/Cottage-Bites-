"""Flat crown identity on the client's starfield (navy glow, crisp stars), brand palette.
usage: python3 tools/flat_identity.py <outdir>
writes: profile-picture-{2048,1024}.png, banner sky + crown (type added by flat_banner_type.js)
"""
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
# reuse the star extraction + sky painter from minimal_identity.py (everything above the crown placement)
src = open(os.path.join(ROOT, 'tools', 'minimal_identity.py')).read()
src = src[:src.index('crown = Image.open(crown_p)')]
sys.argv = ['x', os.path.join(ROOT, 'brand', 'identity', 'starfield-reference.jpg'), '/dev/null', OUT]
exec(compile(src, 'minimal_identity', 'exec'))

crown = Image.open(os.path.join(ROOT, 'brand', 'identity', 'crown-flat', 'crown-flat-transparent-2048.png')).convert('RGBA')
crown = crown.crop(crown.getbbox())


def place(img, width, cx, cy):
    k = width / crown.width
    c = crown.resize((round(crown.width * k), round(crown.height * k)), Image.LANCZOS)
    b = img.convert('RGBA')
    b.alpha_composite(c, (round(cx - c.width / 2), round(cy - c.height / 2)))
    return b.convert('RGB')


# profile: crown centred, ~46 % of the frame, on the starry navy glow
N = 2048
win = RH / RW
p = sky(N, N, u0=0.5 - win / 2, v0=0.0, uw=win, vh=1.0, glow_c=(0.5, 0.5), glow_r=0.42)
p = place(p, N * 0.46, N / 2, N * 0.5)
p.save(os.path.join(OUT, 'profile-picture-2048.png'))
p.resize((1024, 1024), Image.LANCZOS).save(os.path.join(OUT, 'profile-picture-1024.png'))

# banner: crown + name as one centred lockup inside the phone-safe strip; stars cleared behind the name
BW, BH = 2560, 1440
CW = 250          # crown width
NAME_W = 1162     # measured name width at 84px (flat_banner_type.js)
GAP = 60
x0 = (BW - (CW + GAP + NAME_W)) / 2
ccx = x0 + CW / 2
b = sky(BW, BH, glow_c=(ccx / BW, 0.5), glow_r=0.34, clear=(x0 + CW + GAP - 30, 650, x0 + CW + GAP + NAME_W + 30, 790))
b = place(b, CW, ccx, BH / 2 - 6)
b.save(os.path.join(OUT, 'banner-sky-2560x1440.png'))
open(os.path.join(OUT, 'name_x.txt'), 'w').write(str(round(x0 + CW + GAP)))
print('lockup x0', round(x0), 'name x', round(x0 + CW + GAP))
