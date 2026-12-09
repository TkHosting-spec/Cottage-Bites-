/* YOUR ROUTINE IS EXPOSING YOU (Cryothum-style standard: objects only, banner stars, one continuous camera).
 * What you say (a speech bubble of wants) bursts into a 24-hour day ring: the honest story. Four blue hours fly
 * into the phone (screen time). A rocket that has been launching "next week" for eight months gathers dust. A door
 * to a different life, blocked by the same day repeated, the habit kept under glass. All three, twice. Intentions
 * cost nothing: the receipt prints the day. A quiet desk, one hour a night, a year of dots that become stairs to an
 * open door. The megaphone goes quiet; hour cubes show what you're committed to; today's ring; the future listens
 * to what you do. The light flies into the crown and the system powers down. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, back, inOut, measure, p, shutOff, shutWarp, useReelFonts} from '../reel/kit';
import * as D from '../looking2/draw';
import * as E from './draw2';
import TL from './timeline_lines.json';
import WD from './words.json';

const {clamp, mix, hsh, K} = D;
type G = D.G;

/* ---------------------------------------------------------------- timing (all from the voice) */
const VO = 0.35;
const W = WD as unknown as [string, number, number][][];
const ws = (l: number, w: number) => W[l][w][1] + VO;
const le = (l: number) => (TL as number[][])[l][1] + VO;
const AT = le(10) + 0.95; // the crown is whole: the shutdown begins its count
export const RT = {at: AT, total: AT + SHUT.end};
export const ROUTINE_SECONDS = RT.total;
const sm = (t: number, a: number, b: number) => p(t, a, b, inOut);
const lin = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const easeIn3 = (x: number) => x * x * x;
export const T = {
  say: ws(0, 3), want: ws(0, 5), life: ws(0, 7), daily: ws(0, 9), routine: ws(0, 10), honest: ws(0, 15),
  fin: ws(1, 4), freedom: ws(1, 5), screen: ws(1, 7), four: ws(1, 10), day: ws(1, 13),
  starting: ws(2, 3), business: ws(2, 5), its: ws(2, 6), next: ws(2, 8), eight: ws(2, 11), months: ws(2, 12),
  different: ws(3, 3), but: ws(3, 5), protect: ws(3, 7), habits: ws(3, 9), keeping: ws(3, 10), one4: ws(3, 14),
  look: ws(4, 1), ive: ws(4, 5), all: ws(4, 7), three: ws(4, 8), twice: ws(4, 9),
  intentions: ws(5, 0), free: ws(5, 2), your6: ws(5, 3), receipt: ws(5, 7),
  picture: ws(6, 0), goals: ws(6, 7), oneHour: ws(6, 8), skill: ws(6, 12), every: ws(6, 13), night: ws(6, 14),
  year: ws(7, 1), later: ws(7, 2), nobody: ws(7, 3), ask: ws(7, 6), wanted: ws(7, 9),
  dont: ws(8, 1), announce: ws(8, 4), ambitions: ws(8, 6), habits9: ws(8, 8), showing: ws(8, 11), committed: ws(8, 14),
  so: ws(9, 0), today: ws(9, 3), thats: ws(9, 4), plan: ws(9, 7),
  future: ws(10, 1), listening: ws(10, 3), what: ws(10, 5), do: ws(10, 7), not: ws(10, 8), promise: ws(10, 11),
};

