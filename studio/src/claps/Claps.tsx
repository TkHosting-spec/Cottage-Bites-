/* WHEN NOBODY CLAPS (@themhos short, Confidence Accelerator). Cryothum-style standard: solid lit objects with the house glow on one
 * glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects
 * only. A trophy in an empty hall; trainers and a phone hovering over POST; a finished tower and a phone reading zero; the trophy
 * shrinking as the light narrows; two identical walls and an applause meter that stays dark; your lamp switched off from a switch out
 * in the audience; savings, a shop with no orders and a pot on the wheel, each in a dim case; a notebook, a tally and a list you tick
 * yourself; an hourglass while one seat lights up late; the trophy lit for no one. */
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
export const CLAPS_SECONDS = AT + SHUT.end;
export const T = {
  proud: wd(0, 'proud', 0.5), nobody: wd(0, 'nobody', 0.6),
  post: wd(1, 'post', 0.8),
  big: wd(2, 'big', 0.3), checked: wd(2, 'checked', 0.6),
  smaller: wd(3, 'smaller', 0.9),
  work: wd(4, 'work', 0.2), effort: wd(4, 'effort', 0.5), applause: wd(4, 'applause', 0.9),
  notice: wd(5, 'notice', 0.4), control: wd(5, 'control', 0.7), notyou: wd(5, 'not#2', 0.9),
  invisible: wd(6, 'invisible', 0.2), savings: wd(6, 'savings', 0.35), business: wd(6, 'business', 0.6), skill: wd(6, 'skill', 0.85),
  score: wd(7, 'score', 0.3), write: wd(7, 'write', 0.5), tick: wd(7, 'tick', 0.8),
  late: wd(8, 'late', 0.9),
  proud2: wd(9, 'proud', 0.3), work2: wd(9, 'work', 0.5),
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

/* ---------------------------------------------------------------- shared: the empty hall (rows of seats behind the stage) */
const hall = (g: G, c: Cam, P: Pass, x: number, L: number, rows = 3, rim = 0, lateLit = -1) => {
  for (let r = rows - 1; r >= 0; r--) {
    const z = 620 + r * 260;
    onZ(g, c, P, z, () => {
      for (let i = -4; i <= 4; i++) {
        const sx = x + i * 190 + (r % 2) * 95, lit = i === 1 && r === 0 ? lateLit : 0;
        if (lit > 0.01) halo(g, sx, -110, 220, 0.5 * L * lit);
        D.seat(g, sx, 0, 2.3, L * hz(z) * (0.75 + 0.6 * Math.max(0, lit)), rim + 1.4 * Math.max(0, lit));
      }
    });
  }
};

/* ---------------------------------------------------------------- 0: would you still be proud... if nobody ever found out? (a trophy in an empty hall) */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, proud = pulse(t, T.proud, 0.5), nob = sm(t, T.nobody - 0.2, T.nobody + 0.6);
  if (P === 'B') { spot(g, c, t, X0, 140, 340, lt, 11, -1900); K3.pool(g, c, X0, 140, 380, 0.55 * lt, '170,200,255'); K3.cast(g, c, X0, 150, 300, 300, 0.5 * lt); }
  hall(g, c, P, X0, L * (1 - 0.45 * nob), 3, 0.25 * (1 - nob));
  onZ(g, c, P, 140, () => {
    halo(g, X0, -560, 420, (0.3 + 0.25 * proud) * L);
    Pl.plinth(g, X0, 0, 300, 360, L);
    Pl.trophy(g, X0, -360, 2.1, L, 0.4 + 0.6 * proud, 0.15);
    glints(g, t, [[X0 - 70, -640, 22], [X0 + 90, -520, 16]], L * (0.4 + proud), 2);
  });
};

