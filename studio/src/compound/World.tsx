import React from 'react';
import {random} from 'remotion';
import T from './timeline.json';
import {C, E, H, W} from './theme';
import {
  Cam, camAt, clamp, FINAL_RINGS, kf, LAYERS, LEAVES, lerp, prog, project, pulseTime, RING_R, ringEllipse, ROOT_MAX_D, ROOTS, Seg, stackSink, TREE, V3,
} from './world';
import {Figure} from '../hours/lib/Figure';

const P = (cam: Cam, p: V3) => project(cam, p);

/** Rounded square in the ground plane, projected (works for any camera angle). */
const roundedSquarePath = (cam: Cam, cx: number, cz: number, a: number, h: number, rad: number) => {
  const c: V3[] = [
    [cx - a, h, cz - a],
    [cx + a, h, cz - a],
    [cx + a, h, cz + a],
    [cx - a, h, cz + a],
  ];
  let d = '';
  for (let i = 0; i < 4; i++) {
    const p0 = c[i];
    const p1 = c[(i + 1) % 4];
    const pm = c[(i + 3) % 4];
    const toward = (from: V3, to: V3, r: number): V3 => {
      const L = Math.hypot(to[0] - from[0], to[2] - from[2]);
      return [from[0] + ((to[0] - from[0]) / L) * r, h, from[2] + ((to[2] - from[2]) / L) * r];
    };
    const a1 = P(cam, toward(p0, pm, rad));
    const a2 = P(cam, toward(p0, p1, rad));
    const k = P(cam, p0);
    d += `${i === 0 ? 'M' : 'L'}${a1.x},${a1.y} Q${k.x},${k.y} ${a2.x},${a2.y} `;
  }
  return d + 'Z';
};

const ellipseArc = (cam: Cam, r: number, a0: number, a1: number, h = 0, steps = 90) => {
  let d = '';
  const n = Math.max(2, Math.ceil(steps * Math.abs(a1 - a0) / (Math.PI * 2)));
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const p = P(cam, [r * Math.cos(a), h, r * Math.sin(a)]);
    d += `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)},${p.y.toFixed(2)} `;
  }
  return d;
};

