"""THE INVISIBLE LEDGER — original score + sound design, synced to src/ledger/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a single felt-piano motif over a low drone (curiosity) → pulse enters with the ledger (thought) → strings rise
through time/discipline → a held breath before CLARITY → full swell across the year of entries → the seal lands →
the motif returns alone and resolves. Mixed to leave room for voiceover; mastered to −14 LUFS / −1.2 dBTP.

usage: python3 tools/soundtrack_ledger.py src/ledger/timeline.json audio/invisible-ledger
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261123)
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
# drone + pad bed in D minor, filter opening across the film
MUS.add(A.rumble(DUR, 2.0, 2.5, 80) * 0.5, 0.0, 0.5)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3'], 16.5, 1.8, 1.5, (260, 900), 1), 0.0, 0.16, send=0.4)
MUS.add(A.supersaw_pad(['Bb1', 'F2', 'D3', 'A3'], 9.0, 1.2, 1.5, (500, 1500), 2), 16.0, 0.17, send=0.4)
MUS.add(A.supersaw_pad(['G1', 'D2', 'Bb2', 'F3'], 9.0, 1.2, 1.5, (600, 1800), 3), 25.0, 0.17, send=0.4)
MUS.add(A.strings(['D3', 'A3', 'F4'], 8.0, 1.5, 1.6, 2600, 4), 34.4, 0.12, send=0.5)
MUS.add(A.supersaw_pad(['Bb1', 'F2', 'D3', 'G3'], 8.2, 1.0, 1.4, (900, 2600), 5), 42.3, 0.18, send=0.45)
MUS.add(A.strings(['D3', 'F3', 'A3', 'D4', 'F4'], 10.6, 1.4, 1.6, 4200, 6), 50.3, 0.17, send=0.5)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3', 'A3', 'E4'], 10.2, 0.6, 3.0, (1800, 900), 7), 60.2, 0.2, send=0.5)

# piano motif: four notes, the ledger's 'signature', stated at the hook, recurring, resolving at the end
MOTIF = [('D4', 0.0), ('F4', 0.5), ('A4', 1.0), ('E4', 1.75)]
for t0, vel in ((1.4, 0.55), (8.0, 0.45), (16.3, 0.45), (43.0, 0.5), (61.8, 0.55)):
    for n_, dt in MOTIF:
        MUS.add(A.felt_piano(n_, vel, 3.0), t0 + dt, 0.5, pan=-0.15, send=0.55)
for n_, dt in (('D4', 0.0), ('F4', 0.5), ('A4', 1.0), ('D5', 1.6)):  # final statement resolves to the octave
    MUS.add(A.felt_piano(n_, 0.6, 4.0), 66.2 + dt, 0.55, pan=-0.1, send=0.6)

# pulse: a soft low heartbeat from the chain onward, quickening for the year of entries
beat = 60 / 84
t = 8.0
while t < 60.0:
    if not (37.0 < t < 38.6):  # the held breath before 'clarity decides'
        MUS.add(A.bass_note('D2', 0.4, 220, 0.8), t, 0.28 if t < 50.5 else 0.34)
    t += beat if t < 50.5 else beat / 2
# light clock ticks under the discipline metronome
t = Q['metronome']
while t < 34.0:
    SFX.add(tick(1.2), t, 0.16, pan=0.3)
    t += 60 / 96

# ------------------------------------------------------------------ SOUND DESIGN
SFX.add(A.whoosh(0.7, 300, 5000, 0, 0, shape='rise') * 0.5, Q['coin_drop'], 0.35, label='coin falls')
SFX.add(coin_ring(1.0), Q['coin_land'], 0.55, send=0.4, label='coin lands (ring)')
SFX.add(soft_hit(0.6), Q['coin_land'], 0.35, label='low thud')
SFX.add(pen_line(0.9), Q['title_line'], 0.5, label='ledger page draws')
SFX.add(A.reverse_swell(0.7, 400, 5000) * 0.5, Q['title_text'] - 0.7, 0.4)
SFX.add(soft_hit(0.8), Q['title_text'], 0.5, send=0.3, label='TITLE')
SFX.add(A.shimmer(['D6', 'A6'], 2.0, 0.3, 1.4), Q['title_text'] + 0.4, 0.07, send=0.5, label='title shimmer')
SFX.add(page(0.55), Q['page_turn'] - 0.3, 0.5, label='page turn')
for k in ('thought', 'decision', 'outcome'):
    SFX.add(pen_line(0.7), Q[k], 0.35)
    SFX.add(A.bell(['D5', 'F5', 'A5'][['thought', 'decision', 'outcome'].index(k)], 2.0, 0.8), Q[k] + 0.35, 0.16, send=0.5, label=k)
SFX.add(A.whoosh(0.6, 400, 3500, 0.4, -0.4) * 0.5, T['scenes'][3]['t0'] - 0.3, 0.4, label='to time')
SFX.add(coin_ring(0.6), Q['now_drop'], 0.3, pan=-0.4, label='NOW coin')
for i in range(9):
    SFX.add(coin_ring(0.35), Q['later_grow'] + i * 0.36, 0.18 + i * 0.01, pan=0.4, label='LATER stack' if i == 0 else None)
SFX.add(A.riser(1.8, 160, 900) * 0.6, Q['curve'], 0.25, label='compounding curve rises')
SFX.add(A.whoosh(0.6, 400, 3500, -0.4, 0.4) * 0.5, T['scenes'][4]['t0'] - 0.3, 0.4, label='to discipline')
SFX.add(A.air(1.2, 0.05, 1.0) * 0.6, Q['flame_out'] - 0.3, 0.25, label='flame goes out')
SFX.add(A.whoosh(0.6, 400, 3500, 0.4, -0.4) * 0.5, T['scenes'][5]['t0'] - 0.3, 0.4, label='to decide')
SFX.add(A.whoosh(1.0, 2000, 300, 0, 0, shape='fall') * 0.5, Q['flatten'], 0.35, label='pulse flattens')
SFX.add(soft_hit(1.0), Q['decide_text'], 0.55, send=0.3, label='CLARITY DECIDES (impact)')
SFX.add(A.whoosh(0.6, 400, 3500, -0.4, 0.4) * 0.5, T['scenes'][6]['t0'] - 0.3, 0.4, label='to standards')
for k in ('raise1', 'raise2', 'raise3'):
    SFX.add(A.boom(0.4, 1.2, 90, 50, 0.3) * 0.5, Q[k] + 0.1, 0.3, label=k)
    SFX.add(A.bell('A5', 1.6, 0.6), Q[k] + 0.1, 0.1, send=0.4)
SFX.add(A.whoosh(0.6, 400, 3500, 0.4, -0.4) * 0.5, T['scenes'][7]['t0'] - 0.3, 0.4, label='to entries')
for i in range(48):  # the year fills: rapid, quiet entry ticks accelerating then easing
    tt = Q['grid'] + 5.0 * (i / 48) ** 1.0
    SFX.add(tick(1.4 + (i % 4) * 0.1), tt, 0.08, pan=(i % 5 - 2) * 0.15, label='entries tick' if i == 0 else None)
SFX.add(A.riser(4.0, 200, 1400) * 0.5, Q['grid'] + 1.0, 0.22)
SFX.add(A.whoosh(0.8, 300, 4000, 0, 0, shape='rise') * 0.6, Q['fold'], 0.45, label='ledger folds')
SFX.add(soft_hit(1.3), Q['seal'], 0.75, send=0.35, label='SEAL (impact)')
SFX.add(coin_ring(0.9), Q['seal'] + 0.02, 0.4, send=0.5)
SFX.add(A.shimmer(['D6', 'A6', 'E7'], 3.0, 0.1, 2.4), Q['seal'] + 0.1, 0.08, send=0.6)
SFX.add(A.shimmer(['D6', 'A6'], 2.5, 0.4, 2.0), Q['end_mark'], 0.06, send=0.6, label='end mark')

# live ledger: a quiet pen tick for every entry; whooshes on the two whip cuts without one
for i, e in enumerate(T.get('ledger', [])):
    SFX.add(tick(1.6 + (i % 3) * 0.12), e['t'], 0.06, pan=0.35, label='ledger entry' if i == 0 else None)
for b in (3.2, 60.5):
    SFX.add(A.whoosh(0.34, 600, 5000, -0.5, 0.5) * 0.5, b - 0.17, 0.35, label='whip')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -5), (3.2, -3.5), (7.4, -4), (16, -2.5), (25.5, -2), (36.8, -2), (37.4, -12), (39.6, -1.5), (42.5, -2.5), (50.5, -1), (60.0, 0.5), (63.5, -1), (67, -4), (DUR, -6)]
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
