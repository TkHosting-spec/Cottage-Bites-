import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * BUSY ISN'T PRODUCTIVE — The Focus OS guide palette (sampled from the guide PDF, as in src/focus):
 * indigo-black #090A20 page ground, #151333 panels, deep violet #28106D / #1A0B45, violet #6640A6, lilac #6F5093
 * (target illustration), plum cards #532B49, pink accent #C76BB0, lavender headings #DCD3F5, peach sunset #F4C2A4.
 * Plus Jakarta Sans. No human figures (project rule): attention is told through screens, targets, light and objects.
 */
export const C = {
  bg: '#090A20', bg2: '#0F1030', bg3: '#151333', ind: '#1A0B45', deep: '#28106D', vio: '#6640A6', vio2: '#8A5CD6', lil: '#6F5093',
  lav: '#B9A6E0', head: '#DCD3F5', pink: '#C76BB0', pink2: '#E58AC0', plum: '#532B49', plum2: '#6A3A5E', white: '#FDF8FE',
  peach: '#F4C2A4', dim: '#3A3766', mute: '#8C86B0', hot: '#E0457B',
};
export const W = 1080;
export const H = 1920;
export const FONT = '"Plus Jakarta Sans", Helvetica, Arial, sans-serif';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const snap = Easing.bezier(0.3, 1.45, 0.5, 1);
export const p = (k: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((k - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hx(a);
  const B = hx(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`;
};

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 600, c = C.head, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);

/** Guide card: crimson fill, red edge, soft shadow */
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string; o?: number; children?: React.ReactNode}> = ({x, y, w, h, r = 22, fill = C.plum, stroke = C.plum2, o = 1, children}) => (
  <g opacity={o}>
    <rect x={x + 6} y={y + 18} width={w - 12} height={h} rx={r} fill="#000" opacity={0.45} filter="url(#bzBlur)" />
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={3} />
    {children}
  </g>
);

/** Guide icon disc (coral) */
export const Disc: React.FC<{x: number; y: number; r?: number; children?: React.ReactNode; o?: number; fill?: string}> = ({x, y, r = 34, children, o = 1, fill = C.pink}) => (
  <g transform={`translate(${x} ${y})`} opacity={o}><circle r={r} fill={fill} />{children}</g>
);

export const Defs: React.FC = () => (
  <defs>
    <filter id="bzBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
    <radialGradient id="bzGlow"><stop offset={0} stopColor={C.vio2} stopOpacity={0.5} /><stop offset={1} stopColor={C.vio2} stopOpacity={0} /></radialGradient>
    <radialGradient id="bzPink"><stop offset={0} stopColor={C.pink2} stopOpacity={0.5} /><stop offset={1} stopColor={C.pink2} stopOpacity={0} /></radialGradient>
    <radialGradient id="bzPeach"><stop offset={0} stopColor={C.peach} stopOpacity={0.7} /><stop offset={1} stopColor={C.peach} stopOpacity={0} /></radialGradient>
    <radialGradient id="bzSun"><stop offset={0} stopColor="#FFF4EA" /><stop offset={0.5} stopColor={C.peach} /><stop offset={1} stopColor={C.pink} /></radialGradient>
    <linearGradient id="bzGrad" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.head} /><stop offset={0.55} stopColor={C.pink2} /><stop offset={1} stopColor={C.pink} /></linearGradient>
    <linearGradient id="bzVio" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.deep} /><stop offset={1} stopColor={C.vio2} /></linearGradient>
    <linearGradient id="bzHead" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg} stopOpacity={0.95} /><stop offset={0.6} stopColor={C.bg} stopOpacity={0.72} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></linearGradient>
  </defs>
);
