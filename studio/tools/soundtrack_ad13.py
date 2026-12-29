"""AD 13 v2: THE INVISIBLE SKILL, full-screen recreation of the reference's screen video, voiced.
Light, bouncy bed like the reference (plucked keys, round bass, soft kick/clap, hats at 96 BPM), thinning under the
night section; sound design on each visual action, timed from src/ad13/words.json (same rules as Ad13.tsx):
pops for spheres, a glassy shatter on LYING, a drip + splash, a squelch for the melt, a zip, bead ticks, a crunch per bite
with a falling blip on each minus number, a clock spin, a flurry of tab pops, a whoosh into the product, a shimmer on the
mark, a merge swoosh, a pen scribble for the ring, a stamp thud, a switch click, a chime on each check, coffee steam air,
day ticks, a sweep for the planning cards, a boom into night blue, the crown ching on the CTA.
Voice -16 LUFS, music -21.5 LUFS ducked <= -4 dB, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.
usage: python3 tools/soundtrack_ad13.py <out.wav>
"""
import json, os, re, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261302)
VO_OFF = 0.35
W = json.load(open('src/ad13/words.json'))
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def wt(l, key=0):
    i = key if isinstance(key, int) else max(0, next((k for k, w in enumerate(W[l]) if norm(w[0]).startswith(norm(key))), 0))
    return W[l][i][1] + VO_OFF - 0.04


we = lambda l: W[l][-1][2] + VO_OFF
L = [wt(l) for l in range(len(W))]
DUR = we(len(W) - 1) + 2.2
N = int(DUR * SR) + SR
BEAT = 60 / 96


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
PROG = [('F1', ['A3', 'C4', 'E4', 'G4']), ('G1', ['B3', 'D4', 'F4', 'A4']), ('E1', ['G#3', 'B3', 'D4', 'E4']), ('A1', ['G3', 'C4', 'E4', 'A4'])]


def groove(a, b, full=True, bar0=0):
    tb, bar = a, bar0
    while tb < b - 0.05:
        root, ch = PROG[bar % 4]
        for k in range(8):
            x = tb + k * BEAT / 2
            if x >= b:
                break
            if k in (0, 3, 4) or (k == 6 and bar % 2):
                MUS.add(A.pluck(ch[(k + bar) % 4], 0.6, 0.7, 0.55), x, 0.05, pan=-0.25 + 0.5 * (k % 2), send=0.35)
        MUS.add(A.supersaw_pad(ch[:3], 4 * BEAT + 0.2, 0.2, 0.5, (900, 2400), 5 + bar), tb, 0.018, send=0.5)
        MUS.add(A.bass_note(root, 2 * BEAT * 0.9, 190, 0.6), tb, 0.11)
        MUS.add(A.bass_note(root, 2 * BEAT * 0.9, 190, 0.6), tb + 2.5 * BEAT, 0.08)
        for k in range(4):
            x = tb + k * BEAT
            if x >= b:
                break
            if full and k % 2 == 0:
                DRUM.add(A.kick(0.9), x, 0.2)
            if full and k % 2 == 1:
                DRUM.add(A.tick(0.6, 0.12, 0.6), x, 0.07, send=0.3)
            for hh in range(2):
                DRUM.add(A.tick(2.4, 0.025, 0.12), x + hh * BEAT / 2 + BEAT / 4, 0.022 if full else 0.01, pan=0.35)
        tb += 4 * BEAT
        bar += 1


groove(0.0, wt(1, 'lying') - 0.05)
groove(L[2] - 0.2, L[9] - 0.2, bar0=1)
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], L[11] - L[9] + 0.4, 0.8, 1.0, (400, 900), 40), L[9], 0.05, send=0.7)
groove(L[11], wt(18, 'more') - 0.1, bar0=0)
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3', 'E4'], L[19] - wt(18, 'more') + 0.4, 0.4, 0.8, (600, 1800), 60), wt(18, 'more') - 0.1, 0.05, send=0.7)
groove(L[19] - 0.1, DUR - 1.0, full=False, bar0=3)
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3', 'E4'], DUR - L[19], 0.3, 1.6, (800, 2400), 77), L[19], 0.04, send=0.7)
MUS.add(A.bass_note('F1', 2.2, 150, 0.8), L[19], 0.1)

