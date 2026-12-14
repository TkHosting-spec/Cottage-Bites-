/* AD 6: MAKE YOUR FIRST ONLINE DOLLAR, comment-keyword ad (TikTok + Meta engagement, vertical). House standard: solid lit objects with
 * the house glow on one glossy stage, banner stars, one continuous camera with real motion blur, headlines written by the light. Objects only.
 * The offer is stated plainly: what it is, what's inside, the price, how to get it. Nothing promised free. One connected story: an empty
 * display case where dust gathers into a question mark; the plan written down and eight glass steps lit in order; one cube picked from a
 * crowd and five speech bubbles, three ticked; three prompt cards write, a magnifier rings the holes; the listing page, a lock closing on
 * checkout, a promo video playing; twenty folded messages leave a phone and a flat chart turns up; the real pages gather into one with
 * the price, a phone downloads it; a comment box types PLAN and sends. */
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
const AT = LE(7) + 0.95;
export const AD6_SECONDS = AT + SHUT.end;
export const T = {
  question: wd(0, 'question', 0.5), what: wd(0, 'what', 0.75), sell: wd(0, 'sell#2', 0.95),
  wrote: wd(1, 'wrote', 0.1), today: wd(1, 'today', 0.6), eight: wd(1, 'eight', 0.75), inorder: wd(1, 'in', 0.85),
  narrow: wd(2, 'narrow', 0.15), person: wd(2, 'person', 0.4), five: wd(2, 'five', 0.65), build: wd(2, 'build', 0.9),
  three: wd(3, 'three', 0.05), copy: wd(3, 'copypaste', 0.15), prompts: wd(3, 'prompts', 0.25), outline: wd(3, 'outline', 0.4), draft: wd(3, 'draft', 0.55), pick: wd(3, 'pick', 0.7), holes: wd(3, 'holes', 0.75), buyer: wd(3, 'buyer', 0.95),
  listing: wd(4, 'listing', 0.1), checkout: wd(4, 'checkout', 0.3), promo: wd(4, 'promo', 0.7),
  twenty: wd(5, 'twenty', 0.1), fix: wd(5, 'fix', 0.75), sells: wd(5, 'sells', 0.95),
  seventeen: wd(6, 'seventeenpage', 0.15), forty: wd(6, 'fortyfour', 0.45), download: wd(6, 'download', 0.7), checkout6: wd(6, 'checkout', 0.95),
  comment: wd(7, 'comment', 0.05), plan: wd(7, 'plan', 0.35), send: wd(7, 'send', 0.75), link: wd(7, 'link', 0.95),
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
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, X6 = 10800, X7 = 12400, XEND = 13300;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 - 40, -480, -1120, 0], [LE(0) - 0.15, X0 + 10, -500, -1000, 0],
  [LE(0) + 0.85, X1, -480, -1180, 0], [LE(1) - 0.15, X1 + 12, -470, -1090, 0],
  [LE(1) + 0.85, X2, -520, -1100, 0], [LE(2) - 0.15, X2 + 12, -510, -1010, 0],
  [LE(2) + 0.85, X3, -540, -1150, 0], [LE(3) - 0.15, X3 + 12, -530, -1060, 0],
  [LE(3) + 0.85, X4, -520, -1150, 0], [LE(4) - 0.15, X4 + 12, -510, -1060, 0],
  [LE(4) + 0.85, X5, -500, -1100, 0], [LE(5) - 0.15, X5 + 12, -490, -1010, 0],
  [LE(5) + 0.85, X6, -560, -1180, 0], [LE(6) - 0.15, X6 + 12, -550, -1090, 0],
  [LE(6) + 0.85, X7, -500, -1060, 0], [AT - 0.6, X7 + 10, -490, -1000, 0],
  [AT + 6.5, X7 + 10, -840, -1600, 0],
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

/* ---------------------------------------------------------------- the guides' real pages (figure-free, one per guide; loaded once before the first frame)
 * paths: m = how you think, d = how you run your days, b = building something of your own */
