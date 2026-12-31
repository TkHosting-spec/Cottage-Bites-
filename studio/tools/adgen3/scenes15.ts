/* ---------------------------------------------------------------- AD 15 scenes: lit objects on the stage, a new beat every ~2 s */
const win = (t: number, i: number) => t >= LS(i) - 1.4 && (i === NL - 1 || t <= LE(i) + 1.8);
const light = (g: G, c: Cam, t: number, P: Pass, i: number, L: number, pw = 360) => { if (P === 'B') { spot(g, c, t, XS[i], 140, pw, L, 11 + i * 7, -1900); K3.pool(g, c, XS[i], 140, 640, 0.45 * L, '170,200,255'); } };
const MON = [{label: 'MON'}, {label: 'MON'}, {label: 'MON'}, {label: 'TUE', blue: 1}];
const swapK = (t: number, at0: number, d = 0.5) => sm(t, at0 - d / 2, at0 + d / 2);
const leave = (g: G, k: number, fn: () => void, dy = 60) => { if (k >= 0.997) return; g.save(); g.globalAlpha *= 1 - k; g.translate(0, k * dy); fn(); g.restore(); };
const enter = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; const s = 0.55 + 0.45 * back(clamp(k)); g.save(); g.globalAlpha *= clamp(k * 1.7); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(); g.restore(); };
const B = {
  version0: wd(0, 'version', 0) - 0.1,
  feet: wd(3, 'feet', 0) - 0.15,
  or4: wd(4, 'or', 0) - 0.15, badly: wd(4, 'badly', 0.3), change4: wd(4, 'change', 0.5),
  built5: wd(5, 'built', 0) - 0.2, an5: wd(5, 'an', 0) - 0.2,
  your7: wd(7, 'your#2', 0) - 0.15, patterns: wd(7, 'patterns', 0), off7: wd(7, 'off', 0.5),
  no8: wd(8, 'no#2', 0) - 0.2,
  built9: wd(9, 'built', 0) - 0.15, that9: wd(9, 'that', 0) - 0.1, start9: wd(9, 'start', 0.2), away9: wd(9, 'away', 0.5),
  at11: wd(11, 'at#2', 0) - 0.2, sense: wd(11, 'sense', 0.6),
};
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: every night (a night window, a nightstand) / a deal with tomorrow's (a note: Tomorrow.) / version of yourself (a star appears, tied to the note)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05), ink = sm(t, T.tomorrow0 - 0.3, T.tomorrow0 + 0.5), y = pop(t, B.version0), tl = sm(t, B.version0 + 0.2, B.version0 + 0.8); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 260, () => { O.windowPane(g, XS[i] - 120, -300, 300, 380, L * 0.8, 1, 1, t); });
    onZ(g, c, P, 140, () => { O.nightstand(g, XS[i] - 20, 0, 300, 240, L); O.tentCard(g, XS[i] - 20, -240, 200, 110, L, ink, 0.3 * ink);
      if (tl > 0.01) M.tether(g, XS[i] + 80, -300, XS[i] + 280, -290, tl, 40, 0, t, 3);
      enter(g, XS[i] + 300, 0, y, () => you(g, XS[i] + 300, 0, 0.85, L, 1)); }); },
  // 1: tomorrow you'll wake up earlier (the alarm rolls back to an earlier time)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), r = sm(t, T.earlier - 0.4, T.earlier + 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { O.nightstand(g, XS[i], 0, 300, 240, L); E.alarm(g, XS[i], -240, 1.05, '7:30', L, 0, 0, t, r, '6:00'); }); },
  // 2: then morning comes (the window turns from night to day)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), day = sm(t, LS(i) - 0.2, LE(i) + 0.4); light(g, c, t, P, i, L * (0.7 + 0.3 * day));
    onZ(g, c, P, 140, () => { O.windowPane(g, XS[i], -80, 380, 480, L, 1 - day, 1 - day, t); }); },
  // 3: already negotiating with yourself ("5 more minutes" by the ringing alarm) / before your feet touch the floor (the trainers slide in, untouched)
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), ring = env(t, LS(i) - 0.3, T.negotiating + 0.6, 0.1), k = pop(t, T.negotiating - 0.1), tr = sm(t, B.feet, B.feet + 0.6); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { O.bed(g, XS[i] - 120, 0, 520, L, 0.6); O.nightstand(g, XS[i] + 260, 0, 200, 200, L); E.alarm(g, XS[i] + 260, -200, 0.7, '6:00', L, ring, ring, t); if (k > 0.01) D.pill(g, XS[i] + 60, -480, '5 more minutes', k, 2.0 * k, 34, false); });
    onZ(g, c, P, 40, () => { if (tr > 0.01) { g.save(); g.globalAlpha *= tr; O.trainer(g, XS[i] - 230 - (1 - tr) * 240, 0, 0.5, L); O.trainer(g, XS[i] - 50 - (1 - tr) * 240, 0, 0.5, L); g.restore(); } }); },
  // 4: the problem might not be your alarm (the alarm alone, going quiet) / or how badly you want to change (a candle burns brighter and brighter)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), dim = sm(t, T.alarm5 - 0.2, T.alarm5 + 0.6), k = swapK(t, B.or4), fl = 0.5 + 0.9 * sm(t, B.badly - 0.3, B.change4); light(g, c, t, P, i, L * (1 - 0.35 * dim * (1 - k)));
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { Pl.plinth(g, XS[i], 0, 320, 130, L); E.alarm(g, XS[i], -130, 1.25, '6:00', L * (1 - 0.4 * dim)); });
      enter(g, XS[i], 0, k, () => { halo(g, XS[i], -420, 200 + 120 * fl, 0.25 * fl * L, BLUE); Pl.candle(g, XS[i], 0, 110, 320, L, fl, t); });
    }); },
  // 5: you built your morning (a tidy tower of blocks stacks up) / around an ideal version of yourself (a mirror shows a bright star) / not how you actually operate (the real one is small)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), k = swapK(t, B.an5), id = sm(t, T.ideal - 0.3, T.ideal + 0.4), act = sm(t, T.operate - 0.4, T.operate + 0.2), lb = ['5:00', 'Gym', 'Journal', 'Read']; light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { leave(g, k, () => lb.forEach((s, j) => { const t0 = B.built5 + j * 0.4, d = drop(t, t0); if (t > t0) E.dayBlock(g, XS[i] + (j % 2 ? 8 : -8), -j * 150 - (1 - d) * 600, 1.36, s, L * (0.5 + 0.5 * d)); })); });
    onZ(g, c, P, 260, () => { enter(g, XS[i], 0, k, () => Pl.mirror(g, XS[i], 0, 300, 520, L, (g2, cx, cy, rx) => { halo(g2, cx, cy, rx, 0.6 * id * L, BLUE); O.star4(g2, cx, cy, rx * 0.45 * (0.6 + 0.4 * id), D.col(D.K.card, L)); }, 0.3 * id)); });
    onZ(g, c, P, 120, () => { if (act > 0.01) enter(g, XS[i] + 260, 0, act, () => you(g, XS[i] + 260, 0, 0.7, L, 0.4 + 0.6 * act)); }); },
  // 6: a free, one on one call (two chairs face each other)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), cl = sm(t, T.free7 - 0.3, T.call7 + 0.3); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { O.chair(g, XS[i] - mix(300, 190, cl), 0, 0.85, L); g.save(); g.translate(XS[i] + mix(300, 190, cl), 0); g.scale(-1, 1); O.chair(g, 0, 0, 0.85, L); g.restore(); }); },
  // 7: we'll look at your mornings (a magnifier sweeps over the clock) / your daily demands (blocks drop in) / the patterns that keep throwing you off (they get knocked over)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), k = swapK(t, B.your7), sw = Math.sin((t - LS(i)) * 2.4), labels = ['Kids', 'Inbox', 'Work']; light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { E.alarm(g, XS[i], 0, 1.55, '6:45', L); Pl.magnifier(g, XS[i] + sw * 170, -300 + Math.cos((t - LS(i)) * 2.4) * 34, 150, 0.8, L); });
      labels.forEach((lb, j) => { const t0 = B.your7 + j * 0.45, d = drop(t, t0), kn = sm(t, B.patterns + j * 0.25, B.patterns + 0.6 + j * 0.25), bx = XS[i] + (j - 1) * 230 + (j === 1 ? 30 : 0), by = -(1 - d) * 600 - (j === 1 ? 160 : 0) * (1 - kn);
        if (t < t0) return; g.save(); g.translate(bx + kn * (j - 1 || 1) * 60, by); g.rotate(kn * (j === 0 ? -0.6 : j === 1 ? 0.9 : 0.45)); E.dayBlock(g, 0, 0, 1.7, lb, L * (0.4 + 0.6 * d)); g.restore(); });
    }); },
  // 8: no copied 5 a.m. routine (the 5:00 alarm dims and slides away) / no unrealistic checklist (a checklist tears away)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), x5 = sm(t, T.routine - 0.3, T.routine + 0.3), k = swapK(t, B.no8), tr = sm(t, T.checklist - 0.2, T.checklist + 0.8); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => E.alarm(g, XS[i] - 260 * k, 0, 1.15, '5:00', L * (1 - 0.6 * x5)));
      enter(g, XS[i], -200, k, () => E.tornPage(g, XS[i], -220 + tr * 160, 280, 'Checklist', L * (1 - 0.5 * tr), tr * 0.9, 1 - 0.7 * tr));
    }); },
  // 9: a practical morning system (a wheel turns, its parts light) / built around your actual life (the blocks settle and light) / start using right away (a switch flips on)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7), k1 = swapK(t, B.built9), k2 = swapK(t, B.that9), lit = sm(t, T.system - 0.2, T.life + 0.3), labels = ['Kids', 'Inbox', 'Work'];
    const segs = Array.from({length: 7}, (_, j) => sm(t, LS(i) + 0.2 + j * 0.2, LS(i) + 0.4 + j * 0.2)), fl = sm(t, B.start9 - 0.2, B.start9 + 0.2); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k1, () => { E.wheelStand(g, XS[i], -320, 230, L); E.wheel(g, XS[i], -320, 230, (t - LS(i)) * 1.4, L, segs, 1.4, 0.3 * segs[6]); });
      if (k1 > 0.003 && k2 < 0.997) leave(g, k2, () => enter(g, XS[i], 0, k1, () => labels.forEach((lb, j) => E.dayBlock(g, XS[i] + (j - 1) * 210, 0, 1.7, lb, L, sm(lit, j * 0.25, 0.4 + j * 0.25)))));
      enter(g, XS[i], 0, k2, () => O.toggle(g, XS[i], 0, 0.95, fl, L, [fl, sm(t, B.start9, B.start9 + 0.3), sm(t, B.start9 + 0.3, B.start9 + 0.6)], sm(t, B.away9 - 0.2, B.away9 + 0.3)));
    }); },
  // 10: completely free (the price: FREE)
  (g, c, t, P) => { const i = 10, L = flick(t, LS(i) - 0.7), k = pop(t, T.free11 - 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 360, 120, L); if (k > 0.01) D.pill(g, XS[i], -330, 'FREE', k, 3.4 * k, 46, true); }); },
  // 11: something extra (a glowing box) / at a price that makes sense (a scale settles level)
  (g, c, t, P) => { const i = 11, L = flick(t, LS(i) - 0.7), gl = sm(t, T.extra - 0.2, T.sense + 0.3), k = swapK(t, B.at11), tl = 0.32 * (1 - sm(t, B.at11 + 0.2, B.sense)) * Math.cos((t - B.at11) * 4); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { if (gl > 0.01) halo(g, XS[i], -170, 260, 0.5 * gl * L, BLUE); R.cube(g, XS[i], -150, 220, L, gl, 1); });
      enter(g, XS[i], 0, k, () => V.scale(g, XS[i], 0, 0.85, tl, L));
    }); },
  // 12: stop restarting your mornings every Monday (Monday, Monday, Monday... then Tuesday)
  (g, c, t, P) => { const i = 12, L = flick(t, LS(i) - 0.7), u = clamp((t - LS(i)) / Math.max(0.6, LE(i) + 0.4 - LS(i))) * 3, k = Math.min(3, Math.floor(u)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { E.tearCal(g, XS[i], -260, 300, 360, MON[k], L, k < 3 ? u - k : 0, MON[Math.min(3, k + 1)], k >= 3 ? 1 : 0); }); },
  // 13: click see details (a lit button)
  (g, c, t, P) => { const i = 13, L = flick(t, LS(i) - 0.7), k = pop(t, LS(i)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { if (k > 0.01) D.pill(g, XS[i], -280, 'See details', k, 2.8 * k, 40, true); }); },
];
