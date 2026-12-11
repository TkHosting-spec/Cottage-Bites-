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
const wd = (l: number, s: string, frac = 0.5) => { const i = W[l].findIndex((w) => norm(w[0]) === s); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(5) + 0.95;
export const AD2_SECONDS = AT + SHUT.end;
export const T = {
  twelve: wd(0, 'twelve'), tabs: wd(0, 'tabs'), chats: wd(0, 'chats'), task: wd(0, 'task'),
  busy: wd(1, 'busy'), six: wd(1, 'six'), what: wd(1, 'what'), finish: wd(1, 'finish', 0.9),
  system: wd(2, 'system'),
  spot: wd(3, 'spot'), protect: wd(3, 'protect'), plan: wd(3, 'plan'),
  short: wd(4, 'short'), practical: wd(4, 'practical'), fluff: wd(4, 'fluff'),
  the: wd(5, 'the'), focus: wd(5, 'focus'), os: wd(5, 'os'), below: wd(5, 'below', 0.9),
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
const X0 = 0, X1 = 1600, X2 = 3500, X3 = 5200, X4 = 6700, X5 = 8300, XEND = 9800;
const A = [LE(0) - 0.45, LE(1) - 0.4, LE(2) - 0.4, LE(3) - 0.35, LE(4) - 0.35];
const KEYS: [number, number, number, number, number][] = [
  [0, X0 + 10, -440, -860, 0], [A[0], X0 + 20, -445, -830, 0],
  [A[0] + 1.0, X1 - 40, -500, -1060, 0], [A[1], X1 - 30, -500, -1040, 0],
  [A[1] + 1.0, X2, -420, -1110, 0], [A[2], X2 + 10, -420, -1090, 0],
  [A[2] + 1.0, X3, -390, -790, 0], [A[3], X3 + 10, -395, -770, 0],
  [A[3] + 1.0, X4, -420, -1060, 0], [A[4], X4 + 10, -420, -1040, 0],
  [A[4] + 1.1, X5 - 130, -470, -1120, 0], [AT - 0.6, X5 - 130, -480, -1200, 0],
  [AT + 6.5, X5 - 130, -820, -1700, 0],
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

/* ---------------------------------------------------------------- 0: twelve tabs, three chats, a task from Monday */
const TABS = 12;
const lap0 = (g: G, x: number, lum: number, tabs: number, t: number) => {
  g.save(); g.translate(x, 0);
  const sg = g.createLinearGradient(-190, 0, 190, 0); sg.addColorStop(0, D.col(D.K.dim, lum)); sg.addColorStop(0.5, D.col(D.K.line, lum * 0.9)); sg.addColorStop(1, D.col(D.K.dim, lum));
  g.fillStyle = sg; g.beginPath(); g.moveTo(-210, 0); g.lineTo(210, 0); g.lineTo(190, -22); g.lineTo(-190, -22); g.closePath(); g.fill();
  D.rrect(g, -170, -352, 340, 330, 16); g.fillStyle = D.col(D.K.deep, lum); g.fill(); g.strokeStyle = D.col(D.K.line, lum, 0.85); g.lineWidth = 3; g.stroke();
  D.rrect(g, -152, -334, 304, 294, 8); g.fillStyle = D.col(D.K.navy, 1); g.fill();
  const cw = 22, gap = 3.6, x0 = -152 + 4;
  for (let i = 0; i < TABS; i++) {
    const k = clamp(tabs * TABS - i); if (k <= 0) continue;
    D.rrect(g, x0 + i * (cw + gap), -330, cw, 22 * k, 5);
    g.fillStyle = i === TABS - 1 ? D.col(D.K.glow, 1, 0.95) : D.col(D.K.line, 1, 0.55 + 0.2 * ((i * 7) % 3) / 2); g.fill();
  }
  g.fillStyle = D.col(D.K.dim, 1, 0.9); D.rrect(g, -140, -296, 280, 10, 5); g.fill();
  for (let i = 0; i < 4; i++) { const k = clamp(tabs * 1.4 - 0.3 - i * 0.25); if (k > 0) { g.fillStyle = D.col(D.K.grey, 1, 0.8); D.rrect(g, -140, -270 + i * 46, (180 + 80 * ((i * 5) % 3) / 2) * k, 22, 8); g.fill(); } }
  void t;
  g.restore();
};
const bubble = (g: G, x: number, y: number, w: number, h: number, lum: number, flip: number, t: number, seed: number) => {
  g.save(); g.translate(x, y);
  g.beginPath(); D.rrect(g, -w / 2, -h / 2, w, h, h * 0.36);
  g.moveTo(flip * (w * 0.28), h / 2 - 2); g.lineTo(flip * (w * 0.28 + 26), h / 2 + 30); g.lineTo(flip * (w * 0.28 + 52), h / 2 - 2);
  g.fillStyle = D.col(D.K.deep, lum); g.fill(); g.strokeStyle = D.col(D.K.line, lum, 0.9); g.lineWidth = 3.5; g.stroke();
  for (let i = 0; i < 3; i++) { const b = 0.5 + 0.5 * Math.sin(t * 5 + seed + i * 0.9); g.fillStyle = i === 0 ? D.col(D.K.glow, 1, 0.9) : D.col(D.K.line, lum, 0.45 + 0.5 * b); g.beginPath(); g.arc((i - 1) * w * 0.2, 0, h * 0.09 + 1.2 * b, 0, D.TAU); g.fill(); }
  g.restore();
};
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.7) return;
  const lt = flick(t, 0.1);
  const tabs = sm(t, T.twelve - 0.1, T.tabs + 0.35);
  const BUB = [{x: X0 - 280, y: -470, w: 170, h: 100, f: 1, s: 1, at: wd(0, 'three')}, {x: X0 + 300, y: -520, w: 150, h: 92, f: -1, s: 2, at: wd(0, 'three') + 0.28},
    {x: X0 + 270, y: -250, w: 160, h: 96, f: -1, s: 3, at: T.chats}];
  if (P === 'B') {
    spot(g, c, t, X0, 60, 380, lt, 31, -1750);
    K3.pool(g, c, X0, 40, 430, 0.5 * lt, '170,200,255');
    K3.cast(g, c, X0, 0, 400, 360, 0.7 * lt);
    K3.cast(g, c, X0 - 318, 100, 130, 130, 0.5 * lt * sm(t, T.task, T.task + 0.4));
  }
  if (on(P, 0) && at(g, c, 0, P)) {
    const L = 0.95 * lt * hz(0);
    lap0(g, X0, L, tabs, t);
    BUB.forEach((b) => { const k = pop(t, b.at, 0.45); if (k <= 0.01) return; g.save(); g.translate(b.x, b.y + 8 * Math.sin(t * 1.5 + b.s)); g.scale(k, k); g.translate(-b.x, -(b.y + 8 * Math.sin(t * 1.5 + b.s))); bubble(g, b.x, b.y + 8 * Math.sin(t * 1.5 + b.s), b.w, b.h, L, b.f, t, b.s); g.restore(); });
  }
  if (on(P, 120) && at(g, c, 120, P)) {
    const k = sm(t, T.task - 0.2, T.task + 0.4); if (k > 0.003) rise(g, k, 380, () => {
      const L = 0.95 * lt * hz(120);
      g.save(); g.translate(X0 - 318, 0); g.rotate(-0.05);
      D.rrect(g, -88, -250, 176, 250, 12); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.85); g.lineWidth = 3; g.stroke();
      D.rrect(g, -62, -214, 38, 38, 8); g.strokeStyle = D.col(D.K.glow, L, 0.9); g.lineWidth = 4; g.stroke();
      g.fillStyle = D.col(D.K.line, L, 0.7); D.rrect(g, -4, -208, 66, 12, 6); g.fill(); D.rrect(g, -4, -184, 44, 12, 6); g.fill();
      g.fillStyle = D.col(D.K.grey, L, 0.8); D.rrect(g, -62, -130, 124, 10, 5); g.fill(); D.rrect(g, -62, -104, 90, 10, 5); g.fill(); D.rrect(g, -62, -78, 108, 10, 5); g.fill();
      g.restore();
      if (P !== 'R') V.cobweb(g, X0 - 258, -238, 120, sm(t, T.task + 0.3, T.task + 1.2), 0.9 * lt, Math.sin(t * 1.2));
    });
  }
};