const PAGES = ['p03', 'p04', 'p06', 'p09', 'p10', 'p11', 'p12', 'p15'];
const IM: Record<string, HTMLImageElement> = {};
const useImgs = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('ad6 pages'));
  useEffect(() => {
    let n = 0;
    PAGES.forEach((k) => {
      const im = new Image();
      const done = () => { n += 1; if (n === PAGES.length) { setOk(true); continueRender(h); } };
      im.onload = () => { IM[k] = im; done(); }; im.onerror = done;
      im.src = staticFile(`ad6/pages/${k}.jpg`);
    });
  }, [h]);
  return ok;
};
const lacq = (g: G, x0: number, y0: number, x1: number, y1: number, lum: number) => {
  const lg = g.createLinearGradient(x0, y0, x1, y1);
  lg.addColorStop(0, D.col(D.K.line, lum)); lg.addColorStop(0.45, D.col(D.K.mid, lum * 0.9)); lg.addColorStop(1, D.col(D.K.grey, lum));
  return lg;
};
/** a page as a lit glass slab with thickness; blank > 0 shows it empty, write fills it with lines of light */
const pane = (g: G, im: HTMLImageElement | undefined, w: number, h: number, L: number, yaw: number, blank = 0, write = 0) => {
  g.transform(Math.cos(yaw), Math.sin(yaw) * 0.22, 0, 1, 0, 0);
  const th = 14 * Math.sign(yaw || 1);
  for (let d = 1; d <= 3; d++) { D.rrect(g, -w / 2 - th * d / 3, -h / 2 + 4 * d, w, h, 10); g.fillStyle = D.col(D.K.navy, 1); g.fill(); g.strokeStyle = D.col(D.K.dim, L, 0.9); g.lineWidth = 2; g.stroke(); }
  D.rrect(g, -w / 2, -h / 2, w, h, 10); g.save(); g.clip();
  if (im && blank < 0.999) g.drawImage(im, -w / 2, -h / 2, w, h); else { g.fillStyle = D.col(D.K.deep, 1); g.fillRect(-w / 2, -h / 2, w, h); }
  if (blank > 0.001) {
    g.fillStyle = `rgba(23,29,41,${blank})`; g.fillRect(-w / 2, -h / 2, w, h);
    for (let i = 0; i < 6; i++) {
      const k = clamp(write * 6 - i); if (k <= 0) break;
      const lw = (i === 0 ? 0.55 : 0.78 - 0.07 * (i % 3)) * w * k;
      g.fillStyle = i === 0 ? `rgba(141,181,255,${0.95 * blank})` : `rgba(201,209,222,${0.7 * blank})`;
      D.rrect(g, -w / 2 + w * 0.09, -h / 2 + h * (0.18 + i * 0.12), lw, i === 0 ? 14 : 8, 4); g.fill();
    }
  }
  g.fillStyle = `rgba(9,11,16,${1 - L})`; g.fillRect(-w / 2, -h / 2, w, h);
  const gl = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); gl.addColorStop(0, `rgba(233,238,246,${0.12 * L})`); gl.addColorStop(0.35, 'rgba(233,238,246,0)'); g.fillStyle = gl; g.fillRect(-w / 2, -h / 2, w, h);
  g.restore();
  g.strokeStyle = `rgba(141,181,255,${0.55 * L})`; g.lineWidth = 2.5; D.rrect(g, -w / 2, -h / 2, w, h, 10); g.stroke();
};

