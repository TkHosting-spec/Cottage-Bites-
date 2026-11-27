"""BUSY ISN'T PRODUCTIVE — original score + sound design, synced to src/busy (70 s, voice-led).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a jittery, crowded pulse full of pings and clicks → a hollow loop for 'activity without direction' → the noise
drops away and a single clear tone holds as attention narrows → a steady, confident groove while the work gets done →
a warm resolve. Soft whooshes mark scene changes. Mixed under a voiceover; mastered to −14 LUFS / −1.2 dBTP.
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261129)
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
BPM = 112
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



CUTS = [0.0, 3.0, 6.0, 9.0, 10.9, 12.8, 15.0, 17.0, 19.0, 22.2, 24.6, 27.4, 30.0, 33.2, 36.6, 38.8, 41.0, 42.8, 45.2, 47.8, 50.8, 53.0, 55.0, 57.6, 60.2, 63.0, 66.0, 68.2]

# 0–19 · constant activity: a crowded, jittery pulse
MUS.add(A.supersaw_pad(['E2', 'B2', 'G3'], 19.4, 0.8, 1.0, (400, 1500), 1), 0.0, 0.09, send=0.5)
t, i = 0.2, 0
while t < 19.0:
    MUS.add(A.pluck(['E4', 'B4', 'G4', 'D5', 'B4', 'F#4'][i % 6], 0.25, 0.3, 0.55), t, 0.14, pan=((i % 5) - 2) * 0.3, send=0.25)
    if i % 4 == 0:
        MUS.add(A.kick(0.45), t, 0.12)
    if i % 8 == 0:
        MUS.add(A.bass_note('E1', bar * 0.9, 220, 0.7), t, 0.16)
    t += b / 2
    i += 1
for k in range(40):
    SFX.add(A.blip(900 + (k * 137) % 700, 0.15), 0.6 + k * 0.45 + (k % 3) * 0.07, 0.045, pan=((k % 7) - 3) * 0.25)
for k in range(12):
    SFX.add(A.wood_click(1.0 + (k % 4) * 0.08), 12.9 + k * 0.17, 0.07)
# 19–30 · the hollow loop
MUS.add(A.supersaw_pad(['C2', 'G2', 'Eb3'], 11.2, 0.6, 0.8, (300, 1000), 2), 19.0, 0.10, send=0.5)
for k in range(21):
    MUS.add(A.pluck(['C4', 'G4', 'Eb4'][k % 3], 0.3, 0.4, 0.5), 19.2 + k * 0.52, 0.12, pan=((k % 3) - 1) * 0.3, send=0.3)
    if k % 2 == 0:
        MUS.add(A.kick(0.35), 19.2 + k * 0.52, 0.08)
# 30–41 · attention narrows: noise drops, one clear tone
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 11.0, 1.6, 1.0, (500, 2000), 3), 30.0, 0.10, send=0.6)
MUS.add(A.strings(['D4', 'A4'], 11.0, 2.0, 1.0, 2200, 4), 30.2, 0.06, send=0.6)
for k, nm in enumerate(['A4', 'D5', 'F#5', 'E5', 'D5', 'A4', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.4, 2.6), 30.4 + k * 1.3, 0.24, send=0.6)
SFX.add(A.reverse_swell(1.2, 1600, 300) * 0.2, 29.0, 0.12, label='noise drops')
SFX.add(A.shimmer(['D6', 'A6'], 1.6, 0.3, 1.2), 37.2, 0.05, send=0.6, label='one beam')
# 41–63 · the work gets done: steady, confident groove
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 12.2, 0.6, 0.8, (800, 2800), 5), 41.0, 0.09, send=0.5)
groove(41.0, 53.0, kick=True, arp=True, bass=True, vel=1.0)
SFX.add(A.wood_click(1.1), 43.1, 0.16, label='DND on')
SFX.add(A.bell('A6', 1.6, 0.5), 51.4, 0.1, send=0.5, label='done')
MUS.add(A.supersaw_pad(['B2', 'F#3', 'D4'], 10.2, 0.8, 0.8, (700, 2400), 6), 53.0, 0.09, send=0.5)
groove(53.0, 63.0, kick=True, arp=False, bass=True, vel=0.9)
SFX.add(A.whoosh(0.5, 1600, 400, 0, 0, shape='fall') * 0.25, 54.1, 0.12, label='struck out')
SFX.add(A.whoosh(0.5, 1600, 400, 0, 0, shape='fall') * 0.25, 56.6, 0.12)
# 63–70 · resolve
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 7.2, 0.8, 2.4, (900, 3200), 10), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'D5'], 7.0, 2.0, 2.4, 3000, 11), 63.2, 0.08, send=0.6)
for k, nm in enumerate(MOTIF):
    MUS.add(A.felt_piano(nm, 0.45, 2.6), 63.3 + k * 0.6, 0.26, send=0.6)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.2)
for k in range(3):
    SFX.add(A.pluck(['D5', 'F#5', 'A5'][k], 0.5, 0.9, 0.8), 66.3 + k * 0.5, 0.12, send=0.4, label='accomplished' if k == 0 else None)
for nm, d in (('D4', 0), ('A4', 0.02), ('F#5', 0.04)):
    MUS.add(A.felt_piano(nm, 0.45, 4.0), 68.4 + d, 0.26, send=0.7)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 2.0, 0.2, 1.6), 68.4, 0.05, send=0.6, label='resolve')
for c in CUTS[1:]:
    SFX.add(A.whoosh(0.6, 400, 1600, -0.3, 0.3) * 0.18, c - 0.3, 0.07)

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.6, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -3.5), (19, -3.5), (29.6, -4.5), (30.2, -3.5), (41, -2.5), (53, -3), (63, -1.5), (69, -2.5), (DUR, -6)]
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
