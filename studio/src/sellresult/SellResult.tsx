/* SELL THE RESULT, NOT THE FILE (@themhos short, Make Your First Online Dollar). Cryothum-style standard: solid lit objects on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice.
 * Objects only. A bed and a ringing alarm with a thought of a PDF crossed out; a messy donut chart snapping neat, a calendar ticked,
 * a storm cloud dissolving into light; a file on a plinth whose spec tag dims while its light projects a neat budget; a growing pile
 * of thirty pages beside a pulse line going flat; coins rolling into a budget chart; the same file twice, one grey and one lit; a
 * stopwatch winding back, seven blocks sorting into a week, a lamp over an open notebook; a tangled knot, a star and a file carried
 * across the bridge; a file fading into a sunrise; files falling away and a key turning. */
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
export const SELLRESULT_SECONDS = AT + SHUT.end;
export const T = {
  wakes: wd(0, 'wakes', 0.25), thinking: wd(0, 'thinking', 0.4), pdf: wd(0, 'pdf', 0.75), today: wd(0, 'today', 0.9),
  budget: wd(1, 'budget', 0.2), makes: wd(1, 'makes', 0.35), sense: wd(1, 'sense', 0.4), plan: wd(1, 'plan', 0.55), works: wd(1, 'works', 0.7), one: wd(1, 'one', 0.8), gone: wd(1, 'gone', 0.95),
  sell: wd(2, 'sell', 0.6), thing: wd(2, 'thing', 0.7), is: wd(2, 'is', 0.75), not: wd(2, 'not', 0.85), does: wd(2, 'does', 0.97),
  thirty: wd(3, 'thirtypage', 0.15), whos: wd(3, "who's", 0.85), excited: wd(3, 'excited', 0.9), that: wd(3, 'that', 0.97),
  see: wd(4, 'see', 0.3), goes: wd(4, 'goes', 0.55), build: wd(4, 'build', 0.7), stick: wd(4, 'stick', 0.95),
  completely: wd(5, 'completely', 0.45), reason: wd(5, 'reason', 0.75), buy: wd(5, 'buy', 0.95),
  template: wd(6, 'template', 0.05), saves: wd(6, 'saves', 0.1), time: wd(6, 'time', 0.2), planner: wd(6, 'planner', 0.4), sorts: wd(6, 'sorts', 0.45), week: wd(6, 'week', 0.55), guide: wd(6, 'guide', 0.7), working: wd(6, 'working', 0.85), alone: wd(6, 'alone', 0.97),
  problem: wd(7, 'problem', 0.2), who: wd(7, 'who', 0.35), want: wd(7, 'want', 0.55), how: wd(7, 'how', 0.75), closer: wd(7, 'closer', 0.97),
  theyre: wd(8, "they're", 0.45), buying2: wd(8, 'buying#2', 0.5), better: wd(8, 'better', 0.65), day: wd(8, 'day', 0.7),
  files: wd(9, 'files', 0.3), start: wd(9, 'start', 0.55), solutions: wd(9, 'solutions', 0.8),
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
/** a document file standing up: folded corner, a few lines, a tag; dim 0..1 greys it */
const fileDoc = (g: G, x: number, y: number, w: number, L: number, tag = 'PDF', lit = 0, dim = 0) => {
  const h = w * 1.3, f = w * 0.26, l = L * (1 - 0.45 * dim);
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - h / 2, w * 1.4, 0.3 * lit * L, BLUE));
  g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h); g.lineTo(x + w / 2 - f, y - h); g.lineTo(x + w / 2, y - h + f); g.lineTo(x + w / 2, y); g.closePath();
  const gr = g.createLinearGradient(0, y - h, 0, y); gr.addColorStop(0, D.col(D.K.card, l * 0.9)); gr.addColorStop(1, D.col(D.K.line, l * 0.65)); g.fillStyle = gr; g.fill();
  g.beginPath(); g.moveTo(x + w / 2 - f, y - h); g.lineTo(x + w / 2 - f, y - h + f); g.lineTo(x + w / 2, y - h + f); g.closePath(); g.fillStyle = D.col(D.K.grey, l); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = D.col(D.K.grey, l * 0.9); g.fillRect(x - w / 2 + w * 0.14, y - h + h * 0.3 + i * h * 0.1, w * (0.62 - (i % 2) * 0.16), h * 0.035); }
  if (tag) { D.rrect(g, x - w * 0.3, y - h * 0.2 - h * 0.07, w * 0.6, h * 0.14, h * 0.05); g.fillStyle = dim > 0.5 ? D.col(D.K.grey, l) : `rgba(57,125,255,${0.9 * l})`; g.fill(); txt(g, tag, x, y - h * 0.2, h * 0.08, D.col(D.K.card, l), 700); }
};
/** a donut chart standing on a small stand: k 0..1 how settled the segments are (messy -> neat), fill 0..1 */
const donut = (g: G, x: number, cy: number, r: number, L: number, k: number, fill = 1, stand = true) => {
  if (stand) { g.fillStyle = D.col(D.K.dim, L); D.rrect(g, x - 90, -24, 180, 24, 8); g.fill(); g.fillRect(x - 10, cy + r * 0.5, 20, -cy - r * 0.5); }
  const segs = [0.38, 0.24, 0.2, 0.18], cols = ['57,125,255', '141,181,255', '201,209,222', '74,86,112'];
  let a0 = -Math.PI / 2;
  segs.forEach((s, i) => {
    const sweep = s * Math.PI * 2 * fill, wob = (1 - k) * (0.5 + i * 0.3), off = (1 - k) * 40 * (i % 2 ? 1 : -1);
    const mid = a0 + sweep / 2 + wob;
    g.beginPath(); g.arc(x + Math.cos(mid) * off * 0.3, cy + Math.sin(mid) * off * 0.3, r, a0 + wob, a0 + wob + sweep * (0.6 + 0.4 * k)); g.lineWidth = r * 0.42;
    g.strokeStyle = `rgba(${cols[i]},${(0.45 + 0.5 * k) * L})`; g.stroke();
    a0 += sweep;
  });
  if (k > 0.6) V.lighter(g, () => D.glowDot(g, x, cy, r * 1.8, 0.2 * (k - 0.6) * 2.5 * L, BLUE));
};
/** a key, upright; turn 0..1 rotates it a quarter turn */
const key = (g: G, x: number, y: number, s: number, L: number, turn = 0, lit = 0) => {
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, y - 260 * s, 340 * s, 0.4 * lit * L, BLUE));
  g.save(); g.translate(x, y - 260 * s); g.scale(1 - 0.6 * Math.sin(turn * Math.PI), 1); g.scale(s, s);
  const gr = g.createLinearGradient(-80, -200, 80, 200); gr.addColorStop(0, D.col(D.K.card, L)); gr.addColorStop(0.5, D.col(D.K.line, L * 0.9)); gr.addColorStop(1, D.col(D.K.grey, L));
  g.fillStyle = gr;
  g.beginPath(); g.arc(0, -120, 90, 0, Math.PI * 2); g.arc(0, -120, 42, 0, Math.PI * 2, true); g.fill();
  g.fillRect(-18, -40, 36, 260);
  g.fillRect(18, 120, 50, 26); g.fillRect(18, 170, 70, 26);
  g.restore();
};
/** the sun coming up behind the floor line (rise 0..1) */
const sunrise = (g: G, x: number, L: number, rise: number) => {
  if (rise <= 0.01) return;
  const r = 300, cy = mix(r * 0.9, -r * 0.35, rise);
  g.save(); g.beginPath(); g.rect(x - 1400, -2600, 2800, 2600); g.clip();
  V.lighter(g, () => D.glowDot(g, x, cy, r * 3.2, 0.35 * rise * L, '170,200,255'));
  for (let i = 0; i < 12; i++) { const a = Math.PI + (i + 0.5) / 12 * Math.PI; g.strokeStyle = `rgba(${BLUE},${0.25 * rise * L})`; g.lineWidth = 10; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.2, cy + Math.sin(a) * r * 1.2); g.lineTo(x + Math.cos(a) * r * (1.5 + 0.2 * Math.sin(i * 2)), cy + Math.sin(a) * r * (1.5 + 0.2 * Math.sin(i * 2))); g.stroke(); }
  g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2);
  const gr = g.createLinearGradient(0, cy - r, 0, cy + r); gr.addColorStop(0, D.col(D.K.card, L)); gr.addColorStop(1, `rgba(57,125,255,${L})`); g.fillStyle = gr; g.fill();
  g.restore();
};

