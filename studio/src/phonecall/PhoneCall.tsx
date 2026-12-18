/* LEARN TO STAY WITH THE WORK (@themhos short, Focus OS: "what would you do without your phone?"). Cryothum-style standard: solid lit
 * objects with the house glow on one glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the
 * light, a calm human voice. Objects only (no hands). The work screen and the phone beside it through a 9-to-5 stopwatch; the task gets
 * tricky and a tether pulls the phone in; an email, a spreadsheet and two quiet seconds each swapped for the phone; a door whose exit is
 * the phone; the phone quiet on a plinth next to a 0.4 s stopwatch; steps that grow with each escape; a long line that goes flat in the
 * middle; the phone shut behind a door far back while two ten-minute timers run; the bar filling, steady; the work lit while the phone
 * calls from the dark. */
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
export const PHONECALL_SECONDS = AT + SHUT.end;
export const T = {
  full: wd(0, 'full', 0.3), hard: wd(0, 'hard', 0.95),
  tricky: wd(1, 'tricky', 0.5), reaching: wd(1, 'reaching', 0.95),
  email: wd(2, 'email', 0.1), messages: wd(2, 'messages', 0.25), spreadsheet: wd(2, 'spreadsheet', 0.45), scroll: wd(2, 'scroll', 0.6), seconds: wd(2, 'seconds', 0.8), video: wd(2, 'video', 0.95),
  way: wd(3, 'way', 0.55), out: wd(3, 'out', 0.62), there: wd(3, 'there', 0.95),
  problem: wd(4, 'problem', 0.55), fast: wd(4, 'fast', 0.75), reach: wd(4, 'reach', 0.85),
  escape: wd(5, 'escape', 0.3), harder: wd(5, 'harder', 0.95),
  business: wd(6, 'business', 0.35), skill: wd(6, 'skill', 0.45), project: wd(6, 'project', 0.55), boring: wd(6, 'boring', 0.7), middle: wd(6, 'middle', 0.85),
  room: wd(7, 'room', 0.5), ten: wd(7, 'ten', 0.6), then: wd(7, 'then', 0.85),
  staying: wd(8, 'staying', 0.5),
  work: wd(9, 'work', 0.4), calling: wd(9, 'calling', 0.95),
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
  [0, X0 - 20, -470, -1100, 0], [LE(0) - 0.15, X0, -460, -990, 0],
  [LE(0) + 0.85, X1, -460, -1040, 0], [LE(1) - 0.15, X1 + 20, -440, -950, 0],
  [LE(1) + 0.85, X2, -440, -1050, 0], [LE(2) - 0.15, X2 + 10, -430, -980, 0],
  [LE(2) + 0.85, X3, -470, -1080, 0], [LE(3) - 0.15, X3 + 10, -460, -1000, 0],
  [LE(3) + 0.85, X4, -430, -1030, 0], [LE(4) - 0.15, X4 + 20, -420, -960, 0],
  [LE(4) + 0.85, X5, -460, -1060, 0], [LE(5) - 0.15, X5 + 10, -450, -990, 0],
  [LE(5) + 0.85, X6, -480, -1100, 0], [LE(6) - 0.15, X6 + 10, -470, -1020, 0],
  [LE(6) + 0.85, X7, -450, -1040, 0], [LE(7) - 0.15, X7 + 20, -440, -970, 0],
  [LE(7) + 0.85, X8, -460, -1050, 0], [LE(8) - 0.15, X8, -450, -960, 0],
  [LE(8) + 0.85, X9, -470, -1070, 0], [AT - 0.6, X9 + 20, -470, -990, 0],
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

/* ---------------------------------------------------------------- shared: the phone, lying on the stage (glows and buzzes when it calls) */
const callPhone = (g: G, x: number, y: number, w: number, L: number, buzz: number, t: number, lit = 0) => {
  const jx = Math.sin(t * 61) * 5 * buzz, h = w * 2;
  if (lit + buzz > 0.01) halo(g, x, y - h / 2, w * 1.6, (0.25 * lit + 0.45 * buzz) * L, '141,181,255');
  D.phone(g, x + jx, y, w, h, L, (s, sw, sh) => {
    s.fillStyle = `rgba(23,29,41,1)`; s.fillRect(0, 0, sw, sh);
    const a = clamp(lit + buzz); if (a <= 0.01) return;
    s.fillStyle = `rgba(57,125,255,${0.35 * a})`; s.fillRect(0, 0, sw, sh);
    for (let i = 0; i < 3; i++) { s.fillStyle = `rgba(233,238,246,${0.8 * a})`; D.rrect(s, sw * 0.1, sh * (0.18 + i * 0.16), sw * 0.8, sh * 0.11, sw * 0.05); s.fill(); }
  });
  if (buzz > 0.01) V.lighter(g, () => { for (let k = 0; k < 2; k++) { const u = ((t * 1.6 + k * 0.5) % 1); g.strokeStyle = `rgba(141,181,255,${0.5 * buzz * (1 - u) * L})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y - h / 2, w * (0.7 + u * 0.6), h * (0.62 + u * 0.4), 0, 0, D.TAU); g.stroke(); } });
};

/* ---------------------------------------------------------------- 0: one full work day without picking up your phone every time something gets hard */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt, day = sm(t, T.full - 0.2, LE(0)), hard = pulse(t, T.hard, 0.35);
  if (P === 'B') { spot(g, c, t, X0 - 120, 160, 420, lt, 11, -1900); K3.pool(g, c, X0 - 120, 160, 460, 0.5 * lt, '170,200,255'); }
  // the working day behind: a stopwatch sweeping nine to five
  onZ(g, c, P, 600, () => { halo(g, X0 + 330, -880, 250, 0.2 * L); M5.stopwatch(g, X0 + 330, -880, 170, L * hz(600), day, '9–5', 0.2); });
  // the work and the phone beside it
  onZ(g, c, P, 160, () => {
    halo(g, X0 - 160, -400, 420, (0.25 + 0.25 * hard) * L);
    V.screen(g, X0 - 160, 0, 560, 380, L, 0.35 + 0.1 * day, 0);
    callPhone(g, X0 + 300, 0, 120, L, hard, t, 0);
  });
};

/* ---------------------------------------------------------------- 1: the task gets tricky... and your hand's already reaching (the pull) */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, tr = sm(t, T.tricky - 0.3, T.tricky + 0.3), pull = sm(t, T.reaching - 0.6, T.reaching + 0.4);
  if (P === 'B') { spot(g, c, t, X1 - 200, 180, 360, lt, 21, -1900); K3.pool(g, c, X1 - 200, 180, 400, 0.5 * lt, '170,200,255'); K3.pool(g, c, X1 + 260, 100, 300, 0.5 * lt * pull, '141,181,255'); }
  onZ(g, c, P, 180, () => {
    halo(g, X1 - 200, -400, 400, 0.25 * L);
    V.screen(g, X1 - 200, 0, 520, 360, L, 0.42, 0);
    // the tricky bit: a red-free warning stripe on the screen (a stuck progress bar flashing)
    alpha(g, tr * (0.5 + 0.5 * Math.sin(t * 9)), () => { g.strokeStyle = `rgba(141,181,255,${0.9 * L})`; g.lineWidth = 6; D.rrect(g, X1 - 470, -500, 540, 360, 18); g.stroke(); });
  });
  // the phone slides toward you and the tether between the work and the phone pulls taut
  onZ(g, c, P, 100, () => {
    const x = mix(X1 + 360, X1 + 200, pull), y = 0;
    M5.tether(g, X1 - 60, -300, x, y - 140, L * (0.4 + 0.6 * pull), mix(120, 10, pull), 0, t, 3);
    callPhone(g, x, y, 130 * (1 + 0.15 * pull), L, 0.6 * pull, t, 0.4 * pull);
  });
};

/* ---------------------------------------------------------------- 2: hard email? messages. boring spreadsheet? scroll. two quiet seconds? a video */
const PAIRS = [{k: 'email', dx: -360}, {k: 'spreadsheet', dx: 0}, {k: 'seconds', dx: 360}];
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt;
  const ats = [[T.email, T.messages], [T.spreadsheet, T.scroll], [T.seconds, T.video]];
  if (P === 'B') PAIRS.forEach((q, i) => { const k = sm(t, ats[i][0] - 0.4, ats[i][0] + 0.2); spot(g, c, t, X2 + q.dx, 200, 220, lt * k, 31 + i, -1800); K3.pool(g, c, X2 + q.dx, 200, 240, 0.45 * lt * k, '170,200,255'); });
  PAIRS.forEach((q, i) => {
    const [a0, a1] = ats[i], k = sm(t, a0 - 0.4, a0 + 0.2), esc = sm(t, a1 - 0.3, a1 + 0.3), x = X2 + q.dx;
    onZ(g, c, P, 200, () => {
      if (k <= 0.003) return;
      g.save(); g.globalAlpha *= k;
      // the hard thing, lifting away as the phone takes its place
      g.save(); g.globalAlpha *= 1 - 0.75 * esc; g.translate(0, -60 * esc);
      if (i === 0) M5.envelope(g, x, -330, 240, L, 0);
      if (i === 1) { K3.glassPanel(g, x - 130, -470, 260, 220, L, 0.3); g.strokeStyle = `rgba(201,209,222,${0.5 * L})`; g.lineWidth = 2; for (let r = 1; r < 5; r++) { g.beginPath(); g.moveTo(x - 120, -470 + r * 44); g.lineTo(x + 120, -470 + r * 44); g.stroke(); } for (let cc = 1; cc < 4; cc++) { g.beginPath(); g.moveTo(x - 130 + cc * 65, -460); g.lineTo(x - 130 + cc * 65, -260); g.stroke(); } }
      if (i === 2) { g.strokeStyle = `rgba(201,209,222,${0.6 * L})`; g.lineWidth = 3; g.setLineDash([10, 10]); D.rrect(g, x - 110, -460, 220, 200, 18); g.stroke(); g.setLineDash([]); }
      g.restore();
      // the escape
      callPhone(g, x, mix(60, 0, esc), 110, L * esc, 0, t, esc);
      g.restore();
    });
  });
};

/* ---------------------------------------------------------------- 3: you don't need the phone. you need a way out. it's always right there */
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt, way = sm(t, T.way - 0.3, T.out + 0.3), there = pulse(t, T.there, 0.5);
  if (P === 'B') { spot(g, c, t, X3, 300, 420, lt, 41, -2000); K3.pool(g, c, X3, 300, 460, 0.5 * lt * (0.5 + 0.5 * way), '141,181,255'); K3.cast(g, c, X3, 310, 300, 600, 0.45 * lt * way); }
  // the door: the phone screen is its glowing exit
  onZ(g, c, P, 300, () => {
    halo(g, X3, -400, 420, (0.25 + 0.35 * way) * L, '141,181,255');
    R.door(g, X3, 0, 360, 720, L * hz(300), 0.55 * way, way);
    D.pill(g, X3, -800, 'EXIT', L * way, 1, 28, true);
  });
  onZ(g, c, P, 110, () => { callPhone(g, X3 + 300, 0, 120, L, 0.4 * there, t, 0.6 * way); });
};

/* ---------------------------------------------------------------- 4: the phone isn't the real problem. it's how fast you reach for it */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt, prob = sm(t, T.problem - 0.4, T.problem + 0.2), fast = sm(t, T.fast - 0.3, T.reach + 0.4);
  if (P === 'B') { spot(g, c, t, X4 - 240, 150, 300, lt, 51, -1800); K3.pool(g, c, X4 - 240, 150, 320, 0.45 * lt, '170,200,255'); spot(g, c, t, X4 + 240, 150, 320, lt * fast, 52, -1800); K3.pool(g, c, X4 + 240, 150, 340, 0.5 * lt * fast, '141,181,255'); }
  // the phone on a plinth: just an object, quiet
  onZ(g, c, P, 150, () => { Pl.plinth(g, X4 - 240, 0, 240, 260, L); callPhone(g, X4 - 240, -260, 110, L * (1 - 0.3 * prob), 0, t, 0); });
  // the stopwatch: how fast you go for it
  onZ(g, c, P, 150, () => { const a = 0.45 + 0.55 * fast; g.save(); g.globalAlpha *= a; halo(g, X4 + 240, -260, 300, (0.2 + 0.3 * fast) * L, '141,181,255'); M5.stopwatch(g, X4 + 240, -260, 190, L, mix(0, 0.08, fast) + 0.02 * Math.sin(t * 0.7), '0.4 s', fast); g.restore(); });
  // how fast: the phone leaves the plinth again and again (afterimages arcing toward you)
  onZ(g, c, P, 120, () => { if (fast <= 0.003) return; for (let i = 0; i < 4; i++) { const u = ((t - T.fast) * 1.4 + i * 0.25) % 1; if (u < 0) continue; const x = mix(X4 - 240, X4 + 40, u), y = -260 - Math.sin(u * Math.PI) * 220; g.save(); g.globalAlpha *= fast * (1 - u) * 0.55; callPhone(g, x, y, 100, L, 0, t, 0.8); g.restore(); } });
};

/* ---------------------------------------------------------------- 5: every escape makes the next hard moment feel a little harder (the step grows) */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, n = sm(t, LS(5) - 0.6, T.harder + 0.3);
  if (P === 'B') { spot(g, c, t, X5, 200, 460, lt, 61, -1900); K3.pool(g, c, X5, 200, 500, 0.5 * lt, '170,200,255'); K3.cast(g, c, X5 + 100, 210, 400, 500, 0.4 * lt * n); }
  onZ(g, c, P, 200, () => {
    for (let i = 0; i < 4; i++) {
      const k = clamp(n * 4 - i); if (k <= 0) continue;
      const hgt = 150 + i * 150, x = X5 - 450 + i * 235;
      halo(g, x, -hgt / 2, 160, 0.15 * L * k);
      O.brick(g, x, 0, 210, hgt * k, L, i === 3 ? 0.6 * pulse(t, T.harder, 0.5) + 0.2 : 0.15, 1);
    }
    // the little phone at the foot of each step (every escape)
    for (let i = 0; i < 4; i++) { const k = clamp(n * 4 - i); if (k <= 0) continue; callPhone(g, X5 - 575 + i * 235, 0, 60, L * k * 0.9, 0, t, 0.3); }
  });
};

/* ---------------------------------------------------------------- 6: the work that pays off gets boring in the middle. every single time (a long flat middle) */
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt, draw = sm(t, LS(6), T.boring + 0.4), mid = sm(t, T.middle - 0.4, T.middle + 0.4);
  if (P === 'B') { spot(g, c, t, X6, 260, 560, lt, 71, -2000); K3.pool(g, c, X6, 260, 600, 0.45 * lt, '170,200,255'); }
  const pts: number[][] = [];
  const N = 40;
  for (let i = 0; i <= N * draw; i++) { const u = i / N; const y = u < 0.25 ? -200 - 520 * u : u < 0.78 ? -330 - 20 * Math.sin(u * 30) * 0.3 : -330 - 1300 * (u - 0.78) ** 1.4; pts.push([X6 - 520 + u * 1040, y, 260]); }
  if (P !== 'R') ribbon(g, c, pts, L * (P === 'F' ? 1 : 0), 18, 3.6);
  // three things that pay off, above the start
  const ats = [T.business, T.skill, T.project];
  onZ(g, c, P, 260, () => {
    ats.forEach((a0, i) => { const k = sm(t, a0 - 0.3, a0 + 0.3); if (k <= 0.003) return; const x = X6 - 420 + i * 120, y = -760; g.save(); g.globalAlpha *= k * (1 - 0.5 * mid); const fn = i === 0 ? R.iconRocket : i === 1 ? R.iconBook : R.iconKey; halo(g, x, y, 90, 0.3 * L, '141,181,255'); fn(g, x, y, 0.9, D.K.card); g.restore(); });
    // the dot crawling through the flat middle
    if (draw > 0.3) { const u = mix(0.3, 0.6, mid) + 0.02 * Math.sin(t * 2); const q = pts[Math.min(pts.length - 1, Math.floor(u * N))]; if (q) spark(g, c, q[0], q[1], 260, 16, L); }
    D.pill(g, X6, -230, 'THE MIDDLE', L * mid, 1, 26);
  });
};

/* ---------------------------------------------------------------- 7: stay. phone in another room. ten more minutes. then ten more */
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.35), L = lt, room = sm(t, T.room - 0.6, T.room + 0.3), t1 = sm(t, T.ten - 0.1, T.then - 0.1), t2 = sm(t, T.then, LE(7) + 0.9);
  if (P === 'B') { spot(g, c, t, X7 - 200, 160, 360, lt, 81, -1900); K3.pool(g, c, X7 - 200, 160, 400, 0.55 * lt, '170,200,255'); spot(g, c, t, X7 + 380, 900, 240, lt * (1 - room) * 0.6, 82, -2100); }
  // another room: the phone goes behind a door far back, and the door closes
  onZ(g, c, P, 900, () => { halo(g, X7 + 380, -380, 260, 0.15 * L); R.door(g, X7 + 380, 0, 300, 640, L * hz(900), 0.7 * (1 - room), 0.4 * (1 - room)); if (room < 0.98) callPhone(g, X7 + 380, 0, 90, L * hz(900) * (1 - room), 0.4 * (1 - room), t, 0.3); });
  // the work and two ten-minute timers
  onZ(g, c, P, 160, () => {
    halo(g, X7 - 200, -380, 400, 0.25 * L);
    V.screen(g, X7 - 200, 0, 480, 330, L, 0.45 + 0.15 * (t1 + t2), 0);
    if (t1 > 0.003 || t2 > 0.003) { halo(g, X7 + 150, -150, 200, 0.35 * L * Math.max(t1, t2) , '141,181,255'); M5.timer(g, X7 + 150, 0, 110, L, t2 > 0.003 ? 1 - t2 : 1 - t1, 0.5); }
    D.pill(g, X7 + 150, -320, t2 > 0.003 ? '+10 MIN' : '10 MIN', L * Math.max(sm(t, T.ten - 0.3, T.ten + 0.1), 0), 1, 26, t2 > 0.003);
  });
};

/* ---------------------------------------------------------------- 8: the real skill: staying when it stops being fun (the bar fills, steady) */
const sc8 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4 || t > LE(8) + 1.8) return;
  const lt = flick(t, LS(8) - 0.35), L = lt, prog = sm(t, LS(8) - 0.2, LE(8) + 0.8), stay = sm(t, T.staying - 0.3, T.staying + 0.5);
  if (P === 'B') { spot(g, c, t, X8, 160, 460, lt, 91, -1900); K3.pool(g, c, X8, 160, 500, 0.55 * lt * (0.6 + 0.4 * stay), '141,181,255'); K3.cast(g, c, X8, 170, 500, 400, 0.4 * lt); }
  onZ(g, c, P, 160, () => {
    halo(g, X8, -420, 480, (0.25 + 0.3 * stay) * L, '141,181,255');
    V.screen(g, X8, 0, 640, 420, L, 0.55 + 0.4 * prog, 0);
    glints(g, t, [[X8 + 260, -540, 18], [X8 - 240, -360, 14]], L * stay, 7);
  });
};

/* ---------------------------------------------------------------- 9: learn to stay with the work... even when your phone is calling */
const sc9 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(8) - 0.4) return;
  const lt = flick(t, LS(9) - 0.35), L = lt, call = sm(t, T.calling - 0.5, T.calling + 0.2), fade = 1 - sm(t, AT - 0.3, AT + 0.9), work = sm(t, T.work - 0.3, T.work + 0.5);
  if (P === 'B') { spot(g, c, t, X9, 160, 440, lt * fade, 101, -2000); K3.pool(g, c, X9, 160, 480, 0.6 * lt * fade, '141,181,255'); }
  onZ(g, c, P, 760, () => { g.save(); g.globalAlpha *= fade; callPhone(g, X9 + 420, 0, 90, L * hz(760) * 0.8, call * (1 - sm(t, AT - 1.2, AT - 0.4)), t, 0); g.restore(); });
  onZ(g, c, P, 160, () => {
    g.save(); g.globalAlpha *= fade;
    halo(g, X9, -420, 480, (0.3 + 0.35 * work) * L, '141,181,255');
    V.screen(g, X9, 0, 600, 400, L, 0.95, 0);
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

/* ---------------------------------------------------------------- the far layer: out-of-focus phones drifting in the dark */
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
    // far phones drifting in the dark, a few still lit
    g.globalAlpha = (d.blue ? 0.32 : 0.18) * fa; D.phone(g, 0, 0, w * 0.45, w * 0.9, 0.8, d.blue ? (s, sw, sh) => { s.fillStyle = 'rgba(57,125,255,0.5)'; s.fillRect(0, 0, sw, sh); } : undefined); g.globalAlpha = 1;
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
  {lines: [line(1, [['Already', 'already']]), line(1, [['reaching.', 'reaching']])], accent: ['reaching.'], out: LE(1) + 0.15, y: 250, Z: 112},
  {lines: [line(3, [['A', 'a'], ['way', 'way'], ['out.', 'out']])], accent: ['out.'], out: LE(3) + 0.15, y: 260, Z: 116},
  {lines: [line(4, [['How', 'how#2'], ['fast', 'fast']]), line(4, [['you', 'you'], ['reach.', 'reach']])], accent: ['reach.'], out: LE(4) + 0.15, y: 240, Z: 108},
  {lines: [line(7, [['Stay.', 'stay']])], accent: ['Stay.'], out: LE(7) - 2.2, y: 270, Z: 140},
  {lines: [line(9, [['Stay', 'stay'], ['with', 'with']]), line(9, [['the', 'the'], ['work.', 'work']])], accent: ['work.'], out: AT - 0.35, y: 250, Z: 116},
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
    const s = proj(cam(FLY0), X9, -560, 160);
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
export const PhoneCall: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="phonecall" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
