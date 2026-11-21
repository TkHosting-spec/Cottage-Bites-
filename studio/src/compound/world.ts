import {interpolate} from 'remotion';
import {E} from './theme';
import T from './timeline.json';

// ---------------------------------------------------------------- time helpers (seconds)
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = (x) => x) => ease(clamp((t - a) / (b - a)));
export const tw = (t: number, a: number, b: number, from: number, to: number, ease: (x: number) => number = E.out) =>
  lerp(from, to, prog(t, a, b, ease));

// ---------------------------------------------------------------- camera
export type Cam = {ox: number; oy: number; s: number; pitch: number; yaw: number};
const K: (Cam & {t: number})[] = [
  {t: 0, ox: 540, oy: 1150, s: 1.0, pitch: 8, yaw: 0},
  {t: 8.2, ox: 540, oy: 1150, s: 1.06, pitch: 8, yaw: 0},
  {t: 10.0, ox: 540, oy: 880, s: 1.0, pitch: 90, yaw: 0},
  {t: 15.0, ox: 540, oy: 880, s: 1.02, pitch: 90, yaw: 0},
  {t: 16.8, ox: 540, oy: 860, s: 0.3, pitch: 90, yaw: 0},
  {t: 20.3, ox: 540, oy: 860, s: 0.29, pitch: 90, yaw: 0},
  {t: 22.6, ox: 540, oy: 1180, s: 0.66, pitch: 34, yaw: 45},
  {t: 33.8, ox: 540, oy: 1330, s: 0.44, pitch: 30, yaw: 78},
  {t: 36.4, ox: 540, oy: 760, s: 0.95, pitch: 4, yaw: 90},
  {t: 48.0, ox: 540, oy: 760, s: 1.0, pitch: 5, yaw: 90},
  {t: 50.0, ox: 540, oy: 770, s: 0.99, pitch: 5, yaw: 90},
  {t: 56.4, ox: 540, oy: 1300, s: 0.6, pitch: 5, yaw: 90},
  {t: 61.0, ox: 540, oy: 1330, s: 0.58, pitch: 6, yaw: 90},
  {t: 63.6, ox: 540, oy: 760, s: 0.86, pitch: 90, yaw: 96},
  {t: 70.0, ox: 540, oy: 760, s: 0.9, pitch: 90, yaw: 112},
];

export const camAt = (t: number): Cam => {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i];
  const b = K[i + 1];
  const p = E.inOut(clamp((t - a.t) / (b.t - a.t)));
  // a slow, never-still drift so every frame is genuinely unique
  const drift = 1 + 0.004 * Math.sin(t * 0.37);
  return {
    ox: lerp(a.ox, b.ox, p) + Math.sin(t * 0.21) * 1.5,
    oy: lerp(a.oy, b.oy, p) + Math.cos(t * 0.17) * 1.5,
    s: lerp(a.s, b.s, p) * drift,
    pitch: lerp(a.pitch, b.pitch, p),
    yaw: lerp(a.yaw, b.yaw, p) + Math.sin(t * 0.13) * 0.8,
  };
};

export type V3 = [number, number, number]; // x, h (up), z (towards viewer)

export const project = (cam: Cam, p: V3) => {
  const yr = (cam.yaw * Math.PI) / 180;
  const pr = (cam.pitch * Math.PI) / 180;
  const x1 = p[0] * Math.cos(yr) - p[2] * Math.sin(yr);
  const z1 = p[0] * Math.sin(yr) + p[2] * Math.cos(yr);
  return {
    x: cam.ox + x1 * cam.s,
    y: cam.oy + (z1 * Math.sin(pr) - p[1] * Math.cos(pr)) * cam.s,
    depth: z1, // + = nearer the viewer
  };
};

/** A horizontal circle (in the ground plane, at height h) projects to an ellipse. */
export const ringEllipse = (cam: Cam, r: number, h = 0, cx = 0, cz = 0) => {
  const c = project(cam, [cx, h, cz]);
  return {cx: c.x, cy: c.y, rx: r * cam.s, ry: Math.max(0.01, r * cam.s * Math.abs(Math.sin((cam.pitch * Math.PI) / 180)))};
};

// ---------------------------------------------------------------- deterministic RNG
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------------------------------------------------------------- growth rings (scene 2)
export const RING_R = (k: number) => 18 + 13 * (k - 1); // k = 1..24
export const pulseTime = (k: number) => T.s2.pulseStart + T.s2.beat * (k - 2); // k >= 2

// ---------------------------------------------------------------- layers (scene 3)
export const LAYERS = (() => {
  const out: {i: number; h0: number; h1: number; a: number; t: number}[] = [];
  let h = 0;
  const n = T.s3.layers;
  for (let i = 0; i < n; i++) {
    const dh = 13 * Math.pow(1.0193, i); // thickness compounds: 1.0193^52 ≈ 2.7
    const a = 350 * Math.pow(1.006, i);
    const t = T.s3.layerStart + (T.s3.layerEnd - T.s3.layerStart) * Math.pow(i / (n - 1), 0.78);
    out.push({i, h0: h, h1: h + dh, a, t});
    h += dh;
  }
  return out;
})();
export const STACK_H = LAYERS[LAYERS.length - 1].h1;
export const stackSink = (t: number) => -STACK_H * prog(t, T.s3.sink[0], T.s3.sink[1], E.inOut);