/* ---------------------------------------------------------------- 0: nobody wakes up thinking... I really need a PDF today */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), ring = env(t, 0.2, T.wakes + 0.6, 0.2), think = sm(t, T.thinking - 0.3, T.thinking + 0.1), no = sm(t, T.today - 0.1, T.today + 0.4);
  if (P === 'B') { spot(g, c, t, X0, 140, 600, L, 11, -1900); K3.pool(g, c, X0, 140, 700, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    O.bed(g, X0 - 80, 0, 640, L, 0.6 + 0.1 * Math.sin(t * 2));
    E.alarm(g, X0 + 380, 0, 0.9, '07:00', L, ring, ring, t);
    // the thought: a file, crossed out
    if (think > 0.01) {
      g.save(); g.globalAlpha *= think;
      M.bubble(g, X0 - 80, -560, 420, 300, L * 0.9, -1, 0, 0, t, 0, 0);
      fileDoc(g, X0 - 80, -455, 120, L, 'PDF', 0, no);
      if (no > 0.01) { g.strokeStyle = `rgba(${BLUE},${0.95 * L})`; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0 - 200, -470); g.lineTo(mix(X0 - 200, X0 + 40, no), mix(-470, -650, no)); g.stroke(); g.lineCap = 'butt'; }
      g.restore();
    }
  });
};

