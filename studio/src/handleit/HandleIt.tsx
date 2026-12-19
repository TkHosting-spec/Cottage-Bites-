/* PREPARE TO HANDLE IT (@themhos short, Self-Sabotage). Cryothum-style standard: solid lit objects on one glossy stage, banner
 * stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A shelf holding a shop front, money and a dumbbell, rising onto turning cogs; a finish-line tape that drops while more finish lines
 * light up behind it; ten envelopes into a tray, boxes stacking, a wobbling gauge, a signpost sprouting arms; glass steps rising, each
 * carrying a hanging block; a dumbbell lifting in rhythm while a week of days is kept; a rocket that stalls and a warm lamp switching
 * on; a scale tipped by a heavy block; cogs meshing and a wall going up brick by brick; a light edging toward a trophy and backing
 * off; the shelf of wants again, now held steady by turning cogs. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';

import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
import * as E from '../monday/draw4';
import * as M from '../multitask/draw5';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh} = D;
const BRW = {tabs: [0], active: 0, content: 1, cursor: 0};
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); const alts = s.split('|'); let n = Number(nth || 1); const i = W[l].findIndex((w) => alts.includes(norm(w[0])) && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(9) + 0.95;
export const HANDLEIT_SECONDS = AT + SHUT.end;
export const T = {
  business: wd(0, 'business', 0.15), money: wd(0, 'money', 0.3), body: wd(0, 'body', 0.5), thought: wd(0, 'thought', 0.7), keep: wd(0, 'keep', 0.9),
  first: wd(1, 'first', 0.1), finish: wd(1, 'finish', 0.6), it: wd(1, 'it', 0.9), isnt: wd(1, "isn't", 0.95),
  ten: wd(2, 'ten', 0.05), inboxes: wd(2, 'inboxes', 0.3), orders: wd(2, 'orders', 0.45), money2: wd(2, 'money', 0.6), decisions: wd(2, 'decisions', 0.75),
  every: wd(3, 'every', 0.35), jobs: wd(3, 'jobs', 0.8), attached: wd(3, 'attached', 0.9),
  keeping: wd(4, 'keeping', 0.6), habits: wd(4, 'habits', 0.85),
  stall: wd(5, 'stall', 0.25), right: wd(5, 'right', 0.3), off: wd(5, 'off', 0.55), delay: wd(5, 'delay', 0.65), go: wd(5, 'go', 0.8), safe: wd(5, 'safe', 0.95),
  laziness: wd(6, 'laziness', 0.2), asks: wd(6, 'asks', 0.75), more: wd(6, 'more', 0.85),
  coming: wd(7, 'coming', 0.35), ready: wd(7, 'ready', 0.5), early: wd(7, 'early', 0.6), simple: wd(7, 'simple', 0.75), systems: wd(7, 'systems', 0.8), better: wd(7, 'better', 0.9),
  failing: wd(8, 'failing', 0.3), succeeding: wd(8, 'succeeding', 0.75), ask: wd(8, 'ask', 0.9), you8: wd(8, 'you#3', 0.98),
  want: wd(9, 'want', 0.5), prepare2: wd(9, 'prepare#2', 0.7), handle: wd(9, 'handle', 0.9), it9: wd(9, 'it', 0.97),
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
  [0, X0 - 40, -500, -1120, 0], [LE(0) - 0.15, X0, -500, -1000, 0],
  [LE(0) + 0.85, X1, -480, -1030, 0], [LE(1) - 0.15, X1 + 10, -470, -960, 0],
  [LE(1) + 0.85, X2, -470, -1060, 0], [LE(2) - 0.15, X2 + 10, -460, -990, 0],
  [LE(2) + 0.85, X3, -430, -1000, 0], [LE(3) - 0.15, X3, -400, -900, 0],
  [LE(3) + 0.85, X4, -450, -1060, 0], [LE(4) - 0.15, X4 + 10, -450, -990, 0],
  [LE(4) + 0.85, X5, -470, -1050, 0], [LE(5) - 0.15, X5 + 20, -470, -980, 0],
  [LE(5) + 0.85, X6, -430, -1080, 0], [LE(6) - 0.15, X6 + 10, -430, -1010, 0],
  [LE(6) + 0.85, X7, -480, -1020, 0], [LE(7) - 0.15, X7 + 10, -470, -950, 0],
  [LE(7) + 0.85, X8, -440, -1040, 0], [LE(8) - 0.15, X8 + 10, -430, -980, 0],
  [LE(8) + 0.85, X9, -500, -1080, 0], [AT - 0.6, X9 + 30, -500, -990, 0],
  [AT + 6.5, X9 + 30, -820, -1600, 0],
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

/* ---------------------------------------------------------------- shared props */
const BLUE = '141,181,255';
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 500) => { g.font = `${w} ${size}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
/** a machined cog seen face-on; ang turns it, lit 0..1 rims it blue */
const cog = (g: G, x: number, y: number, r: number, teeth: number, ang: number, L: number, lit = 0) => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y, r * 2.2, 0.28 * lit * L, BLUE));
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, out = i % 4 === 1 || i % 4 === 2; const rr = out ? r : r * 0.84; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath();
  const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, D.col(D.K.line, L * 0.95)); gr.addColorStop(0.5, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(0, 0, r * 0.6, 0, Math.PI * 2); g.fillStyle = D.col(D.K.navy, L * 1.3); g.fill();
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.1, 0, Math.PI * 2); g.fillStyle = D.col(D.K.dim, L * 1.2); g.fill(); }
  g.beginPath(); g.arc(0, 0, r * 0.16, 0, Math.PI * 2); g.fillStyle = lit > 0.5 ? `rgba(57,125,255,${L})` : D.col(D.K.card, L * 0.9); g.fill();
  g.restore();
  if (lit > 0.01) { g.beginPath(); g.arc(x, y, r * 0.98, 0, Math.PI * 2); g.strokeStyle = `rgba(${BLUE},${0.7 * lit * L})`; g.lineWidth = 3; g.stroke(); }
};
/** a long dark shelf slab (top at y) */
const shelf = (g: G, x: number, y: number, w: number, L: number, lit = 0) => {
  D.rrect(g, x - w / 2, y, w, 34, 10);
  const gr = g.createLinearGradient(0, y, 0, y + 34); gr.addColorStop(0, D.col(D.K.grey, L * 1.2)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = lit > 0.01 ? `rgba(${BLUE},${0.9 * lit * L})` : D.col(D.K.line, L, 0.5); g.fillRect(x - w / 2 + 10, y, w - 20, 3);
};
/** a signpost with arms that swing out one by one (arms 0..n) */
const signpost = (g: G, x: number, L: number, arms: number) => {
  g.fillStyle = D.col(D.K.grey, L); g.fillRect(x - 10, -560, 20, 560);
  D.rrect(g, x - 70, -24, 140, 24, 6); g.fillStyle = D.col(D.K.dim, L); g.fill();
  const A: [number, number][] = [[-500, 1], [-400, -1], [-300, 1]];
  A.forEach(([y, dir], i) => {
    const k = clamp(arms - i); if (k <= 0) return;
    g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate((1 - k) * -1.2);
    g.beginPath(); g.moveTo(0, -30); g.lineTo(230, -30); g.lineTo(270, 0); g.lineTo(230, 30); g.lineTo(0, 30); g.closePath();
    const gr = g.createLinearGradient(0, -30, 0, 30); gr.addColorStop(0, D.col(D.K.card, L * 0.85)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
    g.fillStyle = `rgba(57,125,255,${0.85 * L})`; g.fillRect(30, -6, 150, 12);
    g.restore();
  });
};
/** an order box (cardboard-like) */
const crate = (g: G, x: number, y: number, s: number, L: number) => {
  D.rrect(g, x - 60 * s, y - 90 * s, 120 * s, 90 * s, 6 * s);
  const gr = g.createLinearGradient(0, y - 90 * s, 0, y); gr.addColorStop(0, D.col(D.K.line, L * 0.8)); gr.addColorStop(1, D.col(D.K.grey, L * 0.9)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.65 * L})`; g.fillRect(x - 60 * s, y - 52 * s, 120 * s, 12 * s);
};
/** one glass step of a staircase */
const step = (g: G, x: number, y: number, w: number, L: number, lit: number) => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y, w * 0.9, 0.22 * lit * L, BLUE));
  D.rrect(g, x - w / 2, y, w, 40, 8);
  const gr = g.createLinearGradient(0, y, 0, y + 40); gr.addColorStop(0, D.col(D.K.deep, L * 1.2)); gr.addColorStop(1, D.col(D.K.navy, L)); g.fillStyle = gr; g.fill();
  g.strokeStyle = lit > 0.5 ? `rgba(${BLUE},${0.9 * L})` : D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.stroke();
};
/** the shelf of wants: the shop front, the money, the dumbbell (k 0..1 each); cogs underneath when hold > 0 */
const wants = (g: G, x: number, L: number, t: number, kb: number, km: number, kf: number, hold: number, spin: number, steady: number) => {
  if (hold > 0.01) {
    g.save(); g.globalAlpha *= hold;
    cog(g, x - 230, -150, 120, 12, spin, L, steady); cog(g, x - 30, -110, 80, 9, -spin * 1.5 + 0.2, L, steady); cog(g, x + 150, -150, 120, 12, spin + 0.13, L, steady);
    cog(g, x + 330, -120, 90, 10, -spin * 1.33, L, steady);
    g.restore();
  }
  const y = -300 + (1 - hold) * 260;
  shelf(g, x, y, 1020, L, steady);
  if (kb > 0.01) { g.save(); g.translate(x - 320, y); g.scale(kb, kb); D.facade(g, 0, 0, 260, 300, L, 0, 0); g.restore(); }
  if (km > 0.01) { g.save(); g.translate(x, y); g.scale(km, km); D.stack(g, -60, 0, 5, 58, 15, L, 0.3); D.stack(g, 60, 0, 8, 58, 15, L, 0.5, 1, 4); g.restore(); }
  if (kf > 0.01) { g.save(); g.translate(x + 320, y); g.scale(kf, kf); E.dumbbell(g, 0, 0, 0.9, L, 0.3); g.restore(); }
};

