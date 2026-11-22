import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {C, E, F, clamp, prog} from './theme';

// ---------------------------------------------------------------- kinetic word
export type Mode = 'rise' | 'slam' | 'track' | 'drop' | 'slide' | 'blur';
export const Word: React.FC<{
  t: number;
  at: number;
  out?: number;
  text: string;
  size: number;
  mode?: Mode;
  color?: string;
  weight?: number;
  spacing?: number;
  outMode?: 'up' | 'fade' | 'scatter' | 'down';
  style?: React.CSSProperties;
  glow?: string;
}> = ({t, at, out = 1e9, text, size, mode = 'rise', color = C.white, weight = 800, spacing = 0.01, outMode = 'up', style, glow}) => {
  if (t < at - 0.01) return null;
  const p = prog(t, at, at + (mode === 'slam' ? 0.32 : 0.55), mode === 'slam' ? E.snap : E.out);
  const q = prog(t, out, out + 0.4, E.in);
  if (q >= 1) return null;
  let tf = '';
  let op = 1;
  let blur = 0;
  let ls = spacing;
  if (mode === 'rise') tf = `translateY(${(1 - p) * 105}%)`;
  if (mode === 'drop') tf = `translateY(${-(1 - p) * 105}%)`;
  if (mode === 'slide') tf = `translateX(${(1 - p) * -40}%)`;
  if (mode === 'slam') {
    tf = `scale(${1 + (1 - p) * 0.9})`;
    op = clamp(p * 3);
    blur = (1 - p) * 14;
  }
  if (mode === 'track') {
    ls = spacing + (1 - p) * 0.6;
    op = p;
    blur = (1 - p) * 8;
  }
  if (mode === 'blur') {
    op = p;
    blur = (1 - p) * 22;
    tf = `scale(${1.08 - 0.08 * p})`;
  }
  if (q > 0) {
    if (outMode === 'up') tf += ` translateY(${-q * 110}%)`;
    if (outMode === 'down') tf += ` translateY(${q * 110}%)`;
    if (outMode === 'fade') op *= 1 - q;
    if (outMode === 'scatter') {
      op *= 1 - q;
      blur += q * 18;
      ls += q * 0.5;
    }
  }
  const clip = mode === 'rise' || mode === 'drop' || (q > 0 && (outMode === 'up' || outMode === 'down'));
  return (
    <div style={{overflow: clip ? 'hidden' : 'visible', lineHeight: 1.0, padding: clip ? '0.04em 0.02em 0.06em' : 0, ...style}}>
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: weight,
          fontSize: size,
          color,
          letterSpacing: `${ls}em`,
          transform: tf,
          opacity: op,
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
          whiteSpace: 'nowrap',
          textShadow: glow,
          willChange: 'transform',
        }}
      >
        {text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- small caps label (guide-style)
export const Label: React.FC<{t: number; at: number; out?: number; text: string; size?: number; color?: string; style?: React.CSSProperties}> = ({
  t,
  at,
  out = 1e9,
  text,
  size = 30,
  color = C.mute,
  style,
}) => {
  const n = text.length;
  const shown = Math.floor(clamp((t - at) / 0.4) * n);
  const op = 1 - prog(t, out, out + 0.3);
  if (t < at || op <= 0) return null;
  return (
    <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: size, letterSpacing: '0.28em', color, opacity: op, whiteSpace: 'nowrap', ...style}}>
      {text.slice(0, shown)}
      {shown < n && <span style={{color: C.coral}}>▍</span>}
    </div>
  );
};

