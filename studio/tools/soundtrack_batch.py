"""Batch score for the main-channel videos (An Extra Hour, Your Phone Is Calling, Make the Decision Once, Nobody Sees the
Back End, The Bill for Today's Excuses). Same template as tools/soundtrack_claps.py: each video has its own key (no two
consecutive videos share one) and a score that follows its story: sparse minor for the opening problem, near silence /
one held chord on the narrator's turn ("here's how I see it"), a steady major build through the answer, a resolution on
the final line, winding down with the shutdown. Every timed action in the composition's T dict gets its own sound,
picked from what the object does (coins clink, phones blip, things land, ticks, pens, paper, light).
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_batch.py <proj>     (proj = xhour | phonecall | decideonce | backend | futurebill | diploma)
"""
import json
import os
import re
import subprocess
import sys
import zlib

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

PROJ = sys.argv[1]
TSX = {'xhour': 'XHour', 'phonecall': 'PhoneCall', 'decideonce': 'DecideOnce', 'backend': 'BackEnd', 'futurebill': 'FutureBill', 'diploma': 'Diploma'}[PROJ]
# semitone shift from D minor, BPM
CFG = {'xhour': (5, 78), 'phonecall': (2, 82), 'decideonce': (-2, 80), 'backend': (-5, 84), 'futurebill': (3, 76), 'diploma': (-3, 80)}[PROJ]
A.reseed(20261219 + zlib.crc32(PROJ.encode()) % 1000)
rng = np.random.default_rng(zlib.crc32(PROJ.encode()) % 997)
TLN = json.load(open(f'src/{PROJ}/timeline_lines.json'))
WDS = json.load(open(f'src/{PROJ}/words.json'))
SRC = open(f'src/{PROJ}/{TSX}.tsx').read()
VO_OFF = 0.35
VO, OUT, PUB = f'audio/{PROJ}/paced.wav', f'audio/{PROJ}', f'public/{PROJ}/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
LS = lambda l: TLN[l][0] + VO_OFF  # noqa: E731
LE = lambda l: TLN[l][1] + VO_OFF  # noqa: E731
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")  # noqa: E731
NL = len(TLN)


def wd(l, s0, frac=0.5):
    s, _, nth = s0.partition('#')
    nth = int(nth or 1)
    alts = s.split('|')
    for w in WDS[l]:
        if norm(w[0]) in alts:
            nth -= 1
            if nth == 0:
                return max(w[1] + VO_OFF, LS(l))
    return LS(l) + (LE(l) - LS(l)) * frac


m = re.search(r'const AT = LE\((\d+)\) \+ ([\d.]+)', SRC)
AT = LE(int(m.group(1))) + float(m.group(2))
DUR = AT + 6.3
BRAND = AT + 0.5
OFF = VO_OFF
N = int(DUR * SR) + SR
tb = SRC[SRC.index('export const T = {'):]
tb = tb[:tb.index('\n};')]
T = {}
for k, l, w, fr in re.findall(r"(\w+): wd\((\d+), [\"']([^\"']+)[\"'](?:, ([\d.]+))?\)", tb):
    T[k] = (int(l), wd(int(l), w, float(fr or 0.5)))
TURN = 6 if PROJ == 'diploma' else next((i for i, l in enumerate(WDS) if any(norm(x[0]) == "here's" for x in l)), NL // 2)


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

# ------------------------------------------------------------------ music
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def tr(n, k=CFG[0]):
    p, o = (n[:2], n[2:]) if n[1:2] == '#' else (n[:1], n[1:])
    v = NAMES.index(p) + 12 * int(o) + k
    return NAMES[v % 12] + str(v // 12)


def key(tab):
    return ([[tr(n) for n in ch] for ch in tab[0]], [[tr(n) for n in ch] for ch in tab[1]])


BPM = CFG[1]
b = 60 / BPM
bar = 4 * b
MINOR = key(([['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3']],
             [['D5', 'F5', 'A5'], ['D5', 'F5', 'A#5'], ['C5', 'F5', 'A5'], ['C5', 'E5', 'G5']]))
MAJOR = key(([['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3'], ['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3']],
             [['A4', 'C5', 'F5'], ['G4', 'C5', 'E5'], ['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5']]))


def section(t0, t1, key, vel=1.0, cut=(800, 2800), seed=40, pad=True, bass=True, piano=True, ticks=True, step=0.66):
    prog, pno = key
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        dd = min(bar, t1 - t)
        if pad:
            MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55)
        if bass:
            MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel)
        if piano:
            for j, nm in enumerate(pno[n % 4]):
                if t + j * b * step < t1:
                    MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * step, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65)
        if ticks:
            for j in range(8):
                tj = t + j * b / 2
                if tj >= t1:
                    break
                MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2)
        t += bar
        n += 1


