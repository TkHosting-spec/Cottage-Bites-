"""NEVER MISS TWICE (motivational re-cut): house-sound score + voiceover mix (series short engine).
Client: no background noise, peak inspirational. Every layer is tonal and clean: no noise beds, no whooshes,
no risers, no tick pulse, no bow noise. Felt-piano arpeggios, clean string ensemble and sub bass on an uplifting
D major I-V-vi-IV loop, one continuous build (piano and strings from the start, a soft kick after the turn,
high strings for the comeback, taiko and full chords on the last line), crown bell on the end card.
100 % original, generated in code (tools/audiolib.py). Voice at -16 LUFS, score under it, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_twice.py <timeline.json> <voiceover.wav> <out_dir> <public_wav>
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
PROG = [['D2', 'A2', 'D3', 'F#3', 'A3'], ['A1', 'E2', 'C#3', 'E3', 'A3'], ['B1', 'F#2', 'B2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3', 'G3']]
ARP = [['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4', 'A4', 'D5'], ['C#4', 'E4', 'A4', 'C#5', 'A4', 'E4', 'A4', 'C#5'],
       ['B3', 'D4', 'F#4', 'B4', 'F#4', 'D4', 'F#4', 'B4'], ['B3', 'D4', 'G4', 'B4', 'G4', 'D4', 'G4', 'D5']]
TOP = [['D5', 'F#5', 'A5'], ['C#5', 'E5', 'A5'], ['B4', 'D5', 'F#5'], ['B4', 'D5', 'G5']]


def clean_strings(notes, dur, a, r, cutoff, seed, vib=6.0):
    """Ensemble strings without bow noise (client: no background noise)."""
    n = int(dur * SR)
    r_ = np.random.default_rng(seed)
    t = np.arange(n) / SR
    vib_amt = np.clip((t - 0.4) / 1.2, 0, 1) * vib
    L, R = np.zeros(n), np.zeros(n)
    for nm in notes:
        f0 = A.note_hz(nm)
        for k in range(4):
            rate = r_.uniform(4.6, 5.8)
            cents = r_.uniform(-5, 5) + vib_amt * np.sin(2 * np.pi * rate * t + r_.uniform(0, 6)) / 6
            v = A.polyblep_saw(f0 * 2 ** (cents / 1200), n, r_.random())
            pan = ((k % 2) * 2 - 1) * 0.6
            L += v * (1 - pan) * 0.5
            R += v * (1 + pan) * 0.5
    st = A.stereo_spread(L, R) / (len(notes) * 4) ** 0.5
    st = A.filt(st, 'lowpass', cutoff, 2)
    st = st + A.filt(st, 'bandpass', [700, 1600]) * 0.3
    st = A.filt(st, 'highpass', 90, 2)
    return st * A.env_adsr(n, a, r, 1.4)[:, None]


def sub_hit(dur=2.5, f0=70, f1=40):
    """A clean tonal low impact (sine sweep, no noise)."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.15)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.8)
    return np.tanh(y * 1.8) * np.minimum(1, t / 0.004)


turn = LN[3]['s']          # "No. It's not over."
comeback = LN[6]['s']      # "You need a fast comeback."
final = LN[-1]['s']        # "Never miss twice."
END = BRAND - 0.2


def energy(t):  # one continuous build from 0.62 to 1.0, a touch more on the last line
    return 0.62 + 0.33 * min(1.0, t / final) + (0.08 if t >= final else 0.0)


t, n = 0.0, 0
while t < END - 0.05:
    ch, e = PROG[n % 4], energy(t)
    dd = min(bar, END - t)
    cut = 1100 + 2400 * (e - 0.62) / 0.43
    MUS.add(clean_strings(ch[1:], dd + 0.7, 0.5, 1.0, cut, 40 + n), t, 0.16 * e, send=0.5)
    MUS.add(A.bass_note(ch[0], dd * 0.95, 200, 0.8), t, 0.22 * e)
    for j, nm in enumerate(ARP[n % 4]):
        tj = t + j * b / 2
        if tj < END:
            MUS.add(A.felt_piano(nm, 0.36 + 0.06 * (j % 4 == 0), 2.6), tj, 0.16 * e, pan=((j % 4) - 1.5) * 0.25, send=0.6)
    if t >= comeback:  # high strings carry the comeback
        MUS.add(clean_strings(TOP[n % 4], dd + 0.7, 0.8, 1.2, 4200, 90 + n), t, 0.08 * e, send=0.6)
    for j in range(4):
        tj = t + j * b
        if tj >= END:
            break
        if t >= turn and j in (0, 2):
            MUS.add(A.kick(0.5), tj, 0.16 * e)
        if t >= final and j == 0:
            MUS.add(A.taiko(0.8), tj, 0.14)
    t += bar
    n += 1

# the turn ("No.") and the last line land on a clean low hit and a bell
for tt, g in ((turn, 0.12), (final, 0.16)):
    SFX.add(sub_hit(), tt, g)
    SFX.add(A.bell('D6', 2.4, 0.9), tt + 0.02, 0.05, send=0.6)
# soft bell accents on the comeback beats
for d in T['demos']:
    if d['id'] in ('tomorrow', 'bounce', 'finale'):
        SFX.add(A.bell('A6', 1.4, 0.5), d['s'] + 0.6, 0.035, send=0.6)
# end card: full chord, piano, crown bell
MUS.add(clean_strings(['D3', 'A3', 'D4', 'F#4', 'A4'], DUR - BRAND + 0.6, 0.4, 2.0, 3600, 70), BRAND - 0.3, 0.16, send=0.6)
for k, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.3, 0.2, send=0.65)
SFX.add(A.bell('D6', 3.0, 1.2), BRAND + 0.3, 0.1, send=0.6)
SFX.add(A.shimmer(['A6', 'D7'], 2.4, 0.1, 1.8), BRAND + 0.3, 0.04, send=0.6)


hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9).astype(np.float32)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2).astype(np.float32), A.filt(sfx, 'highpass', 30, 2).astype(np.float32)
M = int(DUR * SR)
bed = (music + sfx)[:M]
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
g = 10 ** ((-23.0 - A.lufs_integrated(bed)) / 20)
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
