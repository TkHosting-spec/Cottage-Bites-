"""WIN THE FIRST HOUR (Morning Mastery) — original score + sound design, synced to src/firsthour/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: dawn air and a sparse felt-piano motif (D major) → the phone takes over: a nervous B-minor pulse, pings and
noise, a glitch and silence → a deliberate morning: the motif returns warm → a light pulse with movement → strings
and a full groove through repetition → lift → a held breath on "Don't just wake up" → the summit chord resolves. Mixed to leave room for voiceover; mastered to −14 LUFS / −1.2 dBTP.

usage: python3 tools/soundtrack_winhour.py src/firsthour/timeline.json audio/win-first-hour
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261204)
T = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
DUR = float(T['duration'])
N = int(DUR * SR)
SH = T['shots']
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


# ------------------------------------------------------------------ MUSIC
BPM = 100
b = 60 / BPM
# 0–9 dawn: air, low drone, sparse piano
MUS.add(A.rumble(DUR, 2.0, 2.5, 70) * 0.4, 0.0, 0.4)
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], 9.4, 2.5, 1.2, (300, 900), 1), 0.0, 0.11, send=0.5)
for n_, t_ in (('F#5', 0.6), ('A5', 1.6), ('D5', 2.8), ('E5', 3.6), ('F#5', 4.5), ('A4', 6.4), ('D5', 7.2), ('E5', 7.9)):
    MUS.add(A.felt_piano(n_, 0.45, 3.0), t_, 0.42, send=0.6)
for k in range(9):  # birds: tiny high blips at dawn
    tb = 0.9 + k * 0.85 + A.rng.random() * 0.3
    for j in range(2 + k % 2):
        MUS.add(A.blip(3200 + 900 * A.rng.random(), 0.12), tb + j * 0.07, 0.05, pan=A.rng.uniform(-0.7, 0.7), send=0.5)
# 9–19 the phone: nervous B-minor sixteenth pulse, rising
t = 9.0
i = 0
PAT = ['B2', 'B2', 'D3', 'B2', 'F#3', 'B2', 'D3', 'C#3']
while t < 18.0:
    MUS.add(A.pluck(PAT[i % 8], 0.35 + 0.25 * (t - 9) / 9, 0.5, 0.75), t, 0.4, pan=((i % 2) - 0.5) * 0.3, send=0.15)
    t += b / 4
    i += 1
MUS.add(A.supersaw_pad(['B2', 'F#3', 'D4'], 9.2, 0.4, 0.3, (500, 2200), 2), 9.0, 0.12, send=0.3)
MUS.add(A.riser(3.5, 200, 2400) * 0.5, 14.5, 0.25)
# 19–30 deliberate: warm motif returns
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4', 'E5'], 11.4, 1.8, 1.0, (500, 1600), 3), 19.0, 0.13, send=0.5)
MOT = ['D5', 'F#5', 'A5', 'F#5', 'E5', 'D5', 'A4', 'B4']
for k in range(16):
    MUS.add(A.felt_piano(MOT[k % 8], 0.5, 2.5), 19.6 + k * b * 1.0 + (0 if k % 2 == 0 else 0.05), 0.42, send=0.55)
MUS.add(A.bass_note('D2', 5.0, 240, 0.8), 19.6, 0.28)
MUS.add(A.bass_note('B1', 5.0, 240, 0.8), 25.0, 0.28)
# 30–64 movement → repetition → lift: pluck ostinato, soft kick, strings
PROG = [('D', ['D2', 'A2', 'F#3', 'D4']), ('B', ['B1', 'F#2', 'D3', 'B3']), ('G', ['G1', 'D2', 'B2', 'G3']), ('A', ['A1', 'E2', 'C#3', 'A3'])]
ARP = {'D': ['D4', 'A4', 'F#4', 'A4'], 'B': ['B3', 'F#4', 'D4', 'F#4'], 'G': ['G3', 'D4', 'B3', 'D4'], 'A': ['A3', 'E4', 'C#4', 'E4']}
bar = 4 * b
t = 30.0
n = 0
while t < 63.0:
    name, notes = PROG[n % 4]
    lvl = 0 if t < 41 else 1 if t < 53 else 2
    MUS.add(A.bass_note(notes[0], bar * 0.95, 260 + 80 * lvl, 0.85), t, 0.3)
    for j in range(16 if lvl else 8):
        st = j * (b / 4 if lvl else b / 2)
        nm = ARP[name][j % 4]
        MUS.add(A.pluck(nm.replace('3', '4').replace('4', '5') if (lvl == 2 and j % 4 == 2) else nm, 0.32 + 0.08 * lvl, 1.0, 0.55 + 0.1 * lvl), t + st, 0.42, pan=((j % 4) - 1.5) * 0.2, send=0.35)
    for j in range(4):
        MUS.add(A.kick(0.55 + 0.15 * lvl), t + j * b, 0.32 + 0.06 * lvl)
        if lvl and j % 2 == 1:
            MUS.add(A.tick(1.6, 0.06, 0.15), t + j * b, 0.12)
    if lvl >= 1:
        MUS.add(A.strings(notes[1:], bar, 0.6, 0.6, 2400 + 900 * lvl, 10 + n), t, 0.09 + 0.03 * lvl, send=0.5)
    t += bar
    n += 1
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4', 'A4'], 33.0, 2.0, 1.5, (700, 2400), 4), 30.0, 0.1, send=0.45)
MUS.add(A.riser(2.4, 200, 2000) * 0.5, 60.6, 0.28)
# 63–70 held breath, then the summit chord and resolution
MUS.add(A.shimmer(['A5', 'D6'], 1.6, 0.3, 1.0), 63.0, 0.06, send=0.6)
MUS.add(A.supersaw_pad(['D2', 'A2', 'F#3', 'A3', 'E4', 'F#4'], 5.6, 0.05, 2.5, (2400, 900), 6), 64.4, 0.2, send=0.55)
MUS.add(A.strings(['D4', 'F#4', 'A4', 'D5'], 5.4, 0.3, 2.2, 4200, 7), 64.4, 0.14, send=0.6)
MUS.add(A.bass_note('D1', 5.0, 320, 1.0), 64.4, 0.38)
for n_, dt in (('D5', 0.0), ('F#5', 0.4), ('A5', 0.8), ('D6', 1.3)):
    MUS.add(A.felt_piano(n_, 0.55, 3.0), 67.5 + dt, 0.45, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel
def at(scene, v=None):
    return next(s['t0'] for s in SH if s['scene'] == scene and (v is None or s['v'] == v))

TRS = {'whipX': lambda: A.whoosh(0.3, 700, 5200, -0.6, 0.6) * 0.5, 'whipY': lambda: A.whoosh(0.3, 500, 4200, 0, 0) * 0.5,
       'iris': lambda: A.whoosh(0.4, 1500, 7000, 0, 0, shape='arc') * 0.3, 'zoom': lambda: A.reverse_swell(0.3, 600, 6000) * 0.45,
       'wipe': lambda: A.air(0.28, 0.05, 0.2)[:, 0] * 0.5, 'slide': lambda: A.whoosh(0.35, 250, 1600, 0, 0) * 0.55,
       'flash': lambda: A.boom(0.35, 1.0, 90, 50, 0.2) * 0.5, 'cut': lambda: A.tick(0.9, 0.06, 0.3) * 0.6}
for s in SH[1:]:
    tr = s['tr']
    if tr in TRS:
        SFX.add(TRS[tr](), s['t0'] - (0.12 if tr not in ('cut', 'flash') else 0), 0.3, label=f"{tr} → {s['scene']}")
SFX.add(A.reverse_swell(0.8, 400, 6000) * 0.5, at('title') - 0.8, 0.35)
SFX.add(A.boom(0.8, 3.0, 58, 32, 0.9) * 0.6, at('title'), 0.5, send=0.3, label='TITLE')
SFX.add(A.shimmer(['D6', 'A6'], 1.4, 0.05, 1.2), at('title') + 0.1, 0.07, send=0.6)
SFX.add(A.wood_click(0.8), at('feet') + 0.3, 0.45, label='feet on the floor')
a530 = at('alarm', '530')
for k in range(6):
    SFX.add(A.blip(2000, 0.08), a530 + 0.12 + k * 0.09, 0.22, label='alarm' if k == 0 else None)
for k in range(5):
    SFX.add(A.boom(0.2, 0.15, 160, 120, 0.05) * 0.5, at('reach') + k * 0.12, 0.3, label='buzz' if k == 0 else None)
for k in range(9):
    SFX.add(pop(1500 + (k % 3) * 200, 0.6), at('notifs') + k / 14, 0.22, pan=(k % 3 - 1) * 0.3, label='notifications' if k == 0 else None)
SFX.add(A.whoosh(0.8, 2000, 300, 0.3, -0.3, shape='fall') * 0.4, at('feed'), 0.3, label='scroll')
for k in range(9):
    SFX.add(A.tick(2.0, 0.05, 0.1), at('attention') + k * 0.04, 0.12)
for k in range(26):
    SFX.add(pop(900 + (k % 5) * 140, 0.4), at('bubbles') + A.rng.random() * 0.55, 0.14, pan=A.rng.uniform(-0.7, 0.7), label='messages' if k == 0 else None)
for k in range(16):
    SFX.add(pop(2200, 0.35), at('badges') + A.rng.random() * 0.5, 0.12, pan=A.rng.uniform(-0.6, 0.6))
for s in ('a', 'b', 'c'):
    SFX.add(A.boom(0.3, 0.4, 140, 70, 0.08) * 0.6, at('flash', s), 0.35, label=f'flash {s}')
g0 = at('glitch')
gl = A.filt(A.rng.standard_normal(int(0.6 * SR)), 'bandpass', [400, 6000]) * (np.sign(np.sin(np.arange(int(0.6 * SR)) / SR * 2 * np.pi * 23)) * 0.5 + 0.5)
SFX.add(gl * 0.35, g0, 0.35, label='glitch')
SFX.add(A.blip(800, 0.25), g0 + 0.8, 0.3, label='screen off')
SFX.add(A.wood_click(0.7), at('faceDown') + 0.35, 0.5, label='phone face down')
SFX.add(A.whoosh(1.0, 300, 2000, -0.5, 0.5) * 0.4, at('curtains'), 0.35, label='curtains')
SFX.add(A.shimmer(['D6', 'F#6', 'A6'], 1.6, 0.4, 1.0), at('curtains') + 0.4, 0.07, send=0.6)
pr = at('water')
nw = int(1.0 * SR)
pour = A.filt(A.rng.standard_normal(nw), 'bandpass', [600, 3000]) * (0.6 + 0.4 * np.sin(np.arange(nw) / SR * 2 * np.pi * 11)) * np.linspace(1, 0.7, nw)
SFX.add(pour * 0.3, pr + 0.05, 0.35, label='water pour')
SFX.add(A.bell('A5', 2.0, 0.8), at('meditate') + 0.1, 0.1, send=0.6, label='breath bell')
SFX.add(A.paper_flick(), at('journal') + 0.2, 0.5, label='journal opens')
for k in range(4):
    SFX.add(A.pen_scratch(0.2), at('writeToday') + 0.08 + k * 0.24, 0.3, label='writing' if k == 0 else None)
for k in range(3):
    SFX.add(A.bell(['D6', 'F#6', 'A6'][k], 1.0, 0.4), at('funnel') + 0.85 + k * 0.12, 0.1, send=0.4)
for k in range(10):
    SFX.add(A.wood_click(1.4 + 0.1 * (k % 3)), at('breakfast') + k * 0.07, 0.12)
SFX.add(A.air(1.0, 0.3, 0.6)[:, 0] * 0.4, at('coffee'), 0.15, label='steam')
for k in range(6):
    SFX.add(A.paper_flick(), at('shoes') + k * 0.12, 0.25)
for k in range(9):
    SFX.add(A.boom(0.15, 0.12, 120, 80, 0.03) * 0.4, at('runHills') + k * 0.24, 0.25, label='footsteps' if k == 0 else None)
for k in range(4):
    SFX.add(A.paper_flick(), at('pages') + k * 0.18, 0.4, label='pages' if k == 0 else None)
SFX.add(pop(1800, 0.6), at('priorities') + 1.0, 0.3, label='priority check')
SFX.add(A.whoosh(0.4, 300, 1200, 0, 0) * 0.4, at('laptop') + 0.05, 0.25, label='laptop opens')
SFX.add(A.riser(1.2, 200, 900) * 0.4, at('chaosCurve'), 0.2)
SFX.add(A.whoosh(0.4, 3000, 800, -0.4, 0.4) * 0.5, at('complexList') + 0.75, 0.35, label='strike-through')
SFX.add(A.boom(0.3, 0.6, 200, 90, 0.1) * 0.6, at('postcard') + 0.45, 0.35, label='crack')
for k in range(3):
    SFX.add(A.bell(['D5', 'A5', 'D6'][k], 1.4, 0.5), at('threeActions') + 0.2 + k * 0.28, 0.12, send=0.5)
for k in range(28):
    SFX.add(A.tick(1.8, 0.05, 0.15), at('weekRepeat') + k / 18, 0.12, label='week fills' if k == 0 else None)
for s, lb in (('dayWater', 'day 12'), ('dayJournal', 'day 48')):
    SFX.add(A.paper_flick(), at(s) + 0.05, 0.3, label=lb)
SFX.add(A.air(0.75, 0.05, 0.3), at('dayRun', 'rain'), 0.3, label='rain')
SFX.add(A.riser(1.2, 300, 1800) * 0.4, at('streak'), 0.25, label='streak to 90')
SFX.add(A.bell('A6', 1.5, 0.6), at('streak') + 1.2, 0.12, send=0.5)
for s in ('envShoes', 'envWater', 'envPhone', 'envDesk'):
    SFX.add(A.wood_click(1.0), at(s) + 0.3, 0.35, label=s)
for k in range(10):
    SFX.add(A.whoosh(0.5, 400, 1400, -0.8 + 0.16 * k, 0.8 - 0.16 * k) * 0.2, at('traffic') + k * 0.1, 0.15)
for k in range(3):
    SFX.add(A.whoosh(0.4, 200, 900, 0, 0) * 0.3, at('cafe') + k * 0.15, 0.25, label='shutters' if k == 0 else None)
for k in range(48):
    SFX.add(A.tick(2.0 + (k % 4) * 0.1, 0.04, 0.1), at('ticks') + k * 0.012 + (k % 6 + k // 6) * 0.03, 0.06)
for k in range(8):
    SFX.add(A.tick(1.0, 0.06, 0.35), at('alarm', '630') + k * 0.1, 0.18, label='clock' if k == 0 else None)
SFX.add(A.reverse_swell(0.8, 300, 7000) * 0.5, at('summit') - 0.8, 0.4)
SFX.add(A.boom(1.0, 3.5, 55, 30, 1.0) * 0.7, at('summit'), 0.55, send=0.35, label='SUMMIT · TAKE CONTROL')
SFX.add(A.shimmer(['D6', 'A6', 'F#7'], 2.4, 0.2, 2.0), at('summit') + 0.2, 0.07, send=0.6)
SFX.add(A.shimmer(['D6', 'A6'], 2.0, 0.3, 1.6), at('endTitle') + 0.9, 0.06, send=0.6, label='end card')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -5), (9, -3.5), (17.8, -1.5), (18.6, -8), (19.2, -4), (30, -3), (41, -2), (53, -1.5), (62.5, 0), (63.0, -5), (64.4, 0.5), (68, -2), (DUR, -6)]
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
