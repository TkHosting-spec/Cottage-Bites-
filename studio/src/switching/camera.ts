import * as THREE from 'three';
import {E, clamp, lerp, noise, prog} from './theme';
import T from './timeline.json';

type V = [number, number, number];
export type Shot = {
  t0: number;
  t1: number;
  pos: V[]; // spline keys across the shot
  tgt: V[];
  fov: number;
  focus?: number; // world distance; default = distance to target
  aperture?: number;
  ease?: (x: number) => number;
  shake?: number;
  roll?: number;
};

const ORBIT = (cx: number, cz: number, r: number, a0: number, a1: number, y0: number, y1: number, n = 5): V[] =>
  new Array(n).fill(0).map((_, i) => {
    const k = i / (n - 1);
    const a = lerp(a0, a1, k);
    return [cx + Math.sin(a) * r, lerp(y0, y1, k), cz + Math.cos(a) * r];
  });

const S1 = T.s1;
const S2 = T.s2;
const S3 = T.s3;
const S4 = T.s4;
const S5 = T.s5;
const S6 = T.s6;
const PH: V = [0.44, 0.75, 0.12];
const SCR: V = [0, 1.1, -0.23];
const KBV: V = [-0.03, 0.765, 0.09];
const C = S2.cuts;

export const SHOTS: Shot[] = [
  // ---- Scene 1
  {t0: 0, t1: S1.over, pos: [[0.34, 0.88, -0.1], [0.16, 0.86, -0.12], [-0.06, 0.86, -0.12]], tgt: [[0.0, 0.775, 0.12], [-0.03, 0.775, 0.13], [-0.06, 0.78, 0.14]], fov: 30, aperture: 0.01, ease: (x) => x},
  {t0: S1.over, t1: S1.whip, pos: [[0.6, 1.55, 1.45], [0.42, 1.47, 1.18], [0.32, 1.42, 1.02]], tgt: [[0, 1.06, -0.2], [0, 1.08, -0.22], SCR], fov: 36, aperture: 0.004, ease: E.outSoft},
  {t0: S1.whip, t1: S1.card, pos: [[0.32, 1.42, 1.02], [0.62, 0.98, 0.5]], tgt: [SCR, PH], fov: 34, aperture: 0.006, ease: E.inOut},
  {t0: S1.card, t1: 9.0, pos: [[0.62, 0.98, 0.5], [0.7, 1.08, 0.66], [0.78, 1.2, 0.86]], tgt: [PH, [0.44, 0.95, 0.2], [0.44, 1.18, 0.36]], fov: 34, aperture: 0.005, ease: E.inOut},
  // ---- Scene 2
  {t0: S2.msg, t1: S2.check, pos: [[0.78, 1.05, 0.78], [0.5, 1.07, 0.8], [0.22, 1.08, 0.74]], tgt: [[0.44, 1.0, 0.26], [0.44, 1.0, 0.26], [0.44, 1.0, 0.26]], fov: 30, aperture: 0.006, ease: E.inOut},
  {t0: S2.check, t1: S2.more, pos: [[0.62, 0.94, 0.58], [0.08, 0.97, 0.66], [-0.5, 1.0, 0.52]], tgt: [[0.05, 1.1, -0.23], SCR, [-0.05, 1.1, -0.23]], fov: 38, aperture: 0.004, ease: E.inOut},
  {t0: S2.more, t1: C[0], pos: ORBIT(0, 0.25, 2.7, 0.5, -0.75, 2.0, 1.55), tgt: [[0, 1.0, 0.2], [0, 1.0, 0.2]], fov: 40, aperture: 0.0025, ease: E.inOut},
  // rapid cuts
  {t0: C[0], t1: C[1], pos: [[0.48, 1.02, 0.22], [0.46, 0.96, 0.18]], tgt: [PH, PH], fov: 34, aperture: 0.01},
  {t0: C[1], t1: C[2], pos: [[-0.9, 1.35, 1.2], [-0.82, 1.33, 1.1]], tgt: [[-0.75, 1.3, 0.55], [-0.75, 1.3, 0.55]], fov: 30, aperture: 0.006},
  {t0: C[2], t1: C[3], pos: [[0.22, 1.13, 0.2], [0.16, 1.12, 0.12]], tgt: [[0.08, 1.12, -0.23], [0.06, 1.12, -0.23]], fov: 30, aperture: 0.008},
  {t0: C[3], t1: C[4], pos: [[-0.2, 1.62, 0.55], [-0.24, 1.6, 0.48]], tgt: [[-0.55, 1.55, -0.55], [-0.55, 1.55, -0.55]], fov: 30, aperture: 0.007},
  {t0: C[4], t1: C[5], pos: [[1.3, 1.1, 0.9], [1.25, 1.15, 0.85]], tgt: [[0.85, 1.25, 0.25], [0.85, 1.25, 0.25]], fov: 32, aperture: 0.006},
  {t0: C[5], t1: C[6], pos: [[0.62, 0.79, 0.1], [0.6, 0.8, 0.16]], tgt: [PH, PH], fov: 30, aperture: 0.012},
  {t0: C[6], t1: C[7], pos: [[0.22, 0.9, -0.08], [0.16, 0.89, -0.1]], tgt: [[-0.02, 0.78, 0.14], [-0.02, 0.78, 0.14]], fov: 30, aperture: 0.012},
  {t0: C[7], t1: S3.crack, pos: [[0.2, 3.1, 0.9], [0.18, 2.8, 0.8]], tgt: [[0, 0.7, 0.15], [0, 0.7, 0.15]], fov: 40, aperture: 0.002},
  // ---- Scene 3
  {t0: S3.crack, t1: S3.split, pos: [[1.7, 2.0, -1.7], [1.4, 1.6, -1.45], [1.15, 1.3, -1.25]], tgt: [[0, 0.0, 0.35], [0, 0.05, 0.3], [0, 0.2, 0.25]], fov: 34, aperture: 0.004, ease: E.inOut},
  {t0: S3.split, t1: S3.fly, pos: [[1.7, 0.9, 2.1], [2.1, 1.7, 2.5], [2.5, 2.7, 2.8]], tgt: [[0, 0.6, 0], [0, 0.65, 0], [0, 0.7, 0]], fov: 38, aperture: 0.0025, ease: E.inOut},
  {t0: S3.fly, t1: S3.txt, pos: [[2.4, 2.0, 1.5], [1.9, 1.9, -0.9], [0.0, 2.05, -1.9], [-1.9, 1.95, -0.6], [-1.8, 1.95, 1.4]], tgt: [[0.3, 0.9, 0.2], [0.1, 0.8, -0.1], [-0.2, 0.9, 0.0], [-0.3, 0.9, 0.2], [-0.1, 1.0, 0.0]], fov: 42, aperture: 0.004, ease: (x) => x, roll: 0.12},
  {t0: S3.txt, t1: S4.reform, pos: [[0.1, 1.7, 3.3], [0.0, 1.6, 2.9], [-0.05, 1.55, 2.6]], tgt: [[0, 1.45, 0], [0, 1.45, 0], [0, 1.45, 0]], fov: 40, aperture: 0.002, ease: E.outSoft},
  // ---- Scene 4
  {t0: S4.reform, t1: S4.hands, pos: [[2.7, 2.1, 3.1], [2.45, 1.85, 2.7], [2.2, 1.7, 2.4]], tgt: [[0, 0.8, 0], [0, 0.8, 0], [0, 0.85, 0]], fov: 38, aperture: 0.002, ease: E.outSoft},
  {t0: S4.hands, t1: S4.txtA, pos: [[0.32, 1.18, 0.36], [0.22, 1.15, 0.26], [0.14, 1.12, 0.18]], tgt: [[0.04, 1.1, -0.23], [0.02, 1.1, -0.23], [0.0, 1.1, -0.23]], fov: 34, aperture: 0.008, ease: E.inOut, shake: 0.003},
  {t0: S4.txtA, t1: 44.6, pos: [[0.75, 1.55, 1.45], [0.5, 1.47, 1.2], [0.36, 1.43, 1.04], [0.3, 1.41, 0.96]], tgt: [[0.08, 1.08, -0.23], SCR, SCR, [-0.02, 1.1, -0.23]], fov: 36, aperture: 0.007, ease: E.inOut, shake: 0.002},
  {t0: 44.6, t1: 44.9, pos: [[0.22, 1.36, 0.94], [0.65, 0.98, 0.45]], tgt: [SCR, PH], fov: 34, aperture: 0.006, ease: E.inOut},
  {t0: 44.9, t1: S5.phone, pos: [[0.65, 0.98, 0.45], [0.36, 1.28, 0.85], [0.16, 1.3, 0.7]], tgt: [PH, [0.05, 1.1, -0.23], SCR], fov: 36, aperture: 0.007, ease: E.outSoft, shake: 0.0015},
  // ---- Scene 5
  {t0: S5.phone, t1: S5.windows, pos: [[0.78, 1.2, 0.68], [0.7, 1.22, 0.75]], tgt: [[0.42, 0.8, 0.08], [0.2, 0.9, -0.05]], fov: 32, aperture: 0.009, ease: E.inOut},
  {t0: S5.windows, t1: S5.chamber, pos: [[-1.3, 1.32, 1.05], [-1.15, 1.28, 0.85], [-1.0, 1.25, 0.6]], tgt: [[0, 1.08, -0.1], [0, 1.08, -0.15], [0, 1.08, -0.2]], fov: 38, aperture: 0.003, ease: E.inOut},
  {t0: S5.chamber, t1: S5.tower, pos: ORBIT(0, 0, 3.3, 0.95, 0.55, 1.75, 1.55), tgt: [[0, 0.9, 0], [0, 0.9, 0]], fov: 38, aperture: 0.002, ease: E.inOut},
  {t0: S5.tower, t1: 57.2, pos: [[0.05, 0.35, 1.55], [0.0, 0.65, 1.62], [-0.05, 1.05, 1.68]], tgt: [[-1.05, 0.2, 0.45], [-1.05, 0.5, 0.45], [-1.05, 0.95, 0.45]], fov: 40, aperture: 0.004, ease: E.inOut},
  {t0: 57.2, t1: S6.orbit, pos: [[-1.9, 2.5, 2.3], [-0.5, 2.25, 2.6], [0.9, 2.0, 2.5]], tgt: [[-0.9, 1.4, 0.45], [-0.2, 1.1, 0.1], [0, 1.0, 0]], fov: 36, aperture: 0.003, ease: E.inOut},
  // ---- Scene 6
  {t0: S6.orbit, t1: 64.9, pos: ORBIT(0, 0, 4.0, 2.3, 1.25, 1.3, 1.65, 6), tgt: [[0, 0.95, 0], [0, 1.0, 0]], fov: 36, aperture: 0.0018, ease: E.inOut},
  {t0: 64.9, t1: 70, pos: [[2.5, 2.3, 2.6], [1.6, 3.6, 1.8], [0.4, 5.2, 0.8], [0.02, 6.2, 0.35]], tgt: [[0, 0.8, 0], [0, 0.7, 0], [0, 0.6, 0], [0, 0.6, 0]], fov: 38, aperture: 0.0015, ease: E.inOut},
];

