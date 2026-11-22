import {Easing, interpolate} from 'remotion';

// Sampled from the Morning Mastery guide (pages 1, 3, 4, 10).
export const C = {
  char: '#171516', // page ground
  char2: '#211E1F',
  crimson: '#790709', // card fill
  crimson2: '#9A1416',
  edge: '#C0302B', // card border
  coral: '#F05A5A', // icon discs
  orange: '#FC9539', // sun / window light
  amber: '#FFC46B',
  pink: '#FD2759', // cover sun
  magenta: '#FD0482',
  navy: '#01031C', // cover sky
  blue: '#063F84',
  steel: '#3A4A63', // phone / screen light
  white: '#F5F1EC',
  mute: '#9C9592',
  dim: '#5A5455',
};
export const SUN = `linear-gradient(180deg, ${C.amber} 0%, ${C.orange} 38%, ${C.pink} 72%, ${C.magenta} 100%)`;
export const F = {sans: 'Barlow, Helvetica, Arial, sans-serif'};
export const W = 1080;
export const H = 1920;

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outSoft: Easing.bezier(0.22, 0.61, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  snap: Easing.bezier(0.3, 1.45, 0.45, 1),
  expo: Easing.bezier(0.87, 0, 0.13, 1),
};
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = (x) => x) => ease(clamp((t - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[], ease?: (x: number) => number) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
/** window: 0 outside [a,b], fades in over fi and out over fo */
export const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.25) => Math.min(prog(t, a, a + fi), 1 - prog(t, b - fo, b));
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** smooth value noise in [-1,1] */
export const noise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
};
export const shake = (t: number, amp: number, seed = 0, freq = 9) => ({x: noise(t * freq, seed) * amp, y: noise(t * freq, seed + 11) * amp});
