/* BUSY PEOPLE CAN STILL BE STUCK (@themhos short, The Focus OS). Cryothum-style standard: solid lit objects on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A wheel spinning flat out over an empty track; forty envelopes, three calls, a tidied folder; two bars (busy vs productive);
 * a shop on a laptop orbited by little tasks; the product still a dashed outline at midnight; a heap of small tasks beside it;
 * gears turning in place vs one block sliding forward; the one task lifted first; an hourglass poured into chips, then into the one block;
 * the wheel stops and the product is finally made at the end of a filled track. */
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
export const STUCK_SECONDS = AT + SHUT.end;
export const T = {
  busy0: wd(0, 'busy', 0.1), day: wd(0, 'day', 0.25), nothing: wd(0, 'nothing', 0.85),
  forty: wd(1, 'forty', 0.1), answered: wd(1, 'answered', 0.25), calls: wd(1, 'calls', 0.45), folder: wd(1, 'folder', 0.7), organised: wd(1, 'organised', 0.9),
  busy2: wd(2, 'busy', 0.3), productive: wd(2, 'productive', 0.45), not: wd(2, 'not', 0.7), same: wd(2, 'same', 0.85),
  shop: wd(3, 'shop', 0.25), reply: wd(3, 'reply', 0.4), font: wd(3, 'font', 0.55), files: wd(3, 'files', 0.7), idea: wd(3, 'idea', 0.95),
  midnight: wd(4, 'midnight', 0.15), product: wd(4, 'product', 0.4), isnt: wd(4, "isn't", 0.85), made: wd(4, 'made', 0.95),
  stuff: wd(5, 'stuff', 0.95),
  tasks: wd(6, 'tasks', 0.1), move: wd(6, 'move', 0.7), forward: wd(6, 'forward', 0.9),
  pick: wd(7, 'pick', 0.4), task: wd(7, 'task', 0.5), first: wd(7, 'first', 0.8), hours: wd(7, 'hours', 0.95),
  barely: wd(8, 'barely', 0.85), matters: wd(8, 'matters', 0.95),
  busy9: wd(9, 'busy', 0.4), measure2: wd(9, 'measure#2', 0.6), moved: wd(9, 'moved', 0.95),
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
/** a running wheel standing on the floor (radius r, turned by ang) */
const wheel = (g: G, x: number, r: number, ang: number, L: number, glow = 0) => {
  const cy = -r - 30;
  g.save(); g.translate(x, 0);
  g.fillStyle = D.col(D.K.dim, L); g.beginPath(); g.moveTo(-r * 0.55, 0); g.lineTo(0, cy); g.lineTo(r * 0.55, 0); g.lineTo(r * 0.45, 0); g.lineTo(0, cy + 30); g.lineTo(-r * 0.45, 0); g.closePath(); g.fill();
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, 0, cy, r * 1.9, 0.2 * glow * L, BLUE));
  g.translate(0, cy);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.strokeStyle = D.col(D.K.line, L, 0.85); g.lineWidth = r * 0.06; g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.86, 0, Math.PI * 2); g.strokeStyle = D.col(D.K.grey, L, 0.9); g.lineWidth = r * 0.025; g.stroke();
  for (let i = 0; i < 18; i++) { const a = ang + (i / 18) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.strokeStyle = D.col(D.K.line, L, 0.55); g.lineWidth = r * 0.02; g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = ang + (i / 6) * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.strokeStyle = D.col(D.K.grey, L, 0.6); g.lineWidth = r * 0.018; g.stroke(); }
  g.beginPath(); g.arc(0, 0, r * 0.08, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
  g.restore();
};
/** a progress track lying in front of an object; fill 0..1 */
const track = (g: G, x: number, y: number, w: number, fill: number, L: number, label = '') => {
  D.rrect(g, x - w / 2, y - 14, w, 28, 14); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke();
  const f = clamp(fill);
  if (f > 0.005) { D.rrect(g, x - w / 2 + 5, y - 9, Math.max(18, (w - 10) * f), 18, 9); g.fillStyle = D.K.b3; g.fill(); V.lighter(g, () => D.glowDot(g, x - w / 2 + (w - 10) * f, y, 90, 0.35 * L, BLUE)); }
  if (label) txt(g, label, x + w / 2 + 70, y, 30, D.col(D.K.card, L), 300);
};
/** a folder (closed); tidy 0..1 squares its sheets */
const folder = (g: G, x: number, y: number, s: number, L: number, tidy: number, t: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 5; i++) { const off = (1 - tidy) * Math.sin(i * 2.3 + t * 0.5) * 60, rot = (1 - tidy) * Math.sin(i * 1.7) * 0.35; g.save(); g.translate(off, -150 - i * 8); g.rotate(rot); D.rrect(g, -110, -80, 220, 150, 8); g.fillStyle = D.col(D.K.card, L * (0.75 + i * 0.05)); g.fill(); g.restore(); }
  g.beginPath(); g.moveTo(-150, -200); g.lineTo(-60, -200); g.lineTo(-40, -225); g.lineTo(150, -225); g.lineTo(150, 0); g.lineTo(-150, 0); g.closePath();
  const gr = g.createLinearGradient(0, -225, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke();
  g.restore();
};
/** a gear turning in place */
const gear = (g: G, x: number, y: number, r: number, ang: number, L: number) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath();
  for (let i = 0; i < 24; i++) { const a0 = (i / 24) * Math.PI * 2, rr = i % 2 ? r : r * 1.16; g.arc(0, 0, rr, a0, a0 + Math.PI / 12); }
  g.closePath(); const gr = g.createLinearGradient(0, -r, 0, r); gr.addColorStop(0, D.col(D.K.line, L * 0.8)); gr.addColorStop(1, D.col(D.K.grey, L)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(0, 0, r * 0.38, 0, Math.PI * 2); g.fillStyle = D.col(D.K.deep, L); g.fill();
  g.restore();
};
/** an unmade product: a dashed outline of a box, filled by k (0..1) */
const ghostBox = (g: G, x: number, w: number, h: number, L: number, k = 0, glow = 0) => {
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, x, -h / 2, w * 1.6, 0.3 * glow * L, BLUE));
  if (k > 0.01) { g.save(); g.globalAlpha *= k; D.rrect(g, x - w / 2, -h, w, h, 16); const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, D.col(D.K.card, L)); gr.addColorStop(1, D.col(D.K.line, L * 0.7)); g.fillStyle = gr; g.fill(); g.restore(); }
  g.save(); g.setLineDash([22, 16]); g.lineDashOffset = -k * 40; D.rrect(g, x - w / 2, -h, w, h, 16); g.strokeStyle = D.col(D.K.glow, L, 0.75); g.lineWidth = 5; g.stroke(); g.restore();
};
/** a small task chip (a tiny cube) */
const chip = (g: G, x: number, y: number, r: number, L: number) => O.block(g, x, y, r, L * 0.8, 0);

