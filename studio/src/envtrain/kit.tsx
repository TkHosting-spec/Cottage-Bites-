import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * YOUR ENVIRONMENT IS TRAINING YOU — palette and type sampled from the guide "Daily Habits & Routines":
 * white pages, lavender cards #D8DBF2 / #E2E4F6 with #C8CADB hairline borders, grey cards #E3E4E8,
 * Montserrat headings in slate #6E7079, Inter body in ink #3D3E44, highlight marker #D0D2E2,
 * illustration violets #8A81BF / #665F9D / #BCBBE7, sky #98B7D2 / #C3DEF1, deep navy #1F2148.
 */
export const C = {
  bg: '#070514', bg2: '#0B0B22', navy: '#071737', card: '#0E1A38', card2: '#0B1530', edge: '#36CBB4', edge2: '#1F4A5A',
  head: '#F2FFF9', text: '#E6F2F0', text2: '#9FB3C0', mute: '#5E7088', paper: '#F2FFF9',
  teal: '#36CBB4', cyan: '#55CDCB', mint: '#ADEAB1', mint2: '#C3EECA', mark: '#2FD99A', green: '#0B4A35', green2: '#10603F', lime: '#8CDE83',
  sun: '#FFD54F', coral: '#F06A8A', lilac: '#B4B4CD', blue: '#1E4A9A', sky: '#2E6FD0',
  gold: '#36CBB4', gold2: '#1F8F80', gold3: '#ADEAB1', snow: '#E9FFF6', rock: '#123A4A', mist: '#5E7088',
  ink: '#E6F2F0', ink2: '#9FB3C0', line: '#1F4A5A', lav: '#0E1A38', lav2: '#0B1530', vio: '#36CBB4', vio2: '#1F8F80', vio3: '#ADEAB1', peri: '#ADEAB1', grey: '#1F4A5A', mist2: '#0B1530', sky2: '#5E7088',
};
export const W = 1080;
export const H = 1920;
export const HEAD = 'Barlow, "Helvetica Neue", Arial, sans-serif';
export const BODY = 'Barlow, "Helvetica Neue", Arial, sans-serif';
export const SW = 3; // line-art stroke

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
    {shadow > 0 && <rect x={x + 4} y={y + 14} width={w - 8} height={h} rx={r} fill="#000" opacity={0.35 * shadow} filter="url(#fdBlur)" />}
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
      <ellipse cx={0} cy={58 - bob} rx={34} ry={7} fill="#000" opacity={0.45} />
      <circle r={70} fill="url(#fdGlow)" opacity={0.6} />
      <path d="M0 -42 L30 -8 L0 40 L-30 -8 Z" fill="url(#fdJewel)" stroke={C.gold2} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M-30 -8 L30 -8 M0 -42 L-11 -8 L0 40 M0 -42 L11 -8 L0 40" fill="none" stroke={C.paper} strokeWidth={1.6} opacity={0.75} />
      {label && <Tx x={0} y={86 - bob} s={17} w={600} c={C.gold} ls={4} f={BODY}>YOU</Tx>}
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
    <linearGradient id="fdCard" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#0F1D3E" /><stop offset={1} stopColor="#0A1430" /></linearGradient>
    <linearGradient id="fdGold" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#36CBB4" /><stop offset={1} stopColor="#ADEAB1" /></linearGradient>
    <linearGradient id="fdGoldV" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#C3EECA" /><stop offset={0.5} stopColor="#55CDCB" /><stop offset={1} stopColor="#1F8F80" /></linearGradient>
    <linearGradient id="fdJewel" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#C3EECA" /><stop offset={0.5} stopColor="#36CBB4" /><stop offset={1} stopColor="#0E6E66" /></linearGradient>
    <linearGradient id="fdCoin" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#ADEAB1" /><stop offset={1} stopColor="#1F8F80" /></linearGradient>
    <linearGradient id="fdBar" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor="#36CBB4" /><stop offset={1} stopColor="#8CDE83" /></linearGradient>
    <linearGradient id="fdHill" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#2BB5A2" /><stop offset={1} stopColor="#0B4A35" /></linearGradient>
    <linearGradient id="fdLeaf" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#C6F27A" /><stop offset={1} stopColor="#2BB5A2" /></linearGradient>
    <linearGradient id="fdWin" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#1E4A9A" /><stop offset={1} stopColor="#55CDCB" /></linearGradient>
    <radialGradient id="fdGlow"><stop offset={0} stopColor="#55CDCB" stopOpacity={0.5} /><stop offset={1} stopColor="#55CDCB" stopOpacity={0} /></radialGradient>
    <radialGradient id="fdWarm"><stop offset={0} stopColor="#FFD54F" stopOpacity={0.45} /><stop offset={1} stopColor="#FFD54F" stopOpacity={0} /></radialGradient>
    <radialGradient id="fdScreen"><stop offset={0} stopColor="#7FB4FF" stopOpacity={0.55} /><stop offset={1} stopColor="#7FB4FF" stopOpacity={0} /></radialGradient>
    <radialGradient id="fdSun"><stop offset={0} stopColor="#FFF3B0" /><stop offset={1} stopColor="#FFD54F" /></radialGradient>
    <filter id="fdBlur" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
  </defs>
);

