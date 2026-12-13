/* AD: THE FOCUS OS (TikTok + Meta). Same standard as the shorts and Ad 1: solid lit objects on one glossy stage, banner stars, one
 * continuous camera with real motion blur, headlines written by the light, a calm voice. Policy-safe: no income, time or results
 * promises, no claims about the viewer, nothing medical. A laptop with twelve tabs and chats popping up; a scribble of busy-ness over an
 * empty DONE tray; a switch that flips on; three cards lit in order (spot, protect, plan); a short checklist ticking; the guide's
 * cover; the light goes to the crown and the system shuts down. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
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
export const EASIER_SECONDS = AT + SHUT.end;
export const T = {
  three: wd(0, 'three'), free: wd(0, 'free', 0.9),
  fifteen: wd(1, 'fifteenpound|fifteen|15|£15', 0.15), ten: wd(1, 'ten|10', 0.5), minutes: wd(1, 'minutes', 0.55), happily: wd(1, 'happily', 0.95),
  free3: wd(2, 'free'), whole: wd(2, 'whole'), time3: wd(2, 'time', 0.95),
  information2: wd(3, 'information'), stop: wd(3, 'stop'), digging: wd(3, 'digging', 0.95),
  sorted: wd(4, 'sorted'), mess: wd(4, 'mess'), order: wd(4, 'order'), simple: wd(4, 'simple', 0.95),
  formatting: wd(5, 'formatting'), spreadsheet: wd(5, 'spreadsheet'), maths: wd(5, 'maths|math'), guide: wd(5, 'guide'), five: wd(5, 'five|5'), steps: wd(5, 'steps', 0.95),
  know: wd(6, 'know'), ages: wd(6, 'ages'), someone: wd(6, 'someone'),
  secrets: wd(7, 'secrets'), shortcut: wd(7, 'shortcut', 0.9),
  learn: wd(8, 'learn'), easier: wd(8, 'easier', 0.95),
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
const X0 = 0, X1 = 1800, X2 = 3500, X3a = 5200, X3b = 6100, X3c = 7000, X4 = 8800, X5 = 10600, X6 = 12400, XEND = 13800;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 - 20, -560, -1040, 0], [LE(0) - 0.2, X0 - 10, -580, -960, 0], [LE(1) - 0.15, X0, -585, -930, 0],
  [LE(1) + 0.85, X1, -430, -1040, 0], [LE(2) - 0.15, X1 + 10, -430, -1000, 0],
  [LE(2) + 0.85, X2, -440, -980, 0], [LE(4) - 0.15, X2 + 20, -430, -900, 0],
  [LE(4) + 0.85, X3a, -440, -900, 0], [T.spreadsheet - 0.6, X3a + 10, -440, -880, 0],
  [T.spreadsheet + 0.15, X3b, -400, -960, 0], [T.guide - 0.6, X3b + 10, -400, -940, 0],
  [T.guide + 0.15, X3c, -400, -980, 0], [LE(5) - 0.15, X3c + 10, -400, -950, 0],
  [LE(5) + 0.85, X4 - 220, -420, -1000, 0], [T.someone - 0.3, X4 - 200, -420, -980, 0], [T.someone + 0.6, X4 + 140, -410, -1000, 0], [LE(6) - 0.15, X4 + 150, -410, -980, 0],
  [LE(6) + 0.85, X5, -520, -1020, 0], [LE(7) - 0.15, X5 + 10, -540, -940, 0],
  [LE(7) + 0.85, X6, -430, -960, 0], [AT - 0.6, X6, -440, -1000, 0],
  [AT + 6.5, X6, -820, -1600, 0],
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

/* ---------------------------------------------------------------- the maze (generated once; the light wanders it the long way) */
const MC = 6, MR = 4;
const MAZE = (() => {
  const wallE = Array.from({length: MR}, () => Array(MC).fill(true)), wallS = Array.from({length: MR}, () => Array(MC).fill(true));
  const seen = Array.from({length: MR}, () => Array(MC).fill(false)), order: [number, number][] = [];
  const st: [number, number][] = [[0, 0]]; seen[0][0] = true; order.push([0, 0]); let k = 0;
  while (st.length) {
    const [r, cc] = st[st.length - 1];
    const nb = ([[0, 1], [1, 0], [0, -1], [-1, 0]] as [number, number][]).map(([dr, dc]) => [r + dr, cc + dc] as [number, number]).filter(([rr, c2]) => rr >= 0 && rr < MR && c2 >= 0 && c2 < MC && !seen[rr][c2]);
    if (!nb.length) { st.pop(); if (st.length) order.push(st[st.length - 1]); continue; }
    const [rr, c2] = nb[Math.floor(hsh(++k * 3.17 + 0.4) * nb.length)];
    if (rr === r) wallE[r][Math.min(cc, c2)] = false; else wallS[Math.min(r, rr)][cc] = false;
    seen[rr][c2] = true; st.push([rr, c2]); order.push([rr, c2]);
  }
  wallE[MR - 1][MC - 1] = false; // the exit, back right
  return {wallE, wallS, order: order.slice(0, order.findIndex(([r, cc]) => r === MR - 1 && cc === MC - 1) + 1)};
})();
type MazeAt = {cx: number; top: number; z0: number; cell: number};
const mazeCell = (m: MazeAt, r: number, cc: number) => [m.cx - (MC * m.cell) / 2 + (cc + 0.5) * m.cell, m.top - 22, m.z0 + (r + 0.5) * m.cell];
const drawMaze = (g: G, c: Cam, P: Pass, m: MazeAt, L: number, wallH = 46) => {
  const W = MC * m.cell, x0 = m.cx - W / 2, th = 7;
  // plinth under the maze
  box(g, c, P, x0 - 40, x0 + W + 40, m.top, 0, m.z0 - 40, m.z0 + MR * m.cell + 40, L, {top: D.col(D.K.deep, L)});
  const walls: [number, number, number, number][] = [];
  for (let cc = 0; cc < MC; cc++) walls.push([x0 + cc * m.cell, x0 + (cc + 1) * m.cell, m.z0, m.z0]);
  for (let r = 0; r < MR; r++) for (let cc = 0; cc < MC; cc++) {
    if (MAZE.wallS[r][cc] && r < MR - 1) walls.push([x0 + cc * m.cell, x0 + (cc + 1) * m.cell, m.z0 + (r + 1) * m.cell, m.z0 + (r + 1) * m.cell]);
    if (MAZE.wallE[r][cc]) walls.push([x0 + (cc + 1) * m.cell, x0 + (cc + 1) * m.cell, m.z0 + r * m.cell, m.z0 + (r + 1) * m.cell]);
  }
  for (let cc = 0; cc < MC; cc++) walls.push([x0 + cc * m.cell, x0 + (cc + 1) * m.cell, m.z0 + MR * m.cell, m.z0 + MR * m.cell]);
  for (let r = 1; r < MR; r++) walls.push([x0, x0, m.z0 + r * m.cell, m.z0 + (r + 1) * m.cell]);
  walls.sort((a, b) => b[2] + b[3] - a[2] - a[3]).forEach(([a, b2, za, zb]) => box(g, c, P, a - th, b2 + th, m.top - wallH, m.top, za - th, zb + th, L, {top: D.col(D.K.line, L * 0.8), edge: 0.35}));
};

