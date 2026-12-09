"""MONDAY DOESN'T CREATE MOMENTUM: cinematic score + sound design + voice (Cryothum-style standard, 9 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra and piano from the MuseScore General
SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain), rendered with FluidSynth, mixed in
numpy with our own hall reverb. D major. A night-time celesta for Sunday and a hopeful rising "plan" theme (D F# A B) that
plays every time a fresh start is made; Monday at full strength, then the week drains it (the ostinato slows, the harmony
turns minor, a violin fades into the distance on "very far away"); one flat repeated note for "exactly who you were last
Friday"; the plan theme again on Sunday night, softer and unresolved. The balloon inflates on a harp and deflates on a
falling line. From "but what actually changes your life" a steady pulse starts, and every day block that pushes the wheel
adds a layer, through the rain of the day you don't want to, until the final line lands the plan theme in full on
"momentum". The music winds down with the system.
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/monday/Monday.tsx
(the wheel's ratchet is integrated from the same angular velocity as the picture).
Mix: voice -16 LUFS (placed at +0.35 s like the video), music bed under it with ducking, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_monday.py <voice.wav> <out_dir> <public_wav>
"""
import json
import os
import subprocess
import sys
import tempfile

import mido
import numpy as np
from scipy.signal import fftconvolve

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import audiolib as A  # noqa: E402
from audiolib import SR  # noqa: E402

VO, OUT, PUB = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
A.reseed(20261212)
rng = np.random.default_rng(41)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'monday')
WD = json.load(open(os.path.join(SRC, 'words.json')))
TL = json.load(open(os.path.join(SRC, 'timeline_lines.json')))
VOFF = 0.35
ws = lambda l, w: WD[l][w][1] + VOFF  # noqa: E731
le = lambda l: TL[l][1] + VOFF  # noqa: E731
AT = le(11) + 0.95
SHUT = dict(on=0.45, down=2.1, warpEnd=4.5, lettersOff=(2.5, 3.6), swell=(4.3, 5.0), pin=(5.0, 5.55), end=6.3)
DUR = AT + SHUT['end']
N = int((DUR + 1.0) * SR)
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
T = dict(
    sunday=ws(0, 0), night=ws(0, 1), plan0=ws(0, 5),
    up=ws(1, 0), six=ws(1, 2), gym=ws(1, 3), no=ws(1, 6), scrolling=ws(1, 8), bed=ws(1, 10), this1=ws(1, 11), week=ws(1, 14),
    monday=ws(2, 0), unstoppable=ws(2, 2), tuesday=ws(2, 3), still=ws(2, 4),
    wednesday=ws(3, 0), alarm=ws(3, 2), louder=ws(3, 4), thursday=ws(3, 5), gyms=ws(3, 7), very=ws(3, 9), away=ws(3, 11),
    friday=ws(4, 1), exactly=ws(4, 3), lastFri=ws(4, 8), and4=ws(4, 9), sunday4=ws(4, 11), you4=ws(4, 13), again=ws(4, 17),
    ive=ws(5, 0), admit=ws(5, 9),
    heres=ws(6, 0), the6=ws(6, 5), calendar=ws(6, 6), resets=ws(6, 7), your6=ws(6, 8), habits=ws(6, 9), dont=ws(6, 10),
    monday7=ws(7, 0), new7=ws(7, 3), and7=ws(7, 4), runs=ws(7, 7), wednesday7=ws(7, 11),
    a8=ws(8, 0), fresh=ws(8, 1), powerful=ws(8, 4), but=ws(8, 5), carrying=ws(8, 12), nothing=ws(8, 15), new8=ws(8, 17),
    boring=ws(9, 1), thursday9=ws(9, 2), tired=ws(9, 4), friday9=ws(9, 5), the9=ws(9, 6), want=ws(9, 11),
    so=ws(10, 0), stop=ws(10, 1), start10=ws(10, 7), small=ws(10, 10), worst=ws(10, 16), and10=ws(10, 18), day10=ws(10, 23),
    monday11=ws(11, 0), start11=ws(11, 5), only=ws(11, 6), consistency=ws(11, 7), momentum=ws(11, 11),
)
print({k: round(v, 2) for k, v in T.items()})
# ---------------------------------------------------------------- the score, as MIDI
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def mn(name):
    k = name[:-1]
    return 12 * (int(name[-1]) + 1) + NOTE[k]


class Part:
    def __init__(self, program, ch=0):
        self.program, self.ch, self.notes, self.cc = program, ch, [], []

    def n(self, t, d, names, v=70):
        for nm in (names if isinstance(names, (list, tuple)) else [names]):
            self.notes.append((max(0.0, t), max(0.03, d), mn(nm), int(np.clip(v, 1, 127))))

    def expr(self, pts):
        """CC11 expression ramp through (t, value) points, 20 steps per second"""
        for (t0, v0), (t1, v1) in zip(pts[:-1], pts[1:]):
            k = max(1, int((t1 - t0) * 20))
            for i in range(k):
                u = i / k
                self.cc.append((t0 + (t1 - t0) * u, 11, int(v0 + (v1 - v0) * u)))
        self.cc.append((pts[-1][0], 11, int(pts[-1][1])))


def render(parts, name, gain=0.7):
    mid = mido.MidiFile(ticks_per_beat=480)
    for i, pt in enumerate(parts):
        tr = mido.MidiTrack()
        mid.tracks.append(tr)
        ch = i if i < 9 else i + 1
        ev = [(0.0, 0, mido.MetaMessage('set_tempo', tempo=1000000))]
        ev.append((0.0, 1, mido.Message('program_change', channel=ch, program=pt.program)))
        ev.append((0.0, 1, mido.Message('control_change', channel=ch, control=7, value=110)))
        ev.append((0.0, 1, mido.Message('control_change', channel=ch, control=11, value=100)))
        ev.append((0.0, 1, mido.Message('control_change', channel=ch, control=91, value=0)))
        ev.append((0.0, 1, mido.Message('control_change', channel=ch, control=93, value=0)))
        for (t, c, v) in pt.cc:
            ev.append((t, 2, mido.Message('control_change', channel=ch, control=c, value=int(np.clip(v, 0, 127)))))
        for (t, d, note, vel) in pt.notes:
            ev.append((t, 4, mido.Message('note_on', channel=ch, note=note, velocity=vel)))
            ev.append((t + d, 3, mido.Message('note_off', channel=ch, note=note, velocity=0)))
        ev.sort(key=lambda e: (e[0], e[1]))
        last = 0
        for t, _, msg in ev:
            tick = int(round(t * 480))
            msg.time = tick - last
            last = tick
            tr.append(msg)
    tmp = tempfile.mkdtemp()
    mp, wp = os.path.join(tmp, name + '.mid'), os.path.join(tmp, name + '.wav')
    mid.save(mp)
    subprocess.run(['fluidsynth', '-ni', '-R', '0', '-C', '0', '-g', str(gain), '-r', str(SR), '-F', wp, SF, mp], check=True, capture_output=True)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', wp, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    out = np.zeros((N, 2), np.float32)
    out[: min(N, len(x))] = x[:N]
    return out