/* ---------------------------------------------------------------- camera: one continuous glide (monotone cubic per axis) */
type Cam = {x: number; y: number; z: number; r: number};
const F = 1000;
const KEYS: [number, number, number, number, number][] = [
  [0, 0, -330, -820, 0], [2.55, 40, -335, -860, 0], [3.95, 650, -330, -880, 0.003], [6.0, 680, -330, -810, 0],
  [7.2, 885, -335, -1010, -0.002], [8.6, 900, -335, -990, 0], [10.15, 1180, -360, -730, 0.002], [10.5, 1195, -362, -720, 0],
  [11.3, 1930, -340, -900, -0.004], [13.6, 1960, -345, -860, 0], [15.65, 2010, -360, -800, 0.003],
  [16.05, 2650, -400, -650, 0], [16.6, 2700, -420, -150, 0], [17.5, 2700, -425, -90, 0], [18.55, 2850, -350, -1100, 0], [21.4, 2860, -360, -1040, 0],
  [23.3, 2240, -560, -2250, 0], [26.95, 2250, -570, -2170, 0],
  [28.05, 4100, -335, -900, 0], [30.7, 4150, -345, -860, 0],
  [31.65, 5300, -380, -900, 0], [34.6, 5300, -390, -830, 0], [37.4, 5310, -430, -900, 0],
  [38.6, 5640, -445, -1050, 0], [39.8, 6280, -470, -1050, 0], [41.2, 6300, -480, -970, 0],
  [42.2, 7300, -330, -820, 0], [44.95, 7320, -335, -780, 0], [45.95, 8100, -360, -900, 0], [49.4, 8110, -380, -830, 0],
  [50.55, 9100, -330, -860, 0], [52.95, 9110, -335, -730, 0],
  [55.5, 9200, -480, -1250, 0], [57.6, 9230, -560, -1400, 0], [AT + 6.5, 9240, -600, -1500, 0],
];
const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length, d: number[] = [], h: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h.push(xs[i + 1] - xs[i]); d.push((ys[i + 1] - ys[i]) / h[i]); }
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) continue;
    const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
    m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
  }
  return (t: number) => {
    if (t <= xs[0]) return ys[0];
    if (t >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (t > xs[i + 1]) i++;
    const s = (t - xs[i]) / h[i], s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * ys[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (-2 * s3 + 3 * s2) * ys[i + 1] + (s3 - s2) * h[i] * m[i + 1];
  };
};
const KT = KEYS.map((k) => k[0]);
const CX = monotone(KT, KEYS.map((k) => k[1])), CY = monotone(KT, KEYS.map((k) => k[2])), CZ = monotone(KT, KEYS.map((k) => k[3])), CR = monotone(KT, KEYS.map((k) => k[4]));
const cam = (t: number): Cam => ({x: CX(t) + Math.sin(t * 0.37) * 7 + Math.sin(t * 0.83) * 3, y: CY(t) + Math.cos(t * 0.29) * 6, z: CZ(t) + Math.sin(t * 0.23) * 10, r: CR(t) + Math.sin(t * 0.21) * 0.004});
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
const spotW = (g: G, c: Cam, t: number, sx: number, sy: number, sz: number, px: number, py: number, pz: number, pw: number, a: number, seed: number) => {
  if (a <= 0.003 || pz - c.z < 40) return;
  const s = proj(c, sx, sy, sz), q = proj(c, px, py, pz);
  scr(g); D.spot(g, s.x, s.y, q.x, q.y, pw * q.S, a, t, seed, 30 * s.S);
};
const add = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
const alpha = (g: G, a: number, fn: () => void) => { if (a <= 0.003) return; const o = g.globalAlpha; g.globalAlpha = o * clamp(a); fn(); g.globalAlpha = o; };
const flick = (t: number, on: number) => (t < on ? 0 : t < on + 0.05 ? 1 : t < on + 0.1 ? 0.3 : sm(t, on + 0.1, on + 0.25));
const spring = (t: number, at: number, amp: number, f = 9, d = 5) => (t < at ? 0 : amp * Math.exp(-(t - at) * d) * Math.sin((t - at) * f));
const pulse = (t: number, at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
const txt = (g: G, s: string, x: number, y: number, font: string, fill: string, spacing = 0, align: CanvasTextAlign = 'center') => {
  g.font = font; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle';
  (g as unknown as {letterSpacing: string}).letterSpacing = `${spacing}px`; g.fillText(s, x, y); (g as unknown as {letterSpacing: string}).letterSpacing = '0px';
};

/* ---------------------------------------------------------------- world layout */
const XB1 = 0, YB1 = -430;           // what you say
const XR = 650, RR = 200, RBW = 70, RO = RR + RBW / 2 + 16, RCY = -(RO + 64); // the day ring
const XP = 1250, PW = 230, PH = 450;  // phone
const XK = 2050, XBD = XK - 340;      // rocket, launch board
const XD = 3050, XDR = 2700, DZ = 1620, DW = 420, DH = 860; // the ring + glass in front; the door to a different life, far behind
const XB6 = 3930, XPR = 4300;         // intentions bubble, receipt printer
const XDK = 5300, DKW = 560;          // the quiet desk
const GP = 22, GX0 = XDK - (51 * GP) / 2, GY0 = -1000, GZ = 500; // a year of nights
const STEPS = Array.from({length: 8}, (_, j) => ({x0: 5860 + 80 * j, x1: 5940 + 80 * j, top: -55 * (j + 1)}));
const PLAT = {x0: 6500, x1: 6720, top: -440}, XD8 = 6610;
const XM = 7300;                      // megaphone
const XC = [7860, 8100, 8340];        // hour cube columns: phone, business, skill
const XT = 9100;                      // today's ring
const XF = 9900, FZ = 1800;           // the future, listening
const XB11 = 8790, YB11 = -600;

/* ---------------------------------------------------------------- the day ring's hours */
const PHN = [19, 20, 21, 22];
const segYou = (i: number): E.Seg => {
  if (PHN.includes(i)) return {c: K.b3, lum: 1, glow: 0.45};
  if (i < 7 || i === 23) return {c: K.dim, lum: 1.1};
  if (i === 7) return {c: K.grey, lum: 1.1};
  if (i === 8 || i === 18) return {c: K.mid, lum: 0.75};
  return {c: K.line, lum: 0.72};
};
const segMid = (x: number, cy: number, i: number, r = RR) => { const am = -Math.PI / 2 + ((i + 0.5) / 24) * TAU2; return {x: x + Math.cos(am) * r, y: cy + Math.sin(am) * r, am}; };
const TAU2 = Math.PI * 2;

/* ---------------------------------------------------------------- S1: the bubble of wants bursts into the day */
const BURST = T.life + 0.42;
const hand1 = (t: number) => 24 * p(t, BURST + 0.5, BURST + 2.6, inOut);
const ARR1 = Array.from({length: 24}, (_, i) => { for (let tt = BURST; tt < BURST + 4; tt += 0.004) if (hand1(tt) >= i + 0.3) return tt; return BURST + 2.6; });
const spot1 = (t: number) => flick(t, T.routine - 0.08) * (1 - sm(t, 11.0, 11.6));
const bubble1 = (g: G, c: Cam, t: number) => {
  if (t > BURST + 0.3) return;
  if (!pl(g, c, 0)) return;
  const sc = (0.78 + 0.22 * p(t, 0, 0.55, back)) * (1 + 0.1 * p(t, BURST - 0.18, BURST)) * (1 - p(t, BURST, BURST + 0.16, inOut));
  const y = YB1 + Math.sin(t * 1.7) * 9;
  D.floorShadow(g, XB1, 0, 230 * sc, 0.55);
  E.bubble(g, XB1, y, 540, 270, 0.72, sc);
  const ic = [[-160, E.iconKey], [0, E.iconRocket], [160, E.iconDoor]] as const;
  ic.forEach(([dx, fn], i) => {
    const k = p(t, 0.45 + 0.32 * i, 0.85 + 0.32 * i, back) * sc; if (k <= 0.01) return;
    const glow = pulse(t, T.want + 0.15 * i, 0.25);
    add(g, () => D.glowDot(g, XB1 + dx * sc, y - 4 * sc, 90 * k, 0.25 + 0.4 * glow));
    fn(g, XB1 + dx * sc, y - 4 * sc, 2.5 * k, D.col(K.b3, 0.95));
  });
  if (t > BURST - 0.05) { scr(g); const q = proj(c, XB1, y, 0); D.glint(g, q.x, q.y, 160 * q.S * (1 - lin(t, BURST, BURST + 0.3)), 1 - lin(t, BURST, BURST + 0.3)); }
};
const particles1 = (g: G, c: Cam, t: number) => {
  if (t < BURST - 0.02 || t > BURST + 3.4) return;
  if (!pl(g, c, 0)) return;
  add(g, () => {
    for (let k = 0; k < 48; k++) {
      const i = k >> 1, tb = BURST + hsh(k * 1.3) * 0.1, ta = ARR1[i];
      const sx = XB1 + (hsh(k * 2.7) - 0.5) * 420, sy = YB1 + (hsh(k * 3.9) - 0.5) * 170;
      const m = segMid(XR, RCY, i), cx = (sx + m.x) / 2 + (hsh(k * 5.1) - 0.5) * 200, cy = Math.min(sy, m.y) - 220 - hsh(k * 6.3) * 220;
      for (let j = 0; j < 4; j++) {
        const u = clamp((t - j * 0.018 - tb) / Math.max(0.35, ta - tb)); if (u <= 0 || u >= 1) continue;
        const e = inOut(u), x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * m.x, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * m.y;
        D.glowDot(g, x, y, 26 - j * 4, 0.55 * (1 - j * 0.22));
        if (j === 0) { g.fillStyle = 'rgba(240,246,255,0.95)'; g.beginPath(); g.arc(x, y, 4, 0, TAU2); g.fill(); }
      }
    }
  });
};

/* ---------------------------------------------------------------- S1-S2: the ring, the phone, four hours */
const DEP = PHN.map((_, k) => T.screen + 0.0 + 0.14 * k);
const ring1 = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < BURST - 0.4 || t > 13.5) return;
  const a = p(t, BURST - 0.3, BURST + 0.3) * (1 - sm(t, 12.0, 13.0)), sa = spot1(t);
  if (!R) spotW(g, c, t, XR, -1750, 0, XR, 0, 0, 290, sa, 1);
  if (!pl(g, c, 0, R)) return;
  alpha(g, a, () => {
    if (!R) D.floorShadow(g, XR, 0, 200, 0.9);
    const h = hand1(t);
    E.dayRing(g, XR, RCY, RR, RBW, (i) => {
      const k = clamp((h - i) * 1.4); if (k <= 0) return {c: K.dim, lum: 1, a: 0};
      const s = segYou(i), pk = PHN.indexOf(i);
      if (pk >= 0 && t > T.screen - 0.2) {
        if (t >= DEP[pk]) return {c: K.navy, lum: 1, a: 0.7};
        return {...s, off: 60 * p(t, T.screen - 0.2, DEP[pk]), glow: 0.9};
      }
      return {...s, s: 0.55 + 0.45 * back(k), a: k};
    }, h, 0.45 + 0.55 * sa, (cg) => alpha(cg, p(t, BURST + 1.6, BURST + 2.4), () => txt(cg, '24h', 0, 62, '300 50px InterTightR', K.card)), p(t, BURST + 0.3, BURST + 0.6));
  });
};
const PIVOT = T.screen - 0.12;
const phoneScreen = (t: number) => (sg: G, w: number, h: number) => {
  const sw = sm(t, PIVOT - 0.05, PIVOT + 0.18);
  sg.fillStyle = '#0B0E14'; sg.fillRect(0, 0, w, h);
  if (sw < 1) alpha(sg, 1 - sw, () => { // the feed: a saved post about financial freedom
    const ig = sg.createLinearGradient(0, 40, 0, h * 0.5); ig.addColorStop(0, '#0E1A36'); ig.addColorStop(1, '#2B5FCC');
    sg.fillStyle = ig; sg.fillRect(12, 46, w - 24, h * 0.46);
    D.glowDot(sg, w * 0.5, h * 0.3, w * 0.55, 0.45, '200,220,255');
    txt(sg, 'FINANCIAL', w / 2, h * 0.24, '700 27px InterTightR', '#F4F7FC', 1.5);
    txt(sg, 'FREEDOM', w / 2, h * 0.32, '700 27px InterTightR', '#F4F7FC', 1.5);
    D.heart(sg, 32, h * 0.62, 11, 'rgba(201,209,222,0.8)');
    sg.strokeStyle = 'rgba(201,209,222,0.8)'; sg.lineWidth = 3; sg.beginPath(); sg.arc(72, h * 0.62, 10, 0, TAU2); sg.stroke();
    const bk = p(t, T.freedom - 0.05, T.freedom + 0.3, back), bx = w - 34, by = h * 0.62, bs = 1 + 0.35 * Math.max(0, 1 - Math.abs(t - T.freedom - 0.08) / 0.18);
    sg.save(); sg.translate(bx, by); sg.scale(bs, bs);
    sg.beginPath(); sg.moveTo(-9, -12); sg.lineTo(9, -12); sg.lineTo(9, 13); sg.lineTo(0, 5); sg.lineTo(-9, 13); sg.closePath();
    sg.fillStyle = bk > 0.5 ? K.glow : 'rgba(0,0,0,0)'; sg.fill(); sg.strokeStyle = bk > 0.5 ? K.glow : 'rgba(201,209,222,0.8)'; sg.lineWidth = 3; sg.stroke(); sg.restore();
    sg.fillStyle = 'rgba(201,209,222,0.25)'; sg.fillRect(18, h * 0.7, w * 0.72, 9); sg.fillRect(18, h * 0.745, w * 0.5, 9);
  });
  if (sw > 0) alpha(sg, sw, () => { // screen time
    const m = Math.round(252 * p(t, DEP[0] + 0.45, DEP[3] + 0.6, inOut));
    txt(sg, 'SCREEN TIME', w / 2, h * 0.13, '500 16px InterTightR', K.mid, 3);
    txt(sg, `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`, w / 2, h * 0.26, '300 54px InterTightR', K.card);
    const hs = [0.62, 0.71, 0.55, 0.8, 0.66, 0.74, (m / 252) * 0.86], bw = (w - 48) / 7;
    hs.forEach((v, i) => {
      const bh = (h * 0.4) * v * (i < 6 ? p(t, PIVOT + 0.1 + 0.04 * i, PIVOT + 0.5 + 0.04 * i) : 1), x = 24 + i * bw + bw * 0.18, yb = h * 0.84;
      if (bh > 1) { D.rrect(sg, x, yb - bh, bw * 0.64, bh, 5); sg.fillStyle = i === 6 ? K.b3 : '#2A3448'; sg.fill(); }
      txt(sg, 'MTWTFSS'[i], x + bw * 0.32, h * 0.9, '500 13px InterTightR', K.grey);
    });
    const fl = DEP.reduce((s, d) => s + Math.max(0, 1 - Math.abs(t - d - 0.55) / 0.1), 0);
    if (fl > 0) { sg.fillStyle = `rgba(141,181,255,${0.35 * clamp(fl)})`; sg.fillRect(0, 0, w, h); }
  });
};
const scenePhone = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 6.1 || t > 28.0) return;
  if (!pl(g, c, 0, R)) return;
  const a = p(t, 6.2, 6.6), k = p(t, 6.2, 6.9, back);
  alpha(g, a, () => {
    if (!R) { D.floorShadow(g, XP, 0, 150, 0.9); add(g, () => D.glowDot(g, XP, -230, 330, 0.16)); }
    D.phone(g, XP, (1 - k) * 60, PW, PH, 0.92, phoneScreen(t));
  });
  if (R) return;
  // four blue hours leave the ring and fly into the phone
  add(g, () => {
    PHN.forEach((i, kk) => {
      const u = lin(t, DEP[kk], DEP[kk] + 0.55); if (u <= 0 || u >= 1) return;
      const m = segMid(XR, RCY, i, RR + 60), tx = XP, ty = -230, cx = (m.x + tx) / 2, cy = Math.min(m.y, ty) - 240;
      for (let j = 0; j < 4; j++) {
        const e = inOut(clamp(u - j * 0.035)), x = (1 - e) * (1 - e) * m.x + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * m.y + 2 * (1 - e) * e * cy + e * e * ty;
        D.glowDot(g, x, y, 60 - 10 * j, 0.5 * (1 - j * 0.24));
        if (!j) { D.rrect(g, x - 24, y - 15, 48, 30, 9); g.fillStyle = 'rgba(141,181,255,0.95)'; g.fill(); }
      }
    });
  });
};

