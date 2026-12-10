"""PAY YOURSELF FIRST (tryzon): build src/tryzon3/timeline.json from the paced voice.
Lines start just before their first word; each scene starts on a chosen word and its actions (`ev`, seconds from the
scene start) land on the words that name them. The voice sits OFF seconds into the video.
usage: python3 tools/tryzon3_timeline.py"""
import json

OFF = 0.3
LEAD = 0.25
W = json.load(open('audio/tryzon3/tryzon3-words.json'))
PL = json.load(open('audio/tryzon3/tryzon3-paced.json'))
HEAD = ['PAYDAY', 'RENT · BILLS · FOOD · OUT', "SAVE WHAT'S LEFT", 'NOTHING LEFT', 'NOT BAD WITH MONEY', 'EVERYONE ELSE FIRST',
        'PAY YOURSELF FIRST', '£50 · AUTOMATIC', "YOU WON'T MISS IT", '£600 A YEAR', "DON'T SAVE WHAT'S LEFT"]


def w(li, word, n=1):
    """start time (video seconds) of the n-th occurrence of `word` in line li (1-based)"""
    c = 0
    for x in W[li - 1]:
        if x[0].lower().strip('.,?!…').startswith(word.lower()):
            c += 1
            if c == n:
                return x[1] + OFF
    raise KeyError((li, word))


starts = [0.0] + [W[i][0][1] + OFF - LEAD for i in range(1, len(W))]
voice_end = PL[-1][1] + OFF
split = w(11, 'You', 2) - 0.1
brand = voice_end + 1.45
dur = brand + 3.1

# scenes: (id, start, {event: time}) — events are absolute here, made relative below
S = [
    ('payday', 0.0, [w(1, 'Payday') + 0.1]),
    ('rich', w(1, 'about') - 0.1, [w(1, 'three'), w(1, 'rich')]),
    ('drain', starts[1], [w(2, 'rent'), w(2, 'Bills'), w(2, 'Food'), w(2, 'nights')]),
    ('waitjar', w(3, "whatever's") - 0.45, [w(3, 'end'), w(3, 'save')]),
    ('nothing', starts[3], [w(4, 'anything')]),
    ('ledger', starts[4], [w(5, 'look')]),
    ('order', w(5, "It's") - LEAD, [w(5, 'order') - 0.6, starts[5], w(6, 'everyone'), w(6, 'yourself')]),
    ('swap', starts[6], [w(7, "here's"), 0]),
    ('lands', w(7, 'The') - LEAD, [w(7, 'lands'), w(7, 'moves')]),
    ('auto', w(7, 'Automatically') - LEAD, [w(7, 'Automatically'), w(7, 'touch')]),
    ('fifty', starts[7], [w(8, 'fifty') - 0.35, w(8, 'every')]),
    ('notmiss', starts[8], [w(9, 'miss')]),
    ('less', w(9, 'You', 2) - LEAD, [w(9, 'bit'), w(9, 'noticing')]),
    ('year', starts[9], [w(10, 'six')]),
    ('forgot', w(10, 'spent') - LEAD, []),
    ('flip', starts[10], []),
    ('final', split, []),
]
demos = []
for i, (sid, s, ev) in enumerate(S):
    e = S[i + 1][1] if i + 1 < len(S) else brand
    demos.append({'s': round(s, 3), 'd': round(e - s, 3), 'id': sid, 'ev': [round(t - s, 3) for t in ev if t > 0]})
hs = [(starts[i], HEAD[i]) for i in range(len(W))] + [(w(5, "It's") - LEAD, "IT'S THE ORDER")]
hs.sort()
lines = [{'s': round(hs[i][0], 3), 'e': round(hs[i + 1][0] if i + 1 < len(hs) else brand, 3), 'head': hs[i][1]} for i in range(len(hs))]
T = {'duration': round(dur, 3), 'brand': round(brand, 3), 'split': round(split, 3), 'voice_off': OFF, 'lines': lines, 'demos': demos}
json.dump(T, open('src/tryzon3/timeline.json', 'w'), indent=1, ensure_ascii=False)
for d in demos:
    print(f"{d['id']:8s} s={d['s']:6.2f} d={d['d']:5.2f} ev={d['ev']}")
print('split', round(split, 2), 'brand', round(brand, 2), 'duration', round(dur, 2))
