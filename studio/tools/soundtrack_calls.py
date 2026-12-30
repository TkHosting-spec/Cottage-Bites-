"""Call ads (Ad 14, Ad 15): the house score for a voiced ad, from the paced voice timings.
A cool, thin minor under the problem lines, one held chord with a single note on the reframe line, the major key opening from
the offer, the resolution on the CTA, then the shutdown; a whoosh on each camera move, a soft click as each object appears, and
the crown ching on the end card (own level, about 8 dB above the music around it, as on When Nobody Claps).
Voice -16 LUFS, music -21.5 LUFS ducked <= -4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_calls.py <proj> <reframe line> <offer line>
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

A.reseed(20261222)
rng = np.random.default_rng(222)
PROJ, REF, OFFER = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
TLN = json.load(open(f'src/{PROJ}/timeline_lines.json'))
WDS = json.load(open(f'src/{PROJ}/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = f'audio/{PROJ}/paced.wav', f'audio/{PROJ}', f'public/{PROJ}/final.wav'
os.makedirs(os.path.dirname(PUB), exist_ok=True)
LS = lambda l: TLN[l][0] + VO_OFF  # noqa: E731
LE = lambda l: TLN[l][1] + VO_OFF  # noqa: E731
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")  # noqa: E731


def wd(l, s, frac=0.5, nth=1):
    alts = s.split('|')
    for w in WDS[l]:
        if norm(w[0]) in alts:
            nth -= 1
            if nth == 0:
                return max(w[1] + VO_OFF, LS(l))
    return LS(l) + (LE(l) - LS(l)) * frac


NL = len(TLN)
AT = LE(NL - 1) + 0.95
DUR = AT + 6.3
BRAND = AT + 0.5
OFF = VO_OFF
N = int(DUR * SR) + SR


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

# ------------------------------------------------------------------ music: sections that follow the story
BPM = 74
b = 60 / BPM
bar = 4 * b
MINOR = ([['C2', 'G2', 'D#3', 'G3'], ['G#1', 'D#2', 'C3', 'D#3'], ['F1', 'C2', 'G#2', 'C3'], ['G1', 'D2', 'B2', 'D3']],
         [['C4', 'D#4', 'G4'], ['C4', 'D#4', 'G#4'], ['C4', 'F4', 'G#4'], ['B3', 'D4', 'G4']])
MAJOR = ([['D#2', 'A#2', 'G3', 'A#3'], ['A#1', 'F2', 'D3', 'F3'], ['C2', 'G2', 'D#3', 'G3'], ['G#1', 'D#2', 'C3', 'D#3']],
         [['G4', 'A#4', 'D#5'], ['F4', 'A#4', 'D5'], ['G4', 'C5', 'D#5'], ['G#4', 'C5', 'D#5']])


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



# ------------------------------------------------------------------ music: sections that follow the story
section(0.0, LS(REF) - 0.2, MINOR, vel=0.74, seed=40, step=0.5, cut=(700, 2300))
MUS.add(A.supersaw_pad(['C2', 'G2', 'D#3'], LS(REF + 1) - LS(REF) + 0.6, 0.8, 1.0, (420, 1200), 61), LS(REF) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('G4', 0.5, 4.0), (LS(REF) + LE(REF)) / 2, 0.16, send=0.8)
if OFFER > REF + 1:
    section(LS(REF + 1) - 0.1, LS(OFFER) - 0.2, MINOR, vel=0.7, seed=44, step=0.66, cut=(700, 2200), ticks=False)
section(LS(OFFER) - 0.1, LS(NL - 1) - 0.2, MAJOR, vel=0.9, seed=48, cut=(900, 3000), step=0.66)
section(LS(NL - 1) - 0.1, BRAND - 0.2, MAJOR, vel=0.95, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['D#2', 'A#2', 'D#3', 'G3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A#4', 'D#5', 'G5']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

# ------------------------------------------------------------------ sound design
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
for l in range(1, NL):
    SFX.add(A.whoosh(0.8, 300, 1500, 0.4 if l % 2 else -0.4, -0.3 if l % 2 else 0.3) * 0.3, LE(l - 1) + 0.05, 0.045)
for l in range(NL):
    SFX.add(A.wood_click(1.0 + 0.05 * (l % 4)), LS(l) - 0.25, 0.045, pan=0.15 if l % 2 else -0.15)
SFX.add(A.riser(0.9, 400, 1600) * 0.35, BRAND - 0.8, 0.012)
SFX.add(A.bell('D#5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
CH = Bus()  # the crown ching has its own level, set after the SFX bus is levelled
CH.add(A.bell('D6', 3.5, 1.2), BRAND + 0.1, 1.0, send=0.6)
CH.add(A.bell('A#6', 2.2, 0.7), BRAND + 0.12, 0.3, send=0.7)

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
ch = CH.x + np.stack([fftconvolve(CH.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.45
ch = ch[:M]
w0, w1 = int((BRAND - 1.6) * SR), int((BRAND - 0.1) * SR)
lvl = np.sqrt(np.mean((music * duck[:, None] + sfx)[w0:w1] ** 2)) + 1e-9
cw = slice(int((BRAND + 0.1) * SR), int((BRAND + 0.9) * SR))
ch *= lvl / (np.sqrt(np.mean(ch[cw] ** 2)) + 1e-9) * 10 ** (8 / 20)  # ching about 8 dB above the music around it
bed = music * duck[:, None] + sfx + ch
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
