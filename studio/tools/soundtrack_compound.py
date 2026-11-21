"""
THE COMPOUND EFFECT — original score and sound design.

100% original audio generated in code (see tools/audiolib.py): no samples, no
sample libraries, no third-party recordings, no external AI music services.
All cues derive from src/compound/timeline.json and the same structural
formulas the animation uses (pulse beats, layer times, root/tree growth windows).

usage: python3 tools/soundtrack_compound.py src/compound/timeline.json audio/compound-effect
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR, note_hz  # noqa: E402

A.reseed(20261122)
T = json.load(open(sys.argv[1]))
OUTDIR = sys.argv[2]
os.makedirs(OUTDIR, exist_ok=True)
DUR = float(T["duration"])
N = int(round(DUR * SR))
BEAT = 0.5
CUES = []


def cue(t, label):
    CUES.append({"t": round(float(t), 4), "label": label})


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, gain=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or gain == 0:
            return
        if sig.ndim == 1:
            gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            st = np.stack([sig * gl, sig * gr], axis=1) * np.sqrt(2)
        else:
            st = sig
        if i < 0:
            st, i = st[-i:], 0
        st = st[: N - i] * gain
        self.x[i : i + len(st)] += st
        if send:
            self.send[i : i + len(st)] += st * send


MUSIC, SFX = Bus(), Bus()


# ---------------------------------------------------------------- new instruments
def marimba(name, vel=1.0, dur=1.6):
    f = note_hz(name)
    n = int(dur * SR)
    t = np.arange(n) / SR
    parts = [(1.0, 1.0, 0.55), (3.93, 0.32, 0.12), (9.24, 0.10, 0.04)]
    y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / tau) for m, a, tau in parts)
    mallet = A.filt(A.rng.standard_normal(n), "bandpass", [1500, 6000]) * np.exp(-t / 0.004) * 0.18
    return (y + mallet) * np.minimum(1, t / 0.002) * vel


def drop_plink(pitch=1.0, dur=0.9):
    """A water drop striking a still surface: a quick upward 'bloop' plus a glassy body."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = (700 + 1100 * (1 - np.exp(-t / 0.012))) * pitch
    bloop = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.07)
    body = np.sin(2 * np.pi * 1840 * pitch * t) * np.exp(-t / 0.25) * 0.25 + np.sin(2 * np.pi * 2760 * pitch * t) * np.exp(-t / 0.18) * 0.12
    tap = A.filt(A.rng.standard_normal(n), "bandpass", [2500, 9000]) * np.exp(-t / 0.003) * 0.3
    return (bloop + body + tap) * np.minimum(1, t / 0.001)


def falling_whistle(dur, f0=2600, f1=1300):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / dur) ** 1.5
    return y * 0.4 + A.filt(A.rng.standard_normal(n), "bandpass", [3000, 9000]) * (t / dur) ** 2 * 0.2


def crackle(dur, density_fn, seed=5):
    """Sparse organic micro-clicks (roots pushing through soil)."""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    y = np.zeros(n)
    t = 0.0
    while t < dur:
        rate = max(1.0, density_fn(t))
        t += r.exponential(1 / rate)
        i = int(t * SR)
        if i >= n - 400:
            break
        m = 300
        y[i : i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (12 + r.random() * 30)) * (0.3 + r.random() * 0.7)
    return A.filt(A.filt(y, "highpass", 900), "lowpass", 7000)


def stack_thunk(name, vel=1.0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    knock = np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.05) * 0.8
    return knock * vel + A.pluck(name, vel, 0.5, 0.55)[:n] * 0.9


# ---------------------------------------------------------------- helpers
G = dict(pad=0.5, strings=0.4, piano=0.32, bass=0.28, marimba=0.22, pluck=0.18, bell=0.05, choir=0.17, kick=0.40, impact=0.55, whoosh=0.10, tick=0.10, low=0.2)


