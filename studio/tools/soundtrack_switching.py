"""
THE HIDDEN COST OF SWITCHING — original score and sound design.

100% original audio generated in code (tools/audiolib.py + the instruments below): no samples,
no sample libraries, no third-party recordings, no external AI music services. Every cue is
derived from src/switching/timeline.json, the same file that drives the 3D animation.

usage: python3 tools/soundtrack_switching.py src/switching/timeline.json audio/hidden-cost
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR, note_hz  # noqa: E402
from scipy.signal import fftconvolve  # noqa: E402

A.reseed(20261124)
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



def glass_ping(freq=2637, vel=1.0):
    """Designed notification: a struck glass tone with a soft upper partial (original synthesis)."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.22) + 0.45 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t / 0.09)
    y += 0.25 * np.sin(2 * np.pi * freq * 0.5 * t) * np.exp(-t / 0.3)
    return y * np.minimum(1, t / 0.002) * 0.5 * vel


def key_click(vel=1.0):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    return (A.filt(A.rng.standard_normal(n), "bandpass", [1800, 6500]) * np.exp(-t / 0.006) + np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.01) * 0.3) * vel


def pop(vel=1.0, f=900):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (f + 1400 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.05) + A.filt(A.rng.standard_normal(n), "highpass", 3000) * np.exp(-t / 0.01) * 0.3) * vel


def crackle(dur, density=60):
    n = int(dur * SR)
    y = np.zeros(n)
    for _ in range(int(dur * density)):
        i = A.rng.integers(0, n - 2000)
        g = A.rng.integers(80, 900)
        y[i : i + g] += A.rng.standard_normal(g) * np.exp(-np.arange(g) / (g / 4)) * A.rng.uniform(0.2, 1) * (i / n) ** 0.7
    return A.filt(y, "bandpass", [700, 7000])


def shatter():
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    y = A.filt(A.rng.standard_normal(n), "highpass", 2500) * np.exp(-t / 0.05)
    for _ in range(40):
        i = A.rng.integers(0, int(1.2 * SR))
        f = A.rng.uniform(2500, 7500)
        g = int(0.25 * SR)
        tt = np.arange(g) / SR
        y[i : i + g] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / A.rng.uniform(0.03, 0.12)) * A.rng.uniform(0.1, 0.4) * np.exp(-i / SR / 0.6)
    return y


def suction(dur=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = A.tv_filter(A.rng.standard_normal(n), lambda tt: 300 + 4000 * (tt / dur) ** 2, "bandpass" if False else "lowpass")
    return A.filt(y, "highpass", 200) * (t / dur) ** 1.5 * 0.7


def bump(vel=1.0):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (140 + 80 * np.exp(-t / 0.01)) * t) * np.exp(-t / 0.06) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.04) * 0.15) * vel


# ================================================================ SCENE 1 — the interruption (deep focus, then the break)
drone(note_hz("D2"), 0.0, s1["ping"], 0.07, a=1.5, r=0.05)
pad(["D3", "A3", "E4", "F#4"], 0.0, s1["ping"], (700, 1000), a=1.6, r=0.05, g=0.8, seed=1)
SFX.add(A.air(9.0, 1.0, 0.5), 0.0, 0.01, send=0.2)
for k, nm in enumerate(["A4", "D5", "E5", "F#5", "A5"]):  # a calm, unhurried figure: concentration
    MUSIC.add(A.pluck(nm, 0.55, 1.6, 0.45), 0.6 + k * 0.95, G["pluck"] * 0.7, pan=0.2 * np.sin(k), send=0.5)
t = 0.05
while t < s1["ping"] - 0.05:  # typing: steady, absorbed
    if A.rng.random() < 0.82:
        SFX.add(key_click(A.rng.uniform(0.6, 1.0)), t, 0.07, pan=A.rng.uniform(-0.2, 0.2), send=0.05)
    t += A.rng.uniform(0.07, 0.16)
cue(0.05, "typing")
SFX.add(A.whoosh(0.7, 500, 2500, 0.4, -0.2, shape="arc"), s1["over"] - 0.3, G["whoosh"] * 0.6, send=0.3)
for i, wt in enumerate((s1["txtA"], s1["txtB"])):
    MUSIC.add(A.bell(["F#6", "A6"][i], 1.6, 0.8), wt, 0.03, send=0.7)