const PW = 380, PHh = 214;
/* ---------------------------------------------------------------- 0: what would I even sell? (an empty display case, a light searching it) */
const CASE = {x: X0 + 40, z: 120, w: 420, h: 520};
const QPTS = (() => {
  // a question mark as a cloud of points (shape, drawn in world units around 0,0)
  const pts: number[][] = [];
  for (let i = 0; i <= 26; i++) { const a = mix(-2.6, 1.2, i / 26); pts.push([Math.cos(a) * 70, -230 + Math.sin(a) * 70]); }
  for (let i = 1; i <= 7; i++) pts.push([mix(pts[26][0], 0, i / 7), mix(pts[26][1], -120, i / 7)]);
  for (let i = 1; i <= 4; i++) pts.push([0, -120 + i * 12]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * D.TAU; pts.push([Math.cos(a) * 9, -38 + Math.sin(a) * 9]); }
  return pts;
})();
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = flick(t, 0.05), L = lt;
  const sweep = Math.sin(t * 1.25) * 260 * (1 - sm(t, T.what - 0.3, T.what + 0.3));
  const form = sm(t, T.question - 0.4, T.sell + 0.2);
  if (P === 'B') {
    spot(g, c, t, CASE.x + sweep, CASE.z, 300, lt, 11, -1900);
    K3.pool(g, c, CASE.x + sweep * 0.8, CASE.z, 420, 0.42 * lt, '170,200,255');
    [[-560, 620], [560, 560], [-260, 980], [330, 1050]].forEach(([dx, z], i) => onZ(g, c, P, z, () => { const Lz = L * hz(z) * 0.8; Pl.plinth(g, CASE.x + dx, 0, 200, 110 + 40 * i, Lz); }));
  }
  onZ(g, c, P, CASE.z, () => {
    halo(g, CASE.x, -330, 360, (0.16 + 0.2 * form) * L);
    Pl.plinth(g, CASE.x, 0, CASE.w + 60, 80, L);
    Pl.glassCase(g, CASE.x, -80, CASE.w, CASE.h, 1, L);
    // dust in the light gathers into a question mark inside the empty case
    QPTS.forEach((q, i) => {
      const h1 = hsh(i * 2.3), h2 = hsh(i * 5.7);
      const fx = CASE.x + (h1 - 0.5) * 360 + Math.sin(t * 0.7 + i) * 20, fy = -140 - h2 * 420 + Math.cos(t * 0.5 + i) * 16;
      const k = clamp(form * 1.25 - h1 * 0.25);
      const x = mix(fx, CASE.x + q[0], k), y = mix(fy, -80 - 40 + q[1] * 1.1, k);
      V.lighter(g, () => { D.glowDot(g, x, y, 16 + 10 * k, (0.12 + 0.5 * k) * L, '141,181,255'); D.glowDot(g, x, y, 4.5, (0.35 + 0.6 * k) * L, '226,236,255'); });
    });
  });
};

/* ---------------------------------------------------------------- 1: I wrote down the exact plan; eight steps, in order */
const STEP8 = Array.from({length: 8}, (_, i) => ({x: X1 - 480 + i * 150, z: 40 + i * 34, h: 50 + i * 44}));
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = flick(t, LS(1) - 0.35), L = lt, k = sm(t, LS(1) - 0.3, LS(1) + 0.5);
  const write = sm(t, T.wrote, T.today + 0.2);
  if (P === 'B') { spot(g, c, t, X1, 360, 640, lt, 21, -2000); K3.pool(g, c, X1, 160, 740, 0.4 * lt, '170,200,255'); }
  // the plan, written by the light on a glass page standing behind
  onZ(g, c, P, 180, () => rise(g, k, 900, () => {
    g.save(); g.translate(X1 + 60, -700 + 10 * Math.sin(t * 0.8)); halo(g, 0, 0, 560, 0.26 * L);
    pane(g, IM.p03, PW * 1.85, PHh * 1.85, L * hz(180), 0.1, 1 - sm(t, T.eight - 0.2, T.eight + 0.5), write); g.restore();
  }));
  // eight glass steps rise in order, each lighting as the light reaches it
  STEP8.forEach((s, i) => {
    const a = sm(t, T.eight - 0.25 + i * 0.07, T.eight + 0.15 + i * 0.07); if (a <= 0.003) return;
    const lit = sm(t, T.inorder + i * 0.09 - 0.25, T.inorder + i * 0.09);
    box(g, c, P, s.x - 62, s.x + 62, -s.h * a, 0, s.z, s.z + 120, L * hz(s.z), {glow: 0.15 + 0.75 * lit, edge: 0.85});
  });
  if (P === 'F' && t > T.inorder - 0.3 && t < LE(1) + 0.6) {
    const u = clamp((t - (T.inorder - 0.3)) / 0.9) * 6.999, i = Math.floor(u), f = u - i, s0 = STEP8[i], s1 = STEP8[i + 1];
    spark(g, c, mix(s0.x, s1.x, f), -mix(s0.h, s1.h, f) - 30 - Math.sin(f * Math.PI) * 60, mix(s0.z, s1.z, f) + 60, 14, lt * (1 - sm(t, LE(1) + 0.2, LE(1) + 0.6)));
  }
};

