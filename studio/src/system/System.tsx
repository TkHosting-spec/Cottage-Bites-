/* DESIGN YOUR LIFE LIKE A SYSTEM (@themhos short, Zero-Decision Living). Cryothum-style standard: solid lit objects on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * A laptop opened at eight with four options circling it; the lid closing at half nine, the plan sliding off to "tomorrow";
 * a conveyor that runs the same way every morning; a weekly board (Mon product, Tue content, Wed marketing, Thu store);
 * a switch set and padlocked on Sunday; coins paying into a jar by themselves; a gym bag by the door, a phone into a drawer;
 * a stamp marking sheet after sheet; twelve toggles flicking that become one; one push, and the dominoes run on their own. */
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
export const SYSTEM_SECONDS = AT + SHUT.end;
export const T = {
  open: wd(0, 'open', 0.05), laptop: wd(0, 'laptop', 0.15), eight: wd(0, 'eight', 0.25), twenty: wd(0, 'twenty', 0.55), minutes: wd(0, 'minutes', 0.65), deciding: wd(0, 'deciding', 0.75),
  half: wd(1, 'half', 0.2), decided: wd(1, 'decided', 0.6), tomorrow: wd(1, 'tomorrow', 0.85),
  business: wd(2, 'business', 0.3),
  monday: wd(3, 'monday', 0.4), tuesday: wd(3, 'tuesday', 0.55), wednesday: wd(3, 'wednesday', 0.7), thursday: wd(3, 'thursday', 0.85),
  decision: wd(4, 'decision', 0.5), sunday: wd(4, 'sunday', 0.9),
  payday: wd(5, 'payday', 0.6),
  bag: wd(6, 'bag', 0.1), phone: wd(6, 'phone', 0.4), drawer: wd(6, 'drawer', 0.6),
  solving: wd(7, 'solving', 0.6), twice: wd(7, 'twice', 0.95),
  over: wd(8, 'over', 0.4), system: wd(8, 'system', 0.7), less: wd(8, 'less', 0.85),
  build: wd(9, 'build', 0.55), easy: wd(9, 'easy', 0.95),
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
  if (top) txt(g, top, x, y - h + h * 0.3, h * 0.16, D.col(D.K.card, L), 600);
  if (sub) txt(g, sub, x, y - h + h * 0.62, h * 0.1, lit > 0.5 ? D.col(D.K.card, L) : D.col(D.K.mid, L), 500);
};
/** a conveyor belt on the floor; u = travel */
const belt = (g: G, x: number, w: number, L: number, u: number) => {
  g.fillStyle = D.col(D.K.dim, L); D.rrect(g, x - w / 2, -70, w, 50, 25); g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 14; i++) { const px = x - w / 2 + 25 + (((i / 14) * (w - 50) + u * 60) % (w - 50)); g.fillStyle = D.col(D.K.grey, L); g.fillRect(px, -66, 4, 42); }
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2 + 40, -20, 24, 20); g.fillRect(x + w / 2 - 64, -20, 24, 20);
};
/** a parcel box */
const parcel = (g: G, x: number, y: number, s: number, L: number, lit = 0) => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - 50 * s, 160 * s, 0.25 * lit * L, BLUE));
  D.rrect(g, x - 60 * s, y - 100 * s, 120 * s, 100 * s, 10 * s);
  const gr = g.createLinearGradient(0, y - 100 * s, 0, y); gr.addColorStop(0, D.col(D.K.card, L * 0.85)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.7 * L})`; g.fillRect(x - 8 * s, y - 100 * s, 16 * s, 100 * s);
};
/** a toggle switch (on 0..1) */
const switchT = (g: G, x: number, y: number, s: number, on: number, L: number) => {
  D.rrect(g, x - 70 * s, y - 40 * s, 140 * s, 80 * s, 40 * s); g.fillStyle = on > 0.5 ? `rgba(57,125,255,${0.85 * L})` : D.col(D.K.dim, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.5); g.lineWidth = 3 * s; g.stroke();
  g.beginPath(); g.arc(x + mix(-30, 30, on) * s, y, 30 * s, 0, Math.PI * 2); g.fillStyle = D.col(D.K.card, L); g.fill();
};
/** a padlock; shut 0..1 */
const padlock = (g: G, x: number, y: number, s: number, shut: number, L: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.arc(0, -70 - 30 * (1 - shut), 46, Math.PI, 0); g.lineTo(46, -70 + 30 * (1 - shut) * 0 - 30 * (1 - shut) + 10); g.moveTo(-46, -70 - 30 * (1 - shut)); g.lineTo(-46, -60); g.strokeStyle = D.col(D.K.line, L); g.lineWidth = 16; g.stroke();
  D.rrect(g, -70, -70, 140, 110, 18); const gr = g.createLinearGradient(0, -70, 0, 40); gr.addColorStop(0, D.col(D.K.card, L * 0.9)); gr.addColorStop(1, D.col(D.K.line, L * 0.6)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.arc(0, -22, 12, 0, Math.PI * 2); g.fillStyle = D.col(D.K.dim, L); g.fill();
  g.restore();
};
/** a glass jar (fill 0..1) */
const jar = (g: G, x: number, w: number, h: number, fill: number, L: number) => {
  const f = clamp(fill) * (h - 40);
  if (f > 1) { D.rrect(g, x - w / 2 + 14, -14 - f, w - 28, f, 16); const gr = g.createLinearGradient(0, -f, 0, 0); gr.addColorStop(0, D.col(D.K.glow, L)); gr.addColorStop(1, D.col(D.K.b3, L)); g.fillStyle = gr; g.globalAlpha *= 0.85; g.fill(); g.globalAlpha /= 0.85; }
  D.rrect(g, x - w / 2, -h, w, h, 30); g.strokeStyle = D.col(D.K.line, L, 0.7); g.lineWidth = 5; g.stroke();
  g.fillStyle = D.col(D.K.grey, L); D.rrect(g, x - w / 2 - 10, -h - 34, w + 20, 34, 10); g.fill();
};
/** a door frame (open 0..1) */
const door = (g: G, x: number, w: number, h: number, open: number, L: number) => {
  V.lighter(g, () => D.glowDot(g, x, -h / 2, w * 0.9, 0.25 * open * L, '214,228,255'));
  g.fillStyle = `rgba(214,228,255,${0.18 * open * L})`; g.fillRect(x - w / 2, -h, w, h);
  g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 10; g.strokeRect(x - w / 2, -h, w, h);
  const pw = w * (1 - 0.75 * open); g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2 + 5, -h + 5, pw - 5, h - 5);
  g.beginPath(); g.arc(x - w / 2 + pw - 24, -h * 0.48, 9, 0, Math.PI * 2); g.fillStyle = D.col(D.K.line, L); g.fill();
};
/** a gym bag */
const bag = (g: G, x: number, s: number, L: number) => {
  g.save(); g.translate(x, 0); g.scale(s, s);
  g.beginPath(); g.arc(0, -150, 70, Math.PI, 0); g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 12; g.stroke();
  D.rrect(g, -150, -150, 300, 150, 60); const gr = g.createLinearGradient(0, -150, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.3)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(-150, -90, 300, 14);
  g.restore();
};
/** a drawer unit; open 0..1 */
const drawer = (g: G, x: number, w: number, h: number, open: number, L: number) => {
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(x - w / 2, -h, w, h);
  g.strokeStyle = D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.strokeRect(x - w / 2, -h, w, h);
  const dy = -h * 0.55, dh = h * 0.4, out = open * 120;
  D.rrect(g, x - w / 2 + 16 + out * 0.15, dy - dh / 2 - out * 0.25, w - 32, dh, 8); g.fillStyle = D.col(D.K.grey, L); g.fill();
  g.fillStyle = D.col(D.K.line, L); g.fillRect(x - 40 + out * 0.15, dy - out * 0.25 - 6, 80, 12);
};
/** a rubber stamp; press 0..1 (1 = down) */
const stamp = (g: G, x: number, press: number, L: number) => {
  const y = -330 + 230 * press;
  g.fillStyle = D.col(D.K.line, L * 0.8); D.rrect(g, x - 40, y - 200, 80, 140, 30); g.fill();
  g.fillStyle = D.col(D.K.grey, L); g.fillRect(x - 100, y - 60, 200, 50);
  g.fillStyle = `rgba(57,125,255,${0.9 * L})`; g.fillRect(x - 90, y - 10, 180, 14);
};
/** a domino; ang = tip angle */
const domino = (g: G, x: number, ang: number, L: number, lit = 0) => {
  g.save(); g.translate(x + 30, 0); g.rotate(ang); g.translate(-30, 0);
  D.rrect(g, -30, -220, 60, 220, 10); const gr = g.createLinearGradient(0, -220, 0, 0); gr.addColorStop(0, D.col(lit > 0.5 ? D.K.glow : D.K.card, L * 0.9)); gr.addColorStop(1, D.col(D.K.line, L * 0.55)); g.fillStyle = gr; g.fill();
  g.fillStyle = D.col(D.K.dim, L); g.fillRect(-22, -112, 44, 5);
  g.restore();
};

/* ---------------------------------------------------------------- 0: you open the laptop at 8 p.m.... and spend twenty minutes deciding what to work on (four options shuffle around it) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), lid = sm(t, T.open - 0.3, T.laptop + 0.4), opts = sm(t, T.deciding - 0.8, T.deciding), clk = sm(t, T.twenty - 0.2, T.minutes + 0.6);
  const lab = ['PRODUCT', 'CONTENT', 'EMAILS', 'STORE'];
  if (P === 'B') { spot(g, c, t, X0, 140, 460, L, 11, -1900); K3.pool(g, c, X0, 140, 500, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    M.laptop(g, X0, 0, 1.0, lid, L, BRW, t);
    if (opts > 0.01) for (let i = 0; i < 4; i++) { const a = t * 1.6 + i * Math.PI / 2, x = X0 + Math.cos(a) * 330, y = -720 + Math.sin(a) * 90; g.save(); g.globalAlpha *= opts * (0.55 + 0.45 * (Math.sin(a) + 1) / 2); glass(g, x, y + 70, 220, 140, L, 0, lab[i]); g.restore(); }
    if (P !== 'R') D.pill(g, X0, 80, clk > 0.01 ? `20:${String(Math.round(20 * clk)).padStart(2, '0')}` : '20:00', pop(t, T.eight - 0.3), 1.2, 32, true);
  });
};

/* ---------------------------------------------------------------- 1: then it's half nine. and you've decided. tomorrow. (the lid closes; the plan card slides away) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), shut = sm(t, T.decided - 0.4, T.decided + 0.3), away = sm(t, T.tomorrow - 0.1, T.tomorrow + 1.2);
  if (P === 'B') { spot(g, c, t, X1, 140, 460, L * (1 - 0.3 * shut), 21, -1900); K3.pool(g, c, X1, 140, 500, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    M.laptop(g, X1, 0, 1.0, 1 - shut, L, BRW, t);
    g.save(); g.globalAlpha *= pop(t, T.tomorrow - 0.4) * (1 - away); glass(g, X1 + 120 + away * 600, -560 - away * 120, 300, 170, L, 0.4, 'TOMORROW'); g.restore();
    if (P !== 'R') D.pill(g, X1, 80, '21:30', pop(t, T.half - 0.3), 1.2, 32, true);
  });
};

/* ---------------------------------------------------------------- 2: a business doesn't reinvent its process every morning. so why do you? (a conveyor runs the same way every time) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), on = sm(t, T.business - 0.4, T.business + 0.2), u = t * 1.2;
  if (P === 'B') { spot(g, c, t, X2, 140, 600, L, 31, -1900); K3.pool(g, c, X2, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    belt(g, X2, 1000, L, u * on);
    for (let i = 0; i < 4; i++) { const px = X2 - 520 + (((i * 260) + u * 160 * on) % 1040); const edge = Math.min(1, (px - (X2 - 520)) / 80, (X2 + 520 - px) / 80); g.save(); g.globalAlpha *= clamp(edge) * on; parcel(g, px, -70, 1.1, L, 0.3); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 3: someone building an online store with a set week: Monday product, Tuesday content, Wednesday marketing, Thursday the store */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), days = [T.monday, T.tuesday, T.wednesday, T.thursday], ks = days.map((a) => pop(t, LS(3) - 0.2 + 0.0, 0.5)), lit = days.map((a, i) => sm(t, a - 0.2, a + 0.2) * (1 - (i < 3 ? sm(t, days[i + 1] - 0.2, days[i + 1] + 0.2) * 0.6 : 0)));
  const D4 = ['MON', 'TUE', 'WED', 'THU'], W4 = ['Product', 'Content', 'Marketing', 'Store'];
  if (P === 'B') { spot(g, c, t, X3, 140, 640, L, 41, -1900); K3.pool(g, c, X3, 140, 680, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < 4; i++) { const x = X3 + (i - 1.5) * 250, k = ks[i]; g.save(); g.translate(x, 0); g.scale(k, k); glass(g, 0, -lit[i] * 60, 220, 300, L, lit[i], D4[i], sm(t, days[i] - 0.1, days[i] + 0.3) > 0.01 ? W4[i] : ''); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 4: no debate at 8 p.m. the decision was made on Sunday (a switch set and locked) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), on = sm(t, T.decision - 0.3, T.decision + 0.1), lock = sm(t, T.sunday - 0.4, T.sunday);
  if (P === 'B') { spot(g, c, t, X4, 140, 440, L, 51, -1900); K3.pool(g, c, X4, 140, 480, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    halo(g, X4 - 120, -300, 260, 0.35 * on * L, BLUE);
    g.fillStyle = D.col(D.K.dim, L); D.rrect(g, X4 - 260, -420, 280, 420, 26); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.4); g.lineWidth = 3; g.stroke();
    switchT(g, X4 - 120, -260, 1.4, on, L);
    padlock(g, X4 + 170, 0, 1.3, lock, L);
    if (P !== 'R') D.pill(g, X4 + 170, -330, 'SUN', pop(t, T.sunday - 0.3), 1.1, 30, true);
  });
};

/* ---------------------------------------------------------------- 5: same with money: the savings leave on payday, automatically (coins drop into a jar on their own) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), go = sm(t, T.payday - 0.3, T.payday), fill = sm(t, T.payday, LE(5) + 1.2);
  if (P === 'B') { spot(g, c, t, X5, 140, 420, L, 61, -1900); K3.pool(g, c, X5, 140, 460, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // the pipe that pays in on its own
    g.strokeStyle = D.col(D.K.grey, L); g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(X5 - 520, -820); g.lineTo(X5 - 120, -820); g.quadraticCurveTo(X5, -820, X5, -700); g.stroke(); g.lineCap = 'butt';
    if (go > 0.01) for (let i = 0; i < 4; i++) { const u = ((t - T.payday) * 1.3 + i / 4) % 1; if (t < T.payday + i * 0.19) continue; D.coin(g, X5, mix(-690, -40 - fill * 300, u), 46, 12, L, 0.6 * Math.sin(Math.PI * u)); }
    jar(g, X5, 320, 440, 0.12 + 0.6 * fill, L);
    if (P !== 'R') D.pill(g, X5, 80, 'PAYDAY', pop(t, T.payday - 0.3), 1.1, 30, true);
  });
};

/* ---------------------------------------------------------------- 6: gym bag by the door. phone in a drawer while you work. */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), kb = pop(t, T.bag - 0.3), op = sm(t, T.phone - 0.4, T.phone) * (1 - sm(t, T.drawer + 0.3, T.drawer + 0.8)), dropP = sm(t, T.phone - 0.1, T.drawer + 0.3);
  if (P === 'B') { spot(g, c, t, X6 - 220, 140, 380, L, 71, -1900); spot(g, c, t, X6 + 260, 140, 320, L * 0.8, 72, -1900); K3.pool(g, c, X6, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 300, () => door(g, X6 - 230, 340, 720, 0.6, L * 0.9));
  onZ(g, c, P, 140, () => {
    if (kb > 0.01) { g.save(); g.translate(X6 - 230, 0); g.scale(kb, kb); bag(g, 0, 0.8, L); g.restore(); }
    drawer(g, X6 + 270, 300, 360, op, L);
    if (dropP > 0.01 && dropP < 0.99) { g.save(); g.globalAlpha *= 1 - sm(dropP, 0.8, 1); D.phone(g, X6 + 280, mix(-700, -230, dropP), 90, 170, L, (g2, w, h) => { g2.fillStyle = 'rgba(23,29,41,1)'; g2.fillRect(0, 0, w, h); }); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 7: not automating your whole life; just not solving the same problem twice (solve it once, stamp it every time) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), run = sm(t, T.solving - 0.4, T.solving), k = Math.max(0, (t - T.solving + 0.4) * 1.4), ph = k % 1, press = run > 0 ? Math.max(0, Math.sin(ph * Math.PI * 2 - 0.6)) ** 3 : 0;
  if (P === 'B') { spot(g, c, t, X7, 140, 480, L, 81, -1900); K3.pool(g, c, X7, 140, 520, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // sheets slide under the stamp; each leaves with the same blue mark
    for (let i = -1; i < 4; i++) {
      const sx = X7 - 600 + (i + ph * run) * 300 - Math.floor(k) * 0, x = sx + 300, marked = x > X7 + 20;
      if (x < X7 - 560 || x > X7 + 560) continue;
      D.rrect(g, x - 110, -40, 220, 34, 6); g.fillStyle = D.col(D.K.card, L * 0.75); g.fill();
      if (marked && run > 0.5) { g.fillStyle = `rgba(57,125,255,${0.85 * L})`; g.fillRect(x - 80, -30, 160, 12); }
    }
    stamp(g, X7, press * run, L);
    if (pulse(t, T.twice, 0.4) > 0.05) halo(g, X7, -60, 180, 0.4 * pulse(t, T.twice, 0.4) * L, BLUE);
  });
};

/* ---------------------------------------------------------------- 8: discipline: the right call over and over. a good system asks you less often (many toggles flicking, then one) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), merge = sm(t, T.system - 0.3, T.less + 0.3);
  if (P === 'B') { spot(g, c, t, X8, 140, 560, L, 91, -1900); K3.pool(g, c, X8, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) {
      const i = r * 4 + q, x0 = X8 + (q - 1.5) * 200, y0 = -180 - r * 170, x = mix(x0, X8, merge), y = mix(y0, -350, merge);
      const on = t > T.over ? (Math.sin(t * 5 + i * 1.7) > 0 ? 1 : 0) : 0;
      g.save(); g.globalAlpha *= i === 5 ? 1 : 1 - merge; switchT(g, x, y, 0.9 + (i === 5 ? 0.8 * merge : 0), i === 5 && merge > 0.5 ? 1 : on * (1 - merge), L); g.restore();
    }
    halo(g, X8, -350, 260, 0.4 * merge * L, BLUE);
  });
};

/* ---------------------------------------------------------------- 9: stop relying on perfect decisions... build a life where the good ones come easy (one push, and the dominoes run on their own) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), t0 = T.build - 0.2;
  if (P === 'B') { spot(g, c, t, X9, 140, 560, L, 101, -1900); K3.pool(g, c, X9, 140, 600, 0.5 * L, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < 7; i++) {
      const x = X9 - 480 + i * 140, f = sm(t, t0 + i * 0.22, t0 + i * 0.22 + 0.32), last = i === 6;
      domino(g, x, last ? 0 : f * 1.0, L, last ? sm(t, T.easy - 0.4, T.easy) : f);
    }
    halo(g, X9 + 420, -110, 220, 0.45 * sm(t, T.easy - 0.4, T.easy + 0.6) * L, BLUE);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus little calendar squares drifting in the dark */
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
    // far calendar squares drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    D.rrect(g, -w * 0.28, -w * 0.28, w * 0.56, w * 0.56, w * 0.08); g.strokeStyle = d.blue ? D.K.glow : D.K.line; g.lineWidth = w * 0.035; g.stroke();
    g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fillRect(-w * 0.28, -w * 0.28, w * 0.56, w * 0.12);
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
  {lines: [line(1, [['Tomorrow.', 'tomorrow']])], accent: ['Tomorrow.'], out: LE(1) + 0.15, y: 260, Z: 116},
  {lines: [line(2, [['So', 'so'], ['why', 'why']]), line(2, [['do', 'do'], ['you?', 'you']])], accent: ['you?'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(4, [['Made', 'made'], ['on', 'on']]), line(4, [['Sunday.', 'sunday']])], accent: ['Sunday.'], out: LE(4) + 0.15, y: 240, Z: 108},
  {lines: [line(7, [['The', 'the'], ['same', 'same']]), line(7, [['problem', 'problem'], ['twice.', 'twice']])], accent: ['twice.'], out: LE(7) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Good', 'good'], ['ones', 'ones']]), line(9, [['come', 'come'], ['easy.', 'easy']])], accent: ['easy.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 + 420, -300, 140);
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
export const System: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="system" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
