"""AUTOPILOT — mix the 1.12x voiceover (Manus, Algenib) over the warped score; writes the 64 s and branded 67 s mixes."""
import sys, json, numpy as np, soundfile as sf, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa
from audiolib import SR  # noqa
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W = json.load(open('src/autopilot/warp.json'))
def mix(dur, music_dir, out, pub):
    N = int(dur * SR)
    def load(p):
        x, s = sf.read(p, always_2d=True); assert s == SR, (p, s)
        if x.shape[1] == 1: x = np.repeat(x, 2, 1)
        o = np.zeros((N, 2)); n = min(N, len(x)); o[:n] = x[:n]; return o
    vo = A.filt(load('audio/autopilot/vo/ap-vo-fast.wav'), 'highpass', 80, 2)
    vo *= 10 ** ((-16.0 - A.lufs_integrated(vo[int(.2 * SR):int(W['lines'][-1][1] * SR)])) / 20)
    mu = load(f'{music_dir}/soundtrack-music-only.wav'); sx = load(f'{music_dir}/sound-effects-only.wav')
    env = np.convolve(np.abs(vo).mean(1), np.ones(int(.25 * SR)) / int(.25 * SR), 'same')
    act = np.convolve(np.clip(env / (env.max() * .08), 0, 1), np.ones(int(.4 * SR)) / int(.4 * SR), 'same')
    m = vo + mu * (10 ** (-8 * act / 20))[:, None] * .9 + sx * (10 ** (-3 * act / 20))[:, None]
    g = 1.0
    for _ in range(4): g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(m * g, -1.2))) / 20)
    m = A.limiter(m * g, -1.2); f = int(.8 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.6
    A.write24(out, m); A.write24(pub, m); print(out, round(dur, 2), f'{A.lufs_integrated(m):.2f} LUFS')
mix(W['duration'], 'audio/autopilot', 'audio/autopilot/final-mix-fast.wav', 'public/autopilot/final-fast.wav')
mix(W['duration'] + 3, 'audio/autopilot/branded', 'audio/autopilot/branded/final-mix-fast.wav', 'public/autopilot/final-fast-branded.wav')
