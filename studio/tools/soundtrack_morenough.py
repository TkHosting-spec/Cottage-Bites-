"""WHY MORE MONEY DOESN'T ALWAYS FEEL LIKE ENOUGH: score + sound design + voiceover mix.
A score that follows the story in a new key (A-flat major / F minor; the last videos used E major, B-flat major, C# minor):
a bright A-flat lift for the doubled income, a drop to sparse F minor on "still checking your balance", a soft F minor
pulse while every treat turns into normal and the cost of being you rises, near silence on "here's how I see it",
a steady A-flat build as the money is split and starts to pay you, and a resolution on "your future", winding down
with the shutdown. Every on-screen action has its own sound, timed from the voice's word times.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_morenough.py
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

A.reseed(20261213)
rng = np.random.default_rng(73)
TLN = json.load(open('src/morenough/timeline_lines.json'))
WDS = json.load(open('src/morenough/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/morenough/paced.wav', 'audio/morenough', 'public/morenough/final.wav'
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
BPM = 86
b = 60 / BPM
bar = 4 * b
MINOR = ([['C#2', 'G#2', 'E3', 'G#3'], ['A1', 'E2', 'C#3', 'E3'], ['E2', 'B2', 'G#3', 'B3'], ['B1', 'F#2', 'D#3', 'F#3']],
         [['E5', 'G#5', 'C#6'], ['E5', 'A5', 'C#6'], ['E5', 'G#5', 'B5'], ['D#5', 'F#5', 'B5']])
MAJOR = ([['G#1', 'D#2', 'C3', 'D#3'], ['D#2', 'A#2', 'G3', 'A#3'], ['F1', 'C2', 'G#2', 'C3'], ['C#2', 'G#2', 'F3', 'G#3']],
         [['C5', 'D#5', 'G#5'], ['A#4', 'D#5', 'G5'], ['C5', 'F5', 'G#5'], ['C#5', 'F5', 'G#5']])
MINOR = ([['F1', 'C2', 'G#2', 'C3'], ['C#2', 'G#2', 'F3', 'G#3'], ['G#1', 'D#2', 'C3', 'D#3'], ['D#2', 'A#2', 'G3', 'A#3']],
         [['C5', 'F5', 'G#5'], ['C#5', 'F5', 'G#5'], ['C5', 'D#5', 'G#5'], ['A#4', 'D#5', 'G5']])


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
    income=wd(0, 'income'), doubles=wd(0, 'doubles|doubled', 0.35), flat=wd(0, 'flat', 0.6), car=wd(0, 'car', 0.75), everything=wd(0, 'everything', 0.9),
    somehow=wd(1, 'somehow', 0.2), balance=wd(1, 'balance', 0.5), payday=wd(1, 'payday', 0.9),
    first=wd(2, 'first', 0.2), amazing=wd(2, 'amazing', 0.45), three=wd(2, 'three', 0.7), home=wd(2, 'home', 0.95),
    phone=wd(3, 'phone', 0.15), dinners=wd(3, 'dinners', 0.35), treat=wd(3, 'treat', 0.6), normal=wd(3, 'normal', 0.95),
    up=wd(4, 'up', 0.3), does=wd(4, 'does', 0.55), you=wd(4, 'you', 0.95),
    progress=wd(5, 'progress', 0.6), stays=wd(5, 'stays', 0.95),
    decide=wd(6, 'decide', 0.25), lifestyle=wd(6, 'lifestyle', 0.45), savings=wd(6, 'savings', 0.65), investing=wd(6, 'investing', 0.8), enjoy=wd(6, 'enjoy', 0.95),
    pay=wd(7, 'pay', 0.45), cost=wd(7, 'cost', 0.85),
    do=wd(8, 'do', 0.6), future=wd(8, 'future', 0.95),
)

# 1 "your income doubles": a bright A-flat lift
section(0.0, LS(1) - 0.2, MAJOR, vel=0.85, seed=40, ticks=False, step=0.5)
# 2 "still checking your balance": sparse F minor, piano only
section(LS(1) - 0.2, LS(2) - 0.1, MINOR, vel=0.7, seed=46, pad=True, bass=False, ticks=False)
# 3 week one / month three / every treat turns normal / the cost of being you: soft minor pulse
section(LS(2) - 0.1, LS(5) - 0.2, MINOR, vel=0.9, seed=52, cut=(800, 2600))
# 4 "here's how I see it": near silence, one held chord, one note on "stays"
MUS.add(A.supersaw_pad(['F2', 'C3', 'G#3'], LS(6) - LS(5) + 0.6, 0.8, 1.0, (450, 1300), 61), LS(5) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('C6', 0.5, 4.0), T['stays'] - 0.05, 0.16, send=0.8)
# 5 decide where it goes / own things that pay you: steady A-flat build
section(LS(6) - 0.1, LS(8) - 0.2, MAJOR, vel=0.95, seed=70, cut=(900, 3200))
# 6 the last line resolves, then the shutdown
section(LS(8) - 0.1, BRAND - 0.2, MAJOR, vel=0.9, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['G#2', 'D#3', 'G#3', 'C4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['D#6', 'G#6', 'C7']):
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
for l in range(1, 9):
    whoosh(LS(l) - 0.6, 0.8, 0.04)

# 0: the coin stack doubles, the flat rises, the car glides in, glints on "everything"
for j in range(6):
    clink(T['doubles'] - 0.1 + j * 0.07, 0.035, pan=-0.4 + 0.08 * j)
SFX.add(A.whoosh(0.9, 150, 900, 0.3, 0.3) * 0.3, T['flat'] - 0.35, 0.045)
thud(T['flat'] + 0.3, 0.045, pan=0.3)
SFX.add(A.whoosh(1.0, 300, 1500, -0.6, 0.4) * 0.3, T['car'] - 0.3, 0.05)
SFX.add(A.shimmer(['C7', 'D#7', 'G#7'], 1.2, 0.05, 0.9), T['everything'] - 0.1, 0.03, send=0.5)
# 1: the balance drains (ticks), the calendar flips toward payday
for j in range(16):
    SFX.add(A.tick(2.0, 0.02, 0.08), T['somehow'] + j * (T['payday'] - T['somehow']) / 16, 0.028, pan=-0.2)
for j in range(4):
    flick(T['balance'] + 0.3 + j * 0.22, 0.03)
SFX.add(A.blip(520, 0.25), T['payday'], 0.035, send=0.4)
# 2: the house glows at "amazing", then dims to "just home"
SFX.add(A.shimmer(['G#6', 'C7', 'D#7'], 1.5, 0.05, 1.1), T['amazing'] - 0.15, 0.035, send=0.6)
pop(T['three'] - 0.15, 0.03, 0.9)
SFX.add(A.air(1.4, 0.3, 1.0), T['home'] - 0.4, 0.014)
# 3: each treat lands on its plinth, the floor rises under them at "normal"
for k in ('phone', 'dinners', 'treat'):
    pop(T[k] - 0.1, 0.035, 0.9)
    clink(T[k] - 0.05, 0.02, low=True)
SFX.add(A.whoosh(0.8, 120, 600, 0.0, 0.0) * 0.3, T['normal'] - 0.4, 0.045)
thud(T['normal'] + 0.2, 0.05)
# 4: the two levels rise together
for j in range(10):
    SFX.add(A.blip(330 + 40 * j, 0.12), T['up'] - 0.2 + j * (T['you'] - T['up'] + 0.2) / 10, 0.022, pan=-0.3 if j % 2 else 0.3, send=0.3)
# 5: coins fall straight through, then the jar arrives and catches them
for i in range(16):
    t0 = LS(5) - 0.2 + i * 0.28
    if t0 > LE(5) + 0.6:
        break
    caught = t0 > T['stays'] - 1.2
    clink(t0 + 0.6, 0.026 if caught else 0.014, pan=0.1, low=caught)
SFX.add(A.whoosh(0.9, 200, 1100, -0.6, 0.1) * 0.3, T['progress'] - 0.4, 0.045)
thud(T['stays'] - 0.3, 0.04)
# 6: the stream splits to savings / investing / enjoy; the lifestyle door stays shut
SFX.add(A.whoosh(1.2, 400, 2200, -0.3, 0.3) * 0.3, T['decide'] - 0.2, 0.045)
SFX.add(A.boom(0.4, 0.6, 70, 45), T['lifestyle'] + 0.1, 0.05, pan=0.5)
for k, p in (('savings', -0.4), ('investing', 0.0), ('enjoy', 0.4)):
    SFX.add(A.blip(880, 0.18), T[k] - 0.1, 0.035, pan=p, send=0.4)
    for j in range(3):
        clink(T[k] - 0.05 + j * 0.08, 0.02, pan=p)
# 7: the flat drops coins onto a growing stack; the car leaks coins away
for j in range(7):
    clink(T['pay'] + j * 0.2, 0.028, pan=-0.3, low=True)
for j in range(4):
    clink(T['cost'] + j * 0.25, 0.015, pan=0.4)
# 8: the spark climbs the stacks, "your future"
for j in range(7):
    SFX.add(A.blip(523 + 70 * j, 0.15), T['do'] - 0.3 + j * (T['future'] - T['do'] + 0.3) / 7, 0.028, send=0.4)
SFX.add(A.shimmer(['G#6', 'C7', 'D#7'], 2.0, 0.1, 1.4), T['future'], 0.035, send=0.6)
SFX.add(A.bell('G#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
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
