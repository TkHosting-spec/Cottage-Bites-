"""WALK INTO THE ROOM DIFFERENTLY: score + sound design + voiceover mix.
A new key (C minor / E-flat major; the last video used E minor / G major): a sparse, hesitant C minor for walking in and
apologising, one held chord for two equal people, warm E-flat for the one who says what they'd do, a low minor for the one
proving, near silence on "different starting point", warmth for confidence, quick plucks for the pitch, the call and the first
day, and a resolution on the last line, winding down with the shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_room.py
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

A.reseed(20261221)
rng = np.random.default_rng(91)
TLN = json.load(open('src/room/timeline_lines.json'))
WDS = json.load(open('src/room/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/room/paced.wav', 'audio/room', 'public/room/final.wav'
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
BPM = 76
b = 60 / BPM
bar = 4 * b
MINOR = ([['C2', 'G2', 'D#3', 'G3'], ['G#1', 'D#2', 'C3', 'D#3'], ['F1', 'C2', 'G#2', 'C3'], ['G1', 'D2', 'B2', 'D3']],
         [['C5', 'D#5', 'G5'], ['C5', 'D#5', 'G#5'], ['C5', 'F5', 'G#5'], ['B4', 'D5', 'G5']])
MAJOR = ([['D#2', 'A#2', 'G3', 'A#3'], ['A#1', 'F2', 'D3', 'F3'], ['C2', 'G2', 'D#3', 'G3'], ['G#1', 'D#2', 'C3', 'D#3']],
         [['G4', 'A#4', 'D#5'], ['F4', 'A#4', 'D5'], ['G4', 'C5', 'D#5'], ['G#4', 'C5', 'D#5']])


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
    walk=wd(0, 'walk', 0.1), apologise=wd(0, 'apologise', 0.75),
    sorry=wd(1, 'sorry', 0.05), stupid=wd(1, 'this', 0.4), wrong=wd(1, "i'm", 0.8),
    two=wd(2, 'two', 0.45), same=wd(2, 'same', 0.6), table=wd(2, 'table', 0.9),
    says=wd(3, 'says', 0.1), asks=wd(3, 'asks', 0.45), bring=wd(3, 'bring', 0.9),
    whole=wd(4, 'whole', 0.35), proving=wd(4, 'proving', 0.6), chair=wd(4, 'chair', 0.95),
    different=wd(5, 'different', 0.55), starting=wd(5, 'starting', 0.75),
    knowing=wd(6, 'knowing', 0.55), learning=wd(6, 'learning', 0.95),
    pitch=wd(7, 'pitch', 0.1), client=wd(7, 'client', 0.35), call=wd(7, 'call', 0.45), first=wd(7, 'first', 0.65), new=wd(7, 'new', 0.95),
    better=wd(8, 'better', 0.3), stop=wd(8, 'stop', 0.6), assuming=wd(8, 'assuming', 0.7),
    walking=wd(9, 'walking', 0.2), rooms=wd(9, 'rooms', 0.35), there=wd(9, 'there', 0.95),
)

# 0-1 walking in and apologising: sparse, hesitant C minor
section(0.0, LS(2) - 0.2, MINOR, vel=0.7, seed=40, bass=False, ticks=False, step=0.8)
# 2 two equal people: one held chord, then a calm pulse
MUS.add(A.supersaw_pad(['G#1', 'D#2', 'C3'], LS(3) - LS(2) + 0.6, 0.8, 1.0, (450, 1300), 61), LS(2) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('G5', 0.5, 4.0), T['same'], 0.15, send=0.8)
# 3 the one who says what they'd do: warm E-flat major
section(LS(3) - 0.1, LS(4) - 0.2, MAJOR, vel=0.85, seed=48, cut=(900, 3000))
# 4 the one proving: low minor, no ticks
section(LS(4) - 0.1, LS(5) - 0.2, MINOR, vel=0.75, seed=52, ticks=False, cut=(600, 1800))
# 5 same ability, different start: near silence, one note on "starting"
MUS.add(A.supersaw_pad(['C2', 'G2', 'D#3'], LS(6) - LS(5) + 0.6, 0.8, 1.0, (380, 1100), 66), LS(5) - 0.25, 0.055, send=0.7)
MUS.add(A.felt_piano('D#5', 0.5, 4.0), T['starting'], 0.16, send=0.8)
# 6 confidence: warm major, balanced
section(LS(6) - 0.1, LS(7) - 0.2, MAJOR, vel=0.88, seed=58, cut=(900, 3000), step=0.75)
# 7 a pitch, a call, a first day: quick plucks over a steady pulse
section(LS(7) - 0.1, LS(8) - 0.2, MAJOR, vel=0.9, seed=62, piano=False, cut=(1000, 3400))
for j, nm in enumerate(['D#6', 'G6', 'A#6']):
    MUS.add(A.pluck(nm, 0.45, 1.6, 0.7), [T['pitch'], T['client'], T['first']][j], 0.06, pan=(j - 1) * 0.4, send=0.5)
# 8 stop assuming: steady minor turning
section(LS(8) - 0.1, LS(9) - 0.2, MINOR, vel=0.88, seed=68, cut=(800, 2600))
# 9 the last line resolves, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['D#1', 'A#1', 'D#2', 'G2'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A#4', 'D#5', 'G5']):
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
# 0: the door creaks open, light spills; the chair slides back
SFX.add(A.whoosh(1.0, 120, 600, -0.5, -0.2) * 0.3, T['walk'] - 0.2, 0.04)
SFX.add(A.air(1.5, 0.3, 1.0), T['walk'], 0.015)
SFX.add(A.wood_click(0.7), T['apologise'] + 0.2, 0.04, pan=0.2)
# 1: three bubbles pop, each a little smaller
for j, k in enumerate(['sorry', 'stupid', 'wrong']):
    SFX.add(A.blip(660 - 80 * j, 0.15), T[k] - 0.2, 0.024, pan=-0.2 + 0.2 * j, send=0.3)
# 2: two chairs, the table, two bars fill
pop(T['two'] - 0.2, 0.035, 0.9, pan=-0.4); pop(T['two'] - 0.1, 0.035, 0.9, pan=0.4)
thud(T['table'] - 0.3, 0.04)
SFX.add(A.riser(0.9, 400, 1200) * 0.4, T['same'] - 0.2, 0.02)
# 3: an idea, a question, a gift of light
SFX.add(A.shimmer(['D#7', 'G7'], 0.8, 0.05, 0.6), T['says'], 0.022, send=0.5)
SFX.add(A.blip(880, 0.15), T['asks'], 0.024, pan=0.2, send=0.3)
SFX.add(A.bell('A#5', 1.0, 0.4), T['bring'] - 0.3, 0.035, pan=0.4, send=0.5)
# 4: papers pile up; the chair drifts back
for j in range(10):
    SFX.add(A.paper_flick(), T['whole'] + j * 0.2, 0.022, pan=-0.3)
SFX.add(A.whoosh(1.0, 150, 500, 0.3, 0.5) * 0.3, T['proving'], 0.03)
# 5: two blocks; the step rises
thud(LS(5) - 0.05, 0.04, pan=-0.3); thud(LS(5) + 0.05, 0.04, pan=0.3)
SFX.add(A.riser(0.8, 200, 700) * 0.4, T['different'] - 0.2, 0.025)
# 6: the block lands on the pan; the book; balance
thud(T['knowing'] - 0.1, 0.04, pan=-0.3)
SFX.add(A.paper_flick(), T['learning'] - 0.3, 0.035, pan=0.3)
SFX.add(A.bell('G5', 1.4, 0.6), T['learning'] + 0.2, 0.03, send=0.5)
# 7: laptop opens, phone rings, the door opens
pop(T['pitch'] - 0.3, 0.035, 1.0, pan=-0.4)
for j in range(4):
    SFX.add(A.bell(1800, 0.12, 0.05), T['call'] + j * 0.09, 0.012, pan=0.0)
SFX.add(A.whoosh(0.7, 200, 900, 0.3, 0.5) * 0.3, T['new'] - 0.3, 0.03)
# 8: seats on plinths; they level out
for j in range(5):
    pop(LS(8) + j * 0.15, 0.025, 0.9 + 0.05 * j, pan=-0.5 + j * 0.25)
SFX.add(A.riser(1.2, 300, 1000) * 0.4, T['stop'] - 0.1, 0.025)
# 9: the door swings wide; the seat lights
SFX.add(A.whoosh(1.2, 150, 800, -0.4, 0.0) * 0.3, T['walking'] - 0.3, 0.04)
SFX.add(A.air(2.0, 0.3, 1.0), T['rooms'], 0.015)
SFX.add(A.shimmer(['A#6', 'D#7', 'G7'], 2.0, 0.1, 1.4), T['there'] - 0.1, 0.035, send=0.6)
SFX.add(A.bell('D#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['G6', 'A#6', 'D#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
