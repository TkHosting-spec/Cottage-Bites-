"""Map word times measured on the RAW Manus read (e.g. a Whisper transcript) onto the paced voice made by
tools/looking2_pace.py, by replaying exactly the same cuts (pause compression, crossfades, line gaps, atempo).
usage: python3 tools/pace_map.py <raw.mp3> <raw_lines.json> <atempo> <gaps.json> <raw_words.json> <lines.json> <out_words.json>
raw_words.json: [[word, start, end], ...] in raw time. out_words.json: per line [[word, start, end], ...] in paced time,
using the script's own words (lines.json) matched in order to the transcript."""
import json, re, subprocess, sys
import numpy as np
RAW, LINES, TEMPO, GAPS, RW, LT, OUT = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], sys.argv[5], sys.argv[6], sys.argv[7]
SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', RAW, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
L = json.load(open(LINES)); GAP = {i + 1: v for i, v in enumerate(json.load(open(GAPS)))}
win = int(0.01 * SR)
env = np.sqrt(np.convolve(x * x, np.ones(win) / win, 'same')); speech = 20 * np.log10(env + 1e-9) > -38
def segments(a, b):
    s = speech[a:b].astype(np.int8); d = np.diff(np.concatenate([[0], s, [0]]))
    st, en = np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]; out = []
    for u, v in zip(st, en):
        r = [a + u, a + v]
        if out and r[0] - out[-1][1] < 0.12 * SR: out[-1][1] = r[1]
        else: out.append(r)
    return [r for r in out if r[1] - r[0] > 0.04 * SR]
F = int(0.012 * SR); pad = int(0.03 * SR)
kept = []  # (raw_start, raw_end, out_start) in samples, before atempo
pos = 0
for li, (s, e) in enumerate(L):
    a, b = int(s * SR), min(len(x), int(e * SR)); segs = segments(a, b)
    a0, b0 = max(a, segs[0][0] - pad), min(b, segs[-1][1] + pad)
    pieces = []; cur = a0
    for k in range(len(segs) - 1):
        g0, g1 = segs[k][1] + pad, segs[k + 1][0] - pad; gl = (g1 - g0) / SR
        if gl > 0.42:
            kn = int((0.42 + (gl - 0.42) * 0.33) * SR); pieces.append((cur, g0 + kn // 2)); cur = g1 - (kn - kn // 2)
    pieces.append((cur, b0))
    for j, (p0, p1) in enumerate(pieces):
        if j and (p1 - p0) > F and (pieces[j - 1][1] - pieces[j - 1][0]) > F: pos -= F
        kept.append((p0, p1, pos)); pos += p1 - p0
    if li + 1 < len(L): pos += int(GAP[li + 1] * SR)
def m(t):
    s = t * SR; best = None
    for p0, p1, o in kept:
        if p0 <= s <= p1: return (o + s - p0) / SR / TEMPO
        if s < p0: return o / SR / TEMPO if best is None else best
        best = (o + p1 - p0) / SR / TEMPO
    return best
RWd = json.load(open(RW)); LTd = json.load(open(LT))
norm = lambda w: re.sub(r"[^a-z0-9]", '', w.lower().replace('300', 'threehundred'))
out = []; k = 0
for line in LTd:
    words = line.split(); row = []
    for w in words:
        nw = norm(w)
        if nw in ('three',) and k < len(RWd) and norm(RWd[k][0]) == 'threehundred':  # "three hundred" heard as "300"
            row.append([w, round(m(RWd[k][1]), 3), round(m(RWd[k][1] + (RWd[k][2] - RWd[k][1]) / 2), 3)]); continue
        if nw == 'hundred' and k < len(RWd) and norm(RWd[k][0]) == 'threehundred':
            mid = RWd[k][1] + (RWd[k][2] - RWd[k][1]) / 2; row.append([w, round(m(mid), 3), round(m(RWd[k][2]), 3)]); k += 1; continue
        # find this word among the next few transcript words
        j = next((j for j in range(k, min(k + 4, len(RWd))) if norm(RWd[j][0]) == nw or (nw.startswith(norm(RWd[j][0])) and len(norm(RWd[j][0])) > 2) or (norm(RWd[j][0]).startswith(nw) and len(nw) > 2)), None)
        if j is None:
            print('unmatched', w, 'near', RWd[k][0] if k < len(RWd) else None); j = k
        row.append([w, round(m(RWd[j][1]), 3), round(m(RWd[j][2]), 3)]); k = j + 1
    out.append(row)
json.dump(out, open(OUT, 'w'))
print('mapped', sum(len(r) for r in out), 'words')
