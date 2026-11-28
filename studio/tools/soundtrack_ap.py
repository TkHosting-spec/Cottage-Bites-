"""AUTOPILOT IS BUILDING YOUR LIFE — original score + sound design, synced to src/quiet (73 s, VO-ready).

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a bright flash-forward (money rain) → tape-rewind → sparse, minor-key piano over a soft pulse while the
money drains away and the months come up empty → the order flips and the harmony lifts to major → a steady
groove builds with the compounding curve → riser → tagline hit → logo chime.
Mastered to −14 LUFS / −1.2 dBTP, plus a VO bed (voice band carved, −6 dB).
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261212)
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
import os as _os
_WARP = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src/autopilot/warp.json')))
_KO = [q[0] for q in _WARP['knots']]
_KN = [q[1] for q in _WARP['knots']]
DUR = round(_WARP['duration'] + (3.0 if _os.environ.get("BRANDED") else 0.0), 2)


def W(t):
    """original 70 s clock -> the faster, voice-timed clock"""
    return float(np.interp(t, _KO, _KN))


N = int(DUR * SR)
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None, raw=False):
        if not raw:
            t = W(t)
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
BPM = 100
b = 60 / BPM
bar = 4 * b
MIN = [['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['G1', 'D2', 'A#2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
MAJ = [['D2', 'A2', 'F#3', 'A3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['A1', 'E2', 'C#3', 'E3']]
PMIN = [['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5'], ['G4', 'A#4', 'D5'], ['A4', 'C#5', 'E5']]
PMAJ = [['A4', 'D5', 'F#5'], ['B4', 'D5', 'F#5'], ['G4', 'B4', 'D5'], ['A4', 'C#5', 'E5']]


def section(t0, t1, prog, piano, kick=False, pulse=True, vel=1.0, cut=(400, 1400), seed=1):
    t0, t1 = W(t0), W(t1)
    t, n = t0, 0
    while t < t1 - 0.05:
        ch = prog[n % 4]
        dd = min(bar, t1 - t)
        MUS.add(A.supersaw_pad(ch[1:], dd + 0.6, 0.6, 0.9, cut, seed + n), t, 0.07 * vel, send=0.55, raw=True)
        MUS.add(A.bass_note(ch[0], dd * 0.95, 180, 0.7), t, 0.18 * vel, raw=True)
        for j, nm in enumerate(piano[n % 4]):
            MUS.add(A.felt_piano(nm, 0.38, 3.0), t + j * b * 0.66, 0.19 * vel, pan=(j - 1) * 0.3, send=0.65, raw=True)
        for j in range(8):
            tj = t + j * b / 2
            if tj >= t1:
                break
            if pulse:
                MUS.add(A.tick(1.5, 0.04, 0.2), tj, 0.03 * vel, pan=0.2 if j % 2 else -0.2, raw=True)
            if kick and j % 4 == 0:
                MUS.add(A.kick(0.45), tj, 0.17 * vel, raw=True)
        t += bar
        n += 1


CUTS = [9.6, 19.4, 30.4, 41.4, 52.4, 63.0]
for c in CUTS:
    SFX.add(A.whoosh(0.8, 300, 1700, -0.4, 0.4) * 0.22, c - 0.4, 0.07)
# 0–9 · the loop: a mechanical pulse, clicks each lap
section(0.0, 9.6, MIN, PMIN, kick=True, pulse=True, vel=0.85, seed=10)
for k in range(14):
    SFX.add(A.wood_click(1.1), 0.25 + k * 0.62, 0.06, pan=((k % 2) * 2 - 1) * 0.3, label='lap click' if k == 0 else None)
SFX.add(A.boom(0.5, 2.0, 60, 34), 3.2, 0.12, label='YOUR LIFE IS ON AUTOPILOT')
# 9.6–19 · the day: ticking clock, alarm, buzz
section(9.6, 19.4, MIN, PMIN, pulse=True, vel=0.8, seed=20)
for k in range(30):
    SFX.add(A.tick(1.7, 0.03, 0.4), 9.7 + k * 0.32, 0.03)
for k in range(4):
    SFX.add(A.blip(1800, 0.05), 9.8 + k * 0.12, 0.04, label='alarm' if k == 0 else None)
for k in range(5):
    SFX.add(A.blip(700, 0.06), 15.1 + k * 0.1, 0.03, label='buzz' if k == 0 else None)
# 19–30 · contradiction
section(19.4, 30.4, MIN, PMIN, pulse=True, vel=0.9, seed=30)
SFX.add(A.riser(1.6, 200, 900), 20.4, 0.05, label='goal path')
SFX.add(A.boom(0.6, 2.2, 52, 30), 24.2, 0.12, label='HABITS SAY ANOTHER')
# 30–41 · repetition: a quickening pulse
section(30.4, 41.4, MAJ, PMAJ, pulse=True, vel=0.9, cut=(600, 2200), seed=40)
t, k = 30.8, 0
while t < 40.2:
    SFX.add(A.tick(2.0, 0.025, 0.3), t, 0.035)
    t += max(0.07, 0.5 * (1 - (t - 30.8) / 10.5))
# 41–52 · intervention: the switch
SFX.add(A.wood_click(0.6), 41.9, 0.18, label='autopilot OFF')
SFX.add(A.boom(0.4, 1.8, 48, 30), 41.9, 0.1)
section(42.2, 52.4, MAJ, PMAJ, pulse=False, vel=0.8, cut=(700, 2400), seed=50)
SFX.add(A.whoosh(1.2, 600, 2400, 0.3, -0.3) * 0.2, 45.3, 0.08, label='lens')
# 52–63 · new direction: steady groove, ticks for each completed step
section(52.4, 63.0, MAJ, PMAJ, kick=True, pulse=True, vel=1.05, cut=(900, 3000), seed=60)
for i in range(6):
    SFX.add(A.bell('A6', 0.8, 0.2), 55.8 + i * 0.7 + 0.5, 0.05, label='step done' if i == 0 else None)
# 63–70 · switch thrown, the climb
SFX.add(A.wood_click(0.7), 64.2, 0.16, label='switch')
SFX.add(A.riser(4.0, 160, 1500), 65.0, 0.08)
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], 6.6, 0.8, 2.6, (900, 3400), 70), 63.0, 0.11, send=0.6)
MUS.add(A.strings(['D4', 'A4', 'F#5'], 6.4, 1.6, 2.4, 3000, 71), 63.2, 0.07, send=0.6)
for k, nm in enumerate(['A4', 'D5', 'F#5', 'A5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.2), 63.4 + k * 0.55, 0.22, send=0.65)
MUS.add(A.bass_note('D1', 6.0, 160, 0.8), 63.0, 0.18)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 3.0, 0.3, 2.0), 66.6, 0.05, send=0.6, label='CHOOSE THE DIRECTION')
if _os.environ.get('BRANDED'):
    SFX.add(A.bell('D6', 3.0, 1.2), 70.3, 0.1, send=0.6, label='brand')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(2.4, 0.9, 0.45, 0.02, 9)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
ARC = [(0, -2.5), (W(9.6), -3.5), (W(30), -3.0), (W(41.9), -4.0), (W(52.4), -2.5), (W(63), -1.5), (W(69), -2.5), (DUR, -12)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b_ for _, b_ in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(1.2 * SR)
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
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)
for name, x in (('soundtrack-music-only.wav', mu), ('sound-effects-only.wav', sx), ('final-mix-no-voiceover.wav', master), ('vo-bed.wav', bed)):
    A.write24(os.path.join(OUT, name), x)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
print(f'master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues')
