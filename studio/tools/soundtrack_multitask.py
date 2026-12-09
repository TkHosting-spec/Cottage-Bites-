"""MULTITASKING IS A TERRIBLE FLEX: cinematic score + sound design + voice (Cryothum-style standard, 9 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra and piano from the MuseScore General
SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain), rendered with FluidSynth, mixed in
numpy with our own hall reverb. E minor. The idea of the music is the idea of the video: attention scattered, then gathered.
It opens busy and fragmented: a celesta note for every tab that opens, a restless pizzicato ostinato, marimba notes jumping
between registers for every message, envelope and bell. On "jump back to the tab" the ostinato doubles; on "forget" the
whole orchestra forgets and only one high note is left. Six o'clock sinks and slows; the light's busy path is a scattered
run; "what did you actually finish?" is a lone unresolved piano note over silence. The middle is thoughtful: a quiet pulse,
piano phrases that stop halfway, every switch of attention a quieter pluck, ten tubes that each stop halfway up. "I do it
too" turns wry and light (C major, with a mock-heroic horn on "important"). "Needed everywhere" is tension: tremolo,
timpani, a low accent on every tug, a hollow fifth on "nowhere". Then the clearing: one piano note on "pick one thing", a
chord that loses a note at every tether cut, and the timer's steady pulse for the hour. The scattered notes finally become
one legato line, the pieces land on a rising harp, "finished" arrives on G major, and the final line climbs C - D to an
E major resolution on "finish". The music winds down with the system.
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/multitask/Multitask.tsx.
Mix: voice -16 LUFS (placed at +0.35 s like the video), music bed under it with ducking, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_multitask.py <voice.wav> <out_dir> <public_wav>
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
A.reseed(20261213)
rng = np.random.default_rng(43)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'multitask')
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
    right=ws(0, 0), twelve=ws(0, 5),
    three=ws(1, 0), chats=ws(1, 1), email=ws(1, 3), half=ws(1, 6), monday=ws(1, 11),
    you2=ws(2, 0), answer=ws(2, 1), message=ws(2, 3), check=ws(2, 4), notification=ws(2, 6), jump=ws(2, 7), tab=ws(2, 11), forget=ws(2, 13), it2=ws(2, 17),
    by=ws(3, 0), oclock=ws(3, 2), youre=ws(3, 3), exhausted=ws(3, 4), you3=ws(3, 5), busy=ws(3, 7), day3=ws(3, 9),
    so4=ws(4, 0), what=ws(4, 1), finish4=ws(4, 5),
    heres=ws(5, 0), every=ws(5, 6), switch5=ws(5, 9), part=ws(5, 10), thing5=ws(5, 18),
    so6=ws(6, 0), spend=ws(6, 2), halfway=ws(6, 8), and6=ws(6, 9), nothing=ws(6, 10), way=ws(6, 13),
    and7=ws(7, 0), i7=ws(7, 2), too=ws(7, 5), replying=ws(7, 6), two=ws(7, 8), minutes=ws(7, 9), feels=ws(7, 10), good=ws(7, 11), important=ws(7, 14),
    but8=ws(8, 0), needed=ws(8, 2), everywhere=ws(8, 3), making=ws(8, 9), progress=ws(8, 10), nowhere=ws(8, 11),
    pick=ws(9, 0), thing9=ws(9, 2), close=ws(9, 3), tabs9=ws(9, 6), phone=ws(9, 7), room=ws(9, 10), one9=ws(9, 11), hour=ws(9, 12),
    nobody=ws(10, 0), claps=ws(10, 1), but10=ws(10, 2), end10=ws(10, 5), somethings=ws(10, 8), finished=ws(10, 10),
    stop=ws(11, 0), handle=ws(11, 6), start=ws(11, 7), finish11=ws(11, 12),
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
pno, pno_l = Part(PIANO), Part(PIANO)
vln, pad, trem, pizz, vc, cb = Part(STR), Part(SLOW), Part(TREM), Part(PIZZ), Part(CELLO), Part(BASS)
hn, timp, choir, cel, harp, mar, glk = Part(HORN), Part(TIMP), Part(CHOIR), Part(CELESTA), Part(HARP), Part(MARIMBA), Part(GLOCK)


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


NT = 12
TAB = [T['right'] + 0.5 + (T['twelve'] - T['right'] - 0.5) * (i / (NT - 1)) ** 0.8 for i in range(NT)]
HOPS = [T['every'] - 0.05 + i * 0.44 for i in range(5)]
TUG = [T['needed'] - 0.08 + 0.22 * k for k in range(6)]
SNAPS = [T['close'] + 0.02, T['close'] + 0.28, T['close'] + 0.52, T['tabs9'] - 0.02]
PIECE_IN = [T['nobody'] + 0.62 + 0.36 * k for k in range(6)]
FLY0 = AT - 0.95

# S1 (0 - 7.2): twelve tabs open (a celesta note each, climbing), then the chats: a restless pizzicato ostinato starts
cb.n(0.15, 7.1, 'E1', 40)
pad.n(0.1, 5.2, ['E3', 'B3', 'D4', 'F#4', 'G4'], 40)
pad.expr([(0, 50), (2.3, 76), (5.0, 72)])
for i, (tt, nm) in enumerate(zip(TAB, ['E5', 'G5', 'B5', 'D6', 'E6', 'F#6', 'G6', 'B6', 'D7', 'E7', 'F#7', 'G7'])):
    cel.n(tt, 0.45, nm, 30 + i)
HARM1 = [(0, ['E3', 'B3', 'E4', 'B3', 'G3', 'B3', 'E4', 'B3']), (5.3, ['C3', 'G3', 'C4', 'G3', 'E3', 'G3', 'C4', 'G3']),
         (7.2, ['A2', 'E3', 'A3', 'E3', 'C3', 'E3', 'A3', 'E3']), (8.4, ['B2', 'F#3', 'B3', 'F#3', 'D#3', 'F#3', 'B3', 'F#3']),
         (9.6, ['E3', 'B3', 'E4', 'B3', 'G3', 'B3', 'E4', 'B3'])]
ostinato(pizz, T['three'] - 0.1, T['jump'], 0.25, HARM1, 42, 58)
ostinato(pizz, T['jump'], T['forget'] - 0.03, 0.125, HARM1, 58, 66)  # "jump back to the tab": it doubles
chord(5.3, 7.2, 'C2', ['C3', 'G3', 'B3', 'E4'], 42)
chord(7.2, 8.4, 'A1', ['A2', 'E3', 'G3', 'C4'], 46)
chord(8.4, 9.6, 'B1', ['B2', 'F#3', 'A3', 'D#4'], 50)
chord(9.6, T['forget'] - 0.03, 'E1', ['E3', 'G3', 'B3', 'E4'], 54)
trem.n(7.2, T['forget'] - 7.23, ['E4', 'B4'], 40)
trem.expr([(7.2, 40), (T['forget'] - 0.2, 92), (T['forget'] - 0.02, 0)])
# every message, envelope and bell: a marimba note in a different register (attention jumping about)
for tt, nm in [(T['three'] - 0.08, 'B5'), (T['three'] + 0.08, 'E6'), (T['chats'] - 0.02, 'G5'), (T['email'] - 0.1, 'D6'),
               (T['answer'] + 0.12, 'F#5'), (T['message'] + 0.1, 'B6'), (T['check'] - 0.02, 'E5'), (T['notification'], 'A6'),
               (T['jump'] + 0.25, 'G6'), (T['tab'], 'D5')]:
    mar.n(tt, 0.3, nm, 58)
pno_l.n(T['half'] - 0.12, 1.6, ['E2', 'B2'], 50)  # the half-finished thing has weight
pno.n(T['monday'] - 0.05, 0.9, ['G4', 'B4'], 36)
for i, nm in enumerate(['E5', 'F#5', 'G5', 'B5']):  # "check a notification": a little flourish
    vln.n(T['check'] + 0.05 + i * 0.07, 0.12, nm, 50)
# "and forget": the orchestra forgets; one high note is left hanging
vln.n(T['forget'] - 0.02, T['it2'] - T['forget'] + 0.5, 'E6', 34)
vln.expr([(T['forget'], 70), (T['it2'] + 0.3, 40), (T['it2'] + 0.55, 0), (T['it2'] + 0.6, 100)])
cb.n(T['forget'] + 0.2, 2.0, 'E1', 30)

# S3 (12.9 - 17.0): six o'clock sinks and slows; the lid droops on a falling cello; the busy path is a scattered run
chord(T['by'] - 0.1, T['youre'] - 0.05, 'A1', ['A2', 'E3', 'G3', 'C4'], 44)
chord(T['youre'] - 0.05, T['you3'] - 0.1, 'G1', ['G2', 'E3', 'G3', 'B3'], 42)
chord(T['you3'] - 0.1, T['busy'] - 0.05, 'F#1', ['F#2', 'C3', 'E3', 'A3'], 40)
chord(T['busy'] - 0.05, 16.95, 'B1', ['B2', 'F#3', 'A3', 'D#4'], 46)
pad.expr([(T['by'] - 0.1, 60), (T['exhausted'] + 0.5, 50), (16.6, 70), (16.95, 0), (17.0, 90)])
STEPS3 = lambda t: 0.25 + 0.22 * min(1, max(0, (t - T['by']) / 2.3))  # noqa: E731
ostinato(pizz, T['by'] - 0.05, T['busy'] - 0.5, STEPS3, [(0, ['A2', 'E3', 'A3', 'E3']), (T['youre'] - 0.05, ['G2', 'E3', 'G3', 'E3']),
                                                       (T['you3'] - 0.1, ['F#2', 'C3', 'E3', 'C3'])], 50, 34)
for i, nm in enumerate(['A3', 'G3', 'F#3', 'E3', 'D#3']):
    vc.n(T['youre'] - 0.05 + i * 0.22, 0.24, nm, 50 - 3 * i)
RUN = ['B4', 'F#5', 'D5', 'A5', 'E5', 'B5', 'F#5', 'D6', 'A5', 'E6', 'B5', 'G5', 'D6', 'A5', 'F#6', 'B5', 'E5', 'A5', 'D5', 'G5', 'B4', 'F#5', 'D5', 'B4']
for i, nm in enumerate(RUN):
    (harp if i % 2 else mar).n(T['busy'] - 0.45 + i * (1.25 / len(RUN)), 0.25, nm, 52 - i)

# S4 (17.0 - 19.8): "so... what did you actually finish?": almost nothing; a lone piano question that does not resolve
cb.n(17.3, 2.7, 'E1', 32)
pad.n(17.4, 2.5, ['B2', 'E3'], 28)
pno.n(T['what'], 1.2, 'B4', 40)
pno.n(T['finish4'] - 0.02, 1.6, 'C5', 44)
pno_l.n(T['finish4'] - 0.02, 1.6, 'E2', 34)

# S5 (19.8 - 29.2): thoughtful; a quiet pulse; phrases that stop halfway; every switch a quieter pluck
H5 = [(T['heres'] - 0.1, 'E1', ['E3', 'G3', 'B3']), (T['every'] - 0.1, 'C2', ['C3', 'G3', 'E4']), (T['part'] - 0.05, 'A1', ['A2', 'E3', 'C4']),
      (T['thing5'] - 0.55, 'B1', ['B2', 'F#3', 'D#4']), (T['so6'] - 0.05, 'E1', ['E3', 'G3', 'B3']), (26.6, 'C2', ['C3', 'G3', 'E4']),
      (T['halfway'] - 0.05, 'A1', ['A2', 'E3', 'C4']), (T['and6'] - 0.05, 'B1', ['B2', 'F#3', 'A3'])]
for (t0, r, nts), nxt in zip(H5, [h[0] for h in H5[1:]] + [29.15]):
    chord(t0, nxt, r, nts, 40, cello=False)
t = T['heres'] - 0.1
while t < 29.1:
    root = [h for h in H5 if h[0] <= t + 1e-6][-1][1]
    vc.n(t, 0.3, up(root), 46)
    t += 0.6
for t0, notes in [(20.5, ['E5', 'F#5', 'G5']), (21.5, ['E5', 'F#5', 'G5', 'A5']), (25.7, ['B4', 'C5', 'D5']), (26.7, ['B4', 'C5', 'D5', 'E5'])]:
    for i, nm in enumerate(notes):
        pno.n(t0 + i * 0.22, 0.3, nm, 40)
for i, (tt, nm) in enumerate(zip(HOPS, ['B5', 'E5', 'G4', 'D5', 'B4'])):
    pizz.n(tt + 0.3, 0.3, nm, 64 - 7 * i)
    glk.n(tt + 0.22, 0.4, ['E7', 'B6', 'G6', 'D7', 'A6'][i], 30 - 3 * i)
TUBE = ['E4', 'G4', 'B4', 'D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'D6']
for i, nm in enumerate(TUBE):
    t0 = T['spend'] + 0.05 + 0.13 * i
    harp.n(t0, 0.3, up(nm, -1), 42)
    harp.n(t0 + 0.08, 0.5, nm, 46)
for i, nm in enumerate(['B4', 'C5', 'D5', 'E5']):  # "nothing all the way": a line that climbs and never arrives
    vln.n(T['nothing'] - 0.05 + i * 0.22, 0.24, nm, 40 + 3 * i)

# S6 (29.2 - 35.0): "I do it too": wry and light, C major; a mock-heroic horn on "important"
H6 = [(29.45, 'C2', ['C3', 'E3', 'G3']), (30.4, 'B1', ['G2', 'D3', 'G3']), (31.35, 'A1', ['A2', 'C3', 'E3']), (32.3, 'F1', ['F2', 'A2', 'C3']),
      (T['good'] - 0.08, 'C2', ['C3', 'E3', 'G3']), (T['important'] - 0.35, 'G1', ['G2', 'B2', 'D3'])]
for (t0, r, nts), nxt in zip(H6, [h[0] for h in H6[1:]] + [35.0]):
    pad.n(t0, nxt - t0 + 0.05, [up(n_, 1) for n_ in nts], 36)
    cb.n(t0, nxt - t0, r, 40)
    for k in range(int((nxt - t0) / 0.32)):
        pizz.n(t0 + k * 0.32, 0.2, nts[k % 3] if k % 2 == 0 else up(nts[(k + 1) % 3]), 40)
for i, nm in enumerate(['C6', 'E6', 'G6', 'C7']):
    cel.n(T['good'] + i * 0.06, 0.8, nm, 40)
hn.n(T['important'] - 0.35, 1.1, ['G3', 'D4', 'G4'], 58)
hn.expr([(T['important'] - 0.35, 50), (T['important'] + 0.1, 100), (34.95, 60), (35.0, 0), (35.05, 100)])
timp.n(T['important'] - 0.35, 0.6, 'G2', 40)

# S7 (35.0 - 42.0): "needed everywhere": tension; tremolo, timpani, a low accent on every tug; a hollow fifth on "nowhere"
H7 = [(35.4, 'E1', ['E3', 'G3', 'B3']), (36.6, 'C2', ['C3', 'G3', 'E4']), (37.8, 'F#1', ['D3', 'A3', 'D4']), (39.0, 'E1', ['E3', 'G3', 'B3']),
      (T['making'] - 0.05, 'C2', ['C3', 'G3', 'E4']), (T['progress'] - 0.05, 'D2', ['D3', 'A3', 'F#4'])]
for (t0, r, nts), nxt in zip(H7, [h[0] for h in H7[1:]] + [T['nowhere'] - 0.02]):
    chord(t0, nxt, r, nts, 50, cello=False)
    trem.n(t0, nxt - t0, [up(n_) for n_ in nts[1:]], 48)
trem.expr([(35.4, 40), (T['nowhere'] - 0.1, 100), (T['nowhere'] - 0.02, 0), (T['nowhere'] + 0.05, 100)])
pad.expr([(35.4, 60), (T['nowhere'] - 0.1, 100), (T['nowhere'] - 0.02, 0), (T['nowhere'] + 0.05, 90)])
t = 35.6
while t < T['nowhere'] - 0.1:
    timp.n(t, 0.25, 'E2', 34 + 18 * (t - 35.6) / 5.4)
    t += 0.6
for k, tt in enumerate(TUG):
    cb.n(tt, 0.18, ['E1', 'B0', 'E1', 'B0', 'E1', 'G1'][k], 78)
    vc.n(tt, 0.18, ['E2', 'B1', 'E2', 'B1', 'E2', 'G2'][k], 70)
for i, nm in enumerate(['E5', 'G5', 'B5', 'D6']):  # the fake piece rises ...
    harp.n(T['making'] - 0.1 + i * 0.18, 0.3, nm, 44)
for i, nm in enumerate(['C6', 'A5', 'F#5', 'D5']):  # ... and falls
    harp.n(T['progress'] + 0.2 + i * 0.2, 0.3, nm, 44 - 3 * i)
cb.n(T['nowhere'], 1.0, 'E1', 50)
vc.n(T['nowhere'], 1.0, ['E2', 'B2'], 46)
vln.n(T['nowhere'] + 0.05, 1.0, 'E5', 30)

# S8 (42.0 - 47.7): the clearing: one note for one thing; a chord that loses a note at every cut; the hour starts ticking
pno.n(T['pick'], 2.0, 'E4', 54)
pno_l.n(T['pick'], 2.0, 'E2', 46)
for k, (tt, nts) in enumerate(zip(SNAPS, [['E3', 'G3', 'B3', 'E4'], ['G3', 'B3', 'E4'], ['B3', 'E4'], ['E4']])):
    vln.n(tt, 0.16, nts, 66)
    pizz.n(tt, 0.2, nts, 60)
cb.n(T['phone'], 1.5, 'E1', 40)
for i, nm in enumerate(['B2', 'A2', 'G2', 'F#2', 'E2']):  # the phone slides away into another room
    vc.n(T['phone'] + 0.15 + i * 0.22, 0.26, nm, 40 - 4 * i)
pad.n(45.6, 2.2, ['E3', 'B3'], 34)
pno.n(T['one9'], 2.4, ['E3', 'E4'], 52)
pno_l.n(T['one9'], 2.4, 'E1', 50)
t = T['one9'] + 0.5
while t < T['end10'] + 0.35:  # the hour: a steady pulse
    pizz.n(t, 0.15, 'B3', 44)
    t += 0.5

# S9 (47.7 - 51.8): the scattered notes become one line; the pieces land on a rising harp; "finished" arrives on G major
H9 = [(T['nobody'] - 0.05, 'E1', ['E3', 'G3', 'B3']), (T['but10'] - 0.05, 'C2', ['C3', 'G3', 'E4']), (T['somethings'] - 0.05, 'B1', ['D3', 'G3', 'D4']),
      (50.8, 'D2', ['D3', 'A3', 'F#4']), (T['finished'] - 0.03, 'G1', ['G2', 'D3', 'G3', 'B3', 'D4'])]
for (t0, r, nts), nxt in zip(H9, [h[0] for h in H9[1:]] + [T['stop'] - 0.06]):
    chord(t0, nxt, r, nts, 50, horn=t0 > 50)
pad.expr([(T['nobody'] - 0.05, 46), (T['finished'], 100), (T['stop'] - 0.06, 92)])
for tt, d, nm in [(T['nobody'], 1.3, 'B4'), (T['but10'] - 0.05, 1.05, 'D5'), (T['somethings'] - 0.05, 0.4, 'E5'), (T['somethings'] + 0.35, 0.4, 'D5'), (50.8, 0.33, 'F#5'), (T['finished'] - 0.03, 0.95, 'G5')]:
    vln.n(tt, d, nm, 58)
for k, (tt, nm) in enumerate(zip(PIECE_IN, ['D5', 'E5', 'G5', 'A5', 'B5', 'D6'])):
    harp.n(tt - 0.02, 0.8, nm, 52)
    cel.n(tt, 0.6, up(nm), 30)
choir.n(T['finished'] - 0.03, T['stop'] - T['finished'] + 0.05, ['G3', 'D4', 'B4'], 40)
timp.n(T['finished'] - 0.03, 0.8, 'G2', 50)

# S10 (51.8 - AT): the final line: C - G/B - Am - Em, then C - D -> E major on "finish"; it winds down with the system
H10 = [(T['stop'] - 0.06, 'C2', ['C3', 'G3', 'C4', 'E4']), (52.95, 'B1', ['B2', 'D3', 'G3', 'D4']), (53.8, 'A1', ['A2', 'E3', 'G3', 'C4']),
       (54.35, 'E1', ['B2', 'E3', 'G3', 'B3']), (T['start'] - 0.04, 'C2', ['C3', 'G3', 'C4', 'E4']), (55.55, 'D2', ['D3', 'A3', 'D4', 'F#4'])]
for (t0, r, nts), nxt in zip(H10, [h[0] for h in H10[1:]] + [T['finish11'] - 0.04]):
    chord(t0, nxt, r, nts, 58, horn=True)
    choir.n(t0, nxt - t0 + 0.05, nts[1:], 46)
for tt, d, nm in [(T['stop'] - 0.06, 0.95, 'E5'), (52.95, 0.85, 'D5'), (53.8, 0.6, 'C5'), (54.4, 0.35, 'B4'), (T['start'] - 0.04, 0.8, 'C5'),
                  (55.55, 0.4, 'E5'), (55.95, 0.33, 'F#5')]:
    vln.n(tt, d, [nm, up(nm, -1)], 66)
    cur = [h for h in H10 if h[0] <= tt + 1e-6][-1][2]
    if up(nm, -1) not in cur[1:3]:
        hn.n(tt, d, up(nm, -1), 50)
FIN = T['finish11'] - 0.04
E_MAJ = ['E3', 'G#3', 'B3', 'E4', 'G#4', 'B4']
pad.n(FIN, AT + SHUT['warpEnd'] - FIN + 0.6, E_MAJ, 70)
vln.n(FIN, AT + SHUT['warpEnd'] - FIN, ['G#5', 'E5'], 74)
hn.n(FIN, 3.4, ['E4', 'G#4', 'B4'], 64)
choir.n(FIN, AT + SHUT['warpEnd'] - FIN, ['E4', 'G#4', 'B4'], 52)
cb.n(FIN, AT + SHUT['warpEnd'] - FIN, 'E1', 70)
vc.n(FIN, AT + SHUT['warpEnd'] - FIN, ['E2', 'B2'], 62)
timp.n(FIN - 0.6, 0.6, 'E2', 40)
for i in range(10):
    timp.n(FIN - 0.6 + i * 0.06, 0.06, 'E2', 34 + 3 * i)
timp.n(FIN, 1.5, 'E2', 84)
for i, nm in enumerate(['E3', 'G#3', 'B3', 'E4', 'G#4', 'B4', 'E5']):
    harp.n(FIN - 0.25 + i * 0.04, 2.4, nm, 56)
pno.n(FIN, 3.0, ['E2', 'B2', 'E3', 'G#3'], 56)
cel.n(FIN + 0.4, 1.4, ['B6', 'E7'], 36)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(T['stop'] - 0.06, 96), (FIN - 0.1, 112), (FIN + 0.1, 124), (AT + SHUT['down'], 96), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for tt, nm in [(AT + 0.3, 'G#6'), (AT + 1.15, 'E6'), (AT + 2.25, 'B5'), (AT + 3.7, 'G#5')]:
    pno.n(tt, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'E7', 30)
print('rendering orchestra stems...')
S = {
    'piano': render([pno, pno_l], 'piano', 0.75),
    'strings': render([vln, pad, trem, pizz, vc, cb], 'strings', 0.6),
    'brass': render([hn, choir], 'brass', 0.55),
    'perc': render([timp, cel, harp, mar, glk], 'perc', 0.6),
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


# ---------------------------------------------------------------- Multitask-specific sound sources
def ui_click(t, g=0.006, pan=0.15, pitch=2.4):
    SFX.add(A.tick(pitch, 0.015, 0.1), t, g, pan=pan)


def msg_tone(t, g=0.008, pan=0.0, hi=False):  # a soft two-note message tone
    for k, nm in enumerate(['B5', 'E6'] if not hi else ['E6', 'B6']):
        SFX.add(A.bell(nm, 0.5, 0.12), t + k * 0.075, g * (0.8 if k == 0 else 1.0), pan=pan, send=0.25)


def snap(t, g=0.03, pan=0.0):  # a taut line of light snapping
    SFX.add(noise(0.05, 2000, 9000, 0.0003, 0.04), t, g, pan=pan, send=0.25)
    tt = np.arange(int(0.35 * SR)) / SR
    tw = np.sin(2 * np.pi * (520 + 300 * np.exp(-tt * 20)) * tt) * np.exp(-tt / 0.08)
    SFX.add(tw, t, g * 0.35, pan=pan, send=0.3)
    SFX.add(A.tick(1.4, 0.02, 0.4), t, g * 0.6, pan=pan)


def zing(t, g=0.008, pan=0.0, f0=900, f1=2600, dur=0.28):  # a line of light pulled taut
    n = int(dur * SR)
    tt = np.arange(n) / SR
    f = f0 + (f1 - f0) * (tt / dur) ** 0.6
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * A.env_adsr(n, 0.02, 0.12)
    SFX.add(y, t, g, pan=pan, send=0.3)


def strain(t, g=0.012, pan=0.0):  # a tug: the line stretches
    n = int(0.3 * SR)
    tt = np.arange(n) / SR
    f = 160 + 80 * np.sin(2 * np.pi * 9 * tt)
    y = A.filt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * rng.standard_normal(n) * 0.4, 'bandpass', [300, 1800]) * A.env_adsr(n, 0.03, 0.15)
    SFX.add(y, t, g, pan=pan)
    SFX.add(A.boom(0.3, 0.35, 100, 60, 0.08), t, g * 1.2, pan=pan)


def glass(t, g=0.008, pan=0.0, f=1900):
    SFX.add(clink(f, 0.7, 0.18), t, g, pan=pan, send=0.35)


def timer_ding(t, g=0.03):
    SFX.add(A.bell('A6', 2.2, 0.7), t, g, send=0.5)
    SFX.add(A.bell('A7', 1.0, 0.25), t + 0.003, g * 0.35, send=0.4)


def wind_up(t, dur=0.4, g=0.012):  # the timer's dial turned: a quick ratchet
    k = 0
    while k * 0.028 < dur:
        SFX.add(A.tick(2.0 + 0.1 * (k % 2), 0.01, 0.2), t + k * 0.028, g * (0.7 + 0.3 * (k % 2)), pan=-0.1)
        k += 1


NT = 12
TAB = [T['right'] + 0.5 + (T['twelve'] - T['right'] - 0.5) * (i / (NT - 1)) ** 0.8 for i in range(NT)]
HOPS = [T['every'] - 0.05 + i * 0.44 for i in range(5)]
TUG = [T['needed'] - 0.08 + 0.22 * k for k in range(6)]
SNAPS = [T['close'] + 0.02, T['close'] + 0.28, T['close'] + 0.52, T['tabs9'] - 0.02]
PIECE_IN = [T['nobody'] + 0.62 + 0.36 * k for k in range(6)]
FLY0 = AT - 0.95

# A: the laptop wakes, twelve tabs click open, the chats, the reply, the envelope, the bell, the half-finished thing
clack(0.035, 0.05)
SFX.add(servo(0.8, 120, 260), 0.1, 0.006, pan=0.0)
SFX.add(A.shimmer(['E6', 'B6'], 0.8, 0.1, 0.6), 0.5, 0.005)
for i, tt in enumerate(TAB):
    ui_click(tt + 0.04, 0.007, 0.1 + 0.02 * i, 2.3 + 0.03 * i)
for k, tt in enumerate([T['three'] - 0.08, T['three'] + 0.08, T['chats'] - 0.02]):
    SFX.add(pop(1000 + 160 * k), tt + 0.05, 0.012, pan=-0.35)
msg_tone(T['three'] - 0.05, 0.006, -0.35)
SFX.add(pop(1350), T['answer'] + 0.17, 0.012, pan=0.0)
whoosh(T['answer'] + 0.05, T['answer'] + 0.3, 0.006, 600, 2600, -0.2, 0.1)
for k in range(2):
    ui_click(T['message'] + 0.12 + k * 0.08, 0.006, 0.0, 2.8)
SFX.add(pop(800), T['email'] - 0.05, 0.012, pan=0.35)
SFX.add(A.paper_flick(), T['email'] - 0.06, 0.01, pan=0.35)
SFX.add(pop(1900), T['email'] + 0.2, 0.007, pan=0.35)
SFX.add(A.wood_click(0.9), T['half'] + 0.3, 0.012, pan=0.4)
clack(0.02, T['half'] - 0.12)
ui_click(T['monday'] - 0.05, 0.006, 0.4, 2.0)
whoosh(T['check'] - 0.4, T['check'] - 0.02, 0.008, 1800, 500, 0.35, 0.35)
SFX.add(A.bell('B6', 0.9, 0.3), T['check'], 0.014, pan=0.35, send=0.35)
SFX.add(A.bell('E7', 0.9, 0.3), T['check'] + 0.17, 0.012, pan=0.35, send=0.35)
SFX.add(A.bell('B6', 0.6, 0.2), T['check'] + 0.36, 0.006, pan=0.35, send=0.35)
SFX.add(pop(2000), T['notification'] + 0.05, 0.007, pan=0.35)
ui_click(T['jump'] + 0.25, 0.01, 0.0, 2.6)
whoosh(T['jump'] + 0.15, T['jump'] + 0.4, 0.005, 900, 2400, -0.3, 0.3)
SFX.add(A.shimmer(['E6'], 0.4, 0.02, 0.3), T['tab'], 0.004)
SFX.add(power_down(0.7, 1200, 2.6), T['forget'] + 0.05, 0.006)
SFX.add(A.bell('G6', 1.0, 0.35), T['by'] + 0.08, 0.006, send=0.4)
SFX.add(A.bell('E6', 1.2, 0.4), T['by'] + 0.3, 0.006, send=0.4)
SFX.add(creak(0.9), T['youre'] - 0.05, 0.012)
SFX.add(power_down(1.0, 300, 1.4), T['youre'], 0.006)
for k in range(5):  # the light's busy path, swinging about the room
    whoosh(T['busy'] - 0.45 + k * 0.25, T['busy'] - 0.25 + k * 0.25, 0.004, 700 + 200 * k, 2600, [-0.5, 0.5, -0.3, 0.4, -0.2][k], [0.5, -0.4, 0.4, -0.3, 0.2][k])

# B: the empty DONE tray
whoosh(16.75, 17.45, 0.03, 300, 2400, -0.5, 0.5)
clack(0.04, 17.0)
thud(17.4, 0.012, 150)
SFX.add(A.air(2.4, 0.5, 1.0), 17.4, 0.006)

# C: four cards; the light hops between them, leaving a piece of itself each time
clack(0.04, 20.0)
for i in range(4):
    SFX.add(pop(850 + 150 * i), T['heres'] - 0.12 + i * 0.1, 0.009, pan=-0.45 + 0.3 * i)
SFX.add(A.shimmer(['E6', 'B6'], 0.6, 0.1, 0.5), T['heres'] + 0.2, 0.006)
for i, tt in enumerate(HOPS):
    pan = [-0.45, -0.15, 0.15, 0.45, -0.15][i]
    whoosh(tt, tt + 0.3, 0.006 * (1 - 0.12 * i), 900, 2600, 0.0, pan)
    glass(tt + 0.22, 0.006 * (1 - 0.1 * i), pan, 2600 + 150 * i)

# D: ten tubes, each half full; the full line; the scan that finds nothing all the way up
whoosh(25.05, 25.95, 0.026, 300, 2200, -0.4, 0.4)
clack(0.04, 25.3)
for i in range(10):
    glass(25.3 + 0.035 * i + 0.4, 0.004, -0.45 + 0.1 * i, 1700 + 60 * i)
    liquid(T['spend'] + 0.05 + 0.13 * i, 0.55, True, 0.006)
ui_click(T['and6'] - 0.03, 0.006, 0.0, 1.8)
SFX.add(A.riser(T['way'] + 0.3 - T['nothing'], 600, 1800) * 0.4, T['nothing'] - 0.1, 0.008)

# E: the message comes in; the stopwatch drops; two minutes counted; the reply sent and read
whoosh(28.95, 29.95, 0.026, 300, 2200, -0.4, 0.4)
clack(0.04, 29.4)
SFX.add(pop(1100), T['and7'] - 0.07, 0.012, pan=-0.2)
msg_tone(T['and7'], 0.008, -0.2)
whoosh(T['i7'] - 0.4, T['i7'] - 0.03, 0.008, 1600, 400, 0.25, 0.25)
SFX.add(clink(620, 0.9, 0.22), T['i7'] - 0.02, 0.016, pan=0.25, send=0.3)
thud(T['i7'] - 0.02, 0.02, 160)
ui_click(T['replying'] - 0.06, 0.016, 0.25, 1.6)
ticks(T['replying'], T['minutes'] + 0.3, 30, 12, 0.007, 2.6)
ui_click(T['minutes'] + 0.32, 0.014, 0.25, 1.6)
whoosh(T['feels'] - 0.2, T['feels'] + 0.1, 0.01, 500, 3000, -0.1, -0.1)
SFX.add(pop(1500), T['feels'] + 0.1, 0.01, pan=-0.1)
for k in range(2):
    ui_click(T['good'] - 0.12 + k * 0.08, 0.008, -0.1, 2.75)
SFX.add(A.shimmer(['B6', 'E7', 'G#7'], 0.9, 0.05, 0.7), T['good'], 0.006)
SFX.add(A.reverse_swell(0.5, 500, 4000), T['important'] - 0.4, 0.008)

# F: the light, tethered to everything; every tug; the fake piece; then the cuts, the phone, the timer, the pieces, DONE
whoosh(35.1, 36.1, 0.03, 300, 2400, -0.4, 0.4)
clack(0.045, 35.5)
clack(0.02, 35.7)
clack(0.015, 35.8)
SFX.add(A.wood_click(0.9), 35.9, 0.01, pan=-0.4)
thud(36.0, 0.008, 170)
for k in range(4):
    SFX.add(pop(900 + 120 * k), 35.5 + 0.08 * k, 0.008, pan=[-0.4, 0.4, -0.55, 0.55][k])
SFX.add(A.shimmer(['E6', 'B6'], 0.7, 0.1, 0.5), 35.6, 0.006)
PANS = [-0.4, 0.4, -0.55, 0.55, 0.45, -0.45]
for k in range(6):
    zing(35.9 + 0.07 * k, 0.006, PANS[k])
    strain(TUG[k], 0.012, PANS[k])
whoosh(T['making'] - 0.1, T['progress'] + 0.15, 0.005, 400, 1600, -0.45, -0.45)
whoosh(T['progress'] + 0.15, T['nowhere'] + 0.1, 0.005, 1600, 300, -0.45, -0.45)
SFX.add(A.boom(0.3, 0.6, 110, 55, 0.2), T['nowhere'] + 0.05, 0.02)
SFX.add(A.shimmer(['E6', 'B6'], 0.9, 0.1, 0.7), T['pick'], 0.007, )
for k, tt in enumerate(SNAPS):
    snap(tt, 0.03, PANS[k])
    whoosh(tt + 0.1, tt + 0.7, 0.004, 1400, 300, PANS[k], PANS[k])
snap(T['phone'] + 0.02, 0.03, 0.45)
SFX.add(A.whoosh(T['room'] + 0.35 - T['phone'], 900, 200, 0.4, 0.95) * 0.3, T['phone'] + 0.12, 0.016, send=0.3)
whoosh(T['one9'] - 0.3, T['one9'], 0.01, 1700, 400, 0.0, 0.0)
SFX.add(clink(700, 0.9, 0.25), T['one9'] + 0.01, 0.018, send=0.3)
thud(T['one9'] + 0.01, 0.02, 150)
wind_up(T['one9'] + 0.12, 0.35, 0.008)
ticks(T['nobody'], T['end10'] + 0.35, 14, 22, 0.006, 1.9)
timer_ding(T['end10'] + 0.4, 0.028)
whoosh(T['nobody'] + 0.1, T['nobody'] + 0.75, 0.008, 1500, 500, 0.0, -0.3)
SFX.add(A.shimmer(['E6', 'B6'], 0.8, 0.1, 0.6), T['nobody'] + 0.7, 0.006)
for k, tt in enumerate(PIECE_IN):
    whoosh(tt - 0.42, tt, 0.004, 1200, 2400, 0.0, -0.3)
    SFX.add(A.wood_click(1.1 + 0.05 * k), tt, 0.016, pan=-0.3)
    SFX.add(clink(1500 + 110 * k, 0.5, 0.12), tt + 0.004, 0.005, pan=-0.3, send=0.3)
SFX.add(A.reverse_swell(0.8, 400, 5000), T['somethings'] - 0.2, 0.012)
SFX.add(A.shimmer(['G6', 'B6', 'D7'], 1.4, 0.1, 1.1), T['finished'], 0.009)
thud(T['finished'] + 0.8, 0.02, 140)
clack(0.04, T['stop'] - 0.1)
SFX.add(A.boom(0.5, 1.2, 80, 45, 0.4), T['stop'] - 0.1, 0.02)

# the final line: the light flies to the crown; the system powers down
SFX.add(A.riser(T['finish11'] - T['start'], 200, 1200) * 0.35, T['start'], 0.012)
SFX.add(A.shimmer(['E7', 'G#7', 'B7'], 1.6, 0.05, 1.3), T['finish11'], 0.01)
SFX.add(A.riser(0.83, 400, 2400) * 0.5, FLY0, 0.02)
SFX.add(A.bell('E7', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
for i in range(21):
    SFX.add(A.tick(2.6, 0.015, 0.1), AT + SHUT['on'] + i * 0.035, 0.004, pan=-0.5 + i / 20)
SFX.add(power_down(2.4, 220, 1.1), AT + SHUT['down'], 0.035)
SFX.add(noise(2.4, 60, 180, 0.3, 1.5) * 0.4, AT + SHUT['down'], 0.03)
for i in range(21):
    lo, hi = SHUT['lettersOff']
    SFX.add(A.tick(1.6, 0.015, 0.12), AT + lo + (20 - i) / 20 * (hi - lo), 0.004, pan=-0.5 + i / 20)
SFX.add(A.reverse_swell(0.7, 800, 6000), AT + SHUT['swell'][0], 0.012)
SFX.add(A.bell('E8', 1.6, 0.45), AT + SHUT['pin'][0] + 0.05, 0.01, send=0.6)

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
