"""WEALTH IS QUIETER THAN YOU THINK (v2, glow style) — original score + sound design, synced to src/quiet (73 s, VO-ready).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a bright flash-forward (money rain) → tape-rewind → sparse, minor-key piano over a soft pulse while the
money drains away and the months come up empty → the order flips and the harmony lifts to major → a steady
groove builds with the compounding curve → riser → tagline hit → logo chime.
Mastered to −14 LUFS / −1.2 dBTP, plus a VO bed (voice band carved, −6 dB).
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261205)
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
DUR = 73.0

def W(t):
    return t
N = int(DUR * SR)
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None, raw=False):
        if not raw:
            t = W(t)
        if label:
            CUES.append({'t': round(float(t), 3), 'label': label})
        i = int(round(t * SR))
        if i >= N or g == 0:
            return
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        if i < 0:
            sig, i = sig[-i:], 0
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send



MUS, SFX = Bus(), Bus()
BPM = 84
b = 60 / BPM
bar = 4 * b
MIN = [['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['G1', 'D2', 'A#2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
MAJ = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
PMIN = [['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5'], ['G4', 'A#4', 'D5'], ['A4', 'C#5', 'E5']]
PMAJ = [['A4', 'D5', 'F#5'], ['B4', 'D5', 'F#5'], ['G4', 'B4', 'D5'], ['A4', 'C#5', 'E5']]


def section(t0, t1, prog, piano, kick=False, pulse=True, vel=1.0, cut=(400, 1400), seed=1):
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        dd = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55, raw=True)
        MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel, raw=True)
        for j, nm in enumerate(piano[n % 4]):
            MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * 0.66, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65, raw=True)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            if pulse:
                MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2, raw=True)
            if kick and j % 4 == 0:
                MUS.add(A.kick(0.45), tj, 0.17 * vel, raw=True)
        t += bar
        n += 1


CUTS = [5.0, 20.0, 30.0, 33.6, 41.0, 52.0, 63.0]
for c in CUTS:
    SFX.add(A.whoosh(0.7, 300, 1500, -0.3, 0.3) * 0.18, c - 0.35, 0.06)

# 0–10 · display vs quiet
section(0.0, 10.0, MIN, PMIN, pulse=False, vel=0.8, seed=10)
for k in range(10):
    SFX.add(A.tick(2.4, 0.03, 0.4), 0.4 + k * 0.33 + (k % 3) * 0.05, 0.05, pan=((k % 5) - 2) * 0.3, label='flash' if k == 0 else None)
for k in range(12):
    SFX.add(A.tick(2.2, 0.03, 0.4), 3.6 + k * 0.27, 0.05, pan=((k % 5) - 2) * 0.3)

for k in range(10):
    SFX.add(A.bell('D6', 0.6, 0.15), 7.4 + k * 0.24, 0.025, pan=((k % 3) - 1) * 0.3)
# 10–30 · contrast & illusion
section(10.0, 30.0, MIN, PMIN, pulse=True, vel=0.9, seed=20)
for k in range(6):
    SFX.add(A.bell('A6', 0.5, 0.12), 13.9 + k * 0.37, 0.03, label='coins' if k == 0 else None)
SFX.add(A.riser(2.4, 200, 900), 22.0, 0.05, label='scan')
for k in range(14):
    SFX.add(A.blip(1100 + (k * 83) % 500, 0.08), 23.2 + k * 0.23, 0.02, pan=((k % 7) - 3) * 0.2)
# 30–41 · the invisible foundation
section(30.0, 41.0, MAJ, PMAJ, pulse=True, vel=0.85, cut=(600, 2000), seed=30)
SFX.add(A.boom(0.5, 2.5, 46, 28), 30.0, 0.12, label='beneath')
for k in range(9):
    SFX.add(A.wood_click(0.8 + k * 0.03), 39.3 + k * 0.25, 0.06, pan=(-1) ** k * 0.4)
# 41–52 · the shift
section(41.0, 52.0, MAJ, PMAJ, pulse=True, vel=0.95, cut=(700, 2400), seed=40)
SFX.add(A.whoosh(1.2, 400, 2400, 0.4, -0.4) * 0.3, 41.2, 0.1, label='coin flip')
SFX.add(A.bell('D6', 2.0, 0.8), 43.6, 0.08, send=0.5)
for k in range(28):
    SFX.add(A.tick(1.9, 0.02, 0.3), 44.8 + k * 0.03 + (k > 14) * 2.7, 0.03)
for k in range(8):
    SFX.add(A.wood_click(0.7), 48.6 + k * 0.55, 0.09, label='blocks' if k == 0 else None)
# 52–63 · consequences
section(52.0, 63.0, MAJ, PMAJ, kick=True, pulse=True, vel=1.05, cut=(900, 3000), seed=50)
SFX.add(A.reverse_swell(0.6, 400, 5000), 55.4, 0.08)
SFX.add(A.boom(0.5, 1.6, 70, 40), 56.6, 0.1, label='burst')
SFX.add(A.riser(3.2, 160, 1300), 59.2, 0.08, label='compound')
# 63–70 · final
SFX.add(A.boom(0.9, 3.0), 63.0, 0.18, label='final')
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 7.0, 0.8, 2.6, (900, 3400), 70), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'F#5'], 6.8, 1.6, 2.4, 3000, 71), 63.2, 0.07, send=0.6)
for k, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.2), 63.4 + k * 0.55, 0.22, send=0.65)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.18)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 3.0, 0.3, 2.0), 66.2, 0.05, send=0.6)
SFX.add(A.bell('D6', 3.0, 1.2), 70.3, 0.1, send=0.6, label='brand')
SFX.add(A.shimmer(['A6', 'D7'], 2.4, 0.1, 1.8), 70.3, 0.04, send=0.6)

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -3.0), (10, -3.5), (30, -3.0), (41, -3.5), (52, -2.5), (63, -1.5), (69.5, -2.5), (72, -4), (DUR, -12)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b_ for _, b_ in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(1.2 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
master = A.limiter(mix * g, -1.2)
lu, tp = A.lufs_integrated(master), A.true_peak_db(master)
mu, sx = music * g, sfx * g
for s_ in (mu, sx):
    s_[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
pk = max(np.max(np.abs(mu)), np.max(np.abs(sx)))
if pk > 0.89:
    mu *= 0.89 / pk
    sx *= 0.89 / pk
bed = mix * g
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)
for name, x in (('soundtrack-music-only.wav', mu), ('sound-effects-only.wav', sx), ('final-mix-no-voiceover.wav', master), ('vo-bed.wav', bed)):
    A.write24(os.path.join(OUT, name), x)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
print(f'master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues')