# the notification: everything stops
ping = s1["ping"]
SFX.add(glass_ping(2637, 1.0), ping, G["ui"] * 1.6, pan=0.35, send=0.4)
SFX.add(glass_ping(3520, 0.8), ping + 0.12, G["ui"] * 1.2, pan=0.35, send=0.4)
SFX.add(buzz(0.42), ping, 0.14, pan=0.35)
cue(ping, "notification")
SFX.add(A.whoosh(0.4, 4500, 600, -0.6, 0.6, shape="fall"), s1["whip"] - 0.05, G["whoosh"] * 1.3, send=0.2)
cue(s1["whip"], "whip")
SFX.add(A.riser(s1["burst"] - s1["card"], 200, 1400), s1["card"], 0.07, send=0.3)
strs(["D4", "D#4", "E4"], s1["card"], s1["burst"], cutoff=3200, a=1.0, r=0.02, g=0.45, seed=2)
SFX.add(A.reverse_swell(0.8, 300, 9000), s1["burst"] - 0.8, 0.06, send=0.3)
impact(s1["burst"], 1.0, "IMPACT card bursts")

# ================================================================ SCENE 2 — the switching cycle (tension, 120 bpm)
cyc0, cyc1 = s2["msg"], 21.0
pad(["D3", "A3", "D#4", "G4"], cyc0, cyc1, (600, 1600), a=0.4, r=0.05, g=0.8, seed=3)
bassline(cyc0, cyc1 - 0.01, 0.5, [(cyc0, "D2"), (s2["check"], "D#2"), (s2["more"], "C2"), (s2["cuts"][0], "D2")], lambda t: 300 + 900 * (t - cyc0) / 12, g=0.85)
t = cyc0
k = 0
while t < cyc1 - 0.01:
    SFX.add(A.kick(0.6 + 0.02 * (t - cyc0)), t, G["kick"] * 0.75, send=0.05)
    if t >= s2["check"]:
        SFX.add(hat(0.5), t + 0.25, 0.045, pan=0.3)
    if t >= s2["more"] and k % 2:
        SFX.add(snare(0.6), t, 0.07, send=0.2)
    t += 0.5
    k += 1
SFX.add(glass_ping(3136, 1.0), s2["msg"], G["ui"] * 1.4, pan=0.3, send=0.3)
SFX.add(buzz(0.4), s2["msg"], 0.12, pan=0.3)
cue(s2["msg"], "notification message")
SFX.add(A.whoosh(0.5, 600, 3500, 0.2, 0.4, shape="rise"), s2["msg"] + 0.1, G["whoosh"] * 0.8, send=0.3)
for wt in (s2["txt1"] + 0.15, s2["txt2"] + 0.25):
    SFX.add(A.boom(0.4, 1.6, 80, 45, 0.4), wt, G["impact"] * 0.42, send=0.3)
    cue(wt, "IMPACT word slam")
SFX.add(key_click(1.0), s2["check"], 0.12)
SFX.add(glass_ping(2349, 0.9), s2["check"] + 0.15, G["ui"] * 1.2, pan=-0.2, send=0.3)
cue(s2["check"] + 0.15, "notification banner")
for i in range(3):
    pt = 12.4 + i * 0.5
    SFX.add(pop(0.8, 700 + 150 * i), pt, G["ui"] * 1.3, pan=-0.4 + 0.4 * i, send=0.3)
    cue(pt, "window pops")
SFX.add(A.whoosh(0.6, 400, 5000, -0.5, 0.5, shape="arc"), s2["more"] - 0.2, G["whoosh"], send=0.3)
for i in range(5):
    pt = s2["more"] + 0.15 + i * 0.22
    SFX.add(pop(0.7, 800 + 120 * i), pt, G["ui"] * 1.1, pan=np.sin(i * 1.7) * 0.6, send=0.3)
    cue(pt, "window pops")