/* ---------------------------------------------------------------- 1: busy all day, and what did you finish? (a scribble over an empty DONE tray) */
const SCRIB = [[-390, -150], [-260, -520], [-170, -180], [-30, -560], [60, -120], [190, -540], [290, -170], [390, -480], [330, -360], [150, -300], [-40, -420], [-220, -330], [-330, -430]];
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.5 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35);
  const trayK = sm(t, LE(0) - 0.15, LE(0) + 0.45), scr0 = sm(t, T.busy - 0.05, T.six + 0.2), scrOut = sm(t, T.finish - 0.5, T.finish + 0.4);
  if (P === 'B') {
    spot(g, c, t, X1, 60, 460, lt, 32, -1750);
    K3.pool(g, c, X1, 40, 480, 0.5 * lt, '170,200,255');
    K3.cast(g, c, X1, 0, 540, 110, 0.55 * lt * trayK);
  }
  if (on(P, 0) && at(g, c, 0, P)) {
    const L = 0.95 * lt * hz(0) * (0.6 + 0.4 * trayK);
    rise(g, trayK, 300, () => {
      // an empty tray: a shallow open box, nothing in it
      g.beginPath(); g.moveTo(X1 - 270, -100); g.lineTo(X1 + 270, -100); g.lineTo(X1 + 240, 0); g.lineTo(X1 - 240, 0); g.closePath();
      const gr = g.createLinearGradient(0, -100, 0, 0); gr.addColorStop(0, D.col(D.K.dim, L)); gr.addColorStop(1, D.col(D.K.deep, L)); g.fillStyle = gr; g.fill();
      g.strokeStyle = D.col(D.K.line, L, 0.9); g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
      g.fillStyle = D.col(D.K.navy, 1); g.beginPath(); g.ellipse(X1, -100, 262, 16, 0, 0, D.TAU); g.fill();
      g.strokeStyle = D.col(D.K.line, L, 0.7); g.lineWidth = 3; g.stroke();
    });
    if (P === 'F') D.pill(g, X1, -190 - 6 * Math.sin(t * 1.6), 'DONE', sm(t, T.what, T.what + 0.3), pop(t, T.what, 0.4), 38, false);
  }
  if (P === 'F' && scr0 > 0.01) {
    const n = SCRIB.length, k = scr0 * (n - 1), i = Math.floor(k), u = k - i;
    const pts: number[][] = SCRIB.slice(0, i + 1).map((q) => [X1 + q[0], q[1], 0]);
    if (i < n - 1) pts.push([X1 + mix(SCRIB[i][0], SCRIB[i + 1][0], u), mix(SCRIB[i][1], SCRIB[i + 1][1], u), 0]);
    ribbon(g, c, pts, (1 - scrOut) * lt, 15, 3.4);
  }
};