def pad(notes, t0, t1, cutoff, a=1.4, r=1.6, g=1.0, seed=0, send=0.4):
    MUSIC.add(A.supersaw_pad(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["pad"] * g, send=send)


def strs(notes, t0, t1, cutoff=3000, a=1.6, r=1.8, g=1.0, seed=0, send=0.5):
    MUSIC.add(A.strings(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["strings"] * g, send=send)


def pno(name, t, vel=0.7, pan=0.0):
    MUSIC.add(A.felt_piano(name, vel), t, G["piano"], pan=pan, send=0.5)
    cue(t, f"piano {name}")


def ostinato(t0, t1, roots, cutoff_fn, g=1.0, pattern=(1, 0.55, 0.8, 0.55, 0.9, 0.55, 0.8, 0.6), oct_up=(2, 6)):
    k, t = 0, t0
    while t < t1 - 1e-6:
        root = [nm for tf, nm in roots if tf <= t + 1e-6][-1]
        nm = root[:-1] + str(int(root[-1]) + 1) if (k % 8) in oct_up else root
        MUSIC.add(A.bass_note(nm, 0.24, cutoff_fn(t), pattern[k % len(pattern)]), t, G["bass"] * g, send=0.08)
        t += BEAT / 2
        k += 1


def drone(freq, t0, t1, g, a=2.0, r=2.0):
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)) * (1 + 0.1 * np.sin(2 * np.pi * 0.13 * t)) * A.env_adsr(n, a, r)
    MUSIC.add(y, t0, g)


s1, s2, s3, s4, s5, s6 = (T[k] for k in ("s1", "s2", "s3", "s4", "s5", "s6"))
pulse = lambda k: s2["pulseStart"] + s2["beat"] * (k - 2)  # noqa: E731
ti = s1["impact"]

# ================================================================ SCENE 1 — the first drop
SFX.add(falling_whistle(ti), 0.0, 0.035, send=0.3)
SFX.add(A.air(ti + 0.1, 0.3, 0.1), 0.0, 0.01, send=0.2)
SFX.add(drop_plink(1.0), ti, 0.32, send=0.55)
SFX.add(A.boom(0.35, 3.0, 70, 36, 0.8), ti, G["impact"] * 0.45, send=0.3)
for j, nm in enumerate(["E6", "B6", "G6", "D7"]):
    MUSIC.add(A.bell(nm, 3.0, 1.2), ti + 0.05 + j * 0.16, 0.022, pan=(-0.5 + j * 0.33), send=0.8)
cue(ti, "IMPACT — first drop")
drone(note_hz("E1"), 0.0, 35.2, 0.08, a=1.0, r=0.8)
pad(["E2", "B2", "G3", "F#4"], 1.3, 9.0, (500, 900), a=2.2, r=1.0, g=0.85, seed=1)
for t_, nm, v in [(2.75, "B4", 0.6), (4.25, "E5", 0.62), (5.75, "D5", 0.58), (7.25, "B4", 0.55)]:
    pno(nm, t_, v, pan=0.1)
SFX.add(A.whoosh(1.8, 300, 4200, -0.2, 0.2, shape="rise"), s1["tilt"][0], G["whoosh"] * 0.8, send=0.3)
SFX.add(A.reverse_swell(1.1, 500, 7000), pulse(2) - 1.1, 0.04, send=0.3)

# ================================================================ SCENE 2 — the repetition
MOTIF = ["E5", "B4", "G5", "B4", "E5", "B4", "A5", "B4"]
for k in range(2, 25):
    t = pulse(k)
    acc = 1.0 if (k - 2) % 4 == 0 else 0.72
    MUSIC.add(marimba(MOTIF[(k - 2) % 8], acc), t, G["marimba"], pan=0.12 * (1 if k % 2 else -1), send=0.35)
    SFX.add(drop_plink(1.0 + 0.02 * ((k - 2) % 4)), t, 0.06, send=0.4)
    SFX.add(A.tick(0.95, 0.05, 0.2), t, G["tick"] * 0.55, send=0.1)
    cue(t, f"pulse {k}")
chords2 = [(9.0, ["E2", "B2", "E3", "G3", "B3"]), (11.0, ["C2", "G2", "E3", "G3", "B3"]), (13.0, ["G1", "D2", "B2", "D3", "G3"]),
           (15.0, ["F#1", "D2", "A2", "D3", "F#3"]), (17.0, ["E2", "B2", "E3", "G3", "B3"]), (19.0, ["C2", "G2", "C3", "E3", "G3"])]
