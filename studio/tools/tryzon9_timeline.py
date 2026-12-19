"""EVERY PRICE HAS A SECOND TAG (tryzon): build src/tryzon9/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon9_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon9/tryzon9-words.json'))
PL = json.load(open('audio/tryzon9/tryzon9-paced.json'))
HEAD = ['FIVE HOURS OF YOUR LIFE', 'A NUMBER, NOT TIME', 'THE SECOND TAG', 'GONE IN 20 MINUTES', 'TWO WORKING WEEKS', 'DIVIDE BY YOUR PAY',
        'WORTH THE HOURS', 'A WHOLE SATURDAY', 'KNOW THE TRADE', 'MEASURED IN HOURS']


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
split = w(10, "every") - 0.1
split2 = w(10, "measured") - 0.4
brand = voice_end + 0.9   # kept tight: the whole video must stay under 70 s
dur = brand + 2.6

S = [
    ('shoe', 0.0, [w(1, 'sixty'), w(1, 'twelve') - 0.1, w(1, 'five') - 0.1]),
    ('number', starts[1], [w(2, 'nobody') - 0.1, w(2, 'number') - 0.1, w(2, 'time') - 0.1]),
    ('second', starts[2], [w(3, 'second') - 0.1, w(3, 'hours') - 0.1]),
    ('takeaway', starts[3], [w(4, 'takeaway') - 0.1, w(4, 'three') - 0.1, w(4, 'gone') - 0.1, w(4, 'twenty') - 0.1]),
    ('phone', starts[4], [w(5, 'phone') - 0.1, w(5, 'working') - 0.1]),
    ('divide', starts[5], [w(6, 'started') - 0.1, w(6, 'buy') - 0.1, w(6, 'divide') - 0.1, w(6, 'home') - 0.1]),
    ('pass', starts[6], [w(7, 'pass') - 0.1, w(7, 'mattress') - 0.1, w(7, 'course') - 0.1]),
    ('saturday', starts[7], [w(8, 'others') - 0.1, w(8, 'saturday') - 0.1, w(8, 'forget') - 0.1, w(8, 'monday') - 0.1]),
    ('trade', starts[8], [w(9, 'stop') - 0.1, w(9, 'spending') - 0.1, w(9, 'trading') - 0.1]),
    ('final', split - 0.35, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'split2': round(split2, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon9/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
