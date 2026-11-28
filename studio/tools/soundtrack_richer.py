"""A BIGGER INCOME DOESN'T GUARANTEE A RICHER LIFE — original documentary score, sound design and final mix.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries, AI music services or third-party recordings.
Sections follow the narration (intro, seven chapters, conclusion), each with its own key, tempo feel and instrumentation.
The music is carved around the narration (voice band reduced, ducked) and mixed with the Manus/Algenib voiceover.

usage: python3 tools/soundtrack_richer.py src/richer/timeline.json audio/richer/vo/timings.json audio/richer/vo/richer-vo-algenib.mp3 audio/richer
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261129)
T = json.load(open(sys.argv[1]))
PARAS = json.load(open(sys.argv[2]))
VO_PATH = sys.argv[3]
OUT = sys.argv[4]
os.makedirs(OUT, exist_ok=True)
DUR = float(T['duration'])
N = int(DUR * SR) + SR
SCRIPT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'richer', 'script.json')))
# shots in the doc4 shape: t0, t1, scene, tr, p
SH = [dict(t0=q['s'], t1=q['s'] + q['d'], scene=q['scene'], p=q['P'], tr=q['tr']) for q in T['shots']]
for q in SH:
    q['sec'] = None
# section bounds from narration paragraphs (chapter music starts with the chapter title, ~0.9 s before speech)
secs = {}
for pr, sp in zip(sorted(PARAS, key=lambda r: r['i']), SCRIPT):
    a = secs.setdefault(sp['section'], [pr['start'] - 0.9, pr['end']])
    a[1] = pr['end']
order = list(secs)
for k in range(len(order) - 1):
    secs[order[k]][1] = secs[order[k + 1]][0]
secs[order[0]][0] = 0.0
secs[order[-1]][1] = DUR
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

# ------------------------------------------------------------------ MUSIC: one character per section
SEC = {
    # sec: (bpm, chord progression, arpeggio velocity, pad cutoff, pulse level)
    'intro': (100, [['D2', 'A2', 'F3', 'C4'], ['A#1', 'F2', 'D3', 'A3'], ['F1', 'C2', 'A2', 'E3'], ['C2', 'G2', 'E3', 'G3']], 0.18, (350, 1100), 0.35),
    'ch1': (108, [['D2', 'A2', 'F3', 'C4'], ['A#1', 'F2', 'D3', 'A3'], ['G1', 'D2', 'A#2', 'F3'], ['A1', 'E2', 'C#3', 'E3']], 0.24, (400, 1300), 0.6),
    'ch2': (114, [['A1', 'E2', 'C3', 'G3'], ['F1', 'C2', 'A2', 'E3'], ['D2', 'A2', 'F3', 'C4'], ['E2', 'B2', 'G#3', 'B3']], 0.28, (450, 1500), 0.8),
    'ch3': (108, [['B1', 'F#2', 'D3', 'A3'], ['G1', 'D2', 'B2', 'F#3'], ['E2', 'B2', 'G3', 'D4'], ['F#2', 'C#3', 'A#3', 'C#4']], 0.24, (380, 1200), 0.65),
    'ch4': (116, [['D2', 'A2', 'F#3', 'E4'], ['B1', 'F#2', 'D3', 'A3'], ['G1', 'D2', 'B2', 'F#3'], ['A1', 'E2', 'C#3', 'E3']], 0.32, (600, 2200), 0.85),
    'ch5': (118, [['G2', 'D3', 'B3', 'F#4'], ['E2', 'B2', 'G3', 'D4'], ['C2', 'G2', 'E3', 'B3'], ['D2', 'A2', 'F#3', 'A3']], 0.3, (550, 2000), 0.9),
    'ch6': (122, [['E2', 'B2', 'G#3', 'D#4'], ['C#2', 'G#2', 'E3', 'B3'], ['A1', 'E2', 'C#3', 'G#3'], ['B1', 'F#2', 'D#3', 'F#3']], 0.33, (700, 2600), 1.0),
    'ch7': (124, [['D2', 'A2', 'F#3', 'D4'], ['A1', 'E2', 'C#3', 'A3'], ['B1', 'F#2', 'D3', 'B3'], ['G1', 'D2', 'B2', 'G3']], 0.34, (750, 2800), 1.0),
    'concl': (112, [['D2', 'A2', 'F#3', 'E4'], ['G1', 'D2', 'B2', 'F#3'], ['B1', 'F#2', 'D3', 'A3'], ['A1', 'E2', 'C#3', 'E3']], 0.33, (800, 3200), 0.8),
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
        step = b / 4 if sec != 'intro' else b / 2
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
                MUS.add(A.tick(1.9, 0.04, 0.12), tn + b / 2, 0.08 * pulse)
                MUS.add(A.tick(2.6, 0.02, 0.05), tn + b / 4, 0.035 * pulse)
                MUS.add(A.tick(2.6, 0.02, 0.05), tn + 3 * b / 4, 0.035 * pulse)
        # felt-piano motif on every other bar
        if j % 2 == 0:
            for m_, dt in enumerate((0, b, b * 2.5)):
                if tb + dt < t1:
                    MUS.add(A.felt_piano(up(ch[(m_ + 1) % 4], 1 if m_ else 1), 0.32, 2.2), tb + dt, 0.22, send=0.55)
    if sec in ('ch6', 'ch7', 'concl'):
        MUS.add(A.strings([up(n_) for n_ in prog[0][1:]], t1 - t0, 3.0, 2.0, 3200, 300 + k), t0, 0.07, send=0.5)
    MUS.add(A.reverse_swell(1.2, 300, 5000) * 0.5, t0 - 1.2, 0.3)
    MUS.add(A.boom(0.7, 2.6, 58, 32, 0.8) * 0.6, t0, 0.42, send=0.3, label=f'section {sec}')
MUS.add(A.rumble(DUR, 2.0, 3.0, 70) * 0.35, 0.0, 0.3)

# ------------------------------------------------------------------ SOUND DESIGN: transitions + key reveals
TRS = {'whipL': lambda: A.whoosh(0.34, 700, 6000, 0.7, -0.7) * 0.5, 'whipR': lambda: A.whoosh(0.34, 700, 6000, -0.7, 0.7) * 0.5,
       'whipU': lambda: A.whoosh(0.34, 400, 4500, 0, 0) * 0.5, 'zoom': lambda: A.reverse_swell(0.36, 500, 7000) * 0.45,
       'iris': lambda: A.whoosh(0.42, 1500, 7500, 0, 0) * 0.35, 'flash': lambda: A.boom(0.5, 1.4, 80, 45, 0.3) * 0.5,
       'glitch': lambda: glitch_sfx(), 'punch': lambda: A.kick(0.55) * 0.5}


def glitch_sfx():
    n = int(0.24 * SR)
    x = A.RNG.standard_normal(n) if hasattr(A, 'RNG') else np.random.default_rng(3).standard_normal(n)
    gate = (np.floor(np.arange(n) / (SR * 0.018)) % 2).astype(np.float32)
    return (A.filt(x * gate, 'bandpass', [900, 5000]) * np.exp(-np.arange(n) / (SR * 0.12)) * 0.35).astype(np.float32)


def pop(f=1200, vel=1.0):
    n = int(0.2 * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel


prev_g = None
for i, s in enumerate(SH):
    if i == 0:
        continue
    tr = s['tr']
    SFX.add(TRS[tr](), s['t0'] - (0.0 if tr in ('punch', 'glitch') else 0.04), 0.26 if tr != 'punch' else 0.18, label=f"{tr} -> {s['scene']}")
    q = T['shots'][i]
    if q['g'] != q['s']:
        continue  # re-framed cut of the same beat: no new reveal sound
    sc, d, t0 = s['scene'], q['P'].get('__gd', s['t1'] - s['t0']), s['t0']
    if sc in ('SalaryVsBalance', 'Upgrades', 'Automate', 'Starts'):
        for n in range(6):
            SFX.add(pop(900 + n * 110, 0.4), t0 + 0.3 + n * min(0.4, d / 7), 0.14)
    elif sc in ('System',):
        for n in range(q['P'].get('upto', 4)):
            SFX.add(A.wood_click(1.0 + 0.1 * n), t0 + 0.35 + n * d * 0.7 / 4, 0.16)
    elif sc in ('Tank', 'River', 'TwoTanks', 'Jars', 'Flow'):
        SFX.add(A.air(min(2.5, d), 0.4, 0.9)[:, 0] * 0.3, t0 + 0.2, 0.14)
    elif sc in ('Compound', 'Creep', 'TwoEarners', 'Adaptation', 'Risk', 'MonthEnd'):
        SFX.add(A.riser(min(2.4, d * 0.7), 180, 900) * 0.3, t0 + 0.3, 0.12)
    elif sc in ('RaiseSplit',):
        for n in range(4):
            SFX.add(A.whoosh(0.3, 500, 3000, -0.4 + n * 0.3, 0.4) * 0.3, t0 + d * 0.62 + n * 0.08, 0.16)
        SFX.add(A.tick(1.4, 0.05, 0.25), t0 + 0.8, 0.12)
    elif sc in ('Coin', 'AssetLiability', 'Resilience', 'Inflation'):
        for n in range(5):
            SFX.add(A.bell(1760 + n * 80, 0.4, 0.15), t0 + 0.3 + n * min(0.35, d / 7), 0.06)
    elif sc in ('Display', 'Cite', 'ConsumeOwn', 'Neighbours', 'NowVsLater'):
        SFX.add(A.shimmer(['E6', 'B6'], 0.9, 0.02, 0.8), t0 + 0.1, 0.03, send=0.5)
    elif sc == 'BigNumber':
        for n in range(10):
            SFX.add(A.tick(1.5 + 0.08 * n, 0.03, 0.1), t0 + 0.2 + n * min(0.15, d / 14), 0.09)
        SFX.add(A.boom(0.6, 1.8, 70, 40, 0.5) * 0.5, t0 + min(1.8, d * 0.7), 0.35, send=0.3)
        SFX.add(A.shimmer(['A6', 'E7'], 1.2, 0.02, 1.0), t0 + min(1.8, d * 0.7), 0.04, send=0.5)
    elif sc in ('Vortex', 'Tunnel'):
        SFX.add(A.riser(min(2.2, d * 0.8), 200, 1400) * 0.35, t0 + 0.1, 0.14)
    elif sc == 'Flip':
        SFX.add(A.whoosh(0.4, 600, 3000, -0.3, 0.3) * 0.4, t0 + d * 0.45, 0.22)
    elif sc == 'Quote':
        SFX.add(A.reverse_swell(0.5, 400, 5000) * 0.25, t0 - 0.1, 0.12)
    elif sc == 'Title':
        SFX.add(A.boom(1.0, 3.5, 55, 30, 1.0) * 0.7, t0 + 0.05, 0.45, send=0.35, label='TITLE')
        SFX.add(A.shimmer(['D6', 'A6', 'F#7'], 2.4, 0.2, 2.0), t0 + 0.3, 0.05, send=0.6)
    elif sc == 'Finale':
        SFX.add(A.shimmer(['D6', 'A6', 'F#7'], 3.0, 0.4, 2.4), t0 + 0.3, 0.05, send=0.6, label='finale')

# ------------------------------------------------------------------ mix: duck + carve under narration, master narration-ready
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7).astype(np.float32)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.5
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.4
music = A.filt(music, 'highpass', 32, 2).astype(np.float32)
sfx = A.filt(sfx, 'highpass', 30, 2).astype(np.float32)
tt = np.arange(N) / SR
duck = np.ones(N, np.float32)
for pr in PARAS:
    a, b2 = pr['start'], pr['end']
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

# ------------------------------------------------------------------ final mix with the voiceover
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO_PATH, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
M = int(DUR * SR)
v = np.zeros(M, np.float32)
v[: min(M, len(vo))] = vo[:M]
v = A.filt(v, 'highpass', 70, 2).astype(np.float32)
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
bed = master * 10 ** (-8.0 / 20)  # score sits ~8 dB under the voice
final = np.stack([v, v], 1) + bed
g2 = 1.0
for _ in range(4):
    g2 *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(final * g2, -1.2))) / 20)
final = A.limiter(final * g2, -1.2)
A.write24(os.path.join(OUT, 'final-mix.wav'), final)
A.write24(os.path.join(OUT, 'vo-stem.wav'), np.stack([v, v], 1) * g2)
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP')
