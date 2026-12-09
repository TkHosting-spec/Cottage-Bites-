"""WHEN SUCCESS MAKES YOU UNCOMFORTABLE: cinematic score + sound design + voice (Cryothum-style standard, 9 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra and piano from the MuseScore General
SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain), rendered with FluidSynth, mixed in
numpy with our own hall reverb. A minor for the doubt: a patient piano for the years of work, a bloom when the trophy
appears that collapses into a sneaking heist pulse, a mechanical ostinato for proving it wasn't a fluke, a full C major
celebration for your mate, near silence for "when it's you", a melody stuck on one note for the picture that didn't move,
warmth arriving with "thank you", and the final line turning A minor into A major (recognition), then the music winds
down with the system (lights out, one last high A on the pinpoint).
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/deserve/Deserve.tsx.
Mix: voice -16 LUFS (placed at +0.35 s like the video), music bed under it with ducking, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_deserve.py <voice.wav> <out_dir> <public_wav>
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
A.reseed(20261211)
rng = np.random.default_rng(37)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'deserve')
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
    you0=ws(0, 0), ages=ws(0, 5), finally_=ws(0, 7), got0=ws(0, 8), it0=ws(0, 9),
    so1=ws(1, 0), feel=ws(1, 6), got1=ws(1, 10), away=ws(1, 11), something=ws(1, 13),
    someone=ws(2, 0), well2=ws(2, 2), done2=ws(2, 3), oh=ws(2, 6), i2=ws(2, 7), lucky=ws(2, 10),
    people=ws(3, 0), good=ws(3, 3), this3=ws(3, 5), think=ws(3, 8), give=ws(3, 9), month=ws(3, 12), theyll=ws(3, 13), out=ws(3, 16),
    so4=ws(4, 0), enjoying=ws(4, 3), already=ws(4, 6), working=ws(4, 7), prove=ws(4, 9), fluke=ws(4, 13),
    heres=ws(5, 0), me=ws(5, 3), if5=ws(5, 4), mate=ws(5, 7), did2=ws(5, 11), loudest=ws(5, 15), cheering=ws(5, 17),
    but=ws(6, 0), you6=ws(6, 3), suddenly=ws(6, 4), doesnt=ws(6, 6), count=ws(6, 7),
    your7a=ws(7, 0), results=ws(7, 1), moved=ws(7, 2), your7=ws(7, 3), picture=ws(7, 4), yourself7=ws(7, 6), didnt=ws(7, 7),
    you8=ws(8, 0), years=ws(8, 3), successful=ws(8, 5), and8=ws(8, 6), still=ws(8, 7), see=ws(8, 9), someone8=ws(8, 12), deserves=ws(8, 14), it8=ws(8, 15),
    so9=ws(9, 0), well9=ws(9, 5), done9=ws(9, 6), just9=ws(9, 7), thank=ws(9, 9), you9=ws(9, 10), and9=ws(9, 11), stop=ws(9, 12), there=ws(9, 13),
    write=ws(10, 0), win=ws(10, 2), down=ws(10, 3), read=ws(10, 4), days=ws(10, 9), doubt=ws(10, 11), yourself10=ws(10, 12),
    learn=ws(11, 0), recognise=ws(11, 2), person=ws(11, 4), achievements=ws(11, 6), proving=ws(11, 8), be=ws(11, 11),
)
T['finally'] = T['finally_']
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



# ---------------------------------------------------------------- event times mirrored from src/deserve/Deserve.tsx
inOut = A.cubic_bezier(0.65, 0, 0.35, 1)
TROPHY_UP = T['got0'] - 0.12
CASE0 = T['so1'] + 0.12
CASE1 = CASE0 + 0.38
BEAM_ON = [CASE1 + 0.55 + 0.1 * i for i in range(8)]
ROS_IN, ROS_AT, BOUNCE = T['someone'] + 0.02, T['done2'] + 0.25, T['oh'] - 0.02
ROS_LAND = BOUNCE + 0.62
DICE0, DICE1, DS = T['i2'] - 0.05, T['lucky'] + 0.5, 74
STAR_T = [T['people'] + 0.25 + (i + 0.5) / 5 * (T['this3'] + 0.05 - T['people'] - 0.25) for i in range(5)]
H0 = T['think'] - 0.15
H1 = H0 + 0.4
FLIP_H = (T['give'] - 0.05, T['give'] + 0.55)
M0, M1 = T['theyll'] - 0.35, T['out'] + 0.15
ROW = [T['already'] + 0.02 + 0.19 * k for k in range(9)]
MATE_UP, LOUD = T['mate'] - 0.08, T['loudest'] - 0.06
FW = [T['loudest'] + 0.08, T['loudest'] + 0.42, T['cheering'] + 0.12]
C0, FR, DROP = T['you6'] - 0.1, T['suddenly'] + 0.05, T['doesnt']
YROW = [T['years'] - 0.05 + 0.26 * k for k in range(8)]
ROS2_IN, ROS2_AT = T['well9'] - 0.25, T['thank'] - 0.02
FLIP0, FLIP1 = T['write'] - 0.3, T['write'] + 0.15
W0, W1 = T['win'] - 0.15, T['read'] - 0.05
ROWS_T = [W0 + i * (W1 - W0) / 3 for i in range(3)]
CLOUD0, CLOUD1 = T['days'] - 0.75, T['days'] - 0.05
MORPH0, MORPH1 = T['recognise'] - 0.1, T['achievements'] + 0.15
FLY0 = AT - 0.95


def dice_clicks(x0, x1, d):
    out, last = [], None
    for k in range(400):
        t = DICE0 + d + (DICE1 - DICE0) * k / 400
        u = 1 - (1 - min(1, max(0, (t - DICE0 - d) / (DICE1 - DICE0)))) ** 3
        x = x0 + (x1 - x0) * u
        ang = (x - x1) / (DS / 2) * 0.62
        f = int(abs(ang) // (np.pi / 2))
        if last is not None and f != last:
            out.append(t)
        last = f
    return out + [DICE1 + d]


PIANO, STR, SLOW, TREM, PIZZ, CELLO, BASS, HORN, TIMP, CHOIR, CELESTA, HARP = 0, 48, 49, 44, 45, 42, 43, 60, 47, 52, 8, 46
pno, pno_l = Part(PIANO), Part(PIANO)
vln, pad, trem, pizz, vc, cb = Part(STR), Part(SLOW), Part(TREM), Part(PIZZ), Part(CELLO), Part(BASS)
hn, timp, choir, cel, harp = Part(HORN), Part(TIMP), Part(CHOIR), Part(CELESTA), Part(HARP)


def up(nm, k=1):
    return nm[:-1] + str(int(nm[-1]) + k)


def chord(t0, t1, root, notes, v=50, horn=False, cello=True):
    pad.n(t0, t1 - t0 + 0.08, notes, v)
    cb.n(t0, t1 - t0, root, v + 8)
    if cello:
        vc.n(t0, t1 - t0, up(root), v)
    if horn:
        hn.n(t0, t1 - t0, notes[1:3], v - 4)


# S1 (0 - 3.6): years of work: a patient piano figure over a low A, the candle's celesta; the trophy blooms on "got it"
cb.n(0.0, 3.5, 'A1', 48)
pad.n(0.1, TROPHY_UP - 0.1, ['A2', 'E3', 'A3', 'C4'], 42)
pad.expr([(0, 64), (T['ages'], 84), (TROPHY_UP, 96)])
FIG = ['A3', 'E4', 'A4', 'C5', 'B4', 'E4']
t, i = 0.25, 0
while t < TROPHY_UP - 0.1:
    pno.n(t, 0.5, FIG[i % 6], 40 + (i % 6 == 0) * 6)
    t += 0.29
    i += 1
for k, nm in enumerate(['E6', 'C6', 'A5']):
    cel.n(0.6 + k * 0.9, 1.0, nm, 28)
chord(TROPHY_UP, 4.0, 'F1', ['F2', 'C3', 'F3', 'A3', 'C4', 'G4'], 62, horn=True)
choir.n(TROPHY_UP, 4.0 - TROPHY_UP, ['A3', 'C4', 'G4'], 46)
vln.n(TROPHY_UP, 4.0 - TROPHY_UP, ['A5', 'C6'], 56)
for i, nm in enumerate(['F4', 'A4', 'C5', 'G5', 'A5', 'C6', 'G6']):
    harp.n(TROPHY_UP - 0.05 + i * 0.045, 1.8, nm, 50)
cel.n(T['it0'], 1.2, ['G6', 'C7'], 40)
timp.n(TROPHY_UP + 0.05, 1.2, 'F2', 60)
for p_ in (pad, vln, hn, choir):
    p_.expr([(TROPHY_UP - 0.05, 70), (TROPHY_UP + 0.25, 110), (3.75, 96), (4.0, 50)])

# S2 (3.95 - 7.4): the bloom collapses: low tremolo, a sneaking pizzicato walk under the glass and the lasers
trem.n(4.05, 7.5 - 4.05, ['A2', 'E3'], 40)
trem.expr([(4.05, 50), (T['away'], 96), (7.4, 80)])
cb.n(4.05, 3.5, 'A1', 46)
SNEAK = ['A2', 'C3', 'D#3', 'E3', 'G3', 'F#3', 'F3', 'E3']
for k in range(12):
    tt = 4.45 + k * 0.25
    if tt > 7.4:
        break
    pizz.n(tt, 0.18, SNEAK[k % 8], 54 + (k % 4 == 0) * 8)
pad.n(4.2, T['got1'] - 4.2, ['A2', 'C3', 'F3'], 38)
pad.n(T['got1'], 7.5 - T['got1'], ['G#2', 'B2', 'E3', 'F3'], 46)
pad.expr([(4.2, 60), (T['something'], 96), (7.5, 80)])
pno.n(T['something'], 1.4, ['E2', 'E3'], 46)

# S3 (7.8 - 10.7): "well done" (a warm C chord, harp for the rosette); "Oh, I just got lucky" (it falls away, dry plucks)
chord(7.8, T['oh'], 'C2', ['C3', 'E3', 'G3', 'C4'], 46)
for i, nm in enumerate(['C5', 'E5', 'G5', 'C6']):
    harp.n(T['well2'] - 0.05 + i * 0.06, 1.2, nm, 44)
for i, nm in enumerate(['E5', 'D5', 'C5', 'A4']):
    pno.n(T['oh'] + 0.03 + i * 0.16, 0.6, nm, 44 - i * 2)
chord(T['oh'], 11.0, 'E1', ['E2', 'A2', 'C3', 'E3'], 42)
for tt in [DICE1 + 0.02, DICE1 + 0.11]:
    pizz.n(tt, 0.2, 'A3', 60)

# S4 (11.0 - 16.1): five stars (warm Fmaj7 + celesta), then the anxious tick of "give it a month", tension to "work it out"
chord(11.0, T['think'], 'F1', ['F2', 'C3', 'E3', 'A3'], 46)
for tt, nm in zip(STAR_T, ['C5', 'E5', 'G5', 'A5', 'C6']):
    cel.n(tt, 0.9, nm, 44)
t, i = T['think'] - 0.05, 0
while t < 16.05:
    pizz.n(t, 0.15, ['A2', 'E2'][i % 2], 50 + (i % 2 == 0) * 6)
    t += 0.42
    i += 1
chord(T['think'], T['month'], 'D2', ['D3', 'F3', 'A3'], 44)
pno.n(T['month'], 1.6, ['B4', 'C5'], 40)
chord(T['month'], 16.1, 'E1', ['E2', 'G#2', 'D3', 'F3'], 48)
trem.n(T['theyll'], 16.1 - T['theyll'], ['E4', 'F4'], 36)
trem.expr([(T['theyll'], 50), (16.0, 100)])
pad.expr([(11.0, 80), (T['think'], 70), (16.0, 100)])

# S5 (16.4 - 20.6): proving it wasn't a fluke: a mechanical ostinato, a low stab for every plinth that rises
OST = ['A2', 'A2', 'E3', 'A2', 'C3', 'A2', 'E3', 'B2']
t, i = 16.45, 0
while t < 20.55:
    vc.n(t, 0.12, OST[i % 8], 52 + int(20 * (t - 16.45) / 4.1))
    t += 0.2
    i += 1
chord(16.45, T['already'], 'A1', ['A2', 'E3', 'A3'], 44, cello=False)
chord(T['already'], T['prove'], 'F1', ['F2', 'C3', 'A3'], 50, cello=False)
chord(T['prove'], T['fluke'], 'G1', ['G2', 'D3', 'B3'], 54, cello=False)
chord(T['fluke'], 20.6, 'E1', ['E2', 'B2', 'G#3'], 58, cello=False, horn=True)
for k, tt in enumerate(ROW):
    pno_l.n(tt + 0.25, 0.4, ['A1', 'A2'], 50 + 2 * k)
pad.expr([(16.45, 70), (20.4, 112), (20.62, 30)])

# S6 (21.0 - 27.9): "here's what gets me": lighter, a playful bounce in C; build into your mate's celebration
for k, (tt, nm) in enumerate([(21.1, 'C4'), (21.45, 'E4'), (21.8, 'G4'), (22.25, 'E4'), (22.6, 'C5')]):
    pizz.n(tt, 0.25, nm, 52)
pad.n(21.0, 2.3, ['C3', 'E3', 'G3'], 40)
L6 = [(T['if5'], 'C2', ['C3', 'E3', 'G3', 'C4']), (T['mate'], 'A1', ['A2', 'C3', 'E3', 'A3']), (T['did2'], 'F1', ['F2', 'A2', 'C3', 'F3']), (T['did2'] + 0.85, 'G1', ['G2', 'B2', 'D3', 'G3'])]
for i, (tt, root, ch) in enumerate(L6):
    t1 = L6[i + 1][0] if i + 1 < len(L6) else LOUD
    chord(tt, t1, root, ch, 48 + 4 * i, horn=i >= 2)
    k = 0
    while tt + k * 0.3 < t1 - 0.05:
        pno.n(tt + k * 0.3, 0.5, up(ch[[0, 1, 2, 3, 2, 1][k % 6]], 1), 42 + 2 * i)
        k += 1
for k in range(16):
    timp.n(LOUD - 0.8 + k * 0.05, 0.08, 'G2', 30 + 4 * k)
chord(LOUD, 28.25, 'C2', ['C3', 'G3', 'C4', 'E4', 'G4'], 72, horn=True)
choir.n(LOUD, 28.25 - LOUD, ['C4', 'E4', 'G4'], 58)
vln.n(LOUD, 28.25 - LOUD, ['E5', 'G5', 'C6'], 66)
timp.n(LOUD, 1.4, 'C2', 96)
for i, nm in enumerate(['C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6', 'E6']):
    harp.n(LOUD - 0.08 + i * 0.035, 1.8, nm, 58)
for p_ in (pad, hn, choir, vln):
    p_.expr([(T['if5'], 70), (LOUD - 0.1, 96), (LOUD + 0.1, 124), (27.9, 112), (28.25, 40)])

# S7 (28.3 - 31.95): "but when it's you?": near silence; a frozen high note on "suddenly"; it falls away on "doesn't count"
cb.n(28.35, 3.6, 'A1', 38)
pno.n(T['you6'], 2.0, 'E5', 40)
vln.n(T['suddenly'], DROP - T['suddenly'], 'E6', 36)
vln.expr([(T['suddenly'], 40), (DROP - 0.2, 80), (DROP + 0.05, 0)])
for i, nm in enumerate(['C5', 'B4', 'A4']):
    pno.n(DROP + i * 0.22, 1.2, nm, 40 - i * 3)
pad.n(DROP, 32.4 - DROP, ['A2', 'C3', 'E3'], 38)

# S8 (32.3 - 36.4): results rise (a climbing line); your picture doesn't move (the same note, the same chord)
for tt, root, ch in [(32.3, 'A1', ['A2', 'E3', 'A3']), (T['results'], 'F1', ['F2', 'C3', 'A3']), (T['moved'], 'C2', ['C3', 'G3', 'E4'])]:
    chord(tt, tt + 0.95 if tt < T['moved'] else T['your7'], root, ch, 48)
for tt, nm in zip([32.35, T['results'], T['results'] + 0.24, T['moved'], T['moved'] + 0.3], ['A3', 'E4', 'A4', 'C5', 'E5']):
    vln.n(tt, 0.5, nm, 56)
chord(T['your7'], 36.5, 'A1', ['A2', 'E3', 'A3', 'C4'], 42)
for tt in [T['your7'], T['picture'], T['yourself7'], T['didnt']]:
    pno.n(tt, 0.6, 'C5', 38)
cel.n(T['didnt'] + 0.1, 1.5, 'E6', 30)

# S9 (36.7 - 43.9): years of success (a processional, a harp note for every year); then it thins to a cello and silence
L9 = [(36.7, 'F1', ['F2', 'C3', 'A3']), (37.7, 'G1', ['G2', 'D3', 'B3']), (38.6, 'A1', ['A2', 'E3', 'C4']), (39.4, 'F1', ['F2', 'C3', 'A3', 'E4']), (T['and8'], 'D2', ['D3', 'F3', 'A3'])]
for i, (tt, root, ch) in enumerate(L9):
    t1 = L9[i + 1][0] if i + 1 < len(L9) else 42.6
    chord(tt, t1, root, ch, 50 - (6 if i == len(L9) - 1 else 0), horn=1 <= i <= 3)
for k, tt in enumerate(YROW):
    harp.n(tt + 0.12, 1.4, ['A4', 'C5', 'E5', 'G5', 'A5', 'C6', 'E6', 'G6'][k], 44 + k)
vln.n(36.8, 2.6, 'C5', 50)
vln.n(39.4, 0.9, 'E5', 54)
vln.expr([(36.8, 70), (39.6, 104), (T['and8'], 60)])
pad.expr([(36.7, 70), (39.6, 104), (T['and8'], 72), (42.6, 40)])
vc.n(T['still'], 0.9, 'A2', 46)
vc.n(T['see'], 1.0, 'G2', 44)
vc.n(T['someone8'], 1.2, 'F2', 42)
pno.n(T['deserves'], 2.6, ['A1', 'E2', 'C5'], 36)

# S10 (44.8 - 49.7): warmth arrives; the rosette lands on "thank you" (C major) and the music rests on "and stop there"
L10 = [(44.8, 'F1', ['F2', 'C3', 'A3', 'C4']), (T['well9'], 'E1', ['E2', 'C3', 'G3', 'C4']), (T['just9'], 'D2', ['D3', 'F3', 'A3', 'C4']), (T['just9'] + 0.3, 'G1', ['G2', 'D3', 'F3', 'C4']), (T['thank'], 'C2', ['C3', 'G3', 'C4', 'E4', 'G4'])]
for i, (tt, root, ch) in enumerate(L10):
    t1 = L10[i + 1][0] if i + 1 < len(L10) else 50.0
    chord(tt, t1, root, ch, 46 + 3 * i, horn=i == len(L10) - 1)
for tt, nm in [(44.9, 'A4'), (45.6, 'C5'), (T['well9'], 'E5'), (T['just9'], 'D5'), (T['thank'], 'E5')]:
    pno.n(tt, 0.9, nm, 44)
for i, nm in enumerate(['C5', 'E5', 'G5', 'C6', 'E6']):
    harp.n(ROS2_AT - 0.05 + i * 0.05, 2.0, nm, 50)
cel.n(ROS2_AT + 0.02, 1.6, ['C6', 'G6'], 40)
vln.n(T['thank'], 50.0 - T['thank'], ['E5', 'G5'], 54)
vln.expr([(T['thank'], 96), (T['stop'], 84), (50.0, 50)])

# S11 (50.0 - 53.6): writing the wins (light piano, a tick for every row); a doubt cloud (Dm), then the glow (F to C)
t, i = 50.05, 0
while t < 51.95:
    pno.n(t, 0.5, ['F4', 'A4', 'C5', 'A4'][i % 4], 40)
    t += 0.24
    i += 1
for tt, nm in zip(ROWS_T, ['C6', 'E6', 'G6']):
    cel.n(tt + 0.05, 0.8, nm, 38)
chord(50.0, CLOUD0, 'F1', ['F2', 'C3', 'A3'], 44)
chord(CLOUD0, T['doubt'], 'D2', ['D3', 'F3', 'A3'], 46)
chord(T['doubt'], 54.15, 'C2', ['C3', 'G3', 'C4', 'E4'], 52, horn=True)
vln.n(T['doubt'], 54.15 - T['doubt'], 'G5', 54)
pad.expr([(50.0, 72), (CLOUD0, 64), (T['doubt'] - 0.05, 60), (T['doubt'] + 0.3, 104), (54.1, 90)])

# S12 (54.15 - end): learn to recognise: Am, F, C, then E on "proving" and A MAJOR on "be"; the shutdown winds it down
L12 = [(54.15, 'A1', ['A2', 'E3', 'A3', 'C4']), (T['recognise'], 'F1', ['F2', 'C3', 'A3', 'C4']), (T['person'], 'C2', ['C3', 'G3', 'C4', 'E4']),
       (T['achievements'], 'D2', ['D3', 'A3', 'D4', 'F4']), (T['proving'], 'E1', ['E2', 'B2', 'E3', 'G#3', 'D4']), (T['be'] - 0.05, 'A1', ['A2', 'E3', 'A3', 'C#4', 'E4', 'A4'])]
for i, (tt, root, ch) in enumerate(L12):
    t1 = L12[i + 1][0] if i + 1 < len(L12) else AT + 4.6
    last = i == len(L12) - 1
    chord(tt, t1, root, ch, 56 + 3 * i + (8 if last else 0), horn=i >= 2)
    choir.n(tt, t1 - tt, ch[2:], 40 + 3 * i + (10 if last else 0))
for tt, nm, d in [(54.2, 'E5', 0.4), (T['recognise'], 'C5', 0.7), (T['person'], 'E5', 0.6), (T['achievements'], 'F5', 0.95), (T['proving'], 'E5', 0.8), (T['be'] - 0.05, 'C#5', 4.6)]:
    vln.n(tt, d, nm, 62)
for k in range(14):
    timp.n(T['be'] - 0.75 + k * 0.05, 0.08, 'E2', 34 + 4 * k)
timp.n(T['be'] - 0.05, 2.0, 'A1', 92)
for i, nm in enumerate(['A4', 'C#5', 'E5', 'A5', 'C#6', 'E6', 'A6']):
    harp.n(T['be'] - 0.25 + i * 0.045, 2.2, nm, 54)
pno.n(T['be'] - 0.05, 3.0, ['A2', 'E3', 'A3', 'C#4'], 54)
cel.n(MORPH1 + 0.1, 1.4, ['A6', 'E7'], 36)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(AT - 0.4, 108 if p_ is not vln else 112), (AT + SHUT['down'], 92), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for tt, nm in [(AT + 0.3, 'E6'), (AT + 1.15, 'C#6'), (AT + 2.25, 'A5'), (AT + 3.7, 'E5')]:
    pno.n(tt, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'A6', 30)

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


# camera glides (soft air on every big move)
for a, b_, g_ in [(3.55, 4.45, 0.025), (7.3, 8.6, 0.025), (9.8, 10.95, 0.03), (10.95, 12.6, 0.025), (16.1, 17.4, 0.03), (17.4, 20.5, 0.045),
                  (20.5, 23.3, 0.05), (27.4, 29.85, 0.04), (31.95, 32.95, 0.05), (33.85, 35.15, 0.04), (36.45, 38.6, 0.045), (40.2, 42.05, 0.04),
                  (43.9, 45.6, 0.03), (49.75, 50.75, 0.045), (53.5, 54.75, 0.045)]:
    whoosh(a, b_, g_, pan0=-0.5, pan1=0.5)

# S1: the candle burns (a soft flutter), the days tick by, it gutters out; light gathers into the trophy
n = int((T['finally'] + 0.2) * SR)
flut = A.filt(rng.standard_normal(n), 'lowpass', 900) * (0.6 + 0.4 * np.abs(np.sin(np.arange(n) / SR * 7)))
SFX.add(flut * A.env_adsr(n, 0.3, 0.2), 0.0, 0.01)
ticks(0.6, T['finally'] - 0.25, 6, 30, 0.008, 2.0)
SFX.add(noise(0.35, 300, 2000, 0.01, 0.3), T['finally'] + 0.05, 0.02)
SFX.add(A.reverse_swell(0.6, 500, 7000), TROPHY_UP - 0.55, 0.016)
SFX.add(A.shimmer(['A6', 'E7', 'C7'], 1.4, 0.01, 1.2), TROPHY_UP, 0.014)
SFX.add(A.bell('E7', 1.8, 0.5), T['it0'] + 0.05, 0.012, pan=0.3, send=0.5)
clack(0.05, T['got0'] - 0.05)

# S2: the glass case drops; the posts rise; the lasers switch on one by one and hum
whoosh(CASE0 - 0.05, CASE1, 0.02, 1800, 300, 0.0, 0.0)
for i, f in enumerate([2100, 2790, 3520, 4400]):
    SFX.add(clink(f, 1.2, 0.45), CASE1 + 0.01 * i, 0.016, send=0.5)
SFX.add(A.boom(0.3, 0.5, 150, 80, 0.12), CASE1, 0.03)
SFX.add(servo(0.55, 160, 380), CASE1 + 0.05, 0.012, pan=-0.4)
SFX.add(servo(0.55, 170, 400), CASE1 + 0.07, 0.012, pan=0.4)
for i, tb in enumerate(BEAM_ON):
    SFX.add(zap(2200 + 140 * i), tb, 0.012, pan=-0.5 + i / 7)
SFX.add(hum(T['enjoying'] + 0.3 - BEAM_ON[0], 98), BEAM_ON[0], 0.006)
SFX.add(zap(3200, 0.3), T['got1'] + 0.2, 0.008)

# S3: the rosette flies in, bounces off the glass and lands; the dice roll a double six
whoosh(ROS_IN, ROS_AT, 0.018, 500, 2400, 0.6, 0.15)
SFX.add(clink(3900, 0.7, 0.2), BOUNCE, 0.022, pan=0.15, send=0.4)
SFX.add(A.tick(1.6, 0.03, 0.3), BOUNCE, 0.015, pan=0.15)
whoosh(BOUNCE, ROS_LAND, 0.012, 1600, 500, 0.15, 0.4)
SFX.add(A.paper_flick(), ROS_LAND, 0.02, pan=0.4)
thud(ROS_LAND, 0.012, 200)
for d, (x0, x1) in zip([0, 0.09], [(-900, -300), (-820, -170)]):
    for k, tt in enumerate(dice_clicks(x0, x1, d)):
        SFX.add(A.wood_click(1.5 + 0.08 * (k % 3)), tt, 0.016, pan=-0.45 + 0.1 * d)
SFX.add(A.wood_click(1.3), DICE1 + 0.1, 0.02, pan=-0.4)
clack(0.035, DICE1 - 0.05)

# S4: five stars ping; the hourglass lands, flips, the sand runs; the magnifier slides in and glints
for k, tt in enumerate(STAR_T):
    SFX.add(A.bell(['C7', 'E7', 'G7', 'A7', 'C8'][k] if k < 4 else 2093 * 2, 0.8, 0.25), tt, 0.006, pan=-0.4 + 0.05 * k, send=0.4)
SFX.add(pop(820), T['people'] - 0.05, 0.02, pan=-0.3, send=0.2)
whoosh(H0, H1, 0.014, 1400, 400, 0.4, 0.4)
thud(H1, 0.03, 140)
SFX.add(clink(2600, 0.8, 0.3), H1 + 0.01, 0.01, pan=0.4, send=0.3)
whoosh(FLIP_H[0], FLIP_H[1], 0.02, 300, 1600, 0.3, 0.5)
SFX.add(clink(3100, 0.9, 0.3), FLIP_H[1], 0.012, pan=0.4, send=0.4)
n = int((17.3 - FLIP_H[1]) * SR)
SFX.add(A.filt(rng.standard_normal(n), 'bandpass', [2500, 8000]) * A.env_adsr(n, 0.2, 0.6) * 0.5, FLIP_H[1] + 0.05, 0.008, pan=0.4)
whoosh(M0, M1, 0.016, 400, 1400, -0.6, 0.0)
SFX.add(A.bell('B6', 1.2, 0.35), M1 + 0.1, 0.008, send=0.5)
# the case lifts away, the posts sink, the props clear
whoosh(T['enjoying'] - 0.1, T['enjoying'] + 0.7, 0.02, 300, 2000, 0.0, 0.0)
SFX.add(servo(0.6, 420, 160), T['enjoying'] + 0.05, 0.01)
SFX.add(power_down(0.5, 700, 3.0), T['enjoying'] - 0.1, 0.008)

# S5: empty plinths rise out of the floor, one after another, and their lights clack on
for k, tt in enumerate(ROW):
    SFX.add(A.rumble(0.45, 0.05, 0.25, 140), tt, 0.03 * (1 - k / 14), pan=-0.3 + k / 12)
    clack(0.04 * (1 - k / 12), tt + 0.25)

# S6: your mate's trophy rises; the lights; the poppers, confetti, fireworks
SFX.add(A.shimmer(['C6', 'G6', 'E7'], 1.2, 0.05, 1.0), MATE_UP, 0.012)
clack(0.05, T['if5'] - 0.1)
SFX.add(A.riser(LOUD - T['mate'], 300, 1800) * 0.4, T['mate'], 0.012)
popper(LOUD, -0.45, 0.06)
popper(LOUD + 0.03, 0.45, 0.06)
for k, tf in enumerate(FW):
    firework(tf, [-0.4, 0.45, 0.0][k], 0.04)
for k in range(3):
    clack(0.025, LOUD + 0.05 + 0.08 * k)

# S7: yours: confetti starts, stops dead (silence), drops; the count clicks back to zero; its light goes out
SFX.add(A.paper_flick(), C0 + 0.1, 0.012, pan=0.2)
SFX.add(A.reverse_swell(0.25, 300, 4000), FR - 0.25, 0.006)
SFX.add(A.tick(0.9, 0.04, 0.5), FR, 0.02)
whoosh(DROP, DROP + 0.5, 0.016, 1600, 200, 0.0, 0.0)
for k in range(4):
    SFX.add(A.wood_click(1.2 - 0.1 * k), DROP - 0.05 + 0.1 * k, 0.014)
SFX.add(power_down(0.6, 500, 2.5), T['count'], 0.014)
SFX.add(A.wood_click(0.7), T['count'] + 0.02, 0.016)

# S8: the card slides up; the line climbs; the mirror lights; the candle in it
SFX.add(pop(700), 32.05, 0.018, send=0.2)
n = int((T['moved'] + 0.5 - T['results']) * SR)
tt = np.arange(n) / SR
SFX.add(np.sin(2 * np.pi * np.cumsum(600 + 900 * tt / tt[-1]) / SR) * A.env_adsr(n, 0.05, 0.1) * 0.15, T['results'] - 0.05, 0.012)
SFX.add(A.shimmer(['E6', 'A6'], 1.2, 0.2, 0.9), 34.0, 0.008)
clack(0.04, 34.05)
SFX.add(noise(0.6, 400, 2000, 0.1, 0.4), T['didnt'], 0.006)

# S9: every year another trophy rises, lit; the camera rises and returns; near silence on "deserves it"
for k, tt in enumerate(YROW):
    SFX.add(A.rumble(0.4, 0.05, 0.2, 150), tt, 0.018, pan=0.1 + k / 12)
    clack(0.03 * (1 - k / 14), tt + 0.12)
    SFX.add(A.bell(['A6', 'C7', 'E7', 'G7', 'A7', 'C8'][k % 6] if k < 6 else 'E7', 0.9, 0.3), tt + 0.45, 0.004, pan=0.3, send=0.5)

# S10: the rosette comes back and stays: a satisfying pin, a soft bell, a ring of light
whoosh(ROS2_IN, ROS2_AT, 0.02, 600, 2600, 0.6, 0.0)
SFX.add(A.wood_click(1.8), ROS2_AT, 0.03)
SFX.add(A.tick(2.4, 0.02, 0.2), ROS2_AT + 0.01, 0.018)
SFX.add(A.bell('C7', 2.2, 0.8), ROS2_AT + 0.02, 0.014, send=0.6)

# S11: the card flips; a pen writes each win; a doubt cloud rolls in; the wins glow and push it away
whoosh(FLIP0, FLIP1, 0.02, 500, 2600, -0.3, 0.3)
SFX.add(A.paper_flick(), FLIP0 + 0.2, 0.02)
for tt in ROWS_T:
    for k in range(3):
        SFX.add(A.pen_scratch(0.14 + 0.06 * k), tt + 0.05 + 0.13 * k, 0.012, pan=0.05)
SFX.add(A.rumble(1.4, 0.4, 0.6, 110), CLOUD0, 0.05, pan=0.4)
SFX.add(A.reverse_swell(0.5, 500, 7000), T['doubt'] - 0.5, 0.016)
SFX.add(A.shimmer(['C6', 'G6', 'C7'], 1.6, 0.02, 1.4), T['doubt'], 0.014)
whoosh(T['doubt'] + 0.1, T['doubt'] + 0.9, 0.018, 900, 300, 0.2, 0.7)

# S12: the reflection becomes the trophy; the light flies to the crown; the system powers down
SFX.add(A.reverse_swell(MORPH1 - MORPH0, 300, 6000), MORPH0, 0.014)
SFX.add(A.bell('A6', 2.6, 1.0), MORPH1, 0.012, send=0.6)
SFX.add(A.shimmer(['A6', 'C#7', 'E7'], 1.8, 0.1, 1.4), T['proving'], 0.008)
SFX.add(A.riser(0.83, 400, 2400) * 0.5, FLY0, 0.02)
SFX.add(A.bell('A6', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
for i in range(21):
    SFX.add(A.tick(2.6, 0.015, 0.1), AT + SHUT['on'] + i * 0.035, 0.004, pan=-0.5 + i / 20)
SFX.add(power_down(2.4, 220, 1.1), AT + SHUT['down'], 0.035)
SFX.add(noise(2.4, 60, 180, 0.3, 1.5) * 0.4, AT + SHUT['down'], 0.03)
for i in range(21):
    lo, hi = SHUT['lettersOff']
    SFX.add(A.tick(1.6, 0.015, 0.12), AT + lo + (20 - i) / 20 * (hi - lo), 0.004, pan=-0.5 + i / 20)
SFX.add(A.reverse_swell(0.7, 800, 6000), AT + SHUT['swell'][0], 0.012)
SFX.add(A.bell('A7', 1.6, 0.45), AT + SHUT['pin'][0] + 0.05, 0.01, send=0.6)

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
