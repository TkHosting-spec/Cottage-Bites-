import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * THE FIRST DOLLAR — palette and type sampled from the guide "Make Your First Online Dollar Effortlessly in 24 Hours Using AI":
 * white pages, lavender cards #D8DBF2 / #E2E4F6 with #C8CADB hairline borders, grey cards #E3E4E8,
 * Montserrat headings in slate #6E7079, Inter body in ink #3D3E44, highlight marker #D0D2E2,
 * illustration violets #8A81BF / #665F9D / #BCBBE7, sky #98B7D2 / #C3DEF1, deep navy #1F2148.
 */
export const C = {
  paper: '#FFFFFF', mist: '#F6F6FC', mist2: '#EEF0FA',
  lav: '#D8DBF2', lav2: '#E4E5F7', lav3: '#C9CCEC', grey: '#E3E4E8', line: '#C8CADB', mark: '#D0D2E2',
  head: '#6E7079', ink: '#3D3E44', ink2: '#55565B', mute: '#9A9CA6',
  vio: '#8A81BF', vio2: '#665F9D', vio3: '#ABA0D4', peri: '#BCBBE7', sky: '#98B7D2', sky2: '#C3DEF1', navy: '#1F2148',
};
export const W = 1080;
export const H = 1920;
export const HEAD = 'Montserrat, "Helvetica Neue", Arial, sans-serif';
export const BODY = 'Inter, "Helvetica Neue", Arial, sans-serif';
export const SW = 3.5; // line-art stroke

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const soft = Easing.bezier(0.45, 0, 0.25, 1);
export const snap = Easing.bezier(0.3, 1.5, 0.5, 1);
export const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
/** damped spring 0→1 settle (for drops) */
export const spring1 = (t: number, a: number, dur = 0.7) => {
  const x = clamp((t - a) / dur);
  if (x <= 0) return 0;
  return 1 - Math.exp(-6 * x) * Math.cos(x * 10.5);
};

/** Camera: piecewise eased keyframes of [t, cx, cy, scale, rot]. */
export type Key = [number, number, number, number, number?];
export const cam = (t: number, keys: Key[], e: (x: number) => number = soft) => {
  if (t <= keys[0][0]) return keys[0];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b[0]) {
      const k = e((t - a[0]) / (b[0] - a[0]));
      return [t, lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), k)), lerp(a[4] ?? 0, b[4] ?? 0, k)] as Key;
    }
  }
  return keys[keys.length - 1];
};
export const camT = (c: Key, drift = 0, t = 0) =>
  `translate(${540 + Math.sin(t * 0.37) * drift} ${960 + Math.cos(t * 0.29) * drift * 0.6}) rotate(${c[4] ?? 0}) scale(${c[3]}) translate(${-c[1]} ${-c[2]})`;

/** text in SVG */
export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; f?: string; children: React.ReactNode}> = ({x, y, s, w = 500, c = C.ink, a = 'middle', ls = 0, o = 1, f = HEAD, children}) => (
  <text x={x} y={y} fontFamily={f} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);

/** Guide-style card: rounded, lavender gradient, hairline border, soft shadow. */
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; fill?: string; o?: number; shadow?: number; stroke?: string; children?: React.ReactNode}> = ({x, y, w, h, r = 22, fill = 'url(#fdCard)', o = 1, shadow = 1, stroke = C.line, children}) => (
  <g opacity={o}>
    {shadow > 0 && <rect x={x + 4} y={y + 14} width={w - 8} height={h} rx={r} fill={C.vio2} opacity={0.10 * shadow} filter="url(#fdBlur)" />}
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={2} />
    {children}
  </g>
);

/** Guide's outlined pill tag (e.g. "CONTENT CREATION") */
export const Pill: React.FC<{x: number; y: number; label: string; s?: number; o?: number; fill?: string; c?: string; stroke?: string}> = ({x, y, label, s = 22, o = 1, fill = C.paper, c = C.mute, stroke = C.line}) => {
  const w = label.length * s * 0.66 + s * 1.8;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={fill} stroke={stroke} strokeWidth={2} />
      <Tx x={x} y={y + s * 0.36} s={s} w={500} c={c} ls={s * 0.06} f={BODY}>{label}</Tx>
    </g>
  );
};

/** Pulsing emphasis ring */
export const Ring: React.FC<{x: number; y: number; r: number; t: number; at: number; c?: string}> = ({x, y, r, t, at, c = C.vio}) => {
  const u = t - at;
  if (u < 0 || u > 1.6) return null;
  const k = out(clamp(u / 1.1));
  return (
    <g fill="none">
      <circle cx={x} cy={y} r={r * (0.82 + 0.3 * k)} stroke={c} strokeWidth={4 * (1 - k) + 1} opacity={(1 - k) * 0.9} />
      <circle cx={x} cy={y} r={r * (0.9 + 0.12 * out(clamp(u / 0.5)))} stroke={c} strokeWidth={2.5} opacity={clamp(1.4 - u)} />
    </g>
  );
};