// ---------------------------------------------------------------- floor + surface
const Floor: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const k = kf(t, [0, 1.2, 3, 9, 15, 20, 23, 33, 36.4, 40, 61, 62.5], [0.0, 0.5, 0.7, 0.7, 0.55, 0.35, 0.8, 0.8, 0.25, 0.15, 0.15, 0]);
  if (k <= 0.01) return null;
  const lines: React.ReactNode[] = [];
  const span = 1600;
  const step = 100;
  for (let v = -span; v <= span; v += step) {
    const fade = Math.pow(1 - Math.abs(v) / span, 1.6);
    const a = P(cam, [v, 0, -span]);
    const b = P(cam, [v, 0, span]);
    const c = P(cam, [-span, 0, v]);
    const d = P(cam, [span, 0, v]);
    lines.push(<line key={`x${v}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.aqua} strokeWidth={0.8} opacity={0.07 * k * fade} />);
    lines.push(<line key={`z${v}`} x1={c.x} y1={c.y} x2={d.x} y2={d.y} stroke={C.aqua} strokeWidth={0.8} opacity={0.07 * k * fade} />);
  }
  return <g>{lines}</g>;
};

const Surface: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const side = Math.pow(Math.cos((cam.pitch * Math.PI) / 180), 2);
  const k = kf(t, [0, 0.4, 9, 10, 34.6, 36.4, 61, 62.6], [0.5, 0.75, 0.75, 0, 0, 1, 1, 0]) * side;
  if (k <= 0.01) return null;
  const a = P(cam, [-1600, 0, 0]);
  const b = P(cam, [1600, 0, 0]);
  const o = P(cam, [0, 0, 0]);
  const hot = Math.exp(-Math.max(0, t - T.s1.impact) / 1.4) * (t >= T.s1.impact ? 1 : 0);
  return (
    <g>
      <defs>
        <linearGradient id="surf" x1={a.x} x2={b.x} y1={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={C.aqua} stopOpacity={0} />
          <stop offset="50%" stopColor={C.mintSoft} stopOpacity={0.75} />
          <stop offset="100%" stopColor={C.aqua} stopOpacity={0} />
        </linearGradient>
      </defs>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="url(#surf)" strokeWidth={1.4} opacity={k} />
      {hot > 0.01 && <ellipse cx={o.x} cy={o.y} rx={260 * hot + 40} ry={3 + 2 * hot} fill={C.mint} opacity={0.5 * hot * k} />}
    </g>
  );
};

// ---------------------------------------------------------------- scene 1: the drop
const Drop: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const ti = T.s1.impact;
  const o = P(cam, [0, 0, 0]);
  const nodes: React.ReactNode[] = [];
  if (t < ti) {
    // falling under gravity, already in motion at frame 0
    const u = t / ti;
    const y = lerp(300, o.y, Math.pow(u, 1.35)); // accelerating; visible from the first frame
    const v = 1 + u; // relative speed
    const trail = 260 + 220 * v;
    nodes.push(
      <g key="drop">
        <defs>
          <linearGradient id="trail" x1="0" y1={y - trail} x2="0" y2={y} gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={C.mint} stopOpacity={0} />
            <stop offset="100%" stopColor={C.mintSoft} stopOpacity={0.9} />
          </linearGradient>
        </defs>
        <line x1={o.x} y1={y - trail} x2={o.x} y2={y} stroke="url(#trail)" strokeWidth={3} strokeLinecap="round" />
        <line x1={o.x} y1={y - trail * 0.6} x2={o.x} y2={y} stroke={C.mint} strokeWidth={12} opacity={0.12} strokeLinecap="round" />
        <ellipse cx={o.x} cy={y} rx={5} ry={9 + 4 * v} fill="#E9FFF8" />
        <circle cx={o.x} cy={y} r={26} fill={C.mint} opacity={0.14} />
        {/* its reflection rising to meet it in the still surface */}
        <line x1={o.x} y1={2 * o.y - y + trail * 0.55} x2={o.x} y2={2 * o.y - y} stroke={C.mint} strokeWidth={2} opacity={0.22} strokeLinecap="round" />
        <ellipse cx={o.x} cy={2 * o.y - y} rx={4} ry={7 + 3 * v} fill={C.mintSoft} opacity={0.3} />
        <ellipse cx={o.x} cy={o.y} rx={40 + 160 * u * u} ry={2 + 2 * u} fill={C.mint} opacity={0.1 + 0.35 * u * u} />
      </g>,
    );
  }
  // splash droplets
  if (t >= ti && t < ti + 1.0) {
    for (let i = 0; i < 12; i++) {
      const dt = t - ti;
      const vx = (random(`sx${i}`) - 0.5) * 380;
      const vy = -(260 + random(`sy${i}`) * 420);
      const x = o.x + vx * dt;
      const y = o.y + vy * dt + 0.5 * 1500 * dt * dt;
      if (y > o.y + 2) continue;
      nodes.push(<circle key={`s${i}`} cx={x} cy={y} r={1.6 + random(`sr${i}`) * 1.6} fill={C.mintSoft} opacity={clamp(1 - dt / 0.9)} />);
    }
  }
  // ripples
  for (let i = 0; i < 6; i++) {
    const t0 = ti + i * 0.16;
    if (t < t0 || t > t0 + 3.2) continue;
    const dt = t - t0;
    const r = 24 + 560 * (1 - Math.exp(-dt / 1.1));
    const e = ringEllipse(cam, r);
    nodes.push(
      <ellipse key={`r${i}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="none" stroke={i % 2 ? C.aqua : C.mint} strokeWidth={1.6 - i * 0.15} opacity={clamp(0.85 - dt / 3.2) * (1 - i * 0.1)} />,
    );
  }
  // vertical light from impact
  const beam = t >= ti ? Math.exp(-(t - ti) / 1.6) : 0;
  if (beam > 0.01)
    nodes.push(
      <rect key="beam" x={o.x - 60} y={o.y - 900} width={120} height={900} fill="url(#beamG)" opacity={beam * 0.55} />,
      <defs key="bd">
        <linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.mint} stopOpacity={0} />
          <stop offset="100%" stopColor={C.mint} stopOpacity={0.25} />
        </linearGradient>
      </defs>,
    );
  return <g>{nodes}</g>;
};

