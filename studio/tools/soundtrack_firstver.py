"""THE FIRST VERSION IS SUPPOSED TO BE BAD: cinematic score + sound design + voice (Cryothum-style standard, 10 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra, oboe, piano and tuned percussion
from the MuseScore General SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain),
rendered with FluidSynth, mixed in numpy with our own hall reverb. F minor, resolving to F major. The idea of the music
is the idea of the video: something only gets good by being made, badly, then again.
The idea lights up as a bright celesta chord and goes to F minor as the dust settles, one falling harp note for every
month of daylight that sweeps past. "Properly good, first time" is a cold, perfect tremolo chord with nothing moving
in it. The research is six rising plucks, one per tool; the tutorial is a marimba loop that snaps back to its first
note every time the progress bar wraps; the logo is a harp glissando drawn up, wiped down and drawn up again. When
the drawer shuts, everything is muffled to one low chord. The truth: violins climb as the paper plane launches, stall
on a held note, fall in a pizzicato run and land on a deadpan low piano on "bad". The firsts are wry: a pizzicato
walk, a lopsided marimba for the clunky pot, two glockenspiel dings for the two clicks, a sighing oboe for "one was
you", a tender celesta for the one heart. "Honestly" is the oboe singing over warm strings; the messy version lands
with weight, the perfect plan lands with a tinkle. Planning rises like the arrow and drops out on "But"; the compass
is scattered celesta that never settles, ending unresolved. Putting it out brings a pulse: seven rising plucks for the
week, sparkles as people arrive, a cluster for the confusion, a swell into what they want. The chisel striking air is
near silence; the clay lands on a full chord and each cut is a note. Then the main theme: version one lands low,
every launch after it a step higher, version ten soars on violins and horns through A-flat, B-flat, C, and the final
line breathes after "version" and climbs B-flat - C to F major on "better". The music winds down with the system.
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/firstver/FirstVersion.tsx.
Mix (client, 10 Dec 2026: "more audible, but not too much"): voice -16 LUFS (placed at +0.35 s like the video),
music bed -21.5 LUFS ducking at most 4 dB under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_firstver.py <voice.wav> <out_dir> <public_wav>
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
A.reseed(20261215)
rng = np.random.default_rng(53)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'firstver')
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
    that=ws(0, 0), idea=ws(0, 1), app=ws(0, 5), its=ws(0, 6), sitting=ws(0, 8), eight=ws(0, 11), months=ws(0, 12), because=ws(1, 0),
    good1=ws(1, 6), like=ws(1, 7), properly=ws(1, 8), good2=ws(1, 9), first1=ws(1, 10), time=ws(1, 11), so=ws(2, 0), research=ws(2, 2),
    tools=ws(2, 4), watch=ws(2, 5), another=ws(2, 6), tutorial=ws(2, 7), redo=ws(2, 8), logo=ws(2, 10), again=ws(2, 11), and3=ws(3, 0),
    never=ws(3, 2), leaves=ws(3, 3), laptop=ws(3, 5), heres=ws(4, 0), truth=ws(4, 2), the4=ws(4, 3), first4=ws(4, 4), version4=ws(4, 5),
    almost=ws(4, 7), anything4=ws(4, 8), is4=ws(4, 9), bad=ws(4, 10), first5a=ws(5, 0), product=ws(5, 1), clunky=ws(5, 2), first5b=ws(5, 3),
    offer=ws(5, 4), two=ws(5, 5), clicks=ws(5, 6), one5=ws(5, 7), you5=ws(5, 9), first5c=ws(5, 10), video=ws(5, 11), mum=ws(5, 13),
    likes=ws(5, 14), and6=ws(6, 0), honestly=ws(6, 1), id=ws(6, 2), messy=ws(6, 5), over=ws(6, 8), perfect=ws(6, 10), plan6=ws(6, 11),
    day=ws(6, 13), planning=ws(7, 0), feels=ws(7, 1), progress=ws(7, 3), but7=ws(7, 4), plan7=ws(7, 6), cant7=ws(7, 7), anything7=ws(7, 10),
    put=ws(8, 0), real=ws(8, 2), out8=ws(8, 4), within=ws(8, 6), week=ws(8, 8), know=ws(8, 10), confusing=ws(8, 12), what8=ws(8, 14),
    people=ws(8, 15), want=ws(8, 17), you9=ws(9, 0), improve=ws(9, 2), something9=ws(9, 3), that9=ws(9, 4), doesnt=ws(9, 5), exist=ws(9, 6),
    v1=ws(10, 0), gives=ws(10, 2), fix=ws(10, 6), v2=ws(10, 7), better10=ws(10, 9), by=ws(10, 10), ten=ws(10, 12), you10=ws(10, 13),
    doing=ws(10, 18), make=ws(11, 0), first11=ws(11, 2), version11=ws(11, 3), let=ws(11, 4), next=ws(11, 6), better=ws(11, 9), take=ws(6, 3),
    actually=ws(8, 16), be=ws(11, 8),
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


PIANO, STR, SLOW, TREM, PIZZ, CELLO, BASS, HORN, TIMP, CHOIR, CELESTA, HARP, MARIMBA, GLOCK = 0, 48, 49, 44, 45, 42, 43, 60, 47, 52, 8, 46, 12, 9
OBOE, BSN, CLAR, FLUTE = 68, 70, 71, 73
pno, pno_l = Part(PIANO), Part(PIANO)
vln, pad, trem, pizz, vc, cb = Part(STR), Part(SLOW), Part(TREM), Part(PIZZ), Part(CELLO), Part(BASS)
hn, timp, choir, cel, harp, mar, glk = Part(HORN), Part(TIMP), Part(CHOIR), Part(CELESTA), Part(HARP), Part(MARIMBA), Part(GLOCK)
cla, bsn, flt = Part(CLAR), Part(BSN), Part(FLUTE)


def up(nm, k=1):
    return nm[:-1] + str(int(nm[-1]) + k)


def chord(t0, t1, root, notes, v=50, horn=False, cello=True):
    pad.n(t0, t1 - t0 + 0.08, notes, v)
    cb.n(t0, t1 - t0, root, v + 8)
    if cello:
        vc.n(t0, t1 - t0, up(root), v)
    if horn:
        hn.n(t0, t1 - t0, notes[1:3], v - 4)


def ostinato(part, t0, t1, step, pats, v0, v1):
    """pats: list of (t_start, [notes]) harmony blocks; plays the block's figure in even steps"""
    t, k = t0, 0
    while t < t1 - 0.02:
        fig = [p for p in pats if p[0] <= t + 1e-6][-1][1]
        u = (t - t0) / max(1e-6, t1 - t0)
        st = step(t) if callable(step) else step
        part.n(t, st * 0.9, fig[k % len(fig)], v0 + (v1 - v0) * u)
        t += st
        k += 1


def hsh(n):
    s = np.sin(n * 127.1 + 311.7) * 43758.5453
    return s - np.floor(s)