/* ---------------------------------------------------------------- 1: they want a budget that finally makes sense. a plan that works. one problem gone */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), bud = pop(t, T.budget - 0.35), sense = sm(t, T.makes - 0.3, T.sense + 0.3), plan = pop(t, T.plan - 0.35), works = sm(t, T.works - 0.2, T.works + 0.5), gone = sm(t, T.gone - 0.4, T.gone + 0.5);
  if (P === 'B') { spot(g, c, t, X1 - 380, 140, 360, L, 21, -1900); spot(g, c, t, X1 + 380, 140, 360, L, 22, -1900); K3.pool(g, c, X1, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 260, () => {
    // one problem gone: a storm cloud dissolving into light
    if (t > T.one - 0.5) { Pl.cloud(g, X1, -700 - gone * 80, 1.3, (1 - gone) * sm(t, T.one - 0.5, T.one), L); if (gone > 0.01) { halo(g, X1, -720, 260, 0.45 * gone * (1 - 0.5 * sm(t, T.gone + 0.6, LE(1) + 1))  * L, BLUE); O.star4(g, X1, -720, 60 * gone, D.col(D.K.card, L)); } }
  });
  onZ(g, c, P, 140, () => {
    if (bud > 0.01) { g.save(); g.translate(X1 - 380, 0); g.scale(bud, bud); donut(g, 0, -330, 150, L, sense); g.restore(); }
    if (plan > 0.01) {
      g.save(); g.translate(X1 + 380, 0); g.scale(plan, plan);
      D.rrect(g, -150, -410, 300, 300, 14); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.85); g.lineWidth = 2.5; g.stroke();
      g.save(); D.rrect(g, -150, -410, 300, 300, 14); g.clip(); g.fillStyle = `rgba(57,125,255,${0.9 * L})`; g.fillRect(-150, -410, 300, 66); g.restore();
      for (let i = 0; i < 6; i++) { D.rrect(g, -125 + (i % 3) * 90, -290 + Math.floor(i / 3) * 80, 70, 64, 8); g.fillStyle = D.col(D.K.navy, L * 1.3); g.fill(); }
      for (let i = 0; i < 6; i++) { const k = sm(t, T.plan + i * 0.12, T.plan + i * 0.12 + 0.25) * (i < 3 ? 1 : works); if (k <= 0.01) continue; const x = -90 + (i % 3) * 90, y = -250 + Math.floor(i / 3) * 80; g.save(); g.strokeStyle = `rgba(${BLUE},${0.95 * L})`; g.lineWidth = 9; g.lineCap = 'round'; g.setLineDash([60, 200]); g.lineDashOffset = 60 * (1 - k); g.beginPath(); g.moveTo(x - 18, y); g.lineTo(x - 6, y + 13); g.lineTo(x + 20, y - 17); g.stroke(); g.restore(); }
      g.restore();
    }
  });
};

