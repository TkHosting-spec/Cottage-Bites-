"""WHEN NOBODY CLAPS: score + sound design + voiceover mix.
A score that follows the story in a new key (D minor / F major; the last videos used A-flat major, E major, D major): a quiet,
sparse D minor for the empty hall and the phone that reads zero, near silence on "nobody did", a soft minor pulse under
"no applause", one held chord on "here's how I see it", a steady F major build as the invisible work and your own score
grow, and a resolution on "proud of the work", winding down with the shutdown. Every on-screen action has its own sound,
timed from the voice's word times.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_claps.py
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

A.reseed(20261218)
rng = np.random.default_rng(91)
TLN = json.load(open('src/claps/timeline_lines.json'))
WDS = json.load(open('src/claps/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/claps/paced.wav', 'audio/claps', 'public/claps/final.wav'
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


AT = LE(9) + 0.95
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
BPM = 80
b = 60 / BPM
bar = 4 * b
MINOR = ([['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3'], ['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3']],
         [['D5', 'F5', 'A5'], ['D5', 'F5', 'A#5'], ['C5', 'F5', 'A5'], ['C5', 'E5', 'G5']])
MAJOR = ([['F1', 'C2', 'A2', 'C3'], ['C2', 'G2', 'E3', 'G3'], ['D2', 'A2', 'F3', 'A3'], ['A#1', 'F2', 'D3', 'F3']],
         [['A4', 'C5', 'F5'], ['G4', 'C5', 'E5'], ['A4', 'D5', 'F5'], ['A#4', 'D5', 'F5']])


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


T = dict(
    proud=wd(0, 'proud', 0.5), nobody=wd(0, 'nobody', 0.6), post=wd(1, 'post', 0.8),
    big=wd(2, 'big', 0.3), checked=wd(2, 'checked', 0.6), smaller=wd(3, 'smaller', 0.9),
    work=wd(4, 'work', 0.2), effort=wd(4, 'effort', 0.5), applause=wd(4, 'applause', 0.9),
    notice=wd(5, 'notice', 0.4), control=wd(5, 'control', 0.7), notyou=wd(5, 'not', 0.9, 2),
    invisible=wd(6, 'invisible', 0.2), savings=wd(6, 'savings', 0.35), business=wd(6, 'business', 0.6), skill=wd(6, 'skill', 0.85),
    score=wd(7, 'score', 0.3), write=wd(7, 'write', 0.5), tick=wd(7, 'tick', 0.8), late=wd(8, 'late', 0.9),
    proud2=wd(9, 'proud', 0.3), work2=wd(9, 'work', 0.5),
)

# 1 the empty hall, the workout post, the phone reading zero: sparse D minor
section(0.0, LS(3) - 0.2, MINOR, vel=0.75, seed=40, bass=False, ticks=False, step=0.75)
# 2 "nobody did": near silence, one low held chord
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3'], LS(4) - LS(3) + 0.6, 0.8, 1.0, (400, 1200), 51), LS(3) - 0.25, 0.055, send=0.7)
# 3 "same work, same effort, no applause": a soft minor pulse
section(LS(4) - 0.1, LS(5) - 0.2, MINOR, vel=0.85, seed=52, cut=(800, 2400))
# 4 "here's how I see it": one held chord, one note on "not you"
MUS.add(A.supersaw_pad(['A#1', 'F2', 'D3'], LS(6) - LS(5) + 0.6, 0.8, 1.0, (450, 1300), 61), LS(5) - 0.25, 0.06, send=0.7)
MUS.add(A.felt_piano('F5', 0.5, 4.0), T['notyou'] - 0.05, 0.16, send=0.8)
# 5 the invisible work, your own score, the late applause: a steady F major build
section(LS(6) - 0.1, LS(9) - 0.2, MAJOR, vel=0.95, seed=70, cut=(900, 3200))
# 6 the last line resolves, then the shutdown
section(LS(9) - 0.1, BRAND - 0.2, MAJOR, vel=0.9, seed=90, ticks=False, cut=(900, 3400))
MUS.add(A.supersaw_pad(['F2', 'C3', 'F3', 'A3'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['C6', 'F6', 'A6']):
    MUS.add(A.felt_piano(nm, 0.42, 3.0), BRAND + k * 0.4, 0.2, send=0.65)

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



# scene arrivals: one soft whoosh per scene change
for l in range(1, 10):
    whoosh(LS(l) - 0.6, 0.8, 0.04)

# 0: the hall lights flick on; the trophy glints on "proud"; the seats dim on "nobody"
SFX.add(A.tick(1.2, 0.03, 0.2), 0.05, 0.04)
SFX.add(A.shimmer(['D7', 'F7', 'A7'], 1.2, 0.05, 0.9), T['proud'] - 0.1, 0.03, send=0.5)
SFX.add(A.air(1.4, 0.3, 1.0), T['nobody'] - 0.3, 0.014)
# 1: the phone rises, the cursor hovers over POST
SFX.add(A.whoosh(0.7, 300, 1400, 0.3, 0.2) * 0.3, LS(1) + 0.3, 0.04)
pop(T['post'] - 0.05, 0.03, 1.2, pan=0.3)
# 2: the last block lands on the tower; the phone spins, reads zero
SFX.add(A.whoosh(0.5, 200, 900, -0.3, -0.3) * 0.3, T['big'] - 0.3, 0.04)
thud(T['big'] + 0.06, 0.06, pan=-0.3)
for j in range(6):
    SFX.add(A.tick(2.2, 0.02, 0.08), T['checked'] + j * 0.12, 0.022, pan=0.3)
SFX.add(A.blip(330, 0.3), T['checked'] + 0.9, 0.03, pan=0.3, send=0.4)
# 3: the light narrows, the trophy shrinks
SFX.add(A.whoosh(1.2, 120, 600, 0.0, 0.0) * 0.3, T['smaller'] - 0.7, 0.04)
# 4: block after block on two identical walls; the applause meter flickers once and dies
for k, p in (('work', -0.3), ('effort', 0.2)):
    for j in range(4):
        pop(T[k] - 0.4 + j * 0.12, 0.028, 0.7 + 0.05 * j, pan=p)
SFX.add(A.blip(660, 0.1), T['applause'] + 0.1, 0.02, pan=0.5, send=0.3)
# 5: the switch in the audience flips; your lamp goes dark
SFX.add(A.wood_click(1.4), T['control'] - 0.05, 0.06, pan=0.4)
SFX.add(A.boom(0.3, 0.5, 90, 50), T['control'] + 0.05, 0.035, pan=-0.3)
SFX.add(A.shimmer(['F6', 'A6', 'C7'], 1.2, 0.05, 0.9), T['notyou'], 0.02, send=0.5)
# 6: savings, the empty shop, the wheel: each lights in turn
for k, p in (('savings', -0.4), ('business', 0.0), ('skill', 0.4)):
    SFX.add(A.blip(587, 0.16), T[k] - 0.1, 0.03, pan=p, send=0.4)
for j in range(5):
    clink(T['savings'] + j * 0.22, 0.02, pan=-0.4)
# 7: the tally clicks, the list fills, ticks
n_clicks = int((LE(7) + 0.4 - T['score']) * 2.6)
for j in range(n_clicks):
    SFX.add(A.wood_click(1.6), T['score'] + (j + 0.5) / 2.6, 0.024, pan=-0.3)
flick(T['write'], 0.04)
for j in range(3):
    SFX.add(A.blip(784 + 90 * j, 0.12), T['tick'] - 0.1 + j * 0.22, 0.03, pan=0.3, send=0.3)
# 8: the hourglass runs; one seat lights up, late
SFX.add(A.air(2.0, 0.3, 1.0), LS(8), 0.012)
SFX.add(A.shimmer(['A6', 'C7', 'F7'], 1.6, 0.05, 1.2), T['late'] - 0.1, 0.03, send=0.6)
# 9: the trophy lights up for no one, "proud of the work"
SFX.add(A.shimmer(['F6', 'A6', 'C7'], 2.0, 0.1, 1.4), T['proud2'], 0.035, send=0.6)
SFX.add(A.bell('F5', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['C6', 'F6', 'A6'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
