import React from 'react';
import {AbsoluteFill, Img, random, staticFile} from 'remotion';
import {C, H, W} from './theme';
import {clamp, kf} from './world';

/** The guide's ground: ink-navy with an indigo corner and a diagonal teal sheen. */
export const Ground: React.FC<{t: number}> = ({t}) => {
  const sheen = 38 + Math.sin(t * 0.09) * 6;
  const lift = kf(t, [0, 1, 4, 9, 21, 35, 48, 50, 56, 61, 66, 70], [0.55, 0.75, 0.7, 0.75, 0.85, 0.7, 0.6, 1.0, 1.0, 0.9, 0.85, 0.85]);
  return (
    <AbsoluteFill style={{background: `linear-gradient(162deg, ${C.ink} 0%, #010817 40%, #00142F 78%, ${C.navy2} 100%)`}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 45% at 92% 2%, rgba(30,42,150,${0.42 * lift}) 0%, rgba(11,18,80,${0.2 * lift}) 45%, rgba(0,0,0,0) 75%)`}} />
      <AbsoluteFill
        style={{
          background: `linear-gradient(124deg, rgba(0,0,0,0) ${sheen - 14}%, rgba(18,120,118,${0.13 * lift}) ${sheen}%, rgba(20,90,130,${0.06 * lift}) ${sheen + 9}%, rgba(0,0,0,0) ${sheen + 22}%)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Aurora — the guide's luminous sky — blooms behind the reveal. */
export const Aurora: React.FC<{t: number; k: number}> = ({t, k}) => {
  if (k <= 0.001) return null;
  const blobs = [
    {x: 30, y: 22, w: 80, h: 30, c: '20,250,180', a: 0.26, sp: 0.11},
    {x: 68, y: 16, w: 70, h: 26, c: '40,220,210', a: 0.22, sp: 0.08},
    {x: 52, y: 30, w: 90, h: 22, c: '58,160,230', a: 0.18, sp: 0.06},
    {x: 80, y: 8, w: 60, h: 24, c: '90,70,210', a: 0.16, sp: 0.07},
  ];
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: k}}>
      {blobs.map((b, i) => {
        const dx = Math.sin(t * b.sp + i * 2) * 6;
        const dy = Math.cos(t * b.sp * 0.8 + i) * 3;
        return (
          <AbsoluteFill
            key={i}
            style={{
              background: `radial-gradient(ellipse ${b.w}% ${b.h}% at ${b.x + dx}% ${b.y + dy}%, rgba(${b.c},${b.a}) 0%, rgba(${b.c},${b.a * 0.4}) 40%, rgba(0,0,0,0) 72%)`,
              transform: `skewY(${-8 + i * 4}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Floating motes. Positions are analytic in time → smooth at any frame rate. */
export const Motes: React.FC<{t: number; up: number}> = ({t, up}) => {
  const N = 46;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        {new Array(N).fill(0).map((_, i) => {
          const depth = 0.35 + random(`md${i}`) * 0.9;
          const x0 = random(`mx${i}`) * W;
          const y0 = random(`my${i}`) * (H + 200);
          const speed = (8 + random(`ms${i}`) * 14) * depth * up;
          const y = ((((y0 - t * speed) % (H + 200)) + H + 200) % (H + 200)) - 100;
          const x = x0 + Math.sin(t * 0.3 * (0.4 + random(`mw${i}`)) + i) * 22 * depth;
          const r = (0.7 + random(`mr${i}`) * 1.8) * depth;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.6 + random(`mt${i}`)) + i));
          const col = random(`mc${i}`) < 0.6 ? C.mintSoft : '#BFD6E8';
          return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={clamp(0.1 + 0.3 * depth) * tw} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{t: number; amount?: number}> = ({t, amount = 0.06}) => {
  const k = Math.floor(t * 24);
  const ox = Math.floor(random(`cgx${k}`) * 120);
  const oy = Math.floor(random(`cgy${k}`) * 120);
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: amount * 2.2, pointerEvents: 'none', overflow: 'hidden'}}>
      <Img src={staticFile(`grain/g${k % 8}.png`)} style={{position: 'absolute', left: -ox, top: -oy, width: W + 240, height: H + 240}} />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 64% at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,2,10,0.42) 80%, rgba(0,2,10,0.75) 100%)'}} />
);

export const Glow: React.FC<{x: number; y: number; r: number; k: number; color?: string}> = ({x, y, r, k, color = '20,250,180'}) =>
  k <= 0.001 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x - r,
        top: y - r,
        width: r * 2,
        height: r * 2,
        borderRadius: '50%',
        background: `radial-gradient(circle, rgba(${color},${0.55 * k}) 0%, rgba(${color},${0.16 * k}) 32%, rgba(${color},0) 68%)`,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
