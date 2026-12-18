/* MAKE THE DECISION ONCE (@themhos short, Zero-Decision Living). Cryothum-style standard: solid lit objects with the house glow on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects
 * only. A lever pushed back and forth every morning, then a gavel that already struck yesterday; four empty chairs round a table holding
 * the morning meeting (GYM OR NOT? STUDY OR NOT?); a calendar tearing off days under MAYBE TOMORROW; the same coin flipped again and
 * again; the week with workouts dropped onto it on Sunday and a padlock; one block landing on TOMORROW under a lamp; five clocks at seven
 * and a seal; a house under the rain with the dumbbell inside and a ten-minute timer; a pile of decisions shrinking to one; the wheel
 * that turns the week by itself. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
import * as Mo from '../monday/draw4';
import * as M5 from '../multitask/draw5';
import * as Sp from '../selfpattern/draw9';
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
const AT = LE(9) + 0.95;
export const DECIDEONCE_SECONDS = AT + SHUT.end;
export const T = {
  decision: wd(0, 'decision', 0.7), made: wd(0, 'made', 0.9), yesterday: wd(0, 'yesterday', 0.97),
  meeting: wd(1, 'meeting', 0.3), gym: wd(1, 'gym', 0.5), study: wd(1, 'study', 0.7), today: wd(1, 'today', 0.9),
  maybe: wd(2, 'maybe', 0.85),
  lazy: wd(3, 'lazy', 0.45), same: wd(3, 'same', 0.75), over2: wd(3, 'over#2', 0.98),
  once: wd(4, 'once', 0.25), workouts: wd(4, 'workouts', 0.35), calendar: wd(4, 'calendar', 0.7), sunday: wd(4, 'sunday', 0.85), done: wd(4, 'done', 0.97),
  picked: wd(5, 'picked', 0.7), tonight: wd(5, 'tonight', 0.9),
  same2: wd(6, 'same', 0.3), every: wd(6, 'every', 0.45), seven: wd(6, 'seven', 0.6), debate: wd(6, 'debate', 0.95),
  rains: wd(7, 'rains', 0.45), home: wd(7, 'home', 0.65), tired: wd(7, 'tired', 0.8), ten: wd(7, 'ten', 0.9),
  easier: wd(8, 'easier', 0.35), stop: wd(8, 'stop', 0.6),
  system: wd(9, 'system', 0.7),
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
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, X6 = 10800, X7 = 12600, X8 = 14400, X9 = 16200, XEND = 17200;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 + 20, -470, -1100, 0], [LE(0) - 0.15, X0 + 40, -460, -990, 0],
  [LE(0) + 0.85, X1, -500, -1100, 0], [LE(1) - 0.15, X1 + 10, -490, -1020, 0],
  [LE(1) + 0.85, X2, -470, -1060, 0], [LE(2) - 0.15, X2 + 10, -460, -980, 0],
  [LE(2) + 0.85, X3, -430, -1040, 0], [LE(3) - 0.15, X3 + 10, -420, -960, 0],
  [LE(3) + 0.85, X4, -440, -1090, 0], [LE(4) - 0.15, X4 + 10, -440, -1020, 0],
  [LE(4) + 0.85, X5, -430, -1030, 0], [LE(5) - 0.15, X5 + 10, -420, -960, 0],
  [LE(5) + 0.85, X6, -460, -1080, 0], [LE(6) - 0.15, X6 + 10, -450, -1000, 0],
  [LE(6) + 0.85, X7, -470, -1060, 0], [LE(7) - 0.15, X7 + 10, -460, -990, 0],
  [LE(7) + 0.85, X8, -440, -1030, 0], [LE(8) - 0.15, X8 + 10, -430, -960, 0],
  [LE(8) + 0.85, X9, -480, -1100, 0], [AT - 0.6, X9 + 20, -480, -1010, 0],
  [AT + 6.5, X9 + 20, -820, -1600, 0],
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

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

/* ---------------------------------------------------------------- 0: talking yourself into the same thing every morning; the decision should've been made yesterday */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, made = sm(t, T.made - 0.5, T.made + 0.1), hit = pulse(t, T.yesterday, 0.25), wob = 1 - sm(t, T.decision - 0.3, T.made);
  if (P === 'B') { spot(g, c, t, X0 - 90, 160, 340, lt, 11, -1900); K3.pool(g, c, X0 - 90, 160, 380, 0.5 * lt, '170,200,255'); spot(g, c, t, X0 + 260, 160, 300, lt * made, 12, -1800); K3.pool(g, c, X0 + 260, 160, 320, (0.45 + 0.4 * hit) * lt * made, '141,181,255'); }
  // the lever you push back and forth every morning
  onZ(g, c, P, 160, () => { halo(g, X0 - 90, -220, 380, 0.3 * L); Sp.lever(g, X0 - 90, 0, 3.6, L, Math.sin(t * 3.4) * wob + (1 - wob), 0.3 * (1 - wob)); });
  // every morning: the week behind, one day lighting on each push of the lever
  onZ(g, c, P, 300, () => { ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((d, i) => { const on = clamp(t * 1.08 - i * 0.9 - 0.3); if (on <= 0) return; D.pill(g, X0 - 440 + i * 230, -820, d, L * hz(300) * on * (0.55 + 0.45 * pulse(t, 0.3 + i * 0.85 + 0.9, 0.4)), 1, 40, i === Math.floor(t * 1.08 - 0.3) % 5); }); });
  // the gavel: decided, yesterday
  onZ(g, c, P, 160, () => {
    if (made <= 0.003) return;
    g.save(); g.globalAlpha *= made;
    halo(g, X0 + 260, -120, 260, (0.3 + 0.4 * hit) * L, '141,181,255');
    O.block(g, X0 + 260, 0, 120, L, hit);
    const sw = T.yesterday - t; const ang = sw > 0 ? -0.9 * clamp(sw / 0.5) : -0.15 * Math.exp(-(t - T.yesterday) * 6);
    O.gavel(g, X0 + 320, -70, 1.3, ang, L, hit);
    g.restore();
  });
};

