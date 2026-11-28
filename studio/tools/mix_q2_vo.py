"""WEALTH IS QUIETER — place Manus' voiceover lines (Charon en-GB) at the brief's timestamps and mix over the score.
Line 4 runs 11.65 s for an 11 s window, so it is tightened to 1.06x; every other line plays at natural speed."""
import json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa
from audiolib import SR  # noqa
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(R, 'audio/quiet/vo')
tm = json.load(open(os.path.join(V, 'qw-vo-timings.json')))['lines']
PLACE = [0.3, 10.0, 20.0, 30.0, 41.05, 52.15, 63.0]
TEMPO = [1.0, 1.0, 1.0, 1.06, 1.0, 1.0, 1.0]
DUR = 73.0; N = int(DUR * SR)
vo = np.zeros(N)
src, sr = sf.read(os.path.join(V, 'qw-vo.wav'))
assert sr == SR
report = []
for l, at, tp in zip(tm, PLACE, TEMPO):
    seg = src[int(l['start'] * SR):int(min(len(src) / SR, l['end'] + 0.05) * SR)]
    if tp != 1.0:
        with tempfile.TemporaryDirectory() as d:
            sf.write(f'{d}/a.wav', seg, SR); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'{d}/a.wav', '-af', f'atempo={tp}', f'{d}/b.wav'], check=True)
            seg, _ = sf.read(f'{d}/b.wav')
    i = int(at * SR); vo[i:i + len(seg)] += seg[:N - i]
    report.append(f"line {l.get('line')}: {at:.2f}s → {at + len(seg) / SR:.2f}s (x{tp})")
vo2 = np.stack([vo, vo], 1); vo2 = A.filt(vo2, 'highpass', 80, 2)
vo2 *= 10 ** ((-16.0 - A.lufs_integrated(vo2)) / 20)
def load(p):
    x, s = sf.read(p, always_2d=True); o = np.zeros((N, 2)); o[:min(N, len(x))] = x[:N]; return o
mu = load(os.path.join(R, 'audio/quiet2/soundtrack-music-only.wav')); sx = load(os.path.join(R, 'audio/quiet2/sound-effects-only.wav'))
env = np.convolve(np.abs(vo2).mean(1), np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
act = np.convolve(np.clip(env / (env.max() * .08), 0, 1), np.ones(int(.4 * SR)) / int(.4 * SR), 'same')
mix = vo2 + mu * (10 ** (-8 * act / 20))[:, None] * .9 + sx * (10 ** (-3 * act / 20))[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
m = A.limiter(mix * g, -1.2)
f = int(1.2 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.6
A.write24(os.path.join(R, 'audio/quiet2/final-mix-with-voiceover.wav'), m)
A.write24(os.path.join(R, 'public/quiet2/final.wav'), m)
A.write24(os.path.join(R, 'audio/quiet2/voiceover-only-timed.wav'), A.limiter(vo2 * g, -1.2))
print('\n'.join(report)); print(f'final {A.lufs_integrated(m):.2f} LUFS, TP {A.true_peak_db(m):.2f} dBTP')
