"""A PATTERN IS NOT A PERSONALITY: cinematic score + sound design + voice (Cryothum-style standard, 10 Dec 2026).

Score: an original composition written here as MIDI and played by sampled orchestra, oboe, bassoon, piano and tuned
percussion from the MuseScore General SoundFont (MIT; VSCO 2.1.1 ensemble strings CC0, Splendid Grand piano public domain),
rendered with FluidSynth, mixed in numpy with our own hall reverb. D minor, resolving to D major.
The idea of the music is the idea of the video: a pattern is something you play, not something you are.
A record on repeat is the same four piano notes every turn. Each label stuck on the jar lands on a falling low
bassoon note and a pluck. The worn groove is a marimba and pizzicato figure that repeats, faster and louder, while strings
gather, then a dissonant tutti and a timpani hit on "something you are" and everything cuts out. The things that go on the
pile are single low notes in near silence (a midnight chime, a harp pluck, a glass crack on Tuesday); tape wraps rise
in four notes and the excuse is a dry oboe. The peel drops the music to nothing and answers with one warm D major chord
on "you are". The ball on its loop is a six-note pizzicato lap; noticing it hushes everything, the ripples are bell
pings, and flipping the switch lifts the figure to major on a harp run as it rolls away. The needle lifts, the worn
record's piano falls silent, a harp glissando lands on the blank one and the new theme climbs on violins and horn to D
major on "change", with the whole orchestra, then winds down with the system.
Sound design: original, synthesised in code (tools/audiolib.py), cued from the same word times as src/selfpattern/SelfPattern.tsx.
Mix (client, 10 Dec 2026): voice -16 LUFS (placed at +0.35 s like the video), music bed -21.5 LUFS ducking at most 4 dB
under the voice, SFX -26 LUFS, master -14 LUFS / -1.2 dBTP.

usage: python3 tools/soundtrack_selfpattern.py <voice.wav> <out_dir> <public_wav>
"""
import json
import os
import re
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
rng = np.random.default_rng(61)
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'src', 'selfpattern')
WD = json.load(open(os.path.join(SRC, 'words.json')))
TL = json.load(open(os.path.join(SRC, 'timeline_lines.json')))
VOFF = 0.35
nrm = lambda s: re.sub('[^a-z]', '', s.lower())  # noqa: E731


def wd(l, word, occ=1):
    c = 0
    for w in WD[l]:
        if nrm(w[0]) == nrm(word):
            c += 1
            if c == occ:
                return w[1] + VOFF
    raise KeyError((l, word))


