"""
THE HOURS PROBLEM — original soundtrack engine (v2).

100% original audio, synthesised from first principles with NumPy/SciPy:
no samples, no sample libraries, no third-party recordings, no external AI music
services. Every cue is derived from src/hours/timeline.json, the same timing file
the animation reads, so the score is frame-locked to the picture.

Outputs (48 kHz / 24-bit WAV) into the given directory:
  music.wav      score stem (pre-master, mix level)
  sfx.wav        sound-design stem incl. low-frequency textures (pre-master, mix level)
  master.wav     final mix, mastered for YouTube (-14 LUFS integrated, <= -1 dBTP)
  vo-bed.wav     narration-ready bed (~ -20 LUFS, presence band dipped)
  cues.json      every scheduled cue (time, type) for sync verification

usage: python3 tools/soundtrack_hours.py src/hours/timeline.json audio/hours-problem
"""
import json
import os
import sys

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, lfilter, resample_poly, sosfilt, sosfilt_zi

SR = 48000
T = json.load(open(sys.argv[1]))
OUTDIR = sys.argv[2]
os.makedirs(OUTDIR, exist_ok=True)
FPS = T["fps"]
DUR = T["duration"] / FPS  # 70.0 s exactly
N = int(round(DUR * SR))
BEAT = 0.5  # 120 BPM: one beat == 15 frames == one hand step


def fr(f):
    return f / FPS


CUES = []  # (time, label) for verification


def cue(t, label):
    CUES.append({"t": round(float(t), 4), "label": label})