/* ---------------------------------------------------------------- 2: here's the mistake. people sell what the thing is, not what it does (the spec tag dims; the file's light projects what it does) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), is = sm(t, T.thing - 0.3, T.is + 0.2), does = sm(t, T.not - 0.2, T.does + 0.4);
  if (P === 'B') { spot(g, c, t, X2, 140, 520, L, 31, -1900); K3.pool(g, c, X2, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    Pl.plinth(g, X2, 0, 300, 160, L);
    fileDoc(g, X2, -160, 190, L, 'PDF', does, 0);
    // what it is: a hanging spec tag
    if (P !== 'R') D.pill(g, X2 - 300, -560, '30 pages · PDF', pop(t, T.sell - 0.3) * (1 - 0.6 * does), 1.0, 30, false);
    // what it does: the light opens into a neat budget, floating above
    if (does > 0.01) {
      g.save(); g.globalAlpha *= does;
      g.beginPath(); g.moveTo(X2 - 40, -420); g.lineTo(X2 + 40, -420); g.lineTo(X2 + 260, -760); g.lineTo(X2 - 260, -760); g.closePath(); g.fillStyle = `rgba(${BLUE},${0.1 * L})`; g.fill();
      donut(g, X2, -880 - 20 * does, 120 * does, L, does, does, false);
      g.restore();
    }
  });
};

/* ---------------------------------------------------------------- 3: a thirty-page budgeting guide. "thirty pages of financial information." who's excited by that? (a pile of pages; a flat line) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), n = 30 * clamp((t - T.thirty + 0.3) / 1.6), flat = sm(t, T.whos - 0.4, T.excited);
  if (P === 'B') { spot(g, c, t, X3 - 200, 140, 420, L, 41, -1900); K3.pool(g, c, X3, 140, 640, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < Math.ceil(n); i++) { const fr = i < Math.floor(n) ? 1 : n - Math.floor(n), y = -i * 9 - (1 - fr) * 260; D.rrect(g, X3 - 200 - 150 + Math.sin(i * 1.7) * 8, y - 18, 300, 18, 4); g.fillStyle = D.col(i % 2 ? D.K.grey : D.K.line, L * (0.5 + 0.08 * (i % 3))); g.fill(); }
    if (P !== 'R') D.pill(g, X3 - 200, -420, `${Math.round(n)} pages`, pop(t, T.thirty - 0.2) * (1 - 0.5 * flat), 1.0, 30, false);
  });
  if (P === 'F' && flat > 0.01) {
    // a pulse monitor line that goes flat
    const pts: number[][] = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = X3 + 120 + u * 520, spike = i % 10 === 5 ? -120 : i % 10 === 6 ? 60 : 0; pts.push([x, -330 + spike * (1 - flat) * (u < 0.5 ? 1 : 0.2), 200]); }
    ribbon(g, c, pts.slice(0, Math.max(2, Math.round(41 * sm(t, T.whos - 0.4, T.that)))), 0.7 * L * flat, 10, 2.4);
  }
};

/* ---------------------------------------------------------------- 4: now try this. "see where your money goes, and build a budget you'll actually stick to." (coins flow into a neat budget) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), see = sm(t, T.see - 0.3, T.goes + 0.3), build = sm(t, T.build - 0.3, T.stick + 0.3);
  if (P === 'B') { spot(g, c, t, X4 + 200, 140, 480, L, 51, -1900); K3.pool(g, c, X4, 140, 680, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    donut(g, X4 + 200, -380, 190, L, build, 0.25 + 0.75 * build);
    // coins rolling in along an arc, one by one
    for (let i = 0; i < 9; i++) {
      const at0 = mix(T.see, T.stick, i / 9), k = clamp((t - at0) / 0.8);
      if (k <= 0 || k >= 1) continue;
      const x = mix(X4 - 560, X4 + 200, k), y = mix(-120, -380, k) - Math.sin(k * Math.PI) * 220;
      D.coin(g, x, y, 34, 10, L * 0.9 * see, 0.4);
    }
  });
};

/* ---------------------------------------------------------------- 5: same file. completely different reason to buy */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), diff = sm(t, T.completely - 0.2, T.reason + 0.2), buy = sm(t, T.buy - 0.3, T.buy + 0.3);
  if (P === 'B') { spot(g, c, t, X5, 140, 480, L, 61, -1900); K3.pool(g, c, X5, 140, 600, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // the same file, side by side with itself: the left one grey, the right one lit
    fileDoc(g, X5 - 260, 0, 230, L, 'PDF', 0, diff);
    fileDoc(g, X5 + 260, 0, 230, L, 'PDF', diff, 0);
    if (diff > 0.01) { g.save(); g.globalAlpha *= diff; donut(g, X5 + 260, -440, 70, L, 1, 1, false); g.restore(); }
    if (P !== 'R') D.pill(g, X5 + 260, 90, 'Add to cart', pop(t, T.buy - 0.3), 1.1, 32, true);
  });
};

