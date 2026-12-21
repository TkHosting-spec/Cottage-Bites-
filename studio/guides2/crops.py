"""Crop the original guides' illustrations and recolour them into the brand palette.
usage: python3 crops.py <key>   (boxes are fractions of the page: x0,y0,x1,y1)"""
import sys, json, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'tools'))
from recolor_guide import recolor
from PIL import Image
CROPS = json.load(open(os.path.join(os.path.dirname(__file__), 'crops.json')))
k = sys.argv[1]; src = os.path.join(os.path.dirname(__file__), '..', 'guides', '_orig', k, 'pages'); dst = os.path.join(os.path.dirname(__file__), {'ms':'morning-mastery'}.get(k,k), 'img'); os.makedirs(dst, exist_ok=True)
for name, (page, box) in CROPS[k].items():
    im = Image.open(os.path.join(src, 'p-%02d.png' % page)).convert('RGB'); W, H = im.size
    c = im.crop((round(box[0] * W), round(box[1] * H), round(box[2] * W), round(box[3] * H)))
    recolor(c).save(os.path.join(dst, name + '.jpg'), quality=92)
    print(name, c.size)
