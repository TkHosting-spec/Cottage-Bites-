"""HABITS REEL 01 score: music + UI sound design only (no narrator), like the client's reference motion reel (9 Dec 2026):
one steady, upbeat 110 BPM groove in B minor (soft four-on-the-floor kick, snaps on 2 and 4, airy hats, sub bass, plucked
chords, a felt-piano hook) with every animation scored: a pop as the dot bounces, a burst, typing ticks, a pop per tag card,
fast ticks while numbers roll, a swipe on the strike and highlighter, card thuds, check blips, a low hit on the 1 % panel,
a whoosh as the dots converge, loader ticks and a chime on the crown. 100 % original, generated in code (tools/audiolib.py).
Master -14 LUFS.
usage: python3 tools/soundtrack_reel1.py <out.wav>
"""
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261209)
BEAT = 60 / 110
# keep in sync with src/reel/HabitsReel1.tsx
S = dict(spark=0, someday=3 * BEAT, head=9 * BEAT, f1=13 * BEAT, f2=18 * BEAT, sys=22 * BEAT, pct=28 * BEAT, mot=31 * BEAT, end=35 * BEAT)
DUR = 43 * BEAT + 0.4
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
END = S['end']
# ---------------------------------------------------------------- the groove (steady from beat 3 to the end card)
PROG = [('B1', ['B3', 'D4', 'F#4']), ('G1', ['G3', 'B3', 'D4']), ('D2', ['A3', 'D4', 'F#4']), ('A1', ['A3', 'C#4', 'E4'])]
nb = int(END / BEAT)
for b in range(nb):
    tb = b * BEAT
    intro = b < 3
    if not intro:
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
    if not intro:  # plucked chord stabs, syncopated
        if b % 4 in (0, 2):
            for j, nm in enumerate(ch):
                MUS.add(A.pluck(nm, 0.7, 0.9, 0.55), tb + (0.0 if b % 4 == 0 else 0.5 * BEAT) + j * 0.006, 0.05, pan=-0.3 + 0.3 * j, send=0.3)
        if b % 4 == 3:
            for j, nm in enumerate(ch):
                MUS.add(A.pluck(nm, 0.6, 0.6, 0.6), tb + 0.75 * BEAT + j * 0.006, 0.04, pan=0.3 - 0.3 * j, send=0.3)
    # a warm pad underneath every bar
    if b % 4 == 0:
        MUS.add(A.supersaw_pad(ch, BEAT * 4 + 0.4, 0.3, 0.5, (600, 1800), 20 + bar), tb, 0.022, send=0.5)
# felt-piano hook every two bars from the headline on
HOOK = [('F#5', 0), ('D5', 0.5), ('B4', 1.0), ('A4', 1.75), ('B4', 2.5)]
t0 = S['head']
while t0 < END - 1.0:
    for nm, o in HOOK:
        if t0 + o * BEAT < END:
            MUS.add(A.felt_piano(nm, 0.5, 2.5), t0 + o * BEAT, 0.08, pan=0.15, send=0.55)
    t0 += 8 * BEAT
# the end card: the groove stops, a resolved pad + chime
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4', 'A4'], DUR - END + 0.3, 0.4, 2.0, (800, 2600), 99), END, 0.05, send=0.6)
MUS.add(A.bass_note('D2', 2.6, 160, 0.8), END + 1.0, 0.12)
for i, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.5, 3.5), END + 1.0 + i * 0.12, 0.09, pan=-0.3 + 0.2 * i, send=0.7)

# ---------------------------------------------------------------- UI sound design
SFX.add(pop(700), 0.55, 0.1)                                   # the dot lands
SFX.add(A.whoosh(0.5, 400, 4000, -0.3, 0.3) * 0.3, 0.8, 0.06)  # it bursts
SFX.add(A.shimmer(['B6', 'F#7'], 0.9, 0.01, 0.7), 0.85, 0.02, send=0.5)
for i in range(14):                                            # typing
    SFX.add(A.tick(2.0 + (i % 3) * 0.12, 0.03, 0.4), 0.9 + i * 0.043, 0.03, pan=0.1)