/* ---------------------------------------------------------------- 0: you want the business, the money, the fit body... but what does it take to keep them? */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), hold = sm(t, T.thought - 0.2, T.keep + 0.2);
  if (P === 'B') { spot(g, c, t, X0, 140, 620, L, 11, -1900); K3.pool(g, c, X0, 140, 700, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    wants(g, X0, L, t, pop(t, T.business - 0.35), pop(t, T.money - 0.35), pop(t, T.body - 0.35), hold, (t - T.thought) * 0.6 * hold, 0);
  });
};

/* ---------------------------------------------------------------- 1: your first customer feels like the finish line. it isn't (the tape drops; more lines wait beyond) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), tape = sm(t, T.finish - 0.3, T.finish + 0.2), isnt = sm(t, T.it - 0.15, T.isnt + 0.5);
  if (P === 'B') { spot(g, c, t, X1, 140, 520, L, 21, -1900); K3.pool(g, c, X1, 140, 640, 0.45 * L, '170,200,255'); }
  // more finish lines waiting further back, lighting one after another
  for (let k = 0; k < 3; k++) {
    const z = 520 + k * 380, a = sm(t, T.isnt - 0.1 + k * 0.25, T.isnt + 0.3 + k * 0.25);
    if (a <= 0.01) continue;
    onZ(g, c, P, z, () => { g.save(); g.globalAlpha *= a; V.stanchion(g, X1 - 330, 0, L * 0.8); V.stanchion(g, X1 + 330, 0, L * 0.8); V.rope(g, X1 - 330, X1 + 330, -230, 30, L * 0.8); g.restore(); });
  }
  onZ(g, c, P, 140, () => {
    V.stanchion(g, X1 - 330, 0, L); V.stanchion(g, X1 + 330, 0, L);
    // the tape: glows when the customer arrives, then drops
    const sag = mix(20, 240, isnt), ly = -230 + isnt * 120;
    g.save(); g.globalAlpha *= 1 - 0.7 * isnt;
    if (tape > 0.01) V.lighter(g, () => D.glowDot(g, X1, ly, 420, 0.3 * tape * (1 - isnt) * L, BLUE));
    V.rope(g, X1 - 330, X1 + 330, ly, sag, L); g.restore();
    if (P !== 'R') D.pill(g, X1, -470, '1st customer', pop(t, T.first - 0.3) * (1 - sm(t, T.it, T.it + 0.5)), 1.1, 30, true);
  });
};

/* ---------------------------------------------------------------- 2: ten customers means ten inboxes. orders to deliver. money to manage. decisions you've never made */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), n = Math.round(clamp((t - T.ten - 0.1) / Math.max(0.6, T.inboxes - T.ten)) * 10);
  if (P === 'B') { spot(g, c, t, X2 - 380, 140, 360, L, 31, -1900); spot(g, c, t, X2 + 380, 140, 380, L * 0.9, 32, -1900); K3.pool(g, c, X2, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 300, () => {
    // decisions: a signpost sprouting arms, far back
    g.save(); g.globalAlpha *= sm(t, T.decisions - 0.4, T.decisions); signpost(g, X2 + 160, L * 0.85, clamp((t - T.decisions) / 0.9) * 3); g.restore();
  });
  onZ(g, c, P, 140, () => {
    // ten envelopes into the tray
    // an open inbox tray: back wall, the envelopes, then the front lip
    g.fillStyle = D.col(D.K.dim, L * 0.9); D.rrect(g, X2 - 380 - 150, -150, 300, 150, 12); g.fill();
    for (let i = 0; i < n; i++) M.envelope(g, X2 - 380 + ((i % 3) - 1) * 18, -40 - i * 13, 200, L * 0.55);
    D.rrect(g, X2 - 380 - 170, -70, 340, 70, 14); { const gr = g.createLinearGradient(0, -70, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.2)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill(); }
    g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(X2 - 380 - 150, -70, 300, 4);
    for (let i = 0; i < 10; i++) {
      const at0 = mix(T.ten, T.inboxes, i / 10), k = clamp((t - at0) / 0.45);
      if (k <= 0 || k >= 1) continue;
      M.envelope(g, mix(X2 - 900 + i * 30, X2 - 380, k), mix(-700 + (i % 3) * 60, -60 - i * 13, k) - Math.sin(k * Math.PI) * 120, 160, L * 0.6);
    }
    if (P !== 'R') D.pill(g, X2 - 380, -480, `${n}`, pop(t, T.ten - 0.3) * (1 - sm(t, T.orders, T.orders + 0.5)), 1.2, 34, true);
    // orders: boxes stack up
    for (let i = 0; i < 5; i++) { const k = drop(t, T.orders - 0.1 + i * 0.15, 0.35); if (k <= 0.01) continue; crate(g, X2 + 380 + [-70, 70, 0, -70, 70][i], mix(-700, [0, 0, -90, -90, -90][i], k), 1.05, L * 0.6); }
    // money to manage: a gauge that wobbles
    if (t > T.money2 - 0.5) { g.save(); g.globalAlpha *= sm(t, T.money2 - 0.5, T.money2); Pl.meter(g, X2, 0, 300, 0.45 + 0.35 * Math.sin((t - T.money2) * 3.2), L); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 3: here's how I see it. every level up comes with new jobs attached (steps rise; each one carries a weight) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), at = sm(t, T.attached - 0.4, T.attached + 0.3);
  if (P === 'B') { spot(g, c, t, X3, 140, 560, L, 41, -1900); K3.pool(g, c, X3, 140, 680, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < 5; i++) {
      const at0 = mix(T.every, T.jobs, i / 4), k = sm(t, at0 - 0.2, at0 + 0.25);
      if (k <= 0.01) continue;
      const x = X3 - 440 + i * 220, y = -90 - i * 130 + (1 - k) * 60;
      g.save(); g.globalAlpha *= k; step(g, x, y, 200, L, sm(t, at0, at0 + 0.4));
      // the job that comes with it: a block hanging on a short line
      const hk = sm(t, at0 + 0.1, at0 + 0.5) * (0.5 + 0.5 * at);
      if (hk > 0.01) { g.strokeStyle = D.col(D.K.line, L, 0.6); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y + 40); g.lineTo(x, y + 40 + 60 * hk); g.stroke(); R.cube(g, x, y + 40 + 60 * hk + 96, 90, L, 0.4 * at, hk); }
      g.restore();
    }
    // the light climbing
    const ci = clamp((t - T.every) / Math.max(0.6, T.jobs - T.every)) * 4, fi = Math.floor(ci), fr = ci - fi;
    if (t > T.every - 0.3) { const x = X3 - 440 + Math.min(4, ci) * 220, y = -150 - Math.min(4, ci) * 130 - Math.sin(fr * Math.PI) * 50; M.orb(g, x, y, 32, 0.9 * L * sm(t, T.every - 0.3, T.every), t); }
  });
};

/* ---------------------------------------------------------------- 4: getting fit means keeping the habits (the dumbbell rises and falls, the week fills) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7);
  if (P === 'B') { spot(g, c, t, X4, 140, 460, L, 51, -1900); K3.pool(g, c, X4, 140, 560, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // a rack, the dumbbell lifting in a steady rhythm
    g.fillStyle = D.col(D.K.dim, L); D.rrect(g, X4 - 240, -150, 480, 26, 8); g.fill(); g.fillRect(X4 - 220, -150, 22, 150); g.fillRect(X4 + 198, -150, 22, 150);
    const rep = Math.max(0, Math.sin((t - LS(4) + 0.6) * 2.6)), up = rep * 220 * sm(t, LS(4) - 0.6, LS(4));
    E.dumbbell(g, X4, -150 - up, 1.05, L, 0.3 + 0.4 * rep);
    // seven days, each one kept
    for (let i = 0; i < 7; i++) {
      const at0 = mix(T.keeping - 0.6, T.habits + 0.2, i / 6), k = sm(t, at0, at0 + 0.25), x = X4 - 330 + i * 110, y = -620;
      g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.fillStyle = k > 0.5 ? `rgba(57,125,255,${0.9 * L})` : D.col(D.K.dim, L); g.fill();
      g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke();
      if (k > 0.5) { g.save(); g.strokeStyle = D.col(D.K.card, L); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 13, y); g.lineTo(x - 3, y + 11); g.lineTo(x + 15, y - 11); g.stroke(); g.restore(); }
    }
  });
};

/* ---------------------------------------------------------------- 5: so sometimes you stall right before things take off. you delay. go back to what feels safe */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), stall = sm(t, T.stall - 0.1, T.stall + 0.3), safe = sm(t, T.go - 0.2, T.safe + 0.3);
  const cd = t < T.stall ? Math.max(1, 3 - Math.floor((t - LS(5) + 0.4) / 0.6)) : 1;
  if (P === 'B') { spot(g, c, t, X5 - 120, 140, 480, L * (1 - 0.5 * safe), 61, -1900); spot(g, c, t, X5 + 420, 140, 320, L * safe, 62, -1900); K3.pool(g, c, X5, 140, 680, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // lift-off starts, stalls, settles back
    const lift = sm(t, T.right - 0.2, T.off) * 70 * (1 - sm(t, T.delay - 0.2, T.delay + 0.5)), shake = stall * (1 - safe) * Math.sin(t * 40) * 5;
    R.rocket(g, X5 - 120 + shake, -lift, 1.05, L, sm(t, T.right - 0.2, T.off) * (1 - sm(t, T.delay, T.delay + 0.5)), 1 - 0.85 * safe);
    // the safe option: a warm little lamp switching on
    O.domeLamp(g, X5 + 400, 0, 1.9, L, safe);
    if (P !== 'R') D.pill(g, X5 - 120, -760, `${cd}`, pop(t, LS(5) - 0.3) * (1 - sm(t, T.go - 0.2, T.go + 0.3)), 1.3, 34, true);
  });
};

