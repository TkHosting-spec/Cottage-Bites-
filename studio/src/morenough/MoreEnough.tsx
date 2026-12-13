/* WHY MORE MONEY DOESN'T ALWAYS FEEL LIKE ENOUGH (@themhos short, Millionaire Mindset). Same standard as the shorts: solid lit objects
 * with the house glow (soft halos, bloom) on one glossy stage, banner stars, one continuous camera with real motion blur, headlines
 * written by the light, a calm human voice. Objects only. The income stack doubles and a flat and a car arrive; the phone's balance
 * still drains before payday; the house glows in week one and is just home by month three; the treats sit on a floor that rises under
 * them (the new normal); two levels (income, the cost of being you) rise together; coins fall straight through until a jar catches
 * some; one stream splits to savings, investing and a little to enjoy while the lifestyle door stays shut; a flat that pays you next
 * to a car that costs you; stacks climbing into the light: your future. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh} = D;
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); const alts = s.split('|'); let n = Number(nth || 1); const i = W[l].findIndex((w) => alts.includes(norm(w[0])) && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(8) + 0.95;
export const MORENOUGH_SECONDS = AT + SHUT.end;
export const T = {
  income: wd(0, 'income'), doubles: wd(0, 'doubles|doubled', 0.35), flat: wd(0, 'flat', 0.6), car: wd(0, 'car', 0.75), everything: wd(0, 'everything', 0.9),
  somehow: wd(1, 'somehow', 0.2), balance: wd(1, 'balance', 0.5), payday: wd(1, 'payday', 0.9),
  first: wd(2, 'first', 0.2), amazing: wd(2, 'amazing', 0.45), three: wd(2, 'three', 0.7), home: wd(2, 'home', 0.95),
  phone: wd(3, 'phone', 0.15), dinners: wd(3, 'dinners', 0.35), treat: wd(3, 'treat', 0.6), normal: wd(3, 'normal', 0.95),
  up: wd(4, 'up', 0.3), does: wd(4, 'does', 0.55), you: wd(4, 'you', 0.95),
  rise: wd(5, 'rise', 0.45), progress: wd(5, 'progress', 0.6), stays: wd(5, 'stays', 0.95),
  decide: wd(6, 'decide', 0.25), lifestyle: wd(6, 'lifestyle', 0.45), savings: wd(6, 'savings', 0.65), investing: wd(6, 'investing', 0.8), enjoy: wd(6, 'enjoy', 0.95),
  pay: wd(7, 'pay', 0.45), cost: wd(7, 'cost', 0.85),
  do: wd(8, 'do', 0.6), future: wd(8, 'future', 0.95),
};
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const env = (t: number, a: number, b: number, e = 0.12) => sm(t, a, a + e) * (1 - sm(t, b - e, b));
const pulse = (t: number, at0: number, w: number) => Math.exp(-(((t - at0) / w) ** 2));
const spring = (t: number, at0: number, amp: number, f = 9, d = 5) => (t < at0 ? 0 : amp * Math.exp(-(t - at0) * d) * Math.sin((t - at0) * f));
const pop = (t: number, at0: number, d = 0.42) => p(t, at0, at0 + d, back);
/** a fall: 0 above, 1 landed */
const drop = (t: number, at0: number, d = 0.34) => { const u = clamp((t - at0) / d); return u < 1 ? u * u : 1; };


/* ---------------------------------------------------------------- camera: one continuous move (monotone cubic keys + organic float) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, X6 = 10800, X7 = 12800, X8 = 14700, XEND = 15700;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 - 40, -470, -1090, 0], [LE(0) - 0.15, X0, -480, -990, 0],
  [LE(0) + 0.85, X1, -500, -1030, 0], [LE(1) - 0.15, X1 + 10, -500, -960, 0],
  [LE(1) + 0.85, X2, -440, -1060, 0], [T.three - 0.3, X2, -440, -980, 0], [LE(2) - 0.15, X2 + 10, -430, -1020, 0],
  [LE(2) + 0.85, X3, -440, -1010, 0], [LE(3) - 0.15, X3 + 10, -450, -950, 0],
  [LE(3) + 0.85, X4, -520, -1090, 0], [LE(4) - 0.15, X4 + 10, -540, -1010, 0],
  [LE(4) + 0.85, X5, -500, -1010, 0], [LE(5) - 0.15, X5, -480, -950, 0],
  [LE(5) + 0.85, X6 + 60, -480, -1090, 0], [LE(6) - 0.15, X6 + 80, -470, -1040, 0],
  [LE(6) + 0.85, X7, -430, -1030, 0], [LE(7) - 0.15, X7 + 10, -430, -970, 0],
  [LE(7) + 0.85, X8, -450, -1070, 0], [AT - 0.6, X8 + 60, -470, -1010, 0],
  [AT + 6.5, X8 + 60, -820, -1600, 0],
];
const KT = KEYS.map((k) => k[0]);
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length, d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], u = (x - xs[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * ys[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * ys[i + 1] + (u3 - u2) * h * m[i + 1];
  };
};
const CX = monotone(KT, KEYS.map((k) => k[1])), CY = monotone(KT, KEYS.map((k) => k[2])), CZ = monotone(KT, KEYS.map((k) => k[3])), CR = monotone(KT, KEYS.map((k) => k[4]));
const cam = (t: number): Cam => ({x: CX(t) + Math.sin(t * 0.37) * 13 + Math.sin(t * 0.83) * 4, y: CY(t) + Math.cos(t * 0.29) * 9, z: CZ(t) + Math.sin(t * 0.23) * 14, r: CR(t) + Math.sin(t * 0.21) * 0.004});
const proj = (c: Cam, X: number, Y: number, Z: number) => {
  const S = F / (Z - c.z), x = (X - c.x) * S, y = (Y - c.y) * S, cr = Math.cos(c.r), sr = Math.sin(c.r);
  return {x: 540 + x * cr - y * sr, y: 960 + x * sr + y * cr, S};
};
/** world plane at depth Z; R mirrors it about the floor (reflections). false when the plane is behind the lens */
const pl = (g: G, c: Cam, Z: number, R = false) => {
  if (Z - c.z < 40) return false;
  const S = F / (Z - c.z), cr = Math.cos(c.r), sr = Math.sin(c.r), f = R ? -1 : 1;
  const ox = -c.x * S, oy = -c.y * S;
  g.setTransform(S * cr, S * sr, -S * sr * f, S * cr * f, 540 + ox * cr - oy * sr, 960 + ox * sr + oy * cr);
  return true;
};
const scr = (g: G) => g.setTransform(1, 0, 0, 1, 0, 0);
/* ---------------------------------------------------------------- depth: R = reflections on the glossy stage, B = the back
 * layer (spotlights, cast shadows, objects far behind the floor line; slightly out of focus), F = the front layer (sharp). */