PIANO, STR, SLOW, TREM, PIZZ, CELLO, BASS, HORN, TIMP, CHOIR, CELESTA, HARP = 0, 48, 49, 44, 45, 42, 43, 60, 47, 52, 8, 46
pno, pno_l = Part(PIANO), Part(PIANO)
vln, pad, trem, pizz, vc, cb = Part(STR), Part(SLOW), Part(TREM), Part(PIZZ), Part(CELLO), Part(BASS)
hn, timp, choir, cel, harp = Part(HORN), Part(TIMP), Part(CHOIR), Part(CELESTA), Part(HARP)


# ---------------------------------------------------------------- event times mirrored from src/monday/Monday.tsx
inOut = A.cubic_bezier(0.65, 0, 0.35, 1)
PAGE_FLIPS = [(T['monday'] - 0.25, 0.32), (T['tuesday'] - 0.2, 0.32), (T['wednesday'] - 0.2, 0.32), (T['thursday'] - 0.2, 0.32),
              (T['friday'] - 0.2, 0.32), (T['and4'] - 0.15, 0.24), (T['sunday4'] - 0.16, 0.24), (T['calendar'] - 0.05, 0.32)]
ROLLS = [T['louder'] + 0.45, T['friday'], T['you4'] + 0.02, T['habits'] + 0.01]
RINGS = [(T['monday'] + 0.05, T['monday'] + 0.95, 0.65, False), (T['tuesday'] + 0.03, T['tuesday'] + 0.62, 0.4, False), (T['alarm'] - 0.05, T['louder'] + 0.45, 1.0, True)]
DB_LAND = T['gym'] + 0.05
REPS = [(T['unstoppable'] - 0.1, 0.55, 1.0), (T['unstoppable'] + 0.5, 0.55, 1.0), (T['tuesday'] + 0.12, 0.6, 0.65)]
RECEDE = [(T['gyms'] - 0.05, T['away'] + 0.35, True), (T['you4'] - 0.05, T['again'] + 0.05, False), (T['habits'] - 0.06, T['habits'] + 0.55, True)]
TURNS = [(T['bed'] - 0.02, False), (T['exactly'] - 0.05, True), (T['you4'] + 0.12, False), (T['habits'], True)]
NPAGES, P0, P1 = 24, T['ive'] - 0.15, T['admit'] + 0.25
LAND = [P0 + (P1 - P0) * (i / NPAGES) ** 0.8 for i in range(1, NPAGES + 1)]
INFL0, INFL1, DEFL0, DEFL1 = T['monday7'] - 0.35, T['new7'] + 0.05, T['runs'] - 0.05, T['wednesday7'] + 0.45
BLOCKS = [('MON', T['powerful'] - 0.02, 0.75, 1.36), ('TUE', T['carrying'] + 0.05, 0.6, 1), ('WED', T['nothing'] + 0.05, 0.6, 1),
          ('THU', T['thursday9'] + 0.12, 0.85, 1), ('FRI', T['friday9'] + 0.12, 0.95, 1), ('SAT', T['want'] + 0.02, 1.4, 1)]
WET = (T['the9'] - 0.15, T['want'] + 0.6)
KB_HIT, KB_DROP = T['day10'], T['small'] + 0.05
HITS = [b[1] for b in BLOCKS] + [KB_HIT]
FLY0 = AT - 0.95


def sm_(t, a, b):
    u = min(1.0, max(0.0, (t - a) / (b - a)))
    return float(inOut(u))


def omega(t):
    w = 6.5 * (np.exp(-(t - HITS[0]) / 1.25) * sm_(t, HITS[0], HITS[0] + 0.06) if t >= HITS[0] else 0)
    for h in HITS[1:]:
        if t >= h:
            w += 1.05 * np.exp(-(t - h) / 9) * sm_(t, h, h + 0.08)
    return w + 4.2 * sm_(t, T['monday11'] - 0.2, T['momentum'] + 0.4)


# the wheel's angle, integrated exactly like the picture (1/240 s steps from t = 34)
TH0, TDT = 34.0, 1 / 240
TT = np.arange(TH0, AT + 1.0, TDT)
OM = np.array([omega(t + TDT / 2) for t in TT])
TH = np.concatenate([[0.0], np.cumsum(OM * TDT)])[:-1]


def up(nm, k=1):
    return nm[:-1] + str(int(nm[-1]) + k)


def chord(t0, t1, root, notes, v=50, horn=False, cello=True):
    pad.n(t0, t1 - t0 + 0.08, notes, v)
    cb.n(t0, t1 - t0, root, v + 8)
    if cello:
        vc.n(t0, t1 - t0, up(root), v)
    if horn:
        hn.n(t0, t1 - t0, notes[1:3], v - 4)


def plan_theme(part, t0, step, names, v, last=0.9):
    for i, nm in enumerate(names):
        part.n(t0 + i * step, step + (last if i == len(names) - 1 else 0.08), nm, v)


# S1 (0 - 2.3): Sunday night: a low pedal, a Dmaj9 haze, the night's celesta; the plan theme rises on "the plan"
cb.n(0.0, 2.35, 'D1', 40)
pad.n(0.05, 2.3, ['D3', 'A3', 'E4', 'F#4'], 38)
pad.expr([(0, 56), (1.6, 80), (2.3, 70)])
for tt, nm in [(0.3, 'A6'), (0.75, 'F#6'), (1.2, 'E6'), (1.55, 'D6')]:
    cel.n(tt, 1.0, nm, 26)
plan_theme(pno, T['plan0'] - 0.3, 0.17, ['D5', 'F#5', 'A5', 'B5'], 44, 0.5)

# S2 (2.3 - 6.6): the plan, one item at a time (a pizzicato tap on each), D - G - Bm - A, a crescendo into Monday
L2 = [(2.3, 'D2', ['D3', 'F#3', 'A3']), (T['gym'] - 0.05, 'G1', ['G2', 'B2', 'D3', 'G3']), (T['no'] - 0.05, 'B1', ['B2', 'D3', 'F#3']),
      (T['bed'] - 0.05, 'G1', ['G2', 'B2', 'D3', 'G3']), (T['this1'] - 0.05, 'A1', ['A2', 'E3', 'A3', 'C#4'])]
for i, (tt, root, ch) in enumerate(L2):
    t1 = L2[i + 1][0] if i + 1 < len(L2) else T['monday'] - 0.02
    chord(tt, t1, root, ch, 44 + 3 * i, horn=i == len(L2) - 1)
for tt, nm in zip([T['up'], T['six'], T['gym'], T['no'], T['scrolling'], T['bed']], ['D4', 'F#4', 'A4', 'B4', 'A4', 'F#4']):
    pizz.n(tt, 0.2, [nm, up(nm)], 58)