/* ---------------------------------------------------------------- 2: it's a system (a switch that flips on) */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.2 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.3), k = sm(t, LE(1) - 0.05, LE(1) + 0.45);
  const on1 = sm(t, T.system - 0.15, T.system + 0.4);
  const strain = Math.sin(t * 9) * (1 - on1) * sm(t, LS(2), LS(2) + 0.6) * 0.04 * (1 - sm(t, T.system - 0.5, T.system - 0.1));
  if (P === 'B') { spot(g, c, t, X2, 20, 420, lt, 33, -1750); K3.pool(g, c, X2, 20, 480, 0.5 * lt, '170,200,255'); K3.cast(g, c, X2, 20, 470, 330, 0.65 * lt); }
  if (on(P, 20) && at(g, c, 20, P)) {
    rise(g, k, 480, () => {
      const L = 0.95 * hz(20) * lt;
      D.rrect(g, X2 - 230, -400, 460, 400, 28); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.9); g.lineWidth = 4; g.stroke();
      for (let i = 0; i < 3; i++) { const lit = clamp(on1 * 3 - i * 0.7); g.fillStyle = lit > 0.05 ? `rgba(141,181,255,${0.35 + 0.65 * lit})` : D.col(D.K.grey, L, 0.8); g.beginPath(); g.arc(X2 - 90 + i * 90, -330, 14, 0, D.TAU); g.fill(); if (lit > 0.05 && P !== 'R') V.lighter(g, () => D.glowDot(g, X2 - 90 + i * 90, -330, 60, 0.5 * lit, '141,181,255')); }
      D.rrect(g, X2 - 150, -250, 300, 120, 60); g.fillStyle = on1 > 0.02 ? `rgba(${Math.round(mix(42, 57, on1))},${Math.round(mix(52, 125, on1))},${Math.round(mix(72, 255, on1))},${0.55 + 0.45 * on1})` : D.col(D.K.dim, L); g.fill();
      g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 3; g.stroke();
      const kx = X2 - 90 + 180 * (on1 + strain);
      g.fillStyle = D.col(D.K.card, L, 1); g.beginPath(); g.arc(kx, -190, 46, 0, D.TAU); g.fill();
      if (on1 > 0.02 && P !== 'R') V.lighter(g, () => D.glowDot(g, X2 + 90, -190, 280, 0.42 * on1, '141,181,255'));
    });
  }
};