for j, (t0, notes) in enumerate(chords2):
    t1 = chords2[j + 1][0] if j + 1 < len(chords2) else 21.0
    pad(notes, t0, t1, (800 + 120 * j, 950 + 140 * j), a=0.6, r=0.6, g=0.8, seed=20 + j)
ostinato(15.0, 20.9, [(15.0, "F#1"), (17.0, "E2"), (19.0, "C2")], lambda t: 450 + 900 * (t - 15) / 6, g=0.75)
for b in range(12):
    t = s2["pullBack"][1] - 0.8 + b * BEAT
    SFX.add(A.kick(0.5 + 0.03 * b), t, G["kick"] * 0.55, send=0.05)
    MUSIC.add(A.bell(["B6", "E7", "G6", "D7"][b % 4], 1.2, 0.3), t + 0.02, 0.012, pan=np.sin(b) * 0.7, send=0.6)
strs(["B3", "E4", "G4"], 17.0, 21.0, cutoff=3200, a=2.5, r=0.6, g=0.6, seed=29)
SFX.add(A.whoosh(1.6, 500, 5000, 0.4, -0.4, shape="arc"), s2["merge"][0], G["whoosh"], send=0.3)

# ================================================================ SCENE 3 — accumulation
LAY_N = s3["layers"]
layer_t = [s3["layerStart"] + (s3["layerEnd"] - s3["layerStart"]) * (i / (LAY_N - 1)) ** 0.78 for i in range(LAY_N)]
SCALE = ["E3", "F#3", "G3", "A3", "B3", "D4", "E4", "F#4", "G4", "A4", "B4", "D5", "E5"]
for i, t in enumerate(layer_t):
    nm = SCALE[min(len(SCALE) - 1, int(i / LAY_N * len(SCALE)))]
    SFX.add(stack_thunk(nm, 0.6 + 0.4 * i / LAY_N), t + 0.12, G["pluck"] * 1.1, pan=0.25 * np.sin(i * 1.7), send=0.3)
    cue(t + 0.12, f"layer {i + 1} lands")
chords3 = [(21.0, ["E2", "B2", "G3", "B3", "D4"]), (23.0, ["C2", "G2", "E3", "G3", "B3"]), (25.0, ["G1", "D2", "B2", "D3", "G3"]), (27.0, ["D2", "A2", "F#3", "A3", "D4"]),
           (29.0, ["E2", "B2", "G3", "B3", "E4"]), (31.0, ["C2", "G2", "E3", "G3", "C4"]), (32.5, ["D2", "A2", "F#3", "A3", "D4"])]
for j, (t0, notes) in enumerate(chords3):
    t1 = chords3[j + 1][0] if j + 1 < len(chords3) else 33.9
    pad(notes, t0, t1, (900 + 160 * j, 1050 + 170 * j), a=0.5, r=0.5 if j < 6 else 0.25, seed=30 + j)
strs(["E4", "G4", "B4"], 23.0, 33.9, cutoff=3800, a=4.0, r=0.3, g=0.75, seed=38)
ostinato(23.0, 33.8, [(23.0, "C2"), (25.0, "G1"), (27.0, "D2"), (29.0, "E2"), (31.0, "C2"), (32.5, "D2")], lambda t: 600 + 2200 * ((t - 23) / 10.8) ** 1.3, g=0.9)
ARP = {26.0: ["G4", "D5", "B5", "D5"], 27.0: ["F#4", "D5", "A5", "D5"], 29.0: ["G4", "E5", "B5", "E5"], 31.0: ["G4", "E5", "C6", "E5"], 32.5: ["F#4", "D5", "A5", "D5"]}
t, k = 26.0, 0
while t < 33.8:
    key = max(kk for kk in ARP if kk <= t + 1e-6)
    MUSIC.add(marimba(ARP[key][k % 4], 0.5 + 0.4 * (t - 26) / 7.8, 0.9), t, G["marimba"] * 0.75, pan=0.3 if k % 2 else -0.3, send=0.3)
    t += BEAT / 2
    k += 1
