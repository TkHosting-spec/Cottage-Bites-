"""Build src/richer/timeline.json from the voiceover paragraph timings.

Usage: python3 tools/richer_timeline.py <timings.json> [total_seconds]
timings.json: list of {"i": paragraph index, "start": s, "end": s} (or {"paragraphs": [...]}).
Each paragraph gets a list of beats (scene, props, weight). A beat can span several shots: the tool re-frames it with a
new camera (a cut) every ~3.5 s while the scene clock keeps running, so average shot length stays 3-4 s.
"""
import json, math, random, sys

random.seed(7)
T = lambda n, k, l1, l2=None: ('Title', dict(n=n, kicker=k, l1=l1, l2=l2), 1)
Q = lambda lines, w=1, **k: ('Quote', dict(lines=lines, **k), w)
S = lambda scene, w=1, **P: (scene, P, w)

PLAN = {
 0: [Q(['Imagine earning', 'twice as much.'], blue=1), S('SalaryVsBalance', 1.4, label='FIVE YEARS OF PAY RISES', flat=False), S('Upgrades', 1.2, line='YOUR LIFESTYLE'), Q(['So why don\'t you', 'feel wealthy?'], hl=1, s=80)],
 1: [S('Upgrades', 1, items=[['chart', 'Promotion', '+£4k'], ['skill', 'Pay rise', '+£3k'], ['shop', 'Better job', '+£8k']], line='CAREER'), S('MonthEnd', 1.6)],
 2: [T(None, 'A DOCUMENTARY', 'A bigger income doesn\'t', 'guarantee a richer life'), Q(['Income and wealth.'], s=72), Q(['The psychology of spending.'], s=72), Q(['The habits that build security.'], s=72, blue=0)],
 3: [Q(['Earning more and', 'building wealth'], s=78), Q(['are two', 'different things.'], s=84, blue=1), S('Tank', 1.6, note='What comes in. What stays.')],
 4: [T('1', 'CHAPTER ONE', 'Income is', 'not wealth'), S('Tank', 1.6, label='INCOME IS A FLOW', keep=0.0)],
 5: [S('Cite', 1, kicker='WEALTH IS A STOCK', l1='Savings, investments,', l2='property, a business', src='…minus whatever you owe.'), S('Tank', 1.4, label='WEALTH IS A STOCK', keep=0.25)],
 6: [S('Tank', 1.5, label='THE GAP: WHAT YOU RETAIN', keep=0.15, note='Leave, or stay?'), S('AssetLiability', 1.5)],
 7: [S('TwoTanks', 1.3, left=dict(label='SAME SALARY', keep=0.2, note='stores more'), right=dict(label='SAME SALARY', keep=0.03, note='stores little')), S('River', 1.7)],
 8: [T('2', 'CHAPTER TWO', 'The lifestyle', 'inflation trap'), S('Creep', 2, gap=False)],
 9: [S('Upgrades', 3)],
 10: [Q(['Each one', 'feels earned.'], s=84, blue=1), S('Creep', 1.6)],
 11: [S('Cite', 1, kicker='LIFESTYLE INFLATION', l1='Spending grows with', l2='your earnings', src='The gap never really widens.'), S('Creep', 1.4)],
 12: [S('MonthEnd', 1.4), Q(['Twice the income.', 'Almost nothing extra.'], s=72, hl=1)],
 13: [S('RaiseSplit', 4)],
 14: [T('3', 'CHAPTER THREE', 'The psychology', 'of spending'), S('Adaptation', 2.6), Q(['New comforts become', 'the new normal.'], s=70, blue=1)],
 15: [S('Neighbours', 2.4), S('Cite', 1.4, kicker='RELATIVE INCOME', l1='Lower reported happiness', l2='when neighbours earn more', src='Duesenberry (1949) · Luttmer (2005)')],
 16: [S('Display', 2.2), Q(['Spending to signal,', 'not to meet a need.'], s=70, hl=0)],
 17: [S('NowVsLater', 2.2), Q(['Less a chance to build.', 'More permission to spend.'], s=66, blue=1)],
 18: [T('4', 'CHAPTER FOUR', 'Consumption', 'vs ownership'), Q(['Spending', 'isn\'t wrong.'], s=84), Q(['A good life isn\'t measured', 'only in savings.'], s=64)],
 19: [Q(['What does this decision', 'contribute to your future?'], s=66, hl=1)],
 20: [S('ConsumeOwn', 3)],
 21: [S('AssetLiability', 2.4), S('Cite', 1, kicker='ACCOUNTING', l1='Asset: money in', l2='Liability: money out', src='Repayments, interest, upkeep.')],
 22: [S('Upgrades', 1, items=[['car', 'Car finance', '−£280'], ['phone', 'Phone contract', '−£60'], ['bag', 'Buy now, pay later', '−£90']], line='FINANCED LIFESTYLE'), S('ConsumeOwn', 1.4)],
 23: [T('5', 'CHAPTER FIVE', 'What you keep', 'matters more'), S('TwoEarners', 3)],
 24: [S('TwoEarners', 3.4, curves=True), Q(['Half the income.', 'Nearly four times the result.'], s=70, blue=1)],
 25: [S('Cite', 1.2, kicker='ILLUSTRATION, NOT A PROMISE', l1='Returns vary and', l2='can be negative', src='Figures assume a steady 5% a year, before tax.'), Q(['The share you keep', 'beats the size of the cheque.'], s=64, hl=0)],
 26: [S('Flow', 2.4), S('Resilience', 1.6)],
 27: [Q(['The space between', 'what you earn and spend.'], s=66, blue=1)],
 28: [S('RaiseSplit', 2, label='KEEP HALF OF EVERY RAISE', parts=[['Saved / invested', 150, 'chart'], ['Enjoyed', 150, 'plane']], keep=True, end='Your future shares in it too.'), S('Jars', 1.4)],
 29: [T('6', 'CHAPTER SIX', 'Time, patience', 'and compounding')],
 30: [S('Compound', 4)],
 31: [S('Compound', 2.4, later=True), Q(['Waiting a decade could cost', 'roughly half the result.'], s=62, hl=1)],
 32: [S('Compound', 2, fee=True), S('Inflation', 2.4)],
 33: [S('Risk', 2), Q(['Patience and consistency.', 'Not luck or speed.'], s=68, blue=0)],
 34: [T('7', 'CHAPTER SEVEN', 'Building a', 'wealth system'), Q(['Not one decision.', 'A system.'], s=84, blue=1)],
 35: [S('System', 3, upto=1), S('System', 2, upto=2), S('Jars', 2), S('System', 2, upto=4)],
 36: [S('System', 1.4, upto=4, auto=True)],
 37: [S('Automate', 3), Q(['Small, boring,', 'repeatable steps.'], s=80, blue=1)],
 38: [S('Starts', 3), Q(['A deliberate system beats', 'waiting for a bigger salary.'], s=62, hl=1)],
 39: [T(None, 'CONCLUSION', 'What makes', 'a life rich?'), Q(['Twice as much.', 'Still not wealthy?'], s=80)],
 40: [S('Finale', 1, lines=['Your income determines', 'how much money enters your life.'], s=62, blue=1),
      S('Finale', 1.2, lines=['Your financial decisions', 'help determine', 'what happens to it.'], s=62, blue=2)],
 41: [Q(['Options. Security. Time.'], s=84, blue=0), Q(['The freedom to choose,', 'not the pressure to keep up.'], s=64, hl=0)],
 42: [Q(['Earning more can help.', 'Owning more can help.'], s=70), S('Finale', 2.4, lines=['Stop measuring by what you can spend.', 'Start measuring by what you\'re building.'], s=58, blue=1)],
}
CHAPTER_START = {4, 8, 14, 18, 23, 29, 34, 39}
TARGET = 3.5


