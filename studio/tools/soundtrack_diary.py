"""YOUR BANK APP IS A DIARY: house sound (one steady score section, voice -16 LUFS, score 8 dB under, master -14 LUFS /
-1.2 dBTP, as the soundtrack_first1k.py template) with the approved reel groove (110 BPM, B minor: soft kick, light snaps,
airy hats, sub bass, plucked chords, a warm pad; a sparse felt-piano figure only where the voice rests) and UI sound
design on every on-screen action (tap, app open, hourglass flip, scroll ticks, page flips, pen on paper, the clock, the bag,
the battery powering down, the recurring charges, cups, bows, bubbles popping, the receipt printer, the clink, the 365 days,
the plane, the safety net, the jiggle, coins into the jar, the strap). The music ducks gently under the voice and resolves
to D major with the crown bell on the old posts' end card. 100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_diary.py <voice.wav> <out_dir> <public_wav>
"""
import os
import subprocess
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

VO, OUT, PUB = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
A.reseed(20261210)
rng = np.random.default_rng(11)
# keep in sync with src/diary/Diary.tsx (T)
T = dict(open=0.47, goOn=1.62, wait=2.38, scroll=2.97, notStmt=5.15, diary=7.14, tue=8.23, time947=8.94, takeaway=10.56, tired=11.44,
         thu=12.42, price=13.42, forgot=14.77, sat=16.21, coffees=17.13, treating=18.93, again=20.47, howISee=21.33, tell=22.86, bank=24.42,
         judging=26.31, too=28.35, costs=29.43, four=31.41, year=32.77, notCoffee=35.2, holiday=36.96, net=38.73, dontDelete=40.72, edit=42.44,
         addLine=43.61, five=46.68, morning=47.97, before=48.69, samePhone=51.0, sameApp=51.89, different=52.86, final=54.16, reading=55.43,
         brand=56.9, total=60.0)
DUR = T['total']
N = int(DUR * SR) + SR
BEAT = 60 / 110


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


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR)
    t = np.arange(n) / SR
    return A.filt(rng.standard_normal(n), 'highpass', 7000) * np.exp(-t / (0.06 if open_ else 0.012))


def snap():
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    body = A.filt(rng.standard_normal(n), 'bandpass', [900, 4200])
    return body * np.exp(-t / 0.045) * (1 + 0.6 * np.exp(-((t - 0.011) / 0.003) ** 2) + 0.4 * np.exp(-((t - 0.022) / 0.003) ** 2))


def pop(f=900):
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 1.2 * np.exp(-t / 0.012))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / 0.035) * np.minimum(1, t / 0.001)


def clink(f0, dur, tau):
    tt = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0), (2.32, 0.55), (4.25, 0.3), (6.7, 0.12)]
    y = sum(a * np.sin(2 * np.pi * f0 * m * tt + m) * np.exp(-tt / (tau / (1 + 0.5 * m))) for m, a in parts if f0 * m < 16000)
    return y * np.minimum(1, tt / 0.0015)


def printer(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    buzz = A.filt(rng.standard_normal(n), 'bandpass', [600, 3200]) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 38 * t)))
    return buzz * A.env_adsr(n, 0.03, 0.08)


def power_down(dur=0.8):
    tt = np.arange(int(dur * SR)) / SR
    f = 880 * np.exp(-tt * 2.2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.35) * np.minimum(1, tt / 0.005)


