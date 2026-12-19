/* THE MILLIONAIRE WHO LOOKS BROKE (@themhos short, Millionaire Mindset). Cryothum-style standard: solid lit objects with the house
 * glow on one glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human
 * voice. Objects only. A worn trainer with a fortune fading behind it; a plain car a magnifier can't read; a feed of watches, cars and
 * holidays; coins flying off one stack while one coin copies itself on the other; a jar that leaks straight into a lit showcase; a jar
 * that funds a small house that pays back; a shopfront that turns out to be only a front, and a chart that climbs; a showcase that
 * only stays lit while you feed it; months, a jar, an hourglass and the upgrade you didn't buy; a tower built brick by brick. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';

import * as V from '../firstver/draw7';
import * as K3 from '../depth/kit';
import * as Pl from '../deserve/draw3';
import * as R from '../routine/draw2';
import * as O from '../ordinary/draw6';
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
export const LOOKBROKE_SECONDS = AT + SHUT.end;
export const T = {
  millionaire: wd(0, 'millionaire', 0.4), idea: wd(0, 'idea', 0.9),
  trainers: wd(1, 'trainers', 0.15), car: wd(1, 'car', 0.45), money: wd(1, 'money', 0.85),
  watch: wd(2, 'watch', 0.2), car2: wd(2, 'car', 0.3), holidays: wd(2, 'holidays', 0.4), feed: wd(2, 'feed', 0.55), rich: wd(2, 'rich', 0.95),
  spend: wd(3, 'spend', 0.45), working: wd(3, 'working', 0.8),
  earns: wd(4, 'earns', 0.2), spends: wd(4, 'spends', 0.55), alive: wd(4, 'alive', 0.95),
  saves: wd(5, 'saves', 0.3), invests: wd(5, 'invests', 0.45), back: wd(5, 'back', 0.95),
  outside: wd(6, 'outside', 0.15), wins: wd(6, 'wins', 0.35), paper: wd(6, 'paper', 0.6), close: wd(6, 'close', 0.95),
  strangers: wd(7, 'strangers', 0.4), paying: wd(7, 'paying', 0.75), prove: wd(7, 'prove', 0.9),
  boring: wd(8, 'boring', 0.15), saving: wd(8, 'saving', 0.25), waiting: wd(8, 'waiting', 0.6), upgrading: wd(8, 'upgrading', 0.75),
  buy: wd(9, 'buy', 0.15), build: wd(9, 'build', 0.3), wealth2: wd(9, 'wealth', 0.95),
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

/* ---------------------------------------------------------------- shared: a quiet row of strangers' seats far behind the stage */
const strangers = (g: G, c: Cam, P: Pass, x: number, L: number, look = 0) => {
  const z = 900;
  onZ(g, c, P, z, () => {
    for (let i = -4; i <= 4; i++) D.seat(g, x + i * 200, 0, 2.2, L * hz(z) * 0.8, look * (0.6 + 0.4 * Math.sin(i * 1.7)));
  });
};
/** a coin that falls from y0 and lands on y1 (u: 0..1.4) */
const coinAt = (g: G, x: number, y0: number, y1: number, u: number, r: number, L: number, blue = 0.2) => { if (u <= 0 || u >= 1.4) return; const k = clamp(u); const y = mix(y0, y1, k * k) - (u > 1 ? Math.sin((u - 1) * Math.PI * 2.5) * 10 * (1.4 - u) : 0); D.coin(g, x, y, r, r * 0.26, L, blue); };

