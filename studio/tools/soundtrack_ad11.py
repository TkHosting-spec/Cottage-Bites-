"""AD 11: MAKE YOUR FIRST ONLINE DOLLAR, music + UI sound design only (no narrator, like the client's reference), ~29.6 s.
A soft, warm late-night beat (A minor -> C major) that starts sparse under the chat, a message pop per bubble (higher for
the friend, a soft send swoosh for mine), typing-dot clicks, a swell as the dashboard photo opens, a tick per checklist row,
the beat fully in for "your turn" (key clicks while the search is typed, a flick per result, a tap on See Details), a soft
rise across the status cards and the road, a notification chime, the crown ching on the CTA and a resolved C major tail.
Music -15 LUFS bed, SFX -20 LUFS, master -14 LUFS / -1.2 dBTP. Original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_ad11.py <out.wav>
"""
import os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261231)
# mirrored from src/ad11/Ad11.tsx (T)
T = dict(m=[0.5, 2.3, 3.6, 4.9, 7.2, 8.3, 9.4, 10.2], dots=[(1.6, 2.3), (6.0, 7.2)], open=11.6, checks=[12.6, 13.2, 13.8], pending=14.4,
         turn=15.6, typeFrom=16.1, typeTo=17.3, results=[17.6, 18.1, 18.6], pick=19.1, press=20.2, status=[20.7, 21.9, 23.0],
         road=23.4, arrive=25.6, notif=25.0, cta=26.8, end=29.6)
WHO = ['them', 'me', 'me', 'me', 'them', 'them', 'them', 'them']
DUR = T['end']
N = int(DUR * SR) + SR
BPM = 86
BEAT = 60 / BPM


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32)
        self.send = np.zeros((N, 2), np.float32)

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or g == 0 or i < 0:
            return
        sig = np.asarray(sig, np.float32)
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


MUS, DRUM, SFX = Bus(), Bus(), Bus()

# ---- the beat: Am - F - C - G, felt piano chords + bass; drums only from "your turn"
PROG = [('A1', ['A3', 'C4', 'E4', 'G4']), ('F1', ['F3', 'A3', 'C4', 'E4']), ('C2', ['G3', 'C4', 'E4', 'B4']), ('G1', ['G3', 'B3', 'D4', 'F#4'])]
MUS.add(A.air(DUR, 1.0, 2.0), 0.0, 0.04)
bar = 0
t0 = 0.3
while t0 + bar * 4 * BEAT < T['cta']:
    tb = t0 + bar * 4 * BEAT
    root, ch = PROG[bar % 4]
    for j, nm in enumerate(ch):
        MUS.add(A.felt_piano(nm, 0.5, 3.4), tb + 0.012 * j, 0.05, pan=-0.2 + 0.13 * j, send=0.55)
    MUS.add(A.felt_piano(ch[2].replace('4', '5'), 0.35, 2.0), tb + 2.5 * BEAT, 0.04, pan=0.2, send=0.6)
    if tb > T['m'][3]:
        MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 180, 0.8), tb, 0.12)
    if tb > T['open'] - 0.2:
        MUS.add(A.supersaw_pad([n.replace('4', '5') for n in ch[1:3]], 4 * BEAT + 0.2, 0.3, 0.6, (800, 1800), 30 + bar), tb, 0.02, send=0.6)
    for b in range(4):
        tt = tb + b * BEAT
        if tt > T['turn'] - 0.05 and tt < T['cta'] - 0.1:
            DRUM.add(A.kick(0.8), tt, 0.24 if b % 2 == 0 else 0.0)
            if b % 2 == 1:
                DRUM.add(A.tick(0.7, 0.12, 0.6), tt, 0.09)                       # a soft snap on 2 and 4
            DRUM.add(A.tick(2.0, 0.03, 0.15), tt + BEAT / 2, 0.025, pan=0.3)
        elif tt > T['open'] - 0.05 and tt < T['turn']:
            DRUM.add(A.tick(2.0, 0.03, 0.15), tt + BEAT / 2, 0.02, pan=0.3)
    bar += 1

