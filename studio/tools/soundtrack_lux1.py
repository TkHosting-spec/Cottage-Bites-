"""LUXURY FILM 01 score: music + sound design only (no narrator), luxury product-film language.
One steady, slow D-minor bed at 60 BPM (low strings, warm filtered pad, sub, sparse felt piano) with a quiet watch tick on
every half beat while the machinery runs; every picture event is scored: air on each cut, a falling whoosh and a bright
metal clink + low bloom when the coin lands, a riser along the coin stacks, a glass shimmer as the light crosses the card,
the ticking stops before "Discipline", and the bed resolves to D major with a bell under the crown.
100 % original, generated in code (tools/audiolib.py). Master -14 LUFS.
usage: python3 tools/soundtrack_lux1.py <out.wav>
"""
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261208)
# keep in sync with src/luxury/LuxFilm1.tsx (seconds at 24 fps)
CUTS = [58 / 24, 117 / 24, 199 / 24, 281 / 24, 363 / 24]
COIN_LAND = (117 + 63) / 24
GLINT = (281 + 42) / 24
WORDS = 15.4
CROWN = 18.8
DUR = 23.5
N = int(DUR * SR) + SR


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32)
        self.send = np.zeros((N, 2), np.float32)

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or g == 0:
            return
        sig = np.asarray(sig, np.float32)
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


MUS, SFX = Bus(), Bus()
bar = 4.0  # 60 BPM, one chord per bar
PROG = [['D2', 'A2', 'F3', 'C4', 'E4'], ['A#1', 'F2', 'D3', 'A3', 'C4'], ['G1', 'D2', 'A#2', 'F3', 'A3'], ['A1', 'E2', 'D3', 'G3', 'A3']]
MEL = [['A4', 'F5'], ['A4', 'D5'], ['A#4', 'D5'], ['A4', 'E5']]
t, n = 0.0, 0
while t < CROWN - 0.3:
    ch = PROG[n % 4]
    dd = min(bar, CROWN - 0.3 - t)
    lift = 0.8 + 0.2 * min(1, t / 12)
    MUS.add(A.strings(ch[1:], dd + 1.4, 1.4, 1.6, 1500, 30 + n), t, 0.07 * lift, send=0.6)
    MUS.add(A.supersaw_pad(ch[2:], dd + 1.0, 1.6, 1.6, (380, 1100), 50 + n), t, 0.035 * lift, send=0.7)
    MUS.add(A.bass_note(ch[0], dd * 0.96, 110, 0.7), t, 0.16 * lift)
    for j, nm in enumerate(MEL[n % 4]):
        if t + j * 2.0 < WORDS - 0.3:
            MUS.add(A.felt_piano(nm, 0.3, 4.5), t + 0.02 + j * 2.0, 0.12, pan=-0.25 + j * 0.5, send=0.8)
    t += bar
    n += 1
# the watch: a quiet tick on every half beat while the machinery runs, stops before the words
k = 0
while k * 0.5 < WORDS - 0.5:
    MUS.add(A.tick(2.1 if k % 2 else 1.85, 0.035, 0.18), k * 0.5 + 0.25, 0.022, pan=0.3 if k % 2 else -0.3, send=0.15)
    k += 1
# the words land in near silence: a low held D minor under them
MUS.add(A.strings(['D3', 'A3', 'F4'], CROWN - WORDS + 1.2, 1.2, 1.2, 1200, 91), WORDS - 0.4, 0.06, send=0.7)
MUS.add(A.bass_note('D2', CROWN - WORDS, 90, 0.6), WORDS - 0.2, 0.12)
# the resolve: D major under the crown
MUS.add(A.strings(['D3', 'A3', 'D4', 'F#4', 'A4'], DUR - CROWN + 0.5, 0.5, 2.5, 2400, 77), CROWN - 0.15, 0.08, send=0.7)
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4', 'A4'], DUR - CROWN + 0.5, 0.8, 2.5, (700, 2600), 78), CROWN - 0.1, 0.05, send=0.7)
MUS.add(A.bass_note('D2', 4.0, 120, 0.8), CROWN + 0.05, 0.17)
for i, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.36, 4.5), CROWN + 0.6 + i * 0.36, 0.14, pan=-0.3 + i * 0.2, send=0.8)

