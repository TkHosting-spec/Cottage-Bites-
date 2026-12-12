"""AD 3: THE FOCUS OS short film (TikTok): score + sound design + voiceover mix.
A short-film score that follows the story (A minor -> C major, a new key after the first two ads' D and A major):
sparse felt piano for the phone, tension with a tick pulse for the fight, the buzz and the jar, near silence on "I got tired of that",
then a warm C major build through the system, the guide and the call to comment, resolving into the shutdown.
Every on-screen action has its own sound, timed from the voice's word times.
Levels (client, 10 Dec 2026): voice −16 LUFS, music bed −21.5 LUFS ducked at most 4 dB under the voice, SFX −26 LUFS,
master −14 LUFS / −1.2 dBTP. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_ad2.py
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

A.reseed(20261214)
rng = np.random.default_rng(53)
TLN = json.load(open('src/ad3/timeline_lines.json'))
WDS = json.load(open('src/ad3/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/ad3/ad3-paced.wav', 'audio/ad3', 'public/ad3/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
LS = lambda l: TLN[l][0] + VO_OFF  # noqa: E731
LE = lambda l: TLN[l][1] + VO_OFF  # noqa: E731
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")  # noqa: E731


def wd(l, s, frac=0.5, nth=1):
    for w in WDS[l]:
        if norm(w[0]) == s:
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
BPM = 88
b = 60 / BPM
bar = 4 * b
MINOR = ([['A1', 'E2', 'C3', 'E3'], ['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3'], ['G1', 'D2', 'B2', 'D3']],
         [['C5', 'E5', 'A5'], ['C5', 'F5', 'A5'], ['C5', 'E5', 'G5'], ['B4', 'D5', 'G5']])
MAJOR = ([['C2', 'G2', 'E3', 'G3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C3', 'E3'], ['F1', 'C2', 'A2', 'C3']],
         [['E5', 'G5', 'C6'], ['D5', 'G5', 'B5'], ['C5', 'E5', 'A5'], ['C5', 'F5', 'A5']])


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


# 1 the phone: sparse piano only
section(0.0, LS(2) - 0.1, MINOR, vel=0.7, pad=False, bass=False, ticks=False, step=1.0)
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], LS(2) + 0.6, 1.2, 0.8, (500, 1600), 31), 0.0, 0.045, send=0.6)
# 2 the fight, the buzz, the jar: the full minor groove with the pulse
section(LS(2) - 0.1, LE(4) + 0.25, MINOR, vel=0.9, seed=50)
# 3 "I got tired of that": near silence, one held chord
MUS.add(A.supersaw_pad(['A2', 'E3', 'A3'], LS(6) - LE(4) + 0.4, 0.8, 1.0, (450, 1300), 61), LE(4) + 0.2, 0.06, send=0.7)
MUS.add(A.felt_piano('E5', 0.5, 4.0), wd(5, 'wrote') - 0.05, 0.16, send=0.8)
# 4 the system, the guide, the call: warm C major build
section(LS(6) - 0.15, BRAND - 0.2, MAJOR, vel=1.0, seed=70, cut=(900, 3300))
MUS.add(A.supersaw_pad(['C3', 'G3', 'C4', 'E4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 80), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['G6', 'C7', 'E7']):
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
for l in range(2, 9):
    whoosh(LS(l) - 0.6, 0.8, 0.05)

# 0: the phone wakes, the clock races, the feed streams up, notifications cover the clock
tp = wd(0, 'phone')
SFX.add(A.blip(880, 0.3), tp - 0.1, 0.04, send=0.4)
SFX.add(A.air(1.2, 0.08, 0.9), tp, 0.012)
t40, tl = wd(1, 'forty'), wd(1, 'later')
for j in range(22):
    tt = t40 - 0.05 + j * (tl + 0.25 - t40) / 22
    SFX.add(A.tick(rng.uniform(1.6, 2.4), 0.02, 0.1), tt, 0.03, pan=-0.3 + 0.03 * j)
SFX.add(A.whoosh(2.4, 400, 2600, -0.5, 0.5) * 0.3, t40 - 0.1, 0.05)
for k, nm in enumerate(['still', 'know']):
    pop(wd(1, nm), 0.05, 1.1 + 0.15 * k)
    SFX.add(A.blip(620 + 160 * k, 0.22), wd(1, nm) + 0.02, 0.035, send=0.4)
pop(wd(1, 'time'), 0.05, 1.4)
SFX.add(A.blip(940, 0.22), wd(1, 'time') + 0.02, 0.035, send=0.4)
# 1: the orb hums, the field pulls, the phone swallows it
SFX.add(A.shimmer(['A5', 'E6'], 1.6, 0.2, 1.0), LS(2), 0.015, send=0.5)
tbt = wd(2, 'built')
SFX.add(A.whoosh(1.4, 150, 900, -0.5, 0.3) * 0.3, tbt - 0.1, 0.05)
SFX.add(A.whoosh(0.7, 300, 2200, -0.4, 0.4) * 0.3, wd(2, 'win') - 0.05, 0.06)
thud(wd(2, 'fight', 0.9) + 0.3, 0.05, pan=0.3)
SFX.add(A.bell('E6', 0.8, 0.25), wd(2, 'fight', 0.9) + 0.32, 0.035, pan=0.3, send=0.5)
# 2: the buzz, the shatter, the slow ring, the shards coming home
tz = wd(3, 'buzz')
for j in range(6):
    SFX.add(A.boom(0.06, 0.2, 140, 120), tz - 0.12 + j * 0.06, 0.03, pan=0.5)
tc = wd(3, 'costs')
SFX.add(A.whoosh(0.5, 800, 5000, 0.0, 0.0) * 0.4, tc - 0.06, 0.07)
for j in range(10):
    clink(tc + rng.uniform(0, 0.25), 0.03, pan=rng.uniform(-0.8, 0.8))
SFX.add(A.boom(0.4, 0.6, 90, 50), tc, 0.04)
ts0, tdn = wd(3, 'study'), wd(3, 'doing', 0.95)
for j in range(12):
    SFX.add(A.tick(1.9, 0.03, 0.12), ts0 + j * (tdn - ts0) / 12, 0.03)
pop(wd(3, 'twenty'), 0.045, 1.2)
SFX.add(A.shimmer(['C6', 'E6', 'A6'], 1.4, 0.1, 1.0), tdn - 0.1, 0.03, send=0.5)
# 3: pebbles rattle into the jar, the big stone lifts and lands on top
td, tsf = wd(4, 'day') - 0.1, wd(4, 'stuff') + 0.4
for j in range(34):
    tt = td + (tsf - td) * j / 34 + 0.38
    pop(tt, 0.022 + 0.01 * rng.random(), rng.uniform(0.7, 1.1), pan=-0.25 + 0.1 * rng.random())
SFX.add(A.whoosh(0.9, 200, 900, 0.4, -0.1) * 0.3, wd(4, 'gets') - 0.1, 0.045)
tw = wd(4, "whatever's")
thud(tw + 0.55, 0.07, pan=-0.1)
pop(tw + 0.6, 0.04, 0.6)
# 4: lights drop, the book opens, the pen writes
SFX.add(A.boom(0.6, 0.4, 60, 40), LE(4) + 0.3, 0.03)
SFX.add(A.paper_flick(), wd(5, 'tired') - 0.1, 0.06, pan=0.1)
tw0, tw1 = wd(5, 'wrote') - 0.1, wd(5, 'use', 0.95) + 0.45
for j in range(4):
    SFX.add(A.air(0.32, 0.02, 0.3), tw0 + j * (tw1 - tw0) / 4, 0.03, pan=0.2)
# 5: the stone drops into the jar, the clock ring closes, the shield goes up and bounces the pings
tch = wd(6, 'choose')
SFX.add(A.whoosh(0.4, 400, 1400, 0.0, 0.0) * 0.3, tch - 0.05, 0.05)
thud(tch + 0.37, 0.08)
SFX.add(A.bell('C6', 1.2, 0.4), tch + 0.4, 0.04, send=0.5)
tb, tt2 = wd(6, 'block'), wd(6, 'time') + 0.35
for j in range(12):
    SFX.add(A.tick(2.1, 0.03, 0.1), tb - 0.1 + j * (tt2 - tb + 0.1) / 12, 0.035)
SFX.add(A.bell('G6', 1.0, 0.35), tt2, 0.035, send=0.5)
tsh = wd(6, 'shield')
SFX.add(A.shimmer(['C6', 'G6', 'C7'], 1.6, 0.05, 1.2), tsh - 0.1, 0.035, send=0.6)
for i in range(6):
    tt = tsh + 0.25 + 0.16 * i + 0.45 * 0.9
    SFX.add(A.blip(1200 + 100 * i, 0.12), tt, 0.035, pan=(1 if i % 2 else -1) * 0.6, send=0.3)
# 6: the pages rise and fan, riffle, one comes forward, the loop is drawn, they stack
tcl = wd(7, 'called')
for i in range(6):
    flick(tcl - 0.2 + 0.08 * i, 0.035)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 1.6, 0.05, 1.2), wd(7, 'focus') + 0.05, 0.025, send=0.5)
for i in range(4):
    flick(wd(7, 'fourteen') + 0.05 + 0.05 * i, 0.03)
SFX.add(A.whoosh(0.5, 300, 1500, 0.0, 0.0) * 0.3, wd(7, 'five') - 0.1, 0.05)
SFX.add(A.whoosh(0.8, 500, 2500, -0.6, 0.6) * 0.3, wd(7, 'loop') - 0.1, 0.05)
for k, nm in enumerate(['hacks', 'hype']):
    thud(wd(7, nm, 0.95) + 0.1, 0.04)
# 7: the comment box, five keys, send
pop(LE(7) + 0.3, 0.04, 0.9)
tcm, tf2 = wd(8, 'comment') + 0.1, wd(8, 'focus', nth=2) + 0.45
for j in range(5):
    pop(tcm + (tf2 - tcm) * j / 5, 0.04, 1.4 + 0.04 * j, pan=-0.2 + 0.1 * j)
tsd = wd(8, 'send')
SFX.add(A.whoosh(0.5, 600, 3000, -0.2, 0.6) * 0.3, tsd, 0.06)
SFX.add(A.bell('E6', 0.9, 0.3), tsd + 0.05, 0.045, send=0.5)
SFX.add(A.bell('C6', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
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
