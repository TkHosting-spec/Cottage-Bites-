/* AN EXTRA HOUR WON'T SAVE YOU (@themhos short, Morning Mastery). Cryothum-style standard: solid lit objects with the house glow on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects
 * only. The 05:00 alarm rings by a bed and the phone lights up; a wall clock sweeps an hour past twelve video tiles, three emails and a
 * tidied drawer; the hour as an empty glass case; a big 05:00 losing its sparkle while the hour cube drains away; an 08:00 alarm beside
 * one written card; the card ticked by nine while a compass can't settle; hour cubes piling round an empty plinth ("FOR ?"); the night
 * before: a notebook and one card, a skill, a business, the thing you keep putting off; the card drops into the hour and lights it;
 * 05:00 and the card, side by side. */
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
export const XHOUR_SECONDS = AT + SHUT.end;
export const T = {
  up: wd(0, "up", 0.35), phone: wd(0, 'phone', 0.9),
  later: wd(1, 'later', 0.15), watched: wd(1, 'watched', 0.3), twelve: wd(1, 'twelve', 0.35), emails: wd(1, 'emails', 0.6), drawer: wd(1, 'drawer', 0.95),
  awake: wd(2, 'awake', 0.3), anything: wd(2, 'anything', 0.9),
  magic: wd(3, 'magic', 0.55), waste: wd(3, 'waste', 0.95),
  eight: wd(4, 'eight', 0.35), one: wd(4, 'one', 0.75), first: wd(4, 'first', 0.95),
  done: wd(5, 'done', 0.4), deciding: wd(5, 'deciding', 0.9),
  more: wd(6, 'more', 0.1), help: wd(6, 'help', 0.4), for: wd(6, 'for', 0.95),
  night: wd(7, 'night', 0.12), write: wd(7, 'write', 0.2), down: wd(7, 'down', 0.3), forward: wd(7, 'forward', 0.55), skill: wd(7, 'skill', 0.65), business: wd(7, 'business', 0.75), putting: wd(7, 'putting', 0.95),
  worth: wd(8, 'worth', 0.4), goes: wd(8, 'goes', 0.85),
  purpose: wd(9, 'purpose', 0.95),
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

/* ---------------------------------------------------------------- shared: a small glowing video tile */
const vtile = (g: G, x: number, y: number, w: number, L: number, lit = 0) => {
  const h = w * 0.62;
  g.fillStyle = D.col(D.K.deep, L * 1.2); D.rrect(g, x - w / 2, y - h, w, h, 14); g.fill();
  g.strokeStyle = `rgba(141,181,255,${(0.35 + 0.5 * lit) * L})`; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = `rgba(233,238,246,${0.85 * L})`; g.beginPath(); g.moveTo(x - w * 0.08, y - h * 0.68); g.lineTo(x + w * 0.11, y - h * 0.5); g.lineTo(x - w * 0.08, y - h * 0.32); g.closePath(); g.fill();
};

/* ---------------------------------------------------------------- 0: your alarm goes off at five. you're up. then you open your phone */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, ring = env(t, 0.1, T.up, 0.1), up = sm(t, T.up - 0.2, T.up + 0.5), ph = sm(t, T.phone - 0.5, T.phone + 0.2);
  if (P === 'B') { spot(g, c, t, X0 - 160, 160, 380, lt, 11, -1900); K3.pool(g, c, X0 - 160, 160, 420, 0.5 * lt, '170,200,255'); K3.pool(g, c, X0 + 300, 120, 300, 0.5 * lt * ph, '141,181,255'); }
  // the bed behind, its covers thrown back on "up"
  onZ(g, c, P, 520, () => { halo(g, X0 - 160, -200, 420, 0.2 * L); O.bed(g, X0 - 160, 0, 900, L * hz(520), 1 - up); });
  // the nightstand: the alarm ringing at 05:00, then the phone lighting up
  onZ(g, c, P, 130, () => {
    O.nightstand(g, X0 + 260, 0, 380, 330, L);
    halo(g, X0 + 180, -440, 260, (0.25 + 0.3 * ring) * L);
    Mo.alarm(g, X0 + 170, -330, 0.95, '05:00', L, ring, ring * (0.6 + 0.4 * Math.sin(t * 20)), t);
    if (ph > 0.003) { halo(g, X0 + 390, -400, 240, 0.55 * L * ph, '141,181,255'); g.save(); g.translate(X0 + 390, -330); g.rotate(-0.1); D.phone(g, 0, 0, 90, 170, L, (s, w, h) => { s.fillStyle = `rgba(57,125,255,${0.4 + 0.6 * ph})`; s.fillRect(0, 0, w, h); }); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 1: an hour later: twelve videos, three emails, a tidied drawer */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, hr = sm(t, LS(1) - 0.2, T.later + 0.3), vids = sm(t, T.watched - 0.2, T.twelve + 0.5), mail = sm(t, T.emails - 0.5, T.emails + 0.3), drw = sm(t, T.drawer - 0.6, T.drawer + 0.2);
  if (P === 'B') { spot(g, c, t, X1, 300, 520, lt, 21, -2000); K3.pool(g, c, X1, 300, 560, 0.45 * lt, '170,200,255'); }
  // the wall clock behind: one whole hour sweeps past
  onZ(g, c, P, 700, () => { halo(g, X1, -1020, 300, 0.25 * L); D.watch(g, X1, -1020, 230, L * hz(700), 5 + hr, 0.3); });
  // twelve video tiles pop in, one after another
  onZ(g, c, P, 300, () => {
    for (let i = 0; i < 12; i++) { const k = clamp(vids * 12 - i); if (k <= 0) continue; const col2 = i % 4, row = Math.floor(i / 4); const x = X1 - 390 + col2 * 260, y = -470 + row * 170 - (1 - k) * 40; g.save(); g.globalAlpha *= k; vtile(g, x, y, 220, L * hz(300), pulse(t, T.watched + i * 0.08, 0.2)); g.restore(); }
  });
  // three emails, answered; the drawer, tidied
  onZ(g, c, P, 110, () => {
    for (let i = 0; i < 3; i++) { const k = clamp(mail * 3 - i); if (k <= 0) continue; g.save(); g.globalAlpha *= k; M5.envelope(g, X1 - 330 + i * 26, -120 - i * 30, 230, L, 0); g.restore(); }
    V.desk(g, X1 + 280, 0, 420, L, drw, 0);
  });
};

/* ---------------------------------------------------------------- 2: you were awake. you just weren't doing anything (the hour, empty) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt, aw = sm(t, T.awake - 0.4, T.awake + 0.3), any = sm(t, T.anything - 0.4, T.anything + 0.6);
  if (P === 'B') { spot(g, c, t, X2, 180, 380, lt, 31, -1900); K3.pool(g, c, X2, 180, 420, 0.5 * lt, '170,200,255'); }
  // the hour as a glass case: lit, open, and nothing inside it
  onZ(g, c, P, 180, () => {
    halo(g, X2, -380, 460, 0.3 * L * aw);
    Pl.plinth(g, X2, 0, 360, 150, L);
    Pl.glassCase(g, X2, -150, 420, 560, 0.9 * aw, L);
    D.pill(g, X2, -770, '1 HOUR', L * aw, 1, 28);
    alpha(g, any, () => { g.strokeStyle = `rgba(141,181,255,${0.6 * L})`; g.setLineDash([14, 12]); g.lineWidth = 3; D.rrect(g, X2 - 120, -560, 240, 300, 16); g.stroke(); g.setLineDash([]); });
  });
};

/* ---------------------------------------------------------------- 3: five a.m. isn't magic. it's just an earlier time to waste */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, mg = sm(t, T.magic - 0.4, T.magic + 0.3), waste = sm(t, T.waste - 0.6, T.waste + 1.0);
  if (P === 'B') { spot(g, c, t, X3, 160, 420, lt, 41, -1900); K3.pool(g, c, X3, 160, 460, 0.5 * lt, '170,200,255'); }
  // a big 05:00: its sparkle fizzles out on "magic"
  onZ(g, c, P, 300, () => { halo(g, X3, -700, 360, 0.3 * L * (1 - 0.6 * mg)); Mo.alarm(g, X3, -600, 1.6, '05:00', L * hz(300), 0, 0, t); Mo.sparks(g, X3, -820, 1 - mg, 4, L * (1 - mg)); });
  // the hour cube: drains away grain by grain
  onZ(g, c, P, 120, () => {
    halo(g, X3, -150, 300, 0.3 * L);
    R.cube(g, X3, 0, 260 * (1 - 0.75 * waste), L, 0.3, 1 - 0.4 * waste);
    for (let i = 0; i < 26; i++) { const u = ((t * 0.7 + i / 26) % 1), k = waste * (1 - u); if (k <= 0.01) continue; const x = X3 + 140 + u * 380 + 30 * Math.sin(i * 2.1), y = -120 + 40 * Math.sin(i * 1.3) - u * 40; D.glowDot(g, x, y, 10, 0.6 * k * L, '201,209,222'); }
  });
};

/* ---------------------------------------------------------------- 4: someone wakes up at eight, already knowing the one thing they're doing first */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, eight = sm(t, T.eight - 0.3, T.eight + 0.3), one = sm(t, T.one - 0.4, T.first + 0.2);
  if (P === 'B') { spot(g, c, t, X4, 140, 380, lt, 51, -1900); K3.pool(g, c, X4, 140, 420, 0.55 * lt, '255,236,200'); K3.cast(g, c, X4, 150, 380, 300, 0.4 * lt); }
  // morning light through the window behind
  onZ(g, c, P, 640, () => { O.windowPane(g, X4 - 80, -380, 520, 620, L * hz(640), 0.2, 0, t); });
  onZ(g, c, P, 140, () => {
    O.nightstand(g, X4, 0, 460, 330, L);
    halo(g, X4 - 90, -440, 240, 0.25 * L * eight);
    Mo.alarm(g, X4 - 100, -330, 0.85, '08:00', L, 0.4 * env(t, T.eight - 0.2, T.eight + 0.6, 0.1), 0, t);
    halo(g, X4 + 120, -430, 260, 0.45 * L * one, '141,181,255');
    O.tentCard(g, X4 + 120, -330, 200, 170, L, one, one);
  });
};

/* ---------------------------------------------------------------- 5: by nine, it's done. you're still deciding */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, done = sm(t, T.done - 0.2, T.done + 0.4), dec = sm(t, T.deciding - 0.5, T.deciding + 0.2);
  if (P === 'B') { spot(g, c, t, X5 - 260, 150, 320, lt, 61, -1800); K3.pool(g, c, X5 - 260, 150, 340, 0.55 * lt, '170,200,255'); spot(g, c, t, X5 + 280, 260, 300, lt * dec, 62, -1900); }
  // the card, ticked
  onZ(g, c, P, 150, () => {
    halo(g, X5 - 260, -260, 320, (0.3 + 0.4 * done) * L, '141,181,255');
    O.tentCard(g, X5 - 260, 0, 380, 300, L, 1, done);
    Mo.alarm(g, X5 - 260, -330, 0.6, '09:00', L * 0.9, 0, 0, t);
    if (done > 0.01) { g.save(); g.strokeStyle = `rgba(141,181,255,${L * done})`; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); const u = done; g.moveTo(X5 - 330, -150); g.lineTo(X5 - 290, -100 * Math.min(1, u * 2) - 50); if (u > 0.5) g.lineTo(mix(X5 - 290, X5 - 170, (u - 0.5) * 2), mix(-100, -230, (u - 0.5) * 2)); g.stroke(); g.restore(); }
  });
  // still deciding: a compass whose needle can't settle
  onZ(g, c, P, 260, () => { if (dec <= 0.003) return; g.save(); g.globalAlpha *= dec; halo(g, X5 + 280, -160, 300, 0.25 * L); V.compass(g, X5 + 280, 0, 200, L * hz(260), Math.sin(t * 3.1) * 1.6 + Math.sin(t * 7.3) * 0.6); g.restore(); });
};

