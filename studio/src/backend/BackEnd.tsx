/* NOBODY SEES THE BACK END (@themhos short, The Invisible Skill You're Missing). Cryothum-style standard: solid lit objects with the
 * house glow on one glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human
 * voice. Objects only. A glowing shop front with stars and orders; the shop turns to show the crates, cables and heap behind it; a page
 * with 0 clicks, a checkout reading PAYMENT FAILED at 00:00, an email with a question mark; one simple guide on a plinth (the easy part);
 * a puzzle assembling around it (what they want, how to explain it, payment, what to fix); a magnifier over a knot that comes undone; a
 * rough block carved anyway; a polished cube with the lit back end behind it; the shop front dimming while the back end lights up. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
import * as Mo from '../monday/draw4';
import * as M5 from '../multitask/draw5';
import * as Sp from '../selfpattern/draw9';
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
export const BACKEND_SECONDS = AT + SHUT.end;
export const T = {
  page: wd(0, 'page', 0.6), happy: wd(0, 'happy', 0.75), sales: wd(0, 'sales', 0.9),
  see: wd(1, 'see', 0.3), broke: wd(1, 'broke', 0.8),
  clicked: wd(2, 'clicked', 0.25), midnight: wd(2, 'midnight', 0.55), answer: wd(2, 'answer', 0.97),
  guide: wd(3, 'guide', 0.45), easy: wd(3, 'easy', 0.9),
  wanted: wd(4, 'wanted', 0.4), explain: wd(4, 'explain', 0.55), payment: wd(4, 'payment', 0.75), fix: wd(4, 'fix', 0.85),
  hard: wd(5, 'hard', 0.8), figuring: wd(5, 'figuring', 0.9), out: wd(5, 'out', 0.98),
  build: wd(6, 'build', 0.3), perfect: wd(6, 'perfect', 0.97),
  polished: wd(7, 'polished', 0.15), proof2: wd(7, 'proof#2', 0.6), figured: wd(7, 'figured', 0.7),
  back: wd(8, 'back', 0.35), real: wd(8, 'real', 0.8), happens: wd(8, 'happens', 0.97),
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
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, X6 = 10800, X7 = 12600, X8 = 14400, X9 = 16200, XEND = 15400;
const KEYS: [number, number, number, number, number][] = [
  [0, X0, -500, -1150, 0], [LE(0) - 0.15, X0 + 10, -490, -1040, 0],
  [LE(0) + 0.85, X1, -480, -1060, 0], [LE(1) - 0.15, X1 + 10, -460, -980, 0],
  [LE(1) + 0.85, X2, -460, -1080, 0], [LE(2) - 0.15, X2 + 10, -450, -1010, 0],
  [LE(2) + 0.85, X3, -450, -1000, 0], [LE(3) - 0.15, X3, -440, -930, 0],
  [LE(3) + 0.85, X4, -500, -1100, 0], [LE(4) - 0.15, X4 + 10, -490, -1020, 0],
  [LE(4) + 0.85, X5, -430, -1030, 0], [LE(5) - 0.15, X5 + 10, -420, -960, 0],
  [LE(5) + 0.85, X6, -450, -1040, 0], [LE(6) - 0.15, X6 + 10, -440, -970, 0],
  [LE(6) + 0.85, X7, -460, -1060, 0], [LE(7) - 0.15, X7 + 20, -450, -990, 0],
  [LE(7) + 0.85, X8, -470, -1080, 0], [AT - 0.6, X8 + 20, -470, -1000, 0],
  [AT + 6.5, X8 + 20, -820, -1600, 0],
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

/* ---------------------------------------------------------------- shared: the back end (crates, cables and a heap of fixes behind the shop) */
const backEnd = (g: G, x: number, L: number, t: number, lit: number, broken: number) => {
  Sp.heap(g, x - 160, 0, 360, L, 1);
  for (let i = 0; i < 3; i++) O.brick(g, x + 130 + i * 40, -i * 110, 200, 100, L, 0.15 + 0.6 * lit * pulse(((t * 0.8) % 1), i / 3, 0.25), 1);
  M5.tether(g, x - 330, -260, x + 40, -420, L * (0.5 + 0.5 * lit), 120, broken, t, 2);
  M5.tether(g, x - 40, -120, x + 330, -330, L * (0.5 + 0.5 * lit), 90, broken * 0.6, t, 5);
  if (lit > 0.01) V.lighter(g, () => D.glowDot(g, x, -260, 420, 0.25 * lit * L, '57,125,255'));
};

