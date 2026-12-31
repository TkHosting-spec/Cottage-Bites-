const CR_LAP = crowd(11, 300, 230, 60, 330, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 420);
const CR_SHOP = crowd(12, 380, 300, 40, 320, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 440);
const CR_ENV = crowd(13, 260, 190, 70, 250, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 360);
const CR_BUB = crowd(14, 280, 220, 60, 270, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 380);
const CR_NOTE = crowd(15, 260, 190, 80, 210, 0.72, (r, c, x) => r < 2 && Math.abs(x) < 320);
const CR_PHONE = crowd(16, 260, 200, 70, 175, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 260);
const CR_CHAIR = crowd(17, 520, 260, 50, 230, 0.7, (r, c, x) => r < 1 && Math.abs(x) < 700);
const CR_BAR = crowd(18, 320, 270, 34, 270, 0.7, (r, c, x) => r < 1 && Math.abs(x) < 360);
const CR_COIN = crowd(19, 240, 150, 110, 170, 0.72, (r, c, x) => r < 2 && Math.abs(x) < 260);
const CR_CAL = crowd(20, 300, 200, 60, 190, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 520);
const cursor = (g: G, x: number, y: number, s: number, a: number) => {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = clamp(a); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 44); g.lineTo(11, 34); g.lineTo(19, 52); g.lineTo(27, 48); g.lineTo(19, 31); g.lineTo(33, 31); g.closePath();
  g.fillStyle = S.K.card; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10; g.fill(); g.shadowBlur = 0; g.lineWidth = 2.5; g.strokeStyle = S.K.navy; g.stroke(); g.restore();
};
const cnt = (t: number, a: number, b: number, n0: number, n1: number) => Math.round(mix(n0, n1, ease((t - a) / Math.max(0.2, b - a))));
const pct = (t: number) => Math.min(99, 99 * ease((t - 0.15) / 1.35));
const near = <T extends {r: number}>(q: T, rows: number) => q.r < rows;
const SC: Scene[] = [
  { // 0-1 the laptop at 99%; then the whole sea of them, every bar stopped just short
    from: -1, to: LS(2) - 0.1,
    items: (t) => {
      const it: Item[] = CR_LAP.map((q) => ({k: 'laptop', x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.12 * q.j)}));
      const al = sm(t, LS(1) + 0.2, LS(1) + 1.0);
      if (al > 0) for (const q of CR_LAP) if (near(q, 8)) {
        const f = 0.84 + 0.14 * q.j, u = ease((t - LS(1) - 0.2 - q.j * 0.7) / 0.9);
        it.push({k: 'dyn', x: q.x, z: q.z - 1, y: 270, b: 1, draw: (g, x, y, s, a) => {
          const w = 200 * s, hh = Math.max(2, 16 * s); g.save(); g.globalAlpha = a * al * fogB(q.z, 1.3);
          S.rr(g, x - w / 2, y, w, hh, hh / 2); g.fillStyle = S.K.dim; g.fill(); S.rr(g, x - w / 2, y, w * f * u, hh, hh / 2); g.fillStyle = S.K.line; g.fill(); g.restore();
        }});
      }
      it.push({k: 'laptop', x: 0, z: 0, sc: 1.7, b: 1, hero: true, o: {bars: false}});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const W = 280 * 1.7 * s, H = 190 * 1.7 * s, f = pct(t) / 100, bx = x - W * 0.3, by = y - H * 0.55, bw = W * 0.6, bh = 24 * s;
        g.save(); g.globalAlpha = a; S.rr(g, bx, by, bw, bh, bh / 2); g.fillStyle = S.K.dim; g.fill(); S.rr(g, bx, by, bw * f, bh, bh / 2); g.fillStyle = S.K.blue; g.shadowColor = S.K.blue; g.shadowBlur = 22; g.fill(); g.restore();
        I.txt(g, `${Math.floor(pct(t))}%`, x, by - 46 * s, 52 * s, a * sm(t, LS(1) - 0.3, LS(1) + 0.2), {w: 600});
        I.label(g, 'Almost done', x, by + 70 * s, a * 0.9, 24 * s, true);
      }});
      return it;
    },
    counter: (t) => (t < LS(1) - 0.15 ? ['Almost done', `${Math.floor(pct(t))}%`] : null),
  },
  { // 2 almost started the business: a street of shops that never open
    from: LS(2) - 0.3, to: LS(3) - 0.1,
    items: (t) => {
      const it: Item[] = CR_SHOP.map((q) => ({k: 'shop', x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.1 * q.j)}));
      for (const q of CR_SHOP) if (near(q, 5)) it.push({k: 'dyn', x: q.x, z: q.z - 1, y: 270, b: 1, draw: (g, x, y, s, a) => pill(g, x, y, 'Soon', a * fogB(q.z, 1.2) * sm(t, LS(2) + q.j * 0.8, LS(2) + q.j * 0.8 + 0.3), 30 * s)});
      it.push({k: 'shop', x: 0, z: 0, sc: 1.6, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const u = pop(t, wd(2, 'started') - 0.1); pill(g, x, y - 440 * s, 'Opening soon', a * clamp(u), 40 * s * Math.max(0.01, u));
        I.cross(g, x + 230 * s, y - 520 * s, 0.8 * s, (t - wd(2, 'business') - 0.25) / 0.4, a, 7 * s);
      }});
      return it;
    },
    counter: (t) => ['Ideas', String(cnt(t, LS(2), LE(2) + 0.2, 1, 14))],
  },
  { // 3 almost sent the application: the cursor stops short of Send
    from: LS(3) - 0.3, to: LS(4) - 0.1,
    items: (t) => {
      const it: Item[] = CR_ENV.map((q) => ({k: 'env', x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.12 * q.j)}));
      it.push({k: 'env', x: 0, z: 0, sc: 1.9, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const bx = x + 130 * s, by = y - 380 * s;
        pill(g, bx, by, 'Send', a * sm(t, LS(3), LS(3) + 0.3), 44 * s, true);
        const go = ease((t - LS(3) - 0.2) / 0.9), back = ease((t - wd(3, 'application')) / 0.8), d = mix(380, 60, go) + 260 * back;
        cursor(g, bx + d * s * 0.7, by + d * s * 0.5, 1.5 * s, a * sm(t, LS(3), LS(3) + 0.3));
        I.label(g, 'Draft saved', x - 120 * s, y - 470 * s, a * sm(t, wd(3, 'application'), wd(3, 'application') + 0.4), 24 * s, true);
      }});
      return it;
    },
    counter: (t) => ['Drafts', String(cnt(t, LS(3), LE(3) + 0.2, 1, 37))],
  },
  { // 4 almost had the difficult conversation: typing… then deleted
    from: LS(4) - 0.3, to: LS(5) - 0.1,
    items: (t) => {
      const it: Item[] = CR_BUB.map((q) => ({k: 'bubble', x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.12 * q.j)}));
      it.push({k: 'bubble', x: 0, z: 0, sc: 1.8, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const typed = sm(t, LS(4) + 0.2, LS(4) + 0.5), del = sm(t, wd(4, 'conversation') - 0.1, wd(4, 'conversation') + 0.4);
        pill(g, x, y - 400 * s, 'We need to talk', a * typed * (1 - del), 40 * s);
        if (del > 0) { g.save(); g.globalAlpha = a * del * (1 - sm(t, LE(4), LE(4) + 0.3)); g.strokeStyle = S.K.glow; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x - 210 * s, y - 400 * s); g.lineTo(x - 210 * s + 420 * s * del, y - 400 * s); g.stroke(); g.restore(); }
        I.label(g, del > 0.5 ? 'Deleted' : 'Typing…', x, y - 330 * s, a * typed, 24 * s, true);
      }});
      return it;
    },
    counter: (t) => ['Unsent', String(cnt(t, LS(4), LE(4) + 0.2, 1, 12))],
  },
  { // 5 every delay has a reasonable explanation: reasons orbit the calendar, each one ticked
    from: LS(5) - 0.3, to: LS(6) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CAL.map((q) => ({k: 'cal', o: {text: String(1 + Math.floor(q.j * 28))}, x: q.x, z: q.z, b: fogB(q.z, 0.5)}));
      it.push({k: 'cal', o: {text: '?'}, x: 0, z: 0, sc: 2.6, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const R: [string, number, number][] = [['Busy', -330, -470], ['Not ready yet', 300, -560], ['After payday', -300, -660], ['Next month', 320, -380]];
        R.forEach(([tx, dx, dy], k) => {
          const at0 = LS(5) + 0.15 + k * 0.42, u = pop(t, at0); if (u <= 0) return;
          dash(g, x + dx * s * 0.35, y + dy * s * 0.6, x + dx * s * 0.8, y + dy * s, a * 0.6, ease((t - at0) / 0.3), 3 * s);
          pill(g, x + dx * s, y + dy * s, tx, a * clamp(u), 34 * s * Math.max(0.01, u));
          I.tick(g, x + dx * s + (dx > 0 ? 170 : -170) * s, y + dy * s - 40 * s, 0.7 * s, (t - at0 - 0.25) / 0.4, a, false);
        });
      }});
      return it;
    },
    counter: (t) => ['Reasons', String(Math.min(4, Math.max(1, 1 + Math.floor((t - LS(5) - 0.15) / 0.42))))],
  },
  { // 6 the bigger picture: every attempt, week after week, stops at the same step
    from: LS(6) - 0.3, to: LS(7) - 0.1, grid: 1,
    items: (t) => {
      const it: Item[] = [];
      for (let r = 0; r < 44; r++) for (let c = 0; c < 5; c++) {
        const z = -150 + r * 240, x = (c - 2) * 180, on = sm(t, LS(6) + 0.3 + r * 0.04, LS(6) + 0.6 + r * 0.04);
        const stop = c === 3, after = c === 4;
        it.push({k: stop && on > 0.5 ? 'calS' : 'cal', o: {text: String(c + 1)}, x, z, b: after ? fogB(z, 0.18) : stop ? fogB(z, mix(0.5, 1.1, on)) : fogB(z, 0.55), hero: stop && on > 0.5});
        if (stop && on > 0.3 && r < 18) it.push({k: 'dyn', x, z: z - 1, y: 160, b: 1, hero: true, draw: (g, x2, y2, s2, a2) => I.cross(g, x2, y2, 0.5 * s2, (on - 0.3) / 0.7, a2 * fogB(z, 1.2), 5 * s2)});
      }
      it.push({k: 'dyn', x: 180, z: -151, y: 330, b: 1, hero: true, draw: (g, x, y, s, a) => pill(g, x, y, 'Stopped here', a * sm(t, wd(6, 'pattern') - 0.3, wd(6, 'pattern') + 0.1), 30 * s, true)});
      return it;
    },
    counter: (t) => ['Every attempt', `Step ${t < wd(6, 'picture') ? cnt(t, LS(6), wd(6, 'picture'), 1, 4) : 4}`],
  },
  { // 7 preparing for a life you're not living: the checklist is all done except Start
    from: LS(7) - 0.3, to: LS(8) - 0.1,
    items: (t) => {
      const it: Item[] = CR_NOTE.map((q) => ({k: 'note', x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.12 * q.j)}));
      it.push({k: 'clip', x: 0, z: 0, sc: 2.1, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const W = 170 * 2.1 * s, H = 230 * 2.1 * s, rows = ['Plan', 'Research', 'Course', 'Tools', 'Start'];
        rows.forEach((tx, i) => {
          const ry = y - H + H * (0.2 + i * 0.15) + W * 0.05, at0 = LS(7) + 0.3 + i * 0.35;
          pill(g, x + W * 0.5 + 150 * s, ry, tx, a * clamp(pop(t, at0)), 40 * s, i === 4);
          if (i < 4) I.tick(g, x - W * 0.31, ry, 0.7 * s, (t - at0 - 0.15) / 0.35, a, false);
          else { const bl = 0.5 + 0.5 * Math.sin(t * 7); g.save(); g.globalAlpha = a * bl * sm(t, at0, at0 + 0.3); g.strokeStyle = S.K.blue; g.lineWidth = 5 * s; g.strokeRect(x - W * 0.36 - 4 * s, ry - W * 0.05 - 4 * s, W * 0.1 + 8 * s, W * 0.1 + 8 * s); g.restore(); }
        });
      }});
      return it;
    },
  },
  { // 8 another motivational video won't change that: a sea of phones playing videos
    from: LS(8) - 0.3, to: LS(9) - 0.1,
    items: (t) => {
      const it: Item[] = CR_PHONE.map((q) => ({k: 'phone', o: {play: true}, x: q.x, z: q.z, b: fogB(q.z, 0.5 + 0.1 * q.j)}));
      it.push({k: 'phone', o: {play: true}, x: 0, z: 0, sc: 2.3, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        I.cross(g, x, y - 290 * s, 3 * s, (t - wd(8, 'change') + 0.1) / 0.45, a, 9 * s);
        pill(g, x + 240 * s, y - 600 * s, 'Motivation', a * clamp(pop(t, wd(8, 'motivational') - 0.1)), 42 * s);
      }});
      return it;
    },
    counter: (t) => ['Videos watched', String(cnt(t, LS(8), LE(8), 1, 480))],
  },
  { // 9 one on one: a room of empty chairs empties to two, facing each other
    from: LS(9) - 0.3, to: LS(10) - 0.1,
    items: (t) => {
      const fade = 1 - sm(t, wd(9, 'one') - 0.3, wd(9, 'one') + 0.9);
      const it: Item[] = fade > 0.01 ? CR_CHAIR.map((q) => ({k: 'chair', x: q.x, z: q.z, b: fogB(q.z, 0.5) * fade})) : [];
      it.push({k: 'chair', x: -300, z: 0, sc: 1.9, b: 1, hero: true}, {k: 'chair', x: 300, z: 0, sc: 1.9, b: 1, hero: true});
      it.push({k: 'block', x: 0, z: 20, sc: 1.2, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        dash(g, x - 190 * s, y - 300 * s, x + 190 * s, y - 300 * s, a * 0.8, sm(t, wd(9, 'one#2') - 0.2, wd(9, 'one#2') + 0.4), 3 * s);
        pill(g, x, y - 400 * s, '1-on-1', a * clamp(pop(t, wd(9, 'one#2'))), 46 * s, true);
        I.label(g, 'Where things get real', x, y - 500 * s, a * sm(t, wd(9, 'real') - 0.3, wd(9, 'real') + 0.2), 24 * s, true);
      }});
      return it;
    },
  },
  { // 10 no rehearsed speech, no recycled advice
    from: LS(10) - 0.3, to: LS(11) - 0.1,
    items: (t) => {
      const it: Item[] = CR_NOTE.map((q) => ({k: 'note', x: q.x, z: q.z, b: fogB(q.z, 0.4)}));
      it.push({k: 'note', x: -170, z: 0, sc: 1.5, b: 1, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        pill(g, x - 170 * s, y - 380 * s, 'Script', a * clamp(pop(t, LS(10))), 40 * s);
        I.cross(g, x - 170 * s, y - 160 * s, 1.5 * s, (t - wd(10, 'rehearsed') - 0.1) / 0.4, a, 8 * s);
        const ra = sm(t, wd(10, 'recycled') - 0.3, wd(10, 'recycled'));
        I.ring(g, x + 220 * s, y - 170 * s, 110 * s, 0.85, a * ra);
        g.save(); g.globalAlpha = a * ra; g.fillStyle = S.K.card; g.beginPath(); g.moveTo(x + 330 * s, y - 190 * s); g.lineTo(x + 350 * s, y - 150 * s); g.lineTo(x + 305 * s, y - 155 * s); g.closePath(); g.fill(); g.restore();
        pill(g, x + 220 * s, y - 380 * s, 'Same advice', a * ra, 40 * s);
        I.cross(g, x + 220 * s, y - 170 * s, 1.5 * s, (t - wd(10, 'advice') + 0.05) / 0.4, a, 8 * s);
      }});
      return it;
    },
  },
  { // 11 challenge the thinking, find your next three moves: three steps up
    from: LS(11) - 0.3, to: LS(12) - 0.1,
    items: (t) => {
      const it: Item[] = CR_BAR.map((q) => ({k: 'bar', x: q.x, z: q.z, b: fogB(q.z, 0.35), hBar: 80 + q.j * 300}));
      const th = wd(11, 'three');
      [0, 1, 2].forEach((k) => { const on = sm(t, th - 0.2 + k * 0.3, th + 0.1 + k * 0.3); it.push({k: 'block', o: {text: String(k + 1), blue: on > 0.5}, x: (k - 1) * 330, z: -k * 4, y: k * 190, sc: 1.6, b: mix(0.55, 1, on), hero: true}); });
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const u = pop(t, wd(11, 'thinking') - 0.1); pill(g, x - 260 * s, y - 640 * s, 'Your thinking', a * clamp(u) * (1 - sm(t, th - 0.3, th)), 42 * s * Math.max(0.01, u));
        g.save(); g.globalAlpha = a * clamp(u) * (1 - sm(t, th - 0.3, th)); I.txt(g, '?', x - 20 * s, y - 640 * s, 56 * s, 1, {w: 600, blue: true}); g.restore();
        [0, 1, 2].forEach((k) => I.tick(g, x + (k - 1) * 330 * s, y - (k * 190 + 260) * s, 1.0 * s, (t - th - k * 0.3) / 0.4, a, false));
      }});
      return it;
    },
    counter: (t) => (t > wd(11, 'next') - 0.3 ? ['Next moves', String(Math.min(3, Math.max(1, 1 + Math.floor((t - wd(11, 'three') + 0.2) / 0.3))))] : null),
  },
  { // 12 the session costs just ten dollars
    from: LS(12) - 0.3, to: LS(13) - 0.1,
    items: (t) => {
      const it: Item[] = CR_COIN.map((q) => ({k: 'coin', x: q.x, z: q.z, b: fogB(q.z, 0.5)}));
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const spr = S.sprite('coin'), n = cnt(t, LS(12), wd(12, 'ten') + 0.2, 1, 10);
        for (let k = 0; k < n; k++) { const w = 130 * 1.8 * s, h = 40 * 1.8 * s; g.globalAlpha = a; g.drawImage(spr, x - w / 2, y - h - k * 24 * 1.8 * s, w, h); }
        g.globalAlpha = 1;
        const u = pop(t, wd(12, 'dollars')); pill(g, x + 250 * s, y - 420 * s, '$10', a * clamp(u), 50 * s * Math.max(0.01, u), true);
      }});
      return it;
    },
    counter: (t) => ['One session', I.money(cnt(t, LS(12), wd(12, 'dollars') + 0.1, 0, 10))],
  },
  { // 13 something else at the end, to help you keep building
    from: LS(13) - 0.3, to: LS(14) - 0.1,
    items: (t) => {
      const kb = wd(13, 'building');
      const it: Item[] = CR_BAR.map((q) => { const d = Math.hypot(q.x, q.z) / 5000; return {k: 'bar', x: q.x, z: q.z, b: fogB(q.z, 0.45), hBar: (80 + q.j * 420) * (0.15 + 0.85 * ease((t - kb + 0.4 - d) / 1.0))}; });
      const u = pop(t, wd(13, 'offer') - 0.2);
      it.push({k: 'gift', x: 0, z: 0, sc: 2.4 * Math.max(0.01, u), b: clamp(u), hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        pill(g, x, y - 540 * s, 'At the end', a * clamp(pop(t, wd(13, 'end'))), 46 * s);
        I.label(g, 'Keep building', x, y + 90 * s, a * sm(t, kb - 0.2, kb + 0.3), 26 * s, true);
      }});
      return it;
    },
  },
  { // 14 all the potential, none of the follow-through: tall empty glass, one barely filled
    from: LS(14) - 0.3, to: LS(15) - 0.1,
    items: (t) => {
      const it: Item[] = [];
      for (const q of CR_BAR) it.push({k: 'dyn', x: q.x, z: q.z, b: 1, draw: (g, x, y, s, a) => { const w = 150 * s, h = (300 + q.j * 400) * s; if (h < 3) return; g.save(); g.globalAlpha = a * fogB(q.z, 0.7); g.strokeStyle = S.K.line; g.lineWidth = Math.max(1, 3 * s); S.rr(g, x - w / 2, y - h, w, h, w * 0.3); g.stroke(); g.fillStyle = 'rgba(141,181,255,0.5)'; g.fillRect(x - w / 2 + 2, y - h * 0.06, w - 4, h * 0.06); g.restore(); }});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const w = 220 * s, h = 760 * s, pot = sm(t, wd(14, 'potential') - 0.4, wd(14, 'potential') + 0.2), fl = 0.05;
        g.save(); g.globalAlpha = a; g.strokeStyle = S.K.card; g.shadowColor = S.K.glow; g.shadowBlur = 24 * pot; g.lineWidth = 6 * s; S.rr(g, x - w / 2, y - h, w, h, w * 0.3); g.stroke(); g.shadowBlur = 0;
        const gr = g.createLinearGradient(0, y - h * fl, 0, y); gr.addColorStop(0, S.K.glow); gr.addColorStop(1, S.K.blue); g.fillStyle = gr; S.rr(g, x - w / 2 + 8 * s, y - h * fl, w - 16 * s, h * fl - 6 * s, 10 * s); g.fill(); g.restore();
        pill(g, x + 260 * s, y - h * 0.95, 'Potential', a * pot, 44 * s);
        pill(g, x + 290 * s, y - h * 0.08, 'Follow-through', a * sm(t, wd(14, 'followthrough') - 0.3, wd(14, 'followthrough') + 0.1), 44 * s, true);
      }});
      return it;
    },
  },
  { // 15 click see details
    from: LS(15) - 0.3, to: AT + 0.6,
    items: (t) => {
      const it: Item[] = CR_PHONE.map((q) => ({k: 'phone', o: {badge: false}, x: q.x, z: q.z, b: fogB(q.z, 0.3)}));
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const u = pop(t, LS(15) - 0.1), ck = wd(15, 'click'), press = 1 - 0.06 * Math.exp(-Math.pow((t - ck - 0.35) / 0.08, 2));
        pill(g, x, y - 260 * s, 'See details', a * clamp(u), 64 * s * Math.max(0.01, u) * press, true);
        const go = ease((t - LS(15)) / 0.5); cursor(g, x + mix(320, 90, go) * s, y - mix(60, 230, go) * s, 1.8 * s, a * sm(t, LS(15), LS(15) + 0.3));
        const rp = clamp((t - ck - 0.35) / 0.7); if (rp > 0 && rp < 1) I.ring(g, x, y - 260 * s, (180 + 260 * rp) * s, 1, a * (1 - rp) * 0.6);
      }});
      return it;
    },
  },
];
