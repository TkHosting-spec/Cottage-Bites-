/* REAL LIFE DOESN'T HAVE A HELP DESK (@themhos short, The Invisible Skill). Cryothum-style standard: solid lit objects on one glossy
 * stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A phone whose PAY NOW button fails at 00:00 while the tutorial card fades to an outline; a checklist ticked, a video watched twice,
 * a switch that flips and does nothing; a lit track that ends and a light that carries on into branching paths; a product on a plinth
 * with three verdict cards; a magnifier hopping along a row of switches; scattered points joining into a lit bulb; money, a
 * briefcase and a flag, then a box with a question mark dropping in; a pile of books fading while a compass settles; instruction
 * sheets leaving one by one until only the light is left; the last jigsaw piece clicking in. */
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
export const HELPDESK_SECONDS = AT + SHUT.end;
export const T = {
  checkout: wd(0, 'checkout', 0.2), breaks: wd(0, 'breaks', 0.3), midnight: wd(0, 'midnight', 0.4), tutorial: wd(0, 'tutorial', 0.85),
  followed: wd(1, 'followed', 0.1), watched: wd(1, 'watched', 0.4), twice: wd(1, 'twice', 0.6), still: wd(1, 'still', 0.85), work: wd(1, 'work', 0.95),
  tutorials: wd(2, 'tutorials', 0.4), started: wd(2, 'started', 0.6), real: wd(2, 'real', 0.75), offscript: wd(2, 'offscript', 0.95),
  product: wd(3, 'product', 0.25), fails: wd(3, 'fails', 0.45), nobodys: wd(3, "nobody's", 0.6), nothing: wd(3, 'nothing', 0.95),
  dig: wd(4, 'dig', 0.2), test: wd(4, 'test', 0.3), another: wd(4, 'another', 0.5), without: wd(4, 'without', 0.7), work4: wd(4, 'work', 0.95),
  got: wd(5, 'got', 0.5), joining: wd(5, 'joining', 0.85), dots: wd(5, 'dots', 0.95),
  money: wd(6, 'money', 0.3), job: wd(6, 'job', 0.45), goal: wd(6, 'goal', 0.55), something: wd(6, 'something', 0.7), warned: wd(6, 'warned', 0.9),
  everything: wd(7, 'everything', 0.25), start: wd(7, 'start', 0.5), figure: wd(7, 'figure', 0.85), out: wd(7, 'out', 0.95),
  following: wd(8, 'following', 0.05), run: wd(8, 'run', 0.7), independent: wd(8, 'independent', 0.95),
  learn: wd(9, 'learn', 0.2), figure9: wd(9, 'figure', 0.85), out9: wd(9, 'out', 0.95),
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
/** a dark glass card standing up, with a label; lit 0..1 turns it blue */
const glass = (g: G, x: number, y: number, w: number, h: number, L: number, lit: number, top = '', sub = '') => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - h / 2, w * 1.5, 0.3 * lit * L, BLUE));
  D.rrect(g, x - w / 2, y - h, w, h, 22);
  const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, D.col(D.K.deep, L)); gr.addColorStop(1, D.col(D.K.navy, L)); g.fillStyle = gr; g.fill();
  if (lit > 0.01) { g.save(); g.globalAlpha *= lit * 0.55; g.fillStyle = D.K.b3; g.fill(); g.restore(); }
  g.strokeStyle = lit > 0.5 ? `rgba(${BLUE},${0.9 * L})` : D.col(D.K.line, L, 0.35); g.lineWidth = 3; g.stroke();
  if (top) txt(g, top, x, y - h + h * 0.34, h * 0.17, D.col(D.K.card, L), 600);
  if (sub) txt(g, sub, x, y - h + h * 0.68, h * 0.16, lit > 0.5 ? D.col(D.K.card, L) : D.col(D.K.mid, L), 500);
};
/** a video card: play triangle + a progress bar (prog 0..1); ghost turns it into a dashed outline */
const vidCard = (g: G, x: number, y: number, w: number, h: number, L: number, prog: number, ghost = 0) => {
  D.rrect(g, x - w / 2, y - h, w, h, 20);
  if (ghost < 0.99) { g.save(); g.globalAlpha *= 1 - ghost; const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, D.col(D.K.deep, L)); gr.addColorStop(1, D.col(D.K.navy, L)); g.fillStyle = gr; g.fill(); g.restore(); }
  if (ghost > 0.01) g.setLineDash([12, 10]);
  g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke(); g.setLineDash([]);
  g.save(); g.globalAlpha *= 1 - ghost;
  g.beginPath(); g.moveTo(x - 26, y - h * 0.62 - 34); g.lineTo(x + 34, y - h * 0.62); g.lineTo(x - 26, y - h * 0.62 + 34); g.closePath(); g.fillStyle = D.col(D.K.card, L); g.fill();
  D.rrect(g, x - w / 2 + 30, y - 46, w - 60, 10, 5); g.fillStyle = D.col(D.K.dim, L); g.fill();
  if (prog > 0.005) { D.rrect(g, x - w / 2 + 30, y - 46, (w - 60) * clamp(prog), 10, 5); g.fillStyle = `rgba(57,125,255,${0.95 * L})`; g.fill(); }
  g.restore();
};
/** a tick drawn on (e 0..1) */
const tick = (g: G, x: number, y: number, s: number, e: number, L: number) => {
  if (e <= 0.01) return;
  g.save(); g.strokeStyle = `rgba(${BLUE},${0.95 * L})`; g.lineWidth = 9 * s; g.lineCap = 'round'; g.lineJoin = 'round';
  g.setLineDash([70 * s, 200]); g.lineDashOffset = 70 * s * (1 - e);
  g.beginPath(); g.moveTo(x - 18 * s, y); g.lineTo(x - 6 * s, y + 13 * s); g.lineTo(x + 20 * s, y - 17 * s); g.stroke(); g.restore();
};
/** a toggle switch (on 0..1) */
const switchT = (g: G, x: number, y: number, s: number, on: number, L: number) => {
  D.rrect(g, x - 70 * s, y - 40 * s, 140 * s, 80 * s, 40 * s); g.fillStyle = on > 0.5 ? `rgba(57,125,255,${0.85 * L})` : D.col(D.K.dim, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3 * s; g.stroke();
  g.beginPath(); g.arc(x + mix(-30, 30, on) * s, y, 30 * s, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
};
/** a product box */
const parcel = (g: G, x: number, y: number, s: number, L: number, lit = 0, mark = '') => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - 50 * s, 180 * s, 0.25 * lit * L, BLUE));
  D.rrect(g, x - 60 * s, y - 100 * s, 120 * s, 100 * s, 10 * s);
  const gr = g.createLinearGradient(0, y - 100 * s, 0, y); gr.addColorStop(0, D.col(D.K.card, L * 0.85)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  if (mark) txt(g, mark, x, y - 50 * s, 60 * s, `rgba(57,125,255,${0.95 * L})`, 700);
  else { g.fillStyle = `rgba(57,125,255,${0.7 * L})`; g.fillRect(x - 8 * s, y - 100 * s, 16 * s, 100 * s); }
};
/** a solid briefcase standing on the floor */
const case_ = (g: G, x: number, L: number) => {
  g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 16; D.rrect(g, x - 60, -300, 120, 70, 22); g.stroke();
  D.rrect(g, x - 170, -250, 340, 250, 26); const gr = g.createLinearGradient(0, -250, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.3)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(x - 170, -150, 340, 12); g.fillStyle = D.col(D.K.card, L * 0.8); D.rrect(g, x - 26, -166, 52, 40, 8); g.fill();
};
/** an upright compass dial on a small stand; needle angle a (radians), lit 0..1 */
const dial = (g: G, x: number, cy: number, r: number, L: number, a: number, lit: number) => {
  g.fillStyle = D.col(D.K.dim, L); D.rrect(g, x - 80, -30, 160, 30, 8); g.fill(); g.fillRect(x - 14, cy + r - 10, 28, -cy - r - 10 + 10 > 0 ? -cy - r : 10);
  g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); const gr = g.createLinearGradient(x - r, cy - r, x + r, cy + r); gr.addColorStop(0, D.col(D.K.line, L * 0.9)); gr.addColorStop(1, D.col(D.K.grey, L)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(x, cy, r * 0.86, 0, Math.PI * 2); g.fillStyle = D.col(D.K.navy, L * 1.3); g.fill();
  for (let k = 0; k < 16; k++) { const b = (k / 16) * Math.PI * 2, r0 = r * (k % 4 === 0 ? 0.66 : 0.74); g.strokeStyle = D.col(D.K.line, L, 0.6); g.lineWidth = k % 4 === 0 ? 5 : 2.5; g.beginPath(); g.moveTo(x + Math.cos(b) * r0, cy + Math.sin(b) * r0); g.lineTo(x + Math.cos(b) * r * 0.8, cy + Math.sin(b) * r * 0.8); g.stroke(); }
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x + Math.cos(a) * r * 0.4, cy + Math.sin(a) * r * 0.4, r * 0.9, 0.35 * lit * L, BLUE));
  const nx = Math.cos(a), ny = Math.sin(a), px = -ny, py = nx;
  g.beginPath(); g.moveTo(x + nx * r * 0.62, cy + ny * r * 0.62); g.lineTo(x + px * 16, cy + py * 16); g.lineTo(x - px * 16, cy - py * 16); g.closePath(); g.fillStyle = `rgba(57,125,255,${L})`; g.fill();
  g.beginPath(); g.moveTo(x - nx * r * 0.62, cy - ny * r * 0.62); g.lineTo(x + px * 16, cy + py * 16); g.lineTo(x - px * 16, cy - py * 16); g.closePath(); g.fillStyle = D.col(D.K.line, L * 0.8); g.fill();
  g.beginPath(); g.arc(x, cy, 12, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
};
/** an instruction sheet (numbered lines) */
const sheet = (g: G, x: number, y: number, w: number, h: number, L: number, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  D.rrect(g, -w / 2, -h / 2, w, h, 8); g.fillStyle = D.col(D.K.card, L * 0.8); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.beginPath(); g.arc(-w / 2 + 26, -h / 2 + 30 + i * (h - 50) / 3.4, 7, 0, Math.PI * 2); g.fill(); g.fillStyle = D.col(D.K.grey, L); g.fillRect(-w / 2 + 44, -h / 2 + 26 + i * (h - 50) / 3.4, w * 0.6, 8); }
  g.restore();
};

