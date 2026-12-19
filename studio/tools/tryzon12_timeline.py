"""GIVE EVERY POUND A JOB (tryzon 12): build src/tryzon12/timeline.json from the paced voice (same rules as tryzon9_timeline.py).
usage: python3 tools/tryzon12_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
P = 'tryzon12'
W = json.load(open(f'audio/{P}/{P}-words.json'))
PL = json.load(open(f'audio/{P}/{P}-paced.json'))
HEAD = ['PAYDAY', 'ALL MIXED TOGETHER', 'YOU THINK YOU\'RE FINE', 'TEN DAYS BEFORE PAYDAY', 'EVERY POUND GETS A JOB', 'ONE POT EACH',
        'ABOUT FIVE MINUTES', 'THE REAL NUMBER', 'KNOW WHAT YOU CAN SPEND', 'GIVE EVERY POUND A JOB']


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
split2 = w(10, 'give') - 0.4
brand = voice_end + 0.9
dur = brand + 2.6

S = [
    ('pile', 0.0, [w(1, 'money') - 0.1, w(1, 'sits') - 0.1, w(1, 'big') - 0.1]),
    ('mixed', starts[1], [w(2, 'rent') - 0.1, w(2, 'food') - 0.1, w(2, 'fun') - 0.1, w(2, 'savings') - 0.1, w(2, 'mixed') - 0.1]),
    ('balance', starts[2], [w(3, 'check') - 0.1, w(3, 'fine') - 0.1, w(3, 'spend') - 0.1]),
    ('gone', starts[3], [w(4, 'ten') - 0.1, w(4, 'gone') - 0.1, w(4, 'where') - 0.1]),
    ('jobs', starts[4], [w(5, 'paid') - 0.1, w(5, 'every') - 0.1, w(5, 'job') - 0.1]),
    ('pots', starts[5], [w(6, 'savings') - 0.1, w(6, 'bills') - 0.1, w(6, 'food') - 0.1, w(6, 'fun') - 0.1]),
    ('app', starts[6], [w(7, 'banking') - 0.1, w(7, 'set') - 0.1, w(7, 'five') - 0.1]),
    ('fun', starts[7], [w(8, 'fun') - 0.1, w(8, 'forty') - 0.1, w(8, 'real') - 0.1, w(8, 'guess') - 0.1]),
    ('know', starts[8], [w(9, 'less') - 0.1, w(9, 'knowing') - 0.1, w(9, 'exactly') - 0.1]),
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