/* ---------------------------------------------------------------- 0: you've probably walked past a millionaire today... and had no idea (a worn trainer; the fortune behind it fades) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const L = flick(t, 0.05), mil = sm(t, T.millionaire - 0.3, T.millionaire + 0.7), gone = sm(t, T.idea - 0.3, T.idea + 0.6);
  if (P === 'B') { spot(g, c, t, X0, 140, 340, L, 11, -1900); K3.pool(g, c, X0, 140, 380, 0.55 * L, '170,200,255'); K3.cast(g, c, X0, 150, 300, 200, 0.5 * L); }
  onZ(g, c, P, 900, () => {
    const k = mil * (1 - 0.88 * gone);
    halo(g, X0 + 40, -620, 620, 0.32 * k * L, '141,181,255');
    alpha(g, k * hz(900), () => { [[-330, 9], [0, 15], [330, 11]].forEach(([dx, n], i) => D.stack(g, X0 + dx, 0, n, 100, 22, 0.95, 0.55, 1, i, -1)); });
  });
  onZ(g, c, P, 140, () => {
    halo(g, X0, -140, 320, 0.22 * L);
    O.trainer(g, X0 - 10, 0, 1.3, L * 0.9, 1);
  });
};

/* ---------------------------------------------------------------- 1: old trainers. ordinary car. nothing about them says money (a magnifier finds nothing) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(1) - 1.4 || t > LE(1) + 1.8) return;
  const L = flick(t, LS(1) - 0.7), tr = pop(t, T.trainers - 0.15), cr = sm(t, T.car - 0.25, T.car + 0.5), mg = sm(t, T.money - 0.9, T.money + 0.8), mA = env(t, T.money - 0.9, LE(1) + 1.4, 0.35);
  if (P === 'B') { spot(g, c, t, X1, 140, 480, L, 21, -1900); K3.pool(g, c, X1, 140, 540, 0.5 * L, '170,200,255'); K3.cast(g, c, X1 - 290, 150, 210, 150, 0.45 * L * tr); K3.cast(g, c, X1 + 170, 150, 360, 200, 0.45 * L * cr); }
  onZ(g, c, P, 140, () => {
    if (tr > 0.01) { g.save(); g.translate(X1 - 290, 0); g.scale(tr, tr); O.trainer(g, 0, 0, 0.9, L * 0.85, 1); g.restore(); }
    alpha(g, cr, () => D.car(g, X1 + 170 + (1 - cr) * 280, 0, 1.6, L * 0.7, 0, 0));
    if (mA > 0.01) {
      const mx = mix(X1 - 420, X1 + 380, mg), my = -300 + Math.sin(mg * 7) * 24;
      alpha(g, mA, () => { halo(g, mx, my, 150, 0.15 * L); Pl.magnifier(g, mx, my, 82, 0.8, L); });
    }
  });
};

/* ---------------------------------------------------------------- 2: the watch, the new car, the holidays all over their feed. which one is rich? */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(2) - 1.4 || t > LE(2) + 1.8) return;
  const L = flick(t, LS(2) - 0.7), w0 = pop(t, T.watch - 0.12), c0 = pop(t, T.car2 - 0.12, 0.5), hol = sm(t, T.holidays - 0.3, T.holidays + 0.5), feed = sm(t, T.feed - 0.3, T.feed + 0.7), rich = pulse(t, T.rich + 0.1, 0.45);
  if (P === 'B') { spot(g, c, t, X2, 140, 520, L, 31, -1900); K3.pool(g, c, X2, 140, 560, 0.55 * L, '170,200,255'); K3.cast(g, c, X2, 150, 200, 120, 0.4 * L); }
  onZ(g, c, P, 140, () => {
    halo(g, X2, -420, 380, (0.22 + 0.35 * rich) * L, '141,181,255');
    const scroll = hol * 0.95 + feed * 0.9 + 0.25 * (t - LS(2));
    D.phone(g, X2, -40, 290, 580, L, (s, sw, sh) => {
      const ch = sh * 0.42;
      for (let i = 0; i < 6; i++) {
        const y = 24 + i * (ch + 18) - scroll * (ch + 18);
        if (y > sh || y + ch < 0) continue;
        D.rrect(s, 14, y, sw - 28, ch, 16); s.fillStyle = 'rgba(23,29,41,0.95)'; s.fill();
        const k = i % 3, cx = sw / 2, cy = y + ch * 0.62;
        if (k === 0) D.watch(s, cx, cy + 30, 36, L, 10.1, 0.8);
        else if (k === 1) D.car(s, cx, cy + 22, 0.7, L, 1, 0.5);
        else { s.save(); s.translate(cx, cy - 6); s.rotate(-0.35); s.fillStyle = D.col(D.K.card, L); s.fillRect(-50, -6, 100, 12); s.fillRect(-10, -34, 20, 68); s.fillRect(-42, -16, 12, 32); s.restore(); }
        D.heart(s, sw - 48, y + 30, 11, `rgba(57,125,255,${0.6 + 0.4 * rich})`);
      }
    });
    if (w0 > 0.01) { g.save(); g.translate(X2 - 340, 0); g.scale(w0, w0); D.watch(g, 0, 0, 72, L, 10.1, 0.7 + 0.3 * rich); g.restore(); glints(g, t, [[X2 - 360, -150, 20]], L * w0, 2); }
    if (c0 > 0.01) { g.save(); g.translate(X2 + 350, 0); g.scale(c0, c0); D.car(g, 0, 0, 1.05, L, 1, 0.6); g.restore(); glints(g, t, [[X2 + 320, -80, 18]], L * c0, 4); }
  });
};

