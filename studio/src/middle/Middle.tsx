import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * MILLIONS ARE MADE IN THE MIDDLE (Make Your First Online Dollar Effortlessly in 24 Hours Using AI). Same series engine
 * and clean dark look as the recent shorts (kinetic headline + status pill, a new visual every ~2 s on the floor line, one
 * gliding camera between act stages, crown end card, Tk♛ watermark, edge stars, house palette). No figures: buyers are
 * round bag nodes, sellers square tag nodes, the intermediary a glowing hub.
 *  - THE GAP: the app in the middle that cooks nothing; a booking for rooms the platform doesn't own; a car for sale with no
 *    serious buyer while someone else searches for exactly that car; two networks that need each other with no bridge.
 *  - THE ECONOMICS: commission on completion, one transaction split three ways, a recruiter usually paid by the employer,
 *    marketplace seller fees, a tracked affiliate link, a freight broker matching shippers and carriers, owning stock vs
 *    owning the match; then the caveat: an introduction alone is worth little, the value is time, trust and an easier deal.
 *  - THE PAYOFF: demand that already exists, people who struggle to find each other, friction removed; a network of buyers
 *    and sellers converging on one point under the final two-line message.
 * No figures are invented: every company line describes how a model works, not what anyone earns.
 */
const TLD = TL as any;
export const MI_SECONDS: number = TLD.duration;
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

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* the app in the middle: an order goes out, dinner comes back; no kitchen in between */
  kitchen: ({k}) => { const P = [[CX + 300, SY - 60], [CX, SY - 160], [CX - 300, SY - 60]]; const u1 = p(k, 0.2, 1.0, inOut), u2 = p(k, 1.0, 1.9, inOut); const [ax, ay] = along(P, u1), [bx, by] = along([...P].reverse(), u2); return (
    <g>
      <Store x={CX - 300} y={SY + 40} s={0.85} /><House x={CX + 300} y={SY + 40} s={0.85} />
      <Link x1={P[0][0]} y1={P[0][1]} x2={P[1][0]} y2={P[1][1]} g={p(k, 0, 0.3)} k={k} /><Link x1={P[1][0]} y1={P[1][1]} x2={P[2][0]} y2={P[2][1]} g={p(k, 0.1, 0.4)} k={k} />
      <Hub x={CX} y={SY - 160} s={0.8} k={k} />
      {u1 > 0 && u1 < 1 && <Coin x={ax} y={ay} r={12} />}
      {u2 > 0 && u2 < 1 && <g transform={`translate(${bx} ${by})`}><rect x={-20} y={-18} width={40} height={36} rx={6} fill="#fff" /><path d="M-8,-18 v-6 a8,8 0 0 1 16,0 v6" fill="none" stroke="#fff" strokeWidth={3} /></g>}
      <Lbl x={CX - 300} y={SY + 90} t="RESTAURANT" c={C.line} s={20} /><Lbl x={CX + 300} y={SY + 90} t="YOU" c={C.line} s={20} />
      <Lbl x={CX} y={SY + 220} t="THE APP IN THE MIDDLE" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="COOKS NOTHING" c={C.glow} s={40} />
    </g>); },
  /* a booking confirmed for a hotel the platform doesn't own */
  hotel: ({k}) => { const st = p(k, 0.7, 1.0, back); return (
    <g>
      <g transform={`translate(${CX + 190} ${SY + 40})`}>
        <rect x={-110} y={-330} width={220} height={330} fill={C.deep} stroke="#fff" strokeWidth={4} />
        {range(18).map((i) => <rect key={i} x={-84 + (i % 3) * 62} y={-300 + Math.floor(i / 3) * 46} width={44} height={28} rx={3} fill={hash(i * 7 + Math.floor(k * 2)) > 0.55 ? C.glow : C.navy} stroke={C.dim} strokeWidth={2} />)}
        <rect x={-26} y={-50} width={52} height={50} fill={C.navy} stroke="#fff" strokeWidth={3} />
      </g>
      <g transform={`translate(${CX - 200} ${SY - 150}) scale(${p(k, 0, 0.4, back)})`}>
        <rect x={-170} y={-70} width={340} height={140} rx={22} fill={C.card} />
        <circle cx={-120} cy={0} r={30} fill={C.b3} /><Tick x={-120} y={2} s={0.9} k={p(k, 0.3, 0.6)} />
        <text x={-74} y={-8} fontFamily={SANS} fontSize={26} fontWeight={800} fill={C.bg}>Booking confirmed</text>
        <text x={-74} y={26} fontFamily={SANS} fontSize={20} fontWeight={600} fill={C.grey}>2 nights · city centre</text>
      </g>
      <Link x1={CX - 30} y1={SY - 150} x2={CX + 80} y2={SY - 150} g={p(k, 0.4, 0.7)} k={k} />
      <g transform={`translate(${CX + 190} ${SY - 130}) rotate(-14) scale(${st})`} opacity={clamp(st)}><rect x={-140} y={-34} width={280} height={68} rx={8} fill="none" stroke={C.glow} strokeWidth={5} /><text y={13} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={6}>NOT OWNED</text></g>
      <Lbl x={CX} y={SY + 220} t="THE PLATFORM" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="OWNS NO ROOMS" c={C.glow} s={40} />
    </g>); },
  /* buyer, the middle, seller */
  middle: ({k}) => (
    <g>
      <Link x1={CX - 330} y1={SY - 80} x2={CX} y2={SY - 80} g={p(k, 0.1, 0.5)} k={k} /><Link x1={CX + 330} y1={SY - 80} x2={CX} y2={SY - 80} g={p(k, 0.1, 0.5)} k={k} />
      <Buyer x={CX - 330} y={SY - 80} s={1.5 * p(k, 0, 0.35, back)} /><Seller x={CX + 330} y={SY - 80} s={1.5 * p(k, 0, 0.35, back)} />
      <Hub x={CX} y={SY - 80} s={p(k, 0.4, 0.8, back)} k={k} />
      <Lbl x={CX - 330} y={SY + 20} t="BUYER" c={C.line} s={22} /><Lbl x={CX + 330} y={SY + 20} t="SELLER" c={C.line} s={22} />
      <Lbl x={CX} y={SY + 220} t="IN BETWEEN" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THE MIDDLE" c={C.glow} s={44} />
    </g>),
  /* money moves buyer to seller; a small slice stays in the middle */
  cut: ({k}) => (
    <g>
      <line x1={CX - 330} y1={SY - 120} x2={CX + 330} y2={SY - 120} stroke={C.glow} strokeWidth={3} strokeOpacity={0.4} />
      <Buyer x={CX - 330} y={SY - 120} s={1.3} /><Seller x={CX + 330} y={SY - 120} s={1.3} />
      <Hub x={CX} y={SY - 120} s={0.8} k={k} />
      {range(6).map((i) => { const u = (k * 0.9 - i * 0.28); if (u < 0 || u > 1) return null; const sl = i % 2 === 1; const x = lerp(CX - 290, sl ? CX : CX + 290, sl ? clamp(u * 2) : u); const y = sl && u > 0.5 ? lerp(SY - 120, SY + 10, (u - 0.5) * 2) : SY - 120; return <Coin key={i} x={x} y={y} r={sl ? 10 : 14} c={sl ? '#fff' : C.glow} />; })}
      {range(Math.min(4, Math.floor(Math.max(0, k * 0.9 - 0.8) / 0.56) + (k > 1.3 ? 1 : 0))).map((i) => <rect key={i} x={CX - 26} y={SY + 30 - i * 12} width={52} height={10} rx={5} fill="#fff" opacity={0.9} />)}
      <Lbl x={CX} y={SY + 220} t="A SMALL CUT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="OF EVERY DEAL" c={C.glow} s={40} />
    </g>),
  /* a car for sale: the days pass, no serious offer */
  carsale: ({k, d}) => { const day = 1 + Math.floor(p(k, 0.2, d * 0.95, lin) * 40); return (
    <g>
      <Car x={CX} y={SY - 30} s={1.4} />
      <g transform={`translate(${CX + 40} ${SY - 250}) rotate(${Math.sin(k * 2) * 3})`}><rect x={-120} y={-38} width={240} height={76} rx={10} fill={C.card} /><text y={14} fontFamily={SANS} fontSize={36} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={5}>FOR SALE</text></g>
      <text x={CX - 380} y={SY + 110} fontFamily={SANS} fontSize={28} fontWeight={800} fill={C.line} letterSpacing={4}>{`DAY ${day}`}</text>
      <text x={CX + 380} y={SY + 110} fontFamily={SANS} fontSize={28} fontWeight={800} fill={C.grey} textAnchor="end" letterSpacing={4}>SERIOUS OFFERS 0</text>
      <Lbl x={CX} y={SY + 220} t="SOMEONE IS SELLING" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="NO SERIOUS BUYER" c={C.glow} s={40} />
    </g>); },
  /* someone else is searching for exactly that car */
  search: ({k}) => { const q = 'that exact car, near me'; const n = Math.floor(p(k, 0.1, 1.1, lin) * q.length); const res = p(k, 1.2, 1.5); return (
    <g>
      <rect x={CX - 380} y={SY - 260} width={760} height={96} rx={48} fill={C.card} />
      <circle cx={CX - 320} cy={SY - 214} r={16} fill="none" stroke={C.bg} strokeWidth={4} /><line x1={CX - 308} y1={SY - 202} x2={CX - 294} y2={SY - 188} stroke={C.bg} strokeWidth={4} strokeLinecap="round" />
      <text x={CX - 270} y={SY - 202} fontFamily={SANS} fontSize={32} fontWeight={700} fill={C.bg}>{q.slice(0, n)}</text>
      <rect x={CX - 270 + n * 15.4} y={SY - 232} width={3} height={36} fill={C.b3} opacity={Math.floor(k * 3) % 2} />
      {range(3).map((i) => <rect key={i} x={CX - 380} y={SY - 130 + i * 80} width={760} height={60} rx={14} fill={C.deep} stroke={C.dim} strokeWidth={2} opacity={res * (1 - i * 0.25)} />)}
      <text x={CX} y={SY - 88} fontFamily={SANS} fontSize={28} fontWeight={800} fill={C.grey} textAnchor="middle" opacity={res} letterSpacing={3}>No matching results</text>
      <Lbl x={CX} y={SY + 220} t="SOMEONE ELSE WANTS IT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="CAN'T FIND IT" c={C.glow} s={40} />
    </g>); },
  /* two searchers in the same city, pinging, never crossing */
  apart: ({k}) => { const a = [CX - 260 + Math.sin(k * 1.3) * 70, SY - 120 + Math.cos(k * 1.7) * 90], b = [CX + 260 + Math.sin(k * 1.1 + 2) * 70, SY - 120 + Math.cos(k * 1.5 + 1) * 90]; return (
    <g>
      {range(9).map((i) => <line key={`r${i}`} x1={CX - 420 + i * 105} y1={SY - 300} x2={CX - 420 + i * 105} y2={SY + 70} stroke={C.dim} strokeWidth={2} />)}
      {range(4).map((i) => <line key={`c${i}`} x1={CX - 420} y1={SY - 280 + i * 110} x2={CX + 420} y2={SY - 280 + i * 110} stroke={C.dim} strokeWidth={2} />)}
      {[a, b].map(([x, y], j) => <g key={j}>{[0, 0.5].map((ph) => { const q = (k * 0.8 + ph + j * 0.25) % 1; return <circle key={ph} cx={x} cy={y} r={30 + q * 110} fill="none" stroke={C.glow} strokeWidth={2.5} opacity={(1 - q) * 0.7} />; })}{j ? <Seller x={x} y={y} s={1.1} /> : <Buyer x={x} y={y} s={1.1} />}</g>)}
      <Lbl x={CX} y={SY + 220} t="SAME CITY" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="NEVER MEET" c={C.glow} s={40} />
    </g>); },
  /* two whole networks that need each other, a dark gap between */
  blind: ({k}) => (
    <g>
      <Clusters k={k} />
      {range(3).map((i) => <text key={i} x={CX} y={SY - 170 + i * 110} fontFamily={SANS} fontSize={56} fontWeight={800} fill={C.grey} textAnchor="middle" opacity={0.4 + 0.4 * Math.sin(k * 3 + i * 2)}>?</text>)}
      <Lbl x={260} y={SY + 175} t="BUYERS" c={C.line} s={20} /><Lbl x={W - 260} y={SY + 175} t="SELLERS" c={C.line} s={20} />
      <Lbl x={CX} y={SY + 220} t="TWO SIDES" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="NO BRIDGE" c={C.glow} s={40} />
    </g>),
  /* measure the gap */
  gap: ({k}) => { const g = p(k, 0.1, 0.7, inOut); return (
    <g>
      <Clusters k={2} />
      <rect x={CX - 110 * g} y={SY - 290} width={220 * g} height={420} fill={C.b3} opacity={0.12} />
      <path d={`M${CX - 110 * g},${SY - 320} v-20 M${CX - 110 * g},${SY - 330} H${CX + 110 * g} M${CX + 110 * g},${SY - 320} v-20`} stroke={C.glow} strokeWidth={4} fill="none" />
      <text x={CX} y={SY - 360} fontFamily={SANS} fontSize={30} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={6} opacity={g}>THE GAP</text>
      <Lbl x={CX} y={SY + 220} t="NEITHER CAN FIND" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THE OTHER" c={C.glow} s={40} />
    </g>); },
  /* a hub drops into the gap and every node connects */
  bridge: ({k}) => { const hd = antic(k, 0, 0.5, 0.1); return (
    <g>
      {[...CL, ...CR].map((q, i) => <Link key={i} x1={CX} y1={SY - 80} x2={q.x} y2={q.y} g={p(k, 0.45 + (i % 7) * 0.05, 0.85 + (i % 7) * 0.05)} k={k} o={0.9} w={2.5} />)}
      <Clusters k={2} lit={p(k, 0.7, 1.4)} />
      <Hub x={CX} y={SY - 80 - (1 - clamp(hd)) * 300} s={0.9} k={k} o={clamp(hd * 3)} />
      <Lbl x={CX} y={SY + 220} t="THAT GAP" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="IS A BUSINESS" c={C.glow} s={40} />
    </g>); },
  /* an estate agent: viewing, offer, sale completes, commission */
  agent: ({k, d}) => { const st = ['VIEWING', 'OFFER', 'SOLD']; const g = p(k, 0.1, d * 0.6, inOut); const done = g > 0.98; const c = p(k, d * 0.62, d * 0.85, back); return (
    <g>
      <House x={CX} y={SY - 70} s={1.1} lit={done} />
      <line x1={CX - 330} y1={SY + 30} x2={CX + 330} y2={SY + 30} stroke={C.dim} strokeWidth={8} strokeLinecap="round" />
      <line x1={CX - 330} y1={SY + 30} x2={CX - 330 + 660 * g} y2={SY + 30} stroke={C.b3} strokeWidth={8} strokeLinecap="round" />
      {st.map((s, i) => { const on = g >= i / 2 - 0.001; return <g key={s}><circle cx={CX - 330 + i * 330} cy={SY + 30} r={14} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={4} /><Lbl x={CX - 330 + i * 330} y={SY + 90} t={s} c={on ? C.line : C.grey} s={20} /></g>; })}
      <g transform={`translate(${CX + 250} ${SY - 250}) scale(${c})`} opacity={clamp(c)}><circle r={56} fill={C.b3} stroke="#fff" strokeWidth={4} /><text y={22} fontFamily={SANS} fontSize={60} fontWeight={800} fill="#fff" textAnchor="middle">%</text></g>
      <Lbl x={CX} y={SY + 220} t="ESTATE AGENT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="COMMISSION ON COMPLETION" c={C.glow} s={32} />
    </g>); },
  /* one transaction, three sides */
  split: ({k}) => { const W3 = [['BUYER', 'PAYS'], ['MIDDLE', 'KEEPS A CUT'], ['SELLER', 'GETS THE REST']]; const s = p(k, 0.3, 0.9, inOut); return (
    <g>
      <rect x={CX - 400} y={SY - 230} width={800} height={70} rx={35} fill={C.deep} stroke="#fff" strokeWidth={3} />
      <rect x={CX - 400} y={SY - 230} width={800 * p(k, 0, 0.35)} height={70} rx={35} fill={C.b3} opacity={1 - s} />
      <rect x={CX - 400} y={SY - 230} width={130} height={70} rx={35} fill="#fff" opacity={s} transform={`translate(${s * 135} ${s * 0})`} />
      <rect x={CX - 400 + 140 * s + 135 * s} y={SY - 230} width={800 - 140 * s - 135 * s} height={70} rx={35} fill={C.b3} opacity={s} />
      <text x={CX} y={SY - 270} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4} opacity={1 - s}>THE SALE</text>
      {W3.map(([a, b], i) => { const e = p(k, 0.6 + i * 0.18, 1.0 + i * 0.18, back); return <g key={a} transform={`translate(${CX - 280 + i * 280} ${SY - 40}) scale(${e})`} opacity={clamp(e)}>{i === 0 ? <Buyer x={0} y={0} s={1.2} /> : i === 1 ? <Hub x={0} y={0} s={0.7} k={k} /> : <Seller x={0} y={0} s={1.2} />}<text y={84} fontFamily={SANS} fontSize={22} fontWeight={800} fill={i === 1 ? C.glow : C.line} textAnchor="middle" letterSpacing={4}>{a}</text><text y={116} fontFamily={SANS} fontSize={18} fontWeight={700} fill={C.grey} textAnchor="middle" letterSpacing={2}>{b}</text></g>; })}
      <Lbl x={CX} y={SY + 220} t="ONE TRANSACTION" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THREE SIDES" c={C.glow} s={40} />
    </g>); },
  /* a recruiter: CVs in, one role filled */
  recruit: ({k}) => { const pick = p(k, 0.9, 1.4, inOut); const fill = p(k, 1.4, 1.8, back); return (
    <g>
      {range(5).map((i) => { const sel = i === 2; const x = sel ? lerp(CX - 300, CX + 260, pick) : CX - 300 + (i - 2) * 8, y = sel ? lerp(SY - 240 + i * 50, SY - 120, pick) : SY - 240 + i * 50; const a = p(k, i * 0.1, i * 0.1 + 0.35, back); return <g key={i} transform={`translate(${x} ${y}) scale(${a})`} opacity={sel ? 1 : 1 - pick * 0.6}><rect x={-70} y={-44} width={140} height={88} rx={10} fill={sel && pick > 0 ? C.card : C.deep} stroke="#fff" strokeWidth={3} /><circle cx={-38} cy={-12} r={12} fill={sel && pick > 0 ? C.b3 : C.grey} /><rect x={-16} y={-20} width={68} height={8} rx={4} fill={sel && pick > 0 ? C.grey : C.dim} /><rect x={-16} y={-2} width={50} height={8} rx={4} fill={sel && pick > 0 ? C.grey : C.dim} /><rect x={-50} y={18} width={100} height={8} rx={4} fill={sel && pick > 0 ? C.grey : C.dim} /></g>; })}
      <Hub x={CX - 20} y={SY - 120} s={0.6} k={k} />
      <rect x={CX + 160} y={SY - 190} width={200} height={140} rx={16} fill="none" stroke={fill > 0.5 ? C.glow : C.grey} strokeWidth={4} strokeDasharray={fill > 0.5 ? undefined : '10 8'} />
      <text x={CX + 260} y={SY - 210} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4}>THE ROLE</text>
      <g transform={`translate(${CX + 330} ${SY - 50}) scale(${fill})`}><circle r={30} fill={C.b3} stroke="#fff" strokeWidth={3} /><Tick x={0} y={2} s={0.9} k={fill} /></g>
      <Lbl x={CX} y={SY + 220} t="RECRUITER" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ROLE FILLED" c={C.glow} s={40} />
    </g>); },
  /* who pays: the employer */
  fee: ({k}) => { const u = p(k, 0.4, 1.3, inOut); const [x, y] = along([[CX + 260, SY - 170], [CX, SY - 60], [CX - 260, SY - 170]], u); return (
    <g>
      <g transform={`translate(${CX + 260} ${SY - 40})`}><rect x={-80} y={-260} width={160} height={260} fill={C.deep} stroke="#fff" strokeWidth={4} />{range(10).map((i) => <rect key={i} x={-56 + (i % 2) * 66} y={-236 + Math.floor(i / 2) * 44} width={46} height={26} rx={3} fill={C.navy} stroke={C.dim} strokeWidth={2} />)}</g>
      <Hub x={CX - 260} y={SY - 170} s={0.8} k={k} />
      <path d={`M${CX + 260},${SY - 170} L${CX},${SY - 60} L${CX - 260},${SY - 170}`} fill="none" stroke={C.glow} strokeWidth={3} strokeOpacity={0.4} strokeDasharray="8 10" />
      {u > 0 && u < 1 && <Coin x={x} y={y} />}
      <Lbl x={CX + 260} y={SY + 20} t="EMPLOYER" c={C.line} s={20} /><Lbl x={CX - 260} y={SY - 70} t="RECRUITER" c={C.glow} s={20} />
      <Lbl x={CX} y={SY + 220} t="USUALLY PAID BY" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="THE EMPLOYER" c={C.glow} s={40} />
    </g>); },
  /* a marketplace: sellers on top, buyers below, every sale passes the centre */
  market: ({k}) => { const S = range(6).map((i) => [CX - 375 + i * 150, SY - 300]), B = range(6).map((i) => [CX - 375 + i * 150, SY + 60]); const hub = [CX, SY - 120]; return (
    <g>
      {[...S, ...B].map(([x, y], i) => <line key={i} x1={x} y1={y} x2={hub[0]} y2={hub[1]} stroke={C.line} strokeWidth={2} strokeOpacity={0.22} />)}
      {range(5).map((n) => { const u = (k * 1.1 - n * 0.32); if (u < 0 || u > 1) return null; const s = S[(n * 5 + 1) % 6], b = B[(n * 7 + 2) % 6]; const [x, y] = along([s, hub, b], u); const tick = u > 0.5 && u < 0.62; return <g key={n}><Coin x={x} y={y} r={11} />{tick && <circle cx={hub[0]} cy={hub[1]} r={60 + (u - 0.5) * 600} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - (u - 0.5) * 8} />}</g>; })}
      {S.map(([x, y], i) => <Seller key={`s${i}`} x={x} y={y} s={0.8 * p(k, i * 0.05, 0.3 + i * 0.05, back)} />)}
      {B.map(([x, y], i) => <Buyer key={`b${i}`} x={x} y={y} s={0.8 * p(k, 0.1 + i * 0.05, 0.4 + i * 0.05, back)} />)}
      <Hub x={hub[0]} y={hub[1]} s={0.75} k={k} />
      <Lbl x={CX} y={SY + 220} t="MARKETPLACES" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="SELLERS PAY FEES" c={C.glow} s={40} />
    </g>); },
  /* the network grows: each side brings more of the other */
  grow: ({k, d}) => { const n = Math.round(4 + p(k, 0, d * 0.9, lin) * 22); return (
    <g>
      {NET.slice(0, n).map((q, i) => <line key={`l${i}`} x1={CX} y1={SY - 70} x2={q.x} y2={q.y} stroke={C.glow} strokeWidth={2} strokeOpacity={0.35} />)}
      {NET.slice(0, n).map((q, i) => { const a = clamp((k * 26 / (d * 0.9) - (i - 4)) * 0.5 + (i < 4 ? 1 : 0)); return q.buyer ? <Buyer key={i} x={q.x} y={q.y} s={0.6 * a} /> : <Seller key={i} x={q.x} y={q.y} s={0.6 * a} />; })}
      <Hub x={CX} y={SY - 70} s={0.75} k={k} />
      <Lbl x={CX} y={SY + 220} t="MORE SELLERS ATTRACT" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="MORE BUYERS" c={C.glow} s={40} />
    </g>); },
  /* a tracked link */
  link: ({k}) => { const base = 'store.com/p/desk-lamp', tag = '?ref=YOU'; const n = Math.floor(p(k, 0.05, 0.9, lin) * (base.length + tag.length)); const shown = (base + tag).slice(0, n); const hl = p(k, 1.0, 1.3); return (
    <g>
      <rect x={CX - 410} y={SY - 240} width={820} height={100} rx={22} fill={C.card} />
      <path d={`M${CX - 360},${SY - 190} m-10,-10 h20 a10,10 0 0 1 0,20 h-6 M${CX - 360},${SY - 190} m10,10 h-20 a10,10 0 0 1 0,-20 h6`} fill="none" stroke={C.bg} strokeWidth={4} strokeLinecap="round" />
      <text x={CX - 320} y={SY - 178} fontFamily={SANS} fontSize={34} fontWeight={700} fill={C.bg}>{shown.slice(0, base.length)}<tspan fill={C.b3} fontWeight={800}>{shown.slice(base.length)}</tspan></text>
      <text x={CX} y={SY - 60} fontFamily={SANS} fontSize={22} fontWeight={800} fill={C.glow} textAnchor="middle" letterSpacing={4} opacity={hl}>?ref=YOU = WHO SENT THE CUSTOMER</text>
      <Lbl x={CX} y={SY + 220} t="AFFILIATES" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="A TRACKED LINK" c={C.glow} s={40} />
    </g>); },
  /* click, checkout, a cut comes back */
  track: ({k}) => { const P = [[CX - 330, SY - 140], [CX, SY - 140], [CX + 330, SY - 140]]; const u = p(k, 0.1, 1.0, inOut); const back2 = p(k, 1.1, 1.8, inOut); const [x, y] = along(P, u); return (
    <g>
      {P.slice(1).map((q, i) => <Link key={i} x1={P[i][0]} y1={P[i][1]} x2={q[0]} y2={q[1]} g={1} k={k} />)}
      <Hub x={P[0][0]} y={P[0][1]} s={0.65} k={k} lab="YOU" />
      <g transform={`translate(${P[1][0]} ${P[1][1]})`}><rect x={-60} y={-70} width={120} height={140} rx={14} fill={C.deep} stroke="#fff" strokeWidth={3} /><rect x={-40} y={-50} width={80} height={60} rx={6} fill={C.navy} stroke={C.glow} strokeWidth={2} /><rect x={-40} y={24} width={80} height={24} rx={12} fill={C.b3} /></g>
      <g transform={`translate(${P[2][0]} ${P[2][1]})`}><circle r={48} fill={u >= 1 ? C.b3 : C.deep} stroke="#fff" strokeWidth={4} /><Tick x={0} y={2} s={1.1} k={p(k, 1.0, 1.25)} /></g>
      {u > 0 && u < 1 && <g transform={`translate(${x} ${y - 50})`}><rect x={-46} y={-16} width={92} height={32} rx={16} fill={C.b3} /><text y={8} fontFamily={SANS} fontSize={18} fontWeight={800} fill="#fff" textAnchor="middle">ref=YOU</text></g>}
      {back2 > 0 && back2 < 1 && (() => { const [cx2, cy2] = along([P[2], [CX, SY - 20], P[0]], back2); return <Coin x={cx2} y={cy2} />; })()}
      <Lbl x={P[1][0]} y={SY - 40} t="PRODUCT" c={C.line} s={18} /><Lbl x={P[2][0]} y={SY - 60} t="SALE" c={C.line} s={18} />
      <Lbl x={CX} y={SY + 220} t="THE SALE IS TRACKED" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="YOU EARN A CUT" c={C.glow} s={40} />
    </g>); },
  /* a freight broker: shippers to carriers, no trucks of its own */
  freight: ({k}) => (
    <g>
      <Warehouse x={CX - 290} y={SY - 20} s={0.9} stock={0.7} />
      {range(3).map((i) => <Truck key={i} x={CX + 255 + (1 - p(k, 0.1 + i * 0.15, 0.6 + i * 0.15)) * 300} y={SY - 225 + i * 115} s={0.72} o={p(k, 0.1 + i * 0.15, 0.4 + i * 0.15)} />)}
      <Link x1={CX - 170} y1={SY - 100} x2={CX} y2={SY - 160} g={p(k, 0.3, 0.6)} k={k} />
      {range(3).map((i) => <Link key={i} x1={CX} y1={SY - 160} x2={CX + 160} y2={SY - 262 + i * 115} g={p(k, 0.6 + i * 0.1, 0.9 + i * 0.1)} k={k} />)}
      <Hub x={CX} y={SY - 160} s={0.7} k={k} />
      <Lbl x={CX - 290} y={SY + 50} t="SHIPPERS" c={C.line} s={20} /><Lbl x={CX + 270} y={SY + 50} t="CARRIERS" c={C.line} s={20} />
      <Lbl x={CX} y={SY + 220} t="FREIGHT BROKERS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="OFTEN NO TRUCKS" c={C.glow} s={40} />
    </g>),
  /* owning the stock vs owning the connection */
  ownvs: ({k}) => { const sp = p(k, 0, 0.5, inOut); return (
    <g>
      <line x1={CX} y1={SY - 330} x2={CX} y2={SY + 90 * sp} stroke={C.dim} strokeWidth={3} />
      <g transform={`translate(${-60 * (1 - sp)} 0)`} opacity={sp}>
        <Warehouse x={CX - 230} y={SY - 40} s={0.95} stock={p(k, 0.4, 1.4, lin)} />
        <Lbl x={CX - 230} y={SY - 270} t="OWNS THE STOCK" c={C.line} s={22} />
        {['BUYS IT FIRST', 'STORES IT', 'CARRIES THE RISK'].map((s, i) => <Lbl key={s} x={CX - 230} y={SY + 30 + i * 32} t={s} c={C.grey} s={17} o={p(k, 0.6 + i * 0.2, 0.9 + i * 0.2)} />)}
      </g>
      <g transform={`translate(${60 * (1 - sp)} 0)`} opacity={sp}>
        {range(6).map((i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; const x = CX + 230 + Math.cos(a) * 130, y = SY - 130 + Math.sin(a) * 110; return <g key={i}><Link x1={CX + 230} y1={SY - 130} x2={x} y2={y} g={p(k, 0.5 + i * 0.08, 0.8 + i * 0.08)} k={k} w={2.5} />{i % 2 ? <Seller x={x} y={y} s={0.55} /> : <Buyer x={x} y={y} s={0.55} />}</g>; })}
        <Hub x={CX + 230} y={SY - 130} s={0.55} k={k} />
        <Lbl x={CX + 230} y={SY - 270} t="OWNS THE MATCH" c={C.glow} s={22} />
        {['NO STOCK', 'NO WAREHOUSE', 'SELLS ACCESS'].map((s, i) => <Lbl key={s} x={CX + 230} y={SY + 30 + i * 32} t={s} c={i === 2 ? C.glow : C.grey} s={17} o={p(k, 0.6 + i * 0.2, 0.9 + i * 0.2)} />)}
      </g>
      <Lbl x={CX} y={SY + 220} t="TWO WAYS TO EARN" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="OWN IT OR CONNECT IT" c={C.glow} s={36} />
    </g>); },
  /* an introduction alone: the value meter barely moves */
  intro: ({k}) => { const m = p(k, 0.6, 1.2) * 0.07; return (
    <g>
      <Buyer x={CX - 250} y={SY - 200} s={1.3} /><Seller x={CX + 250} y={SY - 200} s={1.3} />
      <Link x1={CX - 200} y1={SY - 200} x2={CX + 200} y2={SY - 200} g={p(k, 0.1, 0.5)} k={k} c={C.grey} />
      <g transform={`translate(${CX} ${SY - 270}) scale(${p(k, 0.3, 0.6, back)})`}><rect x={-110} y={-30} width={220} height={60} rx={30} fill={C.card} /><text y={9} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.bg} textAnchor="middle">"Meet each other"</text></g>
      <Lbl x={CX - 380} y={SY - 40} t="VALUE ADDED" c={C.line} a="start" s={20} />
      <rect x={CX - 380} y={SY - 20} width={760} height={30} rx={15} fill={C.deep} /><rect x={CX - 380} y={SY - 20} width={Math.max(10, 760 * m)} height={30} rx={15} fill={C.grey} />
      <Lbl x={CX} y={SY + 220} t="AN INTRODUCTION" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ISN'T WORTH MUCH" c={C.glow} s={40} />
    </g>); },
  /* time saved: the search shrinks */
  time: ({k}) => { const s = p(k, 0.4, 1.2, inOut); return (
    <g>
      <Lbl x={CX - 380} y={SY - 200} t="SEARCHING ALONE" c={C.line} a="start" s={20} />
      <rect x={CX - 380} y={SY - 180} width={760} height={36} rx={18} fill={C.grey} opacity={0.7} />
      {range(8).map((i) => <circle key={i} cx={CX - 360 + i * 103} cy={SY - 162} r={6} fill={C.bg} />)}
      <Lbl x={CX - 380} y={SY - 70} t="WITH SOMEONE IN THE MIDDLE" c={C.glow} a="start" s={20} />
      <rect x={CX - 380} y={SY - 50} width={lerp(760, 150, s)} height={36} rx={18} fill={C.b3} />
      <circle cx={CX - 380 + lerp(760, 150, s) + 36} cy={SY - 32} r={22} fill="none" stroke={C.glow} strokeWidth={3} opacity={s} /><Tick x={CX - 380 + lerp(760, 150, s) + 36} y={SY - 30} s={0.6} k={p(k, 1.1, 1.4)} c={C.glow} />
      <Lbl x={CX} y={SY + 220} t="THE VALUE IS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="TIME SAVED" c={C.glow} s={44} />
    </g>); },
  /* trust: checked, reviewed, protected */
  trust: ({k}) => { const T = ['Seller checked', 'Reviews visible', 'Payment protected']; const sh = p(k, 0, 0.45, back); return (
    <g>
      <g transform={`translate(${CX - 230} ${SY - 130}) scale(${sh})`}><circle r={150} fill="url(#eiHalo)" /><path d="M0,-110 L90,-74 V-4 C90,60 46,96 0,116 C-46,96 -90,60 -90,-4 V-74 Z" fill={C.b3} stroke="#fff" strokeWidth={5} strokeLinejoin="round" /><Tick x={0} y={0} s={2.2} k={p(k, 0.3, 0.7)} /></g>
      {T.map((s, i) => { const e = p(k, 0.4 + i * 0.25, 0.7 + i * 0.25, back); return <g key={s} transform={`translate(${CX + 20} ${SY - 230 + i * 92})`} opacity={clamp(e)}><circle cx={18} cy={-8} r={18} fill={C.b3} /><Tick x={18} y={-8} s={0.6} k={e} /><text x={52} y={2} fontFamily={SANS} fontSize={28} fontWeight={800} fill="#fff">{s}</text></g>; })}
      <Lbl x={CX} y={SY + 220} t="THE VALUE IS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="TRUST" c={C.glow} s={48} />
    </g>); },
  /* a tangled deal straightens into one path */
  easy: ({k}) => { const s = p(k, 0.5, 1.4, inOut); const pts = range(9).map((i) => [CX - 360 + i * 90, SY - 120 + (i % 2 ? -1 : 1) * (i > 0 && i < 8 ? 130 : 0) * (1 - s) + Math.sin(i * 2.1) * 60 * (1 - s)]); const lab = ['FIND', 'CHECK', 'AGREE', 'PAY', 'DELIVER']; return (
    <g>
      <path d={`M${pts.map((q) => q.join(',')).join(' L')}`} fill="none" stroke={s > 0.9 ? C.b3 : C.grey} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {lab.map((l, i) => { const q = pts[i * 2]; return <g key={l}><circle cx={q[0]} cy={q[1]} r={14} fill={s > 0.9 ? '#fff' : C.deep} stroke="#fff" strokeWidth={3} /><Lbl x={q[0]} y={q[1] + (i % 2 ? -34 : 50) * (1 - s) + 50 * s} t={l} c={C.line} s={17} /></g>; })}
      <Buyer x={CX - 420} y={SY - 120} s={0.8} /><Seller x={CX + 420} y={SY - 120} s={0.8} />
      <Lbl x={CX} y={SY + 220} t="THE VALUE IS" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="AN EASIER DEAL" c={C.glow} s={40} />
    </g>); },
  /* demand that already exists: requests rising everywhere */
  demand: ({k}) => { const Q = ['looking for a…', 'anyone know a…', 'need someone who…', 'where can I find…', 'recommend a…', 'who sells…']; return (
    <g>
      {range(10).map((i) => { const u = ((k * 0.45 + hash(i * 3.3)) % 1); const x = CX - 300 + hash(i * 7.1) * 600; const y = SY + 60 - u * 400; return <g key={i} transform={`translate(${x} ${y})`} opacity={Math.sin(u * Math.PI) * clamp(k * 3)}><rect x={-120} y={-26} width={240} height={52} rx={26} fill={C.deep} stroke={i % 3 ? C.dim : C.glow} strokeWidth={2.5} /><text y={8} fontFamily={SANS} fontSize={21} fontWeight={700} fill={i % 3 ? C.line : '#fff'} textAnchor="middle">{Q[i % Q.length]}</text></g>; })}
      <Lbl x={CX} y={SY + 220} t="DEMAND" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ALREADY EXISTS" c={C.glow} s={40} />
    </g>); },
  /* two paths that circle and miss */
  struggle: ({k, d}) => { const u = p(k, 0, d * 0.95, lin); const path = (j: number) => range(60).map((i) => { const a = i / 59 * u * 9 + j * 3; return [CX + (j ? 150 : -150) + Math.sin(a * 1.3) * 140 * (j ? -1 : 1), SY - 120 + Math.cos(a) * 140]; }); return (
    <g>
      {[0, 1].map((j) => { const P = path(j); const e = P[P.length - 1]; return <g key={j}><path d={`M${P.map((q) => q.join(',')).join(' L')}`} fill="none" stroke={j ? C.line : C.glow} strokeWidth={3} strokeOpacity={0.6} strokeDasharray="6 8" />{j ? <Seller x={e[0]} y={e[1]} s={0.8} /> : <Buyer x={e[0]} y={e[1]} s={0.8} />}</g>; })}
      <Lbl x={CX} y={SY + 220} t="LOOK FOR PEOPLE WHO" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="STRUGGLE TO FIND EACH OTHER" c={C.glow} s={32} />
    </g>); },
  /* friction: a wall of bricks between them, removed by the middle */
  friction: ({k}) => { const go = p(k, 0.7, 1.5, inOut); return (
    <g>
      <Buyer x={CX - 340} y={SY - 120} s={1.2} lit={go > 0.9} /><Seller x={CX + 340} y={SY - 120} s={1.2} lit={go > 0.9} />
      {range(15).map((i) => { const c = i % 3, r = Math.floor(i / 3); const fall = clamp(go * 1.6 - hash(i) * 0.6); return <rect key={i} x={CX - 100 + c * 68 + (r % 2) * 10} y={SY - 270 + r * 60 + fall * 500} width={62} height={54} rx={5} fill={C.deep} stroke={C.grey} strokeWidth={2.5} opacity={1 - fall} transform={`rotate(${fall * (hash(i * 3) - 0.5) * 90} ${CX - 70 + c * 68} ${SY - 243 + r * 60})`} />; })}
      <text x={CX} y={SY - 300} fontFamily={SANS} fontSize={24} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={6} opacity={1 - go}>FRICTION</text>
      <Link x1={CX - 290} y1={SY - 120} x2={CX + 290} y2={SY - 120} g={p(k, 1.1, 1.6)} k={k} />
      <Hub x={CX} y={SY - 120} s={0.7 * p(k, 1.0, 1.4, back)} k={k} />
      <Lbl x={CX} y={SY + 220} t="FIND THE FRICTION" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="REMOVE IT" c={C.glow} s={40} />
    </g>); },
  /* the ending: buyers and sellers converge on one point */
  network: ({k}) => { const g = p(k, 0, 1.6, inOut); return (
    <g>
      {NET.map((q, i) => <Link key={`l${i}`} x1={q.x} y1={q.y} x2={CX} y2={SY - 70} g={clamp(g * 1.6 - (i % 9) * 0.06)} k={k} w={2.2} o={0.85} />)}
      {NET.map((q, i) => q.buyer ? <Buyer key={i} x={q.x} y={q.y + Math.sin(k + i) * 4} s={0.55} /> : <Seller key={i} x={q.x} y={q.y + Math.sin(k + i) * 4} s={0.55} />)}
      <Hub x={CX} y={SY - 70} s={0.85} k={k} />
      <Lbl x={CX} y={SY + 290} t="BUYERS · SELLERS" c={C.line} s={26} />
    </g>); },
  /* deals flowing through the centre in every direction */
  hubfinal: ({k}) => (
    <g>
      {NET.map((q, i) => <line key={`l${i}`} x1={q.x} y1={q.y} x2={CX} y2={SY - 70} stroke={C.glow} strokeWidth={2} strokeOpacity={0.4} />)}
      {range(10).map((n) => { const a = NET[(n * 7) % 26], b = NET[(n * 11 + 5) % 26]; const u = ((k * 0.8 + n * 0.1) % 1); const [x, y] = along([[a.x, a.y], [CX, SY - 70], [b.x, b.y]], u); return <Coin key={n} x={x} y={y} r={9} o={Math.sin(u * Math.PI)} />; })}
      {NET.map((q, i) => q.buyer ? <Buyer key={i} x={q.x} y={q.y} s={0.55} lit={hash(i + Math.floor(k * 3)) > 0.8} /> : <Seller key={i} x={q.x} y={q.y} s={0.55} lit={hash(i + Math.floor(k * 3)) > 0.8} />)}
      <Hub x={CX} y={SY - 70} s={1} k={k} />
      <Lbl x={CX} y={SY + 290} t="ONE CONNECTION POINT" c={C.glow} s={30} />
    </g>),
  /* the whole constellation lit */
  allconnected: ({k}) => (
    <g>
      {NET.map((q, i) => <line key={`l${i}`} x1={q.x} y1={q.y} x2={CX} y2={SY - 70} stroke={C.glow} strokeWidth={2.4} strokeOpacity={0.55} />)}
      {NET.map((q, i) => { const nx = NET[(i + 1) % 26]; return <line key={`r${i}`} x1={q.x} y1={q.y} x2={nx.x} y2={nx.y} stroke={C.line} strokeWidth={1.6} strokeOpacity={0.25 * p(k, 0.2 + i * 0.03, 0.6 + i * 0.03)} />; })}
      {NET.map((q, i) => { const on = p(k, 0.1 + i * 0.04, 0.3 + i * 0.04) > 0.5; return q.buyer ? <Buyer key={i} x={q.x} y={q.y} s={0.55} lit={on} /> : <Seller key={i} x={q.x} y={q.y} s={0.55} lit={on} />; })}
      <Hub x={CX} y={SY - 70} s={1.1} k={k} />
      <Lbl x={CX} y={SY + 290} t="CONNECTED" c={C.glow} s={34} />
    </g>),
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};

