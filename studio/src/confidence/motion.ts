import {Easing, interpolate} from 'remotion';
import T from './timeline.json';
import {E} from './theme';

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number, ease: (x: number) => number = (x) => x) => ease(clamp((t - a) / (b - a)));
export const kf = (t: number, xs: number[], ys: number[]) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

// ---------------------------------------------------------------- corridor geometry
export const HORIZON = 980;
export const DOOR = {cx: 540, bottom: 1130, w: 240, h: 560};
export const STOP_Y = 1290;
export const FAR_Y = 1760;
export const figH = (y: number) => (360 * (y - HORIZON)) / (FAR_Y - HORIZON);

// ---------------------------------------------------------------- the figure's choreography
type Move = {t0: number; y0: number; y1: number; n: number; period: number; dur: number; ease?: (x: number) => number; glide?: boolean};

const R = T.s2.rewinds;
const MOVES: Move[] = [
  // Scene 1 — approach, stop, retreat, approach again (hesitant steps)
  {t0: -0.3, y0: 1760, y1: 1300, n: 6, period: 0.483, dur: 0.33},
  {t0: 3.7, y0: 1300, y1: 1372, n: 2, period: 0.4, dur: 0.3},
  {t0: 5.5, y0: 1372, y1: 1296, n: 3, period: 0.5, dur: 0.32},
  // Scene 2 — the same moment, rewound and replayed
  ...R.flatMap((r) => [
    {t0: r, y0: 1296, y1: 1640, n: 1, period: 0.5, dur: 0.5, ease: E.inOut, glide: true},
    {t0: r + 0.62, y0: 1640, y1: 1298, n: 4, period: 0.4, dur: 0.3},
  ]),
  // Scene 3 — one uncomfortable step past the line, then another
  {t0: T.s3.step, y0: 1298, y1: 1238, n: 1, period: 0.62, dur: 0.62, ease: Easing.bezier(0.45, 0, 0.75, 0.6)},
  {t0: 24.4, y0: 1238, y1: 1205, n: 1, period: 0.45, dur: 0.45},
  // Scene 6 — decisive: even, confident steps straight through
  {t0: T.s6.walk[0], y0: 1760, y1: DOOR.bottom, n: 8, period: (T.s6.walk[1] - T.s6.walk[0]) / 8, dur: 0.3},
  {t0: T.s6.cross, y0: DOOR.bottom, y1: 1098, n: 1, period: 0.9, dur: 0.9, ease: E.outSoft},
];

export const figureAt = (t: number) => {
  // Before Scene 6 the figure persists between moves; Scene 6 restarts from the far position.
  let y = 1760;
  let bob = 0;
  let moving = false;
  let gliding = false;
  for (const m of MOVES) {
    if (t < m.t0) break;
    if (m.t0 >= T.s6.walk[0] && t < T.s6.walk[0]) break;
    const k = Math.min(m.n, Math.floor((t - m.t0) / m.period));
    const local = (t - m.t0 - k * m.period) / m.dur;
    const stepSize = (m.y1 - m.y0) / m.n;
    if (k >= m.n) {
      y = m.y1;
      continue;
    }
    const e = (m.ease ?? E.step)(clamp(local));
    y = m.y0 + stepSize * (k + e);
    if (local < 1) {
      moving = true;
      gliding = !!m.glide;
      if (!m.glide) bob = Math.sin(Math.PI * clamp(local));
    }
  }
  return {y, bob, moving, gliding};
};

/** Ghost positions for the rewind (onion-skin of the attempt being undone). */
export const rewindGhosts = (t: number) => {
  for (const r of R) if (t >= r && t < r + 0.62) return {r, p: (t - r) / 0.5};
  return null;
};
export const attemptAt = (t: number) => 1 + R.filter((r) => t >= r).length;

