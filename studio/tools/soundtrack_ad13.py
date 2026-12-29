"""AD 13: THE INVISIBLE SKILL, in the reference ad's style (laptop motion graphic, music + sound only), ~49 s.
A bouncy, confident lo-fi groove (like the reference's bed): kick, clap, hats, plucked keys and a round bass at 96 BPM,
dropping out for the "LYING." hit and for the night scene (only a ticking clock and a soft pad), back for the product.
Sound design on every action: soft pops for the glossy spheres, a squelch for the melt, a crunch on each "bite" with a
falling blip for the minus number, a clock tick-and-spin, a flurry of tab pops, a whoosh for each reveal, a switch click,
a tick per day, a chime on the check, the crown ching on the CTA.  Music -15 LUFS, SFX -20 LUFS, master -14 / -1.2 dBTP.
usage: python3 tools/soundtrack_ad13.py <out.wav>
"""
import os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261301)
T = dict(plan=0.0, lying=3.0, burst=5.2, says=6.0, did=7.8, q=9.8, bites=[11.4, 13.4, 15.4, 17.4], night=19.4, clock=20.4,
         tabs=23.0, tabsMore=24.2, mark=26.2, cover=28.0, melt=30.6, skill=31.8, f1=34.0, f2=36.6, f3=39.4, f4=42.0,
         less=44.4, cta=46.0, end=49.0)
DUR = T['end']
N = int(DUR * SR) + SR
BEAT = 60 / 96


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
PROG = [('F1', ['A3', 'C4', 'E4', 'G4']), ('G1', ['B3', 'D4', 'F4', 'A4']), ('E1', ['G#3', 'B3', 'D4', 'E4']), ('A1', ['G3', 'C4', 'E4', 'A4'])]


def groove(a, b, full=True, bar0=0):
    tb, bar = a, bar0
    while tb < b - 0.05:
        root, ch = PROG[bar % 4]
        for k in range(8):
            x = tb + k * BEAT / 2
            if x >= b:
                break
            if k in (0, 3, 4) or (k == 6 and bar % 2):
                MUS.add(A.pluck(ch[(k + bar) % 4], 0.6, 0.7, 0.55), x, 0.05, pan=-0.25 + 0.5 * (k % 2), send=0.35)
        MUS.add(A.supersaw_pad(ch[:3], 4 * BEAT + 0.2, 0.2, 0.5, (900, 2400), 5 + bar), tb, 0.018, send=0.5)
        MUS.add(A.bass_note(root, 2 * BEAT * 0.9, 190, 0.6), tb, 0.11)
        MUS.add(A.bass_note(root, 2 * BEAT * 0.9, 190, 0.6), tb + 2 * BEAT + BEAT / 2, 0.08)
        for k in range(4):
            x = tb + k * BEAT
            if x >= b:
                break
            if full:
                DRUM.add(A.kick(0.9), x, 0.22 if k % 2 == 0 else 0.0)
                if k % 2 == 1:
                    DRUM.add(A.clap(0.3) if hasattr(A, 'clap') else A.tick(0.6, 0.12, 0.6), x, 0.08, send=0.3)
            for hh in range(2):
                DRUM.add(A.tick(2.4, 0.025, 0.12), x + hh * BEAT / 2 + BEAT / 4, 0.025 if full else 0.012, pan=0.35)
        tb += 4 * BEAT
        bar += 1


groove(0.0, T['lying'] - 0.05)
groove(T['burst'], T['night'] - 0.1, bar0=1)
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], T['mark'] - T['night'] + 0.4, 0.8, 1.0, (400, 900), 40), T['night'], 0.05, send=0.7)
groove(T['mark'], T['less'], bar0=0)
groove(T['less'], T['end'] - 1.2, full=False, bar0=3)
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3', 'E4'], 3.0, 0.3, 2.0, (800, 2400), 77), T['cta'], 0.05, send=0.7)
MUS.add(A.bass_note('F1', 2.5, 150, 0.8), T['cta'], 0.1)

pop = lambda f=900: A.blip(f, 0.12)
# 1 · plan card, LYING hit
SFX.add(A.whoosh(0.5, 400, 3000, -0.3, 0.3) * 0.4, 0.05, 0.06)
for i in range(3):
    SFX.add(A.tick(1.0, 0.05, 0.4), 0.8 + i * 0.25, 0.06)
