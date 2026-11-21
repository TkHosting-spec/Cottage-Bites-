"""
THE CONFIDENCE LOOP — original score and sound design.

100% original audio generated in code (tools/audiolib.py): no samples, no sample
libraries, no third-party recordings, no external AI music services. Every cue is
derived from src/confidence/timeline.json and the same motion formulas the animation
uses (figure steps, rewinds, opportunity doors, evidence nodes, loop laps).

usage: python3 tools/soundtrack_confidence.py src/confidence/timeline.json audio/confidence-loop
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR, note_hz  # noqa: E402
from scipy.signal import fftconvolve  # noqa: E402

A.reseed(20261123)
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
s1, s2, s3, s4, s5, s6 = (T[k] for k in ("s1", "s2", "s3", "s4", "s5", "s6"))


# ---------------------------------------------------------------- instruments
def footstep(weight=1.0, bright=1.0):
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (70 + 40 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.06)
    scuff = A.filt(A.rng.standard_normal(n), "bandpass", [700 * bright, 3500 * bright]) * np.exp(-t / 0.025) * 0.35
    return (thud * 0.9 + scuff) * weight


def creak(dur):
    """A taut line under strain: a bowed tone bending upward with rough grain."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 180 * (1 + 1.6 * (t / dur) ** 2)
    grain = 1 + 0.35 * np.sin(2 * np.pi * 37 * t) * A.filt(A.rng.standard_normal(n), "lowpass", 60) * 4
    y = A.polyblep_saw(f, n) * grain
    return A.filt(A.filt(y, "bandpass", [300, 2600]), "lowpass", 3000) * (t / dur) ** 1.2


def snap_sound():
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    crack = A.filt(A.rng.standard_normal(n), "highpass", 2500) * np.exp(-t / 0.018)
    ping = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / tau) for f, tau in ((2350, 0.25), (3720, 0.18), (5110, 0.12))) * 0.3
    return crack + ping


def confirm(note_a, note_b, vel=1.0):
    a = A.pluck(note_a, vel * 0.8, 1.2, 0.65)
    b = A.pluck(note_b, vel, 1.6, 0.7)
    out = np.zeros(len(b) + int(0.07 * SR))
    out[: len(a)] += a
    out[int(0.07 * SR) : int(0.07 * SR) + len(b)] += b
    return out


def hat(vel=1.0):
    n = int(0.06 * SR)
    return A.filt(A.rng.standard_normal(n), "highpass", 7000) * np.exp(-np.arange(n) / (0.012 * SR)) * vel


def tape_rewind(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 1400 * (0.35 ** (t / dur))
    warble = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.04 * np.sin(2 * np.pi * 23 * t))) / SR)
    hiss = A.filt(A.rng.standard_normal(n), "bandpass", [1500, 6000]) * 0.3
    return (warble * 0.5 + hiss) * np.sin(np.pi * t / dur) ** 0.8


G = dict(pad=0.5, strings=0.42, piano=0.34, bass=0.28, pluck=0.2, bell=0.05, choir=0.18, kick=0.42, impact=0.58, whoosh=0.1, step=0.2, low=0.2)


def pad(notes, t0, t1, cutoff, a=1.4, r=1.4, g=1.0, seed=0, send=0.4):
    MUSIC.add(A.supersaw_pad(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["pad"] * g, send=send)


def strs(notes, t0, t1, cutoff=3000, a=1.6, r=1.6, g=1.0, seed=0, send=0.5):
    MUSIC.add(A.strings(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["strings"] * g, send=send)


def pno(name, t, vel=0.7, pan=0.0):
    MUSIC.add(A.felt_piano(name, vel), t, G["piano"], pan=pan, send=0.5)
    cue(t, f"piano {name}")


def ostinato(t0, t1, roots, cutoff_fn, g=1.0, pattern=(1, 0.55, 0.8, 0.55, 0.9, 0.55, 0.8, 0.6)):
    k, t = 0, t0
    while t < t1 - 1e-6:
        root = [nm for tf, nm in roots if tf <= t + 1e-6][-1]
        nm = root[:-1] + str(int(root[-1]) + 1) if (k % 8) in (2, 6) else root
        MUSIC.add(A.bass_note(nm, 0.24, cutoff_fn(t), pattern[k % len(pattern)]), t, G["bass"] * g, send=0.08)
        t += BEAT / 2
        k += 1


def drone(freq, t0, t1, g, a=2.0, r=2.0):
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)) * (1 + 0.1 * np.sin(2 * np.pi * 0.13 * t)) * A.env_adsr(n, a, r)
    MUSIC.add(y, t0, g)