/* ---------------------------------------------------------------- 0: three hours on YouTube, for free / a £15 template, ten minutes */
const M0: MazeAt = {cx: X0 - 40, top: -240, z0: 20, cell: 140};
const clockFace = (g: G, c: Cam, P: Pass, x: number, y: number, z: number, R: number, L: number, ang: number, hr: number, sector: number) => {
  if (!vis(P, z) || !at(g, c, z, P)) return;
  g.save(); g.translate(x, y);
  g.fillStyle = D.col(D.K.navy, 1); g.beginPath(); g.arc(10, 12, R, 0, D.TAU); g.fill();
  const gr = g.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R); gr.addColorStop(0, D.col(D.K.dim, L)); gr.addColorStop(1, D.col(D.K.deep, L));
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, D.TAU); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.9); g.lineWidth = 6; g.stroke();
  if (sector > 0.01) V.lighter(g, () => { g.fillStyle = `rgba(57,125,255,${0.45 * sector * L})`; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R * 0.86, -Math.PI / 2, -Math.PI / 2 + (Math.PI / 3) * sector); g.closePath(); g.fill(); });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * D.TAU; g.fillStyle = D.col(D.K.line, L, 0.7); g.beginPath(); g.arc(Math.sin(a) * R * 0.8, -Math.cos(a) * R * 0.8, i % 3 ? 3 : 6, 0, D.TAU); g.fill(); }
  g.lineCap = 'round';
  g.strokeStyle = D.col(D.K.card, L); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(hr) * R * 0.45, -Math.cos(hr) * R * 0.45); g.stroke();
  g.strokeStyle = `rgba(141,181,255,${L})`; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ang) * R * 0.7, -Math.cos(ang) * R * 0.7); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = D.col(D.K.card, L); g.beginPath(); g.arc(0, 0, 9, 0, D.TAU); g.fill();
  g.restore();
};
const priceTag = (g: G, x: number, y: number, rot: number, L: number, text: string) => {
  g.save(); g.translate(x, y);
  g.strokeStyle = D.col(D.K.line, L, 0.6); g.lineWidth = 2; g.beginPath(); g.moveTo(0, -400); g.lineTo(0, -6); g.stroke();
  g.rotate(rot);
  const tag = (dx: number, dy: number) => { g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx + 60, dy + 50); g.lineTo(dx + 60, dy + 250); g.quadraticCurveTo(dx + 60, dy + 270, dx + 40, dy + 270); g.lineTo(dx - 40, dy + 270); g.quadraticCurveTo(dx - 60, dy + 270, dx - 60, dy + 250); g.lineTo(dx - 60, dy + 50); g.closePath(); };
  tag(8, 10); g.fillStyle = D.col(D.K.navy, 1); g.fill();
  tag(0, 0); const gr = g.createLinearGradient(-60, 0, 60, 270); gr.addColorStop(0, D.col(D.K.line, L * 0.85)); gr.addColorStop(1, D.col(D.K.grey, L)); g.fillStyle = gr; g.fill(); g.strokeStyle = D.col(D.K.card, L, 0.8); g.lineWidth = 2.5; g.stroke();
  g.fillStyle = D.col(D.K.navy, 1); g.beginPath(); g.arc(0, 40, 10, 0, D.TAU); g.fill();
  g.save(); g.translate(0, 168); g.rotate(-Math.PI / 2); g.fillStyle = D.col(D.K.navy, 1); g.font = '300 82px InterTightR'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore();
  g.restore();
};
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(1) + 1.8) return;
  const lt = flick(t, 0.05), L = 0.95 * lt;
  const wander = sm(t, T.three - 0.15, T.free + 0.2), spin = sm(t, T.three - 0.2, T.free + 0.3);
  const cut = sm(t, T.ten - 0.15, T.minutes + 0.3), tagIn = drop(t, T.fifteen - 0.25, 0.42);
  if (P === 'B') { spot(g, c, t, M0.cx, 300, 560, lt, 71, -1800); K3.pool(g, c, M0.cx, 300, 620, 0.45 * lt, '170,200,255'); K3.cast(g, c, M0.cx, 320, 960, 280, 0.6 * lt); }
  if (vis(P, 300)) drawMaze(g, c, P, M0, L);
  if (P === 'F') {
    // the long way: the light wanders every corridor, dead ends and all
    const ord = MAZE.order, n = ord.length - 1, u = wander * n, i = Math.floor(u), f = u - i;
    const pts = ord.slice(0, i + 1).map(([r, cc]) => mazeCell(M0, r, cc));
    if (i < n) { const a = mazeCell(M0, ord[i][0], ord[i][1]), b2 = mazeCell(M0, ord[i + 1][0], ord[i + 1][1]); pts.push([mix(a[0], b2[0], f), a[1], mix(a[2], b2[2], f)]); }
    const fade = 1 - 0.65 * cut;
    if (wander > 0.003 && pts.length > 1) { ribbon(g, c, pts, 0.75 * lt * fade, 10, 2.4); const h = pts[pts.length - 1]; spark(g, c, h[0], h[1], h[2], 26, lt * fade * (1 - cut)); }
    // the shortcut: straight over the walls, entrance to exit
    if (cut > 0.003) {
      const a = mazeCell(M0, 0, 0), b2 = mazeCell(M0, MR - 1, MC - 1), y = M0.top - 120;
      const q = [[a[0], y, a[2]], [mix(a[0], b2[0], cut), y, mix(a[2], b2[2], cut)]];
      ribbon(g, c, q, lt, 18, 4.5);
      const run = sm(t, T.minutes, T.minutes + 0.5); if (run > 0 && run < 1) spark(g, c, mix(a[0], b2[0], run), y, mix(a[2], b2[2], run), 36, lt);
      if (run >= 1) spark(g, c, b2[0], y, b2[2], 34, lt * (0.7 + 0.3 * Math.sin(t * 4)));
    }
  }
  clockFace(g, c, P, X0 + 330, -640, 140, 112, L * sm(t, 0.1, 0.6), spin * D.TAU * 3, spin * D.TAU * 0.25, cut);
  if (vis(P, 20) && at(g, c, 20, P) && tagIn > 0.003) {
    const sw = spring(t, T.fifteen + 0.17, 0.25, 7, 2.6) + spring(t, T.happily, 0.18, 8, 3) + 0.03 * Math.sin(t * 1.4);
    g.save(); g.translate(0, (1 - tagIn) * -700); priceTag(g, X0 - 330, -800, sw, L, '£15'); g.restore();
  }
};

