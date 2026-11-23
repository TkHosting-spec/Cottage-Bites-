import React from 'react';
import {Easing, interpolate} from 'remotion';

/**
 * WIN THE FIRST HOUR — Morning Mastery guide palette (sampled from the PDF):
 * charcoal #171516 page ground, crimson #790709 cards, #C0302B card edge, coral #F05A5A / #F65F62 icon discs,
 * orange #FC9539, amber #FDCE5C / #FFC46B window light, cover sky navy #01031C → pink #FD2759 → magenta #FD0482.
 */
export const C = {
  char: '#171516', char2: '#211E1F', char3: '#2B2627',
  crimson: '#790709', crimson2: '#9A1416', edge: '#C0302B', coral: '#F65F62', coral2: '#FA613F',
  orange: '#FC9539', amber: '#FDCE5C', gold: '#FCB237', pink: '#FD2759', magenta: '#FD0482',
  navy: '#01031C', navy2: '#02021E', blue: '#063F84', plum: '#3A0E3E',
  steel: '#5C7FB8', ice: '#A9C4F5', cold: '#0B1424',
  white: '#F5F1EC', paper: '#F3E7DA', mute: '#9C9592', dim: '#5A5455',
  sil: '#0C0909',
};
export const W = 1080;
export const H = 1920;
export const FONT = 'Barlow, Helvetica, Arial, sans-serif';
export const SUN_CSS = `linear-gradient(100deg, ${C.amber} 0%, ${C.orange} 45%, ${C.pink} 100%)`;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const out = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const snap = Easing.bezier(0.3, 1.45, 0.5, 1);
export const lin = (x: number) => x;
export const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const range = (n: number) => Array.from({length: n}, (_, i) => i);

/** vertical linear gradient */
export const LG: React.FC<{id: string; stops: [number, string, number?][]; x2?: number; y2?: number; x1?: number; y1?: number}> = ({id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1}) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}
  </linearGradient>
);
export const RG: React.FC<{id: string; stops: [number, string, number?][]}> = ({id, stops}) => (
  <radialGradient id={id}>
    {stops.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)}
  </radialGradient>
);
export const Glow: React.FC<{x: number; y: number; r: number; c: string; o?: number; id: string; ry?: number}> = ({x, y, r, c, o = 1, id, ry}) => (
  <>
    <defs><RG id={id} stops={[[0, c, 0.9], [0.35, c, 0.35], [1, c, 0]]} /></defs>
    <ellipse cx={x} cy={y} rx={r} ry={ry ?? r} fill={`url(#${id})`} opacity={o} />
  </>
);

/** SVG text (reliable in video encodes), optional gradient fill */
export const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; children: React.ReactNode; it?: boolean}> = ({x, y, s, w = 700, c = C.white, a = 'middle', ls = 0, o = 1, children, it}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o} fontStyle={it ? 'italic' : undefined}>{children}</text>
);

// ------------------------------------------------------------------ the person (side silhouette, articulated)
export type Pose = {sp: number; t1: number; k1: number; t2: number; k2: number; a1: number; e1: number; a2: number; e2: number; hd?: number};
const D = Math.PI / 180;
const step = (x: number, y: number, ang: number, len: number): [number, number] => [x + Math.sin(ang * D) * len, y + Math.cos(ang * D) * len];
export const POSE = {
  stand: {sp: 0, t1: 3, k1: 0, t2: -3, k2: 0, a1: 6, e1: 6, a2: -5, e2: 8} as Pose,
  sit: {sp: -6, t1: 86, k1: 86, t2: 80, k2: 82, a1: 30, e1: 60, a2: 24, e2: 64} as Pose,
  reach: {sp: 8, t1: 3, k1: 0, t2: -3, k2: 0, a1: 80, e1: 6, a2: -5, e2: 8} as Pose,
  crouch: {sp: 58, t1: 95, k1: 150, t2: 75, k2: 120, a1: 35, e1: 10, a2: 25, e2: 20, hd: 20} as Pose,
  power: {sp: -4, t1: 9, k1: 0, t2: -9, k2: 0, a1: 150, e1: 18, a2: -150, e2: -18, hd: -10} as Pose,
};
export const walk = (ph: number, amp = 1): Pose => ({
  sp: 3, t1: 24 * amp * Math.sin(ph), k1: 8 + 22 * Math.max(0, -Math.cos(ph)) * amp, t2: -24 * amp * Math.sin(ph), k2: 8 + 22 * Math.max(0, Math.cos(ph)) * amp,
  a1: -20 * amp * Math.sin(ph), e1: 14, a2: 20 * amp * Math.sin(ph), e2: 14,
});
export const run = (ph: number): Pose => ({
  sp: 14, t1: 12 + 42 * Math.sin(ph), k1: 25 + 70 * (0.5 + 0.5 * Math.cos(ph)), t2: 12 - 42 * Math.sin(ph), k2: 25 + 70 * (0.5 - 0.5 * Math.cos(ph)),
  a1: -50 * Math.sin(ph), e1: 85, a2: 50 * Math.sin(ph), e2: 85, hd: -6,
});

