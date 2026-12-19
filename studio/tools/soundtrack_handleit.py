"""PREPARE TO HANDLE IT: score + sound design + voiceover mix.
A new key (G minor / B-flat major; the last video used D minor / F major): a hopeful but uneasy G minor while the wants pile up and
the finish line drops, one held chord for "here's how I see it", a tense pulse through the stall and the scale, B-flat major once
the cogs mesh and the wall goes up, one held chord on the trophy, and a resolution on "prepare to handle it", winding down with the
shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_handleit.py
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

A.reseed(20261220)
rng = np.random.default_rng(220)
TLN = json.load(open('src/handleit/timeline_lines.json'))
WDS = json.load(open('src/handleit/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/handleit/paced.wav', 'audio/handleit', 'public/handleit/final.wav'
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
MINOR = ([['G1', 'D2', 'A#2', 'D3'], ['D#1', 'A#1', 'G2', 'A#2'], ['C2', 'G2', 'D#3', 'G3'], ['D2', 'A2', 'F#3', 'A3']],
         [['G4', 'A#4', 'D5'], ['G4', 'A#4', 'D#5'], ['G4', 'C5', 'D#5'], ['F#4', 'A4', 'D5']])
MAJOR = ([['A#1', 'F2', 'D3', 'F3'], ['F1', 'C2', 'A2', 'C3'], ['G1', 'D2', 'A#2', 'D3'], ['D#1', 'A#1', 'G2', 'A#2']],
         [['D4', 'F4', 'A#4'], ['C4', 'F4', 'A4'], ['D4', 'G4', 'A#4'], ['D#4', 'G4', 'A#4']])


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
    business=wd(0, 'business', 0.15), money=wd(0, 'money', 0.3), body=wd(0, 'body', 0.5), thought=wd(0, 'thought', 0.7), keep=wd(0, 'keep', 0.9),
    first=wd(1, 'first', 0.1), finish=wd(1, 'finish', 0.6), it=wd(1, 'it', 0.9), isnt=wd(1, "isn't", 0.95),
    ten=wd(2, 'ten', 0.05), inboxes=wd(2, 'inboxes', 0.3), orders=wd(2, 'orders', 0.45), money2=wd(2, 'money', 0.6), decisions=wd(2, 'decisions', 0.75),
    every=wd(3, 'every', 0.35), jobs=wd(3, 'jobs', 0.8), attached=wd(3, 'attached', 0.9),
    keeping=wd(4, 'keeping', 0.6), habits=wd(4, 'habits', 0.85),
    stall=wd(5, 'stall', 0.25), right=wd(5, 'right', 0.3), off=wd(5, 'off', 0.55), delay=wd(5, 'delay', 0.65), go=wd(5, 'go', 0.8), safe=wd(5, 'safe', 0.95),
    asks=wd(6, 'asks', 0.75), more=wd(6, 'more', 0.85),
    coming=wd(7, 'coming', 0.35), ready=wd(7, 'ready', 0.5), early=wd(7, 'early', 0.6), simple=wd(7, 'simple', 0.75), systems=wd(7, 'systems', 0.8),
    failing=wd(8, 'failing', 0.3), succeeding=wd(8, 'succeeding', 0.75), ask=wd(8, 'ask', 0.9),
    want=wd(9, 'want', 0.5), handle=wd(9, 'handle', 0.9), it9=wd(9, 'it', 0.97, 2),
)

# 0-2 the wants pile up, the finish line drops, the inbox fills: an uneasy G minor
section(0.0, LS(3) - 0.2, MINOR, vel=0.78, seed=40, step=0.5, cut=(800, 2600))
# 3 "here's how I see it": one held chord, a note on "attached"
MUS.add(A.supersaw_pad(['G1', 'D2', 'A#2'], LS(4) - LS(3) + 0.6, 0.8, 1.0, (420, 1200), 61), LS(3) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('D5', 0.5, 4.0), T['attached'], 0.16, send=0.8)
# 4-6 the habits, the stall, the scale: a tense minor pulse
section(LS(4) - 0.1, LS(7) - 0.2, MINOR, vel=0.84, seed=46, cut=(800, 2400), step=0.66)
# 7 ready early: B-flat major
section(LS(7) - 0.1, LS(8) - 0.2, MAJOR, vel=0.86, seed=52, cut=(900, 2800), step=0.66)
# 8 the trophy: one held chord, a note on "succeeding"
MUS.add(A.supersaw_pad(['D#1', 'A#1', 'G2'], LS(9) - LS(8) + 0.6, 0.8, 1.0, (450, 1300), 63), LS(8) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('A#4', 0.5, 4.0), T['succeeding'], 0.16, send=0.8)
# 9 prepare to handle it: the resolution, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['A#1', 'F2', 'A#2', 'D3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['F4', 'A#4', 'D5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)
def pop(t, g=0.05, pitch=1.0, pan=0.0):
    SFX.add(A.wood_click(pitch), t, g, pan=pan)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def cogs(t0, t1, g=0.008):
    t = t0
    while t < t1:
        SFX.add(A.tick(1.8, 0.02, 0.08), t, g, pan=0.2 * np.sin(t * 3))
        t += 0.14


for l in range(1, 10):
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4, -0.3) * 0.3, LS(l) - 0.6, 0.04)
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
# 0: the wants pop onto the shelf, the cogs start turning
for k, pn in (('business', -0.35), ('money', 0.0), ('body', 0.35)):
    pop(T[k] - 0.1, 0.035, 1.1, pan=pn)
SFX.add(A.riser(0.9, 150, 400) * 0.4, T['thought'] - 0.3, 0.016)
cogs(T['thought'], LE(0) + 0.8)
# 1: the tape glows, then drops; more finish lines light behind
SFX.add(A.shimmer(['D6', 'G6'], 0.8, 0.05, 0.6), T['finish'] - 0.2, 0.016, send=0.5)
SFX.add(A.whoosh(0.7, 300, 800, 0.0, -0.2) * 0.3, T['it'], 0.03)
for j in range(3):
    SFX.add(A.blip(392 + 49 * j, 0.15), T['isnt'] + 0.1 + j * 0.25, 0.012, pan=-0.2 + 0.2 * j)
# 2: ten envelopes landing, boxes stacking, the signpost
for j in range(10):
    SFX.add(A.tick(1.4, 0.03, 0.12), T['ten'] + (T['inboxes'] - T['ten']) * j / 10 + 0.4, 0.014, pan=-0.3)
for j in range(5):
    thud(T['orders'] + 0.25 + j * 0.15, 0.014, pan=0.3)
for j in range(3):
    pop(T['decisions'] + j * 0.3, 0.025, 0.9, pan=0.1)
# 3: the steps rising, each with its weight
for j in range(5):
    SFX.add(A.blip(523 + 66 * j, 0.14), T['every'] + (T['jobs'] - T['every']) * j / 4, 0.014)
# 4: the dumbbell reps, the days ticked
for j in range(7):
    SFX.add(A.blip(784, 0.1), T['keeping'] - 0.6 + (T['habits'] + 0.8 - T['keeping']) * j / 6, 0.01, pan=-0.3 + 0.1 * j)
# 5: the countdown, the stall, the lamp
for j in range(3):
    SFX.add(A.tick(1.2, 0.03, 0.2), LS(5) + j * 0.6, 0.025)
SFX.add(A.riser(1.2, 120, 360) * 0.4, T['right'] - 0.6, 0.02)
SFX.add(A.whoosh(1.0, 200, 600, 0.0, 0.0) * 0.3, T['delay'], 0.025)
pop(T['safe'], 0.035, 1.3, pan=0.3)
# 6: the heavy block lands, the scale tips
thud(T['asks'] + 0.3, 0.05, pan=0.2)
# 7: the beacon, the cogs, the bricks
SFX.add(A.shimmer(['A#5', 'D6'], 1.0, 0.05, 0.8), T['ready'], 0.016, send=0.5)
cogs(T['simple'] - 0.3, LE(7) + 0.8)
for j in range(9):
    pop(T['early'] + (LE(7) + 0.4 - T['early']) * j / 8 + 0.25, 0.02, 0.8, pan=0.3)
# 8: the trophy brightens
SFX.add(A.reverse_swell(1.0, 400, 2500) * 0.4, T['succeeding'] - 0.9, 0.02)
# 9: the cogs take the shelf, steady
cogs(LS(9), AT)
SFX.add(A.shimmer(['D6', 'F6', 'A#6'], 2.0, 0.1, 1.4), T['handle'] - 0.1, 0.035, send=0.6)
A.crown_ching(SFX, AT)
SFX.add(A.bell('A#4', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['F6', 'A#6', 'D7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
