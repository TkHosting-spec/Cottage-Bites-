/* CONFIDENCE ACCELERATOR CALL, v2 (voiced ad). Built in the dense reference style: a lit hero object under a spotlight, a sea of the same objects to the horizon,
 * small animated details (tags, dotted lines, ticks, counters), a calm camera that drifts, pushes in, pulls back and cranes. Objects only. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LiveSky, SHUT, ShutdownOutro, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as I from '../lookaway/icons';
import * as S from '../lookaway/sprites';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, ease, outBack, hsh} = I;
type G = CanvasRenderingContext2D;

/* ---------------------------------------------------------------- timing (from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const NL = (TL as number[][]).length;
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); let n = Number(nth || 1); const i = W[l].findIndex((w) => norm(w[0]) === s && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(NL - 1) + 0.95;
export const AD14V2_SECONDS = AT + SHUT.end;
const sm = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/* ---------------------------------------------------------------- camera: x, height above the floor, z, horizon tilt */
type Cam = {x: number; h: number; z: number; tilt: number};
const KEYS: number[][] = [
  [0, 0, 170, -700, 10], [LE(0) + 0.2, 0, 230, -950, 30], [LE(1), 0, 520, -1900, 120],
  [LS(2) + 0.3, 0, 200, -950, 30], [LE(2), 130, 260, -1150, 50],
  [LS(3) + 0.3, 0, 180, -820, 20], [LE(3), -130, 230, -1000, 30],
  [LS(4) + 0.3, 0, 180, -860, 20], [LE(4), 0, 320, -1350, 70],
  [LS(5) + 0.3, 0, 240, -1050, 40], [LE(5), 0, 300, -1250, 60],
  [LS(6) + 0.3, 0, 520, -1250, 200], [LE(6), 0, 780, -950, 300],
  [LS(7) + 0.3, 0, 190, -820, 20], [LE(7), 0, 380, -1400, 80],
  [LS(8) + 0.3, 0, 200, -760, 10], [LE(8), 0, 520, -1900, 120],
  [LS(9) + 0.3, 0, 480, -2000, 110], [LE(9), 0, 240, -900, 30],
  [LS(10) + 0.3, 0, 190, -880, 20], [LE(10), 90, 220, -980, 30],
  [LS(11) + 0.3, 0, 300, -1050, 40], [LE(11), 0, 420, -1200, 80],
  [LS(12) + 0.3, 0, 170, -780, 10], [LE(12), 0, 260, -1100, 40],
  [LS(13) + 0.3, 0, 210, -850, 20], [LE(13), 0, 400, -1350, 80],
  [LS(14) + 0.3, 0, 330, -1250, 40], [LE(14), 0, 380, -1500, 60],
  [LS(15) + 0.2, 0, 180, -820, 10], [AT + 0.6, 0, 210, -1000, 20], [AT + 7, 0, 220, -1080, 20],
];
/** monotone cubic through the keys, per channel (no overshoot, no stops) */
const mono = (() => {
  const T = KEYS.map((k) => k[0]);
  const ch = [1, 2, 3, 4].map((j) => {
    const y = KEYS.map((k) => k[j]), n = y.length, d: number[] = [], m: number[] = new Array(n).fill(0);
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / Math.max(1e-3, T[i + 1] - T[i]));
    for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    m[0] = 0; m[n - 1] = 0;
    return (t: number) => {
      if (t <= T[0]) return y[0]; if (t >= T[n - 1]) return y[n - 1];
      let i = 0; while (T[i + 1] < t) i++;
      const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
      return (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * m[i + 1];
    };
  });
  return ch;
})();
const cam = (t: number): Cam => ({x: mono[0](t) + Math.sin(t * 0.43) * 16, h: mono[1](t) + Math.cos(t * 0.31) * 9, z: mono[2](t) + Math.sin(t * 0.23) * 14, tilt: mono[3](t)});
const F = 1000;
const HZ = (c: Cam) => 1060 - c.tilt;
const proj = (c: Cam, x: number, y: number, z: number) => { const s = F / Math.max(1, z - c.z); return {x: 540 + (x - c.x) * s, y: HZ(c) + (c.h - y) * s, s}; };