/* ---------------------------------------------------------------- 2: one narrow problem for one person; test it on five people first */
const CUBES = Array.from({length: 13}, (_, i) => ({x: X2 - 520 + (i % 5) * 250 + (hsh(i * 3.1) - 0.5) * 80, z: 80 + Math.floor(i / 5) * 260 + hsh(i * 1.7) * 60, s: 90 + 50 * hsh(i * 4.4)}));
const PICK = 7;
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.35), L = lt, k = sm(t, LS(2) - 0.35, LS(2) + 0.35);
  const narrow = sm(t, T.narrow - 0.2, T.person + 0.1), lift = sm(t, T.person - 0.2, T.person + 0.5);
  const pk = CUBES[PICK];
  if (P === 'B') {
    spot(g, c, t, X2, 300, mix(700, 300, narrow), lt, 31, -2000);
    spot(g, c, t, pk.x, pk.z, 220, lt * narrow, 32, -1800);
    K3.pool(g, c, mix(X2, pk.x, narrow), mix(300, pk.z, narrow), mix(760, 300, narrow), 0.42 * lt, '170,200,255');
  }
  [...CUBES.keys()].sort((a, b) => CUBES[b].z - CUBES[a].z).forEach((i) => {
    const q = CUBES[i], me = i === PICK;
    onZ(g, c, P, q.z, () => {
      const a = sm(t, LS(2) - 0.3 + i * 0.03, LS(2) + 0.2 + i * 0.03);
      const Lz = L * hz(q.z) * (me ? 1 : mix(0.8, 0.22, narrow));
      const s = me ? mix(q.s, 170, lift) : q.s, y = me ? -lift * 130 : 0;
      if (me) { halo(g, q.x, -s / 2 + y, 260, 0.38 * lift * L); if (lift > 0.01) Pl.plinth(g, q.x, 0, 220, 130 * lift, Lz); }
      rise(g, a * k, 400, () => R.cube(g, q.x, y, s, Lz, me ? narrow : 0));
    });
  });
  // five speech bubbles: the test, before building anything; three say yes
  const B5 = [-330, -165, 0, 165, 330].map((dx, i) => ({x: pk.x + dx, y: -560 - Math.sin((i / 4) * Math.PI) * 120, z: pk.z - 30 + Math.abs(dx) * 0.3}));
  B5.forEach((b, i) => onZ(g, c, P, b.z, () => {
    const sc = pop(t, T.five - 0.1 + i * 0.1), yes = i !== 1 && i !== 4 ? sm(t, T.build - 0.1 + i * 0.08, T.build + 0.25 + i * 0.08) : 0;
    const Lz = L * hz(b.z);
    R.bubble(g, b.x, b.y + 8 * Math.sin(t * 1.4 + i), 120, 80, Lz * (0.75 + 0.25 * yes), sc);
    if (yes > 0.01) {
      g.save(); g.strokeStyle = `rgba(57,125,255,${yes * Lz})`; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(b.x - 24, b.y + 8 * Math.sin(t * 1.4 + i)); g.lineTo(b.x - 6, b.y + 18 + 8 * Math.sin(t * 1.4 + i)); g.lineTo(b.x + 26 * yes, b.y - 16 * yes + 8 * Math.sin(t * 1.4 + i)); g.stroke(); g.restore();
      halo(g, b.x, b.y, 110, 0.3 * yes * Lz);
    }
  }));
};

