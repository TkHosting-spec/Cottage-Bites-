import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Easing, interpolate} from 'remotion';

/**
 * WEALTH IS QUIETER THAN YOU THINK — v2, in the "monochrome glow" genre of the client's references
 * (one continuous camera, glowing line-art, live counters, a closing tagline), made ours:
 * Tk♛ brand palette (Obsidian / Graphite / Silver / Electric Blue), a twinkling parallax starfield instead of a dot grid,
 * two orb characters (no human figures): a flashy silver orb that LOOKS wealthy and a quiet blue orb that BUILDS wealth,
 * a crown watermark and a crown brand card. Timed to the Manus voiceover (Charon) placed at the brief's timestamps.
 */
export const Q2_DURATION = 73;
const W = 1080;
const H = 1920;
const SERIF = '"Prata", Georgia, serif';
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const FLOOR = 1150;
const C = {bg: '#090B10', graphite: '#171D29', panel: '#11161F', silver: '#D9E3F2', mute: '#8A96AD', dim: '#3E4A60', blue: '#397DFF', blue2: '#8DB5FF', white: '#F5F8FD'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const snap = Easing.bezier(0.3, 1.5, 0.5, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
const lin = (x: number) => x;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const money = (v: number) => (v < 0 ? '−$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US');
const win = (t: number, a: number, b: number, f = 0.4) => p(t, a, a + f) * (1 - p(t, b - f, b));

/* ------------------------------------------------------------ primitives */
const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; serif?: boolean; glow?: boolean; children: React.ReactNode}> = ({x, y, s, w = 600, c = C.silver, a = 'middle', ls = 0, o = 1, serif, glow, children}) => (
  <text x={x} y={y} fontFamily={serif ? SERIF : SANS} fontSize={s} fontWeight={serif ? 400 : w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o} filter={glow ? 'url(#g2S)' : undefined}>{children}</text>
);
const Pill: React.FC<{x: number; y: number; text: string; o?: number; blue?: boolean; s?: number}> = ({x, y, text, o = 1, blue, s = 26}) => {
  const w = text.length * s * 0.62 + 64;
  return o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * o})`}>
      <rect x={-w / 2} y={-s} width={w} height={s * 2} rx={s} fill={blue ? C.blue : C.silver} filter="url(#g2)" />
      <Tx x={0} y={s * 0.36} s={s} w={700} c={blue ? C.white : C.bg} ls={s * 0.1}>{text}</Tx>
    </g>
  );
};
const Spot: React.FC<{x: number; o?: number; w1?: number; blue?: boolean; floor?: number}> = ({x, o = 1, w1 = 300, blue, floor = FLOOR}) => (
  <g opacity={o}>
    <polygon points={`${x - 70},-200 ${x + 70},-200 ${x + w1},${floor} ${x - w1},${floor}`} fill={blue ? 'url(#g2ConeB)' : 'url(#g2Cone)'} />
    <ellipse cx={x} cy={floor} rx={w1 * 0.95} ry={32} fill={blue ? 'url(#g2PoolB)' : 'url(#g2Pool)'} />
  </g>
);
/** the two characters: orbs wearing price tags */
const Orb: React.FC<{x: number; y?: number; t: number; tag: string; sub: string; blue?: boolean; o?: number; s?: number; spot?: number; cheer?: number; thought?: React.ReactNode}> = ({x, y = FLOOR, t, tag, sub, blue, o = 1, s = 1, spot = 1, cheer = 0, thought}) => {
  const bob = Math.sin(t * 2.1 + (blue ? 1 : 0)) * 5 - cheer * Math.abs(Math.sin(t * 7)) * 16;
  const col = blue ? C.blue2 : C.white;
  return (
    <g opacity={o}>
      {spot > 0 && <Spot x={x} o={spot} blue={blue} floor={y} />}
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <ellipse rx={74} ry={10} fill="#fff" opacity={0.12} />
        <g transform={`translate(0 ${bob})`}>
          <circle cy={-200} r={130} fill={blue ? 'url(#g2HaloB)' : 'url(#g2Halo)'} opacity={0.8 + cheer * 0.2} />
          <circle cy={-200} r={50} fill={blue ? 'url(#g2OrbB)' : 'url(#g2OrbS)'} filter="url(#g2)" />
          <line x1={0} y1={-150} x2={0} y2={-116} stroke={col} strokeWidth={3} />
          <circle cy={-112} r={5} fill="none" stroke={col} strokeWidth={2.5} />
          <g transform={`rotate(${Math.sin(t * 1.7) * 3} 0 -108)`}>
            <path d="M-86,-104 L86,-104 L86,-26 Q86,-16 76,-16 L-76,-16 Q-86,-16 -86,-26 Z" fill={blue ? C.blue : C.silver} filter="url(#g2)" />
            <Tx x={0} y={-58} s={30} w={800} c={blue ? C.white : C.bg}>{tag}</Tx>
            <Tx x={0} y={-31} s={13} w={700} c={blue ? '#D6E4FF' : '#4A5568'} ls={3}>{sub}</Tx>
          </g>
        </g>
        {thought}
      </g>
    </g>
  );
};
const Icon: React.FC<{k: string; x: number; y: number; s?: number; c?: string; o?: number}> = ({k, x, y, s = 1, c = C.silver, o = 1}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 3 / s, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const sh: Record<string, React.ReactNode> = {
    watch: <><circle r={16} {...st} /><path d="M0,-8 V0 L6,4 M-8,-15 L-6,-26 H6 L8,-15 M-8,15 L-6,26 H6 L8,15" {...st} /></>,
    bag: <><path d="M-18,-8 H18 L22,24 H-22 Z" {...st} /><path d="M-9,-8 V-14 A9,9 0 0 1 9,-14 V-8" {...st} /></>,
    car: <><path d="M-26,8 V0 L-18,-10 H16 L24,0 V8 Z" {...st} /><circle cx={-14} cy={10} r={5} {...st} /><circle cx={14} cy={10} r={5} {...st} /></>,
    ring: <><circle cy={6} r={14} {...st} /><path d="M-8,-12 L0,-22 L8,-12 L0,-6 Z" {...st} /></>,
    house: <><path d="M-22,-2 L0,-22 L22,-2 V22 H-22 Z" {...st} /><path d="M-6,22 V8 H6 V22" {...st} /></>,
    chart: <><path d="M-22,22 V-22 M-22,22 H22" {...st} /><path d="M-16,12 L-6,2 L4,8 L18,-12" {...st} /></>,
    shop: <><path d="M-22,-6 H22 L18,-20 H-18 Z M-20,-6 V22 H20 V-6" {...st} /><path d="M-6,22 V8 H6 V22" {...st} /></>,
    heart: <path d="M0,16 C-22,2 -18,-16 -6,-14 C-2,-13 0,-9 0,-7 C0,-9 2,-13 6,-14 C18,-16 22,2 0,16 Z" {...st} />,
    receipt: <><path d="M-14,-22 H14 V22 L8,18 L2,22 L-4,18 L-10,22 L-14,18 Z" {...st} /><path d="M-8,-10 H8 M-8,-2 H8 M-8,6 H2" {...st} /></>,
  };
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter="url(#g2)">{sh[k]}</g>;
};
const Tile: React.FC<{x: number; y: number; k: string; label: string; price?: string; blue?: boolean; o?: number; s?: number}> = ({x, y, k, label, price, blue, o = 1, s = 1}) => o <= 0 ? null : (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-80} width={160} height={160} rx={18} fill={C.panel} stroke={blue ? C.blue : C.silver} strokeWidth={2.5} filter="url(#g2)" />
    <Icon k={k} x={0} y={-14} s={1.7} c={blue ? C.blue2 : C.silver} />
    <Tx x={0} y={46} s={17} w={700} c={blue ? C.blue2 : C.mute} ls={2}>{label}</Tx>
    {price && <Tx x={0} y={-96} s={22} w={800} c={blue ? C.blue2 : C.silver}>{price}</Tx>}
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 34, o = 1}) => (
  <g opacity={o}><ellipse cx={x} cy={y + r * 0.18} rx={r} ry={r * 0.32} fill="#1F4FB8" /><ellipse cx={x} cy={y} rx={r} ry={r * 0.32} fill="url(#g2CoinB)" stroke={C.blue2} strokeWidth={1.5} /></g>
);
const Floor: React.FC<{x0?: number; x1?: number; y?: number}> = ({x0 = -400, x1 = 1480, y = FLOOR}) => <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeOpacity={0.3} strokeWidth={2} strokeDasharray="12 12" />;
const Flashes: React.FC<{t: number; x: number; y: number; on: number}> = ({t, x, y, on}) => (
  <g opacity={on}>{range(10).map((i) => {
    const ph = (t * 1.6 + hash(i)) % 1; const k = ph < 0.12 ? 1 - ph / 0.12 : 0;
    const fx = x + (hash(i * 3) - 0.5) * 520, fy = y + (hash(i * 5) - 0.5) * 520;
    return k > 0 ? <g key={i}><circle cx={fx} cy={fy} r={58 * k} fill={C.white} opacity={0.18 * k} /><path d={`M${fx - 24},${fy} L${fx + 24},${fy} M${fx},${fy - 24} L${fx},${fy + 24}`} stroke={C.white} strokeWidth={3} opacity={k} /></g> : null;
  })}</g>
);

/* ------------------------------------------------------------ starfield (our signature: replaces the dot grid) */
const STARS = range(260).map((i) => ({x: hash(i * 1.7), y: hash(i * 3.3), z: 0.15 + hash(i * 5.9) * 0.85, r: 0.6 + hash(i * 7.1) * 1.8, ph: hash(i * 9.3) * 6.28, sp: hash(i * 2.2) > 0.93, blue: hash(i * 4.4) > 0.88}));
const Starfield: React.FC<{t: number; cx: number; cy: number}> = ({t, cx, cy}) => (
  <g>
    {STARS.map((s, i) => {
      const x = (((s.x * W * 3 - cx * s.z * 0.35) % (W * 1.2)) + W * 1.2) % (W * 1.2) - W * 0.1;
      const y = (((s.y * H * 1.6 - cy * s.z * 0.25) % (H * 1.1)) + H * 1.1) % (H * 1.1) - H * 0.05;
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.z * 1.6) + s.ph));
      const col = s.blue ? C.blue2 : C.silver, r = s.r * (0.6 + s.z);
      if (s.sp) { const q = r * 4.5 * (0.7 + 0.3 * tw); return <path key={i} d={`M${x},${y - q} L${x + q * .18},${y} L${x},${y + q} L${x - q * .18},${y} Z M${x - q},${y} L${x},${y + q * .18} L${x + q},${y} L${x},${y - q * .18} Z`} fill={col} opacity={tw * 0.9} />; }
      return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={tw * (0.25 + s.z * 0.6)} />;
    })}
    {/* an occasional shooting star */}
    {range(3).map((k) => { const T = 9 + k * 23, a = clamp((t - T) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 200 + k * 260, y0 = 260 + k * 140; const x = x0 + a * 520, y = y0 + a * 260; return <line key={k} x1={x - 120} y1={y - 60} x2={x} y2={y} stroke={C.silver} strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.8} />; })}
  </g>
);

/* ------------------------------------------------------------ camera */
const SX = {A: 0, C: 1600, D: 3200, E: 4800, F: 6400, G: 8000};
const CAM: [number, number, number, number][] = [
  [0, 290, 860, 1.6], [4.3, 300, 860, 1.55], [6.2, 540, 740, 1.12], [10, 540, 740, 1.12], [12.6, 540, 700, 1.08], [19.4, 540, 660, 1.04],
  [20.2, SX.C + 540, 760, 1.12], [29.4, SX.C + 540, 740, 1.15],
  [30.2, SX.D + 540, 760, 1.1], [32.6, SX.D + 540, 760, 1.1], [34.4, SX.D + 540, 1380, 1.0], [40.6, SX.D + 540, 1420, 1.0],
  [41.4, SX.E + 540, 740, 1.1], [51.7, SX.E + 540, 720, 1.1],
  [52.5, SX.F + 540, 900, 1.05], [62.4, SX.F + 540, 880, 1.07],
  [63.3, SX.G + 540, 800, 1.12], [70, SX.G + 540, 760, 1.06], [73, SX.G + 540, 760, 1.06],
];
const camAt = (t: number) => {
  let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++;
  const [t0, x0, y0, z0] = CAM[i], [t1, x1, y1, z1] = CAM[i + 1], k = inOut(clamp((t - t0) / (t1 - t0)));
  return {x: lerp(x0, x1, k), y: lerp(y0, y1, k), z: lerp(z0, z1, k)};
};

/* ------------------------------------------------------------ HUD */
type HudItem = {label: string; x: number; v: (t: number) => string; blue?: boolean};
const HUD: {t0: number; t1: number; items: HudItem[]}[] = [
  {t0: 0.2, t1: 4.6, items: [{label: 'LOOKS WEALTHY', x: 540, v: (t) => money(lerp(12000, 84000, p(t, 0.4, 4.2, lin)))}]},
  {t0: 4.6, t1: 19.8, items: [
    {label: 'SPENT ON SHOW', x: 300, v: (t) => money(lerp(84000, 131000, p(t, 10.0, 12.4, lin)))},
    {label: 'QUIETLY OWNED', x: 780, blue: true, v: (t) => money(lerp(0, 6200, p(t, 5.0, 9.5, lin)) + lerp(0, 58000, p(t, 12.7, 19.4, lin)))},
  ]},
  {t0: 23.0, t1: 29.8, items: [
    {label: 'ATTENTION', x: 300, v: (t) => (lerp(0.4, 24.8, p(t, 23.0, 28.6, lin))).toFixed(1) + 'K'},
    {label: 'PROGRESS', x: 780, v: () => '$0'},
  ]},
  {t0: 32.8, t1: 40.9, items: [{label: 'BENEATH THE SURFACE', x: 540, blue: true, v: (t) => money(lerp(0, 168000, p(t, 34.0, 40.6, lin)))}]},
  {t0: 59.0, t1: 62.6, items: [{label: 'OPPORTUNITY · 7% A YEAR', x: 540, blue: true, v: (t) => '×' + Math.pow(1.07, 30 * p(t, 59.2, 62.4, lin)).toFixed(1)}]},
];

/* ============================================================ scenes */
// A · 0–20: looking wealthy vs building wealth (same stage)
const SceneA: React.FC<{t: number}> = ({t}) => {
  const lux = [['car', 'CAR', '$62,000'], ['watch', 'WATCH', '$14,000'], ['bag', 'BAG', '$4,800'], ['ring', 'JEWELLERY', '$9,200']] as const;
  const stack = Math.floor(p(t, 5.0, 9.6, lin) * 8);
  const found = [['OWNERSHIP', 12.9], ['DISCIPLINE', 14.6], ['LASTING VALUE', 16.6]] as const;
  const lift = found.reduce((a, [, ft]) => a + 120 * p(t, ft, ft + 0.6, snap), 0);
  const assets = [['house', 'PROPERTY', 13.4], ['chart', 'INDEX FUND', 15.2], ['shop', 'BUSINESS', 17.2]] as const;
  return (
    <g>
      <Floor />
      {/* flashy orb */}
      <Flashes t={t} x={290} y={820} on={1 - p(t, 18.5, 19.8) * 0.6} />
      {lux.map(([k, l, pr], i) => {
        const at = i < 2 ? 0.6 + i * 0.5 : 10.1 + (i - 2) * 0.8; const o = p(t, at, at + 0.5, snap);
        const ang = t * 0.5 + i * 1.57, rx = 250, ry = 120;
        return <Tile key={l} x={290 + Math.cos(ang) * rx} y={760 + Math.sin(ang) * ry} k={k} label={l} price={pr} o={clamp(o)} s={0.78} />;
      })}
      <Orb x={290} t={t} tag={money(lerp(84000, 131000, p(t, 10, 12.4, lin))).replace(',000', 'K').replace('$', '$')} sub="ON DISPLAY" cheer={1 - p(t, 4, 5)} />
      {/* quiet orb, rising on its foundation */}
      <g opacity={p(t, 4.4, 5.6)}>
        {range(stack).map((i) => <Coin key={i} x={640 + (i % 2) * 70} y={FLOOR - 14 - Math.floor(i / 2) * 18} r={30} />)}
        {found.map(([label, ft], i) => { const k = p(t, ft, ft + 0.6, snap); return k > 0 ? <g key={label} transform={`translate(0 ${(1 - k) * 160})`} opacity={clamp(k * 2)}><rect x={630} y={FLOOR - 120 * (i + 1)} width={320} height={112} rx={10} fill={C.panel} stroke={C.blue} strokeWidth={2.5} filter="url(#g2)" /><Tx x={790} y={FLOOR - 120 * (i + 1) + 64} s={22} w={700} c={C.blue2} ls={4}>{label}</Tx></g> : null; })}
        <Orb x={790} y={FLOOR - lift} t={t} tag={lift > 10 ? 'OWNER' : 'BUILDER'} sub="QUIETLY" blue spot={0.55} />
        {assets.map(([k, l, at], i) => <Tile key={l} x={790 + (i - 1) * 180} y={FLOOR - lift - 520} k={k} label={l} blue o={p(t, at, at + 0.5, snap) * (1 - p(t, 19.0, 19.6))} s={0.7} />)}
      </g>
      <Pill x={790} y={FLOOR - 420} text="QUIETLY" blue o={win(t, 5.6, 9.6)} />
      <Pill x={290} y={380} text="APPEARANCES" o={win(t, 10.3, 12.4)} />
    </g>
  );
};

// C · 20–30: the difference isn't visible
const House: React.FC<{x: number; label: string}> = ({x, label}) => (
  <g>
    <path d={`M${x - 190},${FLOOR} V720 L${x},590 L${x + 190},720 V${FLOOR} Z`} fill={C.panel} stroke={C.silver} strokeWidth={3} filter="url(#g2)" />
    {[[-120, 770], [40, 770], [-120, 930], [40, 930]].map(([dx, y], i) => <rect key={i} x={x + dx} y={y} width={80} height={100} rx={6} fill={C.bg} stroke={C.dim} strokeWidth={2} />)}
    <rect x={x - 42} y={FLOOR - 140} width={84} height={140} rx={6} fill={C.bg} stroke={C.dim} strokeWidth={2} />
    <Tx x={x} y={FLOOR + 50} s={18} w={700} c={C.mute} ls={4}>{label}</Tx>
  </g>
);
const SceneC: React.FC<{t: number}> = ({t}) => {
  const sy = kf(t, [22.0, 24.6], [560, FLOOR + 10]);
  const hearts = Math.floor(p(t, 23.2, 28.8, lin) * 24);
  return (
    <g>
      <Floor />
      <House x={290} label="HOUSE A" /><House x={790} label="HOUSE B" />
      <Pill x={540} y={420} text="SAME FROM THE STREET" o={win(t, 20.4, 22.4)} />
      <defs><clipPath id="g2xr"><rect x={-100} y={560} width={1280} height={Math.max(0, sy - 560)} /></clipPath></defs>
      <g clipPath="url(#g2xr)" opacity={1 - p(t, 26.0, 26.6) * 0.75}>
        <rect x={60} y={560} width={960} height={600} fill={C.bg} opacity={0.95} />
        <Tx x={290} y={760} s={20} w={700} c={C.mute} ls={4}>BEHIND THE DOOR</Tx>
        <Tx x={290} y={860} s={58} serif c={C.mute}>{money(-48200)}</Tx>
        <Tx x={290} y={906} s={22} c={C.mute} w={400}>loans · card debt</Tx>
        <Tx x={790} y={760} s={20} w={700} c={C.blue2} ls={4}>BEHIND THE DOOR</Tx>
        <Tx x={790} y={860} s={58} serif c={C.blue2} glow>{money(212000)}</Tx>
        <Tx x={790} y={906} s={22} c={C.blue2} w={400}>savings · investments</Tx>
      </g>
      {t > 21.9 && t < 24.8 && <rect x={40} y={sy - 3} width={1000} height={6} fill={C.blue} filter="url(#g2)" />}
      {range(hearts).map((i) => { const age = t - (23.2 + i * 0.23); return age > 0 && age < 2.6 ? <g key={i} opacity={clamp(1 - age / 2.6)} transform={`translate(${170 + hash(i) * 240} ${700 - age * 230})`}><circle r={30} fill={C.panel} stroke={C.dim} strokeWidth={2} /><Icon k="heart" x={0} y={0} s={0.9} c={C.silver} /></g> : null; })}
      <Pill x={540} y={1330} text="ATTENTION ≠ PROGRESS" blue o={win(t, 26.2, 29.6)} />
    </g>
  );
};

// D · 30–41: the invisible foundation
const LAYERS = [['MONEY RETAINED', 34.6], ['ASSETS ACCUMULATED', 36.2], ['OPPORTUNITIES CREATED', 37.8], ['EXPENSES AVOIDED', 39.2]] as const;
const SceneD: React.FC<{t: number}> = ({t}) => (
  <g>
    <Floor />
<g opacity={1 - p(t, 33.6, 34.6)}>
    <path d={`M${540 - 160},${FLOOR} V960 L540,860 L${540 + 160},960 V${FLOOR} Z`} fill={C.panel} stroke={C.silver} strokeWidth={3} filter="url(#g2)" />
    <Orb x={540} y={860} t={t} tag="OWNER" sub="QUIET" blue s={0.7} spot={0} />
    </g>
    <Pill x={540} y={480} text="THE THINGS NOBODY SEES" o={win(t, 30.6, 33.4)} />
    {LAYERS.map(([name, at], i) => {
      const y = FLOOR + 40 + i * 230, k = p(t, at, at + 1.0, inOut);
      return (
        <g key={name}>
          <rect x={60} y={y} width={960} height={200} rx={16} fill={C.panel} stroke={C.dim} strokeWidth={2} />
          <rect x={60} y={y} width={960 * k} height={200} rx={16} fill={i === 3 ? '#1F4FB8' : C.graphite} stroke={C.blue} strokeWidth={k > 0 ? 2 : 0} filter="url(#g2)" />
          {i === 0 && range(Math.floor(k * 12)).map((j) => <Coin key={j} x={130 + j * 76} y={y + 120} r={26} />)}
          {i === 1 && range(Math.floor(k * 5)).map((j) => <Tile key={j} x={150 + j * 190} y={y + 106} k={['house', 'chart', 'shop', 'house', 'chart'][j]} label="" blue s={0.55} />)}
          {i === 2 && range(Math.floor(k * 14)).map((j) => { const x = 110 + j * 66, yy = y + 70 + hash(j) * 90; const nx = 110 + (j + 1) * 66, ny = y + 70 + hash(j + 1) * 90; return <g key={j}><line x1={x} y1={yy} x2={nx} y2={ny} stroke={C.blue} strokeWidth={2} opacity={0.7} /><circle cx={x} cy={yy} r={7} fill={C.blue2} /></g>; })}
          {i === 3 && range(6).map((j) => { const age = t - (39.3 + j * 0.25); if (age < 0) return null; const x = 200 + j * 140; return <g key={j} opacity={clamp(1.4 - age)} transform={`translate(${x + age * (j % 2 ? 160 : -160)} ${y + 60 - age * 300 + age * age * 200}) rotate(${age * 140})`}><rect x={-30} y={-40} width={60} height={80} rx={6} fill={C.panel} stroke={C.mute} strokeWidth={2} /></g>; })}
          <Tx x={96} y={y + 48} s={22} w={700} ls={5} a="start" c={k > 0.1 ? C.silver : C.dim}>{name}</Tx>
        </g>
      );
    })}
  </g>
);

// E · 41–52: the shift in thinking
const Bubble: React.FC<{x: number; y: number; w: number; text: string; o: number; strike?: number; blue?: boolean}> = ({x, y, w, text, o, strike = 0, blue}) => o <= 0 ? null : (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * o})`}>
    <rect x={-w / 2} y={-62} width={w} height={124} rx={28} fill={C.panel} stroke={blue ? C.blue : C.silver} strokeWidth={2.5} filter="url(#g2)" />
    <circle cx={-20} cy={86} r={12} fill={C.panel} stroke={blue ? C.blue : C.silver} strokeWidth={2} />
    <circle cx={-40} cy={118} r={7} fill={C.panel} stroke={blue ? C.blue : C.silver} strokeWidth={2} />
    <Tx x={0} y={12} s={30} serif c={blue ? C.blue2 : C.silver}>{text}</Tx>
    {strike > 0 && <line x1={-w / 2 + 30} y1={2} x2={-w / 2 + 30 + (w - 60) * strike} y2={2} stroke={C.blue2} strokeWidth={4} />}
  </g>
);
const SceneE: React.FC<{t: number}> = ({t}) => {
  const turns = kf(t, [41.4, 43.6], [0, 3.5], out), cs = Math.cos(turns * Math.PI * 2), own = turns > 3.2;
  const blocks = ['SAVE', 'INVEST', 'LEARN', 'SKIP', 'OWN', 'BUILD'];
  return (
    <g>
      <Floor />
      <Orb x={260} t={t} tag="DISPLAY" sub="ASKS" spot={0.8} />
      <Orb x={820} y={FLOOR - 70 * Math.floor(p(t, 48.0, 51.6, lin) * 6) / 2} t={t} tag="BUILD" sub="ASKS" blue spot={0.6} />
      {/* coin flip: spend → own */}
      <g opacity={win(t, 41.2, 44.6)} transform={`translate(540 520) scale(${Math.max(0.05, Math.abs(cs))} 1)`}>
        <circle r={150} fill={own ? 'url(#g2OrbB)' : 'url(#g2OrbS)'} filter="url(#g2)" />
        <Tx x={0} y={22} s={60} serif c={own ? C.white : C.bg}>{own ? 'OWN' : 'SPEND'}</Tx>
      </g>
      <Bubble x={300} y={640} w={520} text="What can I afford to display?" o={p(t, 44.8, 45.4)} strike={p(t, 47.0, 47.6)} />
      <Bubble x={720} y={500} w={560} text="What are my decisions building?" o={p(t, 47.6, 48.2)} blue />
      {blocks.map((b, i) => { const k = p(t, 48.2 + i * 0.55, 48.7 + i * 0.55, snap); const col = i % 2, row = Math.floor(i / 2); return k > 0 ? <g key={b} transform={`translate(0 ${(1 - k) * -400})`} opacity={clamp(k * 2)}><rect x={690 + col * 130} y={FLOOR - 70 - row * 70} width={124} height={64} rx={8} fill={C.panel} stroke={C.blue} strokeWidth={2} filter="url(#g2)" /><Tx x={752 + col * 130} y={FLOOR - 30 - row * 70} s={18} w={800} c={C.blue2} ls={2}>{b}</Tx></g> : null; })}
    </g>
  );
};

