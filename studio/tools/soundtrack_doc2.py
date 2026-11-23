"""THE PSYCHOLOGY OF GETTING RICH — original documentary score + sound design, synced to src/doc2/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries, AI music services or third-party recordings.
Nine sections, each with its own key, tempo feel and instrumentation, driven by a steady pulse so the film never sags.
The music is carved around every narration window (voice band reduced, level ducked) and delivered narration-ready.

usage: python3 tools/soundtrack_doc2.py src/doc2/timeline.json audio/getting-rich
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
N = int(DUR * SR) + SR
SH = T['shots']
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32)
        self.send = np.zeros((N, 2), np.float32)

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None):
        if label:
            CUES.append({'t': round(float(t), 3), 'label': label})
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
        if send:
            self.send[i:i + len(sig)] += sig * send


MUS, SFX = Bus(), Bus()
secs = {}
for s in SH:
    a = secs.setdefault(s['sec'], [s['t0'], s['t1']])
    a[0] = min(a[0], s['t0'])
    a[1] = max(a[1], s['t1'])

# ------------------------------------------------------------------ MUSIC: one character per section
SEC = {
    # sec: (bpm, chord progression (each chord = root..voicing), arpeggio pattern, pad cutoff, pulse level)
    'open': (100, [['D2', 'A2', 'F3', 'D4'], ['A#1', 'F2', 'D3', 'A3'], ['F2', 'C3', 'A3', 'C4'], ['C2', 'G2', 'E3', 'G3']], 0.32, (500, 1600), 0.8),
    'ch1': (96, [['F2', 'C3', 'A3', 'E4'], ['D2', 'A2', 'F3', 'C4'], ['A#1', 'F2', 'D3', 'A3'], ['C2', 'G2', 'E3', 'G3']], 0.30, (450, 1300), 0.6),
    'ch2': (112, [['A1', 'E2', 'C3', 'E3'], ['A1', 'E2', 'C3', 'F3'], ['G1', 'D2', 'B2', 'D3'], ['E1', 'B1', 'G#2', 'B2']], 0.34, (700, 2400), 1.0),
    'ch3': (104, [['C2', 'G2', 'E3', 'B3'], ['A1', 'E2', 'C3', 'G3'], ['F2', 'C3', 'A3', 'E4'], ['G2', 'D3', 'B3', 'D4']], 0.32, (600, 1800), 0.85),
    'ch4': (88, [['E2', 'B2', 'G3', 'D4'], ['C2', 'G2', 'E3', 'B3'], ['A1', 'E2', 'C3', 'G3'], ['B1', 'F#2', 'D#3', 'F#3']], 0.28, (400, 1200), 0.55),
    'ch5': (100, [['G2', 'D3', 'B3', 'F#4'], ['E2', 'B2', 'G3', 'D4'], ['C2', 'G2', 'E3', 'B3'], ['D2', 'A2', 'F#3', 'A3']], 0.34, (600, 2600), 0.9),
    'ch6': (106, [['A#1', 'F2', 'D3', 'A3'], ['G1', 'D2', 'A#2', 'F3'], ['D#2', 'A#2', 'G3', 'D4'], ['F2', 'C3', 'A3', 'C4']], 0.34, (650, 2200), 0.95),
    'ch7': (110, [['D2', 'A2', 'F#3', 'C#4'], ['B1', 'F#2', 'D3', 'A3'], ['G1', 'D2', 'B2', 'F#3'], ['A1', 'E2', 'C#3', 'E3']], 0.36, (700, 2600), 1.0),
    'close': (96, [['D2', 'A2', 'F#3', 'D4'], ['G1', 'D2', 'B2', 'G3'], ['B1', 'F#2', 'D3', 'A3'], ['A1', 'E2', 'C#3', 'E4']], 0.33, (800, 3000), 0.8),
    'cta': (84, [['D2', 'A2', 'F#3', 'A3']], 0.25, (600, 1200), 0.0),
}
UP = {'1': '2', '2': '3', '3': '4', '4': '5', '5': '6'}


def up(n, o=1):
    for _ in range(o):
        n = n[:-1] + UP[n[-1]]
    return n


for k, (sec, (bpm, prog, vel, cut, pulse)) in enumerate(SEC.items()):
    if sec not in secs:
        continue
    t0, t1 = secs[sec]
    b = 60 / bpm
    bar = 4 * b
    nb = int(np.ceil((t1 - t0) / bar))
    for j in range(nb):
        tb = t0 + j * bar
        if tb >= t1:
            break
        ch = prog[j % len(prog)]
        L = min(bar, t1 - tb) + 0.6
        MUS.add(A.supersaw_pad(ch[1:], L, 0.4 if j else 1.2, 0.6, cut, 100 + k * 10 + j), tb, 0.085, send=0.45)
        MUS.add(A.bass_note(ch[0], min(bar, t1 - tb) * 0.95, 220 + 40 * pulse, 0.8), tb, 0.26)
        # arpeggio (eighths; sixteenths in the driving chapters)
        step = b / 4 if sec in ('ch2', 'ch7') else b / 2
        arp = [up(ch[1]), up(ch[2]), up(ch[3]), up(ch[2])]
        for n in range(int(bar / step)):
            tn = tb + n * step
            if tn >= t1:
                break
            MUS.add(A.pluck(arp[n % 4], vel * (1.0 if n % 4 == 0 else 0.75), 0.9, 0.55), tn, 0.36, pan=((n % 4) - 1.5) * 0.22, send=0.3)
        # pulse: soft kick + tick
        if pulse > 0:
            for n in range(4):
                tn = tb + n * b
                if tn >= t1:
                    break
                MUS.add(A.kick(0.45 + 0.35 * pulse), tn, 0.2 + 0.1 * pulse)
                if pulse > 0.7:
                    MUS.add(A.tick(1.9, 0.04, 0.12), tn + b / 2, 0.07 * pulse)
        # felt-piano motif on every other bar
        if j % 2 == 0:
            for m_, dt in enumerate((0, b, b * 2.5)):
                if tb + dt < t1:
                    MUS.add(A.felt_piano(up(ch[(m_ + 1) % 4], 1 if m_ else 1), 0.32, 2.2), tb + dt, 0.22, send=0.55)
    if sec in ('ch5', 'ch7', 'close'):
        MUS.add(A.strings([up(n_) for n_ in prog[0][1:]], t1 - t0, 3.0, 2.0, 3200, 300 + k), t0, 0.07, send=0.5)
    MUS.add(A.reverse_swell(1.2, 300, 5000) * 0.5, t0 - 1.2, 0.3)
    MUS.add(A.boom(0.7, 2.6, 58, 32, 0.8) * 0.6, t0, 0.42, send=0.3, label=f'section {sec}')
MUS.add(A.rumble(DUR, 2.0, 3.0, 70) * 0.35, 0.0, 0.3)

# ------------------------------------------------------------------ SOUND DESIGN: every transition + key reveals
TRS = {'whipX': lambda: A.whoosh(0.32, 700, 5200, -0.6, 0.6) * 0.45, 'whipY': lambda: A.whoosh(0.32, 500, 4200, 0, 0) * 0.45,
       'iris': lambda: A.whoosh(0.4, 1500, 7000, 0, 0) * 0.28, 'zoom': lambda: A.reverse_swell(0.32, 600, 6000) * 0.4,
       'wipe': lambda: A.air(0.3, 0.05, 0.22)[:, 0] * 0.45, 'slide': lambda: A.whoosh(0.36, 250, 1600, 0, 0) * 0.5,
       'flash': lambda: A.boom(0.35, 1.0, 90, 50, 0.2) * 0.45, 'cut': lambda: A.tick(0.9, 0.05, 0.3) * 0.5, 'match': lambda: A.tick(1.2, 0.04, 0.2) * 0.35}


def pop(f=1200, vel=1.0):
    n = int(0.2 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel


for i, s in enumerate(SH):
    if i == 0:
        continue
    tr = s['tr']
    if tr in TRS:
        SFX.add(TRS[tr](), s['t0'] - (0.12 if tr not in ('cut', 'match', 'flash') else 0), 0.28, label=f"{tr} → {s['scene']}")
    sc = s['scene']
    d = s['t1'] - s['t0']
    if sc in ('bars', 'compound', 'compoundIntro', 'doubling', 'doubling2', 'decadesBars', 'ripple', 'ownershipStack', 'smtRise', 'scoreboard', 'surplusFlat', 'ladder', 'hoursCap', 'startEarly', 'doublePay'):
        for n in range(8):
            SFX.add(A.tick(1.6 + 0.1 * n, 0.04, 0.15), s['t0'] + 0.15 + n * 0.11, 0.08)
    elif sc in ('num', 'total'):
        SFX.add(A.riser(d * 0.65, 300, 1800) * 0.35, s['t0'] + 0.1, 0.22)
        SFX.add(A.bell('A5', 1.4, 0.5), s['t0'] + d * 0.72, 0.1, send=0.4, label=f'{sc} lands')
    elif sc in ('cards', 'quad', 'quadAll', 'startCard', 'steps', 'commit', 'design', 'envStrategy'):
        for n in range(4):
            SFX.add(pop(900 + n * 120, 0.4), s['t0'] + 0.2 + n * 0.16, 0.16)
    elif sc in ('kin', 'gapWord', 'luxury', 'willpower', 'rewrite', 'illus', 'formula', 'r72', 'noRuin', 'mirrorDebt', 'startWhere'):
        SFX.add(A.shimmer(['D6', 'A6'], 0.9, 0.02, 0.8), s['t0'] + 0.05, 0.035, send=0.5)
    elif sc in ('phone', 'checkout', 'app', 'notif', 'flashSale', 'instal', 'cart', 'cartHover', 'thumbBuy', 'cancelSub', 'accounts', 'insurance', 'feedCompare', 'spendFast', 'cardRemove'):
        for n in range(3):
            SFX.add(pop(1600 + n * 200, 0.45), s['t0'] + 0.3 + n * 0.2, 0.14)
    elif sc in ('receipt', 'tally', 'budgetSheet', 'lifestyleCost'):
        for n in range(10):
            SFX.add(A.tick(2.2, 0.03, 0.08), s['t0'] + 0.1 + n * d * 0.08, 0.08)
    elif sc in ('journal', 'writePriority'):
        SFX.add(A.pen_scratch(min(1.6, d * 0.8)), s['t0'] + 0.1, 0.25)
    elif sc in ('lab',):
        SFX.add(A.wood_click(1.0), s['t0'] + 0.3, 0.2)
    elif sc in ('city', 'street', 'streetModest'):
        SFX.add(A.air(d, 0.5, 0.8)[:, 0] * 0.25, s['t0'], 0.15)
    elif sc in ('storm',):
        SFX.add(A.air(d, 0.2, 0.5) * 0.6, s['t0'], 0.3, label='storm')
    elif sc in ('leak',):
        for n in range(10):
            SFX.add(A.blip(1400 + 200 * (n % 3), 0.08), s['t0'] + 0.2 + n * 0.28, 0.06)
    elif sc in ('delivery',):
        for n in range(9):
            SFX.add(A.wood_click(0.8), s['t0'] + n * d * 0.09, 0.2)
    elif sc in ('title',):
        SFX.add(A.boom(1.0, 3.5, 55, 30, 1.0) * 0.7, s['t0'] + 0.1, 0.5, send=0.35, label='TITLE')
        SFX.add(A.shimmer(['D6', 'A6', 'F#7'], 2.4, 0.2, 2.0), s['t0'] + 0.3, 0.06, send=0.6)
    elif sc in ('finale',):
        SFX.add(A.shimmer(['D6', 'A6', 'F#7'], 3.0, 0.4, 2.4), s['t0'] + 0.3, 0.06, send=0.6, label='finale')

# ------------------------------------------------------------------ mix: duck + carve under narration, master narration-ready
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7).astype(np.float32)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.5
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music = A.filt(music, 'highpass', 32, 2).astype(np.float32)
sfx = A.filt(sfx, 'highpass', 30, 2).astype(np.float32)
tt = np.arange(N) / SR
duck = np.ones(N, np.float32)
for pr in T['paras']:
    a, b2 = pr['t0'], pr['t1']
    duck -= (0.55 * np.clip(np.minimum((tt - (a - 0.35)) / 0.35, ((b2 + 0.35) - tt) / 0.5), 0, 1)).astype(np.float32)
duck = np.clip(duck, 0.45, 1.0)
for c in range(2):
    band = A.filt(music[:, c], 'bandpass', [700, 4000]).astype(np.float32)
    music[:, c] = music[:, c] * duck - band * (1 - duck) * 0.9
mix = (music + sfx)[: int(DUR * SR)]
f = int(1.5 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-20.0 - A.lufs_integrated(A.limiter(mix * g, -2.0))) / 20)
master = A.limiter(mix * g, -2.0)
lu, tp = A.lufs_integrated(master), A.true_peak_db(master)
mu = music[: int(DUR * SR)] * g
sx = sfx[: int(DUR * SR)] * g
A.write24(os.path.join(OUT, 'score-and-effects.wav'), master)
A.write24(os.path.join(OUT, 'music-stem.wav'), mu)
A.write24(os.path.join(OUT, 'sfx-stem.wav'), sx)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=0)
print(f'score+fx {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues, {DUR / 60:.2f} min')
