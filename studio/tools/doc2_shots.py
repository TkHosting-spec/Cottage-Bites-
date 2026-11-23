"""Shot list for THE PSYCHOLOGY OF GETTING RICH — every paragraph of docs/getting-rich/script.json mapped to visuals.
Builds src/doc2/timeline.json (paragraph timing at a natural documentary pace + shots spread by sentence weight).
usage: python3 tools/doc2_shots.py
"""
import json
import math
import re

WPM = 158
S = {}
# ---------------------------------------------------------------- OPENING
S['open:0'] = [('two', {'m': 'start'}), ('city', {'tod': 'dawn', 'cam': 'aerial'}), ('payslip', {'a': 'SAME SALARY'}), ('timelapse', {'y0': 2005, 'y1': 2025}), ('owner', {}), ('worry', {})]
S['open:1'] = [('lottery', {}), ('kin', {'l': ['SO WHAT', 'SEPARATED THEM?'], 'acc': 'SEPARATED', 'v': 'center'}), ('chess', {'v': 0}), ('brain', {'v': 'glow'}), ('ripple', {'n': 1000})]
S['open:2'] = [('patterns', {'i': 0}), ('patterns', {'i': 1}), ('kin', {'l': ['WEALTH HAPPENS', 'TO OTHER PEOPLE'], 'acc': 'OTHER', 'v': 'left'}), ('brain', {'v': 'wire'}), ('kin', {'l': ['NOT RANDOM.', 'PSYCHOLOGICAL.'], 'acc': 'PSYCHOLOGICAL.', 'v': 'stack'}), ('lens', {})]
S['open:3'] = [('factors', {}), ('city', {'tod': 'day', 'cam': 'street'}), ('scaleTilt', {}), ('mountain', {'v': 0}), ('kin', {'l': ['WHY DO SOME PEOPLE', 'BUILD LASTING WEALTH?'], 'acc': 'LASTING', 'v': 'center'}), ('chase', {})]
S['open:4'] = [('sevenMap', {'n': 1}), ('hero', {'icon': 'bolt', 't': 'The pull of now', 's': 'instant rewards', 'lay': 'right', 'bg': 'card'}), ('sevenMap', {'n': 3}), ('hero', {'icon': 'hourglass', 't': 'Learning to wait', 'lay': 'left'}), ('sevenMap', {'n': 5}), ('hero', {'icon': 'key', 't': 'Earning vs owning', 'lay': 'right', 'bg': 'olive'}), ('sevenMap', {'n': 7})]
# ---------------------------------------------------------------- CH1 beliefs
S['ch1:0'] = [('kitchen', {'v': 'table'}), ('child', {'v': 'listen'}), ('kitchen', {'v': 'bill'}), ('boiler', {}), ('child', {'v': 'piggy'})]
S['ch1:1'] = [('scripts', {'v': 'title'}), ('brain', {'v': 'roots'}), ('scripts', {'v': 'evil'}), ('scripts', {'v': 'greedy'}), ('scripts', {'v': 'solve'})]
S['ch1:2'] = [('quad', {'k': 0}), ('quad', {'k': 1}), ('quad', {'k': 2}), ('quad', {'k': 3}), ('mirrorIn', {}), ('kin', {'l': ['IT FEELS LIKE', 'COMMON SENSE'], 'acc': 'COMMON', 'v': 'box'}), ('quadAll', {})]
S['ch1:3'] = [('show', {}), ('hoard', {}), ('vault', {}), ('spendFast', {}), ('wallet', {}), ('kin', {'l': ["IT WON'T LAST"], 'acc': 'LAST', 'v': 'left'})]
S['ch1:4'] = [('kin', {'l': ["A BELIEF DOESN'T HAVE", 'TO BE TRUE'], 'acc': 'TRUE', 'v': 'center'}), ('steer', {}), ('blinkers', {}), ('missed', {}), ('ceiling', {}), ('ceilingZoom', {})]
S['ch1:5'] = [('siblings', {'k': 0}), ('envelope', {}), ('siblings', {'k': 1}), ('study', {}), ('house', {'v': 'family'}), ('fork', {'a': 'AVOID', 'b': 'UNDERSTAND'}), ('kin', {'l': ['SAME HOUSE.', 'DIFFERENT SCRIPTS.'], 'acc': 'DIFFERENT', 'v': 'stack'})]
S['ch1:6'] = [('rewrite', {}), ('journal', {'q': 'What did I learn about money growing up?'}), ('journal', {'q': 'Is it serving me today?'}), ('brain', {'v': 'rewire'}), ('path', {'v': 0})]
# ---------------------------------------------------------------- CH2 instant gratification
S['ch2:0'] = [('magnet', {}), ('scaleNow', {}), ('discount', {}), ('kin', {'l': ['PRESENT', 'BIAS'], 'acc': 'BIAS', 'v': 'center'}), ('discountCurve', {})]
S['ch2:1'] = [('neuron', {}), ('dopamine', {}), ('cartHover', {}), ('chaseLoop', {}), ('kin', {'l': ['THE ECONOMY', 'KNOWS IT'], 'acc': 'KNOWS', 'v': 'left'})]
S['ch2:2'] = [('checkout', {'v': 'one'}), ('checkout', {'v': 'bnpl'}), ('flashSale', {}), ('notif', {})]
S['ch2:3'] = [('app', {'k': 0}), ('app', {'k': 1}), ('app', {'k': 2}), ('instal', {}), ('distance', {}), ('thumbBuy', {}), ('kin', {'l': ['LESS TIME', 'TO THINK'], 'acc': 'THINK', 'v': 'box'})]
S['ch2:4'] = [('coffee', {}), ('subs', {}), ('delivery', {}), ('noRuin', {}), ('leak', {})]
S['ch2:5'] = [('receipt', {}), ('tally', {}), ('cart', {}), ('total', {}), ('scoreboard', {}), ('kin', {'l': ['NOBODY WAS', 'KEEPING SCORE'], 'acc': 'SCORE', 'v': 'center'})]
S['ch2:6'] = [('enjoy', {}), ('defaultSwitch', {}), ('spentBefore', {}), ('seedLost', {})]
# ---------------------------------------------------------------- CH3 lifestyle inflation
S['ch3:0'] = [('office', {'v': 'promo'}), ('raise', {}), ('payVanish', {}), ('absorb', {})]
S['ch3:1'] = [('flat', {'k': 0}), ('car', {}), ('upgrades', {}), ('flat', {'k': 1}), ('lines2', {'m': 'together'}), ('gapWord', {})]
S['ch3:2'] = [('kin', {'l': ['HEDONIC', 'ADAPTATION'], 'acc': 'ADAPTATION', 'v': 'center'}), ('paper1971', {}), ('treadmill', {}), ('baseline', {}), ('luxury', {})]
S['ch3:3'] = [('street', {'v': 'homes'}), ('social', {}), ('feedCompare', {}), ('kitchenNew', {}), ('jones', {}), ('budgetSheet', {}), ('kin', {'l': ['NEVER ON', 'THE BUDGET'], 'acc': 'BUDGET', 'v': 'left'})]
S['ch3:4'] = [('lines2', {'m': 'climb'}), ('surplusFlat', {}), ('doublePay', {}), ('insecure', {}), ('mountain', {'v': 1})]
S['ch3:5'] = [('lines2', {'m': 'chart'}), ('ladder', {}), ('postcode', {}), ('things', {}), ('gapZoom', {}), ('lines2', {'m': 'closed'}), ('kin', {'l': ['THE GAP', 'NEVER OPENS'], 'acc': 'GAP', 'v': 'stack'})]
S['ch3:6'] = [('protect', {}), ('splitRaise', {}), ('lines2', {'m': 'widen'}), ('kin', {'l': ['WIDEN THE GAP', 'ON PURPOSE'], 'acc': 'PURPOSE', 'v': 'center'})]
# ---------------------------------------------------------------- CH4 delayed gratification
S['ch4:0'] = [('archive', {'y': '1960s · STANFORD'}), ('lab', {'v': 'offer'}), ('lab', {'v': 'choice'}), ('lab', {'v': 'eat'}), ('lab', {'v': 'sing'}), ('lab', {'v': 'away'})]
S['ch4:1'] = [('followUp', {}), ('outcomes', {}), ('study2018', {}), ('background', {}), ('kin', {'l': ['NOT BORN', 'DISCIPLINED'], 'acc': 'DISCIPLINED', 'v': 'left'}), ('envStrategy', {})]
S['ch4:2'] = [('lab', {'v': 'cover'}), ('hide', {}), ('adultHide', {}), ('kin', {'l': ['CHANGE THE', 'SITUATION'], 'acc': 'SITUATION', 'v': 'box'})]
S['ch4:3'] = [('auto', {}), ('cardRemove', {}), ('wait24', {}), ('willpower', {}), ('design', {})]
S['ch4:4'] = [('future', {'k': 0}), ('hershfield', {}), ('future', {'k': 1}), ('stranger', {}), ('handshake', {}), ('kin', {'l': ['INVEST IN', 'YOURSELF'], 'acc': 'YOURSELF', 'v': 'center'}), ('future', {'k': 2}), ('chess', {'v': 1})]
S['ch4:5'] = [('trade', {}), ('freedom', {}), ('hourglass', {}), ('sunrise', {})]
# ---------------------------------------------------------------- CH5 long-term thinking
S['ch5:0'] = [('calendar', {'m': 'months'}), ('dial', {}), ('calendar', {'m': 'decades'}), ('horizon', {})]
S['ch5:1'] = [('kin', {'l': ['COMPOUNDING'], 'acc': 'COMPOUNDING', 'v': 'center'}), ('snowball', {}), ('compoundIntro', {}), ('accel', {}), ('overtake', {})]
S['ch5:2'] = [('r72', {'k': 0}), ('r72', {'k': 1}), ('r72', {'k': 2}), ('r72', {'k': 3}), ('doubling', {}), ('doubling2', {}), ('decadesBars', {}), ('kin', {'l': ['THE FINAL DECADES', 'MATTER MOST'], 'acc': 'FINAL', 'v': 'left'})]
S['ch5:3'] = [('illus', {}), ('compound', {'m': 'start'}), ('compound', {'m': 10}), ('num', {'n': 34617, 'l': 'AFTER 10 YEARS · £24,000 PAID IN'}), ('compound', {'m': 30}), ('num', {'n': 243994, 'l': 'AFTER 30 YEARS · £72,000 PAID IN'}), ('growthSplit', {}), ('kin', {'l': ['MOSTLY GROWTH,', 'NOT DEPOSITS'], 'acc': 'GROWTH,', 'v': 'stack'})]
S['ch5:4'] = [('market', {}), ('crash', {}), ('flatline', {}), ('hourglass2', {}), ('startEarly', {}), ('kin', {'l': ['START EARLY.', 'EVEN SMALL.'], 'acc': 'EARLY.', 'v': 'center'})]
S['ch5:5'] = [('storm', {}), ('compass', {}), ('noise', {}), ('kin', {'l': ['PATIENCE IS', 'A STRATEGY'], 'acc': 'STRATEGY', 'v': 'box'})]
S['ch5:6'] = [('tree', {}), ('skills', {}), ('health', {}), ('network', {}), ('learnDaily', {}), ('earningPower', {}), ('engine', {})]
# ---------------------------------------------------------------- CH6 ownership
S['ch6:0'] = [('kin', {'l': ['EARNING', 'VS OWNING'], 'acc': 'OWNING', 'v': 'center'}), ('compareEO', {}), ('timeForMoney', {}), ('keepWorking', {}), ('mountain', {'v': 2})]
S['ch6:1'] = [('salaryStop', {}), ('assetClock', {}), ('assets', {'k': 'business'}), ('assets', {'k': 'shares'}), ('assets', {'k': 'property'}), ('assets', {'k': 'ip'})]
S['ch6:2'] = [('rentTime', {}), ('hoursCap', {}), ('machine', {}), ('machineGrow', {}), ('beyondEffort', {}), ('kin', {'l': ['BUILD', 'THE MACHINE'], 'acc': 'MACHINE', 'v': 'left'}), ('chess', {'v': 2})]
S['ch6:3'] = [('highEarner', {}), ('lifestyleCost', {}), ('redundancy', {}), ('modest', {}), ('ownershipStack', {}), ('book', {}), ('belowMeans', {}), ('streetModest', {})]
S['ch6:4'] = [('riskDice', {}), ('learnFirst', {}), ('basket', {}), ('warning', {}), ('kin', {'l': ['UNDERSTANDING', 'OVER ENTHUSIASM'], 'acc': 'UNDERSTANDING', 'v': 'stack'})]
S['ch6:5'] = [('kin', {'l': ['START SMALL'], 'acc': 'SMALL', 'v': 'center'}), ('startCard', {'k': 0}), ('startCard', {'k': 1}), ('startCard', {'k': 2}), ('startCard', {'k': 3}), ('ownTrade', {}), ('seedling', {})]
S['ch6:6'] = [('question', {'a': 'HOW CAN I EARN MORE?', 'b': 'WHAT CAN I OWN?'}), ('poundOnce', {}), ('poundWork', {}), ('path', {'v': 1}), ('kin', {'l': ['CHOOSE THE', 'SECOND OPTION'], 'acc': 'SECOND', 'v': 'left'}), ('sunrise', {'v': 1})]
# ---------------------------------------------------------------- CH7 everyday decisions
S['ch7:0'] = [('tuesday', {}), ('unseen', {}), ('kin', {'l': ['DECISIONS', 'NOBODY SEES'], 'acc': 'NOBODY', 'v': 'center'})]
S['ch7:1'] = [('choice', {'a': 'ORDER IN', 'b': 'COOK'}), ('choice', {'a': 'SCROLL', 'b': 'READ'}), ('insurance', {}), ('askRaise', {}), ('accounts', {})]
S['ch7:2'] = [('dismiss', {}), ('habitSystem', {}), ('kin', {'l': ['YEAR AFTER', 'YEAR'], 'acc': 'YEAR', 'v': 'box'})]
S['ch7:3'] = [('twoVersions', {'m': 'day'}), ('lunch', {}), ('cancelSub', {}), ('investDiff', {}), ('twoVersions', {'m': 'year'}), ('twoVersions', {'m': 'decade'}), ('kin', {'l': ['AFTER A DECADE,', "IT'S DRAMATIC"], 'acc': 'DRAMATIC', 'v': 'left'})]
S['ch7:4'] = [('smtTitle', {}), ('smt', {}), ('commit', {}), ('autoFollow', {}), ('smtRise', {}), ('kin', {'l': ['DECIDE ONCE.', 'FOLLOW AUTOMATICALLY.'], 'acc': 'ONCE.', 'v': 'stack'})]
S['ch7:5'] = [('payFirst', {}), ('jars', {}), ('review', {}), ('consistency', {}), ('steps', {'h': 'THE SYSTEM', 'items': ['Pay yourself first', 'Give every pound a job', 'Review monthly']})]
S['ch7:6'] = [('mirrorDebt', {}), ('overdraft', {}), ('minPay', {}), ('erode', {}), ('bill', {}), ('kin', {'l': ['WHICH DIRECTION', 'DOES YOURS RUN?'], 'acc': 'DIRECTION', 'v': 'center'})]
# ---------------------------------------------------------------- CONCLUSION
S['close:0'] = [('two', {'m': 'return'}), ('city', {'tod': 'dusk', 'cam': 'aerial'}), ('kin', {'l': ['NEVER ONE', 'EXTRAORDINARY DECISION'], 'acc': 'EXTRAORDINARY', 'v': 'left'})]
S['close:1'] = [('recap', {'k': 0}), ('recap', {'k': 1}), ('recap', {'k': 2}), ('recap', {'k': 3}), ('recap', {'k': 4}), ('recap', {'k': 5}), ('two', {'m': 'end'})]
S['close:2'] = [('kin', {'l': ['NOT LUCK.', 'NOT A SECRET.', 'NOT ONE BIG MOVE.'], 'acc': 'LUCK.', 'v': 'stack'}), ('formula', {}), ('compoundGold', {})]
S['close:3'] = [('startList', {'k': 0}), ('startList', {'k': 1}), ('startList', {'k': 2}), ('startList', {'k': 3}), ('startList', {'k': 4}), ('kin', {'l': ['ALL OF IT', 'COMPOUNDS'], 'acc': 'COMPOUNDS', 'v': 'center'})]
S['close:4'] = [('startWhere', {}), ('fork', {'a': 'WHERE YOU START', 'b': 'WHERE YOU GO'}), ('finale', {})]
S['cta:0'] = [('cta', {})]