// F · 52–63: consequences
const SceneF: React.FC<{t: number}> = ({t}) => {
  const k = p(t, 52.4, 53.6, inOut), kL = p(t, 56.0, 57.0, inOut), kR = p(t, 59.0, 62.4, lin);
  const node = {x: 540, y: 1060};
  const fade = p(t, 57.2, 58.8);
  const pts = range(41).map((i) => { const u = i / 40; const y = (Math.pow(1.07, 30 * u) - 1) / (Math.pow(1.07, 30) - 1); return [node.x + u * 420, node.y - y * 620] as [number, number]; });
  const n = Math.max(2, Math.floor(kR * 41));
  return (
    <g>
      <line x1={540} y1={1500} x2={540} y2={lerp(1500, node.y, k)} stroke={C.silver} strokeWidth={6} strokeLinecap="round" filter="url(#g2)" />
      <circle cx={node.x} cy={node.y} r={26} fill={C.bg} stroke={C.silver} strokeWidth={4} opacity={k} />
      <Pill x={540} y={1600} text="EVERY DECISION HAS A CONSEQUENCE" s={22} o={win(t, 52.4, 55.8)} />
      {/* left branch: spike then decay */}
      {kL > 0 && <path d={`M${node.x},${node.y} Q${node.x - 120},${node.y - 260} ${node.x - 220},${node.y - 300 * kL} T${node.x - 420},${node.y + 40 * fade}`} fill="none" stroke={fade > 0.5 ? C.dim : C.silver} strokeWidth={6} strokeLinecap="round" opacity={1 - fade * 0.4} filter="url(#g2)" />}
      {range(28).map((i) => { const a = i / 28 * Math.PI * 2, r = 160 * p(t, 56.6, 57.3); return <line key={i} x1={node.x - 220 + Math.cos(a) * r * 0.5} y1={node.y - 300 + Math.sin(a) * r * 0.5} x2={node.x - 220 + Math.cos(a) * r} y2={node.y - 300 + Math.sin(a) * r + fade * 60} stroke={i % 3 ? C.silver : C.blue2} strokeWidth={4} strokeLinecap="round" opacity={(1 - fade) * p(t, 56.6, 56.9)} />; })}
      <Pill x={node.x - 220} y={node.y - 460} text="TEMPORARY" o={win(t, 56.4, 59.0)} />
      {/* right branch: compounding */}
      {kR > 0 && <polyline points={pts.slice(0, n).map((q) => q.join(',')).join(' ')} fill="none" stroke={C.blue} strokeWidth={7} strokeLinejoin="round" filter="url(#g2)" />}
      {range(7).map((i) => { const idx = 6 + i * 5; if (idx >= n) return null; const [x, y] = pts[idx]; const L = 36 + i * 10; return <g key={i}><line x1={x} y1={y} x2={x - L * 0.5} y2={y - L} stroke={C.blue2} strokeWidth={2} /><circle cx={x - L * 0.5} cy={y - L} r={6} fill={C.blue2} /><line x1={x} y1={y} x2={x + L * 0.6} y2={y - L * 0.7} stroke={C.blue2} strokeWidth={2} /><circle cx={x + L * 0.6} cy={y - L * 0.7} r={6} fill={C.blue2} /></g>; })}
      {kR > 0 && <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={14} fill={C.white} filter="url(#g2)" />}
      <Pill x={node.x + 220} y={node.y - 720} text="GROWS" blue o={win(t, 60.0, 62.8)} />
    </g>
  );
};

