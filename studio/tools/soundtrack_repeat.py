"""THE HABITS YOU REPEAT ARE DECIDING YOUR FUTURE — original documentary score, sound design and final mix (house sound).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries, AI music services or third-party recordings.
Sections follow the narration (intro, seven chapters, conclusion), each with its own key, tempo feel and instrumentation.
The music is carved around the narration (voice band reduced, ducked) and mixed with the Manus/Algenib voiceover.

usage: python3 tools/soundtrack_repeat.py src/repeat/timeline.json audio/voices/habits-lines-paced.json audio/voices/habits-paced.wav audio/repeat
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

A.reseed(20261203)
T = json.load(open(sys.argv[1]))
PARAS = [dict(i=i, start=a, end=b) for i, (a, b) in enumerate(json.load(open(sys.argv[2])))]
VO_PATH = sys.argv[3]
OUT = sys.argv[4]
os.makedirs(OUT, exist_ok=True)
DUR = float(T['duration'])
N = int(DUR * SR) + SR
BOUNDS = [(0, 'intro'), (5, 'ch1'), (13, 'ch2'), (20, 'ch3'), (29, 'ch4'), (36, 'ch5'), (45, 'ch6'), (52, 'concl')]
SCRIPT = [dict(section=[nm for k0, nm in BOUNDS if k0 <= i][-1]) for i in range(len(PARAS))]
BRAND = float(T.get('brand', DUR))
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

# ------------------------------------------------------------------ MUSIC: the Wealth Is Quieter v2 sound
# felt-piano chord arpeggios over a warm supersaw pad and sub bass, a soft tick pulse, kick added later;
# D minor while the problem is explained (intro to ch3), lifting to D major for the answers (ch4 onwards).
BPM = 84
b = 60 / BPM
bar = 4 * b
MIN = [['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['G1', 'D2', 'A#2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
MAJ = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
PMIN = [['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5'], ['G4', 'A#4', 'D5'], ['A4', 'C#5', 'E5']]
PMAJ = [['A4', 'D5', 'F#5'], ['B4', 'D5', 'F#5'], ['G4', 'B4', 'D5'], ['A4', 'C#5', 'E5']]


def section(t0, t1, prog, piano, kick=False, pulse=True, vel=1.0, cut=(400, 1400), seed=1):
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        dd = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55)
        MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel)
        for j, nm in enumerate(piano[n % 4]):
            if t + j * b * 0.66 < t1:
                MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * 0.66, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            if pulse:
                MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2)
            if kick and j % 4 == 0:
                MUS.add(A.kick(0.45), tj, 0.17 * vel)
        t += bar
        n += 1


PLANS = {'intro': (MIN, PMIN, False, False, 0.8, (400, 1400)), 'ch1': (MIN, PMIN, False, True, 0.85, (400, 1400)),
         'ch2': (MIN, PMIN, False, True, 0.9, (420, 1500)), 'ch3': (MIN, PMIN, False, True, 0.9, (420, 1500)),
         'ch4': (MAJ, PMAJ, False, True, 0.9, (600, 2000)), 'ch5': (MAJ, PMAJ, True, True, 0.95, (700, 2400)),
         'ch6': (MAJ, PMAJ, True, True, 1.0, (800, 2800)),
         'concl': (MAJ, PMAJ, False, True, 0.95, (900, 3200))}
for k, sec in enumerate(order):
    t0, t1 = secs[sec]
    prog, pn, kick, pulse, vel, cut = PLANS[sec]
    section(t0, t1, prog, pn, kick=kick, pulse=pulse, vel=vel, cut=cut, seed=10 + k * 10)
    if k:
        SFX.add(A.boom(0.5, 2.5, 46, 28), t0, 0.12, label=f'section {sec}')
# closing swell
tf = BRAND - 7.0
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 9.0, 0.8, 3.0, (900, 3400), 70), tf, 0.1, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'F#5'], 8.8, 1.6, 2.6, 3000, 71), tf + 0.2, 0.07, send=0.6)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 3.0, 0.3, 2.0), tf + 3.0, 0.05, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN (Quiet2 palette: soft and tactile)
for i, s in enumerate(SH):
    if i == 0:
        continue
    q = T['shots'][i]
    if q['g'] != q['s']:
        continue  # same stage, camera re-frame: silent
    SFX.add(A.whoosh(0.9, 300, 1500, -0.3, 0.3) * 0.18, s['t0'] - 0.1, 0.07)  # camera flying to the next stage
    sc, d, t0 = s['scene'], q['P'].get('__gd', s['t1'] - s['t0']), s['t0'] + 0.6
    if sc in ('Accumulate', 'Volunteers', 'Record', 'Tracker', 'Chain', 'Megastudy', 'Overhaul', 'Shrink', 'Routine', 'SmallThings', 'Singles'):
        for n in range(6):
            SFX.add(A.wood_click(0.8 + n * 0.03), t0 + 0.2 + n * min(0.4, d / 7), 0.06, pan=(-1) ** n * 0.4)
    elif sc in ('DayRing', 'Plateau', 'Leak', 'Reach'):
        for n in range(12):
            SFX.add(A.tick(2.2, 0.03, 0.4), t0 + 0.1 + n * min(0.12, d / 16), 0.04, pan=((n % 5) - 2) * 0.3)
        SFX.add(A.bell('A6', 0.6, 0.15), t0 + min(1.8, d * 0.7) - 0.5, 0.04)
    elif sc in ('Loop3', 'Groove', 'Cues', 'EvidenceJar', 'Thousands', 'FutureLine', 'Reflection'):
        for n in range(6):
            SFX.add(A.bell('A6', 0.5, 0.12), t0 + 0.3 + n * 0.37, 0.025)
    elif sc in ('StraightLine', 'Diverge', 'Bypass', 'Maze', 'Willpower', 'Slope'):
        SFX.add(A.riser(min(3.0, d * 0.7), 160, 1300), t0, 0.06)
    elif sc in ('Popcorn', 'Norms', 'NewHome', 'OneTap', 'Reminders'):
        for n in range(8):
            SFX.add(A.blip(1100 + (n * 83) % 500, 0.08), t0 + d * 0.3 + n * 0.12, 0.02, pan=((n % 7) - 3) * 0.2)
    elif sc in ('Observer', 'DecisionPattern', 'Stacking', 'EasyStart', 'OneChange', 'LookAt', 'BeforeDecide', 'AmbitionScale', 'Difficulty', 'Knot', 'TwoLanes', 'RewardCost', 'Twins', 'Quote'):
        SFX.add(A.bell('D6', 1.2, 0.5), t0 + 0.2, 0.04, send=0.5)
    elif sc == 'Chapter':
        SFX.add(A.boom(0.6, 2.4, 50, 30), t0 - 0.5, 0.1, label='chapter')
        SFX.add(A.shimmer(['D6', 'A6'], 1.6, 0.1, 1.4), t0, 0.035, send=0.6)
# crown end card: bell + shimmer as the logo resolves
SFX.add(A.bell('D6', 3.0, 1.2), BRAND + 0.3, 0.07, send=0.6, label='crown')
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 3.0, 0.2, 2.2), BRAND + 0.35, 0.05, send=0.6)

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