// ---------------------------------------------------------------- scene 2: rings, cards and days
const ringOn = (k: number, t: number) => (k === 1 ? t >= T.s1.impact : t >= pulseTime(k));

/** Height at which the ring pattern sits (it rides on top of the growing stack). */
const stackTop = (t: number) => {
  let h = 0;
  for (const L of LAYERS) if (t >= L.t) h = L.h1;
  return h + stackSink(t);
};

const RingSystem: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const k = kf(t, [0, 1.0, 33.4, 35.2], [0, 1, 1, 0]);
  if (k <= 0.01) return null;
  const h = stackTop(t);
  const nodes: React.ReactNode[] = [];
  for (let n = 1; n <= 24; n++) {
    if (!ringOn(n, t)) continue;
    const R = RING_R(n);
    const age = n === 1 ? t - T.s1.impact : t - pulseTime(n);
    const grow = n === 1 ? 1 : E.out(clamp(age / 0.24));
    const fresh = Math.exp(-age / 0.6);
    const e = ringEllipse(cam, R * grow, h);
    nodes.push(
      <ellipse key={n} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="none" stroke={n % 2 ? C.mint : C.aqua} strokeWidth={1.5 + 1.6 * fresh} opacity={(0.5 + 0.5 * fresh) * k} />,
    );
    if (n > 1 && age < 0.5) {
      // the pulse wave that carries each repetition outward
      const w = ringEllipse(cam, R * E.out(clamp(age / 0.24)), h);
      nodes.push(<ellipse key={`w${n}`} cx={w.cx} cy={w.cy} rx={w.rx} ry={w.ry} fill={C.mint} opacity={0.07 * (1 - age / 0.5) * k} />);
    }
  }
  // seed at the centre — the first action
  const o = P(cam, [0, h, 0]);
  const lastPulse = Math.max(...[T.s1.impact, ...new Array(23).fill(0).map((_, i) => pulseTime(i + 2))].filter((p) => p <= t));
  const flash = Math.exp(-(t - lastPulse) / 0.18);
  nodes.push(<circle key="seed" cx={o.x} cy={o.y} r={(4 + 3 * flash) * Math.max(0.6, cam.s)} fill="#E9FFF8" opacity={k} />);
  nodes.push(<circle key="seedg" cx={o.x} cy={o.y} r={(22 + 30 * flash) * Math.max(0.5, cam.s)} fill={C.mint} opacity={(0.12 + 0.25 * flash) * k} />);
  return <g>{nodes}</g>;
};

/** Guide-style progress ring (double hairline + filling arc). */
const ProgressRing: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const k = kf(t, [9.6, 10.6, 20.2, 21.2], [0, 1, 1, 0]);
  if (k <= 0.01) return null;
  const days = 1 + new Array(23).fill(0).filter((_, i) => t >= pulseTime(i + 2)).length;
  const target = days / 30;
  const shown = target - 0.0;
  const a0 = -Math.PI / 2;
  const e1 = ringEllipse(cam, 348);
  const e2 = ringEllipse(cam, 378);
  return (
    <g opacity={k}>
      <ellipse cx={e1.cx} cy={e1.cy} rx={e1.rx} ry={e1.ry} fill="none" stroke={C.mint} strokeWidth={1.4} opacity={0.6} />
      <ellipse cx={e2.cx} cy={e2.cy} rx={e2.rx} ry={e2.ry} fill="none" stroke={C.mint} strokeWidth={1.4} opacity={0.6} />
      <path d={ellipseArc(cam, 363, a0, a0 + Math.PI * 2 * shown)} fill="none" stroke={C.mint} strokeWidth={20 * cam.s} strokeLinecap="butt" opacity={0.95} />
    </g>
  );
};