/* ---------------------------------------------------------------- 6: more time doesn't help if you don't know what it's for (cubes pile up around an empty plinth) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, more = sm(t, T.more - 0.2, T.help + 0.4), forK = sm(t, T.for - 0.3, T.for + 0.4);
  const PILE = [[-330, 0], [-180, 0], [-260, -150], [200, 0], [350, 0], [270, -150], [-420, 0], [430, 0]];
  if (P === 'B') { spot(g, c, t, X6, 160, 460, lt, 71, -1900); K3.pool(g, c, X6, 160, 500, 0.5 * lt, '170,200,255'); }
  onZ(g, c, P, 160, () => {
    PILE.forEach((q, i) => { const k = drop(t, LS(6) - 0.1 + i * 0.22, 0.32); if (k <= 0) return; R.cube(g, X6 + q[0], q[1] - (1 - k) * 700, 140, L * 0.9, 0.2, clamp(k * 3)); });
    halo(g, X6, -320, 260, 0.3 * L * forK);
    Pl.plinth(g, X6, 0, 180, 260, L);
    D.pill(g, X6, -340, 'FOR ?', L * forK, 1, 30, true);
  });
  void more;
};

/* ---------------------------------------------------------------- 7: decide the night before. write one task down. a skill, your business, the thing you keep putting off */
const OPT = [{w: 'skill', ic: 'book'}, {w: 'business', ic: 'rocket'}, {w: 'putting', ic: 'key'}];
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, night = sm(t, LS(7) - 0.4, T.night + 0.3), wr = sm(t, T.write - 0.2, T.down + 0.5), fwd = sm(t, T.forward - 0.4, T.forward + 0.3);
  if (P === 'B') { spot(g, c, t, X7 - 120, 160, 360, lt, 81, -1900); K3.pool(g, c, X7 - 120, 160, 400, 0.55 * lt, '170,200,255'); }
  onZ(g, c, P, 700, () => { O.windowPane(g, X7 + 260, -420, 440, 560, L * hz(700), night, night, t); });
  onZ(g, c, P, 160, () => {
    halo(g, X7 - 120, -120, 360, 0.3 * L * wr);
    R.notebook(g, X7 - 120, 0, 520, L, wr);
    halo(g, X7 - 120, -330, 240, 0.45 * L * fwd, '141,181,255');
    O.tentCard(g, X7 - 120, -110, 220, 180, L * fwd, 1, fwd);
  });
  OPT.forEach((o, i) => {
    const at0 = [T.skill, T.business, T.putting][i], k = env(t, at0 - 0.3, at0 + 0.9, 0.2);
    onZ(g, c, P, 120, () => { if (k <= 0.01) return; const x = X7 - 380 + i * 260, y = -560; g.save(); g.globalAlpha *= k; halo(g, x, y, 150, 0.4 * L, '141,181,255'); g.fillStyle = D.col(D.K.deep, L * 1.3); D.rrect(g, x - 80, y - 80, 160, 160, 34); g.fill(); g.strokeStyle = `rgba(141,181,255,${0.7 * L})`; g.lineWidth = 3; g.stroke(); const fn = o.ic === 'book' ? R.iconBook : o.ic === 'rocket' ? R.iconRocket : R.iconKey; fn(g, x, y, 1.3, D.K.card); g.restore(); });
  });
};

