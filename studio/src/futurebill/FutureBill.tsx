/* STOP SENDING YOUR FUTURE SELF THE BILL (@themhos short, Why You Keep Self-Sabotaging Yourself). Cryothum-style standard: solid lit
 * objects with the house glow on one glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the
 * light, a calm human voice. Objects only. A lamp and a steaming mug while a printer issues a bill TO: FUTURE YOU; three IOUs (tomorrow,
 * next month, this weekend) sliding off into the distance; a nice evening while the job, a parcel, slides away; a shop being built going
 * dim as a phone scrolls; the same evening five times over; plenty of lit ideas next to three cracked promise seals; a receipt running
 * all the way back to an empty chair; the mug (rest is fine) and the same parcel caught in the light; the printer stops and the bill is
 * torn off today. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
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
export const FUTUREBILL_SECONDS = AT + SHUT.end;
export const T = {
  comfort: wd(0, 'comfort', 0.35), signing: wd(0, 'signing', 0.55), pay: wd(0, 'pay', 0.97),
  tomorrow: wd(1, 'tomorrow', 0.25), month: wd(1, 'month', 0.55), weekend: wd(1, 'weekend', 0.95),
  evening: wd(2, 'evening', 0.45), job: wd(2, 'job', 0.6), passed: wd(2, 'passed', 0.9), forward: wd(2, 'forward', 0.97),
  business: wd(3, 'business', 0.3), scroll: wd(3, 'scroll', 0.5), tomorrow2: wd(3, 'tomorrow', 0.8),
  ideas: wd(5, 'ideas', 0.5), kept: wd(5, 'kept', 0.85), promises: wd(5, 'promises', 0.97),
  future: wd(6, 'future', 0.3), later: wd(6, 'later', 0.8), holding: wd(6, 'holding', 0.9), bill: wd(6, 'bill', 0.98),
  rest: wd(7, 'rest', 0.35), notice: wd(7, 'notice', 0.55),
  stop: wd(8, 'stop', 0.05), bill2: wd(8, 'bill', 0.7),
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
  [0, X0 - 20, -440, -1100, 0], [LE(0) - 0.15, X0, -430, -990, 0],
  [LE(0) + 0.85, X1, -460, -1080, 0], [LE(1) - 0.15, X1 + 20, -450, -1000, 0],
  [LE(1) + 0.85, X2, -440, -1060, 0], [LE(2) - 0.15, X2 + 10, -430, -980, 0],
  [LE(2) + 0.85, X3, -460, -1060, 0], [LE(3) - 0.15, X3 + 10, -450, -990, 0],
  [LE(3) + 0.85, X4, -440, -1100, 0], [LE(4) - 0.15, X4 + 10, -440, -1030, 0],
  [LE(4) + 0.85, X5, -460, -1060, 0], [LE(5) - 0.15, X5 + 10, -450, -990, 0],
  [LE(5) + 0.85, X6, -440, -1080, 0], [LE(6) - 0.15, X6 + 30, -430, -1000, 0],
  [LE(6) + 0.85, X7, -440, -1040, 0], [LE(7) - 0.15, X7 + 10, -430, -970, 0],
  [LE(7) + 0.85, X8, -430, -1060, 0], [AT - 0.6, X8 + 20, -430, -980, 0],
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

/* ---------------------------------------------------------------- shared: a printed bill (receipt rows) */
const billRows = (lab: string, amt: string) => (s: G, w: number, len: number) => {
  s.fillStyle = D.K.grey; s.font = '600 22px InterTightR'; s.textAlign = 'center'; s.fillText('BILL', 0, -len + 44);
  s.fillStyle = D.K.mid; s.font = '500 17px InterTightR'; s.fillText('TO: FUTURE YOU', 0, -len + 74);
  for (let i = 0; i < 3; i++) { s.fillStyle = 'rgba(74,86,112,0.5)'; s.fillRect(-w / 2 + 22, -len + 104 + i * 30, w - 44, 3); }
  s.fillStyle = D.K.b3; s.font = '600 22px InterTightR'; s.fillText(lab, 0, -len + 216); s.fillText(amt, 0, -len + 246);
};