# ---------------------------------------------------------------- the figure's steps (same choreography as motion.ts)
R = s2["rewinds"]
MOVES = [(-0.3, 6, 0.483, 0.33, False), (3.7, 2, 0.4, 0.3, False), (5.5, 3, 0.5, 0.32, False)]
for r in R:
    MOVES += [(r, 1, 0.5, 0.5, True), (r + 0.62, 4, 0.4, 0.3, False)]
MOVES += [(s3["step"], 1, 0.62, 0.62, False), (24.4, 1, 0.45, 0.45, False)]
walk0, walk1 = s6["walk"]
MOVES += [(walk0, 8, (walk1 - walk0) / 8, 0.3, False)]
for (t0, n, period, dur, glide) in MOVES:
    if glide:
        SFX.add(tape_rewind(0.55), t0, 0.07, send=0.3)
        SFX.add(A.reverse_swell(0.5, 400, 6000), t0, 0.03, send=0.3)
        cue(t0, "rewind")
        continue
    for k in range(n):
        land = t0 + k * period + dur * 0.82
        if land < 0:
            continue
        decisive = t0 >= walk0
        hesitant = t0 < 20
        w = 1.25 if decisive else (0.75 if hesitant else 1.1)
        SFX.add(footstep(w, 1.2 if decisive else 1.0), land, G["step"], pan=0.12 * (1 if k % 2 else -1), send=0.25)
        if decisive:
            SFX.add(A.kick(0.6 + 0.05 * k), land, G["kick"] * 0.6, send=0.1)
        cue(land, "footstep")

# ================================================================ SCENE 1 — hesitation
drone(note_hz("B1"), 0.0, 23.5, 0.08, a=1.2, r=0.4)
pad(["B1", "F#2", "D3", "E3", "A3"], 0.0, 9.0, (420, 700), a=1.5, r=1.0, g=0.75, seed=1)
SFX.add(A.air(9.0, 1.0, 1.0), 0.0, 0.012, send=0.3)
for t0 in (2.75, 6.8):  # hesitation motif: never resolves
    for d, (nm, v) in enumerate([("B4", 0.55), ("D5", 0.58), ("C#5", 0.52)]):
        pno(nm, t0 + d * 0.42, v, pan=0.15)
SFX.add(A.reverse_swell(0.9, 300, 4000), 2.6 - 0.9, 0.025, send=0.3)  # held breath before the stop

# ================================================================ SCENE 2 — the loop of hesitation
pad(["B1", "F#2", "D3", "G3", "C#4"], 9.0, 20.0, (600, 1000), a=1.0, r=0.6, g=0.8, seed=2)
strs(["F#5", "G5", "A5"], 11.0, 20.0, cutoff=3400, a=6.0, r=0.4, g=0.32, seed=3)
for r in R:  # the same motif, replayed identically each attempt
    for d, (nm, v) in enumerate([("B4", 0.5), ("D5", 0.52), ("C#5", 0.48)]):
        pno(nm, r + 0.75 + d * 0.42, v, pan=0.15)
OPPS = [9.5, 10.6, 11.9, 13.0, 14.1, 15.2, 16.3, 17.2]
OPP_X = [150, 930, 290, 800, 70, 1010, 380, 700]
for i, ot in enumerate(OPPS):
    pan = (OPP_X[i] - 540) / 540 * 0.8
    MUSIC.add(A.bell(["F#6", "A6", "E6", "B6", "D6", "C#7", "G6", "F#6"][i], 1.6, 0.6), ot, 0.022, pan=pan, send=0.6)
    SFX.add(A.whoosh(0.6, 3000, 500, pan, pan, shape="fall"), ot + 1.75, 0.03, send=0.3)
    SFX.add(A.boom(0.1, 1.2, 90, 60, 0.3), ot + 2.1, 0.06, pan=pan, send=0.2)
    cue(ot, "opportunity opens")