const CELL = 760;
const Cells: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const [p0, p1] = T.s2.pullBack;
  const [m0, m1] = T.s2.merge;
  if (t < p0 || t > m1 + 0.2) return null;
  const nodes: React.ReactNode[] = [];
  const merge = prog(t, m0, m1, E.inOut);
  // origin card outline — becomes the first layer
  const card = prog(t, p0, p0 + 1.0, E.out);
  nodes.push(<path key="card0" d={roundedSquarePath(cam, 0, 0, 350, 0, 60 * (1 - merge))} fill="none" stroke={C.aqua} strokeWidth={1.6} opacity={card * 0.9 * (1 - prog(t, m1 - 0.2, m1 + 0.2))} />);
  for (let col = -2; col <= 2; col++) {
    for (let row = -3; row <= 3; row++) {
      if (col === 0 && row === 0) continue;
      const dist = Math.abs(col) + Math.abs(row);
      const appear = prog(t, p0 + 0.25 + dist * 0.09, p0 + 0.85 + dist * 0.09, E.out);
      if (appear <= 0) continue;
      const cx = col * CELL * (1 - merge);
      const cz = row * CELL * (1 - merge);
      const o = (1 - merge) * appear;
      if (o <= 0.01) continue;
      nodes.push(<path key={`c${col}${row}`} d={roundedSquarePath(cam, cx, cz, 350, 0, 60)} fill="none" stroke={C.aqua} strokeWidth={1.3} opacity={0.55 * o} />);
      const nr = 5 + Math.floor(random(`cr${col}${row}`) * 14);
      for (let n = 1; n <= nr; n++) {
        const e = ringEllipse(cam, RING_R(n), 0, cx, cz);
        nodes.push(<ellipse key={`c${col}${row}r${n}`} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="none" stroke={n % 2 ? C.mint : C.aqua} strokeWidth={1} opacity={0.4 * o} />);
      }
      // rhythmic wave: every beat, a flash rolls across the days
      let flash = 0;
      for (let b = 0; b < 12; b++) {
        const bt = p1 - 0.8 + b * T.s2.beat + dist * 0.07;
        if (t >= bt) flash = Math.max(flash, Math.exp(-(t - bt) / 0.16));
      }
      const c = P(cam, [cx, 0, cz]);
      const wave = ringEllipse(cam, RING_R(nr + 1) * (0.4 + 0.6 * (1 - flash)), 0, cx, cz);
      nodes.push(<circle key={`s${col}${row}`} cx={c.x} cy={c.y} r={3 + 4 * flash} fill="#E9FFF8" opacity={0.9 * o} />);
      if (flash > 0.02) nodes.push(<ellipse key={`f${col}${row}`} cx={wave.cx} cy={wave.cy} rx={wave.rx} ry={wave.ry} fill="none" stroke={C.mint} strokeWidth={2} opacity={flash * 0.8 * o} />);
    }
  }
  return <g>{nodes}</g>;
};