/* ---------------------------------------------------------------- 6: a template saves time. a study planner sorts your week. a guide saves you working it all out alone */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), tm = pop(t, T.template - 0.35), wk = pop(t, T.planner - 0.35), gd = pop(t, T.guide - 0.35);
  if (P === 'B') { spot(g, c, t, X6 - 420, 140, 320, L, 71, -1900); spot(g, c, t, X6, 140, 320, L, 72, -1900); spot(g, c, t, X6 + 420, 140, 320, L, 73, -1900); K3.pool(g, c, X6, 140, 820, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // time saved: the stopwatch hand winds back
    if (tm > 0.01) { g.save(); g.translate(X6 - 420, 0); g.scale(tm, tm); M.stopwatch(g, 0, -190, 130, L, 0.75 - 0.5 * sm(t, T.saves - 0.1, T.time + 0.5), '', sm(t, T.time, T.time + 0.4)); g.restore(); }
    // the week sorted: seven blocks shuffle into order
    if (wk > 0.01) {
      const srt = sm(t, T.sorts - 0.2, T.week + 0.3), order = [3, 0, 5, 1, 6, 2, 4];
      g.save(); g.translate(X6, 0); g.scale(wk, wk);
      for (let i = 0; i < 7; i++) { const from = order[i], x = mix(-150 + from * 50, -150 + i * 50, srt), y = mix(-60 - (from % 3) * 70, -60 - i * 26, srt); D.rrect(g, x - 22, y - 22, 44, 44, 8); g.fillStyle = srt > 0.9 && i < 5 ? `rgba(57,125,255,${0.85 * L})` : D.col(D.K.grey, L * 1.1); g.fill(); }
      g.restore();
    }
    // the guide: a lamp lighting an open notebook
    if (gd > 0.01) { g.save(); g.translate(X6 + 420, 0); g.scale(gd, gd); R.notebook(g, 40, 0, 220, L, sm(t, T.working, T.alone)); R.lamp(g, -90, 0, 1.1, L, sm(t, T.guide, T.guide + 0.3)); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 7: start with the problem. who has it, what they want instead, and how your thing gets them closer */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), prob = pop(t, T.problem - 0.35), want = pop(t, T.want - 0.35), how = sm(t, T.how - 0.2, T.closer + 0.3);
  if (P === 'B') { spot(g, c, t, X7 - 380, 140, 340, L, 81, -1900); spot(g, c, t, X7 + 380, 140, 340, L * want, 82, -1900); K3.pool(g, c, X7, 140, 760, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    // the problem: a tangled knot of line on the left
    if (prob > 0.01) { g.save(); g.translate(X7 - 380, -260); g.scale(prob, prob); g.strokeStyle = D.col(D.K.line, L * 0.8); g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 6; const r = 70 + 40 * Math.sin(a * 1.7); g.lineTo(Math.cos(a) * r + Math.sin(a * 2.3) * 30, Math.sin(a) * r * 0.8); } g.stroke(); g.restore(); Pl.plinth(g, X7 - 380, 0, 220, 120, L); }
    if (P !== 'R') D.pill(g, X7 - 380, -470, 'who has it', pop(t, T.who - 0.3), 1.0, 28, false);
    // what they want: a lit star on the right
    if (want > 0.01) { Pl.plinth(g, X7 + 380, 0, 220, 120, L); halo(g, X7 + 380, -260, 240, 0.45 * want * L, BLUE); O.star4(g, X7 + 380, -260, 90 * want, D.col(D.K.card, L)); }
    // how your thing gets them closer: the file travels the bridge
    if (how > 0.01) { const x = mix(X7 - 280, X7 + 240, how), y = -230 - Math.sin(how * Math.PI) * 140; fileDoc(g, x, y + 60, 90, L, '', how, 0); }
  });
  if (P === 'F' && how > 0.01) {
    const a = [X7 - 300, -260, 140], b = [X7 + 300, -260, 140];
    ribbon(g, c, [a, bez(a, [X7, -480, 140], b, how * 0.99)], 0.6 * L, 10, 2.4);
  }
};

