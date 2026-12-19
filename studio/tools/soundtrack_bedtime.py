"""DISCIPLINE HAS A BEDTIME: score + sound design + voiceover mix.
A new key (B minor / D major; the last two used E minor / G major and C minor / E-flat): a restless B minor for late-night
scrolling, near silence under the snoozes, a low minor for "more discipline", one held chord for "here's how I see it", a soft
pulse while tomorrow's energy drains, warm D major once the phone goes down, and a dawn resolution, winding down with the
shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_bedtime.py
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

A.reseed(20261222)
rng = np.random.default_rng(101)
TLN = json.load(open('src/bedtime/timeline_lines.json'))
WDS = json.load(open('src/bedtime/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/bedtime/paced.wav', 'audio/bedtime', 'public/bedtime/final.wav'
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
MINOR = ([['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['E2', 'B2', 'G3', 'B3'], ['F#1', 'C#2', 'A#2', 'C#3']],
         [['B4', 'D5', 'F#5'], ['B4', 'D5', 'G5'], ['B4', 'E5', 'G5'], ['A#4', 'C#5', 'F#5']])
MAJOR = ([['D2', 'A2', 'F#3', 'A3'], ['A1', 'E2', 'C#3', 'E3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3']],
         [['F#4', 'A4', 'D5'], ['E4', 'A4', 'C#5'], ['F#4', 'B4', 'D5'], ['G4', 'B4', 'D5']])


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
    alarms=wd(0, 'alarms', 0.25), scroll=wd(0, 'scroll', 0.7), midnight=wd(0, 'midnight', 0.9),
    five=wd(1, 'five', 0.1), snooze1=wd(1, 'snooze', 0.5), snooze2=wd(1, 'snooze', 0.7, 2), snooze3=wd(1, 'snooze', 0.9, 3),
    discipline=wd(2, 'discipline', 0.85),
    eleven=wd(3, 'eleven', 0.8), night=wd(3, 'night', 0.9),
    job=wd(4, 'job', 0.2), studying=wd(4, 'studying', 0.3), own=wd(4, 'own', 0.5), late=wd(4, 'late', 0.65), borrows=wd(4, 'borrows', 0.75),
    collects=wd(5, 'collects', 0.8),
    putting=wd(6, 'putting', 0.75), down=wd(6, 'down', 0.95),
    bedtime=wd(7, 'bedtime', 0.1), charging=wd(7, 'charging', 0.35), laid=wd(7, 'laid', 0.8),
    stop=wd(8, 'stop', 0.6),
    evenings=wd(9, 'evenings', 0.25), mornings=wd(9, 'mornings', 0.6), start=wd(9, 'start', 0.95),
)

# 0 late-night scrolling: a soft, restless B minor with ticks
section(0.0, LS(1) - 0.2, MINOR, vel=0.72, seed=40, bass=False, step=0.5, cut=(800, 2600))
# 1 snooze: almost nothing, the alarm is the music
MUS.add(A.supersaw_pad(['B1', 'F#2', 'D3'], LS(2) - LS(1) + 0.6, 0.8, 1.0, (380, 1000), 61), LS(1) - 0.25, 0.05, send=0.7)
# 2 more discipline: low minor, no ticks
section(LS(2) - 0.1, LS(3) - 0.2, MINOR, vel=0.72, seed=44, ticks=False, piano=False, cut=(500, 1400))
# 3 "here's how I see it": one held chord, a note on "eleven"
MUS.add(A.supersaw_pad(['G1', 'D2', 'B2'], LS(4) - LS(3) + 0.6, 0.8, 1.0, (450, 1300), 63), LS(3) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('F#5', 0.5, 4.0), T['eleven'], 0.16, send=0.8)
# 4-5 borrowing from tomorrow: a soft minor pulse, then near silence on "collects"
section(LS(4) - 0.1, LS(5) - 0.2, MINOR, vel=0.85, seed=52, cut=(800, 2400))
MUS.add(A.felt_piano('B4', 0.5, 4.0), T['collects'], 0.16, send=0.8)
# 6-7 putting the phone down, the evening set up: warm D major
section(LS(6) - 0.1, LS(8) - 0.2, MAJOR, vel=0.88, seed=58, cut=(900, 3000), step=0.66)
# 8 leave the night alone: a slow, warm build
section(LS(8) - 0.1, LS(9) - 0.2, MAJOR, vel=0.9, seed=66, ticks=False, cut=(900, 3200), step=0.75)
# 9 dawn: the resolution, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['D2', 'A2', 'D3', 'F#3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A4', 'D5', 'F#5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)
def pop(t, g=0.05, pitch=1.0, pan=0.0):
    SFX.add(A.wood_click(pitch), t, g, pan=pan)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def whoosh(t, d=0.6, g=0.05, lo=300, hi=1500, p0=0.4, p1=-0.3):
    SFX.add(A.whoosh(d, lo, hi, p0, p1) * 0.3, t, g)


def ring(t, n=8, g=0.014):
    for j in range(n):
        SFX.add(A.bell(2400 if j % 2 else 2000, 0.12, 0.05), t + j * 0.08, g)


for l in range(1, 10):
    whoosh(LS(l) - 0.6, 0.8, 0.04)
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
# 0: three alarm toggles, then the scroll
for j in range(3):
    pop(T['alarms'] - 0.5 + j * 0.25, 0.03, 1.4, pan=0.1)
for j in range(8):
    SFX.add(A.tick(1.8, 0.02, 0.1), T['scroll'] - 0.3 + j * 0.12, 0.012, pan=0.2)
SFX.add(A.blip(392, 0.3), T['midnight'], 0.022, send=0.3)
# 1: the alarm, three snoozes
ring(T['five'], 10)
for k in ('snooze1', 'snooze2', 'snooze3'):
    ring(T[k] - 0.55, 4, 0.01)
    pop(T[k] - 0.15, 0.04, 0.8)
# 2: pushing on an empty battery
for j in range(4):
    SFX.add(A.blip(196, 0.12), T['discipline'] + j * 0.45, 0.018)
# 3: the clock winds back
for j in range(12):
    SFX.add(A.wood_click(1.6 + 0.03 * j), T['eleven'] - 0.8 + j * 0.08, 0.016)
SFX.add(A.shimmer(['F#6', 'B6'], 1.0, 0.05, 0.8), T['night'], 0.018, send=0.5)
# 4: three icons, two batteries, energy flowing
for k, pn in (('job', -0.4), ('studying', 0.0), ('own', 0.4)):
    pop(T[k] - 0.2, 0.03, 1.1, pan=pn)
thud(T['late'] - 0.4, 0.035)
SFX.add(A.whoosh(1.6, 300, 1400, 0.5, -0.5) * 0.3, T['borrows'], 0.035)
# 5: tomorrow's battery hits empty and flickers
SFX.add(A.blip(147, 0.4), T['collects'] + 0.2, 0.03, send=0.3)
# 6: the phone goes face down
SFX.add(A.whoosh(0.5, 300, 900, 0.0, 0.0) * 0.3, T['putting'] - 0.2, 0.03)
thud(T['down'] + 0.25, 0.04)
# 7: clock, charger, notebook and mug
pop(T['bedtime'] - 0.3, 0.035, 1.0, pan=-0.4)
SFX.add(A.blip(1319, 0.12), T['charging'], 0.02)
SFX.add(A.paper_flick(), T['laid'] - 0.2, 0.035, pan=0.4)
# 8: the clock runs, the battery fills
SFX.add(A.riser(2.5, 250, 900) * 0.4, T['stop'] - 0.2, 0.022)
# 9: dawn
SFX.add(A.reverse_swell(1.2, 400, 3000) * 0.4, T['mornings'] - 1.0, 0.02)
SFX.add(A.shimmer(['F#6', 'A6', 'D7'], 2.0, 0.1, 1.4), T['start'] - 0.1, 0.035, send=0.6)
SFX.add(A.bell('D5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
