"""GIVE EVERY POUND A JOB (tryzon 12): build src/tryzon14/timeline.json from the paced voice (same rules as tryzon9_timeline.py).
usage: python3 tools/tryzon14_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
P = 'tryzon14'
W = json.load(open(f'audio/{P}/{P}-words.json'))
PL = json.load(open(f'audio/{P}/{P}-paced.json'))
HEAD = ['£3 A DAY', '£90 A MONTH', 'THE WRONG CUT', 'WHERE THE MONEY IS', 'YOUR HOME', 'YOUR CAR',
        'YOUR FOOD SHOP', 'KEEP THE COFFEE', 'BIG CUTS CHANGE THINGS', 'FIX THE BIG THREE']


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
split = w(10, 'stop') - 0.1
split2 = w(10, 'fix') - 0.4
brand = voice_end + 0.9
dur = brand + 2.6

S = [
    ('coffee', 0.0, [w(1, 'coffee') - 0.1, w(1, 'broke') - 0.1, w(1, 'three') - 0.1]),
    ('month', starts[1], [w(2, 'sure') - 0.1, w(2, 'ninety') - 0.1, w(2, 'month') - 0.1]),
    ('big', starts[2], [w(3, 'coffee') - 0.1, w(3, 'rent') - 0.1, w(3, 'car') - 0.1, w(3, 'food') - 0.1, w(3, 'most') - 0.1]),
    ('three', starts[3], [w(4, 'three') - 0.1, w(4, 'real') - 0.1]),
    ('flat', starts[4], [w(5, 'sharing') - 0.1, w(5, 'moving') - 0.1, w(5, 'more') - 0.1]),
    ('car', starts[5], [w(6, 'older') - 0.1, w(6, 'lower') - 0.1, w(6, 'insurance') - 0.1]),
    ('shop', starts[6], [w(7, 'planned') - 0.1, w(7, 'list') - 0.1, w(7, 'three') - 0.1]),
    ('keep', starts[7], [w(8, 'fix') - 0.1, w(8, 'keep') - 0.1, w(8, 'guilt') - 0.1]),
    ('cuts', starts[8], [w(9, 'small') - 0.1, w(9, 'big') - 0.1, w(9, 'change') - 0.1]),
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