DRUM, MUS, SFX = Bus(), Bus(), Bus()
END = T['brand']
# ---------------------------------------------------------------- the groove: one steady section from the first beat to the end card
PROG = [('B1', ['B3', 'D4', 'F#4']), ('G1', ['G3', 'B3', 'D4']), ('D2', ['A3', 'D4', 'F#4']), ('A1', ['A3', 'C#4', 'E4'])]
nb = int((END - 0.1) / BEAT)
for b in range(nb):
    tb = 0.05 + b * BEAT
    bar = b // 4
    root, ch = PROG[bar % 4]
    if b >= 2:
        DRUM.add(A.kick(0.75), tb, 0.30)
        if b % 2 == 1:
            DRUM.add(snap(), tb, 0.10, pan=0.05, send=0.25)
        DRUM.add(hat(open_=(b % 4 == 3)), tb + BEAT / 2, 0.045 if b % 4 != 3 else 0.035, pan=0.3)
        DRUM.add(hat(), tb + BEAT * 0.75, 0.016, pan=-0.3)
    if b % 4 == 0:
        MUS.add(A.bass_note(root, BEAT * 1.6, 220, 0.8), tb, 0.13)
        MUS.add(A.bass_note(root, BEAT * 0.9, 260, 0.6), tb + BEAT * 2.5, 0.1)
        MUS.add(A.supersaw_pad(ch, BEAT * 4 + 0.4, 0.3, 0.5, (600, 1800), 20 + bar), tb, 0.022, send=0.5)
    if b % 4 in (0, 2):
        for j, nm in enumerate(ch):
            MUS.add(A.pluck(nm, 0.7, 0.9, 0.5), tb + (0.0 if b % 4 == 0 else 0.5 * BEAT) + j * 0.006, 0.045, pan=-0.3 + 0.3 * j, send=0.3)
    if b % 4 == 3:
        for j, nm in enumerate(ch):
            MUS.add(A.pluck(nm, 0.6, 0.6, 0.55), tb + 0.75 * BEAT + j * 0.006, 0.035, pan=0.3 - 0.3 * j, send=0.3)
# a sparse felt-piano figure, only in the voice's longer rests
for t0 in (T['dontDelete'] - 0.55, T['samePhone'] - 0.5, T['final'] - 0.55):
    for nm, o in (('F#5', 0), ('D5', 0.25), ('B4', 0.5)):
        MUS.add(A.felt_piano(nm, 0.45, 2.2), t0 + o * BEAT, 0.06, pan=0.15, send=0.55)
# the end card: the groove stops, a resolved D major pad, bass and a piano arpeggio under the crown bell
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4', 'A4'], DUR - END + 0.6, 0.4, 2.0, (800, 2600), 99), END - 0.2, 0.05, send=0.6)
MUS.add(A.bass_note('D2', 2.8, 160, 0.8), END + 0.3, 0.12)
for i, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.5, 3.5), END + 0.3 + i * 0.12, 0.08, pan=-0.3 + 0.2 * i, send=0.7)

# ---------------------------------------------------------------- UI sound design (cues from Diary.tsx)
W = lambda d, f0, f1, g, t, pan0=0, pan1=0: SFX.add(A.whoosh(d, f0, f1, pan0, pan1) * 0.3, t, g)  # noqa: E731


def ticks(t0, t1, rate0=26, rate1=6, g=0.02, pitch=2.2):
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0)
        SFX.add(A.tick(pitch, 0.02, 0.15), t, g * (1 - 0.4 * u), pan=0.1)
        t += 1 / (rate0 + (rate1 - rate0) * u)


def pen(t, dur):
    SFX.add(A.pen_scratch(dur), t, 0.09, pan=-0.1)


def flip(t):
    W(0.45, 300, 2600, 0.05, t - 0.2)
    SFX.add(A.paper_flick(), t, 0.07)


# A: the phone
W(0.6, 200, 1800, 0.05, 0.0)
SFX.add(A.wood_click(1.9), 0.95, 0.04); SFX.add(pop(1100), 0.96, 0.05)
W(0.35, 600, 4200, 0.04, 1.1)
SFX.add(A.tick(1.6, 0.04, 0.35), T['wait'], 0.05); W(0.3, 900, 3000, 0.03, T['wait'] - 0.05)
SFX.add(pop(820), 2.9, 0.05)
ticks(T['scroll'] + 0.1, T['scroll'] + 1.6, 30, 5, 0.018)
W(0.35, 700, 4500, 0.035, T['notStmt'] + 0.3, -0.3, 0.3)
# B: the diary
flip(T['diary'] - 0.05)
ticks(T['time947'] - 0.2, T['time947'] + 1.2, 22, 3, 0.022, 1.4)  # the clock hands
pen(T['takeaway'] - 0.1, 0.6)
W(0.3, 1400, 300, 0.04, T['takeaway'] - 0.2); SFX.add(A.wood_click(0.7), T['takeaway'] + 0.15, 0.05)  # the bag lands
SFX.add(power_down(0.9), T['tired'] + 0.05, 0.035, send=0.3)
pen(T['tired'], 0.45)
flip(T['thu'] - 0.3)
pen(T['price'] - 0.05, 0.55)
for i in range(5):  # the charge that keeps coming
    SFX.add(pop(760 + 40 * i), T['price'] + 0.3 + i * 0.22, 0.045, pan=0.35)