// ---------------------------------------------------------------- world camera
type Cam = {fx: number; fy: number; s: number; t: number};
const CK: Cam[] = [
  {t: 0, fx: 540, fy: 1000, s: 1.0},
  {t: 8.8, fx: 540, fy: 1012, s: 1.07},
  {t: 10.6, fx: 540, fy: 985, s: 0.86},
  {t: 19.6, fx: 540, fy: 992, s: 0.9},
  {t: 22.9, fx: 540, fy: 1180, s: 1.32},
  {t: 23.75, fx: 540, fy: 1186, s: 1.34},
  {t: 26.6, fx: 540, fy: 960, s: 1.0},
  {t: 32.3, fx: 540, fy: 962, s: 1.02},
  {t: 34.0, fx: 540, fy: 560, s: 1.0},
  {t: 60.99, fx: 540, fy: 560, s: 1.0},
  {t: 61.0, fx: 540, fy: 1000, s: 1.0},
  {t: 64.4, fx: 540, fy: 990, s: 1.02},
  {t: 70.0, fx: 540, fy: 880, s: 1.34},
];
export const camAt = (t: number) => {
  let i = 0;
  while (i < CK.length - 2 && t > CK[i + 1].t) i++;
  const a = CK[i];
  const b = CK[i + 1];
  const p = E.inOut(clamp((t - a.t) / (b.t - a.t)));
  return {
    fx: lerp(a.fx, b.fx, p) + Math.sin(t * 0.23) * 1.2,
    fy: lerp(a.fy, b.fy, p) + Math.cos(t * 0.19) * 1.2,
    s: lerp(a.s, b.s, p) * (1 + 0.003 * Math.sin(t * 0.41)),
  };
};
export const toScreen = (t: number, x: number, y: number) => {
  const c = camAt(t);
  return {x: 540 + (x - c.fx) * c.s, y: 960 + (y - c.fy) * c.s, s: c.s};
};

// ---------------------------------------------------------------- evidence network (scene 4)
export const NODES = [
  {x: 540, y: 760, label: 'FIRST STEP'},
  {x: 290, y: 600, label: 'MADE THE CALL'},
  {x: 800, y: 590, label: 'SPOKE UP'},
  {x: 280, y: 905, label: 'ASKED FOR IT'},
  {x: 805, y: 915, label: 'SHIPPED IT'},
  {x: 540, y: 1045, label: 'HEARD NO. STAYED.'},
  {x: 540, y: 450, label: 'TRIED AGAIN'},
  {x: 255, y: 1170, label: 'LED THE ROOM'},
  {x: 830, y: 1180, label: 'SAID YES FIRST'},
  {x: 260, y: 330, label: 'FINISHED IT'},
  {x: 820, y: 320, label: 'SHOWED UP'},
  {x: 540, y: 1280, label: 'SET THE PRICE'},
];
export const nodeTime = (i: number) => (i === 0 ? T.s3.card : T.s4.nodeStart + (T.s4.nodeEnd - T.s4.nodeStart) * Math.pow((i - 1) / (NODES.length - 2), 0.82));
export const EDGES = (() => {
  const out: [number, number][] = [];
  for (let i = 1; i < NODES.length; i++) {
    const d = NODES.slice(0, i).map((n, j) => ({j, d: Math.hypot(n.x - NODES[i].x, n.y - NODES[i].y)})).sort((a, b) => a.d - b.d);
    out.push([i, d[0].j]);
    if (d[1]) out.push([i, d[1].j]);
  }
  return out;
})();

// ---------------------------------------------------------------- the loop (scene 5)
export const LOOP = {cx: 540, cy: 890};
export const STATIONS = ['ACTION', 'EXPERIENCE', 'EVIDENCE', 'BELIEF', 'GREATER ACTION'];
export const stationAngle = (i: number) => -Math.PI / 2 + (i / 5) * Math.PI * 2;
export const lapsAt = (t: number) => {
  const d = Math.max(0, t - T.s5.lapStart);
  return 0.2 * d + 0.0146 * d * d;
};
export const loopRadius = (L: number) => 270 + 26 * L;