/* ---------------------------------------------------------------- 0: every time you pick comfort today... you're signing a bill for future you to pay */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, com = sm(t, T.comfort - 0.4, T.comfort + 0.3), bill = sm(t, T.signing - 0.2, T.pay + 0.4);
  if (P === 'B') { spot(g, c, t, X0 - 230, 200, 320, lt, 11, -1900); K3.pool(g, c, X0 - 230, 200, 360, 0.5 * lt, '255,236,200'); spot(g, c, t, X0 + 250, 140, 300, lt * bill, 12, -1800); K3.pool(g, c, X0 + 250, 140, 320, 0.5 * lt * bill, '141,181,255'); }
  // comfort: the lamp on, the mug steaming
  onZ(g, c, P, 420, () => { halo(g, X0 - 300, -520, 300, 0.3 * L * com, '255,236,200'); O.domeLamp(g, X0 - 300, 0, 1.3, L * hz(420), com); });
  onZ(g, c, P, 200, () => { halo(g, X0 - 160, -90, 180, 0.25 * L * com); R.mug(g, X0 - 160, 0, 2.0, L, t, com); });
  // the printer issuing the bill
  onZ(g, c, P, 140, () => { halo(g, X0 + 250, -340, 300, 0.25 * L * bill, '141,181,255'); R.paper(g, X0 + 250, -170, 220, 290 * bill, L, billRows('AMOUNT', 'TODAY × 1'), 0.02 * Math.sin(t * 2)); R.printer(g, X0 + 250, 0, L, bill > 0.01 && bill < 0.99 ? 1 : 0); });
};

/* ---------------------------------------------------------------- 1: i'll start tomorrow. i'll save next month. i'll finish it this weekend (three IOUs, posted forward) */
const IOU = ['TOMORROW', 'NEXT MONTH', 'THIS WEEKEND'];
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, ats = [T.tomorrow, T.month, T.weekend];
  if (P === 'B') { spot(g, c, t, X1, 300, 500, lt, 21, -2000); K3.pool(g, c, X1, 300, 540, 0.45 * lt, '170,200,255'); }
  IOU.forEach((lab, i) => {
    const k = sm(t, ats[i] - 0.5, ats[i]), fwd = sm(t, ats[i] + 0.2, ats[i] + 1.4), z = mix(140, 900, fwd), x = X1 - 300 + i * 300 + fwd * 120;
    onZ(g, c, P, z, () => { if (k <= 0.003) return; g.save(); g.globalAlpha *= k; const lum = L * hz(z); halo(g, x, -300, 200, 0.2 * lum); M5.envelope(g, x, -300, 240, lum, 0); D.pill(g, x, -150, lab, lum, 1, 22, true); g.restore(); });
  });
};

/* ---------------------------------------------------------------- 2: harmless; a nice evening; but the job doesn't disappear. it gets passed forward */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt, eve = sm(t, T.evening - 0.4, T.evening + 0.3), job = sm(t, T.job - 0.3, T.job + 0.3), pass = sm(t, T.passed - 0.3, T.forward + 0.9);
  if (P === 'B') { spot(g, c, t, X2 - 260, 180, 300, lt, 31, -1800); K3.pool(g, c, X2 - 260, 180, 320, 0.5 * lt * eve, '255,236,200'); spot(g, c, t, X2 + 200, mix(160, 1100, pass), 260, lt * job, 32, -1900); }
  onZ(g, c, P, 180, () => { halo(g, X2 - 260, -260, 260, 0.35 * L * eve, '255,236,200'); O.domeLamp(g, X2 - 260, 0, 1.0, L, eve); R.mug(g, X2 - 120, 0, 1.4, L, t, eve); });
  // the job: a parcel sliding away from you, into the distance
  const z = mix(160, 1100, pass);
  onZ(g, c, P, z, () => { if (job <= 0.003) return; g.save(); g.globalAlpha *= job; const lum = L * hz(z); halo(g, X2 + 200, -100, 200, 0.25 * lum); Sp.parcel(g, X2 + 200, 0, 1.2, lum); D.pill(g, X2 + 200, -230, 'THE JOB', lum, 1, 24); g.restore(); });
};

