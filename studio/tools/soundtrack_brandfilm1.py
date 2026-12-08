"""BRAND FILM 01 score: music + sound design only (no narrator), like the client's 4 reference brand films.
One steady, cinematic D-major bed at 72 BPM (felt piano motif, warm pad, sub, soft pulse), with every on-screen event
scored: air swells as words blur in, key ticks as the search is typed, a click on search, a low bloom when the light
flares on "It's a habit.", soft glass blips on each habit check, a shimmer riser as the year fills and the 1 % curve
climbs, and a bell + shimmer on the logo resolve. 100 % original, generated in code (tools/audiolib.py). Master -14 LUFS.
usage: python3 tools/soundtrack_brandfilm1.py <out.wav>
"""
import os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261209)
DUR = 35.0
N = int(DUR * SR) + SR
T = dict(a=0, b=4.2, c=10.2, d=14.0, e=16.8, f=23.4, g=28.4, h=31.0)

class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32); self.send = np.zeros((N, 2), np.float32)
    def add(self, sig, t, g=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or g == 0: return
        sig = np.asarray(sig, np.float32)
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig; self.send[i:i + len(sig)] += sig * send

MUS, SFX = Bus(), Bus()
b = 60 / 72; bar = 4 * b
PROG = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
MOTIF = [['F#5', 'A5', 'D6'], ['F#5', 'B5', 'D6'], ['G5', 'B5', 'D6'], ['E5', 'A5', 'C#6']]
t, n = 0.0, 0
while t < T['h'] + 0.2:
    ch = PROG[n % 4]; dd = min(bar, T['h'] + 0.2 - t)
    lift = 0.75 + 0.25 * min(1, t / 14)
    MUS.add(A.supersaw_pad(ch[1:], dd + 1.0, 1.2, 1.4, (500, 1800 + 600 * min(1, t / 28)), 40 + n), t, 0.06 * lift, send=0.7)
    MUS.add(A.bass_note(ch[0], dd * 0.95, 140, 0.6), t, 0.15 * lift)
    for j, nm in enumerate(MOTIF[n % 4]):
        MUS.add(A.felt_piano(nm, 0.32, 3.5), t + j * b * 1.0 + (0.5 * b if j == 2 else 0), 0.14, pan=(j - 1) * 0.35, send=0.75)
    for j in range(8):
        tj = t + j * b / 2
        if tj < T['h']:
            MUS.add(A.tick(1.2, 0.05, 0.25), tj, 0.018 * lift, pan=0.25 if j % 2 else -0.25)
    t += bar; n += 1
# the resolve: a held D major chord under the logo
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4', 'A4'], DUR - T['h'] + 0.5, 0.6, 2.5, (900, 3200), 77), T['h'] - 0.2, 0.09, send=0.7)
MUS.add(A.bass_note('D2', 3.6, 120, 0.7), T['h'] + 0.4, 0.16)
for k, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.4, 4.0), T['h'] + 0.5 + k * 0.32, 0.17, send=0.75)

# --- sound design, synced to the picture
def swell(t0, g=0.05): SFX.add(A.whoosh(1.1, 250, 2200, -0.3, 0.3, shape='arc') * 0.25, t0 - 0.1, g, send=0.5)
for t0 in (0.5, 1.6, T['b'] + 0.3, T['c'] + 0.25, T['c'] + 1.2, T['e'] + 0.3, T['f'] + 0.2, T['g'] + 0.2, T['g'] + 1.1): swell(t0)
for t0 in (T['b'], T['c'], T['d'], T['e'], T['f'], T['g']):  # blur dissolves between scenes
    SFX.add(A.air(0.9, 0.3, 0.6) * 0.5, t0 - 0.4, 0.05, send=0.4)
q = 'how to get rich fast'
for i in range(len(q)):  # key ticks as the query types
    SFX.add(A.tick(2.0 + (i % 3) * 0.15, 0.03, 0.5), T['b'] + 1.4 + (i + 1) * 2.0 / len(q) - 0.05, 0.05, pan=0.15)
SFX.add(A.wood_click(1.4), T['b'] + 3.7, 0.08); SFX.add(A.tick(1.8, 0.05, 0.6), T['b'] + 3.72, 0.05)
SFX.add(A.whoosh(0.8, 600, 3800, 0.4, -0.4) * 0.3, T['b'] + 4.0, 0.06)
SFX.add(A.reverse_swell(1.2, 300, 5000), T['d'] - 0.9, 0.05)  # into "It's a habit."
SFX.add(A.boom(0.5, 2.5, 62, 36), T['d'] + 0.35, 0.09)
SFX.add(A.shimmer(['A6', 'D7'], 2.2, 0.1, 1.6), T['d'] + 0.4, 0.035, send=0.6)
for i in range(3):  # habit checks
    tc = T['e'] + 1.1 + i * 0.55 + 0.12
    SFX.add(A.blip(1320 * (1 + i * 0.12), 0.4), tc, 0.04, pan=-0.2 + i * 0.2, send=0.5)
    SFX.add(A.wood_click(1.6), tc, 0.04)
SFX.add(A.riser(T['f'] - 0.6 - (T['e'] + 3.6), 200, 1400), T['e'] + 3.6, 0.035)  # the year fills
SFX.add(A.riser(T['g'] - 1.0 - (T['f'] + 0.8), 160, 1600), T['f'] + 0.8, 0.04)   # the curve climbs
SFX.add(A.bell('D6', 3.5, 1.4), T['h'] + 0.9, 0.08, send=0.7)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 3.0, 0.2, 2.2), T['h'] + 0.9, 0.035, send=0.7)

hall = A.make_ir(2.8, 1.0, 0.5, 0.02, 11).astype(np.float32)
mix = MUS.x + SFX.x
wet = np.stack([fftconvolve((MUS.send + SFX.send)[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
mix = A.filt(mix + wet * 0.5, 'highpass', 30, 2).astype(np.float32)[: int(DUR * SR)]
f = int(1.5 * SR); mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, {len(out) / SR:.2f}s')
