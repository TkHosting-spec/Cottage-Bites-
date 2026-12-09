/* Light-thread sculptures (client standard, 9 Dec 2026: "visual storytelling first, motion second to none").
 * A fixed set of N glowing particles. Each formation lays them out along ordered polylines in 3D (so consecutive
 * particles form threads of light), the rest drift as dust. Between formations every particle flies its own eased
 * curve with a staggered start, so one object pours, flows or unravels into the next: nothing cuts, everything
 * transforms. Pure functions of time: every frame renders on its own. */
import {Easing} from 'remotion';

export type V3 = [number, number, number];
export const N = 6000;
/** fixed particle slots, so each object keeps its own particles while the others transform */
export const CAP = [1700, 1100, 900, 1300, 1000];
const OFF = CAP.map((_, i) => CAP.slice(0, i).reduce((a, b) => a + b, 0));
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const hsh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const silk = Easing.bezier(0.7, 0, 0.18, 1); // long, soft acceleration, longer settle
export const glide = Easing.bezier(0.45, 0, 0.2, 1);
export const settle = Easing.bezier(0.16, 1, 0.3, 1);

/* ---------------------------------------------------------------- geometry helpers (local units ≈ px at focus) */
export type Poly = {
  pts: V3[]; closed?: boolean;
  b?: number;          // brightness 0..1.4
  c?: number;          // colour: 0 star white, 1 glow blue, 2 electric blue
  draw?: [number, number]; // draws itself along its length between these times
  on?: number; dOn?: number; b0?: number; src?: V3; srcFn?: (v: V3) => V3; // local reveal: from src (dim b0) to place
  dens?: number;       // density multiplier
};
export const P = (pts: V3[], o: Partial<Poly> = {}): Poly => ({pts, ...o});
export const line = (a: V3, b: V3, o: Partial<Poly> = {}) => P([a, b], o);
export const circleXZ = (cx: number, y: number, cz: number, r: number, o: Partial<Poly> = {}, seg = 48): Poly =>
  P(Array.from({length: seg}, (_, i) => { const a = (i / seg) * Math.PI * 2; return [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r] as V3; }), {closed: true, ...o});
export const circleXY = (cx: number, cy: number, z: number, r: number, o: Partial<Poly> = {}, seg = 48, a0 = 0, a1 = Math.PI * 2): Poly => {
  const closed = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6;
  const n = closed ? seg : seg + 1;
  return P(Array.from({length: n}, (_, i) => { const a = a0 + (i / seg) * (a1 - a0); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z] as V3; }), {closed, ...o});
};
export const rect = (x0: number, y0: number, x1: number, y1: number, z: number, o: Partial<Poly> = {}) =>
  P([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], {closed: true, ...o});
export const rrect = (x0: number, y0: number, x1: number, y1: number, z: number, r: number, o: Partial<Poly> = {}) => {
  const pts: V3[] = [];
  const corner = (cx: number, cy: number, a0: number) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); } };
  corner(x1 - r, y0 + r, -Math.PI / 2); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, Math.PI / 2); corner(x0 + r, y0 + r, Math.PI);
  return P(pts, {closed: true, ...o});
};
export const path2 = (pts: [number, number][], z: number, o: Partial<Poly> = {}) => P(pts.map(([x, y]) => [x, y, z] as V3), o);
/** smooth a 2D control polygon (Catmull-Rom through the points) */
export const smooth2 = (pts: [number, number][], per = 8, closed = false): [number, number][] => {
  const out: [number, number][] = []; const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)) as [number, number]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
};
export const boxEdges = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, o: Partial<Poly> = {}): Poly[] => [
  P([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], {closed: true, ...o}),
  P([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], {closed: true, ...o}),
  line([x0, y0, z0], [x0, y0, z1], o), line([x1, y0, z0], [x1, y0, z1], o), line([x1, y1, z0], [x1, y1, z1], o), line([x0, y1, z0], [x0, y1, z1], o),
];
export const mapPolys = (ps: Poly[], f: (v: V3) => V3, o: Partial<Poly> = {}): Poly[] => ps.map((q) => ({...q, ...o, pts: q.pts.map(f), src: q.src ? f(q.src) : o.src}));
export const shift = (ps: Poly[], dx: number, dy: number, dz: number, s = 1) => mapPolys(ps, ([x, y, z]) => [x * s + dx, y * s + dy, z * s + dz]);