/* ---------------------------------------------------------------- 3: three copy-paste prompts write the outline and the draft; a sceptical buyer picks holes */
const CARD3 = [{dx: -380, y: -560, z: 330}, {dx: 0, y: -600, z: 200}, {dx: 380, y: -560, z: 70}];
const HOLES = [[-0.24, -0.18], [0.16, 0.06], [-0.08, 0.28]];
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.35), L = lt;
  const cues = [T.three, T.copy, T.prompts];
  if (P === 'B') { spot(g, c, t, X3, 240, 680, lt, 41, -2000); K3.pool(g, c, X3, 200, 760, 0.42 * lt, '170,200,255'); }
  CARD3.forEach((q, i) => onZ(g, c, P, q.z, () => {
    const a = sm(t, cues[i] - 0.25, cues[i] + 0.3); if (a <= 0.003) return;
    const write = i === 0 ? sm(t, T.outline - 0.1, T.outline + 0.7) : i === 1 ? sm(t, T.draft - 0.1, T.draft + 0.8) : sm(t, T.pick - 0.2, T.buyer);
    const Lz = L * hz(q.z) * (i === 2 ? 0.95 : 1);
    rise(g, a, 900, () => {
      g.save(); g.translate(X3 + q.dx, q.y + 12 * Math.sin(t * 0.9 + i)); halo(g, 0, 0, 300, (0.12 + 0.22 * write) * Lz);
      pane(g, undefined, PW * 0.95, PHh * 1.25, Lz, ((X3 + q.dx - c.x) / 900) * 0.3, 1, write);
      // the challenge card: the buyer's marks, small rings of light on what's missing
      if (i === 1) HOLES.forEach((hp, j) => {
        const m = sm(t, T.holes + j * 0.22, T.holes + 0.3 + j * 0.22); if (m <= 0.003) return;
        g.strokeStyle = `rgba(141,181,255,${0.95 * m * Lz})`; g.lineWidth = 4; g.beginPath(); g.ellipse(hp[0] * PW, hp[1] * PHh * 1.2, 40 * m, 22 * m, -0.1, 0, D.TAU); g.stroke();
        V.lighter(g, () => D.glowDot(g, hp[0] * PW, hp[1] * PHh * 1.2, 60, 0.35 * m * Lz));
      });
      g.restore();
    });
  }));
  // the magnifier: a sceptical buyer reading the draft
  onZ(g, c, P, 120, () => {
    const a = sm(t, T.pick - 0.4, T.pick); if (a <= 0.003) return;
    const u = sm(t, T.pick - 0.2, T.buyer + 0.5);
    const hp = HOLES[Math.min(2, Math.floor(u * 2.99))];
    const x = X3 + mix(-140, 0, a) + hp[0] * PW * 0.9 + 40 * Math.sin(u * 6), y = -600 + hp[1] * PHh * 1.1 - 10;
    g.save(); g.globalAlpha *= a; halo(g, x, y, 200, 0.3 * L); Pl.magnifier(g, x, y, 78, 0.75, L); g.restore();
  });
};

/* ---------------------------------------------------------------- 4: the listing template, checkout, and a promo video made with Claude Code */
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.35), L = lt;
  const lst = sm(t, T.listing - 0.3, T.listing + 0.3), chk = sm(t, T.checkout - 0.3, T.checkout + 0.2), lock = sm(t, T.checkout + 0.1, T.checkout + 0.6);
  const vid = sm(t, T.promo - 0.4, T.promo + 0.2), play = sm(t, T.promo, LE(4) + 1.0);
  if (P === 'B') {
    spot(g, c, t, X4 - 400, 300, 320, lt * (0.4 + 0.6 * lst), 51, -1900); spot(g, c, t, X4, 120, 280, lt * (0.3 + 0.7 * chk), 52, -1800); spot(g, c, t, X4 + 420, 380, 360, lt * (0.3 + 0.7 * vid), 53, -1900);
    K3.pool(g, c, X4, 220, 780, 0.4 * lt, '170,200,255');
  }
  // the listing: the real template page
  onZ(g, c, P, 160, () => rise(g, lst, 900, () => { g.save(); g.translate(X4 - 330, -720 + 10 * Math.sin(t * 0.8)); halo(g, 0, 0, 420, 0.24 * L); pane(g, IM.p09, PW * 1.45, PHh * 1.45, L * hz(160), 0.2); g.restore(); }));
  // checkout: a lock that closes on a glass block
  onZ(g, c, P, 110, () => {
    if (chk <= 0.003) return;
    halo(g, X4, -220, 220, (0.15 + 0.3 * lock) * L);
    rise(g, chk, 500, () => { Pl.plinth(g, X4, 0, 220, 90, L); O.padlock(g, X4, -90, 2.2, L, lock); });
    if (lock > 0.95) halo(g, X4, -150, 180, 0.4 * pulse(t, T.checkout + 0.65, 0.3) * L);
  });
  // the promo video, playing
  onZ(g, c, P, 380, () => rise(g, vid, 900, () => { halo(g, X4 + 420, -560, 380, (0.12 + 0.3 * play) * L); V.screen(g, X4 + 400, 0, 600, 380, L * hz(380), play, play); }));
};