/* ---------------------------------------------------------------- items: everything in a scene is a list of these */
type Item = {k: S.Kind | 'bar' | 'dyn'; x: number; z: number; sc?: number; y?: number; b: number; o?: any; hero?: boolean; draw?: (g: G, x: number, y: number, s: number, a: number) => void; hBar?: number};
/** a crowd laid out in rows that widen with depth, filling the view out to the horizon */
const crowd = (seed: number, z0: number, dz: number, rows: number, dx: number, spread = 0.75, skip?: (r: number, c: number, x: number) => boolean) => {
  const out: {x: number; z: number; r: number; j: number}[] = [];
  for (let r = 0; r < rows; r++) {
    const z = z0 + r * dz, half = (z + 4000) * spread, n = Math.ceil(half / dx);
    for (let c = -n; c <= n; c++) {
      const x = c * dx + (hsh(seed + r * 13.1 + c * 7.7) - 0.5) * dx * 0.35 + (r % 2) * dx * 0.5;
      if (skip && skip(r, c, x)) continue;
      out.push({x, z: z + (hsh(seed + r * 3.3 + c * 1.9) - 0.5) * dz * 0.3, r, j: hsh(seed + r * 5.7 + c * 2.3)});
    }
  }
  return out;
};
/* crowds: see the scene file */

/* ---------------------------------------------------------------- scenes */
type Scene = {from: number; to: number; items: (t: number) => Item[]; counter?: (t: number) => [string, string, number?] | null; grid?: number};
const fogB = (z: number, base = 0.6) => base * Math.exp(-Math.max(0, z) / 9000);
const heroEye = (open: number, look: number, star: number, k = 1.4) => (g: G, x: number, y: number, s: number, a: number) => {
  g.save(); g.translate(x, y - 100 * k * s); g.globalAlpha = a; I.eye(g, 0, 0, s * k, open, 1, look, star); g.restore();
};
/** a small label pill (the reference's tags): light pill, dark text; blue = accent */
const pill = (g: G, x: number, y: number, text: string, a: number, sz = 30, blue = false) => {
  if (a <= 0.004) return;
  g.save(); g.globalAlpha = clamp(a); g.font = `600 ${sz}px InterTightR`; const w = g.measureText(text).width + sz * 1.3, h = sz * 1.75;
  S.rr(g, x - w / 2, y - h / 2, w, h, h / 2); g.shadowColor = blue ? S.K.blue : 'rgba(141,181,255,0.5)'; g.shadowBlur = 18; g.fillStyle = blue ? S.K.blue : S.K.card; g.fill(); g.shadowBlur = 0;
  g.fillStyle = blue ? S.K.card : S.K.navy; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1); g.restore();
};
const dash = (g: G, x0: number, y0: number, x1: number, y1: number, a: number, prog = 1, w = 3) => {
  if (a <= 0.004 || prog <= 0) return;
  g.save(); g.globalAlpha = clamp(a); g.strokeStyle = S.K.line; g.lineWidth = w; g.setLineDash([10, 9]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(mix(x0, x1, clamp(prog)), mix(y0, y1, clamp(prog))); g.stroke(); g.restore();
};
const warn = (g: G, x: number, y: number, r: number, a: number) => {
  if (a <= 0.004) return;
  g.save(); g.globalAlpha = clamp(a); g.strokeStyle = S.K.card; g.shadowColor = S.K.glow; g.shadowBlur = 16; g.lineWidth = r * 0.12; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 1.05, y + r * 0.75); g.lineTo(x - r * 1.05, y + r * 0.75); g.closePath(); g.stroke();
  g.fillStyle = S.K.card; g.fillRect(x - r * 0.06, y - r * 0.42, r * 0.12, r * 0.62); g.beginPath(); g.arc(x, y + r * 0.42, r * 0.08, 0, Math.PI * 2); g.fill(); g.restore();
};
const pop = (t: number, a: number) => outBack(clamp((t - a) / 0.4));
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