/* ---------------------------------------------------------------- 0: a business can look easy: a nice page, happy customers, sales coming in */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, page = sm(t, T.page - 0.4, T.page + 0.3), happy = sm(t, T.happy - 0.3, T.happy + 0.3), sales = sm(t, T.sales - 0.3, LE(0) + 0.5);
  if (P === 'B') { spot(g, c, t, X0, 300, 460, lt, 11, -2000); K3.pool(g, c, X0, 300, 500, 0.55 * lt, '170,200,255'); K3.cast(g, c, X0, 310, 480, 700, 0.4 * lt); }
  onZ(g, c, P, 300, () => { halo(g, X0, -400, 520, (0.25 + 0.2 * page) * L); D.facade(g, X0, 0, 620, 720, L * hz(300), 0, 0.4 * page); });
  // orders popping in front
  onZ(g, c, P, 110, () => {
    ['★★★★★', 'NEW ORDER', 'NEW ORDER', 'NEW ORDER'].forEach((txt, i) => { const a0 = i === 0 ? T.happy : T.sales + (i - 1) * 0.4, k = sm(t, a0 - 0.2, a0 + 0.2) * (1 - sm(t, LE(0) + 0.6, LE(0) + 1.2)); D.pill(g, X0 + (i % 2 ? 260 : -250), -820 + i * 120, txt, L * k, mix(0.6, 1, k), 28, i > 0); });
    for (let j = 0; j < 6; j++) { const u = clamp((t - T.sales - j * 0.25) / 0.4); if (u <= 0) continue; fallCoin(g, X0 - 200 + j * 80, -500, -30, u, 38, L); }
    void happy; void sales;
  });
};

/* ---------------------------------------------------------------- 1: what you don't see is everything that broke on the way (the shop turns; behind it, the mess) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, turn = sm(t, LS(1) - 0.2, T.see + 0.4), brk = sm(t, T.broke - 0.3, T.broke + 0.3);
  if (P === 'B') { spot(g, c, t, X1, 260, 480, lt, 21, -2000); K3.pool(g, c, X1, 260, 520, 0.45 * lt, '170,200,255'); }
  onZ(g, c, P, 460, () => { halo(g, X1, -360, 480, 0.2 * L * (1 - turn)); D.facade(g, X1, 0, 620, 720, L * hz(460) * (1 - 0.5 * turn), turn * 1.45, 0); });
  onZ(g, c, P, 200, () => { if (turn <= 0.01) return; g.save(); g.globalAlpha *= turn; backEnd(g, X1, L, t, 0.2, brk); g.restore(); });
};

/* ---------------------------------------------------------------- 2: the page nobody clicked, the checkout that failed at midnight, the email you couldn't answer */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt;
  const at3 = [T.clicked, T.midnight, T.answer], dx = [-380, 0, 380], z = [260, 420, 260];
  at3.forEach((a0, i) => {
    const k = sm(t, a0 - 0.6, a0 - 0.1), x = X2 + dx[i];
    if (P === 'B') { spot(g, c, t, x, z[i], 220, lt * k, 31 + i, -1800); K3.pool(g, c, x, z[i], 240, 0.45 * lt * k, '170,200,255'); }
    onZ(g, c, P, z[i], () => {
      if (k <= 0.003) return;
      g.save(); g.globalAlpha *= k; const lum = L * hz(z[i]);
      if (i === 0) { K3.glassPanel(g, x - 150, -520, 300, 260, lum, 0.3); g.fillStyle = D.col(D.K.card, lum); g.font = '300 90px InterTightR'; g.textAlign = 'center'; g.fillText('0', x, -330); g.fillStyle = D.col(D.K.mid, lum); g.font = '500 24px InterTightR'; g.fillText('CLICKS', x, -450); V.cursor(g, x + 110, -280, 1.2, lum, 0); }
      if (i === 1) { K3.glassPanel(g, x - 150, -560, 300, 300, lum, 0.3); g.fillStyle = D.col(D.K.mid, lum); g.font = '500 24px InterTightR'; g.textAlign = 'center'; g.fillText('CHECKOUT', x, -500); g.fillStyle = D.col(D.K.card, lum); g.font = '300 70px InterTightR'; g.fillText('00:00', x, -400); D.pill(g, x, -320, 'PAYMENT FAILED', lum * sm(t, a0 - 0.2, a0 + 0.2), 1, 22, true); }
      if (i === 2) { M5.envelope(g, x, -380, 260, lum, 0); D.pill(g, x + 120, -500, '?', lum * sm(t, a0 - 0.2, a0 + 0.2), 1.2, 30, true); }
      g.restore();
    });
  });
};

