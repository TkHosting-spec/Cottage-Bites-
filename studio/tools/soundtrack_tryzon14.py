"""GIVE EVERY POUND A JOB (tryzon 12): house-sound score + sound design + voiceover mix.
One steady D-flat major section (a new key after the earlier tryzon videos' F, G, Bb, D, E, A, C, E-flat, B and A-flat major), a warm swell into
the end card. Every on-screen action has its own sound, timed from src/tryzon14/timeline.json: coins raining into one pile, labels
popping and tumbling, the balance display, coins leaving, ten empty days, the pile splitting, four pots filling in order,
the app switches clicking on, the five-minute timer, the £40 tick, the question mark crossed, the jug filling, coins sorting.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon14.py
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

A.reseed(20261227)
rng = np.random.default_rng(111)
T = json.load(open('src/tryzon14/timeline.json'))
VO, OUT, PUB = 'audio/tryzon14/tryzon14-paced.wav', 'audio/tryzon14', 'public/tryzon14/final.wav'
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
BPM = 84
b = 60 / BPM
bar = 4 * b
PROG = [['C#2', 'G#2', 'F3', 'G#3'], ['A#1', 'F2', 'C#3', 'F3'], ['F#1', 'C#2', 'A#2', 'C#3'], ['G#1', 'D#2', 'C3', 'D#3']]
PIANO = [['C#5', 'F5', 'G#5'], ['C#5', 'F5', 'A#5'], ['C#5', 'F#5', 'A#5'], ['C5', 'D#5', 'G#5']]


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
MUS.add(A.supersaw_pad(['C#3', 'G#3', 'C#4', 'F4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['G#5', 'C#6', 'F6']):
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


# coffee: the cup appears with steam, the question, £3 a day
SFX.add(A.air(1.0, 0.3, 0.6), ev('coffee', 0) - 0.4, 0.02)
pop(ev('coffee', 1), 0.025, 0.95, pan=-0.3)
pop(ev('coffee', 2), 0.03, 1.15, pan=0.25)
# month: thirty tiny cups tick onto the shelf
for j in range(30):
    SFX.add(A.wood_click(2.2 + 0.02 * (j % 5)), ev('month', 0) - 0.1 + j * (ev('month', 1) - ev('month', 0) + 0.5) / 30, 0.012, pan=-0.5 + j / 30)
pop(ev('month', 2), 0.03, 1.1)
# big: the coffee crossed, three crates crash down, most of your pay
SFX.add(A.pen_scratch(0.22), ev('big', 0) + 0.05, 0.04, pan=-0.6)
SFX.add(A.pen_scratch(0.22), ev('big', 0) + 0.3, 0.04, pan=-0.6)
for i in range(3):
    thud(ev('big', 1 + i) + 0.55, 0.07, pan=-0.1 + 0.3 * i)
pop(ev('big', 4), 0.025, 0.9, pan=0.1)
# three: the crates light up one by one, coins on top
for i in range(3):
    SFX.add(A.shimmer(['C#7', 'F7'], 0.5, 0.05, 0.4), ev('three', 0) + i * 0.15, 0.012, pan=-0.3 + 0.3 * i, send=0.4)
    clink(ev('three', 1) + i * 0.12, 0.03, pan=-0.3 + 0.3 * i)
# flat: a second key jingles on, the home bar grows past the coffee
SFX.add(A.blip(1760, 0.08), ev('flat', 0) + 0.5, 0.012, pan=0.2)
SFX.add(A.blip(2093, 0.08), ev('flat', 0) + 0.6, 0.012, pan=0.25)
pop(ev('flat', 1), 0.025, 1.0, pan=-0.3)
SFX.add(A.riser(1.4, 300, 1200) * 0.4, ev('flat', 2) - 0.3, 0.014, pan=0.4)
# car: it rolls in, older, two meters drop
SFX.add(A.whoosh(1.4, 200, 700, -0.8, 0.0) * 0.4, S('car') + 0.1, 0.03)
pop(ev('car', 0), 0.022, 1.0)
SFX.add(A.reverse_swell(0.6, 900, 300) * 0.3, ev('car', 1) + 0.3, 0.016, pan=0.5)
SFX.add(A.reverse_swell(0.6, 900, 300) * 0.3, ev('car', 2) + 0.3, 0.016, pan=0.5)
# shop: items drop into the trolley, the list, three baskets crossed
for j in range(5):
    thud(ev('shop', 0) + j * (ev('shop', 1) - ev('shop', 0) + 0.8) / 5, 0.025, pan=-0.3)
flip(ev('shop', 1), 0.03, pan=-0.45)
for i in range(3):
    pop(ev('shop', 2) + i * 0.15, 0.016, 1.0 + 0.1 * i, pan=0.3 + 0.1 * i)
SFX.add(A.pen_scratch(0.22), ev('shop', 2) + 0.85, 0.04, pan=0.4)
SFX.add(A.pen_scratch(0.22), ev('shop', 2) + 1.1, 0.04, pan=0.4)
# keep: the crates shrink, a tick, the coffee comes back, guilt-free
SFX.add(A.reverse_swell(1.0, 800, 250) * 0.35, ev('keep', 0) + 0.1, 0.018, pan=-0.2)
SFX.add(A.bell('C#6', 0.7, 0.2), ev('keep', 0) + 1.0, 0.03, pan=-0.2, send=0.4)
SFX.add(A.air(0.8, 0.2, 0.5), ev('keep', 1) - 0.3, 0.018, pan=0.5)
pop(ev('keep', 2), 0.03, 1.15, pan=0.5)
# cuts: a small nick, a deep cut, the change
snip(ev('cuts', 0) + 0.3, 0.03, pan=-0.3)
snip(ev('cuts', 1) + 0.2, 0.05, pan=0.3)
thud(ev('cuts', 1) + 0.9, 0.05, pan=0.3)
SFX.add(A.shimmer(['F6', 'G#6'], 0.8, 0.05, 0.6), ev('cuts', 2), 0.02, pan=0.3, send=0.4)
# final: the crates shrink, the coffee stays
SFX.add(A.reverse_swell(1.2, 700, 250) * 0.3, S('final') + 0.6, 0.016)
SFX.add(A.bell('C#5', 1.6, 0.5), T['split2'] + 0.1, 0.035, send=0.5)
# end card
SFX.add(A.bell('G#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['C#7', 'F7', 'G#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
