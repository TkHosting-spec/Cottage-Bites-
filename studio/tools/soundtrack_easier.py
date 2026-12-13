"""WHY PEOPLE BUY THINGS THEY COULD MAKE THEMSELVES: score + sound design + voiceover mix.
A score that follows the story in a new key (C# minor -> E major; the last videos used A minor/C, D and A major):
a restless minor loop with a ticking pulse for the three hours in the maze, a lift into E major at "ten minutes",
near silence on "the information was free the whole time", a steady build through sort / stack / template / steps,
a held breath on "you're selling a shortcut" and a resolution on "easier", winding down with the shutdown.
Every on-screen action has its own sound, timed from the voice's word times.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_easier.py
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

A.reseed(20261215)
rng = np.random.default_rng(61)
TLN = json.load(open('src/easier/timeline_lines.json'))
WDS = json.load(open('src/easier/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/easier/easier-paced.wav', 'audio/easier', 'public/easier/final.wav'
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


AT = LE(8) + 0.95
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
BPM = 92
b = 60 / BPM
bar = 4 * b
MINOR = ([['C#2', 'G#2', 'E3', 'G#3'], ['A1', 'E2', 'C#3', 'E3'], ['E2', 'B2', 'G#3', 'B3'], ['B1', 'F#2', 'D#3', 'F#3']],
         [['E5', 'G#5', 'C#6'], ['E5', 'A5', 'C#6'], ['E5', 'G#5', 'B5'], ['D#5', 'F#5', 'B5']])
MAJOR = ([['E2', 'B2', 'G#3', 'B3'], ['B1', 'F#2', 'D#3', 'F#3'], ['C#2', 'G#2', 'E3', 'G#3'], ['A1', 'E2', 'C#3', 'E3']],
         [['G#5', 'B5', 'E6'], ['F#5', 'B5', 'D#6'], ['E5', 'G#5', 'C#6'], ['E5', 'A5', 'C#6']])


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
    three=wd(0, 'three'), free=wd(0, 'free', 0.9),
    fifteen=wd(1, 'fifteenpound|fifteen|15|£15', 0.15), ten=wd(1, 'ten|10', 0.5), minutes=wd(1, 'minutes', 0.55), happily=wd(1, 'happily', 0.95),
    free3=wd(2, 'free'), whole=wd(2, 'whole'), time3=wd(2, 'time', 0.95),
    information2=wd(3, 'information'), stop=wd(3, 'stop'), digging=wd(3, 'digging', 0.95),
    sorted=wd(4, 'sorted'), mess=wd(4, 'mess'), order=wd(4, 'order'), simple=wd(4, 'simple', 0.95),
    formatting=wd(5, 'formatting'), spreadsheet=wd(5, 'spreadsheet'), maths=wd(5, 'maths|math'), guide=wd(5, 'guide'), five=wd(5, 'five|5'), steps=wd(5, 'steps', 0.95),
    know=wd(6, 'know'), ages=wd(6, 'ages'), someone=wd(6, 'someone'),
    secrets=wd(7, 'secrets'), shortcut=wd(7, 'shortcut', 0.9),
    learn=wd(8, 'learn'), easier=wd(8, 'easier', 0.95),
)

# 1 three hours in the maze: restless minor loop with the pulse
section(0.0, T['ten'] - 0.15, MINOR, vel=0.85, seed=40, step=0.5)
# 2 "ten minutes": lift into E major, light and quick
section(T['ten'] - 0.15, LS(2) - 0.2, MAJOR, vel=0.8, seed=48, ticks=False, bass=False)
# 3 "the information was free the whole time": near silence, one held chord
MUS.add(A.supersaw_pad(['C#3', 'G#3', 'E4'], LS(3) - LS(2) + 0.6, 0.8, 1.0, (450, 1300), 61), LS(2) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('G#5', 0.5, 4.0), T['whole'] - 0.05, 0.15, send=0.8)
# 4 stop digging -> sort -> template / spreadsheet / steps: steady major build
section(LS(3) - 0.1, LS(7) - 0.2, MAJOR, vel=0.95, seed=70, cut=(900, 3200))
# 5 "you're selling a shortcut": held breath, then the last line resolves
MUS.add(A.supersaw_pad(['A2', 'E3', 'C#4'], LS(8) - LS(7) + 0.5, 0.5, 0.9, (600, 2000), 81), LS(7) - 0.25, 0.07, send=0.7)
MUS.add(A.felt_piano('B5', 0.45, 3.0), T['shortcut'] - 0.05, 0.17, send=0.8)
section(LS(8) - 0.1, BRAND - 0.2, MAJOR, vel=0.9, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['E3', 'B3', 'E4', 'G#4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['B6', 'E7', 'G#7']):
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


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def whoosh(t, d=0.6, g=0.05, lo=300, hi=1500, p0=0.4, p1=-0.3):
    SFX.add(A.whoosh(d, lo, hi, p0, p1) * 0.3, t, g)



# scene arrivals: one soft whoosh per scene change
for l in (3, 5, 6, 7, 8):
    whoosh(LS(l) - 0.6, 0.8, 0.045)

# 0: the light wanders the maze (soft ticks), the clock spins three turns
t3 = T['three']
for j in range(26):
    SFX.add(A.tick(rng.uniform(1.6, 2.2), 0.02, 0.1), 0.3 + j * (LE(0) - 0.3) / 26, 0.026, pan=-0.4 + 0.03 * j)
SFX.add(A.whoosh(1.6, 300, 1800, -0.3, 0.3) * 0.3, t3 - 0.1, 0.045)
pop(T['free'], 0.04, 1.2)
# 1: the price tag drops, the straight shortcut beam, the clock sector, "happily"
tf = T['fifteen']
SFX.add(A.whoosh(0.4, 500, 1600, 0.0, 0.0) * 0.3, tf - 0.15, 0.05)
thud(tf + 0.25, 0.05)
clink(tf + 0.27, 0.035)
tt = T['ten']
SFX.add(A.whoosh(0.6, 800, 4000, -0.6, 0.6) * 0.35, tt - 0.05, 0.065)
SFX.add(A.bell('E6', 1.0, 0.3), tt + 0.35, 0.04, send=0.5)
SFX.add(A.shimmer(['G#6', 'B6', 'E7'], 1.4, 0.05, 1.0), T['happily'] - 0.2, 0.03, send=0.5)
# 2: the blocks revealed by the sweeping light, the FREE pill
for j in range(8):
    pop(T['free3'] - 0.3 + j * 0.12, 0.025, 0.7 + 0.04 * j, pan=-0.6 + 0.17 * j)
SFX.add(A.blip(700, 0.25), T['free3'] + 0.1, 0.035, send=0.4)
SFX.add(A.air(1.4, 0.2, 1.0), T['whole'], 0.012)
# 3: the shovel digs, then is laid down at "stop digging"
for j in range(3):
    thud(LS(3) + 0.25 + j * 0.55, 0.04, pan=0.2)
    SFX.add(A.air(0.25, 0.01, 0.2), LS(3) + 0.25 + j * 0.55, 0.02, pan=0.2)
SFX.add(A.whoosh(0.5, 200, 900, 0.3, -0.2) * 0.3, T['stop'] - 0.05, 0.045)
thud(T['digging'] + 0.1, 0.06, pan=0.25)
clink(T['digging'] + 0.12, 0.03, pan=0.25, low=True)
# 4: cubes snap into a grid, stack in order, merge into one glowing cube
for j in range(12):
    pop(T['sorted'] + j * (T['order'] - T['sorted']) / 12, 0.03, 1.0 + 0.02 * j, pan=-0.5 + 0.08 * j)
for j in range(6):
    clink(T['order'] + j * 0.1, 0.028, pan=-0.3 + 0.12 * j)
SFX.add(A.shimmer(['E6', 'G#6', 'B6'], 1.6, 0.05, 1.2), T['simple'] - 0.25, 0.035, send=0.6)
SFX.add(A.bell('E6', 1.4, 0.4), T['simple'], 0.035, send=0.5)
# 5a: template pieces snap into the tray
tfm = T['formatting']
for j in range(6):
    pop(tfm - 0.35 + j * 0.13, 0.035, 0.9 + 0.05 * j, pan=-0.4 + 0.16 * j)
# 5b: spreadsheet cells tick, the total lights
ts_, tm = T['spreadsheet'], T['maths']
for j in range(14):
    SFX.add(A.tick(2.2, 0.02, 0.08), ts_ + j * (tm - ts_ + 0.3) / 14, 0.03, pan=-0.3 + 0.04 * j)
SFX.add(A.blip(1100, 0.2), tm + 0.25, 0.04, send=0.4)
# 5c: fifty tabs riffle, then gather into five steps
tg, t5 = T['guide'], T['five']
for j in range(14):
    flick(tg + j * 0.06, 0.025)
for j in range(5):
    thud(t5 + j * (T['steps'] - t5 + 0.2) / 5, 0.04, pan=-0.3 + 0.15 * j)
# 6: the spark climbs the stairs; the small maze with the dim spark at the start
tk = T['know']
for j in range(5):
    SFX.add(A.blip(660 + 110 * j, 0.15), tk + 0.2 + j * 0.28, 0.03, send=0.4)
SFX.add(A.bell('B6', 0.9, 0.3), tk + 1.7, 0.03, send=0.5)
SFX.add(A.air(1.2, 0.1, 1.0), T['someone'], 0.015)
# 7: the winding road, then the straight shortcut ribbon
SFX.add(A.whoosh(1.8, 150, 800, -0.6, 0.6) * 0.3, T['secrets'] - 0.3, 0.04)
tsc = T['shortcut']
SFX.add(A.whoosh(0.6, 900, 4500, -0.5, 0.5) * 0.4, tsc - 0.25, 0.065)
SFX.add(A.bell('G#6', 1.1, 0.35), tsc + 0.15, 0.04, send=0.5)
# 8: the weights lift off, the platform rises, "Easier."
tl, te = T['learn'], T['easier']
for j in range(6):
    clink(te - 0.3 + j * 0.09, 0.03, pan=-0.5 + 0.2 * j)
SFX.add(A.whoosh(1.2, 200, 1200, -0.2, 0.2) * 0.3, te - 0.2, 0.05)
SFX.add(A.shimmer(['E6', 'B6', 'E7'], 2.0, 0.1, 1.4), te, 0.035, send=0.6)
SFX.add(A.bell('E6', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['B6', 'E7', 'G#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
