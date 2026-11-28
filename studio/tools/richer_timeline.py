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

PLAN = {
 0: [Q(['Imagine earning', 'twice as much.'], blue=1, deco='rings'), N(60000, 1, from_=30000, label='YOUR SALARY, FIVE YEARS LATER', sub='Double what you earned.'), S('SalaryVsBalance', 1.2, label='MORE INCOME', flat=False), S('Upgrades', 1, line='A BETTER LIFESTYLE'), Q(['So why don\'t you', 'feel wealthy?'], hl=1, s=80, deco='beam')],
 1: [S('Tunnel', 1, text='Promotion.'), S('Tunnel', 0.8, text='Pay rise.', s=120), S('Tunnel', 0.8, text='Better job.', s=120), S('MonthEnd', 1.6)],
 2: [T(None, 'A DOCUMENTARY', 'A bigger income doesn\'t', 'guarantee a richer life'), Q(['Income vs wealth.'], s=80, deco='orbit'), Q(['The psychology of spending.'], s=72, deco='grid'), Q(['The habits that build security.'], s=70, blue=0, deco='rings')],
 3: [Q(['Earning more and', 'building wealth'], s=78, deco='beam'), Q(['are two', 'different things.'], s=86, blue=1, deco='orbit'), S('Tank', 1.6, note='What comes in. What stays.')],
 4: [T('1', 'CHAPTER ONE', 'Income is', 'not wealth'), S('Tank', 1.2, label='INCOME IS A FLOW', keep=0.0), S('River', 1)],
 5: [S('Flip', 1.6, front=dict(k='INCOME', l1='A flow:', l2='money moving in', src='Wages, salary, business profits.'), back=dict(k='WEALTH', l1='A stock:', l2='what you keep', src='Savings, investments, property… minus debt.')), S('Tank', 1, label='WEALTH IS A STOCK', keep=0.25)],
 6: [S('Vortex', 1.3, label='THE GAP: WHAT YOU RETAIN', text='Every pound can leave… or stay.'), S('AssetLiability', 1.2)],
 7: [S('TwoTanks', 1.3, left=dict(label='SAME SALARY', keep=0.2, note='stores more'), right=dict(label='SAME SALARY', keep=0.03, note='stores little')), S('River', 1.5)],
 8: [T('2', 'CHAPTER TWO', 'The lifestyle', 'inflation trap'), N(30000, 0.9, label='AGE 25', prefix='£', sub='a year'), N(60000, 0.9, from_=30000, label='AGE 35', sub='Income doubled.')],
 9: [S('Upgrades', 2.4), S('Creep', 1)],
 10: [Q(['None of it', 'feels dramatic.'], s=80, deco='grid'), Q(['Each one', 'feels earned.'], s=88, blue=1, deco='beam'), S('Creep', 1.2)],
 11: [S('Flip', 1.2, front=dict(k='ECONOMISTS CALL IT', l1='Lifestyle', l2='inflation'), back=dict(k='SPENDING RISES WITH PAY', l1='The gap never', l2='really widens')), S('Creep', 1.2)],
 12: [S('MonthEnd', 1.3), Q(['Twice the income.', 'Almost nothing extra.'], s=74, hl=1, deco='rings')],
 13: [N(300, 0.9, label='A PAY RISE', suffix=' a month', fs=190), S('RaiseSplit', 3)],
 14: [T('3', 'CHAPTER THREE', 'The psychology', 'of spending'), S('Adaptation', 2.2), Q(['New comforts become', 'the new normal.'], s=72, blue=1, deco='orbit')],
 15: [S('Neighbours', 2), S('Cite', 1.4, kicker='RELATIVE INCOME', l1='Lower reported happiness', l2='when neighbours earn more', src='Duesenberry (1949) · Luttmer (2005)')],
 16: [S('Display', 2), Q(['Spending to signal,', 'not to meet a need.'], s=72, hl=0, deco='beam')],
 17: [S('NowVsLater', 2), Q(['Less a chance to build.', 'More permission to spend.'], s=66, blue=1, deco='grid')],
 18: [T('4', 'CHAPTER FOUR', 'Consumption', 'vs ownership'), Q(['Spending', 'isn\'t wrong.'], s=88, deco='rings'), Q(['A good life isn\'t measured', 'only in savings.'], s=64, deco='orbit')],
 19: [Q(['What does this decision', 'build for your future?'], s=68, hl=1, deco='beam')],
 20: [S('ConsumeOwn', 3)],
 21: [S('Flip', 2, front=dict(k='ASSET', l1='Puts money in,', l2='or grows in value'), back=dict(k='LIABILITY', l1='Takes money out:', l2='repayments, interest', src='…and upkeep.')), S('AssetLiability', 1.2)],
 22: [S('Upgrades', 1, items=[['car', 'Car finance', '−£280'], ['phone', 'Phone contract', '−£60'], ['bag', 'Buy now, pay later', '−£90']], line='A FINANCED LIFESTYLE'), S('Vortex', 1.2, label='TURN INCOME INTO ASSETS', text='Slowly. Deliberately.')],
 23: [T('5', 'CHAPTER FIVE', 'What you keep', 'matters more'), S('TwoEarners', 3)],
 24: [S('TwoEarners', 2.2, curves=True), N(152000, 1, label='PERSON A · £30K · KEEPS 15%', sub='Illustrative: 20 years at 5%'), N(40600, 0.9, label='PERSON B · £60K · KEEPS 2%', sub='Half the income. Nearly 4× the result.')],
 25: [S('Cite', 1.2, kicker='ILLUSTRATION, NOT A PROMISE', l1='Returns vary and', l2='can be negative', src='Figures assume a steady 5% a year, before tax.'), Q(['The share you keep', 'beats the size of the cheque.'], s=64, hl=0, deco='rings')],
 26: [S('Flow', 2.2), S('Resilience', 1.6)],
 27: [Q(['The space between', 'what you earn and spend.'], s=68, blue=1, deco='orbit')],
 28: [S('RaiseSplit', 2, label='KEEP HALF OF EVERY RAISE', parts=[['Saved / invested', 150, 'chart'], ['Enjoyed', 150, 'plane']], keep=True, end='Your future shares in it too.'), S('Jars', 1.4)],
 29: [T('6', 'CHAPTER SIX', 'Time, patience', 'and compounding'), S('Vortex', 0.7, label='COMPOUNDING')],
 30: [S('Compound', 2.6), N(108000, 0.8, label='YOU CONTRIBUTE', sub='£300 a month for 30 years'), N(245000, 1, from_=108000, label='THE BALANCE COULD REACH', sub='Illustrative 5% a year. Not guaranteed.')],
 31: [S('Compound', 1.8, later=True), N(120000, 0.9, label='START TEN YEARS LATER', sub='Roughly half the result.')],
 32: [N(206000, 1, from_=245000, label='WITH 1% EXTRA FEES'), S('Inflation', 2.2)],
 33: [S('Risk', 1.8), Q(['Patience and consistency.', 'Not luck or speed.'], s=68, blue=0, deco='grid')],
 34: [T('7', 'CHAPTER SEVEN', 'Building a', 'wealth system'), S('Tunnel', 1, text='Not one decision.', s=96), S('Tunnel', 0.8, text='A system.', s=150)],
 35: [S('System', 2.4, upto=1), S('System', 2, upto=2), S('Jars', 2), S('System', 2, upto=4)],
 36: [S('System', 1.4, upto=4, auto=True)],
 37: [S('Automate', 2.8), Q(['Small, boring,', 'repeatable steps.'], s=82, blue=1, deco='rings')],
 38: [S('Starts', 2.6), Q(['A deliberate system beats', 'waiting for a bigger salary.'], s=62, hl=1, deco='beam')],
 39: [T(None, 'CONCLUSION', 'What makes', 'a life rich?'), Q(['Twice as much.', 'Still not wealthy?'], s=82, deco='orbit')],
 40: [S('Finale', 1, lines=['Your income determines', 'how much money enters your life.'], s=62, blue=1),
      S('Finale', 1.2, lines=['Your financial decisions', 'help determine', 'what happens to it.'], s=62, blue=2)],
 41: [Q(['Options. Security. Time.'], s=86, blue=0, deco='rings'), Q(['The freedom to choose,', 'not the pressure to keep up.'], s=64, hl=0, deco='beam')],
 42: [Q(['Earning more can help.', 'Owning more can help.'], s=72, deco='grid'), S('Finale', 2.4, lines=['Stop measuring by what you can spend.', 'Start measuring by what you\'re building.'], s=58, blue=1)],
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
            if scene in ('Title',) and len(out) > 2: out = out[:2]
            P2 = {kk.rstrip('_'): vv for kk, vv in P.items() if vv is not None}
            P2['__gd'] = round(bd, 3)
            for si, s in enumerate(out):
                s1 = out[si + 1] if si + 1 < len(out) else e
                if si == 0:
                    tr = 'flash' if scene in ('Title', 'Finale') else TRS[ti % len(TRS)]
                    ti += 1
                else:
                    tr = 'punch'
                c = cam() if not (scene == 'Title' and si == 0) else [960, 540, 1.18, 1.0, 0, 0, -1.5, 0]
                beats_in = [round(o - 0.05, 3) for o in onsets if s + 0.4 < o < s1 - 0.2]
                shots.append(dict(s=round(s, 4), d=round(s1 - s, 4), g=round(t, 4), scene=scene, P=P2, cam=c, tr=tr,
                                  td=0 if tr == 'punch' else TD[tr], beats=beats_in))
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
