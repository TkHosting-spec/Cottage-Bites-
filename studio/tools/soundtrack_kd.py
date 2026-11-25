"""THE INVISIBLE SKILL — KNOWING ISN'T DOING: original score + sound design, synced to src/knowdo/timeline.json.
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

A.reseed(20261126)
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


# ------------------------------------------------------------------ MUSIC  (128 BPM, C minor → E-flat major)
BPM = 128
b = 60 / BPM
bar = 4 * b
CM = ['C3', 'G3', 'C4', 'Eb4', 'G3', 'C4', 'D4', 'C4']
def at(scene):
    return next(s['t0'] for s in SH if s['scene'] == scene)
# 0–9 the uncomfortable truth: low heartbeat pulse, a single tolling note
for k in range(18):
    MUS.add(A.kick(0.6), 0.2 + k * 2 * b, 0.26)
t = 0.2
i = 0
while t < 9.0:
    MUS.add(A.pluck(CM[i % 8], 0.25 + 0.15 * t / 9, 0.3, 0.8), t, 0.3, pan=((i % 4) - 1.5) * 0.2, send=0.2)
    t += b / 2
    i += 1
MUS.add(A.supersaw_pad(['C2', 'G2', 'Eb3'], 9.0, 0.6, 0.4, (300, 1500), 1), 0.0, 0.12, send=0.4)
MUS.add(A.rumble(DUR, 1.0, 2.0, 60) * 0.35, 0.0, 0.3)
MUS.add(A.riser(1.5, 200, 3500) * 0.5, 7.4, 0.25)
# 9–19 the illusion of progress: bright, busy, a little hollow — sixteenth plucks over a looping bass
LOOP = [['Ab3', 'C4', 'Eb4', 'C4'], ['Eb3', 'G3', 'Bb3', 'G3'], ['Bb2', 'D3', 'F3', 'D3'], ['C3', 'Eb3', 'G3', 'Eb3']]
t = 9.0
i = 0
while t < 19.0:
    ch = LOOP[(i // 16) % 4]
    MUS.add(A.pluck(ch[i % 4], 0.4, 0.45, 0.75), t, 0.32, pan=((i % 4) - 1.5) * 0.3, send=0.2)
    if i % 2 == 0:
        MUS.add(A.tick(2.4, 0.03, 0.06), t, 0.1)
    if i % 4 == 0:
        MUS.add(A.kick(0.75), t, 0.3)
    if i % 16 == 0:
        MUS.add(A.bass_note(ch[0].replace('3', '1').replace('2', '1'), bar * 0.9, 260, 0.8), t, 0.26)
    t += b / 4
    i += 1
MUS.add(A.snare_roll(1.0, 8, 30) * 0.45, 18.0, 0.22)
# 19–30 nothing changes: the beat drops out; suspended pad, a clock-like tick, a held low drone
MUS.add(A.supersaw_pad(['F2', 'C3', 'Ab3', 'Bb3'], 11.0, 0.3, 0.8, (400, 1200), 2), 19.0, 0.13, send=0.45)
MUS.add(A.bass_note('F1', 5.5, 160, 0.8), 19.0, 0.26)
MUS.add(A.bass_note('Db2', 5.5, 160, 0.8), 24.5, 0.26)
for k in range(int(11 / b)):
    MUS.add(A.tick(1.2, 0.05, 0.25), 19.0 + k * b, 0.11)
for k in range(6):
    MUS.add(A.felt_piano(['C5', 'Bb4', 'Ab4', 'G4', 'Ab4', 'G4'][k], 0.4, 2.0), 19.4 + k * 1.8, 0.3, send=0.6)
MUS.add(A.riser(2.0, 150, 4000) * 0.5, 28.0, 0.28)
# 30–41 the execution gap: the drums come back hard — driving eighths, taiko on two and four
t = 30.0
n = 0
PROG = [['C2', 'G2', 'Eb3', 'C4'], ['Ab1', 'Eb2', 'C3', 'Ab3'], ['Eb2', 'Bb2', 'G3', 'Eb4'], ['Bb1', 'F2', 'D3', 'Bb3']]
ARP = [['C4', 'G4', 'Eb4', 'G4'], ['Ab3', 'Eb4', 'C4', 'Eb4'], ['Eb4', 'Bb4', 'G4', 'Bb4'], ['Bb3', 'F4', 'D4', 'F4']]
while t < 40.9:
    ch = PROG[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 360, 0.9), t, 0.3)
    MUS.add(A.strings(ch[1:], bar, 0.3, 0.4, 2600, 50 + n), t, 0.08, send=0.45)
    for j in range(8):
        MUS.add(A.pluck(ARP[n % 4][j % 4], 0.45, 0.45, 0.7), t + j * b / 2, 0.3, pan=((j % 4) - 1.5) * 0.25, send=0.25)
    for j in range(4):
        MUS.add(A.kick(0.85), t + j * b, 0.34)
        if j % 2 == 1:
            MUS.add(A.taiko(0.7), t + j * b, 0.16)
    t += bar
    n += 1
# 41–53 consistent action: E-flat major — steady, repetitive groove that grows layer by layer
PROG2 = [['Eb2', 'Bb2', 'G3', 'Eb4'], ['C2', 'G2', 'Eb3', 'C4'], ['Ab1', 'Eb2', 'C3', 'Ab3'], ['Bb1', 'F2', 'D3', 'Bb3']]
ARP2 = [['Eb4', 'Bb4', 'G4', 'Bb4'], ['C4', 'G4', 'Eb4', 'G4'], ['Ab3', 'Eb4', 'C4', 'Eb4'], ['Bb3', 'F4', 'D4', 'F4']]
t = 41.0
n = 0
while t < 52.9:
    lv = min(1.0, (t - 41) / 11)
    ch = PROG2[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 320 + 200 * lv, 0.9), t, 0.3)
    MUS.add(A.strings(ch[1:], bar, 0.3, 0.4, 2400 + 1200 * lv, 60 + n), t, 0.07 + 0.04 * lv, send=0.45)
    for j in range(16):
        MUS.add(A.pluck(ARP2[n % 4][j % 4], 0.4 + 0.1 * lv, 0.45, 0.7), t + j * b / 4, 0.28, pan=((j % 4) - 1.5) * 0.25, send=0.25)
    for j in range(4):
        MUS.add(A.kick(0.8), t + j * b, 0.32)
        MUS.add(A.wood_click(1.4), t + j * b + b / 2, 0.12)
    t += bar
    n += 1
MUS.add(A.riser(1.8, 200, 3500) * 0.5, 51.2, 0.28)
# 53–63 results: full build — strings, taiko, the motif on top
MOT = ['G5', 'Bb5', 'Eb6', 'D6', 'Bb5', 'G5', 'F5', 'G5']
t = 53.0
n = 0
while t < 62.9:
    lv = min(1.0, (t - 53) / 9)
    ch = PROG2[n % 4]
    MUS.add(A.bass_note(ch[0], bar * 0.95, 380 + 380 * lv, 0.9), t, 0.32)
    MUS.add(A.strings(ch[1:], bar, 0.3, 0.5, 3000 + 2000 * lv, 70 + n), t, 0.1 + 0.06 * lv, send=0.5)
    for j in range(16):
        MUS.add(A.pluck(ARP2[n % 4][j % 4], 0.45 + 0.15 * lv, 0.5, 0.7), t + j * b / 4, 0.3, pan=((j % 4) - 1.5) * 0.25, send=0.3)
    for j in range(4):
        MUS.add(A.kick(0.9), t + j * b, 0.36)
        MUS.add(A.tick(1.8, 0.05, 0.12), t + j * b + b / 2, 0.12)
        if j % 2 == 1:
            MUS.add(A.taiko(0.5 + 0.4 * lv), t + j * b, 0.15)
        MUS.add(A.felt_piano(MOT[(n * 4 + j) % 8], 0.5, 1.2), t + j * b, 0.22, send=0.5)
    t += bar
    n += 1
MUS.add(A.riser(1.6, 200, 3200) * 0.5, 61.4, 0.28)
# 63–70 final realisation: a hit on the book closing, held pulse, rise into the E-flat finale
for k in range(6):
    MUS.add(A.kick(0.8), 63.0 + k * 2 * b, 0.3)
MUS.add(A.supersaw_pad(['Ab2', 'Eb3', 'C4'], 3.6, 0.1, 0.4, (800, 2600), 6), 63.0, 0.1, send=0.4)
MUS.add(A.snare_roll(1.2, 8, 32) * 0.5, 65.4, 0.25)
FIN = at('finale')
MUS.add(A.supersaw_pad(['Eb2', 'Bb2', 'G3', 'Bb3', 'Eb4', 'G4'], 3.6, 0.03, 1.8, (2800, 1000), 7), FIN, 0.2, send=0.55)
MUS.add(A.strings(['Eb3', 'G3', 'Bb3', 'Eb4'], 3.4, 0.15, 1.6, 4400, 8), FIN, 0.14, send=0.6)
MUS.add(A.bass_note('Eb1', 3.2, 320, 1.0), FIN, 0.38)
for n_, dt in (('Eb5', 0.0), ('G5', 0.25), ('Bb5', 0.5), ('Eb6', 0.9)):
    MUS.add(A.felt_piano(n_, 0.5, 2.2), FIN + 0.75 + dt, 0.4, send=0.6)

# ------------------------------------------------------------------ SOUND DESIGN
def pop(f=1200, vel=1.0):
    n = int(0.2 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt * (1 + 0.6 * np.exp(-tt / 0.01))) * np.exp(-tt / 0.045)) * vel
TRS = {'whipX': lambda: A.whoosh(0.26, 700, 5200, -0.6, 0.6) * 0.5, 'whipY': lambda: A.whoosh(0.26, 500, 4200, 0, 0) * 0.5,
       'iris': lambda: A.whoosh(0.34, 1500, 7000, 0, 0) * 0.3, 'zoom': lambda: A.reverse_swell(0.28, 600, 6000) * 0.45,
       'wipe': lambda: A.air(0.24, 0.05, 0.2)[:, 0] * 0.5, 'slide': lambda: A.whoosh(0.3, 250, 1600, 0, 0) * 0.55,
       'flash': lambda: A.boom(0.32, 1.0, 90, 50, 0.2) * 0.5, 'cut': lambda: A.tick(0.9, 0.06, 0.3) * 0.6}
for s in SH[1:]:
    tr = s['tr']
    if tr in TRS:
        SFX.add(TRS[tr](), s['t0'] - (0.1 if tr not in ('cut', 'flash') else 0), 0.3 if not s['v'] else 0.2, label=f"{tr} → {s['scene']}")
SFX.add(A.boom(0.6, 1.6, 50, 30, 0.6) * 0.6, 0.05, 0.45, label='book wall')
for k in range(12):
    SFX.add(A.paper_flick() * 0.5, at('bookWall') + 0.1 + k * 0.05, 0.12)
SFX.add(A.blip(700, 0.12), at('videoGlow') + 0.1, 0.25, label='video')
for k in range(10):
    SFX.add(A.paper_flick(), at('notesStorm') + k * 0.07, 0.15, pan=A.rng.uniform(-0.8, 0.8), label='notes' if k == 0 else None)
for k in range(6):
    SFX.add(A.wood_click(0.9), at('builder') + 0.05 + k * 0.13, 0.35, label='hammer' if k == 0 else None)
for k in range(5):
    SFX.add(A.paper_flick(), at('years') + k * 0.18, 0.25, label='years flip' if k == 0 else None)
SFX.add(A.air(0.9, 0.3, 0.5)[:, 0] * 0.3, at('emptyShelf'), 0.2, label='empty room')
SFX.add(A.boom(0.8, 2.6, 58, 32, 0.9) * 0.6, at('title'), 0.5, send=0.3, label='TITLE')
SFX.add(A.shimmer(['G6', 'C7'], 1.2, 0.05, 1.0), at('title') + 0.1, 0.06, send=0.6)
SFX.add(pop(1500, 0.6), at('tutorial') + 0.1, 0.3, label='play')
for k in range(8):
    SFX.add(A.whoosh(0.08, 1200, 3500, 0.4, -0.4) * 0.3, at('feed') + k * 0.09, 0.18, label='scrolling' if k == 0 else None)
for k in range(14):
    SFX.add(pop(1300 + (k % 4) * 150, 0.35), at('saved') + k * 0.06, 0.12, label='saved' if k == 0 else None)
SFX.add(A.pen_scratch(0.8), at('highlight') + 0.05, 0.3, label='highlighter')
for k in range(10):
    SFX.add(A.wood_click(1.6), at('planBoard') + k * 0.08, 0.15, label='pins' if k == 0 else None)
for k in range(12):
    SFX.add(A.tick(2.0, 0.03, 0.08), at('todo') + k * 0.06, 0.1, label='list scrolls' if k == 0 else None)
for k in range(10):
    SFX.add(A.boom(0.08, 0.08, 150, 100, 0.02) * 0.3, at('treadmill') + k * 0.07, 0.18, label='treadmill' if k == 0 else None)
SFX.add(A.whoosh(0.8, 3000, 400, 0, 0, shape='fall') * 0.35, at('infoVsProgress'), 0.25, label='lines diverge')
SFX.add(A.air(0.7, 0.2, 0.5)[:, 0] * 0.3, at('blueprint'), 0.2, label='dust')
SFX.add(A.bell(196, 1.2, 0.5), at('guitar') + 0.1, 0.12, label='untouched string')
for k in range(7):
    SFX.add(pop(500 + k * 120, 0.45), at('stepsKnown') + k * 0.1, 0.2, label='steps light' if k == 0 else None)
SFX.add(A.whoosh(0.9, 400, 1800, -0.6, 0.6) * 0.4, at('doors'), 0.25, label='doors pass')
SFX.add(A.air(1.0, 0.3, 0.6)[:, 0] * 0.4, at('boat'), 0.25, label='water')
SFX.add(A.boom(0.25, 0.3, 160, 80, 0.05) * 0.7, at('firstStep') + 0.6, 0.45, label='FIRST STEP')
SFX.add(A.air(0.8, 0.2, 0.5)[:, 0] * 0.4, at('gap'), 0.25, label='wind in the gap')
for k in range(8):
    SFX.add(A.wood_click(1.0 + k * 0.05), at('bridge') + 0.1 + k * 0.12, 0.3, label='bridge built' if k == 0 else None)
SFX.add(A.boom(0.4, 0.8, 90, 50, 0.1) * 0.6, at('gapDiagram') + 0.4, 0.35, label='execution')
SFX.add(A.boom(0.3, 0.6, 140, 60, 0.06) * 0.7, at('launch') + 0.25, 0.45, label='LAUNCH')
for k in range(6):
    SFX.add(pop(1700 + k * 100, 0.6), at('launch') + 0.4 + k * 0.09, 0.25, label='orders' if k == 0 else None)
SFX.add(A.rumble(0.9, 0.05, 0.3, 80) * 0.5, at('sled'), 0.3, label='sled scrape')
SFX.add(A.pen_scratch(0.9), at('whiteboard') + 0.05, 0.35, label='marker')
SFX.add(A.boom(0.3, 0.5, 120, 60, 0.06) * 0.6, at('publish') + 0.8, 0.4, label='published')
for k in range(8):
    SFX.add(A.felt_piano(['C5', 'Eb5', 'G5', 'C6'][k % 4], 0.5, 0.6), at('piano') + k * 0.11, 0.18, label='piano practice' if k == 0 else None)
SFX.add(A.air(1.1, 0.2, 0.8)[:, 0] * 0.5, at('rain'), 0.35, label='rain')
for k in range(6):
    SFX.add(A.boom(0.12, 0.15, 180, 90, 0.03) * 0.6, at('heavyBag') + 0.11 + k * 0.45, 0.35, label='bag hits' if k == 0 else None)
SFX.add(A.air(1.0, 0.3, 0.6)[:, 0] * 0.45, at('ridge'), 0.3, label='wind on the ridge')
SFX.add(A.whoosh(0.4, 3000, 600, 0, 0, shape='fall') * 0.4, at('dive') + 0.3, 0.3)
SFX.add(A.air(0.6, 0.02, 0.5)[:, 0] * 0.6, at('dive') + 0.75, 0.4, label='splash')
SFX.add(A.paper_flick(), at('apply') + 0.1, 0.3, label='pages become a chair')
for k in range(5):
    SFX.add(A.wood_click(1.1), at('apply') + 0.5 + k * 0.08, 0.3)
for k in range(18):
    SFX.add(pop(1100 + (k % 6) * 120, 0.3), at('mosaic') + k * 0.05, 0.1, label='tiles' if k == 0 else None)
for k in range(12):
    SFX.add(A.wood_click(0.8), at('bricks') + k * 0.065, 0.25, label='bricks laid' if k == 0 else None)
for k in range(3):
    SFX.add(A.bell(1568, 0.5, 0.2), at('laps') + 0.4 * k + 0.3, 0.1, label='lap' if k == 0 else None)
SFX.add(A.rumble(0.9, 0.05, 0.3, 100) * 0.4, at('wheel'), 0.2, label='wheel spins')
for k in range(10):
    SFX.add(A.blip(1200 + k * 90, 0.08), at('constellation') + k * 0.1, 0.12, label='skills connect' if k == 0 else None)
for k in range(4):
    SFX.add(A.wood_click(0.7), at('plates') + 0.2 * k + 0.1, 0.4, label='plates loaded' if k == 0 else None)
for k in range(4):
    SFX.add(A.pen_scratch(0.2), at('sketches') + 0.22 * k, 0.25, label='sketches' if k == 0 else None)
for k in range(14):
    SFX.add(A.pen_scratch(0.06), at('chain') + 0.03 + k * 0.035, 0.2, label='the chain' if k == 0 else None)
for k in range(9):
    SFX.add(A.air(0.08, 0.01, 0.06)[:, 0] * 0.4, at('footprints') + k * 0.11, 0.25, label='footsteps in snow' if k == 0 else None)
SFX.add(A.boom(0.5, 0.8, 90, 50, 0.1) * 0.5, at('twoPaths'), 0.4, label='two paths')
SFX.add(A.bell(880, 1.0, 0.4), at('cabin') + 0.2, 0.08, send=0.5, label='built')
for k in range(16):
    SFX.add(A.air(0.08, 0.01, 0.06)[:, 0] * 0.4, at('stage') + 0.3 + k * 0.03, 0.15, pan=A.rng.uniform(-0.8, 0.8), label='applause' if k == 0 else None)
SFX.add(A.boom(0.3, 0.5, 140, 70, 0.05) * 0.6, at('finishLine') + 0.3, 0.4, label='tape breaks')
SFX.add(A.shimmer(['Eb6', 'Bb6'], 1.0, 0.05, 0.8), at('gallery') + 0.1, 0.05, send=0.6, label='finished painting')
SFX.add(A.riser(0.8, 400, 3000) * 0.4, at('growthCurve'), 0.25, label='curve bends')
for k in range(7):
    SFX.add(A.wood_click(1.2 + k * 0.05), at('shelfFull') + 0.08 + k * 0.07, 0.35, label='shelf fills' if k == 0 else None)
SFX.add(A.boom(0.4, 0.9, 80, 40, 0.1) * 0.8, at('bookClose') + 0.2, 0.5, label='BOOK SHUTS')
for k in range(12):
    SFX.add(A.paper_flick() * 0.5, at('unsave') + k * 0.06, 0.15, label='saved list empties' if k == 0 else None)
for k in range(6):
    SFX.add(A.boom(0.12, 0.12, 120, 80, 0.03) * 0.35, at('walkOut') + k * 0.17, 0.2, label='steps out' if k == 0 else None)
SFX.add(A.air(0.9, 0.3, 0.5)[:, 0] * 0.4, at('summitStep'), 0.3, label='summit wind')
SFX.add(A.reverse_swell(0.6, 300, 7000) * 0.5, at('finale') - 0.6, 0.4)
SFX.add(A.boom(1.0, 3.2, 55, 30, 1.0) * 0.7, at('finale'), 0.55, send=0.35, label='KNOW MORE.')
SFX.add(A.boom(0.4, 0.8, 90, 50, 0.1) * 0.5, at('finale') + 0.75, 0.4, label='DO MORE.')
SFX.add(A.shimmer(['Eb6', 'Bb6', 'G7'], 2.2, 0.2, 1.8), at('finale') + 0.2, 0.06, send=0.6)

# ------------------------------------------------------------------ mix & master
hall = A.make_ir(3.0, 1.0, 0.5, 0.02, 7)
music = MUS.x + np.stack([fftconvolve(MUS.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.55
sfx = SFX.x + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1) * 0.4
music, sfx = A.filt(music, 'highpass', 32, 2), A.filt(sfx, 'highpass', 30, 2)
tt = np.arange(N) / SR
# arc automation (dB): quiet open, builds, a breath before clarity, swell across the entries, settle at the end
ARC = [(0, -3), (9, -2), (18.9, -1), (19.1, -5), (29.8, -4), (30.0, -1.5), (41, -2.5), (53, -2), (62.9, 0.5), (63.05, -5), (66.5, -2), (66.7, 0.5), (69, -2), (DUR, -6)]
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