/* ---------------------------------------------------------------- 0: your checkout breaks at midnight... and there's no tutorial for that */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), brk = sm(t, T.breaks - 0.1, T.breaks + 0.3), tut = sm(t, T.tutorial - 0.4, T.tutorial), gone = sm(t, T.tutorial + 0.2, T.tutorial + 0.9);
  if (P === 'B') { spot(g, c, t, X0 - 120, 140, 420, L, 11, -1900); K3.pool(g, c, X0, 140, 520, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 330, () => { g.save(); g.globalAlpha *= tut; vidCard(g, X0 + 330, -380, 300, 220, L * 0.9, 0.3, gone); g.restore(); });
  onZ(g, c, P, 140, () => {
    halo(g, X0 - 120, -330, 300, 0.25 * L * (1 - 0.6 * brk), BLUE);
    D.phone(g, X0 - 120, 0, 300, 600, L, (g2, w, h) => {
      g2.fillStyle = 'rgba(11,14,20,1)'; g2.fillRect(0, 0, w, h);
      g2.fillStyle = 'rgba(42,52,72,1)'; for (let i = 0; i < 3; i++) g2.fillRect(w * 0.14, h * (0.16 + i * 0.09), w * (0.72 - i * 0.12), h * 0.04);
      const bx = w * 0.14, by = h * 0.62, bw = w * 0.72, bh = h * 0.13;
      g2.beginPath(); g2.roundRect(bx, by, bw, bh, bh / 2); g2.fillStyle = brk > 0.5 ? 'rgba(42,52,72,1)' : 'rgba(57,125,255,1)'; g2.fill();
      g2.font = `600 ${bh * 0.42}px InterTightR`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillStyle = brk > 0.5 ? 'rgba(201,209,222,1)' : 'rgba(233,238,246,1)';
      g2.fillText(brk > 0.5 ? 'PAYMENT FAILED' : 'PAY NOW', bx + bw / 2, by + bh / 2);
    });
    if (P !== 'R') D.pill(g, X0 - 120, 80, '00:00', pop(t, T.midnight - 0.3), 1.2, 32, true);
  });
};

