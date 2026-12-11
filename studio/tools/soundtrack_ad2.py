"""AD: THE FOCUS OS (TikTok + Meta): house-sound score + sound design + voiceover mix.
One steady A major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key so it doesn't repeat the first ad's D major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the voice's word times: tab ticks, chat pops, a card thud, a scribble swirl,
a tray thud, a switch click and rising chime, three card tones, three tick marks, the cover and the end-card bell.
Levels (client, 10 Dec 2026): voice −16 LUFS, music bed −21.5 LUFS ducked at most 4 dB under the voice, SFX −26 LUFS,
master −14 LUFS / −1.2 dBTP. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_ad2.py
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261213)
rng = np.random.default_rng(52)
TLN = json.load(open('src/ad2/timeline_lines.json'))
WDS = json.load(open('src/ad2/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/ad2/ad2-paced.wav', 'audio/ad2', 'public/ad2/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
LS = lambda l: TLN[l][0] + VO_OFF  # noqa: E731
LE = lambda l: TLN[l][1] + VO_OFF  # noqa: E731
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")  # noqa: E731


def wd(l, s, frac=0.5):
    for w in WDS[l]:
        if norm(w[0]) == s:
            return max(w[1] + VO_OFF, LS(l))
    return LS(l) + (LE(l) - LS(l)) * frac


AT = LE(5) + 0.95
DUR = AT + 6.3
BRAND = AT + 0.5
OFF = VO_OFF
N = int(DUR * SR) + SR


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32)
        self.send = np.zeros((N, 2), np.float32)

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or g == 0:
            return
        sig = np.asarray(sig, np.float32)
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        if i < 0:
            sig, i = sig[-i:], 0
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


MUS, SFX = Bus(), Bus()

# ------------------------------------------------------------------ music: one steady section
BPM = 96
b = 60 / BPM
bar = 4 * b
PROG = [['A1', 'E2', 'C#3', 'E3'], ['F#1', 'C#2', 'A2', 'C#3'], ['D2', 'A2', 'F#3', 'A3'], ['E2', 'B2', 'G#3', 'B3']]
PIANO = [['C#5', 'E5', 'A5'], ['C#5', 'F#5', 'A5'], ['D5', 'F#5', 'A5'], ['E5', 'G#5', 'B5']]


def section(t0, t1, vel=1.0, cut=(800, 2800), seed=40):
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = PROG[n % 4]
        dd = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55)
        MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel)
        for j, nm in enumerate(PIANO[n % 4]):
            if t + j * b * 0.66 < t1:
                MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * 0.66, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2)
        t += bar
        n += 1


section(0.0, BRAND - 0.2, vel=0.9)
MUS.add(A.supersaw_pad(['A2', 'E3', 'A3', 'C#4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['E6', 'A6', 'C#7']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)


def clink(t, g=0.05, pan=0.0, low=False):
    f = rng.uniform(2300, 3100) * (0.7 if low else 1.0)
    SFX.add(A.bell(f, 0.5, 0.09), t, g, pan=pan, send=0.25)
    SFX.add(A.tick(2.0, 0.03, 0.1), t, g * 0.6, pan=pan)


def pop(t, g=0.05, pitch=1.0, pan=0.0):
    SFX.add(A.wood_click(pitch), t, g, pan=pan)


def flick(t, g=0.06):
    SFX.add(A.paper_flick(), t, g, pan=-0.2)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def whoosh(t, d=0.6, g=0.05, lo=300, hi=1500, p0=0.4, p1=-0.3):
    SFX.add(A.whoosh(d, lo, hi, p0, p1) * 0.3, t, g)


# scene arrivals: one soft whoosh per scene change
for l in range(1, 6):
    whoosh(LS(l) - 0.55, 0.8, 0.06)

# 0: twelve tabs open one by one, three chats pop, the old task card drops in
t12, ttabs = wd(0, 'twelve'), wd(0, 'tabs')
for j in range(12):
    tt = t12 - 0.1 + j * (ttabs + 0.35 - t12 + 0.1) / 12
    SFX.add(A.tick(rng.uniform(1.5, 2.1), 0.03, 0.15), tt, 0.04, pan=-0.3 + 0.05 * j % 0.6)
    if j % 3 == 0:
        pop(tt, 0.02, 1.2 + 0.05 * j)
for k, tt in enumerate([wd(0, 'three'), wd(0, 'three') + 0.28, wd(0, 'chats')]):
    pop(tt, 0.05, 1.0 + 0.2 * k, pan=-0.5 + 0.5 * k)
    SFX.add(A.blip(560 + 140 * k, 0.25), tt + 0.02, 0.035, pan=-0.5 + 0.5 * k, send=0.4)
tk = wd(0, 'task')
flick(tk - 0.2, 0.05)
thud(tk + 0.2, 0.05, pan=-0.4)
SFX.add(A.air(1.0, 0.1, 0.8), tk + 0.3, 0.012)
# 1: the busy scribble swirls across, then the empty tray settles
tb0 = wd(1, 'busy')
SFX.add(A.whoosh(1.5, 300, 2400, -0.6, 0.6) * 0.3, tb0 - 0.1, 0.06)
for j in range(6):
    SFX.add(A.tick(rng.uniform(1.8, 2.6), 0.03, 0.12), tb0 + 0.1 + j * 0.24, 0.03, pan=-0.5 + 0.2 * j)
tw = wd(1, 'what')
thud(tw - 0.1, 0.06)
pop(tw + 0.05, 0.04, 1.2)
SFX.add(A.bell('E6', 1.0, 0.3), wd(1, 'finish', 0.9) + 0.1, 0.03, send=0.5)
# 2: the switch strains, then clicks on, three lights come up
ts = wd(2, 'system')
SFX.add(A.whoosh(0.7, 100, 500, 0.0, 0.0) * 0.2, LE(1) - 0.05, 0.05)
SFX.add(A.boom(0.5, 0.5, 70, 52), LS(2) + 0.2, 0.025)
thud(ts - 0.12, 0.06)
pop(ts - 0.1, 0.07, 0.7)
SFX.add(A.bell('A6', 1.6, 0.6), ts + 0.02, 0.05, send=0.5)
for i in range(3):
    SFX.add(A.blip(800 + 200 * i, 0.3), ts + 0.15 + 0.21 * i, 0.035, pan=-0.3 + 0.3 * i, send=0.4)
SFX.add(A.shimmer(['E6', 'A6', 'C#7'], 1.5, 0.05, 1.0), ts + 0.4, 0.02, send=0.5)
# 3: three cards rise and each lights with a tone
for i in range(3):
    pop(LE(2) + 0.1 * i, 0.03, 0.8)
for i, nm in enumerate(['spot', 'protect', 'plan']):
    tt = wd(3, nm)
    pop(tt, 0.05, 1.0 + i * 0.15, pan=-0.5 + i * 0.5)
    SFX.add(A.bell(['E6', 'A6', 'C#7'][i], 1.0, 0.3), tt + 0.02, 0.045, pan=-0.5 + i * 0.5, send=0.45)
whoosh(LE(2) - 0.2, 0.7, 0.05, 200, 1100, 0.0, 0.0)
# 4: the checklist rises and ticks itself three times
thud(LE(3) + 0.35, 0.05)
for i, nm in enumerate(['short', 'practical', 'fluff']):
    tt = wd(4, nm)
    pop(tt, 0.055, 1.1 + 0.1 * i)
    SFX.add(A.bell(['A6', 'C#7', 'E7'][i], 0.8, 0.25), tt + 0.03, 0.04, send=0.45)
    SFX.add(A.tick(2.2, 0.03, 0.1), tt + 0.08, 0.04)
# 5: the guide rises, the link tag pops, the end bell
whoosh(LE(4) - 0.15, 0.7, 0.06, 200, 1100, 0.0, 0.0)
thud(LE(4) + 0.4, 0.06)
pop(wd(5, 'below', 0.9) - 0.1, 0.045, 1.3)
SFX.add(A.shimmer(['A5', 'E6', 'A6'], 1.8, 0.05, 1.2), wd(5, 'focus') + 0.1, 0.02, send=0.5)
SFX.add(A.bell('A6', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['E6', 'A6', 'C#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

# ------------------------------------------------------------------ mix
hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9).astype(np.float32)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2).astype(np.float32), A.filt(sfx, 'highpass', 30, 2).astype(np.float32)
M = int(DUR * SR)
music, sfx = music[:M], sfx[:M]
for c in range(2):
    music[:, c] -= A.filt(music[:, c], 'bandpass', [1500, 4500]) * 0.45  # room for the voice
music *= 10 ** ((-21.5 - A.lufs_integrated(music)) / 20)
sfx *= 10 ** ((-26.0 - A.lufs_integrated(sfx)) / 20)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
i0 = int(OFF * SR)
v[i0:i0 + len(vo)] = vo[: M - i0]
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
# duck the music under the voice, at most 4 dB, with smooth attack/release
win = int(0.05 * SR)
env = np.sqrt(np.convolve(v * v, np.ones(win) / win, 'same'))
act = (20 * np.log10(env + 1e-9) > -45).astype(np.float32)
k = int(0.35 * SR)
act = np.convolve(act, np.ones(k) / k, 'same')
duck = 10 ** (-4 * np.clip(act, 0, 1) / 20)
bed = music * duck[:, None] + sfx
mix = np.stack([v, v], 1) + bed
f = int(1.2 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g2 = 1.0
for _ in range(4):
    g2 *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g2, -1.2))) / 20)
final = A.limiter(mix * g2, -1.2)
A.write24(os.path.join(OUT, 'final-mix.wav'), final)
A.write24(os.path.join(OUT, 'music-and-sfx.wav'), bed * g2)
A.write24(PUB, final)
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s; music bed {A.lufs_integrated(music):.1f}, sfx {A.lufs_integrated(sfx):.1f}')
