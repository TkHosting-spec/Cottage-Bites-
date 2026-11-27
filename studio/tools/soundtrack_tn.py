"""WIN TOMORROW TONIGHT — original score + sound design, synced to src/tonight (70 s, voice-led).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: dusk pad and a restless pulse → late-night scroll ticks → an alarm and morning clutter → stuttering 'decisions' →
rewind → a warm, steady preparation groove → a slow wind-down with soft piano → the myth struck out → a sunrise resolve.
A soft accent marks every cut. Mixed under a voiceover; mastered to −14 LUFS / −1.2 dBTP.
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261128)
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
BPM = 104
b = 60 / BPM
bar = 4 * b
MOTIF = ['F#5', 'A5', 'E5', 'D5', 'B4', 'D5', 'E5', 'A4']
PROG = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
ARP = [['D4', 'A4', 'F#4', 'A4'], ['B3', 'F#4', 'D4', 'F#4'], ['G3', 'D4', 'B3', 'D4'], ['A3', 'E4', 'C#4', 'E4']]


def groove(t0, t1, kick=True, arp=True, bass=True, vel=1.0):
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = PROG[n % 4]
        if bass:
            MUS.add(A.bass_note(ch[0], bar * 0.95, 260, 0.8), t, 0.24 * vel)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            if arp:
                MUS.add(A.pluck(ARP[n % 4][j % 4], 0.38, 0.45, 0.62), tj, 0.24 * vel, pan=((j % 4) - 1.5) * 0.28, send=0.3)
            if kick and j % 4 == 0:
                MUS.add(A.kick(0.55), tj, 0.22 * vel)
            if kick and j % 4 == 2:
                MUS.add(A.tick(2.6, 0.03, 0.05), tj, 0.07 * vel)
        t += bar
        n += 1



CUTS = [0.0, 1.0, 1.8, 2.6, 3.4, 4.2, 5.0, 5.8, 6.6, 7.4, 8.2, 9.0, 9.8, 10.6, 11.4, 12.2, 13.0, 13.8, 14.6, 15.4, 16.2, 17.0, 17.8, 19.0, 19.8, 20.6, 21.4, 22.2, 23.0, 23.8, 24.6, 25.4, 26.2, 27.0, 27.8, 28.6, 29.4, 30.0, 30.8, 31.6, 32.4, 33.2, 34.0, 34.8, 35.6, 36.4, 37.2, 38.0, 38.8, 39.6, 41.0, 41.8, 42.6, 43.4, 44.2, 45.0, 45.8, 46.6, 47.4, 48.2, 49.0, 49.8, 50.6, 51.4, 52.2, 53.0, 54.0, 54.8, 55.8, 56.6, 57.4, 58.4, 59.2, 60.0, 60.8, 61.6, 62.3, 63.0, 63.8, 64.6, 65.4, 66.2, 67.0, 67.8, 68.7]

# 0–19 · evening drifts into a late, restless night
MUS.add(A.supersaw_pad(['F#2', 'C#3', 'A3'], 9.4, 1.2, 1.0, (400, 1400), 1), 0.0, 0.10, send=0.5)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F#3'], 10.4, 0.8, 1.0, (300, 1100), 2), 9.0, 0.10, send=0.5)
t, i = 0.6, 0
while t < 16.0:
    MUS.add(A.pluck(['F#4', 'C#5', 'A4', 'C#5'][i % 4], 0.3, 0.35, 0.6), t, 0.15, pan=((i % 4) - 1.5) * 0.3, send=0.3)
    if i % 8 == 0:
        MUS.add(A.bass_note('F#1' if t < 9 else 'D1', bar * 0.95, 200, 0.7), t, 0.18)
    t += b / 2
    i += 1
for k in range(24):
    SFX.add(A.tick(1.8, 0.02, 0.2), 11.4 + k * 0.08, 0.035, pan=(k % 3 - 1) * 0.4)
SFX.add(A.bell('A5', 1.2, 0.3), 16.2, 0.12, label='alarm')
for k in range(10):
    SFX.add(A.blip(1400 if k % 2 else 1100, 0.12), 16.25 + k * 0.08, 0.1)
# 19–30 · unfinished decisions: stuttering, unresolved
MUS.add(A.supersaw_pad(['B1', 'F#2', 'D3'], 11.0, 0.6, 0.8, (250, 900), 3), 19.0, 0.11, send=0.5)
for k in range(20):
    MUS.add(A.kick(0.4), 19.2 + k * 0.52, 0.11)
for t_ in (22.2, 23.0, 23.8):
    for j in range(5):
        SFX.add(A.wood_click(0.9 + j * 0.06), t_ + 0.1 + j * 0.1, 0.07)
SFX.add(A.reverse_swell(0.6, 1600, 300) * 0.25, 29.4, 0.14, label='rewind')
# 30–41 · preparation: warm, steady groove
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 11.2, 0.6, 0.8, (700, 2600), 4), 30.0, 0.10, send=0.5)
groove(30.0, 41.0, kick=True, arp=True, bass=True, vel=1.0)
for k, t_ in enumerate((32.6, 33.6, 34.4)):
    SFX.add(A.pluck(['D5', 'F#5', 'A5'][k], 0.5, 0.9, 0.8), t_, 0.12, send=0.4, label='tick' if k == 0 else None)
# 41–53 · wind-down: soft piano, slower
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3'], 12.2, 1.4, 1.4, (400, 1400), 5), 41.0, 0.10, send=0.6)
for k, nm in enumerate(['B4', 'D5', 'G4', 'A4', 'B4', 'D5', 'E5', 'D5', 'B4', 'A4', 'G4', 'D5']):
    MUS.add(A.felt_piano(nm, 0.35, 2.4), 41.2 + k * 0.95, 0.24, send=0.6)
SFX.add(A.paper_flick(), 44.3, 0.12, label='page')
SFX.add(A.paper_flick(), 44.8, 0.1)
SFX.add(A.bell('D6', 2.0, 0.6), 51.4, 0.08, send=0.5, label='dawn')
# 53–63 · the myth, the choice
MUS.add(A.supersaw_pad(['D3', 'A3', 'E4'], 10.4, 0.8, 0.8, (600, 2000), 6), 53.0, 0.09, send=0.5)
groove(55.0, 63.0, kick=True, arp=True, bass=True, vel=0.95)
for k in range(8):
    SFX.add(A.wood_click(0.8 + k * 0.04), 57.5 + k * 0.09, 0.12, label='dominoes' if k == 0 else None)
# 63–70 · sunrise resolve
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 7.2, 0.8, 2.4, (900, 3200), 10), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'D5'], 7.0, 2.0, 2.4, 3000, 11), 63.2, 0.08, send=0.6)
for k, nm in enumerate(MOTIF):
    MUS.add(A.felt_piano(nm, 0.45, 2.6), 63.3 + k * 0.6, 0.26, send=0.6)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.2)
SFX.add(A.bell('A6', 1.6, 0.5), 65.4, 0.08, send=0.5, label='gentle alarm')
for nm, d in (('D4', 0), ('A4', 0.02), ('F#5', 0.04)):
    MUS.add(A.felt_piano(nm, 0.45, 4.0), 68.7 + d, 0.26, send=0.7)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 2.0, 0.2, 1.6), 68.7, 0.05, send=0.6, label='resolve')
# a soft accent on every cut (quieter during the wind-down)
for c in CUTS[1:]:
    soft_ = 0.5 if 41 <= c < 53 else 1.0
    SFX.add(A.whoosh(0.22, 700, 2200, -0.3, 0.3) * 0.18, c - 0.12, 0.08 * soft_)
    SFX.add(A.tick(1.3, 0.02, 0.15), c, 0.05 * soft_)

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.6, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -3.5), (9, -3), (19, -3.5), (29.8, -4), (30, -2.5), (41, -3.5), (53, -3), (59, -2), (63, -1.5), (69, -2.5), (DUR, -6)]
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
