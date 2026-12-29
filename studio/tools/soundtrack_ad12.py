"""AD 12 v2: the chat story (Make Your First Online Dollar), music + UI sound only, 44 s.
A warm, unhurried lo-fi groove (C - Am - F - G) under the first chat with a pop per message and soft typing ticks; a whoosh
as the link opens into the product page and a light lift there; a hush under "2 weeks later"; the groove back for the
second chat; a rising sweep as the screenshot opens, soft ticks while the sales count up, a bright chime on the new order;
a resolved chord and the crown ching on the end card. Original, generated in code (tools/audiolib.py). -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_ad12.py <out.wav>
"""
import os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261229)
# mirrored from src/ad12/Ad12.tsx (T)
T = dict(c1=[0.6, 2.4, 3.8, 5.4, 7.4, 9.2, 10.8], tap1=12.6, open=13.0, page=13.6, later=21.2, back=24.0,
         c2=[24.8, 26.3, 27.9, 29.6, 31.2], tap2=32.6, dash=33.0, end=39.8)
ME1 = [True, False, False, False, False, True, False]
ME2 = [True, True, True, False, True]
DUR = 44.0
N = int(DUR * SR) + SR
BEAT = 60 / 84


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
MUS.add(A.air(DUR, 1.0, 2.0), 0.0, 0.035)
PROG = [('C2', ['E3', 'G3', 'C4', 'E4']), ('A1', ['E3', 'A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4', 'E4']), ('G1', ['D3', 'G3', 'B3', 'D4'])]


def groove(a, b, drums=True, bright=False):
    tb, bar = a, 0
    while tb < b - 0.1:
        root, ch = PROG[bar % 4]
        for j, nm in enumerate(ch):
            MUS.add(A.felt_piano(nm, 0.45, 3.2), tb + 0.015 * j, 0.05, pan=-0.2 + 0.13 * j, send=0.55)
        MUS.add(A.felt_piano(ch[2].replace('4', '5').replace('3', '4'), 0.35, 2.0), tb + 2.5 * BEAT, 0.035, pan=0.2, send=0.6)
        MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 170, 0.8), tb, 0.11)
        if bright:
            MUS.add(A.supersaw_pad(ch[1:], 4 * BEAT + 0.2, 0.3, 0.6, (900, 2200), 20 + bar), tb, 0.02, send=0.6)
        if drums:
            for k in range(4):
                x = tb + k * BEAT
                if x < b - 0.1:
                    DRUM.add(A.kick(0.8), x, 0.2 if k % 2 == 0 else 0.0)
                    if k % 2 == 1:
                        DRUM.add(A.tick(0.7, 0.12, 0.6), x, 0.08)
                    DRUM.add(A.tick(2.0, 0.03, 0.15), x + BEAT / 2, 0.022, pan=0.3)
        tb += 4 * BEAT
        bar += 1


groove(0.2, T['later'], drums=True)
groove(T['back'] - 0.2, T['end'], drums=True, bright=True)
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], T['back'] - T['later'] + 0.4, 0.6, 0.8, (400, 1000), 5), T['later'], 0.03, send=0.7)

def chat(times, me):
    for tm, m in zip(times, me):
        if m:
            SFX.add(A.whoosh(0.25, 800, 3000, 0.3, 0.5) * 0.4, tm - 0.12, 0.05)
            SFX.add(A.blip(880, 0.22), tm + 0.02, 0.05, pan=0.3)
        else:
            tt = tm - 1.0
            while tt < tm - 0.1:
                SFX.add(A.tick(2.4, 0.02, 0.1), tt, 0.018)
                tt += 0.17
            SFX.add(A.blip(1318.5, 0.25), tm + 0.02, 0.05, pan=-0.3)
            SFX.add(A.blip(1760, 0.18), tm + 0.08, 0.022, pan=-0.3)


chat(T['c1'], ME1)
chat(T['c2'], ME2)
for tp in [T['tap1'], T['tap2']]:
    SFX.add(A.tick(0.9, 0.06, 0.5), tp, 0.09)
SFX.add(A.whoosh(0.8, 300, 3600, -0.2, 0.2) * 0.45, T['open'] - 0.1, 0.06)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 1.6, 0.02, 1.2), T['page'], 0.02, send=0.6)
SFX.add(A.whoosh(0.9, 3000, 300, 0, 0) * 0.3, T['later'] - 0.2, 0.04)
SFX.add(A.boom(0.25, 1.8, 60, 36), T['later'] + 0.1, 0.06)
SFX.add(A.riser(0.6, 300, 2400) * 0.4, T['tap2'], 0.04)
SFX.add(A.whoosh(0.7, 300, 3600, -0.2, 0.2) * 0.4, T['tap2'] + 0.1, 0.05)
for k in range(18):
    SFX.add(A.tick(1.8 + k * 0.05, 0.03, 0.2), T['dash'] + 0.3 + k * 0.1, 0.03)
SFX.add(A.blip(1567.98, 0.35), T['dash'] + 3.05, 0.05)
SFX.add(A.blip(2093.0, 0.45), T['dash'] + 3.17, 0.04)
A.crown_ching(SFX, T['end'] + 0.4)
MUS.add(A.supersaw_pad(['C3', 'G3', 'C4', 'E4'], DUR - T['end'] + 0.3, 0.4, 2.0, (700, 2200), 99), T['end'] - 0.1, 0.05, send=0.6)
MUS.add(A.bass_note('C2', 2.6, 140, 0.7), T['end'], 0.1)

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
