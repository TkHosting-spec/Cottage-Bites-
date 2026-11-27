"""Shot list for YOU BECOME WHO YOU BELIEVE YOU ARE — every paragraph of docs/belief/script.json mapped to visuals.
Builds src/doc4/timeline.json. Paragraph timing comes from the measured narration (docs/belief/para_durations.json, written
by tools/doc4_measure.py) when it exists, otherwise from a constant documentary pace. Gaps match the narration brief
(narration silences are trimmed to 0.45 s between paragraphs, 1.5 s between sections). Average shot length ~3–4 s.
usage: python3 tools/doc4_shots.py
"""
import json
import math
import os
import re

WPM = 160
GAP_P, GAP_S = 0.45, 1.5
TARGET = 3.6  # average shot length to aim for
S = {}
K = lambda l, acc, v='center': ('kin', {'l': l, 'acc': acc, 'v': v})
H = lambda icon, t, s='', lay='left', bg=None: ('hero', {'icon': icon, 't': t, 's': s, 'lay': lay, **({'bg': bg} if bg else {})})
CMP = lambda a, b: ('compare', {'a': a, 'b': b})
RW = lambda a, b, l=None: ('rewrite', {'a': a, 'b': b, **({'l': l} if l else {})})
S['intro'] = [
  [('mirror', {'labels': [], 't': 'WHO DO YOU BELIEVE YOU ARE?'})],
  [('selves', {}), K(['THE PERSON YOU', 'PRIVATELY BELIEVE'], 'BELIEVE', 'stack')],
  [('stage', {'m': 'avoid', 't': 'HESITATES BEFORE SPEAKING'}), ('mirror', {'labels': ['HESITANT', 'EXPECTS TO FAIL', 'QUESTIONS ITSELF'], 'm': 'doubt'}), ('doors', {'labels': ['OPPORTUNITY', 'SPEAK UP', 'APPLY', 'TRY', 'ASK'], 't': 'EVEN WHEN THE OPPORTUNITY IS RIGHT THERE'})],
  [H('eye', 'Observations?', 'about your personality', 'center')],
  [K(['CONCLUSIONS,', 'REPEATED'], 'REPEATED', 'left'), ('dots', {'t': 'REPEATED UNTIL THEY FEEL PERMANENT'})],
  [('mirror', {'labels': ['NOT CONFIDENT', 'NOT CAPABLE', 'NOT DISCIPLINED', 'NOT THE KIND WHO SUCCEEDS'], 'm': 'doubt'}), K(['“THAT’S JUST', 'WHO I AM”'], 'WHO', 'box')],
  [('cycle', {'hl': 0, 't': 'BELIEF STARTS TO SHAPE BEHAVIOUR'})],
  [('doors', {'labels': ['SITUATIONS', 'EXPECTATIONS', 'OPPORTUNITIES', 'GOALS', 'CHANCES']}), ('cycle', {'spin': True, 't': 'EXPERIENCE CONFIRMS THE BELIEF'}), K(['THE BELIEF', 'CONFIRMS ITSELF'], 'CONFIRMS', 'stack')],
  [K(['THE MOST IMPORTANT', 'RELATIONSHIP'], 'RELATIONSHIP', 'left'), CMP(['What you believe', '“about yourself”', 'the inside'], ['What you repeatedly do', '“your behaviour”', 'the outside'])],
  [H('brain', 'The meaning you assign', 'not only what happens to you', 'center'), ('journal', {'q': 'What does this say about me?'})],
]
S['ch1'] = [
  [('cards', {'h': 'Your identity', 'items': [['Your name', 'what you are called', 'pen'], ['Background', 'where you come from', 'house'], ['History', 'what has happened', 'calendar']]})],
  [('row', {'h': 'It also includes your assumptions about', 'items': [['target', 'ABILITIES'], ['lock', 'LIMITATIONS'], ['compass', 'WHAT IS POSSIBLE']]}), H('people', 'For someone like you', '', 'right', 'card')],
  [K(['TWO SENTENCES'], 'SENTENCES', 'center')],
  [H('calendar', 'The first describes an experience', '“I failed at something”', 'center')],
  [('morph', {})],
  [K(['THAT DISTINCTION', 'MATTERS'], 'MATTERS', 'box')],
  [H('warning', 'A temporary setback', 'becomes how you define yourself', 'right', 'card')],
  [('doors', {'labels': ['APPLY', 'APPLY', 'APPLY', 'APPLY', 'APPLY'], 't': 'REJECTION FEELS INEVITABLE'}), ('stage', {'m': 'avoid', 't': '“MY OPINIONS AREN’T VALUABLE”'}), ('curve', {'c': 'crash', 'h': 'One unsuccessful attempt, one abandoned goal', 'x': ['', '']})],
  [H('hourglass', 'It lasted only a moment', '', 'center')],
  [('dots', {'t': 'THE CONCLUSION CAN LAST FOR YEARS'})],
  [('mirror', {'labels': ['QUESTION IT'], 'm': 'doubt', 't': 'EXAMINE YOUR INTERNAL BELIEFS'})],
  [CMP(['Your past experiences', '“what happened”', 'cannot be changed'], ['Your conclusions', '“what it meant”', 'can be questioned']), K(['SHOULD THEY GOVERN', 'YOUR FUTURE?'], 'FUTURE?', 'stack')],
]
S['ch2'] = [
  [K(['BELIEFS ARE RARELY', 'ABSTRACT'], 'ABSTRACT', 'left')],
  [('fork', {'a': 'HOLD BACK', 'b': 'STEP FORWARD', 'pick': 0})],
  [('stage', {'m': 'avoid', 't': '“I’M NATURALLY INCAPABLE OF PUBLIC SPEAKING”'})],
  [('both', {'a': 'An opportunity appears', 'b': 'Someone else takes it'}), ('stage', {'m': 'avoid', 't': 'THEY HESITATE · SOMEONE ELSE STEPS IN'})],
  [('curve', {'c': 'flat', 'h': 'Without practice, ability develops slowly', 'x': ['', '']})],
  [('journal', {'q': 'See? I was right all along.'}), ('doors', {'labels': ['NEXT', 'TIME', 'THE', 'SAME', 'AGAIN']})],
  [('cycle', {'spin': True, 't': 'THE CYCLE CONTINUES'})],
  [('cycle', {'hl': 0, 'n': ['BELIEF', 'BEHAVIOUR', 'EXPERIENCE'], 't': 'BELIEF INFLUENCES BEHAVIOUR'}), ('cycle', {'hl': 1, 't': 'BEHAVIOUR INFLUENCES EXPERIENCE'}), ('cycle', {'hl': 2, 't': 'EXPERIENCE REINFORCES BELIEF'})],
  [K(['IN THE OPPOSITE', 'DIRECTION'], 'OPPOSITE', 'center')],
  [('cycle', {'m': 'pos', 'hl': 0, 't': '“I CAN IMPROVE”'}), ('steps', {'h': 'So they', 'items': ['Attempt difficult tasks', 'Practise and make mistakes', 'Adjust and develop competence']})],
  [('tally', {'n': 21, 't': 'EVIDENCE THAT ABILITY IS NOT FIXED'})],
  [H('bolt', 'Self-efficacy', 'the belief that you can carry out what a situation requires', 'center'), ('cards', {'h': 'Self-efficacy', 'items': [['Organise', 'the actions required', 'gear'], ['Carry out', 'those actions', 'target'], ['Handle', 'particular situations', 'shield']]})],
  [CMP(['Positive thinking', '“just believe”', 'a feeling'], ['Self-efficacy', '“I’ve handled hard things”', 'built through experience'])],
  [('path', {'steps': ['Belief', 'Pursue', 'Experience', 'Accumulate', 'Evidence'], 't': 'BELIEFS SHAPE WHAT YOU ALLOW YOURSELF TO EXPERIENCE'})],
]
S['ch3'] = [
  [K(['SELF-DOUBT ≠', 'LACK OF ABILITY'], 'ABILITY', 'box')],
  [H('compass', 'How you interpret uncertainty', '', 'center')],
  [('cards', {'h': 'Common misreadings', 'items': [['Nervous', '= unprepared?', 'heart'], ['A mistake', '= incapable?', 'warning'], ['Your beginning', 'vs their years', 'calendar']]}), ('mirror', {'labels': ['UNPREPARED?', 'INCAPABLE?', 'BEHIND?'], 'm': 'doubt'})],
  [H('shield', 'Unfamiliar starts to feel threatening', '', 'right', 'card')],
  [K(['SOCIAL', 'COMPARISON'], 'COMPARISON', 'left')],
  [('iceberg', {}), ('stage', {'m': 'step', 't': 'THE RESULT YOU SEE'})],
  [('compareSplit', {})],
  [K(['AN UNFAIR', 'STANDARD'], 'UNFAIR', 'box')],
  [H('book', 'Learning feels like inadequacy', 'when you judge it against someone’s finished work', 'center')],
  [K(['CONFIDENCE ≠ THE ABSENCE', 'OF UNCERTAINTY'], 'UNCERTAINTY', 'stack')],
  [('both', {}), ('both', {'a': 'Question yourself', 'b': 'Still decide'}), ('both', {'a': 'Inexperienced', 'b': 'Not permanent'})],
  [H('eye', 'Not eliminating every doubt', '', 'center')],
  [('fork', {'a': 'DOUBT DECIDES', 'b': 'YOU DECIDE', 'pick': 1})],
]
S['ch4'] = [
  [CMP(['Promises', '“I will”', 'words'], ['Evidence', '“I did”', 'experience'])],
  [K(['GIVE YOURSELF', 'EVIDENCE'], 'EVIDENCE', 'center')],
  [('tally', {'n': 14, 't': 'DECIDE · FOLLOW THROUGH · REPEAT'})],
  [('cards', {'h': 'It might be', 'items': [['A difficult task', 'completed', 'doc'], ['A conversation', 'you’ve been avoiding', 'people'], ['A skill', 'practised', 'pen'], ['A commitment', 'kept without motivation', 'calendar']]})],
  [('dots', {'t': 'INDIVIDUALLY, THEY SEEM INSIGNIFICANT'})],
  [('tally', {'n': 28, 'from': 6, 't': 'THE EVIDENCE AVAILABLE TO YOU'})],
  [RW('I’m unreliable.', 'I keep my commitments.', 'CHANGING THE EVIDENCE')],
  [H('shield', 'You faced it and continued', 'a memory you can draw on', 'right', 'card')],
  [K(['SMALL COMMITMENTS', 'MATTER'], 'MATTER', 'left')],
  [('steps', {'h': 'How self-trust is built', 'items': ['Make realistic promises', 'Keep them', 'Increase the difficulty gradually']})],
  [('curve', {'c': 'crash', 'h': 'Extraordinary intentions, repeatedly abandoned', 'x': ['', '']})],
  [('dots', {'t': 'ACTIONS YOU CAN CONSISTENTLY SUPPORT'})],
  [K(['NOT PERFECTION'], 'PERFECTION', 'center')],
  [H('scale', 'Your decisions begin to carry weight', '', 'center')],
]
S['ch5'] = [
  [('sentence', {}), K(['YOUR PAST', 'DETERMINES YOU?'], 'PAST', 'left')],
  [('mirror', {'labels': ['PROCRASTINATED', 'ABANDONED GOALS', 'AVOIDED CHALLENGES', 'LET FEAR DECIDE'], 'm': 'doubt', 't': 'PERHAPS YOU HAVE…'})],
  [K(['NOT A PERMANENT', 'DEFINITION'], 'PERMANENT', 'stack')],
  [CMP(['Recognising a pattern', '“I have been…”', 'information'], ['Accepting an identity', '“I am…”', 'a verdict'])],
  [RW('I’m incapable of consistency.', 'I have been inconsistent.', 'ACKNOWLEDGE · DON’T CONCLUDE')],
  [RW('I will always be afraid.', 'I have avoided difficult situations.', 'ACKNOWLEDGE · DON’T CONCLUDE')],
  [('sentence', {'items': ['Information', 'about what happened', 'not a verdict', 'on who you are']})],
  [('path', {'steps': ['New experience', 'Old assumption', 'Tested', 'Challenged', 'Updated'], 't': 'LET NEW EXPERIENCES CHALLENGE OLD ASSUMPTIONS'})],
  [('stage', {'m': 'step', 't': 'BEHAVE DIFFERENTLY, EVEN WHEN IT FEELS UNFAMILIAR'})],
  [H('eye', 'Not pretending weaknesses don’t exist', '', 'right', 'card')],
  [K(['NOT PERMANENT', 'FEATURES'], 'PERMANENT', 'box')],
  [('outgrow', {}), K(['YOU ARE ALLOWED', 'TO OUTGROW IT'], 'OUTGROW', 'stack')],
]
S['ch6'] = [
  [K(['ANOTHER', 'REASON'], 'REASON', 'left')],
  [('audience', {})],
  [('cards', {'h': 'They want to', 'items': [['Speak', 'without stumbling', 'people'], ['Succeed', 'without mistakes', 'target'], ['Arrive', 'already knowing', 'key']]})],
  [CMP(['Appearance of competence', '“look capable”', 'protects an image'], ['Vulnerability of learning', '“become capable”', 'builds ability'])],
  [K(['DEVELOPMENT RARELY', 'WORKS THAT WAY'], 'RARELY', 'center')],
  [('stage', {'m': 'step', 't': 'FIRST ATTEMPTS ARE OFTEN AWKWARD'}), ('mirror', {'labels': ['INEXPERIENCED', 'AWKWARD', 'MISTAKES'], 'm': 'doubt'})],
  [H('warning', 'Not a reason to stop', '', 'center')],
  [('path', {'steps': ['Awkward', 'Practise', 'Adjust', 'Improve', 'Capable'], 't': 'PART OF BECOMING CAPABLE'})],
  [('audience', {'m': 'release'})],
  [('row', {'h': 'You would be more willing to', 'items': [['eye', 'ASK'], ['target', 'ATTEMPT'], ['pen', 'EXPRESS'], ['shield', 'TAKE RESPONSIBILITY']]})],
  [H('lock', 'No need to protect your image', '', 'right', 'card')],
  [H('chart', 'Focus on actually improving', '', 'center')],
  [K(['NOT “NOBODY', 'WILL JUDGE ME”'], 'NOBODY', 'box')],
  [('fork', {'a': 'JUDGEMENT DECIDES', 'b': 'YOU ATTEMPT', 'pick': 1})],
]
S['ch7'] = [
  [CMP(['Positive statements', '“I am confident”', 'repeated words'], ['A new relationship', '“I act, then I trust”', 'with your behaviour'])],
  [K(['A DIFFERENT', 'RELATIONSHIP'], 'RELATIONSHIP', 'left')],
  [('journal', {'q': 'I’m just not that kind of person.'})],
  [('morph', {'a': 'I made a mistake', 'b': 'I always get it wrong', 'la': 'A TEMPORARY MISTAKE', 'lb': 'A PERMANENT IDENTITY'})],
  [K(['ACCURATE', 'OBSERVATIONS'], 'ACCURATE', 'box')],
  [RW('I can’t do this.', 'I haven’t developed this ability yet.')],
  [RW('I’m always inconsistent.', 'I struggle to follow through when I’m tired.')],
  [H('seed', 'Room for practical change', '', 'center')],
  [('steps', {'h': 'Make commitments that are', 'items': ['Small enough to complete', 'Meaningful enough to matter', 'Repeated until they’re natural']})],
  [('cards', {'h': 'For example', 'items': [['Practise', 'a skill', 'pen'], ['Speak', 'when you’d stay silent', 'people'], ['Complete', 'the postponed task', 'doc'], ['Decide', 'without reassurance', 'compass']]})],
  [H('heart', 'Examine it without attacking yourself', '', 'right', 'card')],
  [('steps', {'h': 'After a mistake, ask', 'items': ['What happened?', 'What can I learn?', 'What will I do differently?']})],
  [('cycle', {'m': 'pos', 'n': ['DIFFICULTY', 'RESPONSE', 'TRUST'], 's': ['It will come', 'You handle it', 'Confidence steadies'], 'spin': True})],
]
S['concl'] = [
  [K(['NOT SIMPLY', 'DISCOVERED'], 'DISCOVERED', 'left')],
  [('path', {'steps': ['Live', 'Choose', 'Act', 'Learn', 'Become'], 't': 'DEVELOPED THROUGH THE WAY YOU LIVE'})],
  [('fork', {'a': 'WITHDRAW', 'b': 'PARTICIPATE', 'pick': 1})],
  [('tally', {'n': 28, 'from': 10, 't': 'EVIDENCE YOU ARE MORE CAPABLE THAN YOU BELIEVED'})],
  [RW('I’m a failure.', 'That attempt failed. I learned from it.', 'FAILURE WITHOUT DEFINITION')],
  [H('calendar', 'Not overnight', '', 'center')],
  [K(['LIMITATIONS ARE NOT', 'DEFINITIONS'], 'DEFINITIONS', 'stack')],
  [('cycle', {'m': 'pos', 'n': ['BELIEFS', 'CHOICES', 'EXPERIENCES'], 's': ['What you hold', 'What you make', 'What you accumulate'], 'hl': 0}), ('cycle', {'m': 'pos', 'n': ['BELIEFS', 'CHOICES', 'EXPERIENCES'], 's': ['What you hold', 'What you make', 'What you accumulate'], 'spin': True})],
  [K(['A DIFFERENT', 'QUESTION'], 'QUESTION', 'center')],
  [K(['NOT “AM I CONFIDENT', 'ENOUGH TO BEGIN?”'], 'ENOUGH', 'box')],
  [('mirror', {'labels': ['PARTICIPATES', 'KEEPS PROMISES', 'LEARNS', 'FOLLOWS THROUGH'], 'm': 'trust', 't': 'WHAT ARE YOUR DECISIONS TEACHING YOU TO BECOME?'})],
  [('cycle', {'m': 'pos', 'n': ['ATTEMPT', 'AVOID', 'LEARN'], 's': ['What you try', 'What you skip', 'What you allow'], 'hl': 0, 't': 'YOU BECOME WHO YOU BELIEVE YOU ARE'})],
  [('tally', {'n': 28, 'from': 18, 't': 'CHANGE THE EVIDENCE · CHANGE THE POSSIBILITIES'})],
  [('bfinale', {})],
]
S['cta'] = [[('bcta', {})]]