type Pass = 'R' | 'B' | 'F';
const ZB = 200;
const on = (P: Pass, z: number) => P === 'R' || (P === 'B') === (z >= ZB);
const at = (g: G, c: Cam, z: number, P: Pass) => pl(g, c, z, P === 'R');
const hz = K3.haze;
const spot = (g: G, c: Cam, t: number, x: number, z: number, pw: number, a: number, seed: number, h = -1600) => K3.spotP(g, c, t, x, h, z, x, z, pw, 0.8 * a, seed);
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on0: number) => (t < on0 ? 0 : t < on0 + 0.05 ? 1 : t < on0 + 0.1 ? 0.3 : sm(t, on0 + 0.1, on0 + 0.25));
const rise = (g: G, k: number, h: number, fn: () => void) => {
  if (k <= 0.003) return;
  g.save(); g.beginPath(); g.rect(-1e5, -1e5, 2e5, 1e5); g.clip(); g.translate(0, (1 - k) * h); fn(); g.restore();
};
/** grow upward from a base line (a pot being thrown, a sheet unfolding) */
const grow = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; g.save(); g.translate(x, y); g.scale(1, k); g.translate(-x, -y); fn(); g.restore(); };
/** a curve of light through world points, drawn in screen space (so it can cross depths) */
const ribbon = (g: G, c: Cam, pts: number[][], a: number, wide = 14, core = 3.2) => {
  if (a <= 0.003 || pts.length < 2) return;
  scr(g);
  g.beginPath();
  pts.forEach((q, i) => { const s = proj(c, q[0], q[1], q[2]); if (i) g.lineTo(s.x, s.y); else g.moveTo(s.x, s.y); });
  const S0 = proj(c, pts[0][0], pts[0][1], pts[0][2]).S;
  V.lighter(g, () => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = `rgba(57,125,255,${0.26 * a})`; g.lineWidth = wide * S0; g.stroke();
    g.strokeStyle = `rgba(214,228,255,${0.75 * a})`; g.lineWidth = core * S0; g.stroke(); g.lineCap = 'butt';
  });
};
const bez = (a: number[], b: number[], c2: number[], u: number) => [0, 1, 2].map((j) => (1 - u) * (1 - u) * a[j] + 2 * (1 - u) * u * b[j] + u * u * c2[j]);


/* ---------------------------------------------------------------- solid objects in true perspective (drawn in screen space from world corners) */
type Pt = {x: number; y: number; S: number};
const vis = (P: Pass, zc: number) => P === 'R' || (P === 'B') === (zc >= ZB);
const polyP = (g: G, pts: Pt[]) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); };
type BoxOpt = {top?: string; front?: string; side?: string; edge?: number; glow?: number; a?: number};
/** an axis-aligned block: x0..x1, yT (top, negative = up)..yB, z0 (front)..z1 (back). R mirrors it in the stage. */
const box = (g: G, c: Cam, P: Pass, x0: number, x1: number, yT: number, yB: number, z0: number, z1: number, L: number, o: BoxOpt = {}) => {
  if (z0 - c.z < 60 || L <= 0.003) return;
  const m = P === 'R', Y = (y: number) => (m ? -y : y), pt = (x: number, y: number, z: number) => proj(c, x, Y(y), z);
  scr(g); g.save(); g.globalAlpha = clamp(o.a ?? 1);
  const f = [pt(x0, yT, z0), pt(x1, yT, z0), pt(x1, yB, z0), pt(x0, yB, z0)];
  const edge = `rgba(201,209,222,${(o.edge ?? 0.5) * L})`;
  const face = (pts: Pt[], fill: string | CanvasGradient) => { polyP(g, pts); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.4; g.lineJoin = 'round'; g.stroke(); };
  if (c.x < x0) face([pt(x0, yT, z1), pt(x0, yT, z0), pt(x0, yB, z0), pt(x0, yB, z1)], o.side ?? D.col(D.K.grey, L * 0.75));
  if (c.x > x1) face([pt(x1, yT, z0), pt(x1, yT, z1), pt(x1, yB, z1), pt(x1, yB, z0)], o.side ?? D.col(D.K.dim, L));
  if (!m && c.y < yT) face([pt(x0, yT, z1), pt(x1, yT, z1), pt(x1, yT, z0), pt(x0, yT, z0)], o.top ?? D.col(D.K.grey, L));
  const gr = g.createLinearGradient(0, f[0].y, 0, f[3].y); gr.addColorStop(0, D.col(D.K.dim, L)); gr.addColorStop(1, D.col(D.K.deep, L * 0.9));
  face(f, o.front ?? gr);
  if (o.glow && o.glow > 0.01) V.lighter(g, () => { polyP(g, f); g.strokeStyle = `rgba(141,181,255,${0.9 * o.glow!})`; g.lineWidth = 3; g.stroke(); D.glowDot(g, (f[0].x + f[2].x) / 2, (f[0].y + f[2].y) / 2, Math.abs(f[1].x - f[0].x) * 1.2, 0.3 * o.glow!, '141,181,255'); });
  g.restore();
};
/** a point of light in world space */
const spark = (g: G, c: Cam, x: number, y: number, z: number, r: number, a: number) => { if (a <= 0.003) return; const q = proj(c, x, y, z); scr(g); V.lighter(g, () => { D.glowDot(g, q.x, q.y, r * 3 * q.S, 0.45 * a, '57,125,255'); D.glowDot(g, q.x, q.y, r * q.S, 0.95 * a, '214,228,255'); }); };

