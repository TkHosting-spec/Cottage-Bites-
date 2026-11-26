"""YOUR ENVIRONMENT IS TRAINING YOU — original score + sound design, synced to src/envtrain (70 s, voice-led).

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

A.reseed(20261203)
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
BPM = 92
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


# 0–9 · the house hums: soft pad, a curious piano figure
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], 9.6, 1.2, 1.0, (450, 1500), 1), 0.0, 0.10, send=0.5)
for k, nm in enumerate(['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5']):
    MUS.add(A.felt_piano(nm, 0.4, 2.4), 0.3 + k * 1.15, 0.28, send=0.6)
for k in range(18):
    SFX.add(A.blip(1200 + (k % 3) * 160, 0.25), 5.6 + k * 0.17 + (k % 2) * 0.05, 0.035, pan=(k % 5 - 2) * 0.3)
# 9–19 · pings and pulls: a nervous pluck pulse
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3'], 10.4, 0.8, 0.8, (450, 1600), 2), 9.0, 0.09, send=0.5)
t, i = 9.0, 0
while t < 19.0:
    MUS.add(A.pluck(['A3', 'E4', 'C4', 'E4'][i % 4], 0.35, 0.4, 0.6), t, 0.2, pan=((i % 4) - 1.5) * 0.3, send=0.25)
    if i % 8 == 0:
        MUS.add(A.bass_note('A1' if (i // 8) % 2 == 0 else 'F1', bar * 0.95, 220, 0.7), t, 0.2)
    t += b / 2
    i += 1
# 19–30 · repetition, then strain
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], 6.4, 0.6, 0.6, (500, 1700), 3), 19.0, 0.09, send=0.5)
groove(19.0, 25.4, kick=True, arp=True, bass=True, vel=0.9)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3'], 4.6, 0.4, 0.8, (300, 900), 4), 25.4, 0.11, send=0.5)
MUS.add(A.bass_note('D1', 4.4, 150, 0.8), 25.4, 0.22)
# 30–41 · the redesign: a clean, curious build
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3', 'E4'], 11.2, 1.0, 0.8, (600, 2400), 5), 30.0, 0.10, send=0.5)
groove(32.6, 41.0, kick=False, arp=True, bass=True, vel=0.95)
# 41–53 · the prepared workspace: steady and warm
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 12.2, 0.8, 0.8, (800, 2800), 6), 41.0, 0.10, send=0.5)
groove(41.0, 53.0, kick=True, arp=True, bass=True, vel=1.0)
# 53–63 · consistency: the full groove, lifted
MUS.add(A.strings(['D4', 'F#4', 'A4'], 10.0, 1.5, 1.2, 2600, 7), 53.0, 0.08, send=0.5)
groove(53.0, 63.0, kick=True, arp=True, bass=True, vel=1.05)
# 63–70 · growth: the motif blooms
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 7.2, 0.8, 2.4, (900, 3200), 10), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'D5'], 7.0, 2.0, 2.4, 3000, 11), 63.2, 0.08, send=0.6)
for k, nm in enumerate(MOTIF):
    MUS.add(A.felt_piano(nm, 0.45, 2.6), 63.3 + k * 0.62, 0.28, send=0.6)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.2)
for nm, d in (('D4', 0), ('A4', 0.02), ('F#5', 0.04)):
    MUS.add(A.felt_piano(nm, 0.45, 4.0), 68.4 + d, 0.26, send=0.7)

# ------------------------------------------------------------------ SFX
SFX.add(A.whoosh(0.8, 300, 1500, -0.3, 0.3) * 0.3, 2.6, 0.14, label='pulls appear')
for t_, f in ((9.6, 880), (9.8, 980), (10.2, 1100), (10.6, 980)):
    SFX.add(A.blip(f, 0.3), t_, 0.1, label='phone' if t_ == 9.6 else None)
SFX.add(A.whoosh(0.6, 400, 1600, 0.3, -0.3) * 0.3, 11.5, 0.14)
SFX.add(A.paper_flick(), 12.1, 0.14, label='snack jar')
SFX.add(A.whoosh(0.6, 400, 1600, -0.3, 0.3) * 0.3, 13.9, 0.14)
for k in range(4):
    SFX.add(A.blip(1100 + k * 90, 0.3), 14.3 + k * 0.35, 0.1, pan=(k % 2) * 0.6 - 0.3, label='pings' if k == 0 else None)
for k in range(3):
    SFX.add(A.tick(1.6, 0.03, 0.3), 16.8 + k * 0.33, 0.1)
SFX.add(A.whoosh(0.9, 300, 1200, 0, 0) * 0.3, 18.9, 0.14)
for k in range(10):
    SFX.add(A.tick(0.9, 0.04, 0.5), 19.8 + k * 0.55, 0.05 + k * 0.004)
SFX.add(A.whoosh(0.8, 400, 1500, -0.4, 0.4) * 0.3, 25.3, 0.14, label='to the hill')
SFX.add(A.riser(3.0, 500, 160) if False else A.reverse_swell(3.0, 200, 1500) * 0.25, 26.4, 0.14)
SFX.add(A.blip(330, 0.6), 29.3, 0.12, label='willpower low')
SFX.add(A.shimmer(['A5', 'E6'], 1.0, 0.3, 0.7), 32.5, 0.05, send=0.6, label='blueprint')
for k, t_ in enumerate((35.0, 35.6, 36.2, 36.8)):
    SFX.add(A.whoosh(0.6, 500, 1800, -0.3, 0.3) * 0.25, t_, 0.12)
    SFX.add(A.wood_click(1.1 + k * 0.05), t_ + 0.75, 0.16, label='easier' if k == 0 else None)
for k, t_ in enumerate((38.0, 38.6, 39.2)):
    SFX.add(A.whoosh(0.6, 1600, 500, 0.3, -0.3, shape='fall') * 0.25, t_, 0.12)
    SFX.add(A.wood_click(0.7 - k * 0.04), t_ + 0.75, 0.18, label='harder' if k == 0 else None)
for k in range(9):
    SFX.add(A.whoosh(0.4, 900, 300, 0, (-1) ** k * 0.6, shape='fall') * 0.18, 41.6 + k * 0.12, 0.1)
SFX.add(A.wood_click(1.2), 42.95, 0.18, label='laptop')
SFX.add(A.wood_click(1.0), 43.25, 0.16)
for k, t_ in enumerate((44.6, 45.1, 45.6, 46.1, 46.6)):
    SFX.add(A.pluck(['D5', 'E5', 'F#5', 'A5', 'D6'][k], 0.5, 0.9, 0.8), t_, 0.13, send=0.4, label='tool' if k == 0 else None)
for k in range(5):
    SFX.add(A.blip(1150, 0.25), 47.8 + k * 0.25, 0.08)
    SFX.add(A.whoosh(0.35, 1800, 600, 0, 0.7, shape='fall') * 0.2, 49.0 + k * 0.22, 0.1)
SFX.add(A.wood_click(0.8), 50.3, 0.2, label='phone face-down')
SFX.add(A.bell('A6', 2.0, 0.6), 50.6, 0.1, send=0.5, label='what matters')
SFX.add(A.whoosh(0.8, 300, 1400, -0.5, 0.5) * 0.3, 53.0, 0.14, label='before / after')
SFX.add(A.riser(2.2, 1200, 300) if False else A.whoosh(2.2, 1400, 400, 0, 0, shape='fall') * 0.2, 53.9, 0.12)
for k in range(14):
    SFX.add(A.blip(700 + k * 30, 0.2), 56.4 + k * 0.143, 0.06)
SFX.add(A.blip(980, 0.3), 57.5, 0.1, label='group chat')
SFX.add(A.blip(1180, 0.3), 58.1, 0.1)
SFX.add(A.whoosh(2.4, 300, 900, -0.4, 0.4) * 0.2, 59.0, 0.1)
SFX.add(A.bell('D6', 2.4, 0.8), 62.2, 0.1, send=0.5)
SFX.add(A.shimmer(['D6', 'F#6', 'A6'], 2.4, 0.4, 1.6), 65.8, 0.05, send=0.6, label='the room opens')
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 2.0, 0.2, 1.6), 68.4, 0.05, send=0.6, label='resolve')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.6, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -4), (9, -3), (19, -2.5), (25.3, -2.5), (25.5, -5), (29.8, -4.5), (30.1, -4), (41, -2), (53, -1.5), (63, -1.5), (69, -2.5), (DUR, -6)]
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