/* ---------------------------------------------------------------- formations */
export type Xf = {x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; s?: number; sy?: number; b?: number};
export type Part = {polys: Poly[]; xf?: (t: number) => Xf; dens?: number};
export type Formation = {slots: (Part | null | undefined)[]; center: V3; spacing?: number; dust?: number};
export const ST = 14; // stride
/* fields: 0-2 local xyz, 3 b, 4 c, 5 conn, 6-8 src xyz, 9 onT, 10 dOn, 11 b0, 12 part (-1 dust), 13 sweep-x 0..1 */
export type Built = {d: Float32Array; xfs: ((t: number) => Xf)[]; center: V3; M: number; sy: Float32Array; dust: number};

const polyLen = (q: Poly) => { let L = 0; const n = q.pts.length; for (let i = 1; i < n + (q.closed ? 1 : 0); i++) { const a = q.pts[i - 1], b = q.pts[i % n]; L += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } return L; };
const sampleAt = (q: Poly, u: number, L: number): V3 => {
  const n = q.pts.length; let acc = 0; const target = u * L;
  for (let i = 1; i < n + (q.closed ? 1 : 0); i++) {
    const a = q.pts[i - 1], b = q.pts[i % n]; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (acc + l >= target || i === n - (q.closed ? 0 : 1)) { const k = l > 0 ? clamp((target - acc) / l) : 0; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    acc += l;
  }
  return q.pts[n - 1];
};
/** dust: a fixed random offset per particle, carried by each formation's centre (so dust flows with the story) */
const DUST: V3[] = Array.from({length: N}, (_, i) => [(hsh(i * 3.1) * 2 - 1) * 1700, -hsh(i * 5.7) * 2100 + 260, (hsh(i * 7.3) * 2 - 1) * 1500 + 300]);

export const build = (f: Formation): Built => {
  const d = new Float32Array(N * ST);
  const real = new Uint8Array(N);
  const xfs: ((t: number) => Xf)[] = [];
  for (let i = 0; i < N; i++) { // dust everywhere first
    const o = i * ST, v = DUST[i];
    d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 0.1 + 0.28 * hsh(i * 9.1); d[o + 4] = hsh(i * 2.2) < 0.2 ? 1 : 0; d[o + 5] = 0; d[o + 9] = NaN; d[o + 12] = -1;
  }
  f.slots.forEach((pt, si) => {
    if (!pt) return;
    const pi = xfs.length; xfs.push(pt.xf || (() => ({})));
    const all = pt.polys.map((q) => ({q, L: polyLen(q) * (q.dens ?? 1) * (pt.dens ?? 1)})).filter((a) => a.L > 0.5);
    const total = all.reduce((s2, a) => s2 + a.L, 0), cap = CAP[si];
    const sp = Math.max(f.spacing ?? 6, total / cap);
    const counts = all.map((a) => Math.max(2, Math.round(a.L / sp)));
    let M = counts.reduce((s2, c) => s2 + c, 0);
    while (M > cap) { const k = cap / M; for (let i = 0; i < counts.length; i++) counts[i] = Math.max(2, Math.floor(counts[i] * k)); M = counts.reduce((s2, c) => s2 + c, 0); }
    let i = OFF[si];
    all.forEach((a, ai) => {
      const q = a.q, m = counts[ai], L = polyLen(q);
      for (let j = 0; j < m; j++) {
        const u = q.closed ? j / m : j / (m - 1);
        const v = sampleAt(q, u, L), o = i * ST;
        d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2];
        d[o + 3] = q.b ?? 1; d[o + 4] = q.c ?? 0; d[o + 5] = j > 0 ? 1 : 0;
        if (q.draw) { d[o + 6] = v[0]; d[o + 7] = v[1] - 6; d[o + 8] = v[2]; d[o + 9] = q.draw[0] + u * (q.draw[1] - q.draw[0]); d[o + 10] = 0.32; d[o + 11] = 0; }
        else if (q.on !== undefined) { const s3 = q.srcFn ? q.srcFn(v) : q.src ?? v; d[o + 6] = s3[0]; d[o + 7] = s3[1]; d[o + 8] = s3[2]; d[o + 9] = q.on; d[o + 10] = q.dOn ?? 0.6; d[o + 11] = q.b0 ?? 0; }
        else { d[o + 9] = NaN; }
        d[o + 12] = pi; real[i] = 1;
        i++;
      }
    });
  });
  /* normalised x (left-to-right sweeps) and y (bottom-up) of each particle's place, in world space at rest */
  const wx = new Float32Array(N), wy = new Float32Array(N), tmp = new Float32Array(3);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let k = 0; k < N; k++) {
    if (!real[k]) continue; const o = k * ST;
    applyXf(d[o], d[o + 1], d[o + 2], xfs[d[o + 12]](0), tmp, 0); wx[k] = tmp[0]; wy[k] = tmp[1];
    x0 = Math.min(x0, wx[k]); x1 = Math.max(x1, wx[k]); y0 = Math.min(y0, wy[k]); y1 = Math.max(y1, wy[k]);
  }
  const sy = new Float32Array(N);
  for (let k = 0; k < N; k++) { const o = k * ST; d[o + 13] = real[k] ? (wx[k] - x0) / Math.max(1, x1 - x0) : hsh(k * 4.4); sy[k] = real[k] ? (y1 - wy[k]) / Math.max(1, y1 - y0) : hsh(k * 6.6); }
  return {d, xfs, center: f.center, M: real.reduce((a, b) => a + b, 0), sy, dust: f.dust ?? 1};
};

