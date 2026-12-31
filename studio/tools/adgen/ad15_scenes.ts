const CR_CLOCK = crowd(31, 280, 210, 60, 230, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 360);
const CR_CLIP = crowd(32, 280, 220, 70, 230, 0.72, (r, c, x) => r < 2 && Math.abs(x) < 560);
const CR_LAP = crowd(33, 520, 250, 50, 330, 0.7, (r, c, x) => r < 1 && Math.abs(x) < 700);
const CR_NUM = crowd(34, 420, 260, 40, 360, 0.6, (r, c, x) => r < 2 && Math.abs(x) < 500);
const CR_ENV = crowd(35, 260, 190, 70, 250, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 360);
const CR_BED = crowd(36, 340, 260, 50, 380, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 460);
const cursor = (g: G, x: number, y: number, s: number, a: number) => {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 44); g.lineTo(11, 34); g.lineTo(19, 52); g.lineTo(27, 48); g.lineTo(19, 31); g.lineTo(33, 31); g.closePath();
  g.fillStyle = S.K.card; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fill(); g.shadowBlur = 0; g.lineWidth = 2.5; g.strokeStyle = S.K.navy; g.stroke(); g.restore();
};
const cnt = (t: number, a: number, b: number, n0: number, n1: number) => Math.round(mix(n0, n1, ease((t - a) / Math.max(0.2, b - a))));
const pct = (t: number) => Math.min(99, 99 * ease((t - 0.15) / 1.35));
const near = <T extends {r: number}>(q: T, rows: number) => q.r < rows;
const hm = (mins: number) => { const h = Math.floor(mins / 60), m = Math.round(mins % 60); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`; };
const ringLines = (g: G, x: number, y: number, s: number, t: number, a: number) => {
  if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.strokeStyle = S.K.glow; g.lineWidth = 5 * s; g.lineCap = 'round';
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const r = (130 + k * 34) * s, ph = (t * 6 + k) % 1; g.globalAlpha = a * (1 - ph); g.beginPath(); g.arc(x, y, r + ph * 20 * s, sd < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, sd < 0 ? Math.PI * 1.2 : Math.PI * 0.2); g.stroke(); }
  g.restore();
};
const shake = (t: number, a: number, b: number) => (t > a && t < b ? Math.sin(t * 70) * 9 : 0);
const SC: Scene[] = [
  { // 0 every night, a deal with tomorrow's version of you: a sea of beds, the clock at 11:47
    from: -1, to: LS(1) - 0.1,
    items: (t) => {
      const it: Item[] = CR_BED.map((q) => ({k: 'bed', x: q.x, z: q.z, b: fogB(q.z, 0.42 + 0.1 * q.j)}));
      it.push({k: 'bed', x: -120, z: 60, sc: 2.0, b: 0.9, hero: true});
      it.push({k: 'clock', o: {h: 11, m: 47}, x: 260, z: 0, sc: 1.4, b: 1, hero: true});
      it.push({k: 'moon', x: 0, z: 600, y: 900, sc: 1.6, b: 0.9});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const d = wd(0, 'deal');
        pill(g, x - 260 * s, y - 470 * s, 'Tonight', a * clamp(pop(t, d - 0.5)), 44 * s);
        dash(g, x - 150 * s, y - 470 * s, x + 130 * s, y - 470 * s, a * 0.8, ease((t - d + 0.2) / 0.5), 3 * s);
        pill(g, x + 260 * s, y - 470 * s, 'Tomorrow', a * clamp(pop(t, d + 0.2)), 44 * s, true);
        I.label(g, '11:47 PM', x + 260 * s, y + 60 * s, a, 24 * s, true);
      }});
      return it;
    },
  },
  { // 1 tomorrow you'll wake up earlier: every alarm in the sea set back
    from: LS(1) - 0.3, to: LS(2) - 0.1,
    items: (t) => {
      const m = mix(450, 360, ease((t - wd(1, 'earlier') + 0.4) / 0.9));
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 6, m: 0}, x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.1 * q.j)}));
      it.push({k: 'clock', o: {h: Math.floor(m / 60), m: Math.round(m % 60 / 5) * 5}, x: 0, z: 0, sc: 2.1, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => pill(g, x + 280 * s, y - 470 * s, 'Earlier', a * clamp(pop(t, wd(1, 'earlier') - 0.1)), 46 * s, true)});
      return it;
    },
    counter: (t) => ['Alarm', hm(mix(450, 360, ease((t - wd(1, 'earlier') + 0.4) / 0.9)))],
  },
  { // 2 then morning comes: the moon sets, a glow on the horizon, every alarm rings
    from: LS(2) - 0.3, to: LS(3) - 0.1,
    items: (t) => {
      const ring = t > wd(2, 'comes') - 0.1;
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 6, m: 0}, x: q.x + (ring && q.r < 10 ? Math.sin(t * 60 + q.j * 9) * 5 : 0), z: q.z, b: fogB(q.z, 0.55 + 0.1 * q.j)}));
      it.push({k: 'clock', o: {h: 6, m: 0}, x: shake(t, wd(2, 'comes') - 0.1, 99), z: 0, sc: 2.1, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 9000, b: 1, draw: (g, x, y, s, a) => {
        const up = sm(t, LS(2), LE(2) + 0.4); g.save(); g.globalCompositeOperation = 'lighter'; const r = 900;
        const gr = g.createRadialGradient(540, y, 0, 540, y, r); gr.addColorStop(0, `rgba(141,181,255,${0.32 * up * a})`); gr.addColorStop(1, 'rgba(141,181,255,0)'); g.fillStyle = gr; g.fillRect(0, y - r, 1080, r * 1.2); g.restore();
      }});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => ringLines(g, x, y - 2.1 * 190 * 0.52 * s, 2.1 * s * 0.75, t, a * sm(t, wd(2, 'comes') - 0.1, wd(2, 'comes') + 0.2))});
      return it;
    },
    counter: (t) => ['Alarm', '6:00'],
  },
  { // 3 already negotiating before your feet touch the floor: snooze, snooze, snooze
    from: LS(3) - 0.3, to: LS(4) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 6, m: 45}, x: q.x, z: q.z, b: fogB(q.z, 0.45)}));
      const m = mix(360, 405, ease((t - LS(3) - 0.2) / (LE(3) - LS(3))));
      it.push({k: 'bed', x: 0, z: 60, sc: 1.7, b: 0.95, hero: true});
      it.push({k: 'clock', o: {h: 6, m: Math.round(m % 60 / 5) * 5}, x: 330, z: -10, sc: 1.3, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const P: [string, number][] = [['Snooze', 0], ['5 more minutes', 1], ['Snooze', 2], ["I'll start at 7", 3]];
        P.forEach(([tx, k]) => { const at0 = LS(3) + 0.3 + k * 0.85, u = pop(t, at0); pill(g, x + (k % 2 ? 150 : -170) * s, y - (330 + k * 92) * s, tx, a * clamp(u), 46 * s * Math.max(0.01, u), k === 3); });
        I.label(g, 'Feet on the floor', x - 80 * s, y + 60 * s, a * sm(t, wd(3, 'floor') - 0.4, wd(3, 'floor')), 24 * s, true);
      }});
      return it;
    },
    counter: (t) => ['Still in bed', hm(mix(360, 405, ease((t - LS(3) - 0.2) / (LE(3) - LS(3)))))],
  },
  { // 4 not your alarm, not how badly you want it: both ticked, both fine
    from: LS(4) - 0.3, to: LS(5) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 6, m: 0}, x: q.x, z: q.z, b: fogB(q.z, 0.4)}));
      it.push({k: 'clock', o: {h: 6, m: 0}, x: -250, z: 0, sc: 1.6, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const al = wd(4, 'alarm'), wn = wd(4, 'want'), f = ease((t - wn + 0.3) / 0.8);
        pill(g, x - 250 * s, y - 440 * s, 'Alarm works', a * clamp(pop(t, al - 0.1)), 44 * s);
        I.tick(g, x - 250 * s, y - 520 * s, 1.0 * s, (t - al) / 0.4, a, false);
        const bx = x + 250 * s, w = 150 * s, h = 560 * s;
        g.save(); g.globalAlpha = a * sm(t, wd(4, 'badly') - 0.5, wd(4, 'badly')); g.strokeStyle = S.K.card; g.lineWidth = 6 * s; S.rr(g, bx - w / 2, y - h, w, h, w * 0.3); g.stroke();
        const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, S.K.glow); gr.addColorStop(1, S.K.blue); g.fillStyle = gr; g.shadowColor = S.K.blue; g.shadowBlur = 24; S.rr(g, bx - w / 2 + 8 * s, y - (h - 14 * s) * f - 6 * s, w - 16 * s, (h - 14 * s) * f, 12 * s); g.fill(); g.restore();
        pill(g, bx, y - h - 70 * s, 'Want to change', a * clamp(pop(t, wn)), 44 * s);
        I.tick(g, bx, y - h - 170 * s, 1.0 * s, (t - wn - 0.5) / 0.4, a, false);
      }});
      return it;
    },
    counter: (t) => ['The problem?', t < wd(4, 'want') ? 'Your alarm?' : t < wd(4, 'change') ? 'Willpower?' : 'Neither'],
  },
  { // 5 a morning built for an ideal you, not how you actually operate
    from: LS(5) - 0.3, to: LS(6) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CLIP.map((q) => ({k: 'clip', x: q.x, z: q.z, b: fogB(q.z, 0.45 + 0.1 * q.j)}));
      it.push({k: 'clip', x: -260, z: 0, sc: 2.3, b: 1 - 0.45 * sm(t, wd(5, 'not') - 0.2, wd(5, 'not') + 0.4), hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const id = wd(5, 'ideal'), nt = wd(5, 'not');
        pill(g, x - 260 * s, y - 640 * s, 'Ideal you', a * clamp(pop(t, id - 0.1)), 46 * s);
        ['5:00 Gym', '5:45 Journal', '6:15 Cold shower'].forEach((tx, k) => pill(g, x - 260 * s, y - (430 - k * 120) * s, tx, a * clamp(pop(t, id + 0.15 + k * 0.25)) * (1 - 0.5 * sm(t, nt, nt + 0.4)), 34 * s));
        I.cross(g, x - 260 * s, y - 290 * s, 2.8 * s, (t - nt - 0.1) / 0.45, a, 8 * s);
        const ac = wd(5, 'actually');
        pill(g, x + 270 * s, y - 640 * s, 'Actual you', a * clamp(pop(t, ac - 0.6)), 46 * s, true);
        ['Kids', 'Inbox', 'Commute'].forEach((tx, k) => it2(g, x + 270 * s, y - (430 - k * 130) * s, s * 1.25, tx, a * clamp(pop(t, ac - 0.4 + k * 0.22))));
      }});
      return it;
    },
  },
  { // 6 a free, one on one call: two laptops, one call between them
    from: LS(6) - 0.3, to: LS(7) - 0.1,
    items: (t) => {
      const fade = 1 - sm(t, wd(6, 'one') - 0.3, wd(6, 'one') + 0.8);
      const it: Item[] = fade > 0.01 ? CR_LAP.map((q) => ({k: 'laptop', x: q.x, z: q.z, b: fogB(q.z, 0.45) * fade})) : [];
      const live = sm(t, wd(6, 'call') - 0.3, wd(6, 'call'));
      it.push({k: 'laptop', o: {bars: false, screen: live > 0.5 ? '#171D29' : undefined}, x: -290, z: 0, sc: 1.5, b: 1, hero: true}, {k: 'laptop', o: {bars: false, screen: live > 0.5 ? '#171D29' : undefined}, x: 290, z: 0, sc: 1.5, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        for (const sd of [-1, 1]) { g.save(); g.globalAlpha = a * live; g.fillStyle = S.K.glow; g.shadowColor = S.K.blue; g.shadowBlur = 30; g.beginPath(); g.arc(x + sd * 290 * s, y - 170 * s, 34 * s, 0, Math.PI * 2); g.fill(); g.restore(); }
        dash(g, x - 150 * s, y - 330 * s, x + 150 * s, y - 330 * s, a * 0.8, sm(t, wd(6, 'one#2') - 0.2, wd(6, 'one#2') + 0.3), 3 * s);
        pill(g, x, y - 420 * s, 'Free', a * clamp(pop(t, wd(6, 'free'))), 48 * s, true);
      }});
      return it;
    },
  },
  { // 7 your mornings, your daily demands, the patterns: a clock face of the first hours
    from: LS(7) - 0.3, to: LS(8) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 7, m: 30}, x: q.x, z: q.z, b: fogB(q.z, 0.35)}));
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const cx = x, cy = y - 430 * s, R = 300 * s;
        g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(201,209,222,0.35)'; g.lineWidth = 4 * s; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
        for (let k = 0; k < 12; k++) { const an = k / 12 * Math.PI * 2 - Math.PI / 2; g.fillStyle = S.K.line; g.fillRect(cx + Math.cos(an) * (R - 26 * s) - 3 * s, cy + Math.sin(an) * (R - 26 * s) - 3 * s, 6 * s, 6 * s); }
        const seg: [number, number, string, string][] = [[6, 7, 'Mornings', 'mornings'], [7, 8.5, 'Demands', 'demands'], [8.5, 9.5, 'Patterns', 'patterns']];
        seg.forEach(([h0, h1, tx, key], k) => {
          const at0 = wd(7, key) - 0.2, u = ease((t - at0) / 0.6); if (u <= 0) return;
          const a0 = h0 / 12 * Math.PI * 2 - Math.PI / 2, a1 = a0 + (h1 - h0) / 12 * Math.PI * 2 * u;
          g.strokeStyle = k === 2 ? S.K.blue : S.K.glow; g.shadowColor = S.K.blue; g.shadowBlur = 20; g.lineWidth = 26 * s; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.stroke(); g.shadowBlur = 0;
          const am = (a0 + a0 + (h1 - h0) / 12 * Math.PI * 2) / 2; pill(g, cx + Math.cos(am) * (R + 170 * s), cy + Math.sin(am) * (R + 90 * s), tx, clamp(pop(t, at0 + 0.2)), 44 * s, k === 2);
        });
        g.restore();
        I.txt(g, hm(mix(360, 570, ease((t - LS(7)) / (LE(7) - LS(7))))), cx, cy, 70 * s, a, {w: 300});
      }});
      return it;
    },
  },
  { // 8 no copied 5 a.m. routine, no unrealistic checklist
    from: LS(8) - 0.3, to: LS(9) - 0.1,
    items: (t) => {
      const sw = sm(t, wd(8, 'unrealistic') - 0.4, wd(8, 'unrealistic'));
      const it: Item[] = CR_NUM.map((q) => ({k: 'num', o: {text: '5:00'}, x: q.x, z: q.z, b: fogB(q.z, 0.45) * (1 - sw)}));
      if (sw > 0) for (const q of CR_CLIP) it.push({k: 'clip', x: q.x, z: q.z, b: fogB(q.z, 0.4) * sw});
      it.push({k: 'num', o: {text: '5:00'}, x: 0, z: 0, sc: 1.6, b: 1 - sw, hero: true});
      if (sw > 0) it.push({k: 'clip', x: 0, z: 0, sc: 2.0, b: sw, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        I.cross(g, x, y - 150 * s, 2.4 * s, (t - wd(8, 'routine') + 0.1) / 0.4, a * (1 - sw), 9 * s);
        I.cross(g, x, y - 230 * s, 3 * s, (t - wd(8, 'checklist') + 0.05) / 0.4, a * sw, 9 * s);
        pill(g, x + 280 * s, y - 380 * s, 'Copied', a * clamp(pop(t, wd(8, 'copied'))) * (1 - sw), 44 * s);
      }});
      return it;
    },
  },
  { // 9 a practical morning system, built around your actual life: three blocks stack into it
    from: LS(9) - 0.3, to: LS(10) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 7, m: 10}, x: q.x, z: q.z, b: fogB(q.z, 0.35)}));
      const B: [string, string][] = [['7:10 Up', 'practical'], ['Water', 'system'], ['First task', 'actual']];
      B.forEach(([tx, key], k) => { const at0 = wd(9, key) - 0.25, u = ease((t - at0) / 0.5); if (u <= 0) return; it.push({k: 'block', o: {text: tx, blue: k === 2}, x: 0, z: -k * 3, y: k * 135 + (1 - u) * 400, sc: 1.75, b: u, hero: true}); });
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        B.forEach(([, key], k) => I.tick(g, x + 230 * s, y - (k * 135 + 105) * s, 0.9 * s, (t - wd(9, key) - 0.3) / 0.4, a, false));
        pill(g, x, y - 560 * s, 'Start tomorrow', a * clamp(pop(t, wd(9, 'right') - 0.3)), 40 * s, true);
      }});
      return it;
    },
    counter: (t) => (t > wd(9, 'system') - 0.3 ? ['Your system', `${Math.min(3, 1 + Math.floor(Math.max(0, t - wd(9, 'practical')) / Math.max(0.3, (wd(9, 'actual') - wd(9, 'practical')) / 2)))} steps`] : null),
  },
  { // 10 the call is completely free
    from: LS(10) - 0.3, to: LS(11) - 0.1,
    items: (t) => {
      const it: Item[] = CR_NUM.map((q) => ({k: 'num', o: {text: '$0'}, x: q.x, z: q.z, b: fogB(q.z, 0.4)}));
      it.push({k: 'num', o: {text: '$0'}, x: 0, z: 0, sc: 1.8, b: 1, hero: true});
      return it;
    },
  },
  { // 11 something extra at the end, at a price that makes sense: the sealed envelope
    from: LS(11) - 0.3, to: LS(12) - 0.1,
    items: (t) => {
      const it: Item[] = CR_ENV.map((q) => ({k: 'env', x: q.x, z: q.z, b: fogB(q.z, 0.45)}));
      const u = pop(t, wd(11, 'extra') - 0.2);
      it.push({k: 'env', x: 0, z: 0, sc: 2.2 * Math.max(0.01, u), b: clamp(u), hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const sa = a * clamp(u); if (sa > 0.01) { g.save(); g.globalAlpha = sa; g.fillStyle = S.K.blue; g.shadowColor = S.K.blue; g.shadowBlur = 26; g.beginPath(); g.arc(x, y - 130 * s, 46 * s, 0, Math.PI * 2); g.fill(); g.restore(); I.star4?.(g, x, y - 130 * s, 26 * s, sa); }
        pill(g, x, y - 440 * s, 'At the end', a * clamp(pop(t, wd(11, 'end'))), 44 * s);
        pill(g, x + 220 * s, y + 70 * s, 'A fair price', a * clamp(pop(t, wd(11, 'sense') - 0.2)), 34 * s, true);
      }});
      return it;
    },
  },
  { // 12 stop restarting every Monday: a long row of Mondays, each a restart, until the line runs on
    from: LS(12) - 0.3, to: LS(13) - 0.1,
    items: (t) => {
      const it: Item[] = [], mo = wd(12, 'monday'), go = sm(t, mo - 0.1, mo + 0.8);
      for (let r = 0; r < 40; r++) { const z = 60 + r * 260; it.push({k: r < 1 ? 'calS' : 'cal', o: {text: 'M'}, x: 0, z, sc: 1.3, b: fogB(z, 0.8), hero: r < 1}); for (const sx of [-1, 1]) for (let c = 1; c < 4; c++) it.push({k: 'cal', o: {text: 'TWTFSS'[(c - 1) * 2 + (sx > 0 ? 1 : 0)]}, x: sx * c * 230, z, sc: 1.1, b: fogB(z, 0.3)}); if (r < 14) it.push({k: 'dyn', x: 0, z: z - 1, y: 210, b: 1, draw: (g, x, y, s, a) => { I.ring(g, x, y, 34 * s, 0.8, a * fogB(z, 1.2) * (1 - go)); }}); }
      it.push({k: 'dyn', x: 0, z: 59, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const far = proj(cam(t), 0, 0, 10000);
        g.save(); g.globalAlpha = a * go; g.strokeStyle = S.K.glow; g.shadowColor = S.K.blue; g.shadowBlur = 20; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(mix(x, far.x, go), mix(y + 4, far.y, go)); g.stroke(); g.restore();
      }});
      return it;
    },
    counter: (t) => ['Mondays restarted', String(t < wd(12, 'monday') ? cnt(t, LS(12), wd(12, 'monday'), 1, 23) : 23)],
  },
  { // 13 click see details
    from: LS(13) - 0.3, to: AT + 0.6,
    items: (t) => {
      const it: Item[] = CR_CLOCK.map((q) => ({k: 'clock', o: {h: 7, m: 10}, x: q.x, z: q.z, b: fogB(q.z, 0.28)}));
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const u = pop(t, LS(13) - 0.1), ck = wd(13, 'click'), press = 1 - 0.06 * Math.exp(-Math.pow((t - ck - 0.35) / 0.08, 2));
        pill(g, x, y - 260 * s, 'See details', a * clamp(u), 64 * s * Math.max(0.01, u) * press, true);
        const go = ease((t - LS(13)) / 0.5); cursor(g, x + mix(320, 90, go) * s, y - mix(60, 230, go) * s, 1.8 * s, a * sm(t, LS(13), LS(13) + 0.3));
        const rp = clamp((t - ck - 0.35) / 0.7); if (rp > 0 && rp < 1) I.ring(g, x, y - 260 * s, (180 + 260 * rp) * s, 1, a * (1 - rp) * 0.6);
      }});
      return it;
    },
  },
];
/** a lit block for the 'actual' column, drawn in screen space */
function it2(g: G, x: number, y: number, s: number, tx: string, a: number) {
  if (a <= 0.01) return; const w = 250 * s, h = 80 * s; g.save(); g.globalAlpha = a; S.rr(g, x - w / 2, y - h / 2, w, h, 16 * s);
  const gr = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); gr.addColorStop(0, S.K.glow); gr.addColorStop(1, S.K.blue); g.fillStyle = gr; g.shadowColor = S.K.blue; g.shadowBlur = 22; g.fill(); g.shadowBlur = 0;
  g.fillStyle = S.K.card; g.font = `600 ${34 * s}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tx, x, y + 1); g.restore();
}