# --- sound design, synced to the picture
for tc in CUTS:  # each fluid cut: a soft air breath
    SFX.add(A.air(1.0, 0.45, 0.5) * 0.5, tc - 0.45, 0.05, send=0.4)
for tw in (0.5, 2.8, 5.6, 9.0):  # words blurring in
    SFX.add(A.whoosh(1.0, 300, 2400, -0.2, 0.2, shape='arc') * 0.22, tw - 0.1, 0.05, send=0.5)
# the coin falls, and lands
SFX.add(A.whoosh(1.6, 2600, 500, 0.15, 0.0, shape='arc') * 0.3, COIN_LAND - 1.55, 0.05, send=0.3)


def clink(f0, dur, tau):
    """a struck platinum coin: inharmonic partials, all kept well under Nyquist"""
    tt = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0), (2.32, 0.55), (4.25, 0.3), (6.7, 0.12)]
    y = sum(a * np.sin(2 * np.pi * f0 * m * tt + m) * np.exp(-tt / (tau / (1 + 0.5 * m))) for m, a in parts if f0 * m < 16000)
    return y * np.minimum(1, tt / 0.0015)


SFX.add(clink(2150, 1.8, 0.6), COIN_LAND, 0.06, pan=0.05, send=0.55)
SFX.add(clink(2890, 1.2, 0.35), COIN_LAND + 0.002, 0.03, pan=-0.05, send=0.55)
SFX.add(A.tick(2.3, 0.03, 0.25), COIN_LAND, 0.07)
SFX.add(A.wood_click(1.8), COIN_LAND + 0.004, 0.03)
SFX.add(A.boom(0.45, 2.6, 60, 34), COIN_LAND, 0.08)
for i in range(3):  # the little settle wobble
    SFX.add(clink(2150 + 40 * i, 0.4, 0.1), COIN_LAND + 0.11 + i * 0.075, 0.02 / (i + 1), send=0.4)
# repeated, for years: a slow riser along the stacks
SFX.add(A.riser(CUTS[3] - CUTS[2] - 0.2, 160, 1300), CUTS[2] + 0.1, 0.035)
# the light crosses the card
SFX.add(A.reverse_swell(1.0, 500, 7000), GLINT - 1.0, 0.035)
SFX.add(A.shimmer(['A6', 'D7', 'E7'], 2.0, 0.05, 1.6), GLINT, 0.03, send=0.6)
# the words, then the crown
SFX.add(A.whoosh(1.2, 250, 2000, 0, 0, shape='arc') * 0.25, WORDS - 0.1, 0.05, send=0.5)
SFX.add(A.whoosh(1.2, 250, 2000, 0, 0, shape='arc') * 0.25, WORDS + 0.8, 0.04, send=0.5)
SFX.add(A.reverse_swell(1.2, 300, 5200), CROWN - 1.2, 0.045)
SFX.add(A.boom(0.6, 3.0, 58, 32), CROWN, 0.09)
SFX.add(A.bell('D6', 3.8, 1.5), CROWN + 0.15, 0.075, send=0.7)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 3.2, 0.2, 2.2), CROWN + 0.15, 0.03, send=0.7)

hall = A.make_ir(3.2, 1.2, 0.55, 0.025, 13).astype(np.float32)
mix = MUS.x + SFX.x
wet = np.stack([fftconvolve((MUS.send + SFX.send)[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
mix = A.filt(mix + wet * 0.5, 'highpass', 30, 2).astype(np.float32)[: int(DUR * SR)]
f = int(1.6 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, {len(out) / SR:.2f}s')
