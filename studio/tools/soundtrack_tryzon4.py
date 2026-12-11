"""THE SUBSCRIPTION GRAVEYARD (tryzon): house-sound score + sound design + voiceover mix.
One steady G major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key so it doesn't repeat the last tryzon video's F major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/tryzon4/timeline.json):
tap drips, stone thuds as the graves rise, tag pops, ticket thuds, a stamp thump, highlighter swipes, scissor snips, a bell,
coins into the money box, a tick and the end-card bell.
Levels (client, 10 Dec 2026): voice −16 LUFS, music bed −21.5 LUFS ducked at most 4 dB under the voice, SFX −26 LUFS,
master −14 LUFS / −1.2 dBTP. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon4.py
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

A.reseed(20261211)
rng = np.random.default_rng(41)
T = json.load(open('src/tryzon4/timeline.json'))
VO, OUT, PUB = 'audio/tryzon4/tryzon4-paced.wav', 'audio/tryzon4', 'public/tryzon4/final.wav'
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
BPM = 90
b = 60 / BPM
bar = 4 * b
PROG = [['G1', 'D2', 'B2', 'D3'], ['E2', 'B2', 'G3', 'B3'], ['C2', 'G2', 'E3', 'G3'], ['D2', 'A2', 'F#3', 'A3']]
PIANO = [['B4', 'D5', 'G5'], ['B4', 'E5', 'G5'], ['C5', 'E5', 'G5'], ['A4', 'D5', 'F#5']]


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
MUS.add(A.supersaw_pad(['G3', 'D4', 'G4', 'B4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['D5', 'G5', 'B5']):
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

# drip: the tap drips, the counter ticks up, the 0 USES pill pops
for j in range(6):
    drip(S('drip') + 0.25 + j * 0.4, 0.04)
for j in range(10):
    SFX.add(A.tick(2.6, 0.03, 0.1), ev('drip', 0) - 0.1 + j * 0.07, 0.025)
pop(ev('drip', 1), 0.04, 1.3)
# graves: three stones rise with a thud, a price pops, a coin leaves
for i in range(3):
    t = ev('graves', i)
    SFX.add(A.whoosh(0.6, 120, 500, -0.3 + i * 0.3, -0.3 + i * 0.3) * 0.3, t - 0.45, 0.05)
    thud(t, 0.07, pan=-0.4 + i * 0.4)
    pop(t + 0.35, 0.04, 1.2 + i * 0.1, pan=-0.4 + i * 0.4)
    clink(t + 0.7, 0.04, pan=-0.4 + i * 0.4, low=True)
# tags: two prices swing in on strings
for i in range(2):
    t = ev('tags', i)
    SFX.add(A.whoosh(0.5, 400, 1400, -0.4 + i * 0.8, 0.0) * 0.25, t - 0.35, 0.05)
    pop(t, 0.05, 1.0 + i * 0.2, pan=-0.4 + i * 0.8)
SFX.add(A.shimmer(['D6', 'G6'], 1.2, 0.05, 0.8), ev('tags', 1) + 0.2, 0.02, send=0.5)
# add: ten tickets land one by one, then the total
e = DM['add']['ev']
n = 10
span = max(1.0, e[1] - e[0] - 0.2)
for i in range(n):
    thud(S('add') + e[0] + 0.1 + i * span / n, 0.045, pan=-0.6 + (i % 5) * 0.3)
pop(ev('add', 2), 0.05, 1.3)
SFX.add(A.bell('G6', 1.0, 0.3), ev('add', 2) + 0.05, 0.03, send=0.4)
SFX.add(A.boom(0.25, 0.8, 70, 45), ev('add', 3) - 0.1, 0.05)
# choose: the stamp thumps down on two tickets
for i, t in enumerate([ev('choose', 0) - 0.9, ev('choose', 0)]):
    thud(t, 0.08, pan=-0.3 + i * 0.6)
    SFX.add(A.bell('D6', 0.8, 0.25), t + 0.05, 0.025, send=0.4)
# statement: statement slides in, the highlighter swipes
flick(ev('statement', 0) - 0.05)
for j in range(5):
    pop(ev('statement', 0) + 0.15 + j * 0.1, 0.02, 1.4)
for t in (ev('statement', 1), ev('statement', 1) + 0.9, ev('statement', 1) + 1.8):
    if t < S('statement') + Dd('statement') - 0.2:
        SFX.add(A.pen_scratch(0.35), t, 0.06, pan=0.3)
# cut: three snips of the scissors
for i, t in enumerate([ev('cut', 0), ev('cut', 0) + 0.6, ev('cut', 1)]):
    snip(t, 0.06, pan=-0.2 + i * 0.2)
    SFX.add(A.air(0.3, 0.01, 0.2), t + 0.1, 0.015)
SFX.add(A.whoosh(0.7, 500, 2200, 0.3, -0.5) * 0.25, ev('cut', 2) - 0.2, 0.05)
# trial: ticket appears, calendar tick, bell rings on day seven, ticket falls
pop(ev('trial', 0), 0.05, 1.1)
for i in range(6):
    SFX.add(A.pen_scratch(0.1), ev('trial', 1) + i * 0.28, 0.035, pan=0.2)
SFX.add(A.bell('G6', 1.6, 0.6), ev('trial', 2), 0.06, send=0.5)
SFX.add(A.bell('D7', 1.2, 0.4), ev('trial', 2) + 0.06, 0.04, send=0.5)
thud(ev('trial', 3), 0.05)
# found: tickets leave, a stack drops
for i, t in enumerate([ev('found', 0), ev('found', 1)]):
    SFX.add(A.whoosh(0.5, 600, 2000, -0.4 + i * 0.4, 0.4) * 0.3, t, 0.05)
# work: coins into the money box
for i in range(3):
    t = ev('work', i)
    SFX.add(A.whoosh(0.5, 400, 1600, -0.3, 0.3) * 0.2, t - 0.3, 0.04)
    clink(t, 0.06, pan=0.2 * i, low=True)
    thud(t + 0.05, 0.03)
SFX.add(A.shimmer(['B6', 'D7', 'G7'], 1.8, 0.05, 1.4), ev('work', 2), 0.025, send=0.6)
# final: the tap shuts, a tick
SFX.add(A.wood_click(1.4), S('final') + 0.85, 0.07, pan=-0.6)
SFX.add(A.tick(1.2, 0.05, 0.5), S('final') + 0.88, 0.05, pan=-0.6)
SFX.add(A.pen_scratch(0.2), S('final') + 1.1, 0.05, pan=-0.6)
# end card
SFX.add(A.bell('G6', 3.0, 1.2), BRAND + 0.3, 0.07, send=0.6)
SFX.add(A.shimmer(['D7', 'G7'], 2.4, 0.1, 1.8), BRAND + 0.3, 0.03, send=0.6)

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
