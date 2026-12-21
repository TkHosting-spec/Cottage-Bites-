"""finish.py <key> <body.pdf> <out.pdf>: the ORIGINAL cover page, untouched, + the designed pages; every page 900 x 507.12 pt like the original."""
import sys, os
from pypdf import PdfReader, PdfWriter
k, body, out = sys.argv[1:4]
orig = PdfReader(os.path.join(os.path.dirname(__file__), '..', '..', 'guides', '_orig', k + '.pdf'))
w = PdfWriter(); w.add_page(orig.pages[0])
for p in PdfReader(body).pages:
    p.scale_to(900, 507.12); w.add_page(p)
w.compress_identical_objects(); w.write(out); print(out, len(w.pages), 'pages')
