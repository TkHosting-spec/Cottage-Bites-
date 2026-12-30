"""Choose Your Circle Carefully v2: the finished score (public/circle/final.wav) with a louder crown ching where the light
lands in the crown's star (client: "need my ching at the end"). Master back to -14 LUFS / -1.2 dBTP.
usage: python3 tools/circle2_ching.py"""
import json, os, sys
import numpy as np
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

TLN = json.load(open('src/circle/timeline_lines.json'))
AT = TLN[9][1] + 0.35 + 0.95
x = A.read_audio('public/circle/final.wav') if hasattr(A, 'read_audio') else None
if x is None:
    import subprocess
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'public/circle/final.wav', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
ch = np.zeros_like(x)
def add(sig, t, g):
    i = int(t * SR); sig = np.asarray(sig, np.float32)
    if sig.ndim == 1: sig = np.stack([sig, sig], 1)
    sig = sig[: len(ch) - i] * g; ch[i:i + len(sig)] += sig
add(A.riser(0.95, 400, 1600) * 0.35, AT - 1.05, 0.5)
add(A.bell('D6', 3.5, 1.2), AT - 0.1, 1.0)
add(A.bell('A6', 2.2, 0.7), AT - 0.08, 0.3)
add(A.bell('D7', 1.6, 0.5), AT - 0.07, 0.18)
ir = A.make_ir(2.4, 0.9, 0.45, 0.02, 9).astype(np.float32)
ch = ch + np.stack([fftconvolve(ch[:, c], ir[:, c])[: len(ch)] for c in range(2)], 1).astype(np.float32) * 0.45
# ching about 4 dB above the bed at that moment
w = slice(int((AT - 1.5) * SR), int((AT + 1.5) * SR))
bed = np.sqrt(np.mean(x[w] ** 2)) + 1e-9; cr = np.sqrt(np.mean(ch[w] ** 2)) + 1e-9
mix = x + ch * (bed / cr) * 10 ** (4 / 20)
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
out = A.limiter(mix * g, -1.2)
A.write24('public/circle/final2.wav', out)
print(f'AT {AT:.2f}s  final {A.lufs_integrated(out):.2f} LUFS, peak {A.true_peak_db(out):.2f} dBTP, {len(out) / SR:.2f}s')
