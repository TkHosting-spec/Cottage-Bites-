"""AUTOMATE THE ORDINARY: cinematic score + sound design + voice (Cryothum-style standard, 10 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra, woodwinds and piano from the
MuseScore General SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain), rendered with
FluidSynth, mixed in numpy with our own hall reverb. D minor, resolving to D major. The idea of the music is the idea of
the video: the same small negotiation, over and over, until it is designed once.
It opens on a "this or that?" figure: a neighbour-note pair (A / B-flat) on harp and celesta for every hanger the
morning considers, then a rattling pizzicato wave for "over three hundred times". The same note answers every fold,
bowl and trainer ("the same thing"). The coin is the question itself: a glockenspiel trill between two notes while it
spins, landing on an unresolved suspension. Willpower drains as a falling pizzicato line, one note per struck match,
the orchestra thinning until "empty" is near silence. Morning you is a sleepy, lopsided clarinet and bassoon (a yawn
on "tired", a music-box lullaby back into bed). Night falls on a flute line as the moon rises, the key turns to
B-flat major, and evening you strikes once: one full chord, then a breath. The defaults are a steady clockwork pulse
that runs itself: each object lands on it, M / W / F climb a triad, the padlock closes a cadence. The switch gets its
lock on a confident horn chord; the cloud of flickering switches is scattered celesta that falls away until three
notes lock into one chord. The energy flows on as the main theme: strings and choir rise through the skill, the
project and the thing you want, and the final line climbs G minor - B-flat - C to D major on "day". The music winds
down with the system.
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/ordinary/Ordinary.tsx.
Mix: voice -16 LUFS (placed at +0.35 s like the video), music bed under it with ducking, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_ordinary.py <voice.wav> <out_dir> <public_wav>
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
A.reseed(20261214)
rng = np.random.default_rng(47)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'ordinary')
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
    this0=ws(0, 0), wardrobe=ws(0, 6), deciding=ws(0, 7), wear=ws(0, 10), over=ws(0, 11), three=ws(0, 12), hundred=ws(0, 13), times=ws(0, 14),
    and1=ws(1, 0), most=ws(1, 1), days=ws(1, 2), you1=ws(1, 3), picked=ws(1, 4), same1=ws(1, 6), thing1=ws(1, 7),
    same2=ws(2, 0), breakfast=ws(2, 2), same2b=ws(2, 3), do2=ws(2, 5), train=ws(2, 7), today=ws(2, 8), or2=ws(2, 9), tomorrow=ws(2, 10),
    none=ws(3, 0), hard=ws(3, 3), but3=ws(3, 4), adds=ws(3, 6), up3=ws(3, 7), and3=ws(3, 8), nine=ws(3, 10), oclock=ws(3, 11), youre=ws(3, 12), running=ws(3, 14), empty=ws(3, 16),
    and4=ws(4, 0), honestly=ws(4, 1), morning=ws(4, 2), worst=ws(4, 6), person=ws(4, 7), make=ws(4, 9), calls=ws(4, 11), tired=ws(4, 12), warm=ws(4, 13), still=ws(4, 14), bed4=ws(4, 16),
    so5=ws(5, 0), evening=ws(5, 2), you5=ws(5, 3), decide5=ws(5, 4),
    clothes=ws(6, 0), chair=ws(6, 3), before6=ws(6, 6), three6=ws(6, 7), breakfasts=ws(6, 8), on6=ws(6, 9), rotation=ws(6, 10), gym=ws(6, 11), monday=ws(6, 12), wednesday=ws(6, 13), friday=ws(6, 14), already6=ws(6, 15), booked=ws(6, 16), not6=ws(6, 17), debate=ws(6, 20),
    tomorrows=ws(7, 0), task=ws(7, 2), written=ws(7, 3), down7=ws(7, 4), before7=ws(7, 5), sleep=ws(7, 7),
    my=ws(8, 0), rule=ws(8, 1), decide8=ws(8, 4), more=ws(8, 6), twice=ws(8, 8), week=ws(8, 10), it8=ws(8, 11), default=ws(8, 14),
    the9=ws(9, 0), better=ws(9, 5), deciding9=ws(9, 7), its=ws(9, 8), less=ws(9, 11), decide9=ws(9, 13),
    then=ws(10, 0), energy=ws(10, 2), goes=ws(10, 3), matters=ws(10, 6), skill=ws(10, 8), project=ws(10, 10), thing10=ws(10, 12), want=ws(10, 15),
    design=ws(11, 0), routine=ws(11, 2), once=ws(11, 3), stop=ws(11, 4), negotiating=ws(11, 5), with11=ws(11, 6), every=ws(11, 8), day=ws(11, 9),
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


# ---- event times shared with the picture (src/ordinary/Ordinary.tsx)
NS = 9
BROWSE = [T['wardrobe'] - 0.15 + (T['over'] - T['wardrobe'] - 0.1) * (i / (NS - 1)) for i in range(NS)]
FOLD_T = [T['most'] - 0.05, T['days'] - 0.02, T['days'] + 0.3, T['you1'] - 0.05]
LIFT0, LIFT1 = T['picked'] - 0.05, T['thing1'] + 0.02
BOWL_T = [T['breakfast'] - 0.12, T['breakfast'] + 0.12, T['breakfast'] + 0.36]
TR_T = [T['same2b'] - 0.05, T['same2b'] + 0.12]
COIN0, COIN1 = T['do2'] - 0.05, T['tomorrow'] + 0.06
STRIKE = [T['hard'] - 0.02, T['but3'] + 0.02, 14.32, 14.62, 14.9, 15.18, 15.45, 15.72, 15.99, 16.26]
BURN_END = [s + 0.04 + (1.15 if i == 0 else 0.62) for i, s in enumerate(STRIKE)]
LIGHTS = [0.05, FOLD_T[0] - 0.1, 8.55, 12.2, 18.45, T['so5'] + 0.4, 28.55, T['three6'] - 0.4, T['gym'] - 0.1, 36.95, 39.95, 43.95, 49.6]
DAYS = [T['monday'], T['wednesday'], T['friday']]
NTL = 18
TILES = []
for i in range(NTL):
    z = -80 + 1500 * ((i * 7) % NTL) / (NTL - 1)
    TILES.append(dict(z=z, flips=sorted(44.2 + 2.4 * hsh(i * 3.7 + k * 1.31) for k in range(4)), keep=i in (0, 6, 13)))
for k, (zz) in enumerate([-60, 40, -20]):
    TILES[[0, 6, 13][k]]['z'] = zz
SINK = [T['its'] + 0.95 * (1 - min(1, max(0, (tl['z'] + 80) / 1580))) for tl in TILES]
BRICK_T = [T['project'] + 0.18 + 0.1 * i + 0.05 for i in range(6)]
FLY0 = AT - 0.95

# S1 (0 - 5.6): the wardrobe. "This or that?": a neighbour-note pair on harp + celesta for every hanger considered;
# "over three hundred times": the whole rail rattles as a pizzicato wave
cb.n(0.15, 5.5, 'D1', 38)
pad.n(0.1, 5.6, ['D3', 'A3', 'E4', 'F4'], 40)
pad.expr([(0, 46), (2.4, 74), (5.0, 70), (5.6, 50)])
for i, (tt, nm) in enumerate(zip(BROWSE, ['A4', 'Bb4', 'A4', 'G4', 'A4', 'Bb4', 'C5', 'Bb4', 'A4'])):
    harp.n(tt + 0.02, 0.6, nm, 44 + i)
    cel.n(tt + 0.04, 0.4, up(nm), 26 + i)
pno_l.n(T['wardrobe'] - 0.1, 2.2, ['D2', 'A2'], 38)
t = T['over'] - 0.1
k = 0
while t < T['times'] + 0.35:  # the wave: ever faster, A / B-flat rocking
    u = (t - T['over']) / max(0.1, T['times'] + 0.35 - T['over'])
    pizz.n(t, 0.08, ['A3', 'Bb3', 'A3', 'G3', 'A3', 'Bb3', 'C4', 'Bb3'][k % 8], 40 + 26 * min(1, u))
    t += 0.13 - 0.05 * min(1, max(0, u))
    k += 1
trem.n(T['over'] - 0.1, T['times'] + 0.5 - T['over'], ['D4', 'A4'], 40)
trem.expr([(T['over'] - 0.1, 30), (T['times'], 86), (T['times'] + 0.5, 0), (T['times'] + 0.6, 100)])
pno.n(T['times'] - 0.02, 1.4, ['D4', 'F4', 'A4'], 46)
pno_l.n(T['times'] - 0.02, 1.6, 'D2', 44)

# S2 (5.6 - 8.4): "most days... the same thing": the same note answers every fold; the picked shirt glides up and lands
chord(5.6, LIFT0, 'Bb1', ['Bb2', 'F3', 'D4'], 38)
for tt in FOLD_T:
    pno.n(tt + 0.34, 0.5, 'D4', 46)
    pizz.n(tt + 0.34, 0.2, 'D3', 52)
for i, nm in enumerate(['D4', 'F4', 'A4', 'D5', 'F5', 'A5', 'D6']):
    harp.n(LIFT0 + 0.05 + i * 0.075, 0.6, nm, 44 + 2 * i)
chord(LIFT0, 8.45, 'D1', ['D3', 'F3', 'A3'], 40)
pno.n(LIFT1, 1.2, ['D4', 'F4', 'A4'], 44)
cel.n(LIFT1, 0.8, 'D6', 34)

# S3 (8.4 - 12.2): three identical bowls, two identical trainers (the same note again); then the coin is the question:
# a glockenspiel trill between two notes while it spins, landing on a suspension that does not resolve
H3 = [(8.45, 'D1', ['D3', 'F3', 'A3']), (TR_T[0] - 0.1, 'Bb1', ['Bb2', 'D3', 'F3']), (COIN0, 'G1', ['G2', 'Bb2', 'D3']), (T['or2'] - 0.15, 'A1', ['A2', 'D3', 'E3'])]
for (t0, r, nts), nxt in zip(H3, [h[0] for h in H3[1:]] + [12.25]):
    chord(t0, nxt, r, nts, 40, cello=False)
ostinato(pizz, 8.5, COIN0, 0.32, [(0, ['D3', 'A3', 'F3', 'A3']), (TR_T[0] - 0.1, ['Bb2', 'F3', 'D3', 'F3'])], 40, 44)
for tt in BOWL_T:
    mar.n(tt + 0.22, 0.4, 'F5', 54)
for tt in TR_T:
    mar.n(tt + 0.3, 0.4, 'F4', 56)
t, k = COIN0 + 0.05, 0
while t < COIN1:
    glk.n(t, 0.06, ['A6', 'Bb6'][k % 2], 30 + 10 * np.sin(np.pi * (t - COIN0) / (COIN1 - COIN0)))
    t += 0.075
    k += 1
cla.n(T['today'] - 0.02, 0.55, 'F4', 50)
cla.n(T['tomorrow'] - 0.02, 1.1, 'E4', 48)
trem.n(COIN1, 12.25 - COIN1, ['A3', 'D4', 'E4'], 36)
trem.expr([(COIN1, 70), (12.15, 40), (12.25, 0), (12.3, 100)])
vln.n(COIN1, 0.25, ['D5'], 40)

# S4 (12.2 - 18.2): willpower as matches: every strike a falling pizzicato note; the orchestra thins; "empty" is silence
H4 = [(12.3, 'D1', ['D3', 'A3', 'F4']), (13.9, 'Bb1', ['D3', 'F3', 'Bb3']), (14.9, 'G1', ['G2', 'D3', 'Bb3']), (15.8, 'A1', ['A2', 'E3', 'G3', 'C#4']),
      (16.45, 'D1', ['D3', 'F3', 'A3'])]
for (t0, r, nts), nxt in zip(H4, [h[0] for h in H4[1:]] + [17.75]):
    chord(t0, nxt, r, nts, 44, cello=(t0 < 16))
pad.expr([(12.3, 60), (14.0, 74), (15.8, 62), (17.1, 30), (17.72, 0), (17.8, 100)])
cb.expr([(12.3, 100), (16.4, 80), (17.7, 20), (17.8, 100)])
for i, (tt, nm) in enumerate(zip(STRIKE, ['F5', 'E5', 'D5', 'C5', 'Bb4', 'A4', 'G4', 'F4', 'E4', 'D4'])):
    pizz.n(tt + 0.01, 0.25, nm, 62 - 3 * i)
    if i < 2:
        harp.n(tt + 0.02, 0.8, up(nm, -1), 40)
pno.n(T['nine'] - 0.05, 1.2, ['A5', 'E5'], 34)
vc.n(T['running'] - 0.1, 0.9, 'D3', 40)
vc.n(T['running'] + 0.35, 1.0, 'A2', 34)
vc.expr([(T['running'] - 0.1, 100), (T['empty'] + 0.15, 30), (T['empty'] + 0.3, 0), (18.3, 100)])

# S5 (18.2 - 25.9): morning you: wry and sleepy. A lopsided clarinet, a grumbling bassoon, the gavel hovering on soft
# low plucks; a yawn on "tired", a warm swell on "warm", a music-box lullaby back into bed
H5 = [(18.45, 'D1', ['D3', 'F3', 'A3']), (T['worst'] - 0.1, 'G1', ['G2', 'Bb2', 'D3']), (T['make'] - 0.1, 'A1', ['A2', 'D3', 'E3']),
      (T['tired'] - 0.08, 'D1', ['D3', 'F3', 'A3']), (T['warm'] - 0.1, 'Bb1', ['Bb2', 'D3', 'F3', 'A3']), (T['still'] - 0.1, 'G1', ['G2', 'Bb2', 'D3', 'F3'])]
for (t0, r, nts), nxt in zip(H5, [h[0] for h in H5[1:]] + [26.0]):
    chord(t0, nxt, r, nts, 36, cello=False)
pad.expr([(18.45, 50), (T['warm'] - 0.1, 50), (T['warm'] + 0.4, 84), (T['still'], 60), (25.9, 40), (26.0, 100)])
pizz.n(T['honestly'] + 0.02, 0.2, 'D3', 50)
pizz.n(T['honestly'] + 0.32, 0.2, 'A2', 44)
for tt, d, nm in [(T['morning'] - 0.02, 0.45, 'A3'), (T['morning'] + 0.45, 0.35, 'D4'), (T['morning'] + 0.82, 0.7, 'F4'), (T['morning'] + 1.55, 0.4, 'E4')]:
    cla.n(tt, d, nm, 50)
bsn.n(T['worst'] - 0.02, 0.5, 'D3', 52)
bsn.n(T['person'] - 0.02, 0.8, 'C3', 50)
t = T['make'] - 0.05
while t < T['tired'] - 0.1:  # the gavel hovers, undecided
    pizz.n(t, 0.15, 'A2' if int((t - T['make']) / 0.42 + 0.01) % 2 else 'D3', 38)
    t += 0.42
for i, nm in enumerate(['F4', 'E4', 'D4', 'A3']):  # the yawn: the gavel droops
    cla.n(T['tired'] + i * 0.16, 0.2 if i < 3 else 0.7, nm, 48 - 3 * i)
for i, nm in enumerate(['A3', 'G3', 'F3', 'D3']):
    vc.n(T['tired'] + 0.05 + i * 0.16, 0.2 if i < 3 else 0.6, nm, 40)
for i, nm in enumerate(['A5', 'F5', 'D5', 'F5', 'E5', 'C5', 'D5']):  # the lullaby: back into bed
    cel.n(T['still'] - 0.08 + i * 0.2, 0.35, nm, 34 - i)

# S6 (25.9 - 28.3): night falls on a flute line as the moon rises; the key turns to B-flat; evening you strikes once
chord(26.0, T['decide5'] - 0.05, 'Bb1', ['Bb2', 'F3', 'D4'], 38, cello=False)
pad.expr([(26.0, 30), (T['evening'], 70), (T['decide5'] - 0.1, 80), (T['decide5'] - 0.05, 0), (T['decide5'], 100)])
for tt, d, nm in [(T['so5'] + 0.1, 0.5, 'D5'), (ws(5, 1), 0.45, 'F5'), (T['evening'] - 0.02, 0.8, 'A5'), (T['you5'] - 0.05, 0.3, 'G5')]:
    flt.n(tt, d, nm, 52)
for i, nm in enumerate(['Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5']):
    harp.n(T['so5'] + 0.15 + i * 0.14, 0.9, nm, 38)
HIT = T['decide5']
pno_l.n(HIT, 2.2, ['Bb0', 'Bb1'], 72)
pno.n(HIT, 2.0, ['F3', 'Bb3', 'D4', 'F4'], 64)
cb.n(HIT, 0.7, 'Bb1', 84)
vc.n(HIT, 0.7, ['Bb2', 'F3'], 80)
hn.n(HIT, 0.9, ['F3', 'Bb3', 'D4'], 70)
timp.n(HIT, 1.2, 'Bb2', 90)
pad.n(HIT, 0.6, ['Bb2', 'F3', 'Bb3', 'D4'], 70)
vln.n(HIT + 0.05, 0.9, 'F5', 34)
vln.expr([(HIT, 60), (HIT + 0.9, 30), (HIT + 0.95, 0), (28.3, 100)])

# S7 (28.3 - 36.9): the defaults: a steady clockwork pulse that runs itself; every object lands on it; M / W / F climb
# a triad; the padlock closes the cadence
H7 = [(28.5, 'Bb1', ['Bb2', 'F3', 'D4']), (30.6, 'F1', ['A2', 'F3', 'C4']), (T['on6'] - 0.12, 'G1', ['G2', 'D3', 'Bb3']), (T['gym'] - 0.15, 'Eb1', ['Eb3', 'G3', 'Bb3']),
      (T['monday'] - 0.15, 'Bb1', ['D3', 'F3', 'Bb3']), (T['friday'] - 0.15, 'F1', ['C3', 'F3', 'A3']), (T['booked'] - 0.15, 'Eb1', ['Eb3', 'G3', 'Bb3']),
      (T['not6'] - 0.1, 'F1', ['C3', 'F3', 'A3', 'Eb4']), (T['debate'] + 0.02, 'Bb1', ['Bb2', 'F3', 'D4'])]
for (t0, r, nts), nxt in zip(H7, [h[0] for h in H7[1:]] + [37.0]):
    chord(t0, nxt, r, nts, 44, horn=(nxt > 36.0))
pad.expr([(28.5, 60), (36.4, 86), (37.0, 70)])
PULSE7 = [(28.5, ['Bb2', 'F3', 'D4', 'F3']), (30.6, ['A2', 'F3', 'C4', 'F3']), (T['on6'] - 0.12, ['G2', 'D3', 'Bb3', 'D3']), (T['gym'] - 0.15, ['Eb3', 'Bb3', 'G3', 'Bb3']),
          (T['monday'] - 0.15, ['D3', 'Bb3', 'F3', 'Bb3']), (T['friday'] - 0.15, ['C3', 'A3', 'F3', 'A3']), (T['booked'] - 0.15, ['Eb3', 'Bb3', 'G3', 'Bb3']),
          (T['not6'] - 0.1, ['C3', 'A3', 'F3', 'Eb3'])]
ostinato(pizz, 28.6, T['debate'], 0.225, PULSE7, 40, 54)
ostinato(mar, 28.6, T['debate'], 0.45, [(0, ['Bb4', 'F4']), (30.6, ['C5', 'A4']), (T['on6'] - 0.12, ['Bb4', 'G4']), (T['gym'] - 0.15, ['Bb4', 'G4']),
                                         (T['monday'] - 0.15, ['Bb4', 'F4']), (T['friday'] - 0.15, ['A4', 'F4']), (T['booked'] - 0.15, ['Bb4', 'G4']), (T['not6'] - 0.1, ['A4', 'Eb4'])], 30, 38)
harp.n(T['chair'] + 0.22, 0.6, 'D5', 46)
harp.n(T['before6'] + 0.24, 0.6, 'F5', 48)
for rt in (T['on6'] - 0.12, T['rotation'] - 0.05):
    for i, nm in enumerate(['Bb5', 'D6', 'F6']):
        cel.n(rt + 0.06 + i * 0.09, 0.4, nm, 34)
for d_, nm in zip(DAYS, ['Bb4', 'D5', 'F5']):
    hn.n(d_ + 0.1, 0.5, nm, 54)
    vln.n(d_ + 0.1, 0.5, up(nm), 44)
vln.n(T['debate'] + 0.02, 1.0, ['D5', 'F5'], 56)
timp.n(T['debate'] + 0.02, 0.6, 'Bb2', 62)
pno.n(T['debate'] + 0.02, 1.4, ['Bb3', 'D4', 'F4', 'Bb4'], 50)

# S8 (36.9 - 39.9): tomorrow's first task, written down; the lamp goes out: a quiet piano thought, then one held note
chord(37.0, 38.5, 'G1', ['G2', 'D3', 'Bb3', 'F4'], 34, cello=False)
chord(38.5, 39.95, 'Eb1', ['Eb3', 'G3', 'Bb3', 'D4'], 34, cello=False)
pad.expr([(37.0, 60), (39.3, 66), (T['sleep'] + 0.3, 30), (39.95, 0), (40.0, 100)])
for tt, d, nm in [(T['tomorrows'] - 0.02, 0.5, 'F5'), (T['task'] - 0.02, 0.7, 'D5'), (T['written'] - 0.02, 0.4, 'Bb4'), (T['down7'] - 0.02, 0.4, 'C5'),
                  (T['before7'] - 0.02, 0.5, 'D5')]:
    pno.n(tt, d, nm, 40)
cel.n(T['tomorrows'] - 0.03, 0.5, 'F6', 30)
pno.n(T['sleep'] - 0.02, 1.6, ['Bb3', 'F4'], 34)

# S9 (39.9 - 43.9): the rule: one big switch, flipped twice (down, up), gets its lock on a confident horn chord
H9 = [(40.0, 'G1', ['G2', 'D3', 'Bb3']), (T['decide8'] - 0.08, 'Eb1', ['Eb3', 'G3', 'Bb3']), (T['twice'] - 0.08, 'F1', ['C3', 'F3', 'A3']),
      (T['it8'] - 0.05, 'F1', ['C3', 'F3', 'A3', 'Eb4']), (T['default'] - 0.02, 'Bb1', ['Bb2', 'F3', 'Bb3', 'D4'])]
for (t0, r, nts), nxt in zip(H9, [h[0] for h in H9[1:]] + [44.0]):
    chord(t0, nxt, r, nts, 42, horn=(t0 >= T['default'] - 0.05))
ostinato(pizz, 40.1, T['default'] - 0.05, 0.45, [(0, ['G2', 'D3']), (T['decide8'] - 0.08, ['Eb3', 'Bb2']), (T['twice'] - 0.08, ['F3', 'C3'])], 36, 46)
pizz.n(T['decide8'] + 0.06, 0.3, 'Bb2', 64)
mar.n(T['decide8'] + 0.12, 0.3, 'D5', 44)
pizz.n(T['twice'] + 0.06, 0.3, 'F3', 64)
mar.n(T['twice'] + 0.12, 0.3, 'F5', 46)
hn.n(T['default'] - 0.02, 1.2, ['F3', 'Bb3', 'D4'], 66)
timp.n(T['default'] - 0.02, 0.7, 'Bb2', 58)
vln.n(T['default'] - 0.02, 0.9, ['D5', 'Bb4'], 52)
for tt, nm in [(T['default'] + 0.4, 'F5'), (T['default'] + 0.6, 'D5')]:
    cel.n(tt, 0.5, nm, 28)

# S10 (43.9 - 49.0): a cloud of switches: scattered celesta for every flip; the rest fall away; three notes lock as one chord
chord(44.0, T['its'] - 0.05, 'Eb1', ['Eb3', 'Bb3', 'F4'], 34, cello=False)
chord(T['its'] - 0.05, T['decide9'] - 0.05, 'C2', ['C3', 'G3', 'Bb3', 'F4'], 36, cello=False)
chord(T['decide9'] - 0.05, 49.4, 'Bb1', ['Bb2', 'F3', 'D4'], 46)
trem.n(44.1, T['decide9'] - 44.15, ['F4', 'Bb4'], 30)
trem.expr([(44.1, 30), (45.9, 60), (T['decide9'] - 0.1, 50), (T['decide9'] - 0.05, 0), (T['decide9'], 100)])
SCAT = ['C6', 'F6', 'G5', 'Bb5', 'D6', 'Eb6', 'A5', 'C6', 'G6', 'F5', 'Bb6', 'D6']
flips = sorted((ft, i) for i, tl in enumerate(TILES) for ft in tl['flips'])
for j, (ft, i) in enumerate(flips):
    if j % 2 == 0:
        (cel if j % 4 == 0 else glk).n(ft + 0.03, 0.25, SCAT[(i * 5 + j) % len(SCAT)], 26 + (j % 3) * 3)
for i, nm in enumerate(['G5', 'F5', 'Eb5', 'D5', 'C5', 'Bb4', 'A4', 'G4']):  # the rest fall away
    harp.n(T['its'] + 0.1 + i * 0.12, 0.4, nm, 40 - 2 * i)
for i, nm in enumerate(['Bb4', 'D5', 'F5']):  # three remain, locked
    harp.n(T['decide9'] - 0.12 + i * 0.06, 1.4, nm, 56)
    cel.n(T['decide9'] - 0.1 + i * 0.06, 1.0, up(nm), 34)
hn.n(T['decide9'] - 0.02, 1.2, ['D4', 'F4'], 46)
for i, nm in enumerate(['Bb3', 'D4', 'F4', 'Bb4', 'D5', 'F5', 'Bb5']):  # their light flows on
    harp.n(T['decide9'] + 0.3 + i * 0.14, 0.7, nm, 38)

# S11 (49.0 - 56.9): the energy goes where it matters: the main theme; the skill, the project, the thing you want
H11 = [(49.3, 'Bb1', ['Bb2', 'F3', 'D4']), (50.75, 'F1', ['A2', 'F3', 'C4']), (T['matters'] - 0.08, 'G1', ['G2', 'D3', 'Bb3']),
       (T['skill'] - 0.1, 'Eb1', ['Eb3', 'G3', 'Bb3']), (T['project'] - 0.1, 'F1', ['C3', 'F3', 'A3']), (T['thing10'] - 0.1, 'G1', ['G2', 'D3', 'Bb3']),
       (55.55, 'Eb1', ['Eb3', 'Bb3', 'F4']), (T['want'] - 0.05, 'Bb1', ['Bb2', 'F3', 'D4', 'C5'])]
for (t0, r, nts), nxt in zip(H11, [h[0] for h in H11[1:]] + [T['design'] - 0.06]):
    chord(t0, nxt, r, nts, 48, horn=t0 > 52.5)
    if t0 > 51:
        choir.n(t0, nxt - t0 + 0.05, nts[1:], 38)
pad.expr([(49.3, 68), (T['want'], 100), (T['design'] - 0.4, 80), (T['design'] - 0.06, 60)])
ostinato(harp, T['energy'] - 0.1, T['want'] - 0.1, 0.3, [(h[0], [h[2][0], h[2][1], h[2][2], up(h[2][1])]) for h in H11], 34, 46)
for tt, d, nm in [(T['then'] - 0.02, 0.6, 'D5'), (T['energy'] - 0.02, 1.25, 'F5'), (50.75, 0.6, 'E5'), (T['matters'] - 0.05, 1.1, 'D5'),
                  (T['skill'] - 0.08, 0.85, 'Eb5'), (T['project'] - 0.08, 1.2, 'F5'), (T['thing10'] - 0.08, 0.7, 'G5'), (55.55, 0.55, 'A5'),
                  (T['want'] - 0.05, 1.2, 'Bb5')]:
    vln.n(tt, d, [nm, up(nm, -1)], 64)
for k, tt in enumerate(BRICK_T):  # the build: six bricks, a rising wooden scale
    mar.n(tt, 0.3, ['Bb4', 'C5', 'D5', 'Eb5', 'F5', 'G5'][k], 48)
for i, nm in enumerate(['Eb5', 'G5', 'Bb5', 'Eb6']):
    harp.n(T['skill'] + 0.1 + i * 0.06, 0.8, nm, 44)
cel.n(T['want'] - 0.02, 1.4, ['F6', 'Bb6', 'D7'], 40)
timp.n(T['want'] - 0.05, 0.8, 'Bb2', 44)

# S12 (56.9 - AT): the final line: Bb - F/A - Dm ("once" breathes), then Gm - Bb - C -> D major on "day"; it winds down with the system
H12 = [(T['design'] - 0.06, 'Bb1', ['Bb2', 'F3', 'D4']), (T['routine'] - 0.06, 'A1', ['A2', 'F3', 'C4']), (T['once'] - 0.06, 'D1', ['D3', 'F3', 'A3']),
       (T['stop'] - 0.06, 'G1', ['G2', 'D3', 'Bb3']), (T['negotiating'] + 0.25, 'Bb1', ['Bb2', 'F3', 'D4']), (T['with11'] - 0.05, 'C2', ['C3', 'G3', 'E4'])]
for (t0, r, nts), nxt in zip(H12, [h[0] for h in H12[1:]] + [T['day'] - 0.04]):
    chord(t0, nxt, r, nts, 56, horn=True)
    choir.n(t0, nxt - t0 + 0.05, nts[1:], 44)
for tt, d, nm in [(T['design'] - 0.06, 0.6, 'D5'), (T['routine'] - 0.06, 0.6, 'C5'), (T['once'] - 0.06, 1.2, 'A4'),
                  (T['stop'] - 0.06, 0.3, 'Bb4'), (T['negotiating'] + 0.25, 0.5, 'D5'), (T['with11'] - 0.05, 0.6, 'E5'), (T['every'] - 0.05, T['day'] - T['every'], 'G5')]:
    vln.n(tt, d, [nm, up(nm, -1)], 64)
FIN = T['day'] - 0.04
D_MAJ = ['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4']
pad.n(FIN, AT + SHUT['warpEnd'] - FIN + 0.6, D_MAJ, 70)
vln.n(FIN, AT + SHUT['warpEnd'] - FIN, ['F#5', 'D5'], 74)
hn.n(FIN, 3.4, ['D4', 'F#4', 'A4'], 64)
choir.n(FIN, AT + SHUT['warpEnd'] - FIN, ['D4', 'F#4', 'A4'], 52)
cb.n(FIN, AT + SHUT['warpEnd'] - FIN, 'D1', 70)
vc.n(FIN, AT + SHUT['warpEnd'] - FIN, ['D2', 'A2'], 62)
flt.n(FIN + 0.1, 2.4, 'A5', 40)
for i in range(10):
    timp.n(FIN - 0.6 + i * 0.06, 0.06, 'A2', 34 + 3 * i)
timp.n(FIN, 1.5, 'D3', 84)
for i, nm in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']):
    harp.n(FIN - 0.25 + i * 0.04, 2.4, nm, 56)
pno.n(FIN, 3.0, ['D2', 'A2', 'D3', 'F#3'], 56)
cel.n(FIN + 0.4, 1.4, ['A6', 'D7'], 36)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(T['design'] - 0.06, 96), (FIN - 0.1, 112), (FIN + 0.1, 124), (AT + SHUT['down'], 96), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for tt, nm in [(AT + 0.3, 'F#6'), (AT + 1.15, 'D6'), (AT + 2.25, 'A5'), (AT + 3.7, 'F#5')]:
    pno.n(tt, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'D7', 30)
print('rendering orchestra stems...')
S = {
    'piano': render([pno, pno_l], 'piano', 0.75),
    'strings': render([vln, pad, trem, pizz, vc, cb], 'strings', 0.6),
    'brass': render([hn, choir], 'brass', 0.55),
    'perc': render([timp, cel, harp, mar, glk], 'perc', 0.6),
    'woods': render([cla, bsn, flt], 'woods', 0.6),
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


# ---------------------------------------------------------------- Ordinary-specific sound sources
def hanger(t, g=0.008, pan=0.0):  # a wire hanger nudged along the rail
    SFX.add(clink(3100 + 300 * rng.random(), 0.35, 0.07), t, g, pan=pan, send=0.2)
    SFX.add(A.tick(2.6, 0.012, 0.1), t, g * 0.6, pan=pan)


def fabric(t, g=0.02, pan=0.0):  # a folded shirt landing
    SFX.add(noise(0.14, 200, 1800, 0.002, 0.11) * 0.6, t, g, pan=pan, send=0.15)
    SFX.add(A.boom(0.25, 0.25, 110, 70, 0.06), t, g * 0.8, pan=pan)


def swish(t, dur=0.35, g=0.006, pan=0.0):  # cloth moving through air
    SFX.add(noise(dur, 900, 5000, dur * 0.4, dur * 0.5), t, g, pan=pan, send=0.2)


def coin_spin(t0, t1, g=0.004):  # the coin tumbling: a fine ringing flutter
    t, k = t0, 0
    while t < t1:
        SFX.add(clink(2300 + 80 * (k % 3), 0.12, 0.03), t, g * (0.6 + 0.4 * np.sin(np.pi * (t - t0) / (t1 - t0))), pan=0.25)
        t += 0.045
        k += 1


def coin_edge(t, g=0.02):  # lands on its edge and wobbles there
    SFX.add(clink(2450, 1.4, 0.45), t, g, pan=0.25, send=0.35)
    for k in range(9):
        SFX.add(clink(2200 + 60 * (k % 2), 0.18, 0.04), t + 0.12 + 0.14 * k, g * 0.25 * np.exp(-k * 0.3), pan=0.25)


def strike(t, g=0.02, pan=0.0):  # a match struck: a scrape, then the flare
    n = int(0.13 * SR)
    sc = A.filt(rng.standard_normal(n), 'bandpass', [1500, 7000]) * np.linspace(0.2, 1, n) * A.env_adsr(n, 0.01, 0.03)
    SFX.add(sc, t - 0.1, g * 0.8, pan=pan)
    SFX.add(noise(0.35, 120, 1400, 0.01, 0.3) * 0.9, t, g, pan=pan, send=0.25)
    for _ in range(5):
        SFX.add(A.tick(2.0 + 0.6 * rng.random(), 0.008, 0.05), t + 0.02 + 0.3 * rng.random(), g * 0.12, pan=pan)


def slide(t, dur=0.4, g=0.01, pan=0.0):  # cardboard sliding
    SFX.add(noise(dur, 400, 2500, dur * 0.3, dur * 0.4) * 0.7, t, g, pan=pan)


def rattle(t, g=0.02, pan=-0.2):  # an empty matchbox shaken
    for k in range(8):
        SFX.add(A.wood_click(1.6 + 0.2 * rng.random()), t + 0.045 * k, g * 0.4 * (1 - k / 10), pan=pan)
    SFX.add(A.boom(0.3, 0.4, 150, 90, 0.08), t, g * 0.6, pan=pan)


def knock(t, g=0.05):  # the gavel coming down
    SFX.add(A.wood_click(0.55), t, g, send=0.4)
    SFX.add(A.boom(0.7, 0.9, 120, 58, 0.25), t, g * 0.9)
    SFX.add(clink(820, 0.6, 0.12), t, g * 0.2, send=0.3)


def ratchet(t, dur=0.3, g=0.006, pan=0.0):  # the turntable clicking round
    k = 0
    while k * 0.032 < dur:
        SFX.add(A.tick(2.2 + 0.15 * (k % 2), 0.01, 0.2), t + k * 0.032, g * (0.6 + 0.4 * (k % 2)), pan=pan)
        k += 1


def slot(t, g=0.02, pan=0.0):  # a trainer sliding into its cubby
    SFX.add(noise(0.12, 600, 3000, 0.01, 0.08) * 0.5, t - 0.08, g * 0.6, pan=pan)
    SFX.add(A.wood_click(1.25), t, g, pan=pan, send=0.25)
    SFX.add(A.boom(0.25, 0.3, 120, 75, 0.06), t, g * 0.6, pan=pan)


def padlock(t, g=0.03, pan=0.3):
    SFX.add(clink(2700, 0.3, 0.05), t, g * 0.7, pan=pan, send=0.3)
    SFX.add(A.tick(2.8, 0.02, 0.5), t, g, pan=pan)
    SFX.add(A.tick(1.6, 0.03, 0.6), t + 0.05, g * 0.8, pan=pan)


def pen(t0, t1, g=0.012, pan=-0.1):
    t = t0
    while t < t1:
        SFX.add(A.pen_scratch(0.2), t, g, pan=pan)
        t += 0.17


def lamp_click(t, g=0.02, pan=0.2):
    SFX.add(A.tick(2.1, 0.02, 0.5), t, g, pan=pan)
    SFX.add(A.tick(1.7, 0.02, 0.4), t + 0.07, g * 0.7, pan=pan)


def toggle(t, g=0.03):  # a heavy switch thrown
    SFX.add(A.wood_click(0.8), t, g * 0.7, send=0.3)
    SFX.add(A.tick(1.2, 0.04, 0.6), t, g)
    SFX.add(A.boom(0.3, 0.35, 140, 80, 0.07), t, g * 0.6)


def tile(t, g=0.004, pan=0.0):
    SFX.add(A.tick(2.4 + 0.3 * rng.random(), 0.012, 0.18), t, g, pan=pan)


def beam(t0, t1, g=0.006):  # the telescope's line of light reaching the star
    n = int((t1 - t0) * SR)
    tt = np.arange(n) / SR
    f = 700 + 1400 * (tt / (t1 - t0)) ** 0.7
    y = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * A.env_adsr(n, 0.1, 0.15)
    SFX.add(y, t0, g, pan=0.35, send=0.4)


# ---------------------------------------------------------------- cues (same times as the picture)
for i, tt in enumerate(LIGHTS):
    clack(0.03 if i else 0.02, tt)
# A: the rail; every hanger considered; the rattling wave; the folds; the picked shirt
for i, tt in enumerate(BROWSE):
    hanger(tt, 0.008, -0.3 + 0.07 * i)
t = T['over'] - 0.1
while t < T['times'] + 0.4:
    hanger(t, 0.004 + 0.003 * rng.random(), -0.3 + 0.6 * rng.random())
    t += 0.05 + 0.04 * rng.random()
for tt in FOLD_T:
    swish(tt, 0.3, 0.004)
    fabric(tt + 0.34, 0.018)
swish(LIFT0, LIFT1 - LIFT0, 0.006, -0.2)
fabric(LIFT1, 0.02)
# B: bowls, trainers, the coin
for k, tt in enumerate(BOWL_T):
    SFX.add(clink(1500 + 40 * k, 0.6, 0.15), tt + 0.22, 0.012, pan=-0.2 + 0.2 * k, send=0.3)
    SFX.add(A.boom(0.2, 0.25, 160, 100, 0.05), tt + 0.22, 0.01, pan=-0.2 + 0.2 * k)
for k, tt in enumerate(TR_T):
    thud(tt + 0.3, 0.018, 105)
SFX.add(A.tick(2.6, 0.02, 0.3), COIN0, 0.02, pan=0.25)
SFX.add(clink(2600, 0.5, 0.12), COIN0 + 0.01, 0.012, pan=0.25, send=0.3)
coin_spin(COIN0 + 0.08, COIN1 - 0.05, 0.004)
coin_edge(COIN1, 0.02)
# C: the matchbox; ten strikes; the burnt matches fall; nine o'clock; empty
thud(12.45, 0.016, 120)
slide(T['none'] - 0.3, 0.4, 0.008)
for i, s in enumerate(STRIKE):
    strike(s, 0.02 - 0.0008 * i, 0.15 + 0.05 * (i % 3))
    SFX.add(noise(0.3, 3000, 9000, 0.02, 0.25) * 0.3, BURN_END[i], 0.004, pan=0.2)
    SFX.add(A.tick(1.9 + 0.3 * rng.random(), 0.01, 0.15), BURN_END[i] + 0.6, 0.006, pan=0.1 + 0.3 * rng.random())
SFX.add(A.bell('A6', 1.6, 0.5), T['nine'] - 0.05, 0.01, send=0.4)
SFX.add(A.bell('E6', 1.6, 0.5), T['nine'] + 0.25, 0.008, send=0.4)
rattle(T['empty'] - 0.05, 0.022)
# D/E: morning you; tired, warm, back into bed; night; evening you strikes once
thud(T['and4'] + 0.2, 0.012, 110)
swish(T['morning'] - 0.1, 0.8, 0.006, -0.1)
SFX.add(creak(0.6), T['tired'] - 0.05, 0.008, pan=-0.1)
SFX.add(noise(0.6, 300, 2200, 0.15, 0.35) * 0.6, T['warm'] - 0.1, 0.01, pan=0.1, send=0.2)
swish(T['still'] - 0.05, 0.6, 0.006, 0.1)
fabric(T['bed4'] + 0.2, 0.012, 0.1)
SFX.add(A.shimmer(['D6', 'A6'], 1.4, 0.3, 1.0), T['so5'] + 0.15, 0.007)
swish(T['so5'] + 0.2, 0.6, 0.006, 0.0)
SFX.add(A.whoosh(0.32, 300, 1500, 0.0, -0.2) * 0.3, T['decide5'] - 0.32, 0.012)
knock(T['decide5'], 0.035)
for k in range(3):
    SFX.add(A.bell('F6', 1.4, 0.5), T['decide5'] + 0.02 + 0.12 * k, 0.006 * (1 - 0.25 * k), pan=-0.3, send=0.5)
# F: the night before: chair, turntable, rack, padlock
thud(29.0, 0.01, 110)
swish(T['chair'] - 0.12, 0.34, 0.004, -0.3)
fabric(T['chair'] + 0.22, 0.016, -0.3)
swish(T['before6'] - 0.1, 0.34, 0.004, -0.3)
fabric(T['before6'] + 0.24, 0.016, -0.3)
thud(T['three6'] + 0.05, 0.014, 100)
ratchet(T['on6'] - 0.12, 0.3, 0.006)
ratchet(T['rotation'] - 0.05, 0.35, 0.006)
thud(T['gym'] + 0.15, 0.014, 95)
for k, d_ in enumerate(DAYS):
    slot(d_ + 0.1, 0.018, 0.1 + 0.15 * k)
padlock(T['debate'] + 0.05, 0.03, 0.35)
# G: tomorrow's task written down; the lamp goes out
SFX.add(A.paper_flick(), T['tomorrows'] - 0.05, 0.016, pan=-0.1)
pen(T['written'] - 0.05, T['before7'] + 0.15, 0.012)
lamp_click(T['sleep'] - 0.05, 0.02)
# H: the switch: rises, flips down, flips up, gets its lock; the two behind it follow
thud(T['my'] + 0.2, 0.014, 90)
toggle(T['decide8'] + 0.08, 0.03)
SFX.add(A.blip(1760, 0.25), T['decide8'] + 0.12, 0.005)
toggle(T['twice'] + 0.08, 0.03)
SFX.add(A.blip(2093, 0.25), T['twice'] + 0.12, 0.005)
SFX.add(servo(T['default'] + 0.08 - T['it8'] - 0.05), T['it8'] + 0.05, 0.006)
SFX.add(A.tick(1.3, 0.04, 0.7), T['default'] + 0.08, 0.03)
SFX.add(A.boom(0.4, 0.6, 110, 60, 0.15), T['default'] + 0.08, 0.016)
for tt, pan in [(T['default'] + 0.55, -0.45), (T['default'] + 0.75, 0.45)]:
    SFX.add(A.tick(1.3, 0.04, 0.7), tt, 0.012, pan=pan)
# I: the cloud of switches; the rest sink away; three lock
for i, tl in enumerate(TILES):
    SFX.add(pop(1100 + 30 * (i % 5)) * 0.3, 43.9 + 0.025 * ((1500 - tl['z']) / 90), 0.004, pan=-0.4 + 0.8 * hsh(i * 1.7))
    for ft in tl['flips']:
        tile(ft + 0.02, 0.004, -0.4 + 0.8 * hsh(i * 1.7))
for i, tl in enumerate(TILES):
    if not tl['keep'] and i % 3 == 0:
        SFX.add(A.whoosh(0.45, 1200, 300, 0.0, 0.0) * 0.3, SINK[i], 0.003)
for k in range(3):
    SFX.add(A.tick(1.5, 0.03, 0.6), T['decide9'] - 0.05 + 0.06 * k, 0.014, pan=-0.3 + 0.3 * k)
SFX.add(A.shimmer(['Bb5', 'D6', 'F6'], 1.2, 0.05, 0.9), T['decide9'], 0.006)
whoosh(T['decide9'] + 0.25, 49.9, 0.008, 400, 2000, 0.0, 0.0)
# J: the energy flows: the book, the build, the telescope, the star
whoosh(T['skill'] - 0.1, T['skill'] + 0.3, 0.008, 600, 2400, 0.0, -0.4)
SFX.add(A.paper_flick(), T['skill'] + 0.6, 0.012, pan=-0.4)
whoosh(T['project'] - 0.1, T['project'] + 0.3, 0.008, 600, 2400, 0.0, 0.3)
for k, tt in enumerate(BRICK_T):
    SFX.add(A.wood_click(1.0 + 0.04 * k), tt, 0.016, pan=0.3)
    SFX.add(A.boom(0.2, 0.25, 140, 90, 0.05), tt, 0.008, pan=0.3)
whoosh(T['thing10'] - 0.1, T['thing10'] + 0.35, 0.008, 600, 2400, 0.0, 0.1)
beam(T['thing10'] + 0.6, T['want'] + 0.2, 0.006)
SFX.add(A.shimmer(['F7', 'Bb7'], 1.6, 0.05, 1.3), T['want'] - 0.05, 0.009)
clack(0.03, T['design'] - 0.1)
SFX.add(A.boom(0.5, 1.2, 80, 45, 0.4), T['design'] - 0.1, 0.018)

# the final line: the light flies to the crown; the system powers down
SFX.add(A.riser(T['day'] - T['stop'], 200, 1200) * 0.35, T['stop'], 0.012)
SFX.add(A.shimmer(['D7', 'F#7', 'A7'], 1.6, 0.05, 1.3), T['day'], 0.01)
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


orch = S['strings'] * 1.0 + S['brass'] * 0.8 + S['perc'] * 0.9 + S['piano'] * 0.85 + S['woods'] * 0.8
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