# ---- event times shared with the picture (src/firstver/FirstVersion.tsx)
IDEA = T['idea'] - 0.08
SWEEP = [T['its'] + 0.02 + 0.215 * k + 0.25 for k in range(8)]  # the middle of each daylight sweep
TOOL_T = [T['research'] - 0.12 + 0.105 * i for i in range(6)]
LOOPS = []
_t = T['watch']
while _t < T['redo'] - 0.1:
    LOOPS.append(_t)
    _t += 0.52
LAND1 = T['and3'] + 0.12
SHUT1 = T['never'] + 0.3
MESSY_LAND, PLAN_LAND = T['messy'] + 0.08, T['perfect'] + 0.18
ROLL_LAND = T['planning'] - 0.08
OUT_LAND = T['out8'] + 0.25
WEEK = [T['within'] - 0.05 + (T['week'] + 0.3 - T['within']) * i / 6 for i in range(7)]
AIR = [T['improve'], T['something9'], T['that9'] + 0.05]
CLAY_AT = T['exist'] + 0.28
CARVE = [47.75, 48.05, 48.35]
FLS = [dict(t0=T['v1'] + 0.05, dur=0.82, crash=True), dict(t0=T['v2'] - 0.02, dur=1.0, crash=False)]
FLS += [dict(t0=T['by'] - 0.05 + 0.2 * k, dur=0.95 + 0.07 * k, crash=False) for k in range(7)]
FLS += [dict(t0=T['you10'] - 0.08, dur=1.8, crash=False)]
V1_CRASH = FLS[0]['t0'] + FLS[0]['dur']
LIGHTS = [0.05, T['good1'] - 0.12, 9.55, T['watch'] - 0.4, T['redo'] - 0.45, 14.55, 17.3, T['bad'] - 0.02, 22.0, T['first5b'] - 0.25,
          T['first5c'] - 0.3, 29.25, 34.2, 38.5, T['out8'] + 0.22, 43.85, 48.2, T['by'] - 0.2]
FLY0 = AT - 0.95
obo = Part(OBOE)

# S1 (0 - 4.7): the idea lights up as a bright celesta chord; F major goes to F minor as the dust settles; one falling
# harp note for every month of daylight that sweeps past
cb.n(0.15, 4.55, 'F1', 34)
pad.n(0.1, T['its'] - 0.05, ['F3', 'A3', 'C4', 'G4'], 40)
pad.n(T['its'] - 0.1, 4.8 - T['its'], ['F3', 'Ab3', 'C4', 'G4'], 40)
pad.expr([(0, 40), (T['idea'], 70), (T['its'], 74), (4.0, 64), (4.7, 50)])
cel.n(IDEA, 1.8, ['F5', 'A5', 'C6', 'G6'], 40)
for i, nm in enumerate(['F4', 'A4', 'C5', 'F5', 'A5']):
    harp.n(IDEA + 0.03 + i * 0.06, 1.2, nm, 42 + i)
for k, (tt, nm) in enumerate(zip(SWEEP, ['C6', 'Bb5', 'Ab5', 'G5', 'F5', 'Eb5', 'Db5', 'C5'])):
    harp.n(tt - 0.1, 0.7, nm, 42 - k)
    cel.n(tt - 0.08, 0.3, nm, 16)
pno_l.n(T['eight'] - 0.03, 1.6, ['F2', 'C3'], 40)
pno.n(T['months'] - 0.03, 1.2, ['Ab4', 'C5'], 34)

# S2 (4.7 - 9.35): "properly good, first time": a cold, perfect tremolo chord with nothing moving in it; the rope
chord(4.7, T['good1'] - 0.12, 'F1', ['F2', 'C3', 'Ab3'], 34, cello=False)
H2 = [(T['good1'] - 0.12, 'Db1', ['Db3', 'F3', 'Ab3', 'C4']), (T['properly'] - 0.1, 'Bb1', ['Bb2', 'Db3', 'F3']), (T['first1'] - 0.1, 'Gb1', ['Gb2', 'Bb2', 'Db3', 'F3'])]
for (t0, r, nts), nxt in zip(H2, [h[0] for h in H2[1:]] + [9.35]):
    chord(t0, nxt, r, nts, 38, cello=False)
    trem.n(t0, nxt - t0, [up(x) for x in nts[1:]], 34)
pad.expr([(4.7, 50), (T['good1'], 64), (9.3, 60)])
trem.expr([(T['good1'] - 0.12, 20), (T['good1'] + 0.4, 60), (T['properly'], 50), (T['first1'], 66), (9.2, 40), (9.33, 0), (9.4, 100)])
glk.n(T['good1'] - 0.1, 0.8, 'F6', 30)
glk.n(T['good2'] + 0.02, 0.8, 'Ab6', 26)
pizz.n(T['properly'] + 0.12, 0.3, 'Bb1', 54)
harp.n(T['properly'] + 0.14, 0.8, ['Bb2', 'F3'], 40)
vln.n(T['time'] - 0.02, 1.25, 'C6', 36)
vln.expr([(T['time'] - 0.02, 60), (9.2, 40), (9.3, 0), (9.35, 100)])
cel.n(T['time'] + 0.05, 1.0, 'C7', 28)

# S3 (9.35 - 14.65): six rising plucks for the tools; the tutorial is a marimba loop that snaps back every time the
# progress bar wraps; the logo is a harp glissando drawn up, wiped down, drawn up again
H3 = [(9.35, 'F1', ['F2', 'C3', 'Ab3']), (T['watch'] - 0.1, 'Db1', ['Db3', 'F3', 'Ab3']), (T['redo'] - 0.1, 'Bb1', ['Bb2', 'Db3', 'F3']), (T['again'] - 0.1, 'C2', ['C3', 'E3', 'G3', 'Bb3'])]
for (t0, r, nts), nxt in zip(H3, [h[0] for h in H3[1:]] + [14.65]):
    chord(t0, nxt, r, nts, 40, cello=False)
pad.expr([(9.35, 56), (12.8, 66), (14.4, 60), (14.65, 50)])
ostinato(vc, 9.6, 14.5, 0.26, [(0, ['F2', 'F2', 'C3', 'F2']), (T['watch'] - 0.1, ['Db2', 'Db2', 'Ab2', 'Db2']), (T['redo'] - 0.1, ['Bb1', 'Bb1', 'F2', 'Bb1']),
                                (T['again'] - 0.1, ['C2', 'C2', 'G2', 'C2'])], 34, 44)
for i, (tt, nm) in enumerate(zip(TOOL_T, ['F4', 'G4', 'Ab4', 'Bb4', 'C5', 'Db5'])):
    harp.n(tt + 0.12, 0.5, nm, 44 + i)
    pizz.n(tt + 0.12, 0.15, nm, 40)
for lt0 in LOOPS:
    for j, nm in enumerate(['F5', 'Ab5', 'C6', 'Ab5']):
        tt = lt0 + 0.13 * j
        if tt < T['redo'] - 0.1:
            mar.n(tt, 0.12, nm, 46 if j == 0 else 40)
    glk.n(lt0, 0.2, 'F6', 20)


def gliss(t0, t1, notes, v=40):
    for i, nm in enumerate(notes):
        harp.n(t0 + (t1 - t0) * i / max(1, len(notes) - 1), 0.4, nm, v)


