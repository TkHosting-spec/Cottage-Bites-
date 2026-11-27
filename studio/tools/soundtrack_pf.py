"""PAY YOURSELF FIRST — original score + sound design, synced to src/payfirst (73 s, VO-ready).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a bright flash-forward (money rain) → tape-rewind → sparse, minor-key piano over a soft pulse while the
money drains away and the months come up empty → the order flips and the harmony lifts to major → a steady
groove builds with the compounding curve → riser → tagline hit → logo chime.
Mastered to −14 LUFS / −1.2 dBTP, plus a VO bed (voice band carved, −6 dB).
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
_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WARP = json.load(open(os.path.join(_ROOT, 'src/payfirst/warp.json')))
_KO = [k[0] for k in WARP['knots']]
_KN = [k[1] for k in WARP['knots']]


def W(t):
    """original 73 s animation clock -> real (voiceover-timed) clock"""
    return float(np.interp(t, _KO, _KN))


DUR = float(WARP['duration'])
N = int(DUR * SR)
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None, raw=False):
        if not raw:
            t = W(t)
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
BPM = 90
b = 60 / BPM
bar = 4 * b

MINOR = [['A1', 'E2', 'C3', 'E3'], ['F1', 'C2', 'A2', 'C3'], ['D2', 'A2', 'F3', 'A3'], ['E1', 'B1', 'G#2', 'B2']]
MAJOR = [['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C3', 'E3']]
PIANO_MIN = [['A4', 'C5', 'E5'], ['A4', 'C5', 'F5'], ['A4', 'D5', 'F5'], ['G#4', 'B4', 'E5']]
PIANO_MAJ = [['A4', 'C5', 'F5'], ['G4', 'C5', 'E5'], ['G4', 'B4', 'D5'], ['A4', 'C5', 'E5']]


def section(t0, t1, prog, piano, kick=False, arp=False, pulse=True, vel=1.0, pad_cut=(400, 1400), seed=1):
    t0, t1 = W(t0), W(t1)
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        d = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], d + 0.6, 0.5, 0.8, pad_cut, seed + n), t, 0.07 * vel, send=0.5, raw=True)
        MUS.add(A.bass_note(ch[0], d * 0.95, 200, 0.7), t, 0.2 * vel, raw=True)
        pn = piano[n % 4]
        for j, nm in enumerate(pn):
            MUS.add(A.felt_piano(nm, 0.4, 2.8), t + j * b * 0.5, 0.2 * vel, pan=(j - 1) * 0.25, send=0.6, raw=True)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            if pulse:
                MUS.add(A.tick(1.6, 0.04, 0.2), tj, 0.035 * vel, pan=0.2 if j % 2 else -0.2, raw=True)
            if kick and j % 4 == 0:
                MUS.add(A.kick(0.5), tj, 0.2 * vel, raw=True)
            if kick and j % 4 == 2:
                MUS.add(A.tick(2.6, 0.03, 0.05), tj, 0.07 * vel, raw=True)
            if arp:
                MUS.add(A.pluck([pn[0], pn[1], pn[2], pn[1]][j % 4].replace('4', '5').replace('5', '5'), 0.35, 0.4, 0.6), tj, 0.11 * vel, pan=((j % 4) - 1.5) * 0.3, send=0.35, raw=True)
        t += bar
        n += 1


def whoosh_pan(t):
    SFX.add(A.whoosh(0.9, 300, 1800, -0.6, 0.6) * 0.3, t - 0.35, 0.12, label='camera move')


# 0–2.4 · flash-forward: bright, then rewind
MUS.add(A.supersaw_pad(['C3', 'G3', 'E4', 'C5'], 1.9, 0.05, 0.4, (1200, 3600), 1), 0.0, 0.10, send=0.5)
MUS.add(A.shimmer(['C6', 'G6', 'E7'], 1.6, 0.05, 0.4), 0.0, 0.05, send=0.6, label='money rain')
for k in range(14):
    SFX.add(A.paper_flick(), 0.05 + k * 0.1 + (k % 3) * 0.02, 0.06, pan=((k % 5) - 2) * 0.3)
SFX.add(A.reverse_swell(0.8, 300, 4000), 1.45, 0.16, label='rewind')
SFX.add(A.whoosh(0.8, 2400, 200, 0.4, -0.4, shape='fall') * 0.4, 1.5, 0.14)
for k in range(10):
    SFX.add(A.tick(1.4 - k * 0.08, 0.04, 0.3), 1.55 + k * 0.07, 0.07)
SFX.add(A.boom(0.6, 2.0), 2.25, 0.18, label='reset')

# 2.4–30.4 · minor: the money drains, the months come up empty
section(2.4, 30.4, MINOR, PIANO_MIN, kick=False, pulse=True, vel=0.9, seed=10)
for i in range(30):
    SFX.add(A.blip(700 + i * 18, 0.08), 3.0 + i * 0.035, 0.03, pan=(i % 5 - 2) * 0.2)
SFX.add(A.wood_click(1.2), 5.6, 0.1, label="pill: I'll save what's left")
BUCKETS = [(9.0, 12), (10.4, 4), (11.6, 5), (12.3, 3), (13.0, 6)]
for bt, n in BUCKETS:
    SFX.add(A.whoosh(0.5, 600, 1600, 0, 0.3) * 0.2, bt, 0.08)
    for j in range(n):
        SFX.add(A.wood_click(0.9 + (j % 3) * 0.05), bt + j * 0.07 + 0.55, 0.06, pan=0.3)
SFX.add(A.boom(0.5, 2.0, 50, 30), 14.3, 0.18, label='nothing left')
SFX.add(A.blip(320, 0.4), 14.3, 0.06)
whoosh_pan(16.0)
gaps = [0, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.32, 0.3, 0.3, 0.3, 0.3]
acc = 16.4
for k, g in enumerate(gaps):
    acc += g
    SFX.add(A.tick(1.2, 0.06, 0.4), acc, 0.12, pan=-0.4 + k * 0.07, label='month $0' if k == 0 else None)
SFX.add(A.wood_click(1.1), 21.0, 0.1)
whoosh_pan(22.9)
for k in range(50):
    SFX.add(A.blip(1200 + (k * 97) % 400, 0.06), 23.4 + k * 0.11, 0.012, pan=-0.5 + (k % 9) * 0.12)
SFX.add(A.wood_click(1.2), 25.4, 0.1, label='order matters')

# 30.4–53 · the flip: major
SFX.add(A.riser(1.4, 200, 1200), 30.4, 0.08, label='flip')
SFX.add(A.whoosh(1.4, 400, 2200, 0.5, -0.5) * 0.35, 30.4, 0.12)
SFX.add(A.bell('C6', 2.4, 0.9), 31.8, 0.1, send=0.5, label='savings first')
section(30.4, 53.0, MAJOR, PIANO_MAJ, kick=False, arp=True, pulse=True, vel=0.95, pad_cut=(600, 2200), seed=30)
for k in range(48):
    SFX.add(A.blip(1300 + (k * 61) % 300, 0.06), 31.9 + k * 0.11, 0.012, pan=-0.5 + (k % 9) * 0.12)
SFX.add(A.shimmer(['E6', 'G6', 'C7'], 1.2, 0.02, 0.8), 33.8, 0.05, send=0.6, label='auto-transfer')
SFX.add(A.wood_click(1.2), 34.4, 0.09)
whoosh_pan(38.9)
for k in range(6):
    SFX.add(A.tick(1.5, 0.04, 0.3), 40.6 + k * 0.13, 0.06)
SFX.add(A.wood_click(1.0), 42.2, 0.09, label='gauge')
SFX.add(A.tick(0.8, 0.08, 0.5), 43.0, 0.08)
whoosh_pan(46.7)
NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7']
for i, nm in enumerate(NOTES):
    SFX.add(A.pluck(nm, 0.5, 0.7, 0.7), 47.4 + i * 4.4 / 12, 0.08, send=0.4, label='bars' if i == 0 else None)

# 53–65 · compounding: groove builds
section(53.0, 65.4, MAJOR, PIANO_MAJ, kick=True, arp=True, pulse=True, vel=1.1, pad_cut=(900, 3200), seed=50)
for y in (10, 20, 30):
    tt = 54 + 9.6 * ((y * 12 - 12) / 468) ** (1 / 1.15)
    SFX.add(A.bell('G6', 1.4, 0.5), tt, 0.06, send=0.5, label=f'year {y}')
SFX.add(A.riser(3.4, 160, 1400), 61.2, 0.1, label='riser')
SFX.add(A.snare_roll(2.0, 6, 22), 62.6, 0.05)
SFX.add(A.shimmer(['C6', 'E6', 'G6', 'C7'], 3.0, 0.1, 1.6), 64.0, 0.06, send=0.6, label='$1M')
for k in range(16):
    SFX.add(A.paper_flick(), 64.1 + k * 0.18, 0.05, pan=((k % 5) - 2) * 0.3)

# 65.4–73 · tagline + resolve + logo
SFX.add(A.boom(1.0, 3.0), 65.4, 0.22, label='PAY YOURSELF FIRST.')
SFX.add(A.taiko(0.8), 65.4, 0.12)
MUS.add(A.supersaw_pad(['C3', 'G3', 'E4', 'C5'], 5.0, 0.2, 2.6, (1000, 3600), 70), 65.4, 0.11, send=0.6)
MUS.add(A.strings(['C4', 'G4', 'E5'], 4.8, 0.6, 2.4, 3000, 71), 65.5, 0.07, send=0.6)
for k, nm in enumerate(['E5', 'G5', 'C6', 'E6']):
    MUS.add(A.felt_piano(nm, 0.45, 3.0), 65.5 + k * 0.45, 0.24, send=0.6)
MUS.add(A.bass_note('C1', 4.6, 160, 0.8), 65.4, 0.2)
SFX.add(A.bell('C6', 3.0, 1.2), 70.3, 0.1, send=0.6, label='logo')
SFX.add(A.shimmer(['G6', 'C7'], 2.4, 0.1, 1.8), 70.3, 0.04, send=0.6)

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -2.5), (W(2.4), -4.0), (W(30.4), -3.5), (W(53), -2.5), (W(65.4), -1.0), (W(70), -2.5), (DUR, -8)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b_ for _, b_ in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(1.2 * SR)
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
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)
for name, x in (('soundtrack-music-only.wav', mu), ('sound-effects-only.wav', sx), ('final-mix-no-voiceover.wav', master), ('vo-bed.wav', bed)):
    A.write24(os.path.join(OUT, name), x)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
print(f'master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues')
