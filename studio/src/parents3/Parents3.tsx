import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOUR PARENTS ARE WRONG, v3 (client: copy the reference video's plain, direct grammar). Short, literal sentences;
 * on-screen words say exactly what the voice says. Same calm engine as v2: one transition style, no glitches, one steady
 * score, the KEEP / UPDATE frame. No statistics are used or invented.
 */
const TLD = TL as any;
export const PA3_SECONDS: number = TLD.duration;
const BRAND: number = TLD.brand ?? TLD.duration;
const INTR: number[] = TLD.intr ?? [];
const W = 1080, H = 1920, CX = 540, SY = 1150;
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
// house palette of the series (identical to Who Owns Your First Hour? / Quieter / Autopilot)
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b2: '#1F4FB8', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', white: '#FFFFFF', cyan: '#D9E3F2'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const antic = (t: number, a: number, d = 0.55, pb = 0.12) => { const x = clamp((t - a) / d); if (x <= 0) return 0; if (x < 0.25) return -pb * Math.sin((x / 0.25) * Math.PI / 2); return lerp(-pb, 1, back((x - 0.25) / 0.75)); };
const lin = (x: number) => x;

type DP = {k: number; d: number};

const Lbl: React.FC<{x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, t, c = C.line, a = 'middle', o = 1, s = 22}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor={a} letterSpacing={s * 0.18} opacity={o}>{t}</text>
);
const Dot: React.FC<{x: number; y: number; r?: number; fill?: boolean; c?: string; o?: number; glow?: boolean}> = ({x, y, r = 34, fill, c = C.white, o = 1, glow}) => (
  <g opacity={o}>{glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#eiHalo)" />}<circle cx={x} cy={y} r={r} fill={fill ? c : 'none'} stroke={c} strokeWidth={5} /></g>
);
const Bell: React.FC<{x: number; y: number; s?: number; c?: string; r?: number}> = ({x, y, s = 1, c = C.white, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><path d="M-22,16 h44 l-6,-9 v-19 a16,16 0 0 0 -32,0 v19 Z M-6,21 a6,6 0 0 0 12,0" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const Envl: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-15} width={44} height={30} rx={4} fill="none" stroke={c} strokeWidth={3.5} /><path d="M-22,-15 L0,3 L22,-15" fill="none" stroke={c} strokeWidth={3.5} /></g>
);
const Chat: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = C.white}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-20,-16 h40 a6,6 0 0 1 6,6 v18 a6,6 0 0 1 -6,6 h-22 l-12,10 v-10 h-6 a6,6 0 0 1 -6,-6 v-18 a6,6 0 0 1 6,-6 Z" fill="none" stroke={c} strokeWidth={3.5} strokeLinejoin="round" /></g>
);
const Icon: React.FC<{n: number; x: number; y: number; s?: number; c?: string}> = ({n, ...r}) => [<Bell key="b" {...r} />, <Envl key="e" {...r} />, <Chat key="c" {...r} />][((n % 3) + 3) % 3];
/** a notification card centred on 0,0 */
const Notif: React.FC<{w?: number; title: string; sub?: string; ic?: number}> = ({w = 440, title, sub = 'now', ic = 0}) => (
  <g>
    <rect x={-w / 2} y={-46} width={w} height={92} rx={22} fill={C.card} />
    <rect x={-w / 2 + 16} y={-30} width={60} height={60} rx={14} fill={C.b3} />
    <Icon n={ic} x={-w / 2 + 46} y={0} s={0.72} c="#fff" />
    <text x={-w / 2 + 94} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>{title}</text>
    <text x={-w / 2 + 94} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>{sub}</text>
  </g>
);
const Frame: React.FC<{y0?: number; y1?: number}> = ({y0 = SY - 230, y1 = SY + 200}) => (
  <rect x={CX - 380} y={y0} width={760} height={y1 - y0} rx={22} fill={C.navy} stroke={C.white} strokeWidth={4} />
);