/* ---------------------------------------------------------------- 1: the information was free the whole time (pieces lying all over the stage, found by a sweeping light) */
const BITS = Array.from({length: 17}, (_, i) => ({x: X1 + ((i + 0.5) / 17 - 0.5) * 1000 + (hsh(i * 2.3 + 0.1) - 0.5) * 90, z: -40 + 520 * hsh(i * 5.1 + 0.3), s: 90 + 90 * hsh(i * 7.9), h: 0.7 + 0.9 * hsh(i * 1.7)}));
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.5 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.3), k = sm(t, LE(1) - 0.1, LE(1) + 0.5);
  const sweep = mix(X1 - 700, X1 + 700, sm(t, LS(2) - 0.1, T.time3 + 0.2)), all = sm(t, T.whole - 0.1, T.time3 + 0.4);
  if (P === 'B') { spot(g, c, t, sweep, 200, 340, lt, 72, -1700); K3.pool(g, c, sweep, 200, 380, 0.5 * lt, '170,200,255'); spot(g, c, t, X1, 250, 700, all * lt * 0.7, 73, -1900); }
  [...BITS].sort((a, b) => b.z - a.z).forEach((q, i) => {
    if (!vis(P, q.z)) return;
    const lit = Math.max(Math.exp(-(((q.x - sweep) / 260) ** 2)), all * 0.85, 0.25);
    const y = (1 - k) * 300;
    box(g, c, P, q.x - q.s / 2, q.x + q.s / 2, -q.s * q.h + y, 0 + y, q.z, q.z + q.s, 0.95 * lt * hz(q.z) * lit, {glow: lit > 0.6 ? (lit - 0.6) * 1.2 : 0});
  });
  if (P === 'F' && at(g, c, 0, P)) D.pill(g, X1, -430, 'FREE', sm(t, T.free3 - 0.1, T.free3 + 0.25) * (1 - sm(t, LE(2) + 0.2, LE(2) + 0.6)), pop(t, T.free3 - 0.1), 58, true);
};