/* ---------------------------------------------------------------- 3: spot it, protect an hour, plan the day (three cards lit in order) */
const CARDS = [{x: X3 - 270, z: 70, at: () => T.spot}, {x: X3, z: 0, at: () => T.protect}, {x: X3 + 270, z: 70, at: () => T.plan}];
const icon = (g: G, i: number, x: number, L: number, lit: number, t: number) => {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = lit > 0.05 ? `rgba(190,214,255,${0.55 + 0.45 * lit})` : D.col(D.K.line, L, 0.8); g.lineWidth = 7;
  if (i === 0) { g.beginPath(); g.arc(x - 8, -178, 46, 0, D.TAU); g.stroke(); g.beginPath(); g.moveTo(x + 26, -144); g.lineTo(x + 64, -104); g.stroke(); }
  else if (i === 1) {
    g.beginPath(); g.arc(x, -150, 56, 0, D.TAU); g.stroke();
    g.beginPath(); g.moveTo(x, -150); g.lineTo(x, -190); g.moveTo(x, -150); g.lineTo(x + 28, -136); g.stroke();
    g.strokeStyle = lit > 0.05 ? `rgba(141,181,255,${0.9 * lit})` : 'rgba(0,0,0,0)'; g.beginPath(); g.arc(x, -150, 72, -Math.PI / 2, -Math.PI / 2 + D.TAU * lit); g.stroke();
  } else {
    for (let r = 0; r < 3; r++) { const y = -212 + r * 56, tk = clamp(lit * 3 - r * 0.8); g.strokeStyle = tk > 0.05 ? `rgba(190,214,255,${0.55 + 0.45 * tk})` : D.col(D.K.line, L, 0.7); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 62, y); g.lineTo(x - 36, y + 4); g.lineTo(x - 22, y - 12); g.stroke(); g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 66, y); g.stroke(); }
  }
  g.lineCap = 'butt'; void t;
};
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.3 || t > LE(4) + 0.6) return;
  const lt = flick(t, LS(3) - 0.3);
  const lit = CARDS.map((q) => sm(t, q.at() - 0.1, q.at() + 0.3));
  const out = 1 - sm(t, LE(4) - 0.25, LE(4) + 0.5);
  if (P === 'B') CARDS.forEach((q, i) => { spot(g, c, t, q.x, q.z, 210, lt * out * (0.4 + 0.6 * lit[i]), 41 + i, -1650); K3.pool(g, c, q.x, q.z, 240, 0.35 * lt * out * (0.3 + lit[i]), '170,200,255'); K3.cast(g, c, q.x, q.z, 170, 220, 0.5 * lt * out); });
  CARDS.forEach((q, i) => {
    if (!on(P, q.z) || !at(g, c, q.z, P)) return;
    const k = sm(t, LE(2) - 0.05 + 0.1 * i, LE(2) + 0.4 + 0.1 * i) * out; if (k <= 0.003) return;
    rise(g, k, 400, () => {
      const L = 0.95 * hz(q.z) * lt * (0.55 + 0.45 * lit[i]);
      D.rrect(g, q.x - 105, -330, 210, 330, 24); g.fillStyle = D.col(D.K.deep, L); g.fill();
      g.strokeStyle = lit[i] > 0.05 ? `rgba(141,181,255,${0.35 + 0.65 * lit[i]})` : D.col(D.K.line, L, 0.7); g.lineWidth = 3 + 2 * lit[i]; g.stroke();
      icon(g, i, q.x, L, lit[i], t);
      if (lit[i] > 0.02 && P !== 'R') V.lighter(g, () => D.glowDot(g, q.x, -165, 260, 0.36 * lit[i] * (1 - 0.5 * sm(t, q.at() + 0.9, q.at() + 1.6)), '141,181,255'));
    });
  });
  if (P === 'F') CARDS.slice(0, 2).forEach((q, i) => ribbon(g, c, [[q.x + 105, -165, q.z], [(q.x + CARDS[i + 1].x) / 2, -250, (q.z + CARDS[i + 1].z) / 2], [CARDS[i + 1].x - 105, -165, CARDS[i + 1].z]], lit[i + 1] * 0.7 * out, 10, 2.6));
};

