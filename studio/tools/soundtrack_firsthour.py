"""
THE FIRST-HOUR ADVANTAGE — original score and sound design.

100% original audio generated in code (tools/audiolib.py + the instruments below): no samples,
no sample libraries, no third-party recordings, no external AI music services. Every cue is
derived from src/morning/timeline.json, the same file that drives the animation.

usage: python3 tools/soundtrack_firsthour.py src/morning/timeline.json audio/first-hour
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR, note_hz  # noqa: E402
from scipy.signal import fftconvolve  # noqa: E402

A.reseed(20261122)
T = json.load(open(sys.argv[1]))
OUTDIR = sys.argv[2]
os.makedirs(OUTDIR, exist_ok=True)
DUR = float(T["duration"])
N = int(round(DUR * SR))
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
def notif(freq=1760, vel=1.0):
    """Phone-like notification: two short sine pips (original synthesis)."""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    a = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.035)
    b = np.zeros(n)
    k = int(0.075 * SR)
    b[k:] = np.sin(2 * np.pi * freq * 1.335 * t[: n - k]) * np.exp(-t[: n - k] / 0.05)
    return (a + b) * 0.5 * vel


def buzz(dur=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sign(np.sin(2 * np.pi * 150 * t)) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t))
    return A.filt(y, "lowpass", 900) * np.sin(np.pi * t / dur) * 0.6


def led_flip():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    click = A.filt(A.rng.standard_normal(n), "bandpass", [2000, 7000]) * np.exp(-t / 0.004)
    tone = np.sin(2 * np.pi * 2093 * t) * np.exp(-t / 0.12) * 0.35
    return click + tone


def pour(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = A.rng.standard_normal(n)
    f = 700 + 900 * (t / dur)  # rising pitch as the glass fills
    y = A.tv_filter(noise, lambda tt: 600 + 1100 * tt / dur, "bandpass" if False else "lowpass")
    burble = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.15 * np.sin(2 * np.pi * 13 * t))) / SR) * 0.15
    return (A.filt(y, "highpass", 300) * 0.6 + burble) * A.env_adsr(n, 0.08, 0.25)


def thud(vel=1.0):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (95 + 60 * np.exp(-t / 0.015)) * t) * np.exp(-t / 0.08)
    top = A.filt(A.rng.standard_normal(n), "bandpass", [400, 2500]) * np.exp(-t / 0.02) * 0.3
    return (body + top) * vel


def glass_snap():
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    crack = A.filt(A.rng.standard_normal(n), "highpass", 3000) * np.exp(-t / 0.02)
    ping = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / tau) for f, tau in ((2637, 0.4), (3951, 0.3), (5274, 0.2))) * 0.25
    return crack + ping


def hat(vel=1.0, tau=0.012):
    n = int(0.08 * SR)
    return A.filt(A.rng.standard_normal(n), "highpass", 7000) * np.exp(-np.arange(n) / (tau * SR)) * vel


def snare(vel=1.0):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)
    nz = A.filt(A.rng.standard_normal(n), "bandpass", [1200, 8000]) * np.exp(-t / 0.08)
    return (tone * 0.6 + nz) * vel


def texture(dur, seed):
    """Chaotic granular bed (scene 5): random short grains in a dissonant cluster."""
    A.reseed(seed)
    n = int(dur * SR)
    y = np.zeros(n)
    freqs = [note_hz(x) for x in ("A4", "A#4", "C5", "D#5", "E5", "F#5")]
    for _ in range(int(dur * 26)):
        i = A.rng.integers(0, n - int(0.2 * SR))
        g = int(A.rng.uniform(0.03, 0.12) * SR)
        tt = np.arange(g) / SR
        f = freqs[A.rng.integers(len(freqs))] * A.rng.choice([0.5, 1, 2])
        y[i : i + g] += np.sin(2 * np.pi * f * tt) * np.hanning(g) * A.rng.uniform(0.2, 0.6)
    return A.filt(y, "lowpass", 5000)


G = dict(pad=0.5, strings=0.42, piano=0.34, bass=0.3, pluck=0.22, bell=0.05, choir=0.17, kick=0.44, impact=0.6, whoosh=0.1, tick=0.09, ui=0.07, foley=0.14, low=0.2)


def pad(notes, t0, t1, cutoff, a=1.2, r=1.2, g=1.0, seed=0, send=0.45):
    MUSIC.add(A.supersaw_pad(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["pad"] * g, send=send)


def strs(notes, t0, t1, cutoff=3200, a=1.5, r=1.2, g=1.0, seed=0, send=0.5):
    MUSIC.add(A.strings(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["strings"] * g, send=send)


def pno(name, t, vel=0.7, pan=0.0):
    MUSIC.add(A.felt_piano(name, vel), t, G["piano"], pan=pan, send=0.5)
    cue(t, f"piano {name}")


def impact(t, w=1.0, label="IMPACT"):
    SFX.add(A.boom(w, 3.5, 66, 32, 1.0), t, G["impact"] * w, send=0.4)
    SFX.add(A.kick(0.9), t, G["kick"] * 0.8 * w, send=0.1)
    cue(t, label)


def drone(freq, t0, t1, g, a=2.0, r=2.0):
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)) * (1 + 0.1 * np.sin(2 * np.pi * 0.13 * t)) * A.env_adsr(n, a, r)
    MUSIC.add(y, t0, g)


def bassline(t0, t1, beat, roots, cutoff_fn, g=1.0, pattern=(1, 0.5, 0.75, 0.5)):
    k, t = 0, t0
    while t < t1 - 1e-6:
        root = [nm for tf, nm in roots if tf <= t + 1e-6][-1]
        MUSIC.add(A.bass_note(root, beat * 0.45, cutoff_fn(t), pattern[k % len(pattern)]), t, G["bass"] * g, send=0.08)
        t += beat / 2
        k += 1


# ================================================================ SCENE 1 — the first moments (A minor, anticipation)
drone(note_hz("A1"), 0.0, 9.0, 0.06, a=1.0, r=0.3)
SFX.add(A.air(9.0, 1.2, 0.5), 0.0, 0.012, send=0.3)
for k in range(3):  # bedside clock ticking before the flip
    tt = 0.2 + k * 0.5
    SFX.add(A.tick(1.6, 0.05, 0.3), tt, G["tick"], pan=-0.1, send=0.2)
    cue(tt, "tick")
SFX.add(led_flip(), s1["flip"], 0.22, send=0.3)
SFX.add(A.boom(0.35, 2.0, 80, 40, 0.5), s1["flip"], G["impact"] * 0.45, send=0.3)
cue(s1["flip"], "IMPACT clock flips 06:00")
pad(["A2", "E3", "B3", "C4"], s1["flip"], 4.6, (380, 900), a=1.8, r=0.6, g=0.7, seed=1)
SFX.add(A.whoosh(0.6, 600, 3000, 0.4, -0.4, shape="arc"), s1["room"] - 0.25, G["whoosh"], send=0.3)
cue(s1["room"], "whoosh room")
SFX.add(A.reverse_swell(1.0, 200, 3000), s1["beam"] - 0.2, 0.03, send=0.4)
MUSIC.add(A.shimmer(["E5", "B5", "E6"], 1.6, 0.6, 0.8), s1["beam"], 0.03, send=0.6)
for i, ct in enumerate(s1["cuts"]):  # three rapid close-ups
    SFX.add(A.whoosh(0.22, 4000, 900, (-1) ** i * 0.6, (-1) ** (i + 1) * 0.6, shape="fall"), ct - 0.12, G["whoosh"] * 1.1, send=0.2)
    SFX.add(A.wood_click(1.5), ct, G["tick"] * 1.1, send=0.1)
    cue(ct, "cut")
SFX.add(buzz(0.3), s1["cuts"][1] + 0.08, 0.12, pan=0.2)
MUSIC.add(A.bell("E6", 2.0, 0.9), s1["cuts"][2], 0.05, send=0.7)
bassline(s1["text"], 8.1, 0.5, [(s1["text"], "A1")], lambda t: 300 + 200 * (t - 4.6) / 3.5, g=0.6, pattern=(0.9, 0.35, 0.6, 0.35))
pad(["A2", "E3", "C4", "E4"], s1["text"], 8.1, (700, 1300), a=0.4, r=0.4, g=0.8, seed=2)
for i, wt in enumerate(s1["words"]):
    if i in (0, 5):
        SFX.add(A.boom(0.45, 1.8, 80, 45, 0.5), wt, G["impact"] * 0.45, send=0.3)
        SFX.add(A.kick(0.8), wt, G["kick"] * 0.6)
        cue(wt, "IMPACT word slam")
    else:
        SFX.add(A.whoosh(0.18, 2500, 800, 0, 0, shape="fall"), wt - 0.08, G["whoosh"] * 0.6, send=0.2)
        SFX.add(A.tick(1.2, 0.05, 0.4), wt, G["tick"] * 0.8)
        cue(wt, "word")
SFX.add(A.riser(9.0 - s1["dive"], 200, 1600), s1["dive"], 0.07, send=0.3)
SFX.add(A.reverse_swell(0.9, 300, 9000), 9.0 - 0.9, 0.06, send=0.3)

# ================================================================ SCENE 2 — two mornings
impact(s2["split"], 0.8, "IMPACT split")
SFX.add(A.whoosh(0.4, 300, 5000, -0.6, 0.6, shape="rise"), s2["txtA"] - 0.3, G["whoosh"] * 0.7, send=0.2)
pad(["A2", "E3", "G3", "C4"], 9.0, 13.2, (600, 900), a=0.3, r=0.4, g=0.75, seed=3)
bassline(9.0, 17.6, 0.5, [(9.0, "A1"), (11.0, "F1"), (13.2, "C2"), (15.2, "G1")], lambda t: 350 + 300 * (t - 9) / 8, g=0.75)
t = 9.0
while t < 17.55:  # pulse
    SFX.add(A.kick(0.6), t, G["kick"] * 0.55, send=0.05)
    t += 1.0
for i, nt in enumerate(s2["notifs"]):  # reactive half (top / left)
    SFX.add(notif([1760, 1976, 1568, 2093][i % 4], 0.8 + 0.02 * i), nt, G["ui"] * (0.8 + 0.04 * i), pan=-0.35 + 0.1 * np.sin(i * 2.1), send=0.15)
    cue(nt, "notif")
SFX.add(pour(1.0), s2["calm"][0], G["foley"] * 0.6, pan=0.3, send=0.3)
cue(s2["calm"][0], "pour")
SFX.add(A.pen_scratch(0.9), s2["calm"][1], G["foley"] * 0.7, pan=0.3, send=0.2)
MUSIC.add(A.bell("C6", 2.0, 1.0), s2["calm"][2], 0.04, pan=0.3, send=0.7)
for k, nm in enumerate(["C5", "E5", "G5"]):
    MUSIC.add(A.pluck(nm, 0.6, 1.4, 0.5), s2["calm"][k] + 0.05, G["pluck"] * 0.8, pan=0.35, send=0.4)
SFX.add(A.whoosh(0.5, 500, 4500, 0.5, -0.5, shape="arc"), s2["diag"] - 0.2, G["whoosh"], send=0.3)
cue(s2["diag"], "whoosh diagonal")
t = s2["diag"] + 0.25
while t < s2["swap"] - 0.05:  # the identical 24 hours tick by
    SFX.add(A.tick(1.0, 0.05, 0.3), t, G["tick"] * 0.9, send=0.2)
    t += 1.6 / 8
pad(["C3", "G3", "E4"], 13.2, 14.9, (700, 1000), a=0.2, r=0.3, g=0.8, seed=4)
SFX.add(A.whoosh(0.4, 3500, 500, 0, 0, shape="fall"), s2["swap"] - 0.15, G["whoosh"] * 1.1, send=0.3)
cue(s2["swap"], "whoosh swap")
t = s2["swap"]
while t < s2["diverge"]:  # thumb-scroll flicks on the feed side
    SFX.add(A.paper_flick(), t, 0.04, pan=-0.5, send=0.1)
    t += 0.17
for i, kt in enumerate(s2["ticks"]):
    MUSIC.add(A.pluck(["E5", "G5", "C6"][i], 0.85, 1.5, 0.6), kt, G["pluck"], pan=0.45, send=0.4)
    SFX.add(A.wood_click(1.2), kt, G["tick"], pan=0.45)
    cue(kt, "tick-box")
pad(["G2", "D3", "B3", "D4"], 14.9, 17.6, (800, 1100), a=0.2, r=0.4, g=0.8, seed=5)
# diverge: the deliberate line rises
MUSIC.add(A.strings(["E4", "A4", "C5"], 3.4, 1.2, 0.6, 3400, 6), s2["diverge"], G["strings"] * 0.8, send=0.5)
pad(["F2", "C3", "A3", "E4"], s2["diverge"], 20.9, (900, 1500), a=0.6, r=0.6, g=0.85, seed=7)
SFX.add(A.riser(2.2, 200, 900), s2["diverge"], 0.04, send=0.3)
for i in range(3):
    tt = s2["txtC"] + i * 0.35
    SFX.add(A.boom(0.25, 1.2, 90, 50, 0.3), tt, G["impact"] * 0.32, send=0.25)
    cue(tt, "IMPACT word")
SFX.add(A.reverse_swell(0.6, 300, 6000), s2["out"] - 0.3, 0.05, send=0.3)

# ================================================================ SCENE 3 — the first decision
orb, dec, cutT = s3["orb"], s3["decide"], s3["cut"]
drone(note_hz("A1"), orb, dec, 0.09, a=0.6, r=0.05)
pad(["A2", "E3", "A#3", "C4"], orb, dec, (500, 1100), a=1.0, r=0.03, g=0.8, seed=31)
for i, pt in enumerate(s3["pulls"]):  # each distraction lands and tugs
    SFX.add(notif([1568, 1760, 1976, 2349, 2093, 1661][i % 6], 0.75), pt, G["ui"] * (0.7 + 0.025 * i), pan=np.cos(i * 2.3) * 0.7, send=0.2)
    SFX.add(A.whoosh(0.15, 3000, 700, np.cos(i * 2.3) * 0.8, 0, shape="fall"), pt - 0.1, G["whoosh"] * 0.4, send=0.1)
    cue(pt, "distraction")
t = orb
while t < dec:  # heartbeat speeds up with the pressure
    bpm = np.interp(t, [orb, s3["tighten"], dec], [70, 96, 132])
    SFX.add(A.heartbeat(0.9), t, G["low"] * np.interp(t, [orb, dec], [0.5, 1.1]), send=0.05)
    t += 60 / bpm
SFX.add(A.riser(dec - s3["tighten"], 140, 1200), s3["tighten"], 0.075, send=0.25)
strs(["A4", "A#4", "B4"], s3["tighten"], dec, cutoff=3000, a=1.6, r=0.02, g=0.45, seed=32)
# the decision: the world freezes (everything stops), one tick, then the cut
SFX.add(A.tick(2.0, 0.06, 0.5), dec, G["tick"] * 1.5, send=0.5)
cue(dec, "decision tick")
SFX.add(A.reverse_swell(cutT - dec, 500, 9000), dec, 0.05, send=0.3)
SFX.add(glass_snap(), cutT, 0.2, send=0.5)
impact(cutT, 1.1, "IMPACT tethers cut")
MUSIC.add(A.supersaw_pad(["C3", "G3", "C4", "E4", "G4"], 33.0 - cutT + 0.6, 0.05, 0.6, (1200, 1500), 33), cutT, G["pad"] * 0.95, send=0.55)
SFX.add(A.whoosh(0.9, 400, 6000, 0, 0, shape="rise"), s3["beam"] - 0.2, G["whoosh"] * 1.2, send=0.4)
cue(s3["beam"], "beam")
MUSIC.add(A.choir(["C4", "E4", "G4"], 33.0 - s3["beam"], 1.2, 0.8, 34), s3["beam"], G["choir"] * 0.8, send=0.6)
for t_, nm, v in [(s3["txt"], "E5", 0.6), (s3["txt"] + 0.3, "G5", 0.62), (s3["txt"] + 1.0, "C6", 0.66)]:
    pno(nm, t_, v)
for p0 in (29.0, 30.2, 31.4, 32.4):  # direction pulses
    SFX.add(A.boom(0.22, 1.4, 90, 50, 0.4), p0, G["impact"] * 0.3, send=0.35)
    MUSIC.add(A.bell("G6", 1.4, 0.7), p0, 0.025, send=0.7)
    cue(p0, "pulse")
bassline(29.0, 33.0, 0.55, [(29.0, "C2"), (31.2, "G1")], lambda t: 300 + 300 * (t - 29) / 4, g=0.55, pattern=(0.8, 0.3, 0.5, 0.3))
SFX.add(A.reverse_swell(0.8, 300, 7000), 33.0 - 0.8, 0.05, send=0.3)

# ================================================================ SCENE 4 — momentum (beat = 0.55 s: one action = 4 beats)
B4 = 0.55
acts = s4["acts"]
chords4 = [(33.0, ["A2", "E3", "C4", "E4"], "A1"), (35.2, ["F2", "C3", "A3", "E4"], "F1"), (37.4, ["C3", "G3", "E4", "G4"], "C2"), (39.6, ["G2", "D3", "B3", "D4"], "G1"),
           (41.8, ["A2", "E3", "C4", "E4", "A4"], "A1"), (44.0, ["F2", "C3", "A3", "C4", "F4"], "F1")]
for j, (t0, notes, _) in enumerate(chords4):
    t1 = chords4[j + 1][0] if j + 1 < len(chords4) else 46.0
    pad(notes, t0, t1, (900 + 160 * j, 1100 + 200 * j), a=0.08, r=0.35, seed=40 + j)
strs(["E4", "A4", "C5"], 37.4, 46.0, cutoff=3800, a=2.5, r=0.4, g=0.7, seed=48)
bassline(33.0, 45.98, B4, [(c[0], c[2]) for c in chords4], lambda t: 450 + 1700 * (t - 33) / 13, g=0.9)
t, k = 33.0, 0
while t < 45.98:
    SFX.add(A.kick(0.65 + 0.025 * (t - 33)), t, G["kick"] * 0.75, send=0.05)
    if t >= acts[2]:
        SFX.add(hat(0.55), t + B4 / 2, 0.05, pan=0.3, send=0.1)
    if t >= acts[4] and k % 2 == 1:
        SFX.add(snare(0.7), t, 0.09, send=0.2)
    if t >= acts[5]:
        SFX.add(hat(0.4), t + B4 / 4, 0.035, pan=-0.3)
        SFX.add(hat(0.4), t + 3 * B4 / 4, 0.035, pan=0.3)
    t += B4
    k += 1
for i, at in enumerate(acts):  # each action begins with a hit
    SFX.add(A.whoosh(0.3, 3000, 600, -0.4, 0.4, shape="fall"), at - 0.18, G["whoosh"] * 0.8, send=0.2)
    SFX.add(A.boom(0.3, 1.4, 85, 45, 0.35), at, G["impact"] * 0.35, send=0.25)
    cue(at, f"IMPACT action {i}")
SFX.add(pour(1.4), acts[0] + 0.1, G["foley"] * 0.7, send=0.3)
SFX.add(A.air(2.0, 0.6, 0.8), acts[1], 0.05, send=0.3)  # breath
for d in (0.35, 0.75, 1.05):  # blocks drop into the plan
    SFX.add(thud(0.8), acts[2] + d + 0.22, G["foley"] * 1.1, send=0.2)
    cue(acts[2] + d + 0.22, "block lands")
for k in range(3):
    SFX.add(A.pen_scratch(0.55), acts[3] + 0.15 + k * 0.62, G["foley"] * 0.6, pan=0.15, send=0.2)
t = acts[4]
while t < acts[5]:  # the focus timer
    SFX.add(A.tick(1.8, 0.04, 0.25), t, G["tick"] * 0.7, send=0.15)
    t += B4 / 2
SFX.add(A.riser(46.0 - acts[5], 200, 1400), acts[5], 0.06, send=0.3)
for i, wt in enumerate(s4["txt"]):
    MUSIC.add(A.pluck(["A5", "C6", "E6", "A6"][i], 0.8, 1.4, 0.65), wt, G["pluck"] * 0.9, pan=-0.2, send=0.4)
    cue(wt, "word")
MUSIC.add(A.bell("A6", 2.0, 1.0), s4["txt"][3], 0.04, send=0.7)

# ================================================================ SCENE 5 — scattered → system
chaos0, pulseT = s5["chaos"], s5["pulse"]
impact(chaos0, 0.7, "IMPACT chaos")
MUSIC.add(texture(pulseT - chaos0, 77), chaos0, 0.08, send=0.4)
pad(["A2", "D#3", "A#3", "E4"], chaos0, pulseT, (500, 900), a=0.3, r=0.05, g=0.65, seed=51)
drone(note_hz("A#1"), chaos0, pulseT, 0.06, a=0.4, r=0.05)
for i in range(3):
    tt = s5["txtA"] + [0, 0.35, 0.8][i]
    SFX.add(A.boom(0.4, 1.6, 80, 45, 0.4), tt, G["impact"] * 0.4, send=0.3)
    SFX.add(A.kick(0.8), tt, G["kick"] * 0.6)
    cue(tt, "IMPACT word")
SFX.add(A.reverse_swell(0.9, 300, 8000), pulseT - 0.9, 0.06, send=0.3)
impact(pulseT, 1.0, "IMPACT first-hour pulse")
MUSIC.add(A.bell("C6", 3.0, 1.4), pulseT, 0.06, send=0.8)
# order: an ascending arpeggio as rows lock in (C major / F lydian)
ARP = ["C5", "E5", "G5", "B5", "C6", "D6", "E6", "G6"]
for k in range(22):
    tt = s5["align"][0] + 0.25 + k * 0.125
    MUSIC.add(A.pluck(ARP[k % 8], 0.55 + 0.015 * k, 1.0, 0.6), tt, G["pluck"] * 0.75, pan=0.5 * np.sin(k * 1.3), send=0.4)
cue(s5["align"][0] + 0.25, "arpeggio")
chords5 = [(pulseT, ["C3", "G3", "E4", "G4"], "C2"), (54.2, ["F2", "C3", "A3", "E4"], "F1"), (56.2, ["A2", "E3", "C4", "E4"], "A1"), (58.2, ["G2", "D3", "B3", "D4", "G4"], "G1")]
for j, (t0, notes, _) in enumerate(chords5):
    t1 = chords5[j + 1][0] if j + 1 < len(chords5) else 60.0
    pad(notes, t0, t1, (1300 + 200 * j, 1600 + 250 * j), a=0.15, r=0.3, seed=52 + j)
strs(["E4", "G4", "C5", "E5"], pulseT, 60.0, cutoff=4200, a=2.0, r=0.3, g=0.85, seed=56)
bassline(pulseT, 59.98, 0.5, [(c[0], c[2]) for c in chords5], lambda t: 700 + 2200 * (t - 52.2) / 7.8, g=1.0)
t = pulseT
while t < 59.98:
    SFX.add(A.kick(0.75 + 0.2 * (t - pulseT) / 7.8), t, G["kick"] * 0.9, send=0.05)
    SFX.add(hat(0.55), t + 0.25, 0.05, pan=0.3, send=0.1)
    t += 0.5
SFX.add(A.whoosh(1.4, 500, 4000, 0, 0, shape="arc"), s5["tilt"], G["whoosh"], send=0.35)
cue(s5["tilt"], "whoosh tilt")
MUSIC.add(A.shimmer(["G5", "C6", "E6", "G6"], 3.5, 0.2, 1.2), 56.2, 0.035, send=0.6)
for t_, nm, v in [(s5["txtB"], "E5", 0.6), (s5["txtB"] + 0.4, "G5", 0.6), (s5["txtB"] + 0.7, "C6", 0.66)]:
    pno(nm, t_, v)
SFX.add(A.snare_roll(60.0 - 58.0, 6, 26), 58.0, 0.08, send=0.3)
SFX.add(A.riser(60.0 - 57.4, 180, 1500), 57.4, 0.07, send=0.3)

# ================================================================ SCENE 6 — final impact
impact(s6["dive"], 1.0, "IMPACT dive")
SFX.add(A.whoosh(2.5, 300, 7000, 0, 0, shape="rise"), s6["dive"], G["whoosh"] * 1.3, send=0.4)
pad(["A2", "E3", "C4", "G4"], s6["dive"], s6["reveal"], (1500, 2600), a=0.05, r=0.05, g=0.9, seed=61)
t = s6["dive"]
while t < s6["reveal"] - 0.01:  # the fly-over: doubled pulse
    SFX.add(A.kick(0.85), t, G["kick"] * 0.85)
    SFX.add(hat(0.6), t + 0.125, 0.045)
    t += 0.25
SFX.add(A.reverse_swell(1.1, 300, 9500), s6["reveal"] - 1.1, 0.08, send=0.3)
tr = s6["reveal"]
SFX.add(A.boom(1.2, 5.5, 72, 30, 1.6), tr, G["impact"] * 1.1, send=0.55)
cue(tr, "CLIMAX reveal")
end_music = s6["black"] - tr
MUSIC.add(A.supersaw_pad(["C2", "G2", "C3", "E3", "G3", "D4"], end_music + 0.3, 0.03, 0.3, (3000, 2000), 63), tr, G["pad"] * 1.2, send=0.6)
MUSIC.add(A.strings(["E4", "G4", "C5", "E5"], end_music + 0.3, 0.06, 0.3, 4400, 64), tr, G["strings"] * 1.05, send=0.65)
MUSIC.add(A.choir(["C4", "E4", "G4"], end_music + 0.3, 0.2, 0.3, 65), tr, G["choir"] * 1.1, send=0.7)
bassline(tr, s6["black"], 0.5, [(tr, "C2"), (64.5, "F1"), (65.5, "G1")], lambda t: 1600, g=0.9)
t = tr
while t < s6["black"] - 0.01:
    SFX.add(A.kick(0.9), t, G["kick"] * 0.8, send=0.05)
    SFX.add(hat(0.5), t + 0.25, 0.045, pan=0.25, send=0.1)
    t += 0.5
for d, nm in enumerate(["C5", "E5", "G5", "C6"]):
    pno(nm, tr + 0.012 * d, 0.75 - 0.08 * d)
MUSIC.add(A.bell("G6", 2.4, 1.6), s6["txtA"], 0.045, send=0.8)
cue(s6["txtA"], "bell first hour")
# hard cut to near-silence, then MAKE IT COUNT
cue(s6["black"], "CUT to silence")
SFX.add(A.tick(1.4, 0.05, 0.4), s6["black"] + 0.1, G["tick"], send=0.4)
SFX.add(A.riser(s6["count"] + 0.45 - (s6["black"] + 0.1), 300, 2400), s6["black"] + 0.1, 0.05, send=0.3)
pno("C4", s6["count"], 0.6)
pno("G4", s6["count"], 0.5)
SFX.add(A.boom(0.4, 1.5, 80, 45, 0.4), s6["count"], G["impact"] * 0.35, send=0.3)
tc = s6["count"] + 0.45
SFX.add(A.boom(1.15, 4.0, 70, 30, 1.3), tc, G["impact"] * 1.05, send=0.55)
SFX.add(A.kick(1.0), tc, G["kick"])
cue(tc, "FINAL COUNT.")
MUSIC.add(A.supersaw_pad(["C2", "G2", "C3", "E3", "G3", "C4"], DUR - tc, 0.02, 2.0, (2400, 900), 66), tc, G["pad"] * 1.1, send=0.7)
MUSIC.add(A.choir(["C4", "E4", "G4"], DUR - tc, 0.1, 2.0, 67), tc, G["choir"] * 0.9, send=0.8)
for d, nm in enumerate(["C5", "E5", "G5", "C6"]):
    pno(nm, tc + 0.015 * d, 0.7 - 0.08 * d)
MUSIC.add(A.bell("C7", 2.6, 1.6), tc + 0.03, 0.04, send=0.8)
drone(note_hz("C1"), tc, DUR, 0.07, a=0.1, r=1.6)

# ================================================================ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
room = A.make_ir(0.8, 0.28, 0.12, 0.008, 8)
music = MUSIC.x + np.stack([fftconvolve(MUSIC.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], room[:, c])[:N] for c in range(2)], axis=1) * 0.5
sfx = sfx + np.stack([fftconvolve(SFX.send[:, c] * 0.35, hall[:, c])[:N] for c in range(2)], axis=1) * 0.35
music, sfx = A.filt(music, "highpass", 32, 2), A.filt(sfx, "highpass", 28, 2)

# musical arc: anticipation → build → freeze at the decision → build → climax → hard cut → final hit
ARC = [(0.0, -3.5), (4.6, -2.0), (9.0, -1.5), (20.9, -1.5), (21.0, -2.5), (dec - 0.02, -0.5), (dec, -22.0), (cutT - 0.01, -22.0), (cutT, -2.0), (33.0, -3.0),
       (45.9, -0.5), (46.0, -3.5), (pulseT - 0.01, -2.5), (pulseT, -1.5), (59.9, 0.5), (tr, 1.0), (s6["black"] - 0.02, 1.0), (s6["black"], -30.0), (tc - 0.01, -6.0), (tc, 0.5), (DUR, 0.5)]
tt = np.arange(N) / SR
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
# the freeze and the hard cut also silence the effects' tails
sfx_arc = [(0, 0), (dec - 0.02, 0), (dec + 0.01, -10), (cutT - 0.01, -6), (cutT, 0), (s6["black"] - 0.02, 0), (s6["black"], -14), (s6["black"] + 0.08, 0), (DUR, 0)]
sfx_lift = np.interp(tt, [0, 26.5, 27.5, DUR], [3.5, 3.5, 0, 0])
sfx *= (10 ** ((2.0 + sfx_lift + np.interp(tt, [a for a, _ in sfx_arc], [b for _, b in sfx_arc])) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
fade = int(1.2 * SR)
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