def cams(n):
    """alternating framings: wide drifts and tighter pushes on different areas."""
    out, opts = [], [(960, 540, 1.0, 1.06, 30, 0), (960, 540, 1.08, 1.01, -30, 0), (960, 525, 1.03, 1.1, 0, 16),
                     (960, 555, 1.1, 1.04, 20, -10), (945, 540, 1.02, 1.08, -24, 0), (975, 540, 1.08, 1.02, 24, 0)]
    last = -1
    for _ in range(n):
        j = random.randrange(len(opts))
        while j == last: j = random.randrange(len(opts))
        last = j; out.append(list(opts[j]))
    return out


def main():
    src = json.load(open(sys.argv[1]))
    paras = src['paragraphs'] if isinstance(src, dict) else src
    paras = sorted(paras, key=lambda q: q.get('i', q.get('index', 0)))
    total = float(sys.argv[2]) if len(sys.argv) > 2 else paras[-1]['end'] + 4.5
    lead = 0.2
    shots = []
    for k, para in enumerate(paras):
        a = 0.0 if k == 0 else para['start'] - (0.9 if k in CHAPTER_START else lead)
        b = total if k == len(paras) - 1 else paras[k + 1]['start'] - (0.9 if k + 1 in CHAPTER_START else lead)
        beats = PLAN[k]
        tw = sum(w for *_, w in beats)
        t = a
        for bi, (scene, P, w) in enumerate(beats):
            bd = (b - a) * w / tw
            if scene == 'Title' and bd > 4.5 and len(beats) > 1:
                pass
            n = max(1, round(bd / TARGET))
            if scene in ('Title', 'Quote') and n > 1 and bd / n < 3.0: n -= 1
            cs = cams(n)
            if scene == 'Title': cs = [[960, 540, 1.0, 1.05, 30, 0]] + cs[1:]
            for si in range(n):
                s = t + bd * si / n
                P2 = {kk: vv for kk, vv in P.items() if vv is not None}
                P2['__gd'] = round(bd, 3)
                x = 0.0 if si > 0 else (0.5 if scene in ('Title', 'Finale') else 0.18 if bi == 0 else 0.0)
                shots.append(dict(s=round(s, 4), d=round(bd / n, 4), g=round(t, 4), scene=scene, P=P2, cam=cs[si], x=x))
            t += bd
    shots[0]['x'] = 0
    lens = [q['d'] for q in shots]
    json.dump(dict(duration=round(total, 3), shots=shots), open('src/richer/timeline.json', 'w'), indent=0)
    print(f'{len(shots)} shots, total {total:.2f}s, mean {sum(lens)/len(lens):.2f}s, min {min(lens):.2f}, max {max(lens):.2f}')


if __name__ == '__main__':
    main()
