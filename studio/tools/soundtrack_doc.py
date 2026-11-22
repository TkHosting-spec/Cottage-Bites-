"""
THE PSYCHOLOGY OF WEALTH — original documentary score and sound design.

100% original audio generated in code (tools/audiolib.py): no samples, no libraries,
no third-party recordings, no external AI music services. All timing comes from
src/doc/timeline.json (the same timeline the picture uses). The score is ducked under
every narration window and mastered as a narration-ready mix (M&E) with headroom
for a voice track.

usage: python3 tools/soundtrack_doc.py src/doc/timeline.json audio/psychology-of-wealth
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
TL = json.load(open(sys.argv[1]))
OUTDIR = sys.argv[2]
os.makedirs(OUTDIR, exist_ok=True)
DUR = float(TL["duration"])
N = int(round(DUR * SR)) + SR
beats = TL["beats"]
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), dtype=np.float32)
        self.send = np.zeros((N, 2), dtype=np.float32)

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

# ---------------------------------------------------------------- sections
sections = []  # (t0, t1, ch)
cur = None
for b in beats:
    ch = b.get("ch", 0) if b["kind"] != "final" and b["kind"] != "credits" else 9
    if b["kind"] == "title":
        ch = 0
    if cur is None or cur[2] != ch:
        if cur:
            sections.append(cur)
        cur = [b["t0"], b["t1"], ch]
    else:
        cur[1] = b["t1"]
sections.append(cur)

# chord palettes per chapter (voicings), instrumentation flags
PAL = {
    0: dict(ch=[["D2", "A2", "F3", "E4"], ["Bb1", "F2", "D3", "A3"], ["G1", "D2", "Bb2", "F3"], ["A1", "E2", "C#3", "E3"]], cut=(500, 800), piano=["A4", "D5", "F5", "E5", "D5", "C5"], arp=False, pulse=False, strings=False),
    1: dict(ch=[["D2", "A2", "D3", "F3"], ["Bb1", "F2", "D3", "F3"], ["F1", "C2", "A2", "F3"], ["C2", "G2", "E3", "G3"]], cut=(550, 900), piano=["F5", "E5", "D5", "A4", "C5", "D5"], arp=False, pulse=False, strings=True),
    2: dict(ch=[["F2", "C3", "A3", "E4"], ["Bb1", "F2", "D3", "A3"], ["D2", "A2", "F3", "C4"], ["C2", "G2", "E3", "B3"]], cut=(800, 1300), piano=["C6", "A5", "F5", "G5", "E5", "C5"], arp=True, pulse=False, strings=False),
    3: dict(ch=[["G1", "D2", "Bb2", "F3"], ["Eb2", "Bb2", "G3", "D4"], ["C2", "G2", "Eb3", "Bb3"], ["D2", "A2", "F#3", "C4"]], cut=(600, 1000), piano=["D5", "Bb4", "G4", "A4", "F#4", "G4"], arp=False, pulse=True, strings=True),
    4: dict(ch=[["Bb1", "F2", "D3", "A3"], ["G1", "D2", "Bb2", "F3"], ["Eb2", "Bb2", "G3", "D4"], ["F1", "C2", "A2", "E3"]], cut=(700, 1500), piano=["F5", "D5", "Bb4", "C5", "D5", "F5"], arp=True, pulse=True, strings=True),
    5: dict(ch=[["A1", "E2", "C3", "G3"], ["F1", "C2", "A2", "E3"], ["D2", "A2", "F3", "C4"], ["E2", "B2", "G#3", "D4"]], cut=(600, 1000), piano=["E5", "C5", "A4", "B4", "G#4", "A4"], arp=False, pulse=False, strings=True),
    6: dict(ch=[["C2", "G2", "E3", "B3"], ["A1", "E2", "C3", "G3"], ["F1", "C2", "A2", "E3"], ["G1", "D2", "B2", "F#3"]], cut=(800, 1400), piano=["G5", "E5", "C5", "D5", "E5", "G5"], arp=True, pulse=True, strings=False),
    7: dict(ch=[["E2", "B2", "G3", "D4"], ["C2", "G2", "E3", "B3"], ["A1", "E2", "C3", "G3"], ["B1", "F#2", "D#3", "A3"]], cut=(500, 850), piano=["B4", "G4", "E4", "F#4", "D#4", "E4"], arp=False, pulse=False, strings=True),
    8: dict(ch=[["D2", "A2", "F#3", "C#4"], ["B1", "F#2", "D3", "A3"], ["G1", "D2", "B2", "F#3"], ["A1", "E2", "C#3", "G3"]], cut=(700, 1500), piano=["A5", "F#5", "D5", "E5", "F#5", "A5"], arp=True, pulse=True, strings=True),
    9: dict(ch=[["D2", "A2", "D3", "F#3", "A3", "E4"]], cut=(1600, 900), piano=["D5", "F#5", "A5"], arp=False, pulse=False, strings=True),
}
CHORD_LEN = 8.0

for (t0, t1, ch) in sections:
    pal = PAL[ch]
    L = t1 - t0
    nch = max(1, int(np.ceil(L / CHORD_LEN)))
    for k in range(nch):
        a = t0 + k * CHORD_LEN
        b = min(t1, a + CHORD_LEN)
        notes = pal["ch"][k % len(pal["ch"])]
        x = k / max(1, nch - 1)
        cut = (pal["cut"][0] + (pal["cut"][1] - pal["cut"][0]) * x, pal["cut"][0] + (pal["cut"][1] - pal["cut"][0]) * min(1, x + 1 / nch))
        MUSIC.add(A.supersaw_pad(notes, (b - a) + 2.0, 2.0, 2.0, cut, 100 * ch + k).astype(np.float32), a - 0.5, 0.42, send=0.4)
        if pal["strings"] and k % 2 == 1:
            MUSIC.add(A.strings([n[:-1] + str(int(n[-1]) + 1) for n in notes[1:]], (b - a) + 2.0, 2.5, 2.2, 2600, 200 * ch + k).astype(np.float32), a - 0.5, 0.26, send=0.5)
    # sparse piano motif
    r = np.random.default_rng(ch + 31)
    t = t0 + 1.5
    j = 0
    while t < t1 - 2:
        MUSIC.add(A.felt_piano(pal["piano"][j % len(pal["piano"])], 0.45 + 0.15 * r.random()).astype(np.float32), t, 0.26, pan=r.uniform(-0.3, 0.3), send=0.55)
        t += [1.5, 2.25, 3.0, 4.5][r.integers(0, 4)]
        j += 1
    # curiosity arpeggios / purposeful pulse
    if pal["arp"]:
        t = t0 + 4
        j = 0
        while t < t1 - 1:
            k = int((t - t0) / CHORD_LEN)
            notes = pal["ch"][k % len(pal["ch"])]
            nm = notes[1 + j % (len(notes) - 1)]
            nm = nm[:-1] + str(int(nm[-1]) + 2)
            MUSIC.add(A.pluck(nm, 0.4, 1.2, 0.5).astype(np.float32), t, 0.07, pan=0.35 if j % 2 else -0.35, send=0.45)
            t += 0.5
            j += 1
    if pal["pulse"]:
        t = t0 + 6
        while t < t1 - 1.5:
            x = (t - t0) / L
            SFX.add(A.kick(0.4 + 0.3 * x).astype(np.float32), t, 0.16, send=0.05)
            t += 1.0
    # low drone floor
    n = int((L + 2) * SR)
    tt = np.arange(n) / SR
    root = note_hz(pal["ch"][0][0][:-1] + "1")
    drone = (np.sin(2 * np.pi * root * tt) + 0.2 * np.sin(2 * np.pi * root * 2 * tt)) * A.env_adsr(n, 3.0, 3.0)
    MUSIC.add(drone.astype(np.float32), t0 - 0.5, 0.06)

# ---------------------------------------------------------------- structural sound design
for b in beats:
    if b["kind"] == "chapter":
        t = b["t0"]
        SFX.add(A.reverse_swell(1.6, 300, 6000).astype(np.float32), t - 1.6, 0.035, send=0.3)
        SFX.add(A.boom(0.4, 4.0, 62, 32, 1.4).astype(np.float32), t + 0.15, 0.22, send=0.5)
        MUSIC.add(A.bell("D6" if b["ch"] % 2 else "A5", 3.5, 1.6).astype(np.float32), t + 0.2, 0.03, send=0.8)
        CUES.append({"t": t, "label": f"chapter {b['ch']}"})
    elif b["kind"] == "title":
        SFX.add(A.reverse_swell(2.0, 200, 7000).astype(np.float32), b["t0"] - 1.0, 0.04, send=0.3)
        SFX.add(A.boom(0.6, 5.0, 60, 30, 1.6).astype(np.float32), b["t0"] + 1.0, 0.3, send=0.5)
        MUSIC.add(A.bell("D6", 4.0, 1.8).astype(np.float32), b["t0"] + 1.05, 0.04, send=0.8)
        CUES.append({"t": b["t0"], "label": "title"})
    elif b["kind"] == "final":
        SFX.add(A.boom(0.5, 5.0, 58, 29, 1.8).astype(np.float32), b["t0"] + 0.6, 0.26, send=0.55)
        SFX.add(A.boom(0.6, 6.0, 55, 28, 2.0).astype(np.float32), b["t0"] + 4.6, 0.3, send=0.6)
        MUSIC.add(A.bell("A5", 4.0, 1.8).astype(np.float32), b["t0"] + 4.62, 0.035, send=0.8)
        CUES.append({"t": b["t0"], "label": "final statements"})
    elif b["kind"] == "narration" and b["t0"] > 1:
        SFX.add(A.whoosh(1.0, 1800, 400, -0.2, 0.2, shape="arc").astype(np.float32), b["t0"] - 0.5, 0.012, send=0.3)

# ---------------------------------------------------------------- mix: reverb, narration ducking, master
hall = A.make_ir(4.0, 1.4, 0.6, 0.025, 7).astype(np.float32)
music = MUSIC.x + np.stack([fftconvolve(MUSIC.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.35
music, sfx = A.filt(music, "highpass", 32, 2), A.filt(sfx, "highpass", 28, 2)

# duck under narration (-9 dB music, -4 dB effects), with smooth attack/release
tt = np.arange(N) / SR
duck_db = np.zeros(N)
for b in beats:
    if b.get("narr"):
        a, z = b["narr"]
        duck_db = np.minimum(duck_db, np.interp(tt, [a - 0.5, a, z, z + 0.9], [0, -9, -9, 0], left=0, right=0))
music *= (10 ** (duck_db / 20))[:, None].astype(np.float32)
sfx *= (10 ** (duck_db * 0.45 / 20))[:, None].astype(np.float32)
# carve space for the voice in the music bed
for c in range(2):
    music[:, c] -= A.filt(music[:, c], "bandpass", [700, 4000]) * 0.35

mix = (music + sfx)[: int(round(DUR * SR))]
fade = int(3.0 * SR)
mix[-fade:] *= (np.linspace(1, 0, fade) ** 1.5)[:, None]
mix[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))[:, None]
# Narration-ready loudness: the bed sits around -20 LUFS so a voice at about -16 LUFS lands an overall mix near -14 to -16
gain = 1.0
for _ in range(3):
    lu = A.lufs_integrated(A.limiter(mix * gain, -2.0))
    gain *= 10 ** ((-20.0 - lu) / 20)
master = A.limiter(mix * gain, -2.0)
lu_m, tp_m = A.lufs_integrated(master), A.true_peak_db(master)
A.write24(os.path.join(OUTDIR, "score-and-effects.wav"), master)
A.write24(os.path.join(OUTDIR, "music.wav"), np.clip(music[: len(master)] * gain, -0.95, 0.95))
A.write24(os.path.join(OUTDIR, "sfx.wav"), np.clip(sfx[: len(master)] * gain, -0.95, 0.95))
json.dump({"integrated_lufs": round(lu_m, 2), "true_peak_dbtp": round(tp_m, 2), "sections": sections, "cues": CUES}, open(os.path.join(OUTDIR, "cues.json"), "w"), indent=1)
print(f"score-and-effects: {lu_m:.2f} LUFS, TP {tp_m:.2f} dBTP, {len(master) / SR:.2f}s, {len(sections)} sections")