pop = lambda f=900: A.blip(f, 0.12)
whoosh = lambda t, g=0.06, up=True: SFX.add(A.whoosh(0.6, 300 if up else 3200, 3200 if up else 300, -0.3, 0.3) * 0.4, t, g)
# 1 plan card, spheres, shatter
whoosh(0.0)
for i in range(7):
    SFX.add(pop(820 + i * 60), 0.5 + i * 0.16, 0.05, pan=(i % 3 - 1) * 0.4)
ly = wt(1, 'lying')
SFX.add(A.boom(0.25, 1.8, 60, 34), ly, 0.12)
for i in range(10):
    SFX.add(A.tick(1.6 + i * 0.09, 0.04, 0.5), ly + i * 0.02, 0.04, pan=(i % 5 - 2) * 0.3)
SFX.add(A.whoosh(0.5, 3500, 600, 0, 0) * 0.4, L[2] - 0.75, 0.05)
SFX.add(A.whoosh(0.6, 300, 4000, -0.4, 0.4) * 0.4, L[2] - 0.45, 0.06)
# 2 drop, splash, melt, zip, beads
SFX.add(A.blip(1400, 0.25), L[2] + 0.15, 0.04)
SFX.add(A.boom(0.15, 0.9, 120, 60), L[2] + 0.3, 0.08)
SFX.add(pop(500), L[2] + 0.32, 0.08)
SFX.add(A.whoosh(1.0, 1200, 160, 0, 0) * 0.5, wt(3, 'actually'), 0.07)
for i in range(5):
    SFX.add(pop(480 - i * 50), wt(3, 'actually') + 0.25 + i * 0.13, 0.05)
SFX.add(pop(1200), wt(3, 'one'), 0.06)
SFX.add(A.whoosh(0.45, 600, 4200, -0.6, 0.6) * 0.5, wt(4, 'where') + 0.1, 0.07)
for i in range(20):
    SFX.add(pop(700 + (i % 7) * 70), wt(4, 'other') + i * 0.05, 0.025)
# 3 bites
for b in range(4):
    l = 5 + b
    SFX.add(pop(600 + b * 80), L[l] + 0.15, 0.06)
    SFX.add(A.tick(0.35, 0.09, 0.8), wt(l, 'took') + 0.22, 0.11)
    SFX.add(A.tick(0.5, 0.06, 0.6), wt(l, 'took') + 0.3, 0.08)
    SFX.add(A.blip(1100 - b * 70, 0.18), wt(l, len(W[l]) - 1), 0.05)
    if b < 3:
        SFX.add(A.whoosh(0.4, 2400, 500, -0.6, 0.6) * 0.4, L[l + 1] - 0.35, 0.05)
# 4 night, clock, posts
SFX.add(A.whoosh(0.9, 3000, 200, 0, 0) * 0.5, L[9] - 0.25, 0.07)
SFX.add(A.whoosh(1.0, 300, 2600, -0.2, 0.2) * 0.4, L[9] + 0.3, 0.05)
for k in range(10):
    SFX.add(A.tick(1.8, 0.02, 0.15), L[9] + 0.35 + k * 0.08 * (1 + k * 0.15), 0.03)
SFX.add(A.boom(0.2, 1.4, 70, 40), wt(9, 'december'), 0.06)
for i in range(4):
    SFX.add(pop(1000 + i * 80), L[10] + i * 0.12, 0.05)
for i in range(20):
    SFX.add(pop(900 + (i % 6) * 90), wt(10, 'thirty') + i * 0.025, 0.03, pan=(i % 5 - 2) * 0.3)
SFX.add(A.whoosh(0.7, 400, 3000, 0.4, -0.4) * 0.5, L[11] - 0.8, 0.06)
# 5 product
SFX.add(A.reverse_swell(0.5, 300, 4000) * 0.5, L[11] - 0.5, 0.06)
SFX.add(A.shimmer(['E6', 'A6'], 1.4, 0.02, 1.0), wt(11, 'the'), 0.03, send=0.6)
SFX.add(A.whoosh(0.8, 250, 3000, -0.3, 0.3) * 0.4, wt(11, 'missing') - 0.1, 0.06)
SFX.add(A.boom(0.3, 2.0, 62, 36), wt(11, 'missing') + 0.5, 0.06)
for key in ['every', 'course', 'plan']:
    SFX.add(pop(900), wt(12, key) - (0 if key == 'every' else 0.25), 0.05)