const spline = (keys: V[], k: number) => {
  if (keys.length === 1) return new THREE.Vector3(...keys[0]);
  const curve = new THREE.CatmullRomCurve3(keys.map((v) => new THREE.Vector3(...v)), false, 'centripetal');
  return curve.getPoint(clamp(k));
};

export const cameraAt = (t: number) => {
  const s = SHOTS.find((x) => t >= x.t0 && t < x.t1) ?? SHOTS[SHOTS.length - 1];
  const k = (s.ease ?? E.inOut)(prog(t, s.t0, s.t1));
  const pos = spline(s.pos, k);
  const tgt = spline(s.tgt, k);
  if (s.shake) {
    pos.x += noise(t * 7, 1) * s.shake;
    pos.y += noise(t * 7, 2) * s.shake;
    tgt.x += noise(t * 5, 3) * s.shake * 0.6;
  }
  // gentle handheld breathing on every shot
  pos.x += noise(t * 0.6, 7) * 0.004;
  pos.y += noise(t * 0.5, 8) * 0.003;
  return {pos, tgt, fov: s.fov, aperture: s.aperture ?? 0.003, focus: s.focus ?? pos.distanceTo(tgt), roll: (s.roll ?? 0) * Math.sin(k * Math.PI * 2), shot: s};
};