/** Atmosphere: the guide's midnight-indigo page with a blue glow from the top right */
export const Backdrop: React.FC<{t: number; tint?: number}> = ({t, tint = 1}) => (
  <g>
    <defs>
      <radialGradient id="cmHaze" cx={0.5} cy={0.5} r={0.5}><stop offset={0} stopColor="#1E3A8A" stopOpacity={0.55} /><stop offset={1} stopColor="#1E3A8A" stopOpacity={0} /></radialGradient>
      <radialGradient id="cmHaze2"><stop offset={0} stopColor="#0E6E66" stopOpacity={0.25} /><stop offset={1} stopColor="#0E6E66" stopOpacity={0} /></radialGradient>
      <radialGradient id="cmVig" cx={0.5} cy={0.5} r={0.75}><stop offset={0.62} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.45} /></radialGradient>
    </defs>
    <rect width={W} height={H} fill="#070514" />
    <ellipse cx={980 + Math.sin(t * 0.21) * 60} cy={160 + Math.cos(t * 0.17) * 50} rx={900} ry={760} fill="url(#cmHaze)" opacity={tint} />
    <ellipse cx={100 + Math.cos(t * 0.19) * 60} cy={1750 + Math.sin(t * 0.23) * 60} rx={700} ry={500} fill="url(#cmHaze2)" opacity={tint} />
  </g>
);

export const Vignette: React.FC = () => <rect width={W} height={H} fill="url(#cmVig)" />;

/** Guide device: navy card with teal outline (rounded), optional teal icon disc */
export const TCard: React.FC<{x: number; y: number; w: number; h: number; o?: number; title?: string; sub?: string; icon?: React.ReactNode; band?: boolean}> = ({x, y, w, h, o = 1, title, sub, icon, band}) => (
  <g opacity={o}>
    <rect x={x + 6} y={y + 16} width={w - 12} height={h} rx={16} fill="#000" opacity={0.35} filter="url(#fdBlur)" />
    <rect x={x} y={y} width={w} height={h} rx={16} fill={band ? C.green : 'url(#fdCard)'} stroke={band ? 'none' : C.teal} strokeWidth={2.5} />
    {icon && <g transform={`translate(${x + 52} ${y + 52})`}><circle r={30} fill={C.teal} />{icon}</g>}
    {title && <Tx x={x + 28} y={y + (icon ? 130 : h * 0.45)} s={34} w={700} c={C.head} a="start">{title}</Tx>}
    {sub && <Tx x={x + 28} y={y + (icon ? 174 : h * 0.45 + 42)} s={25} w={400} c={C.text2} a="start" f={BODY}>{sub}</Tx>}
  </g>
);

