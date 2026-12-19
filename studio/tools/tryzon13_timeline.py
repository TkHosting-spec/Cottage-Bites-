"""GIVE EVERY POUND A JOB (tryzon 12): build src/tryzon13/timeline.json from the paced voice (same rules as tryzon9_timeline.py).
usage: python3 tools/tryzon13_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
P = 'tryzon13'
W = json.load(open(f'audio/{P}/{P}-words.json'))
PL = json.load(open(f'audio/{P}/{P}-paced.json'))
HEAD = ['£90 OR 4 x £22.50', 'IT ISN\'T CHEAPER', 'NEVER JUST ONE', 'NEXT MONTH, ALREADY GONE', 'MISS ONE', 'MY RULE',
        'ADD UP EVERY PLAN', 'BIGGER THAN YOU\'D GUESS', 'IT JUST HIDES IT', 'PAY IN ONE']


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
split = w(10, 'before') - 0.1
split2 = w(10, 'ask') - 0.4
brand = voice_end + 0.9
dur = brand + 2.6

S = [
    ('price', 0.0, [w(1, 'ninety') - 0.1, w(1, 'four') - 0.1, w(1, 'twenty') - 0.1]),
    ('same', starts[1], [w(2, 'cheaper') - 0.1, w(2, "isn't") - 0.1, w(2, 'same') - 0.1]),
    ('bags', starts[2], [w(3, 'one') - 0.1, w(3, 'jacket') - 0.1, w(3, 'hoodie') - 0.1, w(3, 'party') - 0.1]),
    ('month', starts[3], [w(4, 'small') - 0.1, w(4, 'together') - 0.1, w(4, 'gone') - 0.1]),
    ('miss', starts[4], [w(5, 'miss') - 0.1, w(5, 'late') - 0.1, w(5, 'credit') - 0.1]),
    ('rule', starts[5], [w(6, 'full') - 0.1, w(6, "don't") - 0.1]),
    ('addup', starts[6], [w(7, 'add') - 0.1, w(7, 'one') - 0.1, w(7, 'all') - 0.1]),
    ('total', starts[7], [w(8, 'never') - 0.1, w(8, 'bigger') - 0.1, w(8, 'guess') - 0.1]),
    ('hides', starts[8], [w(9, 'smaller') - 0.1, w(9, 'hides') - 0.1]),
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
