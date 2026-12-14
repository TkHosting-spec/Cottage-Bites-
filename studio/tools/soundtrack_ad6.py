"""AD 6: MAKE YOUR FIRST ONLINE DOLLAR (comment-keyword ad): score + sound design + voiceover mix.
B minor -> D major (a key the recent videos and ads did not use): a curious, sparse B minor under the empty display case and the question,
a steady D major pulse once the plan is written down, building through the steps, the prompts and the launch, a near-silent beat
before the price, and a warm resolution on the comment box, winding down with the shutdown. One sound per on-screen action.
Levels: voice -16 LUFS, music bed -21.5 LUFS ducked at most 4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
100 % original, generated in code (tools/audiolib.py).
usage: python3 tools/soundtrack_ad6.py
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

A.reseed(20261214)
rng = np.random.default_rng(96)
TLN = json.load(open('src/ad6/timeline_lines.json'))
WDS = json.load(open('src/ad6/words.json'))
VO_OFF = 0.35
VO, OUT, PUB = 'audio/ad6/paced.wav', 'audio/ad6', 'public/ad6/final.wav'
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


AT = LE(7) + 0.95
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
BPM = 90
b = 60 / BPM
bar = 4 * b
MINOR = ([['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3'], ['D2', 'A2', 'F#3', 'A3'], ['A1', 'E2', 'C#3', 'E3']],
         [['D5', 'F#5', 'B5'], ['D5', 'G5', 'B5'], ['D5', 'F#5', 'A5'], ['C#5', 'E5', 'A5']])
MAJOR = ([['D2', 'A2', 'F#3', 'A3'], ['A1', 'E2', 'C#3', 'E3'], ['B1', 'F#2', 'D3', 'F#3'], ['G1', 'D2', 'B2', 'D3']],
         [['F#5', 'A5', 'D6'], ['E5', 'A5', 'C#6'], ['D5', 'F#5', 'B5'], ['D5', 'G5', 'B5']])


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
    question=wd(0, 'question', 0.5), what=wd(0, 'what', 0.75), sell=wd(0, 'sell', 0.95, nth=2),
    wrote=wd(1, 'wrote', 0.1), today=wd(1, 'today', 0.6), eight=wd(1, 'eight', 0.75), inorder=wd(1, 'in', 0.85),
    narrow=wd(2, 'narrow', 0.15), person=wd(2, 'person', 0.4), five=wd(2, 'five', 0.65), build=wd(2, 'build', 0.9),
    three=wd(3, 'three', 0.05), copy=wd(3, 'copypaste', 0.15), prompts=wd(3, 'prompts', 0.25), outline=wd(3, 'outline', 0.4), draft=wd(3, 'draft', 0.55), pick=wd(3, 'pick', 0.7), holes=wd(3, 'holes', 0.75), buyer=wd(3, 'buyer', 0.95),
    listing=wd(4, 'listing', 0.1), checkout=wd(4, 'checkout', 0.3), promo=wd(4, 'promo', 0.7),
    twenty=wd(5, 'twenty', 0.1), fix=wd(5, 'fix', 0.75), sells=wd(5, 'sells', 0.95),
    seventeen=wd(6, 'seventeenpage', 0.15), forty=wd(6, 'fortyfour', 0.45), download=wd(6, 'download', 0.7), checkout6=wd(6, 'checkout', 0.95),
    comment=wd(7, 'comment', 0.05), plan=wd(7, 'plan', 0.35), send=wd(7, 'send', 0.75), link=wd(7, 'link', 0.95),
)

# 1 the empty case and the question: sparse, curious B minor (piano and a thin pad)
section(0.0, T['wrote'] - 0.3, MINOR, vel=0.75, seed=40, bass=False, ticks=False, step=0.75)
MUS.add(A.supersaw_pad(['B2', 'F#3', 'D4'], 1.2, 0.4, 0.8, (450, 1300), 51), T['wrote'] - 0.9, 0.05, send=0.7)
# 2 the plan is written: a steady D major pulse that builds through the steps, the test, the prompts and the launch kit
section(T['wrote'] - 0.3, LS(3) - 0.1, MAJOR, vel=0.85, seed=60, cut=(900, 3000), step=0.5)
section(LS(3) - 0.1, LE(5) + 0.1, MAJOR, vel=1.0, seed=70, cut=(900, 3400))
# 3 a breath before the price (pad only), then warm and resolved through the comment and the shutdown
MUS.add(A.supersaw_pad(['D3', 'A3', 'F#4'], LS(6) - LE(5) + 1.2, 0.3, 0.9, (600, 1800), 80), LE(5) + 0.1, 0.06, send=0.7)
section(LS(6) + 0.6, BRAND - 0.2, MAJOR, vel=0.85, seed=90, ticks=False, cut=(900, 3400), step=0.66)
MUS.add(A.supersaw_pad(['D3', 'A3', 'D4', 'F#4'], DUR - BRAND + 0.5, 0.5, 2.0, (900, 3400), 95), BRAND - 0.3, 0.1, send=0.6)
for k, nm in enumerate(['A5', 'D6', 'F#6']):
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




# scene arrivals: the light thread carries each scene into the next (a soft rising whoosh each time)
for l in range(1, 8):
    SFX.add(A.whoosh(1.0, 300, 2200, -0.4, 0.4) * 0.3, LE(l - 1) - 0.25, 0.04)
    SFX.add(A.blip(880, 0.2), LE(l - 1) + 0.8, 0.022, send=0.5)

# 0: dust in the spotlight gathers into a question mark
SFX.add(A.air(2.0, 0.6, 1.0), 0.3, 0.012)
SFX.add(A.shimmer(['F#6', 'B6', 'D7'], 1.6, 0.4, 1.0), T['question'] - 0.3, 0.028, send=0.6)
# 1: the plan is written (pen); eight glass steps rise, then light in order (a rising run of blips)
SFX.add(A.pen_scratch(0.5), T['wrote'] + 0.1, 0.03)
SFX.add(A.pen_scratch(0.45), T['wrote'] + 0.8, 0.025)
for i in range(8):
    pop(T['eight'] - 0.15 + i * 0.07, 0.025, 0.8 + 0.05 * i, pan=-0.5 + i * 0.14)
DSC = ['D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C#6', 'D6']
for i, nm in enumerate(DSC):
    SFX.add(A.blip(A.note_hz(nm), 0.16), T['inorder'] - 0.25 + i * 0.09, 0.022, pan=-0.5 + i * 0.14, send=0.4)
# 2: one cube is picked and lifted; five bubbles pop; three ticks
SFX.add(A.whoosh(0.5, 300, 1200, -0.2, 0.0) * 0.3, T['narrow'] - 0.2, 0.035)
thud(T['person'] + 0.45, 0.03)
for i in range(5):
    pop(T['five'] - 0.05 + i * 0.1, 0.03, 1.2 + 0.06 * i, pan=-0.5 + i * 0.25)
for i in (0, 2, 3):
    SFX.add(A.blip(1175, 0.14), T['build'] + 0.15 + i * 0.08, 0.025, pan=-0.5 + i * 0.25, send=0.4)
# 3: three cards slide in; the light types the outline and the draft; the magnifier rings three holes
for cue in ('three', 'copy', 'prompts'):
    flick(T[cue] - 0.1, 0.022)
for j in range(5):
    SFX.add(A.tick(2.4, 0.015, 0.08), T['outline'] + j * 0.12, 0.016, pan=-0.3)
for j in range(6):
    SFX.add(A.tick(2.2, 0.015, 0.08), T['draft'] + j * 0.12, 0.016)
SFX.add(A.whoosh(0.5, 500, 1600, 0.0, 0.3) * 0.3, T['pick'] - 0.3, 0.03)
for j in range(3):
    SFX.add(A.pen_scratch(0.12), T['holes'] + j * 0.22, 0.022, pan=0.1)
# 4: the listing page rises; the checkout lock clicks shut; the promo video starts
flick(T['listing'] - 0.1, 0.025)
SFX.add(A.wood_click(1.5), T['checkout'] + 0.55, 0.05)
SFX.add(A.tick(2.6, 0.02, 0.1), T['checkout'] + 0.6, 0.03)
SFX.add(A.blip(784, 0.2), T['promo'] + 0.05, 0.025, send=0.4)
# 5: twenty messages leave the phone (a soft swish each); the chart turns upward
for i in range(20):
    SFX.add(A.whoosh(0.35, 900, 2600, -0.3, 0.6) * 0.3, T['twenty'] - 0.1 + i * 0.075, 0.009)
SFX.add(A.riser(1.2, 300, 900) * 0.4, T['fix'] - 0.1, 0.02)
SFX.add(A.blip(1320, 0.25), T['sells'] + 0.6, 0.025, send=0.5)
# 6: the pages fan in and gather; the price lands; the download fills, a tick
for j in range(8):
    flick(T['seventeen'] - 0.55 + j * 0.07, 0.018)
SFX.add(A.whoosh(0.6, 400, 1800, -0.2, 0.2) * 0.3, T['forty'] - 0.6, 0.035)
SFX.add(A.bell('D6', 1.2, 0.4), T['forty'] + 0.05, 0.03, send=0.5)
SFX.add(A.riser(1.0, 400, 1200) * 0.4, T['download'] - 0.1, 0.018)
SFX.add(A.blip(1568, 0.2), T['checkout6'] + 0.4, 0.03, send=0.5)
# 7: P-L-A-N typed, then sent
for j in range(4):
    SFX.add(A.tick(2.6, 0.02, 0.12), T['comment'] + 0.1 + j * (T['plan'] + 0.35 - T['comment'] - 0.1) / 4, 0.025, pan=0.1)
SFX.add(A.whoosh(0.5, 800, 3000, 0.0, 0.6) * 0.3, T['send'], 0.04)
SFX.add(A.blip(1175, 0.2), T['send'] + 0.05, 0.03, send=0.5)
SFX.add(A.bell('D6', 3.0, 1.2), BRAND + 0.1, 0.07, send=0.6)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 2.4, 0.1, 1.8), BRAND + 0.1, 0.03, send=0.6)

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
