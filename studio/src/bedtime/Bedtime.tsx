/* DISCIPLINE HAS A BEDTIME (@themhos short, Morning Mastery). Cryothum-style standard: solid lit objects on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A phone with three alarms that turns into a feed at midnight; snooze, snooze, snooze; pushing on an empty battery; a clock that
 * winds back from five to eleven; tomorrow's battery draining into tonight's; tomorrow collecting; the phone face down on the
 * nightstand; a set bedtime, a phone charging away, tomorrow's things laid out; a night left alone that fills the battery; dawn. */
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
export const BEDTIME_SECONDS = AT + SHUT.end;
export const T = {
  alarms: wd(0, 'alarms', 0.25), scroll: wd(0, 'scroll', 0.7), midnight: wd(0, 'midnight', 0.9),
  five: wd(1, 'five', 0.1), snooze1: wd(1, 'snooze', 0.5), snooze2: wd(1, 'snooze#2', 0.7), snooze3: wd(1, 'snooze#3', 0.9),
  discipline: wd(2, 'discipline', 0.85),
  eleven: wd(3, 'eleven', 0.8), night: wd(3, 'night', 0.9),
  job: wd(4, 'job', 0.2), studying: wd(4, 'studying', 0.3), own: wd(4, 'own', 0.5), late: wd(4, 'late', 0.65), borrows: wd(4, 'borrows', 0.75),
  collects: wd(5, 'collects', 0.8),
  putting: wd(6, 'putting', 0.75), down: wd(6, 'down', 0.95),
  bedtime: wd(7, 'bedtime', 0.1), charging: wd(7, 'charging', 0.35), laid: wd(7, 'laid', 0.8),
  stop: wd(8, 'stop', 0.6),
  evenings: wd(9, 'evenings', 0.25), mornings: wd(9, 'mornings', 0.6), start: wd(9, 'start', 0.95),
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
/** a phone; screen(g2, w, h) draws its screen */
const phoneAt = (g: G, x: number, y: number, s: number, L: number, scr2: (g2: G, w: number, h: number) => void, shake = 0, t = 0) => {
  g.save(); g.translate(x + Math.sin(t * 60) * 6 * shake, y); g.rotate(Math.sin(t * 47) * 0.03 * shake);
  D.phone(g, 0, 0, 170 * s, 330 * s, L, scr2); g.restore();
};
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 500) => { g.font = `${w} ${size}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
/** a battery; level 0..1 */
const battery = (g: G, x: number, y: number, w: number, h: number, level: number, L: number, glow = 0.5) => {
  g.save(); g.translate(x, y);
  D.rrect(g, -w / 2, -h, w, h, 18); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 5; g.stroke();
  D.rrect(g, -w * 0.18, -h - 22, w * 0.36, 26, 8); g.fillStyle = D.col(D.K.line, L, 0.8); g.fill();
  const lv = clamp(level), ih = (h - 24) * lv;
  if (ih > 1) {
    D.rrect(g, -w / 2 + 12, -12 - ih, w - 24, ih, 10);
    const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, D.col(D.K.glow, L)); gr.addColorStop(1, D.col(D.K.b3, L));
    g.fillStyle = gr; g.fill();
    if (glow > 0.01) V.lighter(g, () => D.glowDot(g, 0, -12 - ih / 2, w * 0.9, 0.25 * glow * L, BLUE));
  }
  g.restore();
};
/** a clock face; h = hours on a 12-hour dial (float) */
const clockFace = (g: G, x: number, y: number, r: number, h: number, L: number, glow = 0) => {
  g.save(); g.translate(x, y);
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, 0, 0, r * 1.8, 0.25 * glow * L, BLUE));
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.85); g.lineWidth = r * 0.06; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(Math.sin(a) * r * 0.78, -Math.cos(a) * r * 0.78); g.lineTo(Math.sin(a) * r * 0.9, -Math.cos(a) * r * 0.9); g.strokeStyle = D.col(D.K.line, L, 0.7); g.lineWidth = r * (i % 3 ? 0.025 : 0.05); g.stroke(); }
  const ah = (h / 12) * Math.PI * 2, am = (h % 1) * Math.PI * 2;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ah) * r * 0.5, -Math.cos(ah) * r * 0.5); g.strokeStyle = D.col(D.K.card, L); g.lineWidth = r * 0.07; g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(am) * r * 0.74, -Math.cos(am) * r * 0.74); g.strokeStyle = D.K.glow; g.lineWidth = r * 0.04; g.stroke();
  g.lineCap = 'butt';
  g.beginPath(); g.arc(0, 0, r * 0.06, 0, Math.PI * 2); g.fillStyle = D.K.card; g.fill();
  g.restore();
};
/** a crescent moon */
const moon = (g: G, x: number, y: number, r: number, a: number) => {
  if (a <= 0.003) return;
  V.lighter(g, () => D.glowDot(g, x, y, r * 3, 0.22 * a, '170,200,255'));
  g.save(); g.globalAlpha *= a; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = D.K.card; g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, Math.PI * 2); g.fill(); g.restore();
};
/** a phone screen: a scrolling feed */
const feed = (u: number) => (g2: G, w: number, h: number) => {
  g2.fillStyle = 'rgba(23,29,41,1)'; g2.fillRect(0, 0, w, h);
  for (let i = -1; i < 7; i++) { const y = ((i * 0.18 - u) % 1.26 + 1.26) % 1.26 * h - 0.1 * h; D.rrect(g2, w * 0.08, y, w * 0.84, h * 0.13, 10); g2.fillStyle = i % 3 === 0 ? 'rgba(57,125,255,0.5)' : 'rgba(74,86,112,0.8)'; g2.fill(); }
};
const alarmsScreen = (times: string[], lit: number[]) => (g2: G, w: number, h: number) => {
  g2.fillStyle = 'rgba(11,14,20,1)'; g2.fillRect(0, 0, w, h);
  times.forEach((tm, i) => {
    const y = h * (0.22 + i * 0.24);
    txt(g2, tm, w * 0.42, y, h * 0.1, lit[i] > 0.5 ? D.K.card : D.K.mid, 300);
    D.rrect(g2, w * 0.7, y - h * 0.035, w * 0.18, h * 0.07, h * 0.035); g2.fillStyle = lit[i] > 0.5 ? D.K.b3 : 'rgba(74,86,112,0.9)'; g2.fill();
    g2.beginPath(); g2.arc(lit[i] > 0.5 ? w * 0.84 : w * 0.74, y, h * 0.028, 0, Math.PI * 2); g2.fillStyle = D.K.card; g2.fill();
  });
};

/* ---------------------------------------------------------------- 0: three alarms for 5 a.m.... then scroll until midnight */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), a3 = [0, 1, 2].map((i) => sm(t, T.alarms - 0.5 + i * 0.25, T.alarms - 0.3 + i * 0.25)), scroll = sm(t, T.scroll - 0.5, T.scroll), mid = sm(t, T.midnight - 0.3, T.midnight + 0.4);
  if (P === 'B') { spot(g, c, t, X0, 140, 380, L * (1 - 0.4 * scroll), 11, -1900); K3.pool(g, c, X0, 140, 420, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 600, () => moon(g, X0 + 330, -1120, 60, mid * hz(600)));
  onZ(g, c, P, 140, () => {
    halo(g, X0, -300, 300, (0.2 + 0.4 * scroll) * L, BLUE);
    phoneAt(g, X0, 0, 1.6, L, scroll < 0.5 ? alarmsScreen(['05:00', '05:05', '05:10'], a3) : feed(t * 0.9));
    alpha(g, mid, () => D.pill(g, X0, 80, '00:12', P === 'R' ? 0 : 1, 1.2, 32, true));
  });
};

/* ---------------------------------------------------------------- 1: five o'clock comes. snooze. snooze. snooze. (the alarm rings and gets pushed back, three times) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), sn = [T.snooze1, T.snooze2, T.snooze3], n = sn.filter((a) => t > a).length;
  const ring = Math.max(pulse(t, T.five + 0.3, 0.5), ...sn.map((a) => pulse(t, a - 0.35, 0.25)));
  const tm = ['05:00', '05:09', '05:18', '05:27'][n];
  if (P === 'B') { spot(g, c, t, X1, 140, 420, L, 21, -1900); K3.pool(g, c, X1, 140, 460, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    halo(g, X1, -300, 280, (0.15 + 0.35 * ring) * L, BLUE);
    phoneAt(g, X1, 0, 1.7, L, (g2, w, h) => {
      g2.fillStyle = 'rgba(11,14,20,1)'; g2.fillRect(0, 0, w, h);
      txt(g2, tm, w / 2, h * 0.34, h * 0.17, D.K.card, 300);
      D.rrect(g2, w * 0.16, h * 0.66, w * 0.68, h * 0.12, h * 0.06); g2.fillStyle = `rgba(57,125,255,${0.6 + 0.4 * ring})`; g2.fill();
      txt(g2, 'SNOOZE', w / 2, h * 0.72, h * 0.05, D.K.card, 600);
    }, ring, t);
    sn.forEach((a, i) => { const k = pop(t, a - 0.2); if (k > 0.01) D.pill(g, X1 - 300 + i * 300, -720, 'SNOOZE', k * (1 - 0.5 * sm(t, a + 0.6, a + 1.2)) * (P === 'R' ? 0 : 1), 1.1, 30, false); });
  });
};

/* ---------------------------------------------------------------- 2: you tell yourself you just need more discipline (pushing on an empty battery) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), push = Math.max(0, Math.sin((t - T.discipline) * 7)) * sm(t, T.discipline - 0.3, T.discipline) * (1 - sm(t, LE(2), LE(2) + 0.6));
  const lv = 0.08 + 0.05 * push;
  if (P === 'B') { spot(g, c, t, X2, 140, 420, L, 31, -1900); K3.pool(g, c, X2, 140, 460, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    battery(g, X2, 0, 260, 460, lv, L, 0.3 + push);
    halo(g, X2, -60, 140, 0.3 * (0.5 + 0.5 * Math.sin(t * 6)) * L, BLUE);
  });
};

/* ---------------------------------------------------------------- 3: your morning didn't fail at five. it failed at eleven the night before. (a clock winds back; the moon comes up) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), back = sm(t, T.eleven - 0.8, T.eleven + 0.3), night = sm(t, T.night - 0.5, T.night + 0.5);
  if (P === 'B') { spot(g, c, t, X3, 140, 440, L, 41, -1900); K3.pool(g, c, X3, 140, 480, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 600, () => moon(g, X3 + 300, -1100, 70, night * hz(600)));
  onZ(g, c, P, 140, () => {
    const hrs = mix(5, -1, back);
    clockFace(g, X3, -420, 240, (hrs + 12) % 12, L, 0.4 + 0.6 * pulse(t, T.eleven + 0.2, 0.5));
    box2(g, X3, 0, 30, 180, L);
  });
};
/** the clock's stand (flat, on the same plane) */
const box2 = (g: G, x: number, y: number, w: number, h: number, L: number) => { g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = D.col(D.K.grey, L); g.fillRect(x - 90, y - 14, 180, 14); };

/* ---------------------------------------------------------------- 4: a job, study, something of their own; every late night borrows energy from tomorrow (two batteries; tomorrow's drains into tonight's) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), k3 = [T.job, T.studying, T.own].map((a) => pop(t, a - 0.2)), bat = pop(t, T.late - 0.4), flow = sm(t, T.borrows - 0.1, LE(4) + 0.4);
  if (P === 'B') { spot(g, c, t, X4, 140, 560, L, 51, -1900); K3.pool(g, c, X4, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const icons = [() => M.laptop(g, 0, 0, 0.36, 1, L, BRW, t), () => O.book(g, 0, 0, 0.36, L, 0.5, 0.4), () => O.block(g, 0, -50, 50, L, 0.8)];
    icons.forEach((fn, i) => { if (k3[i] > 0.01) { g.save(); g.translate(X4 - 240 + i * 240, -660); g.scale(k3[i] * (1 - 0.3 * bat), k3[i] * (1 - 0.3 * bat)); g.globalAlpha *= 1 - 0.5 * bat; fn(); g.restore(); } });
    if (bat > 0.01) {
      g.save(); g.globalAlpha *= bat;
      battery(g, X4 - 230, 0, 200, 360, 0.15 + 0.6 * flow, L, 0.6);
      battery(g, X4 + 230, 0, 200, 360, 0.85 - 0.7 * flow, L, 0.4);
      g.restore();
      D.pill(g, X4 - 230, 80, 'TONIGHT', bat * (P === 'R' ? 0 : 1), 1, 26, false);
      D.pill(g, X4 + 230, 80, 'TOMORROW', bat * (P === 'R' ? 0 : 1), 1, 26, true);
    }
  });
  if (P === 'F' && flow > 0.02 && flow < 0.98) for (let i = 0; i < 6; i++) { const u = ((t * 0.8 + i / 6) % 1); const q = bez([X4 + 230, -380, 140], [X4, -620, 140], [X4 - 230, -380, 140], u); spark(g, c, q[0], q[1], q[2], 10, L * Math.sin(Math.PI * u)); }
};

/* ---------------------------------------------------------------- 5: and tomorrow always collects (tomorrow's battery hits empty and flickers) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), dr = sm(t, LS(5) - 0.2, T.collects + 0.4), fl = dr > 0.9 ? 0.6 + 0.4 * Math.sin(t * 31) * Math.sin(t * 13) : 1;
  if (P === 'B') { spot(g, c, t, X5, 140, 400, L * fl, 61, -1900); K3.pool(g, c, X5, 140, 440, 0.45 * L * fl, '170,200,255'); }
  onZ(g, c, P, 140, () => { battery(g, X5, 0, 260, 460, mix(0.15, 0.02, dr), L * fl, 0.4); D.pill(g, X5, 80, 'TOMORROW', P === 'R' ? 0 : 1, 1.1, 28, true); });
};

/* ---------------------------------------------------------------- 6: the hard decision isn't getting up. it's putting the phone down. (the phone goes face down on the nightstand; the room goes quiet) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), dn = sm(t, T.putting - 0.2, T.down + 0.3), off = sm(t, T.down - 0.1, T.down + 0.5);
  if (P === 'B') { spot(g, c, t, X6, 140, 440, L, 71, -1900); K3.pool(g, c, X6, 140, 480, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    O.nightstand(g, X6, 0, 360, 300, L);
    halo(g, X6, -520, 260, 0.4 * (1 - off) * L, BLUE);
    g.save(); g.translate(X6, mix(-620, -300, dn)); g.rotate(-Math.PI / 2 * dn);
    if (dn < 0.6) D.phone(g, 0, 0, 150, 290, L, feed(t * 0.9)); else { D.rrect(g, -75, -290, 150, 290, 26); g.fillStyle = D.col(D.K.dim, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.6); g.lineWidth = 3; g.stroke(); }
    g.restore();
  });
};

/* ---------------------------------------------------------------- 7: same bedtime. phone charging in another room. tomorrow's things laid out tonight. */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), k1 = pop(t, T.bedtime - 0.3), k2 = pop(t, T.charging - 0.3), k3 = pop(t, T.laid - 0.4);
  if (P === 'B') { spot(g, c, t, X7, 140, 620, L, 81, -1900); K3.pool(g, c, X7, 140, 660, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    if (k1 > 0.01) { g.save(); g.translate(X7 - 380, 0); g.scale(k1, k1); clockFace(g, 0, -220, 140, 10.5, L, 0.5); box2(g, 0, 0, 20, 80, L); g.restore(); }
    if (k2 > 0.01) { g.save(); g.translate(X7, 0); g.scale(k2, k2); D.phone(g, 0, 0, 120, 230, L * 0.8, (g2, w, h) => { g2.fillStyle = 'rgba(11,14,20,1)'; g2.fillRect(0, 0, w, h); battery(g2, w / 2, h * 0.7, w * 0.4, h * 0.42, (t * 0.25) % 1, 1, 0.3); }); g.strokeStyle = D.col(D.K.line, L, 0.6); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(60, 30, 160, -10); g.stroke(); g.restore(); }
    if (k3 > 0.01) { g.save(); g.translate(X7 + 380, 0); g.scale(k3, k3); R.notebook(g, -20, 0, 300, L, 1); R.mug(g, 110, -30, 1.1, L, t, 1); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 8: the most productive thing for tomorrow... stop squeezing more out of tonight (the night left alone: the battery fills while the clock runs) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), fill = sm(t, T.stop - 0.3, LE(8) + 0.5), hrs = mix(10.5, 18, sm(t, LS(8), LE(8) + 0.5));
  if (P === 'B') { spot(g, c, t, X8, 140, 560, L, 91, -1900); K3.pool(g, c, X8, 140, 600, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 600, () => moon(g, X8 - 340, -1120, 60, (1 - 0.6 * fill) * hz(600)));
  onZ(g, c, P, 140, () => {
    clockFace(g, X8 - 220, -440, 170, hrs % 12, L, 0.3);
    box2(g, X8 - 220, 0, 24, 270, L);
    battery(g, X8 + 220, 0, 220, 400, mix(0.1, 1, fill), L, 0.5 + 0.5 * fill);
  });
};

/* ---------------------------------------------------------------- 9: master your evenings... and your mornings get a better start (the moon sets, the dawn comes up, the battery is full) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), dawn = sm(t, T.mornings - 0.6, T.start + 0.6), ms = sm(t, T.evenings - 0.3, T.mornings);
  if (P === 'B') { spot(g, c, t, X9, 140, 420, L, 101, -1900); K3.pool(g, c, X9, 140, 460, 0.55 * L, '141,181,255'); }
  onZ(g, c, P, 900, () => {
    moon(g, X9 - 300, mix(-1050, -700, ms), 60, (1 - ms) * hz(900));
    V.lighter(g, () => { D.glowDot(g, X9, -60, 1300, 0.28 * dawn * hz(900), '141,181,255'); D.glowDot(g, X9, -10, 520, 0.4 * dawn * hz(900), '214,228,255'); });
  });
  onZ(g, c, P, 140, () => battery(g, X9, 0, 240, 420, mix(0.6, 1, ms), L, 0.6 + 0.6 * dawn));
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

/* ---------------------------------------------------------------- the far layer: out-of-focus little clocks drifting in the dark */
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
    // far clock faces drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.16) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.strokeStyle = d.blue ? D.K.glow : D.K.line; g.lineWidth = w * 0.04; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -w * 0.2); g.moveTo(0, 0); g.lineTo(w * 0.13, w * 0.05); g.stroke();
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
  {lines: [line(1, [['Snooze.', 'snooze#3']])], accent: ['Snooze.'], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(3, [['It', 'it#2'], ['failed', 'failed']]), line(3, [['at', 'at#2'], ['eleven.', 'eleven']])], accent: ['eleven.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['Putting', 'putting'], ['the', 'the#2']]), line(6, [['phone', 'phone'], ['down.', 'down']])], accent: ['down.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Out', 'out'], ['of', 'of'], ['tonight.', 'tonight']])], accent: ['tonight.'], out: LE(8) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Master', 'master'], ['your', 'your']]), line(9, [['evenings.', 'evenings']])], accent: ['evenings.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9, -330, 140);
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
export const Bedtime: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="bedtime" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