/* ---------------------------------------------------------------- 1: every morning, a meeting in your head: gym or not? study or not? is today the day? */
const SEATS = [[-380, 520], [380, 520], [-200, 260], [200, 260]];
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, mt = sm(t, T.meeting - 0.4, T.meeting + 0.3);
  if (P === 'B') { spot(g, c, t, X1, 380, 520, lt, 21, -2000); K3.pool(g, c, X1, 380, 560, 0.5 * lt, '170,200,255'); }
  SEATS.forEach((q, i) => onZ(g, c, P, q[1], () => { const k = clamp(mt * 4 - i); if (k <= 0) return; g.save(); g.globalAlpha *= k; O.chair(g, X1 + q[0], 0, 1.3, L * hz(q[1])); g.restore(); }));
  onZ(g, c, P, 390, () => { halo(g, X1, -200, 360, 0.2 * L * mt); g.fillStyle = D.col(D.K.dim, L * hz(390)); D.rrect(g, X1 - 300, -210, 600, 30, 12); g.fill(); g.fillStyle = D.col(D.K.deep, L); g.fillRect(X1 - 20, -180, 40, 180); });
  [['GYM OR NOT?', T.gym, -260, -760], ['STUDY OR NOT?', T.study, 240, -640], ['IS TODAY THE DAY?', T.today, -40, -880]].forEach(([txt, a0, dx, y]) => {
    onZ(g, c, P, 300, () => { const k = sm(t, (a0 as number) - 0.3, (a0 as number) + 0.1); D.pill(g, X1 + (dx as number), (y as number) + 20 * (1 - k), txt as string, L * k, mix(0.7, 1, k), 30, false); });
  });
};