/* ---------------------------------------------------------------- 1: you finished a workout, and part of you wanted to post it */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, k = sm(t, LS(1) - 0.3, LS(1) + 0.4), ph = sm(t, LS(1) + 0.3, LS(1) + 1.0), hov = sm(t, T.post - 0.3, T.post + 0.3);
  if (P === 'B') { spot(g, c, t, X1 - 260, 160, 340, lt, 21, -1800); K3.pool(g, c, X1 - 260, 160, 380, 0.5 * lt, '170,200,255'); K3.pool(g, c, X1 + 260, 90, 360, 0.4 * lt * ph, '170,200,255'); }
  // the trainers, still warm from the run
  onZ(g, c, P, 160, () => { halo(g, X1 - 280, -120, 320, 0.3 * L * k); D.floorShadow(g, X1 - 280, 0, 300, 0.5 * L * k); O.trainer(g, X1 - 360, 0, 1.05 * k, L, 1); O.trainer(g, X1 - 190, 0, 1.0 * k, L * 0.9, 1); });
  // the phone: the photo, and the POST button the cursor keeps hovering over
  onZ(g, c, P, 90, () => {
    rise(g, ph, 900, () => {
      halo(g, X1 + 250, -420, 460, 0.3 * L);
      D.phone(g, X1 + 250, -40, 360, 720, L, (s, w, h) => {
        s.fillStyle = 'rgba(23,29,41,1)'; s.fillRect(0, 0, w, h);
        const pg = s.createLinearGradient(0, 70, 0, 430); pg.addColorStop(0, 'rgba(57,125,255,0.35)'); pg.addColorStop(1, 'rgba(23,29,41,1)');
        s.fillStyle = pg; D.rrect(s, 24, 70, w - 48, 360, 18); s.fill();
        O.trainer(s, w / 2, 360, 0.62, 1, 1);
        s.fillStyle = D.K.mid; s.font = '500 24px InterTightR'; s.textAlign = 'left'; s.fillText('Morning run. 5 km.', 28, 480);
        const b = 0.5 + 0.5 * hov; s.fillStyle = `rgba(57,125,255,${0.55 + 0.45 * b})`; D.rrect(s, 28, h - 150, w - 56, 80, 40); s.fill();
        s.fillStyle = D.K.white; s.font = '600 32px InterTightR'; s.textAlign = 'center'; s.fillText('POST', w / 2, h - 98);
      });
      const cx2 = mix(X1 + 420, X1 + 280, hov) + 8 * Math.sin(t * 2.3), cy2 = mix(-260, -130, hov) + 6 * Math.sin(t * 1.7);
      V.cursor(g, cx2, cy2, 1.5, L, 0);
    });
  });
};

/* ---------------------------------------------------------------- 2: you finished something big, then checked who noticed */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt, big = sm(t, T.big - 0.4, T.big + 0.5), chk = sm(t, T.checked - 0.3, T.checked + 0.4), spin = t * 6;
  if (P === 'B') { spot(g, c, t, X2 - 240, 420, 460, lt, 31, -2000); K3.pool(g, c, X2 - 240, 420, 520, 0.5 * lt * big, '170,200,255'); K3.cast(g, c, X2 - 240, 430, 420, 520, 0.5 * lt * big); }
  // something big: a tower of glass blocks, the last one landing
  onZ(g, c, P, 420, () => {
    halo(g, X2 - 240, -520, 520, 0.3 * L * big);
    for (let i = 0; i < 6; i++) { const land = i < 5 ? 1 : drop(t, T.big - 0.3, 0.36); if (land <= 0) continue; const y = -i * 170 - (1 - land) * 600; O.brick(g, X2 - 240, y, 380, 160, L * hz(420), i === 5 ? pulse(t, T.big + 0.1, 0.4) : 0.25, i < 5 ? 1 : clamp(land * 3)); }
  });
  // the phone: zero, zero, zero
  onZ(g, c, P, 80, () => {
    rise(g, chk, 900, () => {
      halo(g, X2 + 260, -400, 440, 0.3 * L);
      D.phone(g, X2 + 260, -40, 340, 680, L, (s, w, h) => {
        s.fillStyle = 'rgba(23,29,41,1)'; s.fillRect(0, 0, w, h);
        s.save(); s.translate(w / 2, 120); s.rotate(spin); s.strokeStyle = 'rgba(141,181,255,0.8)'; s.lineWidth = 5; s.beginPath(); s.arc(0, 0, 22, 0, 4.4); s.stroke(); s.restore();
        [['Likes', 210], ['Comments', 320], ['Views', 430]].forEach(([lb, y]) => {
          s.fillStyle = 'rgba(42,52,72,1)'; D.rrect(s, 22, (y as number) - 50, w - 44, 84, 16); s.fill();
          s.fillStyle = D.K.line; s.font = '500 26px InterTightR'; s.textAlign = 'left'; s.fillText(lb as string, 44, (y as number) + 2);
          s.fillStyle = D.K.card; s.font = '300 48px InterTightR'; s.textAlign = 'right'; s.fillText('0', w - 44, (y as number) + 8);
        });
      });
    });
  });
};