/* ---------------------------------------------------------------- 0: busy all day... so why does nothing move? (a wheel spinning flat out; the track under it stays empty) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), spin = 1 + 3 * sm(t, T.busy0 - 0.4, T.day), tr = sm(t, T.nothing - 0.6, T.nothing);
  if (P === 'B') { spot(g, c, t, X0, 140, 440, L, 11, -1900); K3.pool(g, c, X0, 140, 480, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    wheel(g, X0, 330, t * spin * 2.2, L, 0.4 + 0.3 * Math.sin(t * 9) ** 2);
    alpha(g, tr, () => track(g, X0, -20, 520, 0.02, L, '0%'));
  });
};

/* ---------------------------------------------------------------- 1: forty messages answered, three calls, a folder finally organised */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), nMsg = Math.round(40 * sm(t, T.forty - 0.3, T.answered + 0.4)), kc = pop(t, T.calls - 0.3), kf = pop(t, T.folder - 0.3), tidy = sm(t, T.organised - 0.5, T.organised + 0.4);
  if (P === 'B') { spot(g, c, t, X1, 140, 600, L, 21, -1900); K3.pool(g, c, X1, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // a stack of answered envelopes, growing
        // a chat column of answered messages, scrolling up as the count climbs
    g.save(); D.rrect(g, X1 - 560, -820, 460, 800, 30); g.clip();
    const sc = (nMsg / 40) * 6;
    for (let i = 0; i < 9; i++) {
      const y = -90 - (i - (sc % 1)) * 110, left = (i + Math.floor(sc)) % 2 === 0, x = left ? X1 - 520 : X1 - 400, w = left ? 300 : 260;
      if (y < -800 || y > 0) continue;
      D.rrect(g, x, y - 80, w, 80, 24); g.fillStyle = left ? D.col(D.K.deep, L) : `rgba(57,125,255,${0.45 * L})`; g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.35); g.lineWidth = 2; g.stroke();
      g.fillStyle = D.col(D.K.line, L, 0.55); g.fillRect(x + 26, y - 54, w * 0.6, 8); g.fillRect(x + 26, y - 34, w * 0.4, 8);
    }
    g.restore();
    if (P !== 'R') D.pill(g, X1 - 330, 80, String(nMsg), 1, 1.2, 32, true);
    // three calls: rings pulsing out from a small handset dot
    if (kc > 0.01) {
      g.save(); g.translate(X1, -260); g.scale(kc, kc);
      for (let i = 0; i < 3; i++) { const q = ((t * 0.9 + i / 3) % 1); g.beginPath(); g.arc(0, 0, 40 + q * 150, 0, Math.PI * 2); g.strokeStyle = `rgba(${BLUE},${0.6 * (1 - q) * L})`; g.lineWidth = 6; g.stroke(); }
      g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
      txt(g, '3', 0, 2, 44, D.K.b3, 600);
      g.restore();
    }
    if (kf > 0.01) { g.save(); g.translate(X1 + 340, 0); g.scale(kf, kf); folder(g, 0, 0, 1, L, tidy, t); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 2: busy and productive are not the same thing (two bars: activity rockets, progress barely moves) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), up = sm(t, T.busy2 - 0.3, T.productive + 0.3), pr = sm(t, T.productive - 0.2, T.not), sep = sm(t, T.not - 0.2, T.same + 0.3);
  if (P === 'B') { spot(g, c, t, X2 - 200, 140, 320, L, 31, -1900); spot(g, c, t, X2 + 200, 140, 320, L * 0.6, 32, -1900); K3.pool(g, c, X2, 140, 520, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const bar = (x: number, h: number, lit: number) => { D.rrect(g, x - 80, -h, 160, h, 14); const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, D.col(lit ? D.K.glow : D.K.line, L)); gr.addColorStop(1, D.col(lit ? D.K.b3 : D.K.grey, L)); g.fillStyle = gr; g.fill(); };
    g.save(); g.globalAlpha *= 0.75; bar(X2 - 200 - sep * 40, 40 + 780 * up, 0); g.restore();
    bar(X2 + 200 + sep * 40, 40 + 70 * pr, 1);
    halo(g, X2 + 200 + sep * 40, -60, 150, 0.35 * pr * L, BLUE);
    if (P !== 'R') { D.pill(g, X2 - 200 - sep * 40, 80, 'BUSY', up, 1, 28, false); D.pill(g, X2 + 200 + sep * 40, 80, 'PRODUCTIVE', pr, 1, 28, true); }
  });
};