SFX.add(A.riser(33.75 - 30.6, 150, 900), 30.6, 0.06, send=0.3)
t_sink = s3["sink"][0]
SFX.add(A.whoosh(2.4, 3500, 120, 0, 0, shape="fall"), t_sink, G["whoosh"] * 1.2, send=0.4)
SFX.add(A.boom(0.6, 4.5, 52, 28, 1.4), t_sink + 0.25, G["impact"] * 0.7, send=0.45)
SFX.add(A.rumble(3.0, 0.3, 2.4, 70), t_sink + 0.2, G["low"] * 0.8)
cue(t_sink, "stack sinks below the surface")

# ================================================================ SCENE 4 — invisible growth
a4 = T["scenes"]["s4"][0]
pad(["E2", "B2", "D3", "F#3", "G3"], a4 - 0.6, 48.0, (520, 760), a=2.4, r=0.8, g=0.9, seed=41)
drone(note_hz("E1"), a4, 48.0, 0.07, a=2.0, r=0.6)
for t_, nm, v in [(37.3, "B4", 0.55), (38.8, "G4", 0.5), (40.3, "E5", 0.55), (41.8, "D5", 0.5), (42.5, "B4", 0.55), (44.0, "A4", 0.5), (45.5, "F#4", 0.5), (47.0, "G4", 0.55)]:
    pno(nm, t_, v, pan=-0.15)
r0, r1 = s4["rootStart"], s4["rootEnd"]
SFX.add(crackle(r1 - r0 + 0.5, lambda tt: 4 + 26 * min(1, tt / (r1 - r0)) ** 1.4), r0, 0.05, send=0.15)
t = 37.0
while t < 47.8:
    x = (t - 37) / 10.8
    SFX.add(A.heartbeat(), t, G["low"] * (0.35 + 0.45 * x), send=0.05)
    t += 1.0
SFX.add(A.rumble(48.0 - 43.0, 4.0, 0.2, 90), 43.0, G["low"] * 0.7)
MUSIC.add(A.shimmer(["B5", "E6"], 3.0, 0.8, 2.0, 2, 2), s4["textB"], 0.025, send=0.6)

# ================================================================ SCENE 5 — the turning point
sg0, sg1 = s5["surge"]
burst = s5["burst"]
strs(["E3", "B3", "E4", "G4"], sg0, burst, cutoff=3500, a=1.6, r=0.05, g=0.8, seed=51)
SFX.add(A.riser(burst - sg0, 160, 1200), sg0, 0.08, send=0.3)
SFX.add(A.reverse_swell(1.4, 300, 9000), burst - 1.4, 0.07, send=0.3)
SFX.add(A.boom(1.1, 5.0, 74, 31, 1.4), burst, G["impact"] * 1.05, send=0.5)
SFX.add(drop_plink(0.75), burst, 0.12, send=0.6)
cue(burst, "BURST — growth breaks the surface")
chords5 = [(burst, ["G1", "D2", "B2", "D3", "G3", "B3"]), (52.0, ["D2", "A2", "F#3", "A3", "D4"]), (54.0, ["E2", "B2", "G3", "B3", "E4"]),
           (56.0, ["C2", "G2", "E3", "G3", "C4", "E4"]), (58.0, ["G1", "D2", "B2", "D3", "G3", "B3"]), (59.0, ["D2", "A2", "F#3", "A3", "D4", "F#4"])]
for j, (t0, notes) in enumerate(chords5):
    t1 = chords5[j + 1][0] if j + 1 < len(chords5) else 60.95
    pad(notes, t0, t1, (1600 + 200 * j, 1900 + 220 * j), a=0.15 if j == 0 else 0.4, r=0.5 if j < 5 else 0.1, g=1.0, seed=50 + j)