SCALE = ['F4', 'G4', 'Ab4', 'Bb4', 'C5', 'Db5', 'Eb5', 'F5']
gliss(T['redo'] - 0.05, T['logo'] + 0.12, SCALE, 40)
gliss(T['logo'] + 0.16, T['again'] - 0.06, SCALE[::-1], 34)
gliss(T['again'], T['again'] + 0.55, SCALE, 42)

# S4 (14.65 - 17.4): the idea drops into the drawer (one celesta note); the drawer shuts and everything is muffled to
# one low held chord; the light leaking out is a faint high string note
chord(14.65, SHUT1, 'F1', ['F2', 'C3', 'Ab3', 'Eb4'], 38, cello=False)
cel.n(LAND1, 0.9, ['C6', 'F6'], 34)
harp.n(LAND1 + 0.02, 0.9, 'Ab4', 34)
pno_l.n(SHUT1, 2.6, ['F1', 'F2'], 46)
pad.n(SHUT1, 17.35 - SHUT1, ['F2', 'C3', 'Ab3'], 34)
cb.n(SHUT1, 17.3 - SHUT1, 'F1', 30)
pad.expr([(14.65, 50), (SHUT1 - 0.03, 58), (SHUT1, 30), (16.2, 26), (17.3, 0), (17.38, 100)])
vln.n(SHUT1 + 0.05, 1.5, 'C6', 22)
vln.expr([(SHUT1, 40), (17.2, 0), (17.35, 100)])

# S5 (17.4 - 22.3): "here's the truth" on a plain piano; violins climb as the plane launches, stall on a held note,
# fall in a pizzicato run and land on a deadpan low piano on "bad"
pno.n(T['heres'] - 0.03, 0.6, 'C5', 44)
pno.n(T['truth'] - 0.03, 1.0, ['Ab4', 'F4'], 40)
pno_l.n(T['heres'] - 0.03, 1.6, ['Db2', 'Ab2'], 40)
H5 = [(17.4, 'Db1', ['Db3', 'F3', 'Ab3']), (T['first4'] - 0.05, 'Bb1', ['Bb2', 'Db3', 'F3']), (T['almost'] - 0.05, 'C2', ['C3', 'E3', 'G3', 'Bb3'])]
for (t0, r, nts), nxt in zip(H5, [h[0] for h in H5[1:]] + [T['bad'] - 0.06]):
    chord(t0, nxt, r, nts, 40)
pad.expr([(17.4, 40), (T['first4'], 60), (T['almost'], 80), (T['bad'] - 0.1, 86), (T['bad'] - 0.06, 0), (T['bad'], 100)])
trem.n(T['first4'] - 0.05, T['bad'] - T['first4'], ['C4', 'G4'], 40)
trem.expr([(T['first4'] - 0.05, 20), (T['almost'], 80), (T['is4'], 90), (T['bad'] - 0.08, 70), (T['bad'] - 0.05, 0), (T['bad'], 100)])
for tt, d, nm in [(T['first4'] - 0.05, 0.4, 'C5'), (T['version4'] - 0.03, 0.5, 'Db5'), (T['version4'] + 0.45, 0.2, 'Eb5'), (T['almost'] - 0.05, 0.85, 'F5')]:
    vln.n(tt, d, nm, 56)
RUN = ['G4', 'F4', 'E4', 'D4', 'C4', 'Bb3', 'G3']
for i, nm in enumerate(RUN):
    pizz.n(T['is4'] + 0.05 + i * (T['bad'] - 0.17 - T['is4']) / 6, 0.12, nm, 54 - 2 * i)
pno_l.n(T['bad'] - 0.01, 2.2, ['F1', 'F2'], 66)
pno.n(T['bad'] - 0.01, 1.8, ['C3', 'F3', 'Ab3'], 48)
timp.n(T['bad'] - 0.01, 1.2, 'F2', 72)

# S6 (22.3 - 28.95): the firsts are wry: a pizzicato walk, a lopsided marimba for the clunky pot, two glockenspiel
# dings for the two clicks, a sighing oboe for "one was you", a tender celesta for the one heart
H6 = [(22.3, 'F1', ['F2', 'C3', 'Ab3']), (T['first5b'] - 0.1, 'Db1', ['Db3', 'F3', 'Ab3']), (T['one5'] - 0.1, 'Bb1', ['Bb2', 'Db3', 'F3']),
      (T['first5c'] - 0.1, 'Eb1', ['Eb3', 'G3', 'Bb3']), (T['mum'] - 0.1, 'Ab1', ['Ab2', 'Eb3', 'C4'])]
for (t0, r, nts), nxt in zip(H6, [h[0] for h in H6[1:]] + [28.95]):
    chord(t0, nxt, r, nts, 36, cello=False)
pad.expr([(22.3, 40), (28.9, 52)])
WALK = [(22.3, ['F2', 'Ab2', 'C3', 'Ab2']), (T['first5b'] - 0.1, ['Db3', 'F3', 'Ab2', 'F3']), (T['one5'] - 0.1, ['Bb2', 'Db3', 'F3', 'Db3']),
        (T['first5c'] - 0.1, ['Eb3', 'G3', 'Bb2', 'G3']), (T['mum'] - 0.1, ['Ab2', 'C3', 'Eb3', 'C3'])]
ostinato(pizz, 22.45, 28.85, 0.3, WALK, 40, 46)
for i, nm in enumerate(['F4', 'G4', 'Ab4', 'C5', 'F5']):
    mar.n(T['first5a'] - 0.05 + i * 0.1, 0.2, nm, 44)
for tt, nm in [(T['clunky'] - 0.02, 'C5'), (T['clunky'] + 0.16, 'B4'), (T['clunky'] + 0.27, 'C5'), (T['clunky'] + 0.52, 'Ab4')]:
    mar.n(tt, 0.25, nm, 50)
glk.n(T['two'] + 0.02, 0.6, 'C6', 40)
glk.n(T['clicks'] + 0.02, 0.6, 'C6', 36)
for i, nm in enumerate(['Ab4', 'G4', 'F4']):
    obo.n(T['one5'] + 0.05 + i * 0.28, 0.32 if i < 2 else 0.8, nm, 52 - 3 * i)
cel.n(T['likes'] + 0.02, 1.2, ['C6', 'F6'], 36)
harp.n(T['likes'] + 0.04, 1.0, 'Ab5', 34)

# S7 (28.95 - 34.45): "honestly": the oboe sings over warm strings in A-flat; the messy version lands with weight, the
# perfect plan with a tinkle; E-flat to A-flat on "any day"
H7 = [(28.95, 'Ab1', ['Ab2', 'Eb3', 'C4']), (T['messy'] - 0.1, 'Db1', ['Db3', 'F3', 'Ab3', 'C4']), (T['over'] - 0.1, 'F1', ['F2', 'C3', 'Ab3']),
      (T['perfect'] - 0.1, 'Eb1', ['Eb3', 'G3', 'Bb3']), (T['day'] - 0.1, 'Ab1', ['Ab2', 'Eb3', 'C4'])]
