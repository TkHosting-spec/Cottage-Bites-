"""PAY WHAT GETS YOU FREE (tryzon 10): build src/tryzon10/timeline.json from the paced voice (same rules as tryzon9_timeline.py).
usage: python3 tools/tryzon10_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
P = 'tryzon10'
W = json.load(open(f'audio/{P}/{P}-words.json'))
PL = json.load(open(f'audio/{P}/{P}-paced.json'))
HEAD = ['THE MINIMUM PAYMENT', 'BUILT TO KEEP YOU PAYING', '£1,000 AT 20%', '£25 A MONTH', 'THE INTEREST', 'MORE THAN THE MINIMUM',
        '£50 A MONTH', 'ON DIRECT DEBIT', 'ABOVE IT GETS YOU OUT', 'PAY WHAT GETS YOU FREE']


def w(li, word, n=1, dflt=None):
    c = 0
    for x in W[li - 1]:
        if x[0].lower().strip('.,?!…:\'"').startswith(word.lower()):
            c += 1
            if c == n:
                return x[1] + OFF
    if dflt is not None:
        return dflt
    raise KeyError((li, word))


starts = [0.0] + [W[i][0][1] + OFF - LEAD for i in range(1, len(W))]
voice_end = PL[-1][1] + OFF
split = w(10, "don't") - 0.1
split2 = w(10, 'pay', 2) - 0.4
brand = voice_end + 0.9
dur = brand + 2.6

S = [
    ('bill', 0.0, [w(1, 'minimum') - 0.1, w(1, 'twenty') - 0.1, w(1, 'relief') - 0.1]),
    ('hook', starts[1], [w(2, 'shouldn') - 0.1, w(2, 'number') - 0.1, w(2, 'keep') - 0.1, w(2, 'long') - 0.1]),
    ('balance', starts[2], [w(3, 'thousand') - 0.1, w(3, 'card') - 0.1, w(3, 'percent') - 0.1]),
    ('years', starts[3], [w(4, 'twenty') - 0.1, w(4, 'month') - 0.1, w(4, 'five') - 0.1]),
    ('interest', starts[4], [w(5, 'hand') - 0.1, w(5, 'six') - 0.1, w(5, 'stuff') - 0.1]),
    ('more', starts[5], [w(6, 'pay') - 0.1, w(6, 'every') - 0.1, w(6, 'charges') - 0.1]),
    ('faster', starts[6], [w(7, 'fifty') - 0.1, w(7, 'gone') - 0.1, w(7, 'drops') - 0.1]),
    ('auto', starts[7], [w(8, 'set') - 0.1, w(8, 'direct') - 0.1, w(8, 'never') - 0.1]),
    ('out', starts[8], [w(9, 'minimum') - 0.1, w(9, 'anything') - 0.1, w(9, 'out') - 0.1]),
    ('final', split - 0.35, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'split2': round(split2, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open(f'src/{P}/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
