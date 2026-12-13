/* AD: CONFIDENCE ACCELERATOR (Meta traffic ad, vertical). House standard: solid lit objects with the house glow on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light, a calm human voice. Objects only.
 * One connected story, each scene handing a light to the next: an hourglass turned over for years while the START switch stays off;
 * the feeling, a meter that won't hold still, gives way to a record (a notebook that fills); a wins card and a tally of things already
 * done; the proof file (a desk drawer) catches the quote that was sent (a paper plane) and the one thing said in the meeting (a speech
 * bubble); small bricks laid as steps just outside a comfort ring while the meter finally only rises; the guide's real pages fan out,
 * "Six moves" comes forward, LEARN MORE. CTA matches the Meta button: "Click Learn More." */
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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
const AT = LE(5) + 0.95;
export const AD4_SECONDS = AT + SHUT.end;
export const T = {
  years: wd(0, 'years'), start: wd(0, 'start', 0.8), anything: wd(0, 'anything', 0.95),
  isnt: wd(1, "isn't", 0.4), record: wd(1, 'record', 0.95),
  proof: wd(2, 'proof', 0.1), done: wd(2, 'done', 0.95),
  file: wd(3, 'file', 0.3), sent: wd(3, 'sent', 0.45), quote: wd(3, 'quote', 0.5), off: wd(3, 'off', 0.65), said: wd(3, 'said', 0.75), meeting: wd(3, 'meeting', 0.95),
  small: wd(4, 'small', 0.05), reps: wd(4, 'reps', 0.2), comfort: wd(4, 'comfort', 0.55), grows: wd(4, 'grows', 0.95),
  accel: wd(5, 'accelerator', 0.2), six: wd(5, 'six', 0.45), written: wd(5, 'written', 0.65), learn: wd(5, 'learn', 0.9),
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
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, XEND = 10000;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 - 40, -470, -1100, 0], [LE(0) - 0.15, X0 + 10, -480, -990, 0],
  [LE(0) + 0.85, X1, -480, -1040, 0], [LE(1) - 0.15, X1 + 10, -470, -960, 0],
  [LE(1) + 0.85, X2, -520, -1080, 0], [LE(2) - 0.15, X2 + 10, -520, -1020, 0],
  [LE(2) + 0.85, X3, -460, -1060, 0], [LE(3) - 0.15, X3 + 10, -470, -980, 0],
  [LE(3) + 0.85, X4, -470, -1070, 0], [LE(4) - 0.15, X4 + 10, -470, -1000, 0],
  [LE(4) + 0.85, X5, -500, -1060, 0], [AT - 0.6, X5 + 10, -500, -1000, 0],
  [AT + 6.5, X5 + 10, -840, -1600, 0],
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

/* ---------------------------------------------------------------- the guide's real pages (figure-free ones, loaded once before the first frame) */
const PAGES = ['p03', 'p02', 'p04', 'p05', 'p14'];
const IM: Record<string, HTMLImageElement> = {};
const useImgs = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('ad4 pages'));
  useEffect(() => {
    let n = 0;
    PAGES.forEach((k) => {
      const im = new Image();
      const done = () => { n += 1; if (n === PAGES.length) { setOk(true); continueRender(h); } };
      im.onload = () => { IM[k] = im; done(); }; im.onerror = done;
      im.src = staticFile(`ad4/pages/${k}.jpg`);
    });
  }, [h]);
  return ok;
};

/* ---------------------------------------------------------------- 0: years waiting to feel confident before starting anything */
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = 1.0 * lt;
  const flip = sm(t, T.years - 0.1, T.years + 0.55), sand = ((t - 0.2) / 2.4) % 1;
  const twitch = spring(t, T.start - 0.05, 0.16, 16, 6) + spring(t, T.anything - 0.05, 0.12, 16, 6);
  if (P === 'B') { spot(g, c, t, X0 - 230, 120, 360, lt, 11, -1800); spot(g, c, t, X0 + 280, 60, 320, lt * 0.8, 12, -1800); K3.pool(g, c, X0, 100, 620, 0.45 * lt, '170,200,255'); K3.cast(g, c, X0 - 230, 130, 300, 220, 0.5 * lt); }
  // the calendar at the back: the pages keep going (the years)
  onZ(g, c, P, 460, () => { const d = (t * 3.2) % 28; halo(g, X0 + 40, -900, 300, 0.18 * L); D.calendar(g, X0 + 40, -900, 280, 280, 1 + Math.floor(d), L * hz(460), d % 1); });
  // the hourglass, turned over and over while nothing starts
  onZ(g, c, P, 140, () => {
    halo(g, X0 - 230, -230, 320, 0.3 * L);
    Pl.plinth(g, X0 - 230, 0, 260, 90, L);
    Pl.hourglass(g, X0 - 230, -300, 1.6, Math.PI * flip, flip > 0.5 ? sand : 1 - sand, flip > 0.5 ? 1 - sand : sand, L, t);
  });
  // the start switch, front: it twitches, but stays off
  onZ(g, c, P, 60, () => {
    halo(g, X0 + 290, -200, 260, 0.16 * L * (1 + 2 * Math.abs(twitch)));
    O.toggle(g, X0 + 290, 0, 0.7, Math.max(0, twitch), L, [0, 0, 0], 0);
    D.pill(g, X0 + 290, -380, 'START', L * sm(t, 0.6, 1.2) * 0.85, 1, 26);
  });
};