t, i = 2.35, 0
while t < T['monday'] - 0.3:
    pno.n(t, 0.35, ['D4', 'A4', 'F#4', 'A4'][i % 4] if t < T['gym'] else (['G4', 'D5', 'B4', 'D5'] if t < T['no'] else ['F#4', 'D5', 'B4', 'D5'] if t < T['bed'] else ['G4', 'D5', 'B4', 'D5'] if t < T['this1'] else ['A4', 'E5', 'C#5', 'E5'])[i % 4], 34 + int(10 * (t - 2.35) / 4))
    t += 0.3
    i += 1
for k in range(12):
    timp.n(T['monday'] - 0.6 + k * 0.05, 0.08, 'A1', 30 + 5 * k)
pad.expr([(2.3, 64), (T['this1'], 92), (T['monday'] - 0.05, 112)])

# S3 (6.6 - 9.9): Monday, unstoppable: tutti D major, the plan theme in full, a driving ostinato; Tuesday thinner
chord(T['monday'] - 0.02, T['unstoppable'] + 0.5, 'D2', ['D3', 'A3', 'D4', 'F#4'], 66, horn=True)
chord(T['unstoppable'] + 0.5, T['tuesday'] - 0.02, 'G1', ['G2', 'D3', 'G3', 'B3'], 62, horn=True)
chord(T['tuesday'] - 0.02, T['still'] - 0.02, 'F#1', ['F#2', 'D3', 'A3'], 52)
chord(T['still'] - 0.02, 9.95, 'G1', ['G2', 'B2', 'D3'], 46)
choir.n(T['monday'] - 0.02, T['tuesday'] - T['monday'], ['D4', 'F#4', 'A4'], 50)
plan_theme(vln, T['monday'], 0.3, ['D5', 'F#5', 'A5', 'B5', 'A5'], 70, 0.6)
timp.n(T['monday'], 1.2, 'D2', 92)
for i, nm in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6']):
    harp.n(T['monday'] - 0.06 + i * 0.035, 1.6, nm, 54)
t, i = T['monday'], 0
while t < 9.95:
    vc.n(t, 0.14, ['D3', 'D3', 'A3', 'D3'][i % 4] if t < T['unstoppable'] + 0.5 else ['G2', 'G2', 'D3', 'G2'][i % 4] if t < T['tuesday'] else ['F#2', 'F#2', 'D3', 'F#2'][i % 4] if t < T['still'] else ['G2', 'G2', 'D3', 'G2'][i % 4], 60 - int(14 * max(0, t - T['tuesday']) / 1.3))
    t += 0.3
    i += 1
for p_ in (pad, hn, choir, vln):
    p_.expr([(T['monday'] - 0.05, 120), (T['tuesday'], 100), (9.9, 76)])

# S4 (9.9 - 16.4): Wednesday, Thursday: the week drains it. The ostinato slows, the harmony turns minor; far away
L4 = [(9.95, 'B1', ['B2', 'D3', 'F#3']), (T['alarm'] - 0.05, 'G1', ['G2', 'B2', 'E3']), (T['louder'], 'E1', ['E2', 'D3', 'G3', 'B3']),
      (T['thursday'] - 0.05, 'A1', ['A2', 'B2', 'D3', 'F#3']), (T['gyms'] - 0.05, 'G1', ['G2', 'A#2', 'D3', 'G3']), (T['away'] - 0.05, 'D2', ['D3', 'F#3', 'A3'])]
for i, (tt, root, ch) in enumerate(L4):
    t1 = L4[i + 1][0] if i + 1 < len(L4) else 16.45
    chord(tt, t1, root, ch, 50 - 2 * i)
t, step, i = 9.95, 0.3, 0
while t < 16.0:
    vc.n(t, 0.14, ['B2', 'B2', 'F#3', 'B2'][i % 4] if t < T['alarm'] else ['G2', 'G2', 'E3', 'G2'][i % 4] if t < T['thursday'] else ['A2', 'A2', 'D3', 'A2'][i % 4] if t < T['gyms'] else ['G2', 'G2', 'D3', 'G2'][i % 4], 50 - int(18 * (t - 9.95) / 6))
    step = 0.3 + 0.32 * (t - 9.95) / 6
    t += step
    i += 1
vln.n(T['very'], 16.3 - T['very'], 'A5', 50)
vln.expr([(T['very'], 80), (T['away'], 60), (16.3, 0)])
for k, nm in enumerate(['F#6', 'E6', 'D6']):
    cel.n(T['away'] + 0.05 + 0.32 * k, 1.0, nm, 30 - 4 * k)
pad.expr([(9.95, 84), (T['louder'], 90), (T['gyms'], 70), (16.4, 52)])

# S5 (16.4 - 22.75): Friday: one flat repeated note; Sunday night again; the plan theme, softer, left unresolved
chord(16.45, T['and4'] - 0.05, 'B1', ['B2', 'D3', 'F#3'], 40)
t = T['friday'] - 0.05
while t < T['and4'] - 0.2:
    pno.n(t, 0.4, 'F#4', 38)
    t += 0.6
pno_l.n(T['lastFri'] + 0.02, 1.4, ['B1', 'B2'], 44)
cb.n(T['and4'] - 0.05, 22.8 - T['and4'], 'D1', 38)
pad.n(T['and4'] - 0.05, T['again'] - T['and4'], ['D3', 'A3', 'E4', 'F#4'], 38)
for tt, nm in [(T['sunday4'], 'A6'), (T['sunday4'] + 0.45, 'F#6'), (T['sunday4'] + 0.9, 'E6')]:
    cel.n(tt, 1.0, nm, 26)
plan_theme(pno, T['you4'] - 0.05, 0.2, ['D5', 'F#5', 'A5'], 40, 0.0)
pno.n(T['again'] + 0.05, 1.3, 'G5', 36)
pad.n(T['again'], 22.85 - T['again'], ['G2', 'B2', 'E3'], 36)

# S6 (22.75 - 26.4): "I've done this more times than I'd like to admit": wry and light, a pizzicato walk in G
WALK = ['G3', 'B3', 'D4', 'B3', 'C4', 'A3', 'F#3', 'A3']
t, i = 22.85, 0
while t < 26.25:
    pizz.n(t, 0.18, WALK[i % 8], 46)
    t += 0.27
    i += 1
chord(22.8, 24.6, 'G1', ['G2', 'D3', 'B3'], 40)
chord(24.6, 26.4, 'E1', ['E2', 'B2', 'G3'], 40)
pizz.n(T['admit'] + 0.05, 0.25, 'D5', 50)
pizz.n(T['admit'] + 0.2, 0.3, 'G4', 46)

# S7 (26.4 - 31.2): "here's what I worked out": near silence. The calendar resets (bright); your habits don't (a low B)
vc.n(26.5, 1.8, 'D2', 36)
pno.n(T['heres'], 1.4, 'A4', 36)
pno.n(T['heres'] + 0.7, 1.4, 'D4', 32)
for i, nm in enumerate(['D5', 'F#5', 'A5', 'D6']):
    harp.n(T['calendar'] - 0.05 + i * 0.05, 1.4, nm, 42)