/* ---------------------------------------------------------------- 2: you paid to stop digging / sorted, in order, simple (one heap of blocks transforms) */
const NB = 36, CS = 70;
const HEAP = Array.from({length: NB}, (_, i) => {
  const ring = Math.sqrt(hsh(i * 3.3 + 0.2)), a = hsh(i * 9.1) * D.TAU, r = ring * 300;
  const hgt = (1 - ring) * 4;
  return {x: X2 + Math.cos(a) * r, z: 140 + Math.sin(a) * r * 0.55, y: -Math.floor(hgt * hsh(i * 4.4 + 1)) * CS * 0.8};
});
const GRID = Array.from({length: NB}, (_, i) => ({x: X2 - 4.5 * CS * 1.3 + (i % 9) * CS * 1.3 + CS * 0.65, z: 20 + Math.floor(i / 9) * CS * 1.4, y: 0}));
const STACK = Array.from({length: NB}, (_, i) => ({x: X2 - 3 * CS + (i % 6) * CS + CS / 2, z: 60 + (Math.floor(i / 6) % 2) * CS, y: -Math.floor(i / 12) * CS}));
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.5 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(3) - 0.3), k = sm(t, LE(2) - 0.1, LE(2) + 0.5);
  const s1 = sm(t, T.sorted - 0.15, T.mess + 0.3), s2 = sm(t, T.order - 0.2, T.order + 0.4), s3 = sm(t, T.simple - 0.2, T.simple + 0.45);
  const dig = sm(t, T.stop - 0.1, T.digging + 0.45), shovelOut = 1 - sm(t, T.sorted - 0.3, T.sorted + 0.2);
  if (P === 'B') { spot(g, c, t, X2, 150, 520, lt, 74, -1800); K3.pool(g, c, X2, 150, 560, 0.5 * lt, '170,200,255'); K3.cast(g, c, X2, 140, 700, 260, 0.55 * lt * k); }
  const items = HEAP.map((h, i) => {
    let x = h.x, y = h.y, z = h.z;
    const wob = (1 - s1) * pulse(t, T.information2, 0.3) * 6 * Math.sin(i * 3 + t * 20);
    x = mix(x, GRID[i].x, s1); z = mix(z, GRID[i].z, s1); y = mix(y, 0, s1) + wob;
    x = mix(x, STACK[i].x, s2); z = mix(z, STACK[i].z, s2); y = mix(y, STACK[i].y, s2);
    const lift = Math.sin(s1 * Math.PI) * -90 * hsh(i * 1.9) + Math.sin(s2 * Math.PI) * -60;
    return {i, x, y: y + lift, z};
  }).sort((a, b) => b.z - a.z || b.y - a.y);
  const L = 0.95 * lt * k;
  const shrink = 1 - s3;
  items.forEach((q) => {
    if (!vis(P, q.z) || shrink <= 0.01) return;
    const s = CS * 0.94 * shrink, cx = mix(q.x, X2, s3), cz = mix(q.z, 90, s3), cy = mix(q.y, -CS, s3);
    box(g, c, P, cx - s / 2, cx + s / 2, cy - s, cy, cz, cz + s, L * hz(q.z), {glow: pulse(t, T.information2, 0.3) * 0.5});
  });
  if (s3 > 0.01 && vis(P, 60)) { const S = 230 * s3; box(g, c, P, X2 - S / 2, X2 + S / 2, -S, 0, 60, 60 + S, L, {glow: s3 * (0.6 + 0.2 * Math.sin(t * 3))}); }
  // the shovel: planted in the heap, pulled out and laid down
  if (vis(P, 100) && at(g, c, 100, P) && shovelOut > 0.01) {
    g.save(); g.globalAlpha = shovelOut;
    const ang = mix(0.35, 1.45, dig), up = Math.sin(dig * Math.PI) * -160;
    g.translate(X2 + 120 + 200 * dig, -170 + up + 150 * dig); g.rotate(ang);
    const LL = L * hz(100);
    D.rrect(g, -9, -380, 18, 330, 9); g.fillStyle = D.col(D.K.grey, LL); g.fill(); g.strokeStyle = D.col(D.K.line, LL, 0.6); g.lineWidth = 2; g.stroke();
    D.rrect(g, -42, -410, 84, 28, 12); g.fillStyle = D.col(D.K.dim, LL); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-60, -60); g.lineTo(60, -60); g.lineTo(50, 60); g.quadraticCurveTo(0, 120, -50, 60); g.closePath();
    const gr = g.createLinearGradient(-60, -60, 60, 100); gr.addColorStop(0, D.col(D.K.line, LL)); gr.addColorStop(1, D.col(D.K.grey, LL)); g.fillStyle = gr; g.fill(); g.strokeStyle = D.col(D.K.card, LL, 0.7); g.stroke();
    g.restore();
  }
};

