"""AD 10 v7: THE INVISIBLE SKILL YOU'RE MISSING (voiced, after the client's kinetic-type reference), score + sound design.
Follows the story: light felt piano and a soft pulse while the goals circle (A minor), the pulse thins on "so why doesn't it
happen", a strike sound on each "not", a swell and a warm low hit as the blue block opens on "one skill", rough low strings
under "doing the work when it's hard", a lift on the skill's name, a steady pulse under the two lines (one stops), soft
ticks as the blocks stack and a chime on "income", a whoosh and warm boom on the cover, a pop per floating label, the
crown ching and a resolved C major chord on the CTA.
Voice -16 LUFS, music -21.5 LUFS ducked <= -4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_ad10.py <out.wav>
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261232)
VO_OFF = 0.5
W = json.load(open('src/ad10/words.json'))
wt = lambda l, i: W[l][i][1] + VO_OFF - 0.05
we = lambda l: W[l][-1][2] + VO_OFF
L = [wt(l, 0) for l in range(13)]
DUR = we(12) + 2.6
N = int(DUR * SR) + SR
BEAT = 60 / 88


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
MUS.add(A.air(DUR, 1.5, 2.0), 0.0, 0.035)

# 1-3: goals circle, A minor piano + pulse that thins on the question
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], L[4] + 0.5, 1.2, 1.0, (350, 900), 1), 0.0, 0.03, send=0.6)
for nm, at in [('A3', 0.5), ('C4', L[1]), ('E4', wt(1, 2)), ('G4', wt(1, 6)), ('F3', L[2]), ('E3', L[3])]:
    MUS.add(A.felt_piano(nm, 0.55, 3.2), at, 0.07, send=0.5)
tt = 0.5
while tt < L[4] - 0.3:
    if not (L[2] - 0.2 < tt < L[3]):
        DRUM.add(A.kick(0.6), tt, 0.14)
    tt += 2 * BEAT
for wi in [0, 2, 6]:
    SFX.add(A.blip(1046.5, 0.3), wt(1, wi) + 0.05, 0.04, send=0.4)
for wi in [2, 6]:
    SFX.add(A.whoosh(0.3, 3000, 900, -0.3, 0.3) * 0.3, wt(3, wi), 0.04)
# 4-7: the blue block, the line through rough water, the name
SFX.add(A.reverse_swell(0.8, 300, 4000) * 0.6, L[4] - 0.8, 0.05)
SFX.add(A.boom(0.3, 2.2, 60, 36), L[4] - 0.05, 0.09)
MUS.add(A.shimmer(['E6', 'A6'], L[5] - L[4], 0.4, 0.6), L[4], 0.012, send=0.6)
MUS.add(A.strings(['A2', 'E3'], L[6] - L[5] + 0.4, 0.8, 0.6, 700, 3), L[5], 0.045, send=0.4)
MUS.add(A.rumble(L[6] - L[5] + 0.3, 0.6, 0.8, 80), L[5], 0.04)
MUS.add(A.strings(['C3', 'G3', 'E4'], L[7] - L[6] + 0.6, 0.8, 0.8, 1500, 4), L[6], 0.05, send=0.5)
MUS.add(A.bass_note('C2', L[7] - L[6], 150, 0.8), L[6], 0.09)
SFX.add(A.shimmer(['G6', 'C7'], 1.6, 0.02, 1.2), wt(6, 2), 0.02, send=0.6)
# 8-10: two lines, blocks stack, income
PROG = [('A1', ['A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4']), ('C2', ['G3', 'C4', 'E4']), ('G1', ['G3', 'B3', 'D4'])]
tb, bar = L[7] - 0.1, 0
while tb < L[10] - 0.4:
    root, ch = PROG[bar % 4]
    MUS.add(A.strings(ch, 4 * BEAT + 0.3, 0.3, 0.6, 1300 + bar * 150, 10 + bar), tb, 0.045, send=0.5)
    MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 170, 0.8), tb, 0.1)
    for b in range(4):
        x = tb + b * BEAT
        if x < L[10] - 0.4:
            DRUM.add(A.kick(0.8), x, 0.15 if b % 2 == 0 else 0.06)
            DRUM.add(A.tick(2.0, 0.03, 0.15), x + BEAT / 2, 0.02, pan=0.3)
    tb += 4 * BEAT
    bar += 1
SFX.add(A.whoosh(0.4, 2400, 400, 0, 0) * 0.3, wt(8, 5), 0.04)
a, b = wt(9, 1), wt(9, 3) + 0.6
for k in range(14):
    SFX.add(A.tick(1.2 + k * 0.04, 0.04, 0.3), a + (b - a) * k / 14, 0.035)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 1.4, 0.02, 1.0), wt(9, 8), 0.03, send=0.6)
# 11-12: product
SFX.add(A.whoosh(1.0, 250, 3600, -0.3, 0.3) * 0.4, L[10] - 0.4, 0.05)
SFX.add(A.boom(0.4, 2.6, 62, 34), L[10] + 0.3, 0.08)
P2 = [('C2', ['C4', 'E4', 'G4']), ('G1', ['B3', 'D4', 'G4']), ('A1', ['C4', 'E4', 'A4']), ('F1', ['A3', 'C4', 'F4'])]
tb, bar = L[10] + 0.3, 0
while tb < L[12] - 0.2:
    root, ch = P2[bar % 4]
    for j, nm in enumerate(ch):
        MUS.add(A.felt_piano(nm, 0.45, 3.2), tb + 0.015 * j, 0.06, pan=-0.2 + 0.2 * j, send=0.55)
    MUS.add(A.supersaw_pad(ch, 4 * BEAT + 0.2, 0.3, 0.6, (800, 2000), 30 + bar), tb, 0.025, send=0.6)
    MUS.add(A.bass_note(root, 4 * BEAT * 0.95, 170, 0.8), tb, 0.1)
    tb += 4 * BEAT
    bar += 1
for wi in [0, 5, 10]:
    SFX.add(A.blip(1318.5, 0.3), wt(11, wi) + 0.1, 0.04, send=0.5)
A.crown_ching(SFX, L[12] + 0.3)
MUS.add(A.supersaw_pad(['C3', 'G3', 'C4', 'E4'], DUR - L[12] + 0.3, 0.5, 2.2, (700, 2200), 99), L[12] - 0.1, 0.05, send=0.6)
MUS.add(A.bass_note('C2', 3.0, 140, 0.7), L[12], 0.1)

room = A.make_ir(1.8, 0.6, 0.35, 0.012, 29).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.4, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


music = to_lufs(render([(MUS, 1.0), (DRUM, 0.8)]), -21.5)
sfx = to_lufs(render([(SFX, 1.0)]), -26.0)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/ad10/paced.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.float32)
voice = np.zeros(len(music), np.float32)
i0 = int(VO_OFF * SR)
voice[i0:i0 + len(v)] = v[: len(voice) - i0]
voice = np.stack([voice, voice], axis=1)
voice = to_lufs(voice, -16.0)
env = np.abs(voice[:, 0])
k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode='same')
duck = 10 ** (-4 * np.clip(env / (env.max() * 0.25 + 1e-9), 0, 1) / 20)
mix = music * duck[:, None] + sfx + voice
f = int(0.8 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24(sys.argv[1], out)
print(f'final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