/* ---------------------------------------------------------------- lit objects: every hero object gets a soft halo behind it (the house glow) */
const halo = (g: G, x: number, y: number, r: number, a: number, rgb = '170,200,255') => { if (a > 0.003) V.lighter(g, () => D.glowDot(g, x, y, r, a, rgb)); };
/** draw fn on the plane at depth z when it belongs to this pass (R = mirrored in the stage) */
const onZ = (g: G, c: Cam, P: Pass, z: number, fn: () => void) => { if (!vis(P, z) || !at(g, c, z, P)) return; g.save(); fn(); g.restore(); };
const glints = (g: G, t: number, pts: number[][], k: number, seed: number) => pts.forEach((q, i) => D.glint(g, q[0], q[1], q[2] * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.7 + seed)), k * (0.6 + 0.4 * Math.sin(t * 3.1 + i * 2.3 + seed))));
/** a falling coin (world plane): from y0 to the floor with a small bounce */
const fallCoin = (g: G, x: number, y0: number, y1: number, u: number, r: number, L: number) => { if (u <= 0 || u >= 1.4) return; const k = clamp(u); const y = mix(y0, y1, k * k) - (u > 1 ? Math.sin((u - 1) * Math.PI * 2.5) * 14 * (1.4 - u) : 0); D.coin(g, x, y, r, r * 0.26, L, 0.2); };

/* ---------------------------------------------------------------- 0: your income doubles; new flat, better car, nicer everything */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = 1.0 * lt;
  const dbl = sm(t, T.doubles - 0.15, T.doubles + 0.6), flatIn = sm(t, T.flat - 0.3, T.flat + 0.5), carIn = sm(t, T.car - 0.35, T.car + 0.45), every = sm(t, T.everything - 0.1, T.everything + 0.5);
  if (P === 'B') { spot(g, c, t, X0 - 300, 120, 360, lt, 11, -1800); spot(g, c, t, X0 + 260, 420, 420, lt * flatIn, 12, -1900); K3.pool(g, c, X0 - 300, 120, 380, 0.5 * lt, '170,200,255'); K3.pool(g, c, X0 + 140, 80, 520, 0.45 * lt * carIn, '170,200,255'); K3.cast(g, c, X0 - 300, 130, 420, 200, 0.5 * lt); }
  // the flat rises behind, its windows lighting floor by floor
  onZ(g, c, P, 440, () => { rise(g, flatIn, 820, () => { halo(g, X0 + 300, -420, 520, 0.28 * L * flatIn); D.flat(g, X0 + 300, 0, 360, 780, L * hz(440), sm(t, T.flat, T.flat + 1.2)); }); });
  // the income: one stack, then its twin (it doubles)
  onZ(g, c, P, 120, () => {
    halo(g, X0 - 330, -150, 300, 0.3 * L);
    D.stack(g, X0 - 420, 0, 9, 74, 18, L, 0.15, 1, 3);
    if (dbl > 0.003) { g.save(); g.globalAlpha *= clamp(dbl * 2); D.stack(g, X0 - 250, 0, 9 * dbl, 74, 18, L, 0.35 * dbl, 1, 7); g.restore(); halo(g, X0 - 250, -150, 260, 0.35 * L * pulse(t, T.doubles + 0.5, 0.5)); }
  });
  // the car glides in, front and sharp
  onZ(g, c, P, 60, () => { if (carIn <= 0.003) return; const x = mix(X0 - 1100, X0 + 200, carIn); halo(g, x, -80, 380, 0.25 * L * carIn); D.car(g, x, 0, 2.3, L, every, 0.1); });
  // nicer everything: glints on all of it
  onZ(g, c, P, 60, () => glints(g, t, [[X0 + 380, -210, 26], [X0 - 300, -250, 22], [X0 + 120, -190, 18]], L * every * (1 - sm(t, LE(0) + 0.3, LE(0) + 0.9)), 1));
};

/* ---------------------------------------------------------------- 1: still checking your balance the week before payday */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = 1.0 * lt, k = sm(t, LS(1) - 0.3, LS(1) + 0.4);
  const days = sm(t, T.somehow, T.payday + 0.4, ), bal = mix(412.8, 38.6, sm(t, T.balance - 0.2, T.payday + 0.5));
  if (P === 'B') { spot(g, c, t, X1, 120, 380, lt, 21, -1800); K3.pool(g, c, X1, 120, 420, 0.5 * lt, '170,200,255'); K3.cast(g, c, X1, 130, 360, 260, 0.55 * lt * k); }
  // the calendar behind, days tearing off toward payday
  onZ(g, c, P, 420, () => { const d = 18 + Math.floor(days * 9.99); halo(g, X1 + 330, -760, 300, 0.2 * L * k); D.calendar(g, X1 + 330, -760, 300, 300, Math.min(27, d), L * hz(420) * k, (days * 9.99) % 1); D.pill(g, X1 + 330, -560, 'PAYDAY 28', L * k * sm(t, T.payday - 0.2, T.payday + 0.2), pop(t, T.payday - 0.2), 26, true); });
  // the phone, front, its banking screen draining
  onZ(g, c, P, 110, () => {
    rise(g, k, 900, () => {
      halo(g, X1 - 60, -420, 520, 0.32 * L);
      D.phone(g, X1 - 60, -40, 380, 760, L, (s, w, h) => {
        s.fillStyle = 'rgba(23,29,41,1)'; s.fillRect(0, 0, w, h);
        s.fillStyle = D.K.mid; s.font = '500 26px InterTightR'; s.textAlign = 'center'; s.fillText('BALANCE', w / 2, 150);
        const low = bal < 100; s.fillStyle = low ? D.K.glow : D.K.card; s.font = '300 84px InterTightR'; s.fillText('£' + bal.toFixed(2), w / 2, 250);
        for (let i = 0; i < 5; i++) { const y = 330 + i * 70, on = clamp(days * 6 - i); if (on <= 0) continue; s.globalAlpha = on; s.fillStyle = 'rgba(42,52,72,1)'; D.rrect(s, 26, y, w - 52, 54, 12); s.fill(); s.fillStyle = D.K.line; s.font = '500 22px InterTightR'; s.textAlign = 'left'; s.fillText(['RENT', 'CAR', 'DINNER', 'PHONE', 'GYM'][i], 46, y + 35); s.textAlign = 'right'; s.fillText(['−£950', '−£389', '−£64', '−£59', '−£42'][i], w - 46, y + 35); s.globalAlpha = 1; s.textAlign = 'center'; }
      });
    });
  });
};