/** The guide's sapling with roots */
export const Sapling: React.FC<{x: number; y: number; s?: number; g?: number; t: number}> = ({x, y, s = 1, g = 1, t}) => {
  const sway = Math.sin(t * 1.3) * 3 * g;
  const leaf = (k: number, a: number, len: number, side: number) => {
    const kk = clamp(g * 1.6 - k * 0.22);
    if (kk <= 0) return null;
    const yy = -40 - k * 70 * g;
    return <path key={`${k}${side}`} d={`M0 ${yy} q ${side * len * 0.5} ${-len * 0.45} ${side * len} ${-len * 0.1} q ${-side * len * 0.45} ${len * 0.42} ${-side * len} ${len * 0.1}z`} fill="url(#fdLeaf)" transform={`rotate(${side * a + sway} 0 ${yy}) scale(${kk})`} style={{transformOrigin: `0px ${yy}px`}} />;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* roots */}
      {range(9).map((i) => {
        const ang = -70 + i * 17.5;
        const L = (60 + hash(i) * 120) * clamp(g * 1.3);
        const ex = Math.sin((ang * Math.PI) / 180) * L;
        const ey = Math.cos((ang * Math.PI) / 180) * L;
        return <path key={i} d={`M0 0 Q ${ex * 0.4} ${ey * 0.6} ${ex} ${ey}`} fill="none" stroke={i % 3 === 0 ? C.coral : C.teal} strokeWidth={3 - i * 0.15} opacity={0.75} strokeLinecap="round" />;
      })}
      <path d={`M0 0 Q ${sway} ${-150 * g} ${sway * 2} ${-300 * g}`} fill="none" stroke={C.lime} strokeWidth={6} strokeLinecap="round" />
      {range(4).map((k) => [leaf(k, 30, 70 + k * 6, 1), leaf(k, 30, 64 + k * 5, -1)])}
    </g>
  );
};

/** Guide device: gold numbered disc */
export const Disc: React.FC<{x: number; y: number; n: string | number; r?: number; o?: number; s?: number}> = ({x, y, n, r = 28, o = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={r + 6} fill="url(#fdGlow)" opacity={0.5} />
    <circle r={r} fill="url(#fdGoldV)" />
    <text y={r * 0.36} fontFamily={HEAD} fontSize={r * 1.0} fill="#1B1C1D" textAnchor="middle">{n}</text>
  </g>
);

/** Guide device: grey card with a gold bar across the top and a numbered disc on it */
export const StepCard: React.FC<{x: number; y: number; w: number; h: number; n?: string | number; title: string; sub?: string; o?: number; bar?: number}> = ({x, y, w, h, n, title, sub, o = 1, bar = 1}) => (
  <g opacity={o}>
    <rect x={x + 6} y={y + 18} width={w - 12} height={h} rx={6} fill="#000" opacity={0.35} filter="url(#fdBlur)" />
    <rect x={x} y={y} width={w} height={h} rx={6} fill={C.bg2} stroke={C.edge} strokeWidth={2} />
    <rect x={x} y={y - 3} width={w * bar} height={9} rx={3} fill="url(#fdBar)" />
    {n !== undefined && <Disc x={x + w / 2} y={y + 1} n={n} r={26} s={clamp(bar * 1.4)} />}
    <Tx x={x + 30} y={y + h * 0.48} s={Math.min(38, w * 0.09)} c={C.text} a="start">{title}</Tx>
    {sub && <Tx x={x + 30} y={y + h * 0.48 + 44} s={22} w={400} c={C.text2} a="start" f={BODY}>{sub}</Tx>}
  </g>
);

/** The guide's cover mountain: dark rock, snow cap, gold sun behind */
export const Mountain: React.FC<{x: number; y: number; s?: number; sun?: number; o?: number; t: number}> = ({x, y, s = 1, sun = 1, o = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {sun > 0 && <g opacity={sun}><circle cx={150} cy={-560 + (1 - sun) * 140} r={300} fill="url(#fdGlow)" /><circle cx={150} cy={-560 + (1 - sun) * 140} r={120} fill="url(#fdSun)" /></g>}
    <path d="M-560 0 L-260 -300 L-150 -230 L0 -620 L120 -420 L190 -470 L560 0 Z" fill="url(#fdRock)" stroke={C.text2} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M0 -620 L70 -500 L40 -510 L20 -470 L-10 -510 L-40 -455 L-60 -490 L-95 -470 Z" fill="url(#fdSnow)" />
    <path d="M190 -470 L240 -400 L215 -405 L200 -380 L175 -425 Z M-260 -300 L-215 -250 L-240 -255 L-255 -230 L-280 -270 Z" fill="url(#fdSnow)" opacity={0.85} />
    <path d="M0 -620 L60 -300 L20 -120" fill="none" stroke={C.gold} strokeWidth={2} opacity={0.55} />
    {[0, 1, 2].map((k) => <path key={k} d={`M-560 ${-40 + k * 18} Q 0 ${-90 + k * 18 + Math.sin(t * 0.4 + k) * 8} 560 ${-40 + k * 18}`} fill="none" stroke={C.mist} strokeWidth={14} opacity={0.18} />)}
  </g>
);