/* ---------------------------------------------------------------- 3: one has money to spend. the other has money working for them (coins fly off / one coin copies itself) */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(3) - 1.4 || t > LE(3) + 1.8) return;
  const L = flick(t, LS(3) - 0.7), sp = sm(t, T.spend - 0.2, T.spend + 1.4), wk = clamp((t - T.working + 0.1) / 1.6);
  const left = Math.round(9 - 7 * sp), right = Math.min(8, Math.pow(2, Math.floor(wk * 4)));
  if (P === 'B') { spot(g, c, t, X3 - 270, 140, 300, L, 41, -1900); spot(g, c, t, X3 + 270, 140, 300, L * (0.6 + 0.4 * sm(t, T.working - 0.3, T.working + 0.4)), 42, -1900); K3.pool(g, c, X3, 140, 560, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    Pl.plinth(g, X3 - 270, 0, 230, 200, L); Pl.plinth(g, X3 + 270, 0, 230, 200, L);
    D.stack(g, X3 - 270, -200, left, 80, 18, L * 0.9, 0.1, 1, 3, -1);
    for (let i = 0; i < 7; i++) { const u = clamp((t - T.spend - i * 0.16) / 0.9); if (u <= 0 || u >= 1) continue; const x = X3 - 270 + (i % 2 ? 1 : -1) * (60 + 420 * u), y = -200 - 18 * (8 - i) - 520 * u + 600 * u * u; alpha(g, 1 - u, () => D.coin(g, x, y, 70, 18, L, 0.1)); }
    const gl = sm(t, T.working - 0.3, T.working + 0.6);
    halo(g, X3 + 270, -320, 260, 0.35 * gl * L, '141,181,255');
    D.stack(g, X3 + 270, -200, Math.max(1, right), 80, 18, L, 0.3 + 0.5 * gl, 1, 7, right - 1);
  });
};

