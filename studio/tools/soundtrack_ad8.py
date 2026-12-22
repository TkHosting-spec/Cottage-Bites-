"""AD 8: MILLIONAIRE MINDSET (free guide), music + sound design only (no narrator), ~21.6 s.
E minor -> G major: a sparse, curious E minor under the hook, a reveal boom and a warm swell when the book rises out of the
sky, a steady soft pulse while the three pages float through, a near-silent beat before "10 pages. Free.", a resolution
into G major on it, and the house crown ching on the CTA. One sound per on-screen action.
Master -14 LUFS / -1.2 dBTP. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_ad8.py <out.wav>
"""
import os
import subprocess
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261222)
import json  # noqa: E402
# mirrored from src/ad8/Ad8.tsx (T, VO_OFF): scene times follow the voice
WDS = json.load(open('src/ad8/words.json'))
VO_OFF = 0.35
wt = lambda l, i: WDS[l][i][1] + VO_OFF - 0.06  # noqa: E731
T = dict(hook1=wt(0, 0) - 0.1, hook2=wt(1, 0) - 0.1, book=wt(2, 0) - 0.15, pages=wt(3, 0) - 0.3, page2=wt(4, 0) - 0.3,
         page3=wt(5, 0) - 0.3, free=wt(6, 0) - 0.3, cta=wt(7, 0) - 0.35, end=wt(7, 0) + 3.2)
DUR = T['end']
N = int(DUR * SR) + SR
BEAT = 60 / 96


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


MUS, DRUM, SFX = Bus(), Bus(), Bus()

# ---------------------------------------------------------------- 1. the hook: sparse E minor, felt piano over a low pad
MUS.add(A.supersaw_pad(['E3', 'B3', 'G4'], T['book'] + 0.4, 1.2, 0.8, (400, 1100), 3), 0.0, 0.03, send=0.6)
MUS.add(A.rumble(T['book'], 1.0, 0.6, 80), 0.0, 0.05)
for nm, tt in [('B4', 0.4), ('E5', 1.05), ('G5', 1.7), ('F#5', 2.85), ('E5', 3.5), ('B4', 4.15)]:
    MUS.add(A.felt_piano(nm, 0.55, 3.0), tt, 0.09, pan=0.15, send=0.6)
SFX.add(A.shimmer(['B6', 'E7'], 2.0, 0.1, 0.8), T['hook1'], 0.012, send=0.6)          # the light writes the hook
SFX.add(A.shimmer(['G6', 'B6'], 2.0, 0.1, 0.8), T['hook2'], 0.012, send=0.6)
SFX.add(A.reverse_swell(1.1, 250, 5000) * 0.6, T['book'] - 1.1, 0.05)                    # into the reveal

# ---------------------------------------------------------------- 2. the book rises: boom + warm C major-ish lift (Cmaj7 -> G)
SFX.add(A.boom(0.45, 2.4, 62, 34), T['book'], 0.09)
SFX.add(A.whoosh(1.0, 200, 2400, 0, 0) * 0.3, T['book'] - 0.2, 0.05)
SFX.add(A.shimmer(['E6', 'G6', 'B6'], 1.8, 0.02, 1.4), T['book'] + 0.1, 0.022, send=0.6)
MUS.add(A.strings(['C3', 'G3', 'E4', 'B4'], T['pages'] - T['book'] + 0.5, 0.8, 0.8, 1800, 11), T['book'], 0.06, send=0.5)
MUS.add(A.bass_note('C2', T['pages'] - T['book'], 160, 0.8), T['book'] + 0.05, 0.12)
for nm, tt in [('G4', T['book'] + 1.05), ('B4', T['book'] + 1.45), ('E5', T['book'] + 1.85), ('D5', T['book'] + 2.9)]:
    MUS.add(A.felt_piano(nm, 0.5, 3.0), tt, 0.08, pan=-0.1, send=0.6)