# chapter-specific extra visuals, appended where a paragraph would otherwise hold one composition too long
POOL = {
  'intro': [H('people', 'The person you describe', 'is not always the person you believe', 'right', 'card'), H('lock', 'Conclusions that feel permanent', '', 'center'), ('selves', {'hl': 2}), K(['WHAT YOU', 'REPEATEDLY DO'], 'REPEATEDLY', 'left')],
  'ch1': [H('pen', 'A label, not a law', '', 'right', 'card'), H('lock', 'A conclusion, not a fact', '', 'center'), ('morph', {'a': 'That didn’t work', 'b': 'I can’t do anything', 'la': 'AN EXPERIENCE', 'lb': 'AN IDENTITY'}), K(['ONE MOMENT,', 'YEARS OF BEHAVIOUR'], 'YEARS', 'stack')],
  'ch2': [H('chart', 'Ability follows practice', '', 'right', 'card'), ('stage', {'m': 'avoid'}), H('gear', 'Competence is built', 'through attempts, mistakes and adjustments', 'center'), K(['THE OPPORTUNITIES', 'YOU PURSUE'], 'PURSUE', 'stack')],
  'ch3': [H('heart', 'Nerves are not a verdict', '', 'right', 'card'), ('audience', {}), ('both', {'a': 'Uncertain', 'b': 'Still act'}), K(['PRIVATE DOUBTS,', 'PUBLIC RESULTS'], 'PUBLIC', 'stack')],
  'ch4': [H('target', 'One promise, kept', '', 'center'), H('calendar', 'Day after day', 'the record grows', 'right', 'card'), ('path', {'steps': ['Promise', 'Follow through', 'Repeat', 'Raise the bar', 'Trust']}), K(['WORDS BECOME', 'EVIDENCE'], 'EVIDENCE', 'left')],
  'ch5': [('outgrow', {'words': ['THE OLD STORY', 'THE OLD HABITS', 'THE OLD FEARS']}), H('compass', 'A map, not a destination', 'your past informs, it does not decide', 'center'), K(['A PATTERN IS', 'NOT A PERSON'], 'PERSON', 'box'), ('stage', {'m': 'step'})],
  'ch6': [('audience', {'m': 'release'}), H('eye', 'Seen while learning', '', 'right', 'card'), K(['AWKWARD IS', 'PART OF IT'], 'PART', 'stack'), ('stage', {'m': 'step'})],
  'ch7': [H('pen', 'Choose accurate words', '', 'right', 'card'), K(['NOT YET'], 'YET', 'center'), ('path', {'steps': ['Notice', 'Rephrase', 'Commit', 'Complete', 'Trust']}), H('shield', 'Trust your response', 'not the absence of difficulty', 'center')],
  'concl': [H('seed', 'Something you develop', '', 'center'), K(['EVERY DECISION', 'TEACHES YOU'], 'TEACHES', 'left'), ('mirror', {'labels': ['CAPABLE', 'TRUSTWORTHY'], 'm': 'trust'}), H('compass', 'The possibilities you can see', '', 'right', 'card')],
}