/* ---------------------------------------------------------------- 2: week one it feels amazing; by month three it's just home */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = 1.0 * lt, k = sm(t, LS(2) - 0.3, LS(2) + 0.5);
  const wow = sm(t, T.amazing - 0.3, T.amazing + 0.3) * (1 - sm(t, T.three - 0.2, T.home + 0.2)), dull = sm(t, T.three - 0.2, T.home + 0.3);
  const glow = 0.35 + 0.65 * wow - 0.15 * dull;
  if (P === 'B') { spot(g, c, t, X2, 160, 520, lt * (0.55 + 0.6 * wow - 0.25 * dull), 31, -1900); K3.pool(g, c, X2, 160, 620, (0.4 + 0.5 * wow) * lt, '170,200,255'); K3.cast(g, c, X2, 170, 640, 300, 0.5 * lt * k); }
  onZ(g, c, P, 160, () => {
    rise(g, k, 900, () => {
      halo(g, X2, -330, 760, (0.2 + 0.5 * wow) * L);
      D.house(g, X2, 0, 720, L * (1 + 0.12 * wow), glow);
      glints(g, t, [[X2 - 260, -560, 34], [X2 + 300, -470, 26], [X2 + 40, -760, 30], [X2 - 380, -260, 20]], L * wow, 2);
    });
  });
  onZ(g, c, P, 40, () => {
    D.pill(g, X2 - 330, -760, 'WEEK 1', L * sm(t, T.first - 0.1, T.first + 0.3) * (1 - dull), pop(t, T.first - 0.1), 30, true);
    D.pill(g, X2 + 330, -760, 'MONTH 3', L * dull, pop(t, T.three - 0.15), 30);
  });
};