const applyXf = (x: number, y: number, z: number, f: Xf, out: Float32Array, o: number) => {
  const s = f.s ?? 1; x *= s; y *= s * (f.sy ?? 1); z *= s;
  if (f.rz) { const c = Math.cos(f.rz), n = Math.sin(f.rz); [x, y] = [x * c - y * n, x * n + y * c]; }
  if (f.rx) { const c = Math.cos(f.rx), n = Math.sin(f.rx); [y, z] = [y * c - z * n, y * n + z * c]; }
  if (f.ry) { const c = Math.cos(f.ry), n = Math.sin(f.ry); [x, z] = [x * c + z * n, -x * n + z * c]; }
  out[o] = x + (f.x ?? 0); out[o + 1] = y + (f.y ?? 0); out[o + 2] = z + (f.z ?? 0);
};

/* ---------------------------------------------------------------- the score of the sculpture: states over time */
export type Style = 'flow' | 'pour' | 'lift' | 'burst' | 'wind' | 'unravel' | 'gather' | 'collapse';
export type Sweep = 'x' | '-x' | 'y' | '-y' | 'index' | 'random' | 'radial';
export type State = {t: number; f: Built; dur?: number; style?: Style; sweep?: Sweep; spread?: number; amp?: number};

const QUAD = (a: number, c: number, b: number, k: number) => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * c + k * k * b;
const tmpA = new Float32Array(3), tmpB = new Float32Array(3);
const placeIn = (F: Built, i: number, t: number, out: Float32Array, bc: {b: number; c: number; conn: number}) => {
  const d = F.d, o = i * ST, part = d[o + 12];
  let x = d[o], y = d[o + 1], z = d[o + 2], b = d[o + 3];
  const on = d[o + 9];
  if (!Number.isNaN(on)) { const k = silk(clamp((t - on) / d[o + 10])); x = mix(d[o + 6], x, k); y = mix(d[o + 7], y, k); z = mix(d[o + 8], z, k); b = mix(d[o + 11], b, k); }
  if (part < 0) {
    const ph = hsh(i * 1.7) * 6.283, w = 0.08 + 0.12 * hsh(i * 8.8);
    out[0] = F.center[0] + x + Math.sin(t * w + ph) * 60; out[1] = F.center[1] + y + Math.cos(t * w * 0.8 + ph) * 40 - t * 6; out[2] = F.center[2] + z + Math.sin(t * w * 0.6 + ph * 2) * 50;
    b *= F.dust;
  } else { const xf = F.xfs[part](t); applyXf(x, y, z, xf, out, 0); b *= xf.b ?? 1; }
  bc.b = b; bc.c = d[o + 4]; bc.conn = d[o + 5];
};