ostinato(10.0, 19.9, [(10.0, "B1")], lambda t: 260 + 300 * (t - 10) / 10, g=0.55, pattern=(0.9, 0.35, 0.5, 0.35, 0.7, 0.35, 0.5, 0.35))

# ================================================================ SCENE 3 — the first action
sq0, sq1 = s3["squeeze"]
snap = s3["snap"]
SFX.add(A.riser(snap - sq0 - 0.05, 120, 700), sq0, 0.065, send=0.25)
SFX.add(A.rumble(snap - sq0, 1.5, 0.05, 80), sq0, G["low"] * 1.1)
strs(["B4", "C5", "C#5"], sq0, snap - 0.02, cutoff=3200, a=3.0, r=0.02, g=0.45, seed=31)
t, bpm_t = 20.0, []
while t < 26.0:  # heartbeat matches the on-screen BPM readout
    bpm = np.interp(t, [20, 23.6, 26], [72, 128, 84])
    SFX.add(A.heartbeat(), t, G["low"] * (0.6 + 0.6 * np.interp(t, [20, 23.6, 26], [0, 1, 0.3])), send=0.05)
    t += 60.0 / bpm
SFX.add(creak(snap - s3["step"]), s3["step"], 0.06, send=0.2)
SFX.add(snap_sound(), snap, 0.16, send=0.5)
SFX.add(A.boom(1.0, 4.5, 70, 32, 1.2), snap, G["impact"], send=0.45)
cue(snap, "SNAP — the line breaks")
MUSIC.add(A.bell("D6", 3.0, 1.4), s3["card"] + 0.02, 0.05, send=0.7)
SFX.add(confirm("D5", "A5"), s3["card"] + 0.05, G["pluck"] * 1.2, send=0.5)
cue(s3["card"], "first evidence")
pad(["D2", "A2", "F#3", "A3", "E4"], snap + 0.4, 28.5, (900, 1400), a=1.8, r=0.8, g=0.85, seed=32)
pad(["G1", "D2", "B2", "D3", "F#3"], 28.5, 33.6, (1100, 1500), a=0.8, r=0.6, g=0.85, seed=33)
for t_, nm, v in [(24.6, "B4", 0.6), (25.05, "D5", 0.62), (25.5, "E5", 0.65), (26.4, "F#5", 0.6), (28.5, "D5", 0.55), (29.4, "B4", 0.55), (30.3, "A4", 0.55), (31.6, "F#4", 0.55)]:
    pno(nm, t_, v)  # the motif, now resolving upward
SFX.add(A.whoosh(1.8, 400, 5000, 0, 0, shape="rise"), s3["lift"][0], G["whoosh"] * 0.8, send=0.3)

# ================================================================ SCENE 4 — evidence
NODE_N = 12
node_t = [s4["nodeStart"] + (s4["nodeEnd"] - s4["nodeStart"]) * ((i - 1) / (NODE_N - 2)) ** 0.82 for i in range(1, NODE_N)]
SCALE = [("D5", "F#5"), ("E5", "A5"), ("F#5", "B5"), ("A5", "D6"), ("B4", "E5"), ("D5", "G5"), ("E5", "A5"), ("F#5", "B5"), ("A5", "C#6"), ("B5", "E6"), ("D6", "F#6")]
for i, nt in enumerate(node_t):
    a, b = SCALE[i % len(SCALE)]
    SFX.add(confirm(a, b, 0.75 + 0.02 * i), nt + 0.05, G["pluck"], pan=0.3 * np.sin(i * 1.9), send=0.45)
    SFX.add(A.wood_click(1.3), nt, G["step"] * 0.35, send=0.1)
    cue(nt, f"evidence {i + 2}")
chords4 = [(33.6, ["D2", "A2", "F#3", "A3", "D4"]), (36.0, ["A1", "E2", "C#3", "E3", "A3"]), (38.0, ["B1", "F#2", "D3", "F#3", "B3"]), (40.0, ["G1", "D2", "B2", "D3", "G3"]),
           (42.0, ["D2", "A2", "F#3", "A3", "D4"]), (44.0, ["A1", "E2", "C#3", "E3", "A3"])]
