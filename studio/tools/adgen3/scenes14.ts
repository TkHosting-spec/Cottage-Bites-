/* ---------------------------------------------------------------- AD 14 scenes: lit objects on the stage, a new beat every ~2 s */
const win = (t: number, i: number) => t >= LS(i) - 1.4 && (i === NL - 1 || t <= LE(i) + 1.8);
const light = (g: G, c: Cam, t: number, P: Pass, i: number, L: number, pw = 360) => { if (P === 'B') { spot(g, c, t, XS[i], 140, pw, L, 11 + i * 7, -1900); K3.pool(g, c, XS[i], 140, 640, 0.45 * L, '170,200,255'); } };
const PAGES = [{label: 'BUSY'}, {label: 'SOON'}, {label: 'LATER'}, {label: 'NEXT'}];
/** a beat change: 0 before `at`, 1 after (half a second, eased) */
const swapK = (t: number, at0: number, d = 0.5) => sm(t, at0 - d / 2, at0 + d / 2);
/** the outgoing object of a beat: fades and sinks a little */
const leave = (g: G, k: number, fn: () => void, dy = 60) => { if (k >= 0.997) return; g.save(); g.globalAlpha *= 1 - k; g.translate(0, k * dy); fn(); g.restore(); };
/** the incoming object of a beat: grows from its base point with a small overshoot */
const enter = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; const s = 0.55 + 0.45 * back(clamp(k)); g.save(); g.globalAlpha *= clamp(k * 1.7); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(); g.restore(); };
const B = {
  person: wd(1, 'person', 0) - 0.15, almost: wd(1, 'almost', 0.2), things: wd(1, 'things', 0.8),
  motivational: wd(8, 'motivational', 0.2), change8: wd(8, 'change', 0.2),
  figure: wd(9, 'figure', 0) - 0.15, where: wd(9, 'where', 0.3), real: wd(9, 'real', 0.6),
  speech: wd(10, 'speech', 0.3), no2: wd(10, 'no#2', 0) - 0.1, advice: wd(10, 'advice', 0.8),
  challenge: wd(11, 'challenge', 0), thinking: wd(11, 'thinking', 0.4), find: wd(11, 'find', 0) - 0.15,
  life: wd(7, 'life', 0) - 0.25, preparing: wd(7, 'preparing', 0.5),
  theres: wd(13, "there's", 0) - 0.1, help: wd(13, 'help', 0) - 0.1,
  none: wd(14, 'none', 0), follow: wd(14, 'followthrough', 0.7),
};
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: you know what's frustrating? (a lamp flicks on over a notebook of plans)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 360, 150, L); R.notebook(g, XS[i] - 20, -150, 240, L, 1); R.lamp(g, XS[i] + 150, -150, 0.9, L, sm(t, T.frustrating - 0.3, T.frustrating)); }); },
  // 1: watching yourself become the person (a mirror: the star forms inside) / who always almost does things (a door opens a crack, swings back shut)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), k = swapK(t, B.person), id = sm(t, LS(i) + 0.2, B.person - 0.2);
    const op = 0.3 * sm(t, B.person + 0.2, B.person + 0.8) * (1 - sm(t, B.almost, B.things)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => Pl.mirror(g, XS[i], 0, 300, 470, L, (g2, cx, cy, rx) => { halo(g2, cx, cy, rx, 0.6 * id * L, BLUE); O.star4(g2, cx, cy, rx * 0.45 * (0.5 + 0.5 * id), D.col(D.K.card, L * (0.4 + 0.6 * id))); }, 0.3 * id));
      enter(g, XS[i], 0, k, () => R.door(g, XS[i], 0, 300, 560, L, op, op * 3));
    }); },
  // 2: almost started the business (the shop lights flicker on, then off)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), fl = env(t, T.started - 0.1, T.business + 0.3, 0.15) * (0.6 + 0.4 * Math.sin(t * 40)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { D.facade(g, XS[i], 0, 520, 420, L, 0, fl); }); },
  // 3: almost sent the application (an envelope lowers to the tray and stops short)
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), dn = sm(t, T.sent - 0.3, T.application) * (1 - 0.5 * sm(t, T.application + 0.2, T.application + 0.8)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { M.tray(g, XS[i], 0, 360, L); M.envelope(g, XS[i], mix(-560, -200, dn), 280, L, 0); }); },
  // 4: almost had the difficult conversation (typing dots on a phone, then nothing)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), ty = env(t, T.had - 0.2, T.conversation + 0.1, 0.15); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { D.phone(g, XS[i], 0, 250, 500, L); if (ty > 0.01) { g.save(); g.globalAlpha *= ty; M.bubble(g, XS[i] + 40, -330, 230, 90, L, 1, 0, 1, t, 0, 1); g.restore(); } }); },
  // 5: every delay has a reasonable explanation (the calendar keeps flipping; the torn pages pile up beside it)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), u = clamp((t - LS(i)) / Math.max(0.6, LE(i) - LS(i))) * 3, k = Math.min(3, Math.floor(u)); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { E.tearCal(g, XS[i] - 70, -260, 300, 360, PAGES[k], L, u - k, PAGES[Math.min(3, k + 1)]); E.pagePile(g, XS[i] + 230, 0, Math.min(3, u), 170, L); }); },
  // 6: look at the bigger picture: a pattern (tiles keep appearing in a row, then all turn the same way)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), pt = sm(t, T.pattern - 0.4, T.pattern + 0.4); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { for (let k = 0; k < 6; k++) { const a = pop(t, LS(i) + 0.1 + k * 0.32); enter(g, XS[i] + (k - 2.5) * 125, -80, a, () => O.tile(g, XS[i] + (k - 2.5) * 125, -80, 0.72, 0.42, L * (0.8 + 0.2 * pt), 0, pt)); } }); },
  // 7: very good at preparing (the pile of plans grows fast) / for a life you're not actually living (a house, its windows dark)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), n = 2 + 12 * sm(t, LS(i), B.life), k = swapK(t, B.life), wl = 0.6 * env(t, B.life + 0.3, B.life + 0.9, 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { Pl.plinth(g, XS[i], 0, 360, 120, L); for (let j = 0; j < Math.floor(n); j++) R.notebook(g, XS[i] + (D.hsh(j * 2.3) - 0.5) * 30, -120 - j * 26, 250, L * (0.75 + 0.25 * (j % 2)), 1); });
      enter(g, XS[i], 0, k, () => D.house(g, XS[i], 0, 430, L, wl));
    }); },
  // 8: another motivational video (more players pop up behind) / won't change that (they all switch off)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), off = sm(t, B.change8 - 0.2, B.change8 + 0.4); light(g, c, t, P, i, L * (1 - 0.5 * off), 420);
    onZ(g, c, P, 330, () => { [-1, 1].forEach((sd, j) => { const a = pop(t, B.motivational + j * 0.35); enter(g, XS[i] + sd * 300, 0, a, () => V.player(g, XS[i] + sd * 300, 0, 230, 400, L * 0.8 * (1 - 0.6 * off), 1 - off)); }); });
    onZ(g, c, P, 140, () => { V.player(g, XS[i], 0, 300, 520, L * (1 - 0.6 * off), 1 - off); }); },
  // 9: sit down with you, one on one (two chairs face each other) / figure out why you keep stopping where things get real (a puzzle fills, the last piece hovers)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7), cl = sm(t, T.sit - 0.3, T.one + 0.3), k = swapK(t, B.figure); light(g, c, t, P, i, L, 420);
    const pcs = Array.from({length: 12}, (_, j) => {
      if (j < 9) { const t0 = B.figure + 0.2 + j * ((B.where - B.figure - 0.4) / 9), u = sm(t, t0, t0 + 0.4); return {k: t >= t0 ? 1 : 0, dx: (1 - u) * (D.hsh(j + 1) - 0.5) * 520, dy: -(1 - u) * (260 + 200 * D.hsh(j + 4)), rot: (1 - u) * (D.hsh(j + 7) - 0.5) * 2.4}; }
      if (j === 9) return {k: sm(t, B.where - 0.2, B.where + 0.2), dx: 0, dy: -120 + Math.sin(t * 3) * 14, rot: 0.14 * Math.sin(t * 2.1)};
      return {k: 0, dx: 0, dy: 0, rot: 0};
    });
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { O.chair(g, XS[i] - mix(300, 190, cl), 0, 0.85, L); g.save(); g.translate(XS[i] + mix(300, 190, cl), 0); g.scale(-1, 1); O.chair(g, 0, 0, 0.85, L); g.restore(); });
      enter(g, XS[i], 0, k, () => M.puzzle(g, XS[i], 0, 1.1, L, pcs, 0.35 * pulse(t, B.real, 0.4)));
    }); },
  // 10: no rehearsed speech (the megaphone tips over) / no recycled advice (a printer prints the same page, then stops)
  (g, c, t, P) => { const i = 10, L = flick(t, LS(i) - 0.7), tip = sm(t, B.speech - 0.3, B.speech + 0.4), k = swapK(t, B.no2), stop = sm(t, B.advice - 0.1, B.advice + 0.3);
    const cyc = ((t - B.no2) * 1.6) % 1, len = (t < B.advice ? cyc : 1) * 200; light(g, c, t, P, i, L * (1 - 0.3 * stop));
    onZ(g, c, P, 140, () => {
      leave(g, k, () => R.megaphone(g, XS[i], -60 + 40 * tip, 1.3, L * (1 - 0.5 * tip), -0.25 + tip * 1.3));
      enter(g, XS[i], 0, k, () => { R.paper(g, XS[i], -170, 200, len, L * (1 - 0.4 * stop)); R.printer(g, XS[i], 0, L * (1 - 0.35 * stop), (1 - stop) * (0.5 + 0.5 * Math.sin(t * 12))); });
    }); },
  // 11: challenge the thinking behind it (a dusty bulb clears and lights) / find your next three moves (three tiles light one after another)
  (g, c, t, P) => { const i = 11, L = flick(t, LS(i) - 0.7), k = swapK(t, B.find), gl = sm(t, B.thinking - 0.3, B.thinking + 0.4), du = 1 - sm(t, B.challenge, B.thinking + 0.2); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => V.bulb(g, XS[i], 0, 1.25, L, gl, du, t));
      for (let j = 0; j < 3; j++) { const on = sm(t, T.three - 0.2 + j * 0.28, T.three + 0.1 + j * 0.28); enter(g, XS[i] + (j - 1) * 200, -80, sm(t, B.find + j * 0.15, B.find + 0.5 + j * 0.15), () => O.tile(g, XS[i] + (j - 1) * 200, -80 - 40 * on, 1.05, 1 - on, L, on, on)); }
    }); },
  // 12: just ten dollars (coins drop onto a stack, then the price)
  (g, c, t, P) => { const i = 12, L = flick(t, LS(i) - 0.7), k = pop(t, T.ten - 0.2), n = 1 + Math.floor(5 * sm(t, LS(i) - 0.3, T.ten)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { D.stack(g, XS[i] - 160, 0, n, 70, 18, L, 0.3); if (k > 0.01) D.pill(g, XS[i] + 110, -260, '$10', k, 3.2 * k, 44, true); }); },
  // 13: at the end (an hourglass runs out) / something else I want to offer you (a glowing box) / to help you keep building (bricks stack up beside it)
  (g, c, t, P) => { const i = 13, L = flick(t, LS(i) - 0.7), k = swapK(t, B.theres), u = sm(t, LS(i) - 0.3, B.theres), gl = sm(t, T.something - 0.2, T.building + 0.3), mv = sm(t, B.help - 0.2, B.help + 0.4); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => Pl.hourglass(g, XS[i], -190, 1.25, 0, 1 - u, u, L, t));
      enter(g, XS[i] - 150 * mv, 0, k, () => { if (gl > 0.01) halo(g, XS[i] - 150 * mv, -170, 260, 0.5 * gl * L, BLUE); R.cube(g, XS[i] - 150 * mv, -150, 220, L, gl, 1); });
      for (let j = 0; j < 6; j++) { const r = Math.floor(j / 2), bx = XS[i] + 150 + (j % 2) * 120 + (r % 2) * 30, d = drop(t, B.help + 0.1 + j * 0.22); if (t > B.help + 0.1 + j * 0.22) O.brick(g, bx, -r * 62 - (1 - d) * 500, 112, 58, L, j === 5 ? sm(t, LE(i) - 0.5, LE(i)) : 0, clamp(d * 3)); }
    }); },
  // 14: all the potential (a full meter beside the rocket) / none of the follow-through (it drains; the rocket only sputters, then lifts)
  (g, c, t, P) => { const i = 14, L = flick(t, LS(i) - 0.7), lift = sm(t, LE(i) - 0.2, LE(i) + 1.6), lv = 1 - sm(t, B.none, B.follow); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { Pl.meter(g, XS[i] + 230, 0, 400, lv, L, 14); R.rocket(g, XS[i] - 90, -lift * 260, 1.15, L, 0.4 + 0.6 * lift, 0.4 + 0.6 * lift); }); },
  // 15: click see details (a lit button)
  (g, c, t, P) => { const i = 15, L = flick(t, LS(i) - 0.7), k = pop(t, LS(i)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { if (k > 0.01) D.pill(g, XS[i], -280, 'See details', k, 2.8 * k, 40, true); }); },
];
