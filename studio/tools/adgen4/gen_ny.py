"""The 2027 versions of the two ads (client, 1 Jan 2027: "as 2027 starts you need to make sure xyz happens... something
worth applying"; Ad 14 ends "Book now.").  Approved v5 engine: fixed stage, objects swap in place, a few moves right, a new
beat every ~2 s, no sparkle.  python3 tools/adgen4/gen_ny.py ad14ny|ad16ny"""
import re, sys
key = sys.argv[1]
def cut(s, a, b, new):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
def entries(path):
    sc = open(path).read()
    head, body = sc.split('const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [\n')
    body = body[:body.rindex('];')]
    ent = {int(m.group(1)): m.group(0).rstrip() + '\n' for m in re.finditer(r'  // (\d+): .*?(?=\n  // \d+: |\Z)', body, re.S)}
    head = head[:head.index('const B = {')]
    return head, ent
def re_i(e, a, b):
    return e.replace(f'const i = {a},', f'const i = {b},').replace(f'  // {a}:', f'  // {b}:', 1)
def wrap(s):
    o = "curX = XS[i]; curK = KS[i]; s(g, {...c, z: c.z - ZST[i]}, t, "
    assert s.count(o) == 2
    s = s.replace(o + "P);", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, P); g.globalAlpha = 1; }")
    return s.replace(o + "'R');", "curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, 'R'); g.globalAlpha = 1; }")
CAM = open('tools/adgen4/camera.ts').read()
NEVER = '1e9'