/* ---------------------------------------------------------------- S3: the launch that is always next week */
const MONTHS = ['APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];
const M0 = T.its, M1 = T.months + 0.1;
const monthN = (t: number) => (t < M0 ? 0 : Math.min(8, Math.floor(8 * lin(t, M0, M1)) + 1));
const dustK = (t: number) => sm(t, M0 + 0.1, 16.0);
const spotK = (t: number) => flick(t, 11.05) * (1 - 0.3 * dustK(t)) * (1 - sm(t, 16.0, 16.6));
const sceneRocket = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 10.2 || t > 28.0) return;
  const sk = spotK(t), dust = dustK(t), lk = Math.max(sk, spot5(t, 1));
  if (!R) spotW(g, c, t, XK, -1850, 0, XK, 0, 0, 270, sk, 4);
  if (!pl(g, c, 0, R)) return;
  const lights = t < M0 ? 0.6 + 0.4 * Math.sin(t * 5) : (hsh(Math.floor(t * 9)) > 0.45 + 0.4 * dust ? 1 : 0.15);
  if (!R) D.floorShadow(g, XK, 0, 220, 0.9);
  E.rocket(g, XK, 0, 1, 0.42 + 0.58 * lk, dust, lights);
  // the launch board: NEXT WEEK, month after month
  const bo = flick(t, T.starting - 0.05), n = monthN(t);
  g.fillStyle = D.col(K.grey, 0.9); g.fillRect(XBD - 115, -470, 10, 470); g.fillRect(XBD + 105, -470, 10, 470);
  D.rrect(g, XBD - 155, -600, 310, 140, 16); g.fillStyle = D.col(K.deep, 1); g.fill(); g.strokeStyle = D.col(K.line, 0.85); g.lineWidth = 2.5; g.stroke();
  if (R) return;
  const since = t - (M0 + ((n - 1) / 8) * (M1 - M0)), dip = n > 0 && since < 0.09 ? 0.15 : 1;
  alpha(g, bo, () => {
    txt(g, 'LAUNCH', XBD, -571, '500 18px InterTightR', K.mid, 5);
    add(g, () => D.glowDot(g, XBD, -527, 150, 0.3 * dip));
    txt(g, 'NEXT WEEK', XBD, -527, '600 44px InterTightR', D.col(K.glow, 0.5 + 0.55 * dip), 1);
    for (let i = 0; i < 8; i++) {
      const on = i < n; g.fillStyle = on ? K.glow : 'rgba(74,86,112,0.6)'; g.beginPath(); g.arc(XBD - 30 + i * 21, -482, 5.5, 0, TAU2); g.fill();
      if (on && i === n - 1) add(g, () => D.glowDot(g, XBD - 30 + i * 21, -482, 26, 0.6));
    }
    if (n > 0) txt(g, MONTHS[n - 1], XBD - 104, -482, '600 17px InterTightR', K.card, 2);
  });
  const ps = p(t, T.eight - 0.05, T.eight + 0.3, back);
  D.pill(g, XBD, -680, '8 MONTHS', ps * (1 - sm(t, 16.0, 16.5)), ps, 34, true);
};