/* ===================================================================== time helpers */
const Clock: React.FC<{x: number; y: number; r: number; m: number; h?: number; c?: string; o?: number; trail?: number}> = ({x, y, r, m, h, c = C.white, o = 1, trail = 0}) => {
  const hh = h ?? m / 12;
  const ang = (v: number) => v * Math.PI * 2;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r * 1.5} fill="url(#eiHalo)" opacity={0.5} />
      <circle cx={x} cy={y} r={r} fill={C.navy} stroke={c} strokeWidth={5} />
      {range(12).map((i) => <line key={i} x1={x + Math.sin(ang(i / 12)) * r * 0.82} y1={y - Math.cos(ang(i / 12)) * r * 0.82} x2={x + Math.sin(ang(i / 12)) * r * (i % 3 ? 0.9 : 0.74)} y2={y - Math.cos(ang(i / 12)) * r * (i % 3 ? 0.9 : 0.74)} stroke={i % 3 ? C.grey : C.line} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" />)}
      {trail > 0 && range(10).map((i) => { const a = ang(m) - i * 0.07 * trail; return <line key={`t${i}`} x1={x} y1={y} x2={x + Math.sin(a) * r * 0.78} y2={y - Math.cos(a) * r * 0.78} stroke={C.glow} strokeWidth={5} opacity={(0.3 - i * 0.03) * Math.abs(trail)} />; })}
      <line x1={x} y1={y} x2={x + Math.sin(ang(hh)) * r * 0.5} y2={y - Math.cos(ang(hh)) * r * 0.5} stroke={C.line} strokeWidth={9} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin(ang(m)) * r * 0.78} y2={y - Math.cos(ang(m)) * r * 0.78} stroke={C.b3} strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={9} fill="#fff" />
    </g>
  );
};
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
/** calendar page: blue header band, big numeral */
const Page: React.FC<{x: number; y: number; w?: number; h?: number; top: string; big: string; dark?: boolean; o?: number; rot?: number; glow?: boolean}> = ({x, y, w = 150, h = 180, top, big, dark, o = 1, rot = 0, glow}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot})`}>
    {glow && <circle r={w * 0.9} fill="url(#eiHalo)" />}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={dark ? C.deep : C.card} stroke={dark ? C.dim : C.line} strokeWidth={3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.26} rx={14} fill={dark ? C.dim : C.b3} />
    <rect x={-w / 2} y={-h / 2 + h * 0.16} width={w} height={h * 0.1} fill={dark ? C.dim : C.b3} />
    <text x={0} y={-h / 2 + h * 0.19} fontFamily={SANS} fontSize={h * 0.12} fontWeight={800} fill={dark ? C.grey : '#fff'} textAnchor="middle" letterSpacing={3}>{top}</text>
    <text x={0} y={h * 0.3} fontFamily={SANS} fontSize={h * 0.4} fontWeight={800} fill={dark ? C.grey : C.bg} textAnchor="middle">{big}</text>
  </g>
);
/** tiny distinct glyphs for distinct moments (abstract only) */
const Glyph: React.FC<{x: number; y: number; i: number; s?: number; c?: string; o?: number}> = ({x, y, i, s = 1, c = C.white, o = 1}) => {
  const g = i % 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill="none" stroke={c} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      {g === 0 && <><circle r={12} /><g>{range(8).map((q) => <line key={q} x1={Math.cos(q * 0.785) * 18} y1={Math.sin(q * 0.785) * 18} x2={Math.cos(q * 0.785) * 24} y2={Math.sin(q * 0.785) * 24} />)}</g></>}
      {g === 1 && <path d="M-24,14 L-6,-14 L4,2 L12,-8 L26,14 Z" />}
      {g === 2 && <path d="M-26,0 Q-13,-14 0,0 T26,0 M-26,12 Q-13,-2 0,12 T26,12" />}
      {g === 3 && <path d="M0,-22 L6,-6 L22,-6 L9,4 L14,20 L0,10 L-14,20 L-9,4 L-22,-6 L-6,-6 Z" />}
      {g === 4 && <><path d="M-20,16 Q0,-30 20,16" /><circle cx={0} cy={-4} r={4} fill={c} /></>}
      {g === 5 && <><rect x={-18} y={-18} width={36} height={36} rx={6} transform="rotate(45)" /><circle r={5} fill={c} /></>}
      {g === 6 && <path d="M-22,-16 L22,-16 L0,20 Z" />}
    </g>
  );
};
/** a single dull repeated day: identical grey bars */
const SameDay: React.FC<{x: number; y: number; w?: number; h?: number; o?: number; lab?: string}> = ({x, y, w = 110, h = 140, o = 1, lab}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={C.deep} stroke={C.dim} strokeWidth={3} />
    {range(3).map((j) => <rect key={j} x={-w / 2 + 16} y={-h / 2 + 34 + j * 26} width={w - 32 - j * 14} height={9} rx={4.5} fill={C.grey} />)}
    {lab && <text x={0} y={-h / 2 + 22} fontFamily={SANS} fontSize={15} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={3}>{lab}</text>}
  </g>
);

/* ===================================================================== boredom helpers */
/** you: a still glowing orb (no figures) */
const Orb: React.FC<{x: number; y: number; r?: number; o?: number; dim?: number; lbl?: boolean}> = ({x, y, r = 46, o = 1, dim = 0, lbl}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 2.6} fill="url(#eiHalo)" opacity={1 - dim * 0.8} /><circle cx={x} cy={y} r={r} fill={dim > 0.5 ? C.dim : C.b3} stroke="#fff" strokeWidth={4} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" opacity={0.45} />{lbl && <Lbl x={x} y={y + r + 40} t="YOU" c={C.glow} s={18} />}</g>
);
/** an abstract phone: rounded slab with a lit screen */
const Phone: React.FC<{x: number; y: number; s?: number; lit?: number; o?: number; rot?: number; feed?: number}> = ({x, y, s = 1, lit = 1, o = 1, rot = 0, feed = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {lit > 0 && <circle r={170} fill="url(#eiHalo)" opacity={lit * 0.8} />}
    <rect x={-80} y={-150} width={160} height={300} rx={26} fill={C.navy} stroke="#fff" strokeWidth={5} />
    <rect x={-68} y={-134} width={136} height={268} rx={16} fill={lit > 0.5 ? C.deep : C.bg} />
    <clipPath id="boScr"><rect x={-68} y={-134} width={136} height={268} rx={16} /></clipPath>
    {lit > 0 && <g clipPath="url(#boScr)" opacity={lit}>{range(9).map((i) => { const y = -134 + ((i * 46 - feed * 260) % 414 + 414) % 414 - 40; return <g key={i}><rect x={-58} y={y} width={116} height={38} rx={8} fill={i % 3 ? C.dim : C.b3} /><rect x={-50} y={y + 10} width={60 - (i % 3) * 12} height={6} rx={3} fill={C.line} opacity={0.8} /><rect x={-50} y={y + 22} width={40} height={5} rx={2.5} fill={C.grey} /></g>; })}</g>}
    <rect x={-22} y={-146} width={44} height={8} rx={4} fill={C.bg} />
  </g>
);
/** a neural node web: deterministic points, edges within reach */
const NODES = range(34).map((i) => ({x: CX + (hash(i * 3.1) - 0.5) * 820, y: SY - 70 + (hash(i * 7.7) - 0.5) * 520, r: 5 + hash(i * 1.9) * 9}));
const Web: React.FC<{g: number; k: number; hub?: boolean; o?: number}> = ({g, k, hub, o = 1}) => (
  <g opacity={o}>
    {NODES.map((a, i) => NODES.slice(i + 1).map((b, j) => { const dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd > 230) return null; const e = clamp(g * 1.6 - hash(i * 31 + j) * 0.6); if (e <= 0) return null; const mx = lerp(a.x, b.x, e), my = lerp(a.y, b.y, e); return <g key={`${i}-${j}`}><line x1={a.x} y1={a.y} x2={mx} y2={my} stroke={C.glow} strokeWidth={2} opacity={0.55} />{e < 1 && <circle cx={mx} cy={my} r={4} fill="#fff" />}{e >= 1 && <circle cx={lerp(a.x, b.x, (k * 0.6 + hash(i + j)) % 1)} cy={lerp(a.y, b.y, (k * 0.6 + hash(i + j)) % 1)} r={3} fill="#fff" opacity={0.8} />}</g>; }))}
    {NODES.map((a, i) => { const e = clamp(g * 2 - hash(i) * 0.8); return <g key={i} opacity={e}>{hub && i % 6 === 0 && <circle cx={a.x} cy={a.y} r={a.r * 5} fill="url(#eiHalo)" />}<circle cx={a.x} cy={a.y} r={a.r} fill={i % 6 === 0 ? C.b3 : C.deep} stroke={i % 6 === 0 ? '#fff' : C.glow} strokeWidth={3} /></g>; })}
  </g>
);
const FEED = [['New message', '2s ago', 2], ['12 new posts', 'just now', 0], ['Breaking', 'tap to read', 1], ['You were mentioned', 'now', 2], ['Watch next', 'autoplay 3…', 0], ['Trending', '+48 since', 1], ['Reminder', 'now', 0], ['New video', 'from a channel', 1]] as const;

/* ===================================================================== overload helpers */
/** the laptop: the task that is always waiting */
const Laptop: React.FC<{x?: number; y?: number; s?: number; open?: number; o?: number; children?: React.ReactNode}> = ({x = CX, y = SY, s = 1, open = 1, o = 1, children}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`translate(0 40) scale(1 ${Math.max(0.02, open)}) translate(0 -40)`}>
      <rect x={-300} y={-330} width={600} height={370} rx={22} fill={C.navy} stroke="#fff" strokeWidth={5} />
      <rect x={-280} y={-310} width={560} height={330} rx={10} fill={C.deep} />
      {open > 0.6 && <g opacity={p(open, 0.6, 1)}>{children}</g>}
    </g>
    <path d="M-340,40 H340 L310,72 H-310 Z" fill={C.dim} stroke={C.line} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
/** a document line, typed up to fraction f */
const DocLines: React.FC<{f: number; n?: number; x0?: number; y0?: number}> = ({f, n = 6, x0 = -240, y0 = -210}) => (
  <g>{range(n).map((i) => { const w = [440, 400, 460, 300, 420, 360][i % 6]; const fi = clamp(f * n - i); return <rect key={i} x={x0} y={y0 + i * 34} width={w * fi} height={12} rx={6} fill={C.line} opacity={0.75} />; })}</g>
);
const Cursor: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#fff'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,0 L0,34 L9,26 L16,42 L23,39 L16,23 L28,23 Z" fill={c} stroke={C.bg} strokeWidth={2.5} strokeLinejoin="round" />
);
/** a small dark "open loop" card */
const Loop: React.FC<{x: number; y: number; t: string; s?: number; o?: number; rot?: number; lit?: boolean}> = ({x, y, t, s = 1, o = 1, rot = 0, lit}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-150} y={-30} width={300} height={60} rx={14} fill={lit ? C.b3 : C.deep} stroke={lit ? '#fff' : C.dim} strokeWidth={3} />
    <circle cx={-118} cy={0} r={11} fill="none" stroke={lit ? '#fff' : C.glow} strokeWidth={3} strokeDasharray="44 26" />
    <text x={-94} y={8} fontFamily={SANS} fontSize={22} fontWeight={700} fill={lit ? '#fff' : C.line}>{t}</text>
  </g>
);
const LOOPS = ['Reply to that email', 'Pay the bill', 'The Tuesday thing', 'Rename folders?', 'Book the dentist', 'Charger… where?', 'Groceries', 'That idea from 2am', '23 tabs open', 'Call them back', 'Update the slides', 'Is it bin day?'];

/* ===================================================================== middle helpers */
/* a buyer: round node with a shopping-bag glyph */
const Buyer: React.FC<{x: number; y: number; s?: number; o?: number; lit?: boolean}> = ({x, y, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit && <circle r={62} fill="url(#eiHalo)" />}
    <circle r={28} fill={lit ? C.b3 : C.deep} stroke="#fff" strokeWidth={3.5} />
    <path d="M-11,-5 h22 l-3,16 h-16 Z M-6,-5 v-4 a6,6 0 0 1 12,0 v4" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" />
  </g>
);
/* a seller: rounded-square node with a price-tag glyph */
const Seller: React.FC<{x: number; y: number; s?: number; o?: number; lit?: boolean}> = ({x, y, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {lit && <circle r={62} fill="url(#eiHalo)" />}
    <rect x={-27} y={-27} width={54} height={54} rx={12} fill={lit ? C.b3 : C.deep} stroke="#fff" strokeWidth={3.5} />
    <path d="M-12,-12 h12 l13,13 l-12,12 l-13,-13 Z" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinejoin="round" /><circle cx={-6} cy={-6} r={2.6} fill="#fff" />
  </g>
);
/* the middle: a glowing hub, rings breathing out */
const Hub: React.FC<{x: number; y: number; s?: number; o?: number; k?: number; lab?: string}> = ({x, y, s = 1, o = 1, k = 0, lab}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <circle r={150} fill="url(#eiHalo)" />
    {[0, 0.5].map((ph) => { const q = (k * 0.7 + ph) % 1; return <circle key={ph} r={44 + q * 70} fill="none" stroke={C.glow} strokeWidth={3 * (1 - q)} opacity={1 - q} />; })}
    <circle r={44} fill={C.b3} stroke="#fff" strokeWidth={4} />
    <path d="M0,-20 L20,0 L0,20 L-20,0 Z" fill="#fff" />
    {lab && <text y={84} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={3.6}>{lab}</text>}
  </g>
);
/* a link that draws itself (g 0..1) and carries a moving dash */
const Link: React.FC<{x1: number; y1: number; x2: number; y2: number; g?: number; k?: number; o?: number; c?: string; w?: number}> = ({x1, y1, x2, y2, g = 1, k = 0, o = 1, c = C.glow, w = 3}) => {
  if (g <= 0) return null;
  const x = lerp(x1, x2, g), y = lerp(y1, y2, g);
  return <g opacity={o}><line x1={x1} y1={y1} x2={x} y2={y} stroke={c} strokeWidth={w} strokeOpacity={0.45} /><line x1={x1} y1={y1} x2={x} y2={y} stroke="#fff" strokeWidth={w * 0.8} strokeDasharray="4 22" strokeDashoffset={-k * 70} strokeLinecap="round" /></g>;
};
/* a token (coin) travelling along a path of points, u 0..1 */
const along = (pts: number[][], u: number) => { const n = pts.length - 1; const q = clamp(u) * n; const i = Math.min(n - 1, Math.floor(q)); const f = q - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
const Coin: React.FC<{x: number; y: number; r?: number; o?: number; c?: string}> = ({x, y, r = 14, o = 1, c = C.glow}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 2} fill="url(#eiHalo)" /><circle cx={x} cy={y} r={r} fill={c} stroke="#fff" strokeWidth={2.5} /><circle cx={x} cy={y} r={r * 0.5} fill="none" stroke="#fff" strokeWidth={2} opacity={0.8} /></g>
);
const Car: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-150,10 v-34 q0,-14 14,-18 l40,-10 l44,-38 h108 l50,40 l38,8 q16,4 16,18 v34 Z" fill={C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <path d="M-84,-52 l36,-30 h48 v30 Z M14,-52 v-30 h46 l38,30 Z" fill={C.navy} stroke={C.glow} strokeWidth={3} strokeLinejoin="round" />
    {[-92, 92].map((wx) => <g key={wx}><circle cx={wx} cy={12} r={28} fill={C.bg} stroke="#fff" strokeWidth={4} /><circle cx={wx} cy={12} r={10} fill={C.grey} /></g>)}
  </g>
);
const House: React.FC<{x: number; y: number; s?: number; o?: number; lit?: boolean}> = ({x, y, s = 1, o = 1, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-100,0 v-110 l100,-80 l100,80 v110 Z" fill={C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-24} y={-70} width={48} height={70} rx={4} fill={lit ? C.b3 : C.navy} stroke="#fff" strokeWidth={3} />
    {[-66, 66].map((wx) => <rect key={wx} x={wx - 18} y={-110} width={36} height={32} rx={3} fill={lit ? C.glow : C.navy} stroke="#fff" strokeWidth={3} opacity={0.9} />)}
  </g>
);
const Store: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-90} y={-120} width={180} height={120} fill={C.deep} stroke="#fff" strokeWidth={4} />
    <path d="M-104,-120 l14,-40 h180 l14,40 Z" fill={C.b3} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    {range(5).map((i) => <path key={i} d={`M${-104 + i * 41.6},-120 a20.8,16 0 0 0 41.6,0`} fill={i % 2 ? C.b3 : '#fff'} stroke="#fff" strokeWidth={2} />)}
    <rect x={-22} y={-70} width={44} height={70} fill={C.navy} stroke="#fff" strokeWidth={3} /><rect x={-74} y={-84} width={40} height={36} fill={C.navy} stroke={C.glow} strokeWidth={2.5} /><rect x={34} y={-84} width={40} height={36} fill={C.navy} stroke={C.glow} strokeWidth={2.5} />
  </g>
);
const Truck: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-110} y={-92} width={150} height={80} rx={6} fill={C.deep} stroke="#fff" strokeWidth={4} />
    <path d="M44,-12 v-58 h40 l26,30 v28 Z" fill={C.navy} stroke="#fff" strokeWidth={4} strokeLinejoin="round" /><path d="M58,-62 h22 l16,20 h-38 Z" fill={C.glow} opacity={0.8} />
    {[-76, -30, 78].map((wx) => <circle key={wx} cx={wx} cy={-6} r={16} fill={C.bg} stroke="#fff" strokeWidth={3.5} />)}
  </g>
);
const Warehouse: React.FC<{x: number; y: number; s?: number; o?: number; stock?: number}> = ({x, y, s = 1, o = 1, stock = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-120,0 v-120 l120,-50 l120,50 v120 Z" fill={C.deep} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-70} y={-90} width={140} height={90} fill={C.navy} stroke="#fff" strokeWidth={3} />
    {range(Math.round(stock * 9)).map((i) => <rect key={i} x={-64 + (i % 3) * 44} y={-28 - Math.floor(i / 3) * 30} width={40} height={26} rx={3} fill={C.b3} stroke="#fff" strokeWidth={2} />)}
  </g>
);
const Tick: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-14,0 l10,10 l20,-24" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={56} strokeDashoffset={56 * (1 - clamp(k))} />
);
/* two clusters of nodes (buyers left, sellers right) used by several scenes */
const CL = range(7).map((i) => ({x: 200 + hash(i * 4.1) * 120, y: SY - 260 + i * 62 + (hash(i * 2.3) - 0.5) * 30}));
const CR = range(7).map((i) => ({x: W - 200 - hash(i * 5.3) * 120, y: SY - 260 + i * 62 + (hash(i * 3.7) - 0.5) * 30}));
const Clusters: React.FC<{k: number; lit?: number; dimR?: number}> = ({k, lit = 0, dimR = 0}) => (
  <g>
    {[CL, CR].map((P, side) => <g key={side}>
      {P.slice(1).map((q, i) => <line key={i} x1={P[i].x} y1={P[i].y} x2={q.x} y2={q.y} stroke={C.line} strokeWidth={2} strokeOpacity={0.3} />)}
      {P.map((q, i) => { const a = clamp((k - i * 0.05) * 4); return side ? <Seller key={i} x={q.x} y={q.y + Math.sin(k * 1.6 + i) * 4} s={0.62 * a} lit={hash(i + 9) < lit} o={1 - dimR * 0.5} /> : <Buyer key={i} x={q.x} y={q.y + Math.sin(k * 1.4 + i) * 4} s={0.62 * a} lit={hash(i + 3) < lit} />; })}
    </g>)}
  </g>
);
/* the final constellation around one centre */
const NET = range(26).map((i) => { const a = (i / 26) * Math.PI * 2 + hash(i) * 0.2; const r = 230 + hash(i * 3.3) * 170; return {x: CX + Math.cos(a) * r * 1.05, y: SY - 70 + Math.sin(a) * r * 0.8, buyer: i % 2 === 0}; });

/* ===================================================================== parents helpers */
/* an inherited rule: a paper card with the advice written on it */
const Rule: React.FC<{x: number; y: number; t: string; s?: number; rot?: number; o?: number; dark?: boolean; w?: number}> = ({x, y, t, s = 1, rot = 0, o = 1, dark, w = 400}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-w / 2} y={-40} width={w} height={80} rx={12} fill={dark ? C.deep : C.card} stroke={dark ? C.dim : 'none'} strokeWidth={2} />
    <rect x={-w / 2} y={-40} width={10} height={80} rx={4} fill={dark ? C.grey : C.b3} />
    <text x={10} y={10} fontFamily={SANS} fontSize={28} fontWeight={800} fill={dark ? C.line : C.bg} textAnchor="middle">{t}</text>
  </g>
);
/* era marker */
const Era: React.FC<{x: number; y: number; t: string; on?: boolean}> = ({x, y, t, on}) => (
  <g transform={`translate(${x} ${y})`}><rect x={-80} y={-24} width={160} height={48} rx={24} fill={on ? C.b3 : 'none'} stroke={on ? C.b3 : C.grey} strokeWidth={3} /><text y={9} fontFamily={SANS} fontSize={22} fontWeight={800} fill={on ? '#fff' : C.line} textAnchor="middle" letterSpacing={5}>{t}</text></g>
);
const Jar: React.FC<{x: number; y: number; s?: number; fillK?: number; o?: number; dusty?: number}> = ({x, y, s = 1, fillK = 0.6, o = 1, dusty = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-60} y={-210} width={120} height={22} rx={6} fill={C.grey} />
    <path d="M-80,-186 h160 v170 a16,16 0 0 1 -16,16 h-128 a16,16 0 0 1 -16,-16 Z" fill={C.navy} stroke="#fff" strokeWidth={4} />
    {range(Math.round(fillK * 10)).map((i) => <ellipse key={i} cx={(i % 2 ? 18 : -18) + Math.sin(i) * 10} cy={-26 - i * 15} rx={44} ry={9} fill={C.glow} stroke="#fff" strokeWidth={1.5} opacity={0.85} />)}
    {dusty > 0 && range(30).map((i) => <circle key={`d${i}`} cx={(hash(i) - 0.5) * 150} cy={-200 + hash(i * 3) * 190} r={1.6} fill={C.line} opacity={dusty * 0.6} />)}
  </g>
);
const Shield: React.FC<{x: number; y: number; s?: number; o?: number; c?: string}> = ({x, y, s = 1, o = 1, c = C.deep}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M0,-110 L90,-74 V-4 C90,60 46,96 0,116 C-46,96 -90,60 -90,-4 V-74 Z" fill={c} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
);
const Door: React.FC<{x: number; y: number; t: string; open?: number; lock?: boolean}> = ({x, y, t, open = 0, lock}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-60} y={-170} width={120} height={170} fill={C.b3} opacity={0.25 + open * 0.6} />
    <rect x={-60} y={-170} width={120} height={170} fill="none" stroke="#fff" strokeWidth={3.5} />
    <path d={`M-60,-170 L${-60 + 120 * (1 - open * 0.7)},${-170 + open * 14} V${-open * 14} L-60,0 Z`} fill={C.deep} stroke="#fff" strokeWidth={3} />
    {lock && <g transform="translate(20 -84)"><rect x={-14} y={-6} width={28} height={22} rx={4} fill={C.grey} /><path d="M-8,-6 v-8 a8,8 0 0 1 16,0 v8" fill="none" stroke={C.grey} strokeWidth={4} /></g>}
    <text y={36} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={3}>{t}</text>
  </g>
);
/* an old folded paper map: roads drawn for a different terrain */
const OldMap: React.FC<{x: number; y: number; s?: number; o?: number; k?: number; fold?: number}> = ({x, y, s = 1, o = 1, k = 0, fold = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * fold} ${s})`} opacity={o}>
    {range(4).map((i) => <path key={i} d={`M${-240 + i * 120},-170 h120 v340 h-120 Z`} fill={i % 2 ? C.deep : C.navy} stroke={C.line} strokeWidth={2.5} />)}
    <path d="M-220,120 C-120,40 -60,90 0,10 S120,-90 220,-130" fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-k * 30} />
    <circle cx={-220} cy={120} r={10} fill={C.line} /><path d="M220,-130 m-12,-12 l24,24 m0,-24 l-24,24" stroke={C.line} strokeWidth={5} />
    <g transform="translate(170 110)"><circle r={36} fill="none" stroke={C.line} strokeWidth={2.5} /><path d={`M0,-28 L8,0 L0,28 L-8,0 Z`} fill={C.line} transform={`rotate(${Math.sin(k * 2) * 20})`} /></g>
  </g>
);
const HClock: React.FC<{x: number; y: number; r?: number; k: number; run?: boolean}> = ({x, y, r = 70, k, run = true}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.deep} stroke="#fff" strokeWidth={4} />
    {range(12).map((i) => <line key={i} x1={0} y1={-r + 8} x2={0} y2={-r + 18} stroke={C.line} strokeWidth={3} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-r * 0.7} stroke={C.glow} strokeWidth={4} strokeLinecap="round" transform={`rotate(${run ? k * 240 : 0})`} />
    <line x1={0} y1={0} x2={0} y2={-r * 0.45} stroke="#fff" strokeWidth={5} strokeLinecap="round" transform={`rotate(${run ? k * 20 : 0})`} />
  </g>
);
const RULES = ['Get a good job', 'Save your money', "Don't take risks"];

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* the rules arrive one after another, stacked like notes on the fridge */
  rules: ({k}) => (
    <g>
      {RULES.map((r, i) => { const a = antic(k, i * 0.32, 0.4, 0.1); return <Rule key={r} x={CX + (i % 2 ? 40 : -40)} y={SY - 260 + i * 110 + (1 - clamp(a)) * -60} t={r} rot={(i % 2 ? 1 : -1) * 3} o={clamp(a * 2)} s={0.94 + 0.06 * clamp(a)} />; })}
      <Lbl x={CX} y={SY + 220} t="WHAT WE WERE TOLD" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ABOUT MONEY" c={C.glow} s={40} />
    </g>),
  /* the path: school, job, house, pension, one straight road */
  path: ({k, d}) => { const S = ['SCHOOL', 'JOB', 'HOUSE', 'PENSION']; const u = p(k, 0.1, d * 0.9, inOut); return (
    <g>
      <line x1={CX - 380} y1={SY - 110} x2={CX + 380} y2={SY - 110} stroke={C.dim} strokeWidth={10} strokeLinecap="round" />
      <line x1={CX - 380} y1={SY - 110} x2={CX - 380 + 760 * u} y2={SY - 110} stroke={C.b3} strokeWidth={10} strokeLinecap="round" />
      {S.map((s, i) => { const x = CX - 380 + i * (760 / 3); const on = u >= i / 3 - 0.001; return <g key={s}><circle cx={x} cy={SY - 110} r={on ? 20 : 14} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={4} /><Lbl x={x} y={SY - 160} t={s} c={on ? '#fff' : C.grey} s={20} /></g>; })}
      <circle cx={CX - 380 + 760 * u} cy={SY - 110} r={60} fill="url(#eiHalo)" />
      <Lbl x={CX} y={SY + 220} t="ONE JOB" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="FOR DECADES" c={C.glow} s={40} />
    </g>); },
  /* before you could spell it: letter blocks stumble into MORTGAGE */
  blocks: ({k}) => { const w = 'MORTGAGE'; return (
    <g>
      {w.split('').map((ch, i) => { const a = antic(k, 0.1 + i * 0.11, 0.4, 0.15); const wrong = k < 1.3 && (i === 3 || i === 4); const x = CX - 315 + i * 90 + (wrong ? (i === 3 ? 90 : -90) : 0); return <g key={i} transform={`translate(${x} ${SY - 140 - (1 - clamp(a)) * 200}) rotate(${(1 - clamp(a)) * 40 + (wrong ? 8 : 0)})`} opacity={clamp(a * 2)}><rect x={-39} y={-39} width={78} height={78} rx={10} fill={i % 2 ? C.deep : C.b3} stroke="#fff" strokeWidth={3.5} /><text y={16} fontFamily={SANS} fontSize={46} fontWeight={800} fill="#fff" textAnchor="middle">{ch}</text></g>; })}
      <Lbl x={CX} y={SY + 220} t="BEFORE WE COULD" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="EVEN SPELL IT" c={C.glow} s={40} />
    </g>); },
  /* handed down: the rule book passes from THEN to NOW */
  handed: ({k}) => { const u = p(k, 0.3, 1.4, inOut); const bx = lerp(CX - 270, CX + 270, u), by = SY - 150 - Math.sin(u * Math.PI) * 140; return (
    <g>
      <Era x={CX - 270} y={SY} t="THEN" /><Era x={CX + 270} y={SY} t="NOW" on={u > 0.95} />
      <path d={`M${CX - 270},${SY - 150} Q${CX},${SY - 430} ${CX + 270},${SY - 150}`} fill="none" stroke={C.glow} strokeWidth={3} strokeOpacity={0.35} strokeDasharray="8 10" />
      <g transform={`translate(${bx} ${by}) rotate(${u * 360})`}><rect x={-70} y={-90} width={140} height={180} rx={8} fill={C.card} /><rect x={-70} y={-90} width={18} height={180} fill={C.b3} />{range(5).map((i) => <rect key={i} x={-36} y={-56 + i * 26} width={86} height={8} rx={4} fill={C.grey} />)}</g>
      <Lbl x={CX} y={SY + 220} t="WHAT YOUR PARENTS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="TOLD YOU" c={C.glow} s={40} />
    </g>); },
  /* the rules get stamped FACT */
  facts: ({k}) => (
    <g>
      {RULES.map((r, i) => { const st = p(k, 0.15 + i * 0.25, 0.35 + i * 0.25, back); return <g key={r}><Rule x={CX - 60} y={SY - 300 + i * 100} t={r} w={380} /><g transform={`translate(${CX + 250} ${SY - 300 + i * 100}) rotate(-10) scale(${1.6 - 0.6 * clamp(st)})`} opacity={clamp(st * 2)}><rect x={-62} y={-26} width={124} height={52} rx={6} fill="none" stroke={C.glow} strokeWidth={4} /><text y={11} fontFamily={SANS} fontSize={30} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={6}>FACT</text></g></g>; })}
      <Lbl x={CX} y={SY + 220} t="NOT ADVICE" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="JUST HOW MONEY WORKED" c={C.glow} s={34} />
    </g>),
  /* the WHY? key that nobody pressed */
  unasked: ({k}) => { const f = p(k, 0.6, 1.1); return (
    <g>
      <rect x={CX - 300} y={SY - 300} width={600} height={260} rx={30} fill={C.deep} stroke={C.dim} strokeWidth={3} />
      <text x={CX} y={SY - 140} fontFamily={SANS} fontSize={120} fontWeight={800} fill={lerp(0, 1, f) > 0.5 ? C.grey : '#fff'} textAnchor="middle" opacity={1 - f * 0.55}>WHY?</text>
      <line x1={CX - 230} y1={SY - 175} x2={CX - 230 + 460 * f} y2={SY - 175} stroke={C.grey} strokeWidth={8} strokeLinecap="round" />
      <Cursor x={CX + 230 + Math.sin(k * 3) * 30} y={SY - 40 + Math.cos(k * 2) * 20} s={1.1} />
      <Lbl x={CX} y={SY + 220} t="THE QUESTION" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="NOBODY ASKED" c={C.glow} s={40} />
    </g>); },
  /* the timeless ones get kept */
  keep: ({k}) => { const T = ['Spend less than you earn', "Avoid debt you don't need"]; return (
    <g>
      {T.map((r, i) => { const e = p(k, 0.1 + i * 0.3, 0.45 + i * 0.3, back); return <g key={r} opacity={clamp(e * 2)}><Rule x={CX - 40} y={SY - 280 + i * 110} t={r} w={520} s={0.9 + 0.1 * e} /><circle cx={CX + 290} cy={SY - 280 + i * 110} r={30} fill={C.b3} stroke="#fff" strokeWidth={3} /><Tick x={CX + 290} y={SY - 278 + i * 110} s={0.9} k={p(k, 0.35 + i * 0.3, 0.6 + i * 0.3)} /></g>; })}
      <Lbl x={CX} y={SY + 220} t="KEEP THIS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="STILL GREAT ADVICE" c={C.glow} s={40} />
    </g>); },
  /* spend less than you earn: the gap is the margin */
  budget: ({k}) => { const g = p(k, 0.1, 0.8, inOut); const sp = p(k, 0.5, 1.2, inOut); return (
    <g>
      <Lbl x={CX - 380} y={SY - 250} t="IN" c={C.line} a="start" s={20} />
      <rect x={CX - 380} y={SY - 230} width={760 * g} height={56} rx={14} fill={C.b3} />
      <Lbl x={CX - 380} y={SY - 130} t="OUT" c={C.line} a="start" s={20} />
      <rect x={CX - 380} y={SY - 110} width={560 * sp} height={56} rx={14} fill={C.grey} />
      <rect x={CX + 180} y={SY - 110} width={200} height={56} rx={14} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="8 6" opacity={p(k, 1.2, 1.5)} />
      <text x={CX + 280} y={SY - 72} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={3} opacity={p(k, 1.2, 1.5)}>MARGIN</text>
      <Lbl x={CX} y={SY + 220} t="LIVE WITHIN" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="YOUR MEANS" c={C.glow} s={40} />
    </g>); },
  /* patience: a slow line that keeps climbing */
  patience: ({k, d}) => { const u = p(k, 0, d * 0.95, lin); const pts = range(41).map((i) => { const x = i / 40; return [CX - 380 + x * 760, SY - 60 - (Math.pow(1.9, x * 3) - 1) / (Math.pow(1.9, 3) - 1) * 300 + Math.sin(i * 1.7) * 8]; }); const n = Math.max(2, Math.round(u * 41)); return (
    <g>
      <line x1={CX - 380} y1={SY - 50} x2={CX + 380} y2={SY - 50} stroke={C.dim} strokeWidth={3} />
      <path d={`M${pts.slice(0, n).map((q) => q.join(',')).join(' L')}`} fill="none" stroke={C.glow} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={50} fill="url(#eiHalo)" /><circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={10} fill="#fff" />
      <Lbl x={CX + 380} y={SY - 10} t="TIME" c={C.grey} a="end" s={18} />
      <Lbl x={CX} y={SY + 220} t="INVEST" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="FOR THE LONG TERM" c={C.glow} s={36} />
    </g>); },
  /* two economies: then and now */
  eras: ({k}) => { const sp = p(k, 0, 0.5, inOut); return (
    <g>
      <line x1={CX} y1={SY - 330} x2={CX} y2={SY - 330 + 420 * sp} stroke={C.dim} strokeWidth={3} />
      <g opacity={sp} transform={`translate(${-40 * (1 - sp)} 0)`}>
        <Era x={CX - 210} y={SY - 300} t="THEN" />
        <g transform={`translate(${CX - 210} ${SY - 150})`}><rect x={-120} y={-80} width={240} height={160} rx={6} fill={C.deep} stroke={C.line} strokeWidth={3} />{range(5).map((i) => <rect key={i} x={-100} y={-60 + i * 26} width={i === 0 ? 200 : 140 + hash(i) * 50} height={i === 0 ? 14 : 8} rx={3} fill={C.grey} />)}</g>
        <Lbl x={CX - 210} y={SY + 20} t="ONE EMPLOYER" c={C.grey} s={17} /><Lbl x={CX - 210} y={SY + 52} t="LOCAL MARKETS" c={C.grey} s={17} />
      </g>
      <g opacity={sp} transform={`translate(${40 * (1 - sp)} 0)`}>
        <Era x={CX + 210} y={SY - 300} t="NOW" on />
        {range(9).map((i) => { const a = (i / 9) * Math.PI * 2 + k * 0.6; const x = CX + 210 + Math.cos(a) * 100, y = SY - 150 + Math.sin(a) * 80; return <g key={i}><line x1={CX + 210} y1={SY - 150} x2={x} y2={y} stroke={C.glow} strokeWidth={2} strokeOpacity={0.5} /><circle cx={x} cy={y} r={9} fill={C.glow} /></g>; })}
        <circle cx={CX + 210} cy={SY - 150} r={22} fill={C.b3} stroke="#fff" strokeWidth={3} />
        <Lbl x={CX + 210} y={SY + 20} t="ONLINE, GLOBAL" c={C.line} s={17} /><Lbl x={CX + 210} y={SY + 52} t="NEW WAYS TO EARN" c={C.glow} s={17} />
      </g>
      <Lbl x={CX} y={SY + 220} t="THE WORLD" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="CHANGED" c={C.glow} s={44} />
    </g>); },
  /* the old map no longer matches the terrain */
  mapmismatch: ({k}) => { const nw = p(k, 0.5, 1.3, inOut); return (
    <g>
      <OldMap x={CX} y={SY - 140} k={k} s={0.95} />
      <path d={`M${CX - 228},${SY - 26} C${CX - 100},${SY - 260} ${CX + 40},${SY + 0} ${CX + 228},${SY - 300}`} fill="none" stroke={C.glow} strokeWidth={6} strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - nw)} />
      <Lbl x={CX} y={SY + 220} t="THE ROADS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="HAVE MOVED" c={C.glow} s={40} />
    </g>); },
  /* the restructure email */
  email: ({k}) => { const a = p(k, 0.2, 0.6, back); return (
    <g>
      <Laptop y={SY + 20} s={0.95}>
        <rect x={-260} y={-280} width={520} height={56} rx={10} fill={C.deep} />
        <text x={-240} y={-244} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.line}>Inbox</text>
        <g transform={`translate(0 ${-170 - (1 - clamp(a)) * 60})`} opacity={clamp(a * 2)}><rect x={-260} y={-44} width={520} height={88} rx={14} fill={C.card} /><circle cx={-222} cy={0} r={10} fill={C.b3} /><text x={-200} y={-6} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg}>Restructure: update</text><text x={-200} y={24} fontFamily={SANS} fontSize={19} fontWeight={600} fill={C.grey}>Please join a short call at 9:00</text></g>
        <DocLines f={0} n={3} y0={-90} />
      </Laptop>
      <Lbl x={CX} y={SY + 220} t="JOBS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="AREN'T AS SECURE" c={C.glow} s={40} />
    </g>); },
  /* stability is a flat line; wealth is a different shape */
  stable: ({k}) => { const u = p(k, 0.1, 1.3, inOut); return (
    <g>
      <line x1={CX - 380} y1={SY - 60} x2={CX + 380} y2={SY - 60} stroke={C.dim} strokeWidth={3} />
      <path d={`M${CX - 380},${SY - 140} H${CX - 380 + 760 * u}`} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
      <path d={`M${CX - 380},${SY - 140} ${range(21).filter((i) => i / 20 <= u).map((i) => `L${CX - 380 + i * 38},${SY - 140 - Math.pow(i / 20, 2.2) * 150}`).join(' ')}`} fill="none" stroke={C.glow} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 10" opacity={p(k, 0.6, 1.0)} />
      <Lbl x={CX + 380} y={SY - 160} t="STABILITY" c={C.line} a="end" s={20} />
      <Lbl x={CX + 280} y={SY - 290} t="WEALTH" c={C.glow} a="end" s={20} o={p(k, 1.0, 1.4)} />
      <Lbl x={CX} y={SY + 220} t="NOT THE SAME" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THING" c={C.glow} s={44} />
    </g>); },
  /* one pipe of income vs several */
  streams: ({k}) => { const sp = p(k, 0.2, 0.9, inOut); const T = ['SALARY', 'SKILL ONLINE', 'SMALL BUSINESS', 'INVESTMENTS']; return (
    <g>
      <Lbl x={CX - 380} y={SY - 320} t="ONE PIPE" c={C.grey} a="start" s={20} o={1 - sp * 0.5} />
      {T.map((t, i) => { const on = i === 0 || p(k, 0.6 + i * 0.25, 0.9 + i * 0.25) > 0.5; const y = SY - 270 + i * 82; const flow = (k * 1.4 + i * 0.3) % 1; return <g key={t} opacity={i === 0 ? 1 : p(k, 0.5 + i * 0.25, 0.8 + i * 0.25)}><rect x={CX - 380} y={y} width={560} height={46} rx={23} fill={C.navy} stroke={on ? (i ? C.b3 : C.line) : C.dim} strokeWidth={3} /><circle cx={CX - 380 + 30 + flow * 500} cy={y + 23} r={8} fill={i ? C.glow : C.line} /><text x={CX - 350} y={y + 31} fontFamily={SANS} fontSize={20} fontWeight={800} fill={i ? '#fff' : C.line} letterSpacing={3}>{t}</text></g>; })}
      <rect x={CX + 230} y={SY - 270} width={150} height={290} rx={20} fill={C.deep} stroke="#fff" strokeWidth={3} />
      <rect x={CX + 244} y={SY + 6 - 270 * (0.25 + 0.7 * sp)} width={122} height={270 * (0.25 + 0.7 * sp) - 2} rx={12} fill={C.b3} opacity={0.8} />
      <Lbl x={CX} y={SY + 220} t="ONE JOB" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ONE INCOME. ONE RISK." c={C.glow} s={38} />
    </g>); },
  /* saving was enough: a jar slowly filling */
  saved: ({k, d}) => (
    <g>
      <Jar x={CX} y={SY - 20} s={1.3} fillK={0.15 + 0.75 * p(k, 0, d * 0.9, inOut)} />
      <Lbl x={CX} y={SY + 220} t="SAVING" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="WAS ENOUGH" c={C.glow} s={44} />
    </g>),
  /* idle cash: buying power quietly shrinking */
  jar: ({k, d}) => { const u = p(k, 0.2, d * 0.95, inOut); const items = 6 - Math.floor(u * 2.99); return (
    <g>
      <Jar x={CX - 230} y={SY - 30} s={1.05} fillK={0.7} dusty={u} />
      <Lbl x={CX - 230} y={SY + 30} t="SAME CASH" c={C.line} s={20} />
      {range(6).map((i) => { const on = i < items; return <rect key={i} x={CX + 80 + (i % 3) * 100} y={SY - 300 + Math.floor(i / 3) * 110} width={80} height={80} rx={14} fill={on ? C.b3 : 'none'} stroke={on ? '#fff' : C.dim} strokeWidth={3} strokeDasharray={on ? undefined : '6 6'} />; })}
      <Lbl x={CX + 230} y={SY - 40} t="BUYS LESS" c={C.glow} s={20} />
      <Lbl x={CX} y={SY + 220} t="CASH SITTING STILL" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="LOSES BUYING POWER" c={C.glow} s={36} />
    </g>); },
  /* idle vs put to work */
  idlework: ({k}) => { const sp = p(k, 0, 0.4, inOut); return (
    <g>
      <line x1={CX} y1={SY - 330} x2={CX} y2={SY + 40} stroke={C.dim} strokeWidth={3} opacity={sp} />
      <g opacity={sp}>
        <rect x={CX - 360} y={SY - 270} width={260} height={220} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} />
        <circle cx={CX - 230} cy={SY - 160} r={40} fill="none" stroke={C.line} strokeWidth={4} />{range(4).map((i) => <line key={i} x1={CX - 230} y1={SY - 160} x2={CX - 230 + Math.cos(i * 1.57) * 34} y2={SY - 160 + Math.sin(i * 1.57) * 34} stroke={C.line} strokeWidth={3} />)}
        <Lbl x={CX - 230} y={SY + 20} t="SAVED" c={C.line} s={22} /><Lbl x={CX - 230} y={SY - 300} t="SITTING STILL" c={C.grey} s={18} />
      </g>
      <g opacity={sp}>
        {[[CX + 190, SY - 180, 58, 1], [CX + 285, SY - 110, 40, -1.45]].map(([x, y, r, dir], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${k * 120 * dir})`}>{range(8).map((j) => <rect key={j} x={-8} y={-r - 12} width={16} height={18} rx={3} fill={C.b3} transform={`rotate(${j * 45})`} />)}<circle r={r} fill={C.b3} stroke="#fff" strokeWidth={3} /><circle r={r * 0.35} fill={C.bg} /></g>)}
        {range(4).map((i) => { const u = (k * 0.9 + i * 0.25) % 1; return <Coin key={i} x={CX + 90 + u * 260} y={SY - 300 + u * 80} r={10} o={Math.sin(u * Math.PI)} />; })}
        <Lbl x={CX + 230} y={SY + 20} t="INVESTED" c={C.glow} s={22} /><Lbl x={CX + 230} y={SY - 300} t="PUT TO WORK" c={C.glow} s={18} />
      </g>
      <Lbl x={CX} y={SY + 220} t="SAVING PROTECTS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="INVESTING GROWS" c={C.glow} s={40} />
    </g>); },
  /* a salary: one hour, one payment */
  hours: ({k}) => { const n = Math.min(6, Math.floor(k * 3.2)); return (
    <g>
      <HClock x={CX - 250} y={SY - 160} k={k} r={90} />
      {range(n).map((i) => <Coin key={i} x={CX - 60 + (i % 3) * 110} y={SY - 230 + Math.floor(i / 3) * 110} r={22} />)}
      <Lbl x={CX - 250} y={SY - 30} t="YOUR HOURS" c={C.line} s={20} /><Lbl x={CX + 50} y={SY - 30} t="YOUR PAY" c={C.glow} s={20} />
      <Lbl x={CX} y={SY + 220} t="A SALARY" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="PAYS FOR YOUR TIME" c={C.glow} s={38} />
    </g>); },
  /* a stake: slices of a business */
  stake: ({k}) => { const s = p(k, 0.2, 1.0, inOut); const arc = (a0: number, a1: number, r: number) => `M${CX},${SY - 150} L${CX + Math.cos(a0) * r},${SY - 150 + Math.sin(a0) * r} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${CX + Math.cos(a1) * r},${SY - 150 + Math.sin(a1) * r} Z`; return (
    <g>
      <Store x={CX} y={SY - 150 + 120} s={0.75} o={0.25} />
      <circle cx={CX} cy={SY - 150} r={160} fill="none" stroke={C.dim} strokeWidth={3} />
      {range(5).map((i) => { const a0 = -Math.PI / 2 + i * (Math.PI * 2 / 5), a1 = a0 + Math.PI * 2 / 5 - 0.04; const mine = i === 0; const off = mine ? 30 * s : 0; return <path key={i} d={arc(a0, a1, 160)} transform={`translate(${Math.cos((a0 + a1) / 2) * off} ${Math.sin((a0 + a1) / 2) * off})`} fill={mine ? C.b3 : C.deep} stroke="#fff" strokeWidth={3} opacity={p(k, i * 0.08, 0.3 + i * 0.08)} />; })}
      <Lbl x={CX + 250} y={SY - 300} t="YOUR STAKE" c={C.glow} s={20} o={s} />
      <Lbl x={CX} y={SY + 220} t="OWNING" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="A STAKE IN SOMETHING" c={C.glow} s={36} />
    </g>); },
  /* stop the clock: the salary stops, the asset keeps going */
  twoflows: ({k, d}) => { const stop = d * 0.4; const u = (x: number) => clamp(x); return (
    <g>
      <Lbl x={CX - 380} y={SY - 300} t="INCOME" c={C.line} a="start" s={20} />
      <line x1={CX - 380} y1={SY - 260} x2={CX - 380 + 760 * u(Math.min(k, stop) / d)} y2={SY - 260} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      {k > stop && <g opacity={p(k, stop, stop + 0.2)}><rect x={CX - 380 + 760 * stop / d + 16} y={SY - 284} width={140} height={48} rx={24} fill={C.deep} stroke={C.grey} strokeWidth={2} /><text x={CX - 380 + 760 * stop / d + 86} y={SY - 252} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={3}>YOU STOP</text></g>}
      <Lbl x={CX - 380} y={SY - 140} t="OWNERSHIP" c={C.glow} a="start" s={20} />
      <line x1={CX - 380} y1={SY - 100} x2={CX - 380 + 760 * u(k / d)} y2={SY - 100} stroke={C.b3} strokeWidth={8} strokeLinecap="round" />
      <circle cx={CX - 380 + 760 * u(k / d)} cy={SY - 100} r={40} fill="url(#eiHalo)" />
      <Lbl x={CX} y={SY + 220} t="CAN KEEP WORKING" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="WHEN YOU STOP" c={C.glow} s={40} />
    </g>); },
  /* a shield that blocks every risk, and every opportunity with it */
  shield: ({k}) => (
    <g>
      <Shield x={CX - 240} y={SY - 150} s={1.2} />
      {range(6).map((i) => { const opp = i % 2 === 1; const u = ((k * 0.8 + i / 6) % 1); const x = CX + 380 - u * 520; const hit = x < CX - 120; const bx = hit ? CX - 120 + (CX - 120 - x) * 0.6 : x; const y = SY - 280 + (i % 3) * 120 + (hit ? -(CX - 120 - x) * 0.4 : 0); return <g key={i} opacity={hit ? clamp(1 - (CX - 120 - x) / 140) : 1}><rect x={bx - 70} y={y - 20} width={140} height={40} rx={20} fill={opp ? C.b3 : C.deep} stroke={opp ? '#fff' : C.grey} strokeWidth={2.5} /><text x={bx} y={y + 7} fontFamily={SANS} fontSize={17} fontWeight={800} fill={opp ? '#fff' : C.line} textAnchor="middle" letterSpacing={2}>{opp ? 'OPPORTUNITY' : 'RISK'}</text></g>; })}
      <Lbl x={CX} y={SY + 220} t="AVOID ALL RISK" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="MISS EVERY CHANCE" c={C.glow} s={38} />
    </g>),
  /* every door locked, just in case */
  doors: ({k}) => (
    <g>
      {['COURSE', 'SIDE PROJECT', 'INVESTING', 'NEW ROLE'].map((t, i) => { const lk = p(k, 0.2 + i * 0.25, 0.4 + i * 0.25, back); return <g key={t} transform={`translate(0 ${-(1 - clamp(lk)) * 20})`}><Door x={CX - 315 + i * 210} y={SY - 60} t={t} lock={lk > 0.3} /></g>; })}
      <Lbl x={CX} y={SY + 220} t="OPPORTUNITIES" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="LEFT CLOSED" c={C.glow} s={40} />
    </g>),
  /* fear of all risk vs managing risk */
  manage: ({k}) => { const sp = p(k, 0.2, 0.9, inOut); const S = ['EMERGENCY FUND', 'SPREAD IT OUT', 'ONLY WHAT YOU CAN LOSE']; return (
    <g>
      <Lbl x={CX - 380} y={SY - 300} t="FEAR ALL RISK" c={C.grey} a="start" s={20} o={1 - sp * 0.6} />
      <rect x={CX - 380} y={SY - 280} width={760} height={50} rx={25} fill={C.deep} stroke={C.grey} strokeWidth={2} opacity={1 - sp * 0.6} />
      <Lbl x={CX - 380} y={SY - 170} t="MANAGE RISK" c={C.glow} a="start" s={20} o={sp} />
      {S.map((s, i) => { const e = p(k, 0.6 + i * 0.2, 0.9 + i * 0.2, back); return <g key={s} transform={`translate(${CX - 380} ${SY - 150 + i * 74}) scale(${e} 1)`} opacity={clamp(e)}><rect width={760} height={56} rx={16} fill={C.navy} stroke={C.b3} strokeWidth={3} /><circle cx={34} cy={28} r={14} fill={C.b3} /><text x={64} y={37} fontFamily={SANS} fontSize={24} fontWeight={800} fill="#fff" letterSpacing={2}>{s}</text></g>; })}
      <Lbl x={CX} y={SY + 220} t="SMALL, SENSIBLE RISKS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="YOU CAN AFFORD" c={C.glow} s={40} />
    </g>); },
  /* their world: an honest old map */
  oldmap: ({k}) => (
    <g>
      <OldMap x={CX} y={SY - 140} k={k} s={0.95} fold={p(k, 0, 0.6, inOut)} />
      <Lbl x={CX} y={SY + 220} t="KEEP WHAT WORKS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="UPDATE WHAT DOESN'T" c={C.glow} s={36} />
    </g>),
  /* what they wanted: you, safe */
  security: ({k}) => { const g = p(k, 0.1, 0.7, back); return (
    <g>
      <circle cx={CX} cy={SY - 140} r={220} fill="url(#eiHalo)" opacity={0.7 * g} />
      <House x={CX} y={SY - 20} s={1.05 * g} lit />
      <g transform={`translate(${CX} ${SY - 140})`}>{[0, 0.5].map((ph) => { const q = (k * 0.5 + ph) % 1; return <circle key={ph} r={200 + q * 60} fill="none" stroke={C.glow} strokeWidth={3 * (1 - q)} opacity={(1 - q) * g} />; })}</g>
      <Lbl x={CX} y={SY + 220} t="BACK THEN" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="IT WORKED" c={C.glow} s={40} />
    </g>); },
  /* their world, your world: the map handed across */
  worlds: ({k}) => { const u = p(k, 0.2, 1.2, inOut); return (
    <g>
      <OldMap x={lerp(CX - 180, CX + 160, u)} y={SY - 140} k={k} s={0.55} o={1 - u * 0.4} />
      <g opacity={u}>{range(7).map((i) => { const a = (i / 7) * Math.PI * 2 + k * 0.3; return <line key={i} x1={CX + 160} y1={SY - 140} x2={CX + 160 + Math.cos(a) * 200} y2={SY - 140 + Math.sin(a) * 150} stroke={C.glow} strokeWidth={3} strokeOpacity={0.55} />; })}</g>
      <Era x={CX - 260} y={SY + 60} t="THEIR WORLD" on={false} /><Era x={CX + 250} y={SY + 60} t="YOURS" on={u > 0.6} />
      <Lbl x={CX} y={SY + 220} t="FOR THE WORLD" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THEY LIVED IN" c={C.glow} s={40} />
    </g>); },
  /* the same advice under a magnifier: the reason underneath */
  why: ({k}) => { const m = p(k, 0.3, 1.1, inOut); const mx = lerp(CX - 300, CX + 80, m); return (
    <g>
      <Rule x={CX} y={SY - 250} t="Save your money" w={460} />
      <g opacity={p(k, 0.6, 1.1)}><rect x={CX - 330} y={SY - 160} width={660} height={120} rx={18} fill={C.navy} stroke={C.b3} strokeWidth={3} /><text x={CX} y={SY - 112} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={4}>THE REASON</text><text x={CX} y={SY - 72} fontFamily={SANS} fontSize={28} fontWeight={700} fill="#fff" textAnchor="middle">So one bad month can't sink you</text></g>
      <g transform={`translate(${mx} ${SY - 110})`}><circle r={70} fill="none" stroke="#fff" strokeWidth={6} /><line x1={50} y1={50} x2={100} y2={100} stroke="#fff" strokeWidth={12} strokeLinecap="round" /></g>
      <Lbl x={CX} y={SY + 220} t="ASK WHY" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THE ADVICE EXISTS" c={C.glow} s={40} />
    </g>); },
  /* does it still fit: a piece tested against today */
  fit: ({k}) => { const u = p(k, 0.2, 1.0, inOut); const ok = k > 1.2; return (
    <g>
      <path d={`M${CX + 40},${SY - 300} h300 v300 h-300 v-110 a40,40 0 0 0 0,-80 Z`} fill={C.deep} stroke={ok ? C.glow : C.dim} strokeWidth={4} />
      <g transform={`translate(${lerp(CX - 330, CX - 120, u)} ${SY - 150}) rotate(${(1 - u) * -20})`}><path d="M-140,-150 h180 v110 a40,40 0 0 1 0,80 v110 h-180 Z" fill={C.b3} stroke="#fff" strokeWidth={4} /><text x={-50} y={10} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={2}>ADVICE</text></g>
      <text x={CX + 200} y={SY - 140} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={3}>YOUR WORLD</text>
      <Lbl x={CX} y={SY + 220} t="DOES IT STILL" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="FIT YOUR WORLD?" c={C.glow} s={40} />
    </g>); },
  /* sort: keep, rethink */
  sort: ({k}) => { const R: [string, number][] = [['Spend less than you earn', 0], ['Avoid needless debt', 0], ['One job is enough', 1], ['Cash in the bank is enough', 1], ['Never take any risk', 1]]; const cnt = [0, 0]; return (
    <g>
      <Lbl x={CX - 220} y={SY - 320} t="KEEP" c={C.glow} s={26} /><Lbl x={CX + 220} y={SY - 320} t="UPDATE" c={C.line} s={26} />
      <line x1={CX} y1={SY - 340} x2={CX} y2={SY + 60} stroke={C.dim} strokeWidth={3} />
      {R.map(([t, side], i) => { const row = cnt[side]++; const u = p(k, 0.15 + i * 0.2, 0.55 + i * 0.2, inOut); const tx = CX + (side ? 220 : -220); const ty = SY - 250 + row * 90; return <Rule key={t} x={lerp(CX, tx, u)} y={lerp(SY + 40, ty, u)} t={t} w={400} s={0.78} dark={side === 1} o={clamp(u * 3)} />; })}
      <Lbl x={CX} y={SY + 220} t="KEEP WHAT WORKS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="UPDATE THE REST" c={C.glow} s={40} />
    </g>); },
  /* the two columns: what to keep */
  keepcol: ({k}) => { const T = ['Spend less than you earn', 'Avoid needless debt']; return (
    <g>
      <g transform={`translate(${CX} ${SY - 300}) scale(${p(k, 0, 0.35, back)})`}><circle cx={-110} cy={-8} r={30} fill={C.b3} /><Tick x={-110} y={-6} s={0.9} k={p(k, 0.2, 0.5)} /><text x={-62} y={6} fontFamily={SANS} fontSize={40} fontWeight={800} fill="#fff" letterSpacing={6}>KEEP</text></g>
      {T.map((t, i) => { const e = p(k, 0.35 + i * 0.25, 0.7 + i * 0.25, back); return <Rule key={t} x={CX} y={SY - 180 + i * 105} t={t} w={520} s={0.9 * clamp(e)} o={clamp(e * 2)} />; })}
      <Lbl x={CX} y={SY + 220} t="SOME OF IT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="IS STILL GREAT ADVICE" c={C.glow} s={36} />
    </g>); },
  /* ...and what to update */
  updatecol: ({k}) => (
    <g>
      <g transform={`translate(${CX} ${SY - 320}) scale(${p(k, 0, 0.35, back)})`}><g transform={`translate(-130 -8) rotate(${k * 120})`}><path d="M-18,-6 a20,20 0 0 1 36,-4 M18,6 a20,20 0 0 1 -36,4" fill="none" stroke={C.glow} strokeWidth={5} strokeLinecap="round" /><path d="M18,-22 v12 h-12 M-18,22 v-12 h12" fill="none" stroke={C.glow} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></g><text x={-90} y={6} fontFamily={SANS} fontSize={40} fontWeight={800} fill="#fff" letterSpacing={6}>UPDATE</text></g>
      {RULES.map((t, i) => { const e = p(k, 0.3 + i * 0.22, 0.65 + i * 0.22, back); return <g key={t}><Rule x={CX - 30} y={SY - 210 + i * 100} t={t} w={440} s={0.9 * clamp(e)} o={clamp(e * 2)} dark /><g transform={`translate(${CX + 250} ${SY - 210 + i * 100}) scale(${p(k, 0.6 + i * 0.22, 0.9 + i * 0.22, back)})`}><circle r={24} fill="none" stroke={C.glow} strokeWidth={3} /><text y={8} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.glow} textAnchor="middle">?</text></g></g>; })}
      <Lbl x={CX} y={SY + 220} t="SOME OF IT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="NEEDS AN UPDATE" c={C.glow} s={40} />
    </g>),
  /* a safety net first, then the long term */
  fund: ({k}) => { const g = p(k, 0.6, 1.8, inOut); const pts = range(21).map((i) => [CX + 20 + i * 18, SY - 80 - Math.pow(i / 20, 1.8) * 230 + Math.sin(i * 1.9) * 6]); const n = Math.max(2, Math.round(g * 21)); return (
    <g>
      <Jar x={CX - 220} y={SY - 40} s={0.95} fillK={p(k, 0, 0.6) * 0.8} />
      <Lbl x={CX - 220} y={SY + 20} t="EMERGENCY FUND" c={C.line} s={20} />
      <path d={`M${CX - 110},${SY - 140} h90`} stroke={C.glow} strokeWidth={4} markerEnd="" opacity={p(k, 0.4, 0.7)} /><path d={`M${CX - 34},${SY - 152} l14,12 l-14,12`} fill="none" stroke={C.glow} strokeWidth={4} opacity={p(k, 0.4, 0.7)} />
      <line x1={CX + 20} y1={SY - 70} x2={CX + 380} y2={SY - 70} stroke={C.dim} strokeWidth={3} />
      <path d={`M${pts.slice(0, n).map((q) => q.join(',')).join(' L')}`} fill="none" stroke={C.glow} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={9} fill="#fff" />
      <Lbl x={CX + 200} y={SY + 20} t="INVESTED, LONG TERM" c={C.glow} s={20} />
      <Lbl x={CX} y={SY + 220} t="A SAFETY NET FIRST" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THEN THE LONG TERM" c={C.glow} s={40} />
    </g>); },
  /* the respected path and your own branching off */
  branch: ({k}) => { const g = p(k, 0.1, 1.0, inOut); const b = p(k, 0.6, 1.6, inOut); return (
    <g>
      <path d={`M${CX - 380},${SY - 40} L${CX - 380 + 760 * g},${SY - 40}`} stroke={C.line} strokeWidth={8} strokeLinecap="round" strokeOpacity={0.6} />
      <path d={`M${CX - 60},${SY - 40} C${CX + 60},${SY - 40} ${CX + 120},${SY - 300} ${CX + 380},${SY - 300}`} fill="none" stroke={C.glow} strokeWidth={8} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - b)} />
      <circle cx={CX - 60} cy={SY - 40} r={16} fill="#fff" />
      <Lbl x={CX - 250} y={SY + 10} t="THEIR PATH" c={C.line} s={18} /><Lbl x={CX + 300} y={SY - 340} t="YOUR DECISIONS" c={C.glow} s={18} o={b} />
      <Lbl x={CX} y={SY + 220} t="RESPECT THEM. DECIDE FOR YOURSELF." c={C.line} s={24} />
    </g>); },
  /* the whole stack, understood: kept rules glow, the road goes on */
  understood: ({k}) => (
    <g>
      {['Spend less than you earn', 'Avoid needless debt', 'Own something too', 'Safety net, then invest', 'Small risks you can afford'].map((t, i) => { const e = p(k, i * 0.18, 0.4 + i * 0.18, back); return <Rule key={t} x={CX} y={SY - 320 + i * 88} t={t} w={520} s={0.85 * clamp(e)} o={clamp(e * 2)} dark={i > 2} />; })}
      <Lbl x={CX} y={SY + 220} t="YOUR MONEY RULES NOW" c={C.line} s={24} />
    </g>),
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};

/* ===================================================================== board */
const ALT = 'SOMETIMES, YOU NEED TO KNOW|HOW TO CONNECT THEM TO IT.';
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS: number[] = [];

export const Parents3: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const SPLIT: number = TLD.split ?? 1e9;
  const L0 = lines[li], dm = demos[di];
  const last = li === lines.length - 1;
  const L = last && t >= SPLIT ? {...L0, s: SPLIT, head: ALT} : last ? {...L0, e: Math.min(L0.e, SPLIT)} : L0;
  const SPACE = 1100, GL = 0.8, FY = 1500, Z = 1.2;
  const smooth = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);
  const lineOf = (tt: number) => { let q = 0; while (q < lines.length - 1 && lines[q + 1].s <= tt) q++; return q; };
  const act = (q: number) => (q <= 2 ? 0 : q <= 6 ? 1 : 2);
  const ai = act(li);
  const actStart = lines[lines.findIndex((_, q) => act(q) === ai)].s;
  const gl = ai > 0 ? smooth(clamp((t - actStart + 0.05) / GL)) : 1;
  const camX = lerp((ai - 1) * SPACE, ai * SPACE, gl);
  const chaos = CHAOS[li] ?? 0;
  const focusOn = ai === 2 ? p(t, actStart, actStart + 0.9, inOut) : 0;
  // interruption impulse (0..1): sharp attack, quick decay
  let imp = 0, ii = -1;
  INTR.forEach((ti, i) => { const x = t - ti; if (x > -0.04 && x < 0.5) { const v = x < 0 ? (x + 0.04) / 0.04 : Math.exp(-x * 9); if (v > imp) { imp = v; ii = i; } } });
  if (ai === 2) imp = 0;
  const seed = Math.floor(t * 30);
  // act transitions: chaos → reveal = slice glitch burst; reveal → focus = focus pull (blur to sharp)
  const a1 = lines.findIndex((_, q) => act(q) === 1), a2 = lines.findIndex((_, q) => act(q) === 2);
  const burst = 0;
  const pull = 0;
  const frag = Math.max(imp * 0.9, burst);
  // headline: words rise in one after another (kinetic), RGB-split on interruptions
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.length)) * 0.66));
  let wi = 0;
  const headline = (fill2: string | null, dx: number, op: number) => (
    <g opacity={op * (1 - hout)} transform={`translate(${dx} 0)`}>
      {parts.map((ln, j) => (
        <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j >= 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
          {(() => { let prev = 0; return ln.split(' ').map((w, q) => { const a = antic(t, L.s - 0.08 + (wi++) * 0.05, 0.36, 0.06); const off = (1 - clamp(a)) * 36; const dy = off - prev; prev = off; return <tspan key={q} dy={dy} opacity={clamp(a * 2.2)}>{w + (q < ln.split(' ').length - 1 ? ' ' : '')}</tspan>; }); })()}
        </text>
      ))}
    </g>
  );
  const nums = (q: number) => (lines[Math.max(0, q)].pill.match(/\d+/g) || ['0', '0']).map((v) => parseInt(v, 10));
  const pk = p(t, L0.s, L0.s + 0.7, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
  const prepN = Math.round(lerp(n0[0], n1[0], pk)), doneN = Math.round(lerp(n0[1], n1[1], pk));
  const pillHi = ai === 2;
  const brand = p(t, BRAND - 0.3, BRAND + 0.5, inOut);
  const stageCY = FY - 280 * Z;

  const renderDemo = (j: number) => {
    if (j < 0 || j >= demos.length) return null;
    const dj = demos[j], Dj = D[dj.id];
    if (!Dj) return null;
    const lj = act(lineOf(dj.s + 0.001));
    const sx = (lj * SPACE - camX) * Z;
    const kj = clamp(t - dj.s, 0, dj.d);
    let o = 1, sc = 1;
    if (j === di - 1) { if (lj === ai) { const x = clamp((t - dm.s) / 0.22); o = 1 - x; sc = 1 - 0.06 * x; } else if (Math.abs(sx) > W * 1.2) return null; }
    // entry transitions vary by act: chaos = glitch / slice / blur-smear; reveal = shard-in; focus = clean wipe / iris
    let fxX = 0, wipe = 1, iris = 1, blurX = 0, glitch = 0;
    if (j === di && di > 0) {
      const q = t - dm.s;
      const fx: string = 'blur'; // one calm transition everywhere: a smooth directional slide
      const newAct = lj !== act(lineOf(demos[Math.max(0, di - 1)].s + 0.001));
      if (fx === 'pop' || newAct) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
      if (!newAct) {
        if (fx === 'glitch' && q < 0.26) { glitch = 1 - q / 0.26; fxX = Math.sin(q * 200) * 30 * glitch; o = Math.floor(q * 40) % 3 ? 1 : 0.35; }
        if (fx === 'wipe') wipe = p(t, dm.s, dm.s + 0.42, inOut);
        if (fx === 'iris') iris = p(t, dm.s, dm.s + 0.45, inOut);
        if (fx === 'blur') { const e = p(t, dm.s, dm.s + 0.45); fxX = (1 - e) * 170; blurX = (1 - e) * 14; o = clamp(e * 3); }
      }
    }
    const fo = FLOOR[dj.id] ?? 330;
    const bob = Math.sin(t * 1.4 + j) * 3;
    return (
      <g key={j} opacity={o} transform={`translate(${CX + sx + fxX} ${FY - fo * Z * sc + bob}) scale(${Z * sc}) translate(${-CX} ${-SY})`}>
        {wipe < 1 && <clipPath id={`ew${j}`}><rect x={CX - 700} y={-2000} width={1400 * wipe} height={5000} /></clipPath>}
        {iris < 1 && <clipPath id={`ei${j}`}><circle cx={CX} cy={SY} r={20 + 760 * iris} /></clipPath>}
        {blurX > 0.5 && <filter id={`eb${j}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={`${blurX} 0`} /></filter>}
        {glitch > 0 && range(6).map((r) => <rect key={`gl${r}`} x={CX - 500} y={SY - 300 + hash(r + Math.floor(t * 30)) * 600} width={1000} height={4 + hash(r * 3) * 18} fill={r % 2 ? C.b3 : C.white} opacity={0.35 * glitch} />)}
        <polygon points={`${CX - 90},${-SY - 400} ${CX + 90},${-SY - 400} ${CX + 460},${SY + fo} ${CX - 460},${SY + fo}`} fill="url(#eiSpot)" />
        <ellipse cx={CX} cy={SY + fo} rx={300} ry={14} fill="#fff" opacity={0.06} />
        <g clipPath={wipe < 1 ? `url(#ew${j})` : iris < 1 ? `url(#ei${j})` : undefined}><g filter={blurX > 0.5 ? `url(#eb${j})` : 'url(#g2)'}><Dj k={kj} d={dj.d} /></g></g>
      </g>
    );
  };
  const stage = <g>{[di - 1, di].map(renderDemo)}</g>;
  const BANDS = 7;

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="eiHalo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="eiNeb" cx="50%" cy="45%" r="70%"><stop offset={0} stopColor="#171D29" stopOpacity={0.95} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <linearGradient id="eiSpot" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.1} /><stop offset={1} stopColor="#fff" stopOpacity={0.012} /></linearGradient>
          <linearGradient id="sbScanV" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.glow} stopOpacity={0} /><stop offset={1} stopColor={C.glow} stopOpacity={0.45} /></linearGradient>
          <linearGradient id="eiScan" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.glow} stopOpacity={0} /><stop offset={1} stopColor={C.glow} stopOpacity={0.35} /></linearGradient>
          <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          {frag > 0.03 && <filter id="eiDisp" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.003 0.09" numOctaves={2} seed={seed} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={frag * 110} xChannelSelector="R" yChannelSelector="G" /></filter>}
          {pull > 0.01 && <filter id="eiPull" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={pull * 16} /></filter>}
          <radialGradient id="eiVig" cx="50%" cy="50%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <filter id="tfSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3 0" /></filter>
          <radialGradient id="eiTunnelVig" cx="50%" cy="58%" r="60%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.55} /></radialGradient>
          {range(BANDS).map((b) => <clipPath key={b} id={`eiBand${b}`}><rect x={-200} y={(b * H) / BANDS} width={W + 400} height={H / BANDS + 1} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#eiNeb)" />
        {/* focus act: a quiet aligned dot grid behind everything */}
        {focusOn > 0 && <g opacity={0.1 * focusOn}>{range(14 * 24).map((i) => { const x = 40 + (i % 14) * 77, y = 60 + Math.floor(i / 14) * 80; return <circle key={i} cx={x} cy={y} r={1.6} fill={C.glow} />; })}</g>}
        {/* chaos act: drifting fragments multiply as focus drains */}
        {ai < 2 && range(Math.round(60 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
        {/* edge field: a slow generational ruler drifts up both margins; marks light from grey to glow as the beliefs get understood */}
        {(() => { const T1 = lines[a1].s; const lk = clamp((t - T1) / (BRAND - T1)); return <g opacity={0.28 * (1 - brand)}>{[0, 1].map((j) => <g key={j}>{range(30).map((i) => { const y = ((i * 70 - t * 18) % (H + 70) + H + 70) % (H + 70) - 35; const big = i % 5 === 0; const on = (1 - y / H) < lk * 1.1; const x0 = j ? W - 40 : 40; return <g key={i}><line x1={x0} y1={y} x2={x0 + (big ? 30 : 14) * (j ? -1 : 1)} y2={y} stroke={on ? C.glow : C.grey} strokeWidth={big ? 3 : 1.6} />{big && <circle cx={x0 + 44 * (j ? -1 : 1)} cy={y} r={4} fill={on ? C.glow : 'none'} stroke={on ? C.glow : C.grey} strokeWidth={1.6} />}</g>; })}</g>)}</g>; })()}
        {/* the floor line: dashed in the chaos, a precision ruler in focus */}
        <line x1={-50} y1={FY} x2={W + 50} y2={FY} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} strokeDasharray="12 12" strokeDashoffset={camX * Z} opacity={1 - focusOn} />
        {focusOn > 0 && <line x1={60} y1={FY} x2={60 + (W - 120) * focusOn} y2={FY} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} opacity={focusOn} />}
        {range(3).map((q) => { const T0 = 5 + q * 10, a = clamp((t - T0) / 0.9); if (a <= 0 || a >= 1) return null; const x0 = 120 + q * 280, y0 = 200 + q * 170; return <line key={`sh${q}`} x1={x0 + a * 520 - 130} y1={y0 + a * 260 - 65} x2={x0 + a * 520} y2={y0 + a * 260} stroke="#D9E3F2" strokeWidth={2.5} strokeLinecap="round" opacity={Math.sin(a * Math.PI) * 0.85} />; })}
        {STARS.map((s0, i) => { const s = {...s0, x: ((s0.x - camX * (0.08 + (i % 3) * 0.06)) % W + W) % W}; const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) * (1 - 0.5 * focusOn) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? '#D9E3F2' : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? '#D9E3F2' : C.glow} opacity={tw * 0.55} />; })}

        {/* headline: RGB split copies only while an interruption hits */}
        {frag > 0.05 && headline(C.b3, -frag * 16, 0.7)}
        {frag > 0.05 && headline(C.cyan, frag * 16, 0.55)}
        <g transform={`translate(${frag > 0.05 ? Math.sin(seed * 7.3) * frag * 10 : 0} 0)`}>{headline(null, 0, 1)}</g>
        {/* status pill: the FOCUS meter */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-290} y={-30} width={580} height={60} rx={30} fill={pillHi ? C.b3 : C.card} />
          {!pillHi && <rect x={-276} y={20} width={552 * clamp((prepN + doneN) / 4)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`KEEP ${prepN} · UPDATE ${doneN}`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

        {/* full-frame flash lines on a hit */}
        {imp > 0.25 && range(4).map((r) => <rect key={`fl${r}`} x={0} y={hash(r * 5 + seed) * H} width={W} height={2 + hash(r + seed) * 6} fill={r % 2 ? C.white : C.b3} opacity={0.25 * imp} />)}

        <rect width={W} height={H} fill="url(#eiVig)" />
        {focusOn > 0 && <rect width={W} height={H} fill="url(#eiTunnelVig)" opacity={focusOn * (1 - brand)} />}
        {brand > 0 && <rect width={W} height={H} fill={C.bg} opacity={brand} />}
        <g opacity={0.55 * (1 - brand)}><text x={128} y={168} fontFamily={SANS} fontSize={26} fontWeight={700} fill="#D9E3F2">Tk♛</text><text x={128} y={194} fontFamily={SANS} fontSize={13} fontWeight={600} fill="#8A96AD" letterSpacing={4}>MILLIONAIRE HABITS OS</text></g>
        <rect width={W} height={H} fill="#000" opacity={1 - clamp(t / 0.25)} />
      </svg>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 52, top: 128, width: 66, height: 66, objectFit: 'contain', opacity: 0.55 * (1 - brand)}} />
      {brand > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, BRAND + 0.2, BRAND + 1.0)}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, BRAND + 0.2, BRAND + 2)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
          <div style={{fontFamily: SANS, color: '#D9E3F2', fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
          <div style={{fontFamily: SANS, color: '#8A96AD', fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