/* ---------------------------------------------------------------- 3: a template, a spreadsheet, a guide (three stops) */
const SLOTS = [[-160, 30], [0, 30], [160, 30], [-160, 170], [0, 170], [160, 170]];
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.3);
  // a) the template: a tray with slots; loose pieces snap in
  {
    const k = sm(t, LE(4) - 0.05, LE(4) + 0.5), snap = sm(t, T.formatting - 0.35, T.formatting + 0.3), x = X3a, top = -230, L = 0.95 * lt * k;
    if (P === 'B') { spot(g, c, t, x, 150, 420, lt, 75, -1700); K3.pool(g, c, x, 150, 440, 0.45 * lt, '170,200,255'); }
    if (vis(P, 0)) {
      box(g, c, P, x - 290, x + 290, top, 0, 0, 330, L, {top: D.col(D.K.deep, L)});
      if (P !== 'R') { scr(g); SLOTS.forEach(([sx, sz]) => { const p0 = proj(c, x + sx - 60, top, sz), p1 = proj(c, x + sx + 60, top, sz), p2 = proj(c, x + sx + 60, top, sz + 120), p3 = proj(c, x + sx - 60, top, sz + 120); polyP(g, [p0, p1, p2, p3]); g.fillStyle = D.col(D.K.navy, 1); g.fill(); g.strokeStyle = `rgba(141,181,255,${0.5 * L})`; g.lineWidth = 1.5; g.stroke(); }); }
      [...SLOTS].map((s2, i) => ({s2, i})).sort((a, b) => b.s2[1] - a.s2[1]).forEach(({s2, i}) => {
        const fx = x + (hsh(i * 3.1) - 0.5) * 620, fy = top - 180 - 180 * hsh(i * 5.7) + 20 * Math.sin(t * 2 + i), fz = s2[1] - 40 + 60 * hsh(i * 8.8);
        const u = clamp(snap * 1.6 - i * 0.12), e = u * u * (3 - 2 * u);
        const px = mix(fx, x + s2[0], e), py = mix(fy, top + 8, e), pz = mix(fz, s2[1] + 6, e);
        box(g, c, P, px - 54, px + 54, py - 54, py, pz, pz + 108, L, {glow: u >= 1 ? pulse(t, T.formatting + 0.3, 0.3) : 0});
      });
    }
  }
  // b) the spreadsheet: a solid block whose cells fill, row by row, to a lit total
  {
    const k = sm(t, T.spreadsheet - 0.9, T.spreadsheet - 0.3), fill = sm(t, T.spreadsheet - 0.1, T.maths + 0.35), x = X3b, L = 0.95 * lt * k;
    if (P === 'B') { spot(g, c, t, x, 150, 420, lt * k, 76, -1700); K3.pool(g, c, x, 150, 440, 0.45 * lt * k, '170,200,255'); K3.cast(g, c, x, 0, 480, 200, 0.5 * lt * k); }
    if (vis(P, 0)) {
      const x0 = x - 230, x1 = x + 230, yT = -560, yB = 0;
      box(g, c, P, x0, x1, yT, yB, 0, 160, L);
      if (P !== 'R') {
        scr(g);
        const R = 6, C = 4;
        for (let r = 0; r < R; r++) for (let cc = 0; cc < C; cc++) {
          const cx0 = x0 + 30 + cc * 100, cy0 = yT + 34 + r * 86, on1 = clamp(fill * (R * C) - (r * C + cc)), tot = r === R - 1 && cc === C - 1;
          const p = [proj(c, cx0, cy0, 0), proj(c, cx0 + 90, cy0, 0), proj(c, cx0 + 90, cy0 + 74, 0), proj(c, cx0, cy0 + 74, 0)];
          polyP(g, p); g.fillStyle = D.col(D.K.navy, 1); g.fill();
          if (on1 > 0.01) { const w = (tot ? 1 : 0.35 + 0.6 * hsh(r * 7 + cc * 3)) * on1; const q = [proj(c, cx0 + 8, cy0 + 50, 0), proj(c, cx0 + 8 + 74 * w, cy0 + 50, 0), proj(c, cx0 + 8 + 74 * w, cy0 + 62, 0), proj(c, cx0 + 8, cy0 + 62, 0)]; polyP(g, q); g.fillStyle = tot ? `rgba(141,181,255,${L})` : `rgba(201,209,222,${0.65 * L})`; g.fill(); }
          if (tot && on1 > 0.01) V.lighter(g, () => { polyP(g, p); g.strokeStyle = `rgba(141,181,255,${0.95 * on1 * L})`; g.lineWidth = 3; g.stroke(); D.glowDot(g, (p[0].x + p[2].x) / 2, (p[0].y + p[2].y) / 2, 140, 0.5 * on1 * L, '141,181,255'); });
        }
      }
    }
  }
  // c) the guide: fifty open tabs collapse into five clear steps
  {
    const k = sm(t, T.guide - 0.9, T.guide - 0.3), gather = sm(t, T.five - 0.2, T.steps + 0.4), x = X3c, L = 0.95 * lt * k;
    if (P === 'B') { spot(g, c, t, x, 150, 480, lt * k, 77, -1800); K3.pool(g, c, x, 150, 520, 0.45 * lt * k, '170,200,255'); K3.cast(g, c, x, 100, 640, 240, 0.5 * lt * k); }
    const tabs = Array.from({length: 50}, (_, i) => ({i, x: x + (hsh(i * 2.9 + 0.3) - 0.5) * 760, z: -40 + 520 * hsh(i * 6.3 + 0.1), h: 120 + 110 * hsh(i * 4.1), w: 70 + 40 * hsh(i * 1.3)})).sort((a, b) => b.z - a.z);
    tabs.forEach((q) => {
      const st = Math.floor(q.i / 10), tx = x - 300 + st * 120 + 60, ty = -(st + 1) * 70, tz = 60 + (q.i % 10) * 18;
      const px = mix(q.x, tx, gather), pz = mix(q.z, tz, gather), a = 1 - sm(gather, 0.7, 1);
      const yB = mix(0, ty + 70 * (st + 1), gather) + (1 - k) * 200 * hsh(q.i);
      if (!vis(P, pz) || a <= 0.01) return;
      box(g, c, P, px - q.w / 2, px + q.w / 2, yB - q.h * (1 - 0.5 * gather), yB, pz, pz + 5, L * hz(pz) * (0.7 + 0.3 * hsh(q.i * 9)), {a, top: `rgba(141,181,255,${0.8 * L})`, edge: 0.4});
    });
    if (vis(P, 60)) for (let st = 0; st < 5; st++) { const r1 = sm(t, T.five + 0.05 + st * 0.12, T.five + 0.5 + st * 0.12); if (r1 <= 0.003) continue; const x0 = x - 300 + st * 120; box(g, c, P, x0, x0 + 120, -(st + 1) * 70 * r1, 0, 60, 300, L, {glow: pulse(t, T.steps + 0.25 + st * 0.06, 0.2) * 0.8}); }
  }
};

