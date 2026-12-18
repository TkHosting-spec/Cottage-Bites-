/* CUSTOMERS NEVER ASK FOR YOUR DIPLOMA (@themhos short, Make Your First Online Dollar). Cryothum-style standard: solid lit objects
 * with the house glow on one glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light,
 * a calm human voice. Objects only. A budget spreadsheet fills on its plinth while a framed degree fades on the back wall; a magnifier
 * reads it and a tick lands; a name plate piles up letters while the phone's SELL button is padlocked; three glass panels light for
 * problem, fix and price; scattered coins sort into stacks and become a spreadsheet; a study planner ticks through the week and written
 * steps are handed to the next beginner; a lit pile of books next to a certificate alone in a case (helped: 0); a tower of books dims
 * while one small tool lights and coins land on it; one piece fills one small gap and the phone gets its first order; the padlock opens
 * and falls, SELL lights. */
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
const AT = LE(9) + 0.95;
export const DIPLOMA_SECONDS = AT + SHUT.end;
export const T = {
  budget: wd(0, 'budget', 0.3), spreadsheet: wd(0, 'spreadsheet', 0.45), asks: wd(0, 'asks', 0.6), finance: wd(0, 'finance', 0.85), degree: wd(0, 'degree', 0.97),
  one: wd(1, 'one', 0.2), fix: wd(1, 'fix', 0.7), problem: wd(1, 'problem', 0.95),
  letters: wd(2, 'letters', 0.3), name: wd(2, 'name', 0.5), sell: wd(2, 'sell', 0.8),
  buyer: wd(3, 'buyer', 0.2), problem2: wd(3, 'problem', 0.6), fix2: wd(3, 'fix', 0.8), price: wd(3, 'price', 0.95),
  sorted: wd(4, 'sorted', 0.3), money: wd(4, 'money', 0.5), turned: wd(4, 'turned', 0.7), spreadsheet2: wd(4, 'spreadsheet', 0.95),
  planner: wd(5, 'planner', 0.25), works: wd(5, 'works', 0.4), wrote: wd(5, 'wrote', 0.75), beginner: wd(5, 'beginner', 0.97),
  knowing: wd(6, 'knowing', 0.1), matters: wd(6, 'matters', 0.3), certificate: wd(6, 'certificate', 0.6), anyone: wd(6, 'anyone', 0.97),
  everything: wd(7, 'everything', 0.25), know: wd(7, 'know', 0.4), pay2: wd(7, 'pay#2', 0.6), use: wd(7, 'use', 0.97),
  dollar: wd(8, 'dollar', 0.2), small: wd(8, 'small', 0.5), solved: wd(8, 'solved', 0.75), person: wd(8, 'person', 0.97),
  permission: wd(9, 'permission', 0.6), create: wd(9, 'create', 0.85), value: wd(9, 'value', 0.97),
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
  [0, X0 + 60, -470, -1120, 0], [LE(0) - 0.15, X0 + 40, -470, -990, 0],
  [LE(0) + 0.85, X1, -560, -1150, 0], [LE(1) - 0.15, X1 + 10, -540, -1060, 0],
  [LE(1) + 0.85, X2, -460, -1040, 0], [LE(2) - 0.15, X2, -440, -930, 0],
  [LE(2) + 0.85, X3, -480, -1060, 0], [LE(3) - 0.15, X3 + 10, -470, -990, 0],
  [LE(3) + 0.85, X4, -460, -1040, 0], [LE(4) - 0.15, X4 + 20, -450, -970, 0],
  [LE(4) + 0.85, X5, -440, -1030, 0], [LE(5) - 0.15, X5 + 10, -430, -960, 0],
  [LE(5) + 0.85, X6, -440, -1080, 0], [LE(6) - 0.15, X6 + 10, -430, -1000, 0],
  [LE(6) + 0.85, X7, -470, -1060, 0], [LE(7) - 0.15, X7 + 10, -460, -980, 0],
  [LE(7) + 0.85, X8, -460, -1040, 0], [LE(8) - 0.15, X8 + 10, -450, -960, 0],
  [LE(8) + 0.85, X9, -460, -1060, 0], [AT - 0.6, X9 + 20, -460, -980, 0],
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

/* ---------------------------------------------------------------- shared objects */
/** a framed certificate; (x, yTop) = top of the frame */
const cert = (g: G, x: number, y: number, w: number, lum: number, glow = 0) => {
  const h = w * 0.74;
  V.frame(g, x, y, w, h, lum, glow);
  V.text(g, 'CERTIFICATE', x, y + h * 0.32, w * 0.07, D.col(D.K.card, lum), 700, w * 0.012);
  g.fillStyle = D.col(D.K.grey, lum, 0.8);
  [0.5, 0.6].forEach((u, i) => g.fillRect(x - w * (0.26 - i * 0.06), y + h * u, w * (0.52 - i * 0.12), 4));
  g.fillStyle = D.col(D.K.b3, lum); g.beginPath(); g.arc(x + w * 0.24, y + h * 0.72, w * 0.05, 0, D.TAU); g.fill();
};
/** a spreadsheet on a glass panel; (x, y) = bottom centre; fill 0..1 fills the value column */
const sheet = (g: G, x: number, y: number, w: number, h: number, lum: number, fill: number, lit = 0) => {
  const top = y - h;
  K3.glassPanel(g, x, top, w, h, lum, lit);
  g.fillStyle = D.col(D.K.b3, lum, 0.85); D.rrect(g, x - w / 2 + 14, top + 14, w - 28, h * 0.13, 10); g.fill();
  g.strokeStyle = D.col(D.K.line, lum, 0.35); g.lineWidth = 2;
  const rows = 5, r0 = top + 14 + h * 0.13 + 8, rh = (h - (r0 - top) - 14) / rows;
  for (let r = 1; r < rows; r++) { g.beginPath(); g.moveTo(x - w / 2 + 14, r0 + r * rh); g.lineTo(x + w / 2 - 14, r0 + r * rh); g.stroke(); }
  for (const u of [0.38, 0.66]) { g.beginPath(); g.moveTo(x - w / 2 + w * u, r0); g.lineTo(x - w / 2 + w * u, y - 14); g.stroke(); }
  for (let r = 0; r < rows; r++) {
    const k = clamp(fill * rows - r); if (k <= 0) continue;
    g.fillStyle = D.col(D.K.card, lum, 0.55); D.rrect(g, x - w / 2 + 26, r0 + r * rh + rh * 0.3, w * 0.25, rh * 0.4, 5); g.fill();
    g.fillStyle = D.col(D.K.b3, lum, 0.9); D.rrect(g, x - w / 2 + w * 0.7, r0 + r * rh + rh * 0.3, (w * 0.26) * k, rh * 0.4, 5); g.fill();
  }
};
/** a hand-drawn tick; k draws it */
const tick = (g: G, x: number, y: number, s: number, k: number, lum: number) => {
  if (k <= 0.003) return;
  const pts = [[-0.5, 0], [-0.15, 0.38], [0.55, -0.45]], len1 = 0.5, u = clamp(k);
  g.save(); g.strokeStyle = D.col(D.K.b3, lum * 1.3); g.lineWidth = s * 0.16; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x + pts[0][0] * s, y + pts[0][1] * s);
  if (u < len1) { const v = u / len1; g.lineTo(x + mix(pts[0][0], pts[1][0], v) * s, y + mix(pts[0][1], pts[1][1], v) * s); } else { g.lineTo(x + pts[1][0] * s, y + pts[1][1] * s); const v = (u - len1) / (1 - len1); g.lineTo(x + mix(pts[1][0], pts[2][0], v) * s, y + mix(pts[1][1], pts[2][1], v) * s); }
  g.stroke(); g.restore();
};
/** a phone on the stage showing a SELL button (lit 0..1), or a sale (+$1) */
const sellPhone = (g: G, x: number, y: number, w: number, lum: number, lit: number, sale = 0) => {
  D.phone(g, x, y, w, w * 2, lum, (s, sw, sh) => {
    s.fillStyle = 'rgba(16,20,30,1)'; s.fillRect(0, 0, sw, sh);
    s.fillStyle = `rgba(233,238,246,${0.25})`; for (let i = 0; i < 3; i++) s.fillRect(sw * 0.14, sh * (0.14 + i * 0.07), sw * (0.72 - i * 0.18), sh * 0.03);
    s.fillStyle = lit > 0.5 ? 'rgba(57,125,255,1)' : 'rgba(42,52,72,1)'; D.rrect(s, sw * 0.14, sh * 0.62, sw * 0.72, sh * 0.12, sh * 0.06); s.fill();
    s.fillStyle = lit > 0.5 ? '#E9EEF6' : 'rgba(141,150,170,1)'; s.font = `700 ${Math.round(sw * 0.13)}px InterTightR`; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('SELL', sw / 2, sh * 0.68);
    if (sale > 0.01) { s.globalAlpha = clamp(sale); s.fillStyle = 'rgba(57,125,255,0.95)'; D.rrect(s, sw * 0.08, sh * 0.32, sw * 0.84, sh * 0.16, sh * 0.03); s.fill(); s.fillStyle = '#E9EEF6'; s.font = `700 ${Math.round(sw * 0.1)}px InterTightR`; s.fillText('NEW ORDER  +$1', sw / 2, sh * 0.4); s.globalAlpha = 1; }
  });
  if (lit > 0.01) halo(g, x, y - w * 0.6, w * 1.4, 0.35 * lit * lum, '141,181,255');
};