SFX.add(A.boom(0.35, 1.4, 85, 45, 0.4), s2["txt3"] + 0.3, G["impact"] * 0.35, send=0.3)
TONES = [2637, 3136, 2349, 3520, 2794, 3951, 2093, 2960]
for i, ct in enumerate(s2["cuts"]):
    SFX.add(glass_ping(TONES[i], 0.85), ct, G["ui"] * (1.1 + 0.05 * i), pan=np.sin(i * 2.1) * 0.7, send=0.25)
    SFX.add(A.whoosh(0.18, 4000, 900, 0, 0, shape="fall"), ct - 0.1, G["whoosh"] * 0.6, send=0.1)
    cue(ct, "cut notification")
SFX.add(A.riser(cyc1 - s2["cuts"][0], 160, 1600), s2["cuts"][0], 0.075, send=0.3)
SFX.add(A.snare_roll(cyc1 - 19.0, 8, 30), 19.0, 0.07, send=0.3)

# ================================================================ SCENE 3 — the hidden cost (fracture)
cr, sp, fl = s3["crack"], s3["split"], s3["fly"]
SFX.add(A.rumble(sp - cr, 1.5, 0.05, 80), cr, G["low"] * 1.2)
SFX.add(crackle(sp - cr, 70), cr, 0.12, send=0.3)
cue(cr, "cracking")
drone(note_hz("C#2"), cr, s4["reform"], 0.08, a=0.5, r=1.0)
pad(["C#3", "G3", "D4", "G#4"], cr, s4["reform"], (500, 900), a=0.6, r=0.8, g=0.75, seed=31)
SFX.add(A.reverse_swell(0.7, 200, 8000), sp - 0.7, 0.07, send=0.3)
impact(sp, 1.15, "IMPACT floor splits")
SFX.add(shatter(), sp, 0.12, send=0.4)
SFX.add(crackle(2.4, 40), sp + 0.1, 0.07, send=0.4)
for i in range(6):  # fly-through: shards passing the camera
    wt = fl + 0.2 + i * 0.42
    SFX.add(A.whoosh(0.5, 3000, 500, (-1) ** i * 0.7, (-1) ** (i + 1) * 0.7, shape="arc"), wt, G["whoosh"] * 0.9, send=0.25)
    cue(wt + 0.25, "shard passes")
strs(["G4", "G#4", "C#5"], fl, s3["shatter"], cutoff=3000, a=1.5, r=0.3, g=0.5, seed=32)
for i in range(3):
    SFX.add(A.boom(0.3, 1.5, 80, 45, 0.4), s3["txt"] + [0, 0.5, 0.7][i], G["impact"] * 0.3, send=0.35)
SFX.add(shatter(), s3["shatter"], 0.13, send=0.5)
SFX.add(A.boom(0.6, 3.0, 70, 35, 0.9), s3["shatter"], G["impact"] * 0.6, send=0.45)
cue(s3["shatter"], "IMPACT type shatters")

# ================================================================ SCENE 4 — the return (heavy, effortful)
rf = s4["reform"]
for k in range(4):  # shards drift back: slow reversed swells, uneven
    SFX.add(A.reverse_swell(0.9 + 0.3 * k, 200, 2500), rf + k * 0.75, 0.035, send=0.4)
pad(["D3", "A3", "C4", "E4"], rf, s5["phone"], (450, 800), a=1.5, r=0.6, g=0.75, seed=41)
drone(note_hz("D2"), rf, s5["phone"], 0.06, a=1.0, r=0.6)
# detuned, wavering pad while attention hunts for focus
n = int((s4["focus"] + 1.0 - s4["txtA"]) * SR)
tt = np.arange(n) / SR
waver = np.sin(2 * np.pi * (note_hz("A4") * (1 + 0.01 * np.sin(2 * np.pi * 0.7 * tt))) * tt) + np.sin(2 * np.pi * note_hz("A4") * 1.007 * tt)
MUSIC.add(A.filt(waver, "lowpass", 1800) * A.env_adsr(n, 1.0, 1.0) * 0.08, s4["txtA"], 1.0, send=0.5)
t = s4["hands"]
while t < 44.5:  # typing restarts: hesitant, sparse
    if A.rng.random() < 0.35:
        SFX.add(key_click(A.rng.uniform(0.4, 0.7)), t, 0.06, send=0.05)
    t += A.rng.uniform(0.2, 0.5)
for wt, nm in [(s4["txtA"], "D5"), (s4["txtA"] + 0.5, "E5"), (s4["txtB"] + 0.4, "A4")]:
    pno(nm, wt, 0.55)
