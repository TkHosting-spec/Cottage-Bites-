import {Easing} from 'remotion';

// Sampled from the Daily Habits & Routines guide.
export const C = {
  ink: '#02040D', // deepest ground (#000010 in the guide)
  navy: '#001838',
  navy2: '#002040',
  indigo: '#0B1250', // top-right gradient corner
  teal: '#0A3F45', // diagonal sheen
  emerald: '#0E5A3A', // exercise callout boxes
  mint: '#14FAB4',
  mintSoft: '#6EE6C8',
  aqua: '#28DCD2',
  aquaDeep: '#00AAA0',
  sky: '#3AA0E6',
  sun: '#FAD25A',
  coral: '#FAA078',
  white: '#F2F6F8',
  mute: '#8C9BB0',
  dim: '#4A5A72',
};

export const F = {
  sans: 'Barlow, Helvetica, Arial, sans-serif',
};

export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outSoft: Easing.bezier(0.22, 0.61, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inSoft: Easing.bezier(0.5, 0, 0.75, 0),
  snap: Easing.bezier(0.3, 1.45, 0.45, 1),
};

export const W = 1080;
export const H = 1920;