/* ---------------------------------------------------------------- 1: you followed every step. watched the video twice. and it still doesn't work */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), vid = sm(t, T.watched - 0.3, T.watched), pr = clamp((t - T.watched) / Math.max(0.6, (T.twice - T.watched) * 0.55)), still = sm(t, T.still - 0.2, T.still + 0.2);
  if (P === 'B') { spot(g, c, t, X1 - 280, 140, 360, L, 21, -1900); spot(g, c, t, X1 + 260, 140, 380, L * 0.85, 22, -1900); K3.pool(g, c, X1, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // the checklist: every step ticked
    glass(g, X1 - 280, 0, 300, 420, L, 0);
    for (let i = 0; i < 4; i++) { const y = -340 + i * 82; D.rrect(g, X1 - 380, y - 14, 160, 16, 8); g.fillStyle = D.col(D.K.grey, L); g.fill(); tick(g, X1 - 180, y - 6, 1, sm(t, T.followed + i * 0.22, T.followed + i * 0.22 + 0.3), L); }
    // the video, watched twice
    g.save(); g.globalAlpha *= vid; vidCard(g, X1 + 260, -170, 340, 240, L, pr % 1 + (pr >= 2 ? 1 : 0) * 0, 0); g.restore();
    if (P !== 'R' && t > T.twice - 0.3) D.pill(g, X1 + 260, -470, '×2', pop(t, T.twice - 0.3), 1, 30, true);
    // still doesn't work: the switch flips, nothing lights
    g.save(); g.globalAlpha *= still; switchT(g, X1 + 260, -60, 0.9, sm(t, T.still, T.still + 0.25) * (1 - sm(t, T.work - 0.1, T.work + 0.15)), L); g.restore();
  });
};