def build():
    d = json.load(open('docs/belief/script.json'))
    meas = None
    if os.path.exists('docs/belief/para_durations.json'):
        meas = json.load(open('docs/belief/para_durations.json'))
    shots, paras = [], []
    t, idx = 0.6, 0
    for si, s in enumerate(d['sections']):
        specs = S[s['id']]
        assert len(specs) == len(s['paras']), (s['id'], len(specs), len(s['paras']))
        if si > 0:
            t += GAP_S - GAP_P
        for j, ptxt in enumerate(s['paras']):
            key = f"{s['id']}:{j}"
            w = len(ptxt.split())
            dur = meas[idx] if meas else w / WPM * 60
            idx += 1
            paras.append({'key': key, 'sec': s['id'], 'name': s['name'], 't0': round(t, 3), 't1': round(t + dur, 3), 'text': ptxt})
            spec = list(specs[j])
            want_n = max(len(spec), round((dur + GAP_P) / TARGET))
            if s['id'] in POOL and not (s['id'] == 'concl' and j == len(s['paras']) - 1):
                pool = POOL[s['id']]
                pi = (j * 3) % len(pool)
                while len(spec) < want_n:
                    cand = pool[pi % len(pool)]
                    pi += 1
                    if cand[0] != spec[-1][0]:
                        spec.append(cand)
            a = t if not shots else shots[-1]['t1']
            b = t + dur + GAP_P
            if s['id'] == 'intro' and j == 0:
                b += 4.2  # title card after the opening question
            if s['id'] == 'concl' and j == len(s['paras']) - 1:
                b += 2.8  # the final line holds before the CTA
            if s['id'] == 'cta':
                b = t + dur + 1.6
            n = len(spec)
            step = (b - a) / n
            for k_, (scene, prm) in enumerate(spec):
                shots.append({'t0': round(a + k_ * step, 3), 't1': round(a + (k_ + 1) * step, 3), 'scene': scene, 'p': prm, 'sec': s['id'], 'pk': key})
            t = b
            if s['id'] == 'intro' and j == 0:
                # split the last 4.2 s off as the title card
                last = shots[-1]
                cut = last['t1'] - 4.2
                last['t1'] = round(cut, 3)
                shots.append({'t0': round(cut, 3), 't1': round(cut + 4.2, 3), 'scene': 'btitle', 'p': {}, 'sec': 'intro'})
    # sync: pin text shots to the moment their words are spoken
    norm = lambda x: re.sub(r"[^a-z0-9' ]", ' ', x.lower().replace('’', "'")).split()
    def lab(sh):
        p_ = sh['p']; out = []
        for k_ in ('t', 'h', 'a', 'b'):
            if isinstance(p_.get(k_), str): out.append(p_[k_])
        if isinstance(p_.get('l'), list): out.append(' '.join(p_['l']))
        return ' '.join(out)
    for pr in paras:
        idxs = [i for i, sh in enumerate(shots) if sh.get('pk') == pr['key']]
        if len(idxs) < 2:
            continue
        A, B = shots[idxs[0]]['t0'], shots[idxs[-1]]['t1']
        pw = norm(pr['text'])
        rate = len(pw) / max(0.5, pr['t1'] - pr['t0'])
        starts = []
        for r, i in enumerate(idxs):
            want = [w for w in norm(lab(shots[i])) if len(w) > 2]
            tk = shots[i]['t0']
            if want and r > 0:
                best, bpos = 0, None
                for pos in range(len(pw)):
                    hits = sum(1 for w in want if w in pw[pos:pos + len(want) + 3])
                    if hits > best:
                        best, bpos = hits, pos
                if bpos is not None and best >= max(1, (len(want) + 1) // 2):
                    tk = pr['t0'] + bpos / rate - 0.3
            starts.append(tk)
        MIN = 2.0
        fixed = [A]
        for r in range(1, len(idxs)):
            lo = fixed[-1] + MIN
            hi = B - MIN * (len(idxs) - r)
            fixed.append(min(max(starts[r], lo), hi) if lo <= hi else (A + (B - A) * r / len(idxs)))
        for r, i in enumerate(idxs):
            shots[i]['t0'] = round(fixed[r], 3)
            shots[i]['t1'] = round(fixed[r + 1] if r + 1 < len(idxs) else B, 3)
    dur = shots[-1]['t1']
    TR = ['whipX', 'iris', 'zoom', 'whipY', 'wipe', 'slide', 'cut', 'match']
    prev = None
    for i, sh in enumerate(shots):
        h = (math.sin(i * 12.9898 + 7.3) * 43758.5453) % 1
        c = [x for x in TR if x != prev]
        tr = 'none' if i == 0 else c[int(h * len(c))]
        if sh['scene'] in ('btitle', 'bcta', 'bfinale'):
            tr = 'flash'
        if i > 0 and shots[i - 1]['sec'] != sh['sec']:
            tr = 'zoom' if prev != 'zoom' else 'whipX'
        sh['tr'] = tr
        prev = tr
    chapters = []
    for s in d['sections']:
        if s['id'] == 'cta':
            continue
        first = next(sh for sh in shots if sh['sec'] == s['id'] and sh['scene'] != 'btitle')
        if ' — ' in s['name']:
            num, name = s['name'].split(' — ')
        else:
            num, name = '', s['name']
        tt = first['t0'] if s['id'] != 'intro' else next(sh for sh in shots if sh['scene'] == 'btitle')['t1']
        chapters.append({'t': tt, 'num': num.upper(), 'name': name})
    json.dump({'fps': 120, 'w': 1920, 'h': 1080, 'duration': round(dur + 0.6, 3), 'title': d['title'], 'subtitle': d['subtitle'], 'shots': shots, 'paras': paras, 'chapters': chapters}, open('src/doc4/timeline.json', 'w'), indent=0, ensure_ascii=False)
    lens = [sh['t1'] - sh['t0'] for sh in shots]
    print(f'{len(shots)} shots · {dur:.1f} s ({dur / 60:.2f} min) · shot {min(lens):.2f}–{max(lens):.2f} s, mean {sum(lens) / len(lens):.2f}')
    print('long shots (>6 s):', [(round(l_, 1), sh['scene'], sh['sec']) for l_, sh in zip(lens, shots) if l_ > 6])


if __name__ == '__main__':
    build()
