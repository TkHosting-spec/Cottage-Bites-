"""WHY YOU KEEP SELF-SABOTAGING YOURSELF — THE PATTERN YOU KEEP REPEATING: original score + sound design, synced to src/pattern/timeline.json.
(Engine shared with the Focus OS score.)
"""
_OLD = """THE FOCUS OS — original score + sound design, synced to src/focus/timeline.json.

100 % original audio generated in code (tools/audiolib.py): no samples, libraries or AI music services.
Arc: a fast, tense E-minor sixteenth pulse with pings and ticking (overwhelm) → the rhythm stutters as attention
switches → a mechanical "busy" ostinato → the loop breaks into near-silence → control: half-time, space, a clean motif →
deep focus: a steady pulse → execution: full four-on-the-floor build with strings → a cut to silence on "Stop" → the
summit chord (G major) resolves. Mixed to leave room for voiceover; mastered to −14 LUFS / −1.2 dBTP.

"""
import json
import os
import sys

import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

A.reseed(20261127)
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


# ------------------------------------------------------------------ MUSIC  (118 BPM, A minor → C major)
BPM = 118
b = 60 / BPM
bar = 4 * b
def at(scene):
    return next(s['t0'] for s in SH if s['scene'] == scene)
# 0–9 the contradiction: a hopeful rising figure that keeps falling back
UP = ['A3', 'C4', 'E4', 'G4', 'A4', 'G4', 'E4', 'C4']
t = 0.2
i = 0
while t < 9.0:
    MUS.add(A.pluck(UP[i % 8], 0.35, 0.4, 0.75), t, 0.32, pan=((i % 4) - 1.5) * 0.25, send=0.22)
    if i % 4 == 0 and t > 1.5:
        MUS.add(A.kick(0.65), t, 0.28)
    if i % 4 == 2:
        MUS.add(A.tick(2.2, 0.03, 0.05), t, 0.08)
    t += b / 2
    i += 1