/* ---------------------------------------------------------------- 2: tutorials get you started. real life goes off-script (the lit track ends; the light carries on into branching paths) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), go = sm(t, T.tutorials - 0.4, T.started + 0.4), off = sm(t, T.real - 0.2, T.offscript + 0.6);
  if (P === 'B') { spot(g, c, t, X2, 140, 560, L, 31, -1900); K3.pool(g, c, X2, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // the track: lit tiles that end in the middle
    for (let i = 0; i < 6; i++) { const x = X2 - 560 + i * 110, a = sm(t, LS(2) - 0.5 + i * 0.08, LS(2) - 0.2 + i * 0.08); g.save(); g.globalAlpha *= a; D.rrect(g, x - 44, -26, 88, 20, 8); g.fillStyle = D.col(D.K.line, L * 0.8); g.fill(); g.restore(); }
    // the light rolls along, then past the end
    const ox = mix(X2 - 560, X2 + 30, go) + off * 80, oy = -70 - off * 40;
    M.orb(g, ox, oy, 40, 0.9 * L, t);
  });
  if (P === 'F' && off > 0.01) {
    const b0 = [X2 + 60, -110, 140];
    ribbon(g, c, [b0, bez(b0, [X2 + 300, -160, 160], [X2 + 520, -520, 200], off * 0.99)], 0.8 * L * off);
    ribbon(g, c, [b0, bez(b0, [X2 + 300, -100, 140], [X2 + 560, -140, 140], off * 0.99)], 0.6 * L * off);
    ribbon(g, c, [b0, bez(b0, [X2 + 260, -40, 120], [X2 + 420, 40, 100], off * 0.99)], 0.45 * L * off);
  }
};

/* ---------------------------------------------------------------- 3: someone launching their first product: the payment page fails, nobody's buying, the fix changes nothing */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), up = pop(t, T.product - 0.35);
  if (P === 'B') { spot(g, c, t, X3, 140, 440, L, 41, -1900); K3.pool(g, c, X3, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 300, () => {
    const cards: [string, string, number][] = [['PAYMENT', 'FAILED', T.fails], ['SALES', '0', T.nobodys], ['THE FIX', 'NO CHANGE', T.nothing]];
    cards.forEach(([a, b, at0], i) => { const k = pop(t, at0 - 0.35); if (k <= 0.01) return; g.save(); g.globalAlpha *= clamp(k); glass(g, X3 + (i - 1) * 400, -560 + Math.abs(i - 1) * 70 + (1 - k) * 40, 340, 220, L * 0.95, 0, a, b); g.restore(); });
  });
  onZ(g, c, P, 140, () => {
    Pl.plinth(g, X3, 0, 300, 180, L);
    if (up > 0.01) { g.save(); g.translate(X3, -180); g.scale(up, up); parcel(g, 0, 0, 1.6, L, 0.6); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 4: now they have to dig. test one thing. then another. without knowing if it'll work (a glass searches a row of switches) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), dig = sm(t, T.dig - 0.4, T.dig + 0.2);
  const tries = [T.test, T.another, T.without, T.work4];
  if (P === 'B') { spot(g, c, t, X4, 140, 560, L, 51, -1900); K3.pool(g, c, X4, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < 4; i++) {
      const x = X4 - 390 + i * 260, on1 = env(t, tries[i] - 0.05, tries[i] + 0.75, 0.15);
      glass(g, x, 0, 200, 260, L, 0);
      switchT(g, x, -130, 0.9, on1, L);
    }
    // the magnifier hops from one switch to the next
    let k = 0; for (let i = 0; i < 4; i++) if (t > tries[i] - 0.3) k = i;
    const mx = X4 - 390 + k * 260 + Math.sin(t * 2.4) * 10, hop = Math.sin(clamp((t - tries[k] + 0.3) / 0.3) * Math.PI) * 60;
    g.save(); g.globalAlpha *= dig; Pl.magnifier(g, mx - 40, -390 - hop, 90, 0.9, L); g.restore();
  });
};

/* ---------------------------------------------------------------- 5: resourcefulness: working with what you've got, finding answers, and joining the dots (scattered points connect, the bulb lights) */
const DOTS = [[-420, -620], [-300, -260], [-120, -760], [60, -420], [250, -700], [390, -300], [-200, -480], [180, -200]];
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), join = sm(t, T.got - 0.2, T.joining + 0.1), lit = sm(t, T.joining - 0.1, T.dots + 0.2);
  if (P === 'B') { spot(g, c, t, X5, 140, 460, L, 61, -1900); K3.pool(g, c, X5, 140, 560, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    V.bulb(g, X5, 0, 1.25, L, 1.15 * lit, 0, t);
  });
  if (P === 'F') {
    DOTS.forEach(([dx, dy], i) => spark(g, c, X5 + dx, dy, 200, 22, L * sm(t, LS(5) - 0.3 + i * 0.15, LS(5) + i * 0.15) * (1 - 0.6 * lit)));
    for (let i = 0; i < DOTS.length - 1; i++) {
      const k = clamp(join * (DOTS.length - 1) - i); if (k <= 0) break;
      const a = [X5 + DOTS[i][0], DOTS[i][1], 200], b = [X5 + DOTS[i + 1][0], DOTS[i + 1][1], 200];
      ribbon(g, c, [a, [mix(a[0], b[0], k), mix(a[1], b[1], k), 200]], 0.85 * L * (1 - 0.4 * lit), 12, 2.8);
    }
  }
};

