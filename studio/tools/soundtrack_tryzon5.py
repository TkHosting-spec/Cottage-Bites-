"""GIVE IT TWO DAYS (tryzon): house-sound score + sound design + voiceover mix.
One steady Bb major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key after the last two tryzon videos' F and G major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/tryzon5/timeline.json):
a phone glow and scroll ticks, a basket ping, price-pill pops, a parcel drop, a calendar flick, stopwatch ticks, the gate arm,
pen scratches on the list, sand through the hourglass, strike-throughs, coins into the jar, the tally and the pause.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon5.py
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

A.reseed(20261216)
rng = np.random.default_rng(47)
T = json.load(open('src/tryzon5/timeline.json'))
VO, OUT, PUB = 'audio/tryzon5/tryzon5-paced.wav', 'audio/tryzon5', 'public/tryzon5/final.wav'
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
PROG = [['Bb1', 'F2', 'D3', 'F3'], ['G1', 'D2', 'Bb2', 'D3'], ['Eb2', 'Bb2', 'G3', 'Bb3'], ['F1', 'C2', 'A2', 'C3']]
PIANO = [['D5', 'F5', 'Bb5'], ['D5', 'G5', 'Bb5'], ['Eb5', 'G5', 'Bb5'], ['C5', 'F5', 'A5']]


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
MUS.add(A.supersaw_pad(['Bb2', 'F3', 'Bb3', 'D4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['F5', 'Bb5', 'D6']):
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

# late: the phone glows, the feed scrolls (soft ticks), the basket badge pings
SFX.add(A.air(1.4, 0.2, 1.0), ev('late', 0), 0.012)
for j in range(14):
    SFX.add(A.tick(2.4, 0.02, 0.08), ev('late', 1) + j * 0.18, 0.02, pan=0.1)
SFX.add(A.blip(980, 0.22), ev('late', 2), 0.04, send=0.4)
pop(ev('late', 2) + 0.2, 0.035, 1.3, pan=0.3)
# excuses: the buy button, three pills pop
pop(S('excuses') + 0.15, 0.04, 1.0)
for i in range(3):
    pop(ev('excuses', i), 0.045, 1.1 + 0.12 * i, pan=(-0.5, 0.5, -0.4)[i])
pop(S('excuses') + 0.35, 0.03, 1.5, pan=0.4)
# parcel: the click to buy, the box drops and lands, the calendar flicks, the "?" and dust
SFX.add(A.blip(1200, 0.12), ev('parcel', 0), 0.04, send=0.3)
SFX.add(A.whoosh(0.5, 300, 1200, -0.3, -0.3) * 0.3, ev('parcel', 0) + 0.25, 0.05)
thud(ev('parcel', 0) + 0.8, 0.07, pan=-0.3)
flick(ev('parcel', 1) - 0.25, 0.05)
SFX.add(A.air(1.2, 0.1, 1.0), ev('parcel', 2), 0.012)
# timer: the coin is crossed out, the stopwatch ticks ten seconds, a bell on "ten"
SFX.add(A.whoosh(0.3, 800, 2500, 0.0, 0.0) * 0.3, ev('timer', 0) + 0.2, 0.04)
t0, t1 = ev('timer', 1), ev('timer', 2) + 0.6
for j in range(20):
    SFX.add(A.tick(2.2 if j % 2 else 1.8, 0.03, 0.1), t0 + j * (t1 - t0) / 20, 0.03, pan=0.1 if j % 2 else -0.1)
SFX.add(A.bell('F6', 1.0, 0.3), ev('timer', 2) + 0.1, 0.04, send=0.5)
# gate: the basket rolls, the arm drops with a clack
SFX.add(A.air(0.9, 0.05, 0.6), S('gate') + 0.1, 0.015, pan=-0.5)
SFX.add(A.whoosh(0.4, 200, 900, 0.0, 0.0) * 0.3, ev('gate', 0) - 0.05, 0.05)
thud(ev('gate', 0) + 0.35, 0.06, pan=-0.1)
pop(ev('gate', 1), 0.045, 0.9)
# list: the notepad slides up, four rows written (pen scratches), date / price pops
for i in range(4):
    tt = ev('list', 0) + i * 0.55
    for j in range(3):
        SFX.add(A.air(0.12, 0.01, 0.08), tt + j * 0.09, 0.03, pan=0.2)
pop(ev('list', 1), 0.04, 1.2, pan=-0.3)
pop(ev('list', 2), 0.04, 1.35, pan=0.3)
# wait: sand runs, the hourglass turns, the tick, "no guilt"
SFX.add(A.air(3.0, 0.3, 1.0), S('wait') + 0.3, 0.014)
SFX.add(A.whoosh(0.5, 300, 1100, -0.3, 0.3) * 0.3, ev('wait', 1) + 0.45, 0.05)
thud(ev('wait', 1) + 0.85, 0.04)
SFX.add(A.bell('Bb5', 0.9, 0.3), ev('wait', 2) + 0.4, 0.035, send=0.5)
pop(ev('wait', 3), 0.045, 1.0)
# fade: strike-throughs, coins clink into the jar, "money stays"
for i in (0, 2, 3):
    SFX.add(A.whoosh(0.35, 1200, 4000, -0.2, 0.2) * 0.25, ev('fade', 0) + i * 0.35, 0.04, pan=-0.3)
t0, t1 = ev('fade', 1), ev('fade', 2) + 0.6
for j in range(15):
    clink(t0 + j * (t1 - t0) / 15, 0.03, pan=0.5)
SFX.add(A.shimmer(['D6', 'F6', 'Bb6'], 1.4, 0.05, 1.0), ev('fade', 2) + 0.1, 0.03, send=0.5)
# tally: the calendar, five rows tick in, the sum
flick(S('tally') + 0.1, 0.04)
for i in range(5):
    pop(ev('tally', 1) - 0.3 + i * 0.24, 0.035, 1.0 + 0.06 * i, pan=-0.3)
SFX.add(A.whoosh(0.5, 600, 2400, -0.4, 0.4) * 0.3, ev('tally', 2) - 0.3, 0.05)
SFX.add(A.bell('D6', 1.1, 0.35), ev('tally', 2) + 0.3, 0.04, send=0.5)
# pause: "sacrifice" struck through, the pause symbol settles
pop(ev('pause', 0), 0.04, 0.9)
SFX.add(A.whoosh(0.3, 1200, 4000, -0.2, 0.2) * 0.25, ev('pause', 0) + 0.5, 0.04)
SFX.add(A.shimmer(['Bb5', 'D6', 'F6'], 1.8, 0.1, 1.2), ev('pause', 1) - 0.1, 0.035, send=0.6)
thud(ev('pause', 1) + 0.1, 0.035)
# final: the phone dims, the closing line
SFX.add(A.air(1.6, 0.3, 1.2), S('final') + 0.2, 0.012)
# end card
SFX.add(A.bell('Bb5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['F6', 'Bb6', 'D7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