/* ---------------------------------------------------------------- 4: you know something that took ages; someone else is stuck at hour one */
const M4: MazeAt = {cx: X4 + 330, top: -150, z0: 120, cell: 84};
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.5 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.3), k = sm(t, LE(5) - 0.05, LE(5) + 0.5), L = 0.95 * lt * k;
  const other = sm(t, T.someone - 0.2, T.someone + 0.4), you = sm(t, T.know - 0.2, T.ages + 0.3);
  if (P === 'B') { spot(g, c, t, X4 - 280, 160, 400, lt * (0.6 + 0.4 * you), 78, -1750); spot(g, c, t, M4.cx, 300, 340, lt * other * 0.8, 79, -1650); K3.pool(g, c, X4 - 280, 160, 420, 0.45 * lt, '170,200,255'); }
  if (vis(P, 60)) for (let st = 0; st < 5; st++) { const x0 = X4 - 580 + st * 120; box(g, c, P, x0, x0 + 120, -(st + 1) * 80, 0, 60, 320, L); }
  if (P === 'F') {
    const tx = X4 - 580 + 4 * 120 + 60, ty = -5 * 80 - 50;
    const climb = sm(t, LS(6) - 0.2, T.ages + 0.2), st = Math.min(4, Math.floor(climb * 5)), u = climb * 5 - st;
    const sx = X4 - 580 + st * 120 + 60 + 60 * u, sy = -(st + 1) * 80 - 50 - 40 * Math.sin(u * Math.PI);
    spark(g, c, climb >= 1 ? tx : sx, climb >= 1 ? ty : sy, 190, 40 + 20 * you, lt * (0.8 + 0.2 * Math.sin(t * 3)));
  }
  if (vis(P, 300) && other > 0.003) {
    g.save(); g.globalAlpha = other; drawMaze(g, c, P, M4, L * other, 32); g.restore();
  }
  if (P === 'F' && other > 0.01) { const e = mazeCell(M4, 0, 0); spark(g, c, e[0] - 36 + 8 * Math.sin(t * 3), e[1], e[2] + 8 * Math.cos(t * 3), 18, lt * other * (0.35 + 0.15 * Math.sin(t * 5))); }
  clockFace(g, c, P, M4.cx + 150, -470, 260, 70, L * other, D.TAU * 0.02 * Math.sin(t * 2), D.TAU / 12, 0);
};