/* ---------------------------------------------------------------- 8: people aren't buying the format. they're buying the better day they think it'll bring (the file turns into a sunrise) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), fmt = 1 - sm(t, T.theyre - 0.2, T.better), rise = sm(t, T.buying2 - 0.3, T.day + 0.6);
  if (P === 'B') { spot(g, c, t, X8, 140, 480, L * (0.4 + 0.6 * fmt), 91, -1900); K3.pool(g, c, X8, 140, 680, 0.45 * L, '170,200,255'); }
  onZ(g, c, P, 520, () => { sunrise(g, X8, L, rise); });
  onZ(g, c, P, 140, () => {
    if (fmt > 0.01) { g.save(); g.globalAlpha *= fmt; g.translate(X8, 0); g.scale(0.6 + 0.4 * fmt, 0.6 + 0.4 * fmt); fileDoc(g, 0, 0, 240, L, 'PDF', 0, 0); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 9: so stop selling files... start selling solutions (the files fall away; a key turns) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(9) - 1.4) return;
  const L = flick(t, LS(9) - 0.7), away = sm(t, T.files - 0.2, T.files + 0.7), k = sm(t, T.start - 0.3, T.solutions), turn = sm(t, T.solutions - 0.1, T.solutions + 0.6);
  if (P === 'B') { spot(g, c, t, X9, 140, 560, L, 101, -1900); K3.pool(g, c, X9, 140, 600, 0.5 * L, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    for (let i = 0; i < 3; i++) { const a = clamp(sm(t, LS(9) - 0.6 + i * 0.15, LS(9) - 0.2 + i * 0.15) - away); if (a <= 0.01) continue; g.save(); g.globalAlpha *= a; fileDoc(g, X9 + (i - 1) * 260, away * 300, 170, L, 'PDF', 0, 0.3); g.restore(); }
    if (k > 0.01) { g.save(); g.globalAlpha *= k; key(g, X9, 0, 1.2, L, turn, turn); g.restore(); }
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

/* ---------------------------------------------------------------- the far layer: out-of-focus little pages drifting in the dark */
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
    // far pages drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.3 : 0.15) * fa;
    D.rrect(g, -w * 0.2, -w * 0.26, w * 0.4, w * 0.52, w * 0.04); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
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
  {lines: [line(0, [['I', 'i'], ['really', 'really'], ['need', 'need']]), line(0, [['a', 'a'], ['PDF', 'pdf'], ['today.', 'today']])], accent: ['PDF'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(2, [['Not', 'not'], ['what', 'what#2']]), line(2, [['it', 'it'], ['does.', 'does']])], accent: ['does.'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['Same', 'same'], ['file.', 'file']])], accent: ['file.'], out: LE(5) + 0.15, y: 260, Z: 116},
  {lines: [line(8, [['The', 'the#2'], ['better', 'better'], ['day.', 'day']])], accent: ['day.'], out: LE(8) + 0.15, y: 260, Z: 116},
  {lines: [line(9, [['Start', 'start'], ['selling', 'selling#2']]), line(9, [['solutions.', 'solutions']])], accent: ['solutions.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X9 - 20, -560, 140);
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
export const SellResult: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="sellresult" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
