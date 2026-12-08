"""Build src/ambition/timeline.json for WHEN YOUR AMBITION EXCEEDS YOUR SELF-IMAGE.

Usage: python3 tools/ambition_timeline.py <paras.json> <onsets.txt>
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
 0: [S('Gap')],
 1: [S('NameTag'), S('JobAdvert', 1.2)],
 2: [CH(None, 'WHEN YOUR AMBITION', 'EXCEEDS YOUR SELF-IMAGE', kicker='A DOCUMENTARY'), S('TwoThings', 1.2)],
 3: [S('Rates')],
 4: [CH('1', 'THE', 'CONTRADICTION'), S('SmallSelf', 1.4)],
 5: [S('OfferCase')],
 6: [S('Fit')],
 7: [S('ThreeSelves')],
 8: [S('Discrepancy')],
 9: [S('Searchlight')],
 10: [CH('2', 'HOW YOUR SELF-IMAGE', 'IS FORMED'), S('Collect', 1.1)],
 11: [S('Feedback'), S('LookingGlass')],
 12: [S('Compare')],
 13: [S('Pond')],
 14: [S('Memory')],
 15: [S('Tshirt')],
 16: [S('AsEvidence')],
 17: [S('NotYet')],
 18: [CH('3', 'THE INVISIBLE', 'CEILING'), S('Ceiling', 1.1)],
 19: [S('Apply')],
 20: [S('Abandon')],
 21: [S('Avoid')],
 22: [S('Handicap')],
 23: [S('Untested')],
 24: [S('SmallCost')],
 25: [S('Factors')],
 26: [S('Esteem')],
 27: [S('Narrow')],
 28: [CH('4', 'WHEN YOUR ABILITIES', 'OUTGROW YOUR IDENTITY'), S('Outgrow', 1.1)],
 29: [S('Career')],
 30: [S('Mastery')],
 31: [S('Discount')],
 32: [S('Impostor')],
 33: [S('Range')],
 34: [S('MarkDown')],
 35: [S('Exposure')],
 36: [CH('5', 'THE AMBITION–IDENTITY', 'CONFLICT'), S('TwoSets', 1.1)],
 37: [S('Reading')],
 38: [S('Ready')],
 39: [S('Beginner')],
 40: [S('SmallPast')],
 41: [S('Sim')],
 42: [S('SimResult')],
 43: [S('Mindset')],
 44: [CH('6', 'REBUILDING', 'YOUR SELF-IMAGE'), S('Affirm', 1.1)],
 45: [S('WriteDown')],
 46: [S('TwoLists')],
 47: [S('JustBeyond')],
 48: [S('Diary')],
 49: [S('Info')],
 50: [S('Promises')],
 51: [S('Accurate')],
 52: [CH(None, 'BACK TO', 'THE GAP', kicker='CONCLUSION'), S('Gap', 1.1, reprise=True)],
 53: [S('Chapters')],
 54: [S('Sketch')],
 55: [S('NotMe')],
 56: [Q(['Are you making decisions based on', 'who you are becoming,', 'or based on who you’ve always', 'believed yourself to be?'], blue=1, s=54, deco='rings')],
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
    json.dump(dict(duration=round(total, 3), brand=round(brand, 3), shots=shots), open('src/ambition/timeline.json', 'w'), indent=0)
    print(f'{len(shots)} shots, stages {sum(1 for q in shots if q["tr"] == "travel")}, total {total:.2f}s, mean {sum(lens)/len(lens):.2f}s, min {min(lens):.2f}, max {max(lens):.2f}')


if __name__ == '__main__':
    main()
