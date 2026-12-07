"""tryzon profile photo: 1080x1080, black, faint dot grid, a soft spotlight, a glowing white T monogram with an orb dot
(the line-art glow look of the reference videos). Safe inside the circular crop."""
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import sys
N = 1080
out = sys.argv[1]
img = Image.new('RGB', (N, N), (3, 3, 3))
d = ImageDraw.Draw(img)
for y in range(22, N, 44):
    for x in range(22, N, 44):
        d.ellipse([x - 1.3, y - 1.3, x + 1.3, y + 1.3], fill=(26, 26, 26))
# spotlight cone
cone = Image.new('L', (N, N), 0)
cd = ImageDraw.Draw(cone)
cd.polygon([(N / 2 - 70, 0), (N / 2 + 70, 0), (N / 2 + 330, N), (N / 2 - 330, N)], fill=26)
cone = cone.filter(ImageFilter.GaussianBlur(40))
img = Image.composite(Image.new('RGB', (N, N), (255, 255, 255)), img, cone)
# monogram on its own layer for glow
lay = Image.new('L', (N, N), 0)
ld = ImageDraw.Draw(lay)
cx, cy = N / 2, N / 2 + 40
bar_w, bar_h, stem_w, stem_h = 380, 52, 52, 400
ld.rounded_rectangle([cx - bar_w / 2, cy - 230, cx + bar_w / 2, cy - 230 + bar_h], radius=32, fill=255)
ld.rounded_rectangle([cx - stem_w / 2, cy - 230, cx + stem_w / 2, cy - 230 + stem_h], radius=32, fill=255)

glow = lay.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.75))
glow2 = lay.filter(ImageFilter.GaussianBlur(70)).point(lambda v: int(v * 0.45))
white = Image.new('RGB', (N, N), (255, 255, 255))
img = Image.composite(white, img, glow2)
img = Image.composite(white, img, glow)
img = Image.composite(white, img, lay)
# vignette
vig = Image.new('L', (N, N), 0)
vd = ImageDraw.Draw(vig)
vd.ellipse([-200, -200, N + 200, N + 200], fill=255)
vig = vig.filter(ImageFilter.GaussianBlur(160))
img = Image.composite(img, Image.new('RGB', (N, N), (0, 0, 0)), vig)
img.save(out)
print('saved', out)
