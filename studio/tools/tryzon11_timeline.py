"""WHERE DID MY PAY RISE GO? (tryzon 11): build src/tryzon11/timeline.json from the paced voice (same rules as tryzon9_timeline.py).
usage: python3 tools/tryzon11_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
P = 'tryzon11'
W = json.load(open(f'audio/{P}/{P}-words.json'))
PL = json.load(open(f'audio/{P}/{P}-paced.json'))
HEAD = ['YOU GOT A PAY RISE', 'A LITTLE NICER', 'NOT A CHOICE', 'SPENDING GROWS TO FIT', 'HALF GOES TO SAVINGS', 'ENJOY THE OTHER HALF',
        '£1,200 A YEAR', 'EVERY RISE', 'KEEPING MORE', 'YOUR FUTURE SELF']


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
split = w(10, 'next') - 0.1
split2 = w(10, 'give') - 0.4
brand = voice_end + 0.9
dur = brand + 2.6

S = [
    ('rise', 0.0, [w(1, 'pay') - 0.1, w(1, 'two') - 0.1, w(1, 'broke') - 0.1]),
    ('creep', starts[1], [w(2, 'phone') - 0.1, w(2, 'takeaways') - 0.1, w(2, 'bigger') - 0.1]),
    ('choice', starts[2], [w(3, 'none') - 0.1, w(3, 'creeps') - 0.1]),
    ('grows', starts[3], [w(4, 'spending') - 0.1, w(4, 'earn') - 0.1, w(4, 'stop') - 0.1]),
    ('half', starts[4], [w(5, 'every') - 0.1, w(5, 'half') - 0.1, w(5, 'before') - 0.1]),
    ('enjoy', starts[5], [w(6, 'other') - 0.1, w(6, 'enjoy') - 0.1, w(6, 'properly') - 0.1, w(6, 'guilt') - 0.1]),
    ('maths', starts[6], [w(7, 'hundred', 2) - 0.1, w(7, 'never') - 0.1, w(7, 'twelve') - 0.1]),
    ('every', starts[7], [w(8, 'every') - 0.1, w(8, 'savings') - 0.1]),
    ('keep', starts[8], [w(9, 'earning') - 0.1, w(9, 'keeping') - 0.1]),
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
