"""THE PRICE OF LOOKING SUCCESSFUL v2: cinematic score + sound design + voice (client standard, 9 Dec 2026: genuinely
motivating cinematic music that builds momentum, carefully timed progression, moments that breathe, premium sound design,
all commercially licensed).

Score: an original composition written here as MIDI and played by sampled orchestra and piano from the MuseScore General
SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain), rendered with FluidSynth, mixed in
numpy with our own hall reverb. D minor for the problem, a warm turn to F major for the person who doesn't upgrade, tension
under the pressure, near silence on "So stop paying for applause", D major on the final line, then the music winds down
with the system (ritardando, lights out, one last piano note on the star's pinpoint).
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/looking2/Looking2.tsx.
Mix: voice -16 LUFS (placed at +0.35 s like the video), music bed under it with ducking, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_looking2.py <voice.wav> <out_dir> <public_wav>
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
A.reseed(20261209)
rng = np.random.default_rng(29)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'looking2')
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
    rich=ws(0, 4), others=ws(0, 5), looking=ws(0, 10), pay=ws(1, 3), month=ws(1, 6), gone=ws(1, 9),
    flat=ws(2, 0), car=ws(2, 2), watch=ws(2, 4), look=ws(3, 0), who=ws(3, 5),
    neigh=ws(4, 1), photo=ws(4, 6), meet=ws(4, 10), meeting=ws(4, 15),
    funny=ws(5, 0), nobody=ws(5, 3), busy=ws(5, 5), paying=ws(5, 8),
    mean=ws(6, 0), numbers=ws(6, 2), matter=ws(6, 5), dont=ws(6, 6),
    now=ws(7, 0), earns=ws(7, 4), earn=ws(7, 7), and_=ws(7, 8), upgrade=ws(7, 11), money=ws(7, 12), growing=ws(7, 14), year=ws(7, 15), year2=ws(7, 17),
    claps=ws(8, 0), notices=ws(8, 3), andw=ws(8, 4), works=ws(8, 9),
    some=ws(9, 0), stopping=ws(9, 4), rich2=ws(9, 8), pressure=ws(9, 11), prove=ws(9, 13), made=ws(9, 16), it=ws(9, 17),
    so=ws(10, 0), stop=ws(10, 1), applause=ws(10, 4),
    build=ws(11, 0), doesnt=ws(11, 3), to=ws(11, 5), seen=ws(11, 7),
)
LAND = 44.92
TOP0, TOP1 = T['stop'] + 0.45, T['applause'] + 0.25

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

# S1 hook (0 - 5.2): a low D, a lonely piano, the spotlight's chord on "Others"
cb.n(0.0, 5.4, 'D2', 58)
vc.n(0.15, 2.4, 'D3', 50)
vc.n(T['others'] - 0.05, 2.9, 'F3', 54)
pad.n(0.2, T['others'] - 0.1, ['D3', 'F3', 'A3'], 46)
pad.n(T['others'] - 0.1, 5.4 - T['others'], ['A#2', 'D3', 'F3', 'A#3'], 52)
pad.expr([(0, 70), (2.4, 92), (5.0, 84)])
for t, nm, v in [(0.45, 'A4', 52), (1.12, 'D5', 50), (T['rich'], 'F5', 60), (2.05, 'E5', 44), (T['others'], 'D5', 56), (3.2, 'A#4', 48), (T['looking'], 'A4', 52), (4.55, 'G4', 44)]:
    pno.n(t, 1.6, nm, v)
for i, d in enumerate([0, 0.19, 0.36, 0.55, 0.77, 1.0, 1.24]):
    cel.n(T['looking'] + d, 0.6, ['D6', 'F6', 'A6', 'C7', 'A6', 'F6', 'D7'][i], 34)

# S2 momentum (5.2 - 11.9): a spiccato pulse that the pay rise switches on, the drain cuts, the upgrades push up a step at a time
E8 = 60 / 96 / 2


def ostinato(t0, t1, notes, v=46, step=E8, part=None, dur=0.16):
    part = part or vln
    t, i = t0, 0
    while t < t1 - 0.02:
        part.n(t, dur, notes[i % len(notes)], v + (6 if i % 4 == 0 else 0))
        t += step
        i += 1


ostinato(T['pay'] - 0.02, T['gone'] - 0.1, ['D4', 'A3', 'F4', 'A3'], 44)
ostinato(T['flat'] - 0.02, T['car'] - 0.02, ['F4', 'C4', 'A4', 'C4'], 48)
ostinato(T['car'] - 0.02, T['watch'] - 0.02, ['G4', 'D4', 'A#4', 'D4'], 52)
ostinato(T['watch'] - 0.02, T['look'] + 0.2, ['A4', 'E4', 'C#5', 'E4'], 56)
for t, root, ch in [(T['pay'] - 0.02, 'D2', ['D3', 'F3', 'A3']), (T['flat'] - 0.02, 'F2', ['C3', 'F3', 'A3']), (T['car'] - 0.02, 'G2', ['D3', 'G3', 'A#3']), (T['watch'] - 0.02, 'A2', ['C#3', 'E3', 'A3'])]:
    cb.n(t, 1.25, root, 66)
    vc.n(t, 1.25, root[0] + '3', 52)
    pad.n(t, 1.3, ch, 50)
    pno_l.n(t, 1.0, [root, root[:-1] + str(int(root[-1]) + 1)], 50)
pad.expr([(5.2, 80), (T['gone'] - 0.1, 92), (T['gone'], 60), (T['flat'], 86), (11.8, 104)])
timp.n(T['pay'] + 0.05, 0.8, 'D2', 62)
timp.n(T['flat'], 0.8, 'F2', 58)
timp.n(T['watch'], 0.8, 'A1', 64)
pno.n(T['gone'] + 0.02, 2.0, ['D3', 'A3'], 40)

# S3 (11.9 - 20.3): "who's it really for?" held open; L5 walks Gm - Dm/F - A - Dm with the pulse back, horns underneath
pad.n(T['look'], T['who'] - T['look'], ['D3', 'F3', 'A3', 'D4'], 54)
pad.n(T['who'], 15.3 - T['who'], ['A#2', 'D3', 'F3', 'A#3', 'D4'], 58)
vln.n(T['who'] + 0.2, 1.5, 'F5', 46)
cb.n(T['look'], T['who'] - T['look'], 'D2', 56)
cb.n(T['who'], 15.3 - T['who'], 'A#1', 58)
for t, nm in [(T['look'] + 0.4, 'A4'), (12.95, 'F4'), (T['who'], 'D5'), (14.3, 'C5'), (T['who'] + 1.05, 'A#4')]:
    pno.n(t, 1.5, nm, 44)
L5 = [(15.25, 'G2', ['G3', 'A#3', 'D4'], ['G4', 'D4', 'A#4', 'D4']), (16.98, 'F2', ['F3', 'A3', 'D4'], ['F4', 'D4', 'A4', 'D4']),
      (T['meet'], 'A2', ['E3', 'A3', 'C#4'], ['A4', 'E4', 'C#5', 'E4']), (19.9, 'D2', ['D3', 'F3', 'A3'], ['D5', 'A4', 'F5', 'A4'])]
for i, (t, root, ch, ost) in enumerate(L5):
    t1 = L5[i + 1][0] if i + 1 < len(L5) else T['nobody'] - 0.05
    pad.n(t, t1 - t + 0.1, ch, 52)
    cb.n(t, t1 - t, root, 60)
    hn.n(t, t1 - t, [ch[0], ch[2]], 44)
    ostinato(t, t1, ost, 42)
hn.expr([(15.2, 60), (19.9, 90), (21.6, 70)])

# S4 (20.3 - 24.9): nobody's watching: the pulse stops, high strings hang; pizzicato plucks for everyone's own car payment
pad.n(T['nobody'] - 0.05, T['busy'] - T['nobody'] + 0.1, ['A#3', 'D4', 'F4', 'A4'], 46)
trem.n(T['nobody'] - 0.05, T['busy'] - T['nobody'], ['D5', 'F5'], 30)
cb.n(T['nobody'] - 0.05, 3.0, 'A#1', 48)
pno.n(T['nobody'] + 0.3, 2.0, 'F5', 40)
pno.n(T['nobody'] + 1.0, 2.0, 'D5', 36)
pad.n(T['busy'], 24.9 - T['busy'], ['C3', 'E3', 'G3', 'C4'], 48)
cb.n(T['busy'], 24.9 - T['busy'], 'C2', 52)
for i in range(6):
    pizz.n(T['paying'] - 0.15 + 0.12 * i + 0.05, 0.4, ['G3', 'C4', 'E4', 'G4', 'C5', 'E5'][i], 70)

# S5 (24.9 - 30.0): the numbers that matter don't move: almost nothing, then a breath that swells into the turn
cb.n(T['mean'], 30.0 - T['mean'], 'D1', 50)
vc.n(T['mean'] + 0.1, 30.0 - T['mean'], 'D2', 40)
vln.n(T['numbers'], 30.0 - T['numbers'], 'A5', 26)
vln.expr([(T['numbers'], 60), (28.4, 64), (29.95, 100)])
pno.n(T['numbers'], 2.4, 'D6', 40)
pno.n(T['matter'], 2.4, 'A5', 36)
pno.n(T['dont'], 3.0, ['D2', 'D3'], 46)
pad.n(28.9, 1.15, ['A2', 'C3', 'E3', 'A3'], 40)
pad.expr([(24.9, 70), (28.9, 50), (29.98, 100)])

# S6 (30.0 - 37.4): someone who doesn't upgrade: warm F major, a melody that lifts year after year
L8 = [(T['now'], 'F2', ['F3', 'A3', 'C4']), (T['earns'], 'E2', ['E3', 'G3', 'C4']), (T['earn'], 'D2', ['D3', 'F3', 'A3']), (T['and_'], 'A#1', ['A#2', 'D3', 'F3']),
      (T['money'], 'F2', ['F3', 'A3', 'C4', 'F4']), (T['growing'], 'C2', ['E3', 'G3', 'C4', 'E4']), (T['year'], 'A#1', ['F3', 'A#3', 'D4', 'F4']), (T['year2'], 'A1', ['F3', 'A3', 'C4', 'F4'])]
for i, (t, root, ch) in enumerate(L8):
    t1 = L8[i + 1][0] if i + 1 < len(L8) else T['claps'] - 0.1
    pad.n(t, t1 - t + 0.08, ch, 56 + 2 * i)
    cb.n(t, t1 - t, root, 60 + i)
    vc.n(t, t1 - t, root[:-1] + str(int(root[-1]) + 1), 50 + i)
    k, step = 0, 60 / 84 / 2
    while t + k * step < t1 - 0.05:  # piano arpeggio
        nm = (ch + [ch[1][:-1] + str(int(ch[1][-1]) + 1)])[[0, 1, 2, 3, 2, 1][k % 6] % (len(ch) + 1)]
        pno.n(t + k * step, 0.9, nm[:-1] + str(int(nm[-1]) + 1), 40 + 2 * i)
        k += 1
for t, nm, d in [(T['now'] + 0.3, 'A4', 1.2), (T['earns'], 'C5', 1.0), (T['earn'], 'D5', 0.5), (T['and_'], 'F5', 1.4), (T['money'], 'A5', 0.85), (T['growing'], 'G5', 0.8), (T['year'], 'F5', 0.7), (T['year2'], 'A5', 0.6)]:
    vln.n(t, d, nm, 58)
hn.n(T['money'], T['claps'] - T['money'] - 0.1, ['F3', 'C4'], 50)
pad.expr([(30.0, 82), (T['money'], 96), (37.3, 112)])
vln.expr([(30.0, 90), (37.3, 112)])
for k in range(10):
    timp.n(36.55 + k * 0.08, 0.1, 'F2', 30 + 4 * k)

# S7 (37.4 - 42.6): nobody claps: piano alone, then a warm bloom into "works"
pno.n(T['claps'], 2.0, ['A#3', 'F4', 'A4'], 46)
pno.n(T['notices'] - 0.05, 2.0, ['G3', 'D4', 'A#4'], 42)
pad.n(T['claps'] + 0.1, T['andw'] - T['claps'], ['A#2', 'F3', 'D4'], 36)
pad.n(T['andw'], 42.7 - T['andw'], ['F2', 'C3', 'A3', 'C4', 'G4'], 54)
pad.expr([(T['claps'], 70), (T['andw'], 66), (T['works'], 108), (42.6, 70)])
cb.n(T['andw'], 42.6 - T['andw'], 'F1', 56)
hn.n(T['works'] - 0.1, 1.2, ['A3', 'C4', 'F4'], 52)
for i, nm in enumerate(['F5', 'A5', 'C6', 'F6', 'A6']):
    harp.n(T['works'] - 0.25 + i * 0.05, 1.5, nm, 54)
    cel.n(T['works'] + 0.05 + i * 0.07, 1.2, nm, 30)

# S8 (42.6 - 50.6): the pressure: a low ostinato, stabs where the house front lands, tremolo climbing to "made it"
E8b = 60 / 104 / 2
ostinato(T['some'], 50.45, ['D2', 'D2', 'D3', 'D2'], 50, E8b, vc, 0.14)
ostinato(T['some'] + 0.02, 50.45, ['D1', 'D1', 'D2', 'D1'], 46, E8b, cb, 0.18)
vc.expr([(42.8, 70), (LAND, 96), (T['pressure'], 108), (50.4, 124)])
cb.expr([(42.8, 70), (LAND, 96), (50.4, 120)])
pad.n(T['some'], LAND - T['some'], ['D3', 'F3', 'A3'], 48)
pad.n(LAND, T['pressure'] - LAND, ['A#2', 'D3', 'F3', 'A#3'], 56)
pad.n(T['pressure'], T['prove'] - T['pressure'], ['G2', 'A#2', 'D3', 'G3'], 60)
pad.n(T['prove'], 50.45 - T['prove'], ['A2', 'C#3', 'E3', 'A3'], 64)
pad.expr([(42.7, 70), (50.4, 118)])
hn.n(LAND, 0.9, ['D3', 'A3'], 82)
hn.n(T['pressure'], 1.2, ['G2', 'D3'], 78)
hn.n(T['prove'], 50.45 - T['prove'], ['A2', 'E3', 'A3'], 70)
hn.expr([(LAND - 0.1, 100), (50.4, 120)])
timp.n(LAND, 1.0, 'D2', 100)
timp.n(T['pressure'], 1.0, 'G1', 92)
for k in range(int((50.4 - T['made']) / 0.06)):
    timp.n(T['made'] + k * 0.06, 0.08, 'A1', 40 + 3 * k)
for t, nm in [(46.5, 'D5'), (T['pressure'], 'F5'), (T['prove'], 'A5'), (48.9, 'A#5'), (T['made'], 'C#6')]:
    trem.n(t, 50.45 - t, nm, 46)
trem.expr([(46.4, 70), (50.4, 124)])

# S9 (50.6 - 54.0): So stop paying for applause: the orchestra lets go; a held breath, then the swell into the last line
cb.n(50.7, 3.3, 'D1', 34)
pno.n(T['stop'] + 0.02, 2.4, 'A5', 34)
pad.n(T['applause'] + 0.35, 54.05 - T['applause'] - 0.35, ['D3', 'F#3', 'A3', 'D4'], 50)
pad.expr([(T['applause'] + 0.3, 30), (54.0, 104)])

# S10 (54.0 - 57.5): Build wealth that doesn't need to be seen: D major, everything warm and wide
L12 = [(T['build'], 'D2', ['D3', 'F#3', 'A3', 'D4', 'F#4']), (T['doesnt'], 'B1', ['B2', 'D3', 'G3', 'B3', 'D4']), (T['to'], 'A1', ['A2', 'C#3', 'E3', 'A3', 'E4']), (T['seen'], 'D2', ['D3', 'A3', 'D4', 'F#4', 'A4'])]
for i, (t, root, ch) in enumerate(L12):
    t1 = L12[i + 1][0] if i + 1 < len(L12) else AT + 4.6
    pad.n(t, t1 - t + 0.1, ch, 62)
    cb.n(t, t1 - t, root, 66)
    vc.n(t, t1 - t, root[:-1] + str(int(root[-1]) + 1), 56)
    hn.n(t, t1 - t, ch[1:3], 56 if i < 3 else 62)
    choir.n(t, t1 - t, ch[2:], 40 if i < 3 else 50)
for t, nm, d in [(T['build'] + 0.05, 'F#5', 1.0), (T['doesnt'], 'G5', 0.6), (T['to'], 'E5', 0.5), (T['seen'], 'D5', AT + 4.2 - T['seen'])]:
    vln.n(t, d, nm, 62)
for k in range(12):
    timp.n(T['seen'] - 0.6 + k * 0.05, 0.08, 'A1', 34 + 4 * k)
timp.n(T['seen'], 2.0, 'D2', 88)
for i, nm in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6']):
    harp.n(T['seen'] - 0.3 + i * 0.05, 2.0, nm, 50)
pno.n(T['seen'], 3.0, ['D3', 'A3', 'D4', 'F#4'], 52)

# S11 (57.5 - end): the shutdown: the chord thins and dims, the piano slows to a stop, one last high D on the pinpoint
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(AT - 0.4, 108 if p_ is not vln else 112), (AT + SHUT['down'], 92), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for t, nm in [(AT + 0.3, 'A5'), (AT + 1.15, 'F#5'), (AT + 2.25, 'D5'), (AT + 3.7, 'A4')]:
    pno.n(t, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'D6', 30)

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


# camera glides (soft air on every big move)
for a, b_, g_ in [(2.3, 3.05, 0.035), (4.75, 5.55, 0.035), (7.75, 8.6, 0.03), (12.1, 13.55, 0.05), (14.95, 15.65, 0.04), (18.0, 18.85, 0.03), (20.15, 21.35, 0.045),
                  (22.85, 23.95, 0.04), (24.65, 25.95, 0.05), (29.85, 31.05, 0.05), (37.25, 38.45, 0.04), (41.9, 43.4, 0.035), (48.35, 49.7, 0.04)]:
    whoosh(a, b_, g_, pan0=-0.5, pan1=0.5)
# A: coins land; the stage light; the flashes
for k, a in enumerate([0.3, 0.75, 1.15, T['rich'], 2.0, 2.4, 2.9, 3.4, 4.0, 4.6, 5.2]):
    coin(a + 0.3, 0.035 if a < 3 else 0.02, -0.2, k)
clack(0.07, T['others'] - 0.06)
SFX.add(noise(2.6, 80, 300, 0.05, 0.4) * 0.3, T['others'], 0.03)  # light hum
for i, d in enumerate([0, 0.19, 0.36, 0.55, 0.77, 1.0, 1.24]):
    shutter(T['looking'] + d, 0.045, (-0.5 + i * 0.17))
# B: the pay rise, a month, gone
SFX.add(A.whoosh(0.35, 2000, 500, 0, 0) * 0.3, T['pay'] - 0.25, 0.04)
coin(T['pay'] + 0.1, 0.05, 0.0, 2)
liquid(T['pay'] + 0.1, 0.65, True, 0.035)
SFX.add(pop(1200), T['pay'] + 0.15, 0.03, send=0.2)
u0, u1 = T['month'] - 0.05, T['gone'] - 0.15
for k in range(29):
    if k % 2 == 0:
        SFX.add(A.paper_flick(), u0 + (u1 - u0) * (k + 1) / 29, 0.02, pan=0.35)
liquid(T['gone'] - 0.12, 0.65, False, 0.04)
SFX.add(A.whoosh(1.0, 900, 300, -0.3, 0.6) * 0.3, T['gone'] - 0.05, 0.05, send=0.2)
# C: steps, the flat, the car, the watch, tags
for i in range(3):
    SFX.add(A.boom(0.4, 0.5, 120, 60, 0.12), 8.05 + 0.16 * i + 0.3, 0.05)
clack(0.05, T['flat'] + 0.02)
SFX.add(A.shimmer(['F6', 'A6', 'C7'], 1.2, 0.05, 0.9), T['flat'] + 0.1, 0.012, send=0.5)
ticks(T['flat'] + 0.1, T['flat'] + 0.85, 30, 14, 0.008, 2.6)
SFX.add(A.whoosh(0.5, 400, 1600, 0.2, 0.7) * 0.3, T['car'] - 0.05, 0.035)
SFX.add(A.whoosh(0.6, 300, 1800, -0.7, 0.0) * 0.3, T['car'], 0.05)
clack(0.05, T['car'] + 0.05)
SFX.add(A.shimmer(['A6', 'E7'], 0.8, 0.02, 0.6), T['car'] + 0.55, 0.014, pan=0.2, send=0.5)
SFX.add(A.whoosh(0.35, 2400, 600, 0, 0) * 0.3, T['watch'] - 0.15, 0.03)
clack(0.05, T['watch'] + 0.02)
SFX.add(clink(3100, 0.8, 0.25), T['watch'] + 0.18, 0.03, send=0.4)
SFX.add(A.shimmer(['C#7', 'E7'], 0.9, 0.02, 0.7), T['watch'] + 0.4, 0.016, send=0.5)
for at in (T['flat'] + 0.5, T['car'] + 0.55, T['watch'] + 0.45):
    SFX.add(pop(950), at, 0.025, send=0.2)
# D: the seats, the light swinging over them
SFX.add(A.boom(0.5, 1.2, 70, 40, 0.4), 12.4, 0.04)
SFX.add(A.whoosh(1.4, 200, 900, -0.6, 0.6) * 0.3, T['who'] - 0.05, 0.035, send=0.3)
# E: neighbours' windows, the holiday photo, the meeting
for i in range(3):
    SFX.add(A.tick(2.4, 0.03, 0.3), T['neigh'] + 0.25 + 0.2 * i, 0.02, pan=-0.3 + 0.3 * i)
SFX.add(A.whoosh(0.45, 300, 1300, 0, 0) * 0.3, T['photo'] - 0.25, 0.03)
shutter(T['photo'] + 0.18, 0.06)
ticks(T['photo'] + 0.35, T['photo'] + 1.3, 34, 5, 0.012, 2.4)
SFX.add(A.whoosh(0.4, 600, 2400, 0.8, 0.3) * 0.3, T['meet'] + 0.05, 0.03)
ticks(T['meet'] + 0.1, T['meet'] + 0.85, 30, 10, 0.012, 2.5)
SFX.add(A.shimmer(['E7', 'B7'], 0.8, 0.02, 0.6), T['meeting'] - 0.05, 0.014, send=0.5)
# F: nobody's watching: everything clicks off; everyone's own car payment
for i, d in enumerate([0.1, 0.25, 0.4]):
    SFX.add(A.tick(1.4, 0.04, 0.5), T['nobody'] + d, 0.025, pan=-0.3 + 0.3 * i)
SFX.add(power_down(0.6, 600, 3.0), T['nobody'] + 0.45, 0.012)
SFX.add(A.boom(0.3, 1.0, 80, 40, 0.3), T['nobody'] + 0.1, 0.03)
for i in range(6):
    SFX.add(pop(780 + 40 * i), T['paying'] - 0.15 + 0.12 * i + 0.05, 0.02, pan=-0.6 + 0.24 * i, send=0.2)
# G: the numbers that matter
SFX.add(A.whoosh(0.7, 500, 3000, 0, 0) * 0.3, 25.55, 0.02)
ticks(T['numbers'] - 0.05, T['numbers'] + 0.25, 30, 30, 0.01, 2.4)
ticks(T['numbers'] + 0.25, T['numbers'] + 0.55, 30, 30, 0.01, 2.4)
SFX.add(np.sin(2 * np.pi * 660 * np.arange(int(1.45 * SR)) / SR) * A.env_adsr(int(1.45 * SR), 0.1, 0.4), 26.85, 0.006, send=0.4)
ticks(T['dont'] + 0.02, T['dont'] + 0.6, 40, 12, 0.012, 1.8)
SFX.add(A.heartbeat(0.6), 28.75, 0.035)
SFX.add(A.heartbeat(0.5), 29.55, 0.028)
SFX.add(A.whoosh(1.1, 1800, 250, 0, 0) * 0.3, 29.85, 0.04, send=0.2)
# H: the two bars, the upgrade, the coins
SFX.add(A.boom(0.4, 0.6, 110, 55, 0.15), 30.6, 0.04)
liquid(T['earns'] - 0.05, 0.6, True, 0.03)
SFX.add(A.bell('A5', 1.6, 0.5), T['earn'], 0.012, send=0.5)
liquid(T['upgrade'] - 0.35, 0.5, False, 0.03)
for a in [T['upgrade'] + 0.12] + [c + 0.88 for c in (35.0, 36.0, 37.0)]:
    SFX.add(A.whoosh(0.35, 500, 2200, -0.8, -0.4) * 0.3, a - 0.15, 0.025)
    SFX.add(A.shimmer(['A6', 'E7'], 0.6, 0.01, 0.5), a, 0.01, pan=-0.6, send=0.4)
for c in (35.0, 36.0, 37.0):
    liquid(c, 0.45, True, 0.012)
for k in range(16):
    coin(T['money'] + 0.05 + 0.7 * (k / 15) ** 0.8, 0.02, 0.1, k)
nt = T['money'] + 0.8
for k in range(15):
    coin(nt + k * (37.2 - nt) / 15, 0.016, 0.1, k + 3)
for k in range(10):
    SFX.add(A.tick(2.0, 0.025, 0.2), T['money'] + 0.4 + k * (37.1 - T['money'] - 0.4) / 10, 0.01, pan=0.2)
# I: works
SFX.add(A.reverse_swell(1.3, 300, 5000), T['works'] - 1.0, 0.03)
SFX.add(A.shimmer(['F6', 'C7', 'F7'], 2.0, 0.05, 1.6), T['works'] + 0.3, 0.014, send=0.6)
# J: the house front comes down, presses, turns out to be a board
clack(0.06, 43.0)
SFX.add(noise(T['stop'] - 43.0, 80, 260, 0.1, 0.05) * 0.3, 43.0, 0.025)  # spotlight hum
SFX.add(A.riser(LAND - 43.0, 60, 260), 43.0, 0.03)
SFX.add(A.whoosh(0.7, 2000, 200, 0, 0) * 0.3, LAND - 0.6, 0.06)
SFX.add(A.boom(1.2, 3.0, 62, 30, 0.9), LAND, 0.12)
SFX.add(A.taiko(1.0), LAND, 0.09, send=0.3)
for k in range(6):
    coin(LAND + 0.01 * k, 0.02, (-0.3 + 0.12 * k), k)
SFX.add(creak(1.0), T['pressure'] - 0.1, 0.03, send=0.3)
SFX.add(A.boom(0.6, 1.5, 55, 32, 0.6), T['pressure'], 0.06)
for k, pan in ((0, -0.5), (1, 0.5)):
    t0 = T['pressure'] + 0.1 + 0.12 * k
    coin(t0, 0.03, pan, k)
    coin(t0 + 0.55, 0.035, pan * 1.3, k + 2)
SFX.add(A.whoosh(1.3, 300, 1500, -0.5, 0.5) * 0.3, T['prove'] + 0.05, 0.045)
SFX.add(creak(1.2), T['prove'] + 0.1, 0.04, send=0.3)
SFX.add(A.wood_click(0.45), T['prove'] + 0.75, 0.05, send=0.35)
SFX.add(A.wood_click(0.4), T['prove'] + 0.9, 0.04, send=0.35)
# K: the light goes off; the board falls; the coins spring back
SFX.add(A.wood_click(0.6), T['stop'], 0.07, send=0.3)
SFX.add(power_down(0.45, 300, 4.0), T['stop'] + 0.02, 0.02)
SFX.add(A.whoosh(TOP1 - TOP0 + 0.1, 300, 1200, 0, 0.6) * 0.3, TOP0, 0.05)
SFX.add(A.boom(1.0, 2.5, 70, 32, 0.7), TOP1, 0.11)
SFX.add(noise(0.9, 200, 2500, 0.005, 0.7), TOP1, 0.03, pan=0.4, send=0.3)
for i, nm in enumerate([1760, 2217, 2637, 3520]):
    SFX.add(clink(nm, 1.0, 0.35), T['applause'] + 0.05 + 0.07 * i, 0.025, send=0.4)
# L: the last line, the light flies into the crown, the system powers down
for k in range(4):
    coin(T['build'] + 0.05 + k * (T['seen'] - T['build']) / 4, 0.012, 0.0, k)
SFX.add(A.riser(AT - 0.12 - (AT - 0.95), 400, 2400) * 0.5, AT - 0.95, 0.02)
SFX.add(A.bell('D6', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
for i in range(21):
    SFX.add(A.tick(2.6, 0.015, 0.1), AT + SHUT['on'] + i * 0.035, 0.004, pan=-0.5 + i / 20)
SFX.add(power_down(2.4, 220, 1.1), AT + SHUT['down'], 0.035)
SFX.add(noise(2.4, 60, 180, 0.3, 1.5) * 0.4, AT + SHUT['down'], 0.03)
for i in range(21):
    lo, hi = SHUT['lettersOff']
    SFX.add(A.tick(1.6, 0.015, 0.12), AT + lo + (20 - i) / 20 * (hi - lo), 0.004, pan=-0.5 + i / 20)
SFX.add(A.reverse_swell(0.7, 800, 6000), AT + SHUT['swell'][0], 0.012)
SFX.add(A.bell('D7', 1.6, 0.45), AT + SHUT['pin'][0] + 0.05, 0.01, send=0.6)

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