/* ---------------------------------------------------------------- 3: nobody did. and suddenly it felt smaller */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, sh = sm(t, T.smaller - 0.6, T.smaller + 0.7), sc = mix(2.4, 1.0, sh), cone = mix(1, 0.45, sh);
  if (P === 'B') { spot(g, c, t, X3, 140, 380 * cone, lt * (1 - 0.3 * sh), 41, -1900); K3.pool(g, c, X3, 140, 420 * cone, 0.55 * lt, '170,200,255'); }
  hall(g, c, P, X3, L * 0.6, 2, 0);
  onZ(g, c, P, 140, () => {
    halo(g, X3, -300 - 200 * (1 - sh), 380 * cone, 0.3 * L * (1 - 0.5 * sh));
    Pl.plinth(g, X3, 0, 300, 240, L);
    Pl.trophy(g, X3, -240, sc, L * (1 - 0.25 * sh), 0.3 * (1 - sh), 0);
  });
};

/* ---------------------------------------------------------------- 4: same work. same effort. just no applause */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, w1 = sm(t, T.work - 0.5, T.work + 0.3), w2 = sm(t, T.effort - 0.5, T.effort + 0.3), ap = sm(t, T.applause - 0.3, T.applause + 0.2);
  const lvl = 0.07 * pulse(t, T.applause + 0.1, 0.25);
  if (P === 'B') { spot(g, c, t, X4 - 280, 200, 300, lt, 51, -1800); spot(g, c, t, X4 + 120, 200, 300, lt * w2, 52, -1800); K3.pool(g, c, X4 - 280, 200, 320, 0.45 * lt, '170,200,255'); K3.pool(g, c, X4 + 120, 200, 320, 0.45 * lt * w2, '170,200,255'); }
  // two identical walls of work
  for (const [dx, k, sd] of [[-280, w1, 0], [120, w2, 3]] as [number, number, number][]) {
    onZ(g, c, P, 200, () => { halo(g, X4 + dx, -300, 300, 0.25 * L * k); for (let i = 0; i < 4; i++) { const a = clamp(k * 4 - i); if (a <= 0) continue; O.brick(g, X4 + dx, -i * 150 - (1 - a) * 200, 300, 140, L, 0.2 + 0.2 * ((i + sd) % 2), a); } });
  }
  // the applause meter: stays dark
  onZ(g, c, P, 120, () => { if (ap <= 0.003) return; g.save(); g.globalAlpha *= ap; halo(g, X4 + 420, -320, 260, 0.2 * L); Pl.meter(g, X4 + 420, 0, 620, lvl, L, 14); D.pill(g, X4 + 420, -680, 'APPLAUSE', L * ap, 1, 26); g.restore(); });
};

