"""AD 10: THE INVISIBLE SKILL YOU'RE MISSING, score + sound design under the voice, ~35 s.
The pile (a bookmark click per saved card, a light count-up patter, E minor) -> a flat low hum on "nothing has changed"
-> the cards fall away (a soft downward whoosh) -> a hush, the light ignites -> one rising tick per day over a growing
pulse, a darker pad under "even when you don't feel like it" -> a whoosh and a warm boom into the guide -> a strike and a
ring that closes with a chime on "start finishing" -> strings swelling as the curve compounds (C - G - Am lifting to G)
-> the crown ching on the CTA. Voice -16 LUFS, music -21.5 LUFS ducked <= -4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_ad10.py <out.wav>
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261230)
# mirrored from src/ad10/Ad9.tsx
W = json.load(open('src/ad10/words.json'))
VO_OFF = 0.4
wt = lambda l, i: W[l][i][1] + VO_OFF - 0.06  # noqa: E731
we = lambda l: W[l][-1][2] + VO_OFF  # noqa: E731
L = [wt(l, 0) for l in range(9)]
DUR = we(8) + 2.6
N = int(DUR * SR) + SR
NODES = 7
DAY_AT = [L[4] + 0.1 + i * ((we(4) - L[4] + 0.3) / NODES) for i in range(NODES)]
CARD_AT = [wt(0, 3), wt(0, 6), wt(0, 9), wt(0, 9) + 0.35, wt(0, 9) + 0.65, wt(0, 9) + 0.9]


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


MUS, SFX = Bus(), Bus()

# ---- the night bed, a low E minor pad under the pile
MUS.add(A.air(DUR, 1.5, 2.0), 0.0, 0.05)
MUS.add(A.supersaw_pad(['E3', 'B3', 'G4'], L[2] + 0.6, 1.0, 1.4, (380, 1000), 3), 0.0, 0.03, send=0.6)
for nm, tt in [('B4', 0.4), ('E5', 1.4), ('G5', 2.4), ('F#5', 3.5)]:
    MUS.add(A.felt_piano(nm, 0.42, 3.0), tt, 0.065, pan=0.15, send=0.65)

# ---- 1: a bookmark click per card, a light patter while the counter runs
for k, ta in enumerate(CARD_AT):
    SFX.add(A.whoosh(0.45, 400, 2600, 0.3 * (-1) ** k, 0) * 0.2, ta - 0.15, 0.035)
    SFX.add(A.tick(1.4, 0.05, 0.5), ta + 0.3, 0.07, pan=0.2 * (-1) ** k)
    SFX.add(A.blip(1760, 0.25), ta + 0.32, 0.012, send=0.4)
rng = np.random.default_rng(3)
for k in range(30):
    SFX.add(A.tick(2.2 + 0.3 * rng.random(), 0.02, 0.1), CARD_AT[0] + (L[1] - 0.2 - CARD_AT[0]) * (k / 30) ** 0.7, 0.018)

# ---- 2: everything dims: a flat low hum (no melody), 3: the cards fall away
MUS.add(A.rumble(L[3] - L[1] + 0.5, 0.6, 1.0, 80), L[1], 0.06)
MUS.add(A.strings(['E2', 'E3'], L[3] - L[1], 0.6, 1.0, 600, 4), L[1], 0.04, send=0.4)
SFX.add(A.whoosh(1.6, 2600, 200, 0, 0) * 0.3, L[2] + 0.2, 0.05)

# ---- 4: a hush, then the one light ignites
SFX.add(A.reverse_swell(1.0, 300, 6000) * 0.5, wt(3, 3) - 1.0, 0.03)
SFX.add(A.shimmer(['E6', 'B6', 'F#7'], 2.2, 0.05, 1.6), wt(3, 3), 0.03, send=0.7)
MUS.add(A.strings(['E3', 'B3', 'E4'], L[4] - wt(3, 3) + 0.4, 1.0, 0.8, 1300, 5), wt(3, 3) - 0.1, 0.035, send=0.6)

# ---- 5: the days: a rising tick each, a pulse under them; darker under the hard days
SCALE = ['E5', 'F#5', 'G5', 'A5', 'B5', 'D6', 'E6']
for i, ta in enumerate(DAY_AT):
    SFX.add(A.blip(A.note_hz(SCALE[i]), 0.6), ta, 0.032 + 0.003 * i, pan=-0.3 + 0.1 * i, send=0.6)
    SFX.add(A.tick(1.1, 0.04, 0.4), ta, 0.05)
    MUS.add(A.bass_note('E2', 0.45, 160, 0.5 + 0.06 * i), ta, 0.06 + 0.01 * i)
MUS.add(A.supersaw_pad(['C3', 'G3', 'E4'], we(4) - wt(4, 2) + 0.4, 0.4, 0.6, (300, 800), 21), wt(4, 2), 0.03, send=0.5)

# ---- 6: into the guide
SFX.add(A.whoosh(1.0, 300, 3200, -0.3, 0.3) * 0.35, L[5] - 0.1, 0.05)
SFX.add(A.boom(0.45, 2.4, 62, 34), L[5] + 0.5, 0.08)
SFX.add(A.shimmer(['G6', 'B6', 'E7'], 1.8, 0.02, 1.4), L[5] + 0.6, 0.02, send=0.6)
MUS.add(A.strings(['C3', 'G3', 'E4', 'B4'], L[6] - L[5] + 0.5, 0.6, 0.8, 1800, 11), L[5] + 0.4, 0.06, send=0.5)
MUS.add(A.bass_note('C2', L[6] - L[5], 150, 0.8), L[5] + 0.45, 0.11)

# ---- 7: the strike, the ring closes, the tick lands
SFX.add(A.whoosh(0.4, 1500, 4000, -0.4, 0.4) * 0.3, wt(6, 1), 0.04)
SFX.add(A.riser(0.9, 300, 1400) * 0.4, wt(6, 2) - 0.05, 0.03)
SFX.add(A.blip(1318.5, 0.8), wt(6, 3) + 0.3, 0.04, send=0.6)
SFX.add(A.shimmer(['B6', 'E7'], 1.0, 0.02, 0.8), wt(6, 3) + 0.32, 0.02, send=0.7)
MUS.add(A.strings(['G2', 'D3', 'B3', 'G4'], L[7] - L[6] + 0.4, 0.4, 0.7, 1900, 13), L[6] - 0.1, 0.065, send=0.5)
MUS.add(A.bass_note('G1', L[7] - L[6], 160, 0.8), L[6], 0.11)

# ---- 8: the curve compounds: strings swell, plucks speed up, cards land with soft chimes
MUS.add(A.strings(['A2', 'E3', 'C4', 'A4', 'E5'], L[8] - L[7] + 0.4, 1.2, 0.6, 2400, 17), L[7] - 0.1, 0.075, send=0.5)
MUS.add(A.bass_note('A1', L[8] - L[7], 170, 0.8), L[7], 0.11)
tt, gap = wt(7, 1), 0.5
while tt < L[8] - 0.3:
    MUS.add(A.pluck(['A4', 'C5', 'E5', 'G5'][int(tt * 7) % 4], 0.4, 0.6, 0.5), tt, 0.026, pan=0.25 * np.sin(tt * 3), send=0.3)
    tt += gap; gap = max(0.17, gap * 0.9)
for k in (0.38, 0.72, 0.93):
    ta = wt(7, 1) + (wt(7, 6) + 0.4 - wt(7, 1)) * k - 0.1
    SFX.add(A.blip(1567.98, 0.5), ta + 0.2, 0.025, send=0.6)
SFX.add(A.riser(we(7) - wt(7, 1), 220, 1600) * 0.35, wt(7, 1), 0.025)

# ---- 9: the crown ching, G major resolves and winds down
A.crown_ching(SFX, L[8] + 0.2)
MUS.add(A.supersaw_pad(['G3', 'D4', 'G4', 'B4'], DUR - L[8] + 0.3, 0.5, 2.2, (700, 2200), 99), L[8] - 0.2, 0.045, send=0.6)
MUS.add(A.bass_note('G1', 2.6, 140, 0.7), L[8], 0.1)
for nm, t9 in [('B4', L[8] + 0.7), ('D5', L[8] + 1.1), ('G5', L[8] + 1.5)]:
    MUS.add(A.felt_piano(nm, 0.4, 3.0), t9, 0.06, pan=0.15, send=0.7)

room = A.make_ir(2.0, 0.7, 0.35, 0.014, 23).astype(np.float32)


def render(bus):
    wet = np.stack([fftconvolve(bus.send[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(bus.x + wet * 0.45, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


Lsm = int(DUR * SR)
music = to_lufs(render(MUS), -21.5)
sfx = to_lufs(render(SFX), -26.0)
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/ad10/paced.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
v = np.frombuffer(v, np.float32)
voice = np.zeros(Lsm, np.float32)
i0 = int(VO_OFF * SR)
voice[i0:i0 + len(v)] = v[: Lsm - i0]
voice = to_lufs(np.stack([voice, voice], axis=1), -16.0)
env = np.convolve(np.abs(voice[:, 0]), np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same')
on = np.convolve((env > 10 ** (-38 / 20)).astype(np.float32), np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same')
duck = 10 ** (-4.0 * np.clip(on, 0, 1) / 20)
mix = voice + music * duck[:, None] + sfx
f = int(0.6 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
