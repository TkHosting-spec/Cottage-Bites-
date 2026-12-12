/* AD: THE FOCUS OS (TikTok + Meta). Same standard as the shorts and Ad 1: solid lit objects on one glossy stage, banner stars, one
 * continuous camera with real motion blur, headlines written by the light, a calm voice. Policy-safe: no income, time or results
 * promises, no claims about the viewer, nothing medical. A laptop with twelve tabs and chats popping up; a scribble of busy-ness over an
 * empty DONE tray; a switch that flips on; three cards lit in order (spot, protect, plan); a short checklist ticking; the guide's
 * cover; the light goes to the crown and the system shuts down. */
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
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
const wd = (l: number, s0: string, frac = 0.5) => { const [s, nth] = s0.split('#'); let n = Number(nth || 1); const i = W[l].findIndex((w) => norm(w[0]) === s && --n === 0); return i >= 0 ? Math.max(W[l][i][1] + VO, LS(l)) : LS(l) + (LE(l) - LS(l)) * frac; };
const AT = LE(8) + 0.95;
export const AD3_SECONDS = AT + SHUT.end;
export const T = {
  phone: wd(0, 'phone'), forty: wd(1, 'forty'), later: wd(1, 'later'), still: wd(1, 'still'), know: wd(1, 'know'), time1: wd(1, 'time'),
  weak: wd(2, 'weakness'), built: wd(2, 'built'), win: wd(2, 'win'), fight: wd(2, 'fight', 0.9),
  buzz: wd(3, 'buzz'), second: wd(3, 'second'), costs: wd(3, 'costs'), study: wd(3, 'study'), twenty: wd(3, 'twenty'), doing: wd(3, 'doing', 0.95),
  day: wd(4, 'day'), small: wd(4, 'small'), stuff: wd(4, 'stuff'), matters: wd(4, 'matters'), gets: wd(4, 'gets'), whatever: wd(4, "whatever's"), left: wd(4, 'left', 0.95),
  tired: wd(5, 'tired'), wrote: wd(5, 'wrote'), use: wd(5, 'use', 0.95),
  choose: wd(6, 'choose'), block: wd(6, 'block'), time2: wd(6, 'time'), shield: wd(6, 'shield'), else: wd(6, 'else', 0.95),
  called: wd(7, 'called'), focus: wd(7, 'focus'), os: wd(7, 'os'), fourteen: wd(7, 'fourteen'), five: wd(7, 'five'), loop: wd(7, 'loop'), hacks: wd(7, 'hacks'), hype: wd(7, 'hype', 0.95),
  ready: wd(8, 'ready'), comment: wd(8, 'comment'), focus2: wd(8, 'focus#2'), send: wd(8, 'send'), myself: wd(8, 'myself', 0.95),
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
const X0 = 0, X1 = 1700, X2 = 3400, X3 = 5100, X4 = 6800, X5 = 8500, X6 = 10300, X7 = 12100, XEND = 13600;
const A = [LE(1) - 0.2, LE(2) - 0.15, LE(3) - 0.15, LE(4) + 0.05, LE(5) - 0.15, LE(6) - 0.1, LE(7) - 0.15];
const KEYS: [number, number, number, number, number][] = [
  [0, X0 + 10, -450, -960, 0], [LE(0), X0 + 20, -470, -860, 0], [LS(1) + 1.2, X0 + 10, -560, -930, 0], [A[0], X0, -560, -950, 0],
  [A[0] + 1.0, X1 - 20, -400, -1010, 0], [A[1], X1 - 10, -400, -980, 0],
  [A[1] + 1.0, X2 + 10, -400, -1010, 0], [A[2], X2 + 20, -405, -990, 0],
  [A[2] + 1.0, X3 - 30, -380, -960, 0], [A[3], X3 - 20, -385, -930, 0],
  [A[3] + 1.0, X4, -330, -860, 0], [A[4], X4 + 10, -335, -830, 0],
  [A[4] + 1.0, X5, -390, -1020, 0], [A[5], X5 + 10, -395, -1000, 0],
  [A[5] + 1.1, X6, -450, -1010, 0], [A[6], X6 + 10, -455, -980, 0],
  [A[6] + 1.0, X7, -450, -960, 0], [AT - 0.6, X7, -460, -1000, 0],
  [AT + 6.5, X7, -820, -1600, 0],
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

const outC = (u: number) => 1 - (1 - u) ** 3;

/* ---------------------------------------------------------------- the guide's real pages (loaded once, before the first frame) */
const PAGES = ['p03', 'p04', 'p05', 'p06', 'p08', 'p14'];
const IM: Record<string, HTMLImageElement> = {};
const useImgs = () => {
  const [ok, setOk] = useState(false);
  const [h] = useState(() => delayRender('ad3 pages'));
  useEffect(() => {
    let n = 0;
    PAGES.forEach((k) => {
      const im = new Image();
      const done = () => { n += 1; if (n === PAGES.length) { setOk(true); continueRender(h); } };
      im.onload = () => { IM[k] = im; done(); }; im.onerror = done;
      im.src = staticFile(`ad3/pages/${k}.jpg`);
    });
  }, [h]);
  return ok;
};

/* ---------------------------------------------------------------- 0: you picked up your phone to check the time / forty minutes later */
const FEED = Array.from({length: 26}, (_, i) => ({t0: i * 0.11, x: (hsh(i * 1.7 + 0.3) - 0.5) * 520, z: -60 + 260 * hsh(i * 2.9 + 0.7), r: (hsh(i * 4.1) - 0.5) * 0.3, kind: Math.floor(hsh(i * 5.3) * 3), sp: 0.85 + 0.4 * hsh(i * 6.1)}));
const feedCard = (g: G, x: number, y: number, r: number, L: number, kind: number) => {
  g.save(); g.translate(x, y); g.rotate(r);
  for (let d = 1; d <= 2; d++) { D.rrect(g, -120 + 4 * d, -78 + 5 * d, 240, 156, 18); g.fillStyle = D.col(D.K.navy, 1); g.fill(); }
  D.rrect(g, -120, -78, 240, 156, 18); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.7); g.lineWidth = 3; g.stroke();
  if (kind === 0) { D.rrect(g, -100, -60, 200, 78, 10); g.fillStyle = D.col(D.K.dim, L); g.fill(); V.lighter(g, () => D.glowDot(g, 30, -24, 60, 0.18 * L, '141,181,255')); }
  if (kind === 1) { g.fillStyle = D.col(D.K.glow, L, 0.85); g.beginPath(); g.arc(-80, -38, 18, 0, D.TAU); g.fill(); g.fillStyle = D.col(D.K.line, L, 0.6); D.rrect(g, -50, -48, 140, 12, 6); g.fill(); D.rrect(g, -50, -26, 96, 10, 5); g.fill(); }
  if (kind === 2) { g.strokeStyle = D.col(D.K.glow, L, 0.8); g.lineWidth = 5; g.beginPath(); g.moveTo(-90, 0); [-60, -30, 0, 30, 60, 90].forEach((xx, j) => g.lineTo(xx, -20 - 30 * Math.abs(Math.sin(j * 1.3)))); g.stroke(); }
  g.fillStyle = D.col(D.K.grey, L, 0.8); D.rrect(g, -100, 34, 150, 10, 5); g.fill(); D.rrect(g, -100, 52, 100, 8, 4); g.fill();
  g.restore();
};
const P0 = {x: X0, w: 330, h: 640};
const sc0 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t > LE(1) + 1.8) return;
  const lt = flick(t, 0.05), wake = sm(t, T.phone - 0.15, T.phone + 0.2);
  const mins = 4 + Math.round(40 * sm(t, T.forty - 0.05, T.later + 0.25));
  const cover = [pop(t, T.still, 0.4), pop(t, T.know, 0.4), pop(t, T.time1, 0.4)];
  const stream = sm(t, T.forty - 0.2, T.forty + 0.3) * (1 - sm(t, LE(1) + 0.2, LE(1) + 0.9));
  if (P === 'B') { spot(g, c, t, P0.x, 40, 400, lt, 61, -1750); K3.pool(g, c, P0.x, 30, 420, 0.5 * lt, '170,200,255'); K3.cast(g, c, P0.x, 0, 330, 300, 0.7 * lt); }
  // the feed: cards stream up out of the screen at different depths
  if (stream > 0.003) FEED.forEach((f) => {
    if (!on(P, f.z)) return;
    const life = 1.5, base = T.forty - 0.2;
    const tt = ((t - base - f.t0) % (26 * 0.11)) / life; if (t < base + f.t0 || tt < 0 || tt > 1) return;
    if (!at(g, c, f.z, P)) return;
    const y = -720 - tt * 560 * f.sp, a = stream * sm(tt, 0, 0.12) * (1 - sm(tt, 0.4, 0.85));
    alpha(g, a, () => feedCard(g, P0.x + f.x * (0.4 + 0.6 * tt), y, f.r * tt, 0.9 * hz(f.z) * lt, f.kind));
  });
  if (on(P, 0) && at(g, c, 0, P)) {
    const L = 0.95 * lt * hz(0), bob = 6 * Math.sin(t * 1.4);
    D.phone(g, P0.x, -8 + bob, P0.w, P0.h, L, (s, w, h) => {
      const bg = s.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, `rgba(23,29,41,${wake})`); bg.addColorStop(1, `rgba(11,14,20,${wake})`); s.fillStyle = bg; s.fillRect(0, 0, w, h);
      s.save(); s.globalAlpha = wake; V.lighter(s, () => D.glowDot(s, w * 0.5, h * 0.3, w * 0.9, 0.22, '141,181,255'));
      s.textAlign = 'center'; s.textBaseline = 'alphabetic';
      s.fillStyle = 'rgba(201,209,222,0.75)'; s.font = '500 20px InterTightR'; s.fillText('Tuesday', w / 2, 92);
      s.fillStyle = 'rgba(233,238,246,1)'; s.font = '300 104px InterTightR'; s.fillText(`21:${String(mins).padStart(2, '0')}`, w / 2, 196);
      cover.forEach((k, i) => {
        if (k <= 0.01) return;
        const y = 120 + i * 44; s.save(); s.globalAlpha = wake * clamp(k); s.translate(w / 2, y - (1 - k) * 60);
        D.rrect(s, -w * 0.44, -34, w * 0.88, 68, 16); s.fillStyle = 'rgba(42,52,72,0.97)'; s.fill(); s.strokeStyle = 'rgba(141,181,255,0.6)'; s.lineWidth = 2; s.stroke();
        s.fillStyle = 'rgba(141,181,255,0.95)'; s.beginPath(); s.arc(-w * 0.44 + 30, 0, 12, 0, D.TAU); s.fill();
        s.fillStyle = 'rgba(201,209,222,0.75)'; D.rrect(s, -w * 0.44 + 54, -12, 140 - 20 * i, 9, 4.5); s.fill(); D.rrect(s, -w * 0.44 + 54, 6, 90, 7, 3.5); s.fill();
        s.restore();
      });
      s.restore();
    });
    if (P === 'F') V.lighter(g, () => D.glowDot(g, P0.x, -8 - P0.h * 0.66 + bob, 420, 0.2 * wake * lt, '141,181,255'));
  }
};

