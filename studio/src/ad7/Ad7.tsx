/* AD 7: MILLIONAIRE MINDSET (the free guide), vertical ad. House standard: solid lit objects with the house glow on one glossy stage,
 * banner stars, one continuous camera with real motion blur, headlines written by the light. Objects only. Voice only: no music, no sound
 * effects (client). Seven connected scenes, each a physical metaphor for one idea from the guide: income doubles but the level stays
 * (a tank with a drain); a lifestyle is a bill (receipts unfurl from a flat, a car, a dinner); the 10-10-10 check (a phone fades along
 * a road while a skill tower rises); half the raise goes to the vault before the lifestyle door opens; a problem paid to avoid, two plain
 * skills that stack into a rare one; decisions made once (switches set ahead, a ball passes the temptation); the real pages gather
 * into one and the guide is free. */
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
const VO = 0.3;
const W = WD as unknown as [string, number, number][][];
const LS = (l: number) => (TL as number[][])[l][0] + VO;
const LE = (l: number) => (TL as number[][])[l][1] + VO;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); const alts = s.split('|'); let n = Number(nth || 1); const i = W[l].findIndex((w) => alts.includes(norm(w[0])) && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(6) + 0.6;
export const AD7_SECONDS = AT + SHUT.end;
export const T = {
  earning: wd(0, 'earning', 0.05), more: wd(0, 'more', 0.12), wealthy: wd(0, 'wealthy', 0.4), double: wd(0, 'double', 0.6), income: wd(0, 'income', 0.7), exactly: wd(0, 'exactly', 0.85), started: wd(0, 'started', 0.95),
  raise: wd(1, 'raise', 0.12), flat: wd(1, 'flat', 0.3), car: wd(1, 'car', 0.42), dinners: wd(1, 'dinners', 0.55), progress: wd(1, 'progress', 0.65), asset: wd(1, 'asset', 0.8), bill: wd(1, 'bill', 0.96),
  purchase: wd(2, 'purchase', 0.15), minutes: wd(2, 'minutes', 0.3), months: wd(2, 'months', 0.4), years: wd(2, 'years', 0.5), phone: wd(2, 'phone', 0.62), wins: wd(2, 'wins', 0.7), skill: wd(2, 'skill', 0.8), years2: wd(2, 'years#2', 0.95),
  income3: wd(3, 'income', 0.1), up: wd(3, 'up', 0.18), decide: wd(3, 'decide', 0.3), half: wd(3, 'half', 0.38), where: wd(3, 'where', 0.34), goes: wd(3, 'goes', 0.46), lifestyle: wd(3, 'lifestyle', 0.6), vote: wd(3, 'vote', 0.7), savings: wd(3, 'savings', 0.78), investing: wd(3, 'investing', 0.88), rest: wd(3, 'rest', 0.97),
  money: wd(4, 'money', 0.2), problem: wd(4, 'problem', 0.35), pays: wd(4, 'pays', 0.45), avoid: wd(4, 'avoid', 0.52), two: wd(4, 'two', 0.62), skills: wd(4, 'skills', 0.7), stacked: wd(4, 'stacked', 0.78), replace: wd(4, 'replace', 0.96),
  willpower: wd(5, 'willpower', 0.15), decisions: wd(5, 'decisions', 0.35), made: wd(5, 'made', 0.45), once: wd(5, 'once', 0.52), tempted: wd(5, 'tempted', 0.72), nothing: wd(5, 'nothing', 0.82), decide5: wd(5, 'decide', 0.96),
  millionaire: wd(6, 'millionaire', 0.08), mindset: wd(6, 'mindset', 0.16), six: wd(6, 'six', 0.27), seven: wd(6, 'sevenday|seven', 0.4), exercise: wd(6, 'exercise', 0.55), free: wd(6, 'free', 0.8), click: wd(6, 'click', 0.86), learn: wd(6, 'learn', 0.92), more2: wd(6, 'more', 0.97),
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
const X0 = 0, X1 = 1800, X2 = 3600, X3 = 5400, X4 = 7200, X5 = 9000, X6 = 10800, XEND = 11700;
const KEYS: [number, number, number, number, number][] = [
  [0, X0 - 40, -480, -1120, 0], [LE(0) - 0.15, X0 + 10, -500, -1000, 0],
  [LE(0) + 0.85, X1, -480, -1180, 0], [LE(1) - 0.15, X1 + 12, -470, -1090, 0],
  [LE(1) + 0.85, X2, -520, -1100, 0], [LE(2) - 0.15, X2 + 12, -510, -1010, 0],
  [LE(2) + 0.85, X3, -540, -1150, 0], [LE(3) - 0.15, X3 + 12, -530, -1060, 0],
  [LE(3) + 0.85, X4, -520, -1150, 0], [LE(4) - 0.15, X4 + 12, -510, -1060, 0],
  [LE(4) + 0.85, X5, -500, -1100, 0], [LE(5) - 0.15, X5 + 12, -490, -1010, 0],
  [LE(5) + 0.85, X6, -520, -1120, 0], [AT - 0.6, X6 + 10, -490, -1000, 0],
  [AT + 6.5, X6 + 10, -840, -1600, 0],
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
const PAGES = ['p03', 'p04', 'p05', 'p06', 'p09', 'p10', 'p12', 'p14'];
const IM: Record<string, HTMLImageElement> = {};
const useImgs = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('ad7 pages'));
  useEffect(() => {
    let n = 0;
    PAGES.forEach((k) => {
      const im = new Image();
      const done = () => { n += 1; if (n === PAGES.length) { setOk(true); continueRender(h); } };
      im.onload = () => { IM[k] = im; done(); }; im.onerror = done;
      im.src = staticFile(`ad7/pages/${k}.jpg`);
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

/* scene scaffolding shared by every scene: its own light, a spot, a pool */
const scn = (g: G, c: Cam, t: number, P: Pass, i: number, x: number, w = 700) => {
  const lt = flick(t, LS(i) - 0.35);
  if (P === 'B') { spot(g, c, t, x, 300, w, lt, 11 + i * 10, -2000); K3.pool(g, c, x, 200, w + 80, 0.42 * lt, '170,200,255'); }
  return lt;
};
const coinFall = (g: G, t: number, a0: number, d: number, x0: number, y0: number, x1: number, y1: number, r: number, L: number, arc = 120) => {
  const u = clamp((t - a0) / d); if (u <= 0 || u >= 1) return;
  const x = mix(x0, x1, u), y = mix(y0, y1, u) - Math.sin(u * Math.PI) * arc;
  g.save(); g.globalAlpha *= Math.min(1, u * 8) * (1 - sm(u, 0.9, 1)); D.coin(g, x, y, r, r * 0.22, L, 0.5, true); g.restore();
};

/* ---------------------------------------------------------------- 0: earning more is not wealth: income doubles, the level stays (a tank with a drain) */
const TANK = {x: X0 + 330, w: 330, h: 520, z: 160}, TOWER = {x: X0 - 340, z: 160};
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(0) + 1.8) return;
  const lt = scn(g, c, t, P, 0, X0), L = lt;
  const dbl = sm(t, T.double - 0.15, T.income + 0.2), back0 = sm(t, T.exactly - 0.15, T.started + 0.25);
  const lvl = 0.42 + 0.42 * dbl * (1 - back0);
  onZ(g, c, P, TOWER.z, () => {
    const Lz = L * hz(TOWER.z);
    halo(g, TOWER.x, -300, 380, (0.16 + 0.22 * dbl) * L);
    Pl.plinth(g, TOWER.x, 0, 250, 70, Lz);
    D.stack(g, TOWER.x, -70, 13 + 14 * dbl, 76, 15, Lz, 0.25 + 0.45 * dbl, 1, 3);
    // the second tower grows beside it, as it doubles
    if (dbl > 0.02) D.stack(g, TOWER.x + 150, -70, 6 + 7 * dbl, 66, 15, Lz * 0.9, 0.5 * dbl, 1, 8);
  });
  onZ(g, c, P, TANK.z, () => {
    const Lz = L * hz(TANK.z);
    halo(g, TANK.x, -330, 360, 0.18 * L);
    Pl.plinth(g, TANK.x, 0, TANK.w + 70, 56, Lz);
    // the water, with the mark where it started
    const x0 = TANK.x - TANK.w / 2 + 14, x1 = TANK.x + TANK.w / 2 - 14, yb = -66, ht = TANK.h - 40, top = yb - ht * lvl;
    g.save(); g.beginPath(); g.rect(x0, yb - ht, x1 - x0, ht); g.clip();
    const wg = g.createLinearGradient(0, top, 0, yb); wg.addColorStop(0, `rgba(141,181,255,${0.55 * Lz})`); wg.addColorStop(1, `rgba(57,125,255,${0.28 * Lz})`);
    g.fillStyle = wg; g.fillRect(x0, top + Math.sin(t * 2.2) * 3, x1 - x0, yb - top + 6);
    g.strokeStyle = `rgba(226,236,255,${0.8 * Lz})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, top + Math.sin(t * 2.2) * 3); g.lineTo(x1, top + Math.sin(t * 2.2 + 1) * 3); g.stroke();
    g.restore();
    R.jar(g, TANK.x, -56, TANK.w, TANK.h, 1, Lz, false);
    const my = yb - ht * 0.42;
    V.lighter(g, () => { g.strokeStyle = `rgba(214,228,255,${0.85 * Lz * sm(t, LS(0) + 0.2, LS(0) + 0.7)})`; g.setLineDash([14, 10]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(x0 - 30, my); g.lineTo(x1 + 30, my); g.stroke(); g.setLineDash([]); });
    // the drain: a pipe at the base that opens wider as the money goes
    const dw = 30 + 40 * back0;
    D.rrect(g, TANK.x + TANK.w / 2 + 6, -48 - dw / 2, 74, dw, 8); g.fillStyle = D.col(D.K.dim, Lz); g.fill(); g.strokeStyle = D.col(D.K.line, Lz, 0.6); g.lineWidth = 2; g.stroke();
    if (back0 > 0.02) for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i / 9) % 1; V.lighter(g, () => D.glowDot(g, TANK.x + TANK.w / 2 + 70 + u * 40, -48 + u * u * 44, 10 + 6 * (1 - u), 0.7 * back0 * (1 - u) * L, '141,181,255')); }
  });
  // income pours in from the tower
  if (P !== 'R') for (let i = 0; i < 8; i++) onZ(g, c, P, 120, () => coinFall(g, t, T.income - 0.1 + i * 0.1, 0.8, TOWER.x + 40, -560, TANK.x, -TANK.h - 40, 38, L, 220));
};

/* ---------------------------------------------------------------- 1: a lifestyle is a bill (receipts unfurl from a flat, a car, a dinner) */
const LIFE = [
  {k: 'flat', x: X1 - 400, z: 260, at: () => T.flat}, {k: 'car', x: X1 + 20, z: 40, at: () => T.car}, {k: 'dinner', x: X1 + 420, z: 180, at: () => T.dinners},
];
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(0) - 0.4 || t > LE(1) + 1.8) return;
  const lt = scn(g, c, t, P, 1, X1), L = lt, bill = sm(t, T.asset - 0.05, T.bill + 0.5);
  LIFE.forEach((q, i) => onZ(g, c, P, q.z, () => {
    const Lz = L * hz(q.z), a = pop(t, q.at() - 0.12), up = sm(t, q.at() - 0.2, q.at() + 0.4);
    if (up <= 0.003) return;
    halo(g, q.x, -170, 300, 0.2 * Lz * up);
    Pl.plinth(g, q.x, 0, 280, 40, Lz);
    g.save(); g.translate(q.x, -40); g.scale(a, a); g.translate(-q.x, 40);
    if (q.k === 'flat') D.flat(g, q.x, -40, 230, 330, Lz, 1);
    else if (q.k === 'car') D.car(g, q.x, -40, 1.05, Lz, 0.4, 0.3);
    else { O.bowl(g, q.x, -40, 1.5, Lz, 1); }
    g.restore();
    // the receipt unfurls from it: a bigger bill
    const len = 560 * sm(bill, i * 0.18, 0.55 + i * 0.22);
    if (len > 2) {
      g.save(); g.beginPath(); g.rect(q.x - 90, -430, 180, 2000); g.clip();
      R.paper(g, q.x - 6 + 8 * Math.sin(t * 1.3 + i), -420, 150, len, Lz, (gg, w, ln) => { for (let r = 0; r < 14; r++) { const yy = 34 + r * 34; if (yy > ln - 10) break; gg.fillStyle = r % 4 === 0 ? 'rgba(141,181,255,0.9)' : 'rgba(201,209,222,0.55)'; D.rrect(gg, -w / 2 + 16, yy, (r % 4 === 0 ? 0.5 : 0.8) * (w - 32), 8, 4); gg.fill(); } }, 0.5);
      g.restore();
    }
  }));
  // the one asset, small and ignored at the edge
  onZ(g, c, P, 420, () => { const a = sm(t, T.asset - 0.2, T.asset + 0.3); if (a > 0.003) { halo(g, X1 + 120, -120, 220, 0.3 * a * L); D.stack(g, X1 + 120, -20, 6, 54, 12, L * hz(420) * (0.5 + 0.5 * a), 0.6 * a, 1, 5); } });
};

/* ---------------------------------------------------------------- 2: the 10-10-10 check (a phone fades along a road while a skill tower rises) */
const ST3 = [{x: X2 - 330, z: 80}, {x: X2 + 20, z: 470}, {x: X2 + 360, z: 880}];
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.4 || t > LE(2) + 1.8) return;
  const lt = scn(g, c, t, P, 2, X2, 900), L = lt;
  const k = sm(t, LS(2) - 0.3, LS(2) + 0.5);
  const road = [[ST3[0].x - 60, 0, 20], [ST3[0].x + 60, 0, 120], [ST3[1].x, 0, 380], [ST3[1].x + 40, 0, 560], [ST3[2].x - 60, 0, 780], [ST3[2].x + 40, 0, 960]];
  if (P === 'F') ribbon(g, c, road, 0.55 * k * lt, 10, 2.4);
  const phoneLum = [1, 1 - 0.55 * sm(t, T.months - 0.1, T.months + 0.5), 1 - sm(t, T.years - 0.1, T.years + 0.6)];
  ST3.forEach((s, i) => onZ(g, c, P, s.z, () => {
    const Lz = L * hz(s.z) * k, tag = ['10 MINUTES', '10 MONTHS', '10 YEARS'][i];
    const ta = [T.minutes, T.months, T.years][i];
    halo(g, s.x, -260, 300, 0.2 * Lz);
    Pl.plinth(g, s.x, 0, 250, 56, Lz);
    // the phone: bright now, dull later, gone at ten years (dust)
    const pl0 = phoneLum[i];
    if (pl0 > 0.02) { g.save(); g.globalAlpha *= pl0; D.phone(g, s.x - (i === 2 ? 0 : 0), -56, 160, 320, Lz * (0.5 + 0.5 * pl0), (gg, w, h) => { gg.fillStyle = `rgba(141,181,255,${0.35 * pl0})`; gg.fillRect(20, 30, w - 40, h * 0.55); gg.fillStyle = `rgba(233,238,246,${0.6 * pl0})`; D.rrect(gg, 30, h * 0.72, w - 60, 14, 7); gg.fill(); }); g.restore(); }
    if (i === 2) { const dust = sm(t, T.years - 0.1, T.years + 0.8); for (let j = 0; j < 20; j++) { const h1 = hsh(j * 3.3), h2 = hsh(j * 7.1); V.lighter(g, () => D.glowDot(g, s.x + (h1 - 0.5) * 160 + dust * 120 * (h2 - 0.3), -200 - h2 * 220 - dust * 140 * h1, 9, 0.5 * Math.sin(Math.PI * clamp(dust * 1.1 - h1 * 0.1)) * Lz, '170,200,255')); } }
    // the skill: a few bricks at ten months, a tower at ten years
    const n = [0, 3, 8][i] * (i === 0 ? 0 : sm(t, ta - 0.1, ta + 0.8));
    for (let j = 0; j < Math.ceil(n); j++) { const bk = clamp(n - j); O.brick(g, s.x + (i === 2 ? 0 : 130), -56 - j * 36 - (1 - bk) * 40, 110, 34, Lz * bk, i === 2 ? 0.2 + 0.8 * sm(t, T.skill - 0.1, T.skill + 0.7) : 0.15, bk); }
    D.pill(g, s.x, -520 - (i === 2 ? 130 : 0), tag, sm(t, ta - 0.15, ta + 0.25) * Lz, pop(t, ta - 0.15), 34, i === 2);
  }));
  if (P === 'F') { const u = clamp((t - (T.minutes - 0.2)) / (T.years2 - T.minutes + 0.4)); const a = clamp(u * 3) * (1 - sm(t, LE(2) + 0.2, LE(2) + 0.7)); const pt = u < 0.5 ? mix(0, 3, u * 2) : mix(3, 5, (u - 0.5) * 2); const j = Math.min(4, Math.floor(pt)); spark(g, c, mix(road[j][0], road[j + 1][0], pt - j), -34, mix(road[j][2], road[j + 1][2], pt - j), 12, a * lt); }
};

/* ---------------------------------------------------------------- 3: half the raise goes to the vault first; the lifestyle door waits */
const VAULT = {x: X3 - 430, z: 120}, DOOR = {x: X3 + 430, z: 200}, PILE = {x: X3, z: 300};
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.4 || t > LE(3) + 1.8) return;
  const lt = scn(g, c, t, P, 3, X3, 900), L = lt, k = sm(t, LS(3) - 0.3, LS(3) + 0.5);
  const split = sm(t, T.half - 0.1, T.half + 0.5), open = sm(t, T.rest - 0.1, T.rest + 0.6), vote = pulse(t, T.vote, 0.25);
  onZ(g, c, P, PILE.z, () => {
    const Lz = L * hz(PILE.z) * k; halo(g, PILE.x, -300, 360, 0.2 * Lz); Pl.plinth(g, PILE.x, 0, 250, 60, Lz);
    D.stack(g, PILE.x, -60, 14 - 7 * split + 7 * open * 0, 74, 15, Lz, 0.3 + 0.5 * pulse(t, T.up, 0.3), 1, 6);
  });
  onZ(g, c, P, VAULT.z, () => {
    const Lz = L * hz(VAULT.z) * k; halo(g, VAULT.x, -240, 320, (0.16 + 0.3 * split) * Lz);
    Pl.plinth(g, VAULT.x, 0, 300, 56, Lz);
    D.rrect(g, VAULT.x - 130, -56 - 300, 260, 300, 18); g.fillStyle = D.col(D.K.deep, Lz); g.fill(); g.strokeStyle = `rgba(141,181,255,${(0.4 + 0.5 * split) * Lz})`; g.lineWidth = 3; g.stroke();
    D.rrect(g, VAULT.x - 90, -56 - 250, 180, 12, 6); g.fillStyle = `rgba(214,228,255,${(0.5 + 0.5 * split) * Lz})`; g.fill();
    if (split > 0.01) V.lighter(g, () => D.glowDot(g, VAULT.x, -56 - 244, 120, 0.4 * split * Lz, '141,181,255'));
    D.pill(g, VAULT.x, -440, 'SAVINGS', sm(t, T.savings - 0.1, T.savings + 0.3) * Lz, pop(t, T.savings - 0.1), 30, true);
  });
  onZ(g, c, P, 520, () => {   // investing: a small chart behind the vault, rising
    const Lz = L * hz(520) * k * sm(t, T.investing - 0.4, T.investing + 0.2);
    if (Lz > 0.003) Pl.chartCard(g, VAULT.x + 120, -420, 360, 230, sm(t, T.investing - 0.2, T.investing + 0.9), Lz, t);
    D.pill(g, VAULT.x + 120, -600, 'INVESTING', sm(t, T.investing - 0.1, T.investing + 0.3) * Lz, pop(t, T.investing - 0.1), 30, true);
  });
  onZ(g, c, P, DOOR.z, () => {
    const Lz = L * hz(DOOR.z) * k; halo(g, DOOR.x, -260, 300, (0.1 + 0.3 * open) * Lz);
    R.door(g, DOOR.x, 0, 230, 420, Lz, open, open);
    if (open < 0.98) O.padlock(g, DOOR.x, -440, 0.9, Lz * (1 - open), 1 - 0.0 * open);
  });
  // half the coins to the vault, the rest to the door once it opens
  if (P !== 'R') {
    for (let i = 0; i < 7; i++) onZ(g, c, P, 140, () => coinFall(g, t, T.half + i * 0.1, 0.9, PILE.x - 30, -300, VAULT.x, -300, 40, L, 200));
    for (let i = 0; i < 5; i++) onZ(g, c, P, 200, () => coinFall(g, t, T.rest + 0.15 + i * 0.1, 0.9, PILE.x + 30, -300, DOOR.x, -220, 40, L, 160));
  }
  void vote;
};

/* ---------------------------------------------------------------- 4: a problem someone pays to avoid; two ordinary skills that stack into a rare one */
const PB = {x: X4 - 400, z: 160}, SK = {x: X4 + 330, z: 160};
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.4 || t > LE(4) + 1.8) return;
  const lt = scn(g, c, t, P, 4, X4, 900), L = lt, k = sm(t, LS(4) - 0.3, LS(4) + 0.5);
  const pay = sm(t, T.pays - 0.1, T.avoid + 0.3), join = sm(t, T.two - 0.1, T.stacked + 0.25), rare = sm(t, T.replace - 0.5, T.replace + 0.3);
  onZ(g, c, P, PB.z, () => {
    const Lz = L * hz(PB.z) * k; halo(g, PB.x, -200, 300, 0.16 * Lz);
    Pl.plinth(g, PB.x, 0, 360, 44, Lz);
    // the annoyance: a rough boulder on the track; a barrier arm lifts when the coin is paid
    g.save(); g.translate(PB.x + 70, -44); const sh = 1 - 0.0 * pay;
    g.beginPath(); for (let i = 0; i <= 11; i++) { const a = (i / 11) * D.TAU, r = 110 * (0.78 + 0.28 * hsh(i * 2.3)); g.lineTo(Math.cos(a) * r * 1.15, -100 + Math.sin(a) * r * 0.9); } g.closePath();
    g.fillStyle = D.col(D.K.grey, Lz * sh); g.fill(); g.strokeStyle = D.col(D.K.line, Lz, 0.6); g.lineWidth = 2.5; g.stroke(); g.restore();
    D.rrect(g, PB.x - 150, -44 - 120, 40, 120, 8); g.fillStyle = D.col(D.K.dim, Lz); g.fill();           // toll post
    g.save(); g.translate(PB.x - 130, -44 - 100); g.rotate(-1.35 * pay); D.rrect(g, 0, -9, 190, 18, 9); g.fillStyle = `rgba(214,228,255,${0.9 * Lz})`; g.fill(); g.restore();
    D.pill(g, PB.x, -420, 'A PROBLEM PEOPLE PAY TO AVOID', sm(t, T.problem - 0.1, T.problem + 0.3) * Lz * (1 - sm(t, T.two - 0.2, T.two + 0.2)), pop(t, T.problem - 0.1), 26, false);
  });
  if (P !== 'R') onZ(g, c, P, PB.z - 10, () => coinFall(g, t, T.pays - 0.05, 0.7, PB.x - 380, -200, PB.x - 130, -110, 40, L, 150));
  // two plain blocks slide together and light up as one; the rest of the row stays plain
  onZ(g, c, P, 600, () => { const a = sm(t, T.two - 0.2, T.two + 0.4); for (let i = 0; i < 5; i++) R.cube(g, SK.x - 420 + i * 210, 0, 110, L * hz(600) * 0.55 * a, 0, 1); });
  onZ(g, c, P, SK.z, () => {
    const Lz = L * hz(SK.z) * k; halo(g, SK.x, -260, 340, (0.1 + 0.5 * rare) * Lz); Pl.plinth(g, SK.x, 0, 300, 50, Lz);
    const a = sm(t, T.two - 0.1, T.two + 0.4), gap = (1 - join) * 190;
    R.cube(g, SK.x - gap / 2 - 0, -50 - 0, 150, Lz * a, rare, 1);
    O.brick(g, SK.x + 40 + gap, -50 - 0, 190, 64, Lz * a, rare, a);
    if (join > 0.5) { const y = -50 - 150 * (join - 0.5) * 0.0; void y; }
    // stacked: the second skill sits on the first
    const st = sm(t, T.stacked - 0.15, T.stacked + 0.35);
    if (st > 0.01) { g.save(); g.globalAlpha *= st; O.brick(g, SK.x + 20, -50 - 150 - 30 * (1 - st), 210, 64, Lz, rare, 1); g.restore(); }
    D.pill(g, SK.x, -520, 'TWO ORDINARY SKILLS', sm(t, T.skills - 0.1, T.skills + 0.3) * Lz * (1 - rare), pop(t, T.skills - 0.1), 28, false);
    if (rare > 0.01) { K3.ring(g, c, SK.x, SK.z, 220, 0.8 * rare * L, 5); V.lighter(g, () => { D.glowDot(g, SK.x, -230, 230, 0.4 * rare * L, '141,181,255'); D.glint(g, SK.x + 40, -300, 40, 0.9 * rare * L); }); }
  });
};

/* ---------------------------------------------------------------- 5: decisions made once (switches set ahead; a ball passes the temptation) */
const RAIL = [[X5 - 760, 0, 120], [X5 - 400, 0, 140], [X5 - 40, 0, 160], [X5 + 320, 0, 160], [X5 + 700, 0, 150]];
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.4 || t > LE(5) + 1.8) return;
  const lt = scn(g, c, t, P, 5, X5, 900), L = lt, k = sm(t, LS(5) - 0.3, LS(5) + 0.5);
  const sw = [T.decisions, T.made, T.once].map((a) => sm(t, a - 0.1, a + 0.35));
  const tem = sm(t, T.tempted - 0.2, T.tempted + 0.3);
  if (P === 'F') { ribbon(g, c, RAIL.map((q) => [q[0], -4, q[2] - 36]), 0.55 * k * lt, 8, 2.2); ribbon(g, c, RAIL.map((q) => [q[0], -4, q[2] + 36]), 0.55 * k * lt, 8, 2.2); }
  // three switches, flipped ahead of time
  [0, 1, 2].forEach((i) => onZ(g, c, P, RAIL[i + 1][2] - 10, () => {
    const Lz = L * hz(RAIL[i + 1][2]) * k, x = RAIL[i + 1][0];
    halo(g, x, -100, 160, 0.18 * sw[i] * Lz);
    D.rrect(g, x - 36, -110, 72, 110, 14); g.fillStyle = D.col(D.K.deep, Lz); g.fill(); g.strokeStyle = `rgba(141,181,255,${(0.35 + 0.55 * sw[i]) * Lz})`; g.lineWidth = 3; g.stroke();
    g.save(); g.translate(x, -55); g.rotate(mix(-0.55, 0.55, sw[i])); D.rrect(g, -7, -50, 14, 60, 7); g.fillStyle = `rgba(226,236,255,${Lz})`; g.fill(); g.restore();
  }));
  // the temptation, off the track; its gate stays shut
  onZ(g, c, P, 70, () => {
    const Lz = L * hz(70) * k * tem; if (Lz <= 0.003) return;
    const x = X5 + 80; halo(g, x, -200, 300, (0.25 + 0.2 * Math.sin(t * 4)) * Lz);
    R.cube(g, x, -4, 150, Lz, 0.2, 1);
    D.rrect(g, x - 160, -140, 14, 140, 6); g.fillStyle = D.col(D.K.line, Lz, 0.9); g.fill(); D.rrect(g, x + 150, -140, 14, 140, 6); g.fill();
  });
  // the ball rolls straight on
  const u = clamp((t - (T.decisions + 0.2)) / (T.decide5 + 0.6 - (T.decisions + 0.2)));
  if (P === 'F' && u > 0.001) { const pt = u * 4, j = Math.min(3, Math.floor(pt)); spark(g, c, mix(RAIL[j][0], RAIL[j + 1][0], pt - j), -34, mix(RAIL[j][2], RAIL[j + 1][2], pt - j), 20, lt * clamp(u * 6) * (1 - sm(t, LE(5) + 0.3, LE(5) + 0.8))); }
  onZ(g, c, P, 150, () => { const a = sm(t, T.nothing - 0.2, T.nothing + 0.5); if (a > 0.003) { halo(g, RAIL[4][0] + 20, -150, 340, 0.4 * a * L); K3.ring(g, c, RAIL[4][0] + 20, 150, 150, 0.8 * a * L, 5); } });
};

/* ---------------------------------------------------------------- 6: the guide's real pages gather into one; it is free */
const PG6 = ['p03', 'p04', 'p05', 'p06', 'p09', 'p10'];
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.4) return;
  const lt = scn(g, c, t, P, 6, X6, 800), L = lt, fa = 1 - sm(t, AT - 1.0, AT - 0.55);
  const gather = sm(t, T.exercise - 0.2, T.free - 0.1);
  const items = PG6.map((key, i) => {
    const a = (i - 2.5) * 0.52, fx = X6 + Math.sin(a) * 640, fz = 120 + (1 - Math.cos(a)) * 760, fy = -520 - 30 * Math.abs(i - 2.5);
    const tx = X6 - 10 + i * 7, ty = -560 - i * 6, tz = 140 + i * 18;
    return {key, i, x: mix(fx, tx, gather), y: mix(fy, ty, gather) + 12 * Math.sin(t * 0.9 + i) * (1 - gather), z: mix(fz, tz, gather), r: mix(a * 0.14, 0, gather), k: sm(t, T.six - 0.5 + i * 0.1, T.six + 0.1 + i * 0.1)};
  }).sort((a, b) => b.z - a.z);
  items.forEach((q) => {
    if (!vis(P, q.z) || q.k <= 0.003 || !at(g, c, q.z, P)) return;
    const Lq = L * hz(q.z) * fa * (gather > 0.5 && q.i !== 5 ? mix(1, 0.6, gather) : 1), big = q.i === 5 ? mix(1.1, 1.45, gather) : 1.1;
    rise(g, q.k, 900, () => { g.save(); g.translate(q.x, q.y); g.rotate(q.r); halo(g, 0, 0, PW * 0.6, 0.13 * Lq); pane(g, IM[q.key], PW * big, PHh * big, Lq, ((q.x - c.x) / 900) * 0.3); g.restore(); });
  });
  onZ(g, c, P, 60, () => {
    const a = sm(t, T.free - 0.05, T.free + 0.3) * L * fa;
    D.pill(g, X6, -300, 'FREE · 17-PAGE PDF', a, pop(t, T.free - 0.05), 56, true);
    const b = sm(t, T.click - 0.1, T.click + 0.3) * L * fa;
    D.pill(g, X6, -170, 'LEARN MORE  →', b, pop(t, T.click - 0.1) * (1 + 0.05 * pulse(t, T.more2, 0.2)), 44, false);
    if (b > 0.01) V.lighter(g, () => D.glowDot(g, X6, -170, 280, 0.22 * b, '141,181,255'));
  });
};

/* ---------------------------------------------------------------- the thread: one light carries each scene into the next */
const HAND: [number, number[], number[]][] = [
  [0, [TANK.x, -420, 160], [X1 - 400, -170, 260]],
  [1, [X1 + 420, -170, 180], [ST3[0].x, -260, 80]],
  [2, [ST3[2].x, -420, 880], [PILE.x, -300, 300]],
  [3, [DOOR.x, -300, 200], [PB.x, -200, 160]],
  [4, [SK.x, -300, 160], [RAIL[0][0], -100, 120]],
  [5, [RAIL[4][0], -150, 150], [X6, -560, 140]],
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

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, threads];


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
  {lines: [line(0, [['Earning', 'earning'], ['more', 'more']]), line(0, [["isn't", 'not'], ['wealth.', 'wealthy']])], accent: ['wealth.'], out: LS(0) + (LE(0) - LS(0)) * 0.62, y: 230, Z: 104},
  {lines: [line(1, [['Not', "isn't"], ['an', 'an'], ['asset.', 'asset']]), line(1, [['A', 'bigger'], ['bill.', 'bill']])], accent: ['bill.'], out: LE(1) + 0.15, y: 230, Z: 104},
  {lines: [line(2, [['10', 'minutes'], ['minutes.', 'minutes']]), line(2, [['10', 'years'], ['years.', 'years#2']])], accent: ['years.'], out: LE(2) + 0.15, y: 230, Z: 104},
  {lines: [line(3, [['Decide', 'decide'], ['where', 'where']]), line(3, [['half', 'half'], ['goes.', 'goes']])], accent: ['half'], out: LE(3) + 0.15, y: 230, Z: 104},
  {lines: [line(4, [['Two', 'two'], ['skills,', 'skills']]), line(4, [['stacked.', 'stacked']])], accent: ['stacked.'], out: LE(4) + 0.15, y: 230, Z: 104},
  {lines: [line(5, [['Decisions,', 'decisions'], ['made', 'made']]), line(5, [['once.', 'once']])], accent: ['once.'], out: LE(5) + 0.15, y: 230, Z: 104},
  {lines: [line(6, [['Millionaire', 'millionaire'], ['Mindset', 'mindset']])], accent: ['Mindset'], out: T.free - 0.15, y: 230, Z: 104},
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
    const s = proj(cam(FLY0), X6, -470, 0);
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
export const Ad7: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="ad7" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.45} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