/* ---------------------------------------------------------------- render */
const BAR = (g: G, x: number, y: number, s: number, hb: number, a: number) => {
  const w = 150 * s, h = hb * s; if (h < 1) return;
  const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, `rgba(233,238,246,${a})`); gr.addColorStop(1, `rgba(74,86,112,${a})`);
  g.fillStyle = gr; g.fillRect(x - w / 2, y - h, w, h);
  if (w > 10) { g.fillStyle = `rgba(11,14,20,${0.35 * a})`; for (let yy = y - h + 18 * s; yy < y - 4 * s; yy += 22 * s) g.fillRect(x - w / 2, yy, w, Math.max(1, 3 * s)); }
  g.fillStyle = `rgba(233,238,246,${a})`; g.beginPath(); g.ellipse(x, y - h, w / 2, w * 0.16, 0, 0, Math.PI * 2); g.fill();
};
const sceneA = (sc: Scene, t: number) => sm(t, sc.from - 0.2, sc.from + 0.35) * (1 - sm(t, sc.to - 0.2, sc.to + 0.4));
const drawItem = (g: G, c: Cam, q: Item, a: number, refl: boolean) => {
  const P0 = proj(c, q.x, q.y ?? 0, q.z), s = P0.s, al = a * q.b;
  if (al <= 0.004 || s <= 0) return;
  const k = q.sc ?? 1;
  if (q.k === 'dyn') { if (!refl) q.draw!(g, P0.x, P0.y, s, a); return; }
  if (q.k === 'bar') {
    if (refl) { g.save(); g.translate(0, 2 * proj(c, q.x, 0, q.z).y); g.scale(1, -1); BAR(g, P0.x, P0.y, s * k, q.hBar ?? 0, al * 0.18); g.restore(); }
    else BAR(g, P0.x, P0.y, s * k, q.hBar ?? 0, al);
    return;
  }
  const [w0, h0] = S.SIZE[q.k], w = w0 * k * s, h = h0 * k * s;
  if (h < 2.5) { if (!refl) { g.fillStyle = `rgba(201,209,222,${al})`; g.fillRect(P0.x - w / 2, P0.y - h, Math.max(1, w), Math.max(1, h)); } return; }
  const spr = S.sprite(q.k as S.Kind, q.o);
  g.globalAlpha = refl ? al * 0.16 : al;
  if (refl) { if ((q.y ?? 0) > 0) { g.globalAlpha = 1; return; } g.save(); g.translate(0, 2 * P0.y); g.scale(1, -1); g.drawImage(spr, P0.x - w / 2, P0.y - h, w, h); g.restore(); }
  else g.drawImage(spr, P0.x - w / 2, P0.y - h, w, h);
  g.globalAlpha = 1;
};
const drawWorld = (g: G, t: number) => {
  const c = cam(t), hz = HZ(c);
  const active = SC.map((sc) => ({sc, a: sceneA(sc, t)})).filter((x) => x.a > 0.003);
  // the floor: a dark glossy plane from the horizon down (stars still faintly through it), haze at the horizon
  const fl = g.createLinearGradient(0, hz - 40, 0, 1920); fl.addColorStop(0, 'rgba(23,29,41,0.0)'); fl.addColorStop(0.04, 'rgba(23,29,41,0.55)'); fl.addColorStop(0.3, 'rgba(11,14,20,0.62)'); fl.addColorStop(1, 'rgba(9,11,16,0.7)');
  g.fillStyle = fl; g.fillRect(0, hz - 40, 1080, 1960 - hz);
  const hzG = g.createLinearGradient(0, hz - 90, 0, hz + 60); hzG.addColorStop(0, 'rgba(141,181,255,0)'); hzG.addColorStop(0.6, 'rgba(141,181,255,0.07)'); hzG.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hzG; g.fillRect(0, hz - 90, 1080, 150);
  // the grid floor (scene 6)
  for (const {sc, a} of active) if (sc.grid === 1) {
    g.strokeStyle = `rgba(201,209,222,${0.16 * a})`; g.lineWidth = 1.5;
    for (let x = -4000; x <= 4000; x += 260) { const p1 = proj(c, x, 0, -200), p2 = proj(c, x, 0, 16000); g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke(); }
    for (let z = -200; z < 16000; z += 260) { const p1 = proj(c, -4000, 0, z), p2 = proj(c, 4000, 0, z); g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke(); }
  }
  const items: {q: Item; a: number}[] = [];
  for (const {sc, a} of active) for (const q of sc.items(t)) if (q.z - c.z > 60) items.push({q, a});
  items.sort((u, v) => v.q.z - u.q.z);
  // reflections first, then the spotlight, then the objects back to front
  for (const {q, a} of items) { const s = F / (q.z - c.z); if (s > 0.12) drawItem(g, c, q, a, true); }
  const ha = active.reduce((m, x) => Math.max(m, x.a), 0);
  const h0 = proj(c, 0, 0, 0);
  if (h0.s > 0 && ha > 0.01) {
    const pw = 340 * h0.s;
    g.save(); g.globalCompositeOperation = 'lighter';
    const cg = g.createLinearGradient(0, -80, 0, h0.y); cg.addColorStop(0, 'rgba(141,181,255,0.0)'); cg.addColorStop(0.15, `rgba(170,200,255,${0.10 * ha})`); cg.addColorStop(1, `rgba(190,210,255,${0.16 * ha})`);
    g.fillStyle = cg; g.beginPath(); g.moveTo(h0.x - 70, -80); g.lineTo(h0.x + 70, -80); g.lineTo(h0.x + pw, h0.y); g.lineTo(h0.x - pw, h0.y); g.closePath(); g.fill();
    const pg = g.createRadialGradient(h0.x, h0.y, 0, h0.x, h0.y, pw * 1.5); pg.addColorStop(0, `rgba(170,200,255,${0.22 * ha})`); pg.addColorStop(1, 'rgba(170,200,255,0)');
    g.save(); g.translate(h0.x, h0.y); g.scale(1, 0.22); g.translate(-h0.x, -h0.y); g.fillStyle = pg; g.beginPath(); g.arc(h0.x, h0.y, pw * 1.5, 0, Math.PI * 2); g.fill(); g.restore();
    g.restore();
    // the floor line through the hero
    const lg = g.createLinearGradient(0, 0, 1080, 0); lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.5, `rgba(201,209,222,${0.35 * ha})`); lg.addColorStop(1, 'rgba(201,209,222,0)');
    g.fillStyle = lg; g.fillRect(0, h0.y, 1080, 1.5);
  }
  for (const {q, a} of items) drawItem(g, c, q, a, false);
  // the counter at the top
  for (const {sc, a} of active) {
    const v = sc.counter?.(t); if (!v) continue;
    I.label(g, v[0], 540, 196, a, 28, true);
    I.txt(g, v[1], 540, 290, 124, a, {w: 600});
    if (v[2]) { g.save(); g.font = '600 124px InterTightR'; const w = g.measureText(v[1]).width; g.globalAlpha = a; g.strokeStyle = S.K.glow; g.shadowColor = S.K.blue; g.shadowBlur = 18; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(540 - w / 2 - 20, 292); g.lineTo(540 - w / 2 - 20 + (w + 40) * v[2], 292); g.stroke(); g.restore(); }
  }
};
const World: React.FC<{t: number; ready: boolean}> = ({t, ready}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !ready) return;
    const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    if (t >= AT + 0.7) return;
    drawWorld(g, t);
  }, [t, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};

