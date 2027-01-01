"""AD 16 MM: Morning Mastery as a premium millionaire-lifestyle film (client, 1 Jan 2027). House motion style (fixed stage,
objects swap in place, a few moves right, a new beat every ~2 s), the penthouse skyline behind the stage with the sun coming
up across the film, elegant props (watch under glass, ledger chart, coin stacks, tent cards, the real cover).
python3 tools/adgen4/gen_mm.py"""
import re, sys
sys.path.insert(0, 'tools/adgen4')
def cut(s, a, b, new):
    i = s.index(a); j = s.index(b, i); return s[:i] + new + s[j:]
s = open('src/ad16/Ad16.tsx').read()   # the guide-ad engine: 13 lines, cover loader
s = cut(s, '/* AD 16', 'import React', "/* AD 16 MM: MORNING MASTERY, the millionaire standard. A premium lifestyle film in the house motion style: lit objects on one\n * glossy floor before a penthouse glass wall over the city, the sun rising across the film; the camera holds one position while\n * objects swap in place and moves right only a few times; headlines written by the light; the real cover as the reveal. */\n")
s = cut(s, 'const NL = 13;', '\nconst sm =', """const NL = 13;
const AT = LE(NL - 1) + 0.95;
export const AD16MM_SECONDS = AT + SHUT.end;
export const T = {early: wd(0, 'early', 0.9)};""")
src15 = open('tools/adgen3/scenes15.ts').read()
head = src15[:src15.index('const B = {')]
gen16 = open('tools/adgen4/gen16.py').read()
coverBook = gen16[gen16.index('/** the real Morning Mastery cover'):gen16.index('"""\nscenes =')]
A = """const A = {
  wake: wd(0, 'wake', 0.7), five: wd(1, 'five', 0.4), nothing: wd(1, 'nothing', 0.75), never: wd(2, 'never', 0.5),
  decided: wd(3, 'decided', 0.4), today: wd(3, 'today', 0.55), city: wd(3, "city's", 0.8),
  numbers: wd(4, 'numbers', 0.2), priority: wd(4, 'priority', 0.45) - 0.35, call: wd(4, 'call', 0.7) - 0.35,
  rushing: wd(5, 'rushing', 0.4) - 0.3, asking: wd(5, 'asking', 0.6), standard: wd(6, 'standard', 0.85),
  compound: wd(7, 'compound', 0.2), money: wd(7, 'money', 0.9), clock: LE(8) + 0.05,
  builds: wd(9, 'builds', 0.4), morning9: wd(9, 'morning', 0.85),
};
const G6 = {called: wd(10, 'called', 0.7) - 0.2, mastery: wd(10, 'mastery', 0.9)};
"""
SC = r"""
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: everyone thinks rich people just wake up early (a 5:00 alarm on a plinth, ringing)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05), rg = env(t, A.wake - 0.3, LE(0) + 0.3, 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 380, 120, L); E.alarm(g, XS[i], -120, 1.35, '5:00', L, rg, rg, t); }); },
  // 1: plenty of people up at five (a row of 5:00 alarms) / with nothing to show for it (they all go dim)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), dm = 1 - 0.55 * sm(t, A.nothing - 0.2, A.nothing + 0.5); light(g, c, t, P, i, L * dm, 440);
    onZ(g, c, P, 140, () => { for (let k = 0; k < 5; k++) { const a = pop(t, LS(i) - 0.2 + k * 0.28); enter(g, XS[i] + (k - 2) * 190, 0, a, () => E.alarm(g, XS[i] + (k - 2) * 190, 0, 0.78, '5:00', L * dm, 0.4 * (1 - sm(t, A.nothing - 0.2, A.nothing + 0.3)), 0, t + k)); } }); },
  // 2: early was never the point (the alarm slides away; the plinth stands empty in the light)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), k = swapK(t, A.never, 0.7); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 380, 120, L); leave(g, k, () => E.alarm(g, XS[i], -120, 1.35, '5:00', L), 160); if (k > 0.01) halo(g, XS[i], -160, 260, 0.35 * k * L, BLUE); }); },
  // 3: someone who's already decided what today is for (at a desk, the card writes itself) / before the city's even awake
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), ink = sm(t, A.decided - 0.2, A.today + 0.6), gl = pulse(t, A.today + 0.6, 0.6); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => { R.desk(g, XS[i], 0, 620, L); O.tentCard(g, XS[i] - 60, -290, 230, 150, L, ink, gl); R.mug(g, XS[i] + 170, -290, 0.9, L, t, 1); }); },
  // 4: one look at the numbers (a ledger chart draws) / one priority (a single tile lights) / one call that moves the year forward (a phone, the call glowing)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), k1 = swapK(t, A.priority), k2 = swapK(t, A.call), on = sm(t, A.priority + 0.2, A.priority + 0.6), cg = sm(t, A.call + 0.2, A.call + 0.7); light(g, c, t, P, i, L, 440);
    onZ(g, c, P, 140, () => {
      leave(g, k1, () => Pl.chartCard(g, XS[i], -280, 600, 400, sm(t, LS(i) - 0.2, A.priority), L, t));
      if (k1 > 0.003) leave(g, k2, () => enter(g, XS[i], -120, k1, () => O.tile(g, XS[i], -120 - 40 * on, 1.5, 1 - on, L, on, on)));
      enter(g, XS[i], 0, k2, () => { if (cg > 0.01) halo(g, XS[i], -260, 280, 0.4 * cg * L, BLUE); D.phone(g, XS[i], 0, 250, 500, L, (g2, w, h) => { g2.fillStyle = `rgba(57,125,255,${0.25 + 0.6 * cg})`; g2.fillRect(0, 0, w, h); g2.beginPath(); g2.arc(w / 2, h * 0.72, w * 0.14, 0, Math.PI * 2); g2.fillStyle = 'rgba(233,238,246,0.95)'; g2.fill(); g2.fillStyle = 'rgba(233,238,246,0.7)'; g2.fillRect(w * 0.25, h * 0.3, w * 0.5, h * 0.04); g2.fillRect(w * 0.32, h * 0.37, w * 0.36, h * 0.025); }); });
    }); },
  // 5: no scrolling (the phone's screen goes dark) / no rushing (a fine watch, its hand unhurried) / no asking how they feel (it simply keeps time)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), off = sm(t, LS(i) + 0.1, LS(i) + 0.6), k = swapK(t, A.rushing); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => D.phone(g, XS[i], 0, 250, 500, L * (1 - 0.4 * off), (g2, w, h) => { g2.fillStyle = `rgba(141,181,255,${0.6 * (1 - off)})`; g2.fillRect(0, 0, w, h); for (let r = 0; r < 6; r++) { g2.fillStyle = `rgba(233,238,246,${0.5 * (1 - off)})`; g2.fillRect(w * 0.15, ((r * h) / 6 + (t * 240) % (h / 6)), w * 0.7, h * 0.06); } }));
      enter(g, XS[i], 0, k, () => { Pl.plinth(g, XS[i], 0, 300, 90, L); D.watch(g, XS[i], -90, 110, L, 6.0 + (t - A.rushing) * 0.02, 0.5); });
    }); },
  // 6: that's not a routine. it's a standard (the watch under a glass case, lit)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), cs = sm(t, LS(i) - 0.3, LS(i) + 0.5), gl = sm(t, A.standard - 0.3, A.standard + 0.4); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { if (gl > 0.01) halo(g, XS[i], -260, 300, 0.45 * gl * L, BLUE); Pl.plinth(g, XS[i], 0, 340, 110, L); D.watch(g, XS[i], -110, 110, L, 6.1, gl); Pl.glassCase(g, XS[i], -110, 300, mix(80, 380, cs), cs, L); }); },
  // 7: standards compound, quietly (coin stacks rise, each taller than the last) / the way money does
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => { for (let k = 0; k < 5; k++) { const u = sm(t, A.compound + k * 0.45, A.compound + 0.5 + k * 0.45), n = Math.round(u * [2, 3, 5, 8, 13][k]); if (n > 0) D.stack(g, XS[i] + (k - 2) * 150, 0, n, 56, 18, L, k === 4 ? sm(t, A.money - 0.4, A.money) : 0.2); } }); },
  // 8: a millionaire morning isn't about the hour on the clock (the 5:00 alarm returns, small, then fades out)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), k = swapK(t, A.clock, 0.8); light(g, c, t, P, i, L, 380);
    onZ(g, c, P, 140, () => { leave(g, k, () => E.alarm(g, XS[i], 0, 1.0, '5:00', L * 0.8), 120); }); },
  // 9: becoming the person who builds a different life (tent cards rise, one decided morning after another)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7); light(g, c, t, P, i, L, 480);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 900, 90, L); for (let k = 0; k < 5; k++) { const t0 = A.builds - 0.3 + k * ((A.morning9 - A.builds) / 5), a = pop(t, t0); enter(g, XS[i] + (k - 2) * 172, -90, a, () => O.tentCard(g, XS[i] + (k - 2) * 172, -90, 150, 115, L, sm(t, t0 + 0.2, t0 + 0.6), k === 4 ? pulse(t, A.morning9, 0.6) : 0)); } }); },
  // 10: i put that system into one guide (pages fly in and stack) / it's called Morning Mastery (the real cover, lit on a plinth)
  (g, c, t, P) => { const i = 10, L = flick(t, LS(i) - 0.7), k = swapK(t, G6.called), lb = ['Wake', 'Plan', 'Go']; light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => lb.forEach((s, j) => { const t0 = LS(i) + 0.1 + j * 0.45, u = sm(t, t0, t0 + 0.7); if (t < t0) return; E.tornPage(g, mix(XS[i] + (j - 1) * 520, XS[i] + (j - 1) * 14, u), mix(-620 - j * 90, -260 - j * 16, u), 250, s, L, (1 - u) * (j - 1) * 0.5 + (j - 1) * 0.04, clamp(u * 2)); }));
      enter(g, XS[i], 0, k, () => { Pl.plinth(g, XS[i], 0, 420, 90, L); coverBook(g, XS[i], -90, 560, L, pulse(t, G6.mastery, 0.5)); });
    }); },
  // 11: how the world's most successful people start their day, built around yours (the cover on the desk, the watch beside it)
  (g, c, t, P) => { const i = 11, L = flick(t, LS(i) - 0.7), w2 = pop(t, LS(i) + 0.6); light(g, c, t, P, i, L, 480);
    onZ(g, c, P, 140, () => { R.desk(g, XS[i], 0, 760, L); coverBook(g, XS[i] - 70, -290, 420, L, 0.5); if (w2 > 0.01) enter(g, XS[i] + 250, -290, w2, () => D.watch(g, XS[i] + 250, -290, 56, L, 6.75, 0.6)); }); },
  // 12: click see details (a lit button)
  (g, c, t, P) => { const i = 12, L = flick(t, LS(i) - 0.7), k = pop(t, LS(i)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { if (k > 0.01) D.pill(g, XS[i], -280, 'See details', k, 2.8 * k, 40, true); }); },
];
"""
start = s.index('/* ---------------------------------------------------------------- AD 16 scenes')
s = s[:start] + head.replace('AD 15 scenes', 'AD 16 MM scenes') + A + coverBook + SC + s[s.index('const SCENES = SC.map', start):]
LUX = open('tools/adgen4/lux.ts').read()
OLD = "const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) f(g, c, t, P); });"
assert OLD in s
s = s.replace(OLD, LUX + "const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) { onZ(g, c, P, 1100, () => { g.save(); g.translate(XS[i], 0); g.scale(1.55, 1.55); g.translate(-XS[i], 0); skyline(g, XS[i], -40, 1250, 560, 0.85, Math.min(1, t / (AT - 6)), t); g.restore(); }); f(g, c, t, P); } });")
caps = """const CAPS: Cap[] = [
  {lines: [line(2, [['Early', 'early'], ['was', 'was'], ['never', 'never']]), line(2, [['the', 'the'], ['point.', 'point']])], accent: ['never'], out: LE(2) + 0.15, y: 240, Z: 100},
  {lines: [line(6, [["It's", "it's"], ['a', 'a']]), line(6, [['standard.', 'standard']])], accent: ['standard.'], out: LE(6) + 0.15, y: 240, Z: 112},
  {lines: [line(9, [['A', 'a'], ['different', 'different']]), line(9, [['life.', 'life']])], accent: ['life.'], out: LE(9) + 0.15, y: 240, Z: 112},
  {lines: [line(10, [['Morning', 'morning']]), line(10, [['Mastery.', 'mastery']])], accent: ['Mastery.'], out: LE(10) + 0.15, y: 240, Z: 116},
  {lines: [line(12, [['Click', 'click'], ['See', 'see']]), line(12, [['Details.', 'details']])], accent: ['Details.'], out: AT - 0.35, y: 240, Z: 112},
"""
s = cut(s, 'const CAPS: Cap[] = [\n', '];\nconst FONT', caps)
s = s.replace('export const Ad16:', 'export const Ad16mm:').replace('AD16_SECONDS', 'AD16MM_SECONDS').replace('id="ad16"', 'id="ad16mm"')
open('src/ad16mm/Ad16mm.tsx', 'w').write(s); print('wrote src/ad16mm/Ad16mm.tsx')
