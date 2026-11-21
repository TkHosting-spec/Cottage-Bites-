import {Easing} from 'remotion';

export const W = 1080;
export const H = 1920;

// Palette sampled from the Millionaire Mindset guide (#181818 ground, #F0E080 title gold,
// #333 card grey) and extended into a restrained cinematic range.
export const C = {
  void: '#0B0B0C',
  ink: '#141415',
  charcoal: '#1B1B1D', // guide background
  graphite: '#252527',
  card: '#333336', // guide card grey
  steel: '#4A4A4E',
  mute: '#7A7A7F',
  ash: '#A9A7A1',
  bone: '#ECE9E2',
  goldHi: '#FBF1C2',
  gold: '#F0E080', // guide title gold
  goldMid: '#D9B657',
  goldDeep: '#A9832F',
  goldShadow: '#5E4716',
};

export const goldGradient = `linear-gradient(176deg, ${C.goldHi} 0%, ${C.gold} 38%, ${C.goldMid} 68%, ${C.goldDeep} 100%)`;

export const F = {
  serif: 'Prata, Georgia, serif',
  sans: 'Raleway, Helvetica, Arial, sans-serif',
};

// Animation curves — tuned, not defaults.
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-like settle
  outSoft: Easing.bezier(0.22, 0.61, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1), // cinematic move
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inSoft: Easing.bezier(0.5, 0, 0.75, 0),
  snap: Easing.bezier(0.3, 1.45, 0.45, 1), // tiny overshoot for locks
  linear: (t: number) => t,
};
