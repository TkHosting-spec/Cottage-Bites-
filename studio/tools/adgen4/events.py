"""Action events for the three films (client, 1 Jan 2027: "if something is ringing, make it look and sound like it's actually
ringing... falling, running, talking... make the scenes feel alive"). One list per film, timed with the same anchors as the
visuals; written to src/<dir>/events.json (the film draws the matching effect) and read by tools/action_sfx.py (the sound).
Kinds: ring, phonering, tick (a run of ticks), thud, land, clink, glass, creak, doorshut, printer, typing, paper, scribble,
click, switch, chime, whoosh, rise, powerdown, pop, lock, drawer, talk, conveyor, stamp, clack, swell, scroll.
python3 tools/adgen4/events.py"""
import json, math, re
VO = 0.35
def loader(d):
    T = json.load(open(f'src/{d}/timeline_lines.json')); W = json.load(open(f'src/{d}/words.json'))
    LS = lambda l: T[l][0] + VO
    LE = lambda l: T[l][1] + VO
    norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
    def wd(l, s0, frac=0.5):
        s, _, nth = s0.partition('#'); alts = s.split('|')
        if nth and not nth.isdigit(): return LS(l) + (LE(l) - LS(l)) * frac  # as the film: Number('2|a') is NaN, so it falls back
        n = int(nth or 1)
        for w in W[l]:
            if norm(w[0]) in alts:
                n -= 1
                if n == 0: return max(w[1] + VO, LS(l))
        return LS(l) + (LE(l) - LS(l)) * frac
    return LS, LE, wd, len(T)
def E(t, k, i, x=0, y=0, d=0.0): return {'t': round(t, 3), 'k': k, 'i': i, 'x': x, 'y': y, 'd': round(d, 3)}

# ------------------------------------------------------------------ Morning Mastery (ad16mm)
LS, LE, wd, NL = loader('ad16mm')
A = dict(wake=wd(0, 'wake', 0.7), nothing=wd(1, 'nothing', 0.75), never=wd(2, 'never', 0.5), decided=wd(3, 'decided', 0.4), today=wd(3, 'today', 0.55),
         priority=wd(4, 'priority', 0.45) - 0.35, call=wd(4, 'call', 0.7) - 0.35, rushing=wd(5, 'rushing', 0.4) - 0.3, standard=wd(6, 'standard', 0.85),
         compound=wd(7, 'compound', 0.2), money=wd(7, 'money', 0.9), builds=wd(9, 'builds', 0.4), morning9=wd(9, 'morning', 0.85),
         called=wd(10, 'called', 0.7) - 0.2, mastery=wd(10, 'mastery', 0.9))
mm = [E(A['wake'] - 0.3, 'ring', 0, 0, -230, LE(0) + 0.3 - A['wake']), E(0.1, 'land', 0, 0, 0)]
mm += [E(LS(1) - 0.2 + k * 0.28 + 0.1, 'land', 1, (k - 2) * 190, 0) for k in range(5)]
mm += [E(LS(1) + 0.9, 'ring', 1, 0, -120, A['nothing'] - LS(1) - 0.9), E(A['nothing'] - 0.1, 'powerdown', 1)]
mm += [E(A['never'] - 0.35, 'whoosh', 2, 0, -200, 0.7), E(A['never'] + 0.35, 'chime', 2, 0, -160)]
mm += [E(A['decided'] - 0.2, 'scribble', 3, -60, -360, A['today'] + 0.8 - A['decided']), E(LS(3) - 0.3, 'land', 3, 0, 0)]
mm += [E(LS(4) - 0.2, 'scribble', 4, 0, -280, A['priority'] - LS(4)), E(A['priority'] + 0.3, 'click', 4, 0, -160), E(A['priority'] + 0.35, 'glow', 4, 0, -180),
       E(A['call'] + 0.2, 'phonering', 4, 0, -260, min(1.6, LE(4) - A['call']))]
mm += [E(LS(5) - 0.4, 'scroll', 5, 0, -250, 0.5), E(LS(5) + 0.35, 'powerdown', 5), E(A['rushing'] + 0.15, 'land', 5, 0, 0), E(A['rushing'] + 0.3, 'tick', 5, 0, -200, LE(5) + 0.6 - A['rushing'])]
mm += [E(LS(6) + 0.5, 'glass', 6, 0, -110), E(LS(6) + 0.5, 'land', 6, 0, 0), E(A['standard'] - 0.1, 'chime', 6, 0, -260), E(A['standard'], 'glow', 6, 0, -260)]
for k in range(5):
    for c in range([2, 3, 5, 8, 13][k]):
        mm.append(E(A['compound'] + k * 0.45 + 0.5 * (c + 1) / [2, 3, 5, 8, 13][k], 'clink', 7, (k - 2) * 150, -20 * c))