/** articulated side-view silhouette; (x,y) = hip, facing +x when f = 1. Standing height ≈ 180 × s */
export const Person: React.FC<{x: number; y: number; s?: number; f?: number; pose: Pose; fill?: string; rim?: string; rot?: number; o?: number}> = ({x, y, s = 1, f = 1, pose, fill = C.sil, rim, rot = 0, o = 1}) => {
  const {sp, t1, k1, t2, k2, a1, e1, a2, e2, hd = 0} = pose;
  const neck: [number, number] = [Math.sin(sp * D) * 64, -Math.cos(sp * D) * 64];
  const head: [number, number] = [neck[0] + Math.sin((sp + hd) * D) * 20, neck[1] - Math.cos((sp + hd) * D) * 20];
  const sh: [number, number] = [neck[0] - Math.sin(sp * D) * 6, neck[1] + Math.cos(sp * D) * 6];
  const leg = (th: number, kn: number) => {
    const kx = step(0, 0, th, 45);
    const fx = step(kx[0], kx[1], th - kn, 43);
    const toe = step(fx[0], fx[1], th - kn + 90, 15);
    return `M0 0 L${kx[0]} ${kx[1]} L${fx[0]} ${fx[1]} L${toe[0]} ${toe[1]}`;
  };
  const arm = (a: number, e: number) => {
    const el = step(sh[0], sh[1], a, 31);
    const hd_ = step(el[0], el[1], a + e, 29);
    return `M${sh[0]} ${sh[1]} L${el[0]} ${el[1]} L${hd_[0]} ${hd_[1]}`;
  };
  const body = (c: string, dx = 0) => (
    <g transform={`translate(${dx} 0)`}>
      <path d={leg(t2, k2)} stroke={c} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={arm(a2, e2)} stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M0 0 L${neck[0]} ${neck[1]}`} stroke={c} strokeWidth={27} strokeLinecap="round" />
      <path d={`M${neck[0]} ${neck[1]} L${head[0]} ${head[1]}`} stroke={c} strokeWidth={10} strokeLinecap="round" />
      <circle cx={head[0]} cy={head[1]} r={13.5} fill={c} />
      <path d={leg(t1, k1)} stroke={c} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={arm(a1, e1)} stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * f} ${s})`} opacity={o}>
      {rim && <g opacity={0.9}>{body(rim, -2.2)}</g>}
      {body(fill)}
    </g>
  );
};

