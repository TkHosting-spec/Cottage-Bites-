"""YOUR ROUTINE IS EXPOSING YOU: cinematic score + sound design + voice (Cryothum-style standard, 9 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra and piano from the MuseScore General
SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain), rendered with FluidSynth, mixed in
numpy with our own hall reverb. E minor for the gap between what you say and what you do (a pizzicato clock for the
routine, the same note for every month of "next week", the same four notes looping for the habits you protect), near
silence on "Intentions are free", a warm turn to G major for the person who works one hour a night, horns and choir as the
door opens a year later, a low pulse building under "your habits are already showing", piano alone on "So look at today",
G major on the final line, then the music winds down with the system (lights out, one last high G on the pinpoint).
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/routine/Routine.tsx.
Mix: voice -16 LUFS (placed at +0.35 s like the video), music bed under it with ducking, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_routine.py <voice.wav> <out_dir> <public_wav>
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
A.reseed(20261210)
rng = np.random.default_rng(31)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'routine')
WD = json.load(open(os.path.join(SRC, 'words.json')))
TL = json.load(open(os.path.join(SRC, 'timeline_lines.json')))
VOFF = 0.35
ws = lambda l, w: WD[l][w][1] + VOFF  # noqa: E731
le = lambda l: TL[l][1] + VOFF  # noqa: E731
AT = le(10) + 0.95
SHUT = dict(on=0.45, down=2.1, warpEnd=4.5, lettersOff=(2.5, 3.6), swell=(4.3, 5.0), pin=(5.0, 5.55), end=6.3)
DUR = AT + SHUT['end']
N = int((DUR + 1.0) * SR)
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
T = dict(
    say=ws(0, 3), want=ws(0, 5), life=ws(0, 7), daily=ws(0, 9), routine=ws(0, 10), honest=ws(0, 15),
    fin=ws(1, 4), freedom=ws(1, 5), screen=ws(1, 7), four=ws(1, 10), day=ws(1, 13),
    starting=ws(2, 3), business=ws(2, 5), its=ws(2, 6), next=ws(2, 8), eight=ws(2, 11), months=ws(2, 12),
    different=ws(3, 3), but=ws(3, 5), protect=ws(3, 7), habits=ws(3, 9), keeping=ws(3, 10), one4=ws(3, 14),
    look=ws(4, 1), ive=ws(4, 5), all=ws(4, 7), three=ws(4, 8), twice=ws(4, 9),
    intentions=ws(5, 0), free=ws(5, 2), your6=ws(5, 3), receipt=ws(5, 7),
    picture=ws(6, 0), goals=ws(6, 7), oneHour=ws(6, 8), skill=ws(6, 12), every=ws(6, 13), night=ws(6, 14),
    year=ws(7, 1), later=ws(7, 2), nobody=ws(7, 3), ask=ws(7, 6), wanted=ws(7, 9),
    dont=ws(8, 1), announce=ws(8, 4), ambitions=ws(8, 6), your9=ws(8, 7), habits9=ws(8, 8), already=ws(8, 10), showing=ws(8, 11), committed=ws(8, 14),
    so=ws(9, 0), look10=ws(9, 1), today=ws(9, 3), thats=ws(9, 4), plan=ws(9, 7),
    future=ws(10, 1), listening=ws(10, 3), what=ws(10, 5), do=ws(10, 7), not_=ws(10, 8), promise=ws(10, 11),
)
T['not'] = T['not_']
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



# ---------------------------------------------------------------- timing helpers mirrored from src/routine/Routine.tsx
inOut = A.cubic_bezier(0.65, 0, 0.35, 1)
BURST = T['life'] + 0.42
def hand1(t):
    return 24 * inOut(min(1, max(0, (t - BURST - 0.5) / 2.1)))
ARR1 = []
for i in range(24):
    tt = BURST
    while hand1(tt) < i + 0.3 and tt < BURST + 4:
        tt += 0.004
    ARR1.append(tt)
DEP = [T['screen'] + 0.14 * k for k in range(4)]
PIVOT = T['screen'] - 0.12
M0, M1 = T['its'], T['months'] + 0.1
MONTHS_AT = [M0 + k / 8 * (M1 - M0) for k in range(8)]
ROLL0, ROLL1 = 18.1, 19.0
JAR0 = T['protect'] - 0.12
JAR1 = JAR0 + 0.3
ON5 = [T['ive'] + 0.35, T['all'], T['three'] + 0.03]
PR0, PR1 = T['your6'] - 0.05, T['receipt'] + 0.5
LAMP = T['oneHour'] - 0.05
FILL0, FILL1 = T['every'] - 0.12, T['later'] + 0.08
DROOP = T['ambitions'] - 0.25
WAVES = [41.75, 42.15, 42.55, 42.95, T['announce'] - 0.05, T['announce'] + 0.4]
cubeDrop = lambda n: T['habits9'] - 0.1 + n * 0.05  # noqa: E731
CUBEDEP = lambda n: T['so'] - 0.9 + n * 0.025  # noqa: E731
RIP = [T['listening'] - 0.1, T['what'] - 0.28, T['do'] - 0.02]
RIPREACH = (800 ** 2 + 1800 ** 2) ** 0.5 / 1970

PIANO, STR, SLOW, TREM, PIZZ, CELLO, BASS, HORN, TIMP, CHOIR, CELESTA, HARP = 0, 48, 49, 44, 45, 42, 43, 60, 47, 52, 8, 46
pno, pno_l = Part(PIANO), Part(PIANO)
vln, pad, trem, pizz, vc, cb = Part(STR), Part(SLOW), Part(TREM), Part(PIZZ), Part(CELLO), Part(BASS)
hn, timp, choir, cel, harp = Part(HORN), Part(TIMP), Part(CHOIR), Part(CELESTA), Part(HARP)


def chord(t0, t1, root, notes, v=50, horn=False, cello=True):
    pad.n(t0, t1 - t0 + 0.08, notes, v)
    cb.n(t0, t1 - t0, root, v + 8)
    if cello:
        vc.n(t0, t1 - t0, root[:-1] + str(int(root[-1]) + 1), v)
    if horn:
        hn.n(t0, t1 - t0, notes[1:3], v - 4)


def clock(t0, t1, notes, v=52, step=0.5, part=None, dur=0.25):
    part = part or pizz
    t, i = t0, 0
    while t < t1 - 0.02:
        part.n(t, dur, notes[i % len(notes)], v + (6 if i % 2 == 0 else 0))
        t += step
        i += 1


# S1 hook (0 - 6.3): E minor. A low E, a questioning piano; the bubble bursts and the day fills, one harp note per hour
cb.n(0.0, 6.4, 'E1', 56)
vc.n(0.1, BURST, 'E2', 48)
pad.n(0.2, BURST - 0.2, ['E3', 'G3', 'B3'], 46)
pad.n(BURST, T['honest'] - BURST, ['C3', 'E3', 'G3', 'B3'], 50)
pad.n(T['honest'], 6.45 - T['honest'], ['B2', 'E3', 'G3', 'B3'], 54)
pad.expr([(0, 70), (BURST, 88), (T['honest'], 100), (6.3, 84)])
for t, nm, v in [(0.4, 'B4', 46), (1.0, 'E5', 48), (T['say'], 'G5', 52), (T['want'], 'F#5', 46), (T['life'], 'E5', 50)]:
    pno.n(t, 1.5, nm, v)
for i, nm in enumerate(['B6', 'G6', 'E6', 'B5', 'G6', 'E7']):
    cel.n(BURST + 0.02 + i * 0.05, 0.7, nm, 36)
PENT = ['E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6', 'E6', 'G6']
for i, a in enumerate(ARR1):
    harp.n(a - 0.05, 1.2, PENT[min(11, i // 2)], 34 + i)
pno.n(T['honest'], 2.4, ['E2', 'E3'], 50)

# S2 + S3 (6.3 - 15.8): the routine's clock (pizzicato tick-tock) under the phone and the launch that never comes
clock(6.55, 15.75, ['E3', 'B3'], 46)
chord(6.6, 8.75, 'E2', ['E3', 'G3', 'B3'], 48)
chord(8.75, 9.6, 'C2', ['C3', 'E3', 'G3'], 50)
chord(9.6, 10.6, 'A1', ['A2', 'C3', 'E3'], 52)
chord(10.6, 12.3, 'A1', ['A2', 'C3', 'E3', 'A3'], 50)
chord(12.3, M0, 'F2', ['F3', 'A3', 'C4'], 52)
chord(M0, T['eight'], 'F2', ['F3', 'A3', 'C4', 'E4'], 50)
chord(T['eight'], 16.0, 'B1', ['B2', 'D#3', 'F#3', 'A3'], 54)
pad.expr([(6.3, 80), (10.6, 92), (M0, 86), (15.9, 100)])
pno.n(T['freedom'] - 0.02, 1.8, 'B5', 46)
pno.n(T['freedom'] + 0.5, 1.6, 'D6', 40)
for k, nm in enumerate(['B6', 'G6', 'E6', 'B5']):
    cel.n(DEP[k] + 0.55, 0.8, nm, 40)
for t, nm in [(T['starting'], 'A4'), (T['business'], 'C5'), (13.0, 'E5')]:
    pno.n(t, 1.5, nm, 42)
for a in MONTHS_AT:  # the same promise, month after month
    pizz.n(a, 0.3, 'E5', 62)
pno.n(T['eight'], 2.2, ['B2', 'B3'], 46)

# S4 (15.8 - 21.6): a door of light (C major), then the ring rolls in, the glass comes down, the same four notes loop
chord(15.85, T['but'], 'C2', ['C3', 'E3', 'G3', 'C4'], 50)
vln.n(16.1, T['but'] - 16.1, 'E5', 40)
vln.expr([(16.1, 60), (T['different'], 96), (T['but'], 70)])
for i, nm in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']):
    harp.n(T['different'] - 0.1 + i * 0.06, 1.6, nm, 42)
chord(T['but'], T['protect'], 'A1', ['A2', 'C3', 'E3'], 50)
chord(T['protect'], 21.6, 'E1', ['E2', 'B2', 'E3', 'G3'], 56)
timp.n(JAR1, 0.8, 'E2', 58)
t, i = T['habits'] - 0.05, 0
while t < T['one4'] - 0.05:  # a routine: the same figure, again and again
    vln.n(t, 0.2, ['E4', 'G4', 'B4', 'G4'][i % 4], 44 + (i % 4 == 0) * 6)
    t += 0.22
    i += 1
vln.expr([(T['habits'], 80), (T['one4'], 104)])
pno.n(T['one4'], 2.5, ['E1', 'E2'], 50)

# S5 (21.6 - 27.1): lighter: a dry pizzicato walk, three stabs for the three spotlights, two plucks for "twice"
for t, nm in [(22.15, 'E3'), (22.6, 'G3'), (23.05, 'A3'), (23.6, 'B3'), (24.1, 'A3'), (24.55, 'G3')]:
    pizz.n(t, 0.3, nm, 54)
pad.n(21.8, 3.0, ['E3', 'G3', 'B3'], 40)
pad.n(24.8, 2.4, ['C3', 'E3', 'G3', 'C4'], 44)
cb.n(21.8, 5.3, 'E1', 44)
for t, nm in zip(ON5, [['E4', 'G4'], ['G4', 'B4'], ['B4', 'E5']]):
    pno.n(t, 0.5, nm, 54)
pizz.n(T['twice'] + 0.02, 0.2, 'B4', 70)
pizz.n(T['twice'] + 0.2, 0.2, 'B4', 64)

# S6 (27.1 - 30.8): near silence: intentions cost nothing; the printer speaks
cb.n(27.2, 3.6, 'C2', 40)
pno.n(T['free'], 2.0, 'G5', 40)
pno.n(T['receipt'], 2.6, ['C2', 'C3', 'E5'], 46)
pad.n(29.9, 1.1, ['D3', 'G3', 'B3'], 34)
pad.expr([(29.9, 40), (30.95, 92)])

# S7 (30.8 - 37.6): someone who never talks about it: warm G major, a piano that keeps going, a melody that lifts
L7 = [(31.0, 'G1', ['G2', 'B2', 'D3', 'G3']), (33.7, 'E2', ['E3', 'G3', 'B3']), (LAMP, 'C2', ['C3', 'E3', 'G3', 'C4']), (T['skill'], 'D2', ['D3', 'F#3', 'A3', 'D4']), (T['every'], 'G1', ['G2', 'D3', 'G3', 'B3'])]
for i, (t, root, ch) in enumerate(L7):
    t1 = L7[i + 1][0] if i + 1 < len(L7) else 38.4
    chord(t, t1, root, ch, 52 + 2 * i, horn=i >= 2)
    k, step = 0, 0.36
    while t + k * step < t1 - 0.05:
        nm = (ch + [ch[1][:-1] + str(int(ch[1][-1]) + 1)])[[0, 1, 2, 3, 2, 1][k % 6] % (len(ch) + 1)]
        pno.n(t + k * step, 0.8, nm[:-1] + str(int(nm[-1]) + 1), 40 + 2 * i)
        k += 1
for t, nm, d in [(31.6, 'B4', 1.0), (32.6, 'D5', 1.6), (T['goals'], 'E5', 0.8), (LAMP, 'D5', 1.3), (T['skill'], 'F#5', 0.55), (T['every'], 'G5', 0.4), (T['night'], 'B5', 1.0)]:
    vln.n(t, d, nm, 56)
pad.expr([(30.8, 76), (LAMP, 92), (38.4, 108)])
vln.expr([(30.8, 84), (38.4, 110)])
G_ARP = ['G5', 'B5', 'D6', 'G6', 'B6', 'D7']
for k in range(24):  # a year of nights, rising
    cel.n(FILL0 + k * (FILL1 - FILL0) / 24, 0.4, G_ARP[k % 6], 30 + k)

# S8 (37.6 - 41.2): a year later: the nights become stairs, the door opens: horns and choir bloom
chord(38.4, T['nobody'], 'E2', ['E3', 'G3', 'B3', 'E4'], 58, horn=True)
chord(T['nobody'], T['ask'], 'C2', ['C3', 'E3', 'G3', 'C4'], 60, horn=True)
chord(T['ask'], 41.5, 'G1', ['G2', 'D3', 'G3', 'B3', 'D4'], 66, horn=True)
choir.n(T['ask'], 41.5 - T['ask'], ['G3', 'B3', 'D4'], 50)
for k in range(14):
    timp.n(T['ask'] - 0.7 + k * 0.05, 0.08, 'D2', 32 + 4 * k)
timp.n(T['ask'], 1.6, 'G1', 84)
for i, nm in enumerate(['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6']):
    harp.n(T['ask'] - 0.1 + i * 0.045, 1.8, nm, 48)
vln.n(T['ask'], 41.5 - T['ask'], 'D6', 58)
hn.expr([(38.4, 70), (T['ask'], 108), (41.5, 70)])

# S9 (41.2 - 50.0): the megaphone; silence when it droops; then a low pulse under the cubes, building to "committed to"
pad.n(41.5, DROOP - 41.5, ['E3', 'G3', 'B3'], 40)
cb.n(41.5, 4.4, 'E1', 42)
pad.expr([(41.5, 74), (DROOP, 60)])
pno.n(DROOP + 0.05, 2.2, 'B5', 34)
t, i = T['your9'] + 0.02, 0
while t < 49.85:
    vc.n(t, 0.14, ['E2', 'E2', 'E3', 'E2'][i % 4], 50 + int(14 * (t - 45.9) / 4))
    cb.n(t, 0.18, ['E1', 'E1', 'E2', 'E1'][i % 4], 46)
    t += 0.3
    i += 1
pad.n(T['your9'], T['already'] - T['your9'], ['E3', 'G3', 'B3'], 50)
pad.n(T['already'], T['showing'] - T['already'], ['C3', 'E3', 'G3'], 54)
pad.n(T['showing'], T['committed'] - T['showing'], ['A2', 'C3', 'E3', 'A3'], 58)
pad.n(T['committed'], 49.95 - T['committed'], ['B2', 'D#3', 'F#3', 'B3'], 62)
pad.expr([(45.8, 70), (49.9, 116)])
hn.n(T['showing'], 1.2, ['A2', 'E3'], 70)
hn.n(T['committed'], 49.95 - T['committed'], ['B2', 'F#3'], 66)
timp.n(T['showing'], 1.0, 'A1', 86)
for t, nm in [(T['already'], 'G5'), (T['showing'], 'A5'), (T['committed'], 'B5')]:
    trem.n(t, 49.95 - t, nm, 44)
trem.expr([(47.1, 70), (49.9, 120)])

# S10 (50.0 - 53.0): So look at today: the orchestra lets go; piano alone; a quiet chord opens into the last line
cb.n(50.1, 2.9, 'C2', 34)
for t, nm in [(T['look10'], 'E5'), (T['today'], 'B4'), (T['thats'], 'G4')]:
    pno.n(t, 1.8, nm, 40)
pad.n(T['plan'] - 0.1, 53.65 - T['plan'] + 0.1, ['C3', 'E3', 'G3', 'B3'], 46)
pad.expr([(T['plan'] - 0.1, 40), (53.6, 100)])

# S11 (53.6 - end): your future is listening: G major, warm and wide; harp on every ripple; the shutdown winds it down
L11 = [(53.6, 'G1', ['G2', 'D3', 'G3', 'B3', 'D4']), (T['listening'], 'F#1', ['F#2', 'D3', 'A3', 'D4']), (T['what'], 'E1', ['E2', 'B2', 'E3', 'G3', 'B3']),
       (T['do'], 'C2', ['C3', 'G3', 'B3', 'D4', 'E4']), (T['not'], 'D2', ['D3', 'G3', 'A3', 'D4']), (T['promise'], 'D2', ['D3', 'F#3', 'A3', 'D4']), (AT - 0.3, 'G1', ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'])]
for i, (t, root, ch) in enumerate(L11):
    t1 = L11[i + 1][0] if i + 1 < len(L11) else AT + 4.6
    chord(t, t1, root, ch, 58 + (6 if i == len(L11) - 1 else 0), horn=True)
    choir.n(t, t1 - t, ch[2:], 40 if i < len(L11) - 1 else 52)
for t, nm, d in [(53.75, 'B5', 0.8), (T['listening'], 'A5', 0.8), (T['what'], 'G5', 0.4), (T['do'], 'E5', 0.6), (T['not'], 'D5', 0.7), (T['promise'], 'F#5', AT - 0.3 - T['promise']), (AT - 0.3, 'G5', 4.4)]:
    vln.n(t, d, nm, 60)
for j, ts in enumerate(RIP):
    harp.n(ts, 1.4, ['D5', 'G5', 'B5'][j], 52)
    cel.n(ts + RIPREACH, 1.0, ['D6', 'G6', 'B6'][j], 30)
for k in range(12):
    timp.n(AT - 0.9 + k * 0.05, 0.08, 'D2', 34 + 4 * k)
timp.n(AT - 0.3, 2.0, 'G1', 86)
for i, nm in enumerate(['G4', 'B4', 'D5', 'G5', 'B5', 'D6']):
    harp.n(AT - 0.55 + i * 0.05, 2.0, nm, 50)
pno.n(AT - 0.3, 3.0, ['G2', 'D3', 'G3', 'B3'], 52)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(AT - 0.4, 108 if p_ is not vln else 112), (AT + SHUT['down'], 92), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for t, nm in [(AT + 0.3, 'D6'), (AT + 1.15, 'B5'), (AT + 2.25, 'G5'), (AT + 3.7, 'D5')]:
    pno.n(t, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'G6', 30)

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



def hum(dur, f=110, g=1.0):  # a soft electrical hum (board / door light)
    tt = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * tt) * 0.6 + np.sin(2 * np.pi * 2 * f * tt) * 0.25 + np.sin(2 * np.pi * 3 * f * tt) * 0.1
    return y * A.env_adsr(len(tt), 0.08, 0.3) * g


def thud(t, g=0.04, f=120):
    SFX.add(A.boom(0.4, 0.5, f, f * 0.55, 0.12), t, g)
    SFX.add(A.wood_click(0.45), t, g * 0.35)


# camera glides (soft air on every big move)
for a, b_, g_ in [(2.55, 3.95, 0.035), (6.0, 7.2, 0.03), (10.5, 11.3, 0.05), (15.65, 16.6, 0.045), (17.5, 18.55, 0.04), (21.4, 23.3, 0.04),
                  (26.95, 28.05, 0.05), (30.7, 31.65, 0.045), (37.4, 39.8, 0.035), (41.2, 42.2, 0.045), (44.95, 45.95, 0.04), (49.4, 50.55, 0.045), (52.95, 55.5, 0.025)]:
    whoosh(a, b_, g_, pan0=-0.5, pan1=0.5)

# S1: the wants bubble, its three icons, the burst into the day; one tick per hour landing; the spotlight
SFX.add(pop(620), 0.05, 0.03, send=0.3)
for i in range(3):
    SFX.add(pop(1050 + 180 * i), 0.5 + 0.32 * i, 0.022, pan=-0.3 + 0.3 * i, send=0.3)
SFX.add(A.reverse_swell(0.4, 600, 7000), BURST - 0.4, 0.012)
SFX.add(noise(0.4, 1500, 9000, 0.001, 0.3), BURST, 0.035, send=0.4)
SFX.add(A.shimmer(['E6', 'B6', 'E7'], 1.2, 0.005, 1.0), BURST, 0.012)
for i, a in enumerate(ARR1):
    SFX.add(A.tick(1.8 + 0.03 * i, 0.02, 0.2), a, 0.012, pan=-0.4 + i / 30)
clack(0.05, T['routine'] - 0.08)

# S2: the feed, the bookmark tap on "freedom", the switch to Screen Time, four blocks fly in, the counter rolls
SFX.add(A.paper_flick(), 6.4, 0.015, pan=0.2)
SFX.add(pop(1500), T['freedom'] + 0.02, 0.025, send=0.2)
SFX.add(A.tick(2.6, 0.02, 0.2), T['freedom'] + 0.02, 0.015)
SFX.add(noise(0.18, 800, 6000, 0.01, 0.12), PIVOT, 0.02, send=0.2)
SFX.add(A.tick(1.4, 0.03, 0.3), PIVOT + 0.05, 0.02)
for k in range(4):
    whoosh(DEP[k], DEP[k] + 0.45, 0.012, 600, 2600, -0.5, 0.2)
    SFX.add(pop(700 + 90 * k), DEP[k] + 0.55, 0.02, send=0.2)
ticks(DEP[0] + 0.45, DEP[3] + 0.6, 30, 10, 0.012, 2.4)

# S3: the rocket's spotlight, the board powers on, the same flip every month, dust settles, 8 MONTHS
clack(0.055, 11.05)
SFX.add(hum(4.3, 100), T['starting'] - 0.05, 0.008)
SFX.add(A.tick(1.2, 0.03, 0.4), T['starting'] - 0.05, 0.02)
for k, a in enumerate(MONTHS_AT):
    SFX.add(A.wood_click(1.4), a, 0.02, pan=0.1)
    SFX.add(A.paper_flick(), a + 0.01, 0.012, pan=0.1)
SFX.add(noise(2.5, 3000, 9000, 0.6, 1.2), 13.5, 0.006, pan=0.3)
SFX.add(pop(980), T['months'] + 0.2, 0.025, send=0.3)
SFX.add(power_down(0.6, 500, 3.0), 16.0, 0.012)

# S4: the door of light, the ring rolls in, the glass comes down, four copies slide back
SFX.add(hum(5.5, 82.4), T['different'] - 0.1, 0.007)
SFX.add(A.reverse_swell(0.7, 400, 5000), T['different'] - 0.7, 0.012)
SFX.add(A.rumble(ROLL1 - ROLL0 + 0.3, 0.1, 0.25, 160), ROLL0, 0.05)
SFX.add(A.tick(0.8, 0.04, 0.5), ROLL1, 0.03)
whoosh(JAR0 - 0.1, JAR1, 0.025, 1500, 400, 0.0, 0.0)
for i, f in enumerate([2490, 3320, 4150, 5230]):
    SFX.add(clink(f, 1.4, 0.5), JAR1 + 0.012 * i, 0.016, send=0.5)
SFX.add(A.boom(0.3, 0.6, 140, 80, 0.15), JAR1, 0.03)
for k in range(1, 5):
    whoosh(T['habits'] - 0.15 + 0.14 * k, T['habits'] + 0.5 + 0.14 * k, 0.01, 400, 1600, 0.0, -0.6)
SFX.add(power_down(0.9, 330, 1.6), T['keeping'] + 0.3, 0.01)

# S5: three spotlights snap on, both blink on "twice", ×2 pops
for j, a in enumerate(ON5):
    clack(0.045, a)
for j in range(3):
    tb = T['twice'] - 0.04 + 0.07 * j
    SFX.add(A.wood_click(1.1), tb, 0.018, pan=-0.4 + 0.4 * j)
    SFX.add(A.wood_click(1.1), tb + 0.18, 0.016, pan=-0.4 + 0.4 * j)
    SFX.add(pop(1300 + 120 * j), T['twice'] + 0.15 + 0.07 * j, 0.02, pan=-0.4 + 0.4 * j, send=0.3)

# S6: a bubble types, a £0 tag swings on "free"; the printer prints today's receipt
SFX.add(pop(700), T['intentions'] - 0.2, 0.025, send=0.3)
for k in range(5):
    SFX.add(A.tick(2.8, 0.015, 0.1), T['intentions'] + 0.1 + 0.16 * k, 0.006)
SFX.add(pop(1200), T['free'] - 0.05, 0.022, send=0.3)
SFX.add(clink(1900, 0.8, 0.25), T['free'] + 0.05, 0.012, send=0.3)
SFX.add(A.tick(1.0, 0.03, 0.4), PR0 - 0.05, 0.02)
n_pr = int((PR1 - PR0) * SR)
buzz = A.filt(rng.standard_normal(n_pr), 'bandpass', [900, 3200]) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 38 * np.arange(n_pr) / SR)))
SFX.add(buzz * A.env_adsr(n_pr, 0.05, 0.12), PR0, 0.012, pan=0.15)
ticks(PR0, PR1, 22, 22, 0.008, 1.9)
SFX.add(A.paper_flick(), PR1 - 0.05, 0.02, pan=0.15)

# S7: the lamp clicks on, a pen writes, a year of nights fills the grid
SFX.add(A.wood_click(1.6), LAMP, 0.03)
SFX.add(hum(2.2, 120), LAMP, 0.004)
SFX.add(pop(1100), LAMP + 0.15, 0.018, send=0.2)
for k in range(9):
    SFX.add(A.pen_scratch(0.18 + 0.1 * (k % 3)), LAMP + 0.6 + 0.3 * k, 0.012, pan=0.1)
for k in range(28):
    SFX.add(A.tick(1.9 + 0.025 * k, 0.012, 0.1), FILL0 + k * (FILL1 - FILL0) / 28, 0.006, pan=-0.5 + k / 27)

# S8: the nights fly into steps, the blocks settle, the door opens onto light
SFX.add(A.shimmer(['G5', 'D6', 'G6'], 1.6, 0.4, 0.8), T['nobody'] - 0.25, 0.01)
whoosh(T['nobody'] - 0.2, T['nobody'] + 0.8, 0.02, 500, 3000, -0.4, 0.5)
for b in range(9):
    thud(T['nobody'] + 0.6 + 0.061 * b, 0.025, 110 + 12 * b)
SFX.add(creak(0.7), T['ask'] + 0.05, 0.012, pan=0.3)
SFX.add(A.reverse_swell(0.6, 500, 7000), T['ask'] - 0.55, 0.014)
SFX.add(A.shimmer(['G6', 'B6', 'D7'], 2.0, 0.05, 1.6), T['ask'], 0.012)

# S9: the megaphone shouts (wave pulses), droops and its light dies; cubes fill the plinths; the light lands on "showing"
for ts in WAVES:
    SFX.add(noise(0.22, 300, 1800, 0.01, 0.18), ts, 0.016, send=0.3)
    SFX.add(A.boom(0.2, 0.3, 200, 140, 0.08), ts, 0.012)
SFX.add(power_down(0.7, 420, 2.2), DROOP, 0.018)
SFX.add(A.wood_click(0.7), DROOP + 0.3, 0.02)
for n in range(28):
    tl = (cubeDrop(n) if n < 27 else cubeDrop(9)) + 0.28
    SFX.add(A.wood_click(1.25 + 0.01 * (n % 5)), tl, 0.012, pan=-0.35 if n < 27 else 0.0)
clack(0.06, T['showing'] - 0.06)
SFX.add(A.boom(0.5, 1.4, 70, 36, 0.5), T['showing'], 0.05)

# S10: the cubes fly to today's ring; the clock ticks; "plan" glows
SFX.add(A.shimmer(['E6', 'G6', 'B6'], 1.4, 0.2, 0.9), CUBEDEP(0), 0.008)
for i in range(28):
    SFX.add(A.tick(2.3, 0.015, 0.12), CUBEDEP(i) + 0.7, 0.008, pan=-0.3 + 0.6 * ((i % 24) / 23))
for k in range(4):
    SFX.add(A.tick(1.3, 0.02, 0.25), T['look10'] - 0.1 + 0.5 * k, 0.012 * (1 - 0.2 * k))
SFX.add(A.shimmer(['C6', 'E6', 'B6'], 1.2, 0.05, 1.0), T['plan'], 0.008)

# S11: three ripples cross the floor and reach the door; the promise bubble pops and fades; the light flies to the crown
for j, ts in enumerate(RIP):
    SFX.add(A.boom(0.25, 0.9, 160, 70, 0.3), ts, 0.025)
    SFX.add(noise(0.9, 200, 1400, 0.02, 0.7), ts, 0.008, pan=0.2, send=0.4)
    SFX.add(A.bell(['D6', 'G6', 'B6'][j], 2.0, 0.7), ts + RIPREACH, 0.006, pan=0.4, send=0.6)
SFX.add(pop(820), T['not'] - 0.15, 0.022, send=0.3)
SFX.add(power_down(0.5, 700, 3.0), T['promise'] + 0.08, 0.008)
SFX.add(A.riser(0.83, 400, 2400) * 0.5, AT - 0.95, 0.02)
SFX.add(A.bell('G6', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
# the shutdown: stars click off from the edges, the system hum winds down, letters go dark, one last breath, the pinpoint
for i in range(21):
    SFX.add(A.tick(2.6, 0.015, 0.1), AT + SHUT['on'] + i * 0.035, 0.004, pan=-0.5 + i / 20)
SFX.add(power_down(2.4, 220, 1.1), AT + SHUT['down'], 0.035)
SFX.add(noise(2.4, 60, 180, 0.3, 1.5) * 0.4, AT + SHUT['down'], 0.03)
for i in range(21):
    lo, hi = SHUT['lettersOff']
    SFX.add(A.tick(1.6, 0.015, 0.12), AT + lo + (20 - i) / 20 * (hi - lo), 0.004, pan=-0.5 + i / 20)
SFX.add(A.reverse_swell(0.7, 800, 6000), AT + SHUT['swell'][0], 0.012)
SFX.add(A.bell('G7', 1.6, 0.45), AT + SHUT['pin'][0] + 0.05, 0.01, send=0.6)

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