# the contrast: leaving takes a fraction of a second
SFX.add(A.whoosh(0.3, 5000, 700, 0, 0.6, shape="fall"), 44.5, G["whoosh"] * 1.2, send=0.2)
SFX.add(glass_ping(3136, 0.8), 44.75, G["ui"] * 1.1, pan=0.5, send=0.3)
cue(44.6, "snap away")
# …returning takes far longer: a slow, labouring rise back into focus
SFX.add(A.riser(47.0 - 44.95, 120, 600), 44.95, 0.05, send=0.4)
t = 45.2
while t < 47.0:
    if A.rng.random() < 0.6:
        SFX.add(key_click(A.rng.uniform(0.5, 0.8)), t, 0.06, send=0.05)
    t += A.rng.uniform(0.12, 0.25)

# ================================================================ SCENE 5 — the focus advantage (controlled, 100 bpm)
B5 = 0.6
ph = s5["phone"]
SFX.add(A.whoosh(0.3, 1500, 600, 0.3, 0.3, shape="arc"), ph + 0.1, G["whoosh"] * 0.6, send=0.2)
SFX.add(bump(0.8), ph + 0.6, G["foley"] * 1.1, pan=0.3, send=0.2)
cue(ph + 0.6, "phone face down")
SFX.add(A.whoosh(0.7, 800, 200, 0.3, 0.9, shape="fall"), ph + 0.65, G["whoosh"] * 0.7, send=0.2)
for i in range(8):  # each window folds back into the screen
    st = s5["windows"] + 0.2 + i * 0.24
    SFX.add(suction(0.5), st, 0.05, pan=np.sin(i * 1.3) * 0.5, send=0.3)
    SFX.add(pop(0.4, 500), st + 0.55, G["ui"] * 0.6, send=0.2)
    cue(st + 0.55, "window closes")
for i in range(16):  # glass panels of the chamber rise: ascending glassy ticks
    tt0 = s5["chamber"] + i * 0.06 + 0.6
    SFX.add(glass_ping(1568 * 2 ** (i / 16), 0.45), tt0, G["ui"] * 0.55, pan=np.sin(i / 16 * 2 * np.pi) * 0.8, send=0.5)
SFX.add(A.whoosh(1.4, 300, 3000, 0, 0, shape="rise"), s5["chamber"], G["whoosh"], send=0.4)
cue(s5["chamber"], "chamber rises")
impact(s5["chamber"] + 1.4, 0.6, "IMPACT chamber seals")
chords5 = [(ph, ["D3", "A3", "D4", "F#4"], "D2"), (50.0, ["B2", "F#3", "D4", "A4"], "B1"), (52.6, ["G2", "D3", "B3", "F#4"], "G1"), (55.2, ["D3", "A3", "D4", "F#4", "A4"], "D2"), (57.6, ["A2", "E3", "C#4", "E4"], "A1")]
for j, (t0, notes, _) in enumerate(chords5):
    t1 = chords5[j + 1][0] if j + 1 < len(chords5) else 60.0
    pad(notes, t0, t1, (900 + 150 * j, 1200 + 220 * j), a=0.3, r=0.4, seed=50 + j)
strs(["D4", "F#4", "A4"], 51.0, 60.0, cutoff=3800, a=2.5, r=0.4, g=0.75, seed=56)
bassline(50.0, 59.98, B5, [(c[0], c[2]) for c in chords5], lambda t: 500 + 1500 * (t - 50) / 10, g=0.85, pattern=(1, 0.4, 0.7, 0.4))
t = 50.0
while t < 59.98:  # deliberate rhythm
    SFX.add(A.kick(0.6 + 0.03 * (t - 50)), t, G["kick"] * 0.7, send=0.05)
    if t >= s5["tower"]:
        SFX.add(hat(0.45), t + B5 / 2, 0.04, pan=0.25)
    t += B5
# the tower: one block per beat at first, then compounding faster
for i in range(31):
    born = s5["tower"] + (i / 30) ** 0.55 * 4.0
    SFX.add(thud(0.5 + 0.015 * i), born + 0.2, G["foley"] * 0.9, pan=-0.4, send=0.2)
    MUSIC.add(A.pluck(["D5", "F#5", "A5", "D6"][i % 4], 0.45 + 0.01 * i, 0.9, 0.55), born + 0.2, G["pluck"] * 0.5, pan=-0.3, send=0.4)