# ---------------------------------------------------------------- 3. the pages: a soft steady pulse (Em - C - G - D)
PROG = [('E2', ['E3', 'G3', 'B3']), ('C2', ['C3', 'G3', 'E4']), ('G1', ['G3', 'B3', 'D4']), ('D2', ['D3', 'F#3', 'A3'])]
t0, b = T['pages'] - 0.15, 0
while t0 + b * BEAT < T['free'] - 0.5:
    tb = t0 + b * BEAT
    DRUM.add(A.kick(0.7), tb, 0.22 if b % 2 == 0 else 0.12)
    DRUM.add(A.tick(1.8, 0.03, 0.2), tb + BEAT / 2, 0.02, pan=0.25)
    root, ch = PROG[(b // 4) % 4]
    if b % 4 == 0:
        MUS.add(A.bass_note(root, BEAT * 3.6, 200, 0.7), tb, 0.11)
        MUS.add(A.supersaw_pad(ch, BEAT * 4 + 0.3, 0.2, 0.4, (600, 1600), 30 + b), tb, 0.022, send=0.5)
    if b % 2 == 0:
        for j, nm in enumerate(ch):
            MUS.add(A.pluck(nm.replace('3', '4'), 0.6, 0.8, 0.5), tb + j * 0.006 + (0.5 * BEAT if b % 4 == 2 else 0), 0.035, pan=-0.3 + 0.3 * j, send=0.3)
    b += 1
for k, tp in enumerate((T['pages'], T['page2'], T['page3'])):                            # each page floats forward
    SFX.add(A.whoosh(0.7, 300, 3000, 0.4 * (-1) ** k, 0) * 0.3, tp - 0.1, 0.05)
    SFX.add(A.paper_flick(), tp + 0.5, 0.05, pan=0.1)
    SFX.add(A.blip(1320 * (1 + 0.12 * k), 0.4), tp + 0.3, 0.025, send=0.5)
    SFX.add(A.shimmer(['B6', 'E7'], 1.0, 0.05, 0.6), tp + 0.25, 0.01, send=0.6)

# ---------------------------------------------------------------- 4. near silence, then "10 pages. Free." resolves in G major
SFX.add(A.air(0.6, 0.2, 0.3) * 0.5, T['free'] - 0.6, 0.03)
SFX.add(A.boom(0.35, 2.0, 66, 38), T['free'], 0.07)
MUS.add(A.strings(['G2', 'D3', 'B3', 'G4', 'D5'], T['cta'] - T['free'] + 0.6, 0.4, 0.8, 2200, 17), T['free'], 0.07, send=0.6)
MUS.add(A.bass_note('G1', T['cta'] - T['free'], 150, 0.8), T['free'] + 0.05, 0.12)
for i, nm in enumerate(['D5', 'G5', 'B5']):
    MUS.add(A.felt_piano(nm, 0.5, 3.0), T['free'] + 0.15 + i * 0.14, 0.08, pan=-0.2 + 0.2 * i, send=0.7)

# ---------------------------------------------------------------- 5. the CTA: the crown ching, a resolved G pad winding down
A.crown_ching(SFX, T['cta'] + 0.3)
MUS.add(A.supersaw_pad(['G3', 'D4', 'G4', 'B4'], DUR - T['cta'] + 0.2, 0.5, 2.2, (700, 2200), 99), T['cta'], 0.045, send=0.6)
MUS.add(A.bass_note('G1', 2.8, 140, 0.7), T['cta'] + 0.1, 0.1)
for nm, tt in [('B4', T['cta'] + 0.8), ('D5', T['cta'] + 1.2), ('G5', T['cta'] + 1.6)]:
    MUS.add(A.felt_piano(nm, 0.4, 3.0), tt, 0.06, pan=0.15, send=0.7)

room = A.make_ir(1.8, 0.7, 0.35, 0.014, 23).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.45, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


L = int(DUR * SR)
music = to_lufs(render([(MUS, 1.6), (DRUM, 0.7)]), -21.5)
sfx = to_lufs(render([(SFX, 1.0)]), -26.0)
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/ad8/paced.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
v = np.frombuffer(v, np.float32)
voice = np.zeros(L, np.float32)
i0 = int(VO_OFF * SR)
voice[i0:i0 + len(v)] = v[: L - i0]
voice = to_lufs(np.stack([voice, voice], axis=1), -16.0)
# duck the music under the voice: at most -4 dB, smooth attack/release
env = np.convolve(np.abs(voice[:, 0]), np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same')
on = (env > 10 ** (-38 / 20)).astype(np.float32)
k = int(0.25 * SR)
on = np.convolve(on, np.ones(k) / k, 'same')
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