Mn, Mj = MINOR[0], MAJOR[0]
# 1 the problem: sparse minor
section(0.0, LS(2) - 0.2, MINOR, vel=0.75, seed=40, bass=False, ticks=False, step=0.75)
# 2 it lands: a soft minor pulse up to the turn
section(LS(2) - 0.1, LS(TURN) - 0.2, MINOR, vel=0.85, seed=52, cut=(800, 2400))
# 3 the turn ("here's how I see it"): near silence, one low held chord, one note
MUS.add(A.supersaw_pad(Mn[0][:3], LE(TURN) - LS(TURN) + 0.8, 0.8, 1.0, (400, 1200), 61), LS(TURN) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano(MINOR[1][0][2], 0.5, 4.0), LE(TURN) - 0.4, 0.15, send=0.8)
# 4 the answer: a steady major build
section(LS(TURN + 1) - 0.1, LS(NL - 1) - 0.2, MAJOR, vel=0.95, seed=70, cut=(900, 3200))
# 5 the last line resolves, then the shutdown
section(LS(NL - 1) - 0.1, BRAND - 0.2, MAJOR, vel=0.9, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad([Mj[0][0], Mj[0][1], tr('F3'), tr('A3')], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['C6', 'F6', 'A6']):
    MUS.add(A.felt_piano(tr(nm), 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design (one sound per action)
def clink(t, g=0.05, pan=0.0, low=False):
    f = rng.uniform(2300, 3100) * (0.7 if low else 1.0)
    SFX.add(A.bell(f, 0.5, 0.09), t, g, pan=pan, send=0.25)
    SFX.add(A.tick(2.0, 0.03, 0.1), t, g * 0.6, pan=pan)


def pop(t, g=0.05, pitch=1.0, pan=0.0):
    SFX.add(A.wood_click(pitch), t, g, pan=pan)


def flick(t, g=0.06):
    SFX.add(A.paper_flick(), t, g, pan=-0.2)


def thud(t, g=0.07, pan=0.0):
    SFX.add(A.boom(0.3, 0.7, 85, 48), t, g, pan=pan)
    SFX.add(A.wood_click(0.6), t, g * 0.5, pan=pan)


def whoosh(t, d=0.6, g=0.05, lo=300, hi=1500, p0=0.4, p1=-0.3):
    SFX.add(A.whoosh(d, lo, hi, p0, p1) * 0.3, t, g)




# scene arrivals: one soft whoosh per line change (the one transition style)
for l in range(1, NL):
    whoosh(LS(l) - 0.6, 0.8, 0.04)

# one sound per timed action, chosen by what the word names
KINDS = [
    (('coin', 'money', 'pay', 'paid', 'bill', 'cost', 'price', 'save', 'saving', 'cash', 'pound', 'debt', 'interest', 'sale', 'sold'), 'coins'),
    (('phone', 'notif', 'buzz', 'message', 'text', 'email', 'screen', 'scroll', 'app', 'alarm', 'ping', 'call'), 'blip'),
    (('done', 'tick', 'check', 'finish', 'yes', 'once', 'decide', 'decided', 'one', 'first', 'purpose'), 'bell'),
    (('drop', 'fall', 'land', 'heavy', 'weight', 'wall', 'stack', 'pile', 'big', 'crash', 'stuck', 'block'), 'thud'),
    (('write', 'wrote', 'list', 'note', 'plan', 'task', 'down', 'sign'), 'pen'),
    (('page', 'paper', 'book', 'letter', 'card', 'drawer', 'receipt', 'invoice'), 'paper'),
    (('light', 'glow', 'real', 'work', 'value', 'future', 'proud', 'magic', 'tomorrow', 'later'), 'shimmer'),
]


def kind(name):
    n = name.lower()
    for keys, kd in KINDS:
        if any(n.startswith(k) or k in n for k in keys):
            return kd
    return ['pop', 'click', 'air'][zlib.crc32(name.encode()) % 3]


SC = [tr(n) for n in ('D6', 'F6', 'A6', 'C7', 'D7')]
last = -9.0
for i, (name, (l, t)) in enumerate(sorted(T.items(), key=lambda kv: kv[1][1])):
    if t - last < 0.18:
        t = last + 0.18
    last = t
    pan = [-0.35, 0.0, 0.35][i % 3]
    kd = kind(name)
    if kd == 'coins':
        for j in range(4):
            clink(t + j * 0.11 + rng.uniform(0, 0.03), 0.03, pan=pan, low=j % 2 == 1)
    elif kd == 'blip':
        SFX.add(A.blip(1320, 0.12), t, 0.03, pan=pan, send=0.3)
        SFX.add(A.blip(1760, 0.14), t + 0.12, 0.025, pan=pan, send=0.3)
    elif kd == 'bell':
        SFX.add(A.bell(SC[i % 5], 1.0, 0.3), t, 0.035, pan=pan, send=0.45)
    elif kd == 'thud':
        SFX.add(A.whoosh(0.35, 200, 900, pan, pan) * 0.25, t - 0.3, 0.03)
        thud(t + 0.03, 0.055, pan=pan)
    elif kd == 'pen':
        SFX.add(A.pen_scratch(0.22), t, 0.04, pan=pan)
    elif kd == 'paper':
        flick(t, 0.045)
    elif kd == 'shimmer':
        SFX.add(A.shimmer(SC[i % 3:i % 3 + 3], 1.2, 0.05, 0.9), t, 0.028, send=0.5)
    elif kd == 'pop':
        pop(t, 0.04, 0.9 + 0.1 * (i % 4), pan=pan)
    elif kd == 'click':
        SFX.add(A.wood_click(1.3), t, 0.04, pan=pan)
        SFX.add(A.tick(2.0, 0.02, 0.08), t + 0.05, 0.02, pan=pan)
    else:
        SFX.add(A.air(0.6, 0.1, 0.4), t - 0.2, 0.02, pan=pan)
        pop(t, 0.03, 1.1, pan=pan)
# the last line lands; end card
SFX.add(A.shimmer([tr(n) for n in ('F6', 'A6', 'C7')], 2.0, 0.1, 1.4), LS(NL - 1) + 0.3, 0.035, send=0.6)
SFX.add(A.bell(tr('F5'), 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer([tr(n) for n in ('C6', 'F6', 'A6')], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)
print(PROJ, 'events', len(T), 'turn line', TURN, 'lines', NL, 'dur', round(DUR, 2))

# ------------------------------------------------------------------ mix
hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9).astype(np.float32)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2).astype(np.float32), A.filt(sfx, 'highpass', 30, 2).astype(np.float32)
M = int(DUR * SR)
music, sfx = music[:M], sfx[:M]
for c in range(2):
    music[:, c] -= A.filt(music[:, c], 'bandpass', [1500, 4500]) * 0.45  # room for the voice
music *= 10 ** ((-21.5 - A.lufs_integrated(music)) / 20)
sfx *= 10 ** ((-26.0 - A.lufs_integrated(sfx)) / 20)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
i0 = int(OFF * SR)
v[i0:i0 + len(vo)] = vo[: M - i0]
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
# duck the music under the voice, at most 4 dB, with smooth attack/release
win = int(0.05 * SR)
env = np.sqrt(np.convolve(v * v, np.ones(win) / win, 'same'))
act = (20 * np.log10(env + 1e-9) > -45).astype(np.float32)
k = int(0.35 * SR)
act = np.convolve(act, np.ones(k) / k, 'same')
duck = 10 ** (-4 * np.clip(act, 0, 1) / 20)
bed = music * duck[:, None] + sfx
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
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s; music bed {A.lufs_integrated(music):.1f}, sfx {A.lufs_integrated(sfx):.1f}')