/* ===================================================================== board */
const ALT = 'SOMETIMES, YOU NEED TO KNOW|HOW TO CONNECT THEM TO IT.';
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.1, 0.1, 0.25, 0.3, 0.08, 0.08, 0.08, 0.1];

export const Middle: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 3 ? 0 : q <= 7 ? 1 : 2);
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
  const burst = Math.max(0, 1 - Math.abs(t - lines[a1].s) / 0.22);
  const pull = t >= lines[a2].s - 0.3 && t < lines[a2].s + 0.6 ? (t < lines[a2].s ? (t - lines[a2].s + 0.3) / 0.3 : 1 - p(t, lines[a2].s, lines[a2].s + 0.6, inOut)) : 0;
  const frag = Math.max(imp * 0.9, burst);
  // headline: words rise in one after another (kinetic), RGB-split on interruptions
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.length)) * 0.66));
  let wi = 0;
  const headline = (fill2: string | null, dx: number, op: number) => (
    <g opacity={op * (1 - hout)} transform={`translate(${dx} 0)`}>
      {parts.map((ln, j) => (
        <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={fill2 ?? (j === 1 ? C.glow : C.white)} textAnchor="middle" letterSpacing={1} filter={fill2 ? undefined : 'url(#g2S)'}>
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
      const fx = lj === 0 ? ['glitch', 'blur', 'glitch', 'pop'][j % 4] : lj === 1 ? ['glitch', 'blur'][j % 2] : ['wipe', 'iris'][j % 2];
      const newAct = lj !== act(lineOf(demos[Math.max(0, di - 1)].s + 0.001));
      if (fx === 'pop' || newAct) { const e = antic(t, dm.s, 0.4, 0.05); o = clamp(e * 2.2); sc = 0.9 + 0.1 * e; }
      if (!newAct) {
        if (fx === 'glitch' && q < 0.26) { glitch = 1 - q / 0.26; fxX = Math.sin(q * 200) * 30 * glitch; o = Math.floor(q * 40) % 3 ? 1 : 0.35; }
        if (fx === 'wipe') wipe = p(t, dm.s, dm.s + 0.42, inOut);
        if (fx === 'iris') iris = p(t, dm.s, dm.s + 0.45, inOut);
        if (fx === 'blur') { const e = p(t, dm.s, dm.s + 0.32); fxX = (1 - e) * 280; blurX = (1 - e) * 30; o = clamp(e * 3); }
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
        {/* edge field: buyer nodes down the left margin, seller nodes down the right; unlinked in act 0, a chain of links grows through acts 1-2 */}
        {(() => { const T1 = lines[a1].s; const lk = clamp((t - T1) / (BRAND - T1)); return <g opacity={0.3 * (1 - brand)}>{[0, 1].map((j) => { const N = 12; const P = range(N).map((i) => ({x: j ? W - 46 - hash(i * 2.7 + j) * 40 : 46 + hash(i * 3.1) * 40, y: 300 + i * 125 + Math.sin(t * 0.8 + i) * 8})); return <g key={j}>{P.slice(1).map((q, i) => { const g = clamp(lk * N - i); return g > 0 ? <line key={i} x1={P[i].x} y1={P[i].y} x2={lerp(P[i].x, q.x, g)} y2={lerp(P[i].y, q.y, g)} stroke={C.glow} strokeWidth={2} /> : null; })}{P.map((q, i) => { const on = clamp(lk * N - i + 1) > 0.5; const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + i * 1.3 + j); return j ? <rect key={i} x={q.x - 7} y={q.y - 7} width={14} height={14} rx={3} fill={on ? C.glow : 'none'} stroke={C.line} strokeWidth={2} opacity={tw} /> : <circle key={i} cx={q.x} cy={q.y} r={7.5} fill={on ? C.glow : 'none'} stroke={C.line} strokeWidth={2} opacity={tw} />; })}</g>; })}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 48)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`CONNECTED ${prepN} · DEALS ${doneN}`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

        {/* the turn: shockwave that clears the clutter */}
        {(() => { const e = (t - lines[a1].s) / 0.7; if (e < 0 || e > 1) return null; return <g>{[0, 0.12].map((dl) => { const q = clamp(e - dl); return <circle key={dl} cx={CX} cy={1150} r={40 + q * 1300} fill="none" stroke={C.glow} strokeWidth={10 * (1 - q)} opacity={1 - q} />; })}</g>; })()}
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