pad.n(T['calendar'] - 0.05, T['your6'] - T['calendar'] + 0.05, ['D3', 'F#3', 'A3', 'D4'], 44)
pad.n(T['your6'], T['dont'] - T['your6'], ['F#2', 'B2', 'D3'], 40)
cb.n(T['dont'], 31.15 - T['dont'], 'B0', 60)
pno_l.n(T['dont'], 2.0, ['B0', 'B1'], 62)
timp.n(T['dont'], 1.4, 'B1', 74)
pad.n(T['dont'], 31.15 - T['dont'], ['B2', 'D3', 'F#3'], 46)

# S8 (31.2 - 35.2): the balloon: "Monday just feels new" (a harp climbs as it fills); "runs out by Wednesday" (it falls)
chord(31.2, T['and7'], 'D2', ['D3', 'A3', 'C#4', 'F#4'], 44, cello=False)
for k in range(10):
    harp.n(INFL0 + k * (INFL1 - INFL0) / 10, 1.0, ['D5', 'F#5', 'A5', 'C#6', 'D6', 'E6', 'F#6', 'A6', 'C#7', 'D7'][k], 40 + k)
cel.n(T['new7'] + 0.1, 1.2, ['A6', 'D7'], 36)
for k, nm in enumerate(['D6', 'C#6', 'B5', 'A5', 'F#5', 'E5', 'D5', 'B4']):
    vln.n(DEFL0 + k * (DEFL1 - DEFL0) / 8, (DEFL1 - DEFL0) / 8 + 0.05, nm, 50 - 2 * k)
chord(T['and7'], T['wednesday7'], 'B1', ['B2', 'D3', 'F#3'], 42)
chord(T['wednesday7'], 35.3, 'E1', ['E2', 'G2', 'B2'], 38)

# S9 (35.2 - 44.7): "a fresh start feels powerful": a build, a full hit as Monday's block hits the wheel, a quick decay;
# then the pulse starts and every day that pushes adds a layer
MON_HIT = BLOCKS[0][1]
chord(35.3, 36.3, 'E1', ['E2', 'B2', 'G3'], 46)
chord(36.3, MON_HIT, 'A1', ['A2', 'E3', 'A3', 'C#4'], 54, horn=True)
for k in range(14):
    timp.n(MON_HIT - 0.72 + k * 0.05, 0.08, 'A1', 32 + 5 * k)
chord(MON_HIT, T['but'] - 0.05, 'D2', ['D3', 'A3', 'D4', 'F#4'], 72, horn=True)
choir.n(MON_HIT, T['but'] - MON_HIT, ['D4', 'F#4', 'A4'], 56)
plan_theme(vln, MON_HIT, 0.22, ['D5', 'F#5', 'A5', 'B5'], 66, 0.4)
timp.n(MON_HIT, 1.0, 'D2', 96)
for p_ in (pad, hn, choir, vln):
    p_.expr([(35.3, 70), (MON_HIT - 0.05, 104), (MON_HIT + 0.1, 124), (T['but'] - 0.1, 70), (T['but'] + 0.3, 56)])
PULSE0 = 39.0
L9 = [(T['but'] - 0.05, 'B1', ['B2', 'D3', 'F#3']), (40.0, 'G1', ['G2', 'B2', 'D3']), (BLOCKS[1][1], 'F#1', ['F#2', 'A2', 'D3']),
      (BLOCKS[2][1], 'A1', ['A2', 'C#3', 'E3']), (T['new8'], 'D2', ['D3', 'F#3', 'A3'])]
for i, (tt, root, ch) in enumerate(L9):
    t1 = L9[i + 1][0] if i + 1 < len(L9) else 45.0
    chord(tt, t1, root, ch, 44 + 2 * i, cello=False)
for tt, nm, d in [(39.0, 'F#4', 2.9), (BLOCKS[1][1], 'A4', 1.3), (BLOCKS[2][1], 'B4', 0.95), (T['new8'], 'A4', 0.8)]:
    vln.n(tt, d, nm, 52)

# the pulse (100 bpm: a beat every 0.6 s), the root following the harmony, layers arriving with each block
HARM = [(PULSE0, 'B'), (40.0, 'G'), (BLOCKS[1][1], 'F#'), (BLOCKS[2][1], 'A'), (T['new8'], 'D'), (44.75, 'B'), (BLOCKS[3][1], 'G'),
        (47.4, 'D'), (BLOCKS[4][1], 'E'), (T['the9'], 'E'), (BLOCKS[5][1], 'A'), (51.0, 'G'), (T['start10'], 'E'), (T['small'], 'C'),
        (T['worst'], 'E'), (KB_HIT, 'A'), (T['monday11'], 'D')]


def root_at(t):
    r = HARM[0][1]
    for tt, nm in HARM:
        if t >= tt:
            r = nm
    return r


t, k = PULSE0, 0
while t < T['monday11'] - 0.05:
    r = root_at(t)
    v = 44 + int(16 * (t - PULSE0) / (T['monday11'] - PULSE0))
    vc.n(t, 0.22, r + '2', v)
    if t >= BLOCKS[1][1]:  # TUE: pizzicato off-beats
        pizz.n(t + 0.3, 0.15, r + '3', v - 6)
    if t >= BLOCKS[2][1]:  # WED: a piano pulse
        pno_l.n(t, 0.25, r + '3', v - 10)
    if t >= BLOCKS[4][1] and k % 2 == 0:  # FRI: a soft timpani on the bar
        timp.n(t, 0.3, (r + '2') if r in ('D', 'E', 'F#', 'G') else (r + '1'), 36 + int(8 * (t - BLOCKS[4][1]) / 9))
    t += 0.6
    k += 1

# S10 (44.7 - 51.0): the boring Thursday, the tired Friday, the day you don't want to (rain: E minor), the push on "want"
L10 = [(44.75, 'B1', ['B2', 'D3', 'F#3']), (BLOCKS[3][1], 'G1', ['G2', 'B2', 'D3']), (47.4, 'D2', ['D3', 'F#3', 'A3']),
       (BLOCKS[4][1], 'E1', ['E2', 'B2', 'G3']), (T['the9'], 'E1', ['E2', 'G2', 'B2', 'D3']), (BLOCKS[5][1], 'A1', ['A2', 'E3', 'A3', 'C#4'])]
for i, (tt, root, ch) in enumerate(L10):
    t1 = L10[i + 1][0] if i + 1 < len(L10) else 51.0
    chord(tt, t1, root, ch, 46 + 2 * i, horn=tt >= BLOCKS[3][1], cello=False)
for tt, nm, d in [(45.1, 'F#4', 1.1), (BLOCKS[3][1], 'G4', 1.2), (47.45, 'A4', 0.55), (BLOCKS[4][1], 'B4', 0.8), (T['the9'], 'G4', 1.5), (BLOCKS[5][1], 'A4', 0.6)]:
    vln.n(tt, d, nm, 54)
choir.n(BLOCKS[5][1], 51.0 - BLOCKS[5][1], ['A3', 'C#4', 'E4'], 46)
pad.expr([(44.75, 70), (T['the9'], 78), (BLOCKS[5][1] + 0.1, 100), (51.0, 80)])

