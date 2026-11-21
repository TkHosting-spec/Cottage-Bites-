import {interpolate} from 'remotion';
import {E} from '../theme';

export type Ease = (t: number) => number;

/** Clamped tween between two frames. */
export const tw = (f: number, a: number, b: number, from = 0, to = 1, ease: Ease = E.out) =>
  interpolate(f, [a, b], [from, to], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** 0→1 progress, clamped. */
export const prog = (f: number, a: number, b: number, ease: Ease = E.linear) => tw(f, a, b, 0, 1, ease);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Rises 0→1 between a and b, holds, falls 1→0 between c and d. */
export const envelope = (f: number, a: number, b: number, c: number, d: number, ein: Ease = E.out, eout: Ease = E.inSoft) =>
  f < c ? tw(f, a, b, 0, 1, ein) : tw(f, c, d, 1, 0, eout);

/** Camera transform: places world point (x,y) at screen centre with zoom s and roll r (deg). */
export const camera = (x: number, y: number, s: number, r = 0, cx = 540, cy = 960) =>
  `translate(${cx}px, ${cy}px) rotate(${r}deg) scale(${s}) translate(${-x}px, ${-y}px)`;

export const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return {x: cx + r * Math.cos(a), y: cy + r * Math.sin(a)};
};

/** SVG path for an annular sector (ring segment). Angles in degrees, 0 = 12 o'clock, clockwise. */
export const arcPath = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => {
  const large = a1 - a0 > 180 ? 1 : 0;
  const p0 = polar(cx, cy, r1, a0);
  const p1 = polar(cx, cy, r1, a1);
  const p2 = polar(cx, cy, r0, a1);
  const p3 = polar(cx, cy, r0, a0);
  return `M${p0.x},${p0.y} A${r1},${r1} 0 ${large} 1 ${p1.x},${p1.y} L${p2.x},${p2.y} A${r0},${r0} 0 ${large} 0 ${p3.x},${p3.y} Z`;
};