/* ---------------------------------------------------------------- 3: someone building an online shop: reply, tweak a font, rename files, research one more idea (little tasks orbit the shop) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), shop = pop(t, T.shop - 0.5), ks = [T.reply, T.font, T.files, T.idea].map((a) => pop(t, a - 0.3));
  const lab = ['REPLY', 'FONT', 'FILES', 'ONE MORE IDEA'];
  if (P === 'B') { spot(g, c, t, X3, 140, 560, L, 41, -1900); K3.pool(g, c, X3, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    if (shop > 0.01) { g.save(); g.translate(X3, 0); g.scale(shop, shop); M.laptop(g, 0, 0, 1.05, 1, L, BRW, t); g.restore(); }
    ks.forEach((k, i) => {
      if (k <= 0.01) return;
      const a = t * 0.7 + i * Math.PI / 2, x = X3 + Math.cos(a) * 360, y = -560 + Math.sin(a) * 120;
      g.save(); g.translate(x, y); g.scale(k, k); chip(g, 0, 0, 62, L); g.restore();
      if (P !== 'R') D.pill(g, x, y - 80, lab[i], k, 0.9, 24, i === 3);
    });
  });
};

/* ---------------------------------------------------------------- 4: at midnight, the product they're meant to be making... still isn't made (an empty dashed outline) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), km = pop(t, T.midnight - 0.3), kb = sm(t, T.product - 0.5, T.product + 0.2), fade = sm(t, T.isnt - 0.2, T.made + 0.4);
  if (P === 'B') { spot(g, c, t, X4, 140, 420, L * (1 - 0.35 * fade), 51, -1900); K3.pool(g, c, X4, 140, 460, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    alpha(g, kb, () => ghostBox(g, X4, 380, 420, L * (1 - 0.3 * fade), 0, 0.3 * (1 - fade)));
    if (P !== 'R') D.pill(g, X4, -560, '00:00', km, 1.2, 32, true);
  });
};

/* ---------------------------------------------------------------- 5: they weren't lazy. just busy with the wrong stuff (a heap of little tasks piles up next to the empty outline) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), heap = sm(t, LS(5) - 0.3, T.stuff + 0.3);
  if (P === 'B') { spot(g, c, t, X5, 140, 560, L, 61, -1900); K3.pool(g, c, X5, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    ghostBox(g, X5 + 260, 300, 340, L * 0.7, 0, 0);
    const n = Math.floor(21 * heap);
    let i = 0;
    for (let row = 0; row < 6; row++) for (let j = 0; j < 6 - row; j++, i++) { if (i >= n) break; const x = X5 - 260 + (j - (5 - row) / 2) * 92, y = -row * 44; const k = pop(t, LS(5) - 0.3 + i * 0.09, 0.3); g.save(); g.translate(x, y - (1 - k) * 220); g.globalAlpha *= Math.min(1, k * 2); chip(g, 0, 0, 42, L); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 6: some tasks keep things running; a few actually move you forward (gears turn in place; one block slides forward) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), kg = pop(t, T.tasks - 0.3), mv = sm(t, T.move - 0.2, T.forward + 0.8);
  if (P === 'B') { spot(g, c, t, X6, 140, 620, L, 71, -1900); K3.pool(g, c, X6, 140, 660, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    if (kg > 0.01) { g.save(); g.globalAlpha *= kg; gear(g, X6 - 330, -360, 120, t * 1.1, L * 0.85); gear(g, X6 - 150, -250, 80, -t * 1.65 + 0.12, L * 0.85); gear(g, X6 - 300, -150, 70, -t * 1.9, L * 0.7); g.restore(); }
    const bx = X6 + mix(40, 280, mv);
    if (mv > 0.01) ribbon(g, c, [[X6 + 40, -10, 140], [bx, -10, 140]], 0.6 * L);
    O.block(g, bx, 0, 110, L, 0.4 + 0.6 * pulse(t, T.forward, 0.6));
  });
};

/* ---------------------------------------------------------------- 7: before the messages, pick the one task that would change the most; do that first, with your best hours */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), pick = sm(t, T.pick - 0.2, T.task + 0.3), first = sm(t, T.first - 0.3, T.hours + 0.3);
  if (P === 'B') { spot(g, c, t, X7, 140, 380 + 200 * (1 - pick), L, 81, -1900); K3.pool(g, c, X7, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < 5; i++) {
      const x = X7 + (i - 2) * 200, me = i === 2, lift = me ? pick * 220 : 0, dim = me ? 1 : 1 - 0.55 * pick;
      if (me) halo(g, x, -140 - lift, 260, (0.2 + 0.5 * pick + 0.3 * first) * L, BLUE);
      O.block(g, x, -lift, me ? 60 + 40 * pick : 60, L * dim, me ? pick : 0);
    }
    if (P !== 'R') D.pill(g, X7, 80, 'FIRST', first, 1.1, 30, true);
  });
};