/** The viewer: a jewel token labelled YOU (no human figures, per project rule). */
export const You: React.FC<{x: number; y: number; s?: number; t: number; o?: number; label?: boolean}> = ({x, y, s = 1, t, o = 1, label = true}) => {
  const bob = Math.sin(t * 2.2) * 4;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={58 - bob} rx={34} ry={7} fill={C.vio2} opacity={0.18} />
      <path d="M0 -42 L30 -8 L0 40 L-30 -8 Z" fill="url(#fdJewel)" stroke={C.vio2} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-30 -8 L30 -8 M0 -42 L-11 -8 L0 40 M0 -42 L11 -8 L0 40" fill="none" stroke={C.paper} strokeWidth={1.6} opacity={0.75} />
      {label && <Tx x={0} y={86 - bob} s={17} w={600} c={C.vio2} ls={3}>YOU</Tx>}
    </g>
  );
};

/** $1 coin */
export const Coin: React.FC<{x: number; y: number; r?: number; o?: number; spin?: number; glow?: number}> = ({x, y, r = 46, o = 1, spin = 0, glow = 0}) => {
  const sx = Math.max(0.08, Math.abs(Math.cos(spin)));
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      {glow > 0 && <circle r={r * 2.4} fill="url(#fdGlow)" opacity={glow} />}
      <g transform={`scale(${sx} 1)`}>
        <circle r={r} fill="url(#fdCoin)" stroke={C.vio2} strokeWidth={3} />
        <circle r={r * 0.78} fill="none" stroke={C.paper} strokeWidth={2} opacity={0.7} />
        {sx > 0.35 && <Tx x={0} y={r * 0.36} s={r * 0.95} w={600} c={C.paper}>$1</Tx>}
      </g>
    </g>
  );
};

/** Shared gradients & filters */
export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="fdCard" x1={0} y1={0} x2={1} y2={1}>
      <stop offset={0} stopColor="#E6E6F7" /><stop offset={0.55} stopColor="#DCDDF3" /><stop offset={1} stopColor="#D5DCF1" />
    </linearGradient>
    <linearGradient id="fdPaper" x1={0} y1={0} x2={0} y2={1}>
      <stop offset={0} stopColor="#FFFFFF" /><stop offset={1} stopColor="#F7F7FC" />
    </linearGradient>
    <linearGradient id="fdJewel" x1={0} y1={0} x2={1} y2={1}>
      <stop offset={0} stopColor="#CDC5EC" /><stop offset={0.5} stopColor="#8A81BF" /><stop offset={1} stopColor="#665F9D" />
    </linearGradient>
    <linearGradient id="fdCoin" x1={0} y1={0} x2={1} y2={1}>
      <stop offset={0} stopColor="#ABA0D4" /><stop offset={1} stopColor="#665F9D" />
    </linearGradient>
    <linearGradient id="fdBar" x1={0} y1={0} x2={1} y2={0}>
      <stop offset={0} stopColor="#BCBBE7" /><stop offset={1} stopColor="#8A81BF" />
    </linearGradient>
    <linearGradient id="fdSky" x1={0} y1={0} x2={0} y2={1}>
      <stop offset={0} stopColor="#1F2148" /><stop offset={1} stopColor="#4B487C" />
    </linearGradient>
    <radialGradient id="fdGlow"><stop offset={0} stopColor="#8A81BF" stopOpacity={0.45} /><stop offset={1} stopColor="#8A81BF" stopOpacity={0} /></radialGradient>
    <radialGradient id="fdSpot" cx={0.5} cy={0} r={1}><stop offset={0} stopColor="#BCBBE7" stopOpacity={0.55} /><stop offset={1} stopColor="#BCBBE7" stopOpacity={0} /></radialGradient>
    <filter id="fdBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
    <filter id="fdSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={4} /></filter>
  </defs>
);

/** Atmosphere: white → mist with soft lavender light, gentle drift */
export const Backdrop: React.FC<{t: number; tint?: number}> = ({t, tint = 1}) => (
  <g>
    <rect width={W} height={H} fill="url(#fdBg)" />
    <defs>
      <linearGradient id="fdBg" x1={0} y1={0} x2={0} y2={1}>
        <stop offset={0} stopColor="#FFFFFF" /><stop offset={0.6} stopColor="#F5F5FC" /><stop offset={1} stopColor="#E9EBF8" />
      </linearGradient>
      <radialGradient id="fdHaze"><stop offset={0} stopColor="#BCBBE7" stopOpacity={0.35} /><stop offset={1} stopColor="#BCBBE7" stopOpacity={0} /></radialGradient>
      <radialGradient id="fdHaze2"><stop offset={0} stopColor="#C3DEF1" stopOpacity={0.4} /><stop offset={1} stopColor="#C3DEF1" stopOpacity={0} /></radialGradient>
    </defs>
    <ellipse cx={820 + Math.sin(t * 0.21) * 90} cy={520 + Math.cos(t * 0.17) * 60} rx={620} ry={520} fill="url(#fdHaze)" opacity={tint} />
    <ellipse cx={180 + Math.cos(t * 0.19) * 80} cy={1500 + Math.sin(t * 0.23) * 70} rx={640} ry={480} fill="url(#fdHaze2)" opacity={tint} />
  </g>
);
