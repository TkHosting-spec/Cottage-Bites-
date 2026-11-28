"""Build src/richer/timeline.json (v2, high-energy edit) from the voiceover timings.

Usage: python3 tools/richer_timeline.py <timings.json> <onsets.txt> [total_seconds]
- timings.json: list of {"i", "start", "end"} per narration paragraph (from Manus).
- onsets.txt: phrase onsets (silencedetect silence_end times) used to put cuts on the voice.
Each paragraph has beats (scene, props, weight). A beat is cut into shots at phrase onsets (target ~2.3 s);
the first shot of a beat enters with a designed transition, follow-up shots of the same beat are punch cuts
with a new camera move while the scene clock keeps running.
"""
import json
import random
import sys

random.seed(11)
T = lambda n, k, l1, l2=None: ('Title', dict(n=n, kicker=k, l1=l1, l2=l2), 1)
Q = lambda lines, w=1, **k: ('Quote', dict(lines=lines, **k), w)
S = lambda scene, w=1, **P: (scene, P, w)
N = lambda value, w=1, **k: ('BigNumber', dict(value=value, **k), w)

CH = lambda n, l1, l2=None, kicker=None: ('Chapter', dict(n=n, l1=l1, l2=l2, kicker=kicker), 1)
PLAN = {  # v4: visual metaphors acted out by the orb (reference genre)
 0: [S('Paycheck', 1.6, label='SALARY · FIVE YEARS LATER'), S('Orbiting', 1.1), S('Gauge', 1), S('Paycheck', 0.9, q=True, grow=0.2, label='STILL NOT WEALTHY?')],
 1: [S('Stairs', 1.3), S('MonthLoop', 1.4)],
 2: [CH(None, 'A BIGGER INCOME', "ISN'T A RICHER LIFE", kicker='A DOCUMENTARY'), S('Agenda', 1.5)],
 3: [S('Fork', 1.2, q=True), S('Bucket', 1.4)],
 4: [CH('1', 'INCOME IS', 'NOT WEALTH'), S('Pipe', 1.5)],
 5: [S('Vault', 1)],
 6: [S('LeaveStay', 1)],
 7: [S('TwoOrbs', 1.1), S('Reservoir', 1)],
 8: [CH('2', 'THE LIFESTYLE', 'INFLATION TRAP'), S('Road', 1.6)],
 9: [S('Orbiting', 1, counter='LIFESTYLE COSTS', total=1160)],
 10: [S('Scale', 1, label='POUND FOR POUND')],
 11: [S('Lockstep', 1)],
 12: [S('Wheel', 1)],
 13: [S('Split', 1)],
 14: [CH('3', 'THE PSYCHOLOGY', 'OF SPENDING'), S('Battery', 2.2)],
 15: [S('Street', 1)],
 16: [S('Showcase', 1)],
 17: [S('NowLater', 1)],
 18: [CH('4', 'CONSUMPTION', 'VS OWNERSHIP'), S('GoodLife', 1.4)],
 19: [S('Question', 1)],
 20: [S('Shelves', 1)],
 21: [S('WalletPipes', 1)],
 22: [S('Conveyor', 1)],
 23: [CH('5', 'WHAT YOU KEEP', 'MATTERS MORE'), S('Earners', 1.8)],
 24: [S('Race', 1)],
 25: [S('Bumpy', 1, l2='THE SHARE YOU KEEP MATTERS MOST')],
 26: [S('Network', 1.3), S('Umbrella', 1)],
 27: [S('Gap', 1)],
 28: [S('Half', 1)],
 29: [CH('6', 'TIME, PATIENCE', 'AND COMPOUNDING'), S('Hourglass', 0.6)],
 30: [S('Snowball', 1)],
 31: [S('Snowball', 1, later=True)],
 32: [S('Leak', 1), S('Shrink', 1)],
 33: [S('Coaster', 1)],
 34: [CH('7', 'BUILDING A', 'WEALTH SYSTEM'), S('Gears', 1)],
 35: [S('Stations', 1.1, upto=1), S('Stations', 1, from_=0, upto=2), S('Stations', 1, from_=1, upto=3), S('Stations', 1, from_=2, upto=4)],
 36: [S('Stations', 1, from_=3, upto=4, auto=True)],
 37: [S('AutoPay', 1.6), S('Mountain2', 1, flag='SMALL, BORING, REPEATABLE')],
 38: [S('ThreeStairs', 1)],
 39: [CH(None, 'WHAT MAKES', 'A LIFE RICH?', kicker='CONCLUSION'), S('Paycheck', 1, q=True, grow=0.3, label='TWICE AS MUCH')],
 40: [S('Valve', 1)],
 41: [S('Doors', 1)],
 42: [S('Shelves', 0.8), S('Mountain2', 1.6)],
}
CHAPTER_START = {4, 8, 14, 18, 23, 29, 34, 39}
TARGET, MIN, MAX = 2.3, 1.4, 3.2
TRS = ['whipL', 'zoom', 'whipR', 'flash', 'glitch', 'whipU', 'iris', 'zoom', 'whipL', 'glitch', 'whipR', 'iris']
TD = {'whipL': 0.3, 'whipR': 0.3, 'whipU': 0.3, 'zoom': 0.34, 'glitch': 0.22, 'iris': 0.4, 'flash': 0.3}
CAMS = [  # fx, fy, z0, z1, dx, dy, r0, r1  — fast front-loaded settle
    (960, 540, 1.28, 1.04, 0, 0, -2.5, 0), (960, 540, 0.86, 1.05, 0, 0, 1.5, 0), (960, 540, 1.12, 1.02, 260, 0, 0, 0),
    (960, 540, 1.12, 1.03, -260, 0, 0, 0), (960, 540, 1.15, 1.06, 0, 180, 0, 0), (960, 540, 1.15, 1.05, 0, -180, 0, 0),
    (960, 540, 1.3, 1.07, 160, 90, 3, 0.5), (960, 540, 0.9, 1.07, -120, 60, -2, -0.5), (960, 560, 1.08, 1.0, 0, 0, 0, 1.2),
]


