"""A ROUTINE BUILT FOR YOUR WORST DAYS: score + sound design + voiceover mix.
A score in a new key (E minor / G major; the last videos used G minor / B-flat and A major): a bright, ticking G major for the
perfect morning, rain and a low E minor for the bad night, one held chord on "here's how I see it", a soft minor pulse for the
two hours against fifteen minutes, warmth for "not a failure", a steady G major build for the minimum version, near silence on
"worst days becoming normal", and a resolution on the last line, winding down with the shutdown. Every on-screen action has its
own sound, timed from the voice's word times.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_worstdays.py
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
rng = np.random.default_rng(81)
TLN = json.load(open('src/worstdays/timeline_lines.json'))
WDS = json.load(open('src/worstdays/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/worstdays/paced.wav', 'audio/worstdays', 'public/worstdays/final.wav'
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
MINOR = ([['E1', 'B1', 'G2', 'B2'], ['C2', 'G2', 'E3', 'G3'], ['A1', 'E2', 'C3', 'E3'], ['B1', 'F#2', 'D#3', 'F#3']],
         [['E5', 'G5', 'B5'], ['E5', 'G5', 'C6'], ['E5', 'A5', 'C6'], ['D#5', 'F#5', 'B5']])
MAJOR = ([['G1', 'D2', 'B2', 'D3'], ['D2', 'A2', 'F#3', 'A3'], ['E1', 'B1', 'G2', 'B2'], ['C2', 'G2', 'E3', 'G3']],
         [['B4', 'D5', 'G5'], ['A4', 'D5', 'F#5'], ['B4', 'E5', 'G5'], ['C5', 'E5', 'G5']])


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
    great=wd(0, 'great', 0.3), days=wd(0, 'days', 0.6), need=wd(0, 'need', 0.85),
    six=wd(1, 'six', 0.2), gym=wd(1, 'gym', 0.35), read=wd(1, 'read', 0.5), project=wd(1, 'two', 0.7),
    night=wd(2, 'night', 0.15), shift=wd(2, 'shift', 0.35), mood=wd(2, 'mood', 0.55), bin=wd(2, 'bin', 0.95),
    built=wd(3, 'built', 0.5), good=wd(3, 'good', 0.9),
    business=wd(4, 'business', 0.3), good2=wd(4, 'good', 0.55), two=wd(4, 'two', 0.65), bad2=wd(4, 'bad', 0.8), fifteen=wd(4, 'fifteen', 0.9),
    failure=wd(5, 'failure', 0.4), email=wd(5, 'email', 0.6), sent=wd(5, 'sent', 0.7), written=wd(5, 'written', 0.95),
    minimum=wd(6, 'minimum', 0.25), worst=wd(6, 'worst', 0.6), more=wd(6, 'more', 0.85),
    every=wd(7, 'every', 0.35), bad3=wd(7, 'bad', 0.7), undo=wd(7, 'undo', 0.9),
    stops=wd(8, 'stops', 0.6), worst2=wd(8, 'worst', 0.75), normal=wd(8, 'normal', 0.95),
    follow=wd(9, 'follow', 0.35), even=wd(9, 'even', 0.6), plan=wd(9, 'plan', 0.95),
)

# 0-1 the perfect morning: bright, ticking G major
section(0.0, LS(2) - 0.2, MAJOR, vel=0.78, seed=40, bass=False, cut=(1100, 3400), step=0.5)
for j, nm in enumerate(['G6', 'B6', 'D7', 'B6']):
    MUS.add(A.pluck(nm, 0.45, 1.6, 0.7), LS(1) + 0.2 + j * b, 0.06, pan=0.4 if j % 2 else -0.4, send=0.5)
# 2 the bad night: low E minor, no ticks
section(LS(2) - 0.1, LS(3) - 0.2, MINOR, vel=0.75, seed=48, ticks=False, piano=False, cut=(500, 1500))
MUS.add(A.felt_piano('E4', 0.5, 4.0), T['bin'], 0.16, send=0.8)
# 3 "here's how I see it": one held chord
MUS.add(A.supersaw_pad(['C2', 'G2', 'E3'], LS(4) - LS(3) + 0.6, 0.8, 1.0, (450, 1300), 61), LS(3) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('G5', 0.5, 4.0), T['good'], 0.15, send=0.8)
# 4 two hours, fifteen minutes: a soft minor pulse
section(LS(4) - 0.1, LS(5) - 0.2, MINOR, vel=0.82, seed=52, cut=(800, 2400))
# 5 "not a failure": warmth, sparse G major
section(LS(5) - 0.1, LS(6) - 0.2, MAJOR, vel=0.8, seed=58, ticks=False, bass=False, cut=(900, 2800), step=0.75)
# 6 the minimum version: a steady G major build
section(LS(6) - 0.1, LS(7) - 0.2, MAJOR, vel=0.92, seed=62, cut=(900, 3200))
# 7 consistency: steady E minor, the clock keeps time
section(LS(7) - 0.1, LS(8) - 0.2, MINOR, vel=0.85, seed=68, cut=(800, 2600))
# 8 near silence: one low chord, one note on "normal"
MUS.add(A.supersaw_pad(['E1', 'B1', 'G2'], LS(9) - LS(8) + 0.6, 0.8, 1.0, (380, 1100), 66), LS(8) - 0.25, 0.055, send=0.7)
MUS.add(A.felt_piano('B5', 0.5, 4.0), T['normal'] - 0.05, 0.16, send=0.8)
# 9 the last line resolves, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['G1', 'D2', 'G2', 'B2'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['D5', 'G5', 'B5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)
def clink(t, g=0.05, pan=0.0, low=False):
    f = rng.uniform(2300, 3100) * (0.7 if low else 1.0)
    SFX.add(A.bell(f, 0.5, 0.09), t, g, pan=pan, send=0.25)
    SFX.add(A.tick(2.0, 0.03, 0.1), t, g * 0.6, pan=pan)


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
# 0: the umbrella opens in the sun; the mug steams
SFX.add(A.whoosh(0.5, 400, 1800, -0.2, 0.2) * 0.3, 0.3, 0.035)
SFX.add(A.shimmer(['G6', 'B6', 'D7'], 1.0, 0.05, 0.8), T['days'] - 0.2, 0.02, send=0.5)
# 1: four things pop in, each ticked; the alarm rings on "six"
for k, pn in zip(['six', 'gym', 'read', 'project'], [-0.4, -0.15, 0.15, 0.4]):
    pop(T[k] - 0.25, 0.035, 1.0, pan=pn)
    SFX.add(A.blip(880, 0.12), T[k] + 0.2, 0.022, pan=pn, send=0.3)
for j in range(6):
    SFX.add(A.bell(2600, 0.15, 0.05), T['six'] + j * 0.07, 0.012, pan=-0.4)
# 2: rain rolls in; bed, late alarm; the plan drops into the bin
SFX.add(A.air(LE(2) - T['night'] + 1.0, 0.5, 1.0), T['night'] - 0.5, 0.02)
SFX.add(A.boom(1.6, 0.6, 60, 40), T['night'], 0.03)
SFX.add(A.blip(330, 0.3), T['shift'], 0.022, pan=0.3)
for j in range(4):
    thud(T['bin'] - 0.25 + j * 0.13, 0.035, pan=0.1 * j)
# 3: the week appears day by day, two light up
for j in range(7):
    pop(LS(3) - 0.1 + j * 0.12, 0.025, 1.2 + 0.03 * j, pan=-0.5 + j / 6)
SFX.add(A.shimmer(['D7', 'G7'], 0.9, 0.05, 0.7), T['good'] - 0.1, 0.02, send=0.5)
# 4: laptop opens; two-hour ring winds; the small ring
thud(T['business'] - 0.3, 0.035)
SFX.add(A.riser(1.0, 300, 900) * 0.4, T['two'] - 0.2, 0.02)
SFX.add(A.blip(1175, 0.2), T['fifteen'], 0.02, pan=0.4, send=0.3)
# 5: the timer ticks; the letter flies; the page is written
for j in range(int((LE(5) - LS(5)) * 2)):
    SFX.add(A.wood_click(1.8), LS(5) + j * 0.5, 0.012, pan=-0.4)
SFX.add(A.whoosh(0.7, 500, 2400, -0.1, 0.6) * 0.3, T['sent'], 0.04)
SFX.add(A.paper_flick(), T['written'] - 0.4, 0.04, pan=0.4)
SFX.add(A.blip(988, 0.15), T['written'] + 0.35, 0.022, pan=0.4)
# 6: the base block lands; blocks stack on "more"
thud(T['minimum'] - 0.1, 0.05)
for j in range(3):
    thud(T['more'] + 0.25 + j * 0.33, 0.04, pan=0.1)
# 7: the days rise; the short one; the line runs across the tops
for j in range(7):
    pop(LS(7) + j * 0.18, 0.025, 0.9 + 0.05 * j, pan=-0.5 + j / 6)
SFX.add(A.blip(262, 0.3), T['bad3'], 0.022, send=0.3)
SFX.add(A.whoosh(1.0, 400, 2000, -0.5, 0.5) * 0.3, T['undo'], 0.035)
# 8: the line draws; it hits the lit floor and bounces
SFX.add(A.riser(1.4, 250, 900) * 0.4, LS(8) - 0.4, 0.02)
SFX.add(A.bell('E5', 1.2, 0.5), T['stops'], 0.035, send=0.5)
# 9: rain again; the lamp clicks on and stays on
SFX.add(A.air(LE(9) - T['even'] + 1.5, 0.5, 1.0), T['even'] - 0.6, 0.016)
SFX.add(A.wood_click(1.4), T['follow'] - 0.4, 0.045, pan=-0.2)
SFX.add(A.shimmer(['B6', 'D7', 'G7'], 2.0, 0.1, 1.4), T['plan'] - 0.1, 0.035, send=0.6)
SFX.add(A.bell('G5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['D6', 'G6', 'B6'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
