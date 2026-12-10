"""PAY YOURSELF FIRST (tryzon): house-sound score + sound design + voiceover mix.
One steady F major section from start to finish (house sound: felt-piano arpeggios over a soft supersaw pad, sub bass and a
light tick pulse; a new key so it doesn't sit on the last tryzon video's D major), a warm swell into the end card.
Every on-screen action has its own sound, timed from the same `ev` times the picture uses (src/tryzon3/timeline.json):
coin clinks, a phone ding on payday, pipe gurgles as the money drains, paper flicks on calendar pages, pen ticks on the
list, wood pops on the number badges, a switch click for AUTO, a padlock click, a soft thud on the cross.
Levels (client, 10 Dec 2026): voice −16 LUFS, music bed −21.5 LUFS ducked at most 4 dB under the voice, SFX −26 LUFS,
master −14 LUFS / −1.2 dBTP. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon3.py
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

A.reseed(20261210)
rng = np.random.default_rng(31)
T = json.load(open('src/tryzon3/timeline.json'))
VO, OUT, PUB = 'audio/tryzon3/tryzon3-paced.wav', 'audio/tryzon3', 'public/tryzon3/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
DUR = float(T['duration'])
BRAND = float(T['brand'])
OFF = float(T['voice_off'])
N = int(DUR * SR) + SR
DM = {d['id']: d for d in T['demos']}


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

# ------------------------------------------------------------------ music: one steady section
BPM = 90
b = 60 / BPM
bar = 4 * b
PROG = [['F1', 'C2', 'A2', 'C3'], ['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['C2', 'G2', 'E3', 'G3']]
PIANO = [['A4', 'C5', 'F5'], ['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5'], ['G4', 'C5', 'E5']]


def section(t0, t1, vel=1.0, cut=(800, 2800), seed=40):
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = PROG[n % 4]
        dd = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55)
        MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel)
        for j, nm in enumerate(PIANO[n % 4]):
            if t + j * b * 0.66 < t1:
                MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * 0.66, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2)
        t += bar
        n += 1


section(0.0, BRAND - 0.2, vel=0.9)
MUS.add(A.supersaw_pad(['F3', 'C4', 'F4', 'A4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['C5', 'F5', 'A5']):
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


def gurgle(t, dur=0.9, g=0.05, pan=0.0):
    SFX.add(A.whoosh(dur, 250, 900, pan - 0.3, pan + 0.3) * 0.35, t, g)
    for j in range(5):
        SFX.add(A.blip(rng.uniform(380, 620), 0.18), t + 0.08 + j * dur / 6, g * 0.35, pan=pan)


def ding(t, g=0.06):
    SFX.add(A.bell('C7', 1.2, 0.35), t, g, send=0.4)
    SFX.add(A.bell('G6', 1.0, 0.3), t + 0.09, g * 0.7, send=0.4)


def ev(sid, i, dflt=0.0):
    e = DM[sid]['ev']
    return DM[sid]['s'] + (e[i] if i < len(e) else dflt)


S = lambda sid: DM[sid]['s']  # noqa: E731
Dd = lambda sid: DM[sid]['d']  # noqa: E731

# scene arrivals: one soft whoosh per scene change (the one transition style)
for d in T['demos'][1:]:
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4, -0.3) * 0.2, d['s'] - 0.1, 0.07)

# payday: page flip, phone ding, the balance counts up
a = ev('payday', 0)
flick(a - 0.05)
ding(a + 0.05)
for j in range(10):
    SFX.add(A.tick(2.6, 0.03, 0.1), a + 0.05 + j * 0.075, 0.025)
# rich: coins pour into the jar, day tiles pop, a sparkle
for j in range(12):
    clink(S('rich') + 0.05 + j * 0.09 + rng.uniform(0, 0.04), 0.035, pan=rng.uniform(-0.3, 0.3))
for i in range(3):
    pop(ev('rich', 0) + i * 0.28 + 0.15, 0.05, 1.0 + i * 0.12, pan=0.3)
SFX.add(A.shimmer(['A6', 'C7'], 1.0, 0.05, 0.8), ev('rich', 1), 0.02, send=0.5)
# drain: four gurgles, each with a coin drop and a tag pop
for i in range(4):
    t = ev('drain', i)
    gurgle(t, 0.8, 0.05, pan=-0.5 + i * 0.35)
    clink(t + 0.32, 0.04, pan=-0.3 + i * 0.25)
    pop(t + 0.1, 0.03, 1.4)
# waitjar: calendar flip, the tag, a drop forming
flick(ev('waitjar', 0) - 0.05)
pop(ev('waitjar', 1) - 0.3, 0.035, 1.2)
SFX.add(A.blip(880, 0.4), ev('waitjar', 1) + 0.4, 0.02)
# nothing: the drop falls and vanishes, £0, the months flip
t0 = S('nothing')
SFX.add(A.blip(700, 0.5) * np.linspace(1, 0.4, int(0.5 * SR)), t0 + 0.15, 0.03)
SFX.add(A.air(0.6, 0.02, 0.4), t0 + 0.55, 0.012)
pop(ev('nothing', 0), 0.05, 0.7)
a = DM['nothing']['ev'][0]
for m in range(1, 5):
    flick(t0 + a + 0.25 + (m / 5) * (Dd('nothing') * 0.98 - a - 0.25), 0.05)
# ledger: four ticks, the tag
for i in range(4):
    SFX.add(A.pen_scratch(0.16), ev('ledger', 0) + i * 0.32 + 0.05, 0.06, pan=0.2)
pop(ev('ledger', 0) + 1.4, 0.035, 1.3)
# order: badges pop up the scale, number five rings, coins land one by one, the tags
for i in range(5):
    pop(S('order') + 0.08 + i * 0.1, 0.045, 0.9 + i * 0.1, pan=-0.6 + i * 0.3)
SFX.add(A.bell('F6', 1.0, 0.3), ev('order', 0) + 0.6, 0.03, pan=0.6, send=0.4)
e = DM['order']['ev']
c0, bb = e[1], e[3]
dt = min(0.17, (bb - c0 - 0.6) / 15)
per = [6, 3, 3, 3]
tg = [i for i, n in enumerate(per) for _ in range(n)]
for i in range(15):
    clink(S('order') + c0 + 0.1 + i * dt + 0.55, 0.035, pan=-0.6 + tg[i] * 0.3)
pop(ev('order', 2), 0.03, 1.3)
SFX.add(A.boom(0.25, 0.8, 70, 45), ev('order', 3), 0.06)
pop(ev('order', 3), 0.04, 0.8, pan=0.6)
# swap: the jar leaps to the front
a = ev('swap', 0)
SFX.add(A.whoosh(1.1, 300, 2000, 0.6, -0.6) * 0.4, a, 0.08)
pop(a + 1.1, 0.06, 0.8, pan=-0.6)
pop(a + 1.0, 0.03, 1.5)
# lands: phone ding, the £50 flies into the jar
ding(ev('lands', 0))
SFX.add(A.whoosh(0.7, 500, 2400, 0.5, -0.5) * 0.3, ev('lands', 1) - 0.2, 0.06)
clink(ev('lands', 1) + 0.55, 0.06, pan=-0.4, low=True)
# auto: the switch, the slice drops in, the lock
SFX.add(A.wood_click(1.6), ev('auto', 0), 0.08, pan=0.3)
SFX.add(A.tick(1.2, 0.05, 0.5), ev('auto', 0) + 0.03, 0.05, pan=0.3)
gurgle(ev('auto', 0) + 0.2, 0.7, 0.035, pan=-0.3)
clink(ev('auto', 0) + 0.85, 0.05, pan=-0.5)
SFX.add(A.wood_click(2.2), ev('auto', 1) + 0.3, 0.07, pan=-0.5)
SFX.add(A.tick(2.4, 0.04, 0.3), ev('auto', 1) + 0.33, 0.05, pan=-0.5)
# fifty: the big coin, then a page flip and a coin every month
e = DM['fifty']['ev']
a, bb = e[0], e[1]
step = max(0.42, (Dd('fifty') - bb - 0.3) / 5)
clink(S('fifty') + a + 0.55, 0.07, pan=-0.2, low=True)
for n in range(5):
    flick(S('fifty') + bb + n * step, 0.045)
    clink(S('fifty') + bb + (n + 1) * step - 0.1 + 0.55, 0.045, pan=-0.2)
# notmiss: four quiet ticks
for i in range(4):
    SFX.add(A.pen_scratch(0.14), ev('notmiss', 0) + i * 0.2 + 0.05, 0.045, pan=-0.3 + i * 0.25)
# less: the lens glides across, the tag, a tick
SFX.add(A.whoosh(1.2, 300, 1100, -0.5, 0.5) * 0.3, S('less') + 0.2, 0.05)
pop(ev('less', 0) + 0.3, 0.035, 1.2)
SFX.add(A.pen_scratch(0.16), ev('less', 1), 0.05, pan=0.4)
# year: twelve coins, then the chime on six hundred
bb = DM['year']['ev'][0]
for i in range(12):
    clink(S('year') + 0.15 + (i / 12) * (bb - 0.15) + 0.45, 0.04, pan=-0.25)
SFX.add(A.bell('F6', 2.2, 0.8), ev('year', 0), 0.06, send=0.6)
SFX.add(A.bell('C7', 1.8, 0.6), ev('year', 0) + 0.08, 0.04, send=0.6)
SFX.add(A.shimmer(['A6', 'C7', 'F7'], 1.8, 0.05, 1.4), ev('year', 0), 0.025, send=0.6)
# forgot: each thing crumbles to dust
for i in range(4):
    t = S('forgot') + 0.25 + i * Dd('forgot') * 0.16
    SFX.add(A.air(0.7, 0.03, 0.55), t + 0.1, 0.02)
    SFX.add(A.blip(520 - i * 40, 0.3), t + 0.5, 0.012)
# flip: the flow runs along, the cross lands on the empty jar
gurgle(S('flip') + 0.1, 1.6, 0.03)
SFX.add(A.boom(0.3, 0.9, 80, 45), S('flip') + Dd('flip') * 0.7, 0.06)
pop(S('flip') + Dd('flip') * 0.7, 0.05, 0.7, pan=0.6)
# final: coins pour into the jar at the front
for j in range(10):
    clink(S('final') + 0.1 + j * 0.2 + rng.uniform(0, 0.06), 0.03, pan=-0.5)
# end card
SFX.add(A.bell('F6', 3.0, 1.2), BRAND + 0.3, 0.07, send=0.6)
SFX.add(A.shimmer(['C7', 'F7'], 2.4, 0.1, 1.8), BRAND + 0.3, 0.03, send=0.6)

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
