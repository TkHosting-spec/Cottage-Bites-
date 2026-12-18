"""CUSTOMERS NEVER ASK FOR YOUR DIPLOMA (tryzon): build src/tryzon8/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon8_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon8/tryzon8-words.json'))
PL = json.load(open('audio/tryzon8/tryzon8-paced.json'))
HEAD = ['NOBODY ASKS', 'WILL THIS FIX IT?', 'LETTERS AFTER YOUR NAME', 'PROBLEM · FIX · PRICE', 'SORTED, THEN SHARED', 'BUILT FROM EXPERIENCE',
        'A CERTIFICATE ON ITS OWN', 'WHAT THEY CAN USE', 'ONE PROBLEM, ONE PERSON', 'CREATE VALUE']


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
split = w(10, "stop") - 0.1
split2 = w(10, "create") - 0.1
brand = voice_end + 0.9   # kept tight: the whole video must stay under 70 s
dur = brand + 2.6

S = [
    ('sheet', 0.0, [w(1, 'spreadsheet') - 0.1, w(1, 'finance') - 0.1, w(1, 'degree') - 0.05]),
    ('ask', starts[1], [w(2, 'one') - 0.1, w(2, 'fix') - 0.15]),
    ('letters', starts[2], [w(3, 'letters') - 0.1, w(3, 'name') - 0.1, w(3, 'sell') - 0.1]),
    ('buyer', starts[3], [w(4, 'buyer') - 0.1, w(4, 'problem') - 0.15, w(4, 'fix') - 0.15, w(4, 'price') - 0.15]),
    ('money', starts[4], [w(5, 'sorted') - 0.1, w(5, 'money') - 0.1, w(5, 'spreadsheet') - 0.1]),
    ('planner', starts[5], [w(6, 'student') - 0.1, w(6, 'planner') - 0.1, w(6, 'works') - 0.1, w(6, 'wrote') - 0.1, w(6, 'beginner') - 0.1]),
    ('alone', starts[6], [w(7, 'knowing') - 0.1, w(7, 'certificate') - 0.1, w(7, 'anyone') - 0.1]),
    ('use', starts[7], [w(8, 'everything') - 0.1, w(8, 'pay', 2) - 0.1, w(8, 'use') - 0.1]),
    ('dollar', starts[8], [w(9, 'dollar') - 0.1, w(9, 'small') - 0.1, w(9, 'solved') - 0.1, w(9, 'person') - 0.1]),
    ('final', split2 - 0.35, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'split2': round(split2, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon8/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
