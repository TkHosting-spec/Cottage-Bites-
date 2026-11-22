import React from 'react';
import {Easing, interpolate, random} from 'remotion';

export const C = {
  void: '#0A0A0B',
  ink: '#111112',
  charcoal: '#181818', // guide ground
  graphite: '#232325',
  card: '#2E2E31', // guide card grey
  steel: '#4A4A4E',
  mute: '#8A8A8F',
  ash: '#B5B2AB',
  bone: '#ECE9E2',
  goldHi: '#FBF1C2',
  gold: '#F0E080', // guide title gold
  goldMid: '#D9B657',
  goldDeep: '#A9832F',
};
export const GOLD = `linear-gradient(176deg, ${C.goldHi} 0%, ${C.gold} 38%, ${C.goldMid} 68%, ${C.goldDeep} 100%)`;
export const F = {serif: 'Prata, Georgia, serif', sans: 'Raleway, Helvetica, Arial, sans-serif'};
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  snap: Easing.bezier(0.3, 1.4, 0.45, 1),
};
export const SW = 1920;
export const SH = 1080;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = (x) => x) => ease(clamp((t - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[]) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export type ModProps = {lt: number; dur: number; p: any; seed?: number};

// ---------------------------------------------------------------- typography
export const Eyebrow: React.FC<{children: React.ReactNode; color?: string; o?: number; style?: React.CSSProperties}> = ({children, color = C.mute, o = 1, style}) => (
  <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 17, letterSpacing: '0.42em', color, opacity: o, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

/** Masked line reveal for serif display type. */
export const Reveal: React.FC<{t: number; at: number; children: React.ReactNode; size: number; color?: string; gold?: boolean; dur?: number; style?: React.CSSProperties; font?: string; weight?: number; tracking?: string; wrap?: boolean}> = ({
  t, at, children, size, color = C.bone, gold, dur = 1.1, style, font = F.serif, weight = 400, tracking = '0.02em', wrap = false,
}) => {
  const p = prog(t, at, at + dur, E.out);
  return (
    <div style={{overflow: 'hidden', padding: `${size * 0.1}px 0.1em ${size * 0.18}px`, margin: `${-size * 0.1}px 0 ${-size * 0.18}px`, ...style}}>
      <div
        style={{
          fontFamily: font,
          fontWeight: weight,
          fontSize: size,
          lineHeight: 1.08,
          letterSpacing: tracking,
          transform: `translateY(${(1 - p) * 105}%)`,
          opacity: clamp(p * 2),
          filter: p < 1 ? `blur(${(1 - p) * 5}px)` : undefined,
          whiteSpace: wrap ? 'normal' : 'nowrap',
          ...(gold ? {backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'} : {color}),
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Paragraph that fades in word by word (for findings and captions). */
export const Words: React.FC<{t: number; at: number; text: string; size?: number; color?: string; width?: number; rate?: number; lh?: number; font?: string; align?: 'left' | 'center'}> = ({
  t, at, text, size = 30, color = C.ash, width = 760, rate = 0.035, lh = 1.45, font = F.sans, align = 'left',
}) => {
  const words = text.split(' ');
  return (
    <div style={{width, fontFamily: font, fontWeight: 400, fontSize: size, lineHeight: lh, color, textAlign: align}}>
      {words.map((w, i) => {
        const p = prog(t, at + i * rate, at + i * rate + 0.6, E.out);
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.28em', opacity: p, transform: `translateY(${(1 - p) * 8}px)`, filter: p < 1 ? `blur(${(1 - p) * 3}px)` : undefined}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Hairline: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color?: string; w?: number; o?: number}> = ({x1, y1, x2, y2, p, color = C.goldMid, w = 1.5, o = 1}) =>
  p <= 0 ? null : <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={color} strokeWidth={w} opacity={o} />;

// ---------------------------------------------------------------- atmosphere
export const Ground: React.FC<{lt: number; kx?: number; ky?: number; warm?: number; amt?: number}> = ({lt, kx = 50, ky = 40, warm = 0.6, amt = 0.22}) => {
  const r = Math.round(lerp(150, 240, warm));
  const g = Math.round(lerp(152, 205, warm));
  const b = Math.round(lerp(158, 110, warm));
  const dx = Math.sin(lt * 0.11) * 3;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.ink}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 75% at ${kx + dx}% ${ky}%, rgba(${r},${g},${b},${amt}) 0%, rgba(${r},${g},${b},${amt * 0.3}) 40%, rgba(0,0,0,0) 75%)`}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.45))'}} />
    </div>
  );
};

/** Slow, ever-moving camera for every shot (documentary drift). */
export const Drift: React.FC<{lt: number; dur: number; from?: number; to?: number; x?: number; y?: number; children: React.ReactNode}> = ({lt, dur, from = 1.0, to = 1.045, x = 0, y = 0, children}) => {
  const p = clamp(lt / Math.max(1, dur));
  const s = lerp(from, to, E.inOutSoft(p));
  return (
    <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `translate(${x * p}px, ${y * p}px) scale(${s})`}}>
      {children}
    </div>
  );
};

export const Dust: React.FC<{lt: number; n?: number; seed?: string; gold?: number}> = ({lt, n = 40, seed = 'd', gold = 0.5}) => (
  <svg width={SW} height={SH} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    {new Array(n).fill(0).map((_, i) => {
      const depth = 0.3 + random(`${seed}z${i}`) * 0.9;
      const x = (random(`${seed}x${i}`) * SW + lt * (4 + 10 * depth) * (random(`${seed}v${i}`) - 0.3)) % SW;
      const y = (((random(`${seed}y${i}`) * SH - lt * (3 + 8 * depth)) % SH) + SH) % SH;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(lt * (0.4 + random(`${seed}t${i}`)) + i));
      return <circle key={i} cx={(x + SW) % SW} cy={y} r={(0.6 + random(`${seed}r${i}`) * 1.6) * depth} fill={random(`${seed}c${i}`) < gold ? '#F2D98A' : '#BDBBB5'} opacity={0.25 * depth * tw} />;
    })}
  </svg>
);

// ---------------------------------------------------------------- 3D-ish projection (orthographic, pitch/yaw) for architectural shots
export type Cam = {ox: number; oy: number; s: number; pitch: number; yaw: number};
export const P3 = (c: Cam, x: number, h: number, z: number) => {
  const yr = (c.yaw * Math.PI) / 180;
  const pr = (c.pitch * Math.PI) / 180;
  const x1 = x * Math.cos(yr) - z * Math.sin(yr);
  const z1 = x * Math.sin(yr) + z * Math.cos(yr);
  return {x: c.ox + x1 * c.s, y: c.oy + (z1 * Math.sin(pr) - h * Math.cos(pr)) * c.s, d: z1};
};

/** Box (prism) faces, drawn back-to-front for a camera looking down. */
export const Box: React.FC<{c: Cam; x: number; z: number; w: number; d: number; h0: number; h1: number; top?: string; side?: string; stroke?: string; o?: number; strokeO?: number}> = ({
  c, x, z, w, d, h0, h1, top = '#2A2A2D', side = '#1C1C1E', stroke = C.goldMid, o = 1, strokeO = 0.5,
}) => {
  const yr = (c.yaw * Math.PI) / 180;
  const faces: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const els: React.ReactNode[] = [];
  faces.forEach(([nx, nz], k) => {
    const facing = nx * Math.sin(yr) + nz * Math.cos(yr);
    if (facing <= 0.001) return;
    const a = nx !== 0 ? [x + (nx * w) / 2, z - d / 2] : [x - w / 2, z + (nz * d) / 2];
    const b = nx !== 0 ? [x + (nx * w) / 2, z + d / 2] : [x + w / 2, z + (nz * d) / 2];
    const q = [P3(c, a[0], h0, a[1]), P3(c, b[0], h0, b[1]), P3(c, b[0], h1, b[1]), P3(c, a[0], h1, a[1])];
    const shade = 0.55 + 0.45 * facing;
    els.push(<path key={k} d={`M${q[0].x},${q[0].y} L${q[1].x},${q[1].y} L${q[2].x},${q[2].y} L${q[3].x},${q[3].y} Z`} fill={side} fillOpacity={shade} stroke={stroke} strokeOpacity={strokeO * 0.7} strokeWidth={0.8} />);
  });
  const t = [P3(c, x - w / 2, h1, z - d / 2), P3(c, x + w / 2, h1, z - d / 2), P3(c, x + w / 2, h1, z + d / 2), P3(c, x - w / 2, h1, z + d / 2)];
  els.push(<path key="t" d={`M${t[0].x},${t[0].y} L${t[1].x},${t[1].y} L${t[2].x},${t[2].y} L${t[3].x},${t[3].y} Z`} fill={top} stroke={stroke} strokeOpacity={strokeO} strokeWidth={1} />);
  return <g opacity={o}>{els}</g>;
};
