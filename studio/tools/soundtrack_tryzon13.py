"""GIVE EVERY POUND A JOB (tryzon 12): house-sound score + sound design + voiceover mix.
One steady A-flat major section (a new key after the earlier tryzon videos' F, G, Bb, D, E, A, C, E-flat and B major), a warm swell into
the end card. Every on-screen action has its own sound, timed from src/tryzon13/timeline.json: coins raining into one pile, labels
popping and tumbling, the balance display, coins leaving, ten empty days, the pile splitting, four pots filling in order,
the app switches clicking on, the five-minute timer, the £40 tick, the question mark crossed, the jug filling, coins sorting.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon13.py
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

A.reseed(20261226)
rng = np.random.default_rng(101)
T = json.load(open('src/tryzon13/timeline.json'))
VO, OUT, PUB = 'audio/tryzon13/tryzon13-paced.wav', 'audio/tryzon13', 'public/tryzon13/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
DUR = float(T['duration'])
BRAND = float(T['brand'])
OFF = float(T['voice_off'])
N = int(DUR * SR) + SR
DM = {d['id']: d for d in T['demos']}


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
BPM = 80
b = 60 / BPM
bar = 4 * b
PROG = [['G#1', 'D#2', 'C3', 'D#3'], ['C#2', 'G#2', 'F3', 'G#3'], ['F1', 'C2', 'G#2', 'C3'], ['D#2', 'A#2', 'G3', 'A#3']]
PIANO = [['C5', 'D#5', 'G#5'], ['C#5', 'F5', 'G#5'], ['C5', 'F5', 'G#5'], ['A#4', 'D#5', 'G5']]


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
MUS.add(A.supersaw_pad(['G#2', 'D#3', 'G#3', 'C4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['D#5', 'G#5', 'C6']):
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


def drip(t, g=0.04, pan=-0.3):
    SFX.add(A.blip(rng.uniform(900, 1100), 0.25) * np.linspace(1, 0.3, int(0.25 * SR)), t, g, pan=pan, send=0.3)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def snip(t, g=0.05, pan=0.0):
    SFX.add(A.tick(2.0, 0.03, 0.2), t, g, pan=pan)
    SFX.add(A.tick(1.7, 0.04, 0.2), t + 0.045, g * 0.8, pan=pan)


def ev(sid, i, dflt=0.0):
    e = DM[sid]['ev']
    return DM[sid]['s'] + (e[i] if i < len(e) else dflt)


S = lambda sid: DM[sid]['s']  # noqa: E731
Dd = lambda sid: DM[sid]['d']  # noqa: E731


# scene arrivals: one soft whoosh per scene change (the one transition style)
for d in T['demos'][1:]:
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4, -0.3) * 0.2, d['s'] - 0.1, 0.07)


def cloth(t, g=0.05, pan=0.0):
    SFX.add(A.air(0.35, 0.05, 0.6), t, g, pan=pan)
    SFX.add(A.wood_click(0.5), t + 0.02, g * 0.4, pan=pan)



def flip(t, g=0.035, pan=0.0):
    SFX.add(A.whoosh(0.25, 800, 2600, pan - 0.2, pan + 0.2) * 0.3, t - 0.08, g)
    SFX.add(A.wood_click(1.5), t + 0.12, g * 0.8, pan=pan)


def clockticks(t0, t1, g=0.02, pan=0.0, rate=4.0):
    n = int(max(0, t1 - t0) * rate)
    for j in range(n):
        SFX.add(A.tick(2.2 if j % 2 else 1.8, 0.02, 0.1), t0 + j / rate, g, pan=pan)


# price: the box lid lifts, the £90 card, then it splits into four chips
pop(ev('price', 0), 0.03, 1.0, pan=0.0)
SFX.add(A.air(0.6, 0.2, 0.4), ev('price', 1) - 0.4, 0.02)
for j in range(4):
    snip(ev('price', 1) + 0.25 + j * 0.18, 0.035, pan=-0.45 + 0.3 * j)
pop(ev('price', 2), 0.02, 1.25, pan=0.1)
pop(ev('price', 1) + 0.8, 0.02, 1.3, pan=0.0)
# same: the stack grows coin by coin, "cheaper?" crossed, the dashed level line
pop(ev('same', 0), 0.025, 1.1, pan=0.35)
SFX.add(A.pen_scratch(0.22), ev('same', 1) + 0.05, 0.04, pan=0.35)
SFX.add(A.pen_scratch(0.22), ev('same', 1) + 0.25, 0.04, pan=0.35)
for j in range(12):
    clink(ev('same', 2) - 0.2 + j * 0.08, 0.016, pan=0.35)
SFX.add(A.bell('D#6', 0.7, 0.2), ev('same', 2) + 0.9, 0.03, send=0.4)
# bags: three bags drop in
for i in (1, 2, 3):
    thud(ev('bags', i) + 0.5, 0.05, pan=-0.4 + 0.3 * i)
    pop(ev('bags', i) + 0.6, 0.018, 1.2, pan=-0.4 + 0.3 * i)
# month: small chips, slips fly out of next month's wallet
pop(ev('month', 0), 0.02, 1.2, pan=-0.4)
for j in range(6):
    SFX.add(A.whoosh(0.4, 900, 1800, 0.4, -0.4) * 0.3, ev('month', 1) + j * 0.3, 0.014)
    flip(ev('month', 1) + j * 0.3 + 0.1, 0.02, pan=0.3)
SFX.add(A.reverse_swell(0.8, 300, 1400) * 0.4, ev('month', 2) - 0.5, 0.016)
# miss: steps tick, one missed, late fee, the credit file line writes in
SFX.add(A.blip(660, 0.12), S('miss') + 0.1, 0.014, pan=-0.3)
SFX.add(A.blip(330, 0.4), ev('miss', 0) + 0.15, 0.022, pan=-0.1)
pop(ev('miss', 1), 0.03, 0.9, pan=0.0)
SFX.add(A.whoosh(0.7, 400, 1200, -0.3, 0.4) * 0.3, ev('miss', 2) - 1.0, 0.02)
SFX.add(A.pen_scratch(0.6), ev('miss', 2), 0.03, pan=0.4)
# rule: the price glows, the question, crossed, not today
pop(ev('rule', 0), 0.025, 1.0, pan=0.2)
SFX.add(A.pen_scratch(0.22), ev('rule', 1) + 0.05, 0.045, pan=0.2)
SFX.add(A.pen_scratch(0.22), ev('rule', 1) + 0.3, 0.045, pan=0.2)
pop(ev('rule', 1) + 0.5, 0.025, 1.15, pan=0.2)
# addup: receipt rows print, the total line, the total
for j in range(5):
    SFX.add(A.wood_click(1.8), ev('addup', 0) - 0.3 + j * (ev('addup', 1) - ev('addup', 0) + 0.1) / 5, 0.03, pan=0.1)
SFX.add(A.pen_scratch(0.4), ev('addup', 1), 0.025, pan=0.1)
SFX.add(A.bell('G#5', 1.2, 0.4), ev('addup', 2), 0.04, pan=0.1, send=0.5)
# total: the guess bar, the real bar rising, a doubt
SFX.add(A.air(0.6, 0.2, 0.4), ev('total', 0) - 0.2, 0.018, pan=-0.3)
SFX.add(A.riser(1.0, 300, 1100) * 0.4, ev('total', 1), 0.014)
pop(ev('total', 2), 0.02, 0.9, pan=-0.3)
# hides: the chips join, still £90, a curtain slides over
for j in range(4):
    snip(ev('hides', 0) + j * 0.12, 0.025, pan=-0.3 + 0.2 * j)
pop(ev('hides', 0) + 0.5, 0.025, 1.0)
cloth(ev('hides', 1) - 0.3, 0.05, pan=0.2)
# final: the chips merge into one coin, a tick
for j in range(4):
    snip(S('final') + 0.6 + j * 0.3, 0.02, pan=-0.3 + 0.2 * j)
clink(S('final') + 2.0, 0.05)
SFX.add(A.bell('G#5', 1.6, 0.5), T['split2'] + 0.1, 0.035, send=0.5)
# end card
SFX.add(A.bell('D#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['G#6', 'C7', 'D#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