/* ---------------------------------------------------------------- 2: every meeting is another chance to say... maybe tomorrow (the days tear off) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt, run = sm(t, LS(2), LE(2) + 0.6), may = sm(t, T.maybe - 0.3, T.maybe + 0.3);
  if (P === 'B') { spot(g, c, t, X2, 220, 400, lt, 31, -1900); K3.pool(g, c, X2, 220, 440, 0.5 * lt, '170,200,255'); }
  onZ(g, c, P, 220, () => {
    const d = 12 + run * 6.99;
    halo(g, X2, -560, 380, 0.25 * L);
    D.calendar(g, X2, -560, 420, 420, Math.floor(d), L, d % 1);
    D.pill(g, X2, -270, 'MAYBE TOMORROW', L * may, 1, 30, true);
    Mo.pagePile(g, X2 + 330, 0, 1 + run * 6, 200, L * 0.8);
  });
};

/* ---------------------------------------------------------------- 3: you're not lazy. you're deciding the same thing, over and over (the same coin, flipped again and again) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, lazy = sm(t, T.lazy - 0.4, T.lazy + 0.2), over = sm(t, LS(3) - 0.2, T.over2 + 0.4);
  if (P === 'B') { spot(g, c, t, X3, 160, 420, lt, 41, -1900); K3.pool(g, c, X3, 160, 460, 0.5 * lt, '170,200,255'); }
  onZ(g, c, P, 160, () => {
    for (let i = 0; i < 6; i++) {
      const k = clamp(over * 6 - i); if (k <= 0) continue;
      const x = X3 - 450 + i * 180, hop = Math.abs(Math.sin((t * 2.2 + i * 0.37) * Math.PI)), y = -90 - 240 * hop;
      g.save(); g.globalAlpha *= k * (i === 5 ? 1 : 0.45 + 0.08 * i);
      O.coin(g, x, y, 78, t * 9 + i, 0.2, L);
      D.floorShadow(g, x, 0, 60 * (1 - 0.5 * hop), 0.4 * L);
      g.restore();
    }
    void lazy;
  });
};

/* ---------------------------------------------------------------- 4: decide once. workouts go in the calendar on Sunday. done (the week, locked) */
const GYM = [0, 2, 4];
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, once = sm(t, T.once - 0.3, T.once + 0.3), wk = sm(t, T.workouts - 0.3, T.calendar + 0.3), done = sm(t, T.done - 0.3, T.done + 0.2);
  if (P === 'B') { spot(g, c, t, X4, 200, 560, lt, 51, -2000); K3.pool(g, c, X4, 200, 600, 0.5 * lt * (0.6 + 0.4 * once), '170,200,255'); }
  onZ(g, c, P, 200, () => {
    DAYS.forEach((dl, i) => {
      const x = X4 - 480 + i * 160, gym = GYM.includes(i), k = gym ? drop(t, T.workouts - 0.2 + GYM.indexOf(i) * 0.25, 0.32) : 0;
      Mo.dayBlock(g, x, 0, 1.2, dl, L, gym ? k : (i === 6 ? sm(t, T.sunday - 0.3, T.sunday + 0.3) : 0), 0, t);
      if (gym && k > 0) Mo.dumbbell(g, x, -150 - (1 - k) * 500, 0.45, L, k);
    });
    halo(g, X4, -380, 300, 0.4 * L * done, '141,181,255');
    O.padlock(g, X4, -300, 1.5, L, done);
    void wk;
  });
};