// ---------------------------------------------------------------- seven-segment digit
const SEG: Record<string, string> = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd'};
export const Seg: React.FC<{ch: string; h: number; color: string; off?: string; x: number; y: number; glow?: number}> = ({ch, h, color, off = 'rgba(255,255,255,0.04)', x, y, glow = 1}) => {
  const w = h * 0.52;
  const th = h * 0.11;
  const g = th * 0.18;
  const segs: Record<string, [number, number, number, number]> = {
    a: [th / 2 + g, 0, w - th - 2 * g, th],
    g: [th / 2 + g, h / 2 - th / 2, w - th - 2 * g, th],
    d: [th / 2 + g, h - th, w - th - 2 * g, th],
    f: [0, th / 2 + g, th, h / 2 - th - g],
    b: [w - th, th / 2 + g, th, h / 2 - th - g],
    e: [0, h / 2 + g, th, h / 2 - th - g],
    c: [w - th, h / 2 + g, th, h / 2 - th - g],
  };
  const on = SEG[ch] ?? '';
  return (
    <g transform={`translate(${x},${y}) skewX(-6)`}>
      {Object.entries(segs).map(([k, [sx, sy, sw, sh]]) => (
        <rect key={k} x={sx} y={sy} width={sw} height={sh} rx={th / 2} fill={on.includes(k) ? color : off} style={on.includes(k) && glow ? {filter: `drop-shadow(0 0 ${h * 0.05}px ${color})`} : undefined} />
      ))}
    </g>
  );
};
export const Clock: React.FC<{text: string; h: number; color: string; x: number; y: number; colon?: number}> = ({text, h, color, x, y, colon = 1}) => {
  let cx = x;
  const out: React.ReactNode[] = [];
  for (const [i, ch] of [...text].entries()) {
    if (ch === ':') {
      out.push(
        <g key={i} opacity={colon}>
          <circle cx={cx + h * 0.12} cy={y + h * 0.3} r={h * 0.055} fill={color} />
          <circle cx={cx + h * 0.08} cy={y + h * 0.7} r={h * 0.055} fill={color} />
        </g>,
      );
      cx += h * 0.26;
    } else {
      out.push(<Seg key={i} ch={ch} h={h} color={color} x={cx} y={y} />);
      cx += h * 0.64;
    }
  }
  return <>{out}</>;
};
export const clockWidth = (text: string, h: number) => [...text].reduce((s, ch) => s + (ch === ':' ? h * 0.26 : h * 0.64), 0) - h * 0.12;

// ---------------------------------------------------------------- card in the guide's style
export const Card: React.FC<{x: number; y: number; w: number; h: number; text: string; sub?: string; tone?: 'crimson' | 'steel' | 'ghost'; size?: number; style?: React.CSSProperties}> = ({
  x,
  y,
  w,
  h,
  text,
  sub,
  tone = 'crimson',
  size = 30,
  style,
}) => {
  const bg = tone === 'crimson' ? C.crimson : tone === 'steel' ? '#1E2633' : 'rgba(23,21,22,0.6)';
  const bd = tone === 'crimson' ? C.edge : tone === 'steel' ? '#3E5070' : C.dim;
  const dot = tone === 'crimson' ? C.coral : '#6F8FC0';
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        background: bg,
        border: `2px solid ${bd}`,
        borderRadius: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '0 24px',
        boxSizing: 'border-box',
        boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
        ...style,
      }}
    >
      <div style={{width: h * 0.42, height: h * 0.42, borderRadius: '50%', background: dot, flexShrink: 0}} />
      <div style={{fontFamily: F.sans, lineHeight: 1.1, overflow: 'hidden'}}>
        <div style={{fontWeight: 600, fontSize: size, color: C.white, whiteSpace: 'nowrap'}}>{text}</div>
        {sub && <div style={{fontWeight: 400, fontSize: size * 0.68, color: 'rgba(245,241,236,0.66)', whiteSpace: 'nowrap', marginTop: 4}}>{sub}</div>}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- grain
export const Grain: React.FC<{t: number; opacity?: number}> = ({t, opacity = 0.16}) => {
  const k = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{mixBlendMode: 'soft-light', opacity, pointerEvents: 'none', overflow: 'hidden'}}>
      <Img src={staticFile(`grain/g${k % 8}.png`)} style={{position: 'absolute', left: -Math.floor(random(`mx${k}`) * 120), top: -Math.floor(random(`my${k}`) * 120), width: 1320, height: 2160}} />
    </AbsoluteFill>
  );
};

/** Cover-art sun: gradient disc with horizontal slices cut out of its lower half. */
export const Sun: React.FC<{cx: number; cy: number; r: number; id: string; slice?: number; glow?: number}> = ({cx, cy, r, id, slice = 1, glow = 1}) => {
  const bands = 7;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.amber} />
          <stop offset="40%" stopColor={C.orange} />
          <stop offset="75%" stopColor={C.pink} />
          <stop offset="100%" stopColor={C.magenta} />
        </linearGradient>
        <radialGradient id={`${id}h`}>
          <stop offset="0%" stopColor={C.pink} stopOpacity={0.55 * glow} />
          <stop offset="45%" stopColor={C.orange} stopOpacity={0.18 * glow} />
          <stop offset="100%" stopColor={C.orange} stopOpacity={0} />
        </radialGradient>
        <mask id={`${id}m`}>
          <rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill="#fff" />
          {new Array(bands).fill(0).map((_, i) => {
            const yy = cy + r * (0.12 + (i / bands) * 0.9);
            const hh = r * 0.025 * (1 + i * 0.55) * slice;
            return <rect key={i} x={cx - r} y={yy} width={2 * r} height={hh} fill="#000" />;
          })}
        </mask>
      </defs>
      <circle cx={cx} cy={cy} r={r * 2.6} fill={`url(#${id}h)`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
    </g>
  );
};
