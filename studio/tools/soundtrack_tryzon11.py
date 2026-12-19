"""WHERE DID MY PAY RISE GO? (tryzon 11): house-sound score + sound design + voiceover mix.
One steady E-flat major section (spelled with sharps; a new key after the earlier tryzon videos' F, G, Bb, D, E, A and C major),
a warm swell into the end card. Every on-screen action has its own sound, timed from src/tryzon11/timeline.json: the payslip
stamp, the empty wallet, the bowls dropping, the flat growing, water creeping up, the two lines drawing, coins flying into the
safe, the safe dial, the party burst, twelve monthly blocks stacking, the bars rising, the leaking bucket, coins into the envelope.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_tryzon11.py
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
rng = np.random.default_rng(81)
T = json.load(open('src/tryzon11/timeline.json'))
VO, OUT, PUB = 'audio/tryzon11/tryzon11-paced.wav', 'audio/tryzon11', 'public/tryzon11/final.wav'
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
BPM = 82
b = 60 / BPM
bar = 4 * b
PROG = [['D#2', 'A#2', 'G3', 'A#3'], ['C2', 'G2', 'D#3', 'G3'], ['G#1', 'D#2', 'C3', 'D#3'], ['A#1', 'F2', 'D3', 'F3']]
PIANO = [['G5', 'A#5', 'D#6'], ['G5', 'C6', 'D#6'], ['G#5', 'C6', 'D#6'], ['F5', 'A#5', 'D6']]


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
MUS.add(A.supersaw_pad(['D#3', 'A#3', 'D#4', 'G4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A#5', 'D#6', 'G6']):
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


def drip(t, g=0.04, pan=-0.3):
    SFX.add(A.blip(rng.uniform(900, 1100), 0.25) * np.linspace(1, 0.3, int(0.25 * SR)), t, g, pan=pan, send=0.3)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def snip(t, g=0.05, pan=0.0):
    SFX.add(A.tick(2.0, 0.03, 0.2), t, g, pan=pan)
    SFX.add(A.tick(1.7, 0.04, 0.2), t + 0.045, g * 0.8, pan=pan)


def ev(sid, i, dflt=0.0):
    e = DM[sid]['ev']
    return DM[sid]['s'] + (e[i] if i < len(e) else dflt)


S = lambda sid: DM[sid]['s']  # noqa: E731
Dd = lambda sid: DM[sid]['d']  # noqa: E731


# scene arrivals: one soft whoosh per scene change (the one transition style)
for d in T['demos'][1:]:
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4, -0.3) * 0.2, d['s'] - 0.1, 0.07)


def cloth(t, g=0.05, pan=0.0):
    SFX.add(A.air(0.35, 0.05, 0.6), t, g, pan=pan)
    SFX.add(A.wood_click(0.5), t + 0.02, g * 0.4, pan=pan)



def flip(t, g=0.035, pan=0.0):
    SFX.add(A.whoosh(0.25, 800, 2600, pan - 0.2, pan + 0.2) * 0.3, t - 0.08, g)
    SFX.add(A.wood_click(1.5), t + 0.12, g * 0.8, pan=pan)


def clockticks(t0, t1, g=0.02, pan=0.0, rate=4.0):
    n = int(max(0, t1 - t0) * rate)
    for j in range(n):
        SFX.add(A.tick(2.2 if j % 2 else 1.8, 0.02, 0.1), t0 + j / rate, g, pan=pan)


# rise: the payslip, the +£200 stamp, the wallet opens empty
flick(S('rise') + 0.2, 0.04)
thud(ev('rise', 0) + 0.15, 0.045, pan=-0.1)
SFX.add(A.shimmer(['D#6', 'G6'], 0.8, 0.05, 0.6), ev('rise', 0) + 0.2, 0.02, send=0.4)
pop(ev('rise', 1), 0.03, 0.8, pan=0.4)
SFX.add(A.blip(330, 0.4), ev('rise', 1) + 0.4, 0.02, pan=0.4)
# creep: the contract, two bowls dropping, the flat widening
pop(ev('creep', 0) - 0.2, 0.03, 1.2, pan=-0.5)
thud(ev('creep', 1) + 0.25, 0.035, pan=-0.05)
thud(ev('creep', 1) + 1.05, 0.035, pan=0.1)
SFX.add(A.whoosh(0.8, 300, 1200, 0.3, 0.6) * 0.3, ev('creep', 2), 0.025)
# choice: water rising slowly
SFX.add(A.air(2.5, 0.8, 1.0), ev('choice', 0), 0.015, pan=0.1)
for j in range(6):
    SFX.add(A.blip(rng.uniform(600, 900), 0.2), ev('choice', 0) + 0.4 + j * 0.5, 0.008, pan=0.1, send=0.3)
# grows: the lines draw, a gap opens
SFX.add(A.riser(1.8, 250, 900) * 0.4, ev('grows', 0) - 0.3, 0.012)
SFX.add(A.whoosh(0.6, 1600, 500, 0.0, 0.0) * 0.3, ev('grows', 2), 0.025)
pop(ev('grows', 2) + 0.1, 0.03, 1.3)
# half: coins hop into the safe, the dial turns
for j in range(5):
    clink(ev('half', 1) + 0.45 + j * 0.08, 0.025, pan=-0.4)
SFX.add(A.shimmer(['A#6', 'D#7'], 0.8, 0.05, 0.6), ev('half', 1) + 0.9, 0.02, pan=-0.4, send=0.4)
for j in range(8):
    SFX.add(A.tick(2.3, 0.015, 0.06), ev('half', 2) + j * 0.12, 0.02, pan=-0.4)
# enjoy: the bowl lands, a happy burst
thud(ev('enjoy', 0) + 0.3, 0.035, pan=0.3)
SFX.add(A.shimmer(['D#6', 'G6', 'A#6'], 1.0, 0.05, 0.8), ev('enjoy', 1), 0.025, pan=-0.3, send=0.5)
pop(ev('enjoy', 3), 0.025, 1.3, pan=-0.3)
# maths: twelve blocks stack
pop(ev('maths', 0), 0.03, 1.1, pan=-0.4)
for j in range(12):
    SFX.add(A.wood_click(1.0 + 0.03 * j), ev('maths', 1) + j * 0.12 + 0.3, 0.025, pan=0.2)
SFX.add(A.bell('D#6', 1.0, 0.3), ev('maths', 2) + 1.4, 0.03, pan=-0.3, send=0.4)
# every: bars step up, savings fill
for j in range(4):
    pop(ev('every', 0) + j * 0.5 + 0.1, 0.022, 0.9 + 0.1 * j, pan=-0.4 + 0.25 * j)
for j in range(4):
    SFX.add(A.blip(622 + 90 * j, 0.15), ev('every', 1) + j * 0.3 + 0.2, 0.012, pan=-0.4 + 0.25 * j)
# keep: the leak drips, the second bucket fills, a tick
for j in range(6):
    drip(ev('keep', 0) + 0.3 + j * 0.45, 0.02, pan=-0.4)
SFX.add(A.air(1.2, 0.3, 0.6), ev('keep', 1) + 0.1, 0.02, pan=0.4)
SFX.add(A.bell('A#6', 0.7, 0.2), ev('keep', 1) + 1.2, 0.03, pan=0.4, send=0.4)
# final: the envelope opens, coins drop in, it closes
SFX.add(A.air(1.6, 0.3, 1.2), S('final') + 0.2, 0.012)
flick(S('final') + 0.45, 0.03)
for j in range(4):
    clink(S('final') + 1.2 + j * 0.2, 0.025, low=True)
flick(S('final') + 2.2, 0.03)
SFX.add(A.bell('D#6', 1.6, 0.5), T['split2'] + 0.1, 0.035, send=0.5)
# end card
SFX.add(A.bell('A#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['D#7', 'G7', 'A#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