/* ---------------------------------------------------------------- 3: building an online business; every evening they scroll instead; tomorrow they'll make up for it */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, biz = sm(t, T.business - 0.4, T.business + 0.3), scr2 = sm(t, T.scroll - 0.3, T.scroll + 0.3), tom = sm(t, T.tomorrow2 - 0.3, T.tomorrow2 + 0.3);
  if (P === 'B') { spot(g, c, t, X3 - 160, 260, 380, lt, 41, -1900); K3.pool(g, c, X3 - 160, 260, 420, 0.5 * lt * (1 - 0.5 * scr2), '170,200,255'); K3.pool(g, c, X3 + 280, 120, 260, 0.5 * lt * scr2, '141,181,255'); }
  // the shop being built (screen), dimming as the phone lights
  onZ(g, c, P, 260, () => { halo(g, X3 - 160, -420, 380, 0.25 * L * (1 - 0.6 * scr2)); V.screen(g, X3 - 160, 0, 520, 360, L * hz(260) * (1 - 0.45 * scr2), 0.3 * biz, 0); });
  onZ(g, c, P, 120, () => {
    if (scr2 > 0.003) { halo(g, X3 + 280, -200, 220, 0.5 * L * scr2, '141,181,255'); D.phone(g, X3 + 280, -10, 140, 280, L * scr2, (s, w, h) => { s.fillStyle = 'rgba(23,29,41,1)'; s.fillRect(0, 0, w, h); const off = (t * 160) % 90; for (let i = -1; i < 4; i++) { s.fillStyle = 'rgba(57,125,255,0.45)'; D.rrect(s, 10, i * 90 - off + 20, w - 20, 70, 10); s.fill(); } }); }
    D.pill(g, X3 + 280, -360, 'TOMORROW', L * tom, 1, 24, true);
  });
};

/* ---------------------------------------------------------------- 4: then tomorrow does the same thing (the same evening, again and again) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, rep = sm(t, LS(4) - 0.2, LE(4) + 0.8);
  if (P === 'B') { spot(g, c, t, X4, 300, 520, lt, 51, -2000); K3.pool(g, c, X4, 300, 560, 0.45 * lt, '170,200,255'); }
  for (let i = 0; i < 5; i++) {
    const k = clamp(rep * 5 - i), z = 160 + i * 110, x = X4 - 230 + i * 120;
    onZ(g, c, P, z, () => { if (k <= 0) return; g.save(); g.globalAlpha *= k; const lum = L * hz(z); D.phone(g, x, 0, 130, 260, lum, (s, w, h) => { s.fillStyle = 'rgba(57,125,255,0.5)'; s.fillRect(0, 0, w, h); }); Sp.parcel(g, x + 150, 0, 0.6, lum); g.restore(); });
  }
};

/* ---------------------------------------------------------------- 5: not short on ideas. short on kept promises */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, ideas = sm(t, T.ideas - 0.5, T.ideas + 0.3), kept = sm(t, T.kept - 0.3, T.promises + 0.4);
  if (P === 'B') { spot(g, c, t, X5 - 240, 300, 360, lt, 61, -1900); K3.pool(g, c, X5 - 240, 300, 400, 0.5 * lt * ideas, '141,181,255'); spot(g, c, t, X5 + 260, 160, 300, lt * kept, 62, -1800); }
  // plenty of ideas: a cluster of lit bulbs
  [[-400, 260], [-250, 200], [-100, 260], [-330, 360], [-170, 360]].forEach((q, i) => onZ(g, c, P, q[1], () => { const k = clamp(ideas * 5 - i); if (k <= 0) return; halo(g, X5 + q[0], -160, 140, 0.25 * L * k, '141,181,255'); V.bulb(g, X5 + q[0], 0, 1.05, L * hz(q[1]), k, 0, t); }));
  // kept promises: three seals, all cracked
  onZ(g, c, P, 160, () => { if (kept <= 0.003) return; g.save(); g.globalAlpha *= kept; for (let i = 0; i < 3; i++) { halo(g, X5 + 160 + i * 130, -80, 100, 0.15 * L); Sp.seal(g, X5 + 160 + i * 130, -40, 1.0, L, sm(t, T.promises - 0.2 + i * 0.15, T.promises + 0.3 + i * 0.15)); } g.restore(); });
};