mm += [E(A['money'], 'chime', 7, 300, -200), E(LE(8) - 0.2, 'powerdown', 8)]
for k in range(5):
    t0 = A['builds'] - 0.3 + k * ((A['morning9'] - A['builds']) / 5)
    mm += [E(t0 + 0.1, 'land', 9, (k - 2) * 172, -90), E(t0 + 0.2, 'scribble', 9, (k - 2) * 172, -150, 0.35)]
mm += [E(LS(10) + 0.1 + j * 0.45, 'paper', 10, (j - 1) * 260, -300) for j in range(3)]
mm += [E(A['called'] + 0.1, 'land', 10, 0, 0), E(A['mastery'], 'chime', 10, 0, -300), E(A['mastery'], 'glow', 10, 0, -300), E(LS(11) + 0.75, 'land', 11, 250, -290)]
mm += [E(LS(12) + 0.15, 'click', 12, 0, -280)]
json.dump(mm, open('src/ad16mm/events.json', 'w'))

# ------------------------------------------------------------------ Ad 14 free call (ad14ny -> Ad14lux)
LS, LE, wd, NL = loader('ad14ny')
T = dict(frustrating=wd(0, 'list', 0.8), started=wd(1, 'start', 0.1), business=wd(1, 'business', 0.3), sent=wd(1, 'send', 0.4), application=wd(1, 'application', 0.6),
         had=wd(1, 'have', 0.7), pattern=wd(2, 'too', 0.9), one=wd(6, 'one#2', 0.3), three=wd(9, 'three', 0.3), ten=wd(6, 'free', 0.85), something=wd(10, 'something', 0.4))
B = dict(person=wd(3, 'person', 0.5) - 0.15, almost=wd(3, 'almost', 0.8), things=wd(3, 'things', 0.95), figure=LS(8) - 0.5, where=wd(8, 'back', 0.6),
         speech=wd(7, 'speech', 0.3), no2=wd(7, 'no#2', 0.5) - 0.1, advice=wd(7, 'advice', 0.9), find=LS(9) - 0.5, theres=wd(10, "there's", 0.2) - 0.1,
         help=wd(10, 'help', 0.6) - 0.1, open11=wd(11, 'stop', 0.6))
a14 = [E(0.1, 'land', 0, 0, 0), E(T['frustrating'] - 0.2, 'chime', 0, 135, -230), E(T['frustrating'], 'tick', 0, 135, -200, LE(0) - T['frustrating'] + 0.6)]
a14 += [E(T['started'] - 0.1, 'switch', 1, 0, -200), E(T['started'], 'glow', 1, 0, -220), E(T['sent'] - 0.2, 'whoosh', 1, 0, -300, 0.5), E(T['application'] + 0.1, 'land', 1, 0, -90),
        E(T['had'] - 0.1, 'typing', 1, 40, -330, LE(1) + 0.4 - T['had'])]