/* ---------------------------------------------------------------- 5: not secrets; a shortcut (the long winding road, then a straight line of light) */
const ROAD = Array.from({length: 90}, (_, i) => { const u = i / 89; return [X5 + Math.sin(u * Math.PI * 4.2) * 430 * (1 - 0.3 * u), -2, 60 + u * 1400]; });
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.5 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.3), k = sm(t, LE(6) - 0.05, LE(6) + 0.6), L = 0.95 * lt;
  const sc = sm(t, T.shortcut - 0.15, T.shortcut + 0.35), road = sm(t, LS(7) - 0.4, T.secrets + 0.3);
  const goal = ROAD[89];
  if (P === 'B') { spot(g, c, t, goal[0], goal[2], 360, lt, 80, -2000); K3.pool(g, c, goal[0], goal[2], 420, 0.6 * lt, '170,200,255'); }
  if (vis(P, goal[2])) { box(g, c, P, goal[0] - 150, goal[0] - 100, -380, 0, goal[2], goal[2] + 50, L * hz(goal[2]) * k); box(g, c, P, goal[0] + 100, goal[0] + 150, -380, 0, goal[2], goal[2] + 50, L * hz(goal[2]) * k); box(g, c, P, goal[0] - 170, goal[0] + 170, -420, -380, goal[2], goal[2] + 50, L * hz(goal[2]) * k, {glow: sc}); }
  if (P === 'F') {
    const n = Math.max(2, Math.floor(road * 90));
    scr(g);
    const fade = 1 - 0.5 * sc, half = 46;
    // the road surface: left and right edges in world space, filled as one strip
    const edge = (q: number[], nx: number, nz: number, sgn: number) => proj(c, q[0] + sgn * nx * half, q[1], q[2] + sgn * nz * half);
    const Ls: Pt[] = [], Rs: Pt[] = [];
    for (let i = 0; i < n; i++) { const a = ROAD[Math.max(0, i - 1)], b2 = ROAD[Math.min(89, i + 1)]; const dx = b2[0] - a[0], dz = b2[2] - a[2], dl = Math.hypot(dx, dz) || 1; Ls.push(edge(ROAD[i], -dz / dl, dx / dl, 1)); Rs.push(edge(ROAD[i], -dz / dl, dx / dl, -1)); }
    g.beginPath(); Ls.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); for (let i = Rs.length - 1; i >= 0; i--) g.lineTo(Rs[i].x, Rs[i].y); g.closePath();
    g.fillStyle = `rgba(42,52,72,${0.95 * L * fade})`; g.fill();
    [Ls, Rs].forEach((E) => { g.beginPath(); E.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.strokeStyle = `rgba(201,209,222,${0.55 * L * fade})`; g.lineWidth = 2; g.stroke(); });
    const mids = ROAD.slice(0, n).map((q) => proj(c, q[0], q[1], q[2]));
    g.beginPath(); mids.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.setLineDash([16, 20]); g.strokeStyle = `rgba(201,209,222,${0.35 * L * fade})`; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]);
    if (sc > 0.003) {
      const a = ROAD[0], b2 = [goal[0], -200, goal[2]];
      ribbon(g, c, [[a[0], -40, a[2]], [mix(a[0], b2[0], sc), mix(-40, b2[1], sc), mix(a[2], b2[2], sc)]], lt, 22, 5);
      const run = sm(t, T.shortcut + 0.2, T.shortcut + 0.8); if (run > 0) spark(g, c, mix(a[0], b2[0], run), mix(-40, b2[1], run), mix(a[2], b2[2], run), 40, lt * (run < 1 ? 1 : 0.8));
    }
  }
};