/* ---------------------------------------------------------------- 5: tomorrow's main task gets picked tonight (one block lands on tomorrow) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, pick = sm(t, T.picked - 0.4, T.picked + 0.2), land = drop(t, T.tonight - 0.25, 0.34);
  if (P === 'B') { spot(g, c, t, X5, 160, 360, lt, 61, -1900); K3.pool(g, c, X5, 160, 400, 0.5 * lt * (0.5 + 0.5 * land), '141,181,255'); }
  // the lamp still on (tonight)
  onZ(g, c, P, 520, () => { halo(g, X5 - 380, -520, 320, 0.35 * L, '255,236,200'); O.domeLamp(g, X5 - 380, 0, 1.4, L * hz(520), 1); });
  onZ(g, c, P, 160, () => {
    Mo.dayBlock(g, X5, 0, 1.8, 'TOMORROW', L, land, 0, t);
    halo(g, X5, -320, 240, 0.4 * L * land, '141,181,255');
    if (pick > 0.003) { g.save(); g.globalAlpha *= pick; O.block(g, X5, -198 - (1 - land) * 600, 90, L, land); g.restore(); }
    D.pill(g, X5, -460, 'MAIN TASK', L * land, 1, 26, true);
  });
};

/* ---------------------------------------------------------------- 6: learning a skill? same time every day. seven p.m. not up for debate */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, same = sm(t, T.same2 - 0.3, T.every + 0.5), seven = pulse(t, T.seven, 0.4), deb = sm(t, T.debate - 0.4, T.debate + 0.2);
  if (P === 'B') { spot(g, c, t, X6, 260, 560, lt, 71, -2000); K3.pool(g, c, X6, 260, 600, 0.45 * lt, '170,200,255'); }
  // five clocks in depth, every one at seven
  [[-420, 520], [-210, 380], [0, 260], [210, 380], [420, 520]].forEach((q, i) => onZ(g, c, P, q[1], () => {
    const k = clamp(same * 5 - Math.abs(i - 2) * 1.2); if (k <= 0) return;
    g.save(); g.globalAlpha *= k; halo(g, X6 + q[0], -380, 200, (0.2 + 0.3 * seven) * L * hz(q[1]), '141,181,255'); D.watch(g, X6 + q[0], -380, 120, L * hz(q[1]), 7, 0.3 + seven); g.restore();
  }));
  onZ(g, c, P, 160, () => { if (deb <= 0.003) return; halo(g, X6, -120, 200, 0.4 * L * deb, '141,181,255'); Sp.seal(g, X6, -40, 1.6 * mix(1.4, 1, deb), L * deb, 0); });
};

/* ---------------------------------------------------------------- 7: a rule for the bad days: rain? train at home. tired? ten minutes */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, rains = sm(t, T.rains - 0.4, T.rains + 0.2), home = sm(t, T.home - 0.4, T.home + 0.3), tired = sm(t, T.tired - 0.4, T.tired + 0.2), ten = sm(t, T.ten - 0.2, LE(7) + 0.8);
  if (P === 'B') { spot(g, c, t, X7 - 230, 200, 340, lt, 81, -1900); K3.pool(g, c, X7 - 230, 200, 380, 0.5 * lt, '170,200,255'); spot(g, c, t, X7 + 260, 160, 300, lt * tired, 82, -1800); K3.pool(g, c, X7 + 260, 160, 320, 0.5 * lt * tired, '141,181,255'); }
  onZ(g, c, P, 200, () => {
    Mo.rain(g, X7 - 230, -1000, -540, 460, L * rains, t);
    halo(g, X7 - 230, -260, 320, 0.3 * L * home, '255,236,200');
    D.house(g, X7 - 230, 0, 420, L, home);
    if (home > 0.003) Mo.dumbbell(g, X7 - 230, -40, 0.5, L * home, home);
  });
  onZ(g, c, P, 160, () => { if (tired <= 0.003) return; g.save(); g.globalAlpha *= tired; halo(g, X7 + 260, -150, 220, 0.4 * L, '141,181,255'); M5.timer(g, X7 + 260, 0, 120, L, 1 - ten, 0.6); D.pill(g, X7 + 260, -330, '10 MIN', L, 1, 26, true); g.restore(); });
};