for (t0, r, nts), nxt in zip(H7, [h[0] for h in H7[1:]] + [34.45]):
    chord(t0, nxt, r, nts, 44)
pad.expr([(28.95, 52), (T['messy'], 72), (33.9, 74), (34.4, 50)])
for tt, d, nm in [(T['honestly'] - 0.05, 0.85, 'Eb5'), (T['id'] - 0.03, 0.16, 'C5'), (T['take'] - 0.03, 0.3, 'Db5'), (T['messy'] - 0.05, 1.0, 'F5'),
                  (T['over'] - 0.05, 0.4, 'Eb5'), (T['perfect'] - 0.05, 0.36, 'G4'), (T['plan6'] - 0.03, 0.3, 'Bb4'), (T['day'] - 0.05, 0.75, 'Ab4')]:
    obo.n(tt, d, nm, 56)
pno_l.n(MESSY_LAND, 1.8, ['Db2', 'Ab2'], 58)
vc.n(MESSY_LAND, 1.2, 'Db3', 50)
glk.n(PLAN_LAND, 0.25, 'Eb7', 18)
pno.n(T['day'] - 0.05, 1.4, ['Ab3', 'C4', 'Eb4'], 42)
for i, nm in enumerate(['Ab3', 'C4', 'Eb4', 'Ab4', 'C5']):
    harp.n(T['day'] - 0.04 + i * 0.07, 0.9, nm, 38)

# S8 (34.45 - 38.75): planning rises like the arrow, drops out on "But"; the compass is scattered celesta that never
# settles; "anything" ends unresolved
chord(34.45, T['feels'] - 0.1, 'Db1', ['Db3', 'Ab3', 'F4'], 40, cello=False)
chord(T['feels'] - 0.1, T['but7'] - 0.04, 'Eb1', ['Eb3', 'Bb3', 'G4'], 44, cello=False)
pad.expr([(34.45, 50), (T['feels'], 60), (T['progress'] + 0.3, 92), (T['but7'] - 0.06, 96), (T['but7'] - 0.03, 0), (T['but7'], 100)])
for i, nm in enumerate(['Eb4', 'G4', 'Bb4', 'Eb5', 'G5', 'Bb5', 'Eb6']):
    harp.n(T['feels'] - 0.05 + i * (T['progress'] + 0.35 - T['feels']) / 6, 0.6, nm, 40 + 2 * i)
vln.n(T['feels'] - 0.1, T['but7'] - T['feels'] + 0.06, ['G5', 'Bb4'], 50)
vln.expr([(T['feels'] - 0.1, 30), (T['progress'] + 0.3, 96), (T['but7'] - 0.05, 100), (T['but7'] - 0.02, 0), (T['but7'] + 0.02, 100)])
vc.n(T['but7'], 1.5, 'Eb2', 26)
_t, _k = T['but7'] + 0.12, 0
while _t < T['anything7'] + 0.5:
    cel.n(_t, 0.18, ['F6', 'Ab6', 'C7', 'Eb6', 'Bb6', 'G6', 'Db7'][int(hsh(_k * 2.3) * 7)], 22 + int(6 * hsh(_k * 1.1)))
    _t += 0.13 + 0.06 * hsh(_k * 3.7)
    _k += 1
pad.n(T['anything7'] - 0.05, 38.75 - T['anything7'], ['Bb2', 'Eb3', 'F3', 'Ab3'], 34)
cb.n(T['anything7'] - 0.05, 38.7 - T['anything7'], 'Bb1', 34)
harp.n(T['anything7'] - 0.02, 1.0, ['Bb3', 'Eb4', 'F4'], 36)

# S9 (38.75 - 43.7): putting it out brings a pulse: the idea lifts out of the drawer, seven rising plucks for the week,
# sparkles as people arrive, a cluster for the confusion, a swell into what they actually want
H9 = [(38.75, 'F1', ['F2', 'C3', 'Ab3']), (T['out8'] - 0.1, 'Db1', ['Db3', 'F3', 'Ab3']), (T['know'] - 0.1, 'Ab1', ['Ab2', 'Eb3', 'C4']),
      (T['confusing'] - 0.05, 'Bb1', ['Bb2', 'Db3', 'F3']), (T['what8'] - 0.1, 'Eb1', ['Eb3', 'G3', 'Bb3', 'D4'])]
for (t0, r, nts), nxt in zip(H9, [h[0] for h in H9[1:]] + [43.7]):
    chord(t0, nxt, r, nts, 42, horn=t0 > 42, cello=False)
pad.expr([(38.75, 52), (T['know'], 66), (T['confusing'], 60), (T['what8'], 70), (43.3, 92), (43.65, 60), (43.7, 100)])
ostinato(vc, 38.85, T['want'] + 0.2, 0.26, [(0, ['F2', 'C3']), (T['out8'] - 0.1, ['Db2', 'Ab2']), (T['know'] - 0.1, ['Ab2', 'Eb3']),
                                           (T['confusing'] - 0.05, ['Bb2', 'F3']), (T['what8'] - 0.1, ['Eb2', 'Bb2'])], 36, 50)
for i, nm in enumerate(['Ab4', 'C5', 'F5']):
    harp.n(T['real'] - 0.05 + i * 0.12, 0.6, nm, 40)
cel.n(OUT_LAND, 1.0, ['F6', 'C7'], 34)
for i, (tt, nm) in enumerate(zip(WEEK, ['F4', 'G4', 'Ab4', 'Bb4', 'C5', 'Db5', 'Eb5'])):
    pizz.n(tt + 0.03, 0.2, nm, 46 + i)
    harp.n(tt + 0.03, 0.5, up(nm), 34)
for k in range(10):
    cel.n(T['know'] - 0.25 + 0.07 * k + 0.04 * hsh(k * 5.1), 0.3, ['Ab5', 'C6', 'Eb6', 'F6', 'Ab6'][k % 5], 24)
harp.n(T['confusing'] + 0.02, 0.6, ['E4', 'F4', 'Gb4'], 40)
for tt, d, nm in [(T['what8'] - 0.05, 0.3, 'Bb4'), (T['people'] - 0.03, 0.5, 'Eb5'), (T['actually'] - 0.03, 0.12, 'F5'), (T['want'] - 0.05, 1.0, 'G5')]:
    vln.n(tt, d, [nm, up(nm, -1)], 58)
hn.n(T['want'] - 0.05, 1.0, ['G3', 'Bb3', 'Eb4'], 52)