/* ---------------------------------------------------------------- 6: what makes their lives easier (the weight lifts off) */
const WTS = [[-150, 0], [0, 0], [150, 0], [-75, 1], [75, 1], [0, 2]];
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4) return;
  const lt = flick(t, LS(8) - 0.3), k = sm(t, LE(7) - 0.05, LE(7) + 0.5), fa = 1 - sm(t, AT - 0.3, AT + 0.5), L = 0.95 * lt * fa;
  const heavy = sm(t, T.learn - 0.2, T.learn + 0.4) * (1 - sm(t, T.easier - 0.3, T.easier)), lifted = WTS.map((_, i) => sm(t, T.easier - 0.25 + 0.1 * (5 - i), T.easier + 1.1 + 0.1 * (5 - i)));
  const freed = lifted.reduce((s, v) => s + v, 0) / WTS.length;
  const platY = -150 + 25 * heavy - 60 * freed + spring(t, T.easier + 0.4, 10, 8, 3);
  if (P === 'B') { spot(g, c, t, X6, 120, 420, lt * fa, 81, -1800); K3.pool(g, c, X6, 120, 460, 0.5 * lt * fa, '170,200,255'); K3.cast(g, c, X6, 120, 520, 220, 0.6 * lt * k * fa); }
  if (!vis(P, 40)) return;
  box(g, c, P, X6 - 70, X6 + 70, platY, 0, 80, 220, L * k);
  box(g, c, P, X6 - 270, X6 + 270, platY - 40, platY, 20, 280, L * k, {glow: freed * 0.7});
  WTS.map((w, i) => ({w, i})).sort((a, b) => b.w[1] - a.w[1]).reverse().forEach(({w, i}) => {
    const u = lifted[i], y0 = platY - 40 - w[1] * 120, up = -u * u * 900, x = X6 + w[0] + u * w[0] * 0.6;
    const a = (1 - sm(u, 0.55, 1)) * sm(t, LE(7) - 0.1 + i * 0.06, LE(7) + 0.4 + i * 0.06);
    if (a <= 0.01) return;
    box(g, c, P, x - 70, x + 70, y0 - 120 + up, y0 + up, 70, 210, L * k, {a, glow: u * 0.9});
  });
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6];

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
    g.strokeStyle = d.blue ? `rgba(141,181,255,${0.16 * fa})` : `rgba(217,227,242,${0.1 * fa})`; g.lineWidth = 3;
    g.strokeRect(-s2 / 2, -s2 / 2, s2, s2); g.strokeRect(-s2 / 2 + o, -s2 / 2 - o, s2, s2);
    g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { g.moveTo(a * s2 / 2, b * s2 / 2); g.lineTo(a * s2 / 2 + o, b * s2 / 2 - o); }); g.stroke();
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
    o.globalAlpha = 0.34 * endFade; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.42 * endFade; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};


/* ---------------------------------------------------------------- headlines, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number; split?: number};
const line = (l: number, words: [string, string][]) => ({w: words.map((x) => x[0]), at: words.map((x) => wd(l, x[1]))});
const CAPS: Cap[] = [
  {lines: [line(0, [['Three', 'three'], ['hours.', 'hours']])], accent: ['hours.'], out: LE(0) + 0.15, y: 260, Z: 108},
  {lines: [line(1, [['Ten', 'ten|10'], ['minutes.', 'minutes']])], accent: ['minutes.'], out: LE(1) + 0.15, y: 260, Z: 108},
  {lines: [line(3, [['Stop', 'stop'], ['digging.', 'digging']])], accent: ['digging.'], out: LE(3) + 0.2, y: 260, Z: 108},
  {lines: [line(5, [['Fifty', 'fifty|50'], ['tabs.', 'tabs']]), line(5, [['Five', 'five|5'], ['steps.', 'steps']])], accent: ['steps.'], out: LE(5) + 0.15, y: 240, Z: 104},
  {lines: [line(7, [['A', 'a'], ['shortcut.', 'shortcut']])], accent: ['shortcut.'], out: LE(7) + 0.15, y: 260, Z: 108},
  {lines: [line(8, [['Easier.', 'easier']])], accent: ['Easier.'], out: AT - 0.35, y: 280, Z: 120},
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
    const s = proj(cam(FLY0), X6, -260, 150);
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
export const Easier: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="easier" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