/* ---------------------------------------------------------------- 8: decisions get easier when you stop making them every day (the pile shrinks into one card) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4 || t > LE(8) + 1.8) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, ease = sm(t, T.easier - 0.3, T.stop + 0.6);
  if (P === 'B') { spot(g, c, t, X8, 160, 420, lt, 91, -1900); K3.pool(g, c, X8, 160, 460, 0.5 * lt * (0.6 + 0.4 * ease), '141,181,255'); }
  onZ(g, c, P, 160, () => {
    halo(g, X8, -250, 360, (0.2 + 0.3 * ease) * L, '141,181,255');
    Mo.pagePile(g, X8 - 120, 0, mix(22, 1, ease), 300, L);
    V.scale(g, X8 + 300, 0, 0.9, mix(-0.25, 0.15, ease), L);
  });
};

/* ---------------------------------------------------------------- 9: make the decision once... let your system handle the repetition (the wheel turns, the week lights itself) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(8) - 0.4) return;
  const lt = flick(t, LS(9) - 0.35), L = lt, sys = sm(t, T.system - 0.4, T.system + 0.4), fade = 1 - sm(t, AT - 0.3, AT + 0.9), spin = Math.max(0, t - T.system) * 2.2 * sys;
  if (P === 'B') { spot(g, c, t, X9, 300, 520, lt * fade, 101, -2000); K3.pool(g, c, X9, 300, 560, 0.55 * lt * fade, '141,181,255'); }
  onZ(g, c, P, 420, () => {
    g.save(); g.globalAlpha *= fade;
    halo(g, X9, -420, 420, (0.25 + 0.35 * sys) * L * hz(420), '141,181,255');
    Mo.wheelStand(g, X9, -420, 300, L * hz(420));
    Mo.wheel(g, X9, -420, 300, spin, L * hz(420), DAYS.map((_, i) => clamp(sys * 7 - i)), 2.2 * sys * 60 / 60, sys);
    g.restore();
  });
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= fade;
    DAYS.forEach((dl, i) => { const x = X9 - 480 + i * 160, lit = pulse(((t - T.system) * 1.4) % 7, i + 0.5, 0.6) * sys; Mo.dayBlock(g, x, 0, 1.0, dl, L, 0.25 * sys + 0.75 * lit, 0, t); });
    g.restore();
  });
};
const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8, sc9];

const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, XEND, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.03, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.97, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, XEND + 900, 2.4);
  g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- the far layer: out-of-focus week tiles drifting in the dark */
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
    // far week tiles drifting in the dark
    g.globalAlpha = (d.blue ? 0.3 : 0.18) * fa; Mo.dayBlock(g, 0, 0, w / 160, ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][d.seed % 7], 0.7, d.blue ? 0.6 : 0, 0, 0); g.globalAlpha = 1;
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(4) - 0.4, LE(4) + 0.6, 0.5);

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
  {lines: [line(0, [['Made', 'made']]), line(0, [['yesterday.', 'yesterday']])], accent: ['yesterday.'], out: LE(0) + 0.15, y: 250, Z: 116},
  {lines: [line(3, [["You're", "you're"], ['not', 'not']]), line(3, [['lazy.', 'lazy']])], accent: ['lazy.'], out: LE(3) + 0.15, y: 250, Z: 112},
  {lines: [line(4, [['Decide', 'decide'], ['once.', 'once']])], accent: ['once.'], out: LE(4) + 0.15, y: 260, Z: 120},
  {lines: [line(7, [['A', 'a'], ['rule', 'rule'], ['for', 'for']]), line(7, [['bad', 'bad'], ['days.', 'days']])], accent: ['days.'], out: LE(7) - 3.0, y: 240, Z: 108},
  {lines: [line(9, [['Let', 'let'], ['your', 'your'], ['system', 'system']]), line(9, [['handle', 'handle'], ['it.', 'repetition']])], accent: ['system', 'it.'], out: AT - 0.35, y: 250, Z: 104},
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
    const s = proj(cam(FLY0), X9, -720, 420);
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
export const DecideOnce: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="decideonce" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
