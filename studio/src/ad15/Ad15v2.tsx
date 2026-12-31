/* MORNING MASTERY FREE CALL, v2 (voiced ad). Built in the dense reference style: a lit hero object under a spotlight, a sea of the same objects to the horizon,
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
export const AD15V2_SECONDS = AT + SHUT.end;
const sm = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/* ---------------------------------------------------------------- camera: x, height above the floor, z, horizon tilt */
type Cam = {x: number; h: number; z: number; tilt: number};
const KEYS: number[][] = [
  [0, 0, 260, -1300, 60], [LE(0) + 0.1, 40, 200, -900, 30],
  [LS(1) + 0.3, 0, 180, -800, 20], [LE(1), 0, 230, -950, 30],
  [LS(2) + 0.3, 0, 260, -1000, 40], [LE(2), 0, 480, -1700, 110],
  [LS(3) + 0.3, 0, 200, -900, 30], [LE(3), 110, 230, -1000, 30],
  [LS(4) + 0.3, 0, 230, -1000, 30], [LE(4), -80, 280, -1100, 40],
  [LS(5) + 0.3, 0, 260, -880, 40], [LE(5), 0, 300, -980, 50],
  [LS(6) + 0.3, 0, 460, -2000, 110], [LE(6), 0, 210, -950, 30],
  [LS(7) + 0.3, 0, 300, -1000, 40], [LE(7), 0, 340, -1150, 50],
  [LS(8) + 0.3, 0, 190, -820, 20], [LE(8), 0, 420, -1500, 90],
  [LS(9) + 0.3, 0, 260, -1000, 40], [LE(9), 0, 400, -1250, 80],
  [LS(10) + 0.3, 0, 180, -760, 10], [LE(10), 0, 260, -1050, 40],
  [LS(11) + 0.3, 0, 200, -850, 20], [LE(11), -70, 300, -1150, 50],
  [LS(12) + 0.3, 0, 420, -950, 110], [LE(12), 0, 560, -800, 160],
  [LS(13) + 0.2, 0, 180, -820, 10], [AT + 0.6, 0, 210, -1000, 20], [AT + 7, 0, 220, -1080, 20],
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
  {l: 0, rows: [[['A', 'a'], ['deal', 'deal'], ['with', 'with']], [["tomorrow's", "tomorrow's"], ['you.', 'yourself']]], accent: ['you.'], out: LE(0) + 0.15},
  {l: 5, rows: [[['How', 'how'], ['you', 'you#2']], [['actually', 'actually'], ['operate.', 'operate']]], accent: ['operate.'], out: LE(5) + 0.15},
  {l: 6, rows: [[['A', 'a'], ['free', 'free']], [['one-on-one', 'one'], ['call.', 'call']]], accent: ['free'], out: LE(6) + 0.15},
  {l: 8, rows: [[['No', 'no'], ['copied', 'copied']], [['5', 'five'], ['a.m.', 'am'], ['routine.', 'routine']]], accent: ['routine.'], out: LE(8) + 0.15},
  {l: 10, rows: [[['Completely', 'completely'], ['free.', 'free']]], accent: ['free.'], out: LE(10) + 0.15},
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

export const Ad15v2: React.FC<{audio?: string}> = ({audio}) => {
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