for j, (t0, notes) in enumerate(chords4):
    t1 = chords4[j + 1][0] if j + 1 < len(chords4) else 46.0
    pad(notes, t0, t1, (1000 + 120 * j, 1150 + 140 * j), a=0.6, r=0.5, seed=40 + j)
strs(["D4", "F#4", "A4"], 38.0, 46.0, cutoff=3600, a=3.0, r=0.6, g=0.7, seed=48)
ostinato(36.0, 45.95, [(36.0, "A1"), (38.0, "B1"), (40.0, "G1"), (42.0, "D2"), (44.0, "A1")], lambda t: 500 + 1500 * (t - 36) / 10, g=0.85)
t = 38.0
while t < 45.95:
    SFX.add(A.kick(0.55 + 0.03 * (t - 38)), t, G["kick"] * 0.7, send=0.05)
    t += 1.0
SFX.add(A.whoosh(1.6, 600, 4000, -0.3, 0.3, shape="arc"), s5["morph"][0], G["whoosh"], send=0.3)

# ================================================================ SCENE 5 — the loop
lap0 = s5["lapStart"]


def laps(t):
    d = max(0.0, t - lap0)
    return 0.2 * d + 0.0146 * d * d


passes = []
for i in range(5):
    for k in range(0, 8):
        target = k + i / 5
        if target < 0.05:
            continue
        # solve 0.0146 d^2 + 0.2 d - target = 0
        d = (-0.2 + np.sqrt(0.04 + 4 * 0.0146 * target)) / (2 * 0.0146)
        tt = lap0 + d
        if tt < s5["collapse"][0]:
            passes.append((tt, i, k))
passes.sort()
STATION_NOTES = ["D5", "F#5", "A5", "B5", "D6"]
for tt, i, k in passes:
    nm = STATION_NOTES[i]
    up = min(1, k)  # an octave lift from lap 2 onward on the top note
    MUSIC.add(A.pluck(nm, 0.75 + 0.05 * k, 1.4, 0.65), tt, G["pluck"] * 1.1, pan=np.cos(i * 1.256) * 0.5, send=0.4)
    if i == 0:
        SFX.add(A.boom(0.25, 1.6, 90, 50, 0.4), tt, G["impact"] * 0.22, send=0.3)
    cue(tt, f"station {i} lap {k}")
chords5 = [(46.0, ["G1", "D2", "B2", "D3", "G3"]), (48.0, ["D2", "A2", "F#3", "A3", "D4"]), (50.0, ["A1", "E2", "C#3", "E3", "A3"]), (52.0, ["B1", "F#2", "D3", "F#3", "B3"]),
           (54.0, ["G1", "D2", "B2", "D3", "G3", "B3"]), (56.0, ["D2", "A2", "F#3", "A3", "D4", "F#4"]), (58.0, ["A1", "E2", "C#3", "E3", "A3", "C#4"])]
for j, (t0, notes) in enumerate(chords5):
    t1 = chords5[j + 1][0] if j + 1 < len(chords5) else s5["collapse"][0] + 0.2
    pad(notes, t0, t1, (1400 + 180 * j, 1650 + 200 * j), a=0.4, r=0.4, seed=50 + j)
strs(["D4", "A4", "D5", "F#5"], 48.0, s5["collapse"][0] + 0.3, cutoff=4200, a=2.5, r=0.4, g=0.85, seed=58)
MUSIC.add(A.choir(["D4", "F#4", "A4"], 60.0 - 52.0, 1.5, 0.6, 59), 52.0, G["choir"] * 0.8, send=0.6)
ostinato(46.0, s5["collapse"][0], [(46.0, "G1"), (48.0, "D2"), (50.0, "A1"), (52.0, "B1"), (54.0, "G1"), (56.0, "D2"), (58.0, "A1")], lambda t: 800 + 2400 * (t - 46) / 13.6, g=1.0)
t = 46.0
while t < s5["collapse"][0] - 0.01:
    SFX.add(A.kick(0.75 + 0.25 * (t - 46) / 13.6), t, G["kick"], send=0.05)
    SFX.add(hat(0.6), t + BEAT / 2, 0.05, pan=0.3, send=0.1)
    t += BEAT