/* ---------------------------------------------------------------- 3: the nicer phone, the nicer dinners: every treat quietly turns into normal (the floor rises under them) */
const P3 = [-380, 0, 380];
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = 1.0 * lt;
  const ins = [T.phone, T.dinners, T.treat].map((w) => pop(t, w - 0.3, 0.5));
  const norm = sm(t, T.normal - 0.5, T.normal + 0.6), base = -170 * norm;
  if (P === 'B') { P3.forEach((dx, i) => spot(g, c, t, X3 + dx, 120, 220, lt * ins[i] * (1 - 0.55 * norm), 41 + i, -1800)); K3.pool(g, c, X3, 120, 620, 0.45 * lt * (1 - 0.4 * norm), '170,200,255'); }
  if (!vis(P, 60)) return;
  // the baseline: a wide platform that rises and carries everything up with it
  box(g, c, P, X3 - 620, X3 + 620, base - 40, 0, 20, 300, L, {glow: 0.5 * pulse(t, T.normal + 0.3, 0.5)});
  onZ(g, c, P, 120, () => {
    P3.forEach((dx, i) => {
      const x = X3 + dx, y = base - 40, a = ins[i]; if (a <= 0.003) return;
      const sh = 1 - 0.55 * norm, Li = L * (1 - 0.18 * norm);
      g.save(); g.translate(x, y); g.scale(a, a); g.translate(-x, -y);
      halo(g, x, y - 200, 300, 0.4 * Li * sh);
      const ty = Pl.plinth(g, x, y, 200, 150, Li);
      if (i === 0) D.phone(g, x, ty, 120, 230, Li * 1.05, (s, w, h) => { const gr = s.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(57,125,255,0.9)'); gr.addColorStop(1, 'rgba(23,29,41,1)'); s.fillStyle = gr; s.fillRect(0, 0, w, h); });
      if (i === 1) O.bowl(g, x, ty, 0.95, Li * 1.05, 0);
      if (i === 2) R.mug(g, x, ty, 1.9, Li * 1.05, t, 1);
      glints(g, t, [[x + 60, ty - 180, 22]], Li * sh * pulse(t, [T.phone, T.dinners, T.treat][i] + 0.3, 0.7), i);
      g.restore();
    });
  });
};

/* ---------------------------------------------------------------- 4: the money goes up, but so does the cost of being you (two levels that rise together) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = 1.0 * lt, k = sm(t, LS(4) - 0.3, LS(4) + 0.4);
  const inc = sm(t, T.up - 0.3, T.up + 0.9), cost = sm(t, T.does - 0.2, T.you + 0.4);
  const lvI = 0.3 + 0.6 * inc, lvC = 0.25 + 0.6 * cost;
  if (P === 'B') { spot(g, c, t, X4 - 200, 120, 260, lt, 51, -1800); spot(g, c, t, X4 + 200, 120, 260, lt * k, 52, -1800); K3.pool(g, c, X4, 120, 520, 0.5 * lt, '170,200,255'); K3.cast(g, c, X4, 130, 600, 320, 0.5 * lt * k); }
  onZ(g, c, P, 120, () => {
    rise(g, k, 1100, () => {
      halo(g, X4 - 200, -380 - 400 * lvI, 320, 0.45 * L * inc);
      halo(g, X4 + 200, -380 - 400 * lvC, 320, 0.3 * L * cost);
      D.bar(g, X4 - 200, 0, 190, 900, lvI, L, t);
      D.bar(g, X4 + 200, 0, 190, 900, lvC, L * 0.92, t + 1.3);
      // the gap between them never grows
      const yI = -6 - 888 * lvI, yC = -6 - 888 * lvC;
      V.lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.6 * L * cost})`; g.lineWidth = 3; g.setLineDash([10, 12]); g.beginPath(); g.moveTo(X4 - 90, yI); g.lineTo(X4 + 90, yC); g.stroke(); g.setLineDash([]); });
      D.pill(g, X4 - 200, 60, 'INCOME', L, 1, 26);
      D.pill(g, X4 + 200, 60, 'COST OF YOU', L * cost, pop(t, T.does - 0.2), 26, true);
    });
  });
};

/* ---------------------------------------------------------------- 5: a pay rise isn't progress until some of it stays (coins fall straight through; then a jar catches them) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = 1.0 * lt;
  const jarIn = sm(t, T.progress - 0.4, T.stays - 0.3), fill = sm(t, T.stays - 0.5, LE(5) + 0.9);
  if (P === 'B') { spot(g, c, t, X5, 120, 320, lt, 61, -1800); K3.pool(g, c, X5, 120, 380, (0.35 + 0.4 * fill) * lt, '170,200,255'); }
  onZ(g, c, P, 120, () => {
    // the stream: coins falling through the light (before the jar, they pass through the floor and are gone)
    for (let i = 0; i < 16; i++) {
      const t0 = LS(5) - 0.2 + i * 0.28; const u = (t - t0) / 0.7; if (u <= 0 || u >= 1.4) continue;
      const caught = t0 > T.stays - 1.2;
      const x = X5 + (hsh(i * 3.3) - 0.5) * 60, y1 = caught ? -80 - 18 * Math.min(10, (t0 - (T.stays - 1.2)) / 0.28) : 140;
      g.save(); if (!caught && u > 1) g.globalAlpha *= clamp(1.4 - u) * 2.5; fallCoin(g, x, -1150, y1, u, 54, L); g.restore();
    }
    if (jarIn > 0.003) {
      const x = mix(X5 - 900, X5, jarIn);
      halo(g, x, -260, 420, (0.2 + 0.38 * fill) * L);
      const n = 10 * fill; D.stack(g, x, -28, n, 70, 18, L, 0.3 + 0.5 * fill, 1, 4);
      R.jar(g, x, 0, 230, 400, jarIn, L);
      glints(g, t, [[x + 80, -360, 26]], L * pulse(t, T.stays + 0.5, 0.5), 5);
    }
  });
};

/* ---------------------------------------------------------------- 6: decide where it goes before your lifestyle does: some to savings, some to investing, a little to enjoy */
const DEST = [-420, 0, 400];
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = 1.0 * lt, k = sm(t, LS(6) - 0.3, LS(6) + 0.4);
  const on = [T.savings, T.investing, T.enjoy].map((w) => sm(t, w - 0.25, w + 0.4));
  const door = sm(t, T.lifestyle - 0.3, T.lifestyle + 0.5);
  if (P === 'B') { DEST.forEach((dx, i) => spot(g, c, t, X6 + dx, 140, 220, lt * (0.3 + 0.7 * on[i]), 71 + i, -1800)); K3.pool(g, c, X6, 140, 640, 0.45 * lt, '170,200,255'); }
  // the lifestyle door at the back: it stays shut
  onZ(g, c, P, 520, () => { g.save(); g.globalAlpha *= k * (1 - 0.5 * door); R.door(g, X6 + 760, 0, 280, 620, L * hz(520) * 0.7, 0.25 * (1 - door), 0.4 * (1 - door)); g.restore(); D.pill(g, X6 + 760, -700, 'LIFESTYLE', L * k * 0.7 * (1 - 0.5 * door), 1, 26); });
  onZ(g, c, P, 140, () => {
    rise(g, k, 900, () => {
      DEST.forEach((dx, i) => { const x = X6 + dx; halo(g, x, -300, 300, (0.12 + 0.45 * on[i]) * L); Pl.plinth(g, x, 0, i === 2 ? 170 : 220, 140, L * (0.7 + 0.3 * on[i])); });
      R.jar(g, X6 + DEST[0], -140, 190, 300, 1, L * (0.75 + 0.3 * on[0])); D.stack(g, X6 + DEST[0], -166, 7 * on[0], 58, 16, L, 0.5 * on[0], 1, 2);
      Pl.chartCard(g, X6 + DEST[1], -360, 300, 260, on[1], L * (0.75 + 0.3 * on[1]), t);
      R.mug(g, X6 + DEST[2], -140, 2.0, L * (0.7 + 0.35 * on[2]), t, on[2]);
      D.pill(g, X6 + DEST[0], 70, 'SAVINGS', L * on[0], pop(t, T.savings - 0.2), 24, true);
      D.pill(g, X6 + DEST[1], 70, 'INVESTING', L * on[1], pop(t, T.investing - 0.2), 24, true);
      D.pill(g, X6 + DEST[2], 70, 'ENJOY', L * on[2], pop(t, T.enjoy - 0.2), 24, true);
    });
  });
  // the pay: one stream from above that splits three ways as each is named
  if (P === 'F') {
    const src = [X6, -1250, 140];
    DEST.forEach((dx, i) => {
      const u = sm(t, [T.savings, T.investing, T.enjoy][i] - 0.45, [T.savings, T.investing, T.enjoy][i] + 0.25); if (u <= 0.003) return;
      const end = [X6 + dx, i === 1 ? -520 : -460, 140], mid = [mix(src[0], end[0], 0.2), -900, 140];
      const pts = Array.from({length: 24}, (_, j) => bez(src, mid, end, (j / 23) * u));
      ribbon(g, c, pts, L * (i === 2 ? 0.6 : 1), i === 2 ? 9 : 14, i === 2 ? 2.2 : 3.2);
      if (u < 1) { const h = pts[pts.length - 1]; spark(g, c, h[0], h[1], h[2], 24, L); }
    });
    spark(g, c, src[0], src[1], src[2], 30, L * sm(t, T.decide - 0.3, T.decide + 0.2) * (1 - sm(t, LE(6), LE(6) + 0.6)));
  }
};