/* ---------------------------------------------------------------- 5: if you need someone to notice... they control how you feel. not you */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, notice = sm(t, T.notice - 0.3, T.notice + 0.4), ctl = sm(t, T.control - 0.2, T.control + 0.35), notYou = sm(t, T.notyou - 0.2, T.notyou + 0.5);
  const flip = mix(1, -1, ctl), on = 1 - ctl * (1 - 0.5 * notYou);
  if (P === 'B') { spot(g, c, t, X5 - 260, 150, 320, lt * on, 61, -1800); K3.pool(g, c, X5 - 260, 150, 340, 0.5 * lt * on, '170,200,255'); spot(g, c, t, X5 + 330, 820, 380, lt * notice, 62, -2100); }
  hall(g, c, P, X5 + 200, L * 0.7, 2, 0);
  // the switch sits out in the audience, not on your stage
  onZ(g, c, P, 760, () => { if (notice <= 0.003) return; halo(g, X5 + 330, -330, 320, 0.35 * L * notice); O.toggle(g, X5 + 330, -60, 1.6, flip, L * hz(760) * notice, [ctl, ctl, ctl], 0); });
  // your lamp, on your stage
  onZ(g, c, P, 150, () => {
    const b = R.lamp(g, X5 - 260, 0, 2.4, L, on) as unknown as {x: number; y: number} | undefined;
    if (b && on > 0.01) halo(g, b.x, b.y + 60, 360, 0.55 * on * L);
    if (notYou > 0.01) D.pill(g, X5 - 260, 120, 'YOURS', L * notYou, 1, 26, true);
  });
};

/* ---------------------------------------------------------------- 6: the work that matters stays invisible: savings, a business with no customers, a skill practised alone */
const INV = [{dx: -400, z: 260, w: 'savings'}, {dx: 0, z: 520, w: 'business'}, {dx: 400, z: 260, w: 'skill'}];
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, inv = sm(t, T.invisible - 0.4, T.invisible + 0.4);
  INV.forEach((o, i) => {
    const at0 = [T.savings, T.business, T.skill][i], k = sm(t, at0 - 0.4, at0 + 0.4), x = X6 + o.dx;
    if (P === 'B') { spot(g, c, t, x, o.z, 200, lt * k * 0.7, 70 + i, -1700); K3.pool(g, c, x, o.z, 220, 0.4 * lt * k, '170,200,255'); }
    onZ(g, c, P, o.z, () => {
      const lum = L * hz(o.z) * (0.55 + 0.45 * k);
      if (k > 0.01) halo(g, x, -220, 240, 0.25 * lum);
      if (i === 0) { D.stack(g, x - 50, 0, 6, 70, 18, lum, 0.15, 1, 9); D.stack(g, x + 70, 0, 2 + 6 * sm(t, at0, at0 + 1.6), 70, 18, lum, 0.3, 1, 4); }
      if (i === 1) { K3.glassPanel(g, x - 190, -470, 380, 300, lum, 0.4); g.fillStyle = D.col(D.K.mid, lum); g.font = '500 30px InterTightR'; g.textAlign = 'center'; g.fillText('ORDERS', x, -380); g.fillStyle = D.col(D.K.card, lum); g.font = '300 110px InterTightR'; g.fillText('0', x, -230); R.desk(g, x, 0, 520, lum); }
      if (i === 2) { V.wheel(g, x, 0, 1.0, lum, t * 4); V.pot(g, x, V.WHEEL_TOP, 1.0, lum, 0.3 + 0.5 * k, 0.02 * Math.sin(t * 9), 4, 0.3 * k); }
      Pl.glassCase(g, x, 0, 340, i === 1 ? 600 : 460, 0.55 * inv, lum);
    });
  });
};

/* ---------------------------------------------------------------- 7: keep your own score. write down what you did. tick it off yourself */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, sc = sm(t, T.score - 0.3, T.score + 0.4), wr = sm(t, T.write - 0.2, T.write + 1.2), tk = sm(t, T.tick - 0.3, T.tick + 0.8);
  const n = Math.min(9, Math.floor(1 + 8 * sm(t, T.score, LE(7) + 0.4))), press = pulse((t * 2.6) % 1, 0.5, 0.12);
  if (P === 'B') { spot(g, c, t, X7, 160, 420, lt, 81, -1900); K3.pool(g, c, X7, 160, 460, 0.55 * lt, '170,200,255'); K3.cast(g, c, X7 + 200, 260, 340, 500, 0.45 * lt * tk); }
  // the list behind: rows ticked off, one by one
  onZ(g, c, P, 300, () => { halo(g, X7 + 220, -560, 380, 0.28 * L * wr); Pl.winsCard(g, X7 + 220, -560, 420, 520, wr * 2 + tk * 3, L * hz(300), tk); });
  // the open notebook and the tally counter you click yourself
  onZ(g, c, P, 110, () => {
    halo(g, X7 - 220, -120, 360, 0.3 * L * wr);
    R.notebook(g, X7 - 240, 0, 460, L, wr);
    if (sc > 0.003) { g.save(); g.globalAlpha *= sc; halo(g, X7 - 260, -330, 260, 0.35 * L * sc); V.tally(g, X7 - 300, -60, 1.25, L, n, press * sc); g.restore(); }
  });
};