strs(["G3", "D4", "B4", "D5"], burst, 60.9, cutoff=4200, a=0.4, r=0.1, g=0.85, seed=57)
MUSIC.add(A.choir(["G4", "B4", "D5"], 60.9 - burst + 0.2, 0.6, 0.6, 58), burst, G["choir"], send=0.6)
ostinato(burst + 0.5, 60.9, [(burst, "G1"), (52.0, "D2"), (54.0, "E2"), (56.0, "C2"), (58.0, "G1"), (59.0, "D2")], lambda t: 900 + 2300 * ((t - 50.5) / 10.4), g=1.0)
t = burst + 0.5
while t < 60.9:
    SFX.add(A.kick(0.75 + 0.25 * (t - 50.5) / 10.4), t, G["kick"], send=0.05)
    t += BEAT
PENT = ["G4", "A4", "B4", "D5", "E5", "G5", "A5", "B5", "D6"]
t, k = burst, 0
while t < s5["treeEnd"]:  # the tree grows: a rising pentatonic run
    x = (t - burst) / (s5["treeEnd"] - burst)
    nm = PENT[min(len(PENT) - 1, int((k % 9) + 3 * x)) % len(PENT)]
    MUSIC.add(marimba(nm, 0.45 + 0.4 * x, 0.8), t, G["marimba"] * 0.8, pan=np.sin(k * 0.9) * 0.5, send=0.35)
    t += BEAT / 4
    k += 1
r_ = np.random.default_rng(9)
b0, b1 = s5["bloom"]
for j in range(70):  # leaves bloom: scattered bright bells
    tt = b0 + (b1 - b0) * (j / 70) ** 0.9 + r_.random() * 0.05
    MUSIC.add(A.bell(PENT[r_.integers(3, len(PENT))], 1.4, 0.4), tt, 0.010, pan=r_.uniform(-0.8, 0.8), send=0.6)
SFX.add(A.snare_roll(60.9 - 59.0, 6, 26), 59.0, 0.08, send=0.3)
SFX.add(A.riser(60.95 - 57.5, 200, 1300), 57.5, 0.06, send=0.3)

# ================================================================ SCENE 6 — final impact
tl0 = s6["tilt"][0]
SFX.add(A.whoosh(2.0, 6000, 400, 0, 0, shape="fall"), tl0 - 0.05, G["whoosh"] * 1.1, send=0.4)
SFX.add(A.boom(0.5, 4.0, 64, 33, 1.3), tl0, G["impact"] * 0.6, send=0.5)
pad(["C2", "G2", "E3", "B3", "D4"], tl0, 63.8, (1800, 900), a=0.05, r=1.0, g=0.9, seed=61, send=0.6)
pad(["E2", "B2", "G3", "D4", "F#4"], 63.8, s6["drop"] - 0.05, (800, 1100), a=1.2, r=0.4, g=0.6, seed=62, send=0.6)
for t_, nm, v in [(62.4, "E5", 0.55), (63.4, "D5", 0.5), (64.4, "B4", 0.5), (65.4, "G4", 0.55)]:
    pno(nm, t_, v)
m0, m1 = s6["morph"]
for j in range(18):  # leaves settle into rings: a shimmering descending figure
    tt = m0 + (m1 - m0) * j / 18
    MUSIC.add(A.bell(["D7", "B6", "G6", "E6", "D6", "B5"][j % 6], 1.6, 0.5), tt, 0.011, pan=np.cos(j * 0.8) * 0.7, send=0.7)
n = int(1.9 * SR)
tt = np.arange(n) / SR
MUSIC.add(np.sin(2 * np.pi * np.cumsum(300 * 2 ** (tt / 1.9)) / SR) * np.sin(np.pi * tt / 1.9) ** 2, 65.4, 0.02, send=0.5)  # ring completes
td = s6["drop"]
SFX.add(falling_whistle(0.35, 3200, 1800), td - 0.35, 0.03, send=0.3)
SFX.add(drop_plink(1.0), td, 0.30, send=0.65)
SFX.add(A.boom(0.6, 4.0, 60, 30, 1.6), td, G["impact"] * 0.85, send=0.55)
cue(td, "FINAL drop — resolution")
end = DUR - td
MUSIC.add(A.supersaw_pad(["G1", "D2", "G2", "B2", "D3", "A3"], end, 0.02, 1.6, (2600, 900), 63), td, G["pad"] * 1.1, send=0.6)
MUSIC.add(A.strings(["G3", "D4", "B4", "D5"], end, 0.06, 1.6, 4000, 64), td, G["strings"] * 0.9, send=0.65)
MUSIC.add(A.choir(["G4", "B4", "D5"], end, 0.1, 1.6, 65), td, G["choir"] * 0.85, send=0.7)
for d, nm in enumerate(["G5", "B5", "D6"]):
    pno(nm, td + 0.01 * (d + 1), 0.7 - 0.08 * d)
