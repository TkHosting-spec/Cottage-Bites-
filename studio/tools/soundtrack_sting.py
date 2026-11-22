"""Tk♛ sting — original sound design (4.2 s), synced to src/brand/TkSting.tsx.

100 % original audio generated in code with tools/audiolib.py: no samples, libraries or AI music services.
Loudness is mastered to −14 LUFS integrated with a −1.2 dBTP ceiling, to match the films.

usage: python3 tools/soundtrack_sting.py audio/tk-sting
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR, note_hz  # noqa: E402

A.reseed(20261122)
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
DUR = 4.2
N = int(DUR * SR)
CUES = []
mix = np.zeros((N, 2))
send = np.zeros((N, 2))


def put(sig, t, g=1.0, pan=0.0, s=0.0, label=None):
    if label:
        CUES.append({"t": t, "label": label})
    i = int(round(t * SR))
    if sig.ndim == 1:
        sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
    sig = sig[: N - i] * g
    mix[i : i + len(sig)] += sig
    send[i : i + len(sig)] += sig * s


def metal_tick(pitch=1.0, tau=0.05):
    """Precision machined click: bright transient and a short inharmonic ring."""
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    clk = A.filt(np.random.default_rng(int(pitch * 1000)).standard_normal(n), "bandpass", [3000, 11000]) * np.exp(-t / 0.002)
    ring = sum(a * np.sin(2 * np.pi * 1850 * pitch * m * t) for m, a in ((1, 1), (2.41, 0.5), (3.93, 0.25))) * np.exp(-t / tau)
    return clk * 0.8 + ring * 0.35


def lock_thud():
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.09)
    return np.tanh(body * 2) * 0.8 + metal_tick(0.6, 0.03) * 0.6


LOCK = 1.7
# low bed: D minor-9 pad that opens its filter toward the lock, then resolves
pad = A.supersaw_pad(["D2", "A2", "F3", "E4"], DUR, 0.6, 1.2, (300, 2600), 3)
put(pad, 0.0, 0.18, s=0.4)
put(A.rumble(DUR, 0.4, 1.5, 70), 0.0, 0.5)
# band glides in from the right; spine rises
put(A.whoosh(1.0, 400, 5200, 0.8, 0.0, shape="arc"), 0.15, 0.55, s=0.2, label="band glide")
put(metal_tick(0.9), 1.12, 0.6, pan=0.15, s=0.25, label="band seats")
put(A.whoosh(1.0, 200, 2600, 0.0, 0.0, shape="rise"), 0.45, 0.35, s=0.2, label="spine rises")
put(lock_thud(), 1.43, 0.7, s=0.25, label="spine locks")
# jewel falls and locks: impact + glass bell + shimmer
put(A.whoosh(0.34, 1200, 6000, 0.0, 0.0, shape="rise"), LOCK - 0.34, 0.4)
put(A.boom(0.7, 2.5, 62, 34, 0.9), LOCK, 0.55, s=0.3, label="JEWEL LOCK")
put(A.bell("E6", 2.5, 1.3), LOCK, 0.22, pan=-0.1, s=0.6)
put(A.bell("B6", 2.5, 1.0), LOCK + 0.004, 0.12, pan=0.1, s=0.6)
put(A.shimmer(["D6", "A6", "E7"], 2.3, 0.05, 1.6), LOCK + 0.02, 0.08, s=0.5)
# light sweep across the chrome
put(A.air(1.1, 0.4, 0.6), 1.78, 0.25, s=0.3, label="specular sweep")
# Tk letters land, brand line and tagline resolve
put(metal_tick(1.15), 2.68, 0.45, pan=-0.2, s=0.3, label="T lands")
put(metal_tick(1.3), 2.8, 0.38, pan=-0.05, s=0.3, label="k lands")
put(A.whoosh(0.6, 2500, 9000, -0.3, 0.3, shape="arc"), 2.95, 0.18, s=0.3, label="MILLIONAIRE HABITS OS")
put(metal_tick(1.6, 0.03), 3.28, 0.2, s=0.4, label="tagline")
put(A.supersaw_pad(["D3", "A3", "F#4", "E5"], 2.0, 0.3, 1.4, 2200, 5), 2.2, 0.12, s=0.5)

hall = A.make_ir(2.6, 0.9, 0.45, 0.018, 11)
mix += np.stack([fftconvolve(send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.5
mix = A.master_eq(A.filt(mix, "highpass", 30, 2))
f = int(0.45 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
master = A.limiter(mix * g, -1.2)
A.write24(os.path.join(OUT, "master.wav"), master)
lu, tp = A.lufs_integrated(master), A.true_peak_db(master)
json.dump({"integrated_lufs": round(lu, 2), "true_peak_dbtp": round(tp, 2), "cues": CUES}, open(os.path.join(OUT, "cues.json"), "w"), indent=1)
print(f"sting master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues")
