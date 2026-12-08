"""PATCH NOTES #002: house-sound score + SFX + voiceover mix (series short engine, Wealth Is Quieter v3 palette).
Patch Notes, Bug #002: Just Checking My Phone: one steady D major section from start to finish (client: no changing energy).
Cards land with swishes and taps; signals tick; builds get clicks; reveals chime.

usage: python3 tools/soundtrack_short.py <timeline.json> <voiceover.wav> <out_dir> <public_wav>
100 % original, generated in code (tools/audiolib.py). Felt-piano arpeggios over a supersaw pad and sub bass with a soft
tick pulse: D minor for the problem, lifting to D major with a kick for the answer; soft whoosh on every camera flight,
tactile reveals, crown bell on the end card. Voice at −16 LUFS, score 8 dB under, master −14 LUFS / −1.2 dBTP.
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

A.reseed(20261208)
T = json.load(open(sys.argv[1]))
T['shots'] = [dict(g=d['s'], scene=d['id']) for d in T['demos']]
LN = T['lines']
INTR = T.get('intr', [])
VO, OUT, PUB = sys.argv[2], sys.argv[3], sys.argv[4]
os.makedirs(OUT, exist_ok=True)
DUR = float(T['duration'])
BRAND = float(T.get('brand', DUR))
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
BPM = 88
b = 60 / BPM
bar = 4 * b
MIN = [['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['G1', 'D2', 'A#2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
MAJ = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
PMIN = [['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5'], ['G4', 'A#4', 'D5'], ['A4', 'C#5', 'E5']]
PMAJ = [['A4', 'D5', 'F#5'], ['B4', 'D5', 'F#5'], ['G4', 'B4', 'D5'], ['A4', 'C#5', 'E5']]


def section(t0, t1, prog, piano, kick=False, pulse=True, vel=1.0, cut=(400, 1400), seed=1):
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        dd = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55)
        MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel)
        for j, nm in enumerate(piano[n % 4]):
            if t + j * b * 0.66 < t1:
                MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * 0.66, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            if pulse:
                MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2)
            if kick and j % 4 == 0:
                MUS.add(A.kick(0.45), tj, 0.17 * vel)
        t += bar
        n += 1


turn = LN[3]['s']
section(0.0, BRAND - 0.2, MAJ, PMAJ, pulse=True, vel=0.9, cut=(800, 2800), seed=30)  # v3: one steady section, no mood switch
# end card
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 70), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A4', 'D5', 'F#5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)
SFX.add(A.bell('D6', 3.0, 1.2), BRAND + 0.3, 0.1, send=0.6)
SFX.add(A.shimmer(['A6', 'D7'], 2.4, 0.1, 1.8), BRAND + 0.3, 0.04, send=0.6)

# camera flights + reveals
seen = set()
for s in T['shots']:
    if s['g'] in seen:
        continue
    seen.add(s['g'])
    t0, sc = s['g'], s['scene']
    if t0 > 0.2:
        SFX.add(A.whoosh(0.9, 300, 1500, -0.3, 0.3) * 0.2, t0 - 0.15, 0.08)
    if sc in ('glow', 'message', 'video', 'thirty'):
        for n in range(6):
            SFX.add(A.wood_click(0.8 + n * 0.03), t0 + 0.3 + n * 0.2, 0.06, pan=(-1) ** n * 0.4)
    elif sc in ('alarm', 'alarmclock', 'hook'):
        for k in range(12):
            SFX.add(A.tick(2.4, 0.03, 0.4), t0 + 0.15 + k * 0.11, 0.05, pan=((k % 5) - 2) * 0.3)
    elif sc in ('hours', 'kitchen'):
        SFX.add(A.riser(1.6, 160, 1300), t0 + 0.2, 0.06)
    elif sc in ('bed', 'clock40', 'floor', 'pillow', 'lunch', 'reach', 'toaster'):
        SFX.add(A.whoosh(1.0, 400, 2400, 0.4, -0.4) * 0.3, t0 + 0.5, 0.08)
    elif sc in ('jar', 'installed'):
        SFX.add(A.boom(0.25, 0.9, 70, 40), t0 + 0.7, 0.07)
        SFX.add(A.bell('D6', 1.2, 0.4), t0 + 0.72, 0.05, send=0.5)
        SFX.add(A.bell('A6', 0.8, 0.2), t0 + 0.9, 0.03, send=0.5)
    elif sc in ('unasked', 'email', 'shield', 'oldmap'):
        for k in range(4):
            SFX.add(A.bell('A6', 0.5, 0.12), t0 + 0.4 + k * 0.3, 0.022)
# glass and water (rotation SFX family): a synthesised drop = short sine sweeping upward with a fast decay
def drop(f0=700, f1=1500, dur=0.12):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR
    return (np.sin(ph) * np.exp(-t / 0.035)).astype(np.float32)
for dm in T['demos']:
    s0, dd = dm['s'], dm['d']
    if dm['id'] in ('drip', 'leak'):  # one drop per check, matching the drops on screen
        q = 0.3 if dm['id'] == 'drip' else 1.2
        while q < dd - 0.1:
            SFX.add(drop(650, 1600), s0 + q, 0.05, pan=0.3, send=0.5)
            q += 1.11 if dm['id'] == 'drip' else 1.25
    if dm['id'] == 'jar':  # glassy fill as the jar refills
        for j in range(8):
            SFX.add(drop(500 + j * 90, 1100 + j * 150, 0.1), s0 + dd * 0.38 + j * 0.12, 0.035, pan=-0.2, send=0.5)
        tc = s0 + dd * 0.45  # PATCH NOTES series signature: the two-note rising patch chime as the jar floods blue
        SFX.add(A.bell('A5', 1.4, 0.5), tc, 0.07, send=0.6)
        SFX.add(A.bell('E6', 1.8, 0.7), tc + 0.16, 0.07, send=0.6)
        SFX.add(A.shimmer(['A6', 'E7'], 1.6, 0.1, 1.2), tc + 0.16, 0.025, send=0.6)
    if dm['id'] == 'installed':
        tc = s0 + 1.05
        SFX.add(A.bell('A5', 1.2, 0.4), tc, 0.05, send=0.6)
        SFX.add(A.bell('E6', 1.6, 0.6), tc + 0.16, 0.05, send=0.6)
# notifications: a filtered swish as each one slides in, a soft tap as it lands
for ti in INTR:
    SFX.add(A.whoosh(0.35, 900, 5200, -0.5, 0.5) * 0.35, ti - 0.12, 0.09)
    SFX.add(A.wood_click(1.3), ti + 0.4, 0.035)
# the turn: shockwave as the rethink begins


hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9).astype(np.float32)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2).astype(np.float32), A.filt(sfx, 'highpass', 30, 2).astype(np.float32)
M = int(DUR * SR)
bed = (music + sfx)[:M]
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
g = 10 ** ((-24.0 - A.lufs_integrated(bed)) / 20)
bed *= g
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
v[: min(M, len(vo))] = vo[:M]
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
mix = np.stack([v, v], 1) + bed
f = int(1.2 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g2 = 1.0
for _ in range(4):
    g2 *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g2, -1.2))) / 20)
final = A.limiter(mix * g2, -1.2)
A.write24(os.path.join(OUT, 'final-mix-v3.wav'), final)
A.write24(os.path.join(OUT, 'music-and-sfx-v3.wav'), bed * g2)
A.write24(PUB, final)
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s')