SFX.add(A.air(1.0, 0.3, 0.6) * 0.5, T['forgot'], 0.03)
pen(T['forgot'] + 0.05, 0.55)
flip(T['sat'] - 0.3)
pen(T['coffees'] - 0.05, 0.6)
for j in range(3):
    W(0.25, 500, 2200, 0.03, T['coffees'] + j * 0.42 - 0.2, 0.5, 0)
    SFX.add(A.wood_click(1.2 + 0.1 * j), T['coffees'] + j * 0.42 + 0.12, 0.04)
    SFX.add(pop(1200 + 120 * j), T['treating'] + 0.15 + j * 0.12, 0.04)
    SFX.add(A.wood_click(1.4 + 0.1 * j), T['again'] + j * 0.1 + 0.15, 0.035)
pen(T['treating'] + 0.1, 0.6)
W(0.35, 700, 4500, 0.035, T['again'] + 0.6, -0.3, 0.3)
# C: excuses pop, the receipt prints
W(0.6, 2000, 300, 0.045, T['howISee'] - 0.2)
for i in range(3):
    SFX.add(pop(700 + 90 * i), T['tell'] + 0.05 + i * 0.32, 0.04, pan=(-0.3, 0.3, -0.2)[i])
    SFX.add(pop(1500 + 100 * i), T['bank'] - 0.15 + i * 0.08, 0.05, pan=(-0.3, 0.3, -0.2)[i])
SFX.add(printer(1.35), T['bank'] + 0.05, 0.045)
W(0.35, 700, 4500, 0.035, T['bank'] + 1.1)
# D: the cups and the tag
W(0.5, 300, 2600, 0.045, T['judging'] - 0.2)
W(0.3, 600, 2500, 0.04, T['too'] - 0.2, 0.6, 0.1)
SFX.add(clink(2300, 1.4, 0.4), T['too'] + 0.42, 0.045, send=0.5); SFX.add(clink(3050, 1.0, 0.25), T['too'] + 0.425, 0.025, send=0.5)
W(0.35, 2400, 600, 0.035, T['costs'] - 0.1); SFX.add(A.tick(1.2, 0.05, 0.4), T['costs'] + 0.35, 0.04)
# E: 365 days
SFX.add(A.shimmer(['B6', 'F#7'], 1.0, 0.05, 0.8), T['four'] + 0.1, 0.015, send=0.5)
ticks(T['year'] - 0.05, T['year'] + 2.1, 12, 34, 0.016, 2.0)
SFX.add(A.blip(1480, 0.6), T['year'] + 2.15, 0.05, send=0.4)
# F: coffee money, the holiday, the safety net
W(0.4, 600, 3000, 0.04, T['notCoffee'] - 0.2)
W(0.35, 700, 4500, 0.035, T['notCoffee'] + 0.55, -0.3, 0.3)
W(0.4, 400, 2400, 0.045, T['holiday'] - 0.2); SFX.add(A.wood_click(1.1), T['holiday'] + 0.25, 0.04)
W(1.2, 400, 1600, 0.04, T['holiday'] + 0.3, -0.7, 0.7)
W(0.45, 2000, 400, 0.045, T['net'] - 0.45)
for i, d in enumerate([T['net'] + 0.45, T['net'] + 0.75, T['net'] + 1.05]):
    W(0.42, 3000, 500, 0.035, d, (-0.4, 0.2, 0.5)[i], (-0.4, 0.2, 0.5)[i])
    SFX.add(A.taiko(0.5), d + 0.42, 0.06, pan=(-0.4, 0.2, 0.5)[i]); SFX.add(A.wood_click(0.6), d + 0.42, 0.03)