MUSIC.add(A.bell("G6", 2.0, 1.5), td + 0.03, 0.04, send=0.8)
drone(note_hz("G1"), burst, DUR, 0.07, a=0.3, r=1.6)

# ================================================================ mix & master
hall = A.make_ir(3.6, 1.2, 0.55, 0.022, 7)
room = A.make_ir(1.0, 0.33, 0.15, 0.008, 8)
from scipy.signal import fftconvolve  # noqa: E402

music = MUSIC.x + np.stack([fftconvolve(MUSIC.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], room[:, c])[:N] for c in range(2)], axis=1) * 0.5
sfx = sfx + np.stack([fftconvolve(SFX.send[:, c] * 0.35, hall[:, c])[:N] for c in range(2)], axis=1) * 0.35
music, sfx = A.filt(music, "highpass", 30, 2), A.filt(sfx, "highpass", 26, 2)

ARC = [(0.0, -10), (ti - 0.02, -5), (ti, -2.5), (8.2, -3.5), (9.4, -3.0), (15.0, -2.5), (20.3, -1.0), (21.0, -2.5), (22.0, -3.5), (33.6, 0.0), (34.4, -2.0),
       (35.6, -5.5), (47.5, -3.0), (49.95, -1.5), (burst, 0.5), (58.0, 1.0), (60.9, 1.0), (61.2, -2.0), (63.0, -4.5), (66.8, -5.0), (td - 0.02, -4.0), (td, 0.5), (DUR, 0.5)]
tt = np.arange(N) / SR
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
sfx *= 10 ** (2.0 / 20)
music, sfx = A.master_eq(music), A.master_eq(sfx)

mix = music + sfx
fade = int(1.3 * SR)
mix[-fade:] *= (np.linspace(1, 0, fade) ** 1.6)[:, None]
mix[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]
gain = 1.0
for _ in range(4):
    lu = A.lufs_integrated(A.limiter(mix * gain, -1.2))
    gain *= 10 ** ((-14.0 - lu) / 20)
master = A.limiter(mix * gain, -1.2)
lu_m, tp_m = A.lufs_integrated(master), A.true_peak_db(master)
gr = 20 * np.log10(np.maximum(np.max(np.abs(master), axis=1), 1e-9) / np.maximum(np.max(np.abs(mix * gain), axis=1), 1e-9))

stem_music, stem_sfx = music * gain, sfx * gain
for s in (stem_music, stem_sfx):
    s[-fade:] *= (np.linspace(1, 0, fade) ** 1.6)[:, None]
pk = max(np.max(np.abs(stem_music)), np.max(np.abs(stem_sfx)))
if pk > 0.89:
    stem_music *= 0.89 / pk
    stem_sfx *= 0.89 / pk
bed = mix * gain
for c in range(2):
    bed[:, c] -= A.filt(bed[:, c], "bandpass", [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)

for name, x in (("music.wav", stem_music), ("sfx.wav", stem_sfx), ("master.wav", master), ("vo-bed.wav", bed)):
    A.write24(os.path.join(OUTDIR, name), x)
json.dump({"integrated_lufs": round(lu_m, 2), "true_peak_dbtp": round(tp_m, 2), "vo_bed_lufs": round(A.lufs_integrated(bed), 2),
           "short_term": [(round(a, 1), round(b, 1)) for a, b in A.short_term(master)], "cues": sorted(CUES, key=lambda c: c["t"])},
          open(os.path.join(OUTDIR, "cues.json"), "w"), indent=1)
print(f"limiter: max GR {-gr.min():.1f} dB, >1 dB {np.mean(gr < -1) * 100:.1f}% | master {lu_m:.2f} LUFS, TP {tp_m:.2f} dBTP | {len(CUES)} cues")
