"""YOUR INDECISION IS EXPENSIVE (55 s cut): voice-only mix.
Client: remove the background sound. No music and no sound effects; the narrator alone, normalised to
-14 LUFS / -1.2 dBTP with a short fade at the end. (The earlier score lives in git history.)

usage: python3 tools/soundtrack_indecision.py <timeline.json> <voiceover.wav> <out_dir> <public_wav>
"""
import json
import os
import subprocess
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

T = json.load(open(sys.argv[1]))
VO, OUT, PUB = sys.argv[2], sys.argv[3], sys.argv[4]
os.makedirs(OUT, exist_ok=True)
M = int(float(T['duration']) * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
v[: min(M, len(vo))] = vo[:M]
mix = np.stack([v, v], 1)
f = int(0.6 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
final = A.limiter(mix * g, -1.2)
A.write24(os.path.join(OUT, 'final-mix-v4.wav'), final)
A.write24(PUB, final)
print(f'voice only: {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {M / SR:.2f}s')