a14 += [E(LS(2) + 0.1 + k * 0.32 + 0.12, 'pop', 2, int((k - 2.5) * 125), -80) for k in range(6)] + [E(T['pattern'] - 0.2, 'whoosh', 2, 0, -80, 0.6), E(T['pattern'] + 0.2, 'clack', 2, 0, -80)]
a14 += [E(LS(3) + 0.2, 'chime', 3, 0, -260), E(B['person'] + 0.2, 'creak', 3, 0, -280, 0.8), E(B['things'], 'doorshut', 3, 0, 0)]
for k in range(1, 4): a14 += [E(LS(4) + (LE(4) - LS(4)) * k / 3 - 0.05, 'paper', 4, -70, -260), E(LS(4) + (LE(4) - LS(4)) * k / 3 + 0.1, 'land', 4, 230, 0)]
a14 += [E(LS(5) - 0.2, 'scribble', 5, 0, -290, 1.6), E(LE(5) - 0.2, 'rise', 5, 0, -290, 1.6), E(LE(5) + 0.9, 'glow', 5, 200, -400)]
a14 += [E(LS(6) - 0.2, 'drawer', 6, 0, 0, 0.9), E(T['ten'] - 0.15, 'chime', 6, 0, -640), E(T['ten'] - 0.1, 'glow', 6, 0, -640)]
a14 += [E(B['speech'] + 0.35, 'thud', 7, 0, 0), E(B['no2'] + 0.1, 'printer', 7, 0, -100, B['advice'] - B['no2']), E(B['advice'] + 0.1, 'powerdown', 7)]
for j in range(9):
    t0 = B['figure'] + 0.2 + j * ((B['where'] - B['figure'] - 0.4) / 9)
    a14.append(E(t0 + 0.4, 'click', 8, int((j % 3 - 1) * 110), -160 - 110 * (j // 3)))
a14 += [E(B['where'], 'chime', 8, 0, -300)]
a14 += [E(B['find'] + j * 0.15 + 0.25, 'pop', 9, (j - 1) * 200, -80) for j in range(3)] + [E(T['three'] - 0.1 + j * 0.28, 'click', 9, (j - 1) * 200, -120) for j in range(3)] + [E(T['three'] + j * 0.28, 'glow', 9, (j - 1) * 200, -140) for j in range(3)]
a14 += [E(T['something'] - 0.2, 'chime', 10, 0, -170), E(T['something'], 'glow', 10, 0, -170)] + [E(B['help'] + 0.1 + j * 0.22 + 0.32, 'land', 10, 150 + (j % 2) * 120, -(j // 2) * 62) for j in range(6)]
a14 += [E(B['open11'] - 0.3, 'creak', 11, 0, -280, 1.0), E(B['open11'], 'swell', 11, 0, -280, 1.2), E(B['open11'] + 0.3, 'glow', 11, 0, -300)]
a14 += [E(LS(12) + 0.15, 'click', 12, 0, -280)]
json.dump(a14, open('src/ad14ny/events.json', 'w'))

# ------------------------------------------------------------------ Design Your Life Like a System (system -> SystemLux)
LS, LE, wd, NL = loader('system')
T = dict(open=wd(0, 'open', 0.05), laptop=wd(0, 'laptop', 0.15), eight=wd(0, 'eight', 0.25), twenty=wd(0, 'twenty', 0.55), deciding=wd(0, 'deciding', 0.75),
         half=wd(1, 'half', 0.2), decided=wd(1, 'decided', 0.6), tomorrow=wd(1, 'tomorrow', 0.85), monday=wd(3, 'monday', 0.4), tuesday=wd(3, 'tuesday', 0.55),
         wednesday=wd(3, 'wednesday', 0.7), thursday=wd(3, 'thursday', 0.85), decision=wd(4, 'decision', 0.5), sunday=wd(4, 'sunday', 0.9), payday=wd(5, 'payday', 0.6),
         bag=wd(6, 'bag', 0.1), phone=wd(6, 'phone', 0.4), drawer=wd(6, 'drawer', 0.6), solving=wd(7, 'solving', 0.6), twice=wd(7, 'twice', 0.95))
src = open('src/system/SystemLux.tsx').read()
m = re.search(r"system: wd\((\d+), '(\w+)', ([\d.]+)\), less: wd\((\d+), '(\w+)', ([\d.]+)\)", src)
T['system'] = wd(int(m.group(1)), m.group(2), float(m.group(3))) if m else LS(8) + 3.5
T['less'] = wd(int(m.group(4)), m.group(5), float(m.group(6))) if m else LE(8) - 0.5
m2 = re.search(r"build: wd\((\d+), '(\w+)', ([\d.]+)\), easy: wd\((\d+), '(\w+)', ([\d.]+)\)", src)
T['build'] = wd(int(m2.group(1)), m2.group(2), float(m2.group(3))) if m2 else LS(9) + 3.2
T['easy'] = wd(int(m2.group(4)), m2.group(5), float(m2.group(6))) if m2 else LE(9) - 0.3
B = dict(spend=wd(0, 'spend', 0.4), how=wd(2, 'a#2|a', 0.2) - 0.15, so2=wd(2, 'so', 0.8) - 0.1, week=wd(3, 'monday', 0.4) - 0.35, building=wd(3, 'building', 0.2),
         debate=wd(4, 'debate', 0.2), the4=wd(4, 'the', 0.5) - 0.15, just7=wd(7, "you're#2", 0.5) - 0.15, whole=wd(7, 'whole', 0.3))
sy = [E(T['open'] - 0.3, 'creak', 0, 0, -150, 0.6), E(T['laptop'] + 0.35, 'chime', 0, 0, -200), E(B['spend'] - 0.2, 'conveyor', 0, 0, -720, T['deciding'] - B['spend'] + 1.0),
      E(T['twenty'] - 0.2, 'tick', 0, 0, 80, LE(0) - T['twenty'])]
sy += [E(T['half'] - 0.2, 'pop', 1, 0, 80), E(T['decided'] + 0.3, 'thud', 1, 0, -20), E(T['tomorrow'] - 0.4, 'pop', 1, 120, -560), E(T['tomorrow'] + 0.1, 'whoosh', 1, 300, -600, 0.9)]
sy += [E(B['how'] - 0.1, 'conveyor', 2, 0, -70, B['so2'] - B['how'] + 0.2)]
n = int((LE(2) + 0.6 - B['so2']) * 2.2)
sy += [E(B['so2'] + (k + 0.5) / 2.2, 'paper', 2, 0, -200) for k in range(n)]
sy += [E(B['building'] - 0.2, 'rise', 3, 0, -200, 1.2), E(B['building'] + 1.0, 'switch', 3, 0, -200)]
for d in ['monday', 'tuesday', 'wednesday', 'thursday']:
    j = ['monday', 'tuesday', 'wednesday', 'thursday'].index(d)
    sy += [E(T[d] - 0.05, 'click', 3, int((j - 1.5) * 240), -150), E(T[d], 'glow', 3, int((j - 1.5) * 240), -200)]
sy += [E(B['debate'] - 0.2, 'talk', 4, 0, -380, B['the4'] - B['debate']), E(B['the4'], 'pop', 4, 0, -380), E(T['decision'] - 0.1, 'switch', 4, -120, -260), E(T['decision'], 'glow', 4, -120, -300),
       E(T['sunday'] - 0.05, 'lock', 4, 170, -60)]
k = 0
while True:
    tt = T['payday'] + 0.19 * k + 0.55
    if tt > LE(5) + 1.0: break
    sy.append(E(tt, 'clink', 5, 0, -40)); k += 1
sy += [E(T['payday'] - 0.3, 'pop', 5, 0, 80)]
sy += [E(T['bag'] - 0.1, 'land', 6, -230, 0), E(T['phone'] - 0.4, 'drawer', 6, 270, -150, 0.45), E(T['drawer'] + 0.25, 'thud', 6, 280, -230), E(T['drawer'] + 0.35, 'drawer', 6, 270, -150, 0.45), E(T['drawer'] + 0.8, 'clack', 6, 270, -150)]
t = B['whole'] - 0.3
while t < B['just7'] - 0.1:
    ph = (t - LS(7)) * 9 / math.pi
    nx = LS(7) + math.ceil(ph) * math.pi / 9
    if nx >= B['just7'] - 0.1: break
    sy.append(E(nx, 'switch', 7, 0, -250)); t = nx + 0.01
kk = 0
while True:
    tt = T['solving'] - 0.4 + (kk + 0.345) / 1.4
    if tt > LE(7) + 1.5: break
    if tt > T['solving'] - 0.2: sy.append(E(tt, 'stamp', 7, 0, 0))
    kk += 1
sy += [E(T['twice'], 'glow', 7, 0, -60)]
tt = LS(8) + 0.6
while tt < T['system'] - 0.3:
    sy.append(E(tt, 'switch', 8, 0, -350)); tt += 0.16
sy += [E(T['system'] - 0.2, 'whoosh', 8, 0, -350, 0.8), E(T['less'] + 0.3, 'chime', 8, 0, -350), E(T['less'] + 0.3, 'glow', 8, 0, -350)]
t0 = T['build'] - 0.2
kk = 1
while True:
    tt = LS(9) + kk * math.pi / 3
    if tt > t0 - 0.3: break
    x = math.sin((tt - LS(9)) * 5 * 0.3) * 160
    sy.append(E(tt, 'land', 9, int(x), 0)); sy.append(E(tt, 'clack', 9, int(x), 0)); kk += 1
sy += [E(t0 + j * 0.22 + 0.32, 'clack', 9, -480 + j * 140, 0) for j in range(6)] + [E(T['easy'], 'chime', 9, 420, -110), E(T['easy'], 'glow', 9, 420, -110)]
json.dump(sy, open('src/system/events.json', 'w'))
print('events:', len(mm), len(a14), len(sy))