/* ---------------------------------------------------------------- 8: the applause, if it comes, comes late */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4 || t > LE(8) + 1.8) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, sand = sm(t, LS(8) - 0.3, LE(8) + 0.6), late = sm(t, T.late - 0.1, T.late + 0.6);
  if (P === 'B') { spot(g, c, t, X8 - 120, 140, 300, lt, 91, -1800); K3.pool(g, c, X8 - 120, 140, 320, 0.5 * lt, '170,200,255'); spot(g, c, t, X8 + 190, 620, 220, lt * late, 92, -2000); }
  hall(g, c, P, X8, L * 0.55, 3, 0, late);
  onZ(g, c, P, 140, () => { halo(g, X8 - 120, -330, 320, 0.3 * L); Pl.hourglass(g, X8 - 120, -300, 2.3, 0, 1 - sand, sand, L, t); D.floorShadow(g, X8 - 120, 0, 200, 0.5 * L); });
};

/* ---------------------------------------------------------------- 9: learn to be proud of the work... even when nobody is watching */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(8) - 0.4) return;
  const lt = flick(t, LS(9) - 0.35), L = lt, pr = sm(t, T.proud2 - 0.3, T.proud2 + 0.8), wk = pulse(t, T.work2 + 0.2, 0.6), fade = 1 - sm(t, AT - 0.3, AT + 0.9);
  if (P === 'B') { spot(g, c, t, X9, 140, 420, lt * fade, 101, -2000); K3.pool(g, c, X9, 140, 460, 0.6 * lt * fade, '170,200,255'); K3.cast(g, c, X9, 150, 320, 320, 0.5 * lt * fade); }
  hall(g, c, P, X9, L * 0.5 * fade, 3, 0);
  onZ(g, c, P, 140, () => {
    g.save(); g.globalAlpha *= fade;
    halo(g, X9, -560, 460, (0.3 + 0.35 * pr) * L, '141,181,255');
    Pl.plinth(g, X9, 0, 300, 360, L);
    Pl.trophy(g, X9, -360, 2.1, L, 0.5 + 0.5 * pr + wk, 0.6 * pr);
    glints(g, t, [[X9 - 70, -640, 24], [X9 + 90, -520, 18], [X9 + 10, -760, 14]], L * pr, 5);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus empty seats drifting in the dark */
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
    // far, empty seats drifting in the dark (nobody in them)
    g.globalAlpha = (d.blue ? 0.32 : 0.22) * fa; D.seat(g, 0, 0, w / 80, 0.7, d.blue ? 0.6 : 0.1); g.globalAlpha = 1;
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
  {lines: [line(0, [['If', 'if'], ['nobody', 'nobody']]), line(0, [['found', 'found'], ['out?', 'out']])], accent: ['out?'], out: LE(0) + 0.15, y: 250, Z: 108},
  {lines: [line(4, [['Just', 'just'], ['no', 'no']]), line(4, [['applause.', 'applause']])], accent: ['applause.'], out: LE(4) + 0.15, y: 250, Z: 108},
  {lines: [line(5, [['Not', 'not#2'], ['you.', 'you#3']])], accent: ['you.'], out: LE(5) + 0.15, y: 260, Z: 116},
  {lines: [line(7, [['Keep', 'keep'], ['your', 'your']]), line(7, [['own', 'own'], ['score.', 'score']])], accent: ['score.'], out: LE(7) + 0.15, y: 240, Z: 108},
  {lines: [line(9, [['Proud', 'proud'], ['of', 'of']]), line(9, [['the', 'the'], ['work.', 'work']])], accent: ['work.'], out: AT - 0.35, y: 250, Z: 116},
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
    const s = proj(cam(FLY0), X9, -700, 140);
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
export const Claps: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="claps" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