/* ---------------------------------------------------------------- 5: twenty messages sent first; what to fix if nothing sells */
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.35), L = lt, k = sm(t, LS(5) - 0.35, LS(5) + 0.3);
  const fix = sm(t, T.fix - 0.2, T.sells + 0.9);
  if (P === 'B') { spot(g, c, t, X5 - 320, 120, 340, lt, 61, -1900); spot(g, c, t, X5 + 360, 360, 380, lt * (0.3 + 0.7 * sm(t, T.fix - 0.4, T.fix)), 62, -1900); K3.pool(g, c, X5, 200, 760, 0.4 * lt, '170,200,255'); }
  // twenty folded messages leave the phone, one after another, into the dark
  for (let i = 0; i < 20; i++) {
    const t0 = T.twenty - 0.1 + i * 0.075, u = clamp((t - t0) / 1.5); if (u <= 0) continue;
    const ang = -0.9 + (i / 19) * 1.5, dist = u * 1500;
    const x = X5 - 320 + Math.cos(ang) * dist * 0.75 + 30, y = -380 - Math.sin(u * Math.PI * 0.8) * 300 - u * 260 + Math.sin(ang) * dist * 0.25, z = 100 + u * (700 + 300 * hsh(i));
    onZ(g, c, P, z, () => { const Lz = L * hz(z) * (1 - sm(u, 0.75, 1)); V.plane(g, x, y, 0.55, -0.25 + ang * 0.3, Lz, 1, 0, i, 0.4); });
  }
  onZ(g, c, P, 100, () => rise(g, k, 900, () => {
    halo(g, X5 - 320, -380, 300, 0.25 * L); Pl.plinth(g, X5 - 320, 0, 260, 70, L);
    D.phone(g, X5 - 320, -70, 230, 460, L, (gg, w, h) => {
      for (let i = 0; i < 6; i++) { const sent = clamp((t - (T.twenty - 0.1 + i * 0.25)) / 0.2); gg.fillStyle = sent > 0.5 ? D.col(D.K.glow, L, 0.9) : D.col(D.K.dim, L); D.rrect(gg, i % 2 ? 40 : 20, 40 + i * 64, w - 60, 44, 16); gg.fill(); }
      void h;
    });
  }));
  // what to fix: a flat line that the fix table turns upward
  onZ(g, c, P, 360, () => {
    const a = sm(t, T.fix - 0.45, T.fix); if (a <= 0.003) return;
    rise(g, a, 900, () => { halo(g, X5 + 360, -560, 300, 0.2 * L); Pl.chartCard(g, X5 + 360, -560, 460, 300, 0.12 + 0.88 * fix, L * hz(360), t); });
  });
};

/* ---------------------------------------------------------------- 6: a seventeen-page PDF; $44; download right after checkout */
const PG6 = ['p03', 'p04', 'p06', 'p09', 'p10', 'p11', 'p12', 'p15'];
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.35), L = lt;
  const gather = sm(t, T.forty - 0.6, T.forty + 0.1), dl = sm(t, T.download - 0.1, T.checkout6 + 0.35), ph = sm(t, T.download - 0.5, T.download);
  if (P === 'B') { spot(g, c, t, X6, 260, 700, lt, 71, -2000); K3.pool(g, c, X6, 180, 760, 0.42 * lt, '170,200,255'); }
  const items = PG6.map((key, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const fx = X6 + (col - 1.5) * 360, fy = -560 - row * 300, fz = 120 + row * 260 + col * 30;
    const tx = X6 - 170 + i * 6, ty = -680 - i * 5, tz = 150 + i * 14;
    return {key, i, x: mix(fx, tx, gather), y: mix(fy, ty, gather) + 14 * Math.sin(t * 0.9 + i) * (1 - gather), z: mix(fz, tz, gather), r: mix((col - 1.5) * 0.05, 0, gather), k: sm(t, T.seventeen - 0.6 + i * 0.07, T.seventeen + i * 0.07)};
  }).sort((a, b) => b.z - a.z);
  items.forEach((q) => {
    if (!vis(P, q.z) || q.k <= 0.003 || !at(g, c, q.z, P)) return;
    const Lq = L * hz(q.z) * (gather > 0.5 && q.i !== 0 ? mix(1, 0.55, gather) : 1);
    rise(g, q.k, 900, () => { g.save(); g.translate(q.x, q.y); g.rotate(q.r); halo(g, 0, 0, PW * 0.6, 0.12 * Lq); pane(g, IM[q.key], PW * (q.i === 0 ? mix(1.05, 1.3, gather) : 1.05), PHh * (q.i === 0 ? mix(1.05, 1.3, gather) : 1.05), Lq, ((q.x - c.x) / 900) * 0.3); g.restore(); });
  });
  // the price, on a tag of light
  onZ(g, c, P, 60, () => { const a = sm(t, T.forty - 0.1, T.forty + 0.3) * L; D.pill(g, X6 - 170, -380, '$44 · 17-PAGE PDF', a, pop(t, T.forty - 0.1), 52, true); });
  // the download: a phone receives it, a bar fills, a tick
  onZ(g, c, P, 0, () => rise(g, ph, 900, () => {
    halo(g, X6 + 330, -360, 300, (0.2 + 0.3 * dl) * L); Pl.plinth(g, X6 + 330, 0, 240, 60, L);
    D.phone(g, X6 + 330, -60, 220, 440, L, (gg, w, h) => {
      gg.strokeStyle = D.col(D.K.glow, L, 0.95); gg.lineWidth = 9; gg.lineCap = 'round'; gg.lineJoin = 'round';
      const ay = h * 0.3 + 30 * Math.min(1, dl * 1.5);
      if (dl < 0.98) { gg.beginPath(); gg.moveTo(w / 2, h * 0.18); gg.lineTo(w / 2, ay + 50); gg.moveTo(w / 2 - 34, ay + 18); gg.lineTo(w / 2, ay + 52); gg.lineTo(w / 2 + 34, ay + 18); gg.stroke(); }
      else { const k2 = sm(t, T.checkout6 + 0.35, T.checkout6 + 0.7); gg.beginPath(); gg.moveTo(w / 2 - 40, h * 0.36); gg.lineTo(w / 2 - 10, h * 0.36 + 30); gg.lineTo(w / 2 - 10 + 60 * k2, h * 0.36 + 30 - 60 * k2); gg.stroke(); }
      gg.fillStyle = D.col(D.K.dim, L); D.rrect(gg, 28, h * 0.62, w - 56, 16, 8); gg.fill();
      gg.fillStyle = D.col(D.K.glow, L); D.rrect(gg, 28, h * 0.62, (w - 56) * dl, 16, 8); gg.fill(); gg.lineCap = 'butt';
    });
  }));
};