/* ---------------------------------------------------------------- 6: future you isn't a more disciplined person. just you, later, holding the bill (a long receipt to an empty chair) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, fut = sm(t, T.future - 0.4, T.future + 0.4), later = sm(t, T.later - 0.4, T.holding + 0.3), bill = sm(t, T.bill - 0.4, T.bill + 0.3);
  if (P === 'B') { spot(g, c, t, X6 + 120, 420, 380, lt * (0.5 + 0.5 * fut), 71, -2000); K3.pool(g, c, X6 + 120, 420, 420, (0.3 + 0.3 * fut) * lt, '170,200,255'); }
  // the empty chair waiting further down the stage: future you
  onZ(g, c, P, 420, () => { halo(g, X6 + 120, -300, 380, (0.2 + 0.25 * fut) * L); O.chair(g, X6 + 120, 0, 2.2, L * hz(420) * (0.6 + 0.4 * fut)); if (bill > 0.003) { g.save(); g.globalAlpha *= bill; R.paper(g, X6 + 120, -230, 240, 160, L * hz(420), billRows('TOTAL', 'ALL OF IT'), 0); g.restore(); } });
  // the receipt reaches all the way back to it
  const pts: number[][] = []; const n = Math.floor(30 * later);
  for (let i = 0; i <= n; i++) { const u = i / 30; pts.push([X6 - 340 + u * 460, -6, 140 + u * 280]); }
  ribbon(g, c, pts, L * (P === 'F' ? 0.7 : 0), 10, 2.4);
};

/* ---------------------------------------------------------------- 7: you don't need to be perfect. rest is fine. notice when you keep passing the same job forward */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, rest = sm(t, T.rest - 0.4, T.rest + 0.3), notice = sm(t, T.notice - 0.3, T.notice + 0.4), slide = (t * 0.45) % 1;
  if (P === 'B') { spot(g, c, t, X7 - 260, 200, 300, lt, 81, -1800); K3.pool(g, c, X7 - 260, 200, 320, 0.5 * lt * rest, '255,236,200'); spot(g, c, t, X7 + 200, 400, 320, lt * notice, 82, -1900); K3.pool(g, c, X7 + 200, 400, 340, 0.55 * lt * notice, '141,181,255'); }
  // rest is fine: the mug, steaming
  onZ(g, c, P, 200, () => { halo(g, X7 - 260, -90, 200, 0.3 * L * rest, '255,236,200'); R.mug(g, X7 - 260, 0, 1.8, L, t, rest); });
  // the same parcel, passed forward again and again; the light catches it
  const zP = mix(160, 900, notice > 0.5 ? 0.35 : slide);
  onZ(g, c, P, zP, () => { const lum = L * hz(zP); halo(g, X7 + 200, -100, 200, (0.15 + 0.4 * notice) * lum, '141,181,255'); Sp.parcel(g, X7 + 200, 0, 1.0, lum); D.pill(g, X7 + 200, -220, 'SAME JOB · AGAIN', lum * notice, 1, 22, true); });
};

/* ---------------------------------------------------------------- 8: stop sending your future self the bill for today's excuses (the printer stops; the bill is torn off and kept here) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, stop = sm(t, T.stop - 0.2, T.stop + 0.3), torn = sm(t, T.bill2 - 0.2, T.bill2 + 0.5), fade = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') { spot(g, c, t, X8, 140, 380, lt * fade, 91, -1900); K3.pool(g, c, X8, 140, 420, 0.55 * lt * fade, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= fade;
    halo(g, X8, -300, 360, (0.25 + 0.3 * stop) * L, '141,181,255');
    const len = 260 * (1 - torn);
    R.paper(g, X8, -170, 220, Math.max(2, mix(200, 260, stop) * (1 - torn)), L, billRows('AMOUNT', 'PAID TODAY'), 0.02 * Math.sin(t * 2));
    if (torn > 0.003) { g.save(); g.translate(mix(0, -260, torn), mix(0, 120, torn)); g.rotate(-0.4 * torn); R.paper(g, X8, -170, 220, 260, L * (1 - 0.3 * torn), billRows('AMOUNT', 'PAID TODAY'), 0); g.restore(); }
    R.printer(g, X8, 0, L, stop > 0.5 ? 0 : 1);
    void len;
    g.restore();
  });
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

/* ---------------------------------------------------------------- the far layer: out-of-focus envelopes drifting in the dark */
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
    // far envelopes drifting in the dark (bills, posted forward)
    g.globalAlpha = (d.blue ? 0.3 : 0.18) * fa; M5.envelope(g, 0, 0, w * 0.9, 0.8, 0); g.globalAlpha = 1;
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
  {lines: [line(0, [['Signing', 'signing'], ['a', 'a']]), line(0, [['bill.', 'bill']])], accent: ['bill.'], out: LE(0) + 0.15, y: 250, Z: 116},
  {lines: [line(2, [['Passed', 'passed']]), line(2, [['forward.', 'forward']])], accent: ['forward.'], out: LE(2) + 0.15, y: 250, Z: 116},
  {lines: [line(5, [['Kept', 'kept']]), line(5, [['promises.', 'promises']])], accent: ['promises.'], out: LE(5) + 0.15, y: 250, Z: 116},
  {lines: [line(6, [['Just', 'just'], ['you,', 'you#2']]), line(6, [['later.', 'later']])], accent: ['later.'], out: LE(6) + 0.15, y: 250, Z: 116},
  {lines: [line(8, [['Stop', 'stop'], ['sending', 'sending']]), line(8, [['the', 'the'], ['bill.', 'bill']])], accent: ['bill.'], out: AT - 0.35, y: 250, Z: 112},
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
    const s = proj(cam(FLY0), X8, -400, 140);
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
export const FutureBill: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="futurebill" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
