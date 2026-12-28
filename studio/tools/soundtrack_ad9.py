"""AD 9: CONFIDENCE ACCELERATOR, score + sound design under the voice, ~31.5 s.
The doubt (D minor, near silence, a soft night air bed, quiet key ticks while the message is typed and a reversed
backspace patter as it is deleted) -> a hush -> the light ignites (shimmer) and climbs: one rising chime per step
(D Dorian, a step up each time) over a growing pulse -> an airy whoosh and a warm boom into the guide -> warm strings
building through the three outcomes (Bb - F - C - Dm lifting to F major) -> the crown ching on the CTA, the pad winds down.
Voice -16 LUFS, music bed -21.5 LUFS ducked at most -4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP. Original, generated in code.
usage: python3 tools/soundtrack_ad9.py <out.wav>
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261229)
# mirrored from src/ad9/Ad9.tsx
W = json.load(open('src/ad9/words.json'))
VO_OFF = 0.4
wt = lambda l, i: W[l][i][1] + VO_OFF - 0.06  # noqa: E731
we = lambda l: W[l][-1][2] + VO_OFF  # noqa: E731
L = [wt(l, 0) for l in range(9)]
DUR = we(8) + 2.6
N = int(DUR * SR) + SR
NS = 6
STEP_AT = [L[3] + 0.15 + i * ((we(3) - L[3] + 0.2) / NS) for i in range(NS)]
PRESS = wt(5, 1) + 0.15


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

# ---- the night: a soft air bed under the whole piece, a low drone for the doubt
MUS.add(A.air(DUR, 1.5, 2.0), 0.0, 0.05)
MUS.add(A.supersaw_pad(['D3', 'A3', 'F4'], L[2] + 0.5, 1.4, 1.2, (350, 900), 3), 0.0, 0.03, send=0.6)
MUS.add(A.rumble(L[2] + 0.4, 1.0, 1.0, 70), 0.0, 0.04)
for nm, tt in [('A4', 0.5), ('D5', 1.3), ('F5', 2.1), ('E5', 3.7), ('D5', 4.5)]:
    MUS.add(A.felt_piano(nm, 0.45, 3.0), tt, 0.07, pan=0.15, send=0.65)

# ---- 1: quiet key ticks while the message is typed; 2: a quicker, softer patter as it is deleted
rng = np.random.default_rng(7)
t0, t1 = L[0] + 0.25, we(0) - 0.1
for k in range(42):
    SFX.add(A.tick(1.6 + 0.25 * rng.random(), 0.04, 0.25), t0 + (t1 - t0) * k / 42 + 0.012 * rng.random(), 0.05, pan=0.1 * rng.standard_normal())
d0, d1 = L[1] + 0.55, we(1) - 0.2
for k in range(42):
    SFX.add(A.tick(1.2 + 0.1 * rng.random(), 0.03, 0.15), d0 + (d1 - d0) * k / 42, 0.035, pan=-0.1)
SFX.add(A.whoosh(1.2, 2400, 300, 0, 0) * 0.25, L[1] + 0.9, 0.03)          # the card sinks back into the dark

# ---- 3: a hush, then the light ignites
SFX.add(A.reverse_swell(1.1, 300, 6000) * 0.5, L[2] + 0.25 - 0.9, 0.03)
SFX.add(A.shimmer(['D6', 'A6', 'E7'], 2.2, 0.05, 1.6), L[2] + 0.3, 0.03, send=0.7)
MUS.add(A.strings(['D3', 'A3', 'D4'], L[3] - L[2] + 0.6, 1.2, 0.8, 1200, 5), L[2] + 0.2, 0.035, send=0.6)

# ---- 4: the climb: a rising chime per step, a pulse that grows under it
SCALE = ['D5', 'E5', 'F5', 'G5', 'A5', 'C6']
for i, ta in enumerate(STEP_AT):
    SFX.add(A.blip(A.note_hz(SCALE[i]), 0.7), ta, 0.035 + 0.004 * i, pan=-0.3 + 0.12 * i, send=0.6)
    MUS.add(A.pluck(SCALE[i].replace('5', '4').replace('6', '5'), 0.6, 1.4, 0.4), ta, 0.05, pan=-0.2 + 0.08 * i, send=0.4)
    MUS.add(A.bass_note('D2', 0.5, 160, 0.5 + 0.08 * i), ta, 0.06 + 0.012 * i)
MUS.add(A.riser(L[4] - STEP_AT[0] + 0.2, 200, 1200) * 0.4, STEP_AT[0], 0.025)

# ---- 5: into the guide: an airy whoosh, a warm boom, Bb major lift
SFX.add(A.whoosh(1.0, 300, 3200, -0.3, 0.3) * 0.35, L[4] - 0.1, 0.05)
SFX.add(A.boom(0.45, 2.4, 62, 34), L[4] + 0.5, 0.08)
SFX.add(A.shimmer(['F6', 'A6', 'D7'], 1.8, 0.02, 1.4), L[4] + 0.6, 0.02, send=0.6)
MUS.add(A.strings(['Bb2', 'F3', 'D4', 'A4'], L[5] - L[4] + 0.5, 0.6, 0.8, 1800, 11), L[4] + 0.4, 0.06, send=0.5)
MUS.add(A.bass_note('Bb1', L[5] - L[4], 150, 0.8), L[4] + 0.45, 0.11)

# ---- 6 - 8: warm strings building through the outcomes, one sound per action
for k, (lt, chord, root) in enumerate([(L[5], ['F3', 'C4', 'A4'], 'F1'), (L[6], ['C3', 'G3', 'E4', 'G4'], 'C2'), (L[7], ['D3', 'A3', 'F4', 'A4'], 'D2')]):
    nxt = L[k + 6]
    MUS.add(A.strings(chord, nxt - lt + 0.5, 0.4, 0.7, 1900 + 300 * k, 13 + k), lt - 0.1, 0.065 + 0.01 * k, send=0.5)
    MUS.add(A.bass_note(root, nxt - lt, 160, 0.8), lt, 0.11)
    for j in range(int((nxt - lt) / 0.42)):
        MUS.add(A.pluck(chord[j % len(chord)].replace('3', '5'), 0.4, 0.7, 0.5), lt + 0.21 + j * 0.42, 0.025, pan=0.3 * ((-1) ** j), send=0.3)
SFX.add(A.tick(0.9, 0.06, 0.4), PRESS, 0.09)                               # 6: the send button
SFX.add(A.whoosh(0.9, 500, 5000, 0, 0) * 0.35, PRESS + 0.2, 0.05)          #    the message leaves as light
SFX.add(A.shimmer(['C7', 'G7'], 1.0, 0.02, 0.8), PRESS + 0.9, 0.015, send=0.7)
SFX.add(A.blip(880, 0.5), wt(6, 3), 0.03, pan=0.3, send=0.5)               # 7: the path is chosen
SFX.add(A.shimmer(['E6', 'B6'], 1.2, 0.05, 1.0), wt(6, 3) + 0.1, 0.02, send=0.6)
SFX.add(A.reverse_swell(1.4, 200, 7000) * 0.5, wt(7, 1) - 0.2, 0.035)     # 8: the door opens into light
SFX.add(A.air(1.6, 0.6, 1.0) * 0.6, wt(7, 1) + 0.6, 0.05)

# ---- 9: the crown ching, F major resolves and winds down
A.crown_ching(SFX, L[8] + 0.2)
MUS.add(A.supersaw_pad(['F3', 'C4', 'F4', 'A4'], DUR - L[8] + 0.3, 0.5, 2.2, (700, 2200), 99), L[8] - 0.2, 0.045, send=0.6)
MUS.add(A.bass_note('F1', 2.6, 140, 0.7), L[8], 0.1)
for nm, tt in [('A4', L[8] + 0.7), ('C5', L[8] + 1.1), ('F5', L[8] + 1.5)]:
    MUS.add(A.felt_piano(nm, 0.4, 3.0), tt, 0.06, pan=0.15, send=0.7)

room = A.make_ir(2.0, 0.7, 0.35, 0.014, 23).astype(np.float32)


def render(bus):
    wet = np.stack([fftconvolve(bus.send[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(bus.x + wet * 0.45, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


Lsm = int(DUR * SR)
music = to_lufs(render(MUS), -21.5)
sfx = to_lufs(render(SFX), -26.0)
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/ad9/paced.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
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