# S10 (43.7 - 48.45): the chisel strikes air: a hollow open fifth, one low note, a "huh?"; the clay lands on a full
# chord; every cut is a note
pno_l.n(43.85, 2.8, ['F1', 'F2'], 46)
pad.n(43.9, T['doesnt'] - 43.9, ['F3', 'C4'], 28)
cb.n(43.9, CLAY_AT - 43.9, 'F1', 30)
trem.n(43.95, 2.0, 'C6', 18)
pizz.n(T['doesnt'] + 0.02, 0.2, 'C4', 40)
pizz.n(T['doesnt'] + 0.25, 0.2, 'Db4', 38)
chord(CLAY_AT - 0.02, 48.5, 'Db1', ['Db3', 'F3', 'Ab3', 'C4'], 46)
pad.expr([(43.9, 50), (CLAY_AT - 0.05, 50), (CLAY_AT, 80), (48.45, 70)])
pno_l.n(CLAY_AT - 0.02, 2.0, ['Db1', 'Db2'], 62)
pno.n(CLAY_AT - 0.02, 1.8, ['F3', 'Ab3', 'Db4', 'F4'], 52)
for i, nm in enumerate(['Db4', 'F4', 'Ab4', 'Db5', 'F5']):
    harp.n(CLAY_AT + i * 0.05, 1.0, nm, 44)
for tt, nm in zip(CARVE, ['F5', 'Ab5', 'C6']):
    mar.n(tt, 0.3, nm, 52)

# S11 (48.45 - 56.7): the main theme: version one lands low, every launch after it a step higher; version ten soars
# on violins and horns; A-flat - B-flat - C7 with choir through "you actually know what you're doing"
H11 = [(48.5, 'F1', ['F2', 'C3', 'Ab3']), (T['gives'] - 0.1, 'Db1', ['Db3', 'F3', 'Ab3']), (T['fix'] - 0.1, 'Bb1', ['Bb2', 'Db3', 'F3']), (T['v2'] - 0.1, 'C2', ['C3', 'E3', 'G3']),
       (T['by'] - 0.1, 'Ab1', ['Ab2', 'Eb3', 'C4']), (T['ten'] - 0.1, 'Bb1', ['Bb2', 'D3', 'F3']), (T['you10'] - 0.1, 'C2', ['C3', 'G3', 'Bb3', 'E4'])]
for (t0, r, nts), nxt in zip(H11, [h[0] for h in H11[1:]] + [T['make'] - 0.06]):
    chord(t0, nxt, r, nts, 48, horn=t0 > 52)
    if t0 > 52:
        choir.n(t0, nxt - t0 + 0.05, nts[1:], 40)
pad.expr([(48.5, 60), (T['by'], 80), (T['you10'], 96), (T['make'] - 0.3, 100), (T['make'] - 0.07, 80)])
pno_l.n(V1_CRASH, 1.4, ['F1', 'C2'], 56)
cel.n(T['fix'] + 0.05, 1.0, ['C7', 'F7'], 32)
LAUNCH = ['G4', 'C5', 'Db5', 'Eb5', 'F5', 'G5', 'Ab5', 'Bb5', 'C6', 'F6']
for k, f in enumerate(FLS):
    (harp if k in (0, 9) else cel).n(f['t0'] + 0.02, 0.6, LAUNCH[k], 44 if k in (0, 9) else 30 + k)
    if 1 <= k <= 8:
        glk.n(f['t0'] + 0.04, 0.3, LAUNCH[k], 20 + k)
ostinato(harp, T['v2'], T['you10'] - 0.15, 0.25, [(h[0], [h[2][0], h[2][1], h[2][2], up(h[2][1])]) for h in H11], 30, 42)
ostinato(pizz, T['by'] - 0.1, T['make'] - 0.1, 0.25, [(T['by'] - 0.1, ['Ab2', 'Eb3']), (T['ten'] - 0.1, ['Bb2', 'F3']), (T['you10'] - 0.1, ['C3', 'G3'])], 40, 54)
for tt, d, nm in [(T['v1'] - 0.03, 0.9, 'C5'), (T['gives'] - 0.05, 0.9, 'Db5'), (T['fix'] - 0.05, 0.9, 'F5'), (T['v2'] - 0.05, 1.1, 'E5'),
                  (T['by'] - 0.05, 0.55, 'Eb5'), (T['ten'] - 0.05, 0.9, 'F5')]:
    vln.n(tt, d, [nm, up(nm, -1)], 60)
for tt, d, nm in [(T['you10'] - 0.08, 0.5, 'E5'), (T['you10'] + 0.42, 0.5, 'G5'), (T['you10'] + 0.92, T['make'] - T['you10'] - 1.05, 'C6')]:
    vln.n(tt, d, [nm, up(nm, -1)], 70)
hn.n(T['you10'] - 0.08, T['make'] - T['you10'], ['E4', 'G4'], 58)
timp.n(T['you10'] - 0.1, 0.8, 'C3', 50)
vln.expr([(48.5, 80), (T['you10'], 110), (T['make'] - 0.1, 100)])

# S12 (56.7 - AT): the final line: D-flat - C7sus, a breath after "version"; B-flat - C7 -> F major on "better"; it winds
# down with the system
H12 = [(T['make'] - 0.06, 'Db1', ['Db3', 'F3', 'Ab3', 'C4']), (T['first11'] - 0.06, 'C2', ['C3', 'F3', 'G3', 'Bb3'])]
BREATH = T['version11'] + 0.4
for (t0, r, nts), nxt in zip(H12, [H12[1][0], BREATH]):
    chord(t0, nxt, r, nts, 54, horn=True)
    choir.n(t0, nxt - t0 + 0.05, nts[1:], 42)
H12b = [(T['let'] - 0.06, 'Bb1', ['Bb2', 'D3', 'F3', 'D4']), (T['next'] - 0.06, 'C2', ['C3', 'E3', 'G3', 'Bb3'])]
for (t0, r, nts), nxt in zip(H12b, [H12b[1][0], T['better'] - 0.04]):
    chord(t0, nxt, r, nts, 58, horn=True)
    choir.n(t0, nxt - t0 + 0.05, nts[1:], 46)
for tt, d, nm in [(T['make'] - 0.06, 0.45, 'Ab5'), (T['first11'] - 0.06, 0.4, 'G5'), (T['version11'] - 0.04, 0.45, 'F5'),
                  (T['let'] - 0.06, 0.3, 'D5'), (T['next'] - 0.06, 0.3, 'E5'), (T['be'] - 0.05, T['better'] - T['be'], 'G5')]:
    vln.n(tt, d, [nm, up(nm, -1)], 66)
FIN = T['better'] - 0.04
F_MAJ = ['F3', 'A3', 'C4', 'F4', 'A4', 'C5']
END = AT + SHUT['warpEnd'] - FIN
pad.n(FIN, END + 0.6, F_MAJ, 70)
vln.n(FIN, END, ['A5', 'F5'], 74)
hn.n(FIN, 3.4, ['F3', 'A3', 'C4'], 64)
choir.n(FIN, END, ['F4', 'A4', 'C5'], 52)
cb.n(FIN, END, 'F1', 70)
vc.n(FIN, END, ['F2', 'C3'], 62)
obo.n(FIN + 0.1, 2.4, 'A5', 36)
for i in range(10):
    timp.n(FIN - 0.6 + i * 0.06, 0.06, 'C3', 34 + 3 * i)
timp.n(FIN, 1.5, 'F2', 84)
for i, nm in enumerate(['F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5']):
    harp.n(FIN - 0.25 + i * 0.04, 2.4, nm, 56)