// ---------------------------------------------------------------- scene 3: compounding layers (→ strata in scene 4)
const Layers: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  if (t < T.s3.layerStart - 0.1) return null;
  const vis = kf(t, [35.4, 37.0, 48, 52, 61, 62.4], [1, 0.18, 0.18, 0.11, 0.11, 0]);
  if (vis <= 0.01) return null;
  const sink = stackSink(t);
  const yr = (cam.yaw * Math.PI) / 180;
  const faces: [number, number][] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  const nodes: React.ReactNode[] = [];
  for (const L of LAYERS) {
    if (t < L.t) break;
    const p = E.out(clamp((t - L.t) / 0.4));
    const drop = (1 - p) * 70;
    const h0 = L.h0 + sink + drop;
    const h1 = L.h1 + sink + drop;
    const a = L.a;
    const glint = Math.exp(-(t - L.t) / 0.35);
    for (const [nx, nz] of faces) {
      const facing = nx * Math.sin(yr) + nz * Math.cos(yr);
      if (facing <= 0.001) continue;
      // face corners
      const c1: V3 = nx !== 0 ? [nx * a, 0, -a] : [-a, 0, nz * a];
      const c2: V3 = nx !== 0 ? [nx * a, 0, a] : [a, 0, nz * a];
      const q = [P(cam, [c1[0], h0, c1[2]]), P(cam, [c2[0], h0, c2[2]]), P(cam, [c2[0], h1, c2[2]]), P(cam, [c1[0], h1, c1[2]])];
      const shade = 0.45 + 0.55 * facing;
      const fill = `rgb(${Math.round(4 + 10 * shade)},${Math.round(28 + 44 * shade)},${Math.round(44 + 40 * shade)})`;
      nodes.push(
        <path
          key={`${L.i}-${nx}${nz}`}
          d={`M${q[0].x},${q[0].y} L${q[1].x},${q[1].y} L${q[2].x},${q[2].y} L${q[3].x},${q[3].y} Z`}
          fill={fill}
          stroke={C.mint}
          strokeWidth={0.9}
          strokeOpacity={0.35 + 0.6 * glint}
          opacity={p * vis}
        />,
      );
    }
    const top = [P(cam, [-a, h1, -a]), P(cam, [a, h1, -a]), P(cam, [a, h1, a]), P(cam, [-a, h1, a])];
    nodes.push(
      <path
        key={`${L.i}-top`}
        d={`M${top[0].x},${top[0].y} L${top[1].x},${top[1].y} L${top[2].x},${top[2].y} L${top[3].x},${top[3].y} Z`}
        fill={`rgba(8,58,70,${0.96})`}
        stroke={C.aqua}
        strokeWidth={1.2}
        strokeOpacity={0.5 + 0.5 * glint}
        opacity={p * vis}
      />,
    );
  }
  return <g>{nodes}</g>;
};

// ---------------------------------------------------------------- scenes 4–5: roots, sprout, figure, tree
const segColor = (depth: number, up: boolean) => {
  const mix = clamp(depth / 7);
  if (up) return mix < 0.4 ? C.aqua : C.mint;
  return mix < 0.35 ? C.mint : mix < 0.7 ? C.aqua : C.sky;
};

