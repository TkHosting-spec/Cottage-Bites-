"""PAY WHAT GETS YOU FREE (tryzon 10): house-sound score + sound design + voiceover mix.
One steady C major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key after the earlier tryzon videos' F, G, Bb, D, E and A major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/tryzon10/timeline.json):
the statement and card, the hook reeling, the £1,000 coins, month cells filling, coins dropping into the interest jar,
the cards shuffling, the direct-debit switch and monthly ticks, footsteps out of the pit, scissors cutting the card.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon10.py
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

A.reseed(20261223)
rng = np.random.default_rng(71)
T = json.load(open('src/tryzon10/timeline.json'))
VO, OUT, PUB = 'audio/tryzon10/tryzon10-paced.wav', 'audio/tryzon10', 'public/tryzon10/final.wav'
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
PROG = [['C2', 'G2', 'E3', 'G3'], ['A1', 'E2', 'C3', 'E3'], ['F1', 'C2', 'A2', 'C3'], ['G1', 'D2', 'B2', 'D3']]
PIANO = [['E5', 'G5', 'C6'], ['E5', 'A5', 'C6'], ['F5', 'A5', 'C6'], ['D5', 'G5', 'B5']]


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
MUS.add(A.supersaw_pad(['C3', 'G3', 'C4', 'E4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['G5', 'C6', 'E6']):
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


# bill: the statement lands, the card drops, the minimum row lights, a relieved chime
flick(S('bill') + 0.2, 0.04)
thud(S('bill') + 0.75, 0.04, pan=0.4)
pop(ev('bill', 1), 0.03, 1.2, pan=-0.1)
SFX.add(A.bell('G6', 0.9, 0.3), ev('bill', 2), 0.025, pan=-0.2, send=0.4)
# hook: the line drops in, the hook reels up
SFX.add(A.whoosh(0.5, 1800, 600, 0.2, 0.2) * 0.3, ev('hook', 0) - 0.1, 0.03)
for j in range(14):
    SFX.add(A.tick(2.6, 0.015, 0.06), ev('hook', 2) + j * 0.09, 0.016, pan=0.2)
pop(ev('hook', 3), 0.025, 1.3, pan=0.6)
# balance: the £1,000 pill, coins falling, the card, the rate
pop(ev('balance', 0), 0.035, 1.1)
for j in range(6):
    clink(ev('balance', 0) + 0.15 + j * 0.13, 0.02, pan=-0.3 + 0.12 * j)
SFX.add(A.shimmer(['E6', 'G6'], 0.8, 0.05, 0.6), ev('balance', 1), 0.02, send=0.4)
pop(ev('balance', 2), 0.03, 1.4, pan=0.4)
# years: month cells fill, a soft dull bell on 5.5 years
pop(ev('years', 0), 0.025, 1.2, pan=-0.6)
for j in range(33):
    SFX.add(A.tick(1.9, 0.015, 0.06), ev('years', 1) + (ev('years', 2) + 0.6 - ev('years', 1)) * j / 33, 0.013, pan=0.2)
SFX.add(A.bell('A5', 1.4, 0.5), ev('years', 2) + 0.5, 0.03, pan=0.1, send=0.4)
# interest: coins drop into the jar
for j in range(16):
    clink(ev('interest', 0) + (ev('interest', 1) + 1.2 - ev('interest', 0)) * j / 16, 0.025, pan=0.35, low=True)
pop(ev('interest', 1) + 0.4, 0.03, 1.1, pan=0.35)
pop(ev('interest', 2), 0.025, 1.0, pan=-0.35)
# more: three cards slide in, the dearest lifts and glows
for j in range(3):
    flick(S('more') + 0.1 + j * 0.1, 0.025)
pop(ev('more', 0), 0.03, 1.2, pan=-0.4)
pop(ev('more', 1), 0.025, 1.3, pan=-0.4)
SFX.add(A.shimmer(['C7', 'E7'], 0.9, 0.05, 0.7), ev('more', 2), 0.025, pan=0.3, send=0.5)
# faster: 24 cells fill fast, a tick, the jar empties
pop(ev('faster', 0), 0.03, 1.2, pan=-0.3)
for j in range(24):
    SFX.add(A.tick(2.1, 0.015, 0.06), ev('faster', 0) + 0.4 + (ev('faster', 1) + 0.2 - ev('faster', 0)) * j / 24, 0.013, pan=-0.3)
SFX.add(A.bell('C6', 0.8, 0.25), ev('faster', 1) + 0.5, 0.03, pan=-0.3, send=0.4)
SFX.add(A.whoosh(0.8, 1600, 400, 0.4, 0.4) * 0.3, ev('faster', 2), 0.025)
# auto: the switch clicks on, twelve monthly ticks
SFX.add(A.wood_click(1.6), ev('auto', 1) + 0.2, 0.05, pan=-0.3)
SFX.add(A.blip(1046, 0.15), ev('auto', 1) + 0.22, 0.02, pan=-0.3)
for j in range(12):
    SFX.add(A.bell(2093 if j % 2 else 2349, 0.15, 0.05), ev('auto', 1) + 0.5 + j * 0.12, 0.009, pan=0.3)
# out: footsteps up the steps, a lift on "out"
for j in range(5):
    SFX.add(A.wood_click(0.9 + 0.08 * j), ev('out', 1) + 0.3 + j * 0.3, 0.03, pan=0.1 + 0.05 * j)
SFX.add(A.shimmer(['G6', 'C7'], 1.0, 0.05, 0.8), ev('out', 2) + 0.4, 0.025, pan=0.3, send=0.5)
# final: the scissors cut the card
SFX.add(A.air(1.6, 0.3, 1.2), S('final') + 0.2, 0.012)
snip(S('final') + 1.05, 0.06)
snip(S('final') + 1.25, 0.06)
SFX.add(A.bell('C6', 1.6, 0.5), T['split2'] + 0.1, 0.035, send=0.5)
# end card
SFX.add(A.bell('G5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['C7', 'E7', 'G7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