/* ---------------------------------------------------------------- 8: an extra hour is only worth something when you know what goes in it */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4 || t > LE(8) + 1.8) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, into = sm(t, T.goes - 0.5, T.goes + 0.3), fill = sm(t, T.goes, T.goes + 0.8), worth = pulse(t, T.worth, 0.5);
  if (P === 'B') { spot(g, c, t, X8, 160, 400, lt, 91, -1900); K3.pool(g, c, X8, 160, 440, 0.55 * lt * (0.6 + 0.4 * fill), '141,181,255'); }
  onZ(g, c, P, 160, () => {
    halo(g, X8, -330, 420, (0.25 + 0.4 * fill + 0.2 * worth) * L, '141,181,255');
    Pl.plinth(g, X8, 0, 380, 150, L);
    Pl.glassCase(g, X8, -150, 420, 520, 0.9, L);
    const y = mix(-1100, -330, into);
    if (into > 0.003) { O.tentCard(g, X8, y, 220, 180, L, 1, fill); }
    if (fill > 0.01) V.lighter(g, () => D.glowDot(g, X8, -400, 320, 0.35 * fill * L, '57,125,255'));
    D.pill(g, X8, -740, '1 HOUR', L, 1, 28, fill > 0.5);
  });
};

/* ---------------------------------------------------------------- 9: don't just wake up earlier... give your extra time a purpose (05:00, and the card beside it) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(8) - 0.4) return;
  const lt = flick(t, LS(9) - 0.35), L = lt, pur = sm(t, T.purpose - 0.3, T.purpose + 0.6), fade = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') { spot(g, c, t, X9, 140, 420, lt * fade, 101, -2000); K3.pool(g, c, X9, 140, 460, 0.6 * lt * fade, '141,181,255'); }
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= fade;
    O.nightstand(g, X9, 0, 520, 330, L);
    halo(g, X9 - 110, -440, 260, 0.3 * L);
    Mo.alarm(g, X9 - 110, -330, 0.9, '05:00', L, 0, 0, t);
    halo(g, X9 + 140, -440, 300, (0.3 + 0.4 * pur) * L, '141,181,255');
    O.tentCard(g, X9 + 140, -330, 210, 175, L, 1, pur);
    glints(g, t, [[X9 + 140, -520, 20], [X9 - 110, -470, 14]], L * pur, 3);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus hour cubes drifting in the dark */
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
    // far hour cubes drifting in the dark
    g.globalAlpha = (d.blue ? 0.3 : 0.2) * fa; R.cube(g, 0, 0, w * 0.7, 0.8, d.blue ? 0.6 : 0.1); g.globalAlpha = 1;
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(1) - 0.4, LE(1) + 0.6, 0.5);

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
  {lines: [line(0, [['Up', 'up'], ['at', 'at'], ['five.', 'five']])], accent: ['five.'], out: LE(0) + 0.15, y: 250, Z: 116},
  {lines: [line(3, [['Five', 'five'], ['a.m.', 'am']]), line(3, [["isn't", "isn't"], ['magic.', 'magic']])], accent: ['magic.'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['What', 'what'], ["it's", "it's"], ['for.', 'for']])], accent: ['for.'], out: LE(6) + 0.15, y: 260, Z: 112},
  {lines: [line(7, [['Decide', 'decide'], ['the', 'the']]), line(7, [['night', 'night'], ['before.', 'before']])], accent: ['before.'], out: LE(7) - 3.2, y: 240, Z: 108},
  {lines: [line(9, [['Give', 'give'], ['it', 'your']]), line(9, [['a', 'a'], ['purpose.', 'purpose']])], accent: ['purpose.'], out: AT - 0.35, y: 250, Z: 116},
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
    const s = proj(cam(FLY0), X9 + 140, -520, 140);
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
export const XHour: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="xhour" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
