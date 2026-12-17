"""SOMEWHERE TO LAND (tryzon): house-sound score + sound design + voiceover mix.
One steady E major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key after the last tryzon videos' F, G, Bb and D major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/tryzon7/timeline.json):
a phone glow and scroll ticks, a basket ping, price-pill pops, a parcel drop, a calendar flick, stopwatch ticks, the gate arm,
pen scratches on the list, sand through the hourglass, strike-throughs, coins into the jar, the tally and the pause.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon7.py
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
T = json.load(open('src/tryzon7/timeline.json'))
VO, OUT, PUB = 'audio/tryzon7/tryzon7-paced.wav', 'audio/tryzon7', 'public/tryzon7/final.wav'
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
BPM = 88
b = 60 / BPM
bar = 4 * b
PROG = [['E2', 'B2', 'G#3', 'B3'], ['C#2', 'G#2', 'E3', 'G#3'], ['A1', 'E2', 'C#3', 'E3'], ['B1', 'F#2', 'D#3', 'F#3']]
PIANO = [['G#5', 'B5', 'E6'], ['E5', 'G#5', 'C#6'], ['E5', 'A5', 'C#6'], ['D#5', 'F#5', 'B5']]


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
MUS.add(A.supersaw_pad(['E3', 'B3', 'E4', 'G#4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['B5', 'E6', 'G#6']):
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


# car: drives in (engine hum), the noise rattles, the mechanic's £300 pill
SFX.add(A.rumble(1.2, 0.2, 0.6, 110), S('car') + 0.05, 0.05, pan=-0.4)
for j in range(10):
    SFX.add(A.tick(0.9 + 0.2 * (j % 3), 0.03, 0.4), ev('car', 0) + j * 0.07, 0.03, pan=-0.1)
pop(ev('car', 2), 0.06, 1.1)
SFX.add(A.bell('E6', 1.0, 0.3), ev('car', 2) + 0.05, 0.03, send=0.4)
# card: the empty pot (hollow knock), the card slides in, reader beep, -£300
pop(ev('card', 0), 0.04, 0.6)
SFX.add(A.air(0.5, 0.05, 0.4), ev('card', 1) - 0.6, 0.02, pan=0.5)
snip(ev('card', 1) - 0.05, 0.05, pan=0.3)
SFX.add(A.blip(1760, 0.25), ev('card', 1) + 0.42, 0.045, pan=0.3, send=0.3)
SFX.add(A.blip(1320, 0.3), ev('card', 1) + 0.55, 0.03, pan=0.3, send=0.3)
# then: boiler thud, invite flutter, phone drop and crack
thud(ev('then', 0) + 0.4, 0.07, pan=-0.4)
flick(ev('then', 1) + 0.3, 0.05)
SFX.add(A.wood_click(1.4), ev('then', 2) + 0.4, 0.05, pan=0.4)
SFX.add(A.paper_flick() * 0.6, ev('then', 3), 0.05, pan=0.4)
for j in range(5):
    SFX.add(A.tick(2.4 - 0.1 * j, 0.015, 0.05), ev('then', 3) + 0.02 + j * 0.03, 0.035, pan=0.4)
# lands: three drops onto the stack, coins knocked off (clinks)
for h in range(3):
    th = ev('lands', 1) + h * 0.45
    thud(th, 0.045)
    for c in range(2):
        clink(th + 0.12 + c * 0.1, 0.035, pan=-0.3 + 0.3 * c, low=True)
pop(ev('lands', 2), 0.04, 1.0)
# spoken: three tags pop
pop(ev('spoken', 1), 0.045, 1.0, pan=-0.3)
pop(ev('spoken', 1) + 0.4, 0.045, 1.1)
pop(ev('spoken', 2), 0.045, 1.2, pan=0.3)
# pot: it appears, the label, two strike-throughs, the glow
thud(ev('pot', 0) + 0.2, 0.04)
SFX.add(A.bell('B6', 0.9, 0.25), ev('pot', 1) + 0.05, 0.03, send=0.4)
for i in (2, 3):
    SFX.add(A.pen_scratch(0.22), ev('pot', i) + 0.2, 0.04, pan=-0.4 if i == 2 else 0.4)
    SFX.add(A.pen_scratch(0.22), ev('pot', i) + 0.45, 0.04, pan=-0.4 if i == 2 else 0.4)
SFX.add(A.shimmer(['E6', 'G#6', 'B6'], 1.2, 0.05, 0.8), ev('pot', 4), 0.025, send=0.5)
# weekly: coins drop in, the total rolls, the year lands
t0, t1 = ev('weekly', 0), ev('weekly', 3)
for j in range(16):
    clink(t0 + (t1 - t0) * j / 16 + rng.uniform(0, 0.05), 0.025 + 0.012 * j / 16, pan=-0.3)
pop(ev('weekly', 2), 0.04, 1.1, pan=0.3)
SFX.add(A.bell('G#6', 1.4, 0.4), ev('weekly', 3) + 0.05, 0.045, send=0.5)
# calm: the noise again (softer), three coins hop across, a settled chord
for j in range(8):
    SFX.add(A.tick(0.9 + 0.2 * (j % 3), 0.03, 0.4), ev('calm', 0) + j * 0.07, 0.022, pan=-0.3)
for c in range(3):
    clink(ev('calm', 1) + 0.25 + c * 0.15, 0.04, pan=0.3 - 0.3 * c)
SFX.add(A.bell('E6', 1.2, 0.4), ev('calm', 2), 0.035, send=0.5)
# land: the phone drops and cracks on the floor; the second is caught by the pot
SFX.add(A.whoosh(0.4, 1800, 500, 0, 0) * 0.25, ev('land', 0) - 0.3, 0.04)
thud(ev('land', 0) + 0.15, 0.06, pan=-0.4)
for j in range(5):
    SFX.add(A.tick(2.4 - 0.1 * j, 0.015, 0.05), ev('land', 0) + 0.17 + j * 0.03, 0.035, pan=-0.4)
SFX.add(A.whoosh(0.4, 1800, 500, 0, 0) * 0.25, ev('land', 1), 0.04, pan=0.4)
SFX.add(A.whoosh(0.5, 300, 1500, 0.6, 0.2) * 0.25, ev('land', 2), 0.04)
SFX.add(A.bell('B5', 1.6, 0.5), ev('land', 2) + 0.3, 0.045, pan=0.4, send=0.6)
# final: the closing line
SFX.add(A.air(1.6, 0.3, 1.2), S('final') + 0.2, 0.012)
pop(S('final') + 0.45, 0.03, 1.2, pan=0.4)
# end card
SFX.add(A.bell('B5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['E6', 'B6', 'G#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
