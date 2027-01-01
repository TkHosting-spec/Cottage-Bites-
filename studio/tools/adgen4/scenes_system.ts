/* ---------------------------------------------------------------- DESIGN YOUR LIFE LIKE A SYSTEM scenes: lit objects, a new beat every ~2 s */
const win = (t: number, i: number) => t >= LS(i) - 1.4 && (i === NL - 1 || t <= LE(i) + 1.8);
const light = (g: G, c: Cam, t: number, P: Pass, i: number, L: number, pw = 360) => { if (P === 'B') { spot(g, c, t, XS[i], 140, pw, L, 11 + i * 7, -1900); K3.pool(g, c, XS[i], 140, 640, 0.45 * L, '170,200,255'); } };
const swapK = (t: number, at0: number, d = 0.5) => sm(t, at0 - d / 2, at0 + d / 2);
const leave = (g: G, k: number, fn: () => void, dy = 60) => { if (k >= 0.997) return; g.save(); g.globalAlpha *= 1 - k; g.translate(0, k * dy); fn(); g.restore(); };
const enter = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; const s = 0.55 + 0.45 * back(clamp(k)); g.save(); g.globalAlpha *= clamp(k * 1.7); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(); g.restore(); };
/** a dark glass card standing up, with a label; lit 0..1 turns it blue */
const glass = (g: G, x: number, y: number, w: number, h: number, L: number, lit: number, top = '', sub = '') => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - h / 2, w * 1.5, 0.3 * lit * L, BLUE));
  D.rrect(g, x - w / 2, y - h, w, h, 22);
  const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, D.col(D.K.deep, L)); gr.addColorStop(1, D.col(D.K.navy, L)); g.fillStyle = gr; g.fill();
  if (lit > 0.01) { g.save(); g.globalAlpha *= lit * 0.55; g.fillStyle = D.K.b3; g.fill(); g.restore(); }
  g.strokeStyle = lit > 0.5 ? `rgba(${BLUE},${0.9 * L})` : D.col(D.K.line, L, 0.35); g.lineWidth = 3; g.stroke();
  if (top) txt(g, top, x, y - h + h * 0.3, h * 0.16, D.col(D.K.card, L), 600);
  if (sub) txt(g, sub, x, y - h + h * 0.62, h * 0.1, lit > 0.5 ? D.col(D.K.card, L) : D.col(D.K.mid, L), 500);
};
const belt = (g: G, x: number, w: number, L: number, u: number) => {
  g.fillStyle = D.col(D.K.dim, L); D.rrect(g, x - w / 2, -70, w, 50, 25); g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 14; i++) { const px = x - w / 2 + 25 + (((i / 14) * (w - 50) + u * 60) % (w - 50)); g.fillStyle = D.col(D.K.grey, L); g.fillRect(px, -66, 4, 42); }
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2 + 40, -20, 24, 20); g.fillRect(x + w / 2 - 64, -20, 24, 20);
};
const parcel = (g: G, x: number, y: number, s: number, L: number, lit = 0) => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - 50 * s, 160 * s, 0.25 * lit * L, BLUE));
  D.rrect(g, x - 60 * s, y - 100 * s, 120 * s, 100 * s, 10 * s);
  const gr = g.createLinearGradient(0, y - 100 * s, 0, y); gr.addColorStop(0, D.col(D.K.card, L * 0.85)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.7 * L})`; g.fillRect(x - 8 * s, y - 100 * s, 16 * s, 100 * s);
};
const switchT = (g: G, x: number, y: number, s: number, on: number, L: number) => {
  D.rrect(g, x - 70 * s, y - 40 * s, 140 * s, 80 * s, 40 * s); g.fillStyle = on > 0.5 ? `rgba(57,125,255,${0.85 * L})` : D.col(D.K.dim, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3 * s; g.stroke();
  g.beginPath(); g.arc(x + mix(-30, 30, on) * s, y, 30 * s, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
};
const lock = (g: G, x: number, y: number, s: number, shut: number, L: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, -70 - 30 * (1 - shut), 46, Math.PI, 0); g.lineTo(46, -60 - 30 * (1 - shut)); g.moveTo(-46, -70 - 30 * (1 - shut)); g.lineTo(-46, -60); g.strokeStyle = D.col(D.K.line, L); g.lineWidth = 16; g.stroke();
  D.rrect(g, -70, -70, 140, 110, 18); const gr = g.createLinearGradient(0, -70, 0, 40); gr.addColorStop(0, D.col(D.K.card, L * 0.9)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(0, -22, 12, 0, Math.PI * 2); g.fillStyle = D.col(D.K.dim, L); g.fill();
  g.restore();
};
const jarS = (g: G, x: number, w: number, h: number, fill: number, L: number) => {
  const f = clamp(fill) * (h - 40);
  if (f > 1) { D.rrect(g, x - w / 2 + 14, -14 - f, w - 28, f, 16); const gr = g.createLinearGradient(0, -f, 0, 0); gr.addColorStop(0, D.col(D.K.glow, L)); gr.addColorStop(1, D.col(D.K.b3, L)); g.fillStyle = gr; g.globalAlpha *= 0.85; g.fill(); g.globalAlpha /= 0.85; }
  D.rrect(g, x - w / 2, -h, w, h, 30); g.strokeStyle = D.col(D.K.line, L, 0.7); g.lineWidth = 5; g.stroke();
  g.fillStyle = D.col(D.K.grey, L); D.rrect(g, x - w / 2 - 10, -h - 34, w + 20, 34, 10); g.fill();
};
const doorS = (g: G, x: number, w: number, h: number, open: number, L: number) => {
  V.lighter(g, () => D.glowDot(g, x, -h / 2, w * 0.9, 0.25 * open * L, '214,228,255'));
  g.fillStyle = `rgba(214,228,255,${0.18 * open * L})`; g.fillRect(x - w / 2, -h, w, h);
  g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 10; g.strokeRect(x - w / 2, -h, w, h);
  const pw = w * (1 - 0.75 * open); g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2 + 5, -h + 5, pw - 5, h - 5);
  g.beginPath(); g.arc(x - w / 2 + pw - 24, -h * 0.48, 9, 0, Math.PI * 2); g.fillStyle = D.col(D.K.line, L); g.fill();
};
const gymBag = (g: G, x: number, s: number, L: number) => {
  g.save(); g.translate(x, 0); g.scale(s, s);
  g.beginPath(); g.arc(0, -150, 70, Math.PI, 0); g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 12; g.stroke();
  D.rrect(g, -150, -150, 300, 150, 60); const gr = g.createLinearGradient(0, -150, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.3)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(-150, -90, 300, 14);
  g.restore();
};
const drawerS = (g: G, x: number, w: number, h: number, open: number, L: number) => {
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2, -h, w, h);
  g.strokeStyle = D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.strokeRect(x - w / 2, -h, w, h);
  const dy = -h * 0.55, dh = h * 0.4, out = open * 120;
  D.rrect(g, x - w / 2 + 16 + out * 0.15, dy - dh / 2 - out * 0.25, w - 32, dh, 8); g.fillStyle = D.col(D.K.grey, L); g.fill();
  g.fillStyle = D.col(D.K.line, L); g.fillRect(x - 40 + out * 0.15, dy - out * 0.25 - 6, 80, 12);
};
const stampS = (g: G, x: number, press: number, L: number) => {
  const y = -330 + 230 * press;
  g.fillStyle = D.col(D.K.line, L * 0.8); D.rrect(g, x - 40, y - 200, 80, 140, 30); g.fill();
  g.fillStyle = D.col(D.K.grey, L); g.fillRect(x - 100, y - 60, 200, 50);
  g.fillStyle = `rgba(57,125,255,${0.9 * L})`; g.fillRect(x - 90, y - 10, 180, 14);
};
const domino = (g: G, x: number, ang: number, L: number, lit = 0) => {
  g.save(); g.translate(x + 30, 0); g.rotate(ang); g.translate(-30, 0);
  D.rrect(g, -30, -220, 60, 220, 10); const gr = g.createLinearGradient(0, -220, 0, 0); gr.addColorStop(0, D.col(lit > 0.5 ? D.K.glow : D.K.card, L * 0.9)); gr.addColorStop(1, D.col(D.K.line, L * 0.55)); g.fillStyle = gr; g.fill();
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(-22, -112, 44, 5);
  g.restore();
};
const B = {
  spend: wd(0, 'spend', 0.4), how: wd(2, 'a#2|a', 0.2) - 0.15, so2: wd(2, 'so', 0.8) - 0.1,
  week: wd(3, 'monday', 0.4) - 0.35, building: wd(3, 'building', 0.2), debate: wd(4, 'debate', 0.2), the4: wd(4, 'the', 0.5) - 0.15,
  just7: wd(7, "you're#2", 0.5) - 0.15, whole: wd(7, 'whole', 0.3), relying: wd(9, 'relying', 0.2),
};
const LAB = ['PRODUCT', 'CONTENT', 'EMAILS', 'STORE'];
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: you open the laptop at 8 p.m. (the lid opens, 20:00) / and spend twenty minutes (the clock runs) / deciding what to work on (four options circle faster and faster)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05), lid = sm(t, T.open - 0.3, T.laptop + 0.4), opts = sm(t, B.spend - 0.2, B.spend + 0.5), clk = sm(t, T.twenty - 0.2, LE(0) - 0.2), sp = 1.2 + 2.6 * sm(t, T.deciding - 0.3, LE(0)); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      M.laptop(g, XS[i], 0, 1.0, lid, L, BRW, t);
      if (opts > 0.01) for (let j = 0; j < 4; j++) { const a = (t - B.spend) * sp + j * Math.PI / 2, x = XS[i] + Math.cos(a) * 330, y = -720 + Math.sin(a) * 90; g.save(); g.globalAlpha *= opts * (0.55 + 0.45 * (Math.sin(a) + 1) / 2); glass(g, x, y + 70, 220, 140, L, 0, LAB[j]); g.restore(); }
      if (P !== 'R') D.pill(g, XS[i], 80, clk > 0.01 ? `20:${String(Math.round(20 * clk)).padStart(2, '0')}` : '20:00', pop(t, T.eight - 0.3), 1.2, 32, true);
    }); },
  // 1: then it's half nine (21:30) / and you've decided (the lid closes) / tomorrow (the plan card slides away)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), shut = sm(t, T.decided - 0.4, T.decided + 0.3), away = sm(t, T.tomorrow - 0.1, T.tomorrow + 1.2); light(g, c, t, P, i, L * (1 - 0.3 * shut), 460);
    onZ(g, c, P, 140, () => {
      M.laptop(g, XS[i], 0, 1.0, 1 - shut, L, BRW, t);
      g.save(); g.globalAlpha *= pop(t, T.tomorrow - 0.4) * (1 - away); glass(g, XS[i] + 120 + away * 600, -560 - away * 120, 300, 170, L, 0.4, 'TOMORROW'); g.restore();
      if (P !== 'R') D.pill(g, XS[i], 80, '21:30', pop(t, T.half - 0.3), 1.2, 32, true);
    }); },
  // 2: here's how I see it (a magnifier turns to you) / a business doesn't reinvent its process (a conveyor runs the same way) / so why do you? (a book flips back to a blank page)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), k1 = swapK(t, B.how), k2 = swapK(t, B.so2), u = (t - B.how) * 1.2; light(g, c, t, P, i, L, 520);
    onZ(g, c, P, 140, () => {
      leave(g, k1, () => { Pl.plinth(g, XS[i], 0, 300, 110, L); Pl.magnifier(g, XS[i] - 20, -330, 150, 0.8 + 0.5 * Math.sin((t - LS(i)) * 1.6), L); });
      if (k1 > 0.003 && k2 < 0.997) leave(g, k2, () => enter(g, XS[i], 0, k1, () => { belt(g, XS[i], 900, L, u); for (let j = 0; j < 4; j++) { const px = XS[i] - 470 + (((j * 235) + u * 160) % 940), edge = Math.min(1, (px - (XS[i] - 470)) / 80, (XS[i] + 470 - px) / 80); g.save(); g.globalAlpha *= clamp(edge); parcel(g, px, -70, 1.1, L, 0.3); g.restore(); } }));
      enter(g, XS[i], 0, k2, () => O.book(g, XS[i], 0, 1.3, L, 0.3, ((t - B.so2) * 2.2) % 1));
    }); },
  // 3: someone building an online store (the shop front rises) / with a set week: Monday product, Tuesday content, Wednesday marketing, Thursday the store (the cards light one by one)
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), k = swapK(t, B.week), up = sm(t, B.building - 0.2, B.building + 1.0), fl = 0.5 * env(t, B.building + 1.0, B.week - 0.2, 0.3);
    const days = [T.monday, T.tuesday, T.wednesday, T.thursday], D4 = ['MON', 'TUE', 'WED', 'THU'], W4 = ['Product', 'Content', 'Marketing', 'Store']; light(g, c, t, P, i, L, 600);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => grow(g, XS[i], 0, up, () => D.facade(g, XS[i], 0, 520, 420, L, 0, fl)));
      for (let j = 0; j < 4; j++) { const x = XS[i] + (j - 1.5) * 240, lit = sm(t, days[j] - 0.2, days[j] + 0.2) * (1 - (j < 3 ? sm(t, days[j + 1] - 0.2, days[j + 1] + 0.2) * 0.6 : 0)); enter(g, x, 0, sm(t, B.week + j * 0.12, B.week + 0.5 + j * 0.12), () => glass(g, x, -lit * 60, 215, 300, L, lit, D4[j], t > days[j] - 0.1 ? W4[j] : '')); }
    }); },
  // 4: no debate at 8 p.m. (two bubbles argue, then vanish) / the decision was made on Sunday (a switch set, padlocked)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), k = swapK(t, B.the4), on = sm(t, T.decision - 0.3, T.decision + 0.1), lk = sm(t, T.sunday - 0.4, T.sunday); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { [-1, 1].forEach((sd, j) => { const a = pop(t, B.debate - 0.3 + j * 0.3); if (a > 0.01) { g.save(); g.globalAlpha *= clamp(a); M.bubble(g, XS[i] + sd * 150, -380 + j * 120 + Math.sin(t * 5 + j) * 8, 260, 110, L, sd, j, 1, t, 0, 1); g.restore(); } }); });
      enter(g, XS[i], 0, k, () => { halo(g, XS[i] - 120, -300, 260, 0.35 * on * L, BLUE); g.fillStyle = D.col(D.K.dim, L); D.rrect(g, XS[i] - 260, -420, 280, 420, 26); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.stroke(); switchT(g, XS[i] - 120, -260, 1.4, on, L); lock(g, XS[i] + 170, 0, 1.3, lk, L); if (P !== 'R') D.pill(g, XS[i] + 170, -330, 'SUN', pop(t, T.sunday - 0.3), 1.1, 30, true); });
    }); },
  // 5: same with money: the savings leave on payday, automatically (coins pay into a jar on their own)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), go = sm(t, T.payday - 0.3, T.payday), fill = sm(t, T.payday, LE(i) + 1.2); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      g.strokeStyle = D.col(D.K.grey, L); g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(XS[i] - 520, -820); g.lineTo(XS[i] - 120, -820); g.quadraticCurveTo(XS[i], -820, XS[i], -700); g.stroke(); g.lineCap = 'butt';
      if (go > 0.01) for (let j = 0; j < 4; j++) { const u = ((t - T.payday) * 1.3 + j / 4) % 1; if (t < T.payday + j * 0.19) continue; D.coin(g, XS[i], mix(-690, -40 - fill * 300, u), 46, 12, L, 0.6 * Math.sin(Math.PI * u)); }
      jarS(g, XS[i], 320, 440, 0.12 + 0.6 * fill, L);
      if (P !== 'R') D.pill(g, XS[i], 80, 'PAYDAY', pop(t, T.payday - 0.3), 1.1, 30, true);
    }); },
  // 6: gym bag by the door. phone in a drawer while you work.
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), kb = pop(t, T.bag - 0.3), op = sm(t, T.phone - 0.4, T.phone) * (1 - sm(t, T.drawer + 0.3, T.drawer + 0.8)), dP = sm(t, T.phone - 0.1, T.drawer + 0.3); light(g, c, t, P, i, L, 460);
    onZ(g, c, P, 300, () => doorS(g, XS[i] - 230, 340, 720, 0.6, L * 0.9));
    onZ(g, c, P, 140, () => {
      if (kb > 0.01) { g.save(); g.translate(XS[i] - 230, 0); g.scale(kb, kb); gymBag(g, 0, 0.8, L); g.restore(); }
      drawerS(g, XS[i] + 270, 300, 360, op, L);
      if (dP > 0.01 && dP < 0.99) { g.save(); g.globalAlpha *= 1 - sm(dP, 0.8, 1); D.phone(g, XS[i] + 280, mix(-700, -230, dP), 90, 170, L, (g2, w, h) => { g2.fillStyle = 'rgba(23,29,41,1)'; g2.fillRect(0, 0, w, h); }); g.restore(); }
    }); },
  // 7: you're not automating your whole life (a house whose lights switch on and off by themselves) / just not solving the same problem twice (solve it once, stamp it every time)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), k = swapK(t, B.just7), run = sm(t, T.solving - 0.4, T.solving), kk = Math.max(0, (t - T.solving + 0.4) * 1.4), ph = kk % 1, press = run > 0 ? Math.max(0, Math.sin(ph * Math.PI * 2 - 0.6)) ** 3 : 0; light(g, c, t, P, i, L, 480);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => D.house(g, XS[i], 0, 440, L, (Math.sin((t - LS(i)) * 9) > 0 ? 0.8 : 0.1) * sm(t, B.whole - 0.3, B.whole)));
      enter(g, XS[i], 0, k, () => {
        for (let j = -1; j < 4; j++) { const x = XS[i] - 600 + (j + ph * run) * 300 + 300, marked = x > XS[i] + 20; if (x < XS[i] - 560 || x > XS[i] + 560) continue; D.rrect(g, x - 110, -40, 220, 34, 6); g.fillStyle = D.col(D.K.card, L * 0.75); g.fill(); if (marked && run > 0.5) { g.fillStyle = `rgba(57,125,255,${0.85 * L})`; g.fillRect(x - 80, -30, 160, 12); } }
        stampS(g, XS[i], press * run, L);
        if (pulse(t, T.twice, 0.4) > 0.05) halo(g, XS[i], -60, 180, 0.4 * pulse(t, T.twice, 0.4) * L, BLUE);
      });
    }); },
  // 8: discipline asks you to make the right call over and over (twelve switches flicking) / a good system asks you less often (they become one)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), merge = sm(t, T.system - 0.3, T.less + 0.3); light(g, c, t, P, i, L, 560);
    onZ(g, c, P, 140, () => {
      for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
        const j = r * 4 + q, x0 = XS[i] + (q - 1.5) * 200, y0 = -180 - r * 170, x = mix(x0, XS[i], merge), y = mix(y0, -350, merge), a = pop(t, LS(i) - 0.2 + j * 0.08);
        const on = t > LS(i) + 0.6 ? (Math.sin(t * (4 + 0.6 * (t - LS(i))) + j * 1.7) > 0 ? 1 : 0) : 0;
        if (a <= 0.01) continue; g.save(); g.globalAlpha *= clamp(a) * (j === 5 ? 1 : 1 - merge); switchT(g, x, y, 0.9 + (j === 5 ? 0.8 * merge : 0), j === 5 && merge > 0.5 ? 1 : on * (1 - merge), L); g.restore();
      }
      halo(g, XS[i], -350, 260, 0.4 * merge * L, BLUE);
    }); },
  // 9: stop relying on perfect decisions (a die keeps rolling) / build a life where the good ones come easy (one push, and the dominoes run on their own)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7), t0 = T.build - 0.2, k = swapK(t, t0 - 0.2), rl = (t - LS(i)) * 5; light(g, c, t, P, i, L, 560);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => Pl.die(g, XS[i] + Math.sin(rl * 0.3) * 160, -110 - Math.abs(Math.sin(rl * 0.6)) * 160, 210, rl * 0.9, 1 + (Math.floor(rl * 0.6) % 6), L));
      enter(g, XS[i], 0, k, () => { for (let j = 0; j < 7; j++) { const x = XS[i] - 480 + j * 140, f = sm(t, t0 + j * 0.22, t0 + j * 0.22 + 0.32), last = j === 6; domino(g, x, last ? 0 : f * 1.0, L, last ? sm(t, T.easy - 0.4, T.easy) : f); } halo(g, XS[i] + 420, -110, 220, 0.45 * sm(t, T.easy - 0.4, T.easy + 0.6) * L, BLUE); });
    }); },
];
