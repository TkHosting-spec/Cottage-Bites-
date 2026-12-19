"""REAL LIFE DOESN'T HAVE A HELP DESK: score + sound design + voiceover mix.
A new key (D minor / F major; recent videos used A minor, B minor, E minor, C minor, F minor): an uneasy D minor while the
checkout breaks and the tutorial fails, one held chord for "here's how I see it", a searching pulse while they dig and test,
F major once the dots join, one held chord on "figure it out", and a resolution on the final line, winding down with the
shutdown. Every on-screen action has its own sound.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_helpdesk.py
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
rng = np.random.default_rng(219)
TLN = json.load(open('src/helpdesk/timeline_lines.json'))
WDS = json.load(open('src/helpdesk/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/helpdesk/paced.wav', 'audio/helpdesk', 'public/helpdesk/final.wav'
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
BPM = 72
b = 60 / BPM
bar = 4 * b
MINOR = ([['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['G1', 'D2', 'A#2', 'D3'], ['A1', 'E2', 'C#3', 'E3']],
         [['D5', 'F5', 'A5'], ['D5', 'F5', 'A#4'], ['D5', 'G4', 'A#4'], ['C#5', 'E5', 'A4']])
MAJOR = ([['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3'], ['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3']],
         [['A4', 'C5', 'F5'], ['G4', 'C5', 'E5'], ['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5']])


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
    checkout=wd(0, 'checkout', 0.1), breaks=wd(0, 'breaks', 0.25), midnight=wd(0, 'midnight', 0.4), tutorial=wd(0, 'tutorial', 0.85),
    followed=wd(1, 'followed', 0.15), watched=wd(1, 'watched', 0.4), twice=wd(1, 'twice', 0.55), still=wd(1, 'still', 0.75),
    tutorials=wd(2, 'tutorials', 0.45), real=wd(2, 'real', 0.75), offscript=wd(2, 'offscript', 0.9),
    product=wd(3, 'product', 0.25), fails=wd(3, 'fails', 0.45), nobodys=wd(3, "nobody's", 0.6), nothing=wd(3, 'nothing', 0.95),
    dig=wd(4, 'dig', 0.2), test=wd(4, 'test', 0.35), another=wd(4, 'another', 0.5), without=wd(4, 'without', 0.65),
    got=wd(5, 'got', 0.5), joining=wd(5, 'joining', 0.8), dots=wd(5, 'dots', 0.95),
    money=wd(6, 'money', 0.45), job=wd(6, 'job', 0.55), goal=wd(6, 'goal', 0.65), something=wd(6, 'something', 0.7), warned=wd(6, 'warned', 0.95),
    everything=wd(7, 'everything', 0.3), figure=wd(7, 'figure', 0.85),
    following=wd(8, 'following', 0.05), run=wd(8, 'run', 0.6), independent=wd(8, 'independent', 0.95),
    learn=wd(9, 'learn', 0.6), figure9=wd(9, 'figure', 0.9),
)

# 0-1 the broken checkout, the useless tutorial: an uneasy D minor with ticks
section(0.0, LS(2) - 0.2, MINOR, vel=0.76, seed=40, step=0.5, cut=(800, 2600))
# 2 "here's how I see it": one held chord, a note on "off-script"
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3'], LS(3) - LS(2) + 0.6, 0.8, 1.0, (420, 1200), 61), LS(2) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('A5', 0.5, 4.0), T['offscript'], 0.16, send=0.8)
# 3-4 the failed launch and the digging: a searching minor pulse
section(LS(3) - 0.1, LS(5) - 0.2, MINOR, vel=0.84, seed=46, cut=(800, 2400), step=0.66)
# 5-6 the dots join: F major
section(LS(5) - 0.1, LS(7) - 0.2, MAJOR, vel=0.86, seed=52, cut=(900, 2800), step=0.66)
# 7 "you can figure it out": one held chord, a note on "figure"
MUS.add(A.supersaw_pad(['A#1', 'F2', 'D3'], LS(8) - LS(7) + 0.6, 0.8, 1.0, (450, 1300), 63), LS(7) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('F5', 0.5, 4.0), T['figure'], 0.16, send=0.8)
# 8 independent: a slow build
section(LS(8) - 0.1, LS(9) - 0.2, MAJOR, vel=0.9, seed=66, ticks=False, cut=(900, 3200), step=0.75)
# 9 the last puzzle piece: the resolution, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['F2', 'C3', 'F3', 'A3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['C5', 'F5', 'A5']):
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
# 0: PAY NOW tapped, it fails; the clock; the tutorial card fades
pop(T['checkout'] + 0.1, 0.035, 1.3)
SFX.add(A.blip(311, 0.18), T['breaks'] + 0.1, 0.03)
SFX.add(A.blip(233, 0.25), T['breaks'] + 0.3, 0.03)
SFX.add(A.tick(1.4, 0.03, 0.2), T['midnight'], 0.025)
SFX.add(A.whoosh(0.9, 300, 900, 0.0, 0.5) * 0.3, T['tutorial'], 0.025)
# 1: ticks down the checklist, the video twice, the switch that does nothing
for j in range(3):
    SFX.add(A.blip(784 + 98 * j, 0.12), T['followed'] + j * 0.22, 0.014, pan=-0.2 + 0.2 * j)
pop(T['twice'], 0.03, 1.1)
pop(T['still'] + 0.15, 0.035, 0.8, pan=0.2)
# 2: the orb rolls past the end of the track, the paths branch
SFX.add(A.riser(0.8, 150, 400) * 0.4, T['tutorials'] - 0.3, 0.016)
SFX.add(A.whoosh(0.7, 400, 1800, -0.4, 0.4) * 0.3, T['offscript'] - 0.2, 0.035)
# 3: the parcel on its plinth, the verdict cards drop
thud(T['product'], 0.03)
for k in ('fails', 'nobodys', 'nothing'):
    thud(T[k] - 0.05, 0.022, pan=0.15)
# 4: the switches tried one by one, the magnifier hopping
for k, pn in (('test', -0.4), ('another', -0.13), ('without', 0.13)):
    pop(T[k], 0.035, 1.2, pan=pn)
pop(LE(4) - 0.6, 0.035, 1.2, pan=0.4)
# 5: the dots joining, the bulb lighting
for j in range(5):
    SFX.add(A.bell(1760 if j % 2 else 2093, 0.15, 0.05), T['got'] + j * 0.28, 0.01, pan=-0.3 + 0.15 * j)
SFX.add(A.reverse_swell(0.9, 400, 2500) * 0.4, T['joining'] - 0.8, 0.02)
SFX.add(A.shimmer(['F6', 'A6'], 1.0, 0.05, 0.8), T['joining'] + 0.05, 0.02, send=0.5)
# 6: coins, the case, the flag; the "?" parcel drops in
for k, pn in (('money', -0.35), ('job', 0.0), ('goal', 0.35)):
    SFX.add(A.wood_click(1.0), T[k], 0.03, pan=pn)
thud(T['something'] + 0.2, 0.04)
# 7: the books fade, the compass settles
SFX.add(A.whoosh(1.0, 300, 900, 0.3, -0.3) * 0.3, T['everything'], 0.025)
for j in range(4):
    SFX.add(A.tick(1.6, 0.02, 0.1), T['figure'] - 0.5 + j * 0.15, 0.012)
# 8: the instruction sheets leave one by one, the star lights
for j in range(4):
    SFX.add(A.whoosh(0.5, 600, 2000, -0.2, 0.5) * 0.3, T['following'] + 0.4 + j * (T['run'] - T['following']) / 4, 0.02)
SFX.add(A.shimmer(['C6', 'F6'], 1.4, 0.08, 1.0), T['independent'] - 0.1, 0.025, send=0.5)
# 9: the last puzzle piece clicks in
SFX.add(A.whoosh(0.6, 400, 1600, 0.5, 0.0) * 0.3, T['figure9'] - 0.6, 0.03)
pop(T['figure9'], 0.045, 0.9)
SFX.add(A.shimmer(['F6', 'A6', 'C7'], 2.0, 0.1, 1.4), T['figure9'] + 0.1, 0.035, send=0.6)
A.crown_ching(SFX, AT)
SFX.add(A.bell('F5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['C7', 'F7', 'A7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