/* ---------------------------------------------------------------- 7: own things that pay you, not just things that cost you */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = 1.0 * lt, k = sm(t, LS(7) - 0.3, LS(7) + 0.4);
  const pays = sm(t, T.pay - 0.3, T.pay + 0.4), costs = sm(t, T.cost - 0.3, T.cost + 0.4);
  if (P === 'B') { spot(g, c, t, X7 - 300, 300, 380, lt * (0.4 + 0.6 * pays), 81, -1900); spot(g, c, t, X7 + 320, 120, 300, lt * (0.6 - 0.25 * costs), 82, -1800); K3.pool(g, c, X7 - 300, 300, 440, 0.5 * lt * pays, '170,200,255'); }
  // left, behind: the asset, its windows lit, dropping coins onto a growing stack in front of it
  onZ(g, c, P, 320, () => { rise(g, k, 900, () => { halo(g, X7 - 300, -380, 480, (0.15 + 0.45 * pays) * L); D.flat(g, X7 - 300, 0, 320, 640, L * hz(320), 0.3 + 0.7 * pays); }); D.pill(g, X7 - 300, -760, 'PAYS YOU', L * pays, pop(t, T.pay - 0.2), 28, true); });
  onZ(g, c, P, 120, () => {
    const n = 2 + 9 * sm(t, T.pay, LE(7) + 1.2); halo(g, X7 - 300, -120, 240, 0.35 * L * pays); D.stack(g, X7 - 300, 0, n, 66, 17, L, 0.45 * pays, 1, 9);
    for (let i = 0; i < 6; i++) { const t0 = T.pay + i * 0.32, u = (t - t0) / 0.55; if (u > 0 && u < 1) D.coin(g, X7 - 300 + (hsh(i) - 0.5) * 40, mix(-560, -40 - n * 17, u * u), 66, 17, L, 0.4); }
    // right, front: the car; coins leak out from under it and fade into the floor
    halo(g, X7 + 330, -90, 340, 0.18 * L);
    D.car(g, X7 + 330, 0, 1.9, L * (1 - 0.15 * costs), 0, 0);
    for (let i = 0; i < 6; i++) { const t0 = T.cost - 0.2 + i * 0.3, u = (t - t0) / 0.8; if (u <= 0 || u >= 1) continue; g.save(); g.globalAlpha *= 1 - u; D.coin(g, X7 + 300 + i * 18, mix(-10, 140, u), 40, 10, L * 0.8, 0); g.restore(); }
    D.pill(g, X7 + 330, -330, 'COSTS YOU', L * costs, pop(t, T.cost - 0.2), 28);
  });
};

/* ---------------------------------------------------------------- 8: earning more changes your income; what you do with it changes your future (stacks climbing into the light) */
const STAIR = Array.from({length: 7}, (_, i) => ({dx: -540 + i * 180, z: 120 + i * 60, n: 2 + i * 2}));
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4) return;
  const lt = flick(t, LS(8) - 0.3), fa = 1 - sm(t, AT - 0.3, AT + 0.5), L = 1.0 * lt * fa;
  const grow2 = sm(t, T.do - 0.3, T.future + 0.4), top = sm(t, T.future - 0.2, T.future + 0.6);
  if (P === 'B') { spot(g, c, t, X8 + 400, 500, 360, lt * fa * (0.4 + 0.6 * top), 91, -1900); K3.pool(g, c, X8, 300, 800, 0.4 * lt * fa, '170,200,255'); }
  STAIR.slice().reverse().forEach((s, j) => {
    const i = STAIR.length - 1 - j; const u = sm(t, LS(8) - 0.2 + i * 0.12, LS(8) + 0.4 + i * 0.12); if (u <= 0.003) return;
    onZ(g, c, P, s.z, () => { const n = (1 + s.n * (0.35 + 0.65 * grow2)) * u; halo(g, X8 + s.dx, -n * 17 - 40, 200, (0.12 + 0.4 * grow2 * (i / 6)) * L); D.stack(g, X8 + s.dx, 0, n, 62, 17, L * hz(s.z), 0.15 + 0.6 * grow2 * (i / 6), 1, i * 3, grow2); });
  });
  if (P === 'F') {
    const v = sm(t, T.do - 0.2, T.future + 0.5), i = Math.min(6, Math.floor(v * 6.99)), s = STAIR[i];
    const n = 1 + s.n * (0.35 + 0.65 * grow2);
    if (v > 0.003) spark(g, c, X8 + s.dx, -n * 17 - 50, s.z, 26, L * (1 - sm(t, FLY0 - 0.3, FLY0)));
  }
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8];

const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, XEND, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.03, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.97, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, XEND + 900, 2.4);
  g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- the far layer: out-of-focus drafts drifting in the dark */