/* ---------------------------------------------------------------- 4: earns a lot... and spends almost all of it keeping the look alive (a leaking jar feeding a lit showcase) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(4) - 1.4 || t > LE(4) + 1.8) return;
  const L = flick(t, LS(4) - 0.7), inF = sm(t, T.earns - 0.4, T.earns + 0.3), outF = sm(t, T.spends - 0.5, T.spends + 0.3), look = pulse(t, T.alive, 0.6);
  if (P === 'B') { spot(g, c, t, X4 - 180, 140, 320, L, 51, -1900); spot(g, c, t, X4 + 300, 140, 300, L * (0.7 + 0.3 * outF), 52, -1900); K3.pool(g, c, X4, 140, 560, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const JX = X4 - 180;
    // coins pour in from above...
    for (let i = 0; i < 26; i++) { const t0 = LS(4) - 0.6 + i * 0.26, u = (t - t0) / 0.7; if (u <= 0 || u >= 1 || inF < 0.05) continue; coinAt(g, JX + Math.sin(i * 2.3) * 30, -1100, -160, u, 34, L); }
    R.jar(g, JX, 0, 150, 300, 1, L);
    // ...and straight out of the bottom, rolling to the showcase
    for (let i = 0; i < 26; i++) { const t0 = LS(4) + 0.1 + i * 0.27, u = clamp((t - t0) / 1.1); if (u <= 0 || u >= 1 || outF < 0.05) continue; const x = mix(JX + 90, X4 + 300, u); D.coin(g, x, -34 - 30 * Math.sin(u * Math.PI) * 0.5, 30, 8, L * (1 - 0.6 * u), 0.2); }
    halo(g, X4 + 300, -320, 300, (0.3 + 0.5 * look) * L, '141,181,255');
    Pl.glassCase(g, X4 + 300, 0, 260, 400, 0.8, L);
    D.watch(g, X4 + 300, -150, 60, L, 10.1, 0.6 + 0.4 * look);
  });
};

/* ---------------------------------------------------------------- 5: saves, invests, and quietly buys things that pay them back (a jar fills; a small house pays coins back) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(5) - 1.4 || t > LE(5) + 1.8) return;
  const L = flick(t, LS(5) - 0.7), sv = sm(t, T.saves - 0.2, T.invests), inv = sm(t, T.invests - 0.1, T.invests + 0.8), bk = sm(t, T.back - 0.6, T.back + 0.4);
  if (P === 'B') { spot(g, c, t, X5, 140, 480, L, 61, -1900); K3.pool(g, c, X5, 140, 520, 0.55 * L, '170,200,255'); K3.cast(g, c, X5 + 220, 150, 260, 140, 0.45 * L); }
  onZ(g, c, P, 140, () => {
    const JX = X5 - 230, HX = X5 + 230;
    for (let i = 0; i < 6; i++) coinAt(g, JX, -900, -60 - i * 26, (t - T.saves - i * 0.32) / 0.6, 34, L);
    const n = Math.round(6 * sv);
    D.stack(g, JX, -26, n, 46, 13, L, 0.25, 1, 2, -1);
    R.jar(g, JX, 0, 150, 300, 1, L);
    // invest: a ribbon of light from the jar into the house, and later coins back from the house
    if (inv > 0.01) ribbon(g, c, Array.from({length: 14}, (_, i) => bez([JX, -320, 140], [X5, -620, 140], [HX, -260, 140], (i / 13) * inv)), L * (1 - 0.6 * bk));
    halo(g, HX, -200, 300, (0.15 + 0.45 * inv) * L, '141,181,255');
    D.house(g, HX, 0, 300, L, inv);
    for (let i = 0; i < 5; i++) { const u = clamp((t - T.back + 0.4 - i * 0.3) / 0.8); if (u <= 0 || u >= 1) continue; const q = bez([HX - 60, -120], [X5, -480], [JX, -340], u); D.coin(g, q[0], q[1], 30, 8, L, 0.5); }
  });
};

/* ---------------------------------------------------------------- 6: from the outside, the first one wins. on paper, it's not even close (a facade turns to show it's only a front; a chart climbs) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(6) - 1.4 || t > LE(6) + 1.8) return;
  const L = flick(t, LS(6) - 0.7), wins = pulse(t, T.wins, 0.5), turn = sm(t, T.paper - 0.5, T.paper + 0.6), ch = sm(t, T.paper, T.close + 0.4);
  if (P === 'B') { spot(g, c, t, X6 - 200, 140, 340, L, 71, -1900); spot(g, c, t, X6 + 280, 140, 260, L * turn, 72, -1900); K3.pool(g, c, X6, 140, 560, 0.5 * L, '170,200,255'); K3.cast(g, c, X6 - 200, 150, 300, 200, 0.45 * L); }
  onZ(g, c, P, 140, () => {
    halo(g, X6 - 200, -320, 360, (0.25 + 0.4 * wins) * L * (1 - 0.6 * turn), '170,200,255');
    D.facade(g, X6 - 200 + 150 * turn, 0, 360, 520, L, Math.PI * turn * 0.98, wins);
    alpha(g, turn, () => { halo(g, X6 + 280, -330, 260, 0.35 * ch * L, '141,181,255'); Pl.chartCard(g, X6 + 280, -330, 300, 260, ch, L, t); });
  });
};

/* ---------------------------------------------------------------- 7: if success means what strangers can see, you'll keep paying to prove it (a showcase only stays lit while you feed it) */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(7) - 1.4 || t > LE(7) + 1.8) return;
  const L = flick(t, LS(7) - 0.7), see = sm(t, T.strangers - 0.3, T.strangers + 0.5);
  const feeds = [T.paying - 0.2, T.prove - 0.2, T.prove + 1.0];
  const lvl = clamp(0.25 + feeds.reduce((s, f) => s + 0.55 * sm(t, f, f + 0.25), 0) - 0.42 * (t - LS(7)));
  if (P === 'B') { spot(g, c, t, X7, 140, 380, L * (0.4 + 0.6 * lvl), 81, -1900); K3.pool(g, c, X7, 140, 420, 0.55 * L * (0.4 + 0.6 * lvl), '170,200,255'); }
  strangers(g, c, P, X7, L * (0.5 + 0.5 * see), see);
  onZ(g, c, P, 140, () => {
    halo(g, X7, -330, 330, (0.15 + 0.4 * lvl) * L, '141,181,255');
    Pl.glassCase(g, X7, 0, 300, 460, 0.8, L * (0.5 + 0.5 * lvl));
    D.watch(g, X7, -170, 70, L * (0.5 + 0.5 * lvl), 10.1, lvl);
    Pl.meter(g, X7 + 300, 0, 420, lvl, L, 12);
    feeds.forEach((f, i) => coinAt(g, X7 + 300, -1000, -440, (t - f + 0.5) / 0.5, 28, L, 0.3));
  });
};

