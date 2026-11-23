"""THE APPROVAL TRAP — original score + sound design, synced to src/approval/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a single felt-piano motif over a low drone (curiosity) → pulse enters with the ledger (thought) → strings rise
through time/discipline → a held breath before CLARITY → full swell across the year of entries → the seal lands →
the motif returns alone and resolves. Mixed to leave room for voiceover; mastered to −14 LUFS / −1.2 dBTP.

usage: python3 tools/soundtrack_approval.py src/approval/timeline.json audio/approval-trap
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261125)
T = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
DUR = float(T['duration'])
N = int(DUR * SR)
Q = T['cues']
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None):
        if label:
            CUES.append({'t': round(float(t), 3), 'label': label})
        i = int(round(t * SR))
        if i >= N or g == 0:
            return
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        if i < 0:
            sig, i = sig[-i:], 0
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


MUS, SFX = Bus(), Bus()


def sec(a, b):
    return slice(int(a * SR), int(b * SR))


# ------------------------------------------------------------------ instruments (local)
def coin_ring(vel=1.0):
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    parts = [(2349, 1.0, 0.9), (2349 * 2.74, 0.45, 0.5), (2349 * 5.2, 0.18, 0.25), (1175, 0.3, 0.6)]
    y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau) for f, a, tau in parts)
    clk = A.filt(np.random.default_rng(3).standard_normal(n), 'bandpass', [3000, 9000]) * np.exp(-t / 0.003)
    return (y * 0.4 + clk * 0.5) * vel


def pen_line(dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = A.filt(np.random.default_rng(5).standard_normal(n), 'bandpass', [2500, 7000]) * (0.4 + 0.6 * np.abs(np.sin(t * 31)))
    return y * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.1) * 0.25


def tick(p=1.0):
    return A.tick(p, 0.08, 0.3)


def soft_hit(w=1.0):
    return A.boom(w, 3.0, 55, 32, 0.9) * 0.7


def page(dur=0.5):
    return A.whoosh(dur, 500, 4200, -0.4, 0.4, shape='arc') * 0.6


# ------------------------------------------------------------------ MUSIC
# restrained tension (B minor, a pulse like an anxious heartbeat, dissonant string clusters) → pressure builds
# while approval controls you → the strings cut → warm resolution in D major
beat = 60 / 72
t = 0.4
while t < 54:
    vel = 0.5 if t < 20 else 0.62 if t < 43 else 0.45
    MUS.add(A.bass_note('B1', 0.35, 200, vel), t, 0.3)
    MUS.add(A.bass_note('B1', 0.3, 180, vel * 0.6), t + 0.22, 0.22)
    t += beat if t < 31 else beat * 0.8  # quickens under pressure
MUS.add(A.rumble(DUR, 2.0, 2.5, 80) * 0.5, 0.0, 0.42)
MUS.add(A.strings(['B2', 'F#3', 'C4'], 9.4, 2.5, 1.6, 1400, 1), 0.0, 0.10, send=0.5)
MUS.add(A.strings(['B2', 'D3', 'F#3', 'C4'], 11.4, 1.4, 1.6, 1800, 2), 9.0, 0.11, send=0.5)
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3', 'C4'], 11.4, 1.4, 1.5, (700, 1500), 3), 20.0, 0.13, send=0.45)
MUS.add(A.strings(['E3', 'G3', 'B3', 'C4', 'F4'], 12.4, 1.0, 1.4, 2600, 4), 31.0, 0.12, send=0.5)
MUS.add(A.supersaw_pad(['G2', 'D3', 'A3', 'B3'], 11.4, 1.2, 1.5, (900, 1600), 5), 43.0, 0.13, send=0.45)
MUS.add(A.strings(['D3', 'A3', 'D4', 'F#4', 'A4'], 10.4, 1.2, 1.6, 4200, 6), 54.0, 0.15, send=0.5)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F#3', 'A3', 'E4'], 6.4, 0.4, 2.6, (2200, 900), 7), 63.8, 0.19, send=0.5)
# overthinking: a quiet high tick figure (9–20)
t = 9.1
while t < 19.9:
    SFX.add(A.tick(2.0, 0.05, 0.1), t, 0.05, pan=0.4)
    t += 0.25
# piano: a hesitant motif that never resolves (0–43), then completes at the end
for t0 in (1.0, 9.4, 20.4, 31.4):
    for n_, dt in (('F#4', 0.0), ('B4', 0.5), ('C5', 1.0)):
        MUS.add(A.felt_piano(n_, 0.4, 2.6), t0 + dt, 0.45, pan=-0.15, send=0.55)
for t0 in (54.4, 58.9):
    for n_, dt in (('D4', 0.0), ('F#4', 0.45), ('A4', 0.9), ('D5', 1.4)):
        MUS.add(A.felt_piano(n_, 0.5, 3.0), t0 + dt, 0.5, send=0.55)
for n_, dt in (('D4', 0.0), ('A4', 0.4), ('F#5', 0.8), ('D6', 1.3)):
    MUS.add(A.felt_piano(n_, 0.55, 3.5), 65.6 + dt, 0.55, send=0.6)
MUS.add(A.bass_note('D2', 6.0, 300, 0.9), 64.2, 0.34)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.25 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.05)) * vel
def thump(w=1.0):
    return A.boom(w, 1.2, 80, 45, 0.25) * 0.6
def snip_s():
    n = int(0.12 * SR); tt = np.arange(n) / SR
    return A.filt(A.rng.standard_normal(n), 'bandpass', [3000, 9000]) * np.exp(-tt / 0.012) + np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt / 0.02) * 0.5

SFX.add(pop(900, 0.7), Q['you'], 0.4, send=0.4, label='YOU appears')
SFX.add(A.reverse_swell(0.6, 400, 5000) * 0.5, Q['title'] - 0.5, 0.35)
SFX.add(A.boom(0.6, 2.5, 60, 34, 0.8) * 0.6, Q['title'] + 0.25, 0.5, send=0.3, label='TITLE')
for i in range(8):
    SFX.add(pop(700 + i * 40, 0.4), Q['others'] + i * 0.28, 0.2, pan=(i % 5 - 2) * 0.3, label='others appear' if i == 0 else None)
    SFX.add(A.tick(1.5, 0.05, 0.2), Q['crowd'] + i * 0.12, 0.12, pan=(i % 5 - 2) * 0.3)
for b_ in [s['t0'] for s in T['scenes'][1:]]:
    SFX.add(A.whoosh(0.32, 600, 5000, -0.5, 0.5) * 0.5, b_ - 0.16, 0.38, label='whip')
for k in range(16):
    SFX.add(A.tick(2.2, 0.03, 0.05), Q['speak'] + 0.2 + k * 0.055, 0.06)
for k in range(16):
    SFX.add(A.tick(1.7, 0.03, 0.05), Q['erase'] + k * 0.037, 0.05)
for k in ('flip1', 'flip2', 'flip3'):
    SFX.add(A.whoosh(0.25, 1500, 5000) * 0.4, Q[k], 0.25, label=k)
for k in ('q1', 'q2', 'q3'):
    SFX.add(pop(600, 0.6), Q[k], 0.3, label=k)
for k in ('s1', 's2', 's3', 's4'):
    SFX.add(A.whoosh(0.3, 2000, 600, 0, 0, shape='fall') * 0.4, Q[k], 0.3, label='slice hidden')
for k in range(12):
    SFX.add(pop(1400 + k * 30, 0.35), Q['likes'] + k * 0.35, 0.14, pan=(k % 5 - 2) * 0.2, label='likes' if k == 0 else None)
SFX.add(A.shimmer(['B5', 'F#6'], 1.6, 0.2, 1.2), Q['glow'], 0.06, send=0.5)
for k in range(10):
    SFX.add(A.bell('C6', 1.0, 0.3) * 0.5, Q['strings'] + k * 0.48 + 0.3, 0.1, pan=(k - 4.5) * 0.15, label='string attaches' if k == 0 else None)
SFX.add(A.riser(4.5, 120, 600) * 0.5, Q['control'], 0.25, label='control drains')
for k in range(22):
    SFX.add(A.tick(1.2 + (k % 2) * 0.6, 0.06, 0.25), Q['chart'] + k * 0.24, 0.12, label='reactions' if k == 0 else None)
SFX.add(A.boom(0.7, 2.0, 70, 40, 0.5) * 0.6, Q['split'], 0.45, send=0.3, label='identity splits')
SFX.add(A.riser(1.7, 200, 1200) * 0.5, Q['prove'], 0.25, label='prove')
for k in ('reset1', 'reset2'):
    SFX.add(thump(0.8), Q[k], 0.35, label=k)
    SFX.add(A.riser(1.7, 200, 1200) * 0.5, Q[k] + 0.1, 0.22)
SFX.add(A.reverse_swell(1.0, 300, 4000) * 0.5, Q['merge'] - 0.2, 0.35, label='versions merge')
for k in range(36):
    SFX.add(A.whoosh(0.4, 800, 3000, -0.8, 0.8) * 0.25, Q['storm'] + k * 0.15, 0.12, label='storm of reactions' if k == 0 else None)
SFX.add(A.whoosh(0.4, 3000, 800) * 0.4, Q['crossed'], 0.25, label='crossed out')
SFX.add(A.boom(0.8, 3.0, 60, 34, 0.9) * 0.6, Q['pulse'], 0.45, send=0.35, label='remain yourself')
for k in range(8):
    SFX.add(snip_s(), Q['snip'] + k * 0.55, 0.3, pan=(k - 3.5) * 0.15, label='strings cut' if k == 0 else None)
SFX.add(A.shimmer(['D6', 'A6'], 2.0, 0.2, 1.6), Q['orbit'], 0.06, send=0.5, label='values orbit')
SFX.add(A.boom(0.7, 2.5, 60, 36, 0.8) * 0.6, Q['lock'], 0.45, send=0.3, label='values lock')
SFX.add(A.tick(1.0, 0.08, 0.3), Q['judge'] + 0.25, 0.35, label='judgement: yours')
SFX.add(A.boom(1.0, 3.0, 55, 32, 0.9) * 0.7, Q['expand'], 0.5, send=0.35, label='become yourself')
SFX.add(A.whoosh(1.4, 3000, 300, 0, 0, shape='fall') * 0.4, Q['fall'], 0.3, label='expectations fall away')
SFX.add(A.shimmer(['D6', 'A6', 'E7'], 2.0, 0.3, 1.6), Q['end'], 0.06, send=0.6, label='end')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -7), (9, -5), (20, -4), (25, -3), (31, -2.5), (40, -2), (43, -5), (49, -3), (54, -2.5), (58.8, -1), (62, 0.5), (64.2, -0.5), (68, -3), (DUR, -6)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(1.0 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
master = A.limiter(mix * g, -1.2)
lu, tp = A.lufs_integrated(master), A.true_peak_db(master)
mu, sx = music * g, sfx * g
for s_ in (mu, sx):
    s_[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
pk = max(np.max(np.abs(mu)), np.max(np.abs(sx)))
if pk > 0.89:
    mu *= 0.89 / pk
    sx *= 0.89 / pk
bed = mix * g
for c in range(2):  # VO-ready bed: carve the voice band, 6 dB down
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)
for name, x in (('soundtrack-music-only.wav', mu), ('sound-effects-only.wav', sx), ('final-mix-no-voiceover.wav', master), ('vo-bed.wav', bed)):
    A.write24(os.path.join(OUT, name), x)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
print(f'master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues')