/* ---------------------------------------------------------------- S4: the door, the same day repeated, kept under glass */
const ROLL0 = 18.1, ROLL1 = 19.0, JAR0 = T.protect - 0.12, JAR1 = JAR0 + 0.3;
const ringX4 = (t: number) => mix(2000, XD, p(t, ROLL0, ROLL1, Easing.bezier(0.25, 0.6, 0.3, 1)));
const light4 = (t: number) => sm(t, 15.9, 16.7) * (1 - 0.72 * sm(t, T.keeping, T.one4 + 0.3)) * (1 - sm(t, 22.0, 23.0));
const open4 = (t: number) => 0.1 + 0.3 * sm(t, T.different - 0.1, T.different + 0.7) - 0.4 * sm(t, T.keeping, T.one4 + 0.25);
const copyF = (t: number, k: number) => (k / 5) * p(t, T.habits - 0.15 + 0.14 * k, T.habits + 0.5 + 0.14 * k, inOut);
const sceneFar4 = (g: G, c: Cam, t: number) => {
  if (t < 15.4 || t > 23.2) return;
  const L = light4(t), da = p(t, 15.5, 16.2) * (1 - sm(t, 22.0, 23.0));
  // light spilling across the floor toward us
  if (L > 0.003 && DZ - c.z > 40) {
    const zn = Math.max(c.z + 160, 120), xn = XDR, q = [proj(c, XDR - DW * 0.42, 0, DZ), proj(c, XDR + DW * 0.42, 0, DZ), proj(c, xn + 420, 0, zn), proj(c, xn - 420, 0, zn)];
    scr(g);
    add(g, () => {
      const gr = g.createLinearGradient(0, q[0].y, 0, q[2].y); gr.addColorStop(0, `rgba(205,222,255,${0.3 * L * (0.4 + open4(t))})`); gr.addColorStop(1, 'rgba(141,181,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(q[0].x, q[0].y); g.lineTo(q[1].x, q[1].y); g.lineTo(q[2].x, q[2].y); g.lineTo(q[3].x, q[3].y); g.closePath(); g.fill();
    });
  }
  if (pl(g, c, DZ)) alpha(g, da, () => E.door(g, XDR, 0, DW, DH, 0.85, open4(t), L));
  // the same day, again and again, standing between you and the door
  for (let k = 4; k >= 1; k--) {
    const f = copyF(t, k), Z = DZ * f; if (Z < 6) continue;
    if (!pl(g, c, Z)) continue;
    alpha(g, (1 - 0.13 * k) * (1 - sm(t, 22.0, 22.8)), () => { D.floorShadow(g, mix(XD, XDR - 250, f), 0, 200, 0.7); E.dayRing(g, mix(XD, XDR - 250, f), -RO, RR, RBW, segYou, 21.3, 0.66 - 0.06 * k, undefined, 1, 0, false); });
  }
};
const sceneJar = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < ROLL0 || t > 28.0) return;
  if (!pl(g, c, 0, R)) return;
  const X = ringX4(t), rot = (X - XD) / RO, hit = spring(t, JAR1, 6, 34, 9);
  if (!R) D.floorShadow(g, X, 0, 220, 0.9);
  const rim = light4(t) * 0.25;
  E.dayRing(g, X, -RO + hit, RR, RBW, segYou, 21.3, 0.72 + rim, undefined, 1, rot, false);
  if (t > JAR0) {
    const jy = t < JAR1 ? mix(-1900, 0, easeIn3(lin(t, JAR0, JAR1))) : spring(t, JAR1, -16, 30, 10);
    E.jar(g, XD, jy, 2 * RO + 64, 2 * RO + 70, lin(t, JAR0, JAR0 + 0.08), 0.95, false);
    if (!R && t > JAR1 - 0.02 && t < JAR1 + 0.5) { scr(g); const q = proj(c, XD - RO * 0.55, -2 * RO - 40, 0); D.glint(g, q.x, q.y, 70 * q.S, 1 - lin(t, JAR1, JAR1 + 0.5)); }
  }
};

/* ---------------------------------------------------------------- S5: all three, twice */
const ON5 = [T.ive + 0.35, T.all, T.three + 0.03];
const spot5 = (t: number, j: number) => {
  let a = flick(t, ON5[j]) * (1 - sm(t, 27.0, 27.45));
  const tb = T.twice - 0.04 + 0.07 * j;
  if (t > tb && t < tb + 0.11) a *= 0.05;
  return a;
};
const OBJ5 = [{x: XP, top: -450}, {x: XK, top: -490}, {x: XD, top: -2 * RO - 120}];
const sceneThree = (g: G, c: Cam, t: number) => {
  if (t < 24.5 || t > 27.8) return;
  OBJ5.forEach((o, j) => spotW(g, c, t, o.x, -1950, 0, o.x, 0, 0, 230, spot5(t, j), 11 + j));
  if (!pl(g, c, 0)) return;
  OBJ5.forEach((o, j) => { const s = p(t, T.twice + 0.1 + 0.07 * j, T.twice + 0.45 + 0.07 * j, back); D.pill(g, o.x, o.top - 90, '×2', s * (1 - sm(t, 27.2, 27.6)), s, 84, true); });
};

