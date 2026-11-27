import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Easing, interpolate} from 'remotion';

/**
 * PAY YOURSELF FIRST — 73 s, 16:9 explainer in the "monochrome glow" genre the client referenced:
 * black stage, dot grid, white glowing line-art, top spotlights, dashed floor, a money counter at the top,
 * one continuous camera (no hard cuts), three-word tagline at the end.
 * Original concept, script, visuals and audio. Project rule: no human figures — the protagonist is a glowing
 * orb wearing a price tag. Numbers are real: $300/month (10% of $3,000), raised 3%/yr, 7%/yr return, 40 yrs.
 */
import WARP from './warp.json';
/** Timeline re-timed to the natural-pace voiceover: all scene timings below are on the original 73 s clock,
 *  and toOrig() maps real time onto it piecewise-linearly (see tools/payfirst_warp.py). */
export const PF_DURATION = Math.ceil(WARP.duration * 60) / 60;
const KN = WARP.knots as [number, number][];
const toOrig = (tn: number) => {
  let i = 0;
  while (i < KN.length - 2 && KN[i + 1][1] <= tn) i++;
  const [o0, n0] = KN[i];
  const [o1, n1] = KN[i + 1];
  return o0 + ((tn - n0) / (n1 - n0)) * (o1 - o0);
};
const W = 1920;
const H = 1080;
const FONT = '"Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const FLOOR = 800;
const WHITE = '#F4F4F2';
const GREY = '#8E8E8E';
const DIM = '#3C3C3C';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const snap = Easing.bezier(0.3, 1.5, 0.5, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) =>
  interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const money = (v: number) => '$' + Math.round(v).toLocaleString('en-US');

/* ------------------------------------------------------------------ the model (monthly, 40 years) */
const MODEL: number[] = (() => {
  const r = Math.pow(1.07, 1 / 12) - 1;
  const xs = [0];
  let b = 0;
  for (let y = 0; y < 40; y++) for (let m = 0; m < 12; m++) {
    b = b * (1 + r) + 300 * Math.pow(1.03, y);
    xs.push(b);
  }
  return xs;
})();
const FINAL = MODEL[480]; // ≈ 1,087,524
const modelAt = (months: number) => {
  const m = clamp(months, 0, 480);
  const i = Math.floor(m);
  return lerp(MODEL[i], MODEL[Math.min(480, i + 1)], m - i);
};

/* ------------------------------------------------------------------ primitives */
const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'middle' | 'start' | 'end'; ls?: number; o?: number; glow?: boolean; children: React.ReactNode}> = ({x, y, s, w = 700, c = WHITE, a = 'middle', ls = 0, o = 1, glow, children}) => (
  <text x={x} y={y} fontFamily={FONT} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o} filter={glow ? 'url(#pfGlowS)' : undefined}>{children}</text>
);

