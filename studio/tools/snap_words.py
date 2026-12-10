"""Refine mapped word times (tools/pace_map.py) against the paced voice itself: every phrase (split at punctuation) is
snapped to the speech onset nearest its estimate (Whisper tends to run a few tenths early around pauses), and words
inside the phrase move with it. usage: python3 tools/snap_words.py <voice.wav> <timeline_lines.json> <words.json>"""
import json, re, sys
import numpy as np, soundfile as sf
wav, tl, wp = sys.argv[1:4]
x, sr = sf.read(wav)
if x.ndim > 1: x = x.mean(1)
win = int(0.02 * sr); n = len(x) // win
db = 20 * np.log10(np.sqrt((x[:n * win].reshape(n, win) ** 2).mean(1)) + 1e-9)
sp = db > -36
on = [i * 0.02 for i in range(1, n) if sp[i] and not sp[i - 1] and sp[i:i + 3].all()]
T = json.load(open(tl)); W = json.load(open(wp))
for li, (row, (s, e)) in enumerate(zip(W, T)):
    for w in row: w[1] = min(max(w[1], s), e - 0.05)
    ph = [[0]]
    for i in range(1, len(row)):
        if re.search(r"[.,?!:…]['\"]?$", row[i - 1][0]): ph.append([i])
        else: ph[-1].append(i)
    last, prev_d = s - 1, 0.25
    for k, P in enumerate(ph):
        est = row[P[0]][1]
        cand = [o for o in on if est - 0.25 <= o <= est + 0.6 and o >= last + 0.12 and s - 0.03 <= o <= e]
        if k == 0: cand = [o for o in on if abs(o - s) < 0.12] or [s]
        d = (min(cand, key=lambda o: abs(o - (est + 0.15))) - est) if cand else prev_d
        nxt = row[ph[k + 1][0]][1] + d if k + 1 < len(ph) else e
        for i in P: row[i][1] = round(min(row[i][1] + d, e - 0.05), 3)
        last = row[P[0]][1]; prev_d = d
        for a, b in zip(P, P[1:]):  # keep order
            if row[b][1] <= row[a][1]: row[b][1] = round(row[a][1] + 0.06, 3)
json.dump(W, open(wp, 'w'))
for i, r in enumerate(W): print(i, ' '.join(f'{w[0]}@{w[1] + 0.35:.2f}' for w in r))
