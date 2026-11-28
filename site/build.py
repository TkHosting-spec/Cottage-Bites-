"""Wrap page.html (the artifact source) into a standalone index.html for any static host."""
import pathlib
here = pathlib.Path(__file__).parent
body = (here / 'page.html').read_text()
head_end = body.index('</style>') + len('</style>')
html = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
        + body[:head_end] + '\n</head>\n<body>\n' + body[head_end:] + '\n</body>\n</html>\n')
(here / 'index.html').write_text(html)
print('index.html', len(html))
