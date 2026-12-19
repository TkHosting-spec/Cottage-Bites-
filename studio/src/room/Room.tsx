/* WALK INTO THE ROOM DIFFERENTLY (@themhos short, Confidence Accelerator). Cryothum-style standard: solid lit objects on one glossy
 * stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects
 * only. A door opens and the chair shrinks back on "apologise"; three nervous speech bubbles; two identical seats at one table with
 * equal skill bars; one seat lit with an idea, a question and a gift of light; papers piling up while the other seat drifts back;
 * two equal blocks on different steps; a scale balancing what you bring and what you're still learning; a laptop, a phone and a
 * new door; a row of seats levelling out; the door wide open and the seat waiting, lit. */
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
export const ROOM_SECONDS = AT + SHUT.end;
export const T = {
  walk: wd(0, 'walk', 0.1), apologise: wd(0, 'apologise', 0.75),
  sorry: wd(1, 'sorry', 0.05), stupid: wd(1, 'this', 0.4), wrong: wd(1, "i'm", 0.8),
  two: wd(2, 'two', 0.45), same: wd(2, 'same', 0.6), table: wd(2, 'table', 0.9),
  says: wd(3, 'says', 0.1), asks: wd(3, 'asks', 0.45), bring: wd(3, 'bring', 0.9),
  whole: wd(4, 'whole', 0.35), proving: wd(4, 'proving', 0.6), chair: wd(4, 'chair', 0.95),
  different: wd(5, 'different', 0.55), starting: wd(5, 'starting', 0.75),
  knowing: wd(6, 'knowing', 0.55), learning: wd(6, 'learning', 0.95),
  pitch: wd(7, 'pitch', 0.1), client: wd(7, 'client', 0.35), call: wd(7, 'call', 0.45), first: wd(7, 'first', 0.65), new: wd(7, 'new', 0.95),
  better: wd(8, 'better', 0.3), stop: wd(8, 'stop', 0.6), assuming: wd(8, 'assuming', 0.7),
  walking: wd(9, 'walking', 0.2), rooms: wd(9, 'rooms', 0.35), there: wd(9, 'there', 0.95),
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
/** a door in a frame; open 0..1 swings the leaf and lets the light out */
const door = (g: G, x: number, y: number, w: number, h: number, open: number, L: number) => {
  const o = clamp(open);
  g.save(); g.translate(x, y);
  // the light beyond
  if (o > 0.01) {
    const gr = g.createLinearGradient(0, -h, 0, 0); gr.addColorStop(0, `rgba(214,228,255,${0.55 * o * L})`); gr.addColorStop(1, `rgba(141,181,255,${0.85 * o * L})`);
    g.fillStyle = gr; g.fillRect(-w / 2, -h, w, h);
    V.lighter(g, () => D.glowDot(g, 0, -h * 0.45, h * 0.9, 0.3 * o * L, '170,200,255'));
  } else { g.fillStyle = D.col(D.K.navy, L * 1.2); g.fillRect(-w / 2, -h, w, h); }
  // the leaf, hinged on the left, foreshortened as it opens
  const lw = w * Math.cos(o * 1.25);
  g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(-w / 2 + lw, -h + o * 26); g.lineTo(-w / 2 + lw, -o * 10); g.lineTo(-w / 2, 0); g.closePath();
  const lg = g.createLinearGradient(-w / 2, 0, -w / 2 + lw, 0); lg.addColorStop(0, D.col(D.K.dim, L)); lg.addColorStop(1, D.col(D.K.grey, L * (1 - 0.4 * o)));
  g.fillStyle = lg; g.fill();
  g.fillStyle = D.col(D.K.line, L, 0.8); g.beginPath(); g.arc(-w / 2 + lw * 0.86, -h * 0.48, 7, 0, Math.PI * 2); g.fill();
  // frame
  g.strokeStyle = D.col(D.K.line, L, 0.75); g.lineWidth = 10; g.strokeRect(-w / 2 - 5, -h - 5, w + 10, h + 5);
  g.restore();
};
/** a speech bubble with a quote in it (the inner voice, read back) */
const bubble = (g: G, x: number, y: number, text: string, a: number, s: number) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.font = '500 34px InterTightR'; const w = g.measureText(text).width + 64, h = 70;
  D.rrect(g, -w / 2, -h, w, h, 30); g.fillStyle = 'rgba(23,29,41,0.92)'; g.fill();
  g.strokeStyle = 'rgba(141,181,255,0.65)'; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.moveTo(-18, -2); g.lineTo(0, 22); g.lineTo(10, -2); g.closePath(); g.fillStyle = 'rgba(23,29,41,0.92)'; g.fill();
  g.fillStyle = D.K.card; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, -h / 2 + 2);
  g.restore();
};
/** a growing stack of loose papers */
const papers = (g: G, x: number, y: number, n: number, w: number, L: number) => {
  const N = Math.floor(n), fr = n - N;
  for (let k = 0; k <= N; k++) {
    const a = k === N ? fr : 1; if (a <= 0.01) continue;
    const jx = (hsh(k * 3.1) - 0.5) * 30, rot = (hsh(k * 5.3) - 0.5) * 0.08, yy = y - k * 9 - (k === N ? (1 - a) * 60 : 0);
    g.save(); g.globalAlpha *= a; g.translate(x + jx, yy); g.rotate(rot);
    g.fillStyle = D.col(D.K.card, L * (0.75 + 0.25 * hsh(k))); g.fillRect(-w / 2, -8, w, 8);
    g.fillStyle = D.col(D.K.line, L * 0.6); g.fillRect(-w / 2, -1.5, w, 1.5);
    g.restore();
  }
};
const chair = (g: G, x: number, y: number, s: number, L: number, rim = 0) => D.seat(g, x, y, s, L, rim);
/** a table top on two legs, in true perspective */
const table = (g: G, c: Cam, P: Pass, x: number, w: number, L: number) => {
  box(g, c, P, x - w / 2 + 30, x - w / 2 + 52, -150, 0, 150, 172, L * 0.8);
  box(g, c, P, x + w / 2 - 52, x + w / 2 - 30, -150, 0, 150, 172, L * 0.8);
  box(g, c, P, x - w / 2, x + w / 2, -172, -150, 110, 230, L, {glow: 0.12});
};
const glyph = (g: G, x: number, y: number, ch: string, size: number, a: number) => {
  if (a <= 0.003) return;
  halo(g, x, y - size * 0.35, size * 1.2, 0.35 * a, '141,181,255');
  g.save(); g.globalAlpha *= a; g.font = `600 ${size}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = D.K.glow; g.fillText(ch, x, y); g.restore();
};

/* ---------------------------------------------------------------- 0: you walk into the interview... and apologise for being there (a door opens; the chair shrinks back) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), op = sm(t, T.walk - 0.3, T.walk + 0.8), sorry = sm(t, T.apologise - 0.1, T.apologise + 0.8);
  if (P === 'B') { spot(g, c, t, X0, 140, 420, L, 11, -1900); K3.pool(g, c, X0 + 120, 140, 460, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 420, () => door(g, X0 - 230, 0, 330, 620, op, L * hz(420)));
  onZ(g, c, P, 140, () => {
    const s = mix(3.4, 2.6, sorry), x = X0 + 200 + 60 * sorry;
    halo(g, x, -140, 260, 0.2 * L * (1 - 0.6 * sorry));
    chair(g, x, 0, s, L * (1 - 0.35 * sorry), 0.4 * (1 - sorry));
  });
};

/* ---------------------------------------------------------------- 1: "sorry, quick question." "this might be stupid, but..." "i'm probably wrong." (three bubbles; the chair sinks a little with each) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7);
  const at3 = [T.sorry, T.stupid, T.wrong], k = at3.map((a) => pop(t, a - 0.3));
  const shrink = k.reduce((s2, v) => s2 + v, 0) / 3;
  if (P === 'B') { spot(g, c, t, X1, 140, 460, L, 21, -1900); K3.pool(g, c, X1, 140, 480, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    chair(g, X1, 0, mix(3.0, 2.0, shrink), L * (1 - 0.3 * shrink), 0.2);
    const Q = ['“Sorry, quick question.”', '“This might be stupid, but…”', '“I’m probably wrong.”'];
    Q.forEach((q, i) => bubble(g, X1 + (i - 1) * 60, -380 - (2 - i) * 150 + 40 * (1 - k[i]), q, k[i] * (1 - 0.25 * (2 - i) * k[Math.min(2, i + 1)]), mix(1.6, 1.3, i / 2) * (0.8 + 0.2 * k[i])));
  });
};

/* ---------------------------------------------------------------- 2: two people with the same skills, at the same table (two identical chairs, two equal bars) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), two = pop(t, LS(2) - 0.2), same = sm(t, T.same - 0.3, T.same + 0.7), tb = sm(t, T.table - 0.5, T.table + 0.2);
  if (P === 'B') { spot(g, c, t, X2 - 260, 140, 380, L, 31, -1900); spot(g, c, t, X2 + 260, 140, 380, L, 32, -1900); K3.pool(g, c, X2, 140, 620, 0.45 * L, '170,200,255'); }
  if (tb > 0.01) table(g, c, P, X2, 380 * tb + 1, L * tb);
  onZ(g, c, P, 140, () => {
    [-1, 1].forEach((sd) => {
      if (two > 0.01) { g.save(); g.translate(X2 + sd * 300, 0); g.scale(two, two); chair(g, 0, 0, 2.8, L, 0.3); g.restore(); }
      const bx = X2 + sd * 300;
      alpha(g, same, () => {
        D.rrect(g, bx - 110, -560, 220, 30, 15); g.fillStyle = 'rgba(42,52,72,0.9)'; g.fill();
        D.rrect(g, bx - 110, -560, 220 * 0.78 * same, 30, 15); g.fillStyle = D.K.b3; g.fill();
        halo(g, bx - 110 + 220 * 0.78 * same, -545, 60, 0.4 * same, '141,181,255');
      });
    });
  });
};

/* ---------------------------------------------------------------- 3: one says what they'd do, asks a question, explains what they bring (left seat lit; an idea, a question, a gift of light) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), a1 = pop(t, T.says - 0.2), a2 = pop(t, T.asks - 0.2), a3 = pop(t, T.bring - 0.4);
  if (P === 'B') { spot(g, c, t, X3 - 120, 140, 460, L, 41, -1900); K3.pool(g, c, X3 - 120, 140, 520, 0.6 * L, '141,181,255'); }
  table(g, c, P, X3 + 120, 420, L);
  onZ(g, c, P, 140, () => {
    halo(g, X3 - 260, -160, 280, 0.35 * L, '141,181,255');
    chair(g, X3 - 260, 0, 2.9, L * 1.1, 1);
    if (a1 > 0.01) { g.save(); g.translate(X3 - 20, -240); g.scale(a1, a1); V.bulb(g, 0, 0, 0.55, L, 0.9, 0, t); g.restore(); }
    glyph(g, X3 + 140, -200 - 30 * a2, '?', 150, a2);
    if (a3 > 0.01) { g.save(); g.translate(X3 + 300, -200); g.scale(a3, a3); O.block(g, 0, 0, 56, L, 0.9); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 4: the other spends the whole meeting proving they deserve the chair (papers pile up; the chair drifts back into the dark) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), pile = clamp((t - T.whole + 0.3) / 2.2), back = sm(t, T.proving - 0.2, T.chair + 0.6);
  if (P === 'B') { spot(g, c, t, X4, 140, 420, L * (1 - 0.4 * back), 51, -1900); K3.pool(g, c, X4, 140, 460, 0.4 * L, '170,200,255'); }
  table(g, c, P, X4 - 200, 360, L);
  onZ(g, c, P, 140 + 160 * back, () => chair(g, X4 + 180 + 80 * back, 0, 2.9, L * (1 - 0.45 * back), 0));
  onZ(g, c, P, 140, () => papers(g, X4 - 200, -172, 1 + 34 * pile, 240, L));
};

/* ---------------------------------------------------------------- 5: same ability. different starting point. (two equal blocks; one is lifted onto a step, one sinks) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), eq = pop(t, LS(5) - 0.1), dif = sm(t, T.different - 0.2, T.starting + 0.4);
  if (P === 'B') { spot(g, c, t, X5, 140, 560, L, 61, -1900); K3.pool(g, c, X5, 140, 600, 0.5 * L, '170,200,255'); }
  const H = 300 * eq, up = 150 * dif, dn = 0;
  if (dif > 0.01) box(g, c, P, X5 - 330, X5 - 70, -up, 0, 70, 240, L, {glow: 0.2});
  if (eq > 0.01) {
    box(g, c, P, X5 - 290, X5 - 110, -up - H, -up, 110, 200, L, {glow: 0.6});
    box(g, c, P, X5 + 110, X5 + 290, -H + dn, dn, 110, 200, L * (1 - 0.3 * dif), {glow: 0.2});
  }
  onZ(g, c, P, 110, () => { D.pill(g, X5 - 200, -up - H - 50, 'SAME', eq * (1 - dif) * (P === 'R' ? 0 : 1), 1, 28, false); D.pill(g, X5 + 200, -H - 50, 'SAME', eq * (1 - dif) * (P === 'R' ? 0 : 1), 1, 28, false); });
};

/* ---------------------------------------------------------------- 6: knowing what you bring, and being fine with what you're still learning (a scale in balance: a lit block and an open book) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), lb = pop(t, T.knowing - 0.2), bk = pop(t, T.learning - 0.4);
  const tilt = -0.22 * lb * (1 - bk) + 0.04 * Math.sin(t * 2) * (1 - bk) + spring(t, T.learning, 0.05);
  if (P === 'B') { spot(g, c, t, X6, 140, 560, L, 71, -1900); K3.pool(g, c, X6, 140, 620, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const s = 1.05, by = -520 * s, a = 230 * s;
    V.scale(g, X6, 0, s, tilt, L);
    const lx = X6 - Math.cos(tilt) * a, ly = by - Math.sin(tilt) * a + 250 * s, rx = X6 + Math.cos(tilt) * a, ry = by + Math.sin(tilt) * a + 250 * s;
    if (lb > 0.01) { g.save(); g.translate(lx, ly - 8); g.scale(lb, lb); O.block(g, 0, -80, 80, L, 0.9); g.restore(); }
    if (bk > 0.01) { g.save(); g.translate(rx, ry - 6); g.scale(bk, bk); O.book(g, 0, 0, 0.45, L, 0.5, 0.6); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 7: a pitch. a client call. your first day somewhere new. (three quick rooms: a laptop, a phone, a door with a badge) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), k1 = pop(t, T.pitch - 0.3), k2 = pop(t, T.client - 0.3), k3 = pop(t, T.first - 0.3);
  if (P === 'B') { spot(g, c, t, X7, 140, 600, L, 81, -1900); K3.pool(g, c, X7, 140, 660, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    if (k1 > 0.01) { g.save(); g.translate(X7 - 360, 0); g.scale(k1, k1); M.laptop(g, 0, 0, 0.62, 1, L, BRW, t); g.restore(); }
    if (k2 > 0.01) { g.save(); g.translate(X7, 0); g.scale(k2, k2); D.phone(g, 0, 0, 150, 290, L, (g2, w, h) => { g2.fillStyle = 'rgba(57,125,255,0.35)'; g2.fillRect(0, 0, w, h); g2.fillStyle = D.K.card; g2.beginPath(); g2.arc(w / 2, h * 0.4, 30, 0, Math.PI * 2); g2.fill(); D.rrect(g2, w * 0.2, h * 0.75, w * 0.6, 34, 17); g2.fillStyle = D.K.b3; g2.fill(); }); halo(g, 0, -150, 140, 0.25 * pulse(t, T.call + 0.2, 0.6)); g.restore(); }
    if (k3 > 0.01) { g.save(); g.translate(X7 + 360, 0); g.scale(k3, k3); door(g, 0, 0, 190, 400, sm(t, T.new - 0.3, T.new + 0.6), L); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 8: stop assuming everyone else is better than you (a row of seats on plinths; yours is lowest, then they level) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), rowK = sm(t, LS(8) - 0.4, T.better + 0.4), lvl = sm(t, T.stop - 0.2, T.assuming + 0.9);
  const hs = [260, 300, 40, 280, 240];
  if (P === 'B') { spot(g, c, t, X8, 140, 640, L, 91, -1900); K3.pool(g, c, X8, 140, 700, 0.45 * L, '170,200,255'); }
  hs.forEach((h0, i) => {
    const k = clamp(rowK * 5 - i * 0.6); if (k <= 0.01) return;
    const x = X8 - 2 * 220 + i * 220, h = mix(h0, 200, lvl) * k, me = i === 2;
    box(g, c, P, x - 80, x + 80, -h, 0, 100, 220, L * (me ? 1 : 0.85), {glow: me ? 0.5 + 0.4 * lvl : 0.1});
    onZ(g, c, P, 150, () => chair(g, x, -h, 1.9, L * (me ? 1.1 : 0.85) * k, me ? 0.6 + 0.4 * lvl : 0.15));
  });
};

/* ---------------------------------------------------------------- 9: stop walking into rooms trying to earn your right to be there (the door opens wide; the seat waits, lit) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), op = sm(t, T.walking - 0.3, T.rooms + 0.8), lit = sm(t, T.there - 0.6, T.there + 0.4);
  if (P === 'B') { spot(g, c, t, X9 + 160, 140, 420, L * (0.6 + 0.4 * lit), 101, -1900); K3.pool(g, c, X9 + 160, 140, 480, 0.6 * L * (0.6 + 0.4 * lit), '141,181,255'); }
  onZ(g, c, P, 420, () => door(g, X9 - 200, 0, 360, 660, op, L * hz(420)));
  onZ(g, c, P, 140, () => {
    halo(g, X9 + 160, -160, 300, (0.15 + 0.3 * lit) * L, '141,181,255');
    chair(g, X9 + 160, 0, 3.2, L * (0.85 + 0.3 * lit), 0.3 + 0.7 * lit);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus door frames drifting in the dark */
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
    // far door frames drifting in the dark (a few lit from behind)
    g.globalAlpha = (d.blue ? 0.3 : 0.16) * fa;
    if (d.blue) { g.fillStyle = 'rgba(141,181,255,0.35)'; g.fillRect(-w * 0.22, -w * 0.45, w * 0.44, w * 0.9); }
    g.strokeStyle = d.blue ? D.K.glow : D.K.line; g.lineWidth = w * 0.05; g.strokeRect(-w * 0.22, -w * 0.45, w * 0.44, w * 0.9);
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
  {lines: [line(2, [['Same', 'same'], ['skills.', 'skills']])], accent: ['skills.'], out: LE(2) + 0.15, y: 260, Z: 116},
  {lines: [line(5, [['Different', 'different']]), line(5, [['starting', 'starting'], ['point.', 'point']])], accent: ['starting'], out: LE(5) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['Knowing', 'knowing'], ['what', 'what']]), line(6, [['you', 'you'], ['bring.', 'bring']])], accent: ['bring.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Stop', 'stop'], ['assuming.', 'assuming']])], accent: ['assuming.'], out: LE(8) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Your', 'your'], ['right', 'right']]), line(9, [['to', 'to#2'], ['be', 'be'], ['there.', 'there']])], accent: ['there.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 + 160, -420, 140);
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
export const Room: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="room" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