/* ---------------------------------------------------------------- 8: you don't need more hours; stop spending your best ones on work that barely matters (an hourglass pours into little chips, then into the one block) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), sand = sm(t, LS(8), LE(8) + 0.5), redir = sm(t, T.barely - 0.4, T.matters + 0.4);
  if (P === 'B') { spot(g, c, t, X8, 140, 560, L, 91, -1900); K3.pool(g, c, X8, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    Pl.hourglass(g, X8, -560, 1.5, 0, 1 - sand, sand, L, t);
    for (let i = 0; i < 4; i++) chip(g, X8 - 380 + i * 70, 0, 30, L * (1 - 0.5 * redir));
    O.block(g, X8 + 320, 0, 90, L, 0.3 + 0.7 * redir);
  });
  if (P === 'F') for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1, tx = mix(X8 - 280, X8 + 320, redir); const q = bez([X8, -380, 140], [mix(X8 - 200, X8 + 160, redir), -520, 140], [tx, -60, 140], u); spark(g, c, q[0], q[1], q[2], 9, L * Math.sin(Math.PI * u)); }
};

/* ---------------------------------------------------------------- 9: don't measure your day by how busy it was... measure it by what moved (the wheel stops; the made product stands at the end of a filled track) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), stop = sm(t, T.busy9 - 0.3, T.measure2), made = sm(t, T.measure2 - 0.2, T.moved + 0.4);
  if (P === 'B') { spot(g, c, t, X9 + 180, 140, 380, L * (0.4 + 0.6 * made), 101, -1900); K3.pool(g, c, X9, 140, 560, 0.5 * L, '141,181,255'); }
  onZ(g, c, P, 300, () => wheel(g, X9 - 330, 200, 2 + 3 * (t - 49) * (1 - stop) + stop * 3, L * (1 - 0.55 * stop), 0));
  onZ(g, c, P, 140, () => {
    ghostBox(g, X9 + 180, 300, 340, L * 0.8, made * 0.85, made * 0.6);
    track(g, X9 + 180, 70, 420, made, L);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus little gears drifting in the dark */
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
    // far gears drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.16) * fa;
    g.beginPath(); for (let i = 0; i < 16; i++) { const a0 = (i / 16) * Math.PI * 2, rr = i % 2 ? w * 0.26 : w * 0.31; g.arc(0, 0, rr, a0, a0 + Math.PI / 8); } g.closePath();
    g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.beginPath(); g.arc(0, 0, w * 0.1, 0, Math.PI * 2); g.fillStyle = D.K.bg; g.fill();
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
  {lines: [line(2, [['Not', 'not'], ['the', 'the']]), line(2, [['same', 'same'], ['thing.', 'thing']])], accent: ['same'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(4, [['Still', 'still'], ["isn't", "isn't"], ['made.', 'made']])], accent: ['made.'], out: LE(4) + 0.15, y: 260, Z: 116},
  {lines: [line(6, [['Move', 'move'], ['you', 'you']]), line(6, [['forward.', 'forward']])], accent: ['forward.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(7, [['The', 'the#2'], ['one', 'one'], ['task.', 'task']])], accent: ['one'], out: LE(7) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Measure', 'measure#2'], ['what', 'what']]), line(9, [['moved.', 'moved']])], accent: ['moved.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 + 180, -400, 140);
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
export const Stuck: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="stuck" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
