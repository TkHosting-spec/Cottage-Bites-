import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * WEALTH IS QUIETER THAN YOU THINK — visual identity taken from the Millionaire Mindset guide (current brand edition):
 * page #0F131C, panels #182030 with #202838 hairlines, silver #D9E3F2 text, muted #8492AC, Electric Blue #397DFF
 * with light #8DB5FF and deep #1F4FB8. Display serif Prata, body Raleway (light), thin line icons, numbered blue badges
 * on hairlines, cards with a blue left bar, highlighted phrases in a blue box, moonlit mountains, starfield sparkles.
 * No human figures (project rule).
 */
export const C = {
  bg: '#0F131C', bg2: '#0A0D14', panel: '#182030', panel2: '#1E2738', line: '#202838', line2: '#2E3A52',
  silver: '#D9E3F2', silver2: '#C9D1DE', mute: '#8492AC', dim: '#4A5670', faint: '#2A3448',
  blue: '#397DFF', blue2: '#8DB5FF', blue3: '#1F4FB8', deep: '#0F2350', white: '#F5F8FD',
};
export const W = 1080;
export const H = 1920;
export const SERIF = '"Prata", Georgia, serif';
export const SANS = '"Raleway", Helvetica, Arial, sans-serif';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const snap = Easing.bezier(0.3, 1.4, 0.5, 1);
/** eased progress of seconds u between a and b */
export const p = (u: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((u - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
export const money = (v: number) => (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US');

export const Tx: React.FC<{x: number; y: number; s: number; f?: 'serif' | 'sans'; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, f = 'sans', w = 300, c = C.silver, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={f === 'serif' ? SERIF : SANS} fontSize={s} fontWeight={f === 'serif' ? 400 : w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);
/** guide-style small caps label */
export const Label: React.FC<{x: number; y: number; children: React.ReactNode; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, children, c = C.mute, a = 'middle', o = 1, s = 24}) => (
  <Tx x={x} y={y} s={s} w={600} c={c} a={a} ls={s * 0.32} o={o}>{children}</Tx>
);
/** guide card: panel, hairline border, optional blue left bar */
export const Card: React.FC<{x: number; y: number; w: number; h: number; bar?: boolean; o?: number; glow?: number; children?: React.ReactNode}> = ({x, y, w, h, bar, o = 1, glow = 0, children}) => (
  <g opacity={o}>
    {glow > 0 && <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={26} fill="url(#qGlow)" opacity={glow} />}
    <rect x={x} y={y} width={w} height={h} rx={16} fill={C.panel} stroke={C.line} strokeWidth={2} />
    {bar && <rect x={x} y={y} width={6} height={h} rx={3} fill={C.blue} />}
    {children}
  </g>
);
/** numbered badge on a hairline (guide "Seeing opportunities" treatment) */
export const Badge: React.FC<{x: number; y: number; n: string; r?: number; o?: number}> = ({x, y, n, r = 30, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="url(#qBadge)" stroke={C.blue2} strokeWidth={2} />
    <Tx x={x} y={y + r * 0.36} s={r * 1.05} f="serif" c={C.bg}>{n}</Tx>
  </g>
);
/** blue highlight box behind a phrase (guide "Failure is feedback" treatment) */
export const Highlight: React.FC<{x: number; y: number; w: number; h: number; k: number}> = ({x, y, w, h, k}) => (
  <rect x={x} y={y} width={w * k} height={h} rx={4} fill={C.blue} opacity={0.32} />
);

export const Sparkles: React.FC<{t: number; n?: number; seed?: number; o?: number; y0?: number; y1?: number}> = ({t, n = 46, seed = 1, o = 1, y0 = 0, y1 = H}) => (
  <g opacity={o}>
    {range(n).map((i) => {
      const x = hash(i * 3.1 + seed) * W, y = y0 + hash(i * 7.7 + seed) * (y1 - y0), r = 1 + hash(i + seed * 9) * 2.4;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hash(i) * 1.4) + i));
      return hash(i * 1.3 + seed) > 0.86
        ? <path key={i} d={`M${x},${y - r * 4} L${x + r * .8},${y} L${x},${y + r * 4} L${x - r * .8},${y} Z M${x - r * 4},${y} L${x},${y + r * .8} L${x + r * 4},${y} L${x},${y - r * .8} Z`} fill={C.blue2} opacity={tw} />
        : <circle key={i} cx={x} cy={y} r={r * 0.6} fill={C.silver} opacity={tw * 0.6} />;
    })}
  </g>
);

export const Moon: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2.6} fill="url(#qMoonHalo)" />
    <circle cx={x} cy={y} r={r} fill="url(#qMoon)" />
  </g>
);