if key == 'ad14ny':
    s = open('src/ad14/Ad14.tsx').read()
    s = cut(s, '/* AD 14', 'import React', "/* AD 14 (2027): CONFIDENCE ACCELERATOR, $10 one-on-one call, ends \"Book now.\" The house stage: lit objects on one glossy\n * floor, banner stars; the camera holds one position while objects swap in place and moves right only a few times; a new\n * object beat every ~2 s; headlines written by the light; the house voice and score. Objects only. */\n")
    s = cut(s, 'const NL = 16;', '\nconst sm =', """const NL = 13;
const AT = LE(NL - 1) + 0.95;
export const AD14NY_SECONDS = AT + SHUT.end;
export const T = {
  frustrating: wd(0, 'list', 0.8), started: wd(1, 'start', 0.1), business: wd(1, 'business', 0.3), sent: wd(1, 'send', 0.4), application: wd(1, 'application', 0.6),
  had: wd(1, 'have', 0.7), conversation: wd(1, 'conversation', 0.95), pattern: wd(2, 'too', 0.9),
  sit: LS(6), one: wd(6, 'one#2', 0.3), three: wd(9, 'three', 0.3), ten: wd(6, 'ten', 0.8), something: wd(10, 'something', 0.4), building: wd(10, 'going', 0.95),
};""")
    s = cut(s, '/* the stages are laid out', 'const KT = KEYS', "const MOVE: ('S' | 'R')[] = ['S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'R', 'S'];\n" + CAM)
    head, e = entries('tools/adgen3/scenes14.ts')
    B = f"""const B = {{
  person: wd(3, 'person', 0.5) - 0.15, almost: wd(3, 'almost', 0.8), things: wd(3, 'things', 0.95),
  figure: LS(8) - 0.5, where: wd(8, 'back', 0.6), real: wd(8, 'why', 0.9),
  speech: wd(7, 'speech', 0.3), no2: wd(7, 'no#2', 0.5) - 0.1, advice: wd(7, 'advice', 0.9),
  challenge: {NEVER}, thinking: {NEVER}, find: LS(9) - 0.5,
  theres: wd(10, "there's", 0.2) - 0.1, help: wd(10, 'help', 0.6) - 0.1,
  none: wd(5, 'keeps', 0.6), follow: wd(5, 'stopping', 0.8),
  biz1: wd(1, 'send', 0.33) - 0.2, app1: wd(1, 'finally', 0.66) - 0.2, tens: wd(6, "it's", 0.6) - 0.15, open11: wd(11, 'stop', 0.6),
}};
"""
    new = """  // 1: start the business (the shop lights up) / send the application (an envelope drops into the tray) / finally have that conversation (typing dots on a phone)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), k1 = swapK(t, B.biz1), k2 = swapK(t, B.app1), fl = sm(t, T.started - 0.2, T.business + 0.2), dn = sm(t, T.sent - 0.2, T.application + 0.1), ty = sm(t, T.had - 0.2, T.had + 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k1, () => D.facade(g, XS[i], 0, 520, 420, L, 0, fl));
      if (k1 > 0.003) leave(g, k2, () => enter(g, XS[i], 0, k1, () => { M.tray(g, XS[i], 0, 360, L); M.envelope(g, XS[i], mix(-560, -90, dn), 280, L, 0); }));
      enter(g, XS[i], 0, k2, () => { D.phone(g, XS[i], 0, 250, 500, L); if (ty > 0.01) { g.save(); g.globalAlpha *= ty; M.bubble(g, XS[i] + 40, -330, 230, 90, L, 1, 0, 1, t, 0, 1); g.restore(); } });
    }); },
  // 6: book a one on one call with me (two chairs slide to face each other) / it's ten dollars (coins stack, then the price)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), cl = sm(t, LS(i) - 0.2, T.one + 0.3), k = swapK(t, B.tens), kp = pop(t, T.ten - 0.2), n = 1 + Math.floor(5 * sm(t, B.tens, T.ten)); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { O.chair(g, XS[i] - mix(300, 190, cl), 0, 0.85, L); g.save(); g.translate(XS[i] + mix(300, 190, cl), 0); g.scale(-1, 1); O.chair(g, 0, 0, 0.85, L); g.restore(); });
      enter(g, XS[i], 0, k, () => { D.stack(g, XS[i] - 160, 0, n, 70, 18, L, 0.3); if (kp > 0.01) D.pill(g, XS[i] + 110, -260, '$10', kp, 3.2 * kp, 44, true); });
    }); },
  // 11: make 2027 the year you stop almost (the door that only ever opened a crack swings wide, light pours out)
  (g, c, t, P) => { const i = 11, L = flick(t, LS(i) - 0.7), op = 0.3 + 0.7 * sm(t, B.open11 - 0.3, B.open11 + 0.7), gl = sm(t, B.open11, B.open11 + 0.9); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { if (gl > 0.01) halo(g, XS[i], -280, 380, 0.55 * gl * L, BLUE); R.door(g, XS[i], 0, 300, 560, L, op, op * 3); }); },
"""
    nw = {int(m.group(1)): m.group(0).rstrip() + '\n' for m in re.finditer(r'  // (\d+): .*?(?=\n  // \d+: |\Z)', new, re.S)}
    order = [e[0], nw[1], re_i(e[6], 6, 2), re_i(e[1], 1, 3), re_i(e[5], 5, 4), re_i(e[14], 14, 5), nw[6], re_i(e[10], 10, 7), re_i(e[9], 9, 8),
             re_i(e[11], 11, 9), re_i(e[13], 13, 10), nw[11], re_i(e[15], 15, 12).replace("'See details'", "'Book now'")]
    # the rocket lifts at the end of line 5 ("fix the part that keeps stopping you")
    s = cut(s, '/* ---------------------------------------------------------------- AD 14 scenes', 'const SCENES = SC.map',
            head.replace('AD 14 scenes', 'AD 14 (2027) scenes') + B + 'const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [\n' + ''.join(order) + '];\n')
    caps = """const CAPS: Cap[] = [
  {lines: [line(0, [["It's", "it's"], ['2027.', '2027|twentytwentyseven']])], accent: ['2027.'], out: LE(0) + 0.15, y: 240, Z: 116},
  {lines: [line(3, [['Always', 'always']]), line(3, [['almost.', 'almost']])], accent: ['almost.'], out: LE(3) + 0.15, y: 240, Z: 112},
  {lines: [line(6, [['One', 'one'], ['call.', 'call']]), line(6, [['$10.', 'ten']])], accent: ['$10.'], out: LE(6) + 0.15, y: 240, Z: 112},
  {lines: [line(11, [['Stop', 'stop']]), line(11, [['almost.', 'almost']])], accent: ['Stop'], out: LE(11) + 0.15, y: 240, Z: 116},
  {lines: [line(12, [['Book', 'book'], ['now.', 'now']])], accent: ['now.'], out: AT - 0.35, y: 240, Z: 116},
"""
    s = cut(s, 'const CAPS: Cap[] = [\n', '];\nconst FONT', caps)
    s = wrap(s).replace('export const Ad14:', 'export const Ad14ny:').replace('AD14_SECONDS', 'AD14NY_SECONDS').replace('id="ad14"', 'id="ad14ny"')
    open('src/ad14ny/Ad14ny.tsx', 'w').write(s); print('wrote src/ad14ny/Ad14ny.tsx')