/* ---------------------------------------------------------------- S6: intentions are free, the receipt prints the day */
const PR0 = T.your6 - 0.05, PR1 = T.receipt + 0.5;
const paperLen = (t: number) => { const l = 560 * p(t, PR0, PR1, Easing.bezier(0.35, 0, 0.45, 1)); return Math.floor(l / 10) * 10 + (l % 10) * 0.35; };
const receiptRows = (g: G, w: number) => {
  txt(g, 'TODAY', w / 2, 40, '600 22px InterTightR', K.deep, 6);
  g.fillStyle = 'rgba(42,52,72,0.5)'; for (let x = 16; x < w - 16; x += 12) { g.fillRect(x, 66, 7, 2); g.fillRect(x, 254, 7, 2); }
  const rows: [typeof E.iconPhone, string][] = [[E.iconPhone, '4h 12m'], [E.iconBook, '0h 00m'], [E.iconRocket, '0h 00m']];
  rows.forEach(([ic, v], i) => {
    const y = 108 + i * 54;
    ic(g, 42, y, 1.05, i ? K.grey : K.b3);
    txt(g, v, w - 22, y, '600 31px InterTightR', i ? K.grey : K.deep, 0, 'right');
  });
  for (let i = 0; i < 26; i++) { const x = 30 + i * 7 + (hsh(i) > 0.5 ? 2 : 0); g.fillStyle = K.deep; g.fillRect(x, 286, hsh(i * 3) > 0.6 ? 4 : 2, 54); }
};
const sceneReceipt = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 26.8 || t > 32.2) return;
  if (!R) spotW(g, c, t, XPR, -1800, 0, XPR, 0, 0, 250, 0.7 * flick(t, PR0 - 0.15) * (1 - sm(t, 31.2, 31.8)), 6);
  if (!pl(g, c, 0, R)) return;
  if (!R) D.floorShadow(g, XPR, 0, 190, 0.9);
  const printing = t > PR0 && t < PR1 ? 1 : 0;
  E.printer(g, XPR, 0, 0.9, printing * (0.5 + 0.5 * Math.sin(t * 22)));
  E.paper(g, XPR, -176, 270, paperLen(t), 0.66, receiptRows, Math.sin(t * 1.3) * 0.012);
  if (R) return;
  // intentions: a bubble with a £0 tag
  const sc = p(t, T.intentions - 0.25, T.intentions + 0.2, back) * (1 - sm(t, T.receipt - 0.4, T.receipt + 0.1));
  if (sc > 0.01) {
    const y = -470 + Math.sin(t * 1.6) * 8;
    E.bubble(g, XB6, y, 300, 150, 0.78, sc);
    for (let i = 0; i < 3; i++) { const b = 0.5 + 0.5 * Math.sin(t * 6 - i * 0.9); g.fillStyle = D.col(K.deep, 1, 0.5 + 0.5 * b); g.beginPath(); g.arc(XB6 + (i - 1) * 42 * sc, y - (6 + b * 6) * sc, 11 * sc, 0, TAU2); g.fill(); }
    const tg = p(t, T.free - 0.1, T.free + 0.3, back) * sc;
    if (tg > 0.01) {
      const sw = Math.sin(t * 2.6) * 0.16, ax = XB6 + 95 * sc, ay = y + 70 * sc, len = 150, px = ax + Math.sin(sw) * len, py = ay + Math.cos(sw) * len;
      g.strokeStyle = `rgba(201,209,222,${0.8 * tg})`; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(px, py - 28); g.stroke();
      D.pill(g, px, py, '£0', tg, tg, 40, true);
    }
  }
};

/* ---------------------------------------------------------------- S7: one hour, one skill, every night; a year of nights */
const LAMP = T.oneHour - 0.05;
const FILL0 = T.every - 0.12, FILL1 = T.later + 0.08;
const DOTS = Array.from({length: 364}, (_, k) => {
  const col = Math.floor(k / 7), row = k % 7, b = k % 9;
  const blk = b < 8 ? STEPS[b] : PLAT, top = blk.top;
  const tx = blk.x0 + 7 + hsh(k * 3.1) * (blk.x1 - blk.x0 - 14), ty = top + 7 + hsh(k * 5.3) * (-top - 14);
  const dep = T.nobody - 0.25 + (b / 9) * 0.55 + hsh(k * 7.7) * 0.25;
  return {gx: GX0 + col * GP, gy: GY0 + row * GP, tx, ty, b, dep, arr: dep + 0.62 + hsh(k * 2.2) * 0.2};
});
const BLKN = Array.from({length: 9}, (_, b) => DOTS.filter((d) => d.b === b).length);
const sceneGrid = (g: G, c: Cam, t: number) => {
  if (t < 36.0 || t > 41.0) return;
  const ga = p(t, 36.3, 36.9) * (1 - sm(t, 39.8, 40.4));
  if (ga <= 0.003 || !pl(g, c, GZ)) return;
  const n = 364 * lin(t, FILL0, FILL1);
  alpha(g, ga, () => {
    for (let k = 0; k < 364; k++) {
      const d = DOTS[k], gone = t > d.dep, on = k < n;
      D.rrect(g, d.gx - 6.5, d.gy - 6.5, 13, 13, 3);
      if (on && !gone) { g.fillStyle = D.col(K.b3, 0.75 + 0.35 * clamp(1 - (n - k) / 30)); g.fill(); }
      else { g.fillStyle = 'rgba(23,29,41,0.9)'; g.fill(); g.strokeStyle = 'rgba(74,86,112,0.55)'; g.lineWidth = 1.2; g.stroke(); }
    }
    if (n > 1 && n < 364) { const d = DOTS[Math.floor(n)] ?? DOTS[363]; add(g, () => D.glowDot(g, d.gx, GY0 + 66, 150, 0.45)); }
  });
};
const sceneDesk = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 30.0 || t > 40.5) return;
  const on = flick(t, LAMP);
  const top = -290;
  if (!pl(g, c, 0, R)) return;
  const lum = 0.42 + 0.48 * on;
  if (!R) D.floorShadow(g, XDK, 0, 300, 0.9);
  E.desk(g, XDK, 0, DKW, lum);
  E.notebook(g, XDK + 10, top, 210, lum, lin(t, LAMP + 0.4, T.night + 0.2));
  E.mug(g, XDK + 200, top, 0.95, lum, t, 0.8);
  const bulb = E.lamp(g, XDK - 185, top, 0.95, lum + 0.1 * on, on);
  if (R) return;
  if (on > 0.003) {
    scr(g); const s = proj(c, bulb.x, bulb.y, 0), q = proj(c, XDK + 10, top - 4, 0);
    D.spot(g, s.x, s.y, q.x, q.y, 150 * q.S, on * 0.95, t, 21, 36 * s.S);
    add(g, () => D.glowDot(g, s.x, s.y, 110 * s.S, 0.6 * on, '230,238,255'));
    pl(g, c, 0);
  }
  const ps = p(t, LAMP + 0.1, LAMP + 0.45, back);
  D.pill(g, XDK - 185, top - 330, '21:00', ps * (1 - sm(t, 37.2, 37.7)), ps, 34, true);
};

