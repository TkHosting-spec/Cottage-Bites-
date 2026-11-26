"""Shot list for THE ARCHITECTURE OF SUCCESS — every paragraph of docs/daily-habits/script.json mapped to visuals.
Builds src/doc3/timeline.json (paragraph timing at a constant documentary pace; each on-screen text shot is pinned to the moment its words are spoken).
usage: python3 tools/doc3_shots.py
"""
import json
import math

WPM = 143
S = {}
K = lambda l, acc, v='center': ('kin', {'l': l, 'acc': acc, 'v': v})
H = lambda icon, t, s='', lay='left', bg=None: ('hero', {'icon': icon, 't': t, 's': s, 'lay': lay, **({'bg': bg} if bg else {})})
# ---------------------------------------------------------------- CH1 the invisible architecture
S['ch1:0'] = [('moments', {'v': 'bolt', 't': 'A MAJOR OPPORTUNITY'}), ('moments', {'v': 'split', 't': 'A LIFE-CHANGING DECISION'}), ('moments', {'v': 'door', 't': 'A SUDDEN BREAKTHROUGH'}), K(['EXTRAORDINARY', 'MOMENTS?'], 'EXTRAORDINARY')]
S['ch1:1'] = [('city', {'tod': 'dawn', 'cam': 'aerial'}), ('land', {'kind': 'path', 'v': 0}), ('archi', {'m': 'build'}), K(['ORDINARY BEHAVIOURS,', 'REPEATED'], 'REPEATED', 'left'), ('dots', {'t': 'REPEATED OVER LONG PERIODS'})]
S['ch1:2'] = [('scene', {'v': 'morning'}), ('scene', {'v': 'focus'}), ('wave', {'m': 'wave', 'x': 'WHEN MOTIVATION DISAPPEARS'}), ('scene', {'v': 'unseen'}), ('scene', {'v': 'promise'})]
S['ch1:3'] = [K(['RARELY EXTRAORDINARY', 'IN ISOLATION'], 'ISOLATION', 'box'), ('small', {'v': 'read', 'l': '15 MINUTES', 't': 'Reading', 's': 'won’t transform your intelligence'}), ('small', {'v': 'workout', 'l': 'ONE SESSION', 't': 'A workout', 's': 'won’t change your condition'}), ('small', {'v': 'afternoon', 'l': 'ONE AFTERNOON', 't': 'Productive', 's': 'won’t guarantee a career'}), H('calendar', 'One day at a time', 'too small to notice', 'right', 'card')]
S['ch1:4'] = [('practice', {'h': 'Repeated behaviours accumulate'}), ('row', {'h': 'What repetition can shape', 'items': [['target', 'ABILITIES'], ['key', 'OPPORTUNITIES'], ['eye', 'EXPECTATIONS']]}), ('land', {'kind': 'mountain', 'v': 0}), K(['YOUR DAILY LIFE IS', 'NOT SEPARATE FROM', 'YOUR FUTURE'], 'FUTURE', 'stack'), ('archi', {'m': 'blue'}), ('archi', {'m': 'done'})]
S['ch1:5'] = [K(['AN IMPORTANT', 'QUESTION'], 'QUESTION', 'left'), ('stairs', {}), K(['WHAT ARE YOUR HABITS', 'BUILDING?'], 'BUILDING?', 'center')]
# ---------------------------------------------------------------- CH2 habit formation
S['ch2:0'] = [('brain', {'v': 'wire'}), K(['A HABIT'], 'HABIT', 'center'), ('groove', {}), ('row', {'h': 'Increasingly automatic', 'items': [['gear', 'REPETITION'], ['house', 'CONSISTENT CONTEXT'], ['bolt', 'AUTOMATIC']]}), ('brain', {'v': 'roots'})]
S['ch2:1'] = [('phoneCue', {'v': 'wake', 't': 'YOU WAKE UP'}), ('phoneCue', {'v': 'wake', 't': 'YOU REACH FOR YOUR PHONE'}), H('eye', 'Not a conscious decision', 'it simply happens', 'right', 'card'), ('groove', {}), ('loop', {'hl': 0, 's': 'the same situation'}), K(['SAME SITUATION.', 'SAME RESPONSE.'], 'RESPONSE.', 'stack')]
S['ch2:2'] = [('brain', {'v': 'glow'}), ('fork', {'a': 'CUE', 'b': 'ACTION', 'pick': 1}), K(['FOUR CONNECTED', 'ELEMENTS'], 'FOUR', 'center')]
S['ch2:3'] = [('loop', {'hl': 0}), ('loop', {'hl': 1}), ('loop', {'hl': 2}), ('loop', {'hl': 3}), ('loop', {'spin': True})]
S['ch2:4'] = [('phoneCue', {'v': 'tired', 't': 'MENTALLY TIRED AFTER WORK'}), ('phoneCue', {'v': 'tired', 't': 'SCROLL · TEMPORARY RELIEF'}), ('loop', {'spin': True, 's': 'tired → scroll → relief'}), ('groove', {}), K(['INCREASINGLY', 'AUTOMATIC'], 'AUTOMATIC', 'left')]
S['ch2:5'] = [K(['NOT SIMPLY', 'WILLPOWER'], 'WILLPOWER', 'box'), ('cards', {'h': 'What else shapes a habit', 'items': [['Repetition', 'how often it happens', 'gear'], ['Context', 'where and when', 'house'], ['Cues', 'what prompts it', 'eye'], ['Consequences', 'what follows', 'target']]}), ('brain', {'v': 'rewire'})]
S['ch2:6'] = [('journal', {'q': 'I promise I’ll stop.'}), K(['MORE THAN', 'A PROMISE'], 'PROMISE', 'left'), ('steps', {'h': 'Understand the habit', 'items': ['What triggers it?', 'What makes it rewarding?', 'What helps it repeat?']}), ('loop', {'hl': 0, 's': 'start with the cue'}), H('target', 'Change the conditions', 'not just the intention', 'center', 'olive')]
# ---------------------------------------------------------------- CH3 motivation
S['ch3:0'] = [K(['DEPENDING ON', 'MOTIVATION'], 'MOTIVATION', 'center'), ('wave', {'m': 'wave'}), H('warning', 'One of the biggest mistakes', '', 'right', 'card')]
S['ch3:1'] = [('lives', {'v': 'exercise', 'l': 'WAITING', 't': 'Inspired to exercise', 's': ''}), ('lives', {'v': 'read', 'l': 'WAITING', 't': 'Productive to study', 's': ''}), ('lives', {'v': 'plan', 'l': 'WAITING', 't': 'Confident to begin', 's': ''}), ('curve', {'c': 'crash', 'h': 'When the feeling goes, so does the progress', 'x': ['', '']}), K(['THE FEELING', 'DISAPPEARS'], 'DISAPPEARS', 'left')]
S['ch3:2'] = [('row', {'h': 'Motivation is useful', 'items': [['bolt', 'HELPS YOU BEGIN'], ['heart', 'CREATES EXCITEMENT'], ['target', 'DIRECTS ATTENTION']]}), ('wave', {'m': 'wave'}), K(['IT NATURALLY', 'FLUCTUATES'], 'FLUCTUATES', 'stack')]
S['ch3:3'] = [('fluctuate', {}), ('fluctuate', {}), ('land', {'kind': 'storm'}), ('wave', {'m': 'wave', 'x': 'A ROUTINE BUILT ON FEELINGS'}), K(['FEELINGS BECOME', 'INCONVENIENT'], 'INCONVENIENT', 'box')]
S['ch3:4'] = [K(['SYSTEMS'], 'SYSTEMS', 'center'), ('wave', {'m': 'both'}), H('calendar', 'A clear action', 'that you follow regardless of mood', 'left', 'olive'), ('wave', {'m': 'system'})]
S['ch3:5'] = [H('clock', 'Decide when', 'exercise at 7:00, every weekday', 'right', 'card'), H('target', 'Choose what', 'the one task you’ll work on', 'left'), ('envEx', {'v': 'clothes', 'l': 'PREPARE', 't': 'The materials you need'}), ('decisions', {}), ('decisions', {})]
S['ch3:6'] = [K(['NOT ELIMINATING', 'MOTIVATION'], 'MOTIVATION', 'left'), ('wave', {'m': 'both', 'x': 'WHEN MOTIVATION IS ABSENT'}), ('archi', {'m': 'build'}), K(['A STRUCTURE THAT', 'KEEPS PROGRESS MOVING'], 'STRUCTURE', 'stack')]
# ---------------------------------------------------------------- CH4 small repeated actions
S['ch4:0'] = [K(['SMALL ACTIONS,', 'UNDERESTIMATED'], 'UNDERESTIMATED', 'center'), ('curve', {'c': 'flat', 'h': 'Ordinary progress feels disappointing', 'x': ['', '']}), ('compare', {'a': ['Dramatic transformation', '“I want it now”', 'rarely lasts'], 'b': ['Accumulated improvement', '“a little, often”', 'builds over time']}), ('practice', {'h': 'Accumulated improvements'}), ('snowball', {})]
S['ch4:1'] = [('lives', {'v': 'skill', 'l': 'SESSION 1', 't': 'Learning a skill', 's': 'very little visible progress'}), ('practice', {'h': 'Repeated practice'}), ('steps', {'h': 'What repetition allows', 'items': ['Identify mistakes', 'Strengthen technique', 'Become more capable']}), ('lives', {'v': 'skill', 'l': 'SESSION 40', 't': 'More capable', 's': 'the same keys, a different player'})]
S['ch4:2'] = [('row', {'h': 'The same principle applies', 'items': [['book', 'READING'], ['heart', 'EXERCISE'], ['people', 'COMMUNICATION'], ['shield', 'FINANCES'], ['case', 'CAREER']]}), ('lives', {'v': 'read', 'l': 'READING', 't': 'Page after page', 's': ''})]
S['ch4:3'] = [('chain', {}), ('chain', {}), ('practice', {'h': 'Improvement changes what you can do'}), K(['CAPABILITY'], 'CAPABILITY', 'center')]
S['ch4:4'] = [K(['CONSISTENCY', 'MATTERS'], 'CONSISTENCY', 'left'), ('dots', {'t': 'NOT EXTRAORDINARY · FREQUENT'}), H('calendar', 'Frequently enough', 'for progress to accumulate', 'right', 'olive'), ('dots', {'t': 'IMPORTANT BEHAVIOURS, OFTEN'})]
S['ch4:5'] = [K(['CONSISTENCY ≠', 'PERFECTION'], 'PERFECTION', 'box'), ('dots', {'miss': True, 't': 'A FEW MISSES · STILL A YEAR OF PROGRESS'}), ('small', {'v': 'workout', 'l': 'MISSED ONE', 't': 'Not destroyed', 's': 'one workout is one workout'}), ('small', {'v': 'afternoon', 'l': 'ONE BAD AFTERNOON', 't': 'Not a failure', 's': 'the routine is still there'})]
S['ch4:6'] = [('streak', {'m': 'abandon'}), ('streak', {'m': 'return'}), K(['SMALL ACTIONS', 'ARE REPEATABLE'], 'REPEATABLE', 'stack'), ('chain', {}), ('practice', {'h': 'More chances to improve'})]
# ---------------------------------------------------------------- CH5 environment
S['ch5:0'] = [('workspace', {'m': 'cluttered'}), ('notifOff', {}), ('workspace', {'m': 'cluttered'}), ('friction', {'m': 'hard', 't': 'Several distractions within reach', 'icon': 'laptop'}), K(['TRY TO', 'CONCENTRATE'], 'CONCENTRATE', 'left')]
S['ch5:1'] = [('workspace', {'m': 'prepared'}), ('envEx', {'v': 'distance', 'l': 'PHONE AWAY', 't': 'Out of reach'}), ('workspace', {'m': 'prepared'}), H('target', 'The next task', 'already defined', 'right', 'olive')]
S['ch5:2'] = [K(['THE CONDITIONS', 'CHANGED'], 'CONDITIONS', 'center'), ('friction', {'m': 'easy', 'icon': 'laptop'}), K(['ENVIRONMENTAL', 'DESIGN'], 'DESIGN', 'stack'), ('supportCompete', {}), ('fork', {'a': 'HARDER TO AVOID', 'b': 'EASIER TO BEGIN', 'pick': 1})]
S['ch5:3'] = [('envEx', {'v': 'book', 'l': 'TO READ MORE', 't': 'Keep it visible'}), ('friction', {'m': 'easy', 'icon': 'book', 't': 'Visible and accessible'}), ('envEx', {'v': 'clothes', 'l': 'TO EXERCISE IN THE MORNING', 't': 'Prepare your clothing'}), ('envEx', {'v': 'distance', 'l': 'TO USE YOUR PHONE LESS', 't': 'Create physical distance'}), ('workspace', {'m': 'prepared'})]
S['ch5:4'] = [K(['NOT EVERYTHING SHOULD', 'DEPEND ON RESISTING'], 'RESISTING', 'left'), ('compare', {'a': ['Willpower', '“just resist it”', 'a battle every day'], 'b': ['Design', '“make it easy”', 'the choice is already made']}), ('friction', {'m': 'easy', 'icon': 'heart', 't': 'Easier to perform'})]
S['ch5:5'] = [K(['IN REVERSE'], 'REVERSE', 'center'), ('friction', {'m': 'hard', 'icon': 'phone', 't': 'Make unwanted behaviours inconvenient'}), ('notifOff', {}), ('notifOff', {}), ('steps', {'h': 'Add friction', 'items': ['Remove unnecessary distractions', 'Disable interrupting notifications', 'Set boundaries around time-sinks']})]
S['ch5:6'] = [('supportCompete', {}), ('room', {'kind': 'study', 't': 'YOUR SURROUNDINGS ARE ALWAYS SUGGESTING SOMETHING'}), K(['SUPPORT OR', 'COMPETE?'], 'SUPPORT', 'stack'), ('supportCompete', {})]
# ---------------------------------------------------------------- CH6 routines
S['ch6:0'] = [K(['A ROUTINE'], 'ROUTINE', 'center'), ('routine', {'kind': 'morning'}), H('gear', 'Structure', 'fewer decisions about what comes next', 'right', 'card')]
S['ch6:1'] = [K(['IT DOESN’T NEED TO', 'BE COMPLICATED'], 'COMPLICATED', 'left'), ('rhythm', {'m': 'burn'}), ('curve', {'c': 'crash', 'h': 'Overly ambitious routines are hard to keep', 'x': ['WEEK 1', 'WEEK 3']})]
S['ch6:2'] = [('routine', {'kind': 'overload'}), ('routine', {'kind': 'overload'}), ('time', {'kind': 'dial', 't': 'Only so many hours in a day'}), K(['IT SOUNDS', 'IMPRESSIVE'], 'IMPRESSIVE', 'box')]
S['ch6:3'] = [('friction', {'m': 'hard', 't': 'Disconnected from real life', 'icon': 'calendar'}), ('curve', {'c': 'erode', 'h': 'Unnecessarily difficult to maintain', 'warn': True, 'x': ['', '']})]
S['ch6:4'] = [K(['START WITH WHAT', 'MATTERS MOST'], 'MATTERS', 'left'), ('cards', {'h': 'Build it around your priorities', 'items': [['Identify', 'what supports your priorities', 'target'], ['Place', 'give it a realistic slot', 'calendar'], ['Start', 'a clear starting point', 'bolt']]}), ('time', {'kind': 'calendar'}), H('bolt', 'A clear starting point', 'the first, obvious step', 'right', 'olive')]
S['ch6:5'] = [('scene', {'v': 'morning'}), ('routine', {'kind': 'morning'}), ('routine', {'kind': 'morning'})]
S['ch6:6'] = [('routine', {'kind': 'evening'}), ('routine', {'kind': 'evening'})]
S['ch6:7'] = [K(['NOT SOMEONE', 'ELSE’S SCHEDULE'], 'SOMEONE', 'center'), ('compare', {'a': ['A copied schedule', '“what they do”', 'built for another life'], 'b': ['Your structure', '“what I need”', 'fits your responsibilities']}), ('row', {'h': 'A routine that survives ordinary life', 'items': [['gear', 'REPEATABLE'], ['shield', 'PRACTICAL'], ['leaf', 'FLEXIBLE']]}), ('tracker', {})]
# ---------------------------------------------------------------- CH7 discipline & recovery
S['ch7:0'] = [K(['RESISTANCE'], 'RESISTANCE', 'center'), ('resistance', {}), ('resistance', {}), ('land', {'kind': 'storm'})]
S['ch7:1'] = [K(['DISCIPLINE'], 'DISCIPLINE', 'left'), ('compare', {'a': ['Motivation', '“I feel like it”', 'comes and goes'], 'b': ['Discipline', '“it matters to me”', 'acting on priorities']}), ('fork', {'a': 'WHAT I FEEL LIKE', 'b': 'WHAT MATTERS', 'pick': 1}), ('scene', {'v': 'unseen'})]
S['ch7:2'] = [K(['DISCIPLINE NEEDS', 'JUDGEMENT'], 'JUDGEMENT', 'box'), ('judge', {}), ('judge', {})]
S['ch7:3'] = [('rhythm', {}), ('rhythm', {'m': 'burn'}), ('rhythm', {}), K(['CONSISTENCY WITHOUT', 'PERFECTION'], 'CONSISTENCY', 'stack')]
S['ch7:4'] = [('streak', {'m': 'abandon'}), K(['YOUR RESPONSE', 'MATTERS'], 'RESPONSE', 'left'), ('streak', {'m': 'return'}), ('dots', {'miss': True, 't': 'RETURN AT THE NEXT OPPORTUNITY'})]
S['ch7:5'] = [H('heart', 'Not guilt', 'don’t spend your energy there', 'right', 'card'), ('recover', {}), ('recover', {})]
S['ch7:6'] = [K(['THINGS WILL', 'GO WRONG'], 'WRONG', 'center'), ('curve', {'c': 'crash', 'h': 'Setbacks happen', 'x': ['', '']}), ('streak', {'m': 'return'}), K(['RECOVER.', 'CONTINUE.'], 'CONTINUE.', 'stack')]
# ---------------------------------------------------------------- CH8 compound effect
S['ch8:0'] = [('seasons', {}), ('years', {'y0': 2026, 'y1': 2031})]
S['ch8:1'] = [('lives', {'v': 'skill', 'l': 'PRACTICE', 't': 'More experienced', 's': 'a skill, practised regularly'}), ('practice', {'h': 'Experience accumulates'}), ('lives', {'v': 'read', 'l': 'STUDY', 't': 'Deeper understanding', 's': 'reading, consistently'})]
S['ch8:2'] = [('lives', {'v': 'exercise', 'l': 'MOVEMENT', 't': 'Room to adapt', 's': 'exercise, regularly'}), ('stairs', {}), ('lives', {'v': 'plan', 'l': 'ATTENTION', 't': 'Meaningful progress', 's': 'planned work, protected focus'})]
S['ch8:3'] = [('factors', {}), ('factors', {}), K(['NOT A GUARANTEE'], 'GUARANTEE', 'left'), ('bars', {'h': 'More opportunities for improvement', 'vals': [1, 2, 3, 5, 8], 'labs': ['RARELY', '', '', '', 'REPEATEDLY'], 'hi': [4], 'note': 'ILLUSTRATIVE'}), ('practice', {'h': 'More attempts, more chances'})]
S['ch8:4'] = [('contribution', {}), ('contribution', {}), ('twoVersions', {'m': 'day'}), ('direction', {}), ('direction', {})]
S['ch8:5'] = [K(['THE COMPOUND EFFECT', 'OF ORDINARY DAYS'], 'ORDINARY', 'center'), ('archi', {'m': 'build'}), ('twoVersions', {'m': 'year'}), ('curve', {'c': 'accel', 'h': 'Gradual, then visible', 'x': ['TODAY', 'YEARS']}), ('twoVersions', {'m': 'decade'}), ('land', {'kind': 'sunrise', 'v': 1})]
# ---------------------------------------------------------------- CH9 identity
S['ch9:0'] = [K(['ONE FINAL', 'IDEA'], 'FINAL', 'center'), ('archi', {'m': 'done'}), K(['HOW YOU', 'SEE YOURSELF'], 'YOURSELF', 'left')]
S['ch9:1'] = [('evidence', {'a': 'Followed through', 'l': 'I CAN ACT CONSISTENTLY'}), ('lives', {'v': 'skill', 'l': 'DIFFICULT SKILL', 't': 'I can improve', 's': ''}), ('evidence', {'a': 'Practised', 'l': 'I CAN IMPROVE'}), ('streak', {'m': 'return'}), ('evidence', {'a': 'Came back', 'l': 'I AM RESILIENT'})]
S['ch9:2'] = [('brain', {'v': 'rewire'}), K(['IDENTITY'], 'IDENTITY', 'center'), ('compare', {'a': ['Telling yourself', '“I want to be disciplined”', 'a wish'], 'b': ['Collecting evidence', '“I acted with discipline”', 'an experience']}), ('evidence', {'a': 'Disciplined', 'l': 'EXPERIENCES OF DISCIPLINE'})]
S['ch9:3'] = [('routine', {'kind': 'morning'}), ('fork', {'a': 'WAITING FOR ANOTHER FUTURE', 'b': 'DECIDING TODAY', 'pick': 1}), ('land', {'kind': 'path', 'v': 1}), K(['THE LIFE YOU', 'HAVE TODAY'], 'TODAY', 'stack')]
S['ch9:4'] = [K(['NOT OVERNIGHT'], 'OVERNIGHT', 'left'), ('cards', {'h': 'Choose a few behaviours', 'items': [['Genuinely matter', 'not everything at once', 'target'], ['Specific', 'clear enough to act on', 'pen'], ['A place in your day', 'a time and a trigger', 'calendar']]}), ('routine', {'kind': 'evening'})]
S['ch9:5'] = [('workspace', {'m': 'prepared'}), H('leaf', 'Start manageable', 'small enough to repeat', 'right', 'olive'), ('tracker', {}), ('streak', {'m': 'return'})]
S['ch9:6'] = [K(['NOT ONE', 'PERFECT DAY'], 'PERFECT', 'center'), ('dots', {'t': 'ORDINARY DECISIONS · REPEATED WITH INTENTION'})]
S['ch9:7'] = [('scene', {'v': 'morning'}), ('routine', {'kind': 'morning'}), ('archi', {'m': 'build'}), ('archi', {'m': 'done'})]
S['ch9:8'] = [('land', {'kind': 'mountain', 'v': 2}), ('stairs', {}), K(['WHAT YOU REPEATEDLY', 'PRACTISE TODAY'], 'TODAY', 'stack')]
S['ch9:9'] = [K(['NOT A SINGLE', 'MOMENT'], 'MOMENT', 'left'), ('land', {'kind': 'mountain', 'v': 1}), ('finale', {})]
S['cta:0'] = [('tracker', {}), ('stairs', {}), ('cta', {})]