const DRAFTS = Array.from({length: 18}, (_, i) => {
  const h = (k: number) => hsh(i * 3.71 + k * 1.93 + 0.4);
  return {x: -1600 + ((XEND + 2600) * (i + 0.2 + 0.6 * h(1))) / 18, y: -380 - 1300 * h(2), z: 2400 + 1300 * h(3), w: 220 + 160 * h(4), a0: (h(5) - 0.5) * 1.2, sp: (h(6) - 0.5) * 0.3, seed: i, blue: h(7) > 0.75};
});
const farLayer = (g: G, c: Cam, t: number) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  DRAFTS.forEach((d) => {
    const q = proj(c, d.x, d.y, d.z); if (q.x < -300 || q.x > 1380) return;
    if (!pl(g, c, d.z)) return;
    const y = d.y - 30 * Math.sin(t * 0.21 + d.seed), ang = d.a0 + d.sp * t + 0.06 * Math.sin(t * 0.4 + d.seed);
    const w = d.w, h = w * 1.3;
    g.save(); g.translate(d.x, y); g.rotate(ang);
    const s2 = w * 0.6, o = s2 * 0.35;
    g.strokeStyle = d.blue ? `rgba(141,181,255,${0.18 * fa})` : `rgba(217,227,242,${0.11 * fa})`; g.lineWidth = 3; void o;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(0, -k * s2 * 0.16, s2 * 0.7, s2 * 0.2, 0, 0, D.TAU); g.stroke(); }
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(7) - 0.4, LE(7) + 0.6, 0.5);

/* ---------------------------------------------------------------- render one instant of the world */
const drawPass = (g: G, t: number, c: Cam, P: 'B' | 'F') => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') K3.motes(g, c, t, -1200, XEND + 600, 0.8 * fa, 3);
  else floor(g, c, t);
  SCENES.forEach((s) => s(g, c, t, P));
  scr(g);
  if (P === 'F') K3.bokeh(g, c, t, -1300, XEND + 700, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  SCENES.forEach((s) => s(g, c, t, 'R'));
  scr(g);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, c, -900, XEND, 1 - sm(t, AT - 0.3, AT + 0.9));
  g.globalCompositeOperation = 'source-over';
};
const camSpeed = (t: number) => {
  const a = cam(t), b = cam(t - 1 / 60), Sa = F / -a.z, Sb = F / -b.z;
  return Math.hypot((a.x - b.x) * Sa, (a.y - b.y) * Sa) + (Math.abs(Sa - Sb) / Sa) * 900 + Math.abs(a.r - b.r) * 900;
};