/* ---------------------------------------------------------------- 0: nobody buying a budget spreadsheet asks if you've got a finance degree */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, fill = sm(t, T.budget - 0.3, T.asks + 0.4), deg = sm(t, T.finance - 0.3, T.degree + 0.2);
  if (P === 'B') { spot(g, c, t, X0 - 60, 180, 380, lt, 11, -1900); K3.pool(g, c, X0 - 60, 180, 420, 0.5 * lt, '170,200,255'); }
  // the degree, far back on the wall: it fades as nobody asks for it
  onZ(g, c, P, 900, () => { const lum = L * hz(900) * (1 - 0.6 * deg); halo(g, X0 + 300, -820, 260, 0.2 * lum * (1 - deg)); cert(g, X0 + 300, -1000, 420, lum, 0.3 * (1 - deg)); });
  // the spreadsheet on its plinth, filling in
  onZ(g, c, P, 180, () => { halo(g, X0 - 60, -420, 420, (0.25 + 0.2 * fill) * L, '141,181,255'); Pl.plinth(g, X0 - 60, 0, 300, 160, L); sheet(g, X0 - 60, -160, 460, 380, L, fill, 0.3 * fill); });
};

/* ---------------------------------------------------------------- 1: they ask one thing... will this fix my problem? (a magnifier reads the sheet; a tick) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, look = sm(t, T.one - 0.3, T.fix), ok = sm(t, T.problem - 0.1, T.problem + 0.5);
  if (P === 'B') { spot(g, c, t, X1, 180, 420, lt, 21, -1900); K3.pool(g, c, X1, 180, 460, (0.45 + 0.3 * ok) * lt, '141,181,255'); }
  onZ(g, c, P, 180, () => {
    halo(g, X1, -420, 420, (0.25 + 0.3 * ok) * L, '141,181,255');
    sheet(g, X1, -40, 520, 420, L, 1, 0.3 + 0.5 * ok);
    // the magnifier sweeping the rows
    const mx = X1 + mix(-140, 140, 0.5 + 0.5 * Math.sin((t - LS(1)) * 1.6)), my = -280 + 60 * Math.sin((t - LS(1)) * 1.1);
    alpha(g, look * (1 - ok), () => Pl.magnifier(g, mx, my, 90, 0.8, L));
    tick(g, X1, -560, 130, ok, L);
  });
};

/* ---------------------------------------------------------------- 2: letters after your name before you can sell anything online (a name plate; SELL padlocked) */
const LET = ['BSc', 'MBA', 'PhD'];
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt, lets = sm(t, T.letters - 0.2, T.name + 0.6), lock = sm(t, T.sell - 0.3, T.sell + 0.3);
  if (P === 'B') { spot(g, c, t, X2 - 200, 200, 320, lt, 31, -1900); K3.pool(g, c, X2 - 200, 200, 360, 0.45 * lt, '170,200,255'); spot(g, c, t, X2 + 250, 140, 280, lt, 32, -1800); K3.pool(g, c, X2 + 250, 140, 300, 0.4 * lt, '170,200,255'); }
  // the name plate, and the letters that pile up above it
  onZ(g, c, P, 200, () => {
    halo(g, X2 - 200, -160, 300, 0.25 * L);
    O.tentCard(g, X2 - 200, 0, 440, 190, L, 0);
    V.text(g, 'YOUR NAME', X2 - 200, -78, 42, D.col(D.K.navy, 1), 700, 3);
    LET.forEach((s, i) => { const k = clamp(lets * 3 - i); if (k <= 0) return; D.pill(g, X2 - 200, -270 - i * 110 - 40 * (1 - k), s, L * k, 1, 44, i === 2); });
  });
  // the phone with its SELL button, padlocked
  onZ(g, c, P, 140, () => { sellPhone(g, X2 + 260, 0, 220, L, 0); O.padlock(g, X2 + 260, -190, 1.7, L, lock); });
};