ls = lambda l: TL[l][0] + VOFF  # noqa: E731
le = lambda l: TL[l][1] + VOFF  # noqa: E731
AT = le(10) + 0.8
SHUT = dict(on=0.45, down=2.1, warpEnd=4.5, lettersOff=(2.5, 3.6), swell=(4.3, 5.0), pin=(5.0, 5.55), end=6.3)
DUR = AT + SHUT['end']
N = int((DUR + 1.0) * SR)
SF = '/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
T = dict(
    disc=wd(1, 'disciplined'), money=wd(1, 'money'), anything=wd(1, 'anything'), habit=wd(3, 'habit'),
    say4=wd(4, 'say'), are4=wd(4, 'are'), aband=wd(4, 'abandoned'), midnight=wd(4, 'midnight'), promise=wd(4, 'promise'),
    tues=wd(4, 'tuesday'), all4=wd(4, 'all'), pile4=wd(4, 'pile'), point=wd(5, 'point'), see=wd(5, 'see'), told=wd(5, 'told'),
    ive=wd(6, 'ive'), brill=wd(6, 'brilliant'), excuse=wd(6, 'excuse'), do7=wd(7, 'do'), are7=wd(7, 'are'),
    notice=wd(8, 'notice'), out8=wd(8, 'out'), putting=wd(8, 'puttingoff'), flipping=wd(8, 'flipping'), switch8=wd(8, 'switch'),
    explain=wd(9, 'explain'), vote=wd(9, 'vote'), become=wd(9, 'become'), stop=wd(10, 'stop'), change=wd(10, 'change'),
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



# ---------------------------------------------------------------- A PATTERN IS NOT A PERSONALITY: its sound sources
obo, bsn = Part(OBOE), Part(BSN)
LAP = 1 / 0.55   # one turn of the record


def crackle(t0, t1, g=0.003, rate=14):   # vinyl crackle: tiny random ticks
    t = t0
    while t < t1:
        SFX.add(A.tick(float(rng.uniform(2.0, 2.7)), 0.012, 0.05), t, g * float(rng.uniform(0.4, 1.0)), pan=float(rng.uniform(-0.6, 0.6)))
        t += float(rng.exponential(1 / rate))


def needle(t, down=True, g=0.02):        # the needle lifting off / dropping on the record
    SFX.add(noise(0.22, 800, 5200, 0.002, 0.18) * 0.5, t, g)
    SFX.add(A.wood_click(0.7 if down else 1.0), t + (0.0 if down else 0.02), g * 1.2)
    if down:
        SFX.add(A.blip(110, 0.4), t, g * 0.8)


def print_strip(t, dur=0.5, g=0.012):    # a label maker: dot-matrix ticks then a cut
    n = int(dur / 0.028)
    for i in range(n):
        SFX.add(A.tick(float(1.6 + 0.8 * hsh(i * 3.3)), 0.02, 0.12), t + i * 0.028, g * 0.6, pan=0.3 - 0.5 * i / n)
    SFX.add(A.wood_click(1.5), t + dur + 0.03, g * 1.5, pan=0.3)


def stick(t, g=0.02, pan=0.2):           # a label slapped on glass
    SFX.add(A.paper_flick(), t, g * 0.7, pan=pan)
    SFX.add(A.wood_click(0.55), t + 0.02, g, pan=pan)
    SFX.add(A.tick(1.2, 0.05, 0.5), t + 0.02, g * 0.4, pan=pan)


def tape_wrap(t, dur=0.5, g=0.014):      # clear tape being pulled and wrapped
    SFX.add(noise(dur, 1800, 7000, 0.02, dur * 0.7) * (0.6 + 0.4 * np.sin(np.linspace(0, 60, int(dur * SR)))), t, g)
    SFX.add(A.wood_click(0.9), t + dur, g * 0.9)


def rip(t, dur=0.9, g=0.03):             # the whole sheet peeling off
    n = int(dur * SR)
    x = noise(dur, 1500, 9000, 0.01, dur * 0.4) * (0.5 + 0.5 * np.sin(np.linspace(0, 140, n)) ** 2)
    SFX.add(x, t, g)
    SFX.add(A.whoosh(0.5, 300, 2400, -0.3, 0.5) * 0.3, t + dur * 0.6, g * 0.5)


def rolling(t0, t1, g=0.008, pan=0.0):   # a ball rolling on a rail
    n = int((t1 - t0) * SR)
    x = A.filt(rng.standard_normal(n), 'bandpass', [120, 700]) * (0.6 + 0.4 * np.sin(np.linspace(0, (t1 - t0) * 2 * np.pi * 0.35 / 1.0 * 4, n)))
    SFX.add(x * A.env_adsr(n, 0.15, 0.3), t0, g, pan=pan)


def lever_clunk(t, g=0.05):
    SFX.add(A.wood_click(0.5), t, g, pan=0.4)
    SFX.add(A.bell(310, 0.6, 0.12), t + 0.01, g * 0.5, pan=0.4)
    SFX.add(A.boom(0.12, 0.35, 90, 55), t, g * 0.6)
    SFX.add(A.whoosh(0.3, 500, 2500, 0.2, 0.6) * 0.25, t + 0.12, g * 0.3)


def ring_ping(t, f=880, g=0.02, pan=0.0):  # a ripple: a ping and a soft echo
    SFX.add(A.bell(f, 1.6, 0.5), t, g, pan=pan, send=0.5)
    SFX.add(A.bell(f * 1.5, 1.2, 0.35), t + 0.32, g * 0.4, pan=-pan, send=0.5)


def glass_crack(t, g=0.04):
    SFX.add(noise(0.12, 3000, 9000, 0.001, 0.08), t, g)
    SFX.add(A.bell(2400, 0.8, 0.2), t, g * 0.6, send=0.4)
    SFX.add(A.bell(3300, 0.6, 0.15), t + 0.04, g * 0.4, send=0.4)


def land(t, g=0.04, f=110, pan=0.0):
    SFX.add(A.boom(0.2, 0.5, f, f * 0.55), t, g, pan=pan)
    SFX.add(noise(0.18, 200, 1200, 0.002, 0.12) * 0.5, t, g * 0.6, pan=pan)


# ---------------------------------------------------------------- the score (D minor, resolving to D major): a groove, a switch, a new record
FIN = T['change']
dm, bb, gm, aa = ['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['G2', 'D3', 'Bb3'], ['A2', 'E3', 'C#4']
dmaj, gmaj = ['D3', 'F#3', 'A3', 'D4'], ['G2', 'D3', 'B3']

# A (0 - ls1): a record on repeat: the same four notes, every turn
t = 0.3
while t < ls(1) + 0.4:
    for j, nm in enumerate(['D4', 'F4', 'A4', 'F4']):
        pno.n(t + j * 0.45, 0.5, nm, 40 - 3 * j)
    t += LAP
chord(0.1, ls(1) + 0.2, 'D1', dm, 34, cello=False)
# B: three labels, each stuck on with a falling low note; the figure carries on beneath
chord(ls(1) + 0.2, ls(2), 'D1', dm, 42)
for L_, nm in zip((T['disc'], T['money'], T['anything']), ('D3', 'C3', 'A2')):
    bsn.n(L_ - 0.05, 1.0, nm, 58)
    pizz.n(L_ + 0.05, 0.3, [up(nm, 1)], 60)
t = ls(1)
while t < ls(2) - 0.2:
    for j, nm in enumerate(['D4', 'F4', 'A4', 'F4']):
        pno.n(t + j * 0.45, 0.5, nm, 36)
    t += LAP
# C: the groove deepens: the figure repeats, faster and louder, strings gather
cT0, cT1 = ls(2), T['aband'] - 0.55
ostinato(mar, cT0, cT1, lambda tt: 0.5 - 0.17 * (tt - cT0) / (cT1 - cT0), [(cT0, ['D4', 'F4', 'A4', 'F4'])], 34, 78)
ostinato(pizz, cT0, cT1, lambda tt: 0.5 - 0.17 * (tt - cT0) / (cT1 - cT0), [(cT0, ['D3', 'A3', 'F3', 'A3']), (T['habit'], ['Bb2', 'F3', 'D3', 'F3']), (T['say4'] - 0.5, ['G2', 'D3', 'Bb2', 'D3']), (T['say4'], ['A2', 'E3', 'C#3', 'E3'])], 40, 84)
chord(cT0, T['habit'], 'D1', dm, 46)
chord(T['habit'], T['say4'] - 0.5, 'Bb0', bb, 52)
chord(T['say4'] - 0.5, T['say4'], 'G1', gm, 56)
chord(T['say4'], T['are4'], 'A1', aa, 64)
trem.n(T['say4'], T['are4'] - T['say4'] + 0.3, ['A4', 'E5', 'C#6'], 50)
trem.expr([(T['say4'], 30), (T['are4'], 105)])
for i in range(6):
    timp.n(T['are4'] - 0.5 + i * 0.08, 0.1, 'A2', 40 + 8 * i)
timp.n(T['are4'] + 0.1, 1.4, 'D2', 100)
chord(T['are4'] + 0.05, cT1 + 0.1, 'D1', ['D3', 'A3', 'C4', 'E4'], 76, horn=True)
for p_ in (pad, vln, cb, vc, hn, trem):
    p_.expr([(cT1 - 0.1, 100), (cT1 + 0.2, 6)])
# D: the pile: near silence; each thing lands on a single low note
pno.n(T['aband'] + 0.28, 2.4, ['D2', 'A2'], 58)
bsn.n(T['aband'] + 0.28, 1.6, 'F3', 52)
cel.n(T['midnight'] + 0.3, 1.6, ['C#7', 'F#7'], 40)
pno.n(T['midnight'] + 0.3, 2.4, ['D2', 'Ab2'], 56)
harp.n(T['promise'] + 0.3, 1.6, ['A4', 'E5'], 52)
pno.n(T['tues'] + 0.3, 1.2, ['E5', 'F5', 'F#5'], 60)
chord(T['all4'], T['point'] - 0.2, 'D1', ['D3', 'A3', 'F4'], 40)
pad.expr([(T['all4'], 20), (T['pile4'] + 0.4, 90), (T['point'] - 0.2, 40)])
# E: pointing, tape, the excuse
ostinato(pizz, T['point'] - 0.3, T['see'] - 0.1, 0.2, [(0, ['A4'])], 36, 70)
for tk, nm in zip((T['see'], T['told'], T['ive'], T['brill']), ('D4', 'F4', 'A4', 'C5')):
    vln.n(tk, 0.9, [nm], 62)
    harp.n(tk, 1.4, [up(nm, -1)], 50)
chord(T['see'], T['do7'], 'D1', dm, 50, cello=False)
obo.n(T['brill'] - 0.05, 0.5, 'F5', 46)
obo.n(T['brill'] + 0.5, 0.5, 'E5', 44)
obo.n(T['excuse'] - 0.1, 1.1, 'D5', 48)
# F: the peel: silence, then one warm major chord on "you are"
chord(T['do7'] + 0.05, T['are7'] - 0.2, 'D1', ['D3', 'A3'], 20, cello=False)
pad.expr([(T['do7'] - 0.2, 60), (T['do7'] + 0.05, 8), (T['are7'] - 0.3, 8), (T['are7'] + 0.2, 90)])
chord(T['are7'] - 0.05, ls(8) + 0.1, 'D1', dmaj, 66)
for i, nm in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5']):
    harp.n(T['are7'] - 0.05 + i * 0.07, 2.2, nm, 52)
# G: a ball on a loop: six notes a lap; notice it, say it, flip the switch
GL = 2 * np.pi / 1.45
gT0 = ls(8) - 0.3
ostinato(pizz, gT0, T['flipping'], GL / 6, [(gT0, ['D3', 'F3', 'A3', 'C4', 'A3', 'F3']), (T['flipping'] - 3.0, ['Bb2', 'D3', 'F3', 'A3', 'F3', 'D3'])], 44, 70)
chord(ls(8), T['notice'], 'D1', dm, 40)
pad.expr([(T['notice'] - 0.1, 90), (T['notice'] + 0.2, 25), (T['putting'] + 0.8, 25), (T['flipping'] - 0.2, 80)])
pno.n(T['notice'] + 0.1, 2.0, ['A4'], 40)
chord(T['flipping'], ls(9), 'D1', dmaj, 70, horn=True)
for i, nm in enumerate(['D4', 'F#4', 'A4', 'D5', 'F#5', 'A5']):
    harp.n(T['flipping'] + 0.2 + i * 0.1, 1.6, nm, 56 + 2 * i)
    pizz.n(T['flipping'] + 0.2 + i * 0.1, 0.3, nm, 50)
# H: the needle lifts off the worn record and lands on a blank one
chord(ls(9), T['vote'] - 0.3, 'D1', dm, 46)
pno.n(T['explain'], 3.0, ['D3', 'F3', 'A3', 'C4'], 44)
pad.expr([(T['vote'] - 0.5, 80), (T['vote'] + 0.05, 14), (T['become'] - 0.2, 14)])
for i, nm in enumerate(['D3', 'A3', 'D4', 'F#4', 'A4', 'D5']):
    harp.n(T['become'] - 0.05 + i * 0.07, 2.4, nm, 54)
chord(T['become'], FIN - 0.05, 'D1', dmaj, 58, horn=True)
mel = [('F#4', T['become'] + 0.6), ('A4', T['become'] + 1.4), ('D5', T['become'] + 2.2)]
for nm, tt in mel:
    vln.n(tt, 1.0, [nm], 66)
vln.n(ls(10) - 0.1, 1.2, ['E5'], 70)
for nm, tt in [('F#5', T['stop'] + 1.2), ('A5', T['stop'] + 2.6)]:
    vln.n(tt, 1.2, [nm], 74)
chord(ls(10), FIN - 0.05, 'G1', gmaj, 66, horn=True)
chord(FIN - 0.05, AT + 0.2, 'D1', ['D3', 'A3', 'D4', 'F#4'], 90, horn=True)
choir.n(FIN, AT - FIN + 0.2, ['D4', 'F#4', 'A4'], 56)
for i in range(10):
    timp.n(FIN - 0.6 + i * 0.06, 0.06, 'A2', 34 + 3 * i)
timp.n(FIN, 1.5, 'D2', 88)
for i, nm in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4', 'A4', 'D5']):
    harp.n(FIN - 0.25 + i * 0.04, 2.4, nm, 56)
pno.n(FIN, 3.0, ['D2', 'A2', 'D3', 'F#3'], 56)
cel.n(FIN + 0.4, 1.4, ['A6', 'D7'], 36)
obo.n(FIN + 0.1, 2.4, 'F#5', 38)
for p_ in (pad, vln, hn, choir, cb, vc):
    p_.expr([(T['become'] - 0.06, 90), (FIN - 0.1, 110), (FIN + 0.1, 124), (AT + SHUT['down'], 96), (AT + SHUT['warpEnd'], 30), (AT + SHUT['warpEnd'] + 0.6, 0)])
for tt, nm in [(AT + 0.3, 'F#6'), (AT + 1.15, 'D6'), (AT + 2.25, 'A5'), (AT + 3.7, 'F#5')]:
    pno.n(tt, 2.6, nm, 40)
pno.n(AT + SHUT['pin'][0], 3.0, 'D7', 30)
print('rendering orchestra stems...')
S = {
    'piano': render([pno, pno_l], 'piano', 0.75),
    'strings': render([vln, pad, trem, pizz, vc, cb], 'strings', 0.6),
    'brass': render([hn, choir], 'brass', 0.55),
    'perc': render([timp, cel, harp, mar, glk], 'perc', 0.6),
    'woods': render([obo, bsn], 'woods', 0.6),
}

# ---------------------------------------------------------------- sound design (cued from the same word times as the picture)
# whoosh into each scene (the one transition style)
for tt in (ls(1) + 0.3, ls(2) + 0.2, T['aband'] - 0.9, T['see'] - 0.9, ls(8) + 0.4, ls(9) + 0.3):
    whoosh(tt, tt + 0.8, 0.01, 250, 1600, -0.4, 0.4)
# A + H: vinyl crackle under the record
crackle(0.2, ls(1) + 1.8, 0.0035)
needle(0.45, True, 0.02)
# B: the label maker prints each label, then it is stuck on the jar
for L_ in (T['disc'], T['money'], T['anything']):
    print_strip(L_ - 0.62, 0.45, 0.013)
    stick(L_ + 0.0, 0.03)
    SFX.add(A.shimmer(['A6', 'D7'], 0.6, 0.02, 0.5), L_ + 0.1, 0.004, pan=0.3)
# C: the ball runs the groove; a rumble each sweep; the trench deepens
tc = ls(2) - 0.6
while tc < cT1:
    rolling(tc, tc + 1.0, 0.007, pan=float(np.sin(tc) * 0.3))
    tc += 1.11
SFX.add(A.riser(T['are4'] - T['say4'], 200, 1200) * 0.4, T['say4'], 0.012)
SFX.add(A.boom(0.5, 1.2, 70, 40), T['are4'] + 0.05, 0.05)
# D: things land on the pile
land(T['aband'] + 0.28, 0.04, 100, -0.4)
land(T['midnight'] + 0.28, 0.04, 120, 0.4)
SFX.add(A.bell('A5', 3.0, 1.0), T['midnight'] + 0.3, 0.012, send=0.6)   # a midnight chime
land(T['promise'] + 0.3, 0.03, 160, 0.0)
glass_crack(T['tues'] + 0.1, 0.04)
SFX.add(A.boom(0.4, 1.4, 60, 36), T['pile4'] + 0.1, 0.04)
SFX.add(A.riser(T['point'] - T['all4'], 160, 900) * 0.3, T['all4'], 0.01)
# E: the light points at the pile; clear tape wraps the labels; the excuse glints
SFX.add(A.whoosh(0.9, 400, 2800, -0.6, 0.4) * 0.4, T['point'] - 0.05, 0.02)
for tk in (T['see'], T['told'], T['ive'], T['brill']):
    tape_wrap(tk - 0.45, 0.45, 0.012)
    SFX.add(A.bell('D7', 0.9, 0.2), tk + 0.1, 0.006, send=0.5)
SFX.add(A.shimmer(['A6', 'D7', 'F#7'], 1.6, 0.05, 1.3), T['excuse'], 0.007)
# F: the whole sheet peels off in one piece
rip(T['do7'] - 0.1, 1.0, 0.032)
SFX.add(A.air(2.4, 0.5, 1.6) * 0.14, T['do7'] + 0.7, 0.01)
SFX.add(A.bell('D6', 3.0, 1.2), T['are7'], 0.02, send=0.6)
# G: the ball loops; ripples when you notice and say it out loud; the switch clunks
rolling(gT0, T['flipping'] + 0.2, 0.008, 0.0)
SFX.add(A.shimmer(['A6', 'D7'], 0.9, 0.03, 0.6), T['notice'], 0.005)
ring_ping(T['out8'], 880, 0.02, -0.2)
ring_ping(T['putting'], 740, 0.02, 0.2)
lever_clunk(T['flipping'] + 0.1, 0.05)
SFX.add(A.riser(1.0, 300, 2400) * 0.4, T['flipping'] + 0.2, 0.014)
rolling(T['flipping'] + 0.3, T['switch8'] + 1.2, 0.01, 0.3)
# H: the needle lifts off the worn record and drops onto a blank one
needle(T['vote'] - 0.1, False, 0.02)
crackle(ls(9), T['vote'], 0.003)
needle(T['become'] + 0.5, True, 0.026)
SFX.add(A.shimmer(['D6', 'A6', 'D7'], 1.4, 0.04, 1.1), T['become'], 0.008)
SFX.add(A.riser(FIN - T['become'], 200, 1400) * 0.35, T['become'] + 0.4, 0.012)
# the final line: the light flies to the crown; the system powers down
SFX.add(A.riser(T['change'] - T['stop'], 200, 1200) * 0.3, T['stop'], 0.01)
SFX.add(A.shimmer(['D6', 'F#6', 'A6'], 1.6, 0.05, 1.3), FIN, 0.01)
SFX.add(A.riser(0.83, 400, 2400) * 0.5, AT - 0.95, 0.02)
SFX.add(A.bell('D7', 3.5, 1.2), AT - 0.1, 0.03, send=0.6)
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

