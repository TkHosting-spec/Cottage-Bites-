"""
Procedural score + sound design for THE HOURS PROBLEM.

Every cue is derived from src/hours/timeline.json (the same file the visuals read),
so sounds land on the exact frames they belong to. The music bed is deliberately
low-passed and scooped around 1.5–4 kHz to leave room for a narration track.

usage: python3 tools/sound_hours.py src/hours/timeline.json public/audio/hours-problem.wav
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
T = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
FPS = T["fps"]
DUR = T["duration"] / FPS
N = int(DUR * SR)
rng = np.random.default_rng(11)

L = np.zeros(N)
R = np.zeros(N)
VERB_L = np.zeros(N)
VERB_R = np.zeros(N)


def fr(frame):
    return frame / FPS


def sos(kind, f, order=2):
    return butter(order, f, btype=kind, fs=SR, output="sos")


def place(sig, t, gain=1.0, pan=0.0, verb=0.0):
    """Mix a mono signal at time t (s) with equal-power pan and a reverb send."""
    i = int(t * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    gl = np.cos((pan + 1) * np.pi / 4) * gain
    gr = np.sin((pan + 1) * np.pi / 4) * gain
    L[i : i + len(sig)] += sig * gl
    R[i : i + len(sig)] += sig * gr
    if verb > 0:
        VERB_L[i : i + len(sig)] += sig * gl * verb
        VERB_R[i : i + len(sig)] += sig * gr * verb


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def cubic_bezier(x1, y1, x2, y2):
    def f(x):
        lo, hi = 0.0, 1.0
        for _ in range(40):
            t = (lo + hi) / 2
            bx = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t**2 * x2 + t**3
            if bx < x:
                lo = t
            else:
                hi = t
        t = (lo + hi) / 2
        return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t**2 * y2 + t**3

    return f


# ---------------------------------------------------------------- instruments
def tick(pitch=1.0, dur=0.06):
    n = int(dur * SR)
    noise = sosfilt(sos("bandpass", [2200 * pitch, 6000 * pitch]), rng.standard_normal(n)) * env_exp(n, 0.004)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 1350 * pitch * t) * env_exp(n, 0.012)
    body = np.sin(2 * np.pi * 420 * pitch * t) * env_exp(n, 0.02) * 0.5
    return noise * 0.6 + tone * 0.35 + body * 0.25


def blip(freq, dur=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2.01 * t)
    att = np.minimum(1, t / 0.004)
    return sosfilt(sos("lowpass", 3200), s * att * env_exp(n, 0.09))


def whoosh(dur=0.5, f0=400, f1=2400, rev=False):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blocks = 24
    for b in range(blocks):
        a, z = b * n // blocks, (b + 1) * n // blocks
        fc = f0 * (f1 / f0) ** (b / blocks)
        seg = sosfilt(sos("bandpass", [fc * 0.6, min(fc * 1.6, 20000)]), noise[max(0, a - 2000) : z])[-(z - a) :]
        out[a:z] = seg
    shape = np.sin(np.linspace(0, np.pi, n)) ** 1.6
    if rev:
        shape = np.linspace(0, 1, n) ** 2.4
    return out * shape


def impact(dur=3.2, f0=62, f1=34, bright=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    freq = f1 + (f0 - f1) * np.exp(-t / 0.18)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * env_exp(n, 0.9)
    thump = sosfilt(sos("lowpass", 900), rng.standard_normal(n)) * env_exp(n, 0.05) * bright
    return sub + thump


def bell(freq, dur=2.2, tau=0.7):
    n = int(dur * SR)
    t = np.arange(n) / SR
    partials = [(1, 1.0), (2.0, 0.42), (2.76, 0.25), (5.4, 0.12), (8.9, 0.05)]
    s = sum(a * np.sin(2 * np.pi * freq * m * t) * env_exp(n, tau / (1 + m * 0.35)) for m, a in partials)
    return s * np.minimum(1, t / 0.003)


def wood_click():
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    click = sosfilt(sos("bandpass", [1500, 5000]), rng.standard_normal(n)) * env_exp(n, 0.003)
    knock = np.sin(2 * np.pi * 190 * t) * env_exp(n, 0.025)
    return click * 0.7 + knock * 0.8


def paper():
    n = int(0.12 * SR)
    s = sosfilt(sos("highpass", 2500), rng.standard_normal(n))
    shape = np.minimum(1, np.arange(n) / (0.01 * SR)) * env_exp(n, 0.035)
    return s * shape


def glide(f0, f1, dur, tau=None):
    n = int(dur * SR)
    t = np.arange(n) / SR
    freq = f0 * (f1 / f0) ** (t / dur)
    s = np.sin(2 * np.pi * np.cumsum(freq) / SR)
    shape = np.sin(np.linspace(0, np.pi, n))
    return s * shape


# ---------------------------------------------------------------- music bed
NOTE = {
    "D1": 36.71, "D2": 73.42, "F2": 87.31, "G2": 98.0, "A2": 110.0, "Bb2": 116.54, "C3": 130.81,
    "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0, "Bb3": 233.08, "C4": 261.63,
    "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "C5": 523.25, "D5": 587.33,
    "E5": 659.25, "F5": 698.46, "A5": 880.0, "D6": 1174.66,
}


def pad_voice(freq, n, detune_cents, seed):
    r = np.random.default_rng(seed)
    out = np.zeros(n)
    for c in (-detune_cents, 0, detune_cents):
        f = freq * 2 ** (c / 1200)
        ph = (r.random() + np.arange(n) * f / SR) % 1.0
        out += (2 * ph - 1) * (0.8 if c else 1.0)
    return out / 3


def chord(notes, t0, t1, gain, cutoff=1400, attack=2.0, release=2.5, seed=0):
    a = int(t0 * SR)
    z = min(N, int((t1 + release) * SR))
    n = z - a
    if n <= 0:
        return
    t = np.arange(n) / SR
    env = np.minimum(1, t / attack) * np.clip((t1 + release - t0 - t) / release, 0, 1)
    env = env**1.3
    for k, nm in enumerate(notes):
        f = NOTE[nm]
        for side, buf in ((0, L), (1, R)):
            v = pad_voice(f, n, 7 + 3 * side, seed * 100 + k * 10 + side)
            v = sosfilt(sos("lowpass", cutoff, 4), v)
            buf[a:z] += v * env * gain / len(notes) ** 0.5
        VERB_L[a:z] += 0  # pads get reverb through the bus below


def drone(freq, t0, t1, gain, attack=3, release=3):
    a, z = int(t0 * SR), min(N, int((t1 + release) * SR))
    n = z - a
    t = np.arange(n) / SR
    env = np.minimum(1, t / attack) * np.clip((t1 + release - t0 - t) / release, 0, 1)
    lfo = 1 + 0.08 * np.sin(2 * np.pi * 0.11 * t)
    s = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    L[a:z] += s * env * lfo * gain
    R[a:z] += s * env * lfo * gain


S = {k: (fr(v[0]), fr(v[1])) for k, v in T["scenes"].items()}

# Sub drone across the film, with dips at the turning points.
drone(NOTE["D1"], 0.0, S["s3"][1] - 0.6, 0.10, attack=1.2, release=0.5)
drone(NOTE["F2"] / 2, S["s4"][0] + 0.2, S["s4"][1], 0.07, attack=2.5)
drone(NOTE["D1"], S["s5"][0], DUR - 1.4, 0.10, attack=3, release=1.4)

# Harmony
chord(["D2", "A2", "D3", "A3"], 0.0, S["s1"][1], 0.20, cutoff=900, attack=0.8, seed=1)
chord(["D2", "A2", "F3", "Bb3", "E4"], S["s2"][0], S["s2"][1], 0.17, cutoff=1100, attack=2.2, seed=2)
chord(["G2", "D3", "Bb3", "D4"], S["s3"][0], S["s3"][1] - 0.9, 0.15, cutoff=1000, attack=1.8, release=0.9, seed=3)
chord(["F2", "C3", "A3", "E4", "G4"], S["s4"][0] + 0.15, fr(T["s4"]["arrow"]), 0.20, cutoff=1500, attack=1.6, seed=4)
chord(["Bb2", "F3", "A3", "D4", "E4"], fr(T["s4"]["arrow"]), S["s4"][1], 0.22, cutoff=1800, attack=0.6, seed=5)
chord(["Bb2", "F3", "D4", "A4"], S["s5"][0], S["s5"][0] + 4.8, 0.18, cutoff=1300, attack=1.4, seed=6)
chord(["C3", "G3", "E4", "G4"], S["s5"][0] + 4.8, S["s5"][0] + 8.8, 0.19, cutoff=1500, attack=1.2, seed=7)
chord(["D3", "A3", "E4", "F4", "A4"], S["s5"][0] + 8.8, S["s5"][1], 0.21, cutoff=1800, attack=1.0, seed=8)
chord(["D2", "A2", "D3", "A3", "E4"], fr(T["s6"]["ring"]), DUR - 1.6, 0.20, cutoff=1500, attack=1.4, release=1.6, seed=9)
chord(["D4", "A4", "E5"], fr(T["s6"]["lock"]), DUR - 1.2, 0.07, cutoff=2600, attack=0.4, release=1.2, seed=10)

# ---------------------------------------------------------------- S1: assembly
ease = cubic_bezier(0.33, 0.22, 0.2, 1)
sweep_end = T["s1"]["sweepEnd"]
ang = [360 * ease(min(1, max(0, (f + 8) / (sweep_end + 8)))) for f in range(0, sweep_end + 2)]
for i in range(24):
    target = 15 * (i + 1) - 1e-6
    for f in range(len(ang) - 1):
        if ang[f] < target <= ang[f + 1]:
            sub = (target - ang[f]) / (ang[f + 1] - ang[f])
            place(tick(1.0 + i * 0.012), fr(f + sub), gain=0.30, pan=np.sin(i / 24 * 2 * np.pi) * 0.5, verb=0.2)
            break
place(whoosh(1.2, 300, 3000, rev=True), fr(T["s1"]["impact"]) - 1.15, gain=0.10, verb=0.3)
place(impact(3.6, 70, 33, 0.6), fr(T["s1"]["impact"]), gain=0.55, verb=0.35)
place(bell(NOTE["A4"], 3.0, 1.2), fr(T["s1"]["impact"]), gain=0.06, verb=0.6)
place(bell(NOTE["D5"], 3.0, 1.2), fr(T["s1"]["impact"]) + 0.02, gain=0.05, verb=0.6)

# Stepped hand: one tick per hour-step (every 15 frames) through scene 2.
f = sweep_end + 24
k = 0
while f < T["scenes"]["s2"][1] - 8:
    place(tick(0.82 if k % 2 else 0.9, 0.05), fr(f), gain=0.16, verb=0.15)
    f += 15
    k += 1

# ---------------------------------------------------------------- S2: steals
PENT = [NOTE["D5"], NOTE["F5"], NOTE["A5"], NOTE["C5"], NOTE["E5"]]
CAPX = [770, 300, 820, 255, 760, 330, 310, 830, 225, 720, 845, 250, 540, 800, 320, 770, 420, 660, 470]
for i, s in enumerate(T["s2"]["steals"]):
    kf = 1 if i < 10 else 0.72
    pan = (CAPX[i] - 540) / 540 * 0.7
    place(blip(PENT[i % 5] * (1 if i % 3 else 0.5)), fr(s), gain=0.07, pan=pan, verb=0.35)
    place(whoosh(0.42 * kf + 0.12, 600, 2600), fr(s + 8 * kf), gain=0.07, pan=pan * 0.6, verb=0.2)
    place(tick(0.62, 0.05), fr(s + 23 * kf), gain=0.10, pan=pan, verb=0.1)
# rising unease under the steals
place(glide(180, 260, fr(T["scenes"]["s2"][1] - 300)), fr(300), gain=0.035, verb=0.4)
place(whoosh(1.4, 3000, 400), fr(T["s2"]["textOut"] - 20), gain=0.08, verb=0.4)
# scan transition
place(whoosh(1.1, 800, 5000), fr(588), gain=0.09, verb=0.3)

# ---------------------------------------------------------------- S3: the gap
f = 612
while f < T["s3"]["exit"]:
    place(tick(0.7, 0.05), fr(f), gain=0.07, verb=0.25)
    f += 30
for j, p in enumerate(T["s3"]["postpone"]):
    for row in range(5):
        t0 = p + row * 4
        place(paper(), fr(t0 + 7), gain=0.09, pan=0.45, verb=0.1)
for i in range(5):
    t0 = T["s3"]["barsIn"] + i * 8
    place(glide(220 + i * 30, 330 + i * 40, 1.2), fr(t0), gain=0.025 if i < 4 else 0.04, verb=0.3)
place(bell(NOTE["A4"], 2.5, 0.9), fr(T["s3"]["textIn"] + 38), gain=0.05, verb=0.5)  # highlight
place(whoosh(1.0, 300, 2500, rev=True), fr(T["s3"]["exit"]) - 0.2, gain=0.12, verb=0.3)

# ---------------------------------------------------------------- S4: turning point
place(impact(4.2, 80, 36, 0.4), fr(T["s4"]["sweep"]), gain=0.5, verb=0.5)
place(bell(NOTE["F4"], 4.0, 1.6), fr(T["s4"]["sweep"]) + 0.05, gain=0.05, verb=0.7)
ALLOC = [(0, 6, 0), (6, 7, 1), (7, 10, 1), (10, 12, 1), (12, 13, 0), (13, 15, 1), (15, 17, 0), (17, 18, 1), (18, 21, 0), (21, 22, 1), (22, 24, 0)]
gold_seq = [NOTE[n] for n in ["D4", "E4", "F4", "A4", "C5", "D5", "E5", "F5", "A5", "C5", "D5", "D6"]]
gi = 0
for i in range(24):
    sf = T["s4"]["snapStart"] + i * T["s4"]["snapStep"]
    gold = next(g for a, b, g in ALLOC if a <= i < b)
    pan = np.sin(i / 24 * 2 * np.pi) * 0.55
    place(wood_click(), fr(sf), gain=0.20, pan=pan, verb=0.15)
    if gold:
        place(bell(gold_seq[min(gi, len(gold_seq) - 1)], 2.0, 0.6), fr(sf), gain=0.05, pan=pan, verb=0.5)
        gi += 1
    place(whoosh(0.28, 900, 3000), fr(sf - 9), gain=0.025, pan=pan, verb=0.1)
place(bell(NOTE["D5"], 3.5, 1.4), fr(snap := T["s4"]["snapStart"] + 23 * T["s4"]["snapStep"]) + 0.15, gain=0.06, verb=0.6)
# Direction: the hand launches
place(whoosh(0.9, 400, 6000), fr(T["s4"]["arrow"] - 6), gain=0.11, verb=0.3)
place(impact(3.0, 90, 45, 0.25), fr(T["s4"]["arrow"]) + 0.25, gain=0.32, verb=0.5)
place(bell(NOTE["A4"], 3.5, 1.5), fr(T["s4"]["arrow"]) + 0.25, gain=0.05, verb=0.7)
place(bell(NOTE["E5"], 3.5, 1.5), fr(T["s4"]["arrow"]) + 0.27, gain=0.04, verb=0.7)

# ---------------------------------------------------------------- S5: accumulation
place(whoosh(1.3, 3000, 300), fr(T["s5"]["shrink"]), gain=0.09, verb=0.3)
place(tick(1.2), fr(T["s5"]["fillStart"]), gain=0.18, verb=0.3)
NCELL = 36 * 44
D = T["s5"]["fillEnd"] - T["s5"]["fillStart"]
for row in range(44):
    k = (row + 1) * 36 - 1
    frame = T["s5"]["fillStart"] + D * (k / NCELL) ** 0.68
    place(tick(0.85 + row * 0.012, 0.045), fr(frame), gain=0.12 + row * 0.0015, pan=(row % 2 - 0.5) * 0.3, verb=0.2)
place(whoosh(fr(T["s5"]["fillEnd"] - T["s5"]["fillStart"]) + 0.4, 200, 2200, rev=True), fr(T["s5"]["fillStart"]), gain=0.05, verb=0.4)
place(bell(NOTE["D5"], 3.5, 1.4), fr(T["s5"]["fillEnd"]) + 0.1, gain=0.05, verb=0.7)
place(bell(NOTE["A5"], 3.5, 1.4), fr(T["s5"]["fillEnd"]) + 0.12, gain=0.03, verb=0.7)

# ---------------------------------------------------------------- S6: final
place(whoosh(1.6, 200, 4000, rev=True), fr(T["s6"]["push"]) - 1.2, gain=0.12, verb=0.4)
place(impact(4.5, 75, 32, 0.5), fr(T["s6"]["ring"] + 4), gain=0.5, verb=0.5)
for i in range(24):
    place(bell(NOTE["D6"] * (1 + rng.random() * 0.6), 1.2, 0.25), fr(T["s6"]["break"]) + i * 0.011, gain=0.012, pan=np.sin(i / 24 * 2 * np.pi) * 0.8, verb=0.6)
place(impact(5.0, 60, 30, 0.2), fr(T["s6"]["lock"]), gain=0.42, verb=0.6)
place(bell(NOTE["D5"], 4.0, 1.8), fr(T["s6"]["lock"]), gain=0.06, verb=0.8)
place(bell(NOTE["A5"], 4.0, 1.8), fr(T["s6"]["lock"]) + 0.03, gain=0.035, verb=0.8)

# ---------------------------------------------------------------- reverb + master
ir_n = int(3.2 * SR)
t = np.arange(ir_n) / SR
ir_env = np.exp(-t / 0.9) * np.minimum(1, t / 0.01)
irL = sosfilt(sos("lowpass", 5200), rng.standard_normal(ir_n)) * ir_env
irR = sosfilt(sos("lowpass", 5200), rng.standard_normal(ir_n)) * ir_env
irL /= np.sqrt(np.sum(irL**2))
irR /= np.sqrt(np.sum(irR**2))
# pads/music also feed the reverb a little
music_send = 0.18
wetL = fftconvolve(VERB_L + L * music_send, irL)[:N]
wetR = fftconvolve(VERB_R + R * music_send, irR)[:N]
outL = L + wetL * 0.55
outR = R + wetR * 0.55

# Leave space for narration: gentle scoop around the presence band.
for buf in (outL, outR):
    band = sosfilt(sos("bandpass", [1600, 4200]), buf)
    buf -= band * 0.35
outL = sosfilt(sos("highpass", 28), outL)
outR = sosfilt(sos("highpass", 28), outR)

# Fades: no click at start; settle into silence at the very end.
fade_in = int(0.02 * SR)
fade_out = int(1.4 * SR)
for buf in (outL, outR):
    buf[:fade_in] *= np.linspace(0, 1, fade_in)
    buf[-fade_out:] *= np.linspace(1, 0, fade_out) ** 1.5

st = np.stack([outL, outR], axis=1)
# Loudness: sit the bed around -24 dBFS RMS (subtle under a voiceover), soft-limit peaks at -1 dBFS.
rms = np.sqrt(np.mean(st**2))
st = st * (10 ** (-24 / 20) / rms)
ceiling = 10 ** (-1 / 20)
over = np.abs(st) > ceiling * 0.7
st[over] = np.sign(st[over]) * (ceiling * 0.7 + (ceiling * 0.3) * np.tanh((np.abs(st[over]) - ceiling * 0.7) / (ceiling * 0.3)))
rms2 = 20 * np.log10(np.sqrt(np.mean(st**2)))
wavfile.write(OUT, SR, (st * 32767).astype(np.int16))
print(f"wrote {OUT}: {DUR:.2f}s, rms {rms2:.1f} dBFS, peak {20*np.log10(np.max(np.abs(st))):.1f} dBFS")
