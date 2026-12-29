"""AD 10 v2: THE INVISIBLE SKILL YOU'RE MISSING (wealth lens, cover-only visual), score + sound design under the voice.
Minimal, following the one camera move: a soft night bed and sparse felt piano (E minor) while the camera climbs inside the
cover's illustration, a low flat hum where the bank balance "still looks the same", a slow rise of strings as the climb nears
the summit, a hush, then an airy whoosh and a warm boom as the window opens out into the whole cover, warm strings through
the outcome lines (C - G - Am lifting to G), the crown ching on the CTA.
Voice -16 LUFS, music -21.5 LUFS ducked <= -4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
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

# ---- the climb: night bed, sparse piano, a soft wind across the mountain
MUS.add(A.air(DUR, 1.5, 2.0), 0.0, 0.06)
MUS.add(A.supersaw_pad(['E3', 'B3', 'G4'], L[4] + 0.4, 1.4, 1.2, (380, 1000), 3), 0.0, 0.03, send=0.6)
for nm, tt in [('B4', 0.5), ('E5', 1.5), ('G5', 2.6), ('F#5', 3.9), ('E5', 5.2)]:
    MUS.add(A.felt_piano(nm, 0.42, 3.0), tt, 0.065, pan=0.15, send=0.65)
SFX.add(A.whoosh(3.0, 200, 900, -0.4, 0.4) * 0.25, 0.2, 0.03)
MUS.add(A.rumble(L[4] - L[2] + 0.3, 0.6, 1.0, 80), L[2], 0.05)                       # 3-4: the behaviour gap, flat
MUS.add(A.strings(['E2', 'E3'], L[4] - L[2], 0.6, 1.0, 600, 4), L[2], 0.035, send=0.4)
MUS.add(A.strings(['C3', 'G3', 'E4'], L[5] - L[4] + 0.3, 1.6, 0.6, 1600, 5), L[4] - 0.1, 0.05, send=0.6)  # 5: compounding, nearing the summit
MUS.add(A.riser(L[5] - L[4], 200, 1100) * 0.35, L[4], 0.025)
for nm, tt in [('G4', L[4] + 0.4), ('B4', L[4] + 1.4), ('E5', L[4] + 2.6), ('D5', L[4] + 3.8), ('E5', L[4] + 5.0)]:
    MUS.add(A.felt_piano(nm, 0.45, 3.0), tt, 0.065, pan=-0.1, send=0.65)

# ---- 6: the window opens out into the whole cover
SFX.add(A.air(0.6, 0.2, 0.3) * 0.4, L[5] - 0.7, 0.03)
SFX.add(A.whoosh(1.4, 250, 3600, -0.3, 0.3) * 0.4, L[5] - 0.3, 0.05)
SFX.add(A.boom(0.45, 2.6, 62, 34), L[5] + 0.6, 0.08)
SFX.add(A.shimmer(['G6', 'B6', 'E7'], 2.0, 0.02, 1.6), L[5] + 0.7, 0.02, send=0.6)
MUS.add(A.strings(['C3', 'G3', 'E4', 'B4'], L[6] - L[5] + 0.5, 0.6, 0.8, 1800, 11), L[5] + 0.4, 0.06, send=0.5)
MUS.add(A.bass_note('C2', L[6] - L[5], 150, 0.8), L[5] + 0.45, 0.11)

# ---- 7 - 8: warm strings through the outcome, a soft pulse that settles
for k, (lt, chord, root) in enumerate([(L[6], ['G2', 'D3', 'B3', 'G4'], 'G1'), (L[7], ['A2', 'E3', 'C4', 'A4', 'E5'], 'A1')]):
    nxt = L[k + 7]
    MUS.add(A.strings(chord, nxt - lt + 0.5, 0.5, 0.7, 2000 + 300 * k, 13 + k), lt - 0.1, 0.065 + 0.01 * k, send=0.5)
    MUS.add(A.bass_note(root, nxt - lt, 160, 0.8), lt, 0.11)
    for j in range(int((nxt - lt) / 0.5)):
        MUS.add(A.pluck(chord[1 + j % (len(chord) - 1)].replace('3', '5').replace('2', '4'), 0.35, 0.7, 0.5), lt + 0.25 + j * 0.5, 0.022, pan=0.3 * ((-1) ** j), send=0.3)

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
