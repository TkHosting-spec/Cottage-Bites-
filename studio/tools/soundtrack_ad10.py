"""AD 10 v6: THE INVISIBLE SKILL YOU'RE MISSING, music + sound design only (no voice), 50.5 s.
Follows the story: a sparse, tense pulse while the pile drops and the false answers are struck out (A minor, low piano,
soft heartbeat kick), a held hush with a high shimmer over the dot field (90% → 10% → 1%, a chime as each group lights),
a lift as the steady line crosses the rough water and the skill is named, a slow build of strings under the staircases
and the drop-outs, a warm boom on the cover, a gentle steady groove (C - G - Am - F) under what's inside, one tick per
item, and a resolved C major chord with the crown ching on the CTA. Original, generated in code (tools/audiolib.py).
Master -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_ad10.py <out.wav>
"""
import os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261231)
# mirrored from src/ad10/Ad10.tsx (T)
T = dict(pile=0.3, stuck=3.6, s1out=5.0, money=5.5, motiv=7.0, know=8.5, s2out=10.2, nobody=10.6, p90=13.0, p10=15.6, p1=18.0,
         skill=20.6, name=21.6, s4out=25.0, restart=25.5, compound=28.2, s5out=31.0, quit=31.4, edge=33.4, s6out=35.2,
         cover=35.6, inside=38.6, items=[39.3, 40.6, 41.9, 43.2, 44.5], cta=46.2)
DUR = 50.5
N = int(DUR * SR) + SR
BEAT = 60 / 92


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


MUS, DRUM, SFX = Bus(), Bus(), Bus()
MUS.add(A.air(DUR, 1.5, 2.0), 0.0, 0.035)

# ---- 1-2: the problem. low piano + heartbeat pulse in A minor
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], T['s2out'] + 0.6, 1.2, 1.0, (300, 800), 1), 0.0, 0.03, send=0.6)
tt = 0.3
while tt < T['s2out']:
    DRUM.add(A.kick(0.6), tt, 0.16)
    DRUM.add(A.kick(0.5), tt + 0.22, 0.08)
    tt += 2 * BEAT
for k, (nm, at) in enumerate([('A2', 0.3), ('E3', 1.6), ('C3', 3.6), ('A2', 5.5), ('G2', 7.0), ('F2', 8.5)]):
    MUS.add(A.felt_piano(nm, 0.6, 3.2), at, 0.08, send=0.5)
for i in range(11):                                              # the pile: soft thuds
    SFX.add(A.boom(0.05, 0.3, 120 - i * 3, 60), T['pile'] + i * 0.26 + 0.5, 0.05, pan=(i % 3 - 1) * 0.3)
SFX.add(A.whoosh(0.5, 2000, 300, 0, 0) * 0.3, T['stuck'] - 0.1, 0.04)
for at in [T['money'], T['motiv'], T['know']]:
    SFX.add(A.blip(660, 0.25), at + 0.05, 0.035)
    SFX.add(A.whoosh(0.3, 3000, 900, -0.3, 0.3) * 0.3, at + 0.9, 0.04)   # the strike

# ---- 3: the dot field, a held hush
MUS.add(A.supersaw_pad(['F3', 'C4', 'A4'], T['skill'] - T['nobody'] + 0.6, 1.5, 1.0, (500, 1400), 2), T['nobody'] - 0.2, 0.03, send=0.7)
MUS.add(A.shimmer(['E6', 'A6'], T['skill'] - T['nobody'], 0.6, 0.8), T['nobody'], 0.012, send=0.6)
for nm, at in [('C5', T['p90']), ('E5', T['p10']), ('A5', T['p1'])]:
    MUS.add(A.felt_piano(nm, 0.5, 3.0), at + 0.1, 0.07, send=0.7)
SFX.add(A.shimmer(['A6', 'E7'], 1.4, 0.02, 1.0), T['p1'] + 0.3, 0.025, send=0.6)

# ---- 4: the skill is named, a lift
SFX.add(A.reverse_swell(0.9, 300, 4000) * 0.6, T['skill'] - 0.9, 0.05)
SFX.add(A.boom(0.3, 2.2, 60, 36), T['skill'], 0.09)
MUS.add(A.strings(['C3', 'G3', 'E4'], T['s4out'] - T['skill'] + 0.6, 1.2, 0.8, 1400, 3), T['skill'], 0.05, send=0.5)
MUS.add(A.bass_note('C2', T['s4out'] - T['skill'], 150, 0.8), T['skill'], 0.09)

