/* A ROUTINE BUILT FOR YOUR WORST DAYS (@themhos short, Daily Habits & Routines). Cryothum-style standard: solid lit objects on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice.
 * Objects only. An umbrella open in sunshine; four ticks of a perfect morning; rain, a bad night, a late shift and the whole plan
 * dropping into a tray; a week where only the sunny days light up; two hours and fifteen minutes; a timer, a letter that flies, a
 * page that fills; one block that always stays lit with more stacked on good days; a run of days, one short, the line holds; a line
 * that dips and bounces off a lit floor; rain, and a small lamp that stays on. */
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
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the paced voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); const alts = s.split('|'); let n = Number(nth || 1); const i = W[l].findIndex((w) => alts.includes(norm(w[0])) && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(9) + 0.95;
export const WORSTDAYS_SECONDS = AT + SHUT.end;
export const T = {
  great: wd(0, 'great', 0.3), days: wd(0, 'days', 0.6), need: wd(0, 'need', 0.85),
  six: wd(1, 'six', 0.2), gym: wd(1, 'gym', 0.35), read: wd(1, 'read', 0.5), project: wd(1, 'two', 0.7),
  night: wd(2, 'night', 0.15), shift: wd(2, 'shift', 0.35), mood: wd(2, 'mood', 0.55), bin: wd(2, 'bin', 0.95),
  built: wd(3, 'built', 0.5), good: wd(3, 'good', 0.9),
  business: wd(4, 'business', 0.3), good2: wd(4, 'good', 0.55), two: wd(4, 'two', 0.65), bad2: wd(4, 'bad', 0.8), fifteen: wd(4, 'fifteen', 0.9),
  failure: wd(5, 'failure', 0.4), email: wd(5, 'email', 0.6), sent: wd(5, 'sent', 0.7), written: wd(5, 'written', 0.95),
  minimum: wd(6, 'minimum', 0.25), worst: wd(6, 'worst', 0.6), more: wd(6, 'more', 0.85),
  every: wd(7, 'every', 0.35), bad3: wd(7, 'bad', 0.7), undo: wd(7, 'undo', 0.9),
  stops: wd(8, 'stops', 0.6), worst2: wd(8, 'worst', 0.75), normal: wd(8, 'normal', 0.95),
  follow: wd(9, 'follow', 0.35), even: wd(9, 'even', 0.6), plan: wd(9, 'plan', 0.95),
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

/* ---------------------------------------------------------------- shared: an umbrella (open 0..1), drawn on a world plane */
const umbrella = (g: G, x: number, y: number, s: number, open: number, L: number, wet = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const o = clamp(open), w = mix(26, 230, o), h = mix(300, 120, o), top = -560;
  g.lineCap = 'round';
  g.strokeStyle = D.col(D.K.line, L * 0.9); g.lineWidth = 9;
  g.beginPath(); g.moveTo(0, top); g.lineTo(0, -40); g.stroke();
  g.beginPath(); g.arc(-26, -40, 26, 0, Math.PI); g.stroke();
  g.beginPath(); g.moveTo(0, top - 30);
  for (let i = 0; i <= 4; i++) { const xx = -w + (2 * w * i) / 4; g.quadraticCurveTo(xx - w / 4, top + h * 0.25, xx, top + h * (i % 1 === 0 ? 0.55 : 0.5)); }
  g.lineTo(w, top + h * 0.55);
  g.quadraticCurveTo(w * 0.6, top - h * 0.5, 0, top - 30 - h * 0.25 * o);
  g.quadraticCurveTo(-w * 0.6, top - h * 0.5, -w, top + h * 0.55);
  g.closePath();
  const gr = g.createLinearGradient(0, top - h, 0, top + h * 0.6);
  gr.addColorStop(0, D.col(D.K.b3, L * (0.7 + 0.3 * o), 0.95)); gr.addColorStop(1, D.col(D.K.deep, L));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = D.col(D.K.glow, L * 0.8); g.lineWidth = 3; g.stroke();
  if (wet > 0.01) for (let i = 0; i < 5; i++) D.glowDot(g, -w + (2 * w * (i + 0.5)) / 5, top + h * 0.6 + 10, 10, 0.3 * wet, '141,181,255');
  g.lineCap = 'butt';
  g.restore();
};
/** a soft, high "sun" glow for good weather */
const sunGlow = (g: G, x: number, y: number, a: number) => { if (a <= 0.003) return; halo(g, x, y, 520, 0.22 * a, '141,181,255'); halo(g, x, y, 160, 0.35 * a, '214,228,255'); };
/** a small tick that writes itself */
const tick = (g: G, x: number, y: number, s: number, k: number, L: number) => {
  if (k <= 0.003) return;
  V.lighter(g, () => {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(-20, 0); g.lineTo(-6, 14); g.lineTo(22, -18);
    g.setLineDash([80]); g.lineDashOffset = 80 * (1 - clamp(k));
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = `rgba(57,125,255,${0.5 * L})`; g.lineWidth = 14; g.stroke();
    g.strokeStyle = `rgba(214,228,255,${0.95 * L})`; g.lineWidth = 5; g.stroke();
    g.setLineDash([]); g.lineCap = 'butt';
    g.restore();
  });
};
const BRW = {tabs: [0], active: 0, content: 1, cursor: 0};
/** a soft rain cloud: overlapping soft glows, so there are no hard seams */
const softCloud = (g: G, x: number, y: number, s: number, a: number, L: number) => {
  if (a <= 0.003) return;
  [[-90, 10, 60], [-40, -24, 76], [30, -34, 84], [92, -4, 64], [40, 22, 64], [-30, 24, 60]].forEach(([px, py, r]) => D.glowDot(g, x + px * s, y + py * s, r * s * 1.7, 0.42 * a * L, '96,110,140'));
  D.glowDot(g, x + 20 * s, y - 30 * s, 90 * s, 0.16 * a * L, '170,190,225');
};
/** rain streaks only (no outlined cloud) */
const drops = (g: G, x: number, y0: number, y1: number, w: number, a: number, t: number) => {
  if (a <= 0.003) return;
  g.save(); g.strokeStyle = 'rgba(170,195,235,1)'; g.lineWidth = 2.4; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const u = (hsh(i * 2.3) + t * (1.5 + 0.5 * hsh(i))) % 1, xx = x - w * 0.42 + hsh(i * 7.7) * w * 0.84, yy = mix(y0, y1 - 30, u);
    g.globalAlpha = a * 0.8 * Math.min(1, Math.sin(Math.PI * u) * 2.2);
    g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 7, yy + 30); g.stroke();
  }
  g.restore();
};
/** an open waste bin: the whole plan drops into it */
const wasteBin = (g: G, x: number, y: number, w: number, L: number, inside: () => void) => {
  const h = w * 0.62;
  g.save(); g.translate(x, y);
  g.fillStyle = D.col(D.K.navy, L * 1.3); g.beginPath(); g.ellipse(0, -h, w / 2, w * 0.09, 0, 0, Math.PI * 2); g.fill();
  g.restore();
  g.save(); g.beginPath(); g.rect(x - w, y - h - 2000, w * 2, 2000); g.clip(); inside(); g.restore();
  g.save(); g.translate(x, y);
  g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(w / 2, -h); g.lineTo(w * 0.4, 0); g.lineTo(-w * 0.4, 0); g.closePath();
  const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, D.col(D.K.dim, L)); gr.addColorStop(0.35, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.deep, L));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * w * 0.11, -h + 16); g.lineTo(i * w * 0.088, -14); g.stroke(); }
  g.beginPath(); g.ellipse(0, -h, w / 2, w * 0.09, 0, 0, Math.PI); g.strokeStyle = D.col(D.K.card, L, 0.7); g.lineWidth = 4; g.stroke();
  g.restore();
};