pno.n(FIN, 3.0, ['F2', 'C3', 'F3', 'A3'], 56)
cel.n(FIN + 0.4, 1.4, ['C7', 'F7'], 36)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(T['make'] - 0.06, 96), (FIN - 0.1, 112), (FIN + 0.1, 124), (AT + SHUT['down'], 96), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for tt, nm in [(AT + 0.3, 'A6'), (AT + 1.15, 'F6'), (AT + 2.25, 'C6'), (AT + 3.7, 'A5')]:
    pno.n(tt, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'F7', 30)
print('rendering orchestra stems...')
S = {
    'piano': render([pno, pno_l], 'piano', 0.75),
    'strings': render([vln, pad, trem, pizz, vc, cb], 'strings', 0.6),
    'brass': render([hn, choir], 'brass', 0.55),
    'perc': render([timp, cel, harp, mar, glk], 'perc', 0.6),
    'woods': render([obo], 'woods', 0.6),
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


# ---------------------------------------------------------------- FirstVersion-specific sound sources
def swish(t, dur=0.35, g=0.006, pan=0.0):  # something moving through air
    SFX.add(noise(dur, 900, 5000, dur * 0.4, dur * 0.5), t, g, pan=pan, send=0.2)


def slide(t, dur=0.4, g=0.01, pan=0.0):  # a wooden drawer running
    SFX.add(noise(dur, 300, 2200, dur * 0.3, dur * 0.4) * 0.7, t, g, pan=pan)
    SFX.add(A.wood_click(0.9), t + dur * 0.9, g * 0.5, pan=pan)


def pen(t0, t1, g=0.012, pan=-0.1):
    t = t0
    while t < t1:
        SFX.add(A.pen_scratch(0.2), t, g, pan=pan)
        t += 0.17


def eraser(t0, t1, g=0.008, pan=0.2):
    t = t0
    while t < t1:
        SFX.add(noise(0.09, 300, 1800, 0.02, 0.05), t, g, pan=pan)
        t += 0.1


def tink(t, g=0.012, pan=0.0, f=4200):  # glass: the bulb
    SFX.add(clink(f, 0.5, 0.08), t, g, pan=pan, send=0.3)


def silk(t, dur=1.4, g=0.003, pan=-0.2):  # a cobweb spun: faint high air
    SFX.add(noise(dur, 5000, 11000, dur * 0.4, dur * 0.5), t, g, pan=pan, send=0.3)


def rustle(t, dur=0.4, g=0.01, pan=0.0):  # paper moving
    SFX.add(noise(dur, 1500, 7000, dur * 0.2, dur * 0.5) * 0.7, t, g, pan=pan, send=0.15)
    for _ in range(int(dur * 18)):
        SFX.add(A.tick(2.2 + 0.5 * rng.random(), 0.006, 0.05), t + dur * rng.random(), g * 0.25, pan=pan)


def crumple(t, g=0.02, pan=0.0):
    for k in range(14):
        SFX.add(noise(0.03, 1200, 8000, 0.001, 0.025), t + 0.012 * k + 0.02 * rng.random(), g * (0.5 + 0.5 * rng.random()), pan=pan)


def flutter(t0, t1, g=0.004, pan=0.0):  # paper wings in the air
    t = t0
    while t < t1:
        SFX.add(noise(0.05, 900, 4000, 0.005, 0.04), t, g * (0.6 + 0.4 * rng.random()), pan=pan)
        t += 0.06 + 0.03 * rng.random()


def paper_land(t, g=0.012, pan=0.0):
    SFX.add(noise(0.18, 800, 5000, 0.002, 0.15) * 0.6, t, g, pan=pan, send=0.15)
    SFX.add(A.tick(1.9, 0.01, 0.2), t, g * 0.6, pan=pan)


def clay_slap(t, g=0.03, pan=0.0):
    SFX.add(noise(0.1, 150, 1500, 0.001, 0.08), t, g, pan=pan, send=0.15)
    SFX.add(A.boom(0.45, 0.35, 110, 60, 0.08), t, g, pan=pan)


def wheel_hum(t0, t1, g=0.006, pan=-0.3):  # the potter's wheel turning
    n = int((t1 - t0) * SR)
    tt = np.arange(n) / SR
    y = (np.sin(2 * np.pi * 72 * tt) * 0.5 + np.sin(2 * np.pi * 144 * tt) * 0.2) * (1 + 0.3 * np.sin(2 * np.pi * 1.5 * tt))
    y = y + A.filt(rng.standard_normal(n), 'bandpass', [300, 1200]) * 0.15
    SFX.add(y * A.env_adsr(n, 0.3, 0.6), t0, g, pan=pan)


def mclick(t, g=0.012, pan=0.2):  # a mouse click
    SFX.add(A.tick(2.7, 0.01, 0.5), t, g, pan=pan)
    SFX.add(A.tick(2.4, 0.01, 0.4), t + 0.06, g * 0.7, pan=pan)


def counter(t, g=0.02, pan=0.1):  # a tally counter: spring, then the digit wheel
    SFX.add(A.tick(1.5, 0.03, 0.6), t, g, pan=pan)
    SFX.add(clink(3600, 0.25, 0.04), t + 0.005, g * 0.4, pan=pan)
    SFX.add(A.tick(2.2, 0.015, 0.3), t + 0.07, g * 0.5, pan=pan)


def clank(t, g=0.03, pan=0.0, f=900):  # a brass pan taking weight
    SFX.add(clink(f, 1.2, 0.35), t, g * 0.6, pan=pan, send=0.35)
    SFX.add(A.boom(0.4, 0.5, 120, 65, 0.12), t, g * 0.7, pan=pan)


def ratchet(t, dur=0.3, g=0.006, pan=0.0, step=0.05):  # the compass needle that can't settle
    k = 0
    while k * step < dur:
        SFX.add(A.tick(2.2 + 0.15 * (k % 2), 0.01, 0.2), t + k * step, g * (0.6 + 0.4 * (k % 2)), pan=pan)
        k += 1


def tap(t, g=0.02, pan=0.0):  # chisel into clay: a muffled knock
    SFX.add(A.wood_click(0.9), t, g, pan=pan, send=0.2)
    SFX.add(A.boom(0.25, 0.25, 140, 90, 0.05), t, g * 0.6, pan=pan)


def chip(t, g=0.008, pan=0.0):
    for k in range(4):
        SFX.add(A.tick(2.3 + 0.5 * rng.random(), 0.008, 0.08), t + 0.03 + 0.06 * k + 0.03 * rng.random(), g * (1 - k / 5), pan=pan + 0.3 * (rng.random() - 0.5))


def bloop(t, g=0.006, pan=0.0, f=520):  # a confused little sound
    n = int(0.22 * SR)
    tt = np.arange(n) / SR
    fr = f * (1 + 0.25 * np.sin(2 * np.pi * 9 * tt)) * (1 - 0.3 * tt / 0.22)
    SFX.add(np.sin(2 * np.pi * np.cumsum(fr) / SR) * A.env_adsr(n, 0.01, 0.1), t, g, pan=pan)


# ---------------------------------------------------------------- cues (same times as the picture)
for i, tt in enumerate(LIGHTS):
    clack(0.03 if i else 0.02, tt)
# A: the idea lights up, gathers dust and a cobweb; eight months of daylight; the empty frame; the rope
tink(IDEA, 0.014, -0.25, 4400)
SFX.add(hum(1.6, 120, 1.0), IDEA, 0.004, pan=-0.25)
silk(T['its'] - 0.2, T['months'] + 0.45 - T['its'], 0.003, -0.15)
for tt in SWEEP:
    SFX.add(A.whoosh(0.5, 300, 900, -0.5, 0.5) * 0.25, tt - 0.25, 0.004)
SFX.add(A.shimmer(['C7'], 0.8, 0.02, 0.6), T['time'] + 0.05, 0.004)
for k, s in enumerate([-0.3, 0.3]):
    thud(T['properly'] + 0.15 + 0.06 * k, 0.01, 140)
    SFX.add(clink(1900 + 200 * k, 0.6, 0.15), T['properly'] + 0.17 + 0.06 * k, 0.006, pan=s, send=0.3)
swish(T['properly'] - 0.02, 0.45, 0.006, 0.1)
# B: the tools, the tutorial loop, the logo drawn, wiped and drawn again
SFX.add(A.boom(0.3, 0.4, 100, 60, 0.1), 9.95, 0.01)
for i, tt in enumerate(TOOL_T):
    SFX.add(A.tick(2.0 + 0.12 * i, 0.02, 0.4), tt + 0.12, 0.012, pan=-0.35)
SFX.add(A.blip(1320, 0.2), T['watch'] - 0.35, 0.006)
for lt0 in LOOPS:
    SFX.add(A.blip(1760, 0.12), lt0, 0.004, pan=0.05)
thud(T['redo'] - 0.1, 0.01, 120)
pen(T['redo'] - 0.05, T['logo'] + 0.12, 0.012, 0.35)
eraser(T['logo'] + 0.16, T['again'] - 0.06, 0.01, 0.35)
pen(T['again'], T['again'] + 0.55, 0.012, 0.35)
# C: into the drawer; shut
thud(14.45, 0.01, 110)
slide(14.35, 0.4, 0.012)
SFX.add(A.whoosh(0.34, 1800, 400, 0.0, 0.0) * 0.3, T['and3'] - 0.22, 0.006)
tink(LAND1, 0.016, -0.1, 3600)
SFX.add(clink(2400, 0.6, 0.12), LAND1 + 0.02, 0.008, pan=-0.1, send=0.2)
slide(T['never'] - 0.02, 0.3, 0.012)
thud(SHUT1, 0.03, 100)
SFX.add(hum(1.6, 90, 1.0), SHUT1, 0.003)
# D: the sheet folds; the plane launches, stalls and crashes
for k in range(4):
    SFX.add(A.paper_flick(), T['heres'] + 0.05 + k * (T['truth'] + 0.4 - T['heres']) / 4, 0.014, pan=-0.1)
whoosh(T['first4'] - 0.05, T['first4'] + 0.5, 0.012, 300, 1800, -0.3, 0.1)
flutter(T['almost'] - 0.05, T['bad'] - 0.12, 0.004, 0.15)
SFX.add(A.whoosh(0.4, 1500, 300, 0.1, 0.3) * 0.3, T['bad'] - 0.4, 0.01)
crumple(T['bad'], 0.02, 0.3)
thud(T['bad'], 0.02, 110)
SFX.add(noise(0.7, 200, 1500, 0.01, 0.5) * 0.4, T['bad'] + 0.02, 0.006, pan=0.3)
# E: the wheel and the clunky pot; the tally and the cursor; the one heart
wheel_hum(21.8, 26.5, 0.006, -0.35)
clay_slap(T['first5a'] - 0.02, 0.026, -0.35)
SFX.add(noise(0.6, 200, 1400, 0.1, 0.3) * 0.5, T['first5a'], 0.008, pan=-0.35)
SFX.add(creak(0.7), T['clunky'] - 0.02, 0.008, pan=-0.35)
clay_slap(T['clunky'] + 0.02, 0.012, -0.35)
thud(T['first5b'] + 0.05, 0.01, 120)
counter(T['two'], 0.024)
SFX.add(A.whoosh(0.4, 600, 1600, 0.4, 0.1) * 0.2, T['offer'] - 0.1, 0.004)
mclick(T['clicks'] - 0.02, 0.016, 0.2)
counter(T['clicks'], 0.024)
SFX.add(A.tick(2.6, 0.01, 0.3), T['you5'] + 0.03, 0.01, pan=0.2)
thud(T['first5c'], 0.01, 120)
SFX.add(A.blip(980, 0.15), T['first5c'] - 0.05, 0.004, pan=0.35)
SFX.add(pop(1300), T['likes'], 0.02, pan=0.35)
SFX.add(A.shimmer(['F6', 'C7'], 1.0, 0.02, 0.8), T['likes'] + 0.02, 0.006)
# F: the scale: the messy version lands with weight, the perfect plan weighs nothing
SFX.add(A.boom(0.35, 0.5, 100, 60, 0.12), 29.65, 0.012)
SFX.add(A.whoosh(0.32, 1600, 400, -0.2, -0.2) * 0.3, T['messy'] - 0.24, 0.008)
clank(MESSY_LAND, 0.034, -0.25, 820)
crumple(MESSY_LAND, 0.008, -0.25)
SFX.add(creak(0.9), MESSY_LAND + 0.05, 0.01)
SFX.add(A.tick(2.4, 0.012, 0.2), PLAN_LAND, 0.008, pan=0.25)
SFX.add(clink(1400, 0.3, 0.06), PLAN_LAND, 0.003, pan=0.25)
# G: the blueprint unrolls; the arrow of progress rises and falls flat; the compass spins
SFX.add(A.whoosh(0.34, 1400, 300, 0.0, 0.0) * 0.3, T['planning'] - 0.42, 0.008)
thud(ROLL_LAND, 0.024, 95)
rustle(T['planning'] - 0.05, T['progress'] - T['planning'] - 0.05, 0.01)
SFX.add(A.riser(T['progress'] + 0.35 - T['feels'], 300, 1600) * 0.35, T['feels'] - 0.1, 0.01)
SFX.add(A.whoosh(0.6, 1600, 200, 0.0, 0.0) * 0.35, T['but7'] - 0.05, 0.014)
thud(T['but7'] + 0.5, 0.01, 90)
SFX.add(A.boom(0.3, 0.4, 120, 70, 0.1), T['plan7'] - 0.05, 0.008)
ratchet(T['but7'], T['anything7'] + 0.6 - T['but7'], 0.004, 0.2)
# H: out of the drawer into the light; a week; people arrive, some confused, most showing what they want
thud(38.5, 0.01, 110)
slide(T['put'] - 0.35, 0.4, 0.012)
whoosh(T['real'] - 0.05, OUT_LAND, 0.01, 400, 2000, -0.2, 0.2)
tink(OUT_LAND, 0.016, 0.2, 3900)
SFX.add(hum(2.0, 120, 1.0), OUT_LAND, 0.003, pan=0.2)
for i, (tt, nm) in enumerate(zip(WEEK, ['F5', 'G5', 'Ab5', 'Bb5', 'C6', 'Db6', 'Eb6'])):
    SFX.add(A.blip(A.note_hz(nm), 0.18), tt + 0.03, 0.004, pan=-0.5 + i / 6)
SFX.add(A.shimmer(['Ab6', 'C7', 'Eb7'], 1.2, 0.2, 0.8), T['know'] - 0.3, 0.005)
for k in range(5):
    bloop(T['confusing'] + 0.05 + 0.12 * k, 0.005, -0.4 + 0.2 * k, 480 + 40 * k)
SFX.add(A.shimmer(['Eb7', 'G7', 'Bb7'], 1.4, 0.3, 1.0), T['what8'], 0.007)
whoosh(T['what8'], T['want'] + 0.2, 0.006, 300, 1500, 0.0, 0.0)
# I: the chisel strikes empty air; the clay arrives; three cuts
thud(44.1, 0.014, 100)
for tt in AIR:
    SFX.add(A.wood_click(1.3), tt - 0.04, 0.006, pan=0.1)
    SFX.add(noise(0.18, 1500, 6000, 0.03, 0.12) * 0.8, tt - 0.06, 0.008, pan=0.1)
SFX.add(A.whoosh(0.32, 1500, 300, 0.0, 0.0) * 0.3, CLAY_AT - 0.3, 0.008)
clay_slap(CLAY_AT, 0.034)
SFX.add(A.boom(0.5, 0.8, 90, 50, 0.2), CLAY_AT, 0.014)
for tt in CARVE:
    SFX.add(A.wood_click(1.1), tt - 0.02, 0.008, pan=0.15)
    tap(tt, 0.018)
    chip(tt, 0.008)
# J: version one crashes, is fixed and flies further; every version after it further; version ten glides
for k, f in enumerate(FLS):
    pan = -0.3 + 0.6 * min(1, k / 9)
    SFX.add(A.paper_flick(), f['t0'] - 0.05, 0.008, pan=pan)
    whoosh(f['t0'], f['t0'] + min(0.6, f['dur'] * 0.5), 0.01 if k in (0, 1, 9) else 0.005, 300, 1600 + 60 * k, pan - 0.2, pan + 0.2)
    land = f['t0'] + f['dur']
    if f['crash']:
        crumple(land, 0.018, pan)
        thud(land, 0.016, 110)
    else:
        paper_land(land, 0.013 if k == 9 else 0.008, pan)
SFX.add(A.whoosh(0.5, 400, 1200, 0.0, 0.0) * 0.25, T['gives'], 0.006)
rustle(T['fix'] - 0.3, 0.3, 0.008)
SFX.add(A.shimmer(['C7', 'F7'], 0.9, 0.02, 0.7), T['fix'] + 0.05, 0.007)
flutter(FLS[-1]['t0'] + 0.3, FLS[-1]['t0'] + 1.6, 0.003, 0.2)
# K: a fresh sheet, folded; it flies higher than all of them
rustle(T['make'] - 0.1, T['version11'] + 0.25 - T['make'], 0.01, -0.2)
for k in range(3):
    SFX.add(A.paper_flick(), T['make'] + 0.15 + 0.25 * k, 0.012, pan=-0.2)
whoosh(T['let'] - 0.05, T['better'] + 0.35, 0.012, 250, 2400, -0.3, 0.4)

# the final line: the light flies to the crown; the system powers down
SFX.add(A.riser(T['better'] - T['let'], 200, 1200) * 0.35, T['let'], 0.012)
SFX.add(A.shimmer(['F6', 'A6', 'C7'], 1.6, 0.05, 1.3), T['better'], 0.01)
SFX.add(A.riser(0.83, 400, 2400) * 0.5, FLY0, 0.02)
SFX.add(A.bell('F7', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
for i in range(21):
    SFX.add(A.tick(2.6, 0.015, 0.1), AT + SHUT['on'] + i * 0.035, 0.004, pan=-0.5 + i / 20)
SFX.add(power_down(2.4, 220, 1.1), AT + SHUT['down'], 0.035)
SFX.add(noise(2.4, 60, 180, 0.3, 1.5) * 0.4, AT + SHUT['down'], 0.03)
for i in range(21):
    lo, hi = SHUT['lettersOff']
    SFX.add(A.tick(1.6, 0.015, 0.12), AT + lo + (20 - i) / 20 * (hi - lo), 0.004, pan=-0.5 + i / 20)
SFX.add(A.reverse_swell(0.7, 800, 6000), AT + SHUT['swell'][0], 0.012)
SFX.add(A.bell('C8', 1.6, 0.45), AT + SHUT['pin'][0] + 0.05, 0.01, send=0.6)


# ---------------------------------------------------------------- mix
M = int(DUR * SR)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', VO, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
vo = np.frombuffer(raw, np.float32).copy()
v = np.zeros(M, np.float32)
o = int(VOFF * SR)
v[o: o + min(M - o, len(vo))] = vo[: M - o]
# music ducks under the voice (attack 60 ms, release 450 ms, up to -4 dB) and breathes back up in the rests
env = np.convolve(np.abs(v), np.ones(int(0.03 * SR)) / int(0.03 * SR), mode='same')
lvl = np.clip((20 * np.log10(env + 1e-6) + 50) / 20, 0, 1)
a_c, r_c = np.exp(-1 / (0.06 * SR)), np.exp(-1 / (0.45 * SR))
g = 0.0
dk = np.empty(M, np.float32)
for i in range(M):
    x = lvl[i]
    g = a_c * g + (1 - a_c) * x if x > g else r_c * g + (1 - r_c) * x
    dk[i] = g
duck = (10 ** (-4 * dk / 20)).astype(np.float32)
hall = A.make_ir(2.6, 1.0, 0.5, 0.025, 11).astype(np.float32)
room = A.make_ir(1.1, 0.45, 0.25, 0.01, 12).astype(np.float32)


def verb(x, ir, wet):
    return x + np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], axis=1).astype(np.float32) * wet


orch = S['strings'] * 1.0 + S['brass'] * 0.8 + S['perc'] * 0.9 + S['piano'] * 0.85 + S['woods'] * 0.85
orch = verb(orch, hall, 0.55)
music = A.filt(orch, 'highpass', 30, 2).astype(np.float32)[:M]
for c in range(2):  # leave room for the voice
    music[:, c] -= A.filt(music[:, c], 'bandpass', [1200, 4000]) * 0.4
sfx = verb(SFX.x, room, 0.0) + np.stack([fftconvolve(SFX.send[:, c], hall[:, c])[:N] for c in range(2)], axis=1).astype(np.float32) * 0.45
sfx = A.filt(sfx, 'highpass', 28, 2).astype(np.float32)[:M]
music *= duck[:, None]
music *= 10 ** ((-21.5 - A.lufs_integrated(music)) / 20)
sfx *= 10 ** ((-26.0 - A.lufs_integrated(sfx)) / 20)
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