const easeFor = (s: Style) => (s === 'pour' ? Easing.bezier(0.55, 0, 0.35, 1) : s === 'burst' ? Easing.bezier(0.2, 0.7, 0.3, 1) : s === 'wind' ? Easing.bezier(0.5, 0, 0.5, 1) : silk);
export type PState = {x: number; y: number; z: number; b: number; c0: number; c1: number; kc: number; conn: number; fly: number};

/** where particle i is at time t, given the states (sorted by t) */
export const particle = (states: State[], i: number, t: number, out: PState) => {
  let j = 0; while (j + 1 < states.length && states[j + 1].t <= t) j++;
  const S = states[j];
  const A0 = {b: 0, c: 0, conn: 0}, B0 = {b: 0, c: 0, conn: 0};
  if (j === 0 || t >= S.t + (S.dur ?? 1.6) + 0.01) {
    placeIn(S.f, i, t, tmpB, B0);
    out.x = tmpB[0]; out.y = tmpB[1]; out.z = tmpB[2]; out.b = B0.b; out.c0 = B0.c; out.c1 = B0.c; out.kc = 0; out.conn = B0.conn; out.fly = 0;
    return;
  }
  const Pv = states[j - 1];
  const dur = S.dur ?? 1.6, spread = S.spread ?? 0.4, style = S.style ?? 'flow', sweep = S.sweep ?? 'x', ampS = S.amp ?? 260;
  const dB = S.f.d, o = i * ST;
  const sw = sweep === 'x' ? dB[o + 13] : sweep === '-x' ? 1 - dB[o + 13] : sweep === 'y' ? S.f.sy[i] : sweep === '-y' ? 1 - S.f.sy[i] : sweep === 'index' ? i / N : sweep === 'radial' ? clamp(Math.hypot(dB[o + 13] - 0.5, S.f.sy[i] - 0.5) * 1.6) : hsh(i * 3.9);
  const delay = spread * dur * sw, own = dur * (1 - spread) * (0.8 + 0.2 * hsh(i * 5.3));
  const raw = clamp((t - S.t - delay) / own);
  const k = easeFor(style)(raw);
  placeIn(Pv.f, i, t, tmpA, A0); placeIn(S.f, i, t, tmpB, B0);
  const ax = tmpA[0], ay = tmpA[1], az = tmpA[2], bx = tmpB[0], by = tmpB[1], bz = tmpB[2];
  const n1 = hsh(i * 1.3) * 2 - 1, n2 = hsh(i * 2.9) * 2 - 1, n3 = hsh(i * 4.1) * 2 - 1;
  const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
  let cx = mx, cy = my, cz = mz;
  const travel = Math.hypot(bx - ax, by - ay, bz - az);
  if (travel < 0.5) { out.x = bx; out.y = by; out.z = bz; out.b = mix(A0.b, B0.b, k); out.c0 = A0.c; out.c1 = B0.c; out.kc = k; out.conn = mix(A0.conn, B0.conn, k); out.fly = 0; return; }
  const amp = ampS * clamp(travel / 500);
  if (style === 'flow') { cx += n1 * amp; cy += n2 * amp * 0.6; cz += n3 * amp; }
  else if (style === 'pour') { cx = mix(bx, ax, 0.35) + n1 * amp * 0.25; cy = Math.min(ay, by) - amp * (0.8 + 0.4 * hsh(i * 7.7)); cz = mz + n3 * amp * 0.3; }
  else if (style === 'lift') { cx += n1 * amp * 0.4; cy -= amp * (0.6 + 0.6 * hsh(i * 6.1)); cz -= amp * 0.8; }
  else if (style === 'burst') { const cA = Pv.f.center; cx = ax + (ax - cA[0]) * 0.9 + n1 * amp * 0.5; cy = ay + (ay - cA[1] + 500) * 0.6 + n2 * amp * 0.5; cz = az + n3 * amp; }
  else if (style === 'wind') { cx += amp * (1 + 0.6 * n1); cy += -amp * 0.4 + n2 * amp * 0.5; cz += n3 * amp * 0.8; }
  else if (style === 'unravel') { cx += n1 * amp * 0.25; cy += n2 * amp * 0.25; cz += n3 * amp * 0.25; }
  else if (style === 'gather') { cx = mix(mx, S.f.center[0], 0.5) + n1 * amp * 0.3; cy = mix(my, S.f.center[1] - 400, 0.5) + n2 * amp * 0.3; cz = mz + n3 * amp * 0.5; }
  else if (style === 'collapse') { cx = mix(ax, bx, 0.5); cy = by + n2 * 8; cz = mix(az, bz, 0.5); }
  out.x = QUAD(ax, cx, bx, k); out.y = QUAD(ay, cy, by, k); out.z = QUAD(az, cz, bz, k);
  const fly = Math.sin(Math.PI * k);
  out.b = mix(A0.b, B0.b, k) * (1 + 0.35 * fly) + 0.08 * fly;
  out.c0 = A0.c; out.c1 = B0.c; out.kc = k;
  out.conn = A0.conn * (1 - k) ** 3 + B0.conn * k ** 3;
  out.fly = fly;
};

