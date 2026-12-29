"""AD 12: MAKE YOUR FIRST ONLINE DOLLAR (reference recreation), music + UI sound only, 25 s.
Follows the reference's energy curve: a bright 120 BPM pop groove from the first frame under the chat, fuller from the
white wipe, a drop to a soft pad while the car drives to the dot (about 15-17.6 s), the groove back for the notification
and the wordmark, a breath of silence, then one hit on the black end line. Pops/ticks/taps on each UI action.
Original, generated in code (tools/audiolib.py). Master -14 LUFS / -1.2 dBTP.
The product screen (what you get + the real pages) runs from the notification to the end line.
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
T = dict(m1=0.25, d2=1.35, m2=1.95, d3=2.85, m3=3.35, d4=4.35, m4=4.85, m4b=5.35, toggle=6.35, wipe=6.85, logo=7.55, search=8.15,
         place=[8.95, 9.45, 9.95], dark=10.4, option=10.8, press=11.85, req=12.0, found=12.9, arriving=13.5, map=14.35,
         notif=19.0, word=20.0, endline=26.6, end=28.6)
DUR = T['end']
N = int(DUR * SR) + SR
BEAT = 60 / 120
DROP_A, DROP_B = 15.0, 17.6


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
PROG = [('F1', ['F3', 'A3', 'C4', 'E4']), ('G1', ['G3', 'B3', 'D4', 'G4']), ('E1', ['E3', 'G3', 'B3', 'D4']), ('A1', ['A3', 'C4', 'E4', 'G4'])]
stop = T['endline'] - 0.25         # the groove ends just before the black end line
tb, bar = 0.0, 0
while tb < stop:
    root, ch = PROG[bar % 4]
    in_drop = DROP_A <= tb < DROP_B
    full = tb >= T['wipe'] - 0.2
    if in_drop:
        MUS.add(A.supersaw_pad(ch, 4 * BEAT + 0.3, 0.3, 0.6, (500, 1200), 40 + bar), tb, 0.03, send=0.7)
    else:
        for b in range(8):                                   # bright pluck eighths
            tt = tb + b * BEAT / 2
            if tt >= stop or DROP_A <= tt < DROP_B:
                continue
            nm = ch[[1, 2, 3, 2, 1, 2, 3, 2][b]].replace('3', '4').replace('4', '5') if full else ch[[1, 2, 3, 2, 1, 2, 3, 2][b]]
            MUS.add(A.pluck(nm, 0.22, 0.25), tt, 0.05 if full else 0.045, pan=0.25 if b % 2 else -0.25, send=0.35)
        MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 220, 0.8), tb, 0.12)
        if full:
            MUS.add(A.supersaw_pad(ch[1:], 4 * BEAT + 0.1, 0.1, 0.4, (900, 2400), 10 + bar), tb, 0.02, send=0.5)
        for b in range(4):
            tt = tb + b * BEAT
            if tt >= stop or DROP_A <= tt < DROP_B:
                continue
            DRUM.add(A.kick(0.9), tt, 0.26)
            if b % 2 == 1:
                DRUM.add(A.tick(0.7, 0.12, 0.6), tt, 0.11)                 # clap on 2 and 4
            DRUM.add(A.tick(2.2, 0.03, 0.15), tt + BEAT / 2, 0.035 if full else 0.025, pan=0.3)
    tb += 4 * BEAT
    bar += 1
SFX.add(A.riser(DROP_B - 0.6 - DROP_A, 200, 1600) * 0.4, DROP_A + 0.6, 0.035)

# ---- chat: pops on each message, ticks under the typing dots
for tm, me in [(T['m1'], False), (T['m2'], True), (T['m3'], True), (T['m4'], False)]:
    SFX.add(A.blip(880 if me else 1318.5, 0.22), tm + 0.02, 0.05, pan=0.3 if me else -0.3)
for a, b in [(T['d2'], T['m2']), (T['d3'], T['m3']), (T['d4'], T['m4'])]:
    tt = a
    while tt < b - 0.1:
        SFX.add(A.tick(2.4, 0.02, 0.1), tt, 0.02)
        tt += 0.16
SFX.add(A.tick(1.0, 0.05, 0.4), T['toggle'] + 0.4, 0.07)                   # the toggle clicks
SFX.add(A.whoosh(0.6, 300, 4000, -0.2, 0.2) * 0.45, T['wipe'] - 0.05, 0.07)  # the white wipe
SFX.add(A.boom(0.2, 1.2, 70, 40), T['logo'], 0.05)
# ---- app: typing, place cards, the button, the cards
for k in range(12):
    SFX.add(A.tick(1.6 + 0.3 * np.random.random(), 0.035, 0.25), T['search'] + 0.25 + k * 0.05, 0.03)
for tp in T['place']:
    SFX.add(A.whoosh(0.25, 700, 2600, 0, 0) * 0.3, tp - 0.05, 0.035)
SFX.add(A.whoosh(0.4, 400, 2400, 0, 0) * 0.35, T['option'] - 0.05, 0.04)
SFX.add(A.tick(0.9, 0.06, 0.5), T['press'], 0.1)
for k, ts in enumerate([T['req'], T['found'], T['arriving']]):
    SFX.add(A.blip(A.note_hz(['C5', 'E5', 'G5'][k]), 0.35), ts + 0.15, 0.04, send=0.4)
SFX.add(A.blip(1567.98, 0.35), T['notif'] + 0.15, 0.05)
SFX.add(A.blip(2093.0, 0.4), T['notif'] + 0.27, 0.035)
SFX.add(A.whoosh(0.5, 400, 3000, 0, 0) * 0.35, T['word'] - 0.1, 0.045)       # the product screen
for i in range(4):
    SFX.add(A.tick(1.2, 0.04, 0.4), T['word'] + 0.8 + i * 0.55, 0.05)
per = (T['endline'] - 0.4 - (T['word'] + 0.6)) / 6
for i in range(1, 6):
    SFX.add(A.whoosh(0.25, 700, 2600, 0, 0) * 0.25, T['word'] + 0.6 + i * per - 0.25, 0.03)  # page turns
# ---- the end line: one hit
MUS.add(A.boom(0.2, 2.0, 55, 35), T['endline'], 0.22)
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3', 'E4'], 1.6, 0.01, 1.2, (600, 2000), 77), T['endline'], 0.06, send=0.6)
DRUM.add(A.kick(1.0), T['endline'], 0.4)

room = A.make_ir(1.2, 0.5, 0.3, 0.01, 23).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.35, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


music = to_lufs(render([(MUS, 1.0), (DRUM, 0.9)]), -14.5)
sfx = to_lufs(render([(SFX, 1.0)]), -21.0)
mix = music + sfx
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
