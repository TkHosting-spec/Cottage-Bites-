"""BRAND FILM "You built it." score: music + UI sound design only (no narrator), 120 BPM D major groove, cut on the beat.
100 % original, generated in code (tools/audiolib.py). Master -14 LUFS.
usage: python3 tools/soundtrack_brand1.py <out.wav>
"""
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261216)
BEAT = 0.5
# keep in sync with src/brand1/BrandFilm.tsx
T = dict(a=0, b=3, c=6, d=9, e=12.5, f=15.5, g1=17.5, g2=19.5, h=22.5, h2=24.5, i=26.5, out=29.0)
DUR = T['out'] + 6.3
N = int(DUR * SR) + SR
rng = np.random.default_rng(7)


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32)
        self.send = np.zeros((N, 2), np.float32)

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or g == 0 or i < 0:
            return
        sig = np.asarray(sig, np.float32)
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    t = np.arange(n) / SR
    return A.filt(rng.standard_normal(n), 'highpass', 7000) * np.exp(-t / (0.06 if open_ else 0.012))


def snap():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    body = A.filt(rng.standard_normal(n), 'bandpass', [900, 4200])
    env = np.exp(-t / 0.045) * (1 + 0.6 * np.exp(-((t - 0.011) / 0.003) ** 2) + 0.4 * np.exp(-((t - 0.022) / 0.003) ** 2))
    return body * env


def pop(f=900):
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 1.2 * np.exp(-t / 0.012))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.035) * np.minimum(1, t / 0.001)



DRUM, MUS, SFX = Bus(), Bus(), Bus()
END = T['out']
# ---------------------------------------------------------------- the groove: 120 BPM, D major, steady from beat 2 to the end card
PROG = [('D2', ['D4', 'F#4', 'A4']), ('A1', ['C#4', 'E4', 'A4']), ('B1', ['B3', 'D4', 'F#4']), ('G1', ['B3', 'D4', 'G4'])]
nb = int(END / BEAT)
for b in range(nb):
    tb = b * BEAT
    intro = b < 2
    brk = 52 <= b < 56  # a half-bar breath before "Systemise it."
    if not intro and not brk:
        DRUM.add(A.kick(0.9), tb, 0.36)
        if b % 2 == 1:
            DRUM.add(snap(), tb, 0.16, pan=0.05, send=0.25)
        DRUM.add(hat(open_=(b % 4 == 3)), tb + BEAT / 2, 0.05 if b % 4 != 3 else 0.04, pan=0.3)
        for k in (0.25, 0.75):
            DRUM.add(hat(), tb + BEAT * k, 0.018, pan=-0.3)
    bar = b // 4
    root, ch = PROG[bar % 4]
    if b % 4 == 0 and not intro:
        MUS.add(A.bass_note(root, BEAT * 1.6, 220, 0.8), tb, 0.13)
        MUS.add(A.bass_note(root, BEAT * 0.9, 260, 0.6), tb + BEAT * 2.5, 0.1)
    if not intro:
        if b % 4 in (0, 2):
            for j, nm in enumerate(ch):
                MUS.add(A.pluck(nm, 0.7, 0.9, 0.55), tb + (0.0 if b % 4 == 0 else 0.5 * BEAT) + j * 0.006, 0.05, pan=-0.3 + 0.3 * j, send=0.3)
        if b % 4 == 3:
            for j, nm in enumerate(ch):
                MUS.add(A.pluck(nm, 0.6, 0.6, 0.6), tb + 0.75 * BEAT + j * 0.006, 0.04, pan=0.3 - 0.3 * j, send=0.3)
    if b % 4 == 0:
        MUS.add(A.supersaw_pad(ch, BEAT * 4 + 0.4, 0.3, 0.5, (600, 1800), 20 + bar), tb, 0.022, send=0.5)
# felt-piano hook every two bars from "You built it"
HOOK = [('A5', 0), ('F#5', 0.5), ('D5', 1.0), ('E5', 1.75), ('F#5', 2.5)]
t0 = T['c']
while t0 < END - 1.0:
    for nm, o in HOOK:
        if t0 + o * BEAT < END:
            MUS.add(A.felt_piano(nm, 0.5, 2.5), t0 + o * BEAT, 0.08, pan=0.15, send=0.55)
    t0 += 8 * BEAT
# the end card: the groove stops, a resolved pad + chime, then the system winds down
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4', 'A4'], DUR - END + 0.3, 0.4, 2.6, (800, 2600), 99), END, 0.05, send=0.6)
MUS.add(A.bass_note('D2', 2.6, 160, 0.8), END + 0.3, 0.12)
for i, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.5, 3.5), END + 0.3 + i * 0.12, 0.09, pan=-0.3 + 0.2 * i, send=0.7)

# ---------------------------------------------------------------- UI sound design (times follow src/brand1/BrandFilm.tsx)
def word(t, f=900, g=0.05):
    SFX.add(pop(f), t, g, send=0.3)
