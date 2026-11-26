"""THE COMFORT TAX — original score + sound design, synced to src/comfort (70 s, voice-led).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a light felt-piano idea in D major over a soft pad → a gentle pluck pulse as the search begins → a warm groove while
AI builds the outputs → near-silence for "isn't enough" → the pulse returns as the work reaches people → a steady,
rising groove through feedback and improvement → a filtered, minor "overnight" fantasy that is struck out → a clean
exchange chime → the motif resolves on the tonic. Mixed under a voiceover; mastered to −14 LUFS / −1.2 dBTP.
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261202)
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
DUR = 70.0
N = int(DUR * SR)
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None):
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

# 0–9 · a warm, slightly too-cosy room: muted piano in C minor, lamp hum, a clock
MUS.add(A.supersaw_pad(['C3', 'G3', 'Eb4'], 9.6, 1.4, 1.2, (380, 900), 1), 0.0, 0.10, send=0.5)
for k, nm in enumerate(['G4', 'Eb5', 'D5', 'C5', 'G4', 'Ab4', 'G4']):
    MUS.add(A.felt_piano(nm, 0.4, 2.6), 0.3 + k * 1.2, 0.30, send=0.6)
MUS.add(A.rumble(9.0, 1.5, 2.0, 70) * 0.25, 0.0, 0.2)
for k in range(19):  # the clock: repetition you stop noticing
    SFX.add(A.tick(0.9, 0.04, 0.5), 0.5 + k * 1.0, 0.07, pan=-0.2)
# 9–19 · the same choices: an ostinato that never moves
OST = ['C4', 'G4', 'Eb4', 'G4']
t, i = 9.0, 0
while t < 19.0:
    MUS.add(A.pluck(OST[i % 4], 0.35, 0.5, 0.55), t, 0.22, pan=((i % 4) - 1.5) * 0.25, send=0.3)
    if i % 2 == 0:
        SFX.add(A.tick(0.9, 0.04, 0.5), t, 0.06, pan=-0.2)
    if i % 8 == 0:
        MUS.add(A.bass_note('C2', bar * 0.9, 200, 0.7), t, 0.2)
    t += b / 2
    i += 1
MUS.add(A.supersaw_pad(['C3', 'G3', 'Eb4'], 10.4, 0.8, 0.8, (380, 1000), 2), 9.0, 0.09, send=0.5)
# 19–30 · the pattern deepens: same loop, lower and heavier each lap
t, i = 19.0, 0
while t < 29.9:
    lap = (t - 19) / 11
    MUS.add(A.pluck(OST[i % 4], 0.38, 0.5, 0.5 - 0.25 * lap), t, 0.22, pan=((i % 4) - 1.5) * 0.25, send=0.3)
    if i % 4 == 0:
        MUS.add(A.kick(0.4 + 0.3 * lap), t, 0.18 + 0.08 * lap)
    if i % 8 == 0:
        MUS.add(A.bass_note('C2' if (i // 8) % 2 == 0 else 'Ab1', bar * 0.95, 180, 0.8), t, 0.22)
    t += b / 2
    i += 1
MUS.add(A.supersaw_pad(['Ab2', 'Eb3', 'C4'], 11.0, 0.6, 1.0, (300, 1300), 3), 19.0, 0.10, send=0.5)
MUS.add(A.riser(3.0, 120, 1800) * 0.35, 26.6, 0.18)
# 30–41 · the trade-off: sparse and thoughtful, then a slow rising line under "results"
MUS.add(A.supersaw_pad(['F2', 'C3', 'Ab3'], 4.8, 0.6, 1.0, (400, 1200), 4), 30.0, 0.09, send=0.5)
MUS.add(A.felt_piano('Eb5', 0.4, 2.4), 30.6, 0.28, send=0.6)
MUS.add(A.felt_piano('C5', 0.35, 2.4), 32.2, 0.24, send=0.6)
MUS.add(A.supersaw_pad(['Ab2', 'Eb3', 'C4', 'G4'], 6.4, 1.6, 0.8, (400, 2600), 5), 34.6, 0.10, send=0.5)
for k, nm in enumerate(['Ab4', 'Bb4', 'C5', 'Eb5', 'F5', 'G5']):
    MUS.add(A.felt_piano(nm, 0.35 + k * 0.03, 2.2), 35.0 + k * 0.95, 0.26, send=0.6)
# 41–53 · discipline: a steady, building pulse in Eb major
PROG = [['Eb2', 'Bb2', 'G3'], ['C2', 'G2', 'Eb3'], ['Ab1', 'Eb2', 'C3'], ['Bb1', 'F2', 'D3']]
ARP = [['Eb4', 'Bb4', 'G4', 'Bb4'], ['C4', 'G4', 'Eb4', 'G4'], ['Ab3', 'Eb4', 'C4', 'Eb4'], ['Bb3', 'F4', 'D4', 'F4']]
t, n = 41.0, 0
while t < 52.9:
    MUS.add(A.bass_note(PROG[n % 4][0], bar * 0.95, 260, 0.85), t, 0.24)
    for j in range(8):
        tj = t + j * b / 2
        if tj >= 52.9:
            break
        MUS.add(A.pluck(ARP[n % 4][j % 4], 0.38, 0.45, 0.62), tj, 0.22, pan=((j % 4) - 1.5) * 0.28, send=0.3)
        if j % 4 == 0:
            MUS.add(A.kick(0.6), tj, 0.22)
        if j % 4 == 2:
            MUS.add(A.tick(2.0, 0.03, 0.05), tj, 0.06)
    t += bar
    n += 1
MUS.add(A.supersaw_pad(['Eb3', 'Bb3', 'G4'], 12.0, 1.0, 0.8, (600, 2600), 6), 41.0, 0.10, send=0.5)
MUS.add(A.strings(['Eb4', 'G4', 'Bb4'], 4.4, 1.2, 1.2, 2600, 7), 48.6, 0.08, send=0.5)
SFX.add(A.air(3.2, 0.4, 0.6)[:, 0] * 0.5, 45.5, 0.22, label='rain')
# 53–63 · not overnight: a cluttered burst, then quiet; one clean switch
MUS.add(A.supersaw_pad(['Ab2', 'Eb3', 'C4'], 4.0, 0.3, 1.0, (500, 1400), 8), 53.0, 0.09, send=0.5)
MUS.add(A.supersaw_pad(['Eb3', 'Bb3', 'G4'], 6.8, 1.0, 0.8, (500, 2200), 9), 56.4, 0.09, send=0.5)
for k, nm in enumerate(['G4', 'Bb4', 'Eb5', 'D5']):
    MUS.add(A.felt_piano(nm, 0.38, 2.2), 56.6 + k * 1.0, 0.24, send=0.6)
# 63–70 · resolution: the motif, now in Eb major, rising with the sun
MUS.add(A.supersaw_pad(['Eb3', 'Bb3', 'Eb4', 'G4'], 7.2, 1.0, 2.4, (900, 3200), 10), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['Eb4', 'Bb4', 'Eb5'], 7.0, 2.0, 2.4, 3000, 11), 63.2, 0.08, send=0.6)
for k, nm in enumerate(['G4', 'Bb4', 'Eb5', 'D5', 'Eb5', 'G5', 'F5', 'Eb5']):
    MUS.add(A.felt_piano(nm, 0.42, 2.6), 63.3 + k * 0.62, 0.28, send=0.6)
MUS.add(A.bass_note('Eb1', 6.0, 160, 0.8), 63.0, 0.2)
for nm, d in (('Eb4', 0), ('Bb4', 0.02), ('G5', 0.04)):
    MUS.add(A.felt_piano(nm, 0.45, 4.0), 68.4 + d, 0.28, send=0.7)

# ------------------------------------------------------------------ SFX
for t_ in (3.9, 7.0, 10.7, 13.7, 16.6):  # receipt prints a charge
    for k in range(6):
        SFX.add(A.tick(1.6, 0.02, 0.2), t_ + k * 0.045, 0.08, pan=0.4)
    SFX.add(A.paper_flick(), t_ + 0.3, 0.12, pan=0.4, label='comfort tax charged')
SFX.add(A.reverse_swell(1.6, 300, 4000) * 0.3, 6.4, 0.18, label='future recedes')
for t_ in (10.0, 10.8, 11.6):
    SFX.add(A.whoosh(0.45, 500, 1800, -0.3, 0.3) * 0.3, t_, 0.14)
    SFX.add(A.wood_click(1.0), t_ + 0.4, 0.14)
for k in range(24):
    SFX.add(A.tick(1.9, 0.02, 0.1), 11.95 + k * 0.042, 0.05, pan=0.1)
for k in range(20):
    SFX.add(A.tick(1.5, 0.02, 0.1), 13.25 + k * 0.04, 0.05, pan=0.1)
SFX.add(A.whoosh(0.5, 1400, 400, shape='fall') * 0.3, 11.6, 0.14)
SFX.add(A.whoosh(0.5, 1400, 400, shape='fall') * 0.3, 14.4, 0.14)
for k in range(14):
    SFX.add(A.whoosh(0.25, 800, 2400, 0, 0) * 0.15, 14.7 + k * 0.29, 0.08)
SFX.add(A.blip(520, 0.5), 20.4, 0.1, label='2 degrees')
for k in range(6):
    SFX.add(A.whoosh(0.5, 300, 900, -0.5, 0.5) * 0.2, 22.6 + k * 0.5, 0.1 + k * 0.015)
SFX.add(A.whoosh(2.4, 150, 1600, 0, 0) * 0.4, 25.8, 0.2, label='the gap opens')
SFX.add(A.boom(0.4, 1.6, 70, 40, 0.4) * 0.5, 28.3, 0.24)
SFX.add(A.shimmer(['C6', 'G6'], 0.8, 0.05, 0.6), 30.7, 0.05, send=0.6, label='instant reward')
SFX.add(A.riser(4.6, 200, 2000) * 0.3, 35.0, 0.14)
SFX.add(A.bell('G6', 2.0, 0.6), 38.9, 0.1, send=0.5, label='progress overtakes')
for k in range(5):
    SFX.add(A.wood_click(0.8 + k * 0.06), 41.4 + k * 0.5 + 0.2, 0.16, label='step' if k == 0 else None)
for t_ in (43.6, 46.6, 48.0, 49.6, 50.6, 51.8):
    SFX.add(A.tick(1.2, 0.05, 0.6), t_, 0.1)
SFX.add(A.shimmer(['Eb6', 'Bb6'], 2.0, 0.4, 1.2), 48.9, 0.05, send=0.6, label='future you')
rng = np.random.default_rng(3)
for k in range(46):  # everything at once
    SFX.add(A.tick(1.4 + rng.random() * 0.8, 0.03, 0.3), 53.3 + rng.random() * 2.3, 0.05, pan=rng.random() * 1.6 - 0.8)
SFX.add(A.whoosh(0.7, 1800, 300, shape='fall') * 0.35, 55.5, 0.16)
for k in range(2):
    SFX.add(A.pen_scratch(0.5), 57.0 + k * 0.5, 0.2, label='circle the cost')
SFX.add(A.wood_click(0.7), 61.05, 0.3, label='switch: meaningful')
SFX.add(A.boom(0.3, 1.0, 90, 50, 0.2) * 0.4, 61.1, 0.22)
SFX.add(A.whoosh(1.0, 400, 1600, -0.3, 0.4) * 0.3, 61.8, 0.14)
for k in range(12):
    SFX.add(A.tick(1.1, 0.04, 0.5), 63.4 + k * 0.283, 0.06 + k * 0.004)
SFX.add(A.reverse_swell(2.0, 300, 6000) * 0.25, 66.6, 0.16)
SFX.add(A.shimmer(['Eb6', 'Bb6', 'Eb7'], 2.2, 0.3, 1.6), 68.2, 0.05, send=0.6, label='sun over the summit')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.6, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -4), (9, -3), (19, -2.5), (29.8, -1.5), (30.1, -6), (34.5, -4), (41, -2), (53, -1.5), (53.2, -3.5), (56.3, -5), (60.8, -4), (63, -1.5), (69, -2.5), (DUR, -6)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b_ for _, b_ in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(0.6 * SR)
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
for c in range(2):  # VO-ready bed: carve the voice band, 6 dB down
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)
for name, x in (('soundtrack-music-only.wav', mu), ('sound-effects-only.wav', sx), ('final-mix-no-voiceover.wav', master), ('vo-bed.wav', bed)):
    A.write24(os.path.join(OUT, name), x)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
print(f'master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues')