SFX.add(A.whoosh(0.9, 2500, 300, 0, 0) * 0.4, wt(12, 'melted'), 0.06)
for i in range(3):
    SFX.add(pop(500 + i * 70), wt(12, 'melted') + 0.4 + i * 0.12, 0.05)
SFX.add(A.boom(0.25, 1.6, 64, 38), wt(12, 'melted') + 1.0, 0.07)
SFX.add(A.whoosh(0.6, 900, 2600, -0.5, 0.5) * 0.25, wt(13, 'under'), 0.04)
SFX.add(A.boom(0.12, 0.8, 90, 50), wt(13, 'pressure') + 0.3, 0.1)
# 6..9 features
SFX.add(pop(800), L[14] + 0.1, 0.05)
SFX.add(A.tick(0.8, 0.05, 0.7), wt(14, 'action') + 0.05, 0.11)
SFX.add(A.shimmer(['C6', 'E6', 'G6'], 1.4, 0.02, 1.0), wt(14, 'every') + 0.1, 0.03, send=0.6)
SFX.add(A.shimmer(['G6', 'D7'], 1.2, 0.02, 0.8), wt(15, 'morning'), 0.025, send=0.5)
SFX.add(A.air(1.4, 0.3, 0.8) * 0.5 if hasattr(A, 'air') else A.whoosh(1.0, 800, 1200, 0, 0), wt(15, 'so'), 0.03)
SFX.add(A.whoosh(0.8, 300, 2400, 0, 0) * 0.4, L[16] - 0.4, 0.05)
for i in range(4):
    SFX.add(A.blip(880 * 2 ** (i / 6), 0.14), L[16] + 0.3 + i * 0.13, 0.04)
SFX.add(A.blip(330, 0.3), wt(16, 'miss') + 0.05, 0.05)
SFX.add(A.whoosh(0.4, 2000, 600, 0, 0) * 0.3, wt(16, 'restart'), 0.05)
for i in range(7):
    SFX.add(A.blip(660 * 2 ** (i / 7), 0.12), L[17] + 0.45 + i * 0.16, 0.035)
SFX.add(A.shimmer(['C6', 'E6', 'G6', 'C7'], 1.8, 0.02, 1.2), wt(17, 'test'), 0.035, send=0.6)
# 10 less planning / more doing, CTA
SFX.add(A.whoosh(1.0, 300, 3600, -0.4, 0.4) * 0.45, L[18] - 0.4, 0.06)
SFX.add(A.boom(0.25, 1.5, 70, 40), wt(18, 0), 0.06)
SFX.add(A.reverse_swell(0.5, 300, 3000) * 0.4, wt(18, 'more') - 0.5, 0.05)
SFX.add(A.boom(0.3, 2.0, 58, 34), wt(18, 'more'), 0.08)
SFX.add(A.whoosh(0.7, 300, 3000, -0.3, 0.3) * 0.4, L[19] - 0.35, 0.05)
for i in range(7):
    SFX.add(pop(900 + i * 50), L[19] + 0.75 + i * 0.07, 0.03)
A.crown_ching(SFX, L[19] + 0.6)

room = A.make_ir(1.4, 0.55, 0.3, 0.01, 31).astype(np.float32)


def render(bus_list):
    dry = sum(b.x * g for b, g in bus_list)
    snd = sum(b.send * g for b, g in bus_list)
    wet = np.stack([fftconvolve(snd[:, c], room[:, c])[:N] for c in range(2)], axis=1).astype(np.float32)
    return A.filt(dry + wet * 0.35, 'highpass', 28, 2).astype(np.float32)[: int(DUR * SR)]


def to_lufs(x, target):
    return x * 10 ** ((target - A.lufs_integrated(x)) / 20)


music = to_lufs(render([(MUS, 1.0), (DRUM, 0.9)]), -21.5)
sfx = to_lufs(render([(SFX, 1.0)]), -26.0)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'audio/ad13/paced.wav', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.float32)
voice = np.zeros(len(music), np.float32)
i0 = int(VO_OFF * SR)
voice[i0:i0 + len(v)] = v[: len(voice) - i0]
voice = to_lufs(np.stack([voice, voice], axis=1), -16.0)
env = np.convolve(np.abs(voice[:, 0]), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode='same')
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