/* ---------------------------------------------------------------- 7: comment PLAN (a comment box, typed letter by letter, sent) */
const BX = {x: X7, y: -470, w: 600, h: 190};
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4) return;
  const lt = flick(t, LS(7) - 0.3), k = sm(t, LE(6) - 0.05, LE(6) + 0.5), fa = 1 - sm(t, AT - 1.0, AT - 0.55);
  const typed = Math.floor(clamp((t - (T.comment + 0.05)) / (T.plan + 0.35 - T.comment - 0.05)) * 4 + 0.0001);
  const sent = sm(t, T.send - 0.05, T.send + 0.25), lift = sm(t, T.send, T.link + 0.4);
  if (P === 'B') { spot(g, c, t, BX.x, 0, 480, lt * fa, 79, -1800); K3.pool(g, c, BX.x, 0, 520, 0.5 * lt * fa, '170,200,255'); K3.cast(g, c, BX.x, 0, BX.w * 0.85, 120, 0.5 * lt * k * fa); }
  if (on(P, 0) && at(g, c, 0, P)) {
    const L = 0.95 * lt * hz(0) * fa, y = BX.y + 8 * Math.sin(t * 1.3) - 30 * lift;
    g.save(); g.translate(BX.x, y); g.scale(k, k); g.globalAlpha = clamp(k);
    const yw = -0.16 + 0.05 * Math.sin(t * 0.6); g.transform(Math.cos(yw), Math.sin(yw) * 0.2, 0, 1, 0, 0);
    for (let d = 1; d <= 4; d++) { D.rrect(g, -BX.w / 2 + 5 * d, -BX.h / 2 + 5 * d, BX.w, BX.h, 40); g.fillStyle = D.col(D.K.navy, 1); g.fill(); g.strokeStyle = D.col(D.K.dim, L, 0.9); g.lineWidth = 2; g.stroke(); }
    D.rrect(g, -BX.w / 2, -BX.h / 2, BX.w, BX.h, 40); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = `rgba(141,181,255,${(0.45 + 0.5 * sent) * L})`; g.lineWidth = 3.5; g.stroke();
    g.beginPath(); g.moveTo(-BX.w / 2 + 70, BX.h / 2 - 2); g.lineTo(-BX.w / 2 + 50, BX.h / 2 + 40); g.lineTo(-BX.w / 2 + 110, BX.h / 2 - 2); g.fillStyle = D.col(D.K.deep, L); g.fill();
    g.fillStyle = `rgba(57,125,255,${0.9 * L})`; g.beginPath(); g.arc(-BX.w / 2 + 80, 0, 42, 0, D.TAU); g.fill(); g.fillStyle = `rgba(233,238,246,${L})`; V.star4(g, -BX.w / 2 + 80, 0, 24); g.fill();
    const word = 'PLAN'.slice(0, typed);
    g.font = '600 92px InterTightR'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = `rgba(141,181,255,${L})`; g.fillText(word, -BX.w / 2 + 150, 6);
    const cw = g.measureText(word).width; if (sent < 0.5 && Math.floor(t * 2.2) % 2 === 0 && t > LS(7) - 0.2) { g.fillStyle = `rgba(233,238,246,${0.85 * L})`; g.fillRect(-BX.w / 2 + 156 + cw, -40, 5, 84); }
    const bx = BX.w / 2 - 70, bs = 1 + 0.25 * pulse(t, T.send + 0.05, 0.12);
    g.save(); g.translate(bx, 0); g.scale(bs, bs);
    g.fillStyle = sent > 0.02 ? `rgba(57,125,255,${(0.5 + 0.5 * sent) * L})` : D.col(D.K.dim, L); g.beginPath(); g.arc(0, 0, 44, 0, D.TAU); g.fill();
    g.fillStyle = `rgba(233,238,246,${L})`; g.beginPath(); g.moveTo(-14, -20); g.lineTo(22, 0); g.lineTo(-14, 20); g.lineTo(-6, 0); g.closePath(); g.fill();
    g.restore();
    if (P === 'F' && sent > 0.01) V.lighter(g, () => D.glowDot(g, bx, 0, 200, 0.5 * pulse(t, T.send + 0.1, 0.25) * L, '141,181,255'));
    g.restore();
  }
};