# S11 (51.0 - 57.5): "so stop waiting for the next fresh start": pulled back, the pulse keeps going; small, worst; the push
chord(51.0, T['start10'], 'G1', ['G2', 'B2', 'D3'], 46)
vln.n(51.05, T['stop'] - 51.05 + 0.1, 'D5', 44)
vln.expr([(51.05, 70), (T['stop'], 70), (T['stop'] + 0.4, 0)])
chord(T['start10'], T['small'], 'E1', ['E2', 'G2', 'B2'], 44)
chord(T['small'], T['worst'], 'C2', ['C3', 'E3', 'G3'], 44)
cel.n(T['small'] + 0.05, 0.8, 'E6', 34)
chord(T['worst'], KB_HIT, 'E1', ['E2', 'G2', 'B2', 'D3'], 46)
for tt, nm in [(T['start10'] + 0.1, 'B4'), (T['small'], 'E5'), (T['worst'], 'D5'), (T['and10'], 'E5'), (T['and10'] + 0.3, 'F#5')]:
    pno.n(tt, 0.7, nm, 40)
for k in range(12):
    timp.n(KB_HIT - 0.6 + k * 0.05, 0.08, 'A1', 32 + 5 * k)
chord(KB_HIT, T['monday11'] - 0.02, 'A1', ['A2', 'E3', 'A3', 'C#4'], 56, horn=True)
pad.expr([(51.0, 70), (T['stop'] + 0.3, 60), (T['and10'], 72), (KB_HIT + 0.1, 100)])

# S12 (57.9 - end): Monday can give you a start (D, G); only consistency (Bm, A) can give you momentum (D, everything)
MOM = T['momentum'] - 0.03
L12 = [(T['monday11'] - 0.02, 'D2', ['D3', 'A3', 'D4', 'F#4']), (T['start11'] - 0.05, 'G1', ['G2', 'D3', 'G3', 'B3']), (T['only'] - 0.05, 'B1', ['B2', 'F#3', 'B3', 'D4']),
       (T['consistency'] + 0.3, 'A1', ['A2', 'E3', 'A3', 'C#4', 'E4']), (MOM, 'D2', ['D3', 'A3', 'D4', 'F#4', 'A4', 'D5'])]
for i, (tt, root, ch) in enumerate(L12):
    t1 = L12[i + 1][0] if i + 1 < len(L12) else AT + 4.6
    last = i == len(L12) - 1
    chord(tt, t1, root, ch, 58 + 3 * i + (8 if last else 0), horn=True)
    choir.n(tt, t1 - tt, ch[2:5], 44 + 3 * i + (10 if last else 0))
t = T['monday11']
while t < MOM - 0.1:  # the pulse, now in eighths
    pizz.n(t, 0.12, root_at(t) + '3', 60)
    vc.n(t, 0.14, root_at(t) + '2', 62)
    t += 0.3
for tt, nm, d in [(T['monday11'], 'D5', 0.55), (T['monday11'] + 0.6, 'F#5', 0.6), (T['start11'], 'B5', 0.6), (T['only'], 'B5', 0.35), (T['consistency'], 'A5', 0.9), (ws(11, 9), 'C#6', 0.4)]:
    vln.n(tt, d, nm, 64)
plan_theme(vln, MOM, 0.24, ['D5', 'F#5', 'A5', 'B5', 'A5'], 76, 3.4)
plan_theme(hn, MOM, 0.24, ['D4', 'F#4', 'A4', 'B4', 'A4'], 64, 3.4)
for k in range(16):
    timp.n(MOM - 0.8 + k * 0.05, 0.08, 'A1', 34 + 4 * k)
timp.n(MOM, 2.0, 'D2', 100)
for i, nm in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6', 'F#6']):
    harp.n(MOM - 0.25 + i * 0.04, 2.4, nm, 58)
pno.n(MOM, 3.0, ['D2', 'A2', 'D3', 'F#3'], 56)
cel.n(MOM + 0.4, 1.4, ['A6', 'D7'], 36)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(T['monday11'], 96), (MOM - 0.1, 112), (MOM + 0.1, 124), (AT + SHUT['down'], 96), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for tt, nm in [(AT + 0.3, 'F#6'), (AT + 1.15, 'D6'), (AT + 2.25, 'A5'), (AT + 3.7, 'F#5')]:
    pno.n(tt, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'D7', 30)
print('rendering orchestra stems...')
S = {
    'piano': render([pno, pno_l], 'piano', 0.75),
    'strings': render([vln, pad, trem, pizz, vc, cb], 'strings', 0.6),
    'brass': render([hn, choir], 'brass', 0.55),
    'perc': render([timp, cel, harp], 'perc', 0.6),
}


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2), np.float32)
        self.send = np.zeros((N, 2), np.float32)

    def add(self, sig, t, g=1.0, pan=0.0, send=0.0):
        i = int(round(t * SR))
        if i >= N or g == 0 or i < 0:
            return
        sig = np.asarray(sig, np.float32)
        if sig.ndim == 1:
            sig = np.stack([sig * np.cos((pan + 1) * np.pi / 4), sig * np.sin((pan + 1) * np.pi / 4)], axis=1) * np.sqrt(2)
        sig = sig[: N - i] * g
        self.x[i:i + len(sig)] += sig
        self.send[i:i + len(sig)] += sig * send


SFX = Bus()


def clink(f0, dur=0.9, tau=0.3):
    tt = np.arange(int(dur * SR)) / SR
    parts = [(1.0, 1.0), (2.32, 0.55), (4.25, 0.3), (6.7, 0.12)]
    y = sum(a * np.sin(2 * np.pi * f0 * m * tt + m) * np.exp(-tt / (tau / (1 + 0.5 * m))) for m, a in parts if f0 * m < 16000)
    return y * np.minimum(1, tt / 0.0015)


def pop(f=900):
    tt = np.arange(int(0.14 * SR)) / SR
    fr = f * (1 + 1.2 * np.exp(-tt / 0.012))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt / 0.035) * np.minimum(1, tt / 0.001)


def noise(dur, lo, hi, a=0.005, r=0.1):
    n = int(dur * SR)
    return A.filt(rng.standard_normal(n), 'bandpass', [lo, hi]) * A.env_adsr(n, a, r)


def clack(g=0.06, t=0.0):  # a stage light switching on
    SFX.add(A.wood_click(0.55), t, g * 0.8, send=0.3)
    SFX.add(noise(0.09, 1500, 6000, 0.001, 0.07), t, g * 0.5, send=0.2)
    SFX.add(A.boom(0.35, 0.6, 90, 50, 0.15), t, g * 0.7)


def shutter(t, g=0.05, pan=0.0):
    SFX.add(noise(0.035, 2500, 9000, 0.0005, 0.03), t, g, pan=pan)
    SFX.add(noise(0.05, 1800, 7000, 0.0005, 0.04), t + 0.055, g * 0.8, pan=pan)