cue(s5["tower"], "tower blocks")
for wt, nm in [(s5["txtA"], "A5"), (s5["txtA"] + 0.35, "D6"), (s5["txtB"], "F#5"), (s5["txtB"] + 0.4, "A5")]:
    pno(nm, wt, 0.55)
SFX.add(A.riser(60.0 - 57.6, 180, 1300), 57.6, 0.055, send=0.3)

# ================================================================ SCENE 6 — final impact
o6 = s6["orbit"]
impact(o6, 0.9, "IMPACT final sequence")
MUSIC.add(A.supersaw_pad(["D2", "A2", "D3", "F#3", "A3", "E4"], 70 - o6, 0.4, 2.0, (2000, 3000), 61), o6, G["pad"] * 1.05, send=0.6)
MUSIC.add(A.strings(["D4", "F#4", "A4", "D5"], 70 - o6, 0.8, 2.0, 4200, 62), o6, G["strings"] * 0.95, send=0.65)
MUSIC.add(A.choir(["D4", "F#4", "A4"], 70 - o6, 1.0, 2.0, 63), o6, G["choir"] * 0.9, send=0.7)
bassline(o6, s6["end"], 0.5, [(o6, "D2"), (62.5, "B1"), (64.9, "G1"), (67.0, "D2")], lambda t: 1400, g=0.8)
t = o6
while t < s6["end"]:
    SFX.add(A.kick(0.8), t, G["kick"] * 0.75, send=0.05)
    SFX.add(hat(0.45), t + 0.25, 0.04, pan=0.25)
    t += 0.5
for i in range(10):  # distractions meet the glass and rebound: soft, muffled knocks
    for k in range(4):
        tk = 57.2 + i * 0.37 + k * 2.6
        if 57.2 < tk < 69.0:
            SFX.add(A.filt(bump(0.5), "lowpass", 900), tk, G["foley"] * 0.6, pan=np.sin(i * 0.63) * 0.8, send=0.4)
cue(60.4, "cards bounce off glass")
for wt, nm in [(s6["txtA"], "D5"), (s6["txtA"] + 0.35, "F#5")]:
    pno(nm, wt, 0.55)
tb = s6["txtB"]
SFX.add(A.boom(1.1, 4.5, 70, 30, 1.3), tb, G["impact"] * 1.0, send=0.5)
cue(tb, "FINAL impact")
for d, nm in enumerate(["D5", "F#5", "A5", "D6"]):
    pno(nm, tb + 0.015 * d, 0.7 - 0.08 * d)
MUSIC.add(A.bell("A6", 2.6, 1.6), tb + 0.45, 0.045, send=0.8)
drone(note_hz("D1"), tb, 70.0, 0.07, a=0.2, r=1.6)

# ================================================================ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
room = A.make_ir(0.8, 0.28, 0.12, 0.008, 8)
music = MUSIC.x + np.stack([fftconvolve(MUSIC.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], room[:, c])[:N] for c in range(2)], axis=1) * 0.5
sfx = sfx + np.stack([fftconvolve(SFX.send[:, c] * 0.35, hall[:, c])[:N] for c in range(2)], axis=1) * 0.35
music, sfx = A.filt(music, "highpass", 32, 2), A.filt(sfx, "highpass", 28, 2)

# musical arc: anticipation → build → freeze at the decision → build → climax → hard cut → final hit
ARC = [(0.0, -4.0), (ping - 0.02, -3.5), (ping, -14.0), (s1["card"], -6.0), (s1["burst"], -1.5), (21.0, 0.0), (sp, 0.5), (s4["reform"], -2.0), (44.5, -4.0), (47.0, -3.0),
       (s5["chamber"], -1.5), (60.0, 0.5), (DUR, 0.5)]
tt = np.arange(N) / SR
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
# the freeze and the hard cut also silence the effects' tails
sfx_arc = [(0, 0), (DUR, 0)]
sfx_lift = np.interp(tt, [0, 21.0, 22.0, DUR], [2.0, 2.0, 0, 0])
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
