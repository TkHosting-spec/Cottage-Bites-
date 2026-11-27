"""Measure the client's narration for YOU BECOME WHO YOU BELIEVE YOU ARE and re-time it to the film.
1) splits the narration WAV into paragraphs at its silences (Manus brief: 0.8 s between paragraphs, 2.5 s between sections),
2) writes docs/belief/para_durations.json (spoken length of each of the 117 paragraphs) for tools/doc4_shots.py,
3) after the timeline is rebuilt, places each paragraph at its timeline start → audio/belief/narration-timed.wav.
usage: python3 tools/doc4_measure.py measure <narration.wav>
       python3 tools/doc4_measure.py place <narration.wav>
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d

SR = 48000


def load(p):
    sr, x = wavfile.read(p)
    x = x.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(1)
    m = np.abs(x).max()
    if m > 2:
        x /= 32768.0 if m < 40000 else 2147483648.0
    if sr != SR:
        from scipy.signal import resample_poly
        x = resample_poly(x, SR, sr)
    return x


def segments(x, n_expected):
    e = 20 * np.log10(np.sqrt(uniform_filter1d(x ** 2, int(0.02 * SR))) + 1e-9)[::int(0.01 * SR)]
    pk = np.percentile(e, 99)
    for thr in (-45, -40, -50, -35, -55):
        act = e - pk > thr
        sil = []
        i = 0
        while i < len(act):
            if not act[i]:
                j = i
                while j < len(act) and not act[j]:
                    j += 1
                sil.append((i, j))
                i = j
            else:
                i += 1
        for gmin in (0.6, 0.55, 0.65, 0.5, 0.7):
            gaps = [(a, b) for a, b in sil if (b - a) / 100 >= gmin and a > 0 and b < len(act)]
            if len(gaps) == n_expected - 1:
                bounds = [0] + [g for ab in gaps for g in ab] + [len(act)]
                segs = []
                for k in range(0, len(bounds), 2):
                    a, b = bounds[k], bounds[k + 1]
                    w = np.where(act[a:b])[0]
                    segs.append(((a + w[0]) / 100, (a + w[-1]) / 100 + 0.05))
                return segs, thr, gmin
    raise SystemExit('could not split narration into the expected number of paragraphs — check the file')


d = json.load(open('docs/belief/script.json'))
N = sum(len(s['paras']) for s in d['sections'])
mode, wav = sys.argv[1], sys.argv[2]
x = load(wav)
segs, thr, gmin = segments(x, N)
if mode == 'measure':
    durs = [round(b - a, 3) for a, b in segs]
    json.dump(durs, open('docs/belief/para_durations.json', 'w'))
    words = [len(p.split()) for s in d['sections'] for p in s['paras']]
    wpm = sum(words) / (sum(durs) / 60)
    print(f'{N} paragraphs (threshold {thr} dB, min gap {gmin} s), speech {sum(durs) / 60:.2f} min, {wpm:.0f} wpm')
elif mode == 'place':
    T = json.load(open('src/doc4/timeline.json'))
    out = np.zeros(int((T['duration'] + 1) * SR))
    f = int(0.008 * SR)
    for (a, b), pr in zip(segs, T['paras']):
        seg = x[int(a * SR):int(b * SR)].copy()
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        i = int(pr['t0'] * SR)
        out[i:i + len(seg)] += seg[:len(out) - i]
    out = out[:int(T['duration'] * SR)]
    wavfile.write('audio/belief/narration-timed.wav', SR, (out / max(1e-9, np.abs(out).max()) * 0.89).astype(np.float32))
    print('placed', len(segs), 'paragraphs →', round(len(out) / SR, 2), 's')
