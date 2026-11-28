"""Timelines for the reference-genre shorts (src/shorts/Short.tsx).

usage: python3 tools/short_timeline.py quiet3|autopilot3
Each voice line gets beats (scene, props, weight, headline); beats are re-framed every ~2.3 s (camera glides, no cuts).
Line windows come from the existing Algenib voiceovers (Quieter: original 73 s timing; Autopilot: the fast 1.12× cut).
"""
import json
import sys

S = lambda scene, w=1, head=None, **P: (scene, P, w, head)

PLANS = {
    'quiet3': dict(
        duration=73.0, brand=69.9, out='src/shorts/quiet3.json',
        lines=[(0.0, 10.0), (10.0, 20.0), (20.0, 30.0), (30.0, 41.0), (41.0, 52.0), (52.0, 63.0), (63.0, 69.9)],
        beats=[
            [S('Showcase', 1, 'LOOKING WEALTHY', icon='diamond', label='ON DISPLAY'), S('Bricks', 1.1, 'BUILDING WEALTH|QUIETLY')],
            [S('Orbiting', 1, 'APPEARANCES', items=[['car', 'CAR'], ['diamond', 'JEWELLERY'], ['bag', 'BAG'], ['phone', 'PHONE']]),
             S('Stations', 1.3, 'OWNERSHIP. DISCIPLINE.|LASTING VALUE.', items=[['house', 'OWNERSHIP', 'ASSETS THAT LAST'], ['shield', 'DISCIPLINE', 'KEEP BEFORE YOU SPEND'], ['chart', 'VALUE', 'GROWS OVER TIME']])],
            [S('TwoHouses', 1.1, 'THE DIFFERENCE|ISN\'T VISIBLE'), S('Attention', 1, 'ATTENTION ISN\'T|PROGRESS')],
            [S('Beneath', 1, 'REAL WEALTH|IS HIDDEN')],
            [S('CoinFlip', 0.9, 'A NEW RELATIONSHIP|WITH MONEY'), S('Question', 1.1, 'STOP DISPLAYING.|START BUILDING.', kicker='THE NEW QUESTION', l1='WHAT ARE MY', l2='DECISIONS BUILDING?')],
            [S('Fork', 0.8, 'EVERY DECISION|HAS A CONSEQUENCE', a='TEMPORARY', b='GROWS'), S('Battery', 1, 'TEMPORARY|SATISFACTION', label='SATISFACTION'),
             S('Snowball', 1, 'OPPORTUNITIES|THAT GROW', plain=True, label='GROWS OVER TIME')],
            [S('Mountain2', 1, 'BUILD|FINANCIAL FREEDOM', flag='FINANCIAL FREEDOM')],
        ]),
    'autopilot3': dict(
        duration=66.96, brand=63.21, out='src/shorts/autopilot3.json',
        lines=[(0.0, 7.12), (7.12, 16.25), (16.25, 26.28), (26.28, 36.32), (36.32, 46.0), (46.0, 55.67), (55.67, 63.21)],
        beats=[
            [S('Loop', 1, 'YOUR LIFE IS ON|AUTOPILOT', goal=True)],
            [S('Morning', 1.4, 'HOW MUCH OF YOUR DAY|IS A DECISION?'), S('Loop', 0.7, 'NO CONSCIOUS|DECISION', label='SAME DAY, AGAIN', lap0=12)],
            [S('Wheel', 1, 'YOU WANT A|DIFFERENT LIFE', label='WANTING MORE'), S('Lockstep', 0.9, 'BUT YOUR HABITS|KEEP YOU HERE', label='HABITS KEEP YOU HERE')],
            [S('Rings', 1, 'A DECISION BECOMES|A ROUTINE')],
            [S('Switch', 1, 'GOALS AREN\'T|ENOUGH'), S('Question', 1, 'EXAMINE|YOUR ORDINARY DAYS', kicker='ASK YOURSELF', l1='WHAT IS MY DAY', l2='TEACHING ME?')],
            [S('Sweep', 1.1, 'CHANGE WHAT YOU|REPEATEDLY DO'), S('Stations', 1, 'BUILD ROUTINES|THAT SUPPORT YOU', items=[['skill', 'EASIER', 'GOOD CHOICES FIRST'], ['shield', 'FOCUSED', 'NO DISTRACTIONS'], ['cal', 'ROUTINE', 'EVERY DAY']])],
            [S('Loop', 1, 'YOUR HABITS ARE|TAKING YOU SOMEWHERE', exit=True, lap0=365)],
        ]),
}
TARGET = 2.3


def main():
    cfg = dict(PLANS[sys.argv[1]])
    if len(sys.argv) > 2:  # retime to a new voiceover: list of [start, end] per line
        L = json.load(open(sys.argv[2]))
        st = [a for a, _ in L]
        cfg['lines'] = [(0.0 if i == 0 else st[i] - 0.3, (st[i + 1] - 0.3) if i + 1 < len(L) else L[-1][1] + 0.8) for i in range(len(L))]
        cfg['brand'] = round(L[-1][1] + 0.8, 3)
        cfg['duration'] = round(cfg['brand'] + 3.1, 3)
    shots = []
    for (a, b), beats in zip(cfg['lines'], cfg['beats']):
        tw = sum(w for _, _, w, _ in beats)
        t = a
        for scene, P, w, head in beats:
            bd = (b - a) * w / tw
            n = max(1, round(bd / TARGET))
            P2 = dict(P, __gd=round(bd, 3), narrow=True)
            for j in range(n):
                shots.append(dict(s=round(t + bd * j / n, 4), d=round(bd / n, 4), g=round(t, 4), scene=scene, P=P2, head=head))
            t += bd
    # the end card holds the last stage
    shots[-1]['d'] = round(cfg['duration'] - shots[-1]['s'], 4)
    json.dump(dict(duration=cfg['duration'], brand=cfg['brand'], shots=shots), open(cfg['out'], 'w'), indent=0)
    lens = [q['d'] for q in shots[:-1]]
    print(f"{sys.argv[1]}: {len(shots)} shots, {len(set(q['g'] for q in shots))} stages, mean {sum(lens)/len(lens):.2f}s")


if __name__ == '__main__':
    main()