def coin(t, g=0.04, pan=0.0, k=0):
    SFX.add(clink(2050 + 120 * (k % 5)), t, g, pan=pan, send=0.35)
    SFX.add(A.tick(1.7, 0.03, 0.4), t, g * 0.6, pan=pan)


def liquid(t, dur, up=True, g=0.03):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = np.linspace(400, 1400, n) if up else np.linspace(1300, 300, n)
    bub = np.zeros(n)
    for _ in range(int(dur * 22)):
        i = rng.integers(0, max(1, n - 2000))
        fr = f[i] * (0.8 + 0.5 * rng.random())
        m = np.arange(min(1800, n - i)) / SR
        bub[i:i + len(m)] += np.sin(2 * np.pi * fr * m * (1 + 2 * m)) * np.exp(-m / 0.018) * 0.5
    SFX.add(bub * A.env_adsr(n, 0.05, 0.2) + noise(dur, 300, 2500, 0.1, 0.25) * 0.25, t, g, send=0.3)


def whoosh(t0, t1, g=0.05, f0=250, f1=2200, pan0=-0.4, pan1=0.4):
    SFX.add(A.whoosh(t1 - t0 + 0.2, f0, f1, pan0, pan1) * 0.3, t0 - 0.08, g, send=0.25)


def ticks(t0, t1, rate0=26, rate1=6, g=0.02, pitch=2.2):
    t = t0
    while t < t1:
        u = (t - t0) / (t1 - t0)
        SFX.add(A.tick(pitch, 0.02, 0.15), t, g * (1 - 0.4 * u), pan=0.1)
        t += 1 / (rate0 + (rate1 - rate0) * u)


def creak(dur):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = 140 + 60 * np.sin(2 * np.pi * 1.3 * tt)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.96).astype(np.float32)
    return A.filt(pulses * rng.standard_normal(n) * 0.8, 'bandpass', [500, 2500]) * A.env_adsr(n, 0.1, 0.2)


def power_down(dur=0.8, f0=880, k=2.2):
    tt = np.arange(int(dur * SR)) / SR
    f = f0 * np.exp(-tt * k)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (dur * 0.45)) * np.minimum(1, tt / 0.005)



def hum(dur, f=110, g=1.0):  # a soft electrical hum
    tt = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * tt) * 0.6 + np.sin(2 * np.pi * 2 * f * tt) * 0.25 + np.sin(2 * np.pi * 3 * f * tt) * 0.1
    return y * A.env_adsr(len(tt), 0.08, 0.3) * g


def thud(t, g=0.04, f=120):
    SFX.add(A.boom(0.4, 0.5, f, f * 0.55, 0.12), t, g)
    SFX.add(A.wood_click(0.45), t, g * 0.35)


def zap(f0=2400, dur=0.18):  # a laser switching on
    tt = np.arange(int(dur * SR)) / SR
    f = f0 * np.exp(-tt * 9) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / (dur * 0.4)) * np.minimum(1, tt / 0.002)


def servo(dur, f0=180, f1=420):
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.3
    return A.filt(y, 'bandpass', [200, 2400]) * A.env_adsr(n, 0.04, 0.08)


def popper(t, pan, g=0.05):  # a party popper: a bang, a thump, paper
    SFX.add(noise(0.12, 600, 7000, 0.0005, 0.09), t, g, pan=pan, send=0.3)
    SFX.add(A.boom(0.4, 0.4, 140, 60, 0.1), t, g * 0.8, pan=pan)
    for k in range(10):
        SFX.add(A.paper_flick(), t + 0.15 + 0.12 * k + 0.05 * rng.random(), g * 0.12 * (1 - k / 12), pan=pan * 0.5 + 0.3 * (rng.random() - 0.5))


def firework(t_burst, pan, g=0.04):
    n = int(0.35 * SR)  # the launch whistle
    tt = np.arange(n) / SR
    f = 900 + 2200 * (tt / 0.35)
    SFX.add(np.sin(2 * np.pi * np.cumsum(f) / SR) * A.env_adsr(n, 0.05, 0.05) * 0.25, t_burst - 0.35, g * 0.6, pan=pan)
    SFX.add(A.boom(0.7, 1.4, 90, 40, 0.5), t_burst, g * 1.2, pan=pan, send=0.5)
    for k in range(26):  # crackle
        SFX.add(A.tick(2.2 + 0.4 * rng.random(), 0.01, 0.05), t_burst + 0.15 + rng.random() * 1.1, g * 0.12, pan=pan + 0.4 * (rng.random() - 0.5), send=0.4)


# ---------------------------------------------------------------- Monday-specific sound sources
def beep(f=3150, dur=0.085):
    tt = np.arange(int(dur * SR)) / SR
    y = np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * tt) * 0.5
    return A.filt(y, 'lowpass', 5200) * A.env_adsr(len(tt), 0.003, 0.012)


def alarm(t0, t1, amp, shake):
    t, k = t0, 0
    while t < t1:
        for j in range(4):
            tb = t + j * 0.14
            if tb < t1:
                SFX.add(beep(3150 + (40 if shake else 0)), tb, 0.021 * amp, pan=-0.35, send=0.15)
        t += 0.9
        k += 1
    if shake:  # the clock rattles on the floor
        n = int((t1 - t0) * SR)
        tt = np.arange(n) / SR
        rat = A.filt(rng.standard_normal(n), 'bandpass', [900, 4000]) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 26 * tt)))
        SFX.add(rat * A.env_adsr(n, 0.15, 0.1), t0, 0.012, pan=-0.35)


def digit_roll(t_end):
    for k in range(4):
        SFX.add(A.tick(2.4 - 0.15 * k, 0.012, 0.1), t_end - 0.28 + k * 0.07, 0.008, pan=-0.35)
    SFX.add(A.wood_click(1.7), t_end, 0.01, pan=-0.35)


def metal(t, g=0.04, f=390, pan=0.0):  # iron plates meeting a hard floor
    SFX.add(clink(f, 1.1, 0.35), t, g * 0.55, pan=pan, send=0.35)
    SFX.add(clink(f * 1.52, 0.8, 0.22), t + 0.004, g * 0.3, pan=pan, send=0.3)
    SFX.add(A.boom(0.45, 0.45, 110, 55, 0.12), t, g, pan=pan)


def scrape(t0, t1, g=0.02, lo=200, hi=1400, pan=0.0, fade_out=False):
    n = int((t1 - t0) * SR)
    y = A.filt(rng.standard_normal(n), 'bandpass', [lo, hi]) * (0.7 + 0.3 * np.sin(np.arange(n) / SR * 2 * np.pi * 11))
    e = A.env_adsr(n, 0.06, 0.12)
    if fade_out:
        e = e * np.linspace(1, 0.1, n) ** 1.5
    SFX.add(y * e, t0, g, pan=pan)


def flip(t, g=0.02, pan=0.0):  # a calendar page turning over the binding
    SFX.add(A.paper_flick(), t, g, pan=pan, send=0.2)
    SFX.add(noise(0.18, 1200, 7000, 0.02, 0.12), t + 0.03, g * 0.35, pan=pan)


