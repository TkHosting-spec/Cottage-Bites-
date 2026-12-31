/* AD 15: FREE ONE-ON-ONE MORNING CALL (Morning Mastery) (@themhos ad). First-video look on the house engine: one big lit object per line on the glossy stage,
 * banner stars, one continuous camera that travels a different way each time, headlines written by the light, the house voice,
 * the light flying into the crown and the crown ching on the end card. Objects only. */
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
const NL = 14;
const AT = LE(NL - 1) + 0.95;
export const AD15V4_SECONDS = AT + SHUT.end;
export const T = {
  tomorrow0: wd(0, "tomorrow's", 0.8), earlier: wd(1, 'earlier', 0.9), negotiating: wd(3, 'negotiating', 0.3), alarm5: wd(4, 'alarm', 0.4),
  ideal: wd(5, 'ideal', 0.5), operate: wd(5, 'operate', 0.95), free7: wd(6, 'free', 0.5), call7: wd(6, 'call', 0.95),
  mornings: wd(7, 'mornings', 0.25), patterns: wd(7, 'patterns', 0.75), routine: wd(8, 'routine', 0.4), checklist: wd(8, 'checklist', 0.95),
  system: wd(9, 'system', 0.3), life: wd(9, 'life', 0.6), free11: wd(10, 'free', 0.9), extra: wd(11, 'extra', 0.4), sense: wd(11, 'sense', 0.95),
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
const MOVE: ('S' | 'R')[] = ['S', 'S', 'R', 'S', 'S', 'S', 'R', 'S', 'S', 'R', 'S', 'S', 'R'];
/* the original house stage: the camera holds one position while the objects change in place (S), and moves right
 * only a few times in the whole video (R). Only a gentle float while a line plays; no depth moves. */
const POS = (() => { const out = [[0, 0]]; MOVE.forEach((m) => { const [x, z] = out[out.length - 1]; out.push(m === 'R' ? [x + 1800, z] : [x, z]); }); return out; })();
const XS = POS.map((q) => q[0]), ZST = POS.map((q) => q[1]);
const XMIN = Math.min(...XS) - 2600, XEND = Math.max(...XS) + 2600;
const X9 = XS[NL - 1];
/** objects that share a position swap in place: the outgoing one fades as the next fades in */
const same = (a: number, b: number) => XS[a] === XS[b] && ZST[a] === ZST[b];
const sceneA = (t: number, i: number) => (i > 0 && same(i - 1, i) ? sm(t, LE(i - 1) - 0.05, LE(i - 1) + 0.35) : 1) * (i < NL - 1 && same(i, i + 1) ? 1 - sm(t, LE(i) - 0.1, LE(i) + 0.3) : 1);
const FLOAT: [number, number, number][] = [[0, 0, 60], [-25, -15, 30], [0, -30, 40], [25, -10, 30], [10, 20, 45]];
const KEYS: [number, number, number, number, number][] = (() => {
  const k: [number, number, number, number, number][] = [[0, XS[0] - 30, -480, -1060, 0]];
  for (let l = 0; l < NL; l++) {
    const x = XS[l], f = FLOAT[l % FLOAT.length], y0 = l % 2 ? -470 : -490, z0 = -1040;
    if (l > 0 && MOVE[l - 1] === 'R') k.push([Math.min(LE(l - 1) + 0.85, LE(l) - 0.45), x, y0, z0, 0]);
    if (l < NL - 1) k.push([Math.max(k[k.length - 1][0] + 0.3, LE(l) - 0.15), x + f[0], y0 + f[1], z0 + f[2], 0]);
  }
  k.push([Math.max(AT - 0.6, k[k.length - 1][0] + 0.3), X9 + 20, -500, -1000, 0]);
  k.push([AT + 6.5, X9 + 20, -820, -1600, 0]);
  return k;
})();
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
const zAim = (t: number) => { let z = ZST[0]; for (let l = 0; l < NL - 1; l++) z = mix(z, ZST[l + 1], p(t, LE(l) - 0.1, LE(l) + 0.85, inOut)); return z; };
const sh = (c: Cam, t: number): Cam => ({...c, z: c.z - zAim(t)});
/** hero scale per scene (first-video look: big, bright objects); rings shrink their radius so they still fit the frame */
const KS = XS.map(() => 1.2);
let curX = 0, curK = 1;
const ringK = () => Math.min(1, 440 / (520 * curK));
const on = (P: Pass, z: number) => P === 'R' || (P === 'B') === (z >= ZB);
const at = (g: G, c: Cam, z: number, P: Pass) => pl(g, c, z, P === 'R');
const hz = K3.haze;
const spot = (g: G, c: Cam, t: number, x0: number, z: number, pw: number, a: number, seed: number, h = -1600) => { const x = curX + (x0 - curX) * curK; K3.spotP(g, c, t, x, h, z, x, z, Math.min(pw, 420) * 0.85, 0.8 * a, seed); };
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
const onZ = (g: G, c: Cam, P: Pass, z: number, fn: () => void) => { if (!vis(P, z) || !at(g, c, z, P)) return; g.save(); g.translate(curX, 0); g.scale(curK, curK); g.translate(-curX, 0); fn(); g.restore(); };
const glints = (g: G, t: number, pts: number[][], k: number, seed: number) => pts.forEach((q, i) => D.glint(g, q[0], q[1], q[2] * (0.7 + 0.3 * Math.sin(t * 5 + i * 1.7 + seed)), k * (0.6 + 0.4 * Math.sin(t * 3.1 + i * 2.3 + seed))));
/** a falling coin (world plane): from y0 to the floor with a small bounce */
const fallCoin = (g: G, x: number, y0: number, y1: number, u: number, r: number, L: number) => { if (u <= 0 || u >= 1.4) return; const k = clamp(u); const y = mix(y0, y1, k * k) - (u > 1 ? Math.sin((u - 1) * Math.PI * 2.5) * 14 * (1.4 - u) : 0); D.coin(g, x, y, r, r * 0.26, L, 0.2); };

/* ---------------------------------------------------------------- shared props */
const BLUE = '141,181,255';
const txt = (g: G, s: string, x: number, y: number, size: number, col: string, w = 500) => { g.font = `${w} ${size}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
/** a solid glass sphere on a small round stand (one of the circle); lit 0..1 turns it Electric Blue, glow 0..1 lights it from inside */
const bead = (g: G, x: number, y: number, r: number, L: number, lit = 0, glow = 0) => {
  g.fillStyle = D.col(D.K.dim, L * 1.2); g.beginPath(); g.ellipse(x, y - 6, r * 0.8, r * 0.18, 0, 0, Math.PI * 2); g.fill();
  g.fillRect(x - r * 0.12, y - r * 0.9, r * 0.24, r * 0.86);
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, x, y - r * 1.9, r * 3, 0.32 * glow * L, BLUE));
  const cy = y - r * 1.9, gr = g.createRadialGradient(x - r * 0.35, cy - r * 0.4, r * 0.1, x, cy, r);
  if (lit > 0.5) { gr.addColorStop(0, D.col(D.K.card, L)); gr.addColorStop(0.5, `rgba(141,181,255,${L})`); gr.addColorStop(1, `rgba(57,125,255,${L})`); }
  else { gr.addColorStop(0, D.col(D.K.line, L * 0.9)); gr.addColorStop(0.6, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.dim, L)); }
  g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  g.beginPath(); g.ellipse(x - r * 0.35, cy - r * 0.45, r * 0.28, r * 0.16, -0.5, 0, Math.PI * 2); g.fillStyle = `rgba(255,255,255,${0.35 * L})`; g.fill();
};
/** you: a small four-point star on a stand */
const you = (g: G, x: number, y: number, s: number, L: number, a = 1) => {
  g.fillStyle = D.col(D.K.dim, L * 1.2); D.rrect(g, x - 50 * s, y - 16 * s, 100 * s, 16 * s, 6 * s); g.fill(); g.fillRect(x - 6 * s, y - 120 * s, 12 * s, 110 * s);
  halo(g, x, y - 170 * s, 160 * s, 0.45 * a * L, BLUE); O.star4(g, x, y - 170 * s, 60 * s, D.col(D.K.card, L * a));
};
/** a ring of beads around (x, 0): n beads, radius rx, each drawn at its own depth so the ring has real perspective */
const ring = (g: G, c: Cam, P: Pass, x: number, n: number, rx: number, L: number, spin: number, litOf: (i: number) => number, appear: (i: number) => number, r = 46) => {
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * Math.PI * 2, k = appear(i);
    if (k <= 0.01) continue;
    const z = 140 + Math.sin(a) * 260, bx = x + Math.cos(a) * rx * ringK();
    onZ(g, c, P, z, () => { g.save(); g.globalAlpha *= k; bead(g, bx, 0, r, L, litOf(i), litOf(i)); g.restore(); });
  }
};
/** a speech bubble with words */
const say = (g: G, x: number, y: number, w: number, s: string, L: number, k: number, side = 1) => {
  if (k <= 0.01) return;
  g.save(); g.globalAlpha *= clamp(k); g.translate(x, y); g.scale(0.7 + 0.3 * clamp(k), 0.7 + 0.3 * clamp(k));
  M.bubble(g, 0, 0, w, 120, L * 0.9, side, 0, 0, 0, 0, 0);
  txt(g, s, 0, 0, 40, D.col(D.K.navy, 1), 600);
  g.restore();
};
/** a ballot box with a slot */
const ballot = (g: G, x: number, L: number) => {
  D.rrect(g, x - 160, -260, 320, 260, 18); const gr = g.createLinearGradient(0, -260, 0, 0); gr.addColorStop(0, D.col(D.K.grey, L * 1.2)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.fillStyle = D.col(D.K.navy, L * 1.4); D.rrect(g, x - 90, -270, 180, 20, 8); g.fill();
  g.fillStyle = `rgba(57,125,255,${0.8 * L})`; g.fillRect(x - 160, -140, 320, 10);
};

/* ---------------------------------------------------------------- AD 15 scenes: lit objects on the stage, a new beat every ~2 s */
const win = (t: number, i: number) => t >= LS(i) - 1.4 && (i === NL - 1 || t <= LE(i) + 1.8);
const light = (g: G, c: Cam, t: number, P: Pass, i: number, L: number, pw = 360) => { if (P === 'B') { spot(g, c, t, XS[i], 140, pw, L, 11 + i * 7, -1900); K3.pool(g, c, XS[i], 140, 640, 0.45 * L, '170,200,255'); } };
const MON = [{label: 'MON'}, {label: 'MON'}, {label: 'MON'}, {label: 'TUE', blue: 1}];
const swapK = (t: number, at0: number, d = 0.5) => sm(t, at0 - d / 2, at0 + d / 2);
const leave = (g: G, k: number, fn: () => void, dy = 60) => { if (k >= 0.997) return; g.save(); g.globalAlpha *= 1 - k; g.translate(0, k * dy); fn(); g.restore(); };
const enter = (g: G, x: number, y: number, k: number, fn: () => void) => { if (k <= 0.003) return; const s = 0.55 + 0.45 * back(clamp(k)); g.save(); g.globalAlpha *= clamp(k * 1.7); g.translate(x, y); g.scale(s, s); g.translate(-x, -y); fn(); g.restore(); };
const B = {
  version0: wd(0, 'version', 0) - 0.1,
  feet: wd(3, 'feet', 0) - 0.15,
  or4: wd(4, 'or', 0) - 0.15, badly: wd(4, 'badly', 0.3), change4: wd(4, 'change', 0.5),
  built5: LS(5) + 0.05, an5: wd(5, 'an', 0) - 0.2,
  your7: wd(7, 'your#2', 0) - 0.15, patterns: wd(7, 'patterns', 0), off7: wd(7, 'off', 0.5),
  no8: wd(8, 'no#2', 0) - 0.2,
  built9: wd(9, 'built', 0) - 0.15, that9: wd(9, 'that', 0) - 0.1, start9: wd(9, 'start', 0.2), away9: wd(9, 'away', 0.5),
  at11: wd(11, 'at#2', 0) - 0.2, sense: wd(11, 'sense', 0.6),
};
const SC: ((g: G, c: Cam, t: number, P: Pass) => void)[] = [
  // 0: every night (a night window, a nightstand) / a deal with tomorrow's (a note: Tomorrow.) / version of yourself (a star appears, tied to the note)
  (g, c, t, P) => { const i = 0, L = flick(t, 0.05), ink = sm(t, T.tomorrow0 - 0.3, T.tomorrow0 + 0.5), y = pop(t, B.version0), tl = sm(t, B.version0 + 0.2, B.version0 + 0.8); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 260, () => { O.windowPane(g, XS[i] - 120, -300, 300, 380, L * 0.8, 1, 1, t); });
    onZ(g, c, P, 140, () => { O.nightstand(g, XS[i] - 20, 0, 300, 240, L); O.tentCard(g, XS[i] - 20, -240, 200, 110, L, ink, 0.3 * ink);
      if (tl > 0.01) M.tether(g, XS[i] + 80, -300, XS[i] + 280, -290, tl, 40, 0, t, 3);
      enter(g, XS[i] + 300, 0, y, () => you(g, XS[i] + 300, 0, 0.85, L, 1)); }); },
  // 1: tomorrow you'll wake up earlier (the alarm rolls back to an earlier time)
  (g, c, t, P) => { const i = 1, L = flick(t, LS(i) - 0.7), r = sm(t, T.earlier - 0.4, T.earlier + 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { O.nightstand(g, XS[i], 0, 300, 240, L); E.alarm(g, XS[i], -240, 1.05, '7:30', L, 0, 0, t, r, '6:00'); }); },
  // 2: then morning comes (the window turns from night to day)
  (g, c, t, P) => { const i = 2, L = flick(t, LS(i) - 0.7), day = sm(t, LS(i) - 0.2, LE(i) + 0.4); light(g, c, t, P, i, L * (0.7 + 0.3 * day));
    onZ(g, c, P, 140, () => { O.windowPane(g, XS[i], -80, 380, 480, L, 1 - day, 1 - day, t); }); },
  // 3: already negotiating with yourself ("5 more minutes" by the ringing alarm) / before your feet touch the floor (the trainers slide in, untouched)
  (g, c, t, P) => { const i = 3, L = flick(t, LS(i) - 0.7), ring = env(t, LS(i) - 0.3, T.negotiating + 0.6, 0.1), k = pop(t, T.negotiating - 0.1), tr = sm(t, B.feet, B.feet + 0.6); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { O.bed(g, XS[i] - 120, 0, 520, L, 0.6); O.nightstand(g, XS[i] + 260, 0, 200, 200, L); E.alarm(g, XS[i] + 260, -200, 0.7, '6:00', L, ring, ring, t); if (k > 0.01) D.pill(g, XS[i] + 60, -480, '5 more minutes', k, 2.0 * k, 34, false); });
    onZ(g, c, P, 40, () => { if (tr > 0.01) { g.save(); g.globalAlpha *= tr; O.trainer(g, XS[i] - 230 - (1 - tr) * 240, 0, 0.5, L); O.trainer(g, XS[i] - 50 - (1 - tr) * 240, 0, 0.5, L); g.restore(); } }); },
  // 4: the problem might not be your alarm (the alarm alone, going quiet) / or how badly you want to change (a candle burns brighter and brighter)
  (g, c, t, P) => { const i = 4, L = flick(t, LS(i) - 0.7), dim = sm(t, T.alarm5 - 0.2, T.alarm5 + 0.6), k = swapK(t, B.or4), fl = 0.5 + 0.9 * sm(t, B.badly - 0.3, B.change4); light(g, c, t, P, i, L * (1 - 0.35 * dim * (1 - k)));
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { Pl.plinth(g, XS[i], 0, 320, 130, L); E.alarm(g, XS[i], -130, 1.25, '6:00', L * (1 - 0.4 * dim)); });
      enter(g, XS[i], 0, k, () => { halo(g, XS[i], -420, 200 + 120 * fl, 0.25 * fl * L, BLUE); Pl.candle(g, XS[i], 0, 110, 320, L, fl, t); });
    }); },
  // 5: you built your morning (a tidy tower of blocks stacks up) / around an ideal version of yourself (a mirror shows a bright star) / not how you actually operate (the real one is small)
  (g, c, t, P) => { const i = 5, L = flick(t, LS(i) - 0.7), k = swapK(t, B.an5), id = sm(t, T.ideal - 0.3, T.ideal + 0.4), act = sm(t, T.operate - 0.4, T.operate + 0.2), lb = ['5:00', 'Gym', 'Journal', 'Read']; light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { leave(g, k, () => lb.forEach((s, j) => { const t0 = B.built5 + j * 0.4, d = drop(t, t0); if (t > t0) E.dayBlock(g, XS[i] + (j % 2 ? 8 : -8), -j * 150 - (1 - d) * 600, 1.36, s, L * (0.5 + 0.5 * d)); })); });
    onZ(g, c, P, 260, () => { enter(g, XS[i], 0, k, () => Pl.mirror(g, XS[i], 0, 300, 520, L, (g2, cx, cy, rx) => { halo(g2, cx, cy, rx, 0.6 * id * L, BLUE); O.star4(g2, cx, cy, rx * 0.45 * (0.6 + 0.4 * id), D.col(D.K.card, L)); }, 0.3 * id)); });
    onZ(g, c, P, 120, () => { if (act > 0.01) enter(g, XS[i] + 260, 0, act, () => you(g, XS[i] + 260, 0, 0.7, L, 0.4 + 0.6 * act)); }); },
  // 6: a free, one on one call (two chairs face each other)
  (g, c, t, P) => { const i = 6, L = flick(t, LS(i) - 0.7), cl = sm(t, T.free7 - 0.3, T.call7 + 0.3); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => { O.chair(g, XS[i] - mix(300, 190, cl), 0, 0.85, L); g.save(); g.translate(XS[i] + mix(300, 190, cl), 0); g.scale(-1, 1); O.chair(g, 0, 0, 0.85, L); g.restore(); }); },
  // 7: we'll look at your mornings (a magnifier sweeps over the clock) / your daily demands (blocks drop in) / the patterns that keep throwing you off (they get knocked over)
  (g, c, t, P) => { const i = 7, L = flick(t, LS(i) - 0.7), k = swapK(t, B.your7), sw = Math.sin((t - LS(i)) * 2.4), labels = ['Kids', 'Inbox', 'Work']; light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { E.alarm(g, XS[i], 0, 1.55, '6:45', L); Pl.magnifier(g, XS[i] + sw * 170, -300 + Math.cos((t - LS(i)) * 2.4) * 34, 150, 0.8, L); });
      labels.forEach((lb, j) => { const t0 = B.your7 + j * 0.45, d = drop(t, t0), kn = sm(t, B.patterns + j * 0.25, B.patterns + 0.6 + j * 0.25), bx = XS[i] + (j - 1) * 230 + (j === 1 ? 30 : 0), by = -(1 - d) * 600 - (j === 1 ? 160 : 0) * (1 - kn);
        if (t < t0) return; g.save(); g.translate(bx + kn * (j - 1 || 1) * 60, by); g.rotate(kn * (j === 0 ? -0.6 : j === 1 ? 0.9 : 0.45)); E.dayBlock(g, 0, 0, 1.7, lb, L * (0.4 + 0.6 * d)); g.restore(); });
    }); },
  // 8: no copied 5 a.m. routine (the 5:00 alarm dims and slides away) / no unrealistic checklist (a checklist tears away)
  (g, c, t, P) => { const i = 8, L = flick(t, LS(i) - 0.7), x5 = sm(t, T.routine - 0.3, T.routine + 0.3), k = swapK(t, B.no8), tr = sm(t, T.checklist - 0.2, T.checklist + 0.8); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => E.alarm(g, XS[i] - 260 * k, 0, 1.15, '5:00', L * (1 - 0.6 * x5)));
      enter(g, XS[i], -200, k, () => E.tornPage(g, XS[i], -220 + tr * 160, 280, 'Checklist', L * (1 - 0.5 * tr), tr * 0.9, 1 - 0.7 * tr));
    }); },
  // 9: a practical morning system (a wheel turns, its parts light) / built around your actual life (the blocks settle and light) / start using right away (a switch flips on)
  (g, c, t, P) => { const i = 9, L = flick(t, LS(i) - 0.7), k1 = swapK(t, B.built9), k2 = swapK(t, B.that9), lit = sm(t, T.system - 0.2, T.life + 0.3), labels = ['Kids', 'Inbox', 'Work'];
    const segs = Array.from({length: 7}, (_, j) => sm(t, LS(i) + 0.2 + j * 0.2, LS(i) + 0.4 + j * 0.2)), fl = sm(t, B.start9 - 0.2, B.start9 + 0.2); light(g, c, t, P, i, L, 420);
    onZ(g, c, P, 140, () => {
      leave(g, k1, () => { E.wheelStand(g, XS[i], -320, 230, L); E.wheel(g, XS[i], -320, 230, (t - LS(i)) * 1.4, L, segs, 1.4, 0.3 * segs[6]); });
      if (k1 > 0.003 && k2 < 0.997) leave(g, k2, () => enter(g, XS[i], 0, k1, () => labels.forEach((lb, j) => E.dayBlock(g, XS[i] + (j - 1) * 210, 0, 1.7, lb, L, sm(lit, j * 0.25, 0.4 + j * 0.25)))));
      enter(g, XS[i], 0, k2, () => O.toggle(g, XS[i], 0, 0.95, fl, L, [fl, sm(t, B.start9, B.start9 + 0.3), sm(t, B.start9 + 0.3, B.start9 + 0.6)], sm(t, B.away9 - 0.2, B.away9 + 0.3)));
    }); },
  // 10: completely free (the price: FREE)
  (g, c, t, P) => { const i = 10, L = flick(t, LS(i) - 0.7), k = pop(t, T.free11 - 0.2); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { Pl.plinth(g, XS[i], 0, 360, 120, L); if (k > 0.01) D.pill(g, XS[i], -330, 'FREE', k, 3.4 * k, 46, true); }); },
  // 11: something extra (a glowing box) / at a price that makes sense (a scale settles level)
  (g, c, t, P) => { const i = 11, L = flick(t, LS(i) - 0.7), gl = sm(t, T.extra - 0.2, T.sense + 0.3), k = swapK(t, B.at11), tl = 0.32 * (1 - sm(t, B.at11 + 0.2, B.sense)) * Math.cos((t - B.at11) * 4); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => {
      leave(g, k, () => { if (gl > 0.01) halo(g, XS[i], -170, 260, 0.5 * gl * L, BLUE); R.cube(g, XS[i], -150, 220, L, gl, 1); });
      enter(g, XS[i], 0, k, () => V.scale(g, XS[i], 0, 0.85, tl, L));
    }); },
  // 12: stop restarting your mornings every Monday (Monday, Monday, Monday... then Tuesday)
  (g, c, t, P) => { const i = 12, L = flick(t, LS(i) - 0.7), u = clamp((t - LS(i)) / Math.max(0.6, LE(i) + 0.4 - LS(i))) * 3, k = Math.min(3, Math.floor(u)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { E.tearCal(g, XS[i], -260, 300, 360, MON[k], L, k < 3 ? u - k : 0, MON[Math.min(3, k + 1)], k >= 3 ? 1 : 0); }); },
  // 13: click see details (a lit button)
  (g, c, t, P) => { const i = 13, L = flick(t, LS(i) - 0.7), k = pop(t, LS(i)); light(g, c, t, P, i, L);
    onZ(g, c, P, 140, () => { if (k > 0.01) D.pill(g, XS[i], -280, 'See details', k, 2.8 * k, 40, true); }); },
];
const third = (i: number, k: number, extra = 0) => LS(i) + ((LE(i) + extra - LS(i)) / 3) * k;
const EV: number[][] = [
  [LS(0) + 0.1, T.tomorrow0, B.version0], [T.earlier], [LS(2) + 0.3], [T.negotiating, B.feet], [LS(4), B.or4, B.change4],
  [B.built5, B.an5, T.ideal, T.operate], [T.free7, T.call7], [LS(7), B.your7, B.patterns], [T.routine, B.no8, T.checklist],
  [LS(9), B.built9, B.that9, B.start9], [T.free11], [T.extra, B.at11, B.sense], [third(12, 1, 0.4), third(12, 2, 0.4), third(12, 3, 0.4)], [LS(13) + 0.1],
];
/* ---------------------------------------------------------------- dazzle: little moments of light on every scene
 * at every beat (EV): a burst of tiny four-point stars and a soft flash, a ripple of light across the stage floor,
 * a light sweep across the new object, and now and then a comet behind the scene. Always: glints that twinkle on and
 * off around the object, and fine dust rising in the spotlight. */
const easeO = (u: number) => 1 - (1 - u) * (1 - u);
const dazzle = (g: G, c: Cam, t: number, P: Pass, i: number) => {
  const x = XS[i], ev = EV[i] || [];
  if (P === 'B') onZ(g, c, P, 230, () => V.lighter(g, () => {
    for (let k = 0; k < 16; k++) { const h1 = hsh(i * 13 + k * 3.7), h2 = hsh(i * 7 + k * 5.1), y = -(((t - LS(i)) * (30 + 40 * h2) + h1 * 900) % 900), a = 0.3 * Math.sin(Math.PI * (-y / 900)) * (0.5 + 0.5 * Math.sin(t * 2 + k)); if (a > 0.01) D.glowDot(g, x + (h1 - 0.5) * 340 * (0.6 + 0.4 * (-y / 900)), y, 7 + 5 * h2, a, '200,220,255'); }
    ev.forEach((e, j) => { const u = (t - e) / 1.15; if (u <= 0 || u >= 1) return; const rx = 120 + 560 * easeO(u); g.beginPath(); g.ellipse(x, 0, rx, rx * 0.09, 0, 0, Math.PI * 2); g.strokeStyle = `rgba(141,181,255,${0.55 * (1 - u) * (1 - u)})`; g.lineWidth = 3.5; g.stroke(); });
    ev.forEach((e, j) => { if ((i + j) % 3) return; const u = (t - e - 0.25) / 0.8; if (u <= 0 || u >= 1) return; const sd = (i + j) % 2 ? 1 : -1, x0 = x - sd * 1100, y0 = -1500, x1 = x + sd * 1100, y1 = -950, hx = mix(x0, x1, easeO(u)), hy = mix(y0, y1, easeO(u)), tx = mix(x0, x1, Math.max(0, easeO(u) - 0.22)), ty = mix(y0, y1, Math.max(0, easeO(u) - 0.22));
      const gr = g.createLinearGradient(tx, ty, hx, hy); gr.addColorStop(0, 'rgba(141,181,255,0)'); gr.addColorStop(1, `rgba(220,232,255,${0.8 * Math.sin(Math.PI * u)})`); g.strokeStyle = gr; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke(); g.lineCap = 'butt'; D.glowDot(g, hx, hy, 40, 0.5 * Math.sin(Math.PI * u), '200,220,255'); });
  }));
  if (P === 'F') onZ(g, c, P, 120, () => {
    for (let j = 0; j < 5; j++) { const a = Math.pow(Math.max(0, Math.sin(t * (1.3 + 0.3 * j) + j * 2.1 + i * 1.3)), 8); if (a > 0.02) D.glint(g, x + (hsh(i * 7 + j * 3.3) - 0.5) * 460, -60 - hsh(i * 3 + j * 5.7) * 440, 24 + 10 * hsh(j + i), 0.9 * a); }
    ev.forEach((e, j) => {
      const u = (t - e) / 0.95; if (u <= 0 || u >= 1) return;
      V.lighter(g, () => D.glowDot(g, x, -230, 300, 0.22 * (1 - u) * (1 - u), '170,200,255'));
      for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2 + hsh(e * 10 + k) * 0.5, d = (70 + 330 * hsh(k * 2.3 + j)) * easeO(u); D.glint(g, x + Math.cos(an) * d, -230 + Math.sin(an) * d * 0.8 - 50 * u, (16 + 10 * hsh(k + 4)) * (1 - 0.6 * u), Math.pow(1 - u, 1.4)); }
      const s = (t - e - 0.1) / 0.75; if (s > 0 && s < 1) V.lighter(g, () => { const bx = x - 420 + 840 * easeO(s), gr = g.createLinearGradient(bx - 70, 0, bx + 70, 0); gr.addColorStop(0, 'rgba(200,220,255,0)'); gr.addColorStop(0.5, `rgba(200,220,255,${0.13 * Math.sin(Math.PI * s)})`); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.save(); g.transform(1, 0, -0.35, 1, 0, 0); g.fillStyle = gr; g.fillRect(bx - 70 - 210, -600, 140, 600); g.restore(); });
    });
  });
};
const SCENES = SC.map((f, i) => (g: G, c: Cam, t: number, P: Pass) => { if (win(t, i)) { f(g, c, t, P); dazzle(g, c, t, P, i); } });



/** the floor line: one per depth that is on screen (scenes that share a depth share it) */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  const depths = Array.from(new Set(ZST));
  for (const z of depths) {
    let a = 0;
    ZST.forEach((zz, i) => { if (zz === z) a = Math.max(a, i === 0 ? 1 - sm(t, LE(0) + 1.2, LE(0) + 1.8) : sm(t, LS(i) - 1.4, LS(i) - 0.6) * (i === NL - 1 ? 1 : 1 - sm(t, LE(i) + 1.2, LE(i) + 1.8))); });
    if (a <= 0.003 || !pl(g, {...c, z: c.z - z}, 0)) continue;
    g.globalAlpha = fa * a;
    const lg = g.createLinearGradient(XMIN, 0, XEND, 0);
    lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.08, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.92, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
    g.fillStyle = lg; g.fillRect(XMIN, -1.2, XEND + 3500, 2.4);
  }
  g.globalAlpha = 1; scr(g);
};

/* ---------------------------------------------------------------- the far layer: out-of-focus glass beads drifting in the dark */
const DRAFTS = Array.from({length: 18}, (_, i) => {
  const h = (k: number) => hsh(i * 3.71 + k * 1.93 + 0.4);
  return {x: -4000 + ((XEND + 5000) * (i + 0.2 + 0.6 * h(1))) / 18, y: -380 - 1300 * h(2), z: 2400 + 1300 * h(3), w: 220 + 160 * h(4), a0: (h(5) - 0.5) * 1.2, sp: (h(6) - 0.5) * 0.3, seed: i, blue: h(7) > 0.75};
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
    // far glass beads drifting in the dark (a few lit)
    g.globalAlpha = (d.blue ? 0.32 : 0.16) * fa;
    g.beginPath(); g.arc(0, 0, w * 0.3, 0, Math.PI * 2); g.fillStyle = d.blue ? D.K.glow : D.K.line; g.fill();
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
  if (P === 'B') K3.motes(g, sh(c, t), t, XMIN, XEND + 600, 0.8 * fa, 3);
  else floor(g, c, t);
  SCENES.forEach((s, i) => { if (i && ZST[i] > ZST[i - 1] && t < LE(i - 1) + 0.05) return; curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, P); g.globalAlpha = 1; } }); curX = 0; curK = 1;
  scr(g);
  if (P === 'F') K3.bokeh(g, sh(c, t), t, XMIN, XEND + 700, 0.9 * fa, 5);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  SCENES.forEach((s, i) => { if (i && ZST[i] > ZST[i - 1] && t < LE(i - 1) + 0.05) return; curX = XS[i]; curK = KS[i]; const sa = sceneA(t, i); if (sa > 0.003) { g.globalAlpha = sa; s(g, {...c, z: c.z - ZST[i]}, t, 'R'); g.globalAlpha = 1; } }); curX = 0; curK = 1;
  scr(g);
  const fy = proj(sh(c, t), c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy - 200, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(0.37, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920);
  g.globalCompositeOperation = 'destination-over'; K3.stage(g, sh(c, t), XMIN, XEND, 1 - sm(t, AT - 0.3, AT + 0.9));
  g.globalCompositeOperation = 'source-over';
};
const camSpeed = (t: number) => {
  const a = sh(cam(t), t), b = sh(cam(t - 1 / 60), t - 1 / 60), Sa = F / Math.max(300, -a.z), Sb = F / Math.max(300, -b.z);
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
    farLayer(cx(bufs.far), sh(cam(t), t), tw);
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
  {lines: [line(0, [['A', 'a'], ['deal', 'deal'], ['with', 'with']]), line(0, [['tomorrow.', "tomorrow's"]])], accent: ['tomorrow.'], out: LE(0) + 0.15, y: 240, Z: 108},
  {lines: [line(2, [['Then', 'then'], ['morning', 'morning']]), line(2, [['comes.', 'comes']])], accent: ['comes.'], out: LE(2) + 0.15, y: 240, Z: 108},
  {lines: [line(5, [['An', 'an'], ['ideal', 'ideal'], ['version', 'version']]), line(5, [['of', 'of'], ['yourself.', 'yourself']])], accent: ['ideal'], out: LE(5) + 0.15, y: 240, Z: 100},
  {lines: [line(10, [['Completely', 'completely']]), line(10, [['free.', 'free']])], accent: ['free.'], out: LE(10) + 0.15, y: 240, Z: 112},
  {lines: [line(12, [['Stop', 'stop'], ['restarting', 'restarting']]), line(12, [['every', 'every'], ['Monday.', 'monday']])], accent: ['Monday.'], out: LE(12) + 0.15, y: 240, Z: 104},
  {lines: [line(13, [['Click', 'click'], ['See', 'see']]), line(13, [['Details.', 'details']])], accent: ['Details.'], out: AT - 0.35, y: 240, Z: 112},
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
    const s = {x: 540, y: 1080};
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
export const Ad15v4: React.FC<{audio?: string}> = ({audio}) => {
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
  const skyCam = (tt: number) => { const t2 = Math.min(tt, AT + 2), c = cam(t2), za = zAim(t2); return {x: c.x * 0.16, y: c.y * 0.16, z: (c.z - za + 1000) * -0.00045 - za * 0.00003}; };
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <World t={t} ready={ready} />
      {laid.length > 0 && <Captions t={t} laid={laid} />}
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62 + 0.55 * env(t, FLY0 - 0.4, FLY1 + 0.25, 0.3)} trail={trail} id="ad15" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