# ---- the chat
for i, tm in enumerate(T['m']):
    if WHO[i] == 'me':
        SFX.add(A.whoosh(0.25, 800, 3000, 0.3, 0.5) * 0.4, tm - 0.12, 0.05)
        SFX.add(A.blip(880, 0.22), tm + 0.02, 0.05, pan=0.3)
    else:
        SFX.add(A.blip(1318.5, 0.25), tm + 0.02, 0.05, pan=-0.3)
        SFX.add(A.blip(1760, 0.18), tm + 0.08, 0.025, pan=-0.3)
for a, b in T['dots']:
    tt = a
    while tt < b - 0.1:
        SFX.add(A.tick(2.4, 0.02, 0.1), tt, 0.02)
        tt += 0.18

# ---- the photo opens, the checklist ticks
SFX.add(A.reverse_swell(0.6, 400, 5000) * 0.6, T['open'] - 0.55, 0.05)
SFX.add(A.whoosh(0.9, 300, 3600, -0.2, 0.2) * 0.4, T['open'], 0.06)
SFX.add(A.boom(0.25, 1.6, 70, 40), T['open'] + 0.7, 0.05)
for k, tc in enumerate(T['checks']):
    SFX.add(A.blip(A.note_hz(['E5', 'G5', 'B5'][k]), 0.4), tc + 0.1, 0.05, send=0.5)
    SFX.add(A.tick(1.2, 0.04, 0.4), tc + 0.08, 0.05)
SFX.add(A.shimmer(['C7', 'E7'], 1.0, 0.05, 0.8), T['pending'], 0.015, send=0.6)

# ---- your turn: typing, results, the tap
SFX.add(A.whoosh(0.7, 3000, 400, 0, 0) * 0.35, T['turn'] - 0.4, 0.05)
n = 20
for k in range(n):
    SFX.add(A.tick(1.6 + 0.3 * np.random.random(), 0.035, 0.25), T['typeFrom'] + (T['typeTo'] - T['typeFrom']) * k / n, 0.04, pan=0.1)
for k, tr in enumerate(T['results']):
    SFX.add(A.whoosh(0.3, 600, 2800, -0.3, 0.3) * 0.3, tr - 0.05, 0.035)
SFX.add(A.blip(1046.5, 0.3), T['results'][2] + 0.3, 0.035)
SFX.add(A.whoosh(0.6, 300, 2500, 0, 0) * 0.35, T['pick'] - 0.1, 0.05)
SFX.add(A.tick(0.9, 0.06, 0.5), T['press'], 0.1)
SFX.add(A.blip(1318.5, 0.4), T['press'] + 0.05, 0.04, send=0.5)

# ---- status cards, the road, the notification
for k, ts in enumerate(T['status']):
    SFX.add(A.whoosh(0.4, 500, 2600, 0, 0) * 0.3, ts - 0.1, 0.035)
    SFX.add(A.blip(A.note_hz(['C5', 'E5', 'G5'][k]), 0.4), ts + 0.25, 0.035, send=0.5)
SFX.add(A.riser(T['arrive'] - T['road'], 220, 1300) * 0.35, T['road'], 0.03)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 1.6, 0.02, 1.2), T['arrive'], 0.03, send=0.6)
SFX.add(A.blip(1567.98, 0.35), T['notif'] + 0.2, 0.05)
SFX.add(A.blip(2093.0, 0.4), T['notif'] + 0.32, 0.035)

# ---- CTA: the crown ching, a resolved C major tail
A.crown_ching(SFX, T['cta'] + 0.3)
MUS.add(A.supersaw_pad(['C3', 'G3', 'C4', 'E4'], DUR - T['cta'] + 0.3, 0.4, 2.0, (700, 2200), 99), T['cta'] - 0.1, 0.05, send=0.6)
MUS.add(A.bass_note('C2', 2.5, 140, 0.7), T['cta'], 0.1)
for nm, t9 in [('E4', T['cta'] + 0.6), ('G4', T['cta'] + 1.0), ('C5', T['cta'] + 1.4)]:
    MUS.add(A.felt_piano(nm, 0.4, 3.0), t9, 0.06, pan=0.15, send=0.7)

room = A.make_ir(1.6, 0.6, 0.35, 0.012, 19).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.4, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


music = to_lufs(render([(MUS, 1.0), (DRUM, 0.8)]), -15.0)
sfx = to_lufs(render([(SFX, 1.0)]), -20.0)
mix = music + sfx
f = int(0.6 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
