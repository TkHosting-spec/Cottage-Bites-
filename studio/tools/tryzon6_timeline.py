"""COST PER USE (tryzon): build src/tryzon6/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon6_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon6/tryzon6-words.json'))
PL = json.load(open('audio/tryzon6/tryzon6-paced.json'))
HEAD = ['TWO COATS', 'THE CHEAP ONE', 'BY FEBRUARY', 'YOU KEEP PAYING', '£200 · 300 WEARS', '£30 · 8 WEARS', 'ONE QUESTION', 'PRICE ÷ USES',
        'IT DEPENDS ON USE', 'PER USE']


def w(li, word, n=1, dflt=None):
    """start time (video seconds) of the n-th occurrence of `word` in line li (1-based)"""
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
split = w(10, "don") - 0.1
brand = voice_end + 0.9   # kept tight: the whole video must stay under 70 s
dur = brand + 2.6

S = [
    ('coats', 0.0, [w(1, 'two', 2) - 0.05, w(1, 'thirty') - 0.05]),
    ('sixth', starts[1], [w(2, 'cheap') - 0.1, w(2, 'smart') - 0.1, w(2, 'sixth') - 0.15]),
    ('tear', starts[2], [w(3, 'winter') - 0.05, w(3, 'zip') - 0.1, w(3, 'lining') - 0.1, w(3, 'february') - 0.1, w(3, 'back') - 0.2]),
    ('pile', starts[3], [w(4, 'another') - 0.1, w(4, 'another', 2) - 0.1, w(4, 'keep') - 0.1]),
    ('wear300', starts[4], [w(5, 'wear') - 0.1, w(5, 'three') - 0.05, w(5, 'sixty') - 0.1]),
    ('wear8', starts[5], [w(6, 'worn') - 0.1, w(6, 'nearly') - 0.1]),
    ('question', starts[6], [w(7, 'big') - 0.1, w(7, 'ask') - 0.1, w(7, 'cost') - 0.1, w(7, 'every') - 0.1, w(7, 'use') - 0.1]),
    ('daily', starts[7], [w(8, 'divided') - 0.1, w(8, 'boots') - 0.1, w(8, 'mattress') - 0.1, w(8, 'pan') - 0.1, w(8, 'budget') - 0.3]),
    ('scale', starts[8], [w(9, 'cheap') - 0.05, w(9, 'expensive', 2, w(9, 'expensive')) - 0.1]),
    ('final', split - 0.1, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon6/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
