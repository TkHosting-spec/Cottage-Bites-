"""DEPTH DEMO score (not for posting), 24 s, music + sound design only.
A slow, wide pad that opens with the camera (C - Am - F - G voicings, long attacks), air and a deep sub for scale, a soft rising
whoosh on each big camera move (crane down at 0-5 s, glide 9-13 s, rise 13-17 s, reveal 17-24 s), a glassy tick as the light
reaches each stack, and the pad resolving and fading on the reveal. Original, generated in code (tools/audiolib.py). -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_depthdemo.py <out.wav>
"""
import os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261230)
DUR = 24.0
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
MUS.add(A.air(DUR, 2.0, 2.5), 0.0, 0.05, send=0.3)
CH = [(0.0, 'C2', ['G3', 'C4', 'E4', 'G4']), (6.0, 'A1', ['E3', 'A3', 'C4', 'E4']), (12.0, 'F1', ['F3', 'A3', 'C4', 'E4']), (18.0, 'C2', ['G3', 'C4', 'E4', 'G4'])]
for i, (t0, root, ch) in enumerate(CH):
    d = 7.0 if i < 3 else DUR - t0
    MUS.add(A.supersaw_pad(ch, d, 2.2, 2.5, (500, 1800 + 300 * i), 40 + i), t0, 0.06, send=0.7)
    MUS.add(A.bass_note(root, d - 0.3, 110, 0.7), t0 + 0.2, 0.12)
# camera moves
for t0, d, f0, f1, p0, p1 in [(0.2, 4.6, 200, 2400, -0.4, 0.2), (8.6, 4.2, 300, 3000, -0.3, 0.4), (13.2, 4.2, 400, 3600, 0.3, -0.2), (17.4, 5.6, 250, 2600, -0.2, 0.3)]:
    SFX.add(A.whoosh(d, f0, f1, p0, p1), t0, 0.5, send=0.5)
# the light reaching each stack (12 stacks between 2.2 s and 19.5 s)
for k in range(12):
    t = 2.2 + k * (19.5 - 2.2) / 11
    SFX.add(A.tick(1.4 + k * 0.1, 0.12, 0.3), t, 0.25 + 0.02 * k, pan=-0.3 + k * 0.05, send=0.8)
    MUS.add(A.bell(['C5', 'E5', 'G5', 'C6'][k % 4], 2.5, 0.8), t, 0.03, pan=-0.2 + k * 0.04, send=0.8)
room = A.make_ir(2.6, 0.7, 0.4, 0.02, 23).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.5, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


mix = to_lufs(render([(MUS, 1.0)]), -15.0) + to_lufs(render([(SFX, 1.0)]), -20.0)
f = int(1.0 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