/* ---------------------------------------------------------------- 6: not just business. money, a new job, a big goal. something always turns up nobody warned you about */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), mo = pop(t, T.money - 0.3), jb = pop(t, T.job - 0.3), gl = pop(t, T.goal - 0.3), sur = drop(t, T.something - 0.1, 0.45);
  if (P === 'B') { spot(g, c, t, X6, 140, 620, L, 71, -1900); K3.pool(g, c, X6, 140, 700, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 260, () => {
    if (mo > 0.01) { g.save(); g.translate(X6 - 420, 0); g.scale(mo, mo); D.stack(g, -110, 0, 6, 64, 16, L, 0.3); D.stack(g, 0, 0, 9, 64, 16, L, 0.5, 1, 3); D.stack(g, 110, 0, 4, 64, 16, L, 0.3, 1, 5); g.restore(); }
    if (jb > 0.01) { g.save(); g.translate(X6, 0); g.scale(jb, jb); case_(g, 0, L); g.restore(); }
    if (gl > 0.01) { g.save(); g.translate(X6 + 420, 0); g.scale(gl, gl); M.flag(g, 0, 0, 1.0, L, t, 0.4); g.restore(); }
  });
  onZ(g, c, P, 120, () => {
    if (sur > 0.01) parcel(g, X6 - 210, mix(-900, 0, sur), 1.5, L, sm(t, T.warned - 0.3, T.warned + 0.3), '?');
  });
};

