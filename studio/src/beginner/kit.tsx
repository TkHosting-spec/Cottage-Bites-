import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * THE FEAR OF BEING A BEGINNER — Confidence Accelerator guide palette (sampled from the guide PDF, same as
 * The Approval Trap): white pages, pale-blue cards #CEE6FD with #84C1FA / #B5DAFC borders, deep-navy headings
 * #091C53, slate body #495D89, chart blues #03274A → #064B8C → #086FCF, Plus Jakarta Sans.
 * The individual is the guide's abstract "self" mark (a royal-blue circle): no human figures (project rule).
 */
export const C = {
  white: '#FFFFFF', bg: '#F5F9FE', bg2: '#EEF6FE', card: '#CEE6FD', line: '#84C1FA', line2: '#B5DAFC',
  navy: '#091C53', slate: '#495D89', b1: '#03274A', b2: '#064B8C', b3: '#086FCF', soft: '#A9B8D1', mute: '#7E8DAA', warn: '#9AA8C2',
};
export const W = 1080;
export const H = 1920;
export const FONT = '"Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const soft = Easing.bezier(0.45, 0, 0.25, 1);
export const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
export const spring1 = (t: number, a: number, dur = 0.7) => {
  const x = clamp((t - a) / dur);
  if (x <= 0) return 0;
  return 1 - Math.exp(-6 * x) * Math.cos(x * 10.5);
};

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
export const camT = (c: Key, t = 0, drift = 6) =>
  `translate(${540 + Math.sin(t * 0.37) * drift} ${1010 + Math.cos(t * 0.29) * drift * 0.6}) rotate(${c[4] ?? 0}) scale(${c[3]}) translate(${-c[1]} ${-c[2]})`;

export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 600, c = C.navy, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);

/** Guide card: white or pale-blue, hairline blue border, soft navy shadow */
export const Card: React.FC<{x: number; y: number; w: number; h: number; r?: number; fill?: string; stroke?: string; o?: number; children?: React.ReactNode}> = ({x, y, w, h, r = 22, fill = C.white, stroke = C.line2, o = 1, children}) => (
  <g opacity={o}>
    <rect x={x + 6} y={y + 18} width={w - 12} height={h} rx={r} fill={C.navy} opacity={0.1} filter="url(#bgBlur)" />
    <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={2.5} />
    {children}
  </g>
);

/** Guide's small uppercase label pill */
export const Pill: React.FC<{x: number; y: number; label: string; s?: number; o?: number; fill?: string; c?: string; stroke?: string}> = ({x, y, label, s = 22, o = 1, fill = C.white, c = C.b2, stroke = C.line}) => {
  const w = label.length * s * 0.72 + s * 2;
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={fill} stroke={stroke} strokeWidth={2} />
      <Tx x={x} y={y + s * 0.36} s={s} w={700} c={c} ls={s * 0.14}>{label}</Tx>
    </g>
  );
};

/** The individual: the guide's royal-blue "self" mark. conf 0..1 = how sure it feels (size, glow, steadiness). */
export const Self: React.FC<{x: number; y: number; t: number; r?: number; conf?: number; o?: number; shake?: number}> = ({x, y, t, r = 34, conf = 0.5, o = 1, shake = 0}) => {
  const jx = shake * Math.sin(t * 41) * 3;
  const bob = Math.sin(t * 2.1) * (2 + conf * 2);
  return (
    <g transform={`translate(${x + jx} ${y + bob})`} opacity={o}>
      <ellipse cx={0} cy={r + 14 - bob} rx={r * 0.9} ry={r * 0.2} fill={C.navy} opacity={0.14} />
      <circle r={r * (1.6 + conf * 1.6)} fill="url(#bgGlow)" opacity={0.25 + conf * 0.75} />
      <circle r={r} fill="url(#bgSelf)" />
      <circle cx={-r * 0.32} cy={-r * 0.34} r={r * 0.28} fill="#FFFFFF" opacity={0.35} />
    </g>
  );
};

export const Ring: React.FC<{x: number; y: number; r: number; t: number; at: number; c?: string}> = ({x, y, r, t, at, c = C.b3}) => {
  const u = t - at;
  if (u < 0 || u > 1.6) return null;
  const k = out(clamp(u / 1.1));
  return <circle cx={x} cy={y} r={r * (0.85 + 0.35 * k)} fill="none" stroke={c} strokeWidth={4 * (1 - k) + 1} opacity={(1 - k) * 0.9} />;
};

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="bgSelf" cx={0.38} cy={0.32} r={0.75}><stop offset={0} stopColor="#3D92E0" /><stop offset={0.55} stopColor={C.b3} /><stop offset={1} stopColor={C.b2} /></radialGradient>
    <radialGradient id="bgGlow"><stop offset={0} stopColor={C.b3} stopOpacity={0.35} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
    <radialGradient id="bgLight"><stop offset={0} stopColor="#FFFFFF" stopOpacity={1} /><stop offset={0.5} stopColor="#E6F2FE" stopOpacity={0.7} /><stop offset={1} stopColor="#E6F2FE" stopOpacity={0} /></radialGradient>
    <radialGradient id="bgShade"><stop offset={0} stopColor={C.navy} stopOpacity={0.22} /><stop offset={1} stopColor={C.navy} stopOpacity={0} /></radialGradient>
    <linearGradient id="bgBlue" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.b2} /><stop offset={0.6} stopColor={C.b3} /><stop offset={1} stopColor="#3D92E0" /></linearGradient>
    <linearGradient id="bgBlueV" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.b3} /><stop offset={1} stopColor={C.b1} /></linearGradient>
    <linearGradient id="bgFloor" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg2} /><stop offset={1} stopColor={C.card} /></linearGradient>
    <linearGradient id="bgDoor" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.b2} /><stop offset={1} stopColor={C.navy} /></linearGradient>
    <linearGradient id="bgHead" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.white} stopOpacity={0.97} /><stop offset={0.65} stopColor={C.white} stopOpacity={0.85} /><stop offset={1} stopColor={C.white} stopOpacity={0} /></linearGradient>
    <filter id="bgBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
    <filter id="bgSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={30} /></filter>
  </defs>
);

/** White guide page with a faint blue grid and a soft light that warms as confidence grows (warm 0..1) */
export const Page: React.FC<{t: number; dim?: number}> = ({t, dim = 0}) => (
  <g>
    <rect width={W} height={H} fill={C.bg} />
    {range(14).map((i) => <line key={`v${i}`} x1={i * 80 + 20} y1={0} x2={i * 80 + 20} y2={H} stroke={C.line2} strokeWidth={1} opacity={0.35} />)}
    {range(25).map((i) => <line key={`h${i}`} x1={0} y1={i * 80 + 40} x2={W} y2={i * 80 + 40} stroke={C.line2} strokeWidth={1} opacity={0.35} />)}
    <ellipse cx={860 + Math.sin(t * 0.2) * 50} cy={260} rx={760} ry={620} fill="url(#bgLight)" />
    <rect width={W} height={H} fill={C.navy} opacity={dim} />
  </g>
);
