"""THE PRICE OF LOOKING SUCCESSFUL v2: human pacing for the conversational Algenib read.
Keeps the breaths and the shape of every pause (no hard tightening): pauses inside a line are softly compressed
(above 0.42 s only a third of the extra length is kept), lines join with gaps chosen per moment (longer where the
story breathes), then ONE uniform pitch-preserving atempo (house rule: never above 1.15).
usage: python3 tools/looking2_pace.py <raw.mp3> <raw_lines.json> <atempo> <out.wav> <out_lines.json> [gaps.json]"""
import json
import subprocess
import sys

import numpy as np
import soundfile as sf

RAW, LINES, TEMPO, OUT, OUTL = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5]
assert TEMPO <= 1.15
SR = 48000
x = subprocess.run(['ffmpeg', '-v', 'error', '-i', RAW, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(x, np.float32).copy()
L = json.load(open(LINES))
# gap AFTER each line (s, before atempo): longer where the story breathes
GAP = {1: 0.42, 2: 0.36, 3: 0.5, 4: 0.36, 5: 0.4, 6: 0.42, 7: 1.75, 8: 0.42, 9: 1.15, 10: 0.6, 11: 0.95}
if len(sys.argv) > 6:  # optional per-video gaps: a JSON list, gap after line 1, 2, ...
    GAP = {i + 1: v for i, v in enumerate(json.load(open(sys.argv[6])))}
win = int(0.01 * SR)
env = np.sqrt(np.convolve(x * x, np.ones(win) / win, 'same'))
db = 20 * np.log10(env + 1e-9)
speech = db > -38


def segments(a, b):
    """speech runs inside [a, b) samples, merging gaps < 0.12 s"""
    s = speech[a:b].astype(np.int8)
    d = np.diff(np.concatenate([[0], s, [0]]))
    st, en = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]
    runs = [[a + u, a + v] for u, v in zip(st, en)]
    out = []
    for r in runs:
        if out and r[0] - out[-1][1] < 0.12 * SR:
            out[-1][1] = r[1]
        else:
            out.append(r)
    return [r for r in out if r[1] - r[0] > 0.04 * SR]


def xfade_cat(parts, f=int(0.012 * SR)):
    y = parts[0]
    for p in parts[1:]:
        if len(y) > f and len(p) > f:
            r = np.linspace(0, 1, f, dtype=np.float32)
            y = np.concatenate([y[:-f], y[-f:] * (1 - r) + p[:f] * r, p[f:]])
        else:
            y = np.concatenate([y, p])
    return y


out = []
times = []
pos = 0
pad = int(0.03 * SR)
for li, (s, e) in enumerate(L):
    a, b = int(s * SR), min(len(x), int(e * SR))
    segs = segments(a, b)
    a0, b0 = max(a, segs[0][0] - pad), min(b, segs[-1][1] + pad)
    pieces = []
    cur = a0
    for k in range(len(segs) - 1):
        g0, g1 = segs[k][1] + pad, segs[k + 1][0] - pad
        gl = (g1 - g0) / SR
        if gl > 0.42:
            keep = 0.42 + (gl - 0.42) * 0.33
            kn = int(keep * SR)
            pieces.append(x[cur:g0 + kn // 2])
            cur = g1 - (kn - kn // 2)
    pieces.append(x[cur:b0])
    y = xfade_cat(pieces)
    times.append([pos / SR, (pos + len(y)) / SR])
    out.append(y)
    pos += len(y)
    if li + 1 < len(L):
        g = int(GAP[li + 1] * SR)
        out.append(np.zeros(g, np.float32))
        pos += g
y = np.concatenate(out)
tmp = OUT + '.tmp.wav'
sf.write(tmp, y, SR, subtype='FLOAT')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'atempo={TEMPO}', '-ar', str(SR), '-ac', '1', '-c:a', 'pcm_s24le', OUT], check=True)
import os
os.remove(tmp)
times = [[round(a / TEMPO, 3), round(b / TEMPO, 3)] for a, b in times]
json.dump(times, open(OUTL, 'w'))
print('duration', round(len(y) / SR / TEMPO, 2), 'lines', times)