/* ---------------------------------------------------------------- 4: short, practical, no fluff (a checklist that ticks itself) */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.2 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.3), k = sm(t, LE(3) - 0.05, LE(3) + 0.45);
  const tk = [sm(t, T.short, T.short + 0.3), sm(t, T.practical, T.practical + 0.3), sm(t, T.fluff, T.fluff + 0.3)];
  if (P === 'B') { spot(g, c, t, X4, 0, 400, lt, 44, -1750); K3.pool(g, c, X4, 0, 450, 0.5 * lt, '170,200,255'); K3.cast(g, c, X4, 0, 330, 480, 0.6 * lt); }
  if (on(P, 0) && at(g, c, 0, P)) {
    rise(g, k, 560, () => {
      const L = 0.95 * hz(0) * lt, y = -10 + 5 * Math.sin(t * 1.3);
      g.save(); g.translate(X4, y); g.rotate(0.02 * Math.sin(t * 0.8));
      D.rrect(g, -190, -500, 380, 500, 26); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.9); g.lineWidth = 4; g.stroke();
      g.fillStyle = D.col(D.K.dim, L, 1); D.rrect(g, -60, -520, 120, 36, 18); g.fill();
      for (let r = 0; r < 3; r++) {
        const by = -400 + r * 130;
        D.rrect(g, -140, by - 32, 64, 64, 14); g.strokeStyle = tk[r] > 0.02 ? D.col(D.K.glow, 1, 0.95) : D.col(D.K.line, L, 0.8); g.lineWidth = 5; g.stroke();
        if (tk[r] > 0.02) { g.fillStyle = `rgba(141,181,255,${0.22 * tk[r]})`; g.fill(); g.strokeStyle = `rgba(190,214,255,${tk[r]})`; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-126, by + 2); g.lineTo(-110 + 8 * tk[r], by + 18 * tk[r]); if (tk[r] > 0.45) g.lineTo(-90 + 32 * (tk[r] - 0.45) * 1.8, by - 22 * (tk[r] - 0.45) * 1.8 + 18); g.stroke(); g.lineCap = 'butt'; }
        g.fillStyle = D.col(D.K.line, L, 0.65); D.rrect(g, -40, by - 14, 150 - 30 * (r % 2), 14, 7); g.fill(); g.fillStyle = D.col(D.K.grey, L, 0.75); D.rrect(g, -40, by + 10, 100 + 20 * (r % 3), 10, 5); g.fill();
        if (tk[r] > 0.02 && P !== 'R') V.lighter(g, () => D.glowDot(g, -108, by, 120, 0.36 * tk[r] * (1 - 0.6 * sm(t, [T.short, T.practical, T.fluff][r] + 0.4, [T.short, T.practical, T.fluff][r] + 1.1)), '141,181,255'));
      }
      g.restore();
    });
  }
};