/* ---------------------------------------------------------------- 3: what a buyer actually looks at: the problem, the fix, the price (three panels light; the certificate stays dark) */
const PFP = ['PROBLEM', 'FIX', 'PRICE'];
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, ats = [T.problem2, T.fix2, T.price];
  if (P === 'B') { ats.forEach((a, i) => { const k = sm(t, a - 0.4, a + 0.1); spot(g, c, t, X3 - 330 + i * 330, 140 + i * 80, 240, lt * k, 41 + i, -1800); K3.pool(g, c, X3 - 330 + i * 330, 140 + i * 80, 260, 0.5 * lt * k, '141,181,255'); }); }
  onZ(g, c, P, 900, () => { cert(g, X3 + 360, -900, 340, L * hz(900) * 0.45, 0); });
  [2, 1, 0].forEach((i) => {
    const z = 140 + i * 80, a = ats[i], k = sm(t, a - 0.4, a + 0.1), x = X3 - 330 + i * 330;
    onZ(g, c, P, z, () => {
      const lum = L * hz(z);
      g.save(); g.globalAlpha *= 0.35 + 0.65 * k;
      halo(g, x, -260, 220, 0.3 * k * lum, '141,181,255');
      K3.glassPanel(g, x, -520, 290, 380, lum, 0.6 * k);
      tick(g, x, -360, 120, sm(t, a, a + 0.4), lum);
      D.pill(g, x, -200, PFP[i], lum, 1, 32, k > 0.5);
      g.restore();
    });
  });
};