def ping(t, g=0.008, pan=0.3):
    SFX.add(A.bell('E6', 0.5, 0.15), t, g, pan=pan, send=0.3)
    SFX.add(A.bell('B6', 0.6, 0.18), t + 0.09, g, pan=pan, send=0.3)


def inflate(t0, t1, g=0.02):
    n = int((t1 - t0) * SR)
    tt = np.arange(n) / SR
    y = A.filt(rng.standard_normal(n), 'bandpass', [900, 3800])
    puff = 0.55 + 0.45 * np.abs(np.sin(np.pi * tt / ((t1 - t0) / 3)))  # three breaths
    SFX.add(y * puff * A.env_adsr(n, 0.08, 0.1), t0, g, pan=-0.1)


def squeak(t, g=0.008):  # the rubber going tight
    tt = np.arange(int(0.22 * SR)) / SR
    f = 950 + 380 * tt / tt[-1] + 30 * np.sin(2 * np.pi * 34 * tt)
    SFX.add(np.sin(2 * np.pi * np.cumsum(f) / SR) * A.env_adsr(len(tt), 0.02, 0.08), t, g, pan=-0.1)


def deflate(t0, t1, g=0.016):  # a slow, flapping leak
    n = int((t1 - t0) * SR)
    tt = np.arange(n) / SR
    u = tt / tt[-1]
    f = 620 * (1 - u) ** 1.4 + 120
    flap = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * np.cumsum(28 + 14 * (1 - u)) / SR))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * flap
    y = A.filt(y, 'lowpass', 1800) * 0.5 + A.filt(rng.standard_normal(n), 'bandpass', [500, 2600]) * 0.25
    SFX.add(y * A.env_adsr(n, 0.04, 0.25) * (1 - 0.5 * u), t0, g, pan=-0.1)


def rain(t0, t1, g=0.012, pan=-0.3):
    n = int((t1 - t0) * SR)
    y = A.filt(rng.standard_normal(n), 'bandpass', [1800, 9000]) * 0.35
    for _ in range(int((t1 - t0) * 60)):
        i = int(rng.integers(0, max(1, n - 800)))
        m = np.arange(700) / SR
        y[i:i + 700] += np.sin(2 * np.pi * (2400 + 2600 * rng.random()) * m) * np.exp(-m / 0.004) * 0.5
    SFX.add(y * A.env_adsr(n, 0.3, 0.35), t0, g, pan=pan, send=0.2)


def whir(t0, t1):  # the wheel: a soft whir whose pitch and level follow its speed
    n = int((t1 - t0) * SR)
    tt = t0 + np.arange(n) / SR
    om = np.interp(tt, TT, OM)
    ph = np.cumsum(2 * np.pi * (48 + 9 * om) / SR)
    y = np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.25 + A.filt(rng.standard_normal(n), 'bandpass', [300, 1600]) * 0.25
    lvl = np.clip(om / 10, 0, 1) ** 0.8
    return y * lvl


# camera glides: soft air on every big move
for a, b_, g_ in [(1.5, 3.0, 0.016), (22.55, 23.7, 0.05), (26.1, 27.5, 0.045), (31.05, 32.2, 0.05), (34.9, 36.2, 0.05), (61.6, 62.9, 0.03)]:
    whoosh(a, b_, g_, pan0=-0.5, pan1=0.5)

# Sunday night: a quiet room; the spotlights clack on as the plan arrives
SFX.add(noise(2.2, 80, 400, 0.6, 0.6), 0.0, 0.006)
clack(0.03, 0.1)
for tt, pan in [(T['up'] - 0.05, -0.35), (T['gym'] - 0.05, 0.0), (T['no'] - 0.05, 0.35)]:
    clack(0.035, tt)
    SFX.add(A.boom(0.25, 0.4, 160, 90, 0.1), tt, 0.01, pan=pan)
whoosh(T['gym'] - 0.22, DB_LAND, 0.012, 1600, 300, 0.0, 0.0)
metal(DB_LAND, 0.045)
for t0, d, s in REPS:  # each rep: up (air), down (a clank)
    whoosh(t0, t0 + d * 0.5, 0.006 * s, 300, 900, 0.0, 0.0)
    metal(t0 + d, 0.022 * s, 420)
SFX.add(A.bell('A6', 0.9, 0.3), T['unstoppable'] + 0.25, 0.006, send=0.4)

# the calendar pages
for t1, d in PAGE_FLIPS:
    flip(t1 - d + 0.05, 0.02 if d > 0.3 else 0.014)
flip(T['calendar'] - 0.3, 0.026)

# the alarm, and the snooze; the digits roll
for t0, t1, amp, shake in RINGS:
    alarm(t0, t1, amp, shake)
SFX.add(A.wood_click(1.2), T['louder'] + 0.45, 0.02, pan=-0.35)
for tr in ROLLS:
    digit_roll(tr)

# the phone turns away, comes back with a ping (Friday; and the habit that doesn't reset)
for t0, front in TURNS:
    whoosh(t0, t0 + 0.34, 0.008, 600, 1500, 0.35, 0.35)
    SFX.add(A.wood_click(1.4), t0 + 0.34, 0.012, pan=0.35)
    if front:
        ping(t0 + 0.4, 0.007)

# the dumbbell slides away into the distance, and back
for t0, t1, away in RECEDE:
    scrape(t0, t1, 0.018, 150, 900, 0.0, fade_out=away)
    if not away:
        metal(t1, 0.02, 400)

# last Friday's page locks into place
SFX.add(clink(2600, 0.6, 0.18), T['lastFri'], 0.014, send=0.4)
SFX.add(A.wood_click(1.6), T['lastFri'], 0.014)

# the pile of torn-off Mondays
for i, tl in enumerate(LAND):
    SFX.add(A.paper_flick(), tl, 0.012 + 0.004 * (i % 3), pan=0.3 + 0.2 * (rng.random() - 0.5), send=0.25)
    if i % 4 == 0:
        SFX.add(noise(0.4, 1000, 5000, 0.15, 0.2), tl - 0.4, 0.004, pan=0.3)
clack(0.03, P0 - 0.5)

# the balloon
clack(0.03, T['monday7'] - 0.45)
inflate(INFL0, INFL1, 0.016)
squeak(T['new7'] + 0.1, 0.008)
SFX.add(A.shimmer(['D7', 'A7'], 0.9, 0.05, 0.7), T['new7'] + 0.12, 0.006)
deflate(DEFL0, DEFL1, 0.016)