/* ---------------------------------------------------------------- 6: it's not laziness. part of you knows the next level asks more of you (the scale tips) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), more = drop(t, T.asks - 0.1, 0.45), tilt = 0.32 * sm(t, T.asks + 0.2, T.more + 0.4);
  if (P === 'B') { spot(g, c, t, X6, 140, 520, L, 71, -1900); K3.pool(g, c, X6, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const s = 1.15;
    V.scale(g, X6, 0, s, tilt, L);
    const [[lx, ly], [rx, ry]] = V.scalePans(X6, 0, s, tilt);
    // you: a small light on the left pan
    halo(g, lx, ly - 60, 120, 0.45 * L, BLUE); O.star4(g, lx, ly - 60, 46, D.col(D.K.card, L));
    // the next level: a heavy block dropping onto the right pan
    if (more > 0.01) O.brick(g, rx, mix(-1100, ry - 6, more), 220, 120, L, 0.3);
  });
};

/* ---------------------------------------------------------------- 7: picture someone who sees it coming and gets ready early. simple systems. better habits (cogs mesh, a wall goes up brick by brick) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), sys = sm(t, T.coming - 0.3, T.coming + 0.3), sysOn = sm(t, T.simple - 0.3, T.systems), spin = Math.max(0, t - T.simple + 0.3) * 1.2;
  if (P === 'B') { spot(g, c, t, X7 - 300, 140, 380, L, 81, -1900); spot(g, c, t, X7 + 320, 140, 380, L, 82, -1900); K3.pool(g, c, X7, 140, 720, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // getting ready early: a beacon of light turning on before anything happens
    const early = sm(t, T.ready - 0.3, T.early + 0.2);
    if (early > 0.01) { halo(g, X7, -720, 260, 0.4 * early * L, BLUE); O.star4(g, X7, -720, 70 * early, D.col(D.K.card, L)); }
    // simple systems: three cogs meshing
    if (sys > 0.01) { g.save(); g.globalAlpha *= sys; cog(g, X7 - 420, -230, 130, 12, spin, L, sysOn); cog(g, X7 - 220, -330, 90, 9, -spin * 1.44 + 0.18, L, sysOn); cog(g, X7 - 260, -110, 70, 7, -spin * 1.86, L, sysOn * 0.6); g.restore(); }
    // better habits: bricks laid one at a time
    for (let i = 0; i < 9; i++) {
      const at0 = mix(T.early, LE(7) + 0.4, i / 8), k = drop(t, at0, 0.3);
      if (k <= 0.01) continue;
      const row = Math.floor(i / 3), col = i % 3;
      O.brick(g, X7 + 220 + col * 140 + (row % 2) * 70, mix(-900, -row * 70, k), 130, 64, L, 0.3 * k);
    }
  });
};

/* ---------------------------------------------------------------- 8: you're not scared of failing. you're uneasy about what succeeding would ask of you (the light edges toward the trophy, then backs off) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), succ = sm(t, T.succeeding - 0.3, T.succeeding + 0.4), back = sm(t, T.ask - 0.3, T.you8 + 0.4);
  if (P === 'B') { spot(g, c, t, X8 + 220, 140, 380, L * (0.6 + 0.6 * succ), 91, -1900); K3.pool(g, c, X8, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    Pl.plinth(g, X8 + 220, 0, 320, 300, L);
    halo(g, X8 + 220, -480, 360, 0.3 * succ * L, BLUE);
    Pl.trophy(g, X8 + 220, -300, 1.6, L, 0.4 + 0.6 * succ, succ * 0.5);
    // the light: edges forward on "failing" (no fear), then pulls back when success shows what it asks
    const fwd = sm(t, T.failing - 0.6, T.failing + 0.3), x = X8 - 420 + fwd * 300 - back * 240, wob = Math.sin(t * 9) * 8 * back;
    M.orb(g, x + wob, -120, 40, 0.9 * L * (1 - 0.35 * back), t);
  });
};

/* ---------------------------------------------------------------- 9: so don't just prepare to get what you want... prepare to handle it (the shelf of wants, now held by turning cogs) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), hold = sm(t, T.prepare2 - 0.4, T.handle), steady = sm(t, T.handle - 0.1, T.it9 + 0.4);
  if (P === 'B') { spot(g, c, t, X9, 140, 620, L, 101, -1900); K3.pool(g, c, X9, 140, 700, 0.5 * L, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    const k = sm(t, LS(9) - 0.6, T.want - 0.2);
    wants(g, X9, L, t, k, k, k, hold, (t - LS(9)) * 0.7, steady);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus little cogs drifting in the dark */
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
    // far cogs drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.globalAlpha *= 0.6; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillRect(Math.cos(a) * w * 0.32 - w * 0.05, Math.sin(a) * w * 0.32 - w * 0.05, w * 0.1, w * 0.1); }
    g.globalAlpha = 1;
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(6) - 0.4, LE(6) + 0.6, 0.5);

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
  {lines: [line(0, [['What', 'what'], ['it', 'it'], ['takes', 'takes']]), line(0, [['to', 'to'], ['keep', 'keep'], ['them?', 'them']])], accent: ['keep'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(1, [['It', 'it'], ["isn't.", "isn't"]])], accent: ["isn't."], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(3, [['New', 'new'], ['jobs', 'jobs']]), line(3, [['attached.', 'attached']])], accent: ['attached.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['The', 'the'], ['next', 'next'], ['level', 'level']]), line(6, [['asks', 'asks'], ['more.', 'more']])], accent: ['more.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Prepare', 'prepare#2'], ['to', 'to#2']]), line(9, [['handle', 'handle'], ['it.', 'it']])], accent: ['handle', 'it.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 - 20, -480, 140);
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
export const HandleIt: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="handleit" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