/* ---------------------------------------------------------------- 8: building wealth looks boring. saving every month. investing, then waiting. not upgrading every time you earn more */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LS(8) - 1.4 || t > LE(8) + 1.8) return;
  const L = flick(t, LS(8) - 0.7), mo = clamp((t - T.saving + 0.2) / 2.6) * 6, wait = sm(t, T.waiting - 0.4, T.upgrading), ghost = env(t, T.upgrading - 0.3, T.upgrading + 1.3, 0.3);
  if (P === 'B') { spot(g, c, t, X8 - 230, 140, 300, L, 91, -1900); spot(g, c, t, X8 + 300, 140, 280, L, 92, -1900); K3.pool(g, c, X8, 140, 600, 0.5 * L, '170,200,255'); }
  onZ(g, c, P, 140, () => {
    const JX = X8 - 300;
    D.calendar(g, JX, -520, 150, 160, 1 + Math.floor(mo), L, mo % 1 > 0.6 && mo < 6 ? (mo % 1 - 0.6) / 0.4 : 0);
    for (let i = 0; i < 6; i++) coinAt(g, JX, -420, -50 - i * 22, (t - T.saving - 0.2 - i * 0.43) / 0.4, 30, L);
    D.stack(g, JX, -26, Math.min(6, Math.floor(mo)), 44, 12, L, 0.3, 1, 5, -1);
    R.jar(g, JX, 0, 130, 260, 1, L);
    Pl.hourglass(g, X8 - 40, -230, 1.9, 0, 1 - wait, wait, L, t);
    alpha(g, ghost, () => { V.lighter(g, () => { g.globalAlpha *= 0.4; D.car(g, X8 + 330, -40 - 40 * ghost, 1.15, 1.2, 1, 1); }); });
    D.car(g, X8 + 300, 0, 1.15, L * 0.75, 0, 0);
  });
};

/* ---------------------------------------------------------------- 9: looking rich, you can buy. being rich, you build... use it to build wealth (a bought watch dims; a tower is built brick by brick) */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(8) - 0.4) return;
  const L = flick(t, LS(9) - 0.35), buy = pulse(t, T.buy, 0.5), dim = sm(t, T.build - 0.2, T.build + 0.8), fade = 1 - sm(t, AT - 0.3, AT + 0.9), fin = sm(t, T.wealth2 - 0.3, T.wealth2 + 0.6);
  const n = Math.floor(clamp((t - T.build + 0.1) / (T.wealth2 - T.build + 0.2)) * 7);
  if (P === 'B') { spot(g, c, t, X9 + 60, 140, 380, L * fade, 101, -2000); K3.pool(g, c, X9 + 60, 140, 440, 0.6 * L * fade, '170,200,255'); K3.cast(g, c, X9 + 60, 150, 260, 300, 0.5 * L * fade); }
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= fade;
    alpha(g, 1 - 0.75 * dim, () => { Pl.plinth(g, X9 - 330, 0, 160, 140, L); D.watch(g, X9 - 330, -140, 52, L, 10.1, 0.5 + buy); });
    halo(g, X9 + 60, -480, 420, (0.15 + 0.45 * fin) * L, '141,181,255');
    for (let i = 0; i < n + 1 && i < 7; i++) { const u = i < n ? 1 : clamp(((t - T.build) % 0.5) / 0.35); const lit = i === 6 ? fin : 0.15; O.brick(g, X9 + 60 + (i % 2 ? 14 : -14), -i * 84 - (1 - u) * 260, 200, 80, L, lit, u); }
    if (fin > 0.01) { D.stack(g, X9 + 60, -7 * 84 - 8, 3, 70, 18, L, 0.8 * fin, 1, 9, 2); glints(g, t, [[X9 + 10, -680, 22], [X9 + 130, -620, 16]], L * fin, 5); }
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

/* ---------------------------------------------------------------- the far layer: out-of-focus coins drifting in the dark */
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
    // far coins drifting in the dark
    g.globalAlpha = (d.blue ? 0.3 : 0.2) * fa; D.coin(g, 0, 0, w * 0.32, w * 0.07, 0.7, d.blue ? 0.7 : 0.15); g.globalAlpha = 1;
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
  {lines: [line(0, [['No', 'no'], ['idea.', 'idea']])], accent: ['idea.'], out: LE(0) + 0.15, y: 260, Z: 116},
  {lines: [line(3, [['Money', 'money#2'], ['working', 'working']]), line(3, [['for', 'for'], ['them.', 'them']])], accent: ['working'], out: LE(3) + 0.15, y: 240, Z: 108},
  {lines: [line(6, [['Not', 'not'], ['even', 'even']]), line(6, [['close.', 'close']])], accent: ['close.'], out: LE(6) + 0.15, y: 240, Z: 108},
  {lines: [line(8, [['Wealth', 'wealth'], ['looks', 'looks']]), line(8, [['boring.', 'boring']])], accent: ['boring.'], out: LE(8) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Build', 'build#2'], ['wealth.', 'wealth']])], accent: ['wealth.'], out: AT - 0.35, y: 260, Z: 116},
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
export const LookBroke: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="lookbroke" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