/* ---------------------------------------------------------------- camera */
export type Cam = {x: number; y: number; z: number; yaw: number; pitch: number; roll: number; dist: number; F: number; ap: number; ox?: number; oy?: number};
export type CamKey = [number, Partial<Cam>];
const CH: (keyof Cam)[] = ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'dist', 'F', 'ap', 'ox', 'oy'];
const DEF: Cam = {x: 0, y: -450, z: 0, yaw: 0, pitch: 0.12, roll: 0, dist: 1800, F: 1800, ap: 40, ox: 0, oy: 0};
/** a continuous camera: cubic Hermite through the keys with tangents from the neighbours (C1, never stops dead),
 *  keys with `hold` speed zero. Each channel inherits its previous value when a key leaves it out. */
export const makeCam = (keys: CamKey[]) => {
  const full: Cam[] = []; let prev = {...DEF};
  for (const [, k] of keys) { prev = {...prev, ...k}; full.push(prev); }
  const T = keys.map((k) => k[0]);
  return (t: number): Cam => {
    if (t <= T[0]) return full[0];
    if (t >= T[T.length - 1]) return full[full.length - 1];
    let i = 0; while (T[i + 1] < t) i++;
    const t0 = T[i], t1 = T[i + 1], h = t1 - t0, u = (t - t0) / h;
    const h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
    const out = {} as Cam;
    for (const c of CH) {
      const v = (j: number) => (full[j][c] as number) ?? 0;
      const tan = (j: number) => { if (j <= 0 || j >= T.length - 1) return 0; return ((v(j + 1) - v(j - 1)) / (T[j + 1] - T[j - 1])) * 0.85; };
      (out as any)[c] = h00 * v(i) + h10 * h * tan(i) + h01 * v(i + 1) + h11 * h * tan(i + 1);
    }
    return out;
  };
};
export type Proj = {sx: number; sy: number; depth: number; ok: boolean};
export const project = (cam: Cam, x: number, y: number, z: number, o: Proj) => {
  let dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const y2 = dy * cp - z1 * sp, z2 = dy * sp + z1 * cp;
  const depth = z2 + cam.dist;
  o.ok = depth > 60;
  let X = (cam.F * x1) / depth, Y = (cam.F * y2) / depth;
  if (cam.roll) { const c = Math.cos(cam.roll), s = Math.sin(cam.roll); [X, Y] = [X * c - Y * s, X * s + Y * c]; }
  o.sx = 540 + X + (cam.ox ?? 0); o.sy = 960 + Y + (cam.oy ?? 0); o.depth = depth;
};
