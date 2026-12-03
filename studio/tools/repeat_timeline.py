"""Build src/repeat/timeline.json for THE HABITS YOU REPEAT ARE DECIDING YOUR FUTURE.

Usage: python3 tools/habits_timeline.py <paras.json> <onsets.txt>
- paras.json: list of [start, end] per narration paragraph in the final (paced) voice file.
- onsets.txt: phrase onsets (silencedetect silence_end times); cuts land on the voice (target ~2.3 s per shot).
Each paragraph has beats (scene, props, weight). The first shot of a beat flies the camera to a new stage;
follow-up shots re-frame on the same stage while the scene clock keeps running.
"""
import json
import random
import sys

random.seed(7)
S = lambda scene, w=1, **P: (scene, P, w)
CH = lambda n, l1, l2=None, kicker=None: ('Chapter', dict(n=n, l1=l1, l2=l2, kicker=kicker), 1)
Q = lambda lines, w=1, **k: ('Quote', dict(lines=lines, **k), w)
PLAN = {
 0: [S('FutureLine', q=True, label='WHAT IF IT’S ALREADY BEING DECIDED?')],
 1: [S('SmallThings')],
 2: [CH(None, 'THE HABITS YOU REPEAT', 'ARE DECIDING YOUR FUTURE', kicker='A DOCUMENTARY'), S('AmbitionScale', 1.2)],
 3: [S('DayRing')],
 4: [S('BeforeDecide', 1.3), S('FutureLine', 0.8, tag='PATTERN', end='THE DIRECTION OF A LIFE')],
 5: [CH('1', 'THE POWER', 'OF REPETITION'), S('Singles', 1.4)],
 6: [S('Groove')],
 7: [S('Volunteers')],
 8: [S('Plateau')],
 9: [S('DecisionPattern')],
 10: [S('Accumulate')],
 11: [S('Leak')],
 12: [S('StraightLine')],
 13: [CH('2', 'YOUR HABITS SHAPE', 'YOUR IDENTITY'), S('Reflection', 1.2)],
 14: [S('Observer')],
 15: [S('EvidenceJar')],
 16: [S('EvidenceJar', neg=True)],
 17: [S('Difficulty')],
 18: [S('Record')],
 19: [S('Loop3', labels=['BEHAVIOUR', 'EVIDENCE', 'IDENTITY'], hi=2, reverse=True, label='A LOOP', label2='IT RUNS EITHER WAY')],
 20: [CH('3', 'WHY BAD HABITS', 'ARE HARD TO BREAK'), S('Knot', 1.1)],
 21: [S('Loop3', labels=['CUE', 'BEHAVIOUR', 'REWARD'], icons=['phone', 'skill', 'diamond'], hi=2, ramp=True)],
 22: [S('Cues')],
 23: [S('RewardCost')],
 24: [S('Bypass')],
 25: [S('Popcorn')],
 26: [S('Popcorn', room=True)],
 27: [S('Slope')],
 28: [S('TwoLanes')],
 29: [CH('4', 'THE ENVIRONMENT', 'BEHIND YOUR BEHAVIOUR'), S('Maze', 1.2)],
 30: [S('OneTap')],
 31: [S('Reach')],
 32: [S('Reminders')],
 33: [S('Norms')],
 34: [S('NewHome')],
 35: [S('Willpower')],
 36: [CH('5', 'HOW TO BUILD HABITS', 'THAT LAST'), Q(['A habit that survives', 'an ordinary week'], blue=1, s=66)],
 37: [S('Shrink')],
 38: [S('Stacking')],
 39: [S('EasyStart')],
 40: [S('EasyStart', friction=True)],
 41: [S('Tracker')],
 42: [S('Chain')],
 43: [S('Megastudy')],
 44: [S('Overhaul')],
 45: [CH('6', 'TWO PEOPLE,', 'TWO PATTERNS'), S('Twins', 1.2)],
 46: [S('Routine')],
 47: [S('Routine', b=True)],
 48: [S('Diverge', stage=0)],
 49: [S('Diverge', stage=1)],
 50: [S('Diverge', stage=2)],
 51: [S('Diverge', stage=3)],
 52: [CH(None, 'LOOK AT', 'WHAT YOU REPEAT', kicker='CONCLUSION'), S('FutureLine', 1.2, q=True, tag='TODAY', label='BACK TO THE QUESTION')],
 53: [S('Thousands')],
 54: [S('LookAt')],
 55: [S('OneChange')],
 56: [Q(["You don’t become your future self", 'through intention alone.', 'You become that person through', 'what you repeatedly do.'], blue=3, s=52, deco='rings')],
}
CHAPTER_START = {k for k, v in PLAN.items() if v[0][0] == 'Chapter' and k != 2}
TARGET, MIN, MAX = 2.3, 1.4, 3.2
CAMS = [
    (960, 540, 1.28, 1.04, 0, 0, -2.5, 0), (960, 540, 0.86, 1.05, 0, 0, 1.5, 0), (960, 540, 1.12, 1.02, 260, 0, 0, 0),
    (960, 540, 1.12, 1.03, -260, 0, 0, 0), (960, 540, 1.15, 1.06, 0, 180, 0, 0), (960, 540, 1.15, 1.05, 0, -180, 0, 0),
    (960, 540, 1.3, 1.07, 160, 90, 3, 0.5), (960, 540, 0.9, 1.07, -120, 60, -2, -0.5), (960, 560, 1.08, 1.0, 0, 0, 0, 1.2),
]