# ---- 5-6: why it matters, a building pulse (Am - F - C - G)
PROG = [('A1', ['A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4']), ('C2', ['G3', 'C4', 'E4']), ('G1', ['G3', 'B3', 'D4'])]
tb, bar = T['restart'] - 0.1, 0
while tb < T['s6out'] - 0.2:
    root, ch = PROG[bar % 4]
    MUS.add(A.strings(ch, 4 * BEAT + 0.3, 0.3, 0.6, 1300 + bar * 120, 10 + bar), tb, 0.045, send=0.5)
    MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 170, 0.8), tb, 0.1)
    for b in range(4):
        x = tb + b * BEAT
        if x < T['s6out'] - 0.2:
            DRUM.add(A.kick(0.8), x, 0.17 if b % 2 == 0 else 0.07)
            DRUM.add(A.tick(2.0, 0.03, 0.15), x + BEAT / 2, 0.025 if tb > T['compound'] else 0.012, pan=0.3)
    tb += 4 * BEAT
    bar += 1
SFX.add(A.riser(T['s6out'] - T['edge'] - 0.2, 220, 1500) * 0.35, T['edge'], 0.035)

# ---- 7: the product, warm and steady (C - G - Am - F)
SFX.add(A.whoosh(1.0, 250, 3600, -0.3, 0.3) * 0.4, T['cover'] - 0.3, 0.05)
SFX.add(A.boom(0.4, 2.6, 62, 34), T['cover'] + 0.4, 0.08)
P2 = [('C2', ['C4', 'E4', 'G4']), ('G1', ['B3', 'D4', 'G4']), ('A1', ['C4', 'E4', 'A4']), ('F1', ['A3', 'C4', 'F4'])]
tb, bar = T['cover'] + 0.4, 0
while tb < T['cta'] - 0.2:
    root, ch = P2[bar % 4]
    for j, nm in enumerate(ch):
        MUS.add(A.felt_piano(nm, 0.45, 3.2), tb + 0.015 * j, 0.06, pan=-0.2 + 0.2 * j, send=0.55)
    MUS.add(A.supersaw_pad(ch, 4 * BEAT + 0.2, 0.3, 0.6, (800, 2000), 30 + bar), tb, 0.025, send=0.6)
    MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 170, 0.8), tb, 0.1)
    for b in range(4):
        x = tb + b * BEAT
        if x > T['inside'] and x < T['cta'] - 0.2:
            DRUM.add(A.kick(0.8), x, 0.15 if b % 2 == 0 else 0.0)
            DRUM.add(A.tick(2.0, 0.03, 0.15), x + BEAT / 2, 0.02, pan=0.3)
    tb += 4 * BEAT
    bar += 1
for k, at in enumerate(T['items']):
    SFX.add(A.tick(1.2, 0.04, 0.4), at + 0.05, 0.05)
    SFX.add(A.blip(A.note_hz(['C5', 'D5', 'E5', 'G5', 'C6'][k]), 0.35), at + 0.1, 0.035, send=0.5)

# ---- CTA: resolved C major + crown ching
A.crown_ching(SFX, T['cta'] + 0.4)
MUS.add(A.supersaw_pad(['C3', 'G3', 'C4', 'E4'], DUR - T['cta'] + 0.3, 0.5, 2.2, (700, 2200), 99), T['cta'] - 0.1, 0.05, send=0.6)
MUS.add(A.bass_note('C2', 3.0, 140, 0.7), T['cta'], 0.1)
for nm, t9 in [('E4', T['cta'] + 0.7), ('G4', T['cta'] + 1.2), ('C5', T['cta'] + 1.7)]:
    MUS.add(A.felt_piano(nm, 0.4, 3.0), t9, 0.06, pan=0.15, send=0.7)

room = A.make_ir(1.8, 0.6, 0.35, 0.012, 29).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.4, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


music = to_lufs(render([(MUS, 1.0), (DRUM, 0.8)]), -15.0)
sfx = to_lufs(render([(SFX, 1.0)]), -20.5)
mix = music + sfx
f = int(0.8 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
