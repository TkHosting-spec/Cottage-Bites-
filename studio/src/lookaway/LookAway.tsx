/* YOU STOPPED LOOKING (@themhos short, money habits). Built in the style of the client's viral references (Cryothum): a solid
 * lit hero object in the centre under a spotlight, a sea of the same objects (thousands) on a glossy floor receding to the
 * horizon, a big counter at the top, and one camera that never stops: it starts close, pulls back to reveal the scale, cranes
 * up, tracks along rows, then pushes back in, while each scene dissolves into the next mid-move. House look: banner stars,
 * house palette, Inter Tight, crown shutdown at the end. Objects only, no figures. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LiveSky, SHUT, ShutdownOutro, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as I from './icons';
import * as S from './sprites';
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
export const LOOKAWAY_SECONDS = AT + SHUT.end;
const sm = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/* ---------------------------------------------------------------- camera: x, height above the floor, z, horizon tilt */
type Cam = {x: number; h: number; z: number; tilt: number};
const KEYS: number[][] = [
  [0, 0, 150, -640, 0], [LE(0) + 0.25, 0, 420, -1900, 90],
  [LS(1) + 0.9, 30, 150, -600, 10], [LE(1) + 0.2, 0, 140, -560, 10],
  [LS(2) + 0.35, 0, 240, -1100, 40], [LE(2), 0, 560, -2100, 110],
  [LE(3) + 0.1, -60, 420, -1700, 80],
  [LS(4) + 0.35, 0, 190, -820, 20], [LE(4) + 0.2, 0, 260, -1150, 40],
  [LS(5) + 0.8, 60, 170, -880, 20], [LE(5) + 0.2, 80, 160, -800, 20],
  [LS(6) + 0.4, 0, 130, -1050, 10], [LE(6) + 0.2, 0, 380, -1350, 80],
  [LS(7) + 0.35, 0, 150, -700, 10], [LE(7) + 0.25, 0, 900, -3000, 150],
  [LS(8) + 0.9, -60, 170, -900, 20], [LE(8) + 0.2, -80, 160, -840, 20],
  [LS(9) + 0.35, 0, 330, -1300, 30], [LE(9) + 0.2, 0, 420, -2000, 60],
  [LS(10) + 0.3, 200, 700, -1300, 180], [LE(10) + 0.2, 220, 560, 600, 150],
  [LS(11) + 0.7, 0, 150, -700, 10], [LE(11) + 0.2, 0, 150, -640, 10],
  [LS(12) + 0.35, -500, 420, -1900, 60], [LE(12) + 0.1, 500, 440, -1950, 60],
  [LS(13) + 0.7, 0, 160, -900, 10], [AT + 0.6, 0, 220, -1250, 20], [AT + 7, 0, 240, -1350, 20],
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
const CR_PHONE = crowd(1, 260, 200, 70, 175, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 260);
const CR_BAR = crowd(2, 320, 270, 34, 270, 0.7, (r, c, x) => r < 1 && Math.abs(x) < 300);
const CR_WALLET = crowd(3, 300, 230, 60, 300, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 400);
const CR_NUM = crowd(4, 420, 260, 40, 360, 0.6, (r, c, x) => r < 2 && Math.abs(x) < 500);
const CR_CUP = crowd(5, 240, 175, 150, 190, 0.72, (r, c, x) => r < 2 && Math.abs(x) < 240);
const CR_EYE = crowd(6, 320, 210, 60, 260, 0.7, (r, c, x) => r < 2 && Math.abs(x) < 340);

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
const SC: Scene[] = [
  { // 0-1 phones: the unopened banking app, then the guessed balance
    from: -1, to: LS(2) - 0.1, grid: 0,
    items: (t) => {
      const it: Item[] = CR_PHONE.map((q) => ({k: 'phone', x: q.x, z: q.z, b: fogB(q.z, 0.55 + 0.1 * q.j)}));
      const n = 1 + (t > wd(0, 'still') ? 1 : 0) + (t > wd(0, 'open') ? 2 : 0) + (t > LE(0) ? 3 : 0);
      const gs = sm(t, LS(1) - 0.1, LS(1) + 0.5), see = sm(t, wd(1, 'see') - 0.1, wd(1, 'see') + 0.5);
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const w = 120 * 1.7 * s, h = 236 * 1.7 * s;
        g.save(); g.translate(x - w / 2, y - h); g.globalAlpha = a; g.scale(1.7 * s, 1.7 * s);
        S.paint.phone(g, 120, 236, {badge: false, apps: gs < 0.5});
        if (gs < 0.99) { g.globalAlpha = a * (1 - gs); g.fillStyle = S.K.blue; g.beginPath(); g.arc(120 * 0.62, 236 * 0.2, 11, 0, Math.PI * 2); g.fill(); g.fillStyle = S.K.card; g.font = '700 14px InterTightR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 120 * 0.62, 236 * 0.2 + 1); }
        if (gs > 0.01) {
          g.globalAlpha = a * gs; g.fillStyle = S.K.mid; g.font = '500 9px InterTightR'; g.textAlign = 'center'; g.textBaseline = 'middle'; (g as any).letterSpacing = '2px'; g.fillText('BALANCE', 60, 92); (g as any).letterSpacing = '0px';
          const k = Math.floor(t / 0.075), d = (j: number) => String(Math.floor(hsh(k * 7.3 + j * 3.1) * 10));
          g.filter = `blur(${(0.4 + 1.6 * see).toFixed(2)}px)`; g.fillStyle = S.K.card; g.font = '600 25px InterTightR'; g.fillText(`$${d(1)},${d(2)}${d(3)}${d(4)}`, 60, 118); g.filter = 'none';
        }
        g.restore();
        const gone = 1 - sm(t, LS(1) - 0.3, LS(1) + 0.2);
        [['Payment received', 0.7], ['Statement ready', wd(0, 'still')], ['Low balance', wd(0, 'open')]].forEach(([tx, at0], k) => { const u = pop(t, at0 as number); pill(g, x, y - h - (50 + k * 64) * s, tx as string, a * gone * clamp(u), 26 * s * u, k === 2); });
        [['$1,200?', -1, -0.72], ['$800?', 1, -0.55], ['$2,000?', -1, -0.3], ['$650?', 1, -0.14]].forEach(([tx, side, fy], k) => {
          const at0 = LS(1) + 0.15 + k * 0.32, u = pop(t, at0), out = 1 - sm(t, LE(1) - 0.1, LE(1) + 0.3); if (u <= 0) return;
          const px = x + (side as number) * (w / 2 + 150 * s), py = y + h * (fy as number);
          dash(g, x + (side as number) * w * 0.5, py, px - (side as number) * 70 * s, py, a * out * 0.8, ease((t - at0) / 0.35), 3 * s);
          pill(g, px, py, tx as string, a * out * clamp(u), 30 * s * Math.max(0.01, u));
        });
      }});
      return it;
    },
    counter: (t) => (t < LE(0) + 0.3 ? ['Days unopened', String(1 + Math.floor(13 * ease((t - 0.6) / Math.max(1, LE(0) - 0.8))))] : null),
  },
  { // 2-3 payday: a skyline of coin stacks rises, then sinks by day twenty
    from: LS(2) - 0.3, to: LS(4) - 0.1,
    items: (t) => {
      const paid = wd(2, 'paid'), tw = wd(3, 'twenty');
      const it: Item[] = CR_BAR.map((q) => {
        const d = Math.hypot(q.x, q.z) / 4000, up = ease((t - paid - d * 0.8) / 0.7), down = ease((t - tw - (1 - Math.min(1, d)) * 0.9 + 0.1) / 0.8);
        const hb = (120 + q.j * 520) * mix(0.18, 1, up) * (1 - 0.93 * down);
        return {k: 'bar', x: q.x, z: q.z, b: fogB(q.z, 0.6), hBar: hb};
      });
      const keep = 10 - Math.round(9 * ease((t - tw + 0.1) / 1.3));
      const grow = (k: number) => ease((t - paid - k * 0.06) / 0.35);
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const spr = S.sprite('coin');
        for (let k = 0; k < 10; k++) { const gk = grow(k); if (gk <= 0 || k >= keep) continue; const w = 130 * 1.6 * s, h = 40 * 1.6 * s; g.globalAlpha = a * gk; g.drawImage(spr, x - w / 2, y - h - k * 22 * 1.6 * s - (1 - gk) * 300 * s, w, h); }
        g.globalAlpha = 1;
        // the receipt at the checkout
        const mt = wd(3, 'maths'), rh = 380 * ease((t - mt + 0.2) / 1.1) * s;
        if (rh > 2) { g.save(); g.globalAlpha = a; const rx = x + 230 * s, rw = 170 * s; S.rr(g, rx - rw / 2, y - rh, rw, rh, 6 * s); g.fillStyle = S.K.card; g.fill(); g.fillStyle = S.K.mid; for (let i = 0; i < Math.floor(rh / (34 * s)) - 1; i++) g.fillRect(rx - rw * 0.34, y - rh + (26 + i * 34) * s, rw * (i % 2 ? 0.45 : 0.68), 6 * s); g.restore(); }
        { const u = pop(t, paid + 0.15); pill(g, x + 300 * s, y - 300 * s, '+$2,400', a * clamp(u) * (1 - sm(t, LE(2) - 0.2, LE(2) + 0.3)), 50 * s * Math.max(0.01, u), true); }
        { const lw = tw + 1.25, u = pop(t, lw); if (u > 0) { pill(g, x - 300 * s, y - 330 * s, 'Low balance', a * clamp(u), 50 * s * Math.max(0.01, u)); warn(g, x - 300 * s, y - 500 * s, 80 * s * Math.max(0.01, u), a * clamp(u)); } }
        ['+', '−', '×', '='].forEach((sy, k) => { const u = (t - mt - k * 0.16) / 1.6; if (u > 0 && u < 1.3) I.txt(g, sy, x + 230 * s + [-150, 150, -140, 150][k] * s, y - (300 + k * 70 + u * 40) * s, 56 * s, a * Math.min(1, u * 4) * (1 - clamp((u - 0.9) / 0.4)), {w: 300, blue: k === 3}); });
      }});
      // three days, lit one by one, floating over the skyline
      const dA = sm(t, wd(2, 'about') - 0.3, wd(2, 'about') + 0.2) * (1 - sm(t, LE(2), LE(2) + 0.5));
      if (dA > 0.01) for (let k = 0; k < 3; k++) { const lit = t > wd(2, 'three') + k * 0.28; it.push({k: lit ? 'calS' : 'cal', o: {text: String(k + 1)}, x: (k - 1) * 300, z: -100, y: 560, sc: 2, b: dA, hero: true}); }
      return it;
    },
    counter: (t) => {
      const paid = wd(2, 'paid'), tw = wd(3, 'twenty');
      if (t < LS(3) - 0.1) return [t > wd(2, 'about') ? 'Day ' + Math.min(3, 1 + Math.floor(Math.max(0, t - wd(2, 'three')) / 0.28)) : 'Payday', I.money(Math.round((2400 * ease((t - paid + 0.1) / 0.9)) / 10) * 10)];
      return ['Day ' + Math.round(mix(3, 20, ease((t - LS(3)) / Math.max(0.3, tw - LS(3))))), I.money(Math.round(mix(2400, 43, ease((t - tw + 0.1) / 1.3))))];
    },
  },
  { // 4-5 wallets: you're not bad with money; then the eye that looks away from the number
    from: LS(4) - 0.35, to: LS(6) - 0.1,
    items: (t) => {
      const sw = sm(t, LS(5) - 0.3, LS(5) + 0.4);
      const it: Item[] = sw < 1 ? CR_WALLET.map((q) => ({k: 'wallet', x: q.x, z: q.z, b: fogB(q.z, 0.55) * (1 - sw)})) : [];
      if (sw > 0) for (const q of CR_NUM) it.push({k: 'num', x: q.x, z: q.z, b: fogB(q.z, 0.45) * sw});
      if (sw < 1) it.push({k: 'wallet', x: 0, z: 0, sc: 1.5, b: 1 - sw, hero: true});
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const wa = a * (1 - sw);
        I.tick(g, x, y - 360 * s, 1.6 * s, (t - wd(4, 'not')) / 0.6, wa);
        const things: [string, number, number][] = [['Rent', -300, -330], ['Bills', 300, -330], ['Food', 0, -600]];
        things.forEach(([tx, dx, dy], k) => {
          const at0 = LS(4) + 0.2 + k * 0.3, u = pop(t, at0); if (u <= 0) return;
          dash(g, x + dx * s * 0.55, y + dy * s * 0.55 - 60 * s, x + dx * s, y + dy * s, wa * 0.7, 1, 3 * s);
          pill(g, x + dx * s, y + dy * s, tx, wa * clamp(u), 44 * s * Math.max(0.01, u));
          I.tick(g, x + dx * s + 140 * s, y + dy * s - 50 * s, 0.9 * s, (t - at0 - 0.25) / 0.4, wa, false);
        });
      }});
      if (sw > 0) {
        const av = sm(t, wd(5, 'avoiding') - 0.1, wd(5, 'avoiding') + 0.5), bad = sm(t, wd(5, 'bad') - 0.2, wd(5, 'bad') + 0.5);
        it.push({k: 'dyn', x: -230, z: 0, b: 1, hero: true, draw: heroEye(mix(1, 0.45, av), mix(0, -0.9, av), 0)});
        it.push({k: 'num', o: {text: '$43'}, x: 220, z: 0, sc: 1.2, b: sw * (1 - 0.45 * bad), hero: true});
        it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => { const brk = 1 - av; dash(g, x - 120 * s, y - 140 * s, x + 40 * s, y - 120 * s, a * sw * brk * 0.8, sm(t, LS(5), LS(5) + 0.4), 3 * s); }});
      }
      return it;
    },
  },
  { // 6 the number under glass, locked; a perspective grid floor
    from: LS(6) - 0.35, to: LS(7) - 0.1, grid: 1,
    items: (t) => {
      const lk = wd(6, 'look'), cl = sm(t, lk - 0.15, lk + 0.25);
      const it: Item[] = [];
      for (let r = 0; r < 26; r++) for (let c = -6; c <= 6; c++) { if (r < 2 && Math.abs(c) < 2) continue; it.push({k: 'num', x: c * 520, z: 500 + r * 520, sc: 0.8, b: fogB(500 + r * 520, 0.3)}); }
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        g.save(); g.globalAlpha = a;
        S.rr(g, x - 230 * s, y - 90 * s, 460 * s, 90 * s, 10 * s); g.fillStyle = S.K.grey; g.fill();
        g.fillStyle = 'rgba(141,181,255,0.08)'; g.strokeStyle = 'rgba(201,209,222,0.7)'; g.lineWidth = 3 * s; S.rr(g, x - 200 * s, y - 400 * s, 400 * s, 310 * s, 14 * s); g.fill(); g.stroke();
        g.drawImage(S.sprite('num', {text: '$43'}), x - 150 * s, y - 320 * s, 300 * s, 180 * s);
        g.restore();
        I.lock(g, x, y - 470 * s, 1.3 * s, cl, a, t > lk);
      }});
      return it;
    },
  },
  { // 7-8 cups: thousands of coffees (the usual advice), the cross that takes itself back, then the tick
    from: LS(7) - 0.35, to: LS(9) - 0.1,
    items: (t) => {
      const it: Item[] = CR_CUP.map((q) => ({k: 'cup', x: q.x, z: q.z, b: fogB(q.z, 0.6)}));
      it.push({k: 'cup', x: 0, z: 0, sc: 1.6, b: 1, hero: true});
      const sk = wd(7, 'skip'), cr = ease((t - sk + 0.1) / 0.45) * (1 - sm(t, LE(7) - 0.25, LE(7) + 0.25));
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        I.cross(g, x, y - 150 * s, 3.2 * s, cr, a * 0.95, 9 * s);
        I.tick(g, x + 260 * s, y - 160 * s, 1.7 * s, (t - wd(8, 'never') + 0.1) / 0.7, a);
        g.save(); g.globalAlpha = a; S.rr(g, x + 120 * s, y - 380 * s, 170 * s, 66 * s, 33 * s); g.fillStyle = S.K.card; g.fill(); g.restore();
        g.save(); g.globalAlpha = a; g.fillStyle = S.K.navy; g.font = `600 ${34 * s}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$4.50', x + 205 * s, y - 346 * s); g.restore();
      }});
      return it;
    },
    counter: (t) => (t > LS(7) + 0.1 && t < LE(7) + 0.4 ? ['The usual advice', t < wd(7, 'skip') ? '$4.50 × 365' : '$1,642 a year', sm(t, LE(7) - 0.45, LE(7) - 0.05)] : null),
  },
  { // 9 a wall of subscriptions; four light up; the card that gets declined
    from: LS(9) - 0.35, to: LS(10) - 0.1,
    items: (t) => {
      const f4 = wd(9, 'four'), it: Item[] = [];
      for (let r = 0; r < 9; r++) for (let c = -16; c <= 16; c++) {
        const lit = [[-1, 3], [1, 3], [-1, 2], [1, 2]].findIndex(([cc, rr]) => cc === c && rr === r);
        const on = lit >= 0 ? sm(t, f4 - 0.2 + lit * 0.17, f4 + 0.15 + lit * 0.17) : 0;
        it.push({k: ('tile' + ((r * 3 + c + 40) % 4)) as S.Kind, x: c * 190, z: 900 + (hsh(r * 3 + c) - 0.5) * 40, y: r * 190, b: on > 0 ? mix(0.4, 1, on) : 0.32 + 0.12 * hsh(r + c * 9), hero: on > 0.5});
        if (on > 0.01) it.push({k: 'dyn', x: c * 190, z: 870, y: r * 190 - 50, b: 1, hero: true, draw: (g, x, y, s, a) => pill(g, x, y, ['$9.99', '$15.99', '$7.99', '$11.99'][lit], a * on, 34 * s, true)});
        if (on > 0.01) it.push({k: 'dyn', x: c * 190, z: 880, y: r * 190, b: 1, hero: true, draw: (g, x, y, s, a) => { g.save(); g.globalAlpha = a * on; g.strokeStyle = S.K.glow; g.shadowColor = S.K.blue; g.shadowBlur = 30; g.lineWidth = 7 * s; S.rr(g, x - 84 * s, y - 158 * s, 168 * s, 168 * s, 34 * s); g.stroke(); g.restore(); }});
      }
      const bl = wd(9, 'balance'), dc = wd(9, 'declined'), cu = ease((t - bl + 0.2) / 0.6);
      if (cu > 0) {
        const shake = t > dc ? Math.sin((t - dc) * 60) * 14 * Math.exp(-(t - dc) * 6) : 0;
        it.push({k: 'card', x: (1 - cu) * 900 + shake, z: -150, y: 40, sc: 1.2, b: cu, hero: true});
        it.push({k: 'dyn', x: (1 - cu) * 900 + shake + 170, z: -150, y: 270, b: 1, hero: true, draw: (g, x, y, s, a) => I.cross(g, x, y, 1.1 * s, (t - dc) / 0.35, a * cu, 8 * s)});
      }
      return it;
    },
    counter: (t) => { const f4 = wd(9, 'four'); let v = 0; [9.99, 15.99, 7.99, 11.99].forEach((p0, k) => (v += p0 * ease((t - f4 - k * 0.17) / 0.5))); return t > f4 - 0.4 ? ['Every month', I.money(v, 2)] : null; },
  },
  { // 10 weeks of days on the floor; every Sunday lights as the camera tracks forward; five minutes on a timer
    from: LS(10) - 0.35, to: LS(11) - 0.1,
    items: (t) => {
      const it: Item[] = [], wk = wd(10, 'week');
      const L = 'MTWTFSS';
      for (let r = 0; r < 60; r++) for (let c = 0; c < 7; c++) {
        const z = -200 + r * 230, x = (c - 3) * 160, sun = c === 6, on = sun ? sm(t, wk - 0.1 + r * 0.035, wk + 0.2 + r * 0.035) : 0;
        it.push({k: on > 0.5 ? 'calS' : 'cal', o: {text: L[c]}, x, z, b: on > 0.5 ? fogB(z, 1.1) : fogB(z, 0.5), hero: on > 0.5});
        if (sun && on > 0.3 && r < 24) it.push({k: 'dyn', x, z: z - 1, y: 170, b: 1, hero: true, draw: (g, x2, y2, s2, a2) => I.tick(g, x2, y2, 0.9 * s2, (on - 0.3) / 0.7, a2 * fogB(z, 1.2), false)});
      }
      const fv = wd(10, 'five');
      it.push({k: 'dyn', x: 420, z: 1500, y: 420, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const tA = sm(t, fv - 0.4, fv) * a; if (tA <= 0.01) return;
        I.ring(g, x, y, 150 * s, ease((t - fv) / 2.6), tA);
        const left = 300 - Math.floor(clamp((t - fv) / 2.6) * 18);
        I.txt(g, `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, x, y, 64 * s, tA, {w: 300});
      }});
      return it;
    },
    counter: (t) => (t > LS(10) - 0.2 ? ['Once a week', 'Sunday'] : null),
  },
  { // 11 the phone again, the balance in plain sight
    from: LS(11) - 0.35, to: LS(12) - 0.1,
    items: (t) => {
      const it: Item[] = CR_PHONE.map((q) => ({k: 'phone', x: q.x, z: q.z, b: fogB(q.z, 0.4), o: {badge: false}}));
      const sh = sm(t, LS(11) + 0.1, LS(11) + 0.6);
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: (g, x, y, s, a) => {
        const w = 120 * 1.7 * s, h = 236 * 1.7 * s;
        g.save(); g.translate(x - w / 2, y - h); g.globalAlpha = a; g.scale(1.7 * s, 1.7 * s);
        S.paint.phone(g, 120, 236, {badge: false, apps: false});
        g.globalAlpha = a * sh; g.fillStyle = S.K.mid; g.font = '500 9px InterTightR'; g.textAlign = 'center'; g.textBaseline = 'middle'; (g as any).letterSpacing = '2px'; g.fillText('BALANCE', 60, 100); (g as any).letterSpacing = '0px';
        g.fillStyle = S.K.card; g.font = '600 28px InterTightR'; g.fillText('$1,284', 60, 128);
        g.restore();
        I.eye(g, x, y - h * 0.78, 0.55 * s, sh, a * sh);
        I.tick(g, x, y - h * 0.3, 1.2 * s, (t - wd(11, 'know') + 0.1) / 0.6, a * sh);
        [['Rent paid', -1, 0.78], ['Bills paid', 1, 0.62], ['4 subscriptions', -1, 0.46], ['Next pay: 9 days', 1, 0.3]].forEach(([tx, side, fy], k) => {
          const at0 = LS(11) + 0.35 + k * 0.22, u = pop(t, at0); if (u <= 0) return;
          const px = x + (side as number) * (w / 2 + 165 * s), py = y - h * (fy as number);
          dash(g, x + (side as number) * w * 0.5, py, px - (side as number) * 95 * s, py, a * 0.7, ease((t - at0) / 0.3), 3 * s);
          pill(g, px, py, tx as string, a * clamp(u), 24 * s * Math.max(0.01, u), k === 3);
        });
      }});
      return it;
    },
  },
  { // 12 week after week: fifty-two stacks rise in a row as the camera tracks along them
    from: LS(12) - 0.35, to: LS(13) - 0.1,
    items: (t) => {
      const it: Item[] = [];
      const prog = clamp((t - LS(12) + 0.1) / (LE(12) - LS(12) + 0.2));
      for (let k = 0; k < 52; k++) {
        const u = k / 51, on = clamp(prog * 52 - k);
        if (k % 4 === 3 && on > 0.2) { const hb = (60 + 560 * Math.pow(u, 1.6)) * (0.25 + 0.75 * ease(on)); it.push({k: 'dyn', x: -1300 + u * 2600, z: -1, y: hb + 70, b: 1, hero: true, draw: (g, x2, y2, s2, a2) => I.tick(g, x2, y2, 0.8 * s2, (on - 0.2) / 0.8, a2, false)}); }
        it.push({k: 'bar', x: -1300 + u * 2600, z: 0, sc: 0.28, b: on > 0 ? mix(0.5, 1, on) : 0.12, hBar: (60 + 560 * Math.pow(u, 1.6)) * (0.25 + 0.75 * ease(on)) / 0.28, hero: on > 0.5});
      }
      for (const q of CR_BAR) if (q.z > 500) it.push({k: 'bar', x: q.x, z: q.z, b: fogB(q.z, 0.35), hBar: 80 + q.j * 300});
      return it;
    },
    counter: (t) => ['Week', String(Math.max(1, Math.round(52 * clamp((t - LS(12) + 0.1) / (LE(12) - LS(12) + 0.2)))))],
  },
  { // 13 a sea of closed eyes; the one in front opens, and its pupil is the brand star
    from: LS(13) - 0.35, to: AT + 0.6,
    items: (t) => {
      const op = sm(t, LS(13), wd(13, 'looking') + 0.2), st = sm(t, wd(13, 'away') - 0.2, wd(13, 'away') + 0.4);
      const it: Item[] = CR_EYE.map((q) => ({k: 'eyeC', x: q.x, z: q.z, y: 40, b: fogB(q.z, 0.5)}));
      it.push({k: 'dyn', x: 0, z: 0, b: 1, hero: true, draw: heroEye(op, 0, st, 2.4)});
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
  {l: 1, rows: [[["You'd", "you'd"], ['rather', 'rather'], ['guess.', 'guess']]], accent: ['guess.'], out: LE(1) + 0.15},
  {l: 4, rows: [[["You're", "you're"], ['not', 'not'], ['bad', 'bad']], [['with', 'with'], ['money.', 'money']]], accent: ['money.'], out: LE(4) + 0.15},
  {l: 6, rows: [[['A', 'a'], ['number', 'number'], ['you', 'you']], [["won't", "won't"], ['look', 'look'], ['at.', 'at']]], accent: ['look'], out: LE(6) + 0.15},
  {l: 11, rows: [[['Just', 'just'], ['to', 'to'], ['know.', 'know']]], accent: ['know.'], out: LE(11) + 0.15},
  {l: 13, rows: [[['They', 'they'], ['stopped', 'stopped']], [['looking', 'looking'], ['away.', 'away']]], accent: ['away.'], out: AT - 0.3},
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

export const LookAway: React.FC<{audio?: string}> = ({audio}) => {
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