SFX.add(A.snare_roll(s5["collapse"][0] - 57.6, 6, 28), 57.6, 0.09, send=0.3)
SFX.add(A.riser(s5["collapse"][0] - 56.6, 180, 1300), 56.6, 0.065, send=0.3)

# ================================================================ SCENE 6 — the threshold, crossed
c0, c1 = s5["collapse"]
SFX.add(A.whoosh(c1 - c0, 6000, 300, 0, 0, shape="fall"), c0, G["whoosh"] * 1.1, send=0.4)
SFX.add(A.boom(0.4, 3.5, 66, 34, 1.0), c1, G["impact"] * 0.5, send=0.4)
pad(["B1", "F#2", "D3", "A3", "E4"], c1 - 0.2, s6["cross"], (900, 1700), a=0.6, r=0.1, g=0.8, seed=61, send=0.5)
strs(["F#4", "A4", "D5"], c1, s6["cross"], cutoff=3800, a=2.0, r=0.05, g=0.7, seed=62)
SFX.add(A.riser(s6["cross"] - 62.4, 160, 1000), 62.4, 0.06, send=0.3)
SFX.add(A.reverse_swell(1.3, 300, 9000), s6["cross"] - 1.3, 0.07, send=0.3)
tc = s6["cross"]
SFX.add(A.boom(1.15, 5.5, 72, 30, 1.6), tc, G["impact"] * 1.05, send=0.55)
SFX.add(snap_sound()[: int(0.4 * SR)] * 0.5, tc, 0.06, send=0.6)
cue(tc, "CROSSING — the threshold")
end = DUR - tc
MUSIC.add(A.supersaw_pad(["D2", "A2", "D3", "F#3", "A3", "E4"], end, 0.03, 2.0, (2800, 1000), 63), tc, G["pad"] * 1.15, send=0.6)
MUSIC.add(A.strings(["D4", "F#4", "A4", "D5"], end, 0.06, 2.0, 4200, 64), tc, G["strings"] * 1.0, send=0.65)
MUSIC.add(A.choir(["D4", "F#4", "A4"], end, 0.15, 2.0, 65), tc, G["choir"] * 1.0, send=0.7)
for d, nm in enumerate(["D5", "F#5", "A5", "D6"]):
    pno(nm, tc + 0.012 * d, 0.75 - 0.08 * d)
MUSIC.add(A.bell("A6", 2.4, 1.6), tc + 0.03, 0.04, send=0.8)
for t_, nm in [(66.2, "F#5"), (67.0, "A5"), (67.8, "B5"), (68.6, "D6")]:
    pno(nm, t_, 0.5)
drone(note_hz("D1"), tc, DUR, 0.07, a=0.2, r=1.8)

# ================================================================ mix & master
hall = A.make_ir(3.4, 1.15, 0.55, 0.02, 7)
room = A.make_ir(0.9, 0.3, 0.14, 0.008, 8)
music = MUSIC.x + np.stack([fftconvolve(MUSIC.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], room[:, c])[:N] for c in range(2)], axis=1) * 0.5
sfx = sfx + np.stack([fftconvolve(SFX.send[:, c] * 0.35, hall[:, c])[:N] for c in range(2)], axis=1) * 0.35
music, sfx = A.filt(music, "highpass", 32, 2), A.filt(sfx, "highpass", 28, 2)

ARC = [(0.0, -7.5), (9.0, -6.0), (19.5, -4.5), (20.0, -5.0), (snap - 0.03, -2.5), (snap, -1.0), (24.2, -4.0), (33.0, -3.5), (33.6, -3.0), (45.5, -1.0),
       (46.0, -1.5), (c0, 1.5), (c1, -2.5), (tc - 0.05, -1.5), (tc, 1.0), (DUR, 1.0)]
tt = np.arange(N) / SR
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
sfx *= 10 ** (2.0 / 20)
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
fade = int(1.4 * SR)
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
