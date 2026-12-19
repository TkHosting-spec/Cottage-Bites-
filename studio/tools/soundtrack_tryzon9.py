"""EVERY PRICE HAS A SECOND TAG (tryzon): house-sound score + sound design + voiceover mix.
One steady A major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key after the last tryzon videos' F, G, Bb, D and E major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/tryzon9/timeline.json):
the trainer drop, tag swings and flips, clock ticks, the takeaway bag, the timer, day blocks filling, calculator keys,
ticks for the things that pass, the Saturday clock, a cross on the gift, the scale settling.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon9.py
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

A.reseed(20261218)
rng = np.random.default_rng(61)
T = json.load(open('src/tryzon9/timeline.json'))
VO, OUT, PUB = 'audio/tryzon9/tryzon9-paced.wav', 'audio/tryzon9', 'public/tryzon9/final.wav'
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
PROG = [['A1', 'E2', 'C#3', 'E3'], ['F#1', 'C#2', 'A2', 'C#3'], ['D2', 'A2', 'F#3', 'A3'], ['E2', 'B2', 'G#3', 'B3']]
PIANO = [['C#5', 'E5', 'A5'], ['C#5', 'F#5', 'A5'], ['D5', 'F#5', 'A5'], ['B4', 'E5', 'G#5']]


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
for k, nm in enumerate(['E5', 'A5', 'C#6']):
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


# shoe: the trainer drops, the tag swings in and flips to hours, the clock sweeps five hours
thud(S('shoe') + 0.4, 0.05, pan=-0.2)
pop(ev('shoe', 0) - 0.2, 0.03, 1.1, pan=0.1)
pop(ev('shoe', 1), 0.025, 1.3, pan=0.5)
flip(ev('shoe', 2), pan=0.1)
clockticks(ev('shoe', 2), ev('shoe', 2) + 1.2, 0.02, pan=0.5, rate=6)
SFX.add(A.bell('E6', 0.9, 0.3), ev('shoe', 2) + 0.3, 0.03, pan=0.1, send=0.4)
# number: the £ tag, A NUMBER pill, the clock fills behind it
pop(ev('number', 1), 0.03, 1.2, pan=-0.1)
SFX.add(A.reverse_swell(0.8, 400, 3000) * 0.4, ev('number', 2) - 0.5, 0.02)
clockticks(ev('number', 2) - 0.3, ev('number', 2) + 0.8, 0.018, rate=6)
# second: the second tag slides out, a small burst on "hours"
SFX.add(A.whoosh(0.6, 400, 1600, -0.2, 0.4) * 0.25, ev('second', 0) - 0.2, 0.04)
SFX.add(A.shimmer(['A6', 'C#7', 'E7'], 1.0, 0.05, 0.8), ev('second', 1), 0.03, pan=0.3, send=0.5)
# takeaway: the bag, the tag flips, day blocks fill, the timer runs, the bag empties
thud(ev('takeaway', 0) - 0.2, 0.04, pan=-0.3)
flip(ev('takeaway', 1), pan=0.0)
for j in range(4):
    SFX.add(A.wood_click(1.3 + 0.1 * j), ev('takeaway', 1) + j * 0.3, 0.025, pan=0.4)
clockticks(ev('takeaway', 2), ev('takeaway', 3) + 0.6, 0.02, pan=0.4, rate=8)
SFX.add(A.air(0.6, 0.05, 0.5), ev('takeaway', 3) + 0.2, 0.03, pan=-0.3)
SFX.add(A.blip(440, 0.3), ev('takeaway', 3) + 0.7, 0.03, pan=0.4, send=0.3)
# phone: the phone glows, the tag, ten day blocks fill
SFX.add(A.shimmer(['E6', 'A6'], 0.8, 0.05, 0.6), S('phone') + 0.3, 0.02, pan=-0.4, send=0.4)
pop(ev('phone', 0), 0.03, 1.0, pan=-0.2)
for j in range(10):
    SFX.add(A.wood_click(1.2 + 0.04 * j), ev('phone', 1) - 0.6 + j * 0.18, 0.022, pan=0.2 + 0.03 * j)
SFX.add(A.bell('C#6', 0.9, 0.3), ev('phone', 1) + 1.3, 0.03, pan=0.3, send=0.4)
# divide: the figure points, calculator keys, the result
pop(ev('divide', 1), 0.025, 1.2, pan=-0.6)
for j in range(9):
    SFX.add(A.tick(2.4, 0.02, 0.15), ev('divide', 2) - 0.2 + j * 0.2, 0.03, pan=0.2)
SFX.add(A.blip(880, 0.25), ev('divide', 3) + 0.4, 0.03, pan=0.2, send=0.3)
SFX.add(A.bell('A6', 1.0, 0.3), ev('divide', 3) + 0.5, 0.03, pan=0.2, send=0.4)
# pass: mattress and course appear, two ticks
thud(ev('pass', 1) - 0.3, 0.035, pan=-0.3)
SFX.add(A.bell('E6', 0.7, 0.2), ev('pass', 1) + 0.4, 0.03, pan=-0.3, send=0.4)
pop(ev('pass', 2) - 0.3, 0.025, 1.1, pan=0.3)
SFX.add(A.bell('A6', 0.7, 0.2), ev('pass', 2) + 0.5, 0.03, pan=0.3, send=0.4)
# saturday: the page, the clock eats the day, the gift crossed out, Monday
flick(ev('saturday', 1) - 0.3, 0.04)
clockticks(ev('saturday', 1), ev('saturday', 1) + 1.0, 0.02, pan=-0.3, rate=8)
SFX.add(A.pen_scratch(0.22), ev('saturday', 2), 0.045, pan=0.3)
SFX.add(A.pen_scratch(0.22), ev('saturday', 2) + 0.22, 0.045, pan=0.3)
flick(ev('saturday', 3), 0.03)
# trade: hour blocks land on the scale, it settles level
for j in range(5):
    SFX.add(A.wood_click(1.0 + 0.06 * j), ev('trade', 1) + (ev('trade', 2) - ev('trade', 1)) * j / 5, 0.03, pan=0.3)
SFX.add(A.boom(0.2, 0.6, 90, 55), ev('trade', 2) + 0.4, 0.03)
SFX.add(A.bell('E6', 1.2, 0.4), ev('trade', 2) + 0.6, 0.03, send=0.5)
# final: the closing line, the tag flips to HOURS
SFX.add(A.air(1.6, 0.3, 1.2), S('final') + 0.2, 0.012)
flip(S('final') + 1.5, 0.03)
SFX.add(A.bell('A5', 1.6, 0.5), T['split2'] + 0.1, 0.035, send=0.5)
# end card
SFX.add(A.bell('E5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['A6', 'C#7', 'E7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