/* ---------------------------------------------------------------- 4: someone who sorted their own money and turned it into a simple spreadsheet (scattered coins into stacks, stacks into a sheet) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, sort = sm(t, T.sorted - 0.3, T.money + 0.6), turn = sm(t, T.turned - 0.2, T.spreadsheet2 + 0.3);
  if (P === 'B') { spot(g, c, t, X4, 200, 460, lt, 51, -1900); K3.pool(g, c, X4, 200, 500, 0.5 * lt, '170,200,255'); }
  onZ(g, c, P, 200, () => {
    halo(g, X4, -300, 460, (0.2 + 0.25 * turn) * L, '141,181,255');
    for (let i = 0; i < 12; i++) {
      const sx = X4 - 420 + D.hsh(i * 3.1) * 840, sy = -30 - D.hsh(i * 7.7) * 80, st = i % 3, tx = X4 - 360 + st * 120, ty = -14 - Math.floor(i / 3) * 30;
      const x = mix(sx, tx, sort), y = mix(sy, ty, sort);
      g.save(); g.globalAlpha *= 1 - turn; D.coin(g, x, y, 52, 16, L, 0.15); g.restore();
    }
    sheet(g, X4 + 150, 0, 520 * (0.4 + 0.6 * turn), 440 * (0.4 + 0.6 * turn), L * (0.3 + 0.7 * turn), turn, 0.5 * turn);
  });
};

/* ---------------------------------------------------------------- 5: a student's study planner that works; a process written down for the next beginner (steps handed on) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, plan = sm(t, T.planner - 0.3, T.works + 0.4), wrote = sm(t, T.wrote - 0.3, T.wrote + 0.9), hand = sm(t, T.beginner - 0.5, T.beginner + 0.5);
  if (P === 'B') { spot(g, c, t, X5 - 230, 200, 320, lt, 61, -1900); K3.pool(g, c, X5 - 230, 200, 340, 0.5 * lt, '170,200,255'); spot(g, c, t, X5 + 260, 160, 300, lt * wrote, 62, -1800); K3.pool(g, c, X5 + 260, 160, 320, 0.5 * lt * wrote, '141,181,255'); }
  // the planner: a week of ticks
  onZ(g, c, P, 200, () => {
    halo(g, X5 - 230, -200, 320, 0.25 * L);
    K3.glassPanel(g, X5 - 230, -560, 400, 540, L, 0.3 * plan);
    V.text(g, 'STUDY PLAN', X5 - 230, -505, 32, D.col(D.K.card, L), 700, 3);
    for (let r = 0; r < 5; r++) { const y = -430 + r * 88; g.strokeStyle = D.col(D.K.line, L, 0.6); g.lineWidth = 3; g.strokeRect(X5 - 390, y - 22, 44, 44); g.fillStyle = D.col(D.K.grey, L, 0.7); g.fillRect(X5 - 325, y - 3, 220, 7); tick(g, X5 - 368, y, 50, clamp(plan * 5 - r), L); }
  });
  // the steps, written and passed on to the next beginner
  onZ(g, c, P, 160, () => {
    if (wrote <= 0.003) return;
    const x = mix(X5 + 180, X5 + 330, hand), y = -10 - Math.sin(hand * Math.PI) * 120;
    g.save(); g.globalAlpha *= wrote;
    halo(g, x, -200, 260, (0.2 + 0.3 * hand) * L, '141,181,255');
    R.paper(g, x, y - 300, 240, 300, L, (s, w, len) => { for (let i = 0; i < 3; i++) { const k = clamp(wrote * 3 - i); s.fillStyle = D.K.b3; s.font = '700 24px InterTightR'; s.textAlign = 'center'; s.fillText(String(i + 1), -w / 2 + 40, -len + 70 + i * 80); s.fillStyle = 'rgba(74,86,112,0.6)'; s.fillRect(-w / 2 + 64, -len + 62 + i * 80, (w - 100) * k, 6); } }, 0.05 * hand);
    D.pill(g, X5 + 330, -440, 'NEXT BEGINNER', L * hand, 1, 22, true);
    g.restore();
  });
};

/* ---------------------------------------------------------------- 6: knowing your stuff matters; a certificate on its own doesn't help anyone (a lit pile of books; the certificate alone in a case, HELPED 0) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, know = sm(t, T.knowing - 0.3, T.matters + 0.3), ce = sm(t, T.certificate - 0.4, T.certificate + 0.2), none = sm(t, T.anyone - 0.3, T.anyone + 0.3);
  if (P === 'B') { spot(g, c, t, X6 - 260, 200, 300, lt, 71, -1900); K3.pool(g, c, X6 - 260, 200, 320, 0.45 * lt * know, '170,200,255'); spot(g, c, t, X6 + 200, 260, 300, lt * ce * (1 - 0.5 * none), 72, -1900); }
  onZ(g, c, P, 200, () => { for (let i = 0; i < 4; i++) { const k = clamp(know * 4 - i); if (k <= 0) continue; g.save(); g.globalAlpha *= k; O.book(g, X6 - 260 + (i % 2) * 14, -i * 52 - 40 * (1 - k), 0.6, L, 0.4 * know, 0); g.restore(); } });
  onZ(g, c, P, 260, () => {
    if (ce <= 0.003) return; g.save(); g.globalAlpha *= ce;
    Pl.plinth(g, X6 + 200, 0, 300, 140, L * hz(260));
    cert(g, X6 + 200, -470, 300, L * hz(260) * (1 - 0.35 * none), 0.2 * (1 - none));
    Pl.glassCase(g, X6 + 200, -140, 340, 420, 0.8, L * hz(260));
    D.pill(g, X6 + 200, -600, 'HELPED: 0', L * none, 1, 26);
    g.restore();
  });
};

/* ---------------------------------------------------------------- 7: they don't pay for everything you know; they pay for what they can use (the tall book tower dims, one small tool lights and coins land on it) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, all = sm(t, T.everything - 0.4, T.know + 0.2), pay = sm(t, T.pay2 - 0.3, T.pay2 + 0.3), use = sm(t, T.use - 0.3, T.use + 0.3);
  if (P === 'B') { spot(g, c, t, X7 - 250, 260, 320, lt * (1 - 0.6 * pay), 81, -1900); K3.pool(g, c, X7 - 250, 260, 340, 0.4 * lt * (1 - 0.6 * pay), '170,200,255'); spot(g, c, t, X7 + 230, 160, 280, lt * pay, 82, -1800); K3.pool(g, c, X7 + 230, 160, 300, 0.55 * lt * pay, '141,181,255'); }
  onZ(g, c, P, 260, () => { for (let i = 0; i < 8; i++) { const k = clamp(all * 8 - i); if (k <= 0) continue; g.save(); g.globalAlpha *= k; O.book(g, X7 - 250 + ((i * 7) % 3 - 1) * 10, -i * 50, 0.56, L * hz(260) * (1 - 0.45 * pay), 0.3 * (1 - pay), 0); g.restore(); } });
  onZ(g, c, P, 160, () => {
    alpha(g, 0.3 + 0.7 * pay, () => { halo(g, X7 + 230, -200, 280, (0.2 + 0.35 * pay) * L, '141,181,255'); Pl.plinth(g, X7 + 230, 0, 240, 140, L); R.cube(g, X7 + 230, -140, 170, L, 0.4 + 0.6 * pay); });
    for (let i = 0; i < 4; i++) fallCoin(g, X7 + 180 + i * 34, -1100, -150 - i * 6, (t - T.use - i * 0.18) / 0.5, 30, L);
    void use;
  });
};

/* ---------------------------------------------------------------- 8: your first online dollar: one small problem, solved for one person (one puzzle piece clicks in; the phone gets its first order) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4 || t > LE(8) + 1.8) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, small = sm(t, T.small - 0.3, T.small + 0.3), solved = sm(t, T.solved - 0.3, T.solved + 0.3), sale = sm(t, T.person - 0.2, T.person + 0.3);
  if (P === 'B') { spot(g, c, t, X8 - 220, 180, 300, lt, 91, -1900); K3.pool(g, c, X8 - 220, 180, 320, 0.5 * lt, '170,200,255'); spot(g, c, t, X8 + 230, 140, 280, lt * sale, 92, -1800); K3.pool(g, c, X8 + 230, 140, 300, 0.55 * lt * sale, '141,181,255'); }
  // one small problem: a gap in a little block, then the piece that fills it
  onZ(g, c, P, 180, () => {
    halo(g, X8 - 220, -170, 260, (0.2 + 0.3 * solved) * L, '141,181,255');
    R.cube(g, X8 - 220, 0, 230, L, 0.2 + 0.6 * solved);
    const px = X8 - 220, py = mix(-720, -290, solved);
    alpha(g, small * (1 - 0.6 * clamp((solved - 0.95) * 20)), () => { g.fillStyle = D.col(D.K.b3, L * 1.2); D.rrect(g, px - 50, py - 50, 100, 100, 14); g.fill(); });
    if (solved > 0.98) halo(g, X8 - 220, -290, 260, 0.4 * pulse(t, T.solved + 0.3, 0.4) * L, '141,181,255');
  });
  // the phone: the first order lands
  onZ(g, c, P, 140, () => { sellPhone(g, X8 + 240, 0, 220, L, 1, sale); fallCoin(g, X8 + 230, -1000, -420, (t - T.person - 0.2) / 0.5, 40, L); });
};

/* ---------------------------------------------------------------- 9: stop waiting for a qualification to give you permission. create value (the padlock opens and falls; SELL lights) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(8) - 0.4) return;
  const lt = flick(t, LS(9) - 0.35), L = lt, open = sm(t, T.permission - 0.3, T.permission + 0.3), fall = drop(t, T.permission + 0.35, 0.45), lit = sm(t, T.create - 0.2, T.create + 0.3), fade = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') { spot(g, c, t, X9, 140, 380, lt * fade, 101, -1900); K3.pool(g, c, X9, 140, 420, (0.4 + 0.3 * lit) * lt * fade, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= fade;
    sellPhone(g, X9, 0, 240, L, lit);
    O.padlock(g, X9 + 140 * fall, -220 + 220 * fall, 1.8, L * (1 - 0.5 * fall), 1 - open);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus sheets of paper drifting in the dark */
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
    // far certificates drifting in the dark (paper nobody asks for)
    g.globalAlpha = (d.blue ? 0.3 : 0.18) * fa; R.paper(g, 0, 0, w * 0.7, w * 0.9, 0.8); g.globalAlpha = 1;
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
  {lines: [line(0, [['Nobody', 'nobody'], ['asks.', 'asks']])], accent: ['asks.'], out: LE(0) + 0.15, y: 250, Z: 116},
  {lines: [line(1, [['Will', 'will'], ['this', 'this']]), line(1, [['fix', 'fix'], ['it?', 'problem']])], accent: ['it?'], out: LE(1) + 0.15, y: 250, Z: 116},
  {lines: [line(3, [['Problem.', 'problem'], ['Fix.', 'fix']]), line(3, [['Price.', 'price']])], accent: ['Price.'], out: LE(3) + 0.15, y: 250, Z: 116},
  {lines: [line(7, [['What', 'what'], ['they', 'they']]), line(7, [['can', 'can'], ['use.', 'use']])], accent: ['use.'], out: LE(7) + 0.15, y: 250, Z: 116},
  {lines: [line(9, [['Create', 'create']]), line(9, [['value.', 'value']])], accent: ['value.'], out: AT - 0.35, y: 250, Z: 112},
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
    const s = proj(cam(FLY0), X9, -480, 140);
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
export const Diploma: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="diploma" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