/* ---------------------------------------------------------------- headlines: say what the voice says, word by word */
type Cap = {l: number; rows: [string, string][][]; accent: string[]; out: number};
const CAPS: Cap[] = [
  {l: 1, rows: [[['Always', 'always'], ['almost.', 'almost']]], accent: ['almost.'], out: LE(1) + 0.15},
  {l: 7, rows: [[['Preparing', 'preparing'], ['for', 'for'], ['a', 'a']], [['life', 'life'], ["you're", "you're#2"], ['not', 'not'], ['living.', 'living']]], accent: ['living.'], out: LE(7) + 0.15},
  {l: 9, rows: [[['One', 'one'], ['on', 'on'], ['one.', 'one#2']]], accent: ['one.'], out: LE(9) + 0.15},
  {l: 10, rows: [[['No', 'no'], ['rehearsed', 'rehearsed']], [['speech.', 'speech']]], accent: ['speech.'], out: LE(10) + 0.15},
  {l: 14, rows: [[['None', 'none'], ['of', 'of'], ['the', 'the#2']], [['follow-through.', 'followthrough']]], accent: ['follow-through.'], out: LE(14) + 0.15},
];
const Z = 104, FONT = `600 ${Z}px InterTightR`;
const Captions: React.FC<{t: number; ready: boolean}> = ({t, ready}) => {
  const laid = useMemo(() => (ready ? CAPS.map((cap) => cap.rows.flatMap((row, j) => {
    const sp = measure(' ', FONT), ww = row.map(([w]) => measure(w, FONT)), tot = ww.reduce((s, x) => s + x, 0) + sp * (row.length - 1);
    let x = 540 - tot / 2; const y = 270 + j * Z * 1.16;
    return row.map(([w, key], i) => { const o = {w, x: x + ww[i] / 2, y, at: wd(cap.l, key), acc: cap.accent.includes(w)}; x += ww[i] + sp; return o; });
  })) : []), [ready]);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {laid.map((ws, ci) => {
        const o = sm(t, CAPS[ci].out, CAPS[ci].out + 0.45); if (o >= 1 || !ws.length || t < ws[0].at - 0.2) return null;
        return ws.map((w, i) => {
          const k = p(t, w.at - 0.08, w.at + 0.35, inOut); if (k <= 0) return null;
          return <text key={ci + '-' + i} x={w.x} y={w.y + (1 - k) * 18} textAnchor="middle" fontFamily="InterTightR" fontWeight={600} fontSize={Z} letterSpacing={-0.01 * Z}
            fill={w.acc ? C.glow : C.card} opacity={k * (1 - o)} style={{filter: `blur(${((1 - k) * 8 + o * 10).toFixed(2)}px) drop-shadow(0 0 18px rgba(${w.acc ? '57,125,255' : '141,181,255'},0.45))`}}>{w.w}</text>;
        });
      })}
    </svg>
  );
};

export const Ad14v2: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ready = useReelFonts();
  const tc = shutWarp(t, AT);
  const off = shutOff(t, AT);
  const skyCam = (tt: number) => { const c = cam(Math.min(tt, AT + 1)); return {x: c.x * 0.1, y: -c.h * 0.08 + c.tilt * 0.3, z: c.z * 0.00006}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      <Captions t={t} ready={ready} />
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
