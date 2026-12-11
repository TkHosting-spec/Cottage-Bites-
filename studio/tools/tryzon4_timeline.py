"""THE SUBSCRIPTION GRAVEYARD (tryzon): build src/tryzon4/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon4_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon4/tryzon4-words.json'))
PL = json.load(open('audio/tryzon4/tryzon4-paced.json'))
HEAD = ['STILL PAYING FOR IT', 'THREE FORGOTTEN', 'NO ONE NOTICES', 'ADD IT UP', 'CHOOSE IT', 'HIGHLIGHT WHAT REPEATS',
        'USED IT THIS MONTH?', 'THE TRIAL ENDS ON DAY SIX', '£50 TO £100 A MONTH', 'SAME MONEY. WORKING.', 'STOP PAYING FOR WHAT YOU FORGOT']


def w(li, word, n=1):
    """start time (video seconds) of the n-th occurrence of `word` in line li (1-based)"""
    c = 0
    for x in W[li - 1]:
        if x[0].lower().strip('.,?!…:').startswith(word.lower()):
            c += 1
            if c == n:
                return x[1] + OFF
    raise KeyError((li, word))


starts = [0.0] + [W[i][0][1] + OFF - LEAD for i in range(1, len(W))]
voice_end = PL[-1][1] + OFF
split = w(11, 'Stop') - 0.1
brand = voice_end + 1.45
dur = brand + 3.1

S = [
    ('drip', 0.0, [w(1, 'paying') - 0.1, w(1, "haven't")]),
    ('graves', starts[1], [w(2, 'streaming') - 0.2, w(2, 'gym') - 0.2, w(2, 'trial') - 0.2]),
    ('tags', w(3, 'feels') - 0.1, [w(3, 'Eleven') - 0.1, w(3, 'Four') - 0.1]),
    ('add', starts[3], [w(4, 'Add'), w(4, 'tenner'), w(4, 'twelve'), w(4, 'sitting')]),
    ('choose', starts[4], [w(5, 'choose') - 0.15]),
    ('statement', starts[5], [starts[5] + 0.3, w(6, 'highlight') - 0.5]),
    ('cut', starts[6], [w(7, 'did'), w(7, 'cancel') - 0.15, w(7, 'rejoin')]),
    ('trial', w(8, 'free') - 0.25, [w(8, 'free'), w(8, 'reminder') - 0.2, w(8, 'six') - 0.1, w(8, 'seven') - 0.1]),
    ('found', w(9, 'often') - 0.2, [w(9, 'fifty') - 0.1, w(9, 'hundred') - 0.1]),
    ('work', starts[9], [w(10, 'pay') - 0.1, w(10, 'same') - 0.2, w(10, 'working')]),
    ('final', split - 0.1, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))]
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon4/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:10s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