const Pill: React.FC<{x: number; y: number; text: string; o?: number; dark?: boolean}> = ({x, y, text, o = 1, dark}) => {
  const w = text.length * 13.5 + 56;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * o})`}>
      <rect x={-w / 2} y={-24} width={w} height={48} rx={24} fill={dark ? 'none' : WHITE} stroke={WHITE} strokeWidth={2.5} filter="url(#pfGlow)" />
      <Tx x={0} y={7} s={19} w={700} c={dark ? WHITE : '#111'} ls={2.4}>{text}</Tx>
    </g>
  );
};

const Spot: React.FC<{x: number; o?: number; w0?: number; w1?: number}> = ({x, o = 1, w0 = 70, w1 = 300}) => (
  <g opacity={o}>
    <polygon points={`${x - w0},-40 ${x + w0},-40 ${x + w1},${FLOOR} ${x - w1},${FLOOR}`} fill="url(#pfCone)" />
    <ellipse cx={x} cy={FLOOR} rx={w1 * 0.95} ry={34} fill="url(#pfPool)" />
  </g>
);

/** The protagonist: a glowing orb with a hanging price tag (no human figures). */
const Orb: React.FC<{x: number; y?: number; t: number; tag: string; sub: string; o?: number; s?: number; spot?: boolean; cheer?: number}> = ({x, y = FLOOR, t, tag, sub, o = 1, s = 1, spot = true, cheer = 0}) => {
  const bob = Math.sin(t * 2.1) * 5 + cheer * Math.abs(Math.sin(t * 7)) * -16;
  return (
    <g opacity={o}>
      {spot && <Spot x={x} o={0.9} />}
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse cx={0} cy={0} rx={70} ry={10} fill="#fff" opacity={0.12} />
        <g transform={`translate(0 ${bob})`}>
          <circle cy={-190} r={120} fill="url(#pfHalo)" opacity={0.75 + cheer * 0.25} />
          <circle cy={-190} r={46} fill={WHITE} filter="url(#pfGlow)" />
          <line x1={0} y1={-144} x2={0} y2={-112} stroke={WHITE} strokeWidth={3} />
          <circle cy={-108} r={5} fill="none" stroke={WHITE} strokeWidth={2.5} />
          <g transform={`rotate(${Math.sin(t * 1.7) * 3} 0 -104)`}>
            <path d="M-78,-100 L78,-100 L78,-24 Q78,-14 68,-14 L-68,-14 Q-78,-14 -78,-24 Z" fill={WHITE} filter="url(#pfGlow)" />
            <Tx x={0} y={-56} s={27} w={800} c="#111">{tag}</Tx>
            <Tx x={0} y={-30} s={12} w={700} c="#555" ls={2.5}>{sub}</Tx>
          </g>
        </g>
      </g>
    </g>
  );
};

const Bill: React.FC<{x: number; y: number; r?: number; s?: number; o?: number}> = ({x, y, r = 0, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    <rect x={-30} y={-14} width={60} height={28} rx={4} fill={WHITE} filter="url(#pfGlow)" />
    <rect x={-25} y={-9} width={50} height={18} rx={2} fill="none" stroke="#444" strokeWidth={1.4} />
    <circle r={5.5} fill="none" stroke="#444" strokeWidth={1.6} />
  </g>
);

/* ------------------------------------------------------------------ camera */
const SX = {A: 0, B: 2400, C: 4800, D: 7200, E: 9600};
// [t, cx, cy, zoom]
const CAM: [number, number, number, number][] = [
  [0, 980, 560, 1.32], [1.5, 1000, 590, 1.2], [2.4, 760, 610, 1.4], [7.6, 720, 610, 1.46],
  [8.6, 1165, 600, 1.27], [15.3, 1170, 600, 1.29],
  [16.3, SX.B + 975, 560, 1.2], [22.3, SX.B + 985, 560, 1.24],
  [23.3, SX.C + 1010, 560, 1.06], [29.6, SX.C + 1010, 550, 1.08], [30.4, SX.C + 1010, 520, 1.03], [38.4, SX.C + 1010, 530, 1.06],
  [39.4, SX.D + 990, 580, 1.28], [46.2, SX.D + 1000, 580, 1.32],
  [47.2, SX.E + 1120, 590, 1.16], [53.0, SX.E + 1120, 590, 1.18], [55.0, SX.E + 1000, 540, 1.06], [64.0, SX.E + 1010, 500, 1.08], [70, SX.E + 1010, 490, 1.12],
];
const camAt = (t: number) => {
  let i = 0;
  while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++;
  const [t0, x0, y0, z0] = CAM[i];
  const [t1, x1, y1, z1] = CAM[i + 1];
  const k = inOut(clamp((t - t0) / (t1 - t0)));
  return {x: lerp(x0, x1, k), y: lerp(y0, y1, k), z: lerp(z0, z1, k)};
};

/* ------------------------------------------------------------------ HUD (screen space) */
type Hud = {t0: number; t1: number; items: {label: string; v: (t: number) => string; x: number}[]};
const n0 = (s: string) => () => s;
const HUD: Hud[] = [
  {t0: 0, t1: 2.25, items: [{label: 'YOUR NET WORTH', x: 960, v: (t) => (t < 1.5 ? money(lerp(948000, FINAL, out(clamp(t / 1.5)))) : money(3000 + (FINAL - 3000) * Math.pow(1 - clamp((t - 1.5) / 0.7), 3)))}]},
  {t0: 2.25, t1: 8.3, items: [{label: 'INCOME / MONTH', x: 960, v: n0('$3,000')}]},
  {t0: 8.3, t1: 15.8, items: [{label: 'LEFT THIS MONTH', x: 960, v: (t) => money(3000 - 100 * landed(t))}]},
  {t0: 15.8, t1: 29.8, items: [{label: 'SAVED', x: 760, v: n0('$0')}, {label: 'MONTHS', x: 1160, v: (t) => String(monthsShown(t))}]},
  {t0: 29.8, t1: 39.0, items: [{label: 'SAVED / MONTH', x: 960, v: (t) => money(300 * p(t, 32.6, 33.4))}]},
  {t0: 39.0, t1: 46.8, items: [{label: 'SAVED / MONTH', x: 760, v: n0('$300')}, {label: 'LEFT TO SPEND', x: 1160, v: (t) => money(lerp(3000, 2700, p(t, 40.6, 41.4)))}]},
  {t0: 46.8, t1: 53.4, items: [{label: 'SAVED · YEAR 1', x: 960, v: (t) => money(MODEL[Math.round(12 * p(t, 47.4, 51.8, (x) => x))])}]},
  {t0: 53.4, t1: 66.0, items: [{label: 'YOUR MONEY', x: 760, v: (t) => money(modelAt(curveMonths(t)))}, {label: 'YEAR', x: 1160, v: (t) => String(Math.floor(curveMonths(t) / 12))}]},
];

/* ------------------------------------------------------------------ scene A: income → spent */
// 30 blocks = $3,000. Stack: 6 columns × 5 rows. Taken top-first.
const STACK_X = 630;
const BUCKETS = [
  {label: 'RENT', x: 1060, n: 12, t: 9.0},
  {label: 'BILLS', x: 1240, n: 4, t: 10.4},
  {label: 'FOOD', x: 1420, n: 5, t: 11.6},
  {label: 'TRANSPORT', x: 1600, n: 3, t: 12.3},
  {label: 'TREATS', x: 1780, n: 6, t: 13.0},
];
const BLOCKS = (() => {
  const pos = range(30).map((i) => ({sx: STACK_X + (i % 5) * 66, sy: FLOOR - 22 - Math.floor(i / 5) * 32}));
  const order = range(30).reverse(); // top-right first
  const res: {sx: number; sy: number; bx: number; by: number; t0: number}[] = new Array(30);
  let k = 0;
  BUCKETS.forEach((b) => {
    for (let j = 0; j < b.n; j++) {
      const i = order[k++];
      res[i] = {...pos[i], bx: b.x + ((j % 2) - 0.5) * 50, by: FLOOR - 20 - Math.floor(j / 2) * 18, t0: b.t + j * 0.07};
    }
  });
  return res;
})();
const FLY = 0.55;
const landed = (t: number) => BLOCKS.filter((b) => t >= b.t0 + FLY).length;

const SceneA: React.FC<{t: number}> = ({t}) => {
  const rew = t < 1.5 ? t : 1.5 - (t - 1.5) * 2.2; // rain time, rewinding
  const house = 1 - p(t, 1.4, 2.1);
  return (
    <g>
      {/* hook: the future */}
      {house > 0.01 && (
        <g opacity={house} stroke={WHITE} strokeWidth={4} fill="none" filter="url(#pfGlow)">
          <path d={`M1020,${FLOOR} V610 L1180,500 L1340,610 V${FLOOR}`} />
          <path d={`M1145,${FLOOR} V700 H1215 V${FLOOR}`} />
          <rect x={1060} y={640} width={60} height={50} />
          <rect x={1240} y={640} width={60} height={50} />
          <path d={`M1400,${FLOOR - 18} h230 q-10,-40 -60,-46 l-30,-34 h-80 l-40,34 q-20,4 -20,46 z`} />
          <circle cx={1450} cy={FLOOR - 14} r={18} fill="#000" />
          <circle cx={1585} cy={FLOOR - 14} r={18} fill="#000" />
        </g>
      )}
      {t < 2.6 && range(34).map((i) => {
        const x = 300 + hash(i) * 1400;
        const sp = 260 + hash(i + 9) * 260;
        const y = -80 + ((rew * sp + hash(i + 3) * 900) % 900);
        return <Bill key={i} x={x} y={y} r={hash(i + 5) * 360 + rew * 120 * (hash(i + 7) - 0.5)} s={0.8} o={(1 - p(t, 2.0, 2.5)) * 0.9} />;
      })}
      <Orb x={520} t={t} tag="$3,000" sub="PER MONTH" cheer={1 - p(t, 1.3, 1.8)} />
      {/* the stack */}
      {BLOCKS.map((b, i) => {
        const pop = p(t, 3.0 + i * 0.035, 3.35 + i * 0.035, snap);
        if (pop <= 0) return null;
        const f = clamp((t - b.t0) / FLY);
        const e = inOut(f);
        const x = lerp(b.sx, b.bx, e);
        const y = lerp(b.sy, b.by, e) - Math.sin(Math.PI * f) * 220;
        return <Bill key={i} x={x} y={y} s={pop * 0.95} r={Math.sin(Math.PI * f) * 30} />;
      })}
      {/* buckets */}
      {BUCKETS.map((b, i) => {
        const o = p(t, 8.0 + i * 0.12, 8.5 + i * 0.12);
        const hit = Math.max(0, 1 - Math.abs(t - (b.t + FLY + 0.1)) * 4);
        return (
          <g key={b.label} opacity={o} transform={`translate(0 ${(1 - o) * 30})`}>
            <path d={`M${b.x - 82},${FLOOR - 140} L${b.x - 70},${FLOOR} H${b.x + 70} L${b.x + 82},${FLOOR - 140}`} fill="none" stroke={WHITE} strokeWidth={3.5 + hit * 2} filter="url(#pfGlow)" />
            <Tx x={b.x} y={FLOOR + 44} s={17} w={700} c={GREY} ls={3}>{b.label}</Tx>
            <Tx x={b.x} y={FLOOR - 160} s={20} w={800} c={WHITE} o={p(t, b.t + 0.3, b.t + 0.7)}>{'−' + money(b.n * 100)}</Tx>
          </g>
        );
      })}
      {/* "I'll save what's left" */}
      {(() => {
        const o = p(t, 5.6, 6.1) * (1 - p(t, 8.6, 9.0));
        return o > 0 ? (
          <g opacity={o}>
            <line x1={560} y1={520} x2={640} y2={430} stroke={WHITE} strokeWidth={2} strokeDasharray="6 7" />
            <Pill x={720} y={410} text="I'LL SAVE WHAT'S LEFT" o={o} />
          </g>
        ) : null;
      })()}
      {/* nothing left */}
      {(() => {
        const o = p(t, 14.3, 14.8, snap);
        return o > 0 ? (
          <g opacity={clamp(o)} transform={`translate(${STACK_X + 132} 600) scale(${o})`}>
            <circle r={34} fill="none" stroke={WHITE} strokeWidth={3.5} filter="url(#pfGlow)" />
            <path d="M-13,-13 L13,13 M13,-13 L-13,13" stroke={WHITE} strokeWidth={3.5} />
            <Tx x={0} y={78} s={22} w={800} ls={2}>NOTHING LEFT</Tx>
          </g>
        ) : null;
      })()}
    </g>
  );
};

/* ------------------------------------------------------------------ scene B: 12 months of $0 */
const MONTH_T = (() => {
  const gaps = [0, 0.7, 0.6, 0.5, 0.45, 0.4, 0.35, 0.32, 0.3, 0.3, 0.3, 0.3];
  let acc = 16.4;
  return gaps.map((g) => (acc += g));
})();
const monthsShown = (t: number) => MONTH_T.filter((m) => t >= m).length;

const SceneB: React.FC<{t: number}> = ({t}) => (
  <g>
    <Orb x={300} t={t} tag="$3,000" sub="PER MONTH" />
    {range(12).map((i) => {
      const x = 560 + (i % 6) * 200;
      const y = 250 + Math.floor(i / 6) * 200;
      const o = p(t, 15.9 + i * 0.04, 16.3 + i * 0.04);
      const on = p(t, MONTH_T[i], MONTH_T[i] + 0.25, snap);
      return (
        <g key={i} opacity={o}>
          <rect x={x} y={y} width={170} height={150} rx={14} fill={on > 0 ? '#151515' : 'none'} stroke={on > 0 ? WHITE : DIM} strokeWidth={on > 0 ? 3 : 2} filter={on > 0 ? 'url(#pfGlow)' : undefined} />
          <Tx x={x + 85} y={y + 40} s={14} w={700} c={GREY} ls={3}>{`MONTH ${i + 1}`}</Tx>
          <g transform={`translate(${x + 85} ${y + 102}) scale(${on})`}><Tx x={0} y={0} s={46} w={800} glow>$0</Tx></g>
        </g>
      );
    })}
    <Pill x={1160} y={720} text="12 MONTHS · $0 SAVED" o={p(t, 21.0, 21.4)} />
  </g>
);

/* ------------------------------------------------------------------ scene C: the order */
const SLOT = [260, 560, 860, 1160, 1460, 1760];
const NODE_Y = 560;
const NODES = ['PAYDAY', 'RENT', 'BILLS', 'FOOD', 'WANTS', 'SAVINGS'];
const SHARE = [0, 0.4, 0.13, 0.17, 0.3, 0];
const FLIP0 = 30.4;
const nodePos = (j: number, t: number) => {
  if (j === 0) return {x: SLOT[0], y: NODE_Y};
  if (j === 5) {
    const k = p(t, FLIP0, FLIP0 + 1.4, inOut);
    return {x: lerp(SLOT[5], SLOT[1], k), y: NODE_Y - Math.sin(Math.PI * k) * 260};
  }
  const k = p(t, FLIP0 + 0.5, FLIP0 + 1.3, inOut);
  return {x: lerp(SLOT[j], SLOT[j + 1], k), y: NODE_Y};
};
const SPEED = 520;
const SceneC: React.FC<{t: number}> = ({t}) => {
  const flipped = t >= FLIP0 + 1.4;
  const nodesO = p(t, 22.8, 23.6);
  const parts: React.ReactNode[] = [];
  for (let k = 0; k < 140; k++) {
    const te = 23.4 + k * 0.11;
    if (te > 38.6 || te > t) break;
    const after = te >= FLIP0 + 1.5;
    const r = hash(k * 3.1);
    let j: number;
    if (after && r < 0.1) j = 5;
    else {
      const rr = after ? (r - 0.1) / 0.9 : r;
      let acc = 0;
      j = 4;
      for (let q = 1; q <= 4; q++) {
        acc += SHARE[q];
        if (rr < acc) { j = q; break; }
      }
    }
    if (!after && te > FLIP0 - 1.0) continue; // flow pauses for the flip
    const tx = nodePos(j, t).x;
    const x = SLOT[0] + (t - te) * SPEED;
    const arrive = (tx - SLOT[0]) / SPEED;
    const age = t - te - arrive;
    if (age > 0.35) continue;
    const s = age > 0 ? 1 - age / 0.35 : 1;
    const yy = NODE_Y + Math.sin(k * 1.7 + t * 6) * 6;
    parts.push(<circle key={k} cx={Math.min(x, tx)} cy={yy} r={9 * s} fill={WHITE} filter="url(#pfGlow)" />);
  }
  const savFill = p(t, 32.8, 38.2, (x) => x);
  return (
    <g opacity={nodesO}>
      <Spot x={SLOT[0]} o={0.6} />
      <line x1={SLOT[0]} y1={NODE_Y} x2={SLOT[5]} y2={NODE_Y} stroke={DIM} strokeWidth={3} strokeDasharray="10 10" />
      {parts}
      {NODES.map((nm, j) => {
        const {x, y} = nodePos(j, t);
        const sav = j === 5;
        const lit = sav ? p(t, FLIP0 + 1.3, FLIP0 + 1.8) : 1;
        const w = 190;
        return (
          <g key={nm} transform={`translate(${x} ${y})`}>
            <rect x={-w / 2} y={-62} width={w} height={124} rx={18} fill={j === 0 ? WHITE : '#0d0d0d'} stroke={sav && lit < 1 ? GREY : WHITE} strokeWidth={3} strokeDasharray={sav && lit < 0.5 ? '9 8' : undefined} filter="url(#pfGlow)" opacity={sav ? 0.55 + 0.45 * lit : 1} />
            {sav && <rect x={-w / 2 + 8} y={54 - 108 * savFill} width={w - 16} height={108 * savFill} rx={10} fill={WHITE} opacity={0.22} />}
            <Tx x={0} y={j === 0 ? -6 : 8} s={j === 0 ? 34 : 20} w={800} c={j === 0 ? '#111' : sav ? (lit > 0.5 ? WHITE : GREY) : WHITE} ls={j === 0 ? 0 : 3}>{j === 0 ? '$3,000' : nm}</Tx>
            {j === 0 && <Tx x={0} y={28} s={14} w={700} c="#444" ls={3}>PAYDAY</Tx>}
            {sav && (
              <g opacity={lit}>
                <rect x={-14} y={-50} width={28} height={20} rx={4} fill="none" stroke={WHITE} strokeWidth={2.4} />
                <path d="M-8,-50 v-7 a8,8 0 0 1 16,0 v7" fill="none" stroke={WHITE} strokeWidth={2.4} />
              </g>
            )}
            {sav && <Tx x={0} y={102} s={20} w={800} c={lit > 0.5 ? WHITE : GREY} ls={2}>{lit > 0.5 ? (savFill > 0 ? '10% FIRST' : '10%') : '$0'}</Tx>}
          </g>
        );
      })}
      <Pill x={1010} y={260} text="ORDER MATTERS" o={p(t, 25.4, 25.8) * (1 - p(t, 29.6, 30.0))} />
      {(() => {
        const o = p(t, 33.8, 34.3, snap);
        return o > 0 ? (
          <g opacity={clamp(o)} transform={`translate(1500 210) scale(${0.8 + 0.2 * o})`}>
            <rect x={-200} y={-80} width={400} height={160} rx={22} fill="#0d0d0d" stroke={WHITE} strokeWidth={3} filter="url(#pfGlow)" />
            <Tx x={-170} y={-36} s={15} w={700} c={GREY} a="start" ls={3}>AUTO-TRANSFER</Tx>
            <Tx x={-170} y={14} s={36} w={800} a="start">$300 → SAVINGS</Tx>
            <Tx x={-170} y={52} s={15} w={700} c={GREY} a="start" ls={3}>EVERY PAYDAY</Tx>
            <circle cx={150} cy={-36} r={20} fill={WHITE} />
            <path d="M140,-36 l7,7 l13,-14" fill="none" stroke="#111" strokeWidth={3.5} />
          </g>
        ) : null;
      })()}
      <Pill x={760} y={260} text="AUTOMATIC" o={p(t, 34.4, 34.8) * (1 - p(t, 38.4, 38.8))} />
    </g>
  );
};

/* ------------------------------------------------------------------ scene D: you barely notice */
const SceneD: React.FC<{t: number}> = ({t}) => {
  const sw = p(t, 40.6, 41.4);
  const needle = p(t, 42.6, 44.0, snap) * 0.08 + Math.sin(t * 5) * 0.006 * p(t, 43, 44);
  const ang = Math.PI * (1 - needle);
  const gx = 1420;
  const gy = 620;
  return (
    <g>
      <Orb x={380} t={t} tag={sw < 0.5 ? '$3,000' : '$2,700'} sub={sw < 0.5 ? 'PER MONTH' : 'TO SPEND'} />
      <g opacity={p(t, 39.2, 39.8)}>
        <rect x={640} y={330} width={300} height={360} rx={34} fill="#0b0b0b" stroke={WHITE} strokeWidth={3.5} filter="url(#pfGlow)" />
        <rect x={750} y={348} width={80} height={10} rx={5} fill={DIM} />
        <Tx x={790} y={450} s={16} w={700} c={GREY} ls={3}>BALANCE</Tx>
        <Tx x={790} y={515} s={56} w={800} glow>{money(lerp(3000, 2700, sw))}</Tx>
        <rect x={680} y={580} width={220} height={60} rx={14} fill="none" stroke={DIM} strokeWidth={2} />
        <Tx x={790} y={618} s={16} w={700} c={GREY} ls={2}>{sw < 0.5 ? 'PAYDAY' : '−$300 SAVED'}</Tx>
      </g>
      <g opacity={p(t, 41.8, 42.4)}>
        <path d={`M${gx - 230},${gy} A230,230 0 0 1 ${gx + 230},${gy}`} fill="none" stroke={DIM} strokeWidth={14} strokeLinecap="round" />
        <path d={`M${gx - 230},${gy} A230,230 0 0 1 ${gx - 230 * Math.cos(Math.PI * needle)},${gy - 230 * Math.sin(Math.PI * needle)}`} fill="none" stroke={WHITE} strokeWidth={14} strokeLinecap="round" filter="url(#pfGlow)" />
        <line x1={gx} y1={gy} x2={gx + 190 * Math.cos(ang)} y2={gy - 190 * Math.sin(ang)} stroke={WHITE} strokeWidth={5} strokeLinecap="round" filter="url(#pfGlow)" />
        <circle cx={gx} cy={gy} r={12} fill={WHITE} />
        <Tx x={gx - 230} y={gy + 50} s={16} w={700} c={GREY} ls={3}>BARELY</Tx>
        <Tx x={gx + 230} y={gy + 50} s={16} w={700} c={GREY} ls={3}>A LOT</Tx>
        <Pill x={gx} y={300} text="HOW MUCH YOU NOTICE" o={p(t, 42.2, 42.6)} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ scene E: compound */
const OX = 300;
const OY = 780;
const CW = 1350;
const CH = 540;
const curveMonths = (t: number) => (t < 54 ? 12 * p(t, 47.4, 51.8, (x) => x) : 12 + 468 * clamp((t - 54) / 9.6) ** 1.15);
const SceneE: React.FC<{t: number}> = ({t}) => {
  const bars = 1 - p(t, 53.2, 54.0);
  const curveO = p(t, 53.4, 54.2);
  const m = curveMonths(t);
  const Y1 = 3714 * 1.12;
  const pts: string[] = [];
  const steps = Math.max(2, Math.ceil(m / 2));
  for (let i = 0; i <= steps; i++) {
    const mm = (m * i) / steps;
    pts.push(`${(OX + (mm / 480) * CW).toFixed(1)},${(OY - (modelAt(mm) / FINAL) * CH).toFixed(1)}`);
  }
  const tipX = OX + (m / 480) * CW;
  const tipY = OY - (modelAt(m) / FINAL) * CH;
  const end = p(t, 64.0, 65.0);
  return (
    <g>
      {/* axes */}
      <g opacity={p(t, 46.9, 47.4)}>
        <line x1={OX} y1={OY} x2={OX + CW + 60} y2={OY} stroke={GREY} strokeWidth={2.5} />
        <line x1={OX} y1={OY} x2={OX} y2={OY - CH - 40} stroke={GREY} strokeWidth={2.5} />
      </g>
      {bars > 0 && (
        <g opacity={bars * p(t, 46.9, 47.4)}>
          {range(12).map((i) => {
            const g = p(t, 47.4 + (i * 4.4) / 12, 47.75 + (i * 4.4) / 12, snap);
            const h = (MODEL[i + 1] / Y1) * 440 * g;
            const x = OX + 40 + i * 104;
            return (
              <g key={i}>
                <rect x={x} y={OY - h} width={70} height={h} rx={6} fill={WHITE} filter="url(#pfGlow)" opacity={clamp(g * 2)} />
                <Tx x={x + 35} y={OY + 36} s={15} w={700} c={GREY} ls={1}>{String(i + 1)}</Tx>
              </g>
            );
          })}
          <Tx x={OX + 660} y={OY + 76} s={15} w={700} c={GREY} ls={4}>MONTHS</Tx>
        </g>
      )}
      {curveO > 0 && (
        <g opacity={curveO}>
          {[10, 20, 30, 40].map((y) => {
            const x = OX + (y / 40) * CW;
            const on = p(t, 54 + 9.6 * Math.pow((y * 12 - 12) / 468, 1 / 1.15), 54.4 + 9.6 * Math.pow((y * 12 - 12) / 468, 1 / 1.15));
            return (
              <g key={y}>
                <line x1={x} y1={OY} x2={x} y2={OY + 12} stroke={GREY} strokeWidth={2} />
                <Tx x={x} y={OY + 40} s={15} w={700} c={GREY} ls={2}>{`YEAR ${y}`}</Tx>
                {on > 0 && y < 40 && <Tx x={x} y={OY - (MODEL[y * 12] / FINAL) * CH - 26} s={20} w={800} o={on * (1 - end * 0.6)}>{money(MODEL[y * 12])}</Tx>}
              </g>
            );
          })}
          <polyline points={pts.join(' ')} fill="none" stroke={WHITE} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" filter="url(#pfGlow)" />
          <polygon points={`${OX},${OY} ${pts.join(' ')} ${tipX},${OY}`} fill="url(#pfArea)" />
          <circle cx={tipX} cy={tipY} r={60} fill="url(#pfHalo)" />
          <Tx x={OX + 20} y={OY + 100} s={14} w={600} c={GREY} a="start" ls={2}>$300 A MONTH, RAISED 3% A YEAR · 7% AVERAGE ANNUAL RETURN · ILLUSTRATION, NOT ADVICE</Tx>
        </g>
      )}
      <Orb x={t < 53.2 ? OX + CW + 230 : lerp(OX + CW + 230, tipX, p(t, 53.2, 54.4))} y={t < 53.2 ? FLOOR : lerp(FLOOR, tipY + 30, p(t, 53.2, 54.4))} t={t} tag={end > 0.5 ? '$1M+' : '$300'} sub={end > 0.5 ? 'NET WORTH' : 'PER MONTH'} spot={t < 54.2} s={t < 53.2 ? 1 : lerp(1, 0.7, p(t, 53.2, 54.4))} cheer={end} />
      {end > 0 && range(26).map((i) => {
        const sp = 220 + hash(i + 2) * 200;
        const tt = t - 64 + hash(i) * 3;
        return <Bill key={i} x={tipX - 500 + hash(i + 4) * 700} y={-300 + ((tt * sp) % 900)} r={hash(i + 6) * 360 + t * 60} s={0.7} o={end * 0.8} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ main */
const World: React.FC<{t: number}> = ({t}) => {
  const vis = (a: number, b: number, x0: number) => {
    if (t < a - 1.2 || t > b + 1.2) return null;
    return x0;
  };
  return (
    <>
      {vis(0, 15.8, SX.A) !== null && <g transform={`translate(${SX.A} 0)`} opacity={1 - p(t, 15.6, 16.4)}><SceneA t={t} /></g>}
      {vis(15.8, 22.8, SX.B) !== null && <g transform={`translate(${SX.B} 0)`} opacity={p(t, 15.3, 16.0) * (1 - p(t, 22.6, 23.3))}><SceneB t={t} /></g>}
      {vis(22.6, 38.8, SX.C) !== null && <g transform={`translate(${SX.C} 0)`} opacity={1 - p(t, 38.8, 39.4)}><SceneC t={t} /></g>}
      {vis(38.8, 46.8, SX.D) !== null && <g transform={`translate(${SX.D} 0)`} opacity={p(t, 38.6, 39.2) * (1 - p(t, 46.6, 47.2))}><SceneD t={t} /></g>}
      {t > 45.6 && <g transform={`translate(${SX.E} 0)`} opacity={p(t, 46.4, 47.0)}><SceneE t={t} /></g>}
    </>
  );
};

export const PayFirst: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = toOrig(frame / fps);
  const cam = camAt(t);
  const shake = t > 1.5 && t < 2.3 ? Math.sin(t * 90) * 4 * (1 - (t - 1.5) / 0.8) : 0;
  const endFade = p(t, 69.6, 70.4, inOut);
  const tag = p(t, 65.4, 66.0, snap);
  return (
    <AbsoluteFill style={{backgroundColor: '#050505'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="pfGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={7} result="b" />
            <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.8 0" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="pfGlowS" x="-30%" y="-60%" width="160%" height="220%">
            <feGaussianBlur stdDeviation={9} result="b" />
            <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" />
            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="pfCone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.13} /><stop offset={1} stopColor="#fff" stopOpacity={0.015} /></linearGradient>
          <radialGradient id="pfPool"><stop offset={0} stopColor="#fff" stopOpacity={0.16} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
          <radialGradient id="pfHalo"><stop offset={0} stopColor="#fff" stopOpacity={0.45} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
          <linearGradient id="pfArea" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.14} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></linearGradient>
          <radialGradient id="pfVig" cx="50%" cy="45%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.75} /></radialGradient>
          <pattern id="pfDots" width={44} height={44} patternUnits="userSpaceOnUse"><circle cx={22} cy={22} r={1.6} fill="#fff" opacity={0.07} /></pattern>
        </defs>
        <g transform={`translate(${W / 2 + shake} ${H / 2}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          <rect x={-2000} y={-1500} width={14400} height={4000} fill="url(#pfDots)" />
          <line x1={-2000} y1={FLOOR} x2={12400} y2={FLOOR} stroke="#fff" strokeOpacity={0.28} strokeWidth={2} strokeDasharray="12 12" />
          <World t={t} />
        </g>
        {/* HUD */}
        {HUD.map((h, i) => {
          const o = p(t, h.t0 - 0.05, h.t0 + 0.3) * (1 - p(t, h.t1 - 0.3, h.t1 + 0.05));
          if (o <= 0) return null;
          return (
            <g key={i} opacity={o}>
              {h.items.map((it) => (
                <g key={it.label}>
                  <Tx x={it.x} y={72} s={17} w={700} c={GREY} ls={5}>{it.label}</Tx>
                  <Tx x={it.x} y={140} s={62} w={800} glow>{it.v(t)}</Tx>
                </g>
              ))}
            </g>
          );
        })}
        {/* finale */}
        {t > 65.2 && (
          <g opacity={1 - endFade}>
            <g transform={`translate(960 92) scale(${0.9 + 0.1 * tag})`} opacity={clamp(tag)}>
              <Tx x={0} y={0} s={46} w={800} ls={4} glow>PAY YOURSELF FIRST.</Tx>
            </g>
            <Tx x={960} y={148} s={17} w={700} c={GREY} ls={5} o={clamp(tag)}>YOUR MONEY</Tx>
            <Tx x={960} y={206} s={54} w={800} o={clamp(tag)} glow>{money(FINAL) + '+'}</Tx>
          </g>
        )}
        <rect width={W} height={H} fill="url(#pfVig)" />
        {/* end card */}
        {endFade > 0 && (
          <g opacity={endFade}>
            <rect width={W} height={H} fill="#050505" />
          </g>
        )}
      </svg>
      {endFade > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, 70.2, 71.0)}}>
          <Img src={staticFile('payfirst/crown.png')} style={{width: 220, height: 220, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, 70.2, 71.4)})`}} />
          <div style={{fontFamily: FONT, color: WHITE, fontSize: 40, fontWeight: 800, marginTop: 18}}>Tk♛</div>
          <div style={{fontFamily: FONT, color: GREY, fontSize: 18, fontWeight: 700, letterSpacing: 8, marginTop: 10}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile('payfirst/final.wav')} />}
    </AbsoluteFill>
  );
};