/* ---------------------------------------------------------------- 3: someone selling one simple guide. writing it was the easy part */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, gd = sm(t, T.guide - 0.4, T.guide + 0.3), easy = sm(t, T.easy - 0.3, T.easy + 0.4);
  if (P === 'B') { spot(g, c, t, X3, 150, 360, lt, 41, -1900); K3.pool(g, c, X3, 150, 400, 0.55 * lt, '170,200,255'); }
  onZ(g, c, P, 150, () => {
    Pl.plinth(g, X3, 0, 300, 300, L);
    halo(g, X3, -460, 320, (0.3 + 0.3 * gd) * L, '141,181,255');
    O.book(g, X3, -300, 1.2, L, gd, 0.3 * easy);
    D.pill(g, X3, -720, 'THE EASY PART', L * easy, 1, 26);
  });
};

/* ---------------------------------------------------------------- 4: then: what people wanted, how to explain it, how to take payment, what to fix (the puzzle around the guide) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt;
  const ats = [T.wanted, T.explain, T.payment, T.fix];
  if (P === 'B') { spot(g, c, t, X4, 260, 520, lt, 51, -2000); K3.pool(g, c, X4, 260, 560, 0.5 * lt, '170,200,255'); }
  const pieces: M5.Piece[] = Array.from({length: 12}, (_, i) => { const a0 = ats[Math.min(3, Math.floor(i / 3))] + (i % 3) * 0.12; return {k: sm(t, a0 - 0.3, a0 + 0.3), dx: (D.hsh(i * 3.1) - 0.5) * 500, dy: -200 - D.hsh(i * 5.7) * 300, rot: (D.hsh(i * 7.3) - 0.5) * 1.4}; });
  onZ(g, c, P, 260, () => { halo(g, X4, -330, 420, 0.25 * L); M5.puzzle(g, X4, 0, 1.25, L * hz(260), pieces, sm(t, T.fix + 0.2, T.fix + 0.8)); });
  onZ(g, c, P, 110, () => {
    [['WHAT THEY WANT', -300, -860], ['HOW TO EXPLAIN IT', 300, -760], ['TAKING PAYMENT', -280, -660], ['WHAT TO FIX', 300, -560]].forEach(([txt, dx, y], i) => { const k = env(t, ats[i] - 0.3, LE(4) + 0.6, 0.25); D.pill(g, X4 + (dx as number), y as number, txt as string, L * k, mix(0.7, 1, k), 24, i === 3); });
  });
};

/* ---------------------------------------------------------------- 5: the skill nobody talks about. not working hard. figuring it out */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, fig = sm(t, T.figuring - 0.4, T.out + 0.3), hard = sm(t, T.hard - 0.3, T.hard + 0.3);
  if (P === 'B') { spot(g, c, t, X5, 180, 400, lt, 61, -1900); K3.pool(g, c, X5, 180, 440, 0.5 * lt * (0.6 + 0.4 * fig), '141,181,255'); }
  // working hard: a pile of drafts, dimming
  onZ(g, c, P, 420, () => { Mo.pagePile(g, X5 - 360, 0, 12, 240, L * hz(420) * (1 - 0.5 * fig)); void hard; });
  // figuring it out: the magnifier slides over a single knot that comes undone and lights up
  onZ(g, c, P, 180, () => {
    halo(g, X5 + 40, -260, 300, (0.2 + 0.5 * fig) * L, '141,181,255');
    M5.tether(g, X5 - 160, -200, X5 + 240, -200, L, 40 * (1 - fig), 0, t, 7);
    if (fig < 0.95) { g.strokeStyle = `rgba(201,209,222,${(1 - fig) * L})`; g.lineWidth = 6; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(X5 + 40 + Math.sin(k * 2.1) * 20, -200 + Math.cos(k * 1.7) * 16, 30 + k * 6, k, k + 4.2); g.stroke(); } }
    const mx = mix(X5 + 260, X5 + 50, sm(t, LS(5) + 0.5, T.figuring)); Pl.magnifier(g, mx, -220, 90, 0.8, L);
  });
};