/* ---------------------------------------------------------------- S8: a year later, the nights are stairs to the door */
const open8 = (t: number) => 0.85 * sm(t, T.ask + 0.05, T.wanted + 0.55);
const light8 = (t: number) => sm(t, T.ask - 0.05, T.wanted + 0.35);
const sceneStairs = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 38.6 || t > 43.0) return;
  const arrived = new Array(9).fill(0);
  for (const d of DOTS) if (t > d.arr) arrived[d.b]++;
  if (!pl(g, c, 0, R)) return;
  STEPS.forEach((s, j) => { const a = arrived[j] / BLKN[j]; if (a > 0.003) alpha(g, a, () => D.block(g, s.x0, s.x1, s.top, 0, 0.62 + 0.3 * light8(t))); });
  const pa = arrived[8] / BLKN[8];
  if (pa > 0.003) alpha(g, pa, () => {
    D.block(g, PLAT.x0, PLAT.x1, PLAT.top, 0, 0.62 + 0.3 * light8(t));
    E.door(g, XD8, PLAT.top, 180, 300, 0.9, open8(t), light8(t));
  });
  if (!R && light8(t) > 0.01) add(g, () => { STEPS.forEach((s, j) => D.glowDot(g, (s.x0 + s.x1) / 2, s.top, 70, 0.18 * light8(t) * (j / 8))); });
};
const dotsFly = (g: G, c: Cam, t: number) => {
  if (t < T.nobody - 0.3 || t > T.nobody + 1.4) return;
  scr(g);
  add(g, () => {
    for (const d of DOTS) {
      const u = lin(t, d.dep, d.arr); if (u <= 0 || u >= 1) continue;
      const e = inOut(u), q = proj(c, mix(d.gx, d.tx, e), mix(d.gy, d.ty, e) - Math.sin(Math.PI * e) * 140, mix(GZ, 0, e));
      const s = 13 * q.S;
      g.fillStyle = 'rgba(141,181,255,0.9)'; g.fillRect(q.x - s / 2, q.y - s / 2, s, s);
      D.glowDot(g, q.x, q.y, s * 2.4, 0.18);
    }
  });
};

/* ---------------------------------------------------------------- S9: the megaphone goes quiet; habits show what you're committed to */
const DROOP = T.ambitions - 0.25;
const WAVES = [41.75, 42.15, 42.55, 42.95, T.announce - 0.05, T.announce + 0.4];
const sceneMega = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 40.6 || t > 46.6) return;
  const rot = 0.42 * p(t, DROOP, DROOP + 0.6, back), lum = 1 - 0.55 * sm(t, DROOP, DROOP + 0.5);
  if (!R) spotW(g, c, t, XM, -1800, 0, XM, 0, 0, 240, flick(t, 41.55) * (t > DROOP ? (t < DROOP + 0.05 ? 0.3 : 0) : 1), 8);
  if (!pl(g, c, 0, R)) return;
  if (!R) D.floorShadow(g, XM, 0, 170, 0.9);
  const mx = XM - 30, my = -128;
  E.megaphone(g, mx, my + 40 * Math.sin(rot) , 1.5, lum, rot);
  g.fillStyle = D.col(K.deep, 0.9); g.fillRect(mx - 150, -24, 70, 24); // its little stand
  if (R) return;
  add(g, () => {
    WAVES.forEach((ts, i) => {
      const u = lin(t, ts, ts + 0.95); if (u <= 0 || u >= 1 || ts > DROOP) return;
      const big = i === 4 ? 1.35 : 1, bx = mx + 90 * Math.cos(rot), by = my + 90 * Math.sin(rot);
      for (const [lw, al] of [[22, 0.18], [7, 0.95]]) {
        g.strokeStyle = `rgba(141,181,255,${al * (1 - u)})`; g.lineWidth = (lw * (1 - u) + 2) * big; g.lineCap = 'round';
        g.beginPath(); g.arc(bx, by, (30 + 440 * u) * big, rot - 0.55, rot + 0.55); g.stroke();
      }
      g.lineCap = 'butt';
    });
  });
};
const PHC = 27;
const cubeDrop = (n: number) => T.habits9 - 0.1 + n * 0.05;
const CUBEDEP = (n: number) => T.so - 0.9 + n * 0.025;
const cubeSlot = (col: number, n: number) => ({x: XC[col] + ((n % 3) - 1) * 54, y: -48 - Math.floor(n / 3) * 54});
const sceneCubes = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 44.9 || t > 51.2) return;
  const sp = flick(t, T.showing - 0.06) * (1 - sm(t, 50.0, 50.4));
  if (!R) spotW(g, c, t, XC[0], -1900, 0, XC[0], 0, 0, 180, 0.8 * sp, 9);
  if (!pl(g, c, 0, R)) return;
  const pa = p(t, 45.2, 45.7) * (1 - sm(t, 50.1, 50.7));
  const icons = [E.iconPhone, E.iconRocket, E.iconBook];
  XC.forEach((x, i) => alpha(g, pa, () => {
    if (!R) D.floorShadow(g, x, 0, 120, 0.8);
    D.rrect(g, x - 92, -48, 184, 48, 10);
    const bg = g.createLinearGradient(0, -48, 0, 0); bg.addColorStop(0, D.col(K.dim, 1)); bg.addColorStop(1, D.col(K.deep, 0.8)); g.fillStyle = bg; g.fill();
    g.fillStyle = D.col(K.line, 0.9); g.fillRect(x - 84, -48, 168, 2.5);
    if (!R) icons[i](g, x, -24, 0.75, D.col(K.glow, 0.9));
  }));
  const blue = 0.95 * sm(t, T.showing, T.showing + 0.6);
  const draw = (col: number, n: number, k: number) => {
    const s = cubeSlot(col, n), td = col === 0 ? cubeDrop(n) : cubeDrop(9);
    if (t < td) return;
    if (t > CUBEDEP(k)) return; // it has left for today's ring
    const y = t < td + 0.28 ? mix(s.y - 420, s.y, easeIn3(lin(t, td, td + 0.28))) : s.y + spring(t, td + 0.28, -6, 30, 12);
    E.cube(g, s.x, y, 50, col === 0 ? 0.8 - 0.2 * sp : 0.8, col === 0 ? blue : 0, lin(t, td, td + 0.12));
  };
  for (let n = 0; n < PHC; n++) draw(0, n, n);
  draw(1, 0, PHC);
};
const cubesFly = (g: G, c: Cam, t: number) => {
  if (t < CUBEDEP(0) || t > CUBEDEP(PHC) + 0.9) return;
  if (!pl(g, c, 0)) return;
  for (let k = 0; k <= PHC; k++) {
    const u = lin(t, CUBEDEP(k), CUBEDEP(k) + 0.7); if (u <= 0 || u >= 1) continue;
    const s = k < PHC ? cubeSlot(0, k) : cubeSlot(1, 0), m = segMid(XT, RCY, k % 24), e = inOut(u);
    const cx = (s.x + m.x) / 2, cy = Math.min(s.y, m.y) - 260;
    const x = (1 - e) * (1 - e) * s.x + 2 * (1 - e) * e * cx + e * e * m.x, y = (1 - e) * (1 - e) * (s.y - 25) + 2 * (1 - e) * e * cy + e * e * m.y;
    E.cube(g, x, y + 25 * (1 - e), 50 * (1 - 0.5 * e), 0.9, 0.5 + 0.5 * e, 1 - 0.6 * e);
    add(g, () => D.glowDot(g, x, y, 50, 0.3));
  }
};