/* ---------------------------------------------------------------- 1: confidence isn't a feeling, it's a record */
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = 1.0 * lt, k = sm(t, LS(1) - 0.3, LS(1) + 0.4);
  const gone = sm(t, T.record - 0.75, T.record - 0.05), rec = sm(t, T.record - 0.6, T.record + 0.3);
  const wob = 0.5 + 0.32 * Math.sin(t * 7.3) + 0.18 * Math.sin(t * 13.1 + 1) + 0.1 * Math.sin(t * 3.1);
  if (P === 'B') { spot(g, c, t, X1, 120, 380, lt, 21, -1800); K3.pool(g, c, X1, 120, 440, (0.4 + 0.25 * rec) * lt, '170,200,255'); K3.cast(g, c, X1, 130, 340, 240, 0.5 * lt * k); }
  // the feeling: a meter that won't hold still, flickering; it fades back and away
  onZ(g, c, P, mix(120, 520, gone), () => {
    if (gone > 0.995) return;
    const fl = 0.55 + 0.45 * Math.abs(Math.sin(t * 11.7) * Math.sin(t * 4.3));
    g.save(); g.globalAlpha *= (1 - gone) * k;
    halo(g, X1 - 260 * gone, -520, 420, 0.32 * L * fl);
    Pl.plinth(g, X1 - 260 * gone, 0, 300, 90, L * hz(mix(120, 520, gone)));
    g.translate(X1 - 260 * gone, -90); g.scale(2.1, 1.25);
    Pl.meter(g, 0, 0, 640, clamp(wob), L * fl * hz(mix(120, 520, gone)), 14);
    g.restore();
  });
  // the record: a notebook that rises into the light and starts filling
  onZ(g, c, P, 100, () => {
    if (rec <= 0.003) return;
    rise(g, rec, 700, () => {
      halo(g, X1 + 40, -300, 520, 0.26 * L * rec);
      Pl.plinth(g, X1 + 40, 0, 560, 170, L);
      O.book(g, X1 + 40, -170, 1.35, L, rec, sm(t, T.record, LE(1) + 1.2));
      glints(g, t, [[X1 + 200, -300, 24]], L * pulse(t, T.record + 0.45, 0.4), 2);
    });
  });
};

/* ---------------------------------------------------------------- 2: proof of things you've already done */
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = 1.0 * lt, k = sm(t, LS(2) - 0.3, LS(2) + 0.4);
  const rows = sm(t, T.proof - 0.1, T.done + 0.2) * 3, n = Math.floor(clamp((t - T.proof + 0.1) / (T.done + 0.6 - T.proof)) * 7.99);
  const press = pulse(t, T.proof - 0.1 + (T.done + 0.6 - T.proof) / 8 * (n + 0.5), 0.07);
  if (P === 'B') { spot(g, c, t, X2 - 200, 380, 380, lt, 31, -1900); spot(g, c, t, X2 + 240, 80, 300, lt, 32, -1800); K3.pool(g, c, X2, 120, 620, 0.45 * lt, '170,200,255'); K3.cast(g, c, X2 + 240, 90, 220, 160, 0.5 * lt * k); }
  // the wins card at the back, a row lighting for each thing done
  onZ(g, c, P, 380, () => { rise(g, k, 900, () => { halo(g, X2 - 200, -620, 420, 0.3 * L * (0.5 + rows / 6)); Pl.winsCard(g, X2 - 200, -620, 520, 380, rows, L * hz(380), sm(t, T.done - 0.2, T.done + 0.4)); }); });
  // the tally, front: one click per thing you've already done
  onZ(g, c, P, 80, () => { rise(g, k, 700, () => { halo(g, X2 + 240, -260, 300, (0.25 + 0.3 * press) * L); V.tally(g, X2 + 240, 0, 1.3, L, n, press); }); });
};