/* ---------------------------------------------------------------- 1: not weakness; the phone was built to win that fight (an orb of attention pulled in) */
const P1 = {px: X1 + 190, pz: 40, ox: X1 - 230, oy: -230};
const orb = (g: G, x: number, y: number, r: number, a: number) => {
  if (a <= 0.003 || r <= 0.5) return;
  V.lighter(g, () => {
    D.glowDot(g, x, y, r * 4.2, 0.32 * a, '57,125,255');
    D.glowDot(g, x, y, r * 2.0, 0.55 * a, '141,181,255');
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, `rgba(240,246,255,${a})`); gr.addColorStop(0.55, `rgba(141,181,255,${0.85 * a})`); gr.addColorStop(1, `rgba(57,125,255,${0.25 * a})`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, D.TAU); g.fill();
  });
};
const sc1 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(1) - 0.5 || t > LE(2) + 1.8) return;
  const lt = flick(t, LS(2) - 0.3), k = sm(t, LE(1) - 0.1, LE(1) + 0.45);
  const field = sm(t, T.built - 0.15, T.built + 0.4), pull = sm(t, T.win - 0.05, T.fight + 0.4);
  const steady = sm(t, T.weak - 0.1, T.weak + 0.3), wob = (1 - pull) * (1 - steady) * 14 * Math.sin(t * 11);
  const sx = P1.px, sy = -300;
  const ox = mix(P1.ox + wob - 40 * field * (1 - pull), sx, pull * pull), oy = mix(P1.oy, sy, pull * pull) - 30 * Math.sin(pull * Math.PI);
  const flare = pulse(t, T.fight + 0.35, 0.25);
  if (P === 'B') { spot(g, c, t, X1, 30, 520, lt, 62, -1750); K3.pool(g, c, X1, 20, 540, 0.45 * lt, '170,200,255'); K3.cast(g, c, P1.px, P1.pz, 260, 260, 0.6 * lt * k); }
  if (on(P, P1.pz) && at(g, c, P1.pz, P)) {
    rise(g, k, 600, () => {
      const L = 0.95 * lt * hz(P1.pz);
      g.save(); g.translate(P1.px, 0); g.rotate(-0.06); g.translate(-P1.px, 0);
      D.phone(g, P1.px, -6, 270, 530, L, (s, w, h) => {
        const bg = s.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#1E3A7A'); bg.addColorStop(1, '#0B1530'); s.fillStyle = bg; s.fillRect(0, 0, w, h);
        for (let i = 0; i < 4; i++) { const y = ((i * 120 + t * 70) % 480) - 20; s.fillStyle = 'rgba(141,181,255,0.25)'; D.rrect(s, 18, y, w - 36, 92, 12); s.fill(); }
        V.lighter(s, () => D.glowDot(s, w / 2, h * 0.45, w, 0.3 + 0.5 * flare, '141,181,255'));
      });
      g.restore();
    });
  }
  if (P === 'F' && at(g, c, 0, P)) {
    const fa = (1 - sm(t, T.fight + 0.1, T.fight + 0.5));
    // the field: light running from the orb into the screen
    if (field > 0.01) for (let i = 0; i < 5; i++) {
      const cy = oy - 220 + i * 110, a0 = [ox + 40, oy, 0], b0 = [mix(ox, sx, 0.5), cy, 0], c0 = [sx - 60, sy + (i - 2) * 40, 0];
      const pts = Array.from({length: 18}, (_, j) => bez(a0, b0, c0, j / 17));
      ribbon(g, c, pts, 0.32 * field * lt * fa, 8, 1.6);
      if (at(g, c, 0, P)) for (let q = 0; q < 3; q++) { const u = (t * 0.9 + q / 3 + i * 0.13) % 1; const pp = bez(a0, b0, c0, u); V.lighter(g, () => D.glowDot(g, pp[0], pp[1], 26, 0.7 * field * fa * Math.sin(u * Math.PI), '190,214,255')); }
      at(g, c, 0, P);
    }
    orb(g, ox, oy, 70 * (1 - 0.85 * sm(t, T.fight - 0.05, T.fight + 0.4)), k * lt * (1 - sm(t, T.fight + 0.2, T.fight + 0.5)));
  }
};