if key == 'ad16ny':
    s = open('src/ad16/Ad16.tsx').read()   # the guide ad engine (cover loader, coverBook) built by gen16.py
    s = cut(s, 'const NL = 13;', '\nconst sm =', """const NL = 12;
const AT = LE(NL - 1) + 0.95;
export const AD16NY_SECONDS = AT + SHUT.end;
export const T = {
  tomorrow0: wd(2, "tomorrow's", 0.6), negotiating: wd(3, 'renegotiated', 0.5), alarm5: wd(4, 'alarm', 0.6),
  ideal: wd(5, 'ideal', 0.5), operate: wd(5, 'operate', 0.95), routine: wd(7, 'routine', 0.4), checklist: wd(7, 'checklist', 0.95),
  system: wd(8, 'morning', 0.3), life: wd(8, 'life', 0.6),
};""")
    s = cut(s, "const MOVE: ('S' | 'R')[] = [", '\n', "const MOVE: ('S' | 'R')[] = ['S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'R'];")
    head, e = entries('tools/adgen3/scenes15.ts')
    B = f"""const B = {{
  version0: wd(2, 'version', 0.7) - 0.1, feet: wd(3, 'feet', 0.7) - 0.15,
  or4: {NEVER}, badly: {NEVER}, change4: {NEVER},
  built5: LS(5) + 0.05, an5: wd(5, 'an', 0.4) - 0.2, no8: wd(7, 'no#2', 0.5) - 0.2,
  built9: wd(8, 'fits', 0.35) - 0.15, that9: wd(8, 'in', 0.6) - 0.1, start9: wd(8, 'single', 0.75), away9: wd(8, 'evening', 0.95),
  list0: wd(0, 'wake', 0.5) - 0.15, last1: wd(1, 'last', 0.4),
}};
const G6 = {{called: wd(6, 'called', 0.7) - 0.2, mastery: wd(6, 'mastery', 0.9)}};
const G10 = {{every: wd(9, 'after', 0.45) - 0.1, decided: wd(9, 'decided', 0.9)}};
"""
    gen16 = open('tools/adgen4/gen16.py').read()
    coverBook = gen16[gen16.index('/** the real Morning Mastery cover'):gen16.index('"""\nscenes =')]
    new01 = """  // 0: it's 2027 (the new year's card drops in) / and on your list: wake up earlier (the list card, the line on it)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05), yr = pop(t, LS(0) + 0.1), k = sm(t, B.list0 - 0.2, B.list0 + 0.4); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      if (yr > 0.01) D.pill(g, XS[i], -600 + 60 * k, '2027', yr, 2.6 * yr * (1 - 0.35 * k), 46, true);
      E.tornPage(g, XS[i], mix(-700, -260, k), 340, 'Wake up earlier', L, (1 - k) * 0.4 - 0.03, clamp(k * 2));
    }); },
  // 1: it said that last year too (the same card from 2026 slides out from under it, a little faded)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), u = sm(t, B.last1 - 0.3, B.last1 + 0.5); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      E.tornPage(g, XS[i] + mix(0, -200, u), -250 + 30 * u, 340, 'Wake up earlier', L * 0.55, -0.03 - 0.12 * u, 1);
      if (u > 0.01) D.pill(g, XS[i] - 200, -560, '2026', u, 2.2 * u, 38, false);
      E.tornPage(g, XS[i] + mix(0, 180, u), -260, 340, 'Wake up earlier', L, -0.03 + 0.08 * u, 1);
      D.pill(g, XS[i] + mix(0, 180, u), -600 + 60, '2027', 1, 1.7, 46, true);
    }); },
"""
    nw = {int(m.group(1)): m.group(0).rstrip() + '\n' for m in re.finditer(r'  // (\d+): .*?(?=\n  // \d+: |\Z)', new01 + open('tools/adgen4/scenes16_new.ts').read() + open('tools/adgen4/scenes16_new10.ts').read(), re.S)}
    order = [nw[0], nw[1], re_i(e[0], 0, 2), e[3], e[4], e[5], nw[6], re_i(e[8], 8, 7), re_i(e[9], 9, 8), re_i(nw[10], 10, 9), re_i(e[12], 12, 10), re_i(e[13], 13, 11)]
    start = s.index('/* ---------------------------------------------------------------- AD 16 scenes')
    s = s[:start] + head.replace('AD 15 scenes', 'AD 16 (2027) scenes') + B + coverBook + 'const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [\n' + ''.join(order) + '];\n' + s[s.index('const SCENES = SC.map', start):]
    caps = """const CAPS: Cap[] = [
  {lines: [line(0, [['Wake', 'wake'], ['up', 'up']]), line(0, [['earlier.', 'earlier']])], accent: ['earlier.'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(1, [['Last', 'last'], ['year', 'year']]), line(1, [['too.', 'too']])], accent: ['too.'], out: LE(1) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['An', 'an'], ['ideal', 'ideal'], ['version', 'version']]), line(5, [['of', 'of'], ['yourself.', 'yourself']])], accent: ['ideal'], out: LE(5) + 0.15, y: 240, Z: 100},
  {lines: [line(6, [['Morning', 'morning']]), line(6, [['Mastery.', 'mastery']])], accent: ['Mastery.'], out: LE(6) + 0.15, y: 240, Z: 116},
  {lines: [line(10, [['Start', 'start']]), line(10, [['tonight.', 'tonight']])], accent: ['tonight.'], out: LE(10) + 0.15, y: 240, Z: 116},
  {lines: [line(11, [['Click', 'click'], ['See', 'see']]), line(11, [['Details.', 'details']])], accent: ['Details.'], out: AT - 0.35, y: 240, Z: 112},
"""
    s = cut(s, 'const CAPS: Cap[] = [\n', '];\nconst FONT', caps)
    s = s.replace('export const Ad16:', 'export const Ad16ny:').replace('AD16_SECONDS', 'AD16NY_SECONDS').replace('id="ad16"', 'id="ad16ny"')
    open('src/ad16ny/Ad16ny.tsx', 'w').write(s); print('wrote src/ad16ny/Ad16ny.tsx')
