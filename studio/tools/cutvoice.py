"""Cut whole sentences out of a paced voiceover (no re-record), keeping every timing file in sync.
usage: python3 tools/cutvoice.py <proj> "<line>:<first word#n>" ...   (each cut runs from that word to the end of its line;
        words as written in the script, 1-based line numbers; '#n' picks the nth match in the line)
Updates audio/<proj>/paced.wav, paced.json, words.json, words-lin.json and src/<proj>/lines.json, timeline_lines.json,
words.json. Also prints the new line texts so the script doc can be updated.
"""
import json
import subprocess
import sys

import numpy as np

proj = sys.argv[1]
A, S = f'audio/{proj}', f'src/{proj}'
norm = lambda s: ''.join(c for c in s.lower() if c.isalnum() or c == "'")  # noqa: E731
words = json.load(open(f'{A}/words.json'))
spans = json.load(open(f'{A}/paced.json'))
texts = json.load(open(f'{S}/lines.json'))

cuts = []  # (line, word index)
for arg in sys.argv[2:]:
    l, w = arg.split(':', 1)
    l = int(l) - 1
    w, _, n = w.partition('#')
    n = int(n or 1)
    for i, ww in enumerate(words[l]):
        if norm(ww[0]) == norm(w):
            n -= 1
            if n == 0:
                cuts.append((l, i))
                break
    else:
        sys.exit(f'word {w!r} not found in line {l + 1}')

ranges = []
for l, i in sorted(cuts):
    a, b = words[l][i][1], spans[l][1]
    ranges.append((a, b))
    kept = words[l][:i]
    # the line text keeps the same number of words as the kept audio
    toks = texts[l].split()
    texts[l] = ' '.join(toks[:i])
    words[l] = kept
    spans[l][1] = a


def shift(t):
    d = 0.0
    for a, b in ranges:
        if t >= b:
            d += b - a
        elif t > a:
            return a - d
    return t - d


words = [[[w[0], round(shift(w[1]), 3), round(shift(w[2]), 3)] for w in L] for L in words]
spans = [[round(shift(s), 3), round(shift(e), 3)] for s, e in spans]

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{A}/paced.wav', '-f', 'f32le', '-ac', '1', '-ar', '48000', '-'],
                     capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32)
keep = np.ones(len(x), bool)
fade = int(0.02 * 48000)
for a, b in ranges:
    keep[int(a * 48000):int(b * 48000)] = False
y = x[keep].copy()
# short fades at each join so nothing clicks
pos = 0
for a, b in ranges:
    j = int(a * 48000) - pos
    pos += int(b * 48000) - int(a * 48000)
    if 0 < j < len(y) - fade:
        y[j - fade:j] *= np.linspace(1, 0, fade)
        y[j:j + fade] *= np.linspace(0, 1, fade)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', '48000', '-i', '-', '-c:a', 'pcm_s24le',
                f'{A}/paced.wav'], input=y.tobytes(), check=True)

for p in (f'{A}/words.json', f'{S}/words.json'):
    json.dump(words, open(p, 'w'))
json.dump(words, open(f'{A}/words-lin.json', 'w'))
for p in (f'{A}/paced.json', f'{S}/timeline_lines.json'):
    json.dump(spans, open(p, 'w'))
json.dump(texts, open(f'{S}/lines.json', 'w'), indent=1, ensure_ascii=False)
for l, _ in sorted(cuts):
    print(l + 1, texts[l])
print(f'cut {sum(b - a for a, b in ranges):.2f}s, paced end {spans[-1][1]:.2f}')
