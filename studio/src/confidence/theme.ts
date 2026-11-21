import {Easing} from 'remotion';

// Sampled from the Confidence Accelerator guide.
export const C = {
  white: '#FCFCFC',
  ice: '#F4F8FC',
  navy: '#081850', // headings
  navyDeep: '#183060',
  ink: '#182028', // body text
  pale: '#C8E0F8', // cards / chevrons
  pale2: '#B0D8F8',
  blue: '#0868C8', // electric accent
  blueDeep: '#004888',
  sky: '#80C0F8',
  slate: '#608098',
  mist: '#B0C8E0',
  // warm sunrise from the guide's cover illustration
  peach: '#F8C79A',
  sunrise: '#F29A5E',
  dusk: '#C98BA0',
};
export const F = {sans: '"Plus Jakarta Sans", Helvetica, Arial, sans-serif'};
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  outSoft: Easing.bezier(0.22, 0.61, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  inOutSoft: Easing.bezier(0.45, 0, 0.25, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  inSoft: Easing.bezier(0.5, 0, 0.75, 0),
  snap: Easing.bezier(0.3, 1.45, 0.45, 1),
  step: Easing.bezier(0.55, 0, 0.2, 1),
};
export const W = 1080;
export const H = 1920;