# ============================================================== buses
class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))  # reverb send

    def add(self, sig, t, gain=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or gain == 0:
            return
        if sig.ndim == 1:
            gl = np.cos((pan + 1) * np.pi / 4)
            gr = np.sin((pan + 1) * np.pi / 4)
            st = np.stack([sig * gl, sig * gr], axis=1) * np.sqrt(2)
        else:
            st = sig
        if i < 0:
            st = st[-i:]
            i = 0
        st = st[: N - i] * gain
        self.x[i : i + len(st)] += st
        if send:
            self.send[i : i + len(st)] += st * send


MUSIC = Bus()
SFX = Bus()
rng = np.random.default_rng(20261121)


# ============================================================== DSP helpers
def sos(kind, f, order=2):
    if isinstance(f, (list, tuple)):
        f = [min(max(v, 15), SR / 2 - 200) for v in f]
    else:
        f = min(max(f, 15), SR / 2 - 200)
    return butter(order, f, btype=kind, fs=SR, output="sos")


def filt(x, kind, f, order=2):
    return sosfilt(sos(kind, f, order), x, axis=0)


def tv_filter(x, fc_of_t, kind="lowpass", block=512, order=2):
    """Time-varying Butterworth filter (cutoff as a function of local time in s)."""
    mono = x.ndim == 1
    xs = x[:, None] if mono else x
    out = np.empty_like(xs)
    zi = None
    for i in range(0, len(xs), block):
        s = sos(kind, fc_of_t(i / SR), order)
        if zi is None:
            zi = np.zeros((s.shape[0], 2, xs.shape[1]))
        out[i : i + block], zi = sosfilt(s, xs[i : i + block], axis=0, zi=zi)
    return out[:, 0] if mono else out


def env_adsr(n, a, r, curve=1.0):
    t = np.arange(n) / SR
    dur = n / SR
    att = np.clip(t / max(a, 1e-4), 0, 1)
    rel = np.clip((dur - t) / max(r, 1e-4), 0, 1)
    e = (0.5 - 0.5 * np.cos(np.pi * att)) * (0.5 - 0.5 * np.cos(np.pi * rel))
    return e**curve


def expdecay(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def polyblep_saw(freq, n, phase0=0.0):
    """Band-limited sawtooth (polyBLEP). freq may be scalar or per-sample array."""
    f = np.broadcast_to(np.asarray(freq, dtype=float), (n,))
    dt = f / SR
    p = (phase0 + np.cumsum(dt)) % 1.0
    y = 2 * p - 1
    m1 = p < dt
    t1 = p[m1] / dt[m1]
    y[m1] -= t1 + t1 - t1 * t1 - 1
    m2 = p > 1 - dt
    t2 = (p[m2] - 1) / dt[m2]
    y[m2] -= t2 * t2 + t2 + t2 + 1
    return y


def note_hz(name):
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + names[pitch]
    return 440.0 * 2 ** ((midi - 69) / 12)


def stereo_spread(mono_l, mono_r):
    return np.stack([mono_l, mono_r], axis=1)


# ============================================================== instruments (music)
def supersaw_pad(notes, dur, a, r, cutoff, seed, detune=11, voices=5, bright_end=None):
    """Warm detuned pad; cutoff may be (start, end) for a slow filter sweep."""
    n = int(dur * SR)
    r_ = np.random.default_rng(seed)
    L = np.zeros(n)
    R = np.zeros(n)
    offs = np.linspace(-detune, detune, voices)
    for nm in notes:
        f0 = note_hz(nm)
        drift = 1 + 0.0008 * np.sin(2 * np.pi * r_.uniform(0.05, 0.12) * np.arange(n) / SR + r_.uniform(0, 6))
        for k, c in enumerate(offs):
            v = polyblep_saw(f0 * 2 ** (c / 1200) * drift, n, r_.random())
            w = 1.0 if abs(c) < 1e-6 else 0.75
            if k % 2 == 0:
                L += v * w
                R += v * w * 0.55
            else:
                R += v * w
                L += v * w * 0.55
    st = stereo_spread(L, R) / (len(notes) * voices) ** 0.5
    c0, c1 = cutoff if isinstance(cutoff, tuple) else (cutoff, cutoff)
    st = tv_filter(st, lambda t: c0 * (c1 / c0) ** min(1, t / max(dur, 1e-3)), "lowpass", order=2)
    st = filt(st, "lowpass", max(c0, c1) * 2.2, 2)
    return st * env_adsr(n, a, r)[:, None]


def strings(notes, dur, a, r, cutoff, seed, vib=7.0):
    """Ensemble strings: saws with delayed vibrato, bow noise, gentle body EQ."""
    n = int(dur * SR)
    r_ = np.random.default_rng(seed)
    t = np.arange(n) / SR
    vib_amt = np.clip((t - 0.4) / 1.2, 0, 1) * vib
    L = np.zeros(n)
    R = np.zeros(n)
    for j, nm in enumerate(notes):
        f0 = note_hz(nm)
        for k in range(4):
            rate = r_.uniform(4.6, 5.8)
            cents = r_.uniform(-6, 6) + vib_amt * np.sin(2 * np.pi * rate * t + r_.uniform(0, 6)) / 6
            v = polyblep_saw(f0 * 2 ** (cents / 1200), n, r_.random())
            pan = ((k % 2) * 2 - 1) * 0.6
            L += v * (1 - pan) * 0.5
            R += v * (1 + pan) * 0.5
    st = stereo_spread(L, R) / (len(notes) * 4) ** 0.5
    bow = filt(r_.standard_normal((n, 2)), "bandpass", [900, 3200]) * 0.02
    st = filt(st + bow, "lowpass", cutoff, 2)
    st = st + filt(st, "bandpass", [700, 1600]) * 0.4  # body resonance
    st = filt(st, "highpass", 90, 2)
    return st * env_adsr(n, a, r, 1.4)[:, None]


def felt_piano(name, vel=1.0, dur=4.0):
    """Soft felt piano: inharmonic partials, dual-string beating, felt hammer."""
    f0 = note_hz(name)
    n = int(dur * SR)
    t = np.arange(n) / SR
    B = 0.00035
    y = np.zeros(n)
    for m in range(1, 12):
        fm = m * f0 * np.sqrt(1 + B * m * m)
        if fm > 9000:
            break
        amp = (1 / m**1.35) * (0.55 if m > 1 else 1)
        tau = 2.8 / (1 + 0.55 * m) * (0.8 + 0.4 * vel)
        beat = 1 + 0.5 * np.cos(2 * np.pi * (0.35 + 0.1 * m) * t)
        y += amp * np.sin(2 * np.pi * fm * t) * np.exp(-t / tau) * beat
    hammer = filt(rng.standard_normal(n), "lowpass", 1400) * np.exp(-t / 0.012) * 0.25
    y = (y + hammer) * np.minimum(1, t / 0.006)
    y = filt(y, "lowpass", 2600 + 2400 * vel, 2)
    return y * vel


def pluck(name, vel=1.0, dur=2.2, bright=0.6):
    """Karplus–Strong plucked string."""
    f0 = note_hz(name)
    n = int(dur * SR)
    D = SR / f0
    Ni = int(D)
    frac = D - Ni
    burst = filt(rng.standard_normal(Ni + 2), "lowpass", 1500 + 6000 * bright)
    x = np.zeros(n)
    x[: len(burst)] = burst
    g = 0.997
    # simple averaged loop filter
    a = np.zeros(Ni + 2)
    a[0] = 1
    a[Ni] = -g * 0.5
    a[Ni + 1] = -g * 0.5
    y = lfilter([1.0], a, x)
    y = y / (np.max(np.abs(y)) + 1e-9)
    return y * env_adsr(n, 0.001, 0.4) * vel


def bass_note(name, dur, cutoff, vel=1.0):
    n = int(dur * SR)
    f0 = note_hz(name)
    v = polyblep_saw(f0, n, 0.0) * 0.7 + polyblep_saw(f0 * 1.003, n, 0.3) * 0.5
    sub = np.sin(2 * np.pi * f0 * np.arange(n) / SR) * 0.8
    fenv = cutoff * (0.35 + 0.65 * expdecay(n, 0.09))
    v = tv_filter(v, lambda t: cutoff * (0.35 + 0.65 * np.exp(-t / 0.09)), "lowpass", block=128)
    return (v + sub) * env_adsr(n, 0.004, 0.06) * vel


def shimmer(names, dur, a, r, trem_from=3.0, trem_to=9.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    rate = trem_from + (trem_to - trem_from) * (t / dur) ** 2
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(rate) / SR)
    L = np.zeros(n)
    R = np.zeros(n)
    for j, nm in enumerate(names):
        f = note_hz(nm)
        L += np.sin(2 * np.pi * f * 1.0007 * t + j)
        R += np.sin(2 * np.pi * f * 0.9993 * t + 2 * j)
    st = stereo_spread(L, R) / len(names)
    return st * (trem * env_adsr(n, a, r, 1.6))[:, None]


def choir(notes, dur, a, r, seed):
    """Wordless 'aah' texture: saws through vowel formants."""
    n = int(dur * SR)
    base = supersaw_pad(notes, dur, a, r, 3000, seed, detune=14, voices=3)
    out = np.zeros_like(base)
    for fc, bw, g in ((730, 120, 1.0), (1090, 140, 0.55), (2440, 220, 0.25)):
        out += filt(base, "bandpass", [fc - bw, fc + bw]) * g
    return out * 2.2


# ============================================================== instruments (sound design)
def tick(pitch=1.0, dur=0.07, body=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    click = filt(rng.standard_normal(n), "bandpass", [2600 * pitch, 7500]) * np.exp(-t / 0.0035)
    tone = np.sin(2 * np.pi * 1700 * pitch * t) * np.exp(-t / 0.010) * 0.45
    wood = np.sin(2 * np.pi * 520 * pitch * t) * np.exp(-t / 0.022) * body
    return click * 0.7 + tone + wood


def blip(freq, dur=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.05)
    return filt(s * np.minimum(1, t / 0.003) * np.exp(-t / 0.11), "lowpass", 3500)


def whoosh(dur, f0, f1, pan0=0.0, pan1=0.0, q=0.9, shape="arc"):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    ratio = f1 / f0
    y = tv_filter(noise, lambda t: f0 * ratio ** min(1, t / dur), "lowpass", block=256, order=2)
    y = tv_filter(y, lambda t: max(40, f0 * ratio ** min(1, t / dur) * 0.35), "highpass", block=256, order=2)
    t = np.linspace(0, 1, n)
    if shape == "arc":
        e = np.sin(np.pi * t) ** 1.5
    elif shape == "rise":
        e = t**2.6
    else:  # fall
        e = (1 - t) ** 2.2 * np.minimum(1, t * 30)
    y = y * e
    pans = pan0 + (pan1 - pan0) * t
    gl = np.cos((pans + 1) * np.pi / 4)
    gr = np.sin((pans + 1) * np.pi / 4)
    return np.stack([y * gl, y * gr], axis=1) * np.sqrt(2)


def boom(weight=1.0, dur=4.0, f0=58, f1=31, tail_tau=1.1):
    """Cinematic impact. Saturated harmonics keep it audible on phone speakers."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    freq = f1 + (f0 - f1) * np.exp(-t / 0.16)
    sub = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t / tail_tau)
    sub_sat = np.tanh(sub * 2.4) / np.tanh(2.4)
    body = filt(rng.standard_normal(n), "lowpass", 420) * np.exp(-t / 0.09) * 1.1
    crack = filt(rng.standard_normal(n), "bandpass", [1800, 7000]) * np.exp(-t / 0.012) * 0.35
    harm = filt(sub_sat, "bandpass", [90, 260]) * 0.9  # perceived on small speakers
    y = sub * 0.9 + harm + body * weight + crack * weight
    return y * np.minimum(1, t / 0.002)


def reverse_swell(dur, f_lo=300, f_hi=6000):
    n = int(dur * SR)
    noise = rng.standard_normal((n, 2))
    t = np.linspace(0, 1, n)
    y = tv_filter(noise, lambda tt: f_lo * (f_hi / f_lo) ** min(1, tt / dur), "lowpass", block=256)
    return y * (t**3.2)[:, None]


def riser(dur, f0=180, f1=900):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = t / dur
    freq = f0 * (f1 / f0) ** (x**1.6)
    tone = polyblep_saw(freq, n) * 0.4 + polyblep_saw(freq * 1.5, n) * 0.25
    tone = tv_filter(tone, lambda tt: 400 + 5000 * (tt / dur) ** 2, "lowpass", block=256)
    noise = tv_filter(rng.standard_normal(n), lambda tt: 600 + 9000 * (tt / dur) ** 2, "lowpass", block=256)
    trem = 0.75 + 0.25 * np.sin(2 * np.pi * np.cumsum(4 + 22 * x**2) / SR)
    y = (tone + noise * 0.6) * trem * x**2.2
    return stereo_spread(y * (1 - 0.15 * np.sin(7 * x)), y * (1 + 0.15 * np.sin(7 * x)))


def rumble(dur, a, r, cutoff=90):
    n = int(dur * SR)
    brown = np.cumsum(rng.standard_normal((n, 2)), axis=0)
    brown = filt(brown, "highpass", 22, 2)
    brown = filt(brown, "lowpass", cutoff, 4)
    brown /= np.max(np.abs(brown)) + 1e-9
    return brown * env_adsr(n, a, r)[:, None]


def heartbeat(vel=1.0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR

    def thump(t0, amp):
        tt = np.clip(t - t0, 0, None)
        on = (t >= t0).astype(float)
        return on * amp * np.sin(2 * np.pi * (48 + 30 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.07)

    y = thump(0, 1.0) + thump(0.16, 0.65)
    y = np.tanh(y * 1.8)
    return y * vel


def kick(vel=1.0):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 44 + 70 * np.exp(-t / 0.035)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.22)
    click = filt(rng.standard_normal(n), "bandpass", [1500, 5000]) * np.exp(-t / 0.004) * 0.15
    return np.tanh((y + click) * 1.6) * vel


def taiko(vel=1.0):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = 62 + 48 * np.exp(-t / 0.05)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.45)
    skin = filt(rng.standard_normal(n), "bandpass", [120, 900]) * np.exp(-t / 0.06) * 0.8
    slap = filt(rng.standard_normal(n), "bandpass", [1200, 4000]) * np.exp(-t / 0.008) * 0.2
    return np.tanh((tone + skin + slap) * 1.4) * vel


def snare_roll(dur, start_rate=8, end_rate=24):
    n = int(dur * SR)
    out = np.zeros(n)
    t = 0.0
    while t < dur:
        x = t / dur
        rate = start_rate + (end_rate - start_rate) * x**1.5
        i = int(t * SR)
        m = int(0.08 * SR)
        hit = filt(rng.standard_normal(m), "bandpass", [1800, 8000]) * np.exp(-np.arange(m) / (0.02 * SR))
        hit += np.sin(2 * np.pi * 210 * np.arange(m) / SR) * np.exp(-np.arange(m) / (0.015 * SR)) * 0.4
        seg = hit[: n - i] * (0.15 + 0.85 * x**2)
        out[i : i + len(seg)] += seg
        t += 1 / rate
    return out


def wood_click(pitch=1.0):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    click = filt(rng.standard_normal(n), "bandpass", [1800, 6500]) * np.exp(-t / 0.0028)
    knock = np.sin(2 * np.pi * 230 * pitch * t) * np.exp(-t / 0.028)
    lock = np.sin(2 * np.pi * 1200 * pitch * t) * np.exp(-t / 0.006) * 0.3
    return click * 0.6 + knock * 0.8 + lock


def paper_flick():
    n = int(0.14 * SR)
    s = filt(rng.standard_normal(n), "highpass", 2200)
    return s * np.minimum(1, np.arange(n) / (0.008 * SR)) * expdecay(n, 0.03)


def pen_scratch(dur=0.22):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = filt(rng.standard_normal(n), "bandpass", [3000, 9000])
    grain = 0.6 + 0.4 * np.sin(2 * np.pi * 60 * t) * np.sin(2 * np.pi * 7 * t)
    return s * grain * env_adsr(n, 0.01, 0.05) * 0.6


def bell(name_or_hz, dur=3.0, tau=1.0):
    f = note_hz(name_or_hz) if isinstance(name_or_hz, str) else name_or_hz
    n = int(dur * SR)
    t = np.arange(n) / SR
    parts = [(1, 1.0), (2.0, 0.45), (2.76, 0.22), (5.4, 0.1), (8.93, 0.04)]
    y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (tau / (1 + 0.4 * m))) for m, a in parts)
    return y * np.minimum(1, t / 0.002)


def air(dur, a, r):
    n = int(dur * SR)
    y = filt(rng.standard_normal((n, 2)), "bandpass", [3000, 12000])
    return y * env_adsr(n, a, r)[:, None]


# ============================================================== timeline
S = {k: (fr(v[0]), fr(v[1])) for k, v in T["scenes"].items()}
s1, s2, s3, s4, s5, s6 = (T[k] for k in ("s1", "s2", "s3", "s4", "s5", "s6"))

# Arrangement levels (linear). Balanced by measurement — see QC report.
G = dict(pad=0.55, strings=0.42, piano=0.30, bass=0.30, pluck=0.16, shimmer=0.07, choir=0.18,
         kick=0.42, taiko=0.36, tick=0.11, impact=0.62, whoosh=0.10, ui=0.06, low=0.22)


def pad(notes, t0, t1, cutoff, a=1.5, r=1.8, g=1.0, seed=0, send=0.35):
    MUSIC.add(supersaw_pad(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["pad"] * g, send=send)


def strs(notes, t0, t1, cutoff=2600, a=1.8, r=2.0, g=1.0, seed=0, send=0.45):
    MUSIC.add(strings(notes, (t1 - t0) + r, a, r, cutoff, seed), t0, G["strings"] * g, send=send)


def pno(name, t, vel=0.8, pan=0.0):
    MUSIC.add(felt_piano(name, vel), t, G["piano"], pan=pan, send=0.5)
    cue(t, f"piano {name}")


def ostinato(t0, t1, roots, cutoff_fn, g=1.0, pattern=(1, 0.55, 0.8, 0.55, 0.9, 0.55, 0.8, 0.6), octave_up=(2, 6)):
    """8th-note pulse on the 120 BPM grid. roots: list of (t_from, note)."""
    k = 0
    t = t0
    while t < t1 - 1e-6:
        root = [nm for tf, nm in roots if tf <= t + 1e-6][-1]
        acc = pattern[k % len(pattern)]
        nm = root
        if (k % 8) in octave_up:
            nm = root[:-1] + str(int(root[-1]) + 1)
        MUSIC.add(bass_note(nm, 0.24, cutoff_fn(t), acc), t, G["bass"] * g, send=0.08)
        t += BEAT / 2
        k += 1


# ---------------------------------------------------------- SCENE 1 — anticipation
# Low drone and a glass shimmer that tightens towards the first impact.
SFX.add(rumble(fr(s1["impact"]) + 0.3, 1.0, 0.25, 70), 0.0, G["low"] * 0.9)
MUSIC.add(shimmer(["A5", "D6", "E6", "A6"], fr(s1["impact"]) + 0.05, 0.6, 0.05, 2.0, 14.0), 0.0, G["shimmer"], send=0.6)
MUSIC.add(supersaw_pad(["D1", "D2"], fr(s1["impact"]) + 0.4, 0.8, 0.4, (180, 420), 101), 0.0, G["pad"] * 0.7, send=0.2)
SFX.add(reverse_swell(1.3, 400, 7000), fr(s1["impact"]) - 1.3, 0.05, send=0.3)

# Hour-by-hour assembly ticks (follow the eased sweep exactly).
def cubic_bezier(x1, y1, x2, y2):
    def f(x):
        lo, hi = 0.0, 1.0
        for _ in range(48):
            t = (lo + hi) / 2
            bx = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t**2 * x2 + t**3
            lo, hi = (t, hi) if bx < x else (lo, t)
        t = (lo + hi) / 2
        return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t**2 * y2 + t**3
    return f


ease = cubic_bezier(0.33, 0.22, 0.2, 1)
sweep_end = s1["sweepEnd"]
ang = [360 * ease(min(1, max(0, (f + 8) / (sweep_end + 8)))) for f in range(0, sweep_end + 2)]
for i in range(24):
    target = 15 * (i + 1) - 1e-6
    for f in range(len(ang) - 1):
        if ang[f] < target <= ang[f + 1]:
            tt = fr(f + (target - ang[f]) / (ang[f + 1] - ang[f]))
            SFX.add(tick(1.0 + i * 0.015), tt, G["tick"] * (1.6 + i * 0.03), pan=np.sin(i / 24 * 2 * np.pi) * 0.5, send=0.15)
            cue(tt, f"segment tick {i + 1}")
            break

t_imp = fr(s1["impact"])
SFX.add(boom(0.9, 4.5, 64, 32), t_imp, G["impact"] * 0.85, send=0.35)
MUSIC.add(bell("D5", 4.0, 1.6), t_imp, 0.05, pan=-0.2, send=0.7)
MUSIC.add(bell("A5", 4.0, 1.6), t_imp + 0.015, 0.035, pan=0.2, send=0.7)
cue(t_imp, "IMPACT — 24 complete")
pad(["D2", "A2", "F3", "E4", "A4"], t_imp, S["s1"][1], (600, 1100), a=0.5, r=1.2, g=0.8, seed=11)

# Heartbeat begins under the held headline, every second (two beats).
t = 5.0
while t < S["s2"][1] - 0.5:
    x = (t - 5.0) / (S["s2"][1] - 5.0)
    SFX.add(heartbeat(), t, G["low"] * (0.55 + 0.6 * x), send=0.05)
    t += 1.0

# Second-hand ticks: one per hour step (every 15 frames = every beat) through scene 2.
f = sweep_end + 24
k = 0
while f < T["scenes"]["s2"][1] - 6:
    SFX.add(tick(0.86 if k % 2 else 0.94, 0.06, 0.25), fr(f), G["tick"] * 0.85, pan=0.08 * (1 if k % 2 else -1), send=0.12)
    cue(fr(f), "hand step tick")
    f += 15
    k += 1

# ---------------------------------------------------------- SCENE 2 — tension
a2, b2 = S["s2"]
pad(["D2", "A2", "D3", "F3", "A3"], a2, 11.0, (700, 900), a=0.8, r=0.6, seed=21)
pad(["D2", "Bb2", "F3", "A3", "D4"], 11.0, 14.0, (900, 1150), a=0.6, r=0.6, seed=22)
pad(["D2", "G2", "Bb2", "D3", "G3", "Bb3"], 14.0, 17.0, (1150, 1450), a=0.6, r=0.6, seed=23)
pad(["A1", "E2", "G2", "C#3", "E3", "A3"], 17.0, b2 - 0.35, (1450, 2000), a=0.6, r=0.5, seed=24)
strs(["D5", "E5", "F5"], 10.0, b2 - 0.3, cutoff=3200, a=6.0, r=0.4, g=0.35, seed=25)
ostinato(a2, b2 - 0.25, [(a2, "D2"), (17.0, "A1")], lambda t: 300 + 1500 * ((t - a2) / (b2 - a2)) ** 1.5, g=0.9)
SFX.add(rumble(b2 - 13.0, 3.0, 0.4, 110), 13.0, G["low"] * 0.9)
PENT = ["D5", "F5", "A5", "C6", "E5"]
CAPX = [770, 300, 820, 255, 760, 330, 310, 830, 225, 720, 845, 250, 540, 800, 320, 770, 420, 660, 470]
for i, st_ in enumerate(s2["steals"]):
    kf = 1 if i < 10 else 0.72
    pan = (CAPX[i] - 540) / 540 * 0.75
    SFX.add(blip(note_hz(PENT[i % 5]) * (1 if i % 3 else 0.5)), fr(st_), G["ui"], pan=pan, send=0.35)
    SFX.add(whoosh(0.34 * kf + 0.14, 700, 3200, pan * 0.2, pan, shape="arc"), fr(st_ + 8 * kf), G["whoosh"] * 0.6, send=0.2)
    SFX.add(tick(0.6, 0.06, 0.6), fr(st_ + 23 * kf), G["tick"] * 0.8, pan=pan, send=0.15)
    cue(fr(st_), f"steal {i + 1} blip")
SFX.add(whoosh(1.2, 4200, 500, 0.3, -0.3, shape="fall"), fr(s2["textOut"] - 22), G["whoosh"] * 0.8, send=0.4)

# Scan transition into scene 3: bright sweep top→bottom.
SFX.add(whoosh(1.4, 900, 7000, -0.4, 0.4, shape="arc"), fr(588), G["whoosh"] * 1.0, send=0.35)
cue(fr(588), "scan sweep")

# ---------------------------------------------------------- SCENE 3 — the gap
a3, b3 = S["s3"]
cut3 = fr(s3["exit"]) + 0.15
pad(["Bb1", "F2", "A2", "D3", "F3"], a3, 23.5, (650, 760), a=1.2, r=0.8, g=0.85, seed=31)
pad(["G1", "D2", "Bb2", "F3", "A3"], 23.5, 26.5, (700, 820), a=0.8, r=0.8, g=0.85, seed=32)
pad(["Eb2", "Bb2", "D3", "G3", "Bb3"], 26.5, 29.5, (760, 900), a=0.8, r=0.8, g=0.9, seed=33)
pad(["A1", "E2", "A2", "C#3", "E3", "G3"], 29.5, cut3, (850, 1500), a=0.8, r=0.25, g=0.9, seed=34)
strs(["D3", "A3"], a3 + 0.5, cut3, cutoff=1600, a=3.0, r=0.25, g=0.5, seed=35)
for t_, nm, v in [(20.6, "A4", 0.7), (21.6, "D5", 0.75), (22.6, "F5", 0.8), (24.1, "E5", 0.65), (24.6, "D5", 0.7),
                  (26.6, "G4", 0.7), (27.6, "Bb4", 0.75), (28.6, "D5", 0.85), (30.1, "C#5", 0.7), (31.1, "E5", 0.75)]:
    pno(nm, t_, v, pan=0.15)
f = 612
while f < s3["exit"]:
    SFX.add(tick(0.72, 0.05, 0.2), fr(f), G["tick"] * 0.6, send=0.2)
    f += 30
for p in s3["postpone"]:
    for row in range(5):
        t0 = fr(p + row * 4)
        SFX.add(pen_scratch(0.2), t0, G["ui"] * 0.9, pan=0.5, send=0.1)
        SFX.add(paper_flick(), t0 + fr(7), G["ui"] * 1.3, pan=0.5, send=0.12)
    cue(fr(p), "postpone strike/flip")
for i in range(5):
    t0 = fr(s3["barsIn"] + i * 8)
    n = int(1.3 * SR)
    tt = np.arange(n) / SR
    fglide = (240 + i * 35) * (1.5 ** (tt / 1.3))
    MUSIC.add(np.sin(2 * np.pi * np.cumsum(fglide) / SR) * np.sin(np.pi * tt / 1.3), t0, 0.02 if i < 4 else 0.035, send=0.3)
MUSIC.add(shimmer(["D6", "A6"], 2.4, 0.02, 2.2, 6, 6), fr(s3["textIn"] + 38), G["shimmer"] * 0.9, send=0.6)
cue(fr(s3["textIn"] + 38), "REVEALED highlight")
# Collapse: the frame is sucked into the light line → a breath of silence → impact.
SFX.add(reverse_swell(cut3 - fr(s3["exit"]) + 0.55, 300, 9000), fr(s3["exit"]) - 0.55, 0.09, send=0.2)
SFX.add(whoosh(cut3 - fr(s3["exit"]) + 0.5, 300, 5000, 0, 0, shape="rise"), fr(s3["exit"]) - 0.5, G["whoosh"], send=0.1)

# ---------------------------------------------------------- SCENE 4 — turning point
a4, b4 = S["s4"]
t_open = fr(s4["sweep"])
SFX.add(boom(1.0, 5.0, 72, 33, 1.3), t_open, G["impact"], send=0.45)
SFX.add(air(2.5, 0.05, 2.2), t_open, 0.03, send=0.5)
MUSIC.add(bell("F5", 4.5, 1.8), t_open + 0.02, 0.05, send=0.8)
cue(t_open, "IMPACT — light opens")
t_dir = fr(s4["arrow"])
pad(["F2", "C3", "G3", "A3", "C4"], t_open, 37.0, (1300, 2000), a=0.9, r=1.0, seed=41)
strs(["F3", "C4", "A4"], t_open + 0.3, 37.0, cutoff=3000, a=2.5, r=1.0, g=0.7, seed=42)
pad(["D2", "A2", "C3", "F3", "A3"], 37.0, 39.0, (1700, 2000), a=0.5, r=0.6, seed=43)
pad(["Bb1", "F2", "A2", "D3", "F3", "A3"], 39.0, 41.0, (1800, 2200), a=0.5, r=0.6, seed=44)
pad(["C2", "G2", "C3", "F3", "G3"], 41.0, t_dir, (2000, 2600), a=0.5, r=0.3, seed=45)
strs(["D4", "F4", "A4"], 37.0, t_dir, cutoff=3600, a=1.5, r=0.4, g=0.8, seed=46)
ostinato(37.0, t_dir - 0.05, [(37.0, "D2"), (39.0, "Bb1"), (41.0, "C2")], lambda t: 700 + 1600 * ((t - 37) / 6.3), g=0.85)
# Assembly: wood locks for every hour, rising plucked chimes for the gold ones.
ALLOC = [(0, 6, 0), (6, 7, 1), (7, 10, 1), (10, 12, 1), (12, 13, 0), (13, 15, 1), (15, 17, 0), (17, 18, 1), (18, 21, 0), (21, 22, 1), (22, 24, 0)]
GOLD_NOTES = ["F4", "G4", "A4", "C5", "D5", "F5", "G5", "A5", "C6", "D6", "F6", "A5"]
gi = 0
for i in range(24):
    tt = fr(s4["snapStart"] + i * s4["snapStep"])
    gold = next(g for a, b, g in ALLOC if a <= i < b)
    pan = np.sin(i / 24 * 2 * np.pi) * 0.6
    SFX.add(wood_click(1.0 + 0.01 * i), tt, G["tick"] * 1.7, pan=pan, send=0.15)
    SFX.add(whoosh(0.3, 1200, 4000, pan * 1.3, pan, shape="rise"), tt - 0.3, G["whoosh"] * 0.25, send=0.05)
    if gold:
        MUSIC.add(pluck(GOLD_NOTES[min(gi, 11)], 0.9, 2.4, 0.7), tt, G["pluck"], pan=pan, send=0.45)
        gi += 1
    cue(tt, f"hour lock {i + 1}{' (gold)' if gold else ''}")
MUSIC.add(bell("C6", 3.5, 1.4), fr(s4["snapStart"] + 23 * s4["snapStep"]) + 0.12, 0.04, send=0.7)
# Drums build into DIRECTION.
t = 39.0
while t < t_dir - 0.01:
    x = (t - 39.0) / (t_dir - 39.0)
    SFX.add(taiko(0.5 + 0.5 * x), t, G["taiko"], pan=0.15 if int(t * 2) % 2 else -0.15, send=0.35)
    t += BEAT
SFX.add(snare_roll(t_dir - 41.9, 8, 26), 41.9, 0.10, send=0.3)
SFX.add(whoosh(0.7, 300, 8000, 0, 0, shape="rise"), t_dir - 0.62, G["whoosh"] * 1.2, send=0.2)
SFX.add(boom(0.8, 4.5, 80, 38, 1.2), t_dir + 0.02, G["impact"] * 0.85, send=0.45)
cue(t_dir, "DIRECTION hit")
pad(["D2", "A2", "D3", "F#3", "A3", "E4"], t_dir, b4 - 0.2, (2400, 1600), a=0.08, r=1.4, g=1.1, seed=47)
strs(["D4", "F#4", "A4", "D5"], t_dir, b4 - 0.2, cutoff=4200, a=0.25, r=1.4, g=0.9, seed=48)
MUSIC.add(choir(["D4", "A4", "F#4"], (b4 - t_dir) + 1.0, 0.3, 1.4, 49), t_dir, G["choir"], send=0.6)
MUSIC.add(bell("D6", 4.0, 1.8), t_dir + 0.03, 0.04, pan=-0.3, send=0.8)
MUSIC.add(bell("A5", 4.0, 1.8), t_dir + 0.05, 0.04, pan=0.3, send=0.8)
SFX.add(whoosh(1.0, 5000, 600, 0, 0, shape="fall"), fr(1376), G["whoosh"] * 0.5, send=0.3)

# ---------------------------------------------------------- SCENE 5 — momentum
a5, b5 = S["s5"]
t_hit6 = fr(s6["ring"] + 4)  # bloom
choke = t_hit6 - 0.12
SFX.add(whoosh(1.4, 5000, 400, 0, 0, shape="fall"), a5, G["whoosh"] * 0.9, send=0.3)
SFX.add(tick(1.25, 0.08, 0.5), fr(s5["fillStart"]), G["tick"] * 2.0, send=0.35)
cue(fr(s5["fillStart"]), "day one")
pad(["Bb1", "F2", "C3", "D3", "A3"], a5, 51.0, (1100, 1500), a=1.2, r=0.6, seed=51)
pad(["C2", "G2", "D3", "E3", "A3"], 51.0, 55.0, (1500, 2000), a=0.5, r=0.6, seed=52)
pad(["D2", "A2", "E3", "F3", "A3"], 55.0, 57.0, (2000, 2300), a=0.4, r=0.5, seed=53)
pad(["Bb1", "F2", "D3", "F3", "Bb3"], 57.0, 59.0, (2300, 2600), a=0.4, r=0.5, seed=54)
pad(["A1", "E2", "A2", "C#3", "E3", "G3"], 59.0, choke, (2600, 3400), a=0.4, r=0.05, seed=55)
ostinato(48.5, choke, [(48.5, "Bb1"), (51.0, "C2"), (55.0, "D2"), (57.0, "Bb1"), (59.0, "A1")],
         lambda t: 600 + 2400 * ((t - 48.5) / (choke - 48.5)) ** 1.3, g=1.0)
line = ["D4", "E4", "F4", "G4", "A4", "Bb4", "C5", "C#5", "D5", "E5"]
for j, nm in enumerate(line):
    t0 = 51.0 + j * 1.0
    MUSIC.add(strings([nm, nm[:-1] + str(int(nm[-1]) - 1)], min(1.15, choke - t0) + 0.05, 0.25, 0.1, 3800, 560 + j), t0, G["strings"] * (0.7 + 0.04 * j), send=0.45)
# arpeggiated plucks on 8ths from bar 51
ARP = {51.0: ["C4", "G4", "E5", "D5"], 55.0: ["D4", "A4", "F5", "E5"], 57.0: ["Bb3", "F4", "D5", "F5"], 59.0: ["A3", "E4", "C#5", "G5"]}
t = 51.0
k = 0
while t < choke - 0.05:
    key = max(kk for kk in ARP if kk <= t + 1e-6)
    MUSIC.add(pluck(ARP[key][k % 4], 0.55 + 0.25 * ((t - 51) / 10), 1.2, 0.5), t, G["pluck"] * 0.8, pan=0.35 if k % 2 else -0.35, send=0.35)
    t += BEAT / 2
    k += 1
# Kick: half-time, then on the beat, then a final push.
kicks = []
t = 48.5
while t < choke - 0.01:
    kicks.append(t)
    t += 1.0 if t < 55.0 else BEAT
for tk in kicks:
    SFX.add(kick(0.75 + 0.25 * (tk - 48.5) / (choke - 48.5)), tk, G["kick"], send=0.05)
SFX.add(snare_roll(choke - 59.0, 6, 30), 59.0, 0.11, send=0.3)
# Time-lapse: one tick per completed row of days.
NCELL = 36 * 44
D = s5["fillEnd"] - s5["fillStart"]
for row in range(44):
    kk = (row + 1) * 36 - 1
    tt = fr(s5["fillStart"] + D * (kk / NCELL) ** 0.68)
    SFX.add(tick(0.9 + row * 0.012, 0.05, 0.2), tt, G["tick"] * (0.9 + row * 0.01), pan=0.25 * (1 if row % 2 else -1), send=0.2)
    cue(tt, f"row {row + 1}")
MUSIC.add(bell("D6", 3.5, 1.4), fr(s5["fillEnd"]) + 0.05, 0.035, send=0.7)
MUSIC.add(bell("A5", 3.5, 1.4), fr(s5["fillEnd"]) + 0.07, 0.03, send=0.7)
SFX.add(riser(choke - 56.8, 160, 1100), 56.8, 0.075, send=0.3)
SFX.add(rumble(choke - 55.0, 4.0, 0.05, 120), 55.0, G["low"] * 1.0)
SFX.add(whoosh(choke - fr(s6["push"]) + 0.2, 300, 9000, 0, 0, shape="rise"), fr(s6["push"]) - 0.2, G["whoosh"] * 1.0, send=0.2)

# Sidechain: pads and strings breathe with the kick.
duck = np.ones(N)
for tk in kicks:
    i = int(tk * SR)
    m = min(N - i, int(0.45 * SR))
    duck[i : i + m] = np.minimum(duck[i : i + m], 1 - 0.32 * np.exp(-np.arange(m) / (0.11 * SR)))

# ---------------------------------------------------------- SCENE 6 — the final statement
t_break = fr(s6["break"])
t_lock = fr(s6["lock"])
SFX.add(boom(1.15, 6.0, 70, 30, 1.6), t_hit6, G["impact"] * 1.05, send=0.5)
cue(t_hit6, "CLIMAX hit — sun becomes ring")
MUSIC.add(supersaw_pad(["D1", "D2", "A2", "D3", "F3", "A3"], 4.5, 0.01, 3.6, (2600, 500), 61), t_hit6, G["pad"] * 1.25, send=0.6)
MUSIC.add(strings(["D3", "A3", "D4", "F4"], 4.0, 0.02, 3.2, 3000, 62), t_hit6, G["strings"] * 1.0, send=0.6)
for i in range(24):
    f_ = note_hz("D6") * (1 + rng.random() * 0.7)
    SFX.add(bell(f_, 1.6, 0.35), t_break + i * 0.012 + rng.random() * 0.01, 0.014, pan=np.sin(i / 24 * 2 * np.pi) * 0.85, send=0.6)
cue(t_break, "ring breaks into pieces")
pad(["D3", "A3", "E4", "F4", "A4"], 62.6, 65.4, (900, 700), a=1.2, r=1.0, g=0.55, seed=63, send=0.6)
SFX.add(rumble(4.6, 0.8, 2.0, 60), t_hit6 + 0.5, G["low"] * 0.6)
pno("A4", 62.9, 0.55, pan=-0.1)
pno("F4", 63.9, 0.5, pan=-0.1)
SFX.add(air(1.4, 0.4, 0.8), 65.2, 0.012, send=0.4)  # the held breath
# Statement B — the motif returns and resolves.
pno("A4", fr(s6["textB"]) + 0.05, 0.6)
pno("D5", fr(s6["textB"]) + 0.55, 0.65)
pno("F5", fr(s6["textB"]) + 1.05, 0.7)
MUSIC.add(supersaw_pad(["D3", "A3", "D4"], t_lock - fr(s6["textB"]) + 0.3, 1.4, 0.3, (500, 1200), 64), fr(s6["textB"]), G["pad"] * 0.45, send=0.5)
SFX.add(reverse_swell(1.2, 300, 8000), t_lock - 1.2, 0.06, send=0.3)
# FINAL IMPACT on "LIFE." — minor resolves to major.
SFX.add(boom(1.0, 4.0, 62, 29, 1.8), t_lock, G["impact"] * 1.0, send=0.55)
cue(t_lock, "FINAL impact — resolution")
end_len = DUR - t_lock
MUSIC.add(supersaw_pad(["D2", "A2", "D3", "F#3", "A3", "E4"], end_len, 0.02, 1.9, (2800, 900), 65), t_lock, G["pad"] * 1.15, send=0.6)
MUSIC.add(strings(["D4", "F#4", "A4", "D5"], end_len, 0.05, 1.9, 4000, 66), t_lock, G["strings"] * 0.9, send=0.65)
MUSIC.add(choir(["D4", "F#4", "A4"], end_len, 0.1, 1.9, 67), t_lock, G["choir"] * 0.9, send=0.7)
pno("D5", t_lock + 0.01, 0.8)
pno("F#5", t_lock + 0.02, 0.7)
pno("A5", t_lock + 0.03, 0.6)
MUSIC.add(bell("D6", 2.0, 1.6), t_lock + 0.02, 0.05, send=0.8)
MUSIC.add(bell("A6", 2.0, 1.6), t_lock + 0.04, 0.03, send=0.8)

# Global sub drone: the floor of the film.
def drone(freq, t0, t1, g, a=2.0, r=2.0):
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2 * t)
    y *= (1 + 0.1 * np.sin(2 * np.pi * 0.13 * t)) * env_adsr(n, a, r)
    MUSIC.add(y, t0, g)


drone(note_hz("D1"), t_imp, cut3, 0.10, a=1.5, r=0.3)
drone(note_hz("F1"), t_open + 0.1, t_dir, 0.08, a=2.0, r=0.4)
drone(note_hz("D1"), t_dir, choke, 0.10, a=0.5, r=0.08)
drone(note_hz("D1"), t_hit6, DUR, 0.09, a=0.05, r=1.9)

# ============================================================== mix
def make_ir(dur, tau_lo, tau_hi, predelay, seed):
    r_ = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    ir = np.zeros((n, 2))
    for ch in range(2):
        lo = filt(r_.standard_normal(n), "lowpass", 900) * np.exp(-t / tau_lo)
        mid = filt(r_.standard_normal(n), "bandpass", [900, 4000]) * np.exp(-t / ((tau_lo + tau_hi) / 2))
        hi = filt(r_.standard_normal(n), "highpass", 4000) * np.exp(-t / tau_hi)
        ir[:, ch] = lo + mid * 0.8 + hi * 0.45
        for _ in range(10):  # early reflections
            d = int(r_.uniform(0.006, 0.07) * SR)
            ir[d, ch] += r_.uniform(0.3, 0.8) * (1 if r_.random() > 0.5 else -1)
    ir *= np.minimum(1, t / 0.004)[:, None]
    pd = int(predelay * SR)
    ir = np.concatenate([np.zeros((pd, 2)), ir])
    return ir / np.sqrt(np.sum(ir**2) / 2)


hall = make_ir(3.8, 1.25, 0.55, 0.025, 7)
room = make_ir(1.1, 0.35, 0.16, 0.008, 8)

music = MUSIC.x * duck[:, None]
music_wet = np.stack([fftconvolve(MUSIC.send[:, c] * duck, hall[:, c])[:N] for c in range(2)], axis=1)
music = music + music_wet * 0.55
music = filt(music, "highpass", 30, 2)

sfx_wet = np.stack([fftconvolve(SFX.send[:, c], room[:, c])[:N] for c in range(2)], axis=1)
sfx_hall = np.stack([fftconvolve(SFX.send[:, c] * 0.35, hall[:, c])[:N] for c in range(2)], axis=1)
sfx = SFX.x + sfx_wet * 0.5 + sfx_hall * 0.35
sfx = filt(sfx, "highpass", 24, 2)


# ============================================================== mastering
def k_weight(x):
    b1 = [1.53512485958697, -2.69169618940638, 1.19839281085285]
    a1 = [1.0, -1.69065929318241, 0.73248077421585]
    b2 = [1.0, -2.0, 1.0]
    a2 = [1.0, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)


def lufs_integrated(x):
    """ITU-R BS.1770-4 integrated loudness (48 kHz)."""
    y = k_weight(x)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    ms = np.array([np.mean(np.sum(y[i : i + blk] ** 2, axis=1)) for i in range(0, len(y) - blk, hop)])
    ld = -0.691 + 10 * np.log10(ms + 1e-12)
    g1 = ms[ld > -70]
    rel = -0.691 + 10 * np.log10(np.mean(g1)) - 10
    g2 = ms[(ld > -70) & (ld > rel)]
    return -0.691 + 10 * np.log10(np.mean(g2))


def short_term(x):
    y = k_weight(x)
    blk, hop = int(3 * SR), int(0.5 * SR)
    return [(i / SR + 1.5, -0.691 + 10 * np.log10(np.mean(np.sum(y[i : i + blk] ** 2, axis=1)) + 1e-12)) for i in range(0, len(y) - blk + 1, hop)]


def true_peak_db(x):
    up = resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.max(np.abs(up)) + 1e-12)


def glue_compress(x, thr_db=-16, ratio=2.0, tau=0.08):
    lvl = np.sqrt(lfilter([1 - np.exp(-1 / (tau * SR))], [1, -np.exp(-1 / (tau * SR))], np.mean(x**2, axis=1)) + 1e-12)
    ldb = 20 * np.log10(lvl)
    gdb = np.minimum(0, (thr_db - ldb) * (1 - 1 / ratio))
    return x * (10 ** (gdb / 20))[:, None]


def limiter(x, ceiling_db=-1.2, look=0.004, release=0.06):
    """Look-ahead brickwall limiter driven by a 4x-oversampled (true-peak) envelope."""
    ceiling = 10 ** (ceiling_db / 20)
    up = np.max(np.abs(resample_poly(x, 4, 1, axis=0)), axis=1)
    peak = np.max(up[: (len(up) // 4) * 4].reshape(-1, 4), axis=1)
    peak = np.concatenate([peak, np.zeros(len(x) - len(peak))]) if len(peak) < len(x) else peak[: len(x)]
    L = int(look * SR)
    g = np.minimum(1, ceiling / np.maximum(maximum_filter1d(peak, size=2 * L + 1), 1e-9))
    g = minimum_filter1d(g, size=2 * L + 1)
    rel = np.exp(-1 / (release * SR))
    g = lfilter([1 - rel], [1, -rel], g - 1) + 1  # smooth recovery
    g = np.minimum(g, minimum_filter1d(np.minimum(1, ceiling / np.maximum(peak, 1e-9)), size=2 * L + 1))
    g = uniform_filter1d(g, size=L)
    return x * g[:, None]


# Intensity map: the emotional arc, imposed on the score in dB (keyframes are scene cues).
ARC = [
    (0.0, -9.0), (t_imp - 0.05, -2.5), (t_imp, 0.0), (S["s1"][1], -1.0),       # anticipation → first impact
    (S["s2"][0], -3.0), (b2 - 0.4, 1.0),                                          # tension climbs
    (S["s3"][0], -7.5), (29.5, -6.5), (fr(s3["exit"]), -3.5), (cut3, -2.0),      # drained, then the gap tightens
    (t_open, 0.0), (t_dir - 0.05, 0.5), (t_dir, 2.0), (b4 - 0.3, 0.5),           # turning point → DIRECTION
    (a5, -3.0), (55.0, -0.5), (choke, 2.5),                                       # momentum builds to the peak
    (t_hit6, 2.5), (62.6, -9.0), (65.6, -13.0), (fr(s6["textB"]), -9.0),         # climax → held breath
    (t_lock - 0.05, -5.0), (t_lock, 1.5), (DUR, 1.5),                             # final statement lands
]
arc_db = np.interp(np.arange(N) / SR, [a for a, _ in ARC], [b for _, b in ARC])
music = music * (10 ** (arc_db / 20))[:, None]
SFX_ARC = [(0.0, 0.0), (62.6, 0.0), (63.2, -4.0), (66.2, -6.0), (t_lock - 0.2, -1.0), (t_lock, 0.0), (DUR, 0.0)]
sfx = sfx * (10 ** (np.interp(np.arange(N) / SR, [a for a, _ in SFX_ARC], [b for _, b in SFX_ARC]) / 20))[:, None]
sfx = sfx * 10 ** (3.0 / 20)

def rbj(kind, f0, gain_db, q=0.707):
    """RBJ cookbook biquad (low/high shelf, peaking) → (b, a)."""
    A = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / SR
    alpha = np.sin(w0) / (2 * q)
    cw = np.cos(w0)
    if kind == "peak":
        b = [1 + alpha * A, -2 * cw, 1 - alpha * A]
        a = [1 + alpha / A, -2 * cw, 1 - alpha / A]
    else:
        sq = 2 * np.sqrt(A) * alpha
        if kind == "low":
            b = [A * ((A + 1) - (A - 1) * cw + sq), 2 * A * ((A - 1) - (A + 1) * cw), A * ((A + 1) - (A - 1) * cw - sq)]
            a = [(A + 1) + (A - 1) * cw + sq, -2 * ((A - 1) + (A + 1) * cw), (A + 1) + (A - 1) * cw - sq]
        else:
            b = [A * ((A + 1) + (A - 1) * cw + sq), -2 * A * ((A - 1) + (A + 1) * cw), A * ((A + 1) + (A - 1) * cw - sq)]
            a = [(A + 1) - (A - 1) * cw + sq, 2 * ((A - 1) - (A + 1) * cw), (A + 1) - (A - 1) * cw - sq]
    return np.array(b) / a[0], np.array(a) / a[0]


def master_eq(x):
    for kind, f0, g, q in (("low", 42, -4.0, 0.7), ("peak", 320, -1.5, 0.9), ("high", 2600, 4.0, 0.6), ("high", 9500, 3.0, 0.7)):
        b, a = rbj(kind, f0, g, q)
        x = lfilter(b, a, x, axis=0)
    return x


music = master_eq(music)
sfx = master_eq(sfx)
mix = music + sfx

# Final fade so the last frame lands on a clean decay to silence.
fade = int(1.4 * SR)
mix[-fade:] *= (np.linspace(1, 0, fade) ** 1.6)[:, None]
mix[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]

target = -14.0
gain = 1.0
for _ in range(4):
    out = limiter(mix * gain, -1.2)
    lu = lufs_integrated(out)
    gain *= 10 ** ((target - lu) / 20)
master = limiter(mix * gain, -1.2)
gr = 20 * np.log10(np.maximum(np.max(np.abs(master), axis=1), 1e-9) / np.maximum(np.max(np.abs(mix * gain), axis=1), 1e-9))
print(f"limiter: max gain reduction {-gr.min():.1f} dB, time >3 dB GR {np.mean(gr < -3) * 100:.1f}%, >1 dB {np.mean(gr < -1) * 100:.1f}%")
lu_master = lufs_integrated(master)
tp_master = true_peak_db(master)

# Stems at mix level (same gain as master, pre-limiter) so they recombine sensibly.
stem_music = music * gain
stem_sfx = sfx * gain
for i in (stem_music, stem_sfx):
    i[-fade:] *= (np.linspace(1, 0, fade) ** 1.6)[:, None]
pk = max(np.max(np.abs(stem_music)), np.max(np.abs(stem_sfx)))
if pk > 0.89:
    stem_music *= 0.89 / pk
    stem_sfx *= 0.89 / pk

# Narration bed: dip the presence band, sit ~6 dB lower.
bed = mix * gain
for c in range(2):
    bed[:, c] -= filt(bed[:, c], "bandpass", [1500, 4500]) * 0.45
bed = limiter(bed * 10 ** (-6 / 20), -2.0)
lu_bed = lufs_integrated(bed)


def write24(path, x):
    """Write 24-bit PCM: full-scale int32 via SciPy, then repacked to s24le by ffmpeg."""
    y = np.clip(x, -1, 1 - 2**-31)
    tmp = path + ".tmp.wav"
    wavfile.write(tmp, SR, (y * 2**31).astype(np.int32))
    os.system(f'ffmpeg -loglevel error -y -i "{tmp}" -c:a pcm_s24le "{path}" && rm -f "{tmp}"')


for name, x in (("music.wav", stem_music), ("sfx.wav", stem_sfx), ("master.wav", master), ("vo-bed.wav", bed)):
    write24(os.path.join(OUTDIR, name), x)

json.dump(
    {
        "integrated_lufs": round(lu_master, 2),
        "true_peak_dbtp": round(tp_master, 2),
        "vo_bed_lufs": round(lu_bed, 2),
        "duration_s": N / SR,
        "short_term": [(round(t, 1), round(v, 1)) for t, v in short_term(master)],
        "cues": sorted(CUES, key=lambda c: c["t"]),
    },
    open(os.path.join(OUTDIR, "cues.json"), "w"),
    indent=1,
)
print(f"master: {lu_master:.2f} LUFS integrated, true peak {tp_master:.2f} dBTP | vo-bed {lu_bed:.2f} LUFS | {len(CUES)} cues")