/* ---------------------------------------------------------------- S10-S11: today's ring; the future is listening */
const SEGARR = (i: number) => CUBEDEP(i) + 0.7;
const RIP = [T.listening - 0.1, T.what - 0.28, T.do - 0.02];
const RIPV = 1970; // world units per second: from the ring to the door in one second
const RIPREACH = Math.hypot(XF - XT, FZ) / RIPV;
const ring2 = (g: G, c: Cam, t: number, R: boolean) => {
  if (t < 49.4) return;
  const fade = 1 - sm(t, AT - 0.5, AT + 0.5); if (fade <= 0.003) return;
  if (!R) spotW(g, c, t, XT, -1800, 0, XT, 0, 0, 290, flick(t, 50.35) * fade, 12);
  if (!pl(g, c, 0, R)) return;
  const h = 21.5 * p(t, 50.45, 51.6, inOut);
  alpha(g, p(t, 49.6, 50.2) * fade, () => {
    if (!R) D.floorShadow(g, XT, 0, 200, 0.9);
    E.dayRing(g, XT, RCY, RR, RBW, (i) => {
      const k = clamp((t - SEGARR(i)) / 0.2); if (k <= 0) return {c: K.dim, lum: 1, a: 0};
      const s = segYou(i), w = pulse(t, T.thats + 0.03 * i, 0.12) + 0.6 * pulse(t, T.do - 0.2, 0.35);
      return {...s, lum: s.lum * (1 + 0.35 * w), glow: (s.glow ?? 0) + 0.7 * w, s: 0.55 + 0.45 * back(k), a: k};
    }, h, 0.9, (cg) => alpha(cg, p(t, T.today - 0.25, T.today + 0.3), () => txt(cg, 'TODAY', 0, 60, '500 24px InterTightR', K.card, 7)), p(t, 50.3, 50.6));
  });
};
const ripples = (g: G, c: Cam, t: number) => {
  if (t < RIP[0] || t > AT + 0.6) return;
  const fade = 1 - sm(t, AT - 0.5, AT + 0.4);
  scr(g);
  add(g, () => {
    RIP.forEach((ts) => {
      const dt = t - ts; if (dt <= 0 || dt > 1.6) return;
      const r = 90 + RIPV * dt, a = (1 - dt / 1.6) ** 1.4 * fade;
      for (const [lw, al] of [[16, 0.16], [4.5, 0.85]]) {
      g.strokeStyle = `rgba(141,181,255,${al * a})`; g.lineWidth = lw;
      g.beginPath(); let open = false;
      for (let i = 0; i <= 64; i++) {
        const th = (i / 64) * TAU2, Z = Math.sin(th) * r, X = XT + Math.cos(th) * r;
        if (Z - c.z < 120) { open = false; continue; }
        const q = proj(c, X, 0, Z);
        if (!open) { g.moveTo(q.x, q.y); open = true; } else g.lineTo(q.x, q.y);
      }
      g.stroke();
      }
    });
  });
};
const doorPulse = (t: number) => RIP.reduce((s, ts) => s + pulse(t, ts + RIPREACH, 0.16), 0);
const sceneFuture = (g: G, c: Cam, t: number) => {
  if (t < 52.8) return;
  const fade = 1 - sm(t, AT - 0.5, AT + 0.5); if (fade <= 0.003) return;
  if (!pl(g, c, FZ)) return;
  const L = (0.35 + 0.3 * sm(t, RIP[0] + RIPREACH, RIP[2] + RIPREACH + 0.4) + 0.5 * clamp(doorPulse(t))) * p(t, 53.2, 54.0);
  alpha(g, p(t, 53.0, 53.8) * fade, () => E.door(g, XF, 0, DW, DH, 0.85, 0.25 + 0.35 * sm(t, RIP[0] + RIPREACH - 0.1, RIP[2] + RIPREACH + 0.3), L));
};
const bubble11 = (g: G, c: Cam, t: number) => {
  if (t < T.not - 0.3) return;
  const fade = 1 - sm(t, AT - 0.9, AT - 0.2); if (fade <= 0.003) return;
  if (!pl(g, c, 0)) return;
  const sc = p(t, T.not - 0.2, T.not + 0.25, back), dead = sm(t, T.promise + 0.05, T.promise + 0.6);
  const y = YB11 + Math.sin(t * 1.6) * 8 + 40 * dead;
  alpha(g, fade, () => {
    E.bubble(g, XB11, y, 260, 130, 0.8 - 0.5 * dead, sc);
    for (let i = 0; i < 3; i++) { g.fillStyle = D.col(K.deep, 1, 0.75); g.beginPath(); g.arc(XB11 + (i - 1) * 36 * sc, y - 6 * sc, 10 * sc, 0, TAU2); g.fill(); }
    // its words go nowhere: a ripple that dies before it leaves
    add(g, () => {
      const u = lin(t, T.promise - 0.15, T.promise + 0.45); if (u <= 0 || u >= 1) return;
      g.strokeStyle = `rgba(201,209,222,${0.5 * (1 - u)})`; g.lineWidth = 3;
      g.beginPath(); g.arc(XB11 + 150, y + 10, 30 + 70 * u, -0.6, 0.6); g.stroke();
    });
  });
};

/* ---------------------------------------------------------------- the floor */
const floor = (g: G, c: Cam, t: number) => {
  const fa = 1 - sm(t, AT - 0.3, AT + 0.9); if (fa <= 0.003) return;
  if (!pl(g, c, 0)) return;
  g.globalAlpha = fa;
  const lg = g.createLinearGradient(-900, 0, 10600, 0);
  lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.05, 'rgba(201,209,222,0.5)'); lg.addColorStop(0.95, 'rgba(201,209,222,0.5)'); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.fillStyle = lg; g.fillRect(-900, -1.2, 11500, 2.4);
  const hz = g.createLinearGradient(0, 0, 0, 220); hz.addColorStop(0, 'rgba(141,181,255,0.05)'); hz.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = hz; g.fillRect(-900, 0, 11500, 220); g.globalAlpha = 1;
};

