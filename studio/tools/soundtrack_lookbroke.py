"""THE MILLIONAIRE WHO LOOKS BROKE: score + sound design + voiceover mix.
A score that follows the story in a new key (G minor / B-flat major; the last video used D minor / F major): a curious,
sparse G minor for the millionaire nobody notices, brighter plucks for the shiny feed, one held chord on "here's how I see it",
a soft minor pulse while the first one spends, a lift to B-flat major when the second one saves and invests, near silence on
"not even close", a steady, plain B-flat build for "wealth looks boring", and a resolution on "use it to build wealth",
winding down with the shutdown. Every on-screen action has its own sound, timed from the voice's word times.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_lookbroke.py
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

A.reseed(20261219)
rng = np.random.default_rng(73)
TLN = json.load(open('src/lookbroke/timeline_lines.json'))
WDS = json.load(open('src/lookbroke/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/lookbroke/paced.wav', 'audio/lookbroke', 'public/lookbroke/final.wav'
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
BPM = 78
b = 60 / BPM
bar = 4 * b
MINOR = ([['G1', 'D2', 'A#2', 'D3'], ['D#1', 'A#1', 'G2', 'A#2'], ['C2', 'G2', 'D#3', 'G3'], ['D2', 'A2', 'F#3', 'A3']],
         [['G4', 'A#4', 'D5'], ['G4', 'A#4', 'D#5'], ['G4', 'C5', 'D#5'], ['F#4', 'A4', 'D5']])
MAJOR = ([['A#1', 'F2', 'D3', 'F3'], ['F1', 'C2', 'A2', 'C3'], ['G1', 'D2', 'A#2', 'D3'], ['D#1', 'A#1', 'G2', 'A#2']],
         [['D5', 'F5', 'A#5'], ['C5', 'F5', 'A5'], ['D5', 'G5', 'A#5'], ['D#5', 'G5', 'A#5']])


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
    millionaire=wd(0, 'millionaire', 0.4), idea=wd(0, 'idea', 0.9),
    trainers=wd(1, 'trainers', 0.15), car=wd(1, 'car', 0.45), money=wd(1, 'money', 0.85),
    watch=wd(2, 'watch', 0.2), car2=wd(2, 'car', 0.3), holidays=wd(2, 'holidays', 0.4), feed=wd(2, 'feed', 0.55), rich=wd(2, 'rich', 0.95),
    spend=wd(3, 'spend', 0.45), working=wd(3, 'working', 0.8),
    earns=wd(4, 'earns', 0.2), spends=wd(4, 'spends', 0.55), alive=wd(4, 'alive', 0.95),
    saves=wd(5, 'saves', 0.3), invests=wd(5, 'invests', 0.45), back=wd(5, 'back', 0.95),
    outside=wd(6, 'outside', 0.15), wins=wd(6, 'wins', 0.35), paper=wd(6, 'paper', 0.6), close=wd(6, 'close', 0.95),
    strangers=wd(7, 'strangers', 0.4), paying=wd(7, 'paying', 0.75), prove=wd(7, 'prove', 0.9),
    boring=wd(8, 'boring', 0.15), saving=wd(8, 'saving', 0.25), waiting=wd(8, 'waiting', 0.6), upgrading=wd(8, 'upgrading', 0.75),
    buy=wd(9, 'buy', 0.15), build=wd(9, 'build', 0.3), wealth2=wd(9, 'wealth', 0.95),
)

# 1 the millionaire nobody notices, trainers, plain car: curious sparse G minor
section(0.0, LS(2) - 0.2, MINOR, vel=0.72, seed=40, bass=False, ticks=False, step=0.75)
# 2 the shiny feed: brighter, plucked, a little showy
section(LS(2) - 0.1, LS(3) - 0.2, MAJOR, vel=0.8, seed=48, bass=False, cut=(1200, 3600), step=0.5)
for j, nm in enumerate(['D6', 'F6', 'A#6', 'F6', 'D6', 'A#6']):
    MUS.add(A.pluck(nm, 0.45, 1.6, 0.7), LS(2) + 0.4 + j * b * 0.75, 0.07, pan=0.4 if j % 2 else -0.4, send=0.5)
# 3 "here's how I see it": one held chord
MUS.add(A.supersaw_pad(['D#2', 'A#2', 'G3'], LS(4) - LS(3) + 0.6, 0.8, 1.0, (450, 1300), 61), LS(3) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('D5', 0.5, 4.0), T['working'] - 0.05, 0.16, send=0.8)
# 4 the first one spends: a soft minor pulse
section(LS(4) - 0.1, LS(5) - 0.2, MINOR, vel=0.85, seed=52, cut=(800, 2400))
# 5 the second one saves and invests: lift to B-flat major
section(LS(5) - 0.1, LS(6) - 0.2, MAJOR, vel=0.9, seed=58, cut=(900, 3000))
# 6 "from the outside... not even close": near silence, one low chord, one note on "close"
MUS.add(A.supersaw_pad(['G1', 'D2', 'A#2'], LS(7) - LS(6) + 0.6, 0.8, 1.0, (380, 1100), 66), LS(6) - 0.25, 0.055, send=0.7)
MUS.add(A.felt_piano('G5', 0.5, 4.0), T['close'] - 0.05, 0.16, send=0.8)
# 7 paying to prove it: low minor, no ticks
section(LS(7) - 0.1, LS(8) - 0.2, MINOR, vel=0.75, seed=68, ticks=False, cut=(700, 2000))
# 8 "wealth looks boring": a steady, plain B-flat build, the clock keeps time
section(LS(8) - 0.1, LS(9) - 0.2, MAJOR, vel=0.95, seed=72, cut=(900, 3200))
# 9 the last line resolves, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['A#1', 'F2', 'A#2', 'D3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['F5', 'A#5', 'D6']):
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
for l in range(1, 10):
    whoosh(LS(l) - 0.6, 0.8, 0.04)

# 0: the hall lights flick on; the trophy glints on "proud"; the seats dim on "nobody"
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)

# 0: worn trainer, coin stacks glimmer behind it and fade
SFX.add(A.air(1.6, 0.3, 1.0), 0.2, 0.012)
thud(T['millionaire'] - 0.2, 0.05, pan=-0.2)
for j in range(3):
    clink(T['millionaire'] + 0.2 + j * 0.14, 0.022, pan=-0.3 + 0.3 * j)
SFX.add(A.shimmer(['G6', 'A#6', 'D7'], 1.0, 0.05, 0.8), T['idea'] - 0.1, 0.02, send=0.5)
# 1: trainer, plain car rolls in, magnifier sweep
SFX.add(A.whoosh(0.9, 150, 700, -0.4, 0.3) * 0.3, T['car'] - 0.6, 0.04)
thud(T['car'] + 0.05, 0.04, pan=0.3)
whoosh(T['money'] - 0.3, 0.6, 0.035, 500, 2200, -0.2, 0.4)
# 2: the feed: phone pops in, cards slide, hearts, shiny watch and car
pop(T['watch'] - 0.25, 0.035, 1.1, pan=0.1)
for j, k in enumerate(['watch', 'car2', 'holidays']):
    flick(T[k] - 0.05, 0.04)
    SFX.add(A.blip(880 + 110 * j, 0.12), T[k] + 0.15, 0.022, pan=0.4, send=0.3)
SFX.add(A.shimmer(['D7', 'F7', 'A#7'], 1.0, 0.05, 0.8), T['feed'], 0.025, send=0.5)
SFX.add(A.blip(392, 0.4), T['rich'] + 0.05, 0.03, send=0.4)
# 3: two plinths; coins fly off the left, the right stack doubles
for j in range(5):
    clink(T['spend'] - 0.2 + j * 0.13, 0.022, pan=-0.5)
SFX.add(A.whoosh(0.6, 400, 1600, -0.5, -0.8) * 0.3, T['spend'], 0.03)
for j in range(4):
    pop(T['working'] - 0.5 + j * 0.24, 0.03, 0.8 + 0.12 * j, pan=0.4)
    clink(T['working'] - 0.45 + j * 0.24, 0.02, pan=0.4)
# 4: the jar leaks into the glass case
for j in range(6):
    clink(T['earns'] + j * 0.28, 0.02, pan=-0.2)
SFX.add(A.wood_click(1.2), T['spends'], 0.04, pan=0.3)
for j in range(5):
    clink(T['spends'] + 0.15 + j * 0.16, 0.018, pan=0.35, low=True)
SFX.add(A.blip(294, 0.3), T['alive'] - 0.1, 0.025, pan=0.3, send=0.4)
# 5: the jar fills, the ribbon runs to the house, coins come back
for j in range(4):
    clink(T['saves'] + j * 0.2, 0.022, pan=-0.3)
SFX.add(A.whoosh(1.0, 300, 1800, -0.4, 0.4) * 0.3, T['invests'], 0.035)
SFX.add(A.shimmer(['A#6', 'D7', 'F7'], 1.2, 0.05, 0.9), T['invests'] + 0.6, 0.025, send=0.5)
for j in range(4):
    clink(T['back'] - 0.3 + j * 0.13, 0.022, pan=0.3 - 0.2 * j)
# 6: the facade turns to show it's only a front; the chart climbs
SFX.add(A.whoosh(0.8, 200, 900, 0.0, 0.0) * 0.3, T['wins'], 0.035)
thud(T['paper'] - 0.15, 0.045, pan=-0.2)
SFX.add(A.riser(1.2, 300, 1100) * 0.4, T['paper'], 0.025)
SFX.add(A.blip(784, 0.2), T['close'], 0.03, pan=0.3, send=0.4)
# 7: glass case, meter fed by coins, strangers' seats
for j, p in enumerate([-0.5, -0.25, 0.0, 0.25, 0.5]):
    SFX.add(A.tick(1.2, 0.03, 0.2), T['strangers'] - 0.3 + j * 0.1, 0.02, pan=p)
for j in range(6):
    clink(T['paying'] - 0.3 + j * 0.15, 0.02, pan=0.3)
SFX.add(A.blip(523, 0.3), T['prove'], 0.025, pan=0.3, send=0.4)
# 8: calendar pages, coins into the jar, hourglass, the upgrade that fades
SFX.add(A.air(2.0, 0.3, 1.0), LS(8), 0.012)
for j in range(6):
    SFX.add(A.paper_flick(), T['saving'] + j * 0.32, 0.03, pan=-0.4)
    clink(T['saving'] + 0.12 + j * 0.32, 0.018, pan=-0.2)
SFX.add(A.whoosh(1.2, 120, 500, 0.0, 0.0) * 0.25, T['waiting'] - 0.2, 0.03)
n_clicks = int((LE(8) - T['waiting']) * 2.0)
for j in range(max(0, n_clicks)):
    SFX.add(A.wood_click(1.7), T['waiting'] + (j + 0.5) / 2.0, 0.018, pan=0.1)
SFX.add(A.reverse_swell(0.8, 400, 3000) * 0.4, T['upgrading'] - 0.6, 0.02)
SFX.add(A.blip(330, 0.3), T['upgrading'] + 0.4, 0.02, pan=0.4, send=0.3)
# 9: the watch dims, the brick tower builds, the stack glows on top
SFX.add(A.blip(262, 0.5), T['buy'], 0.025, pan=-0.3, send=0.4)
for j in range(7):
    thud(T['build'] + j * 0.32, 0.04, pan=0.1)
    SFX.add(A.wood_click(1.0 + 0.05 * j), T['build'] + j * 0.32 + 0.01, 0.025, pan=0.1)
SFX.add(A.shimmer(['A#6', 'D7', 'F7'], 2.0, 0.1, 1.4), T['wealth2'] - 0.1, 0.035, send=0.6)
SFX.add(A.bell('A#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['D6', 'F6', 'A#6'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