# the wheel: the spotlight, then every block slides in and hits; the ratchet follows the wheel exactly
clack(0.045, 35.4)
SEG_BELL = ['D6', 'E6', 'F#6', 'G6', 'A6', 'B6', 'D7']
for k, (lab, hit, dur, s) in enumerate(BLOCKS):
    scrape(hit - dur, hit, 0.016 * s, 250, 1800, -0.4 + 0.1 * k)
    SFX.add(A.boom(0.5 * s, 0.6, 120, 60, 0.15), hit, 0.04 * (1.3 if k == 0 else 1), pan=-0.2)
    SFX.add(A.wood_click(0.8), hit, 0.02, pan=-0.2)
    SFX.add(clink(520, 0.9, 0.3), hit + 0.005, 0.012, pan=-0.2, send=0.3)
    SFX.add(A.bell(SEG_BELL[k], 1.2, 0.4), hit + 0.08, 0.007, pan=0.1, send=0.45)
SFX.add(A.reverse_swell(0.7, 400, 5000), BLOCKS[0][1] - 0.7, 0.014)
rain(WET[0], WET[1], 0.012, -0.3)
SFX.add(A.rumble(1.6, 0.4, 1.0, 80), WET[0] + 0.1, 0.03, pan=-0.3)
SFX.add(whir(34.6, AT + 0.6) * np.concatenate([np.ones(int((AT - 34.6) * SR)), np.linspace(1, 0, int(0.6 * SR) + 2)])[: int((AT + 0.6 - 34.6) * SR)], 34.6, 0.009)
seg = 2 * np.pi / 7
lastk = 0
for i in range(1, len(TT)):
    kk = int(TH[i] // seg)
    if kk != lastk and TT[i] < AT + 0.3:
        om = OM[i]
        SFX.add(A.tick(1.9 + 0.05 * (kk % 2), 0.012, 0.12), TT[i], 0.0038 * min(1.0, 0.35 + om / 6), pan=0.05)
    lastk = kk

# the next fresh start waits up there (a shimmer), its light goes off on "stop", it falls on "start"
SFX.add(A.shimmer(['B6', 'F#7'], 0.9, 0.2, 0.6), T['so'] - 0.25, 0.006)
SFX.add(power_down(0.45, 900, 3.0), T['stop'], 0.008)
whoosh(T['start10'] - 0.05, T['start10'] + 1.0, 0.012, 1400, 300, -0.4, -0.5)
SFX.add(A.paper_flick(), T['start10'] + 0.9, 0.01, pan=-0.5)

# the tiny dumbbell for the worst day: dropped, rained on, slid in, and it pushes
whoosh(KB_DROP - 0.35, KB_DROP, 0.008, 1400, 400, -0.3, -0.3)
metal(KB_DROP, 0.02, 760, -0.3)
rain(T['worst'] - 0.15, KB_HIT + 0.5, 0.01, -0.3)
scrape(T['and10'], KB_HIT, 0.012, 300, 2000, -0.3)
metal(KB_HIT, 0.03, 620, -0.2)
SFX.add(A.bell(SEG_BELL[6], 1.4, 0.5), KB_HIT + 0.08, 0.009, pan=0.1, send=0.5)

# the final line: the wheel spins up; the light flies to the crown; the system powers down
SFX.add(A.riser(T['momentum'] - T['monday11'], 200, 1200) * 0.35, T['monday11'], 0.012)
SFX.add(A.shimmer(['D7', 'F#7', 'A7'], 1.6, 0.05, 1.3), T['momentum'], 0.01)
SFX.add(A.riser(0.83, 400, 2400) * 0.5, FLY0, 0.02)
SFX.add(A.bell('D7', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
for i in range(21):
    SFX.add(A.tick(2.6, 0.015, 0.1), AT + SHUT['on'] + i * 0.035, 0.004, pan=-0.5 + i / 20)
SFX.add(power_down(2.4, 220, 1.1), AT + SHUT['down'], 0.035)
SFX.add(noise(2.4, 60, 180, 0.3, 1.5) * 0.4, AT + SHUT['down'], 0.03)
for i in range(21):
    lo, hi = SHUT['lettersOff']
    SFX.add(A.tick(1.6, 0.015, 0.12), AT + lo + (20 - i) / 20 * (hi - lo), 0.004, pan=-0.5 + i / 20)
SFX.add(A.reverse_swell(0.7, 800, 6000), AT + SHUT['swell'][0], 0.012)
SFX.add(A.bell('D8', 1.6, 0.45), AT + SHUT['pin'][0] + 0.05, 0.01, send=0.6)

# ---------------------------------------------------------------- mix
M = int(DUR * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
o = int(VOFF * SR)
v[o: o + min(M - o, len(vo))] = vo[: M - o]
# music ducks under the voice (attack 60 ms, release 450 ms, up to -5 dB) and breathes back up in the rests
env = np.convolve(np.abs(v), np.ones(int(0.03 * SR)) / int(0.03 * SR), mode='same')
lvl = np.clip((20 * np.log10(env + 1e-6) + 50) / 20, 0, 1)
a_c, r_c = np.exp(-1 / (0.06 * SR)), np.exp(-1 / (0.45 * SR))
g = 0.0
dk = np.empty(M, np.float32)
for i in range(M):
    x = lvl[i]
    g = a_c * g + (1 - a_c) * x if x > g else r_c * g + (1 - r_c) * x
    dk[i] = g
duck = (10 ** (-5 * dk / 20)).astype(np.float32)
hall = A.make_ir(2.6, 1.0, 0.5, 0.025, 11).astype(np.float32)
room = A.make_ir(1.1, 0.45, 0.25, 0.01, 12).astype(np.float32)


def verb(x, ir, wet):
    return x + np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1).astype(np.float32) * wet


orch = S['strings'] * 1.0 + S['brass'] * 0.8 + S['perc'] * 0.9 + S['piano'] * 0.85
orch = verb(orch, hall, 0.55)
music = A.filt(orch, 'highpass', 30, 2).astype(np.float32)[:M]
for c in range(2):  # leave room for the voice
    music[:, c] -= A.filt(music[:, c], 'bandpass', [1200, 4000]) * 0.4
sfx = verb(SFX.x, room, 0.0) + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.45
sfx = A.filt(sfx, 'highpass', 28, 2).astype(np.float32)[:M]
music *= duck[:, None]
music *= 10 ** ((-24.5 - A.lufs_integrated(music)) / 20)
sfx *= 10 ** ((-27.0 - A.lufs_integrated(sfx)) / 20)
bed = music + sfx
v *= 10 ** ((-16.0 - A.lufs_integrated(np.stack([v, v], 1))) / 20)
mix = np.stack([v, v], 1) + bed
f = int(0.6 * SR)
mix[-f:] *= (np.linspace(1, 0, f) ** 1.6)[:, None]
g2 = 1.0
for _ in range(4):
    g2 *= 10 ** ((-14.0 - A.lufs_integrated(A.limiter(mix * g2, -1.2))) / 20)
final = A.limiter(mix * g2, -1.2)
A.write24(os.path.join(OUT, 'final-mix.wav'), final)
A.write24(os.path.join(OUT, 'music-and-sfx.wav'), bed * g2)
A.write24(os.path.join(OUT, 'music-only.wav'), music * g2)
A.write24(PUB, final)
print(f'final {A.lufs_integrated(final):.2f} LUFS, TP {A.true_peak_db(final):.2f} dBTP, {DUR:.2f}s')