/* ---------------------------------------------------------------- render one instant of the world */
const drawWorld = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  sceneFar4(g, c, t); sceneGrid(g, c, t); sceneFuture(g, c, t);
  floor(g, c, t); ripples(g, c, t);
  bubble1(g, c, t); ring1(g, c, t, false); scenePhone(g, c, t, false); sceneRocket(g, c, t, false); sceneJar(g, c, t, false); sceneThree(g, c, t);
  sceneReceipt(g, c, t, false); sceneDesk(g, c, t, false); sceneStairs(g, c, t, false); sceneMega(g, c, t, false); sceneCubes(g, c, t, false);
  ring2(g, c, t, false); bubble11(g, c, t);
  particles1(g, c, t); dotsFly(g, c, t); cubesFly(g, c, t);
  scr(g);
};
const drawRefl = (g: G, t: number, c: Cam) => {
  scr(g); g.clearRect(0, 0, 1080, 1920);
  ring1(g, c, t, true); scenePhone(g, c, t, true); sceneRocket(g, c, t, true); sceneJar(g, c, t, true); sceneReceipt(g, c, t, true);
  sceneDesk(g, c, t, true); sceneStairs(g, c, t, true); sceneMega(g, c, t, true); sceneCubes(g, c, t, true); ring2(g, c, t, true);
  scr(g);
  const fy = proj(c, c.x, 0, 0).y;
  const m = g.createLinearGradient(0, fy, 0, fy + 340); m.addColorStop(0, 'rgba(0,0,0,0.26)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1080, 1920); g.globalCompositeOperation = 'source-over';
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
    return {acc: mk(1080, 1920), smp: mk(1080, 1920), refl: mk(1080, 1920), b1: mk(270, 480), b2: mk(135, 240)};
  }, []);
  useLayoutEffect(() => {
    const out = ref.current; if (!out || !bufs) return;
    const tw = Math.min(t, shutWarp(t, AT));
    const n = clamp(Math.round(camSpeed(t) / 5), 1, 7);
    const acc = bufs.acc.getContext('2d')!, smp = bufs.smp.getContext('2d')!, rf = bufs.refl.getContext('2d')!;
    acc.setTransform(1, 0, 0, 1, 0, 0); acc.globalCompositeOperation = 'source-over'; acc.globalAlpha = 1; acc.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < n; i++) {
      const ti = n === 1 ? tw : tw - (1 / 60) * (i / (n - 1) - 0.5), c = cam(n === 1 ? t : t - (1 / 60) * (i / (n - 1) - 0.5));
      drawRefl(rf, ti, c);
      drawWorld(smp, ti, c);
      if (n === 1) { acc.drawImage(bufs.refl, 0, 0); acc.drawImage(bufs.smp, 0, 0); break; }
      smp.globalCompositeOperation = 'destination-over'; smp.drawImage(bufs.refl, 0, 0); smp.globalCompositeOperation = 'source-over';
      acc.globalCompositeOperation = 'lighter'; acc.globalAlpha = 1 / n; acc.drawImage(bufs.smp, 0, 0); acc.globalAlpha = 1; acc.globalCompositeOperation = 'source-over';
    }
    const b1 = bufs.b1.getContext('2d')!, b2 = bufs.b2.getContext('2d')!;
    b1.clearRect(0, 0, 270, 480); b1.filter = 'blur(3px)'; b1.drawImage(bufs.acc, 0, 0, 270, 480); b1.filter = 'none';
    b2.clearRect(0, 0, 135, 240); b2.filter = 'blur(5px)'; b2.drawImage(bufs.b1, 0, 0, 135, 240); b2.filter = 'none';
    const o = out.getContext('2d')!;
    o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; o.clearRect(0, 0, 1080, 1920);
    o.drawImage(bufs.acc, 0, 0);
    o.globalCompositeOperation = 'lighter'; o.imageSmoothingQuality = 'high';
    o.globalAlpha = 0.34; o.drawImage(bufs.b1, 0, 0, 1080, 1920);
    o.globalAlpha = 0.42; o.drawImage(bufs.b2, 0, 0, 1080, 1920);
    o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
  }, [t, bufs, ready]);
  return <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;
};

/* ---------------------------------------------------------------- five lines of text, written by the light */
type Cap = {lines: {w: string[]; at: number[]}[]; accent: string[]; out: number; y: number; Z: number};
const line = (l: number, a: number, _b: number, words: string[]) => ({w: words, at: words.map((_, i) => ws(l, a + i))});
const CAPS: Cap[] = [
  {lines: [line(0, 12, 14, ['A', 'much', 'more']), line(0, 15, 16, ['honest', 'story.'])], accent: ['honest'], out: ws(1, 0) - 0.15, y: 300, Z: 88},
  {lines: [line(5, 0, 2, ['Intentions', 'are', 'free.']), line(5, 3, 7, ['Your', 'routine', 'is', 'the', 'receipt.'])], accent: ['receipt.'], out: ws(6, 0) - 0.1, y: 290, Z: 72},
  {lines: [line(6, 13, 14, ['Every', 'night.'])], accent: ['night.'], out: ws(7, 3) - 0.1, y: 320, Z: 92},
  {lines: [line(8, 7, 9, ['Your', 'habits', 'are']), line(8, 10, 11, ['already', 'showing.'])], accent: ['showing.'], out: ws(9, 0) - 0.15, y: 290, Z: 84},
  {lines: [line(10, 0, 3, ['Your', 'future', 'is', 'listening']), line(10, 4, 7, ['to', 'what', 'you', 'do,']), line(10, 8, 11, ['not', 'what', 'you', 'promise.'])], accent: ['do,'], out: AT - 0.35, y: 270, Z: 76},
];
const FONT = (Z: number) => `600 ${Z}px InterTightR`;
type Laid = {cap: Cap; words: {w: string; x: number; y: number; at: number; acc: boolean}[]};
const layout = (cap: Cap): Laid => {
  const words: Laid['words'] = [];
  cap.lines.forEach((L, j) => {
    const sp = measure(' ', FONT(cap.Z)), ww = L.w.map((x) => measure(x, FONT(cap.Z)));
    const tot = ww.reduce((s, x) => s + x, 0) + sp * (L.w.length - 1);
    let x = 540 - tot / 2;
    L.w.forEach((w, i) => { words.push({w, x: x + ww[i] / 2, y: cap.y + j * cap.Z * 1.18, at: L.at[i], acc: cap.accent.includes(w)}); x += ww[i] + sp; });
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
/** the light: writes each line word by word; at the end it rises out of the open door and flies into the crown's star */
const STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const FLY0 = AT - 0.95, FLY1 = AT - 0.12;
const lightAt = (t: number, laid: Laid[]): {x: number; y: number; a: number} | null => {
  if (t > FLY0 - 0.35) {
    if (t > FLY1 + 0.25) return null;
    const s = proj(cam(FLY0), XF, -DH * 0.5, FZ);
    const u = p(t, FLY0, FLY1, inOut), cx = (s.x + STAR.x) / 2 - 160, cy = Math.min(s.y, STAR.y) - 220;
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

export const Routine: React.FC<{audio?: string}> = ({audio}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ready = useReelFonts();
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="rt" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
