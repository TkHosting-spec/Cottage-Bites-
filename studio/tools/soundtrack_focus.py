"""THE FOCUS OS — original score + sound design, synced to src/focus/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a fast, tense E-minor sixteenth pulse with pings and ticking (overwhelm) → the rhythm stutters as attention
switches → a mechanical "busy" ostinato → the loop breaks into near-silence → control: half-time, space, a clean motif →
deep focus: a steady pulse → execution: full four-on-the-floor build with strings → a cut to silence on "Stop" → the
summit chord (G major) resolves. Mixed to leave room for voiceover; mastered to −14 LUFS / −1.2 dBTP.

usage: python3 tools/soundtrack_focus.py src/focus/timeline.json audio/focus-os
"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261205)
T = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)
DUR = float(T['duration'])
N = int(DUR * SR)
SH = T['shots']
CUES = []


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))
        self.send = np.zeros((N, 2))

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0, label=None):
        if label:
            CUES.append({'t': round(float(t), 3), 'label': label})
        i = int(round(t * SR))
        if i >= N or g == 0:
            return
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        if i < 0:
            sig, i = sig[-i:], 0
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


MUS, SFX = Bus(), Bus()


def sec(a, b):
    return slice(int(a * SR), int(b * SR))


# ------------------------------------------------------------------ MUSIC
BPM = 120
b = 60 / BPM
bar = 4 * b
EM = ['E3', 'G3', 'B3', 'E4', 'B3', 'G3', 'D4', 'B3']
# 0–19 overwhelm: 16th pulse + hats, density rising
t = 0.15
i = 0
while t < 19.0:
    MUS.add(A.pluck(EM[i % 8], 0.3 + 0.2 * t / 19, 0.35, 0.8), t, 0.38, pan=((i % 4) - 1.5) * 0.25, send=0.12)
    if i % 2 == 0:
        MUS.add(A.tick(2.2, 0.03, 0.05), t, 0.10 + 0.05 * (t > 9))
    if i % 8 == 0:
        MUS.add(A.kick(0.6 if t < 9 else 0.8), t, 0.32)
    if t > 9 and i % 8 == 4:
        MUS.add(A.kick(0.6), t, 0.22)
    t += b / 4
    i += 1
MUS.add(A.rumble(DUR, 1.0, 2.0, 70) * 0.4, 0.0, 0.35)
MUS.add(A.supersaw_pad(['E2', 'B2', 'G3'], 19.0, 0.3, 0.4, (500, 2600), 1), 0.0, 0.11, send=0.3)
MUS.add(A.riser(4.0, 200, 3000) * 0.5, 15.0, 0.25)
MUS.add(A.snare_roll(1.0, 8, 30) * 0.5, 18.0, 0.25)
# 19–30 switching: the pulse stutters and jumps register
t = 19.0
i = 0
while t < 29.4:
    if A.rng.random() > 0.3:
        nm = EM[i % 8] if (int(t * 2) % 3) else EM[i % 8].replace('3', '4').replace('4', '5')
        MUS.add(A.pluck(nm, 0.42, 0.3, 0.85), t, 0.36, pan=A.rng.uniform(-0.6, 0.6), send=0.15)
    if i % 8 == 0:
        MUS.add(A.kick(0.75), t, 0.3)
    t += b / 4
    i += 1
MUS.add(A.supersaw_pad(['C3', 'G3', 'E4', 'B4'], 10.6, 0.3, 0.5, (700, 2200), 2), 19.0, 0.11, send=0.35)
# 30–40.5 busy: mechanical ostinato
t = 29.4
i = 0
while t < 40.4:
    MUS.add(A.wood_click(1.2 + 0.2 * (i % 2)), t, 0.16, pan=(-0.4 if i % 2 else 0.4))
    if i % 2 == 0:
        MUS.add(A.pluck(['A3', 'E4', 'C4', 'E4'][(i // 2) % 4], 0.35, 0.5, 0.6), t, 0.3, send=0.2)
    if i % 4 == 0:
        MUS.add(A.kick(0.7), t, 0.28)
    t += b / 2
    i += 1
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], 11.0, 0.5, 0.5, (600, 1400), 3), 29.4, 0.1, send=0.35)
# 40.5–53 control: half-time, space, clean motif
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3', 'F#4'], 12.6, 1.5, 1.2, (500, 1500), 4), 40.5, 0.13, send=0.55)
MOT = ['B4', 'D5', 'F#5', 'E5', 'D5', 'B4', 'A4', 'B4']
for k in range(12):
    MUS.add(A.felt_piano(MOT[k % 8], 0.5, 2.4), 41.0 + k * b * 2, 0.4, send=0.55)
for k in range(12):
    MUS.add(A.kick(0.55), 41.0 + k * bar / 2 * 1.0 if False else 41.0 + k * 2 * b, 0.22)
MUS.add(A.bass_note('G1', 6.0, 220, 0.8), 41.0, 0.28)
MUS.add(A.bass_note('E1', 6.0, 220, 0.8), 47.0, 0.28)
for k in range(5):  # deep focus: steady heartbeat
    MUS.add(A.heartbeat(0.7), 50.55 + k * 0.5, 0.18)
# 53–63.9 execution: four-on-the-floor build
PROG = [['E2', 'B2', 'G3', 'E4'], ['C2', 'G2', 'E3', 'C4'], ['G2', 'D3', 'B3', 'G4'], ['D2', 'A2', 'F#3', 'D4']]
ARP = [['E4', 'B4', 'G4', 'B4'], ['C4', 'G4', 'E4', 'G4'], ['G4', 'D5', 'B4', 'D5'], ['D4', 'A4', 'F#4', 'A4']]
t = 52.8
n = 0
while t < 63.6:
    lv = clamp_ = min(1.0, (t - 52.8) / 9)
    ch = PROG[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 300 + 300 * lv, 0.9), t, 0.32)
    MUS.add(A.strings(ch[1:], bar, 0.4, 0.5, 2600 + 2000 * lv, 20 + n), t, 0.09 + 0.06 * lv, send=0.5)
    for j in range(16):
        MUS.add(A.pluck(ARP[n % 4][j % 4], 0.35 + 0.15 * lv, 0.5, 0.7), t + j * b / 4, 0.32, pan=((j % 4) - 1.5) * 0.25, send=0.3)
    for j in range(4):
        if t + j * b < 63.6:
            MUS.add(A.kick(0.85), t + j * b, 0.36)
            MUS.add(A.tick(1.8, 0.05, 0.12), t + j * b + b / 2, 0.12)
            if j % 2 == 1:
                MUS.add(A.taiko(0.5 + 0.4 * lv), t + j * b, 0.14)
    t += bar
    n += 1
MUS.add(A.riser(2.4, 200, 3000) * 0.55, 61.4, 0.3)
# 63.9 summit: G major, then resolve
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3', 'D4', 'G4', 'B4'], 6.0, 0.03, 2.6, (2600, 900), 6), 63.92, 0.2, send=0.55)
MUS.add(A.strings(['G3', 'B3', 'D4', 'G4'], 5.8, 0.2, 2.4, 4400, 7), 63.92, 0.14, send=0.6)
MUS.add(A.bass_note('G1', 5.0, 320, 1.0), 63.92, 0.38)
for n_, dt in (('G5', 0.0), ('B5', 0.4), ('D6', 0.8), ('G6', 1.3)):
    MUS.add(A.felt_piano(n_, 0.5, 3.0), 67.4 + dt, 0.42, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel
def at(scene):
    return next(s['t0'] for s in SH if s['scene'] == scene)

TRS = {'whipX': lambda: A.whoosh(0.28, 700, 5200, -0.6, 0.6) * 0.5, 'whipY': lambda: A.whoosh(0.28, 500, 4200, 0, 0) * 0.5,
       'iris': lambda: A.whoosh(0.36, 1500, 7000, 0, 0) * 0.3, 'zoom': lambda: A.reverse_swell(0.3, 600, 6000) * 0.45,
       'wipe': lambda: A.air(0.26, 0.05, 0.2)[:, 0] * 0.5, 'slide': lambda: A.whoosh(0.32, 250, 1600, 0, 0) * 0.55,
       'flash': lambda: A.boom(0.35, 1.0, 90, 50, 0.2) * 0.5, 'cut': lambda: A.tick(0.9, 0.06, 0.3) * 0.6}
for s in SH[1:]:
    tr = s['tr']
    if tr in TRS:
        SFX.add(TRS[tr](), s['t0'] - (0.11 if tr not in ('cut', 'flash') else 0), 0.3, label=f"{tr} → {s['scene']}")
SFX.add(A.boom(0.8, 2.8, 58, 32, 0.9) * 0.6, at('title'), 0.5, send=0.3, label='TITLE')
SFX.add(A.shimmer(['E6', 'B6'], 1.2, 0.05, 1.0), at('title') + 0.1, 0.06, send=0.6)
for k in range(30):
    SFX.add(pop(1400 + (k % 5) * 180, 0.3), at('intersection') + A.rng.random() * 1.0, 0.08, pan=A.rng.uniform(-0.8, 0.8), label='crowd pings' if k == 0 else None)
for k in range(12):
    SFX.add(A.blip(900 + 300 * (k % 4), 0.1), at('screens') + k * 0.06, 0.08, pan=A.rng.uniform(-0.7, 0.7), label='screens' if k == 0 else None)
for k in range(5):
    SFX.add(A.bell(2349 + k * 80, 0.8, 0.25), at('leak') + k * 0.18, 0.06, label='coins' if k == 0 else None)
SFX.add(A.whoosh(0.9, 1800, 300, 0, 0, shape='fall') * 0.3, at('meter'), 0.25, label='meter drains')
SFX.add(pop(1800, 0.9), at('ping'), 0.5, label='NOTIFICATION')
SFX.add(pop(2400, 0.7), at('ping') + 0.07, 0.4)
SFX.add(A.boom(0.4, 0.5, 200, 60, 0.1) * 0.6, at('snapLine') + 0.06, 0.4, label='rhythm breaks')
for k in range(7):
    SFX.add(pop(1100 + (k % 2) * 300, 0.45), at('thread') + k * 0.1, 0.2, label='messages' if k == 0 else None)
for k in range(8):
    SFX.add(A.whoosh(0.12, 800, 3000, 0.5, -0.5) * 0.35, at('appSwitch') + k * 0.11, 0.2, label='app switches' if k == 0 else None)
for k in range(30):
    SFX.add(A.tick(2.4, 0.03, 0.06), at('tabs') + k * 0.026, 0.07, label='tabs' if k == 0 else None)
SFX.add(A.whoosh(0.9, 200, 2500, -0.3, 0.3) * 0.4, at('tunnel'), 0.3, label='rabbit hole')
for k in range(20):
    SFX.add(A.tick(1.4, 0.04, 0.3), at('clock') + k * 0.045, 0.12, label='clock spins' if k == 0 else None)
SFX.add(A.rumble(1.0, 0.1, 0.3, 120) * 0.6, at('train'), 0.25, label='train')
for k in range(3):
    SFX.add(A.wood_click(0.6), at('knock') + 0.05 + k * 0.14, 0.45, label='knock' if k == 0 else None)
for k in range(24):
    SFX.add(pop(700 + (k % 4) * 90, 0.25), at('calendarMess') + A.rng.random() * 0.7, 0.1)
SFX.add(A.air(1.0, 0.2, 0.6)[:, 0] * 0.35, at('residue'), 0.2, label='ink clouds')
for k in range(6):
    SFX.add(A.blip(500, 0.12), at('resetBar') + k * 0.125, 0.15, label='reset' if k == 0 else None)
nsh = int(0.6 * SR)
glass = A.filt(A.rng.standard_normal(nsh), 'highpass', 3000) * np.exp(-np.arange(nsh) / SR / 0.12)
SFX.add(glass * 0.4, at('shatter') + 0.2, 0.4, label='glass shatters')
SFX.add(A.shimmer(['B6', 'F#7'], 0.6, 0.01, 0.5), at('shatter') + 0.2, 0.05)
for k in range(36):
    SFX.add(A.paper_flick() * 0.5, at('stickies') + k * 0.02, 0.1, label='sticky notes' if k == 0 else None)
for k in range(10):
    SFX.add(A.paper_flick(), at('emails') + k * 0.08, 0.15, pan=-0.8 + k * 0.16)
for k in range(6):
    SFX.add(A.tick(1.0, 0.06, 0.3), at('dayPass') + k * 0.2, 0.12)
SFX.add(A.boom(0.6, 1.2, 70, 40, 0.3) * 0.6, at('scales') + 0.9, 0.4, label='scale tips')
SFX.add(A.boom(0.5, 1.5, 80, 40, 0.4) * 0.6, at('breakLoop') + 0.1, 0.45, label='loop breaks')
for k in range(8):
    SFX.add(A.blip(1200, 0.06), at('shield') + 0.3 + k * 0.08, 0.12, pan=A.rng.uniform(-0.8, 0.8), label='pings bounce off' if k == 0 else None)
SFX.add(A.wood_click(1.6), at('dnd') + 0.15, 0.5, label='do not disturb')
SFX.add(A.boom(0.4, 0.6, 120, 60, 0.12) * 0.6, at('phoneAway') + 0.75, 0.45, label='door shuts')
for k in range(7):
    SFX.add(A.wood_click(1.8), at('toggles') + 0.1 + k * 0.075, 0.3, label='toggles off' if k == 0 else None)
for k in range(8):
    SFX.add(A.boom(0.12, 0.12, 120, 80, 0.03) * 0.35, at('library') + k * 0.16, 0.2, label='footsteps' if k == 0 else None)
SFX.add(A.paper_flick(), at('doorSign') + 0.2, 0.5, label='sign flips')
SFX.add(A.pen_scratch(0.9), at('writePriority') + 0.05, 0.35, label='writing the priority')
SFX.add(pop(900, 0.7), at('calendarBlock') + 0.3, 0.4, label='focus block lands')
SFX.add(A.whoosh(0.6, 4000, 300, 0, 0, shape='fall') * 0.4, at('headphones'), 0.3, label='noise falls away')
SFX.add(A.bell('B5', 2.0, 0.8), at('stones') + 0.1, 0.1, send=0.6, label='stillness')
for k in range(3):
    SFX.add(pop(1600 + k * 200, 0.6), at('ticks3') + 0.35 + k * 0.27, 0.3, label='priority done' if k == 0 else None)
for k in range(12):
    SFX.add(A.wood_click(0.9), at('tower') + k * 0.075, 0.25)
for k in range(14):
    SFX.add(A.wood_click(1.1), at('bridge') + k * 0.07, 0.2)
for k in range(9):
    SFX.add(A.tick(1.2, 0.05, 0.3), at('gears') + k * 0.1, 0.14, label='gears' if k == 0 else None)
SFX.add(A.whoosh(0.35, 3000, 800, -0.6, 0.2) * 0.5, at('target'), 0.35)
SFX.add(A.boom(0.5, 0.6, 140, 70, 0.08) * 0.7, at('target') + 0.36, 0.45, label='arrow hits')
for k in range(20):
    SFX.add(A.tick(2.0 + 0.2 * (k % 3), 0.03, 0.15), at('keys') + k * 0.04, 0.1, label='typing' if k == 0 else None)
SFX.add(A.boom(0.7, 1.0, 90, 50, 0.2) * 0.7, at('shipped') + 0.42, 0.5, label='DONE stamp')
SFX.add(A.reverse_swell(0.7, 300, 7000) * 0.5, at('summit') - 0.7, 0.4)
SFX.add(A.boom(1.0, 3.5, 55, 30, 1.0) * 0.7, at('summit'), 0.55, send=0.35, label='TAKE CONTROL')
SFX.add(A.shimmer(['G6', 'D7', 'B7'], 2.4, 0.2, 2.0), at('summit') + 0.2, 0.06, send=0.6)
SFX.add(A.shimmer(['G6', 'D7'], 2.0, 0.3, 1.6), at('endCard') + 1.0, 0.05, send=0.6, label='end card')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -3), (9, -2), (18.8, -0.5), (19.2, -3), (29.4, -3.5), (40.3, -2.5), (40.6, -9), (41.2, -5), (50.5, -5), (52.8, -3.5), (63.5, 0.5), (63.75, -14), (63.92, 0.5), (68, -2), (DUR, -6)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(1.0 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g = 1.0
for _ in range(4):
    g *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g, -1.2))) / 20)
master = A.limiter(mix * g, -1.2)
lu, tp = A.lufs_integrated(master), A.true_peak_db(master)
mu, sx = music * g, sfx * g
for s_ in (mu, sx):
    s_[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
pk = max(np.max(np.abs(mu)), np.max(np.abs(sx)))
if pk > 0.89:
    mu *= 0.89 / pk
    sx *= 0.89 / pk
bed = mix * g
for c in range(2):  # VO-ready bed: carve the voice band, 6 dB down
    bed[:, c] -= A.filt(bed[:, c], 'bandpass', [1500, 4500]) * 0.45
bed = A.limiter(bed * 10 ** (-6 / 20), -2.0)
for name, x in (('soundtrack-music-only.wav', mu), ('sound-effects-only.wav', sx), ('final-mix-no-voiceover.wav', master), ('vo-bed.wav', bed)):
    A.write24(os.path.join(OUT, name), x)
json.dump({'integrated_lufs': round(lu, 2), 'true_peak_dbtp': round(tp, 2), 'cues': sorted(CUES, key=lambda c: c['t'])}, open(os.path.join(OUT, 'cues.json'), 'w'), indent=1)
print(f'master {lu:.2f} LUFS, TP {tp:.2f} dBTP, {len(CUES)} cues')
