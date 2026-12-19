"""SELL THE RESULT, NOT THE FILE: score + sound design + voiceover mix.
A new key (F-sharp minor / A major; the last two used D minor and G minor): a dry, slightly wry F-sharp minor for the morning and the
dull thirty pages, one held chord for "here's the mistake", A major once the pitch changes to what the file does, one held chord on
"same file", a warm pulse through the examples, and a sunrise resolution on "start selling solutions", winding down with the
shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_sellresult.py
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
rng = np.random.default_rng(221)
TLN = json.load(open('src/sellresult/timeline_lines.json'))
WDS = json.load(open('src/sellresult/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/sellresult/paced.wav', 'audio/sellresult', 'public/sellresult/final.wav'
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
BPM = 80
b = 60 / BPM
bar = 4 * b
MINOR = ([['F#1', 'C#2', 'A2', 'C#3'], ['D1', 'A1', 'F#2', 'A2'], ['B1', 'F#2', 'D3', 'F#3'], ['C#2', 'G#2', 'F3', 'G#3']],
         [['F#4', 'A4', 'C#5'], ['F#4', 'A4', 'D5'], ['F#4', 'B4', 'D5'], ['F4', 'G#4', 'C#5']])
MAJOR = ([['A1', 'E2', 'C#3', 'E3'], ['E1', 'B1', 'G#2', 'B2'], ['F#1', 'C#2', 'A2', 'C#3'], ['D1', 'A1', 'F#2', 'A2']],
         [['C#4', 'E4', 'A4'], ['B3', 'E4', 'G#4'], ['C#4', 'F#4', 'A4'], ['D4', 'F#4', 'A4']])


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
    wakes=wd(0, 'wakes', 0.25), thinking=wd(0, 'thinking', 0.4), today=wd(0, 'today', 0.9),
    budget=wd(1, 'budget', 0.2), sense=wd(1, 'sense', 0.4), plan=wd(1, 'plan', 0.55), works=wd(1, 'works', 0.7), gone=wd(1, 'gone', 0.95),
    sell=wd(2, 'sell', 0.6), does=wd(2, 'does', 0.97),
    thirty=wd(3, 'thirtypage', 0.15), whos=wd(3, "who's", 0.85),
    see=wd(4, 'see', 0.3), build=wd(4, 'build', 0.7), stick=wd(4, 'stick', 0.95),
    same=wd(5, 'same', 0.1), completely=wd(5, 'completely', 0.45), buy=wd(5, 'buy', 0.95),
    template=wd(6, 'template', 0.05), time=wd(6, 'time', 0.2), planner=wd(6, 'planner', 0.4), sorts=wd(6, 'sorts', 0.45), guide=wd(6, 'guide', 0.7),
    problem=wd(7, 'problem', 0.2), want=wd(7, 'want', 0.55), how=wd(7, 'how', 0.75), closer=wd(7, 'closer', 0.97),
    better=wd(8, 'better', 0.65), day=wd(8, 'day', 0.7),
    files=wd(9, 'files', 0.3), solutions=wd(9, 'solutions', 0.8),
)
def tick_(t, g=0.012, p=1.6, pan=0.0):
    SFX.add(A.tick(p, 0.02, 0.1), t, g, pan=pan)


# 0-1 the morning, the wants: a dry F-sharp minor with ticks
section(0.0, LS(2) - 0.2, MINOR, vel=0.76, seed=40, step=0.5, cut=(800, 2600))
# 2 "here's the mistake": one held chord, a note on "does"
MUS.add(A.supersaw_pad(['F#1', 'C#2', 'A2'], LS(3) - LS(2) + 0.6, 0.8, 1.0, (420, 1200), 61), LS(2) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('C#5', 0.5, 4.0), T['does'], 0.16, send=0.8)
# 3 thirty pages: the minor, flatter
section(LS(3) - 0.1, LS(4) - 0.2, MINOR, vel=0.72, seed=44, cut=(700, 2000), step=0.66)
# 4 the better pitch: A major
section(LS(4) - 0.1, LS(5) - 0.2, MAJOR, vel=0.86, seed=48, cut=(900, 2800), step=0.66)
# 5 "same file": one held chord, a note on "buy"
MUS.add(A.supersaw_pad(['D1', 'A1', 'F#2'], LS(6) - LS(5) + 0.6, 0.8, 1.0, (450, 1300), 63), LS(5) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('A4', 0.5, 4.0), T['buy'], 0.16, send=0.8)
# 6-8 the examples, the problem, the better day: a warm major pulse, building
section(LS(6) - 0.1, LS(9) - 0.2, MAJOR, vel=0.9, seed=56, cut=(900, 3000), step=0.66)
# 9 the key turns: the resolution, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['A1', 'E2', 'A2', 'C#3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['E4', 'A4', 'C#5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)
def pop(t, g=0.05, pitch=1.0, pan=0.0):
    SFX.add(A.wood_click(pitch), t, g, pan=pan)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


for l in range(1, 10):
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4, -0.3) * 0.3, LS(l) - 0.6, 0.04)
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
# 0: the alarm rings, the thought, the strike
for j in range(8):
    SFX.add(A.bell(1568 if j % 2 else 1760, 0.08, 0.03), 0.25 + j * 0.11, 0.008, pan=0.4)
SFX.add(A.whoosh(0.5, 600, 1800, -0.2, 0.2) * 0.3, T['thinking'] - 0.3, 0.025)
SFX.add(A.whoosh(0.3, 800, 2400, -0.4, 0.4) * 0.3, T['today'], 0.04)
# 1: the chart snaps neat, the plan ticks, the cloud clears
pop(T['sense'], 0.035, 1.2, pan=-0.3)
for j in range(6):
    SFX.add(A.blip(784 + 66 * j, 0.1), T['plan'] + j * 0.12, 0.011, pan=0.3)
SFX.add(A.shimmer(['C#6', 'E6'], 1.0, 0.05, 0.8), T['gone'] - 0.1, 0.02, send=0.5)
# 2: the tag, then the projection
pop(T['sell'] - 0.2, 0.025, 1.0, pan=-0.3)
SFX.add(A.reverse_swell(0.8, 400, 2500) * 0.4, T['does'] - 0.7, 0.02)
# 3: thirty pages landing, the flat line
for j in range(14):
    SFX.add(A.tick(1.1, 0.02, 0.05), T['thirty'] - 0.3 + j * 0.12, 0.01, pan=-0.2)
SFX.add(A.blip(880, 1.2), T['whos'] - 0.2, 0.008, pan=0.3)
# 4: coins rolling in
for j in range(9):
    SFX.add(A.bell(2637 if j % 2 else 3136, 0.15, 0.05), T['see'] + (T['stick'] - T['see']) * j / 9 + 0.8, 0.009)
# 5: the cart
pop(T['buy'] - 0.1, 0.04, 1.3, pan=0.3)
# 6: the stopwatch winds back, the blocks sort, the lamp clicks on
SFX.add(A.whoosh(0.6, 800, 2000, -0.4, -0.1) * 0.3, T['time'] - 0.1, 0.025)
for j in range(7):
    tick_(T['sorts'] + j * 0.09, 0.012, 1.3)
pop(T['guide'] + 0.05, 0.035, 1.4, pan=0.4)
# 7: the knot, the star, the file crossing
SFX.add(A.shimmer(['A5', 'E6'], 1.0, 0.05, 0.8), T['want'], 0.018, send=0.5)
SFX.add(A.riser(1.2, 300, 900) * 0.4, T['how'] - 0.2, 0.016)
# 8: the sunrise
SFX.add(A.reverse_swell(1.4, 300, 2200) * 0.4, T['better'] - 1.0, 0.025)
# 9: the files fall, the key turns
for j in range(3):
    SFX.add(A.whoosh(0.4, 400, 1200, 0.0, 0.0) * 0.3, T['files'] + j * 0.1, 0.02)
pop(T['solutions'] + 0.2, 0.05, 0.8)
SFX.add(A.shimmer(['C#6', 'E6', 'A6'], 2.0, 0.1, 1.4), T['solutions'] + 0.25, 0.035, send=0.6)
A.crown_ching(SFX, AT)
SFX.add(A.bell('A4', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['E6', 'A6', 'C#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