const Branches: React.FC<{t: number; cam: Cam; segs: Seg[]; up: boolean; vis: number; surge?: number}> = ({t, cam, segs, up, vis, surge = -1}) => {
  if (vis <= 0.01) return null;
  const nodes: React.ReactNode[] = [];
  segs.forEach((s, i) => {
    const g = clamp((t - s.t0) / Math.max(1e-3, s.t1 - s.t0));
    if (g <= 0) return;
    const b: V3 = [lerp(s.a[0], s.b[0], g), lerp(s.a[1], s.b[1], g), lerp(s.a[2], s.b[2], g)];
    const pa = P(cam, s.a);
    const pb = P(cam, b);
    const near = clamp(0.62 + pb.depth / 900, 0.35, 1);
    const w = Math.max(0.6, s.w * cam.s);
    let boost = 0;
    if (surge >= 0) boost = Math.exp(-Math.pow(((s.d0 + s.d1) / 2 - surge) / 45, 2));
    const col = segColor(s.depth, up);
    nodes.push(<line key={i} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={col} strokeWidth={w} strokeLinecap="round" opacity={vis * near * (0.75 + 0.25 * boost)} />);
    if (s.depth <= 2 || boost > 0.1)
      nodes.push(<line key={`g${i}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={boost > 0.1 ? C.mintSoft : col} strokeWidth={w * 3 + boost * 2.5} strokeLinecap="round" opacity={vis * (0.07 + 0.35 * boost)} />);
    if (g < 1 && g > 0 && s.depth <= 4) nodes.push(<circle key={`t${i}`} cx={pb.x} cy={pb.y} r={1.2 + w * 0.6} fill="#E9FFF8" opacity={vis * 0.7} />);
  });
  return <g>{nodes}</g>;
};

const leafColor = (c: number) => (c < 0.45 ? C.mint : c < 0.74 ? C.aqua : c < 0.9 ? C.sky : c < 0.96 ? C.sun : C.coral);

const Leaves: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  if (t < T.s5.bloom[0]) return null;
  const [b0, b1] = T.s5.bloom;
  const [m0, m1] = T.s6.morph;
  const wave = t >= T.s6.drop ? (t - T.s6.drop) * 560 : -1e9;
  const nodes: React.ReactNode[] = [];
  LEAVES.forEach((lf, i) => {
    const s = lf.s;
    const bt = b0 + ((s.leafT! - T.s5.burst) / (T.s5.treeEnd - T.s5.burst)) * (b1 - b0);
    const p = clamp((t - bt) / 0.5);
    if (p <= 0) return;
    const pop = E.snap(p);
    const m = E.inOut(clamp((t - m0 - lf.ring * 0.08) / (m1 - m0 - 0.7)));
    const target: V3 = [lf.R * Math.cos(lf.thT), 0, lf.R * Math.sin(lf.thT)];
    const pos: V3 = [lerp(s.b[0], target[0], m), lerp(s.b[1], target[1], m), lerp(s.b[2], target[2], m)];
    const pp = P(cam, pos);
    const boost = Math.exp(-Math.pow((lf.R - wave) / 50, 2));
    const r = (3.2 + random(`lr${i}`) * 2.8) * Math.max(0.7, cam.s) * pop * (1 + boost * 0.8);
    const col = leafColor(s.leafC!);
    nodes.push(<circle key={i} cx={pp.x} cy={pp.y} r={r * 3.2} fill={col} opacity={0.12 + 0.3 * boost} />);
    nodes.push(<circle key={`c${i}`} cx={pp.x} cy={pp.y} r={r} fill={boost > 0.3 ? '#E9FFF8' : col} />);
  });
  return <g>{nodes}</g>;
};

const Sprout: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const k = kf(t, [36.6, 37.6, 49.6, 50.2], [0, 1, 1, 0]);
  if (k <= 0.01) return null;
  const g = 0.35 + 0.65 * prog(t, 37, 47.5); // barely changes — that's the point
  const o = P(cam, [0, 0, 0]);
  const top = P(cam, [0, 22 * g, 0]);
  const s = cam.s;
  return (
    <g opacity={k}>
      <line x1={o.x} y1={o.y} x2={top.x} y2={top.y} stroke={C.mint} strokeWidth={2 * s} strokeLinecap="round" />
      <ellipse cx={top.x - 6 * s * g} cy={top.y + 2 * s} rx={6 * s * g} ry={2.6 * s * g} fill={C.mint} transform={`rotate(-24 ${top.x} ${top.y})`} />
      <ellipse cx={top.x + 6 * s * g} cy={top.y + 1 * s} rx={6 * s * g} ry={2.6 * s * g} fill={C.mintSoft} transform={`rotate(20 ${top.x} ${top.y})`} />
    </g>
  );
};

const FinalRings: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const k = prog(t, 64.0, 66.0, E.out);
  if (k <= 0.01) return null;
  const wave = t >= T.s6.drop ? (t - T.s6.drop) * 560 : -1e9;
  const nodes: React.ReactNode[] = [];
  FINAL_RINGS.forEach((R, i) => {
    const e = ringEllipse(cam, R);
    const boost = Math.exp(-Math.pow((R - wave) / 50, 2));
    nodes.push(<ellipse key={i} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill="none" stroke={i % 2 ? C.aqua : C.mint} strokeWidth={1.2 + 2 * boost} opacity={(0.28 + 0.6 * boost) * k} />);
  });
  // the guide's full 'consistency' ring, completing
  const sweep = prog(t, 65.4, 67.2, E.inOut);
  const Ro = FINAL_RINGS[FINAL_RINGS.length - 1] + 52;
  const boostO = Math.exp(-Math.pow((Ro - wave) / 60, 2));
  if (sweep > 0) nodes.push(<path key="outer" d={ellipseArc(cam, Ro, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sweep, 0, 160)} fill="none" stroke={C.aqua} strokeWidth={(13 + 6 * boostO) * cam.s} opacity={0.9} />);
  const o = P(cam, [0, 0, 0]);
  const fall = t > T.s6.drop - 0.35 && t < T.s6.drop ? (T.s6.drop - t) / 0.35 : 0;
  const hit = t >= T.s6.drop ? Math.exp(-(t - T.s6.drop) / 0.5) : 0;
  nodes.push(<circle key="seed" cx={o.x} cy={o.y} r={5 + 6 * hit} fill="#E9FFF8" opacity={k} />);
  nodes.push(<circle key="seedg" cx={o.x} cy={o.y} r={30 + 90 * hit} fill={C.mint} opacity={(0.18 + 0.45 * hit) * k} />);
  if (fall > 0) nodes.push(<circle key="drop" cx={o.x} cy={o.y} r={4 + 22 * fall} fill="#E9FFF8" opacity={0.6 + 0.4 * (1 - fall)} />);
  return <g>{nodes}</g>;
};

// ---------------------------------------------------------------- the world
export const World: React.FC<{t: number}> = ({t}) => {
  const cam = camAt(t);
  const rootsVis = kf(t, [36.0, 36.6, 52, 54, 61, 62.4], [0, 1, 1, 0.5, 0.5, 0]);
  const surge = t >= T.s5.surge[0] && t <= T.s5.surge[1] + 0.6 ? ROOT_MAX_D * (1 - prog(t, T.s5.surge[0], T.s5.surge[1], E.inSoft)) : -1;
  const treeVis = kf(t, [49.9, 50.1, 63.0, 64.8], [0, 1, 1, 0]);
  const figK = kf(t, [36.6, 37.8, 60.6, 61.8], [0, 1, 1, 0]);
  const fig = P(cam, [-270, 0, 30]);
  const burst = t >= T.s5.burst ? Math.exp(-(t - T.s5.burst) / 0.7) : 0;
  const o = P(cam, [0, 0, 0]);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <Floor t={t} cam={cam} />
      <Surface t={t} cam={cam} />
      <Layers t={t} cam={cam} />
      <ProgressRing t={t} cam={cam} />
      <Cells t={t} cam={cam} />
      <RingSystem t={t} cam={cam} />
      <Branches t={t} cam={cam} segs={ROOTS} up={false} vis={rootsVis} surge={surge} />
      <Sprout t={t} cam={cam} />
      <Branches t={t} cam={cam} segs={TREE} up vis={treeVis} />
      <Leaves t={t} cam={cam} />
      <FinalRings t={t} cam={cam} />
      {figK > 0.01 && <Figure id="cf" x={fig.x} y={fig.y} h={150 * cam.s} rim="110,230,200" rimK={0.9} opacity={figK} />}
      {burst > 0.01 && <circle cx={o.x} cy={o.y} r={40 + 380 * (1 - burst)} fill="none" stroke="#E9FFF8" strokeWidth={3 * burst} opacity={burst} />}
      {t < 4.5 && <Drop t={t} cam={cam} />}
    </svg>
  );
};