/* ---------------------------------------------------------------- 5: the guide (a drawn brand cover that floats and turns on the stage) */
const CV = {x: X5 - 40, w: 520, h: 600};
const guideCover = (g: G, w: number, h: number, t: number) => {
  const bg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); bg.addColorStop(0, '#1A2336'); bg.addColorStop(1, '#0B0E14');
  D.rrect(g, -w / 2, -h / 2, w, h, 22); g.fillStyle = bg; g.fill(); g.strokeStyle = 'rgba(201,209,222,0.85)'; g.lineWidth = 3; g.stroke();
  g.save(); D.rrect(g, -w / 2, -h / 2, w, h, 22); g.clip();
  V.lighter(g, () => D.glowDot(g, w * 0.22, -h * 0.32, w * 0.8, 0.28, '141,181,255'));
  g.restore();
  g.fillStyle = 'rgba(217,227,242,0.95)'; V.star4(g, w * 0.3, -h * 0.34, 34 + 3 * Math.sin(t * 3)); g.fill();
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(141,181,255,0.95)'; g.font = '600 24px InterTightR'; g.fillText('MILLIONAIRE HABITS OS', -w / 2 + 44, -h / 2 + 70);
  g.fillStyle = 'rgba(233,238,246,1)'; g.font = '600 56px InterTightR'; g.fillText('THE', -w / 2 + 44, -h * 0.07);
  g.font = '600 112px InterTightR'; g.fillText('FOCUS', -w / 2 + 44, -h * 0.07 + 108);
  g.fillStyle = 'rgba(141,181,255,1)'; g.fillText('OS', -w / 2 + 44, -h * 0.07 + 216);
  g.fillStyle = 'rgba(74,86,112,1)'; D.rrect(g, -w / 2 + 44, h / 2 - 70, w * 0.5, 6, 3); g.fill();
};
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.2) return;
  const lt = flick(t, LS(5) - 0.3), k = sm(t, LE(4) - 0.1, LE(4) + 0.5);
  const fa = 1 - sm(t, AT - 0.3, AT + 0.5);
  if (P === 'B') { spot(g, c, t, CV.x, 0, 440, lt, 51, -1800); K3.pool(g, c, CV.x, 0, 520, 0.55 * lt, '170,200,255'); K3.cast(g, c, CV.x, 0, CV.w * 0.9, 120, 0.5 * lt); }
  if (on(P, 0) && at(g, c, 0, P)) {
    const bob = 10 * Math.sin(t * 1.3);
    g.save(); g.translate(CV.x - 130, -400 + bob);
    g.rotate(-0.05 + 0.025 * Math.sin(t * 0.9)); g.globalAlpha = k * lt * fa;
    guideCover(g, CV.w, CV.h, t);
    g.globalAlpha = 1; g.restore();
    if (P === 'F') V.lighter(g, () => D.glowDot(g, CV.x - 130, -400 + bob, 420, 0.16 * lt * k * fa, '141,181,255'));
    if (P === 'F') D.pill(g, CV.x - 130, -50, 'LINK BELOW', sm(t, T.below - 0.15, T.below + 0.25) * fa, pop(t, T.below - 0.15), 32, false);
  }
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5];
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
    g.fillStyle = d.blue ? `rgba(141,181,255,${0.07 * fa})` : `rgba(217,227,242,${0.05 * fa})`; g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle = `rgba(42,52,72,${0.15 * fa})`;
    for (let k = 0; k < 5; k++) g.fillRect(-w / 2 + w * 0.12, -h / 2 + h * (0.16 + 0.14 * k), w * (k % 2 ? 0.5 : 0.72), h * 0.035);
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.75 - 0.45 * env(t, LS(5), AT, 0.5);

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
  {lines: [line(0, [['Twelve', 'twelve'], ['tabs.', 'tabs']])], accent: ['tabs.'], out: LE(0) + 0.1, y: 300, Z: 104},
  {lines: [line(1, [['What', 'what'], ['did', 'did'], ['you', 'you']]), line(1, [['finish?', 'finish']])], accent: ['finish?'], out: LE(1) + 0.2, y: 270, Z: 100},
  {lines: [line(2, [['System.', 'system']])], accent: ['System.'], out: LE(2) + 0.1, y: 300, Z: 112},
  {lines: [line(3, [['Spot.', 'spot']]), line(3, [['Protect.', 'protect']]), line(3, [['Plan.', 'plan']])], accent: ['Plan.'], out: LE(3) + 0.3, y: 230, Z: 104},
  {lines: [line(4, [['Short.', 'short']]), line(4, [['Practical.', 'practical']]), line(4, [['No', 'no'], ['fluff.', 'fluff']])], accent: ['fluff.'], out: LE(4) + 0.3, y: 230, Z: 96},
  {lines: [line(5, [['The', 'the']]), line(5, [['Focus', 'focus'], ['OS.', 'os']])], accent: ['OS.'], out: AT - 0.35, y: 260, Z: 100},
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
    const s = proj(cam(FLY0), CV.x - 130, -400, 0);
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
export const Ad2: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="fv" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