def main():
    paras = json.load(open(sys.argv[1]))
    onsets = [float(x) for x in open(sys.argv[2]).read().split()] if len(sys.argv) > 2 else []
    assert len(paras) == len(PLAN), (len(paras), len(PLAN))
    # ending as in the richer doc: no end card, the last scene holds under the closing swell, then fades
    brand = paras[-1][1] + 6.5
    total = brand
    shots, last_cam = [], -1

    def cam():
        nonlocal last_cam
        j = random.randrange(len(CAMS))
        while j == last_cam: j = random.randrange(len(CAMS))
        last_cam = j
        return list(CAMS[j])

    for k in range(len(paras)):
        lead = 1.0 if k in CHAPTER_START else 0.12
        a = 0.0 if k == 0 else paras[k][0] - lead
        b = brand if k == len(paras) - 1 else paras[k + 1][0] - (1.0 if k + 1 in CHAPTER_START else 0.12)
        beats = PLAN[k]
        tw = sum(w for *_, w in beats)
        t = a
        for scene, P, w in beats:
            if scene == 'Chapter':
                bd = min(2.6, (b - a) * 0.45)
            else:
                ch = sum(min(2.6, (b - a) * 0.45) for s2, _, _ in beats if s2 == 'Chapter')
                bd = (b - a - ch) * w / (tw - sum(w2 for s2, _, w2 in beats if s2 == 'Chapter'))
            e = t + bd
            cuts = [t]
            for o in onsets:
                o2 = o - 0.08
                if cuts[-1] + MIN <= o2 <= e - MIN and o2 - cuts[-1] >= TARGET * 0.8:
                    cuts.append(o2)
            out = []
            for ci, c0 in enumerate(cuts):
                c1 = cuts[ci + 1] if ci + 1 < len(cuts) else e
                n = max(1, round((c1 - c0) / TARGET)) if c1 - c0 > MAX else 1
                out += [c0 + (c1 - c0) * j / n for j in range(n)]
            if scene == 'Chapter' and len(out) > 2: out = out[:2]
            P2 = {kk: vv for kk, vv in P.items() if vv is not None}
            P2['__gd'] = round(bd, 3)
            for si, s in enumerate(out):
                s1 = out[si + 1] if si + 1 < len(out) else e
                shots.append(dict(s=round(s, 4), d=round(s1 - s, 4), g=round(t, 4), scene=scene, P=P2, cam=cam(), tr='travel' if si == 0 else 'punch'))
            t = e
    lens = [q['d'] for q in shots]
    json.dump(dict(duration=round(total, 3), brand=round(brand, 3), shots=shots), open('src/repeat/timeline.json', 'w'), indent=0)
    print(f'{len(shots)} shots, stages {sum(1 for q in shots if q["tr"] == "travel")}, total {total:.2f}s, mean {sum(lens)/len(lens):.2f}s, min {min(lens):.2f}, max {max(lens):.2f}')


if __name__ == '__main__':
    main()
