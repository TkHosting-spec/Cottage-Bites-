"""DISCIPLINE HAS A BEDTIME: score + sound design + voiceover mix.
A new key (B minor / D major; the last two used E minor / G major and C minor / E-flat): a restless B minor for late-night
scrolling, near silence under the snoozes, a low minor for "more discipline", one held chord for "here's how I see it", a soft
pulse while tomorrow's energy drains, warm D major once the phone goes down, and a dawn resolution, winding down with the
shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_stuck.py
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
rng = np.random.default_rng(113)
TLN = json.load(open('src/stuck/timeline_lines.json'))
WDS = json.load(open('src/stuck/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/stuck/paced.wav', 'audio/stuck', 'public/stuck/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
LS = lambda l: TLN[l][0] + VO_OFF  # noqa: E731
LE = lambda l: TLN[l][1] + VO_OFF  # noqa: E731
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")  # noqa: E731


def wd(l, s, frac=0.5, nth=1):
    alts = s.split('|')
    for w in WDS[l]:
        if norm(w[0]) in alts:
            nth -= 1
            if nth == 0:
                return max(w[1] + VO_OFF, LS(l))
    return LS(l) + (LE(l) - LS(l)) * frac


AT = LE(9) + 0.95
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

# ------------------------------------------------------------------ music: sections that follow the story
BPM = 74
b = 60 / BPM
bar = 4 * b
MINOR = ([['F1', 'C2', 'G#2', 'C3'], ['C#2', 'G#2', 'F3', 'G#3'], ['A#1', 'F2', 'C#3', 'F3'], ['C2', 'G2', 'E3', 'G3']],
         [['F4', 'G#4', 'C5'], ['F4', 'G#4', 'C#5'], ['F4', 'A#4', 'C#5'], ['E4', 'G4', 'C5']])
MAJOR = ([['G#1', 'D#2', 'C3', 'D#3'], ['D#2', 'A#2', 'G3', 'A#3'], ['F1', 'C2', 'G#2', 'C3'], ['C#2', 'G#2', 'F3', 'G#3']],
         [['C4', 'D#4', 'G#4'], ['A#3', 'D#4', 'G4'], ['C4', 'F4', 'G#4'], ['C#4', 'F4', 'G#4']])


def section(t0, t1, key, vel=1.0, cut=(800, 2800), seed=40, pad=True, bass=True, piano=True, ticks=True, step=0.66):
    prog, pno = key
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        dd = min(bar, t1 - t)
        if pad:
            MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55)
        if bass:
            MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel)
        if piano:
            for j, nm in enumerate(pno[n % 4]):
                if t + j * b * step < t1:
                    MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * step, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65)
        if ticks:
            for j in range(8):
                tj = t + j * b / 2
                if tj >= t1:
                    break
                MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2)
        t += bar
        n += 1


T = dict(
    busy0=wd(0, 'busy', 0.1), day=wd(0, 'day', 0.25), nothing=wd(0, 'nothing', 0.85),
    forty=wd(1, 'forty', 0.1), answered=wd(1, 'answered', 0.25), calls=wd(1, 'calls', 0.45), folder=wd(1, 'folder', 0.7), organised=wd(1, 'organised', 0.9),
    busy2=wd(2, 'busy', 0.3), productive=wd(2, 'productive', 0.45), not_=wd(2, 'not', 0.7), same=wd(2, 'same', 0.85),
    shop=wd(3, 'shop', 0.25), reply=wd(3, 'reply', 0.4), font=wd(3, 'font', 0.55), files=wd(3, 'files', 0.7), idea=wd(3, 'idea', 0.95),
    midnight=wd(4, 'midnight', 0.15), product=wd(4, 'product', 0.4), made=wd(4, 'made', 0.95),
    stuff=wd(5, 'stuff', 0.95),
    tasks=wd(6, 'tasks', 0.1), move=wd(6, 'move', 0.7), forward=wd(6, 'forward', 0.9),
    pick=wd(7, 'pick', 0.4), task=wd(7, 'task', 0.5), first=wd(7, 'first', 0.8), hours=wd(7, 'hours', 0.95),
    barely=wd(8, 'barely', 0.85), matters=wd(8, 'matters', 0.95),
    busy9=wd(9, 'busy', 0.4), measure2=wd(9, 'measure', 0.6, 2), moved=wd(9, 'moved', 0.95),
)

# 0-1 the busy day: a restless F minor with ticks, quick steps
section(0.0, LS(2) - 0.2, MINOR, vel=0.78, seed=40, step=0.5, cut=(800, 2600))
# 2 "here's how I see it": one held chord, a note on "same"
MUS.add(A.supersaw_pad(['F1', 'C2', 'G#2'], LS(3) - LS(2) + 0.6, 0.8, 1.0, (420, 1200), 61), LS(2) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('C5', 0.5, 4.0), T['same'], 0.16, send=0.8)
# 3 the little tasks: busy minor pulse
section(LS(3) - 0.1, LS(4) - 0.2, MINOR, vel=0.82, seed=46, cut=(800, 2400))
# 4-5 midnight, nothing made: near silence, a low chord
MUS.add(A.supersaw_pad(['C#2', 'G#2', 'F3'], LS(6) - LS(4) + 0.6, 0.8, 1.0, (380, 1000), 63), LS(4) - 0.25, 0.05, send=0.7)
MUS.add(A.felt_piano('G#4', 0.5, 4.0), T['made'], 0.16, send=0.8)
# 6-7 moving forward, the one task: warm A-flat major
section(LS(6) - 0.1, LS(8) - 0.2, MAJOR, vel=0.88, seed=58, cut=(900, 3000), step=0.66)
# 8 your best hours: a slow build
section(LS(8) - 0.1, LS(9) - 0.2, MAJOR, vel=0.9, seed=66, ticks=False, cut=(900, 3200), step=0.75)
# 9 what moved: the resolution, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['G#1', 'D#2', 'G#2', 'C3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['D#4', 'G#4', 'C5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)
def pop(t, g=0.05, pitch=1.0, pan=0.0):
    SFX.add(A.wood_click(pitch), t, g, pan=pan)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def whoosh(t, d=0.6, g=0.05, lo=300, hi=1500, p0=0.4, p1=-0.3):
    SFX.add(A.whoosh(d, lo, hi, p0, p1) * 0.3, t, g)


for l in range(1, 10):
    whoosh(LS(l) - 0.6, 0.8, 0.04)
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
# 0: the wheel whirring faster, a dull blip on "nothing"
for j in range(20):
    SFX.add(A.tick(1.4 + 0.02 * j, 0.02, 0.1), T['busy0'] - 0.3 + j * max(0.07, 0.2 - j * 0.008), 0.012, pan=0.15)
SFX.add(A.blip(175, 0.3), T['nothing'], 0.022, send=0.3)
# 1: envelopes landing, three call rings, the folder squaring up
for j in range(12):
    pop(T['forty'] - 0.2 + j * (T['answered'] + 0.4 - T['forty']) / 12, 0.018, 1.5, pan=-0.35)
for j in range(3):
    SFX.add(A.bell(1760, 0.18, 0.06), T['calls'] - 0.3 + j * 0.22, 0.012)
SFX.add(A.paper_flick(), T['organised'] - 0.4, 0.035, pan=0.4)
# 2: one bar shoots up, the other barely moves
SFX.add(A.riser(1.0, 300, 1200) * 0.4, T['busy2'] - 0.3, 0.02)
SFX.add(A.blip(523, 0.15), T['productive'], 0.018)
# 3: the shop opens, four little tasks pop in
pop(T['shop'] - 0.5, 0.035, 1.0)
for k, pn in (('reply', -0.4), ('font', 0.4), ('files', -0.3), ('idea', 0.3)):
    pop(T[k] - 0.3, 0.03, 1.3, pan=pn)
# 4: midnight, an empty outline
SFX.add(A.blip(392, 0.3), T['midnight'], 0.022, send=0.3)
SFX.add(A.shimmer(['C6', 'F6'], 1.0, 0.05, 0.8), T['product'] - 0.4, 0.014, send=0.5)
# 5: the heap of little tasks dropping
for j in range(24):
    pop(LS(5) - 0.1 + j * 0.09, 0.012, 1.2 + 0.02 * (j % 5), pan=-0.3)
# 6: gears turning, one block sliding forward
for j in range(10):
    SFX.add(A.wood_click(1.0), T['tasks'] + j * 0.28, 0.01, pan=-0.4)
SFX.add(A.whoosh(1.0, 200, 900, -0.2, 0.4) * 0.3, T['move'] - 0.2, 0.035)
thud(T['forward'] + 0.6, 0.035, pan=0.3)
# 7: the one task lifts, "first"
SFX.add(A.riser(1.2, 300, 1400) * 0.4, T['pick'] - 0.3, 0.022)
SFX.add(A.shimmer(['G#6', 'C7'], 1.0, 0.05, 0.8), T['task'] + 0.2, 0.02, send=0.5)
pop(T['first'] - 0.2, 0.035, 1.0)
# 8: the hourglass pours; the stream turns to the one block
SFX.add(A.riser(2.5, 250, 900) * 0.4, T['barely'] - 0.6, 0.02)
SFX.add(A.blip(831, 0.2), T['matters'] + 0.2, 0.02, send=0.3)
# 9: the wheel stops, the product is made
for j in range(8):
    SFX.add(A.tick(1.2, 0.02, 0.1), T['busy9'] - 0.3 + j * (0.12 + j * 0.04), 0.01)
SFX.add(A.reverse_swell(1.2, 400, 3000) * 0.4, T['measure2'] - 1.0, 0.02)
SFX.add(A.shimmer(['C6', 'D#6', 'G#6'], 2.0, 0.1, 1.4), T['moved'] - 0.1, 0.035, send=0.6)
SFX.add(A.bell('G#4', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['D#6', 'G#6', 'C7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