SFX.add(A.whoosh(0.45, 300, 3000, 0, 0) * 0.3, S['someday'] - 0.2, 0.06)
for i in range(6):                                             # a pop per tag card
    ti = S['someday'] + 0.15 + i * BEAT * 0.5 + 0.22
    SFX.add(pop(820 + 60 * (i % 3)), ti, 0.07, pan=-0.4 if i % 2 == 0 else 0.4)
    SFX.add(A.whoosh(0.25, 500, 2500, 0, 0) * 0.2, ti - 0.2, 0.03, pan=-0.4 if i % 2 == 0 else 0.4)


def rolling(t0, t1, rate0=26, rate1=6, g=0.022):
    """fast ticks while a number rolls, slowing as it settles"""
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0)
        SFX.add(A.tick(2.2, 0.02, 0.15), t, g * (1 - 0.5 * u), pan=0.15)
        t += 1 / (rate0 + (rate1 - rate0) * u)


rolling(S['someday'] + 0.6, S['someday'] + 2.4)
SFX.add(A.whoosh(0.35, 800, 5000, -0.4, 0.4) * 0.3, S['head'] - 0.75, 0.05)  # the strike
SFX.add(A.whoosh(0.5, 300, 2600, 0, 0) * 0.3, S['head'] - 0.15, 0.05)
SFX.add(A.whoosh(0.35, 700, 4500, -0.3, 0.3) * 0.28, S['head'] + 1.15, 0.045)  # highlighter
SFX.add(A.whoosh(0.5, 300, 2600, 0, 0) * 0.3, S['f1'] - 0.15, 0.05)
for tc in (S['f1'] + 0.5, S['f1'] + 0.75, S['f2'] + 0.1, S['f2'] + 0.3):   # formula cards
    SFX.add(A.wood_click(1.3), tc + 0.12, 0.05)
    SFX.add(pop(600), tc + 0.12, 0.04)
rolling(S['f1'] + 1.2, S['f2'] - 0.1)
rolling(S['f2'] + 0.75, S['sys'] - 0.5, g=0.016)
SFX.add(A.blip(1480, 0.5), S['f2'] - 0.1, 0.05, send=0.4)
SFX.add(A.whoosh(0.6, 250, 2200, 0, 0) * 0.35, S['sys'] - 0.3, 0.06)       # the cards slide in
for i in range(5):
    SFX.add(A.wood_click(1.0 + 0.08 * i), S['sys'] + 0.25 + i * 0.14, 0.035, pan=-0.3 + 0.15 * i)
for i in range(4):                                                          # checks
    SFX.add(A.blip(1320 * (1 + 0.12 * i), 0.35), S['sys'] + 1.12 + i * 0.35, 0.04, pan=0.2, send=0.4)
SFX.add(A.boom(0.35, 1.6, 70, 40), S['pct'], 0.07)                          # the 1 % panel
SFX.add(snap(), S['pct'], 0.12, send=0.4)
SFX.add(A.whoosh(0.4, 400, 3600, 0, 0) * 0.3, S['pct'] - 0.25, 0.05)
SFX.add(A.whoosh(0.5, 300, 2600, 0, 0) * 0.3, S['mot'] - 0.15, 0.05)
SFX.add(A.air(0.9, 0.4, 0.4) * 0.4, S['mot'] + 0.7, 0.04)                   # motivation fades
SFX.add(A.whoosh(0.6, 2000, 400, 0, 0) * 0.3, S['mot'] + 0.9, 0.05)          # the dots converge
SFX.add(A.whoosh(0.35, 700, 4500, -0.3, 0.3) * 0.28, S['mot'] + 1.15, 0.045)
for i in range(8):                                                          # loader
    SFX.add(A.tick(1.7, 0.03, 0.3), END + 0.1 + i * 0.11, 0.025)
SFX.add(A.bell('D6', 3.0, 1.2), END + 1.05, 0.06, send=0.6)                 # the crown
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 2.4, 0.05, 1.8), END + 1.05, 0.025, send=0.6)
SFX.add(pop(760), END + 2.05, 0.06)                                          # CTA pill

room = A.make_ir(1.6, 0.6, 0.3, 0.012, 21).astype(np.float32)
GD, GM, GS = 0.6, 1.6, 2.2  # bus balance: groove, music, UI sound design
mix = DRUM.x * GD + MUS.x * GM + SFX.x * GS
sends = DRUM.send * GD + MUS.send * GM + SFX.send * GS
wet = np.stack([fftconvolve(sends[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
mix = A.filt(mix + wet * 0.45, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]
f = int(0.5 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, {len(out) / SR:.2f}s')