// G · 63–70: final
const SceneG: React.FC<{t: number}> = ({t}) => {
  const rise = p(t, 63.0, 66.0, inOut);
  const rows = 7;
  return (
    <g>
      <circle cx={760} cy={lerp(980, 600, rise)} r={300} fill="url(#g2HaloB)" />
      <circle cx={760} cy={lerp(980, 600, rise)} r={110} fill="url(#g2Moon)" />
      {range(rows).map((r) => { const n = rows - r; return range(n).map((c) => { const k = p(t, 63.1 + (r * 0.32) + c * 0.04, 63.5 + r * 0.32 + c * 0.04, snap); const x = 540 - (n * 110) / 2 + c * 110; const y = FLOOR - 70 - r * 74; return k > 0 ? <rect key={`${r}-${c}`} x={x + 4} y={y + (1 - k) * 60} width={102} height={66} rx={8} fill={C.panel} stroke={r === rows - 1 ? C.blue : C.silver} strokeWidth={2} opacity={clamp(k * 2)} filter="url(#g2)" /> : null; }); })}
      <Orb x={540} y={FLOOR - 70 - rows * 74 + 4} t={t} tag="FREE" sub="FINANCIALLY" blue s={0.75} spot={0} cheer={p(t, 66.4, 67.2)} o={p(t, 65.0, 65.6)} />
      <Orb x={140} t={t} tag="$131K" sub="ON DISPLAY" spot={1 - p(t, 63.6, 64.6)} o={1 - p(t, 64.8, 65.8)} s={0.6} />
      <Floor />
    </g>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const vis = (a: number, b: number) => t > a - 1.2 && t < b + 1.2;
  return (
    <>
      {vis(0, 19.9) && <g opacity={1 - p(t, 19.8, 20.4)}><SceneA t={t} /></g>}
      {vis(20, 29.9) && <g transform={`translate(${SX.C} 0)`} opacity={p(t, 19.7, 20.3) * (1 - p(t, 29.8, 30.4))}><SceneC t={t} /></g>}
      {vis(30, 40.9) && <g transform={`translate(${SX.D} 0)`} opacity={p(t, 29.7, 30.3) * (1 - p(t, 40.9, 41.5))}><SceneD t={t} /></g>}
      {vis(41, 51.9) && <g transform={`translate(${SX.E} 0)`} opacity={p(t, 40.8, 41.4) * (1 - p(t, 52.0, 52.6))}><SceneE t={t} /></g>}
      {vis(52, 62.8) && <g transform={`translate(${SX.F} 0)`} opacity={p(t, 51.9, 52.5) * (1 - p(t, 62.9, 63.5))}><SceneF t={t} /></g>}
      {t > 61.8 && <g transform={`translate(${SX.G} 0)`} opacity={p(t, 62.8, 63.4)}><SceneG t={t} /></g>}
    </>
  );
};

export const Quiet2: React.FC<{withAudio?: boolean; audio?: string}> = ({withAudio = true, audio = 'quiet2/final.wav'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cam = camAt(t);
  const tag = p(t, 66.2, 67.0, snap), tag2 = p(t, 67.0, 67.8);
  const brand = p(t, 69.9, 70.7, inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="g2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.75 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <linearGradient id="g2Cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.14} /><stop offset={1} stopColor="#fff" stopOpacity={0.02} /></linearGradient>
          <linearGradient id="g2ConeB" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue} stopOpacity={0.2} /><stop offset={1} stopColor={C.blue} stopOpacity={0.03} /></linearGradient>
          <radialGradient id="g2Pool"><stop offset={0} stopColor="#fff" stopOpacity={0.16} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
          <radialGradient id="g2PoolB"><stop offset={0} stopColor={C.blue} stopOpacity={0.3} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
          <radialGradient id="g2Halo"><stop offset={0} stopColor="#fff" stopOpacity={0.4} /><stop offset={1} stopColor="#fff" stopOpacity={0} /></radialGradient>
          <radialGradient id="g2HaloB"><stop offset={0} stopColor={C.blue} stopOpacity={0.5} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
          <radialGradient id="g2OrbS" cx="38%" cy="35%"><stop offset={0} stopColor="#fff" /><stop offset={1} stopColor="#C4CEDD" /></radialGradient>
          <radialGradient id="g2OrbB" cx="38%" cy="35%"><stop offset={0} stopColor="#E6EFFF" /><stop offset={0.5} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue} /></radialGradient>
          <radialGradient id="g2Moon" cx="40%" cy="38%"><stop offset={0} stopColor={C.white} /><stop offset={0.6} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue} /></radialGradient>
          <linearGradient id="g2CoinB" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.blue2} /><stop offset={1} stopColor="#1F4FB8" /></linearGradient>
          <radialGradient id="g2Vig" cx="50%" cy="45%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <radialGradient id="g2Neb" cx="50%" cy="35%" r="70%"><stop offset={0} stopColor={C.graphite} stopOpacity={0.9} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#g2Neb)" />
        <Starfield t={t} cx={cam.x} cy={cam.y} />
        <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          <World t={t} />
        </g>
        {/* HUD */}
        {HUD.map((h, i) => {
          const o = p(t, h.t0 - 0.05, h.t0 + 0.3) * (1 - p(t, h.t1 - 0.3, h.t1 + 0.05));
          return o <= 0 ? null : (
            <g key={i} opacity={o}>
              {h.items.map((it) => (
                <g key={it.label}>
                  <Tx x={it.x} y={250} s={22} w={700} c={it.blue ? C.blue2 : C.mute} ls={6}>{it.label}</Tx>
                  <Tx x={it.x} y={340} s={h.items.length > 1 ? 76 : 96} w={800} c={C.silver} glow>{it.v(t)}</Tx>
                </g>
              ))}
            </g>
          );
        })}
        {/* final tagline */}
        {t > 66 && (
          <g opacity={1 - brand}>
            <g opacity={clamp(tag)} transform={`translate(540 ${300}) scale(${0.9 + 0.1 * tag})`}><Tx x={0} y={0} s={92} w={800} ls={2} glow>BUILD WEALTH.</Tx></g>
            <g opacity={tag2}><rect x={130} y={350} width={820 * p(t, 67.4, 68.2)} height={72} rx={8} fill={C.blue} opacity={0.35} /><Tx x={540} y={400} s={40} w={600} c={C.blue2} ls={3}>NOT JUST THE APPEARANCE OF IT.</Tx></g>
          </g>
        )}
        <rect width={W} height={H} fill="url(#g2Vig)" />
        {/* watermark: our crown, where the references carry theirs */}
        <g opacity={0.55 * (1 - brand)}><Tx x={128} y={168} s={26} w={700} a="start">Tk♛</Tx><Tx x={128} y={194} s={13} w={600} c={C.mute} a="start" ls={4}>MILLIONAIRE HABITS OS</Tx></g>
        {brand > 0 && <rect width={W} height={H} fill={C.bg} opacity={brand} />}
      </svg>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 52, top: 128, width: 66, height: 66, objectFit: 'contain', opacity: 0.55 * (1 - brand)}} />
      {brand > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, 70.3, 71.2)}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, 70.3, 72)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
          <div style={{fontFamily: SANS, color: C.silver, fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
          <div style={{fontFamily: SANS, color: C.mute, fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
