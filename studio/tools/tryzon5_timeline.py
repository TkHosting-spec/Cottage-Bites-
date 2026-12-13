"""GIVE IT TWO DAYS (tryzon): build src/tryzon5/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon5_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon5/tryzon5-words.json'))
PL = json.load(open('audio/tryzon5/tryzon5-paced.json'))
HEAD = ["IT'S LATE", 'ONE TAP AWAY', 'FORGOTTEN BY THURSDAY', 'DECIDED IN 10 SECONDS', 'NOT THE SAME DAY', 'ON THE LIST',
        'WAIT TWO DAYS', 'THE URGE FADES', "ADD UP WHAT YOU SKIPPED", 'JUST A PAUSE', 'GIVE IT TWO DAYS']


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
split = w(11, "don") - 0.1
brand = voice_end + 1.45
dur = brand + 3.1

S = [
    ('late', 0.0, [w(1, 'late'), w(1, 'scrolling'), w(1, 'basket') - 0.1]),
    ('excuses', starts[1], [w(2, 'sale') - 0.15, w(2, 'tap') - 0.15, w(2, 'tomorrow') - 0.2]),
    ('parcel', starts[2], [w(3, 'buy') - 0.1, w(3, 'thursday') - 0.1, w(3, 'forgotten')]),
    ('timer', starts[3], [w(4, 'money'), w(4, 'timing') - 0.1, w(4, 'ten')]),
    ('gate', starts[4], [w(5, 'planned') - 0.1, w(5, "don't", 1, w(5, 'buy')) - 0.05]),
    ('list', starts[5], [w(6, 'list') - 0.1, w(6, 'date') - 0.1, w(6, 'price') - 0.1]),
    ('wait', starts[6], [w(7, 'wait'), w(7, 'two') - 0.1, w(7, 'still') - 0.1, w(7, 'guilt') - 0.15]),
    ('fade', starts[7], [w(8, 'list') - 0.1, w(8, 'urge') - 0.1, w(8, 'money') - 0.1]),
    ('tally', starts[8], [w(9, 'month'), w(9, 'write') - 0.1, w(9, 'add') - 0.1]),
    ('pause', starts[9], [w(10, 'sacrifice') - 0.15, w(10, 'pause') - 0.15]),
    ('final', split - 0.1, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon5/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