/** back / front view silhouette: arms angle (deg from down, outward), legs spread; (x,y) = feet centre */
export const Front: React.FC<{x: number; y: number; s?: number; arms?: number; fill?: string; rim?: string; legs?: number; sitX?: boolean}> = ({x, y, s = 1, arms = 8, fill = C.sil, rim, legs = 7, sitX}) => {
  const fig = (c: string, dx: number) => {
    const shY = -150;
    const armL = step(-20, shY, -arms, 58);
    const armR = step(20, shY, arms, 58);
    const armLe = step(-20, shY, -arms * 0.55, 32);
    const armRe = step(20, shY, arms * 0.55, 32);
    return (
      <g transform={`translate(${dx} 0)`}>
        {sitX ? (
          <path d="M-62 -6 Q-40 -34 0 -30 Q40 -34 62 -6 Q40 6 0 2 Q-40 6 -62 -6Z" fill={c} />
        ) : (
          <>
            <path d={`M-8 -86 L${-legs - 6} -2`} stroke={c} strokeWidth={15} strokeLinecap="round" />
            <path d={`M8 -86 L${legs + 6} -2`} stroke={c} strokeWidth={15} strokeLinecap="round" />
          </>
        )}
        <path d={`M-21 ${shY} Q-25 ${shY + 40} -15 ${sitX ? -28 : -84} L15 ${sitX ? -28 : -84} Q25 ${shY + 40} 21 ${shY} Q0 ${shY - 8} -21 ${shY}Z`} fill={c} />
        <path d={`M-20 ${shY + 2} L${armLe[0]} ${armLe[1]} L${armL[0]} ${armL[1]}`} stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={`M20 ${shY + 2} L${armRe[0]} ${armRe[1]} L${armR[0]} ${armR[1]}`} stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <rect x={-5} y={shY - 18} width={10} height={20} fill={c} />
        <ellipse cx={0} cy={shY - 32} rx={13} ry={15.5} fill={c} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {rim && <g opacity={0.85}>{fig(rim, -2)}{fig(rim, 2)}</g>}
      {fig(fill, 0)}
    </g>
  );
};

/** large side-profile head (faces right), coordinates ~0..360 wide, 0..640 tall */
export const PROFILE = 'M110 0 C210 -8 292 44 306 132 C311 168 309 190 320 214 L352 268 C358 279 351 285 339 287 L328 289 C330 300 326 307 332 315 C336 322 329 328 324 332 C328 343 326 352 318 360 C309 371 292 372 282 381 C274 400 278 430 272 470 L294 640 L-140 640 L-140 0 Z';

/** distant skyline built from deterministic rectangles */
export const Skyline: React.FC<{seed: number; y: number; h0: number; h1: number; w0: number; w1: number; fill: string; dx?: number; win?: string; winK?: number; span?: number}> = ({seed, y, h0, h1, w0, w1, fill, dx = 0, win, winK = 0, span = W + 400}) => {
  const out_: React.ReactNode[] = [];
  let x = -200;
  let i = 0;
  while (x < span) {
    const w = lerp(w0, w1, hash(seed + i * 1.7));
    const h = lerp(h0, h1, hash(seed + i * 3.1 + 0.4));
    out_.push(<rect key={'b' + i} x={x + dx} y={y - h} width={w + 1} height={h + 400} fill={fill} />);
    if (hash(seed + i * 5.3) > 0.7) out_.push(<rect key={'s' + i} x={x + dx + w * 0.45} y={y - h - 30} width={3} height={30} fill={fill} />);
    if (win) {
      for (let r = 0; r < Math.floor(h / 34); r++)
        for (let c = 0; c < Math.floor(w / 22); c++) {
          const on = hash(seed * 7 + i * 31 + r * 13 + c * 3) < winK;
          if (on) out_.push(<rect key={`w${i}-${r}-${c}`} x={x + dx + 7 + c * 22} y={y - h + 14 + r * 34} width={9} height={14} fill={win} opacity={0.75} />);
        }
    }
    x += w + 4;
    i++;
  }
  return <g>{out_}</g>;
};

export const Stamp: React.FC<{u: number; text: string; y?: number; c?: string}> = ({u, text, y = 300, c = C.amber}) => {
  const k = p(u, 0.05, 0.3);
  return (
    <g opacity={k} transform={`translate(0 ${(1 - k) * 12})`}>
      <rect x={540 - text.length * 11 - 30} y={y - 40} width={text.length * 22 + 60} height={58} rx={29} fill="rgba(12,9,9,0.55)" stroke={c} strokeOpacity={0.6} strokeWidth={2} />
      <Tx x={540} y={y - 1} s={28} w={700} c={c} ls={4}>{text}</Tx>
    </g>
  );
};

export const Check: React.FC<{x: number; y: number; s?: number; k: number; c?: string; w?: number}> = ({x, y, s = 1, k, c = C.amber, w = 7}) => (
  <path d={`M${x - 16 * s} ${y} L${x - 4 * s} ${y + 12 * s} L${x + 18 * s} ${y - 14 * s}`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60 * s} strokeDashoffset={60 * s * (1 - clamp(k))} />
);
