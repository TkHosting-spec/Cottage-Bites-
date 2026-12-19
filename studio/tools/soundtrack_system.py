"""DISCIPLINE HAS A BEDTIME: score + sound design + voiceover mix.
A new key (B minor / D major; the last two used E minor / G major and C minor / E-flat): a restless B minor for late-night
scrolling, near silence under the snoozes, a low minor for "more discipline", one held chord for "here's how I see it", a soft
pulse while tomorrow's energy drains, warm D major once the phone goes down, and a dawn resolution, winding down with the
shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_system.py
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

A.reseed(20261224)
rng = np.random.default_rng(127)
TLN = json.load(open('src/system/timeline_lines.json'))
WDS = json.load(open('src/system/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/system/paced.wav', 'audio/system', 'public/system/final.wav'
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
MINOR = ([['A1', 'E2', 'C3', 'E3'], ['F1', 'C2', 'A2', 'C3'], ['D2', 'A2', 'F3', 'A3'], ['E1', 'B1', 'G#2', 'B2']],
         [['A4', 'C5', 'E5'], ['A4', 'C5', 'F5'], ['A4', 'D5', 'F5'], ['G#4', 'B4', 'E5']])
MAJOR = ([['C2', 'G2', 'E3', 'G3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C3', 'E3'], ['F1', 'C2', 'A2', 'C3']],
         [['E4', 'G4', 'C5'], ['D4', 'G4', 'B4'], ['E4', 'A4', 'C5'], ['F4', 'A4', 'C5']])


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
    open=wd(0, 'open', 0.05), laptop=wd(0, 'laptop', 0.15), eight=wd(0, 'eight', 0.25), twenty=wd(0, 'twenty', 0.55), deciding=wd(0, 'deciding', 0.75),
    half=wd(1, 'half', 0.2), decided=wd(1, 'decided', 0.6), tomorrow=wd(1, 'tomorrow', 0.85),
    business=wd(2, 'business', 0.3), you=wd(2, 'you', 0.95),
    monday=wd(3, 'monday', 0.4), tuesday=wd(3, 'tuesday', 0.55), wednesday=wd(3, 'wednesday', 0.7), thursday=wd(3, 'thursday', 0.85),
    decision=wd(4, 'decision', 0.5), sunday=wd(4, 'sunday', 0.9),
    payday=wd(5, 'payday', 0.6),
    bag=wd(6, 'bag', 0.1), phone=wd(6, 'phone', 0.4), drawer=wd(6, 'drawer', 0.6),
    solving=wd(7, 'solving', 0.6), twice=wd(7, 'twice', 0.95),
    over=wd(8, 'over', 0.4), system=wd(8, 'system', 0.7), less=wd(8, 'less', 0.85),
    build=wd(9, 'build', 0.55), easy=wd(9, 'easy', 0.95),
)

# 0-1 the evening of deciding: a restless A minor with ticks
section(0.0, LS(2) - 0.2, MINOR, vel=0.76, seed=40, step=0.5, cut=(800, 2600))
# 2 "here's how I see it": one held chord, a note on "you"
MUS.add(A.supersaw_pad(['A1', 'E2', 'C3'], LS(3) - LS(2) + 0.6, 0.8, 1.0, (420, 1200), 61), LS(2) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('E5', 0.5, 4.0), T['you'], 0.16, send=0.8)
# 3-5 the set week, the Sunday decision, payday: a steady pulse turning major
section(LS(3) - 0.1, LS(5) - 0.2, MINOR, vel=0.84, seed=46, cut=(800, 2400))
section(LS(5) - 0.1, LS(7) - 0.2, MAJOR, vel=0.86, seed=52, cut=(900, 2800), step=0.66)
# 7 the stamp: one held chord, a note on "twice"
MUS.add(A.supersaw_pad(['F1', 'C2', 'A2'], LS(8) - LS(7) + 0.6, 0.8, 1.0, (450, 1300), 63), LS(7) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('C5', 0.5, 4.0), T['twice'], 0.16, send=0.8)
# 8 a good system: a slow build
section(LS(8) - 0.1, LS(9) - 0.2, MAJOR, vel=0.9, seed=66, ticks=False, cut=(900, 3200), step=0.75)
# 9 the dominoes run: the resolution, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['C2', 'G2', 'C3', 'E3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['G4', 'C5', 'E5']):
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
# 0: the lid opens, options circle
SFX.add(A.whoosh(0.5, 400, 1200, -0.2, 0.2) * 0.3, T['open'] - 0.3, 0.03)
pop(T['eight'] - 0.3, 0.03, 1.2)
for j in range(10):
    SFX.add(A.tick(1.6, 0.02, 0.1), T['deciding'] - 0.8 + j * 0.16, 0.01, pan=(-0.3 if j % 2 else 0.3))
# 1: the lid shuts, tomorrow slides away
thud(T['decided'] + 0.2, 0.035)
SFX.add(A.whoosh(1.0, 300, 900, 0.0, 0.6) * 0.3, T['tomorrow'], 0.03)
# 2: the conveyor starts
SFX.add(A.riser(0.8, 150, 400) * 0.4, T['business'] - 0.4, 0.018)
for j in range(8):
    pop(T['business'] + 0.6 + j * 0.65, 0.012, 0.9, pan=0.3)
# 3: the week lights up, day by day
for k, pn in (('monday', -0.45), ('tuesday', -0.15), ('wednesday', 0.15), ('thursday', 0.45)):
    SFX.add(A.blip(659, 0.15), T[k] - 0.1, 0.016, pan=pn)
# 4: the switch, the padlock
pop(T['decision'] - 0.1, 0.04, 1.0, pan=-0.2)
SFX.add(A.wood_click(0.7), T['sunday'] - 0.05, 0.05, pan=0.2)
# 5: coins into the jar, on their own
for j in range(10):
    SFX.add(A.bell(2637 if j % 2 else 3136, 0.15, 0.05), T['payday'] + 0.4 + j * 0.25, 0.01)
# 6: the bag set down, the drawer shut
thud(T['bag'] - 0.1, 0.03, pan=-0.3)
SFX.add(A.wood_click(0.9), T['drawer'] + 0.5, 0.04, pan=0.3)
# 7: the stamp, again and again
for j in range(6):
    thud(T['solving'] - 0.4 + j / 1.4 + 0.45, 0.02)
SFX.add(A.shimmer(['E6', 'A6'], 1.0, 0.05, 0.8), T['twice'], 0.018, send=0.5)
# 8: toggles flicking, then one
for j in range(14):
    pop(T['over'] + j * 0.13, 0.01, 1.6, pan=(-0.3 if j % 2 else 0.3))
SFX.add(A.reverse_swell(1.0, 400, 2500) * 0.4, T['system'] - 0.9, 0.02)
pop(T['less'] + 0.2, 0.035, 1.0)
# 9: the dominoes
for j in range(7):
    SFX.add(A.wood_click(1.1 + 0.03 * j), T['build'] - 0.2 + j * 0.22 + 0.3, 0.025, pan=-0.4 + j * 0.13)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 2.0, 0.1, 1.4), T['easy'] - 0.1, 0.035, send=0.6)
SFX.add(A.bell('C5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['G6', 'C7', 'E7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