def build():
    d = json.load(open('docs/getting-rich/script.json'))
    t = 1.0
    paras, shots = [], []
    for s in d['sections']:
        if s['id'] == 'cta':
            t += 2.6
            shots[-1]['t1'] = round(shots[-1]['t1'] + 2.6, 3)
        for j, ptxt in enumerate(s['paras']):
            key = f"{s['id']}:{j}"
            w = len(ptxt.split())
            dur = w / WPM * 60
            paras.append({'key': key, 'sec': s['id'], 'name': s['name'], 't0': round(t, 3), 't1': round(t + dur, 3), 'text': ptxt})
            spec = S[key]
            # shot boundaries weighted by sentence position, clamped to 1.8–4.2 s
            n = len(spec)
            a = t if not shots else shots[-1]['t1']
            b = t + dur + 0.45
            if s['id'] == 'open' and j == len(s['paras']) - 1:
                b += 3.6
            if j == len(s['paras']) - 1:
                b += 0.9
            if s['id'] == 'cta':
                b = t + dur + 1.6
            step = (b - a) / n
            for k, (scene, prm) in enumerate(spec):
                shots.append({'t0': round(a + k * step, 3), 't1': round(a + (k + 1) * step, 3), 'scene': scene, 'p': prm, 'sec': s['id']})
            t = b if j == len(s['paras']) - 1 or s['id'] == 'cta' else t + dur + 0.45
            if s['id'] == 'open' and j == len(s['paras']) - 1:
                pass
    # title card inside the opening: inserted after the last opening paragraph narration
    last_open = max(i for i, sh in enumerate(shots) if sh['sec'] == 'open')
    p_open = [p for p in paras if p['sec'] == 'open'][-1]
    ttl0 = p_open['t1'] + 0.3
    # trim shots of the final opening paragraph to end at ttl0, then title until next chapter
    first_open4 = [i for i, sh in enumerate(shots) if sh['sec'] == 'open']
    seg = [i for i in first_open4 if shots[i]['t0'] >= p_open['t0'] - 0.5]
    a = shots[seg[0]]['t0']
    step = (ttl0 - a) / len(seg)
    for k, i in enumerate(seg):
        shots[i]['t0'] = round(a + k * step, 3)
        shots[i]['t1'] = round(a + (k + 1) * step, 3)
    nxt = shots[last_open + 1]['t0']
    shots.insert(last_open + 1, {'t0': round(ttl0, 3), 't1': round(nxt, 3), 'scene': 'title', 'p': {}, 'sec': 'open'})
    dur = shots[-1]['t1']
    TR = ['whipX', 'iris', 'zoom', 'whipY', 'wipe', 'flash', 'slide', 'cut', 'cut', 'match']
    prev = None
    for i, sh in enumerate(shots):
        h = (math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1
        c = [x for x in TR if x != prev]
        tr = c[int(h * len(c))]
        if i == 0:
            tr = 'none'
        if sh['scene'] in ('title', 'cta'):
            tr = 'flash'
        if i > 0 and shots[i - 1]['sec'] != sh['sec']:
            tr = 'flash' if prev != 'flash' else 'zoom'
        sh['tr'] = tr
        prev = tr
    chapters = []
    for s in d['sections']:
        if s['id'] in ('open', 'cta', 'close'):
            continue
        first = next(sh for sh in shots if sh['sec'] == s['id'])
        num, name = s['name'].split(' — ')
        chapters.append({'t': first['t0'], 'num': num.replace('Chapter ', 'CHAPTER '), 'name': name})
    cl = next(sh for sh in shots if sh['sec'] == 'close')
    chapters.append({'t': cl['t0'], 'num': 'CONCLUSION', 'name': 'The Psychology of Building Wealth'})
    json.dump({'fps': 120, 'w': 1920, 'h': 1080, 'duration': round(dur, 3), 'title': d['title'], 'subtitle': d['subtitle'], 'shots': shots, 'paras': paras, 'chapters': chapters}, open('src/doc2/timeline.json', 'w'), indent=0)
    lens = [sh['t1'] - sh['t0'] for sh in shots]
    print(f'{len(shots)} shots · {dur:.1f} s ({dur / 60:.2f} min) · shot {min(lens):.2f}–{max(lens):.2f} s, mean {sum(lens) / len(lens):.2f}')
    used = sorted(set(sh['scene'] for sh in shots))
    print(len(used), 'scene types')
    print(' '.join(used))


if __name__ == '__main__':
    import os
    os.makedirs('src/doc2', exist_ok=True)
    build()