/* ---------------------------------------------------------------- 2: every buzz costs more than a second (the orb shatters; twenty minutes to come back together) */
const SHARDS = Array.from({length: 16}, (_, i) => ({a: (i / 16) * D.TAU + (hsh(i * 3.3) - 0.5) * 0.4, d: 230 + 170 * hsh(i * 7.1), r: 20 + 18 * hsh(i * 9.7), sp: (hsh(i * 2.2) - 0.5) * 8}));
const O2 = {x: X2 - 40, y: -380};
const sc2 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(2) - 0.5 || t > LE(3) + 1.8) return;
  const lt = flick(t, LS(3) - 0.3), k = sm(t, LE(2) - 0.05, LE(2) + 0.45);
  const buzz = sm(t, T.buzz - 0.15, T.buzz) * (1 - sm(t, T.second, T.second + 0.3));
  const burst = p(t, T.costs - 0.05, T.costs + 0.55, outC), back0 = sm(t, T.study, T.doing + 0.15);
  const out = burst * (1 - back0), whole = (1 - sm(t, T.costs - 0.08, T.costs + 0.05)) + sm(t, T.doing - 0.1, T.doing + 0.35);
  const sweep = sm(t, T.study - 0.1, T.doing + 0.1);
  const px = X2 + 300, pz = 80;
  if (P === 'B') { spot(g, c, t, X2, 40, 520, lt, 63, -1750); K3.pool(g, c, X2, 30, 520, 0.45 * lt, '170,200,255'); K3.cast(g, c, px, pz, 190, 160, 0.6 * lt * k); }
  if (on(P, pz) && at(g, c, pz, P)) {
    rise(g, k, 400, () => {
      const L = 0.95 * lt * hz(pz), sh = buzz * 9 * Math.sin(t * 70);
      D.phone(g, px + sh, -4, 180, 340, L, (s, w, h) => { s.fillStyle = buzz > 0.05 ? `rgba(57,125,255,${0.35 + 0.5 * buzz})` : 'rgba(23,29,41,1)'; s.fillRect(0, 0, w, h); });
      if (buzz > 0.01 && P !== 'R') for (let i = 0; i < 3; i++) { const u = (t * 2.4 + i / 3) % 1; g.strokeStyle = `rgba(141,181,255,${0.8 * buzz * (1 - u)})`; g.lineWidth = 5; g.beginPath(); g.arc(px, -170, 120 + 160 * u, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(px, -170, 120 + 160 * u, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); }
    });
  }
  if (P === 'F' && at(g, c, 0, P)) {
    const L = k * lt;
    if (sweep > 0.003) {
      g.strokeStyle = `rgba(42,52,72,${0.9 * L})`; g.lineWidth = 10; g.beginPath(); g.arc(O2.x, O2.y, 250, 0, D.TAU); g.stroke();
      V.lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.9 * L})`; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(O2.x, O2.y, 250, -Math.PI / 2, -Math.PI / 2 + D.TAU * sweep); g.stroke(); g.lineCap = 'butt';
        const ea = -Math.PI / 2 + D.TAU * sweep; D.glowDot(g, O2.x + 250 * Math.cos(ea), O2.y + 250 * Math.sin(ea), 60, 0.8 * L, '190,214,255'); });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * D.TAU; g.fillStyle = `rgba(201,209,222,${0.45 * L})`; g.beginPath(); g.arc(O2.x + 285 * Math.cos(a), O2.y + 285 * Math.sin(a), 4, 0, D.TAU); g.fill(); }
    }
    if (whole > 0.01) orb(g, O2.x, O2.y + 6 * Math.sin(t * 1.7), 80 + 6 * buzz * Math.sin(t * 40), clamp(whole) * L);
    if (out > 0.005 || (burst > 0 && back0 < 1)) SHARDS.forEach((s, i) => {
      const d = s.d * out, x = O2.x + Math.cos(s.a) * d, y = O2.y + Math.sin(s.a) * d * 0.8 + 18 * Math.sin(t * 1.3 + i) * out;
      const a = L * (1 - sm(t, T.doing - 0.05, T.doing + 0.3)) * sm(t, T.costs - 0.06, T.costs);
      if (a <= 0.003) return;
      g.save(); g.translate(x, y); g.rotate(s.sp * out + t * 0.4 * out);
      V.lighter(g, () => { D.glowDot(g, 0, 0, s.r * 2.4, 0.35 * a, '57,125,255'); g.fillStyle = `rgba(200,220,255,${0.9 * a})`; g.beginPath(); g.moveTo(0, -s.r); g.lineTo(s.r * 0.8, s.r * 0.5); g.lineTo(-s.r * 0.7, s.r * 0.6); g.closePath(); g.fill(); });
      g.restore();
    });
    D.pill(g, O2.x, O2.y + 340, '20+ MIN', sm(t, T.twenty - 0.1, T.twenty + 0.25) * (1 - sm(t, LE(3) + 0.1, LE(3) + 0.5)), pop(t, T.twenty - 0.1), 34, true);
  }
};

/* ---------------------------------------------------------------- 3: the day fills up with small stuff; the thing that matters gets what's left (a jar of pebbles) */
const JW = 300, JH = 400;
const PEB = (() => {
  const out: {x: number; y: number; r: number; s: number}[] = []; let y = -24, row = 0;
  while (y > -JH + 40) { const n = row % 2 ? 6 : 5; for (let i = 0; i < n; i++) { const r = 20 + 7 * hsh(out.length * 3.7); out.push({x: -JW / 2 + 34 + (i + (row % 2 ? 0 : 0.5)) * ((JW - 68) / 5.5) + (hsh(out.length * 1.3) - 0.5) * 10, y: y - (hsh(out.length * 2.1) - 0.5) * 8, r, s: out.length}); } y -= 42; row++; }
  return out;
})();
const pebble = (g: G, x: number, y: number, r: number, L: number, s: number) => {
  g.save(); g.translate(x, y); g.rotate(hsh(s * 4.4) * 3);
  g.beginPath(); g.ellipse(0, 0, r * 1.15, r * 0.88, 0, 0, D.TAU);
  const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.dim, L)); g.fillStyle = gr; g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.35); g.lineWidth = 2; g.stroke();
  const m = Math.floor(hsh(s * 8.8) * 4);
  g.fillStyle = D.col(D.K.line, L, 0.55);
  if (m === 0) { g.beginPath(); g.arc(0, 0, r * 0.22, 0, D.TAU); g.fill(); }
  if (m === 1) D.rrect(g, -r * 0.45, -r * 0.1, r * 0.9, r * 0.2, r * 0.1), g.fill();
  g.restore();
};
const jar = (g: G, x: number, L: number, front: boolean) => {
  if (!front) {
    D.rrect(g, x - JW / 2, -JH, JW, JH, 42); g.fillStyle = `rgba(23,29,41,${0.55 * L})`; g.fill();
    return;
  }
  D.rrect(g, x - JW / 2, -JH, JW, JH, 42);
  const gl = g.createLinearGradient(x - JW / 2, 0, x + JW / 2, 0); gl.addColorStop(0, `rgba(201,209,222,${0.14 * L})`); gl.addColorStop(0.18, `rgba(201,209,222,${0.03 * L})`); gl.addColorStop(0.8, `rgba(201,209,222,${0.02 * L})`); gl.addColorStop(1, `rgba(201,209,222,${0.1 * L})`);
  g.fillStyle = gl; g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.85); g.lineWidth = 4; g.stroke();
  g.fillStyle = `rgba(233,238,246,${0.22 * L})`; D.rrect(g, x - JW / 2 + 22, -JH + 50, 12, JH - 110, 6); g.fill();
  g.strokeStyle = D.col(D.K.line, L, 0.9); g.lineWidth = 4; g.beginPath(); g.ellipse(x, -JH, JW / 2 - 6, 18, 0, 0, D.TAU); g.stroke();
};
const stone = (g: G, x: number, y: number, s: number, L: number, glow: number, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (glow > 0.01) V.lighter(g, () => D.glowDot(g, 0, 0, 260, 0.38 * glow, '57,125,255'));
  g.beginPath(); g.ellipse(0, 0, 104, 78, 0, 0, D.TAU);
  const gr = g.createLinearGradient(-90, -80, 90, 80); gr.addColorStop(0, D.col(D.K.line, L)); gr.addColorStop(0.45, D.col(D.K.grey, L)); gr.addColorStop(1, D.col(D.K.navy, L)); g.fillStyle = gr; g.fill();
  g.strokeStyle = glow > 0.01 ? `rgba(141,181,255,${0.4 + 0.6 * glow})` : D.col(D.K.line, L, 0.6); g.lineWidth = 4; g.stroke();
  g.fillStyle = `rgba(233,238,246,${0.25 * L})`; g.beginPath(); g.ellipse(-36, -34, 30, 12, -0.5, 0, D.TAU); g.fill();
  g.restore();
};
const J3 = X3 - 90;
const sc3 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(3) - 0.5 || t > LE(4) + 1.8) return;
  const lt = flick(t, LS(4) - 0.3), k = sm(t, LE(3) - 0.05, LE(3) + 0.45);
  const f0 = T.day - 0.1, f1 = T.stuff + 0.4, n = PEB.length;
  const lift = sm(t, T.gets - 0.1, T.whatever + 0.25), land = drop(t, T.whatever + 0.25, 0.3), lit = sm(t, T.matters - 0.2, T.matters + 0.3);
  const sx = mix(J3 + 330, J3 + 20, lift), sz = mix(70, 0, lift);
  const topY = -JH - 40, sy = lift < 1 ? mix(-78, topY - 220, Math.sin(lift * Math.PI * 0.5)) : mix(topY - 220, topY, land) + spring(t, T.whatever + 0.55, 26, 14, 7);
  if (P === 'B') { spot(g, c, t, J3 + 120, 30, 520, lt, 64, -1750); K3.pool(g, c, J3 + 120, 20, 560, 0.45 * lt, '170,200,255'); K3.cast(g, c, J3, 0, JW, 320, 0.65 * lt * k); spot(g, c, t, J3 + 330, 70, 180, lit * (1 - lift) * lt, 65, -1500); }
  if (on(P, 0) && at(g, c, 0, P)) {
    rise(g, k, 520, () => {
      const L = 0.95 * lt * hz(0);
      jar(g, J3, L, false);
      PEB.forEach((q, i) => { const ti = f0 + (f1 - f0) * (i / n); const d = drop(t, ti, 0.38); if (t < ti) return; pebble(g, J3 + q.x, mix(-JH - 260, q.y, d), q.r, L, q.s); });
      jar(g, J3, L, true);
    });
  }
  if (on(P, sz) && at(g, c, sz, P)) rise(g, k, 300, () => stone(g, sx, sy, 0.9, 0.95 * lt * hz(sz), lit, (1 - land) * 0.2 + 0.12 * land));
};

/* ---------------------------------------------------------------- 4: I got tired of that, so I wrote down the system I use
 * a thick dark-glass slate leaning back on the stage, in true perspective (turned slightly so its edge shows); the light writes on it */
const SL = {u: 560, v: 470, tilt: 0.58, yaw: 0.3, th: 34, cz: 140};
const slate = (c: Cam, u: number, v: number, back = 0) => {
  // u: 0..1 across, v: 0..1 up the face; back pushes the point through the slab's thickness
  const lx = (u - 0.5) * SL.u, ly = -v * SL.v * Math.cos(SL.tilt * 0.9), lz = -20 + v * SL.v * Math.sin(SL.tilt);
  const nx = 0, ny = Math.sin(SL.tilt) * 0.6, nz = Math.cos(SL.tilt);
  const X = lx + nx * back, Y = ly + ny * back, Z = lz + nz * back - SL.cz;
  const cy = Math.cos(SL.yaw), sy = Math.sin(SL.yaw);
  return proj(c, X4 + X * cy - Z * sy, Y, SL.cz + X * sy + Z * cy);
};
const poly = (g: G, pts: {x: number; y: number}[]) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.closePath(); };
const WR = [0.74, 0.6, 0.46, 0.32];
const sc4 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(4) - 0.5 || t > LE(5) + 1.8) return;
  const lt = flick(t, LS(5) - 0.25), k = sm(t, LE(4) - 0.05, LE(4) + 0.5), wake = sm(t, T.tired - 0.2, T.tired + 0.5);
  const w0 = T.wrote - 0.1, w1 = T.use + 0.45;
  if (P === 'B') { spot(g, c, t, X4, 60, 380, lt, 66, -1650); K3.pool(g, c, X4, 40, 420, 0.55 * lt, '170,200,255'); K3.cast(g, c, X4 + 60, 160, 560, 260, 0.6 * lt * k); }
  if (P !== 'F' || k <= 0.003) return;
  const L = 0.95 * lt * k;
  scr(g); g.save();
  g.translate(0, (1 - k) * 260); g.globalAlpha = clamp(k * 1.4);
  const F0 = [slate(c, 0, 0), slate(c, 1, 0), slate(c, 1, 1), slate(c, 0, 1)];
  const B0 = [slate(c, 0, 0, SL.th), slate(c, 1, 0, SL.th), slate(c, 1, 1, SL.th), slate(c, 0, 1, SL.th)];
  // back and sides first (painter's order), then the face
  poly(g, B0); g.fillStyle = D.col(D.K.navy, 1); g.fill();
  for (let e = 0; e < 4; e++) { const a = e, b = (e + 1) % 4; poly(g, [F0[a], F0[b], B0[b], B0[a]]); g.fillStyle = e === 1 ? D.col(D.K.dim, L) : D.col(D.K.deep, L * 0.9); g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.25); g.lineWidth = 1.5; g.stroke(); }
  poly(g, F0);
  const gr = g.createLinearGradient(F0[3].x, F0[3].y, F0[1].x, F0[1].y); gr.addColorStop(0, D.col(D.K.dim, L)); gr.addColorStop(0.55, D.col(D.K.deep, L)); gr.addColorStop(1, D.col(D.K.navy, 1));
  g.fillStyle = gr; g.fill(); g.strokeStyle = D.col(D.K.line, L, 0.8); g.lineWidth = 2.5; g.stroke();
  // a soft specular sheen sliding across the glass
  g.save(); poly(g, F0); g.clip();
  const sh = (t * 0.12) % 1.6 - 0.3, s0 = slate(c, sh, 1), s1 = slate(c, sh + 0.25, 0);
  const sg = g.createLinearGradient(s0.x, s0.y, s1.x, s1.y); sg.addColorStop(0, 'rgba(233,238,246,0)'); sg.addColorStop(0.5, `rgba(233,238,246,${0.08 * L})`); sg.addColorStop(1, 'rgba(233,238,246,0)');
  g.fillStyle = sg; g.fillRect(0, 0, 1080, 1920);
  g.restore();
  // the brand star etched top-left, waking up
  const st = slate(c, 0.13, 0.86);
  g.fillStyle = `rgba(57,125,255,${(0.35 + 0.65 * wake) * L})`; V.star4(g, st.x, st.y, 22 * st.S); g.fill();
  if (wake > 0.01) V.lighter(g, () => D.glowDot(g, st.x, st.y, 90 * st.S, 0.5 * wake * L, '141,181,255'));
  // the writing: light, in perspective on the face
  const tot = WR.length, u = clamp((t - w0) / (w1 - w0)) * tot;
  V.lighter(g, () => WR.forEach((vv, i) => {
    const q = clamp(u - i); if (q <= 0) return;
    const len = [0.62, 0.52, 0.66, 0.4][i], N = 40;
    const pts: {x: number; y: number; S: number}[] = [];
    for (let j = 0; j <= N * q; j++) { const a = j / N; pts.push(slate(c, 0.13 + a * len, vv + 0.018 * Math.sin(a * 34 + i) * (0.6 + 0.4 * Math.sin(a * 9)))); }
    if (pts.length < 2) return;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach((q2, j) => (j ? g.lineTo(q2.x, q2.y) : g.moveTo(q2.x, q2.y)));
    g.strokeStyle = `rgba(57,125,255,${0.3 * L})`; g.lineWidth = 12 * pts[0].S; g.stroke();
    g.strokeStyle = `rgba(214,228,255,${0.85 * L})`; g.lineWidth = 3.2 * pts[0].S; g.stroke();
    if (q < 1) { const tip = pts[pts.length - 1]; D.glowDot(g, tip.x, tip.y, 80 * tip.S, 0.95 * L, '141,181,255'); }
  }));
  g.restore();
};

/* ---------------------------------------------------------------- 5: choose one thing, block the time, shield it (the jar done right) */
const J5 = X5;
const BUBS = Array.from({length: 6}, (_, i) => ({side: i % 2 ? 1 : -1, y: -560 + 90 * i + 30 * hsh(i * 2.7), d: 0.16 * i}));
const sc5 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(5) - 0.5 || t > LE(6) + 1.8) return;
  const lt = flick(t, LS(6) - 0.3), k = sm(t, LE(5) - 0.05, LE(5) + 0.45);
  const sd = drop(t, T.choose - 0.05, 0.42), sland = spring(t, T.choose + 0.37, 18, 16, 8);
  const blk = sm(t, T.block - 0.1, T.time2 + 0.35), sh = sm(t, T.shield - 0.15, T.shield + 0.4);
  const out = 1 - sm(t, LE(6) + 0.4, LE(6) + 1.1);
  if (P === 'B') { spot(g, c, t, J5, 30, 460, lt * out, 67, -1750); K3.pool(g, c, J5, 20, 480, 0.5 * lt * out, '170,200,255'); K3.cast(g, c, J5, 0, JW, 320, 0.65 * lt * k * out); }
  if (P === 'F') K3.ring(g, c, J5, 0, 330, 0.8 * blk * lt * out, 4);
  if (on(P, 0) && at(g, c, 0, P)) {
    rise(g, k * out, 520, () => {
      const L = 0.95 * lt * hz(0);
      jar(g, J5, L, false);
      if (t > T.choose - 0.05) stone(g, J5, mix(-860, -84, sd) + sland, 1.0, L, sm(t, T.choose + 0.3, T.choose + 0.7), 0.05);
      jar(g, J5, L, true);
    });
    if (P === 'F' && blk > 0.003) {
      const cy = -220, R = 300, a = lt * out;
      for (let i = 0; i < 12; i++) { const an = (i / 12) * D.TAU - Math.PI / 2, on1 = clamp(blk * 12 - i); g.fillStyle = `rgba(141,181,255,${(0.25 + 0.7 * on1) * a})`; g.beginPath(); g.arc(J5 + (R + 34) * Math.cos(an), cy + (R + 34) * Math.sin(an), 6, 0, D.TAU); g.fill(); }
      V.lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.8 * a})`; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(J5, cy, R, -Math.PI / 2, -Math.PI / 2 + D.TAU * blk); g.stroke(); g.lineCap = 'butt'; });
    }
  }
  if (P === 'F' && at(g, c, -140, P)) {
    const a = sh * lt * out;
    if (a > 0.003) {
      const R = 390, cy = 0;
      g.save(); g.beginPath(); g.rect(J5 - R - 10, -R - 60, 2 * R + 20, R + 60 * sh); g.clip();
      g.beginPath(); g.arc(J5, cy, R, Math.PI, 0); g.closePath(); g.fillStyle = `rgba(141,181,255,${0.07 * a})`; g.fill();
      V.lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.75 * a})`; g.lineWidth = 6; g.beginPath(); g.arc(J5, cy, R, Math.PI, 0); g.stroke(); g.strokeStyle = `rgba(233,238,246,${0.5 * a})`; g.lineWidth = 2; g.beginPath(); g.arc(J5, cy, R - 14, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); });
      g.restore();
      BUBS.forEach((b, i) => {
        const t0 = T.shield + 0.25 + b.d, u = (t - t0) / 0.9; if (u < 0 || u > 1) return;
        const hit = 0.45, xin = mix(J5 + b.side * 720, J5 + b.side * (R + 50), Math.min(u / hit, 1));
        const x = u < hit ? xin : J5 + b.side * (R + 50 + 500 * (u - hit) ** 1.3), y = b.y + (u < hit ? 0 : -260 * (u - hit));
        const al = a * (1 - sm(u, 0.7, 1)) * sm(u, 0, 0.1);
        if (u > hit - 0.03 && u < hit + 0.12) V.lighter(g, () => D.glowDot(g, J5 + b.side * R * 0.9, b.y, 90, 0.6 * a * (1 - Math.abs(u - hit) / 0.12), '190,214,255'));
        g.save(); g.translate(x, y); g.rotate(b.side * (u - hit) * 1.2 * (u > hit ? 1 : 0)); g.globalAlpha = al;
        D.rrect(g, -70, -32, 140, 64, 18); g.fillStyle = 'rgba(42,52,72,0.95)'; g.fill(); g.strokeStyle = 'rgba(201,209,222,0.7)'; g.lineWidth = 3; g.stroke();
        g.fillStyle = 'rgba(141,181,255,0.95)'; g.beginPath(); g.arc(-40, 0, 11, 0, D.TAU); g.fill(); g.fillStyle = 'rgba(201,209,222,0.7)'; D.rrect(g, -20, -8, 70, 9, 4.5); g.fill(); D.rrect(g, -20, 6, 46, 7, 3.5); g.fill();
        g.restore();
      });
    }
  }
};

/* ---------------------------------------------------------------- 6: The Focus OS: the real pages, fanned in depth */
const PANE = {w: 540, h: 304};
const FAN = [
  {x: X6 - 340, y: -720, z: 330, r: -0.05}, {x: X6 + 30, y: -770, z: 420, r: 0.03}, {x: X6 + 360, y: -710, z: 330, r: 0.06},
  {x: X6 - 320, y: -330, z: 170, r: 0.04}, {x: X6 + 20, y: -370, z: 250, r: -0.03}, {x: X6 + 340, y: -320, z: 170, r: -0.05},
];
const sc6 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(6) - 0.4 || t > LE(7) + 1.8) return;
  const lt = flick(t, LS(7) - 0.3), out = 1 - sm(t, LE(7) + 0.35, LE(7) + 1.0);
  const fwd = sm(t, T.five - 0.15, T.five + 0.45), gather = sm(t, T.hacks - 0.15, T.hype + 0.3), riffle = pulse(t, T.fourteen + 0.15, 0.25);
  if (P === 'B') { spot(g, c, t, X6, 200, 620, lt * out, 68, -1900); K3.pool(g, c, X6, 120, 640, 0.4 * lt * out, '170,200,255'); }
  const items = FAN.map((f, i) => {
    const front = i === 0;
    const tx = front ? X6 : X6 + (i - 3) * 22, ty = front ? -470 : -480 - (6 - i) * 10, tz = front ? -40 : 30 + i * 26;
    let x = f.x, y = f.y + 22 * Math.sin(t * 0.9 + i) - 40 * riffle * (i % 2 ? 1 : -1), z = f.z, r = f.r + 0.04 * Math.sin(t * 0.6 + i * 1.7), s = 1;
    if (front) { x = mix(x, X6, fwd); y = mix(y, -470, fwd); z = mix(z, -40, fwd); r = mix(r, 0, fwd); s = mix(1, 1.18, fwd); }
    x = mix(x, tx, gather); y = mix(y, ty, gather); z = mix(z, tz, gather); r = mix(r, front ? 0 : 0.02 * (i - 3), gather); if (front) s = mix(s, 1.18, gather);
    const dim = front ? 1 : mix(1, 0.4, fwd);
    const yaw0 = (X6 - f.x) / 340 * 0.42 + 0.05 * Math.sin(t * 0.7 + i), yaw = mix(front ? mix(yaw0, 0.1 + 0.04 * Math.sin(t * 0.8), fwd) : yaw0, front ? 0.1 : 0.25, gather);
    return {i, x, y, z, r, s, dim, yaw, k: sm(t, T.called - 0.25 + 0.08 * i, T.called + 0.3 + 0.08 * i)};
  }).sort((a, b) => b.z - a.z);
  items.forEach((q) => {
    if (!on(P, q.z) || q.k <= 0.003 || !at(g, c, q.z, P)) return;
    const im = IM[PAGES[q.i]]; const L = 0.97 * lt * hz(q.z) * q.dim * out;
    rise(g, q.k, 900, () => {
      g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.scale(q.s, q.s);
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
  if (P === 'F' && at(g, c, -40, P)) {
    const lu = sm(t, T.loop - 0.15, T.loop + 0.55), la = lt * out * (1 - 0.6 * sm(t, T.hype + 0.2, T.hype + 0.8));
    if (lu > 0.003) {
      const N = 60, pts: number[][] = [];
      for (let j = 0; j <= N * lu; j++) { const a = -Math.PI / 2 + (j / N) * D.TAU; pts.push([X6 + Math.cos(a) * PANE.w * 0.78, -470 + Math.sin(a) * PANE.h * 0.86, -40]); }
      ribbon(g, c, pts, la, 12, 3);
    }
  }
};

/* ---------------------------------------------------------------- 7: comment FOCUS (a comment box, typed letter by letter, sent) */
const BX = {x: X7, y: -470, w: 640, h: 190};
const sc7 = (g: G, c: Cam, t: number, P: Pass) => {
  if (t < LE(7) - 0.4) return;
  const lt = flick(t, LS(8) - 0.3), k = sm(t, LE(7) - 0.05, LE(7) + 0.5), fa = 1 - sm(t, AT - 0.3, AT + 0.5);
  const typed = Math.floor(clamp((t - (T.comment + 0.1)) / (T.focus2 + 0.45 - T.comment - 0.1)) * 5 + 0.0001);
  const sent = sm(t, T.send - 0.05, T.send + 0.25), lift = sm(t, T.send, T.myself + 0.4);
  if (P === 'B') { spot(g, c, t, BX.x, 0, 480, lt * fa, 69, -1800); K3.pool(g, c, BX.x, 0, 520, 0.5 * lt * fa, '170,200,255'); K3.cast(g, c, BX.x, 0, BX.w * 0.85, 120, 0.5 * lt * k * fa); }
  if (on(P, 0) && at(g, c, 0, P)) {
    const L = 0.95 * lt * hz(0) * fa, y = BX.y + 8 * Math.sin(t * 1.3) - 30 * lift;
    g.save(); g.translate(BX.x, y); g.scale(k, k); g.globalAlpha = clamp(k);
    const yw = -0.16 + 0.05 * Math.sin(t * 0.6); g.transform(Math.cos(yw), Math.sin(yw) * 0.2, 0, 1, 0, 0);
    for (let d = 1; d <= 4; d++) { D.rrect(g, -BX.w / 2 + 5 * d, -BX.h / 2 + 5 * d, BX.w, BX.h, 40); g.fillStyle = D.col(D.K.navy, 1); g.fill(); g.strokeStyle = D.col(D.K.dim, L, 0.9); g.lineWidth = 2; g.stroke(); }
    D.rrect(g, -BX.w / 2, -BX.h / 2, BX.w, BX.h, 40); g.fillStyle = D.col(D.K.deep, L); g.fill(); g.strokeStyle = `rgba(141,181,255,${(0.45 + 0.5 * sent) * L})`; g.lineWidth = 3.5; g.stroke();
    g.beginPath(); g.moveTo(-BX.w / 2 + 70, BX.h / 2 - 2); g.lineTo(-BX.w / 2 + 50, BX.h / 2 + 40); g.lineTo(-BX.w / 2 + 110, BX.h / 2 - 2); g.fillStyle = D.col(D.K.deep, L); g.fill();
    g.fillStyle = `rgba(57,125,255,${0.9 * L})`; g.beginPath(); g.arc(-BX.w / 2 + 80, 0, 42, 0, D.TAU); g.fill(); g.fillStyle = `rgba(233,238,246,${L})`; V.star4(g, -BX.w / 2 + 80, 0, 24); g.fill();
    const word = 'FOCUS'.slice(0, typed);
    g.font = '600 92px InterTightR'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = `rgba(141,181,255,${L})`; g.fillText(word, -BX.w / 2 + 150, 6);
    const cw = g.measureText(word).width; if (sent < 0.5 && Math.floor(t * 2.2) % 2 === 0 && t > T.ready) { g.fillStyle = `rgba(233,238,246,${0.85 * L})`; g.fillRect(-BX.w / 2 + 156 + cw, -40, 5, 84); }
    const bx = BX.w / 2 - 70, bs = 1 + 0.25 * pulse(t, T.send + 0.05, 0.12);
    g.save(); g.translate(bx, 0); g.scale(bs, bs);
    g.fillStyle = sent > 0.02 ? `rgba(57,125,255,${(0.5 + 0.5 * sent) * L})` : D.col(D.K.dim, L); g.beginPath(); g.arc(0, 0, 44, 0, D.TAU); g.fill();
    g.fillStyle = `rgba(233,238,246,${L})`; g.beginPath(); g.moveTo(-14, -20); g.lineTo(22, 0); g.lineTo(-14, 20); g.lineTo(-6, 0); g.closePath(); g.fill();
    g.restore();
    if (P === 'F' && sent > 0.01) V.lighter(g, () => D.glowDot(g, bx, 0, 200, 0.5 * pulse(t, T.send + 0.1, 0.25) * L, '141,181,255'));
    g.restore();
  }
};

const SCENES = [sc0, sc1, sc2, sc3, sc4, sc5, sc6, sc7];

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
const dofB = (t: number) => 0.75 - 0.5 * env(t, LS(7) - 0.4, LE(7) + 0.6, 0.5);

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
  {lines: [line(1, [['Forty', 'forty'], ['minutes', 'minutes']]), line(1, [['later.', 'later']])], accent: ['later.'], out: LE(1) + 0.1, y: 250, Z: 100},
  {lines: [line(2, [['Built', 'built'], ['to', 'to'], ['win.', 'win']])], accent: ['win.'], out: LE(2) + 0.15, y: 290, Z: 108},
  {lines: [line(4, [["Whatever's", "whatever's"]]), line(4, [['left.', 'left']])], accent: ['left.'], out: LE(4) + 0.2, y: 260, Z: 104},
  {lines: [line(6, [['Choose.', 'choose']]), line(6, [['Block.', 'block']]), line(6, [['Shield.', 'shield']])], accent: ['Shield.'], out: LE(6) + 0.25, y: 220, Z: 100},
  {lines: [line(7, [['The', 'the']]), line(7, [['Focus', 'focus'], ['OS.', 'os']])], accent: ['OS.'], out: LE(7) + 0.1, y: 230, Z: 100},
  {lines: [line(8, [['Comment', 'comment']]), line(8, [['FOCUS.', 'focus#2']])], accent: ['FOCUS.'], out: AT - 0.35, y: 260, Z: 104},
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
    const s = proj(cam(FLY0), BX.x + BX.w / 2 - 70, BX.y - 30, 0);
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
export const Ad3: React.FC<{audio?: string}> = ({audio}) => {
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
      {lt && <LightSprite x={lt.x} y={lt.y} a={lt.a} s={0.62} trail={trail} id="ad3" />}
      <ShutdownOutro t={t} at={AT} fadeIn={0.85} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