def build():
    d = json.load(open('docs/daily-habits/script.json'))
    t = 0.8
    paras, shots = [], []
    for s in d['sections']:
        if s['id'] == 'cta':
            t += 1.2
            shots[-1]['t1'] = round(shots[-1]['t1'] + 1.2, 3)
        for j, ptxt in enumerate(s['paras']):
            key = f"{s['id']}:{j}"
            w = len(ptxt.split())
            dur = w / WPM * 60
            paras.append({'key': key, 'sec': s['id'], 'name': s['name'], 't0': round(t, 3), 't1': round(t + dur, 3), 'text': ptxt})
            spec = S[key]
            n = len(spec)
            a = t if not shots else shots[-1]['t1']
            gap = 0.22
            b = t + dur + gap
            if j == len(s['paras']) - 1:
                b += 0.35
            if s['id'] == 'ch1' and j == 0:
                b += 3.4  # title card follows the cold open
            if s['id'] == 'ch9' and j == len(s['paras']) - 1:
                b += 2.6  # finale holds a beat before the CTA
            if s['id'] == 'cta':
                b = t + dur + 1.4
            step = (b - a) / n
            for k_, (scene, prm) in enumerate(spec):
                shots.append({'t0': round(a + k_ * step, 3), 't1': round(a + (k_ + 1) * step, 3), 'scene': scene, 'p': prm, 'sec': s['id'], 'pk': key})
            t = b
    # title card: replaces the time added after the cold open
    p0 = paras[0]
    first = [i for i, sh in enumerate(shots) if sh['t0'] < p0['t1'] + 3.75]
    seg = [i for i in first if shots[i]['sec'] == 'ch1' and shots[i]['t0'] < p0['t1'] + 3.75]
    ttl0 = p0['t1'] + 0.35
    a = shots[seg[0]]['t0']
    step = (ttl0 - a) / len(seg)
    for k_, i in enumerate(seg):
        shots[i]['t0'] = round(a + k_ * step, 3)
        shots[i]['t1'] = round(a + (k_ + 1) * step, 3)
    nxt = shots[seg[-1] + 1]['t0']
    shots.insert(seg[-1] + 1, {'t0': round(ttl0, 3), 't1': round(nxt, 3), 'scene': 'title', 'p': {}, 'sec': 'ch1'})

    # ---- sync pass: pin every on-screen text shot to the moment its words are spoken (constant WPM within each paragraph)
    import re
    norm = lambda x: re.sub(r"[^a-z0-9' ]", ' ', x.lower().replace('’', "'")).split()
    def lab(sh):
        p_ = sh['p']; out = []
        for k_ in ('t', 'h'):
            if isinstance(p_.get(k_), str): out.append(p_[k_])
        if isinstance(p_.get('l'), list): out.append(' '.join(p_['l']))
        return ' '.join(out)
    for pr in paras:
        idx = [i for i, sh in enumerate(shots) if sh.get('pk') == pr['key']]
        if len(idx) < 2:
            continue
        A, B = shots[idx[0]]['t0'], shots[idx[-1]]['t1']
        pw = norm(pr['text'])
        keyed = []
        for j, i in enumerate(idx):
            sh = shots[i]
            want = [w for w in norm(lab(sh)) if len(w) > 2]
            tkey = sh['t0']
            if want:
                best, bpos = 0, None
                for pos in range(len(pw)):
                    win = pw[pos:pos + len(want) + 3]
                    hits = sum(1 for w in want if w in win)
                    if hits > best:
                        best, bpos = hits, pos
                if bpos is not None and best >= max(1, (len(want) + 1) // 2):
                    tkey = pr['t0'] + bpos * 60 / WPM - 0.3
                    sh['sync'] = round(tkey, 3)
            keyed.append((tkey, j, sh))
        keyed.sort(key=lambda z: (z[0], z[1]))
        n = len(keyed)
        MIN = 0.7
        starts = []
        for r, (tk, j, sh) in enumerate(keyed):
            lo = A if r == 0 else starts[-1] + MIN
            hi = B - MIN * (n - r)
            starts.append(min(max(tk if r else A, lo), hi))
        block = [z[2] for z in keyed]
        for r, sh in enumerate(block):
            sh['t0'] = round(starts[r], 3)
            sh['t1'] = round(starts[r + 1] if r + 1 < n else B, 3)
        for r, i in enumerate(sorted(idx)):
            shots[i] = block[r]
    dur = shots[-1]['t1']
    TR = ['whipX', 'iris', 'zoom', 'whipY', 'wipe', 'flash', 'slide', 'cut', 'cut', 'match']
    prev = None
    for i, sh in enumerate(shots):
        h = (math.sin(i * 12.9898 + 7.3) * 43758.5453) % 1
        c = [x for x in TR if x != prev]
        tr = c[int(h * len(c))]
        if i == 0:
            tr = 'none'
        if sh['scene'] in ('title', 'cta', 'finale'):
            tr = 'flash'
        if i > 0 and shots[i - 1]['sec'] != sh['sec']:
            tr = 'zoom' if prev != 'zoom' else 'whipX'
        sh['tr'] = tr
        prev = tr
    chapters = []
    for s in d['sections']:
        if s['id'] == 'cta':
            continue
        first = next(sh for sh in shots if sh['sec'] == s['id'] and sh['scene'] != 'title')
        num, name = s['name'].split(' — ')
        tt = first['t0'] if s['id'] != 'ch1' else next(sh for sh in shots if sh['scene'] == 'title')['t1']
        chapters.append({'t': tt, 'num': num.replace('Chapter ', 'CHAPTER '), 'name': name})
    json.dump({'fps': 120, 'w': 1920, 'h': 1080, 'duration': round(dur, 3), 'title': d['title'], 'subtitle': d['subtitle'], 'shots': shots, 'paras': paras, 'chapters': chapters}, open('src/doc3/timeline.json', 'w'), indent=0)
    lens = [sh['t1'] - sh['t0'] for sh in shots]
    print(f'{len(shots)} shots · {dur:.1f} s ({dur / 60:.2f} min) · shot {min(lens):.2f}–{max(lens):.2f} s, mean {sum(lens) / len(lens):.2f}')
    long = [(round(sh['t1'] - sh['t0'], 2), sh['scene'], sh['sec']) for sh in shots if sh['t1'] - sh['t0'] > 4.2]
    print('long shots:', long)


if __name__ == '__main__':
    build()
