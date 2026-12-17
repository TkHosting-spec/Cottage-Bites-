"""SOMEWHERE TO LAND (tryzon): build src/tryzon7/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon7_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon7/tryzon7-words.json'))
PL = json.load(open('audio/tryzon7/tryzon7-paced.json'))
HEAD = ['£300', 'ON THE CARD', 'THEN ANOTHER', 'NEXT MONTH', 'ALREADY SPOKEN FOR', 'A POT FOR SURPRISES', '£20 A WEEK', 'JUST ANNOYING',
        'NOWHERE TO LAND', 'SOMEWHERE TO LAND']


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
split = w(10, "give") - 0.1
brand = voice_end + 0.9   # kept tight: the whole video must stay under 70 s
dur = brand + 2.6

S = [
    ('car', 0.0, [w(1, 'noise') - 0.1, w(1, 'mechanic') - 0.1, w(1, 'three', 1, w(1, 'hundred', 1, 0) - 0.3) - 0.05]),
    ('card', starts[1], [w(2, 'nothing') - 0.1, w(2, 'card') - 0.3]),
    ('then', starts[2], [w(3, 'boiler') - 0.25, w(3, 'wedding') - 0.25, w(3, 'phone') - 0.25, w(3, 'cracks') - 0.05]),
    ('lands', starts[3], [w(4, 'none') - 0.1, w(4, 'lands') - 0.15, w(4, 'next') - 0.1]),
    ('spoken', starts[4], [w(5, 'next') - 0.1, w(5, 'already') - 0.15, w(5, 'spoken') - 0.1]),
    ('pot', starts[5], [w(6, 'pot') - 0.1, w(6, 'surprises') - 0.1, w(6, 'holidays') - 0.1, w(6, 'christmas') - 0.1, w(6, 'surprises', 2) - 0.1]),
    ('weekly', starts[6], [w(7, 'twenty', 1, w(7, '£20', 1, 0)) - 0.1, w(7, 'week') - 0.1, w(7, 'year') - 0.1, w(7, 'thousand') - 0.1]),
    ('calm', starts[7], [w(8, 'noise') - 0.1, w(8, 'annoying') - 0.1, w(8, 'all') - 0.1]),
    ('land', starts[8], [w(9, 'big') - 0.1, w(9, 'small') - 0.1, w(9, 'nowhere') - 0.1]),
    ('final', split - 0.1, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon7/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
