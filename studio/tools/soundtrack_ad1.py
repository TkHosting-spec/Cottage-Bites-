"""AD: MAKE YOUR FIRST ONLINE DOLLAR (TikTok + Meta): house-sound score + sound design + voiceover mix.
One steady G major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key so it doesn't repeat the last tryzon video's F major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/ad1/timeline.json):
tap drips, stone thuds as the graves rise, tag pops, ticket thuds, a stamp thump, highlighter swipes, scissor snips, a bell,
coins into the money box, a tick and the end-card bell.
Levels (client, 10 Dec 2026): voice −16 LUFS, music bed −21.5 LUFS ducked at most 4 dB under the voice, SFX −26 LUFS,
master −14 LUFS / −1.2 dBTP. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_ad1.py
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

A.reseed(20261212)
rng = np.random.default_rng(51)
TLN = json.load(open('src/ad1/timeline_lines.json'))
WDS = json.load(open('src/ad1/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/ad1/ad1-paced.wav', 'audio/ad1', 'public/ad1/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
LS = lambda l: TLN[l][0] + VO_OFF  # noqa: E731
LE = lambda l: TLN[l][1] + VO_OFF  # noqa: E731
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")  # noqa: E731


def wd(l, s, frac=0.5):
    for w in WDS[l]:
        if norm(w[0]) == s:
            return w[1] + VO_OFF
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
PROG = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
PIANO = [['F#4', 'A4', 'D5'], ['F#4', 'B4', 'D5'], ['G4', 'B4', 'D5'], ['A4', 'C#5', 'E5']]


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
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A5', 'D6', 'F#6']):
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

# 0: calendar pages tear away, the coin settles
for j in range(10):
    flick(0.5 + j * (LE(0) - 0.7) / 10, 0.05)
clink(0.2, 0.04, pan=0.4, low=True)
SFX.add(A.air(1.0, 0.1, 0.8), 1.0, 0.012)
# 1: the stair rises, the first step drops in, the light hops up
for i in range(1, 4):
    thud(LS(1) + 0.05 + 0.12 * i, 0.045, pan=-0.3 + 0.2 * i)
tf = wd(1, 'first', 0.8) - 0.3
thud(tf + 0.3, 0.09, pan=-0.5)
SFX.add(A.whoosh(0.4, 200, 900, -0.5, -0.5) * 0.25, tf - 0.1, 0.05)
for i in range(4):
    th = wd(1, 'first', 0.8) + 0.45 + i * 0.34
    SFX.add(A.blip(700 + 120 * i, 0.3), th + 0.3, 0.035, pan=-0.3 + 0.2 * i, send=0.4)
    pop(th + 0.3, 0.025, 1.3 + 0.1 * i)
SFX.add(A.shimmer(['D6', 'F#6', 'A6'], 1.4, 0.05, 1.0), wd(1, 'first', 0.8) + 1.6, 0.02, send=0.5)
# 2: the idea lights, the laptop writes, the shop opens
tp = wd(2, 'pick')
flick(tp - 0.15, 0.04)
SFX.add(A.tick(1.2, 0.05, 0.5), tp - 0.12, 0.05, pan=-0.5)
SFX.add(A.bell('A6', 1.2, 0.4), tp - 0.1, 0.04, pan=-0.5, send=0.5)
tb = wd(2, 'build')
whoosh(tb - 0.4, 0.5, 0.05, 400, 1500, -0.5, 0.0)
for j in range(14):
    SFX.add(A.tick(rng.uniform(1.6, 2.2), 0.03, 0.15), tb + 0.05 + j * 0.065, 0.035, pan=0.0)
SFX.add(A.shimmer(['A6', 'D7'], 1.0, 0.05, 0.7), tb + 0.95, 0.02, send=0.5)
tpu = wd(2, 'put')
whoosh(tpu - 0.4, 0.5, 0.05, 400, 1500, 0.0, 0.5)
for j in range(7):
    SFX.add(A.paper_flick(), tpu + 0.02 + j * 0.05, 0.03, pan=0.4)
SFX.add(A.bell('D7', 1.6, 0.6), tpu + 0.3, 0.06, pan=0.5, send=0.5)
SFX.add(A.bell('A6', 1.4, 0.5), tpu + 0.36, 0.04, pan=0.5, send=0.5)
# 3: the phone rises and plays
tv = wd(3, 'video')
SFX.add(A.whoosh(0.7, 150, 800, 0.0, 0.0) * 0.3, LE(2) - 0.15, 0.06)
thud(LE(2) + 0.35, 0.05)
for j in range(8):
    pop(tv - 0.1 + j * 0.16, 0.025, 1.1 + 0.12 * (j % 4), pan=0.1)
tc = wd(3, 'claude')
pop(tc - 0.1, 0.05, 1.5)
SFX.add(A.bell('F#7', 1.0, 0.3), tc, 0.03, send=0.5)
# 4: five stones light up, each with a tone
t0 = LS(4) + 0.55
step = (LE(4) - t0 - 0.3) / 4
for i in range(5):
    pop(LE(3) + 0.12 * i, 0.03, 0.8)
    tt = t0 + i * step
    pop(tt, 0.05, 1.0 + i * 0.12, pan=-0.5 + i * 0.25)
    SFX.add(A.bell(['D6', 'E6', 'F#6', 'A6', 'D7'][i], 0.9, 0.3), tt + 0.02, 0.04, pan=-0.5 + i * 0.25, send=0.45)
# 5: the guide rises, the first dollar lands, the stack grows
whoosh(LE(4) - 0.15, 0.7, 0.06, 200, 1100, 0.0, 0.0)
thud(LE(4) + 0.4, 0.06)
td = wd(5, 'dollar')
clink(td - 0.1, 0.07, pan=0.5, low=True)
for j in range(4):
    clink(td + 0.1 + j * (wd(5, 'below', 0.9) - td) / 4, 0.045, pan=0.5)
pop(wd(5, 'below', 0.9) - 0.1, 0.045, 1.3)
SFX.add(A.bell('D7', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