/* ---------------------------------------------------------------- 3: a proof file: the quote I was putting off, one thing said in the meeting */
const DK = {x: X3, w: 760};
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = 1.0 * lt, k = sm(t, LS(3) - 0.3, LS(3) + 0.4);
  const open = sm(t, T.file - 0.2, T.file + 0.4) * (1 - 0.35 * sm(t, LE(3) - 0.2, LE(3) + 0.6));
  const fold = sm(t, T.sent - 0.35, T.sent + 0.1), fly = sm(t, T.quote - 0.05, T.off + 0.15);
  const bub = pop(t, T.said - 0.1), into = sm(t, T.meeting - 0.25, T.meeting + 0.35);
  const got = sm(t, T.off - 0.05, T.off + 0.3) + sm(t, T.meeting + 0.15, T.meeting + 0.5);
  const dx = DK.x + DK.w * 0.12, dTop = -330 + 48;
  if (P === 'B') { spot(g, c, t, DK.x, 140, 520, lt, 41, -1900); K3.pool(g, c, DK.x, 140, 560, (0.4 + 0.15 * got) * lt, '170,200,255'); K3.cast(g, c, DK.x, 150, DK.w * 0.6, 160, 0.55 * lt * k); }
  onZ(g, c, P, 140, () => {
    rise(g, k, 800, () => {
      V.desk(g, DK.x, 0, DK.w, L, open, 0);
      halo(g, dx, dTop - 40, 300, (0.15 + 0.25 * got) * L * open);
      D.pill(g, dx, dTop - 250, 'PROOF FILE', L * sm(t, T.file - 0.1, T.file + 0.3), pop(t, T.file - 0.1), 26, true);
    });
  });
  // the quote: a sheet folds into a plane and glides into the drawer
  onZ(g, c, P, 60, () => {
    if (fold <= 0.003 || fly >= 0.999) return;
    const u = fly, x = mix(DK.x - 420, dx, u), y = mix(-760, dTop - 30, u * u) - Math.sin(u * Math.PI) * 120;
    halo(g, x, y, 200, 0.3 * L * (1 - u));
    V.plane(g, x, y, mix(1.2, 0.5, u), mix(-0.1, 0.5, u), L, fold, 0, 3, 0.5);
  });
  // the meeting: one speech bubble, then it drops into the file too
  onZ(g, c, P, 60, () => {
    if (bub <= 0.003 || into >= 0.999) return;
    const x = mix(DK.x + 300, dx, into), y = mix(-820, dTop - 20, into * into);
    halo(g, x, y, 240, 0.3 * L * (1 - into));
    R.bubble(g, x, y, 260, 150, L, bub * mix(1, 0.3, into));
  });
};

/* ---------------------------------------------------------------- 4: small reps, just outside comfort, and the record grows */
const STEP = Array.from({length: 6}, (_, i) => ({dx: -470 + i * 150, h: 40 + i * 34}));
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = 1.0 * lt, k = sm(t, LS(4) - 0.3, LS(4) + 0.4);
  const ring = sm(t, T.comfort - 0.4, T.comfort + 0.3), grow = sm(t, T.reps - 0.2, T.grows + 0.6);
  const st = (i: number) => T.small - 0.1 + i * (T.grows - T.small + 0.1) / 6;
  if (P === 'B') {
    spot(g, c, t, X4 - 80, 160, 560, lt, 51, -1900); spot(g, c, t, X4 + 460, 300, 280, lt * k, 52, -1900);
    K3.pool(g, c, X4 - 80, 160, 640, 0.45 * lt, '170,200,255');
  }
  // the comfort ring on the floor: the steps sit just outside it
  if (P === 'B' && ring > 0.003) {
    const pts: number[][] = []; for (let j = 0; j <= 48 * ring; j++) { const a = (j / 48) * D.TAU; pts.push([X4 - 560 + Math.cos(a) * 150, 0, 160 + Math.sin(a) * 120]); }
    ribbon(g, c, pts, 0.55 * lt, 10, 2.4);
  }
  // the meter at the back: this time it only goes up
  onZ(g, c, P, 340, () => { rise(g, k, 900, () => { halo(g, X4 + 470, -420, 300, 0.25 * L * (0.4 + grow)); Pl.meter(g, X4 + 470, 0, 820, 0.12 + 0.8 * grow, L * hz(340), 16); }); });
  // the steps: one small brick each, the light hopping up
  onZ(g, c, P, 140, () => {
    STEP.forEach((s, i) => {
      const a = sm(t, st(i) - 0.15, st(i) + 0.15); if (a <= 0.003) return;
      const y = -(1 - drop(t, st(i) - 0.15, 0.3)) * 200;
      O.brick(g, X4 + s.dx, y, 130, s.h, L, pulse(t, st(i) + 0.2, 0.3) + 0.2, a);
      halo(g, X4 + s.dx, -s.h, 140, 0.3 * L * pulse(t, st(i) + 0.2, 0.3));
    });
  });
  if (P === 'F' && at(g, c, 140, P)) {
    const u = clamp((t - (T.small - 0.1)) / (T.grows + 0.3 - T.small)) * 5.99, i = Math.floor(u), f = u - i;
    if (t > T.small) {
      const s0 = STEP[i], s1 = STEP[Math.min(5, i + 1)];
      const x = mix(s0.dx, s1.dx, f), y = -mix(s0.h, s1.h, f) - 40 - Math.sin(f * Math.PI) * 90;
      g.save(); scr(g); g.restore(); spark(g, c, X4 + x, y, 140, 14, lt * (1 - sm(t, LE(4) + 0.3, LE(4) + 0.8)));
    }
  }
};