def tap(t):
    SFX.add(A.tick(1.8, 0.04, 0.3), t, 0.05, send=0.3)
    SFX.add(A.blip(1480, 0.35), t + 0.01, 0.03, send=0.45)
def rolling(t0, t1, n=24, g=0.02):
    for j in range(n):
        q = j / n
        SFX.add(A.tick(1.3 + 1.2 * q, 0.02, 0.08), t0 + (t1 - t0) * (q ** 0.7), g, pan=0.15)
for tb in (T['b'], T['c'], T['d'], T['e'], T['f'], T['g1'], T['g2'], T['h'], T['i']):  # scene pushes
    SFX.add(A.whoosh(0.5, 300, 2400, -0.2, 0.2) * 0.3, tb - 0.3, 0.045)
for t in (0.2, 0.75, 1.28):                       # Nobody / sees / the 5am
    word(t)
SFX.add(A.whoosh(0.35, 600, 2200) * 0.25, 1.7, 0.04)   # alarm card
tap(2.15)                                          # toggle on
word(3.12); word(3.62)
SFX.add(A.shimmer(['D7', 'F#7', 'A7'], 0.8, 0.02, 0.5), 3.55, 0.012, send=0.5)
rolling(3.8, 4.95, 30)
SFX.add(A.bell('A6', 1.2, 0.35), 4.98, 0.03, send=0.5)
for t in (6.1, 7.0):                               # built → kept
    word(t, 820)
SFX.add(A.boom(0.25, 1.4, 70, 40), 8.0, 0.06)      # earned
SFX.add(A.shimmer(['F#6', 'A6', 'D7'], 1.2, 0.02, 0.9), 8.0, 0.02, send=0.6)
word(9.05, 760)
for i, t in enumerate((9.25, 10.25, 10.75, 11.25)):  # habit notifications
    SFX.add(A.blip(1320 * (1 + 0.1 * i), 0.35), t, 0.04, pan=0.2, send=0.4)
    SFX.add(A.tick(2.2, 0.03, 0.2), t + 0.2, 0.025)
SFX.add(A.whoosh(0.45, 400, 1600, 0.4, -0.4) * 0.25, 9.8, 0.04)  # the stack takes the stage
rolling(12.8, 14.3, 36, 0.016)                     # hours roll up
SFX.add(A.bell('D6', 1.6, 0.45), 14.32, 0.045, send=0.55)
SFX.add(pop(500), 15.6, 0.06, send=0.3)            # the blue bar
for j in range(13):                                # Systemise it. typed
    SFX.add(A.tick(2.0 + 0.3 * (j % 3), 0.025, 0.15), 15.9 + j * 0.042, 0.03, pan=-0.2 + 0.03 * j)
SFX.add(A.whoosh(0.5, 2000, 600, 0.6, 0) * 0.25, 17.85, 0.045)  # the star flies in
for t in (18.55, 20.15, 20.85, 21.85):
    tap(t)
SFX.add(A.whoosh(0.55, 300, 2800, 0, 0) * 0.3, 19.05, 0.05)    # push into Habits
SFX.add(A.whoosh(0.4, 500, 1800, 0, 0) * 0.25, 21.15, 0.04)    # the sheet slides up
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 1.2, 0.02, 0.9), 21.9, 0.02, send=0.6)  # Day 1 started
word(22.7, 820)
word(24.55, 820)
SFX.add(A.boom(0.3, 1.6, 70, 40), 25.05, 0.06)     # system.
SFX.add(A.reverse_swell(0.6), 25.95, 0.03)
SFX.add(A.boom(0.35, 1.8, 66, 38), 26.55, 0.07)    # the blue bloom
SFX.add(A.shimmer(['D6', 'F#6', 'A6', 'D7'], 1.4, 0.02, 1.0), 26.55, 0.025, send=0.6)
SFX.add(A.whoosh(0.5, 2200, 400, 0, 0) * 0.3, 28.0, 0.05)  # back into the star, up into the crown
SFX.add(A.bell('D6', 3.0, 1.2), END + 0.35, 0.06, send=0.6)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 2.4, 0.05, 1.8), END + 0.35, 0.025, send=0.6)
SFX.add(A.blip(1760, 0.5), END + 5.05, 0.02, send=0.6)   # the star's last breath

room = A.make_ir(1.6, 0.6, 0.3, 0.012, 21).astype(np.float32)
GD, GM, GS = 0.6, 1.6, 2.2
mix = DRUM.x * GD + MUS.x * GM + SFX.x * GS
sends = DRUM.send * GD + MUS.send * GM + SFX.send * GS
wet = np.stack([fftconvolve(sends[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
mix = A.filt(mix + wet * 0.45, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]
f = int(0.8 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, {len(out) / SR:.2f}s')