# G: don't delete
W(0.5, 200, 1800, 0.045, T['dontDelete'] - 0.15)
for i in range(9):
    SFX.add(A.tick(2.0 + (i % 2) * 0.2, 0.02, 0.2), T['dontDelete'] + 0.1 + i * 0.11, 0.012, pan=(i % 2) * 0.4 - 0.2)
SFX.add(pop(1300), T['dontDelete'] + 0.15, 0.04); SFX.add(pop(700), T['dontDelete'] + 1.0, 0.045)
SFX.add(A.blip(1320, 0.5), T['dontDelete'] + 1.1, 0.04, send=0.4)
# H: the new page
flip(T['edit'])
pen(T['addLine'] + 0.1, 1.1)
SFX.add(pop(880), T['addLine'] + 0.65, 0.035)
coins = [T['five'] + 0.15] + [T['morning'] + 0.1 + i * 0.16 for i in range(5)] + [T['before'] + 0.95]
for i, c in enumerate(coins):
    SFX.add(clink(2150 + 90 * (i % 3), 1.0, 0.35), c + 0.38, 0.035, send=0.4)
    SFX.add(A.tick(2.3, 0.03, 0.25), c + 0.38, 0.03)
for i in range(5):
    pen(T['morning'] + 0.05 + i * 0.16, 0.14)
SFX.add(pop(760), T['before'] - 0.05, 0.04)
for i in range(10):
    SFX.add(A.tick(2.0 + (i % 3) * 0.12, 0.03, 0.4), T['before'] + 0.15 + i * 0.1, 0.02, pan=0.3)
SFX.add(pop(1600), T['before'] + 1.3, 0.05, pan=0.3); SFX.add(A.air(0.4, 0.02, 0.3) * 0.5, T['before'] + 1.3, 0.03)
# I: same phone, same app
flip(T['samePhone'] - 0.05)
SFX.add(A.wood_click(1.9), T['sameApp'] - 0.05, 0.04); W(0.35, 600, 4200, 0.04, T['sameApp'] + 0.05)
W(0.35, 700, 4500, 0.035, T['different'] + 0.35, -0.3, 0.3)
ticks(T['different'] - 0.1, T['different'] + 1.2, 28, 5, 0.018)
# J: the diary closes
flip(T['final'] - 0.05)
SFX.add(A.wood_click(0.9), T['reading'] + 0.1, 0.06); SFX.add(A.taiko(0.35), T['reading'] + 0.1, 0.04)
W(0.35, 700, 4500, 0.035, T['reading'] + 0.2, -0.3, 0.3)
# K: the crown
W(0.7, 2400, 300, 0.04, END - 0.4)
SFX.add(A.bell('D6', 3.0, 1.2), END + 0.35, 0.055, send=0.6)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 2.4, 0.05, 1.8), END + 0.35, 0.022, send=0.6)

# ---------------------------------------------------------------- mix (house template)
M = int(DUR * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
v[: min(M, len(vo))] = vo[:M]
# gentle ducking of the music under the voice (attack 40 ms, release 350 ms, up to -4 dB)
env = np.abs(v)
win = int(0.03 * SR)
env = np.convolve(env, np.ones(win) / win, mode='same')
lvl = np.clip((20 * np.log10(env + 1e-6) + 50) / 20, 0, 1)
duck = np.ones(M, np.float32)
a_c, r_c = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.35 * SR))
g = 0.0
dk = np.empty(M, np.float32)
for i in range(M):
    x = lvl[i]
    g = a_c * g + (1 - a_c) * x if x > g else r_c * g + (1 - r_c) * x
    dk[i] = g
duck = 10 ** (-4 * dk / 20)
hall = A.make_ir(2.0, 0.8, 0.4, 0.02, 9).astype(np.float32)
music = (DRUM.x + MUS.x) + np.stack([fftconvolve((DRUM.send + MUS.send)[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.5
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2).astype(np.float32)[:M], A.filt(sfx, 'highpass', 30, 2).astype(np.float32)[:M]
music *= duck[:, None]
bed = music * 1.0 + sfx * 1.6
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed *= 10 ** ((-24.0 - A.lufs_integrated(bed)) / 20)
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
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
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s')
