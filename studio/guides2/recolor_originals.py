"""Recolour the original Shopify guides into the brand palette, nothing else changed (same pages, layout, text, images, 900 x 507.12 pt).
usage: python3 -I recolor_originals.py <out_dir> mm dh ms fo zd ca is fd ss   (then scale pages to exactly 900 x 507.12 pt)"""
import sys, os, io
sys.path.insert(0, '/home/user/Cottage-Bites-/studio/tools')
from recolor_guide import recolor
from PIL import Image
import glob
O = '/home/user/Cottage-Bites-/studio/guides/_orig'; OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
names = {'mm': 'Millionaire-Mindset-The-Foundation-of-Your-Success', 'dh': 'Daily-Habits-and-Routines', 'ms': 'Morning-Mastery-How-the-Worlds-Most-Successful-People-Start-Their-Day',
         'fo': 'The-Focus-OS', 'zd': 'Zero-Decision-Living-Master-Progress-Without-Overthinking', 'ca': 'Confidence-Accelerator',
         'is': 'The-Invisible-Skill-Youre-Missing', 'fd': 'Make-Your-First-Online-Dollar-Effortlessly-in-24-Hours-Using-AI', 'ss': 'Why-You-Keep-Self-Sabotaging-Yourself'}
for k in sys.argv[2:]:
    pages = [recolor(Image.open(f).convert('RGB')) for f in sorted(glob.glob(f'{O}/{k}/pages/p-*.png'))]
    out = f'{OUT}/{names[k]}.pdf'
    # 1875 px across 900 pt -> 150 dpi, same page size as the original (900 x 507.12 pt)
    pages[0].save(out, 'PDF', save_all=True, append_images=pages[1:], resolution=150.0 * pages[0].width / 1875, quality=95)
    print(k, len(pages), out)