def main():
    paras = sorted(json.load(open(sys.argv[1])), key=lambda q: q['i'])
    onsets = [float(x) for x in open(sys.argv[2]).read().split()]
    total = float(sys.argv[3]) if len(sys.argv) > 3 else paras[-1]['end'] + 4.5
    shots, accents, ti, last_cam = [], [], 0, -1

    def cam():
        nonlocal last_cam
        j = random.randrange(len(CAMS))
        while j == last_cam: j = random.randrange(len(CAMS))
        last_cam = j
        return list(CAMS[j])

    for k, para in enumerate(paras):
        lead = 0.9 if k in CHAPTER_START else 0.12
        a = 0.0 if k == 0 else para['start'] - lead
        b = total if k == len(paras) - 1 else paras[k + 1]['start'] - (0.9 if k + 1 in CHAPTER_START else 0.12)
        beats = PLAN[k]
        tw = sum(w for *_, w in beats)
        t = a
        for bi, (scene, P, w) in enumerate(beats):
            bd = (b - a) * w / tw
            e = t + bd
            # cut points: phrase onsets inside the beat, keeping shots between MIN and MAX
            cuts = [t]
            for o in onsets:
                o2 = o - 0.08
                if cuts[-1] + MIN <= o2 <= e - MIN and o2 - cuts[-1] >= TARGET * 0.8:
                    cuts.append(o2)
            # split anything still too long
            out = []
            for ci, c0 in enumerate(cuts):
                c1 = cuts[ci + 1] if ci + 1 < len(cuts) else e
                n = max(1, round((c1 - c0) / TARGET)) if c1 - c0 > MAX else 1
                out += [c0 + (c1 - c0) * j / n for j in range(n)]
            if scene in ('Title', 'Chapter') and len(out) > 2: out = out[:2]
            P2 = {kk.rstrip('_'): vv for kk, vv in P.items() if vv is not None}
            P2['__gd'] = round(bd, 3)
            for si, s in enumerate(out):
                s1 = out[si + 1] if si + 1 < len(out) else e
                if si == 0:
                    tr = 'travel'
                    ti += 1
                else:
                    tr = 'punch'
                c = cam() if not (scene == 'Title' and si == 0) else [960, 540, 1.18, 1.0, 0, 0, -1.5, 0]
                beats_in = [round(o - 0.05, 3) for o in onsets if s + 0.4 < o < s1 - 0.2]
                shots.append(dict(s=round(s, 4), d=round(s1 - s, 4), g=round(t, 4), scene=scene, P=P2, cam=c, tr=tr,
                                  td=0, beats=beats_in))
                if si == 0 and scene in ('Title', 'Finale'): accents.append(round(s + 0.15, 3))
            if scene == 'BigNumber': accents.append(round(t + min(1.8, bd * 0.7), 3))
            t = e
    shots[0]['td'] = 0
    shots[0]['tr'] = 'punch'
    lens = [q['d'] for q in shots]
    json.dump(dict(duration=round(total, 3), accents=accents, shots=shots), open('src/richer/timeline.json', 'w'), indent=0)
    print(f'{len(shots)} shots, total {total:.2f}s, mean {sum(lens)/len(lens):.2f}s, min {min(lens):.2f}, max {max(lens):.2f}, transitions {ti}')


if __name__ == '__main__':
    main()
