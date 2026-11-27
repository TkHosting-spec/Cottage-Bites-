"""PAY YOURSELF FIRST — final mix: Manus voiceover (Charon en-GB, tempo 1.06) over the warped score.
Music ducks ~8 dB and SFX ~3 dB under the voice. Master −14 LUFS / −1.2 dBTP."""
import json
import os
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
warp = json.load(open(os.path.join(R, 'src/payfirst/warp.json')))
N = int(warp['duration'] * SR)
def load(p):
    x, sr = sf.read(p, always_2d=True)
    assert sr == SR, (p, sr)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    out = np.zeros((N, 2)); out[:min(N, len(x))] = x[:N]
    return out
mu = load(os.path.join(R, 'audio/payfirst/soundtrack-music-only.wav'))
sx = load(os.path.join(R, 'audio/payfirst/sound-effects-only.wav'))
v, sr = sf.read(os.path.join(R, 'audio/payfirst/vo/vo-1.06.wav'), always_2d=True)
assert sr == SR
vo = np.zeros((N, 2)); i0 = int(warp['vo_offset'] * SR); vo[i0:i0 + len(v)] = v[:N - i0]
vo = A.filt(vo, 'highpass', 80, 2)
# voice level ≈ −16 LUFS before master
vo *= 10 ** ((-16.0 - A.lufs_integrated(vo[i0:i0 + len(v)])) / 20)
env = np.abs(vo).mean(axis=1)
k = int(0.25 * SR); env = np.convolve(env, np.ones(k) / k, mode='same')
act = np.clip(env / (env.max() * 0.08), 0, 1)
k2 = int(0.4 * SR); act = np.convolve(act, np.ones(k2) / k2, mode='same')
duck_m = 10 ** (-8 * act / 20); duck_s = 10 ** (-3 * act / 20)
mix = vo + mu * duck_m[:, None] * 0.9 + sx * duck_s[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
master = A.limiter(mix * g, -1.2)
print(f'final {A.lufs_integrated(master):.2f} LUFS, TP {A.true_peak_db(master):.2f} dBTP, {N / SR:.2f}s')
A.write24(os.path.join(R, 'audio/payfirst/final-mix-with-voiceover.wav'), master)
A.write24(os.path.join(R, 'public/payfirst/final.wav'), master)
A.write24(os.path.join(R, 'audio/payfirst/voiceover-only-timed.wav'), A.limiter(vo * g, -1.2))
