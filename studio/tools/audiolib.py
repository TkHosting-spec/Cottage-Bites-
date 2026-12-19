"""
Shared audio engine for Millionaire Habits OS productions.

Original synthesis only: oscillators, filtered noise, physical models and synthetic
reverbs. No samples or third-party recordings are used anywhere in this library.
Functions were factored out of tools/soundtrack_hours.py (Project 01) unchanged.
"""
import os

import numpy as np
from scipy.io import wavfile
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, lfilter, resample_poly, sosfilt

SR = 48000
rng = np.random.default_rng(20261121)


def reseed(seed):
    global rng
    rng = np.random.default_rng(seed)
    globals()["rng"] = rng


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


def write24(path, x):
    """Write 24-bit PCM: full-scale int32 via SciPy, then repacked to s24le by ffmpeg."""
    y = np.clip(x, -1, 1 - 2**-31)
    tmp = path + ".tmp.wav"
    wavfile.write(tmp, SR, (y * 2**31).astype(np.int32))
    os.system(f'ffmpeg -loglevel error -y -i "{tmp}" -c:a pcm_s24le "{path}" && rm -f "{tmp}"')


def crown_ching(sfx, at):
    """House crown 'ching' on the end card (as on the older videos): a short riser
    while the light flies in, then a bright D6 bell the moment it lands in the
    crown's star (star lands at AT - 0.12)."""
    sfx.add(riser(0.95, 400, 1600) * 0.35, at - 1.05, 0.012)
    sfx.add(bell('D6', 3.5, 1.2), at - 0.1, 0.1, send=0.6)
    sfx.add(bell('A6', 2.0, 0.6), at - 0.08, 0.025, send=0.7)
