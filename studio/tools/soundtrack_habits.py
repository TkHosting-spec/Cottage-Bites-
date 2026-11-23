"""THE COMPOUND EFFECT OF ORDINARY DAYS — original score + sound design, synced to src/habits/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a single felt-piano motif over a low drone (curiosity) → pulse enters with the ledger (thought) → strings rise
through time/discipline → a held breath before CLARITY → full swell across the year of entries → the seal lands →
the motif returns alone and resolves. Mixed to leave room for voiceover; mastered to −14 LUFS / −1.2 dBTP.

usage: python3 tools/soundtrack_habits.py src/habits/timeline.json audio/compound-days
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261124)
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
# a clock-like pluck ostinato (the days) that thickens as repetition compounds; A minor → C major lift at the end
BPM = 96
b = 60 / BPM
PAT = ['A3', 'E4', 'C4', 'E4', 'A3', 'E4', 'D4', 'E4']
t = 0.6
i = 0
while t < 68.5:
    sec_ = 0 if t < 9 else 1 if t < 19 else 2 if t < 30 else 3 if t < 42 else 4 if t < 54 else 5 if t < 64 else 6
    if sec_ == 4 and 47.0 < t < 54 and A.rng.random() < 0.35:
        t += b / 2; i += 1; continue  # the pattern starts missing beats when habits are abandoned
    nm = PAT[i % 8] if t < 64 else ['C4', 'G4', 'E4', 'G4'][i % 4]
    vel = [0.25, 0.32, 0.38, 0.42, 0.4, 0.5, 0.45][sec_]
    MUS.add(A.pluck(nm, vel, 1.6, 0.45 + 0.05 * sec_), t, 0.55, pan=((i % 4) - 1.5) * 0.18, send=0.35)
    if sec_ >= 2 and i % 2 == 0:
        MUS.add(A.pluck(nm.replace('3', '4').replace('4', '5') if '3' in nm else nm.replace('4', '5'), vel * 0.5, 1.2, 0.7), t + b / 4, 0.35, pan=0.4, send=0.4)
    t += b / 2
    i += 1
MUS.add(A.rumble(DUR, 2.0, 2.5, 80) * 0.5, 0.0, 0.45)
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], 19.5, 2.0, 1.5, (300, 1000), 1), 0.0, 0.13, send=0.4)
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3', 'E4'], 11.5, 1.2, 1.5, (600, 1700), 2), 19.0, 0.15, send=0.4)
MUS.add(A.strings(['A3', 'C4', 'E4'], 12.5, 1.5, 1.6, 2600, 3), 30.0, 0.11, send=0.5)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3', 'C4'], 12.4, 1.0, 1.4, (900, 600), 4), 42.0, 0.14, send=0.45)
MUS.add(A.strings(['F3', 'A3', 'C4', 'E4', 'G4'], 10.4, 0.8, 1.6, 4200, 5), 54.0, 0.15, send=0.5)
MUS.add(A.supersaw_pad(['C2', 'G2', 'E3', 'G3', 'D4'], 6.4, 0.5, 2.5, (1800, 900), 6), 63.8, 0.18, send=0.5)
for t0 in (19.3, 30.4, 54.3):
    MUS.add(A.bass_note('A1' if t0 < 50 else 'F1', 3.5, 260, 0.9), t0, 0.32)
MUS.add(A.bass_note('C2', 5.0, 300, 0.9), 64.2, 0.34)
for n_, dt in (('C5', 0.0), ('E5', 0.35), ('G5', 0.7), ('C6', 1.1)):
    MUS.add(A.felt_piano(n_, 0.5, 3.0), 66.6 + dt, 0.5, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.25 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.05)) * vel
def click(p_=1.0):
    return A.tick(p_, 0.06, 0.2)
def thump(w=1.0):
    return A.boom(w, 1.2, 80, 45, 0.25) * 0.6

SFX.add(pop(1600, 0.6), Q['dot'], 0.35, send=0.4, label='first day')
SFX.add(A.reverse_swell(0.7, 400, 5000) * 0.5, Q['title'] - 0.6, 0.35)
SFX.add(A.boom(0.6, 2.5, 60, 34, 0.8) * 0.6, Q['title'] + 0.25, 0.5, send=0.3, label='TITLE')
SFX.add(A.whoosh(0.5, 500, 4500, 0.4, -0.4) * 0.5, Q['title_out'], 0.35)
for k in range(12):
    SFX.add(pop(900 + k * 60, 0.3), Q['spread'] + k * 0.05, 0.18, pan=(k % 5 - 2) * 0.25, label='days scatter' if k == 0 else None)
SFX.add(A.whoosh(4.0, 300, 1200, -0.5, 0.5, shape='arc') * 0.35, Q['lens'], 0.25, label='lens sweeps')
for k in ('reveal1', 'reveal2', 'reveal3', 'reveal4'):
    SFX.add(A.bell('E6', 1.2, 0.4), Q[k], 0.12, send=0.4, label=k)
for b_ in [s['t0'] for s in T['scenes'][1:]]:
    SFX.add(A.whoosh(0.32, 600, 5000, -0.5, 0.5) * 0.5, b_ - 0.16, 0.38, label='whip')
for k in ('page1', 'page2'):
    SFX.add(A.whoosh(0.35, 1500, 6000, -0.3, 0.3) * 0.4, Q[k], 0.3, label='page turn')
for s_ in range(int(Q['book'] + 0.3), int(Q['timer_end'])):
    SFX.add(click(1.8), s_ + 0.5, 0.08)
SFX.add(click(1.0), Q['toggle'], 0.35, label='toggle SKIP→GO')
for k in ('rep1', 'rep2', 'rep3'):
    SFX.add(thump(0.6), Q[k] + 0.25, 0.3, label=k)
SFX.add(A.air(0.6, 0.05, 0.5), Q['eye_close'], 0.18, label='eye closes')
for k in ('tick1', 'tick2', 'tick3', 'tick4'):
    SFX.add(pop(1400, 0.6), Q[k], 0.3, label=k)
SFX.add(pop(1800, 0.7), Q['unit'], 0.35, label='1% unit')
for k in range(0, 40):
    SFX.add(click(1.5 + (k % 3) * 0.1), Q['stack'] + k * 0.1, 0.05, label='days stack' if k == 0 else None)
SFX.add(A.riser(3.0, 150, 1200) * 0.6, Q['chart'], 0.3, label='1.01^n curve')
SFX.add(A.boom(0.7, 2.5, 60, 34, 0.8) * 0.6, Q['chart_peak'], 0.45, send=0.3, label='37.8x')
for k in range(40):
    SFX.add(pop(1000 + (k % 5) * 120, 0.35), 31.0 + k * 0.25 + 0.45, 0.1, pan=(k % 7 - 3) * 0.12, label='votes' if k == 0 else None)
for k in ('id1', 'id2', 'id3'):
    SFX.add(A.bell('A5', 1.6, 0.6), Q[k], 0.13, send=0.5, label=k)
SFX.add(A.boom(0.5, 2.0, 70, 40, 0.6) * 0.6, Q['stronger'], 0.4, send=0.3, label='identity stronger')
SFX.add(thump(0.9) * 0.8, Q['miss1'], 0.4, label='one miss')
SFX.add(A.whoosh(1.5, 3000, 200, 0, 0, shape='fall') * 0.4, Q['decline'], 0.3, label='decline')
SFX.add(A.bell('E6', 1.2, 0.5), Q['lab_up'], 0.12, send=0.4)
SFX.add(A.bell('A4', 1.4, 0.6), Q['lab_down'], 0.12, send=0.4)
SFX.add(A.boom(0.9, 2.0, 70, 40, 0.5) * 0.7, Q['spark'], 0.45, label='spark')
SFX.add(A.shimmer(['E6', 'B6'], 1.2, 0.02, 1.0), Q['spark'], 0.08)
SFX.add(A.air(1.0, 0.05, 0.9) * 0.6, Q['fizzle'], 0.2, label='fizzle')
SFX.add(A.riser(3.0, 200, 1600) * 0.5, Q['year'], 0.25, label='year fills')
for k in range(12):
    SFX.add(A.pluck(['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6'][k], 0.5, 1.0, 0.7), Q['stairs'] + 1.2 + k * 0.1, 0.18, send=0.4, label='stairs' if k == 0 else None)
SFX.add(A.boom(1.0, 3.0, 55, 32, 0.9) * 0.7, Q['zoom_today'], 0.5, send=0.35, label='TODAY')
SFX.add(A.shimmer(['C6', 'G6', 'E7'], 2.5, 0.2, 2.0), Q['ring_days'], 0.07, send=0.6, label='days gather')
SFX.add(A.shimmer(['C6', 'G6'], 1.5, 0.3, 1.2), Q['end'], 0.06, send=0.6, label='end')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -6), (9, -4), (19, -3.5), (25, -2), (30, -2.5), (42, -2), (47, -4), (49.5, -3), (54, -3.5), (56.4, -1.5), (62, 0.5), (64.2, -1), (68, -3), (DUR, -6)]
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