MUS.add(A.supersaw_pad(['A2', 'E3', 'C4'], 9.0, 0.5, 0.4, (400, 1800), 1), 0.0, 0.11, send=0.4)
MUS.add(A.rumble(DUR, 1.0, 2.0, 60) * 0.3, 0.0, 0.28)
MUS.add(A.riser(1.5, 200, 3500) * 0.5, 7.5, 0.25)
# 9–19 the repeating behaviour: the same two-bar phrase, over and over
PH = ['A3', 'E4', 'C4', 'E4', 'B3', 'E4', 'C4', 'E4', 'A3', 'E4', 'C4', 'E4', 'G3', 'D4', 'B3', 'D4']
t = 9.0
i = 0
while t < 19.0:
    MUS.add(A.pluck(PH[i % 16], 0.42, 0.42, 0.75), t, 0.32, pan=((i % 4) - 1.5) * 0.3, send=0.18)
    if i % 2 == 0:
        MUS.add(A.tick(2.4, 0.03, 0.06), t, 0.1)
    if i % 4 == 0:
        MUS.add(A.kick(0.8), t, 0.3)
    if i % 8 == 4:
        MUS.add(A.wood_click(1.3), t, 0.18)
    if i % 16 == 0:
        MUS.add(A.bass_note('A1' if (i // 16) % 2 == 0 else 'G1', bar * 1.9, 240, 0.8), t, 0.26)
    t += b / 4
    i += 1
MUS.add(A.snare_roll(1.0, 8, 30) * 0.45, 18.0, 0.22)
# 19–30 beneath the surface: the beat drops; held breath, a heartbeat, a low drone that won't resolve
MUS.add(A.supersaw_pad(['D2', 'A2', 'F3', 'G3'], 11.0, 0.4, 0.8, (350, 1100), 2), 19.0, 0.13, send=0.45)
MUS.add(A.bass_note('D1', 5.5, 150, 0.8), 19.0, 0.26)
MUS.add(A.bass_note('Bb1', 5.5, 150, 0.8), 24.5, 0.26)
for k in range(16):
    MUS.add(A.heartbeat(0.6 + 0.02 * k), 19.3 + k * (0.75 - k * 0.018), 0.16)
for k in range(5):
    MUS.add(A.felt_piano(['E5', 'D5', 'C5', 'B4', 'A4'][k], 0.35, 2.2), 20.0 + k * 2.0, 0.26, send=0.6)
MUS.add(A.riser(2.0, 150, 4000) * 0.5, 28.0, 0.28)
# 30–41 the cycle: a one-bar loop that tightens and speeds up — then the tape stops
LOOP = ['A3', 'C4', 'E4', 'C4']
t = 30.0
i = 0
while t < 40.55:
    rate = 1 + 1.4 * ((t - 30) / 10.5) ** 1.5
    step = b / 2 / rate
    MUS.add(A.pluck(LOOP[i % 4], 0.42, 0.35, 0.8), t, 0.3, pan=((i % 4) - 1.5) * 0.3, send=0.2)
    if i % 2 == 0:
        MUS.add(A.kick(0.75), t, 0.28)
    if i % 2 == 1:
        MUS.add(A.tick(2.0, 0.03, 0.08), t, 0.1)
    t += step
    i += 1
MUS.add(A.supersaw_pad(['A1', 'E2', 'C3'], 10.5, 0.3, 0.2, (500, 2400), 3), 30.0, 0.11, send=0.35)
BRK = at('ringBreak')
MUS.add(A.whoosh(0.6, 1800, 80, 0, 0, shape='fall') * 0.6, BRK - 0.4, 0.35)
# 41–53 break the pattern: C major — space first, then a deliberate, steady groove
MUS.add(A.supersaw_pad(['C2', 'G2', 'E3', 'D4'], 12.0, 0.6, 0.8, (600, 2200), 4), 41.0, 0.12, send=0.55)
MOT = ['E5', 'G5', 'D5', 'C5', 'G4', 'A4', 'C5', 'D5']
for k in range(10):
    MUS.add(A.felt_piano(MOT[k % 8], 0.5, 2.0), 41.15 + k * b, 0.36, send=0.55)
PROG = [['C2', 'G2', 'E3', 'C4'], ['A1', 'E2', 'C3', 'A3'], ['F1', 'C2', 'A2', 'F3'], ['G1', 'D2', 'B2', 'G3']]
ARP = [['C4', 'G4', 'E4', 'G4'], ['A3', 'E4', 'C4', 'E4'], ['F3', 'C4', 'A3', 'C4'], ['G3', 'D4', 'B3', 'D4']]
t = 41.0 + 5 * b
n = 0
while t < 52.9:
    ch = PROG[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 300, 0.9), t, 0.28)
    for j in range(8):
        MUS.add(A.pluck(ARP[n % 4][j % 4], 0.4, 0.45, 0.7), t + j * b / 2, 0.28, pan=((j % 4) - 1.5) * 0.25, send=0.25)
    for j in range(4):
        MUS.add(A.kick(0.75), t + j * b, 0.3)
        if j % 2 == 1:
            MUS.add(A.wood_click(1.5), t + j * b, 0.16)
    t += bar
    n += 1
MUS.add(A.riser(1.8, 200, 3500) * 0.5, 51.2, 0.28)
# 53–63 build a different response: steady accumulation — strings, sixteenths, taiko
t = 53.0
n = 0
while t < 62.9:
    lv = min(1.0, (t - 53) / 9)
    ch = PROG[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 340 + 360 * lv, 0.9), t, 0.32)
    MUS.add(A.strings(ch[1:], bar, 0.3, 0.5, 2800 + 2000 * lv, 80 + n), t, 0.1 + 0.06 * lv, send=0.5)
    for j in range(16):
        MUS.add(A.pluck(ARP[n % 4][j % 4], 0.42 + 0.15 * lv, 0.5, 0.7), t + j * b / 4, 0.3, pan=((j % 4) - 1.5) * 0.25, send=0.3)
    for j in range(4):
        MUS.add(A.kick(0.9), t + j * b, 0.36)
        MUS.add(A.tick(1.8, 0.05, 0.12), t + j * b + b / 2, 0.12)
        if j % 2 == 1:
            MUS.add(A.taiko(0.5 + 0.4 * lv), t + j * b, 0.15)
    t += bar
    n += 1
MUS.add(A.riser(1.6, 200, 3200) * 0.5, 61.4, 0.28)
# 63–70 the final realisation: three hits (recognise · interrupt · choose), then C major
for k, tt in enumerate((63.0, 64.6, 65.5)):
    MUS.add(A.taiko(0.9), tt, 0.3)
    MUS.add(A.kick(0.9), tt, 0.3)
MUS.add(A.supersaw_pad(['F2', 'C3', 'A3'], 3.6, 0.1, 0.4, (800, 2600), 6), 63.0, 0.1, send=0.4)
MUS.add(A.snare_roll(1.0, 8, 32) * 0.5, 65.8, 0.25)
FIN = at('finale')
MUS.add(A.supersaw_pad(['C2', 'G2', 'E3', 'G3', 'C4', 'E4'], 3.8, 0.03, 1.8, (2800, 1000), 7), FIN, 0.2, send=0.55)
MUS.add(A.strings(['C3', 'E3', 'G3', 'C4'], 3.6, 0.15, 1.6, 4400, 8), FIN, 0.14, send=0.6)
MUS.add(A.bass_note('C1', 3.4, 320, 1.0), FIN, 0.38)
for n_, dt in (('C5', 0.0), ('E5', 0.25), ('G5', 0.5), ('C6', 0.9)):
    MUS.add(A.felt_piano(n_, 0.5, 2.2), FIN + 0.6 + dt, 0.4, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel
TRS = {'whipX': lambda: A.whoosh(0.26, 700, 5200, -0.6, 0.6) * 0.5, 'whipY': lambda: A.whoosh(0.26, 500, 4200, 0, 0) * 0.5,
       'iris': lambda: A.whoosh(0.34, 1500, 7000, 0, 0) * 0.3, 'zoom': lambda: A.reverse_swell(0.28, 600, 6000) * 0.45,
       'wipe': lambda: A.air(0.24, 0.05, 0.2)[:, 0] * 0.5, 'slide': lambda: A.whoosh(0.3, 250, 1600, 0, 0) * 0.55,
       'flash': lambda: A.boom(0.32, 1.0, 90, 50, 0.2) * 0.5, 'cut': lambda: A.tick(0.9, 0.06, 0.3) * 0.6,
       'glitch': lambda: np.concatenate([A.tick(1.6, 0.03, 0.1) * 0.7 for _ in range(4)])}
for s in SH[1:]:
    tr = s['tr']
    if tr in TRS:
        SFX.add(TRS[tr](), s['t0'] - (0.1 if tr not in ('cut', 'flash', 'glitch') else 0), 0.3 if not s['v'] else 0.2, label=f"{tr} → {s['scene']}")
SFX.add(A.wood_click(1.2), at('goalPin') + 0.2, 0.45, label='goal pinned')
SFX.add(A.air(0.4, 0.05, 0.3)[:, 0] * 0.3, at('shoesReady'), 0.2, label='shoes set down')
SFX.add(A.rumble(0.8, 0.05, 0.3, 140) * 0.4, at('fallBack'), 0.18, label='TV hum')
SFX.add(A.whoosh(0.3, 3000, 400, 0, 0, shape='fall') * 0.5, at('elastic') + 0.5, 0.35, label='snaps back')
SFX.add(A.boom(0.3, 0.4, 110, 60, 0.06) * 0.6, at('gymBag') + 0.5, 0.4, label='bag dropped')
SFX.add(A.whoosh(0.4, 2400, 300, 0, 0, shape='fall') * 0.5, at('rewind') + 0.5, 0.35, label='rewind')
SFX.add(A.boom(0.8, 2.6, 58, 32, 0.9) * 0.6, at('title'), 0.5, send=0.3, label='TITLE')
SFX.add(A.shimmer(['E6', 'A6'], 1.2, 0.05, 1.0), at('title') + 0.1, 0.06, send=0.6)
for k in range(6):
    SFX.add(A.paper_flick(), at('postpone') + 0.1 + k * 0.17, 0.25, label='postponed again' if k == 0 else None)
SFX.add(A.boom(0.3, 0.5, 140, 60, 0.06) * 0.7, at('skipTraining') + 0.3, 0.45, label='SKIP stamp')
for k in range(10):
    SFX.add(A.paper_flick() * 0.6, at('schedule') + 0.1 + k * 0.06, 0.18, label='schedule peels off' if k == 0 else None)
SFX.add(A.blip(440, 0.2), at('controller') + 0.15, 0.25, label='console on')
SFX.add(A.boom(0.12, 0.12, 120, 80, 0.03) * 0.35, at('doorLight') + 0.5, 0.25, label='turns away')
SFX.add(A.air(0.3, 0.01, 0.25)[:, 0] * 0.8, at('promiseTorn') + 0.35, 0.45, label='promise torn')
for k in range(6):
    SFX.add(A.boom(0.15, 0.2, 160, 90, 0.04) * 0.5, at('excuses') + k * 0.12, 0.3, label='excuses stack' if k == 0 else None)
SFX.add(A.bell(1046, 0.6, 0.3), at('chainBreak') + 0.5, 0.15, label='chain breaks')
SFX.add(A.whoosh(0.8, 300, 1800, -0.6, 0.6) * 0.4, at('revolving'), 0.25, label='revolving door')
for k in range(4):
    SFX.add(A.paper_flick(), at('monday') + k * 0.22, 0.3, label='Monday again' if k == 0 else None)
for k in range(6):
    SFX.add(A.boom(0.12, 0.12, 120, 80, 0.03) * 0.3, at('approach') + k * (0.12 + k * 0.03), 0.2, label='slowing steps' if k == 0 else None)
SFX.add(A.air(0.6, 0.2, 0.4)[:, 0] * 0.35, at('withdraw'), 0.25, label='withdraw')
SFX.add(A.rumble(0.8, 0.05, 0.3, 90) * 0.4, at('tug'), 0.25, label='tension')
SFX.add(A.riser(0.8, 300, 2000) * 0.35, at('discomfort'), 0.25, label='discomfort rises')
SFX.add(A.air(0.9, 0.3, 0.5)[:, 0] * 0.4, at('edge'), 0.3, label='wind at the edge')
SFX.add(A.boom(0.2, 0.2, 200, 90, 0.04) * 0.5, at('glass') + 0.55, 0.35, label='invisible wall')
SFX.add(A.boom(0.4, 0.8, 90, 50, 0.1) * 0.5, at('threeRoots') + 0.6, 0.35, label='one behaviour')
for sc in ('cycle1', 'cycle2', 'cycle3'):
    SFX.add(A.blip(660, 0.12), at(sc) + 0.05, 0.2, label=f'{sc}')
SFX.add(A.paper_flick(), at('avoidTask') + 0.2, 0.35, label='task pushed away')
SFX.add(A.air(0.8, 0.2, 0.6)[:, 0] * 0.35, at('relief'), 0.25, label='exhale')
for k in range(10):
    SFX.add(A.tick(1.3, 0.05, 0.25), at('frustration') + k * 0.08, 0.14, label='clock' if k == 0 else None)
SFX.add(A.paper_flick(), at('renew') + 0.15, 0.4, label='new note')
for k in range(5):
    SFX.add(A.tick(2.0, 0.03, 0.06), at('record') + k * 0.16, 0.18, label='needle skips' if k == 0 else None)
SFX.add(A.whoosh(0.7, 600, 2000, 0, 0) * 0.35, at('corridor'), 0.25, label='corridor')
SFX.add(A.boom(0.6, 1.6, 70, 36, 0.5) * 0.7, at('ringBreak'), 0.55, send=0.3, label='PATTERN BREAKS')
SFX.add(A.shimmer(['C6', 'G6'], 1.2, 0.05, 1.0), at('ringBreak') + 0.1, 0.06, send=0.6)
SFX.add(A.wood_click(1.8), at('spotlight') + 0.1, 0.45, label='light on')
for k in range(3):
    SFX.add(A.bell(1318 + k * 200, 0.5, 0.2), at('triggers') + 0.3 + k * 0.28, 0.12, label='triggers marked' if k == 0 else None)
SFX.add(A.paper_flick(), at('startTask') + 0.2, 0.4, label='task opened')
for k in range(8):
    SFX.add(A.boom(0.08, 0.08, 160, 100, 0.02) * 0.35, at('backOnTrack') + k * 0.1, 0.2, label='back on track' if k == 0 else None)
SFX.add(A.wood_click(0.8), at('unplug') + 0.3, 0.5, label='unplugged')
SFX.add(A.whoosh(0.5, 2000, 300, 0, 0, shape='fall') * 0.4, at('unplug') + 0.35, 0.3)
for k in range(8):
    SFX.add(A.boom(0.12, 0.12, 120, 80, 0.03) * 0.35, at('heavyBox') + k * 0.12, 0.2, label='stairs' if k == 0 else None)
for k in range(6):
    SFX.add(A.boom(0.15, 0.2, 150, 80, 0.04) * 0.5, at('excusesFall') + 0.15 + k * 0.08, 0.3, label='excuses fall' if k == 0 else None)
SFX.add(A.boom(0.25, 0.3, 200, 100, 0.05) * 0.6, at('choose') + 0.3, 0.45, label='CHOOSE')
SFX.add(A.blip(880, 0.15), at('fiveMin') + 0.05, 0.25, label='timer starts')
for k in range(8):
    SFX.add(A.boom(0.1, 0.12, 220, 110, 0.02) * 0.45, at('kept') + 0.11 * k, 0.25, label='KEPT stamps' if k == 0 else None)
for k in range(10):
    SFX.add(A.bell(2093, 0.25, 0.1), at('jar') + k * 0.09, 0.08, label='tokens' if k == 0 else None)
for k in range(5):
    SFX.add(A.paper_flick(), at('flashcards') + k * 0.22, 0.25, label='flashcards' if k == 0 else None)
SFX.add(A.air(0.6, 0.1, 0.4)[:, 0] * 0.3, at('garden'), 0.2, label='watering')
for k in range(12):
    SFX.add(pop(900 + k * 60, 0.4), at('trust') + k * 0.06, 0.15, label='self-trust fills' if k == 0 else None)
for k in range(8):
    SFX.add(A.wood_click(1.0), at('planks') + k * 0.1, 0.3, label='planks' if k == 0 else None)
SFX.add(A.boom(0.3, 0.4, 120, 60, 0.05) * 0.5, at('shoesGo') + 0.2, 0.35, label='out the door')
for k in range(8):
    SFX.add(A.air(0.08, 0.01, 0.06)[:, 0] * 0.4, at('loopExit') + k * 0.1, 0.25, label='footsteps leave the loop' if k == 0 else None)
SFX.add(A.air(0.9, 0.3, 0.5)[:, 0] * 0.4, at('sunrise'), 0.3, label='sunrise')
SFX.add(A.reverse_swell(0.6, 300, 7000) * 0.5, at('finale') - 0.6, 0.4)
SFX.add(A.boom(1.0, 3.2, 55, 30, 1.0) * 0.7, at('finale'), 0.55, send=0.35, label='BREAK THE PATTERN.')
SFX.add(A.boom(0.4, 0.8, 90, 50, 0.1) * 0.5, at('finale') + 0.9, 0.35, label='the loop straightens')
SFX.add(A.shimmer(['C6', 'G6', 'E7'], 2.2, 0.2, 1.8), at('finale') + 0.2, 0.06, send=0.6)

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -3), (9, -2), (18.9, -1), (19.1, -5), (29.8, -4), (30.0, -2.5), (40.5, -0.5), (40.9, -12), (41.2, -5), (46, -3), (53, -2), (62.9, 0.5), (63.05, -4), (66.4, -2), (66.6, 0.5), (69, -2), (DUR, -6)]
music *= (10 ** (np.interp(tt, [a for a, _ in ARC], [b for _, b in ARC]) / 20))[:, None]
music, sfx = A.master_eq(music), A.master_eq(sfx)
mix = music + sfx
f = int(0.6 * SR)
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