/* ---------------------------------------------------------------- 5: Confidence Accelerator: the real pages, fanned in depth */
const PANE = {w: 560, h: 315};
const FAN = [
  {x: X5 - 330, y: -700, z: 330, r: -0.05}, {x: X5 + 340, y: -740, z: 380, r: 0.05},
  {x: X5 - 300, y: -330, z: 200, r: 0.04}, {x: X5 + 20, y: -760, z: 470, r: -0.02}, {x: X5 + 330, y: -320, z: 220, r: -0.05},
];
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4) return;
  const lt = flick(t, LS(5) - 0.3), out = 1 - sm(t, AT - 0.4, AT + 0.5);
  const fwd = sm(t, T.six - 0.15, T.six + 0.45), gather = sm(t, T.written - 0.1, T.learn + 0.1);
  if (P === 'B') { spot(g, c, t, X5, 200, 620, lt * out, 61, -1900); K3.pool(g, c, X5, 120, 640, 0.42 * lt * out, '170,200,255'); }
  const items = FAN.map((f, i) => {
    const front = i === 0;
    const tx = front ? X5 : X5 + (i - 2) * 26, ty = front ? -500 : -520 - (5 - i) * 12, tz = front ? -40 : 40 + i * 30;
    let x = f.x, y = f.y + 20 * Math.sin(t * 0.9 + i), z = f.z, r = f.r + 0.04 * Math.sin(t * 0.6 + i * 1.7), s = 1;
    if (front) { x = mix(x, X5, fwd); y = mix(y, -500, fwd); z = mix(z, -40, fwd); r = mix(r, 0, fwd); s = mix(1, 1.14, fwd); }
    x = mix(x, tx, gather); y = mix(y, ty, gather); z = mix(z, tz, gather); r = mix(r, front ? 0 : 0.02 * (i - 2), gather);
    const dim = front ? 1 : mix(1, 0.4, fwd);
    const yaw0 = (X5 - f.x) / 340 * 0.42 + 0.05 * Math.sin(t * 0.7 + i), yaw = mix(front ? mix(yaw0, 0.1 + 0.04 * Math.sin(t * 0.8), fwd) : yaw0, front ? 0.1 : 0.25, gather);
    return {i, x, y, z, r, s, dim, yaw, k: sm(t, T.accel - 0.6 + 0.08 * i, T.accel - 0.05 + 0.08 * i)};
  }).sort((a, b) => b.z - a.z);
  items.forEach((q) => {
    if (!vis(P, q.z) || q.k <= 0.003 || !at(g, c, q.z, P)) return;
    const im = IM[PAGES[q.i]]; const L = 0.97 * lt * hz(q.z) * q.dim * out;
    rise(g, q.k, 900, () => {
      g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.scale(q.s, q.s);
      halo(g, 0, 0, PANE.w * 0.8, 0.2 * L * (q.i === 0 ? 1 + fwd : 0.6));
      const yaw = q.yaw, cyw = Math.cos(yaw);
      g.transform(cyw, Math.sin(yaw) * 0.22, 0, 1, 0, 0);
      const w = PANE.w, h = PANE.h, th = 16 * Math.sign(yaw || 1);
      for (let d = 1; d <= 3; d++) { D.rrect(g, -w / 2 - th * d / 3, -h / 2 + 4 * d, w, h, 12); g.fillStyle = D.col(D.K.navy, 1); g.fill(); g.strokeStyle = D.col(D.K.dim, L, 0.9); g.lineWidth = 2; g.stroke(); }
      D.rrect(g, -w / 2, -h / 2, w, h, 12); g.save(); g.clip();
      if (im) g.drawImage(im, -w / 2, -h / 2, w, h); else { g.fillStyle = D.col(D.K.deep, 1); g.fill(); }
      g.fillStyle = `rgba(9,11,16,${1 - L})`; g.fillRect(-w / 2, -h / 2, w, h);
      const gl = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gl.addColorStop(0, `rgba(233,238,246,${0.1 * L})`); gl.addColorStop(0.35, 'rgba(233,238,246,0)'); g.fillStyle = gl; g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
      g.strokeStyle = `rgba(141,181,255,${0.55 * L})`; g.lineWidth = 2.5; D.rrect(g, -w / 2, -h / 2, w, h, 12); g.stroke();
      g.restore();
    });
  });
  onZ(g, c, P, -40, () => { const a = sm(t, T.learn - 0.15, T.learn + 0.25) * lt * out; D.pill(g, X5, -230, 'LEARN MORE', a, pop(t, T.learn - 0.15), 30, true); });
};