SFX.add(A.boom(0.25, 1.8, 60, 34), T['lying'], 0.16)
SFX.add(A.whoosh(0.25, 3500, 800, 0, 0) * 0.5, T['lying'] - 0.1, 0.07)
SFX.add(A.whoosh(0.6, 300, 4000, -0.4, 0.4) * 0.4, T['burst'] - 0.1, 0.06)
# 2 · blob in, melt
SFX.add(pop(700), T['says'] + 0.1, 0.1, send=0.3)
SFX.add(A.whoosh(0.9, 1200, 180, 0, 0) * 0.5, T['did'], 0.08)
for i in range(5):
    SFX.add(pop(500 - i * 50), T['did'] + 0.2 + i * 0.12, 0.05)
SFX.add(A.blip(300, 0.3), T['q'] + 0.05, 0.08, send=0.4)
# 3 · bites
for i, at in enumerate(T['bites']):
    SFX.add(A.whoosh(0.3, 600, 2400, 0.4, 0.2) * 0.4, at + 0.05, 0.06)
    SFX.add(A.tick(0.35, 0.09, 0.8), at + 0.85, 0.12)
    SFX.add(A.tick(0.5, 0.06, 0.6), at + 0.95, 0.09)
    SFX.add(A.blip(1100 - i * 60, 0.12) * np.linspace(1, 0.2, int(0.12 * SR) + 1)[: len(A.blip(1100, 0.12))], at + 1.0, 0.06)
# 4 · night: clock + tabs
for k in range(int((T['tabs'] - T['night']) / 0.5)):
    SFX.add(A.tick(1.6, 0.03, 0.2), T['night'] + 0.3 + k * 0.5, 0.05)
SFX.add(A.whoosh(1.0, 300, 2600, -0.2, 0.2) * 0.4, T['clock'] - 0.5, 0.06)
SFX.add(A.boom(0.2, 1.4, 70, 40), T['clock'] + 0.4, 0.06)
for i in range(4):
    SFX.add(pop(1000 + i * 80), T['tabs'] + i * 0.12, 0.06)
for i in range(22):
    SFX.add(pop(900 + (i % 6) * 90), T['tabsMore'] + i * 0.025, 0.035, pan=(i % 5 - 2) * 0.3)
# 5 · product
SFX.add(A.reverse_swell(0.6, 300, 4000) * 0.5, T['mark'] - 0.6, 0.06)
SFX.add(A.shimmer(['E6', 'A6'], 1.4, 0.02, 1.0), T['mark'], 0.03, send=0.6)
SFX.add(A.whoosh(0.8, 300, 3000, -0.3, 0.3) * 0.4, T['cover'] - 0.1, 0.06)
for i in range(3):
    SFX.add(pop(800 + i * 120), T['cover'] + 0.6 + i * 0.5, 0.06)
SFX.add(A.whoosh(0.9, 2500, 300, 0, 0) * 0.4, T['melt'], 0.06)
SFX.add(A.boom(0.3, 2.0, 62, 36), T['skill'], 0.1)
SFX.add(A.whoosh(0.7, 800, 2400, -0.5, 0.5) * 0.3, T['skill'] + 0.6, 0.05)
# 6 · features
SFX.add(A.tick(0.8, 0.05, 0.7), T['f1'] + 1.15, 0.12)
SFX.add(A.blip(1318.5, 0.25), T['f1'] + 1.2, 0.05, send=0.4)
SFX.add(A.shimmer(['G6', 'D7'], 1.2, 0.02, 0.8), T['f2'] + 0.4, 0.025, send=0.5)
SFX.add(A.tick(1.2, 0.04, 0.4), T['f2'] + 1.0, 0.06)
for i in range(7):
    SFX.add(A.blip(880 * 2 ** (i / 12 * 2), 0.14), T['f3'] + 0.55 + i * 0.22, 0.04)
SFX.add(A.whoosh(0.6, 400, 2600, 0, 0) * 0.4, T['f4'] + 0.6, 0.05)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 1.6, 0.02, 1.2), T['f4'] + 1.2, 0.035, send=0.6)
SFX.add(A.boom(0.25, 1.5, 70, 40), T['less'] + 0.1, 0.07)
SFX.add(A.boom(0.25, 1.5, 70, 40), T['less'] + 0.85, 0.07)
SFX.add(A.whoosh(0.7, 300, 3000, -0.3, 0.3) * 0.4, T['cta'] - 0.1, 0.06)
A.crown_ching(SFX, T['cta'] + 0.7)

room = A.make_ir(1.4, 0.55, 0.3, 0.01, 31).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.35, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


music = to_lufs(render([(MUS, 1.0), (DRUM, 0.9)]), -15.0)
sfx = to_lufs(render([(SFX, 1.0)]), -20.0)
mix = music + sfx
f = int(0.9 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