/* ---------------------------------------------------------------- 7: you don't need to know everything before you start. you need to know you can figure it out (the pile of books fades; a compass settles) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), pile = sm(t, T.everything - 0.5, T.everything + 0.4), fade = sm(t, T.start, T.start + 0.8), cp = sm(t, T.start + 0.2, T.figure), settle = sm(t, T.figure - 0.2, T.out + 0.4);
  if (P === 'B') { spot(g, c, t, X7 - 260, 140, 360, L * (1 - 0.6 * fade), 81, -1900); spot(g, c, t, X7 + 260, 140, 380, L * cp, 82, -1900); K3.pool(g, c, X7, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= 1 - 0.7 * fade;
    for (let i = 0; i < 7; i++) { const k = clamp(pile * 7 - i); if (k <= 0) break; const y = -i * 62 - (1 - k) * 200; D.rrect(g, X7 - 260 - 120 + (i % 2) * 18, y - 56, 240, 56, 8); g.fillStyle = D.col(i % 3 === 0 ? D.K.grey : D.K.dim, L * 1.2); g.fill(); g.fillStyle = `rgba(57,125,255,${0.6 * L})`; g.fillRect(X7 - 260 - 100 + (i % 2) * 18, y - 40, 10, 24); }
    g.restore();
    if (cp > 0.01) { g.save(); g.globalAlpha *= cp; halo(g, X7 + 260, -60, 240, 0.4 * settle * L, BLUE); dial(g, X7 + 260, -230, 190, L, -Math.PI / 2 + Math.sin(t * 5) * 1.6 * (1 - settle), settle); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 8: following instructions gets you started. knowing what to do when they run out... makes you independent */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), ind = sm(t, T.independent - 0.3, T.independent + 0.5);
  if (P === 'B') { spot(g, c, t, X8, 140, 480, L, 91, -1900); K3.pool(g, c, X8, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // the instruction sheets leave one by one until there are none
    for (let i = 0; i < 5; i++) {
      const at0 = mix(T.following, T.run, i / 4), k = sm(t, at0, at0 + 0.7);
      if (k >= 0.99) continue;
      g.save(); g.globalAlpha *= 1 - k; sheet(g, X8 - 40 + i * 6 + k * 500, -180 - i * 26 - k * 420, 300, 200, L * 0.62, -0.05 + i * 0.03 + k * 0.6); g.restore();
    }
    // what's left: the light, moving on its own
    if (ind > 0.01) { const y = -260 - 140 * ind - Math.sin(t * 1.4) * 20; halo(g, X8, y, 420, 0.55 * ind * L, BLUE); O.star4(g, X8, y, 130 * ind, D.col(D.K.card, L)); }
  });
};

/* ---------------------------------------------------------------- 9: don't just learn how things work. learn how to figure things out (the last piece clicks in) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), done = sm(t, T.figure9 - 0.1, T.out9 + 0.2);
  if (P === 'B') { spot(g, c, t, X9, 140, 560, L, 101, -1900); K3.pool(g, c, X9, 140, 600, 0.5 * L, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    const pieces = Array.from({length: 12}, (_, i) => {
      if (i === 6) { const u = done; return {k: sm(t, T.learn - 0.2, T.learn + 0.2), dx: (1 - u) * 330, dy: -(1 - u) * 260, rot: (1 - u) * 0.6}; }
      const a0 = LS(9) - 0.6 + i * 0.12; return {k: sm(t, a0, a0 + 0.4), dx: 0, dy: 0, rot: 0};
    });
    M.puzzle(g, X9, 0, 1.25, L * 0.72, pieces, 0.45 * done);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus little jigsaw pieces drifting in the dark */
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
    // far jigsaw pieces drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    D.rrect(g, -w * 0.24, -w * 0.24, w * 0.48, w * 0.48, w * 0.06); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
    g.beginPath(); g.arc(w * 0.24, 0, w * 0.09, 0, Math.PI * 2); g.fill();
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
  {lines: [line(0, [['No', 'no'], ['tutorial.', 'tutorial']])], accent: ['tutorial.'], out: LE(0) + 0.15, y: 260, Z: 116},
  {lines: [line(2, [['Real', 'real'], ['life', 'life'], ['goes', 'goes']]), line(2, [['off-script.', 'offscript']])], accent: ['off-script.'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['Joining', 'joining']]), line(5, [['the', 'the'], ['dots.', 'dots']])], accent: ['dots.'], out: LE(5) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Makes', 'makes'], ['you', 'you#2']]), line(8, [['independent.', 'independent']])], accent: ['independent.'], out: LE(8) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Figure', 'figure'], ['things', 'things#2']]), line(9, [['out.', 'out']])], accent: ['out.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 - 20, -330, 140);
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
export const HelpDesk: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="helpdesk" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