/* ---------------------------------------------------------------- the thread: one light carries each scene into the next
 * (a grain of the waiting becomes the feeling; the first line of the record becomes a win; the count goes into the file;
 * the file lays the first step; the top step lights the guide) */
const HAND: [number, number[], number[]][] = [
  [0, [X0 - 230, -300, 140], [X1, -420, 120]],
  [1, [X1 + 40, -160, 100], [X2 - 200, -700, 380]],
  [2, [X2 + 240, -300, 80], [X3 + 91, -290, 140]],
  [3, [X3 + 91, -290, 140], [X4 - 470, -60, 140]],
  [4, [X4 + 280, -240, 140], [X5, -500, -40]],
];
const threads = (g: G, c: Cam, t: number, P: Pass) => {
  if (P !== 'F') return;
  HAND.forEach(([i, A, B]) => {
    const a0 = LE(i) - 0.25, a1 = LE(i) + 0.8;
    if (t < a0 || t > a1 + 0.3) return;
    const M = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 520, (A[2] + B[2]) / 2 - 80];
    const u = sm(t, a0, a1), pts: number[][] = [];
    for (let j = 0; j <= 14; j++) { const v = u - j * 0.035; if (v < 0) break; pts.push(bez(A, M, B, v)); }
    const fade = 1 - sm(t, a1, a1 + 0.3);
    if (pts.length > 1) ribbon(g, c, pts.reverse(), 0.7 * fade, 12, 3);
    const h = bez(A, M, B, u); spark(g, c, h[0], h[1], h[2], 16, fade * (0.6 + 0.4 * pulse(t, a1, 0.15)));
  });
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, threads];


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
    g.strokeStyle = d.blue ? `rgba(141,181,255,${0.18 * fa})` : `rgba(217,227,242,${0.11 * fa})`; g.lineWidth = 3; void o;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(0, -k * s2 * 0.16, s2 * 0.7, s2 * 0.2, 0, 0, D.TAU); g.stroke(); }
    g.restore();
  });
  scr(g);
};
/** how far out of focus the back layer is (1 = fully soft); the camera racks focus to the frame, the video and the flights */
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(5) - 0.4, AT + 0.6, 0.5);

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
  {lines: [line(0, [['Waiting', 'waiting'], ['to', 'to'], ['feel', 'feel']]), line(0, [['confident.', 'confident']])], accent: ['confident.'], out: LE(0) + 0.15, y: 250, Z: 104},
  {lines: [line(1, [["It's", "it's"], ['a', 'a#2'], ['record.', 'record']])], accent: ['record.'], out: LE(1) + 0.15, y: 260, Z: 112},
  {lines: [line(3, [['A', 'a'], ['proof', 'proof'], ['file.', 'file']])], accent: ['file.'], out: T.sent - 0.1, y: 260, Z: 108},
  {lines: [line(4, [['The', 'the'], ['record', 'record'], ['grows.', 'grows']])], accent: ['grows.'], out: LE(4) + 0.15, y: 260, Z: 108},
  {lines: [line(5, [['Confidence', 'confidence']]), line(5, [['Accelerator.', 'accelerator']])], accent: ['Accelerator.'], out: AT - 0.35, y: 240, Z: 108},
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
    const s = proj(cam(FLY0), X5, -500, -40);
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
export const Ad4: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const fontsOk = useReelFonts();
  const imgsOk = useImgs();
  const ready = fontsOk && imgsOk;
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="ad4" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