/* ---------------------------------------------------------------- 0: your routine works great... on the days you don't really need it (an umbrella, open in sunshine) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), op = sm(t, 0.3, T.great + 0.2), sun = sm(t, T.days - 0.4, T.days + 0.4), dry = pulse(t, T.need + 0.2, 0.5);
  if (P === 'B') { spot(g, c, t, X0, 140, 380, L, 11, -1900); K3.pool(g, c, X0, 140, 420, 0.55 * L, '170,200,255'); K3.cast(g, c, X0, 150, 360, 160, 0.5 * L * op); }
  onZ(g, c, P, 700, () => sunGlow(g, X0 + 260, -1250, sun * L * hz(700)));
  onZ(g, c, P, 140, () => {
    halo(g, X0, -620, 420, (0.18 + 0.15 * dry) * L);
    umbrella(g, X0, 0, 1.05, op, L);
    R.mug(g, X0 + 300, 0, 1.6, L, t, 1);
  });
};

/* ---------------------------------------------------------------- 1: up at six. gym. read. two hours on the side project (four things tick, one by one) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7);
  const at4 = [T.six, T.gym, T.read, T.project];
  const xs = [-420, -140, 140, 430];
  if (P === 'B') { spot(g, c, t, X1, 140, 560, L, 21, -1900); K3.pool(g, c, X1, 140, 620, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 700, () => sunGlow(g, X1 + 200, -1250, L * hz(700)));
  onZ(g, c, P, 140, () => {
    const k = at4.map((a) => pop(t, a - 0.25));
    if (k[0] > 0.01) { g.save(); g.translate(X1 + xs[0], 0); g.scale(k[0], k[0]); E.alarm(g, 0, 0, 0.8, '06:00', L, pulse(t, T.six + 0.2, 0.4), 0, t); g.restore(); }
    if (k[1] > 0.01) { g.save(); g.translate(X1 + xs[1], 0); g.scale(k[1], k[1]); E.dumbbell(g, 0, -10 - 60 * pulse(t, T.gym + 0.3, 0.3), 0.6, L, 0.4); g.restore(); }
    if (k[2] > 0.01) { g.save(); g.translate(X1 + xs[2], 0); g.scale(k[2], k[2]); O.book(g, 0, 0, 0.55, L, 0.6, sm(t, T.read, T.read + 0.6)); g.restore(); }
    if (k[3] > 0.01) { g.save(); g.translate(X1 + xs[3], 0); g.scale(k[3], k[3]); M.laptop(g, 0, 0, 0.55, 1, L, BRW, t); g.restore(); }
    at4.forEach((a, i) => tick(g, X1 + xs[i], -400, 1.3, sm(t, a + 0.15, a + 0.5), L));
  });
};

/* ---------------------------------------------------------------- 2: one bad night. a long shift. a bad mood. and the whole plan goes in the bin (rain; it all drops into a tray) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), cl = sm(t, T.night - 0.5, T.night + 0.6), shift = sm(t, T.shift - 0.3, T.shift + 0.4), mood = sm(t, T.mood - 0.3, T.mood + 0.5), bin = clamp((t - T.bin + 0.6) / 0.9);
  if (P === 'B') { spot(g, c, t, X2, 140, 560, L * (1 - 0.45 * mood), 31, -1900); K3.pool(g, c, X2, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    softCloud(g, X2 - 40 + (1 - cl) * 400, -880, 1.0 + 0.3 * mood, cl, L);
    drops(g, X2 - 40, -800, -40, 520, cl * (0.4 + 0.6 * mood), t);
    alpha(g, sm(t, T.night - 0.3, T.night + 0.3) * (1 - sm(t, T.bin - 0.6, T.bin)), () => O.bed(g, X2 - 300, 0, 520, L * 0.6, 0.6));
    alpha(g, shift * (1 - sm(t, T.bin - 0.6, T.bin)), () => E.alarm(g, X2 + 260, 0, 0.7, '23:40', L * 0.8, 0, 0, t));
    // the routine's four things fall into the tray
    wasteBin(g, X2 + 60, 0, 300, L, () => {
      ['a', 'd', 'b', 'l'].forEach((kind, i) => {
        const u = clamp(bin * 1.4 - i * 0.15); if (u <= 0) return;
        const x = X2 + 60 - 90 + i * 60, y = mix(-900, -80, u * u);
        g.save(); g.translate(x, y); g.rotate(u * (i % 2 ? 0.6 : -0.5));
        if (kind === 'a') E.alarm(g, 0, 0, 0.35, '06:00', L * 0.7, 0, 0, t);
        else if (kind === 'd') E.dumbbell(g, 0, 0, 0.3, L * 0.7, 0);
        else if (kind === 'b') O.book(g, 0, 0, 0.28, L * 0.7, 0, 0);
        else M.laptop(g, 0, 0, 0.28, 0.5, L * 0.7, BRW, t);
        g.restore();
      });
    });
  });
};

/* ---------------------------------------------------------------- 3: most routines are built for the you that only turns up on good days (a week where only the sunny days are lit) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), wk = sm(t, LS(3) - 0.2, T.built + 0.6), good = sm(t, T.good - 0.3, T.good + 0.5);
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], sunny = [1, 0, 0, 1, 0, 0, 0];
  if (P === 'B') { spot(g, c, t, X3, 140, 620, L, 41, -1900); K3.pool(g, c, X3, 140, 680, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    DAYS.forEach((d, i) => {
      const k = clamp(wk * 7 - i); if (k <= 0.01) return;
      const x = X3 - 3 * 150 + i * 150;
      g.save(); g.translate(x, (1 - k) * -40); g.globalAlpha = k;
      E.dayBlock(g, 0, 0, 1.15, d, L, sunny[i] * good, sunny[i] ? 0 : good * 0.8, t);
      g.restore();
      if (sunny[i]) sunGlow(g, x, -420, good * 0.5 * L);
    });
  });
};

/* ---------------------------------------------------------------- 4: good day, two hours. bad day, fifteen minutes (a big ring and a small one) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), lp = pop(t, T.business - 0.3), two = sm(t, T.two - 0.2, T.two + 1.0), fif = sm(t, T.fifteen - 0.2, T.fifteen + 0.8);
  if (P === 'B') { spot(g, c, t, X4, 140, 560, L, 51, -1900); K3.pool(g, c, X4, 140, 620, 0.5 * L, '170,200,255'); K3.cast(g, c, X4, 150, 300, 140, 0.4 * L * lp); }
  onZ(g, c, P, 140, () => {
    if (lp > 0.01) { g.save(); g.translate(X4, 0); g.scale(lp, lp); M.laptop(g, 0, 0, 0.8, 1, L, BRW, t); g.restore(); }
    alpha(g, sm(t, T.good2 - 0.3, T.good2 + 0.2), () => M.stopwatch(g, X4 - 300, -620, 120, L, two, '2h', 0.5 * two));
    alpha(g, sm(t, T.bad2 - 0.3, T.bad2 + 0.2), () => M.stopwatch(g, X4 + 320, -560, 70, L, fif * 0.125, '15m', 0.3 * fif));
  });
};

/* ---------------------------------------------------------------- 5: fifteen minutes aren't a failure. one email sent. one page written (the timer runs; a letter flies; a page fills) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), run = sm(t, LS(5), LE(5) + 0.6), sent = sm(t, T.sent - 0.2, T.sent + 0.9), wr = sm(t, T.written - 0.6, T.written + 0.6);
  if (P === 'B') { spot(g, c, t, X5, 140, 560, L, 61, -1900); K3.pool(g, c, X5, 140, 620, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    M.timer(g, X5 - 330, 0, 110, L, 1 - run, pulse(t, T.failure + 0.2, 0.4));
    const ex = mix(X5 - 40, X5 + 220, sent), ey = mix(-520, -1200, sent * sent);
    alpha(g, sm(t, T.email - 0.4, T.email) * (1 - sm(t, T.sent + 0.6, T.sent + 0.9)), () => M.envelope(g, ex, ey, 170, L, sent > 0.3 ? 1 : 0));
    if (sent > 0.1) ribbon(g, c, [[X5 - 40, -520, 140], [X5 + 80, -800, 140], [ex, ey, 140]], 0.5 * (1 - sm(t, T.sent + 0.5, T.sent + 1)));
    onZ(g, c, P, 140, () => R.notebook(g, X5 + 260, 0, 380, L, wr));
    tick(g, X5 + 260, -360, 1.2, sm(t, T.written + 0.3, T.written + 0.7), L);
  });
};

/* ---------------------------------------------------------------- 6: a minimum version. small enough for your worst day, with room to do more on a good one (one block that always stays lit; more on good days) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), mn = pop(t, LS(6) - 0.1), wd0 = sm(t, T.worst - 0.3, T.worst + 0.4), more = clamp((t - T.more + 0.2) / 1.0);
  if (P === 'B') { spot(g, c, t, X6, 140, 420, L, 71, -1900); K3.pool(g, c, X6, 140, 460, 0.55 * L, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    const rr = wd0 * (1 - sm(t, T.more - 0.4, T.more + 0.4));
    softCloud(g, X6, -880, 0.7, rr, L);
    drops(g, X6, -820, -160, 360, rr * 0.8, t);
    halo(g, X6, -100, 260, 0.35 * mn * L, '141,181,255');
  });
  const H = 130;
  if (mn > 0.01) box(g, c, P, X6 - 130, X6 + 130, -H * mn, 0, 60, 220, L, {glow: 0.8});
  for (let i = 0; i < 3; i++) {
    const k = clamp(more * 3 - i); if (k <= 0.01) continue;
    const y0 = -H - i * H, yy = mix(-1200, y0, k * k);
    box(g, c, P, X6 - 130, X6 + 130, yy - H + 6, yy, 60, 220, L * 0.85, {glow: 0.15});
  }
  onZ(g, c, P, 60, () => D.pill(g, X6, 80, 'MINIMUM', mn * (P === 'R' ? 0 : 1), 1, 30, true));
};

/* ---------------------------------------------------------------- 7: consistency isn't your best every day; one bad day doesn't undo everything (a run of days, one short, the line holds) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), grow0 = sm(t, LS(7) - 0.3, T.every + 0.6), bad = sm(t, T.bad3 - 0.3, T.bad3 + 0.4), hold = sm(t, T.undo - 0.2, T.undo + 0.8);
  const hs = [300, 420, 260, 80, 340, 460, 380];
  if (P === 'B') { spot(g, c, t, X7, 140, 640, L, 81, -1900); K3.pool(g, c, X7, 140, 700, 0.45 * L, '170,200,255'); }
  const tops: number[][] = [];
  hs.forEach((h0, i) => {
    const k = clamp(grow0 * 7 - i); const x = X7 - 3 * 160 + i * 160;
    const h = i === 3 ? mix(h0 * 2.5, h0, bad) : h0;
    if (k > 0.01) box(g, c, P, x - 55, x + 55, -h * k, 0, 100, 200, L * (i === 3 ? 0.8 : 0.9), {glow: i === 3 ? 0.5 * bad : 0.1});
    tops.push([x, -h * k - 30, 100]);
  });
  if (P === 'F' && hold > 0.01) ribbon(g, c, tops.slice(0, Math.max(2, Math.round(1 + hold * 6))), hold * L);
};

/* ---------------------------------------------------------------- 8: the strongest routine stops your worst days becoming normal (a line that dips and bounces off a lit floor) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), draw = sm(t, LS(8) - 0.6, LS(8) + 0.55 * (LE(8) - LS(8))), rail = sm(t, T.stops - 0.4, T.stops + 0.4), worst = pulse(t, T.worst2 + 0.2, 0.5);
  const FY = -260;
  if (P === 'B') { spot(g, c, t, X8, 140, 640, L, 91, -1900); K3.pool(g, c, X8, 140, 700, 0.45 * L, '170,200,255'); }
  // the floor that catches the line
  if (rail > 0.01) box(g, c, P, X8 - 560, X8 - 560 + 1120 * rail, FY, FY + 18, 120, 150, L, {glow: 0.9 * (0.6 + 0.4 * worst)});
  if (P === 'F') {
    const N = 40, pts: number[][] = [];
    for (let i = 0; i <= N * draw; i++) {
      const u = i / N, x = X8 - 560 + 1120 * u;
      let y = -700 + Math.sin(u * 9) * 230 - u * 160 + Math.sin(u * 23) * 50;
      if (rail > 0.5) y = Math.min(y, FY - 20 - 20 * Math.abs(Math.sin(u * 9))); else y = Math.min(y, -40);
      pts.push([x, y, 130]);
    }
    ribbon(g, c, pts, L);
    if (pts.length > 1) spark(g, c, pts[pts.length - 1][0], pts[pts.length - 1][1], 130, 16, L);
  }
};

/* ---------------------------------------------------------------- 9: build a routine you can follow... even when life doesn't go to plan (rain falls; the small lamp stays on) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), rn = sm(t, T.even - 0.6, T.even + 0.2) * (1 - sm(t, T.plan + 0.3, AT)), lit = sm(t, T.follow - 0.4, T.follow + 0.4);
  if (P === 'B') { spot(g, c, t, X9, 140, 420, L * (0.5 + 0.5 * lit), 101, -1900); K3.pool(g, c, X9, 140, 460, 0.55 * L * (0.5 + 0.5 * lit), '141,181,255'); }
  onZ(g, c, P, 140, () => {
    softCloud(g, X9 + 60, -820, 0.9, rn, L);
    drops(g, X9 + 60, -760, -20, 420, rn * 0.9, t);
    halo(g, X9 - 120, -380, 360, 0.3 * lit * L, '214,228,255');
    R.lamp(g, X9 - 120, 0, 2.2, L, lit);
    R.mug(g, X9 + 230, 0, 1.4, L, t, lit);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus checkboxes drifting in the dark */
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
    // far checkboxes drifting in the dark (a few ticked, in blue)
    g.globalAlpha = (d.blue ? 0.3 : 0.18) * fa;
    D.rrect(g, -w * 0.3, -w * 0.3, w * 0.6, w * 0.6, w * 0.1); g.strokeStyle = d.blue ? D.K.glow : D.K.line; g.lineWidth = w * 0.05; g.stroke();
    if (d.blue) { g.beginPath(); g.moveTo(-w * 0.15, 0); g.lineTo(-w * 0.04, w * 0.11); g.lineTo(w * 0.17, -w * 0.14); g.strokeStyle = D.K.glow; g.lineWidth = w * 0.06; g.lineCap = 'round'; g.stroke(); g.lineCap = 'butt'; }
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
  {lines: [line(0, [['Works', 'works'], ['great.', 'great']])], accent: ['great.'], out: LE(0) + 0.15, y: 260, Z: 116},
  {lines: [line(2, [['In', 'in'], ['the', 'the#2'], ['bin.', 'bin']])], accent: ['bin.'], out: LE(2) + 0.15, y: 260, Z: 116},
  {lines: [line(5, [['Not', "aren't"], ['a', 'a'], ['failure.', 'failure']])], accent: ['failure.'], out: LE(5) + 0.15, y: 260, Z: 116},
  {lines: [line(6, [['A', 'a'], ['minimum', 'minimum']]), line(6, [['version.', 'version']])], accent: ['minimum'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Even', 'even'], ['when', 'when'], ['life', 'life']]), line(9, [["doesn't", "doesn't"], ['go', 'go'], ['to', 'to'], ['plan.', 'plan']])], accent: ['plan.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 + 60, -660, 140);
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
export const WorstDays: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="worstdays" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
