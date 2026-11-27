"""THE FEAR OF BEING A BEGINNER — original score + sound design, synced to src/beginner (70 s, voice-led).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a hesitant felt-piano figure at the threshold → low, uneasy pads and heartbeat-like pulses as the doubts land →
a lonely clock while waiting → a gentle pluck pulse the moment the first step is taken → a building practice groove →
a tick per attempt, misses low and hits bright → rising strings along the learning curve → the door opens and the motif
resolves. Mixed under a voiceover; mastered to −14 LUFS / −1.2 dBTP.
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261127)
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



# 0–9 · the threshold: sparse, hesitant piano over a cool pad
MUS.add(A.supersaw_pad(['D3', 'A3', 'E4'], 9.6, 1.4, 1.0, (400, 1300), 1), 0.0, 0.09, send=0.5)
for k, (nm, tt) in enumerate([('A4', 0.4), ('D5', 1.6), ('E5', 2.4), ('A4', 4.2), ('F#4', 5.4), ('E4', 6.6)]):
    MUS.add(A.felt_piano(nm, 0.35, 2.6), tt, 0.26, send=0.6)
# 9–19 · doubt: low pad, a slow heartbeat pulse that tightens
MUS.add(A.supersaw_pad(['B1', 'F#2', 'D3'], 10.4, 0.8, 0.8, (250, 900), 2), 9.0, 0.11, send=0.5)
for k in range(14):
    tk = 9.4 + k * 0.72 - max(0, k - 6) * 0.06
    MUS.add(A.kick(0.4), tk, 0.12 + k * 0.006)
    MUS.add(A.kick(0.3), tk + 0.22, 0.07)
MUS.add(A.bass_note('B0', 10.0, 120, 0.8), 9.0, 0.16)
# 19–30 · waiting, then the first step
MUS.add(A.supersaw_pad(['G2', 'D3', 'A3'], 7.6, 0.6, 1.2, (300, 1000), 3), 19.0, 0.08, send=0.5)
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 4.0, 0.8, 0.6, (600, 2200), 4), 26.2, 0.09, send=0.5)
t, i = 26.4, 0
while t < 30.0:
    MUS.add(A.pluck(['D4', 'A4', 'F#4', 'A4'][i % 4], 0.35, 0.4, 0.6), t, 0.18, pan=((i % 4) - 1.5) * 0.3, send=0.3)
    t += b / 2
    i += 1
# 30–41 · practice montage: the groove builds
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 11.2, 0.8, 0.8, (700, 2600), 5), 30.0, 0.09, send=0.5)
groove(30.2, 41.0, kick=True, arp=True, bass=True, vel=0.95)
# 41–53 · attempts: steady and focused
MUS.add(A.supersaw_pad(['B2', 'F#3', 'D4'], 12.2, 0.8, 0.8, (700, 2400), 6), 41.0, 0.09, send=0.5)
groove(41.0, 53.0, kick=True, arp=False, bass=True, vel=0.9)
# 53–63 · the long stretch, then the rise
MUS.add(A.supersaw_pad(['D3', 'A3', 'E4'], 6.6, 1.0, 0.6, (500, 1500), 7), 53.0, 0.09, send=0.5)
MUS.add(A.strings(['D4', 'F#4', 'A4'], 4.4, 1.6, 1.0, 2400, 8), 58.8, 0.09, send=0.5)
groove(59.4, 63.0, kick=True, arp=True, bass=True, vel=1.05)
# 63–70 · the door opens: motif resolves
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 7.2, 0.8, 2.4, (900, 3200), 10), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'D5'], 7.0, 2.0, 2.4, 3000, 11), 63.2, 0.08, send=0.6)
for k, nm in enumerate(MOTIF):
    MUS.add(A.felt_piano(nm, 0.45, 2.6), 63.4 + k * 0.6, 0.27, send=0.6)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.2)
for nm, d in (('D4', 0), ('A4', 0.02), ('F#5', 0.04)):
    MUS.add(A.felt_piano(nm, 0.45, 4.0), 68.4 + d, 0.26, send=0.7)

# ------------------------------------------------------------------ SFX
SFX.add(A.whoosh(1.0, 300, 1200, -0.3, 0.3) * 0.25, 0.4, 0.12, label='door')
SFX.add(A.paper_flick(), 3.5, 0.14, label='mask up')
SFX.add(A.blip(660, 0.3), 5.7, 0.08, label='beginner tag')
SFX.add(A.whoosh(0.7, 900, 300, 0.2, -0.5, shape='fall') * 0.25, 6.9, 0.12, label='shove tag')
SFX.add(A.whoosh(0.8, 300, 1300, 0, 0) * 0.25, 8.9, 0.12)
for t_ in (12.5, 14.3, 16.5):
    SFX.add(A.wood_click(0.75), t_ + 0.1, 0.18, label='doubt')
    SFX.add(A.whoosh(0.5, 1400, 400, 0, 0, shape='fall') * 0.2, t_ - 0.3, 0.1)
for k in range(14):
    SFX.add(A.blip(520 + k * 25, 0.18), 14.4 + k * 0.08, 0.04, pan=(k % 5 - 2) * 0.35)
SFX.add(A.reverse_swell(1.2, 300, 1200) * 0.2, 16.9, 0.1, label='exit glows')
for k in range(11):
    SFX.add(A.tick(1.1, 0.03, 0.4), 19.6 + k * 0.6, 0.07)
SFX.add(A.whoosh(0.5, 1200, 300, 0, 0, shape='fall') * 0.2, 25.4, 0.12, label='meter resets')
SFX.add(A.bell('D6', 1.6, 0.5), 27.0, 0.1, send=0.5, label='first step')
for k in range(8):
    SFX.add(A.wood_click(1.0 + k * 0.03), 27.2 + k * 0.28, 0.08)
SFX.add(A.whoosh(0.8, 300, 1500, -0.4, 0.4) * 0.3, 29.9, 0.14, label='montage')
for t_, lab in ((36.6, 'MISTAKES'), (37.5, 'REPETITION'), (38.8, 'FIRST ATTEMPTS')):
    SFX.add(A.kick(0.6), t_, 0.18, label=lab)
    SFX.add(A.wood_click(0.6), t_, 0.16)
for k, t_ in enumerate((41.9, 43.1, 44.4, 45.7, 46.9, 48.1, 49.3, 50.5)):
    SFX.add(A.whoosh(0.45, 500, 1600, 0, 0) * 0.2, t_, 0.1)
    SFX.add(A.wood_click(0.7 + k * 0.08), t_ + 0.45, 0.16, label='shot' if k == 0 else None)
SFX.add(A.paper_flick(), 44.8, 0.14, label='mistake → information')
SFX.add(A.bell('A6', 1.8, 0.6), 50.95, 0.12, send=0.5, label='bullseye')
for k, t_ in enumerate((46.9, 48.1, 49.6)):
    SFX.add(A.pluck(['D5', 'F#5', 'A5'][k], 0.5, 0.9, 0.8), t_, 0.12, send=0.4)
SFX.add(A.whoosh(2.4, 300, 900, -0.4, 0.4) * 0.15, 59.4, 0.1, label='the rise')
SFX.add(A.bell('D6', 2.4, 0.8), 61.95, 0.1, send=0.5, label='capable')
SFX.add(A.reverse_swell(1.6, 300, 1600) * 0.2, 63.4, 0.12, label='door opens')
SFX.add(A.shimmer(['D6', 'F#6', 'A6'], 2.4, 0.4, 1.6), 64.8, 0.05, send=0.6, label='learning')
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 2.0, 0.2, 1.6), 68.4, 0.05, send=0.6, label='resolve')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.6, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -4), (9, -3.5), (19, -4), (26.3, -4), (26.5, -3), (30, -2.5), (41, -2.5), (53, -3), (59, -2), (63, -1.5), (69, -2.5), (DUR, -6)]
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