/* ---------------------------------------------------------------- the thread: one light carries each scene into the next */
const HAND: [number, number[], number[]][] = [
  [0, [CASE.x, -300, CASE.z], [X1 + 60, -700, 180]],
  [1, [STEP8[7].x, -STEP8[7].h - 40, STEP8[7].z], [CUBES[PICK].x, -300, CUBES[PICK].z]],
  [2, [CUBES[PICK].x + 330, -560, CUBES[PICK].z], [X3 - 380, -560, 330]],
  [3, [X3 + 380, -560, 70], [X4 - 400, -560, 300]],
  [4, [X4 + 420, -560, 380], [X5 - 320, -380, 100]],
  [5, [X5 + 360, -560, 360], [X6 - 180, -600, 150]],
  [6, [X6 + 330, -360, 0], [X7, -470, 0]],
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

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, sc7, threads];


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
const dofB = (t: number) => 0.7 - 0.3 * env(t, LS(6) - 0.4, AT + 0.6, 0.5);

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
  {lines: [line(0, [['What', 'what'], ['would', 'would'], ['I', 'i']]), line(0, [['even', 'even'], ['sell?', 'sell#2']])], accent: ['sell?'], out: LE(0) + 0.15, y: 230, Z: 104},
  {lines: [line(1, [['Eight', 'eight'], ['steps.', 'steps']]), line(1, [['In', 'in'], ['order.', 'order']])], accent: ['order.'], out: LE(1) + 0.15, y: 230, Z: 104},
  {lines: [line(2, [['One', 'one'], ['problem.', 'problem']]), line(2, [['Five', 'five'], ['people.', 'people']])], accent: ['people.'], out: LE(2) + 0.15, y: 230, Z: 104},
  {lines: [line(3, [['Three', 'three'], ['prompts.', 'prompts']])], accent: ['prompts.'], out: LE(3) + 0.15, y: 260, Z: 104},
  {lines: [line(6, [['17', 'seventeenpage'], ['pages.', 'pdf']]), line(6, [['$44.', 'fortyfour']])], accent: ['$44.'], out: LE(6) + 0.15, y: 230, Z: 104},
  {lines: [line(7, [['Comment', 'comment'], ['or', 'or']]), line(7, [['message', 'message'], ['PLAN.', 'plan#2']])], accent: ['PLAN.'], out: AT - 0.75, y: 250, Z: 112},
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
const FLY0 = AT - 0.9, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), X7, -470, 0);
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
export const Ad6: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="ad6" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.45} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