/* ---------------------------------------------------------------- 6: builders don't avoid problems; they just don't wait for perfect (a rough block, carved anyway) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, carve = sm(t, T.build - 0.3, LE(6) + 0.5), perf = sm(t, T.perfect - 0.3, T.perfect + 0.3), hit = (t * 2.4) % 1;
  if (P === 'B') { spot(g, c, t, X6, 160, 380, lt, 71, -1900); K3.pool(g, c, X6, 160, 420, 0.55 * lt, '170,200,255'); }
  onZ(g, c, P, 160, () => {
    V.plinth(g, X6, 0, 360, 160, L);
    halo(g, X6, -380, 300, 0.25 * L);
    V.clay(g, X6, -160, 300, 380, L, carve);
    V.chisel(g, X6 + 160, -300, -0.6, 1.1, L);
    V.mallet(g, X6 + 300, -380 - 40 * Math.sin(hit * Math.PI), -0.5 + 0.3 * Math.sin(hit * Math.PI), 0.7, L);
    if (hit < 0.12) Mo.sparks(g, X6 + 150, -300, 1 - hit / 0.12, Math.floor(t * 2.4), L);
    D.pill(g, X6, -760, 'NOT PERFECT. STARTED.', L * perf, 1, 24, true);
  });
};

/* ---------------------------------------------------------------- 7: the polished result isn't proof it went smoothly; it's proof someone figured out what to do when it didn't */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, pol = sm(t, T.polished - 0.4, T.polished + 0.3), proof = sm(t, T.proof2 - 0.4, T.figured + 0.4);
  if (P === 'B') { spot(g, c, t, X7 - 160, 150, 320, lt, 81, -1900); K3.pool(g, c, X7 - 160, 150, 340, 0.55 * lt, '170,200,255'); spot(g, c, t, X7 + 260, 480, 360, lt * proof, 82, -2000); K3.pool(g, c, X7 + 260, 480, 380, 0.45 * lt * proof, '141,181,255'); }
  onZ(g, c, P, 480, () => { if (proof <= 0.003) return; g.save(); g.globalAlpha *= proof; backEnd(g, X7 + 260, L * hz(480), t, proof, 0); g.restore(); });
  onZ(g, c, P, 150, () => {
    Pl.plinth(g, X7 - 160, 0, 260, 220, L);
    halo(g, X7 - 160, -360, 300, (0.25 + 0.35 * pol) * L, '141,181,255');
    R.cube(g, X7 - 160, -220, 200, L, 0.5 * pol, 1);
    glints(g, t, [[X7 - 230, -400, 22], [X7 - 80, -320, 16]], L * pol, 3);
  });
};

/* ---------------------------------------------------------------- 8: nobody sees the back end... but that's where the real work happens */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, back = sm(t, T.back - 0.3, T.back + 0.6), real = sm(t, T.real - 0.3, T.happens + 0.4), fade = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') { spot(g, c, t, X8 - 280, 420, 340, lt * fade * (1 - 0.5 * back), 91, -1900); spot(g, c, t, X8 + 220, 200, 420, lt * fade * back, 92, -2000); K3.pool(g, c, X8 + 220, 200, 460, 0.6 * lt * fade * back, '141,181,255'); }
  onZ(g, c, P, 520, () => { g.save(); g.globalAlpha *= fade; D.facade(g, X8 - 300, 0, 480, 600, L * hz(520) * (1 - 0.5 * back), 0, 0); g.restore(); });
  onZ(g, c, P, 200, () => { g.save(); g.globalAlpha *= fade * back; backEnd(g, X8 + 220, L, t, 0.4 + 0.6 * real, 0); g.restore(); });
};
const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, sc7, sc8];

const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, XEND, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.03, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.97, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, XEND + 900, 2.4);
  g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- the far layer: out-of-focus crates and parts drifting in the dark */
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
    // far crates and parts drifting in the dark
    g.globalAlpha = (d.blue ? 0.3 : 0.18) * fa; O.brick(g, 0, 0, w * 0.8, w * 0.5, 0.8, d.blue ? 0.6 : 0.05, 1); g.globalAlpha = 1;
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(4) - 0.4, LE(4) + 0.6, 0.5);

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
  {lines: [line(0, [['Looks', 'look'], ['easy.', 'easy']])], accent: ['easy.'], out: LE(0) + 0.15, y: 260, Z: 120},
  {lines: [line(1, [['Everything', 'everything']]), line(1, [['that', 'that'], ['broke.', 'broke']])], accent: ['broke.'], out: LE(1) + 0.15, y: 250, Z: 108},
  {lines: [line(5, [['Figuring', 'figuring']]), line(5, [['it', 'it#2'], ['out.', 'out']])], accent: ['out.'], out: LE(5) + 0.15, y: 250, Z: 112},
  {lines: [line(6, [["Don't", "don't#2"], ['wait', 'wait']]), line(6, [['for', 'for'], ['perfect.', 'perfect']])], accent: ['perfect.'], out: LE(6) + 0.15, y: 250, Z: 108},
  {lines: [line(8, [['Nobody', 'nobody'], ['sees', 'sees']]), line(8, [['the', 'the'], ['back', 'back'], ['end.', 'end']])], accent: ['back', 'end.'], out: AT - 0.35, y: 250, Z: 108},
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
    const s = proj(cam(FLY0), X8 + 220, -420, 200);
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
export const BackEnd: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="backend" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