// ---------------------------------------------------------------- branching growth (roots + tree)
export type Seg = {a: V3; b: V3; depth: number; t0: number; t1: number; d0: number; d1: number; tip: boolean; w: number; leafT?: number; leafC?: number};

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Rotate direction d by a random angle (deg range) around a random perpendicular axis. */
const deviate = (d: V3, minDeg: number, maxDeg: number, R: () => number): V3 => {
  const ang = ((minDeg + (maxDeg - minDeg) * R()) * Math.PI) / 180;
  // pick a perpendicular
  let p: V3 = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  p = norm([d[1] * p[2] - d[2] * p[1], d[2] * p[0] - d[0] * p[2], d[0] * p[1] - d[1] * p[0]]);
  const q: V3 = [d[1] * p[2] - d[2] * p[1], d[2] * p[0] - d[0] * p[2], d[0] * p[1] - d[1] * p[0]];
  const phi = R() * Math.PI * 2;
  const axis: V3 = [p[0] * Math.cos(phi) + q[0] * Math.sin(phi), p[1] * Math.cos(phi) + q[1] * Math.sin(phi), p[2] * Math.cos(phi) + q[2] * Math.sin(phi)];
  return norm([d[0] * Math.cos(ang) + axis[0] * Math.sin(ang), d[1] * Math.cos(ang) + axis[1] * Math.sin(ang), d[2] * Math.cos(ang) + axis[2] * Math.sin(ang)]);
};

type GrowOpts = {seed: number; up: 1 | -1; trunk: number; mains: number; L0: number; decay: number; maxDepth: number; spread: [number, number]; tropism: number; flat: number; start: number; end: number; w0: number};

export const grow = (o: GrowOpts): Seg[] => {
  const R = rng(o.seed);
  const segs: Seg[] = [];
  const speed = 520; // world units / s (normalised later)
  const add = (a: V3, dir: V3, L: number, depth: number, t0: number, d0: number, w: number) => {
    const b: V3 = [a[0] + dir[0] * L, a[1] + dir[1] * L, a[2] + dir[2] * L];
    const t1 = t0 + L / speed;
    const tip = depth >= o.maxDepth;
    const s: Seg = {a, b, depth, t0, t1, d0, d1: d0 + L, tip, w};
    segs.push(s);
    if (tip) {
      s.leafT = t1 + R() * 0.5;
      s.leafC = R();
      return;
    }
    const kids = R() < 0.32 ? 3 : 2;
    for (let k = 0; k < kids; k++) {
      let nd = deviate(dir, o.spread[0], o.spread[1], R);
      nd = norm([nd[0], nd[1] + o.up * o.tropism, nd[2]]);
      nd = norm([nd[0], nd[1], nd[2] * o.flat]);
      // roots never surface; branches never droop below ground
      nd = norm([nd[0], o.up > 0 ? Math.max(nd[1], 0.08) : Math.min(nd[1], -0.14), nd[2]]);
      add(b, nd, L * (o.decay + R() * 0.1), depth + 1, t1 + R() * 0.08, d0 + L, w * 0.7);
    }
  };
  let base: V3 = [0, 0, 0];
  let t0 = 0;
  if (o.trunk > 0) {
    const tr = segs.length;
    add(base, [0, o.up, 0], o.trunk, 0, 0, 0, o.w0 * 1.25);
    // the trunk recursion already happened inside add(); nothing else to do
    void tr;
  } else {
    for (let m = 0; m < o.mains; m++) {
      const az = (m / o.mains) * Math.PI * 2 + R() * 0.6;
      const dir = norm([Math.cos(az) * 1.25, o.up * 0.8, Math.sin(az) * 1.25 * o.flat]);
      add(base, dir, o.L0, 1, R() * 0.15, 0, o.w0);
    }
  }
  void t0;
  // normalise times into [start, end]
  const maxT = Math.max(...segs.map((s) => Math.max(s.t1, s.leafT ?? 0)));
  const k = (o.end - o.start) / maxT;
  for (const s of segs) {
    s.t0 = o.start + s.t0 * k;
    s.t1 = o.start + s.t1 * k;
    if (s.leafT !== undefined) s.leafT = o.start + s.leafT * k;
  }
  return segs;
};

export const ROOTS = grow({seed: 7, up: -1, trunk: 0, mains: 5, L0: 165, decay: 0.75, maxDepth: 7, spread: [22, 58], tropism: 0.1, flat: 0.6, start: T.s4.rootStart, end: T.s4.rootEnd, w0: 3.2});
export const TREE = grow({seed: 23, up: 1, trunk: 250, mains: 0, L0: 0, decay: 0.79, maxDepth: 7, spread: [24, 56], tropism: 0.07, flat: 1.0, start: T.s5.burst, end: T.s5.treeEnd, w0: 4.2});
export const ROOT_MAX_D = Math.max(...ROOTS.map((s) => s.d1));

// Leaves → ring targets for the final top-down bookend.
export const LEAVES = (() => {
  const tips = TREE.filter((s) => s.tip);
  const withR = tips.map((s) => ({s, r: Math.hypot(s.b[0], s.b[2]), th: Math.atan2(s.b[2], s.b[0])}));
  const sorted = [...withR].sort((a, b) => a.r - b.r);
  const RINGS = 9;
  const assigned = withR.map((w) => {
    const rank = sorted.indexOf(w) / (sorted.length - 1);
    const ring = Math.min(RINGS - 1, Math.floor(rank * RINGS));
    return {...w, ring, R: 78 + ring * 44, thT: w.th};
  });
  for (let r = 0; r < RINGS; r++) {
    const inRing = assigned.filter((a) => a.ring === r).sort((a, b) => a.th - b.th);
    const off = r * 0.37;
    inRing.forEach((a, j) => (a.thT = off + (j / inRing.length) * Math.PI * 2));
  }
  return assigned;
})();
export const FINAL_RINGS = new Array(9).fill(0).map((_, i) => 78 + i * 44);

export const kf = (t: number, xs: number[], ys: number[]) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
