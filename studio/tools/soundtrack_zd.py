"""ZERO-DECISION LIVING — THE COST OF OVERTHINKING: original score + sound design, synced to src/zerodecision/timeline.json.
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

A.reseed(20261125)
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


# ------------------------------------------------------------------ MUSIC  (124 BPM, B minor → D major)
BPM = 124
b = 60 / BPM
bar = 4 * b
BM = ['B2', 'F#3', 'B3', 'D4', 'F#3', 'B3', 'C#4', 'B3']
# 0–9 the invisible waste: a muted pluck pulse wakes up
t = 0.25
i = 0
while t < 9.0:
    MUS.add(A.pluck(BM[i % 8], 0.25 + 0.2 * t / 9, 0.3, 0.75), t, 0.34, pan=((i % 4) - 1.5) * 0.25, send=0.15)
    if i % 4 == 2:
        MUS.add(A.tick(2.2, 0.03, 0.05), t, 0.09)
    if i % 8 == 0 and t > 2:
        MUS.add(A.kick(0.6), t, 0.28)
    t += b / 4
    i += 1
MUS.add(A.supersaw_pad(['B1', 'F#2', 'D3'], 9.0, 1.0, 0.4, (400, 1800), 1), 0.0, 0.11, send=0.35)
MUS.add(A.rumble(DUR, 1.0, 2.0, 70) * 0.35, 0.0, 0.3)
MUS.add(A.riser(1.4, 200, 3500) * 0.5, 7.6, 0.25)
# 9–19 the negotiation: busy syncopated ostinato that keeps changing its mind
NEG = [['B3', 'D4', 'F#4', 'D4'], ['G3', 'B3', 'D4', 'B3'], ['A3', 'C#4', 'E4', 'C#4'], ['F#3', 'A3', 'C#4', 'A3']]
t = 9.0
i = 0
while t < 19.0:
    ch = NEG[(i // 16) % 4]
    if not (i % 16 in (7, 13)):
        MUS.add(A.pluck(ch[i % 4], 0.42, 0.4, 0.8), t, 0.34, pan=((i % 4) - 1.5) * 0.3, send=0.18)
    if i % 2 == 0:
        MUS.add(A.tick(2.4, 0.03, 0.06), t, 0.1)
    if i % 8 in (0, 3, 6):
        MUS.add(A.kick(0.75), t, 0.3)
    if i % 8 == 4:
        MUS.add(A.wood_click(1.3), t, 0.2)
    t += b / 4
    i += 1
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3'], 10.0, 0.3, 0.4, (600, 2400), 2), 9.0, 0.1, send=0.3)
MUS.add(A.snare_roll(1.0, 8, 30) * 0.5, 18.0, 0.22)
# 19–30 the cost: low tension, stuttering pulse, the clock
t = 19.0
i = 0
while t < 30.0:
    if A.rng.random() > 0.35:
        MUS.add(A.pluck(BM[i % 8].replace('3', '2') if i % 3 else BM[i % 8], 0.4, 0.3, 0.85), t, 0.32, pan=A.rng.uniform(-0.5, 0.5), send=0.15)
    if i % 8 == 0:
        MUS.add(A.kick(0.8), t, 0.32)
    if i % 4 == 2:
        MUS.add(A.tick(1.3, 0.05, 0.25), t, 0.12)
    t += b / 4
    i += 1
MUS.add(A.supersaw_pad(['E2', 'B2', 'G3', 'C4'], 11.0, 0.4, 0.6, (500, 1500), 3), 19.0, 0.12, send=0.35)
MUS.add(A.bass_note('E1', 5.5, 180, 0.8), 19.0, 0.26)
MUS.add(A.bass_note('C2', 5.5, 180, 0.8), 24.5, 0.26)
MUS.add(A.riser(2.2, 150, 4000) * 0.5, 30.5, 0.25)
# 30–41 the solution: tension, then the wipe opens into clarity (half-time, felt piano)
MUS.add(A.supersaw_pad(['B1', 'F#2', 'D3', 'A3'], 2.8, 0.1, 0.3, (700, 1200), 4), 30.0, 0.1, send=0.3)
t = 30.0
i = 0
while t < 32.6:
    MUS.add(A.wood_click(1.0 + 0.2 * (i % 2)), t, 0.16, pan=(-0.4 if i % 2 else 0.4))
    t += b / 4
    i += 1
CL = 32.75
MUS.add(A.supersaw_pad(['D2', 'A2', 'F#3', 'E4'], 8.5, 0.6, 1.0, (600, 2200), 5), CL, 0.13, send=0.55)
MOT = ['F#5', 'A5', 'E5', 'D5', 'A4', 'B4', 'D5', 'E5']
for k in range(16):
    MUS.add(A.felt_piano(MOT[k % 8], 0.5, 2.2), CL + 0.15 + k * b, 0.36, send=0.55)
for k in range(8):
    MUS.add(A.kick(0.55), CL + 0.15 + k * 2 * b, 0.22)
MUS.add(A.bass_note('D2', 4.0, 240, 0.8), CL, 0.26)
MUS.add(A.bass_note('B1', 4.3, 240, 0.8), CL + 4.0, 0.26)
# 41–53 build simple systems: a clean, steady groove — everything in its place
PROG = [['D2', 'A2', 'F#3', 'D4'], ['B1', 'F#2', 'D3', 'B3'], ['G1', 'D2', 'B2', 'G3'], ['A1', 'E2', 'C#3', 'A3']]
ARP = [['D4', 'A4', 'F#4', 'A4'], ['B3', 'F#4', 'D4', 'F#4'], ['G3', 'D4', 'B3', 'D4'], ['A3', 'E4', 'C#4', 'E4']]
t = 41.0
n = 0
while t < 52.9:
    ch = PROG[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 320, 0.9), t, 0.28)
    MUS.add(A.strings(ch[1:], bar, 0.3, 0.4, 2400, 30 + n), t, 0.07, send=0.45)
    for j in range(16):
        MUS.add(A.pluck(ARP[n % 4][j % 4], 0.4, 0.45, 0.7), t + j * b / 4, 0.28, pan=((j % 4) - 1.5) * 0.25, send=0.25)
        if j % 2 == 1:
            MUS.add(A.tick(2.0, 0.03, 0.08), t + j * b / 4, 0.08)
    for j in range(4):
        MUS.add(A.kick(0.75), t + j * b, 0.3)
        if j % 2 == 1:
            MUS.add(A.wood_click(1.5), t + j * b, 0.18)
    t += bar
    n += 1
MUS.add(A.riser(2.0, 200, 3500) * 0.5, 51.0, 0.28)
# 53–63 free your energy: full four-on-the-floor build, strings and taiko
t = 53.0
n = 0
while t < 62.9:
    lv = min(1.0, (t - 53.0) / 9)
    ch = PROG[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 360 + 360 * lv, 0.9), t, 0.32)
    MUS.add(A.strings(ch[1:], bar, 0.3, 0.5, 2800 + 2000 * lv, 40 + n), t, 0.1 + 0.06 * lv, send=0.5)
    for j in range(16):
        MUS.add(A.pluck(ARP[n % 4][j % 4].replace('3', '4'), 0.45 + 0.15 * lv, 0.5, 0.7), t + j * b / 4, 0.3, pan=((j % 4) - 1.5) * 0.25, send=0.3)
    for j in range(4):
        MUS.add(A.kick(0.9), t + j * b, 0.36)
        MUS.add(A.tick(1.8, 0.05, 0.12), t + j * b + b / 2, 0.12)
        if j % 2 == 1:
            MUS.add(A.taiko(0.5 + 0.4 * lv), t + j * b, 0.15)
    t += bar
    n += 1
MUS.add(A.riser(1.8, 200, 3200) * 0.5, 61.2, 0.28)
# 63–66.6 the final message: drop to a held pulse on "Stop negotiating", rebuild into the finale
for k in range(7):
    MUS.add(A.kick(0.8), 63.0 + k * 2 * b, 0.3)
    MUS.add(A.pluck('D4', 0.4, 0.4, 0.7), 63.0 + k * 2 * b, 0.26, send=0.3)
MUS.add(A.supersaw_pad(['G2', 'D3', 'B3'], 3.6, 0.1, 0.4, (800, 2600), 6), 63.0, 0.1, send=0.4)
MUS.add(A.snare_roll(1.2, 8, 32) * 0.5, 65.4, 0.25)
MUS.add(A.riser(1.6, 200, 4000) * 0.55, 65.0, 0.3)
FIN = 66.6
MUS.add(A.supersaw_pad(['D2', 'A2', 'F#3', 'A3', 'D4', 'F#4'], 3.6, 0.03, 1.8, (2800, 1000), 7), FIN, 0.2, send=0.55)
MUS.add(A.strings(['D3', 'F#3', 'A3', 'D4'], 3.4, 0.15, 1.6, 4400, 8), FIN, 0.14, send=0.6)
MUS.add(A.bass_note('D1', 3.2, 320, 1.0), FIN, 0.38)
for k in range(6):
    MUS.add(A.kick(0.85), FIN + k * b, 0.3 * (1 - k / 7))
for n_, dt in (('D5', 0.0), ('F#5', 0.25), ('A5', 0.5), ('D6', 0.9)):
    MUS.add(A.felt_piano(n_, 0.5, 2.2), FIN + 0.6 + dt, 0.4, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel
def at(scene):
    return next(s['t0'] for s in SH if s['scene'] == scene)

TRS = {'whipX': lambda: A.whoosh(0.26, 700, 5200, -0.6, 0.6) * 0.5, 'whipY': lambda: A.whoosh(0.26, 500, 4200, 0, 0) * 0.5,
       'iris': lambda: A.whoosh(0.34, 1500, 7000, 0, 0) * 0.3, 'zoom': lambda: A.reverse_swell(0.28, 600, 6000) * 0.45,
       'wipe': lambda: A.air(0.24, 0.05, 0.2)[:, 0] * 0.5, 'slide': lambda: A.whoosh(0.3, 250, 1600, 0, 0) * 0.55,
       'flash': lambda: A.boom(0.32, 1.0, 90, 50, 0.2) * 0.5, 'cut': lambda: A.tick(0.9, 0.06, 0.3) * 0.6}
for s in SH[1:]:
    tr = s['tr']
    if tr in TRS:
        SFX.add(TRS[tr](), s['t0'] - (0.1 if tr not in ('cut', 'flash') else 0), 0.3, label=f"{tr} → {s['scene']}")
for k in range(6):
    SFX.add(A.blip(1760, 0.09), 0.15 + k * 0.13, 0.22, label='alarm' if k == 0 else None)
SFX.add(A.air(0.8, 0.2, 0.5)[:, 0] * 0.3, at('wake'), 0.2, label='sheets')
for k in range(8):
    SFX.add(pop(900 + k * 120, 0.35), at('fork') + 0.05 + k * 0.08, 0.15, label='paths split' if k == 0 else None)
for k in range(10):
    SFX.add(A.boom(0.1, 0.1, 140, 90, 0.02) * 0.3, at('crosswalk') + k * 0.08, 0.15, label='footsteps' if k == 0 else None)
SFX.add(A.pen_scratch(0.7), at('thought') + 0.05, 0.3, label='tangled thoughts')
for k in range(5):
    SFX.add(A.blip(500 - k * 50, 0.1), at('battery') + 0.1 + k * 0.14, 0.18, label='energy drops' if k == 0 else None)
SFX.add(A.air(0.9, 0.3, 0.5)[:, 0] * 0.45, at('drain'), 0.3, label='energy spills')
SFX.add(A.boom(0.8, 2.6, 58, 32, 0.9) * 0.6, at('title'), 0.5, send=0.3, label='TITLE')
SFX.add(A.shimmer(['F#6', 'B6'], 1.2, 0.05, 1.0), at('title') + 0.1, 0.06, send=0.6)
for k in range(6):
    SFX.add(A.whoosh(0.1, 900, 3000, 0.5, -0.5) * 0.35, at('wardrobe') + k * 0.1, 0.18, label='hangers' if k == 0 else None)
for k in range(5):
    SFX.add(A.air(0.12, 0.02, 0.08)[:, 0] * 0.4, at('mirror') + k * 0.14, 0.2, label='outfits' if k == 0 else None)
SFX.add(A.rumble(0.8, 0.05, 0.3, 90) * 0.5, at('fridge'), 0.18, label='fridge hum')
for k in range(3):
    SFX.add(A.paper_flick(), at('taskCards') + 0.1 + k * 0.31, 0.25, label='cards shuffle' if k == 0 else None)
for k in range(4):
    SFX.add(A.wood_click(1.4), at('calendar') + 0.1 + k * 0.2, 0.22, label='blocks moved' if k == 0 else None)
for k in range(3):
    SFX.add(pop(1800, 0.6), at('phoneCheck') + 0.15 + k * 0.25, 0.3, label='phone' if k == 0 else None)
for k in range(3):
    SFX.add(A.wood_click(1.8), at('nowLater') + 0.05 + k * 0.29, 0.4, label='switch flips' if k == 0 else None)
for k in range(4):
    SFX.add(pop(1300 + k * 200, 0.5), at('laptopOpen') + 0.3 + k * 0.12, 0.2, label='decisions pop' if k == 0 else None)
for k in range(3):
    SFX.add(A.blip(1500, 0.08), at('snooze') + k * 0.24, 0.2, label='snooze' if k == 0 else None)
SFX.add(A.whoosh(0.7, 300, 1600, -0.5, 0.5) * 0.4, at('chairSpin'), 0.25, label='chair spins')
SFX.add(A.whoosh(0.8, 200, 3000, 0, 0) * 0.4, at('decisionTree'), 0.25, label='decisions multiply')
SFX.add(A.boom(0.2, 0.2, 200, 90, 0.05) * 0.5, at('hesitate') + 0.05, 0.3, label='freeze')
SFX.add(A.pen_scratch(0.5), at('reconsider') + 0.05, 0.3, label='plan rewritten')
SFX.add(A.pen_scratch(0.3), at('reconsider') + 0.35, 0.3)
for k in range(5):
    SFX.add(A.paper_flick(), at('delay') + k * 0.16, 0.3, label='days peel off' if k == 0 else None)
for k in range(10):
    SFX.add(A.tick(1.2, 0.05, 0.3), at('sunArc') + k * 0.09, 0.12, label='time passes' if k == 0 else None)
SFX.add(A.rumble(1.0, 0.1, 0.3, 120) * 0.6, at('trainMissed'), 0.25, label='train leaves')
SFX.add(A.rumble(0.8, 0.05, 0.3, 60) * 0.5, at('gears'), 0.3, label='gears grind')
for k in range(8):
    SFX.add(A.wood_click(0.8), at('weight') + k * 0.09, 0.2, label='weight stacks' if k == 0 else None)
for k in range(16):
    SFX.add(A.paper_flick() * 0.5, at('buried') + k * 0.04, 0.12, label='notes pile up' if k == 0 else None)
for k in range(9):
    SFX.add(pop(1200 + (k % 3) * 200, 0.3), at('conveyor') + k * 0.09, 0.12, label='decisions keep coming' if k == 0 else None)
SFX.add(A.reverse_swell(0.5, 400, 7000) * 0.5, at('wipeClean') - 0.3, 0.35)
SFX.add(A.boom(0.8, 2.0, 70, 36, 0.6) * 0.6, at('wipeClean') + 0.3, 0.5, send=0.3, label='CLARITY')
SFX.add(A.shimmer(['D6', 'A6'], 1.4, 0.05, 1.0), at('wipeClean') + 0.3, 0.06, send=0.6)
for k in range(5):
    SFX.add(A.pen_scratch(0.18), at('eliminate') + 0.12 + k * 0.1, 0.25, label='struck out' if k == 0 else None)
SFX.add(A.whoosh(0.6, 2000, 400, 0, 0, shape='fall') * 0.35, at('untangle') + 0.1, 0.25, label='knot pulled straight')
for k in range(10):
    SFX.add(A.paper_flick() * 0.6, at('clearDesk') + 0.15 + k * 0.05, 0.15, label='clutter cleared' if k == 0 else None)
SFX.add(A.pen_scratch(0.8), at('nightPlan') + 0.05, 0.3, label='plan written')
SFX.add(A.boom(0.25, 0.3, 300, 120, 0.04) * 0.7, at('lockRule') + 0.32, 0.45, label='lock clicks')
SFX.add(A.wood_click(1.6), at('modes') + 0.38, 0.4, label='dial')
for k in range(11):
    SFX.add(A.wood_click(1.9), at('switchboard') + 0.06 + k * 0.06, 0.25, label='switches off' if k == 0 else None)
SFX.add(pop(900, 0.7), at('timeBlock') + 0.3, 0.35, label='time block set')
SFX.add(A.air(0.3, 0.05, 0.2)[:, 0] * 0.4, at('clothesNight') + 0.1, 0.25, label='clothes laid out')
for k in range(5):
    SFX.add(A.bell(1480 + k * 150, 0.5, 0.2), at('morningRing') + 0.1 + k * 0.19, 0.08, label='routine' if k == 0 else None)
SFX.add(A.pen_scratch(0.8), at('notebook') + 0.1, 0.3, label='priorities written')
for k in range(7):
    SFX.add(pop(1000 + k * 80, 0.5), at('weekPlan') + 0.08 + k * 0.08, 0.2, label='blocks every day' if k == 0 else None)
for k in range(6):
    SFX.add(A.wood_click(1.2), at('mealPrep') + 0.45 + k * 0.07, 0.3, label='lids snap' if k == 0 else None)
for k in range(4):
    SFX.add(A.boom(0.15, 0.2, 180, 90, 0.04) * 0.5, at('workspacePrep') + 0.2 + k * 0.12, 0.3, label='workspace set' if k == 0 else None)
for k in range(5):
    SFX.add(A.whoosh(0.15, 1500, 3000, -0.5, 0.5) * 0.35, at('systemCards') + 0.05 + k * 0.12, 0.18, label='systems assemble' if k == 0 else None)
for k in range(9):
    SFX.add(A.wood_click(1.1 + k * 0.05), at('dominos') + 0.1 + k * 0.09, 0.3, label='dominos' if k == 0 else None)
for k in range(15):
    SFX.add(pop(1500 + (k % 5) * 100, 0.35), at('weekTicks') + 0.05 + k * 0.055, 0.12, label='every day ticked' if k == 0 else None)
SFX.add(A.bell(2100, 0.6, 0.2), at('doorReady') + 0.3, 0.12, label='keys on the hook')
SFX.add(A.whoosh(0.5, 600, 3500, 0, 0) * 0.4, at('counterDrop'), 0.3, label='decisions fall away')
SFX.add(A.reverse_swell(0.6, 300, 6000) * 0.45, at('batteryFull'), 0.3, label='energy refills')
for k in range(8):
    SFX.add(A.boom(0.08, 0.08, 160, 100, 0.02) * 0.35, at('sprint') + k * 0.1, 0.2, label='sprint' if k == 0 else None)
for k in range(18):
    SFX.add(A.tick(2.0 + 0.2 * (k % 3), 0.03, 0.15), at('typing') + k * 0.04, 0.1, label='typing' if k == 0 else None)
for k in range(3):
    SFX.add(A.paper_flick(), at('study') + k * 0.33, 0.25, label='pages turn' if k == 0 else None)
SFX.add(A.boom(0.3, 0.4, 120, 60, 0.06) * 0.5, at('lift') + 0.5, 0.3, label='rep')
SFX.add(A.air(0.6, 0.1, 0.4)[:, 0] * 0.4, at('easel') + 0.1, 0.25, label='brush strokes')
SFX.add(A.whoosh(0.8, 300, 2400, -0.6, 0.6) * 0.4, at('cyclist'), 0.25, label='cyclist passes')
SFX.add(A.riser(0.7, 400, 3000) * 0.4, at('growth'), 0.25, label='growth')
for k in range(7):
    SFX.add(pop(1500 + k * 120, 0.5), at('cascade') + 0.05 + k * 0.11, 0.25, label='tasks done' if k == 0 else None)
for k in range(12):
    SFX.add(pop(900 + (k % 4) * 200, 0.6), at('negotiate') + 0.05 + k * 0.055, 0.25, label='questions popped' if k == 0 else None)
SFX.add(A.boom(0.4, 0.5, 160, 70, 0.08) * 0.7, at('scale') + 0.4, 0.45, label='scale locks')
SFX.add(A.whoosh(0.6, 3000, 500, 0, 0, shape='fall') * 0.4, at('simplify'), 0.3, label='simplify')
for k in range(8):
    SFX.add(A.boom(0.12, 0.12, 120, 80, 0.03) * 0.35, at('walkForward') + k * 0.15, 0.2, label='steps forward' if k == 0 else None)
SFX.add(A.reverse_swell(0.6, 300, 7000) * 0.5, at('finale') - 0.6, 0.4)
SFX.add(A.boom(1.0, 3.2, 55, 30, 1.0) * 0.7, at('finale'), 0.55, send=0.35, label='SIMPLIFY. THEN EXECUTE.')
SFX.add(A.shimmer(['D6', 'A6', 'F#7'], 2.2, 0.2, 1.8), at('finale') + 0.2, 0.06, send=0.6)
SFX.add(A.boom(0.4, 0.8, 90, 50, 0.1) * 0.5, at('finale') + 0.75, 0.35, label='EXECUTE')

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -4), (9, -2), (19, -1.5), (30, -2.5), (32.6, -4), (32.8, -5), (41, -3), (53, -2), (62.9, 0.5), (63.05, -5), (66.5, -2), (66.65, 0.5), (69, -2), (DUR, -6)]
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
