"""Sync QC: detect transient onsets in a stem and compare them with the frame-derived cue list."""
import json, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, find_peaks

wav, cues_path = sys.argv[1], sys.argv[2]
sr, x = wavfile.read(wav)
x = x.astype(float).mean(axis=1) / 2**31 if x.dtype == np.int32 else x.astype(float).mean(axis=1)
hp = sosfilt(butter(2, 1500, 'highpass', fs=sr, output='sos'), x)
lp = sosfilt(butter(2, 200, 'lowpass', fs=sr, output='sos'), x)
hop = 48  # 1 ms resolution
def flux(sig):
    e = np.sqrt(np.convolve(sig**2, np.ones(240) / 240, 'same')[::hop] + 1e-12)
    d = np.diff(20 * np.log10(e), prepend=-120)
    return np.maximum(d, 0)
f_hi, f_lo = flux(hp), flux(lp)
cues = json.load(open(cues_path))['cues']
groups = {}
for c in cues:
    kind = c['label'].split(' ')[0] if not c['label'].isupper() else 'IMPACT'
    if c['label'].startswith(('IMPACT', 'CLIMAX', 'FINAL', 'DIRECTION')): kind = 'impact'
    if kind in ('piano', 'REVEALED'): continue  # musical cues: checked by ear/spectrogram, not transients
    fl = f_lo if kind == 'impact' else f_hi
    i0 = int(c['t'] * 1000)
    win = fl[max(0, i0 - 40): i0 + 40]
    if len(win) == 0: continue
    j = int(np.argmax(win)) + max(0, i0 - 40)
    groups.setdefault(kind, []).append(j - i0)
print(f"{'cue type':<12}{'count':>6}{'median ms':>11}{'max |ms|':>10}")
allerr = []
for k, v in groups.items():
    v = np.array(v); allerr += list(v)
    print(f"{k:<12}{len(v):>6}{np.median(v):>11.1f}{np.max(np.abs(v)):>10.0f}")
a = np.abs(np.array(allerr))
print(f"ALL {len(a)} transient cues: median {np.median(a):.1f} ms, 95th pct {np.percentile(a,95):.0f} ms, max {a.max():.0f} ms (1 frame = 33.3 ms)")
