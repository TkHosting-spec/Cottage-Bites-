import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile} from 'remotion';
import {C, H, W} from '../theme';
import {clamp} from './anim';

const kf = (f: number, frames: number[], values: number[]) =>
  interpolate(f, frames, values, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/**
 * Scene lighting: a charcoal ground lit by a single motivated key light whose
 * position, size and warmth evolve with the narrative (cold drift → warm clarity).
 */
export const Background: React.FC<{f: number}> = ({f}) => {
  const K = [0, 96, 240, 520, 600, 990, 1040, 1410, 1460, 1830, 1880, 2100];
  const kx = kf(f, K, [540, 540, 540, 540, 540, 540, 540, 540, 540, 540, 540, 540]);
  const ky = kf(f, K, [820, 820, 760, 760, 900, 900, 520, 560, 560, 600, 820, 820]);
  const size = kf(f, K, [46, 58, 60, 66, 80, 80, 70, 64, 70, 70, 56, 60]);
  const warm = kf(f, K, [0.55, 0.75, 0.25, 0.1, 0.15, 0.15, 1, 1, 0.9, 0.9, 0.7, 0.75]);
  const amt = kf(f, K, [0.2, 0.34, 0.24, 0.2, 0.16, 0.16, 0.42, 0.4, 0.36, 0.4, 0.3, 0.3]);
  // Light colour blends between cool neutral grey and the guide's gold.
  const r = Math.round(150 + (240 - 150) * warm);
  const g = Math.round(152 + (200 - 152) * warm);
  const b = Math.round(158 + (96 - 158) * warm);

  return (
    <AbsoluteFill style={{background: C.ink}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${size * 1.25}% ${size * 0.72}% at ${(kx / W) * 100}% ${(ky / H) * 100}%, rgba(${r},${g},${b},${amt}) 0%, rgba(${r},${g},${b},${amt * 0.35}) 38%, rgba(0,0,0,0) 72%)`,
        }}
      />
      {/* Floor falloff for depth */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Piecewise-linear velocity, integrated so particles never jump. */
const VEL_K = [0, 96, 240, 420, 600, 700, 990, 1100, 1410, 1460, 1660, 1830, 2100];
const VEL_V = [-1.4, -0.5, -0.8, -3.6, -1.2, -0.25, -0.25, 0.35, 0.3, -1.2, -5.5, -0.6, -0.3];
const offsetCache: number[] = [];
const offsetAt = (f: number) => {
  if (offsetCache.length === 0) {
    let acc = 0;
    for (let i = 0; i <= 2200; i++) {
      offsetCache.push(acc);
      acc += kf(i, VEL_K, VEL_V);
    }
  }
  const i = Math.max(0, Math.min(2200, Math.floor(f)));
  return offsetCache[i];
};

export const Dust: React.FC<{f: number}> = ({f}) => {
  const warm = kf(f, [0, 240, 300, 990, 1040, 2100], [1, 1, 0.2, 0.2, 1, 1]);
  const streak = kf(f, [0, 360, 420, 560, 600, 1460, 1560, 1660, 1760, 2100], [1, 1, 3, 3, 1, 1, 4, 6, 1, 1]);
  const off = offsetAt(f);
  const N = 64;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        <defs>
          <filter id="dustBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>
        {new Array(N).fill(0).map((_, i) => {
          const depth = 0.3 + random(`dz${i}`) * 0.9;
          const x0 = random(`dx${i}`) * W;
          const y0 = random(`dy${i}`) * (H + 200);
          const sway = Math.sin(f * 0.012 * (0.5 + random(`ds${i}`)) + i) * 18 * depth;
          const y = ((((y0 + off * depth) % (H + 200)) + H + 200) % (H + 200)) - 100;
          const x = x0 + sway;
          const s = (0.8 + random(`dr${i}`) * 2.2) * depth;
          const tw = 0.45 + 0.55 * Math.abs(Math.sin(f * 0.04 * (0.3 + random(`dt${i}`)) + i * 1.7));
          const gold = random(`dg${i}`) < 0.55 * warm + 0.15;
          const col = gold ? '#F2D98A' : '#BDBBB5';
          const len = s * streak * depth;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={s}
              ry={Math.max(s, len)}
              fill={col}
              opacity={clamp(0.14 + 0.34 * depth) * tw}
              filter={depth > 1.0 ? 'url(#dustBlur)' : undefined}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{f: number; amount?: number}> = ({f, amount = 0.075}) => {
  const i = Math.floor(f / 2) % 8;
  const ox = Math.floor(random(`gx${Math.floor(f / 2)}`) * 120);
  const oy = Math.floor(random(`gy${Math.floor(f / 2)}`) * 120);
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: amount * 2.2, pointerEvents: 'none', overflow: 'hidden'}}>
      <Img
        src={staticFile(`grain/g${i}.png`)}
        style={{position: 'absolute', left: -ox, top: -oy, width: W + 240, height: H + 240, imageRendering: 'auto'}}
      />
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.72}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 40%, rgba(0,0,0,${strength * 0.55}) 78%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);

/** Anamorphic flare — a horizontal light streak with a soft core. */
export const Flare: React.FC<{x: number; y: number; k: number; width?: number; color?: string}> = ({
  x,
  y,
  k,
  width = 900,
  color = '240,216,140',
}) => {
  if (k <= 0.001) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div
        style={{
          position: 'absolute',
          left: x - (width * (0.6 + 0.4 * k)) / 2,
          top: y - 2,
          width: width * (0.6 + 0.4 * k),
          height: 4,
          borderRadius: 4,
          background: `linear-gradient(90deg, rgba(${color},0) 0%, rgba(${color},${0.9 * k}) 50%, rgba(${color},0) 100%)`,
          filter: 'blur(1.5px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: x - 260,
          top: y - 260,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, rgba(${color},${0.55 * k}) 0%, rgba(${color},${0.14 * k}) 30%, rgba(${color},0) 65%)`,
        }}
      />
    </div>
  );
};
