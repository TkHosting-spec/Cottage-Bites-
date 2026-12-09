"""THE PRICE OF LOOKING SUCCESSFUL: house sound (one steady score section, voice -16 LUFS, score 8 dB under, master -14 LUFS /
-1.2 dBTP, as the soundtrack_first1k.py template). Groove in E minor at 108 BPM (soft kick, light snaps, airy hats, sub bass,
plucked chords, a warm pad; a sparse felt-piano figure only where the voice rests), resolving to G major under the crown bell.
Sound design on every on-screen action, cued from the word times (src/looking/words.json): coins landing, the house front's
gloss and its hollow knock when it turns out to be a board, the pay rise ticking up and draining away, price tags, the stage
light, seats lighting and going dark, windows, the camera shutter and likes, the watch glint, payment pops, flat lines, the key,
the years rolling, coins growing, the house front landing and squeezing the coins out, falling flat, the coins springing back.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_looking.py <voice.wav> <out_dir> <public_wav>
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

VO, OUT, PUB = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
A.reseed(20261211)
rng = np.random.default_rng(23)
HERE = os.path.dirname(os.path.abspath(__file__))
WD = json.load(open(os.path.join(HERE, '..', 'src', 'looking', 'words.json')))
ws = lambda li, wi: WD[li][wi][1]  # noqa: E731
END = 58.6  # keep in sync with src/looking/Looking.tsx (LK)
DUR = 61.8
N = int(DUR * SR) + SR
BEAT = 60 / 108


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


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    t = np.arange(n) / SR
    return A.filt(rng.standard_normal(n), 'highpass', 7000) * np.exp(-t / (0.06 if open_ else 0.012))


def snap():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    body = A.filt(rng.standard_normal(n), 'bandpass', [900, 4200])
    return body * np.exp(-t / 0.045) * (1 + 0.6 * np.exp(-((t - 0.011) / 0.003) ** 2) + 0.4 * np.exp(-((t - 0.022) / 0.003) ** 2))


def pop(f=900):
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 1.2 * np.exp(-t / 0.012))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.035) * np.minimum(1, t / 0.001)


def clink(f0, dur, tau):
    tt = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0), (2.32, 0.55), (4.25, 0.3), (6.7, 0.12)]
    y = sum(a * np.sin(2 * np.pi * f0 * m * tt + m) * np.exp(-tt / (tau / (1 + 0.5 * m))) for m, a in parts if f0 * m < 16000)
    return y * np.minimum(1, tt / 0.0015)


def printer(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    buzz = A.filt(rng.standard_normal(n), 'bandpass', [600, 3200]) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 38 * t)))
    return buzz * A.env_adsr(n, 0.03, 0.08)


def power_down(dur=0.8):
    tt = np.arange(int(dur * SR)) / SR
    f = 880 * np.exp(-tt * 2.2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.35) * np.minimum(1, tt / 0.005)



def flatline(dur, f=880):
    tt = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * f * tt) * A.env_adsr(len(tt), 0.02, 0.12) * 0.6


def creak(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 140 + 60 * np.sin(2 * np.pi * 1.3 * t)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.96).astype(np.float32)
    return A.filt(pulses * rng.standard_normal(n) * 0.8, 'bandpass', [500, 2500]) * A.env_adsr(n, 0.1, 0.2)


DRUM, MUS, SFX = Bus(), Bus(), Bus()
# ---------------------------------------------------------------- the groove: one steady section from the first beat to the end card
PROG = [('E2', ['E3', 'G3', 'B3']), ('C2', ['C4', 'E4', 'G3']), ('G1', ['G3', 'B3', 'D4']), ('D2', ['D4', 'F#4', 'A3'])]
nb = int((END - 0.1) / BEAT)
for b in range(nb):
    tb = 0.05 + b * BEAT
    bar = b // 4
    root, ch = PROG[bar % 4]
    if b >= 2:
        DRUM.add(A.kick(0.75), tb, 0.30)
        if b % 2 == 1:
            DRUM.add(snap(), tb, 0.10, pan=0.05, send=0.25)
        DRUM.add(hat(open_=(b % 4 == 3)), tb + BEAT / 2, 0.045 if b % 4 != 3 else 0.035, pan=0.3)
        DRUM.add(hat(), tb + BEAT * 0.75, 0.016, pan=-0.3)
    if b % 4 == 0:
        MUS.add(A.bass_note(root, BEAT * 1.6, 220, 0.8), tb, 0.13)
        MUS.add(A.bass_note(root, BEAT * 0.9, 260, 0.6), tb + BEAT * 2.5, 0.1)
        MUS.add(A.supersaw_pad(ch, BEAT * 4 + 0.4, 0.3, 0.5, (600, 1800), 40 + bar), tb, 0.022, send=0.5)
    if b % 4 in (0, 2):
        for j, nm in enumerate(ch):
            MUS.add(A.pluck(nm, 0.7, 0.9, 0.5), tb + (0.0 if b % 4 == 0 else 0.5 * BEAT) + j * 0.006, 0.045, pan=-0.3 + 0.3 * j, send=0.3)
    if b % 4 == 3:
        for j, nm in enumerate(ch):
            MUS.add(A.pluck(nm, 0.6, 0.6, 0.55), tb + 0.75 * BEAT + j * 0.006, 0.035, pan=0.3 - 0.3 * j, send=0.3)
# a sparse felt-piano figure, only in the voice's longer rests
for t0 in (10.85, 31.95, 44.1, 55.05):
    for nm, o in (('B5', 0), ('G5', 0.25), ('E5', 0.5)):
        MUS.add(A.felt_piano(nm, 0.45, 2.2), t0 + o * BEAT, 0.06, pan=0.15, send=0.55)
# the end card: the groove stops, a resolved G major pad, bass and a piano arpeggio under the crown bell
MUS.add(A.supersaw_pad(['G2', 'D3', 'G3', 'B3', 'D4'], DUR - END + 0.6, 0.4, 2.0, (800, 2600), 99), END - 0.2, 0.05, send=0.6)
MUS.add(A.bass_note('G1', 2.8, 160, 0.8), END + 0.3, 0.12)
for i, nm in enumerate(['D4', 'G4', 'B4', 'D5']):
    MUS.add(A.felt_piano(nm, 0.5, 3.5), END + 0.3 + i * 0.12, 0.08, pan=-0.3 + 0.2 * i, send=0.7)

# ---------------------------------------------------------------- sound design (cues from Looking.tsx)
W = lambda d, f0, f1, g, t, pan0=0, pan1=0: SFX.add(A.whoosh(d, f0, f1, pan0, pan1) * 0.3, t, g)  # noqa: E731


def coin(t, g=0.04, pan=0.0, k=0):
    SFX.add(clink(2050 + 110 * (k % 4), 0.9, 0.3), t, g, pan=pan, send=0.35)
    SFX.add(A.tick(1.7, 0.03, 0.4), t, g * 0.7, pan=pan)


def ticks(t0, t1, rate0=26, rate1=6, g=0.02, pitch=2.2):
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0)
        SFX.add(A.tick(pitch, 0.02, 0.15), t, g * (1 - 0.4 * u), pan=0.1)
        t += 1 / (rate0 + (rate1 - rate0) * u)


def glide(t0, t1, pan0=-0.5, pan1=0.5):
    W(t1 - t0 + 0.15, 300, 2400, 0.05, t0 - 0.05, pan0, pan1)


def shimmer(t, g=0.012, names=('E6', 'B6')):
    SFX.add(A.shimmer(list(names), 0.9, 0.05, 0.7), t, g, send=0.5)


# A: the light arrives, coins land one per word
W(0.6, 200, 1800, 0.05, 0.0, -0.6, 0)
for i in range(5):
    coin(ws(0, i) + 0.2, 0.04, -0.1 + 0.05 * i, i)
for i, d in enumerate((1.45, 1.6, 1.75)):
    coin(d, 0.035, 0.1, i + 5)
# B: the house front, its gloss, the turn, the hollow knock
glide(1.85, 2.45)
SFX.add(A.air(0.9, 0.3, 0.5) * 0.5, 1.9, 0.03)
shimmer(2.6, 0.014, ('B6', 'F#7'))
SFX.add(creak(1.0), 3.35, 0.05, pan=0.2)
W(1.0, 900, 300, 0.035, 3.3, 0.3, -0.2)
SFX.add(A.wood_click(0.55), 4.3, 0.07, send=0.4); SFX.add(A.wood_click(0.5), 4.42, 0.05, send=0.4)
# C: the pay rise ticks up, then drains away
W(0.65, 300, 2600, 0.045, 4.25)
SFX.add(pop(820), 4.75, 0.035); SFX.add(pop(700), 4.85, 0.035)
SFX.add(A.blip(1320, 0.5), 5.6, 0.045, send=0.4)
ticks(5.62, 6.3, 30, 8, 0.02)
W(0.8, 1800, 260, 0.04, 6.75)
SFX.add(A.air(0.6, 0.02, 0.5) * 0.6, ws(1, 9) - 0.05, 0.04)
SFX.add(pop(520), ws(1, 9) + 0.05, 0.04)
# D: a flat, a car, a watch, their price tags; the stage light; the seats
glide(7.8, 8.4, 0.5, -0.5)
for k in range(3):
    shimmer(ws(2, 2 * k) - 0.25, 0.012, ('E6', 'B6') if k != 1 else ('G6', 'D7'))
    W(0.4, 600, 2800, 0.03, ws(2, 2 * k) - 0.3)
for k, d in enumerate((8.75, 9.7, 10.7)):
    SFX.add(pop(1100 + 120 * k), d + 0.05, 0.04, pan=(-0.4, 0, 0.4)[k])
    SFX.add(clink(3100, 0.8, 0.22), d + 0.12, 0.025, pan=(-0.4, 0, 0.4)[k], send=0.4)
W(1.4, 1800, 300, 0.045, 11.2)
SFX.add(A.taiko(0.45), 11.97, 0.05); SFX.add(A.wood_click(1.4), 11.95, 0.05)
SFX.add(A.air(1.4, 0.05, 1.0) * 0.5, 11.97, 0.03)
for r in range(6):
    SFX.add(A.blip(880 + 110 * r, 0.4), 15.27 + r * 0.06, 0.012, pan=-0.4 + 0.16 * r, send=0.5)
SFX.add(A.reverse_swell(0.5), 15.3, 0.04)
SFX.add(A.boom(0.6, 2.5), 15.8, 0.08)
# E1: the street's windows
SFX.add(A.air(0.8, 0.05, 0.6) * 0.5, 15.9, 0.03)
for i in range(3):
    SFX.add(A.wood_click(2.1 + 0.1 * i), ws(4, 5) + i * 0.16, 0.04, pan=(-0.5, 0, 0.5)[i])
    SFX.add(A.blip(1200 + 150 * i, 0.3), ws(4, 5) + i * 0.16 + 0.02, 0.012, pan=(-0.5, 0, 0.5)[i])
# E2: the photo, the shutter, the likes
glide(17.95, 18.45)
SFX.add(A.wood_click(2.6), ws(4, 11) - 0.08, 0.05); SFX.add(snap(), ws(4, 11) - 0.06, 0.05)
ticks(ws(4, 11) - 0.1, ws(4, 11) + 1.0, 34, 6, 0.016, 2.6)
for i in range(12):
    SFX.add(pop(1300 + 60 * (i % 5)), ws(4, 11) + i * 0.09, 0.016, pan=-0.3 + 0.05 * i)
# E3: the watch glint, the meeting
glide(20.35, 20.85)
shimmer(21.0, 0.016, ('B6', 'E7'))
W(0.45, 500, 2600, 0.04, ws(4, 17) - 0.45, 0.6, 0)
SFX.add(pop(980), ws(4, 17) - 0.05, 0.04)
# E4: the seats go dark; every seat pays off its car
W(0.75, 2200, 300, 0.045, 22.6)
SFX.add(A.air(1.8, 0.6, 0.8) * 0.5, 23.7, 0.03)
for i in range(10):
    SFX.add(A.wood_click(1.6 - 0.05 * i), 24.6 + i * 0.09 + 0.03 * (i % 2), 0.03, pan=-0.5 + 0.1 * i)
SFX.add(power_down(0.9), 25.35, 0.03, send=0.3)
for i in range(18):
    SFX.add(pop(760 + 40 * (i % 6)), 25.97 + i * 0.055, 0.025, pan=-0.6 + 0.07 * i)
# F: the numbers that don't move
glide(27.3, 27.9, 0.5, -0.5)
for i in range(3):
    SFX.add(pop(700 + 80 * i), 27.97 + i * 0.14, 0.025)
SFX.add(flatline(0.62, 880), 29.62, 0.02, send=0.3)
SFX.add(flatline(0.65, 880), 30.32, 0.02, send=0.3)
for j in range(6):
    SFX.add(A.tick(1.2 - 0.08 * j, 0.04, 0.4), 31.15 + (j + 0.9) * 0.7 / 6, 0.03)
# G: the same pay, the same key, ten years, coins growing quietly
glide(32.1, 32.7, 0.5, -0.5)
SFX.add(pop(900), 32.6, 0.03); SFX.add(pop(900), 32.9, 0.03)
SFX.add(A.blip(1480, 0.4), 33.47, 0.03); SFX.add(A.blip(1480, 0.4), 34.17, 0.03)
SFX.add(A.air(0.5, 0.05, 0.4) * 0.5, 35.85, 0.025)
for i in range(4):
    SFX.add(clink(3400 + 200 * i, 0.5, 0.15), 36.2 + i * 0.07, 0.014, pan=0.2, send=0.3)
ticks(36.95, 37.75, 14, 30, 0.018, 1.8)
SFX.add(A.blip(1320, 0.5), 37.78, 0.035, send=0.4)
def inv(f, y):
    lo, hi = 0.0, 1.0
    for _ in range(30):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) < y else (lo, mid)
    return (lo + hi) / 2


growE, squeezeE = A.cubic_bezier(0.3, 0, 0.4, 1), A.cubic_bezier(0.4, 0, 0.3, 1)
for j in range(30):
    coin(38.05 + 2.35 * inv(growE, (j + 1) / 30) + 0.12, 0.02 + 0.01 * (j % 2), 0.05 * ((j % 3) - 1), j)
for j in range(4):
    coin(40.9 + j * 0.95, 0.018, 0.0, j)
SFX.add(A.air(2.0, 0.6, 0.8) * 0.5, 40.7, 0.028)
# the house front lands, squeezes the coins out, falls flat; the coins spring back
W(1.7, 2600, 200, 0.05, 44.8)
SFX.add(A.boom(0.9, 3.0), 46.5, 0.1); SFX.add(A.taiko(0.7), 46.5, 0.07); SFX.add(A.wood_click(0.5), 46.5, 0.06)
for i in range(6):
    coin(46.52 + i * 0.03, 0.012, (-0.3, 0.3)[i % 2], i)
SFX.add(A.rumble(3.3, 0.8, 0.6), 48.6, 0.06)
SFX.add(creak(3.0), 48.8, 0.05)
for j in range(12, 34):
    coin(48.7 + 3.1 * inv(squeezeE, (34 - j) / 22) + 0.02, 0.022, (-0.6, 0.6)[j % 2], j)
W(0.5, 300, 1500, 0.04, 54.1)
SFX.add(A.wood_click(0.45), 54.58, 0.08, send=0.4); SFX.add(A.boom(0.6, 2.0), 54.58, 0.06)
for j in range(14):
    coin(54.7 + j * 0.065, 0.022, 0.05 * ((j % 3) - 1), j)
SFX.add(A.shimmer(['E6', 'B6', 'E7'], 1.2, 0.2, 0.8), 54.8, 0.012, send=0.5)
SFX.add(A.air(1.0, 0.3, 0.6) * 0.5, 55.0, 0.025)
# the light flies into the crown
W(0.7, 2400, 300, 0.04, END - 0.6)
SFX.add(A.bell('G6', 3.0, 1.2), END + 0.35, 0.055, send=0.6)
SFX.add(A.shimmer(['D6', 'G6', 'B6'], 2.4, 0.05, 1.8), END + 0.35, 0.022, send=0.6)

# ---------------------------------------------------------------- mix (house template)
M = int(DUR * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
v[: min(M, len(vo))] = vo[:M]
# gentle ducking of the music under the voice (attack 40 ms, release 350 ms, up to -4 dB)
env = np.abs(v)
win = int(0.03 * SR)
env = np.convolve(env, np.ones(win) / win, mode='same')
lvl = np.clip((20 * np.log10(env + 1e-6) + 50) / 20, 0, 1)
duck = np.ones(M, np.float32)
a_c, r_c = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.35 * SR))
g = 0.0
dk = np.empty(M, np.float32)
for i in range(M):
    x = lvl[i]
    g = a_c * g + (1 - a_c) * x if x > g else r_c * g + (1 - r_c) * x
    dk[i] = g
duck = 10 ** (-4 * dk / 20)
hall = A.make_ir(2.0, 0.8, 0.4, 0.02, 9).astype(np.float32)
music = (DRUM.x + MUS.x) + np.stack([fftconvolve((DRUM.send + MUS.send)[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.5
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2).astype(np.float32)[:M], A.filt(sfx, 'highpass', 30, 2).astype(np.float32)[:M]
music *= duck[:, None]
bed = music * 1.0 + sfx * 1.6
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed *= 10 ** ((-24.0 - A.lufs_integrated(bed)) / 20)
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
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
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s')
