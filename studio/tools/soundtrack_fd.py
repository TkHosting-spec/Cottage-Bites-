"""THE FIRST DOLLAR — original score + sound design, synced to src/firstdollar (70 s, voice-led Line Style).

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

A.reseed(20261201)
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
BPM = 96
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


# 0–9 · a quiet idea
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 9.4, 1.2, 1.0, (500, 1600), 1), 0.0, 0.10, send=0.5)
for k, nm in enumerate(['A4', 'D5', 'F#5', 'E5', 'D5', 'A4']):
    MUS.add(A.felt_piano(nm, 0.45, 2.4), 0.25 + k * 0.62, 0.30, send=0.6)
for k, nm in enumerate(MOTIF[:5]):
    MUS.add(A.felt_piano(nm, 0.4, 2.2), 6.1 + k * 0.55, 0.28, send=0.6)
# 9–19 · searching
MUS.add(A.supersaw_pad(['B2', 'F#3', 'D4'], 10.4, 0.8, 0.8, (500, 1800), 2), 9.0, 0.10, send=0.5)
groove(9.0, 19.0, kick=False, arp=True, bass=True, vel=0.85)
MUS.add(A.riser(2.0, 160, 3200) * 0.4, 17.0, 0.22)
# 19–30 · creating
MUS.add(A.supersaw_pad(['D3', 'A3', 'E4', 'F#4'], 11.2, 0.6, 0.8, (700, 2400), 3), 19.0, 0.10, send=0.5)
groove(19.0, 29.9, kick=True, arp=True, bass=True, vel=1.0)
# 30–33.6 · isn't enough: near-silence
MUS.add(A.supersaw_pad(['B2', 'D3', 'F#3'], 4.0, 0.5, 1.4, (380, 700), 4), 30.0, 0.09, send=0.6)
MUS.add(A.felt_piano('B4', 0.35, 3.0), 30.3, 0.26, send=0.7)
MUS.add(A.felt_piano('A4', 0.3, 3.0), 32.0, 0.22, send=0.7)
# 33.6–41 · reaching people
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3', 'F#4'], 7.6, 1.0, 0.8, (600, 2200), 5), 33.5, 0.10, send=0.5)
groove(33.6 + b * 2, 41.0, kick=True, arp=True, bass=True, vel=0.95)
# 41–53 · feedback → improve → worth paying for
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4', 'A4'], 12.2, 0.8, 0.8, (800, 2800), 6), 41.0, 0.10, send=0.5)
groove(41.0, 53.0, kick=True, arp=True, bass=True, vel=1.05)
MUS.add(A.strings(['D4', 'F#4', 'A4'], 5.6, 1.5, 1.2, 2600, 7), 47.4, 0.08, send=0.5)
# 53–57.6 · the overnight fantasy (minor, filtered)
MUS.add(A.supersaw_pad(['B2', 'D3', 'F#3', 'A3'], 4.8, 0.3, 0.5, (300, 1200), 8), 53.0, 0.12, send=0.5)
MUS.add(A.bass_note('B1', 4.0, 180, 0.8), 53.1, 0.22)
# 57.6–63 · the real exchange
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3', 'E4'], 5.6, 0.6, 0.6, (700, 2400), 9), 57.6, 0.10, send=0.5)
groove(57.6, 63.0, kick=False, arp=True, bass=True, vel=0.9)
# 63–70 · resolution
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 7.2, 0.8, 2.4, (900, 3200), 10), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'D5'], 7.0, 2.0, 2.4, 3000, 11), 63.2, 0.08, send=0.6)
for k, nm in enumerate(MOTIF):
    MUS.add(A.felt_piano(nm, 0.45, 2.6), 63.3 + k * 0.62, 0.30, send=0.6)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.2)
MUS.add(A.felt_piano('D4', 0.5, 4.0), 68.4, 0.3, send=0.7)
MUS.add(A.felt_piano('A4', 0.45, 4.0), 68.42, 0.26, send=0.7)
MUS.add(A.felt_piano('F#5', 0.45, 4.0), 68.44, 0.24, send=0.7)

# ------------------------------------------------------------------ SFX
for i in range(2, 14):  # floors stacking
    SFX.add(A.wood_click(0.9 + i * 0.03), i * 0.21 - 0.45 + 0.18, 0.18, pan=0.1)
SFX.add(A.paper_flick(), 3.45, 0.2)
SFX.add(A.whoosh(1.1, 1600, 90, -0.2, 0.3, shape='fall') * 0.6, 4.85, 0.32, label='tower collapses')
SFX.add(A.boom(0.4, 1.4, 80, 40, 0.3) * 0.5, 5.5, 0.26)
SFX.add(A.blip(880, 0.4), 6.0, 0.12, label='simple card')
SFX.add(A.shimmer(['A5', 'D6', 'F#6'], 1.4, 0.4, 1.0), 7.0, 0.05, send=0.6)
SFX.add(A.bell('D6', 2.4, 0.8), 7.95, 0.12, send=0.5, label='$1 ring')
SFX.add(A.whoosh(0.7, 300, 1400, -0.5, 0.5) * 0.4, 8.7, 0.18)
for t_ in (10.4, 13.6, 15.5):
    SFX.add(A.whoosh(0.6, 400, 1600, -0.3, 0.3) * 0.35, t_, 0.14)
for t_, f in ((12.0, 660), (14.4, 740), (16.3, 880)):
    SFX.add(A.blip(f, 0.4), t_, 0.12, label='problem found')
SFX.add(A.whoosh(2.0, 200, 3000, 0, 0) * 0.5, 17.0, 0.24, label='push into the window')
rng = np.random.default_rng(5)
for k in range(38):  # typing
    SFX.add(A.tick(2.0 + rng.random() * 0.4, 0.025, 0.1), 19.5 + k * 0.053 + rng.random() * 0.012, 0.07, pan=0.2)
SFX.add(A.wood_click(1.4), 21.8, 0.2, label='send')
SFX.add(A.shimmer(['E6', 'A6'], 0.9, 0.2, 0.6), 21.9, 0.05, send=0.6)
for i in range(4):
    SFX.add(A.blip(520 + i * 60, 0.3), 22.7 + i * 0.12, 0.08)
for t_, nm, lab in ((23.6, 'D5', 'design'), (25.0, 'F#5', 'resource'), (26.4, 'A5', 'content'), (27.9, 'D6', 'service')):
    SFX.add(A.pluck(nm, 0.6, 1.2, 0.8), t_, 0.18, send=0.4, label=lab)
SFX.add(A.whoosh(0.9, 900, 300, 0.3, 0, shape='fall') * 0.35, 29.2, 0.18)
SFX.add(A.whoosh(1.6, 150, 1800, 0, 0) * 0.45, 33.6, 0.22, label='pull out to the network')
for k in range(6):
    t_ = 35.0 + k * 0.55
    SFX.add(A.whoosh(0.7, 500, 2000, 0, (-1) ** k * 0.6) * 0.25, t_, 0.12)
    SFX.add(A.blip(700 + k * 70, 0.35), t_ + 0.8, 0.1, pan=(-1) ** k * 0.5)
for t_ in (41.4, 42.0, 42.6, 43.2):
    SFX.add(A.blip(600, 0.3), t_ + 0.3, 0.1, label='feedback')
for k, t_ in enumerate((44.6, 45.3, 46.0, 46.6)):
    SFX.add(A.pluck(['A5', 'B5', 'D6', 'E6'][k], 0.5, 0.9, 0.8), t_, 0.14, send=0.4)
    SFX.add(A.whoosh(0.5, 1400, 500, 0, 0, shape='fall') * 0.25, t_ + 0.35, 0.1)
for t_ in (47.7, 49.5, 51.0):
    SFX.add(A.riser(1.1, 300, 1500) * 0.3, t_, 0.12)
    SFX.add(A.bell('A6', 1.6, 0.5), t_ + 1.05, 0.08, send=0.5, label='meter full')
for k in range(40):  # jackpot counter spinning up
    tt_ = 54.6 + 2.0 * (k / 40) ** 0.7
    SFX.add(A.tick(2.3, 0.02, 0.05), tt_, 0.05)
SFX.add(A.paper_flick(), 56.7, 0.32, label='strike out "overnight"')
SFX.add(A.whoosh(0.5, 2400, 600, -0.4, 0.4, shape='fall') * 0.5, 56.65, 0.28)
SFX.add(A.whoosh(0.8, 300, 900, 0.3, 0) * 0.3, 57.1, 0.16)
SFX.add(A.whoosh(1.0, 500, 1800, -0.5, 0.6) * 0.35, 58.6, 0.16, label='product goes out')
SFX.add(A.blip(780, 0.4), 59.5, 0.1)
SFX.add(A.whoosh(1.1, 1800, 600, 0.6, 0, shape='fall') * 0.35, 60.4, 0.16, label='$1 comes back')
SFX.add(A.bell('D6', 3.0, 1.0), 61.45, 0.16, send=0.5, label='payment received')
SFX.add(A.bell('A6', 2.4, 0.8), 61.5, 0.08, send=0.5)
SFX.add(A.shimmer(['D6', 'F#6', 'A6'], 1.8, 0.2, 1.4), 61.5, 0.05, send=0.6)
SFX.add(A.whoosh(1.1, 600, 300, 0, 0, shape='fall') * 0.25, 64.9, 0.14, label='knot untangles')
for k in range(5):
    SFX.add(A.blip(500 + k * 80, 0.35), 66.6 + (4 - k) * 0.3, 0.08)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 2.0, 0.2, 1.6), 68.4, 0.05, send=0.6, label='resolve')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.6, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -4), (9, -3), (19, -2), (29.8, -2), (30.1, -7), (33.5, -5), (34, -2.5), (41, -2), (53, -1.5), (53.2, -4), (57.5, -3), (57.7, -2.5), (63, -1.5), (69, -2.5), (DUR, -6)]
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