/** guide-style mountain: dark rock with silver snow ridges */
export const Mountain: React.FC<{x: number; base: number; w: number; h: number; o?: number}> = ({x, base, w, h, o = 1}) => {
  const L = x - w / 2, R = x + w / 2, top = base - h;
  return (
    <g opacity={o}>
      <path d={`M${L},${base} L${x - w * 0.18},${top + h * 0.38} L${x - w * 0.07},${top + h * 0.22} L${x},${top} L${x + w * 0.1},${top + h * 0.2} L${x + w * 0.22},${top + h * 0.33} L${R},${base} Z`} fill="url(#qRock)" />
      <path d={`M${x},${top} L${x - w * 0.07},${top + h * 0.22} L${x - w * 0.03},${top + h * 0.2} L${x - w * 0.1},${top + h * 0.36} L${x - w * 0.015},${top + h * 0.27} L${x + w * 0.02},${top + h * 0.34} L${x + w * 0.05},${top + h * 0.21} L${x + w * 0.1},${top + h * 0.2} Z`} fill={C.silver} opacity={0.9} />
      <path d={`M${x},${top} L${x + w * 0.1},${top + h * 0.2} L${x + w * 0.22},${top + h * 0.33} L${x + w * 0.12},${top + h * 0.3} Z`} fill={C.blue2} opacity={0.35} />
    </g>
  );
};

export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="qGlow"><stop offset={0} stopColor={C.blue} stopOpacity={0.45} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
    <radialGradient id="qBadge" cx="35%" cy="30%"><stop offset={0} stopColor={C.white} /><stop offset={1} stopColor={C.blue2} /></radialGradient>
    <radialGradient id="qMoon" cx="40%" cy="38%"><stop offset={0} stopColor={C.white} /><stop offset={0.55} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue} /></radialGradient>
    <radialGradient id="qMoonHalo"><stop offset={0} stopColor={C.blue} stopOpacity={0.45} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
    <linearGradient id="qRock" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#2A3550" /><stop offset={1} stopColor="#0B0F18" /></linearGradient>
    <linearGradient id="qSilver" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.white} /><stop offset={0.5} stopColor={C.silver2} /><stop offset={1} stopColor="#7E8AA3" /></linearGradient>
    <linearGradient id="qBlueV" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue3} /></linearGradient>
    <linearGradient id="qCone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.white} stopOpacity={0.22} /><stop offset={1} stopColor={C.white} stopOpacity={0.02} /></linearGradient>
    <linearGradient id="qBlueCone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue} stopOpacity={0.35} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></linearGradient>
    <radialGradient id="qVig" cx="50%" cy="45%" r="75%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
    <radialGradient id="qPool"><stop offset={0} stopColor={C.blue2} stopOpacity={0.35} /><stop offset={1} stopColor={C.blue2} stopOpacity={0} /></radialGradient>
    <pattern id="qGrid" width={54} height={54} patternUnits="userSpaceOnUse"><path d="M54,0 H0 V54" fill="none" stroke={C.blue} strokeOpacity={0.14} strokeWidth={1.4} /></pattern>
    <filter id="qBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={10} /></filter>
    <filter id="qSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={5} result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
  </defs>
);
