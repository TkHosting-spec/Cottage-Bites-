"""Films score + sound design + voice mix, built on WHEN NOBODY CLAPS (client, 1 Jan 2027: "the sound design is amazing... the ching
at the end is the one I was looking for"): a D minor to F major story score, a whoosh per scene arrival, one sound per on-screen
action (src/<dir>/events.json from tools/adgen4/events.py), the Claps crown ching. Voice -16, music -21.5 ducked <= 4 dB, SFX -26,
master -14 LUFS / -1.2 dBTP.  usage: python3 tools/soundtrack_films.py <proj> <voice dir> <reframe line> <offer line>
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

A.reseed(20270101)
rng = np.random.default_rng(101)
PROJ, VDIR, REF, OFFER = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
TLN = json.load(open(f'src/{VDIR}/timeline_lines.json'))
WDS = json.load(open(f'src/{VDIR}/words.json'))
EVS = json.load(open(f'src/{VDIR}/events.json'))
VO_OFF = 0.35
VO, OUT, PUB = f'audio/{VDIR}/paced.wav', f'audio/{VDIR}', f'public/{PROJ}/final.wav'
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



NL = len(TLN)
AT = LE(NL - 1) + 0.95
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
MINOR = ([['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3']],
         [['D5', 'F5', 'A5'], ['D5', 'F5', 'A#5'], ['C5', 'F5', 'A5'], ['C5', 'E5', 'G5']])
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


# 1 the hook and the problem: a sparse D minor
section(0.0, LS(REF) - 0.2, MINOR, vel=0.78, seed=40, bass=False, ticks=False, step=0.75)
# 2 the reframe: near silence, one low held chord and a single note
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3'], LE(REF) - LS(REF) + 0.9, 0.8, 1.0, (400, 1200), 51), LS(REF) - 0.25, 0.055, send=0.7)
MUS.add(A.felt_piano('F5', 0.5, 4.0), (LS(REF) + LE(REF)) / 2, 0.16, send=0.8)
# 3 what it really takes: a soft minor pulse
if OFFER > REF + 1:
    section(LE(REF) + 0.3, LS(OFFER) - 0.2, MINOR, vel=0.86, seed=52, cut=(800, 2400))
# 4 the answer / the offer: a steady F major build
section(LS(OFFER) - 0.1, LS(NL - 1) - 0.2, MAJOR, vel=0.95, seed=70, cut=(900, 3200))
# 5 the last line resolves, then the shutdown
section(LS(NL - 1) - 0.1, BRAND - 0.2, MAJOR, vel=0.9, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['F2', 'C3', 'F3', 'A3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['C6', 'F6', 'A6']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design: one sound per action (src/<dir>/events.json)
def clink(t, g=0.05, pan=0.0, low=False):
    f = rng.uniform(2300, 3100) * (0.7 if low else 1.0)
    SFX.add(A.bell(f, 0.5, 0.09), t, g, pan=pan, send=0.25)
    SFX.add(A.tick(2.0, 0.03, 0.1), t, g * 0.6, pan=pan)


def thud(t, g=0.07, pan=0.0, w=0.3):
    SFX.add(A.boom(w, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def noise(d, lo, hi):
    n = int(d * SR)
    return A.filt(rng.standard_normal(n), 'bandpass', [lo, hi])


def alarm(d):
    # a real alarm bell: the clapper strikes two bells ~18 times a second, in bursts
    n = int(d * SR); y = np.zeros(n, np.float32); t = 0.0; k = 0
    while t < d - 0.05:
        if (t % 0.75) < 0.55:
            s = A.bell(2350 if k % 2 else 2480, 0.18, 0.05) * (0.9 + 0.2 * rng.random())
            i = int(t * SR); y[i:i + len(s)] += s[: n - i]
        t += 1 / 18; k += 1
    return y


def phonering(d):
    n = int(d * SR); t = np.arange(n) / SR
    on = ((t % 0.9) < 0.55).astype(np.float32)
    tone = (np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 1320 * t)) * 0.5 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 16 * t)))
    return A.filt(tone * on, 'lowpass', 4000) * np.minimum(1, t / 0.01)


def creak(d):
    n = int(d * SR); t = np.arange(n) / SR
    f = 110 + 50 * np.sin(2 * np.pi * 1.3 * t) + 20 * np.sin(2 * np.pi * 7 * t)
    saw = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    y = A.filt(saw, 'bandpass', [500, 1800]) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t)))
    return y * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7 * 0.5


def printer(d):
    n = int(d * SR); t = np.arange(n) / SR
    return noise(d, 900, 3500) * (0.35 + 0.65 * (np.sin(2 * np.pi * 11 * t) > 0)) * np.minimum(1, t / 0.05) * 0.6


def drawer(d):
    n = int(d * SR); t = np.arange(n) / SR
    return noise(d, 300, 1600) * np.sin(np.pi * np.clip(t / d, 0, 1)) * 0.6


def babble(d):
    n = int(d * SR); t = np.arange(n) / SR
    syl = 0.5 + 0.5 * np.sin(2 * np.pi * (4.5 + 1.5 * np.sin(2 * np.pi * 0.7 * t)) * t)
    return A.filt(noise(d, 250, 2200) * syl, 'lowpass', 1800) * 0.7


def powerdown():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 900 * np.exp(-t / 0.18) + 180
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2) * 0.6


def run(kind, t, d, pan):
    if kind == 'ring':
        SFX.add(alarm(d), t, 0.05, pan=pan, send=0.25)
    elif kind == 'phonering':
        SFX.add(phonering(d), t, 0.03, pan=pan, send=0.2)
    elif kind == 'tick':
        for j in range(int(d * 2)):
            SFX.add(A.tick(2.4, 0.03, 0.12), t + j * 0.5, 0.025, pan=pan)
    elif kind in ('thud', 'doorshut'):
        thud(t, 0.07, pan)
    elif kind == 'land':
        thud(t, 0.04, pan, 0.18)
    elif kind == 'stamp':
        thud(t, 0.05, pan, 0.25); SFX.add(A.wood_click(0.8), t, 0.04, pan=pan)
    elif kind == 'clink':
        clink(t, 0.022, pan)
    elif kind == 'glass':
        SFX.add(A.bell(1650, 0.8, 0.25) + A.bell(4100, 0.8, 0.12) * 0.5, t, 0.03, pan=pan, send=0.4)
    elif kind == 'creak':
        SFX.add(creak(d), t, 0.05, pan=pan, send=0.2)
    elif kind == 'printer':
        SFX.add(printer(d), t, 0.04, pan=pan)
    elif kind == 'typing':
        for j in range(int(d * 9)):
            SFX.add(A.tick(2.2 + 0.5 * rng.random(), 0.02, 0.06), t + j / 9 + rng.uniform(-0.03, 0.03), 0.018, pan=pan)
    elif kind == 'paper':
        SFX.add(A.paper_flick(), t, 0.05, pan=pan)
    elif kind == 'scribble':
        k = 0.0
        while k < d:
            dd = min(0.3, d - k); SFX.add(A.pen_scratch(max(0.08, dd)), t + k, 0.03, pan=pan); k += 0.34
    elif kind in ('click', 'lock', 'clack'):
        SFX.add(A.wood_click({'click': 1.3, 'lock': 0.75, 'clack': 0.95}[kind]), t, 0.045 if kind != 'click' else 0.035, pan=pan)
        if kind == 'lock': SFX.add(A.tick(1.6, 0.04, 0.3), t + 0.06, 0.03, pan=pan)
    elif kind == 'switch':
        SFX.add(A.tick(1.8, 0.03, 0.25), t, 0.03, pan=pan)
    elif kind == 'chime':
        SFX.add(A.shimmer(['F6', 'A6', 'C7'], 1.2, 0.05, 0.9), t, 0.025, send=0.5)
    elif kind == 'whoosh':
        SFX.add(A.whoosh(max(0.4, d), 300, 1500, pan + 0.3, pan - 0.3) * 0.3, t, 0.045)
    elif kind == 'rise':
        SFX.add(A.riser(max(0.6, d), 250, 1200) * 0.4, t, 0.03, send=0.4)
    elif kind == 'swell':
        SFX.add(A.reverse_swell(max(0.6, d), 300, 5000) * 0.5, t, 0.03, send=0.5)
    elif kind == 'powerdown':
        SFX.add(powerdown(), t, 0.03, pan=pan, send=0.3)
    elif kind == 'pop':
        SFX.add(A.wood_click(1.15), t, 0.03, pan=pan)
    elif kind == 'drawer':
        SFX.add(drawer(d), t, 0.05, pan=pan)
    elif kind == 'talk':
        SFX.add(babble(d), t, 0.04, pan=pan, send=0.2)
    elif kind == 'conveyor':
        SFX.add(A.rumble(d, 0.2, 0.3, 160), t, 0.05)
        for j in range(int(d * 4)):
            SFX.add(A.tick(1.1, 0.03, 0.3), t + j * 0.25, 0.015, pan=pan)
    elif kind == 'scroll':
        for j in range(int(d * 14)):
            SFX.add(A.tick(2.7, 0.015, 0.05), t + j / 14, 0.012, pan=pan)


# the hook: lights flick on, a soft low hit under the opening line
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
SFX.add(A.boom(0.35, 1.6, 70, 38), 0.08, 0.05)
SFX.add(A.air(1.4, 0.3, 1.0), 0.2, 0.012)
# scene arrivals: one soft whoosh per line
for l in range(1, NL):
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4, -0.3) * 0.3, LS(l) - 0.6, 0.035)
# the reframe lands with a low hit
SFX.add(A.boom(0.3, 1.4, 66, 36), LS(REF) - 0.05, 0.045)
for e in EVS:
    if e['k'] == 'glow':
        continue
    run(e['k'], e['t'], e['d'], max(-0.6, min(0.6, e['x'] / 900)))
# the crown ching: on the blue star's last breath (ShutdownOutro SHUT.swell, AT + 4.3..4.75), swelling in with the flare and
# ringing out as the star shrinks to a point and goes out (client reference, 1 Jan 2027)
CHING = AT + 4.3
SFX.add(A.reverse_swell(0.32, 1500, 9000) * 0.5, CHING, 0.03, send=0.5)
SFX.add(A.bell('F5', 3.0, 1.2), CHING + 0.3, 0.07, send=0.6)
SFX.add(A.shimmer(['C6', 'F6', 'A6'], 2.4, 0.1, 1.8), CHING + 0.3, 0.03, send=0.6)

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
A.write24(PUB, final)
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s; music bed {A.lufs_integrated(music):.1f}, sfx {A.lufs_integrated(sfx):.1f}')