const World: React.FC<{t: number; ready: boolean}> = ({t, ready}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const bufs = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const mk = (w: number, h: number) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    return {acc: mk(1080, 1920), accB: mk(1080, 1920), accF: mk(1080, 1920), smpB: mk(1080, 1920), smpF: mk(1080, 1920), refl: mk(1080, 1920), half: mk(540, 960),
      far: mk(1080, 1920), farS: mk(270, 480), b1: mk(270, 480), b2: mk(135, 240)};
  }, []);
  useLayoutEffect(() => {
    const out = ref.current; if (!out || !bufs) return;
    const tw = Math.min(t, shutWarp(t, AT));
    const n = clamp(Math.round(camSpeed(t) / 5), 1, 7);
    const cx = (cv: HTMLCanvasElement) => { const g = cv.getContext('2d')!; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; return g; };
    const aB = cx(bufs.accB), aF = cx(bufs.accF), sB = cx(bufs.smpB), sF = cx(bufs.smpF), rf = cx(bufs.refl);
    aB.clearRect(0, 0, 1080, 1920); aF.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < n; i++) {
      const ti = n === 1 ? tw : tw - (1 / 60) * (i / (n - 1) - 0.5), c = cam(n === 1 ? t : t - (1 / 60) * (i / (n - 1) - 0.5));
      drawRefl(rf, ti, c); drawPass(sB, ti, c, 'B'); drawPass(sF, ti, c, 'F');
      if (n === 1) { aB.drawImage(bufs.refl, 0, 0); aB.drawImage(bufs.smpB, 0, 0); aF.drawImage(bufs.smpF, 0, 0); break; }
      sB.globalCompositeOperation = 'destination-over'; sB.drawImage(bufs.refl, 0, 0); sB.globalCompositeOperation = 'source-over';
      for (const [a, s2] of [[aB, bufs.smpB], [aF, bufs.smpF]] as const) { a.globalCompositeOperation = 'lighter'; a.globalAlpha = 1 / n; a.drawImage(s2, 0, 0); a.globalAlpha = 1; a.globalCompositeOperation = 'source-over'; }
    }
    const hf = cx(bufs.half), acc = cx(bufs.acc), k = clamp(dofB(t));
    hf.clearRect(0, 0, 540, 960); hf.filter = 'blur(0.9px)'; hf.drawImage(bufs.accB, 0, 0, 540, 960); hf.filter = 'none';
    acc.clearRect(0, 0, 1080, 1920); acc.imageSmoothingQuality = 'high';
    acc.globalAlpha = k; acc.drawImage(bufs.half, 0, 0, 1080, 1920);
    acc.globalAlpha = 1 - k; acc.drawImage(bufs.accB, 0, 0); acc.globalAlpha = 1;
    acc.drawImage(bufs.accF, 0, 0);
    farLayer(cx(bufs.far), cam(t), tw);
    const b1 = cx(bufs.b1), b2 = cx(bufs.b2);
    b1.clearRect(0, 0, 270, 480); b1.filter = 'blur(3px)'; b1.drawImage(bufs.acc, 0, 0, 270, 480); b1.filter = 'none';
    b2.clearRect(0, 0, 135, 240); b2.filter = 'blur(5px)'; b2.drawImage(bufs.b1, 0, 0, 135, 240); b2.filter = 'none';
    const o = cx(out);
    const endFade = 1 - sm(t, AT - 0.55, AT + 0.45);
    o.clearRect(0, 0, 1080, 1920);
    K3.blurInto(o, bufs.far, bufs.farS, 2.2, endFade);
    o.globalAlpha = endFade; o.drawImage(bufs.acc, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.imageSmoothingQuality = 'high';
    o.globalAlpha = 0.5 * endFade; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.62 * endFade; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};


/* ---------------------------------------------------------------- headlines, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const line = (l: number, words: [string, string][]) => ({w: words.map((x) => x[0]), at: words.map((x) => wd(l, x[1]))});
const CAPS: Cap[] = [
  {lines: [line(0, [['Your', 'your'], ['income', 'income']]), line(0, [['doubles.', 'doubles|doubled']])], accent: ['doubles.'], out: LE(0) + 0.15, y: 250, Z: 104},
  {lines: [line(2, [['Just...', 'just'], ['home.', 'home']])], accent: ['home.'], out: LE(2) + 0.15, y: 260, Z: 108},
  {lines: [line(4, [['The', 'the#2'], ['cost', 'cost'], ['of', 'of']]), line(4, [['being', 'being'], ['you.', 'you']])], accent: ['you.'], out: LE(4) + 0.15, y: 240, Z: 104},
  {lines: [line(5, [['Some', 'some'], ['of', 'of'], ['it', 'it#2'], ['stays.', 'stays']])], accent: ['stays.'], out: LE(5) + 0.15, y: 260, Z: 100},
  {lines: [line(6, [['Decide', 'decide'], ['where', 'where']]), line(6, [['it', 'it#2'], ['goes.', 'goes#2']])], accent: ['goes.'], out: LE(6) - 2.6, y: 240, Z: 104},
  {lines: [line(8, [['Your', 'your#2'], ['future.', 'future']])], accent: ['future.'], out: AT - 0.35, y: 270, Z: 120},
];
const FONT = (Z: number) => `600 ${Z}px InterTightR`;
type Laid = {cap: Cap; words: {w: string; x: number; y: number; at: number; acc: boolean}[]};
const layout = (cap: Cap): Laid => {
  const words: Laid['words'] = [];
  cap.lines.forEach((L, j) => {
    const sp = measure(' ', FONT(cap.Z)), ww = L.w.map((x) => measure(x, FONT(cap.Z)));
    const tot = ww.reduce((s, x) => s + x, 0) + sp * (L.w.length - 1);
    let x = 540 - tot / 2;
    const y = cap.y + j * cap.Z * 1.18 + (cap.split !== undefined && j >= cap.split ? cap.Z * 0.42 : 0);
    L.w.forEach((w, i) => { words.push({w, x: x + ww[i] / 2, y, at: L.at[i], acc: cap.accent.includes(w)}); x += ww[i] + sp; });
  });
  return {cap, words};
};
const Captions: React.FC<{t: number; laid: Laid[]}> = ({t, laid}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {laid.map((L, ci) => {
      const o = sm(t, L.cap.out, L.cap.out + 0.45);
      if (o >= 1 || t < L.words[0].at - 0.2) return null;
      return L.words.map((w, i) => {
        const k = p(t, w.at - 0.06, w.at + 0.42); if (k <= 0) return null;
        const gl = p(t, w.at, w.at + 0.9);
        const tx = (props: React.SVGProps<SVGTextElement>, key: string) => <text key={key} x={w.x} y={w.y} textAnchor="middle" fontFamily="InterTightR" fontWeight={600} fontSize={L.cap.Z} letterSpacing={-0.01 * L.cap.Z} {...props}>{w.w}</text>;
        return (
          <g key={ci + '-' + i} opacity={k * (1 - o)} style={{filter: k < 0.98 || o > 0.01 ? `blur(${(1 - k) * 9 + o * 12}px)` : undefined}}>
            {w.acc && tx({fill: C.b3, opacity: 0.55, style: {filter: `blur(${L.cap.Z * 0.18}px)`}}, 'g')}
            {gl < 1 && tx({fill: '#CFE0FF', opacity: 0.75 * (1 - gl), style: {filter: 'blur(8px)'}}, 'i')}
            {tx({fill: w.acc ? C.glow : C.card}, 't')}
          </g>
        );
      });
    })}
  </svg>
);
/** the light: writes each line word by word, and at the end leaves the guide for the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), X8 + 540, -340, 480);
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 + 140, cy = Math.min(s.y, STAR.y) - 200;
    const x = (1 - u) * (1 - u) * s.x + 2 * (1 - u) * u * cx + u * u * STAR.x, y = (1 - u) * (1 - u) * s.y + 2 * (1 - u) * u * cy + u * u * STAR.y;
    return {x, y, a: p(t, FLY0 - 0.35, FLY0) * (1 - p(t, FLY1, FLY1 + 0.25))};
  }
  for (const L of laid) {
    const w2 = L.words; const t0 = w2[0].at - 0.3, t1 = w2[w2.length - 1].at + 0.55;
    if (t < t0 || t > t1) continue;
    const a = p(t, t0, t0 + 0.25) * (1 - p(t, t1 - 0.3, t1));
    if (t <= w2[0].at) return {x: w2[0].x - 60, y: w2[0].y - L.cap.Z * 0.32, a};
    for (let i = 0; i < w2.length - 1; i++) if (t <= w2[i + 1].at) { const k = inOut(clamp((t - w2[i].at) / (w2[i + 1].at - w2[i].at))); return {x: mix(w2[i].x, w2[i + 1].x, k), y: mix(w2[i].y, w2[i + 1].y, k) - L.cap.Z * 0.32, a}; }
    const lw = w2[w2.length - 1]; return {x: lw.x + 60 * p(t, lw.at, t1), y: lw.y - L.cap.Z * 0.32, a};
  }
  return null;
};
export const MoreEnough: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const fontsOk = useReelFonts();
  const ready = fontsOk;
  const laid = useMemo(() => (ready ? CAPS.map(layout) : []), [ready]);
  const tc = shutWarp(t, AT);
  const off = shutOff(t, AT);
  const lt = laid.length ? lightAt(t, laid) : null;
  const trail = lt ? Array.from({length: 7}, (_, i) => lightAt(t - i * 0.022, laid)).filter((q): q is {x: number; y: number; a: number} => !!q).map((q) => ({x: q.x, y: q.y})) : [];
  const skyCam = (tt: number) => { const c = cam(Math.min(tt, AT + 2)); return {x: c.x * 0.16, y: c.y * 0.16, z: (c.z + 1000) * -0.00045}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="morenough" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
