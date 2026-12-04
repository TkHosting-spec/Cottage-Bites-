import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * YOU'RE NOT LAZY. YOU'RE MENTALLY OVERLOADED. (The Invisible Skill You're Missing). Same series engine and clean look
 * as the recent shorts (kinetic headline + status pill, a new visual every ~2 s on the floor line, one gliding camera
 * between act stages, crown end card, Tk♛ watermark, edge stars, house palette). No figures: the story is told through
 * one task on a laptop and the open loops that pile up around it.
 *  - THE SITUATION: the laptop opens on one task; 20 minutes later three folders are renamed; the phone unlocked for no
 *    reason; one thought branching into the email, the bill, the Tuesday promise; a cursor hopping between unfinished
 *    windows. Dark "open loop" cards arrive on each beat and FOLLOW the viewer from scene to scene, burying the task.
 *  - THE EXPLANATION: LAZY struck out for FULL; working memory as a few slots that every loop wants; attention residue
 *    (Leroy 2009) as a ghost left on the last task; decisions forking before you start, a to-do list growing while DONE
 *    stays at 0. The loop cards stay at the edges.
 *  - CLARITY: the loops fly out of the frame onto a written list; the list collapses into ONE next step; back at the
 *    same desk with nothing around it, the report finally fills; the noise collapses into one clean line.
 */
const TLD = TL as any;
export const OV_SECONDS: number = TLD.duration;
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

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  /* the laptop opens; one task, one blinking cursor */
  desk: ({k}) => { const op = p(k, 0, 0.6, back); return (
    <g>
      <Laptop y={SY + 40} open={op}>
        <text x={-240} y={-250} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff">Report: draft</text>
        <rect x={-240} y={-218} width={3} height={30} fill={C.glow} opacity={Math.floor(k * 2.4) % 2 ? 0 : 1} />
        <DocLines f={0} />
      </Laptop>
      <Lbl x={CX} y={SY + 220} t="ONE TASK" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="BLINKING CURSOR" c={C.glow} s={36} />
    </g>); },
  /* twenty minutes later: three folders renamed */
  folders: ({k}) => { const N = ['Final', 'Final v2', 'FINAL final']; return (
    <g>
      <Laptop y={SY + 40}>
        {N.map((n, i) => { const a = antic(k, 0.1 + i * 0.35, 0.35, 0.08); return <g key={i} opacity={clamp(a * 3)} transform={`translate(${-170 + i * 170} ${-150})`}><path d="M-60,-40 h40 l12,14 h68 v86 h-120 Z" fill={C.b3} stroke="#fff" strokeWidth={3} /><text x={0} y={90} fontFamily={SANS} fontSize={20} fontWeight={800} fill="#fff" textAnchor="middle">{n}</text>{i === 2 && k > 1.1 && <rect x={-60} y={100} width={120 * clamp((k - 1.1) * 3)} height={3} fill={C.glow} />}</g>; })}
        <Cursor x={-170 + Math.min(2, Math.floor(k * 2.8)) * 170 + 20} y={-110 + Math.sin(k * 9) * 4} s={0.9} />
      </Laptop>
      <Lbl x={CX} y={SY + 220} t="20 MINUTES LATER" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="3 FOLDERS RENAMED" c={C.glow} s={36} />
    </g>); },
  /* time spent vs work done */
  clock20: ({k, d}) => { const e = p(k, 0, d * 0.9, lin); return (
    <g>
      <text x={CX} y={SY - 120} fontFamily={SANS} fontSize={130} fontWeight={800} fill="#fff" textAnchor="middle">{`${Math.floor(e * 20)}:${String(Math.floor((e * 20 % 1) * 60)).padStart(2, '0')}`}</text>
      <Lbl x={CX - 380} y={SY - 10} t="TIME AT DESK" c={C.line} a="start" s={20} />
      <rect x={CX - 380} y={SY + 10} width={760} height={30} rx={15} fill={C.deep} /><rect x={CX - 380} y={SY + 10} width={760 * e} height={30} rx={15} fill={C.b3} />
      <Lbl x={CX - 380} y={SY + 90} t="REPORT WRITTEN" c={C.line} a="start" s={20} />
      <rect x={CX - 380} y={SY + 110} width={760} height={30} rx={15} fill={C.deep} /><rect x={CX - 380} y={SY + 110} width={8} height={30} rx={4} fill={C.grey} />
      <Lbl x={CX + 380} y={SY + 90} t="0%" c={C.glow} a="end" s={20} />
      <Lbl x={CX} y={SY + 290} t="BUSY. NOT PRODUCTIVE." c={C.glow} s={32} />
    </g>); },
  /* the phone: unlocked, and… why? */
  phone: ({k, d}) => { const un = p(k, 0.2, 0.6, back); const q = p(k, d * 0.55, d * 0.75, back); return (
    <g>
      <g transform={`translate(${CX} ${SY - 70}) scale(1.1)`}>
        <rect x={-120} y={-220} width={240} height={440} rx={34} fill={C.navy} stroke="#fff" strokeWidth={5} />
        <rect x={-106} y={-204} width={212} height={408} rx={22} fill={C.deep} />
        <text x={0} y={-120 - un * 40} fontFamily={SANS} fontSize={60} fontWeight={800} fill="#fff" textAnchor="middle" opacity={1 - un}>9:41</text>
        {range(12).map((i) => <rect key={i} x={-84 + (i % 3) * 62} y={-150 + Math.floor(i / 3) * 70 + (1 - un) * 60} width={44} height={44} rx={11} fill={i % 4 ? C.dim : C.b3} opacity={un} />)}
      </g>
      <g transform={`translate(${CX + 220} ${SY - 260}) scale(${q})`}><circle r={60} fill={C.card} /><text y={24} fontFamily={SANS} fontSize={72} fontWeight={800} fill={C.bg} textAnchor="middle">?</text></g>
      <Lbl x={CX} y={SY + 290} t="WHY DID I PICK THIS UP?" c={C.glow} s={30} />
    </g>); },
  /* the pick-up with no reason, counted */
  pickup: ({k}) => { const n = Math.floor(k * 3.2) + 1; return (
    <g>
      {range(Math.min(n, 9)).map((i) => <g key={i} transform={`translate(${CX - 360 + (i % 9) * 90} ${SY - 110}) rotate(${(hash(i) - 0.5) * 20})`} opacity={i === n - 1 ? 1 : 0.4}><rect x={-26} y={-48} width={52} height={96} rx={10} fill={C.navy} stroke={i === n - 1 ? '#fff' : C.grey} strokeWidth={3} /><text y={10} fontFamily={SANS} fontSize={32} fontWeight={800} fill={C.glow} textAnchor="middle">?</text></g>)}
      <text x={CX} y={SY + 90} fontFamily={SANS} fontSize={100} fontWeight={800} fill="#fff" textAnchor="middle">{`×${n}`}</text>
      <Lbl x={CX} y={SY + 290} t="PICKED UP · NO REASON" c={C.glow} s={30} />
    </g>); },
  /* one thought branches into three unrelated ones */
  remember: ({k}) => { const B = [['THE EMAIL', -1], ['THE BILL', 0], ["TUESDAY'S PROMISE", 1]] as const; const g = p(k, 0.1, 0.9); return (
    <g>
      <Loop x={CX} y={SY + 120} t="Write the report" lit />
      {B.map(([t2, dir], i) => { const a = antic(k, 0.2 + i * 0.3, 0.4, 0.08); const x = CX + dir * 300, y = SY - 200 + Math.abs(dir) * 60; return <g key={i} opacity={clamp(a * 3)}><path d={`M${CX},${SY + 90} C${CX},${SY - 40} ${x},${SY - 20} ${x},${y + 30}`} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray={600} strokeDashoffset={600 * (1 - g)} /><rect x={x - 130} y={y - 28} width={260} height={56} rx={28} fill={C.card} /><text x={x} y={y + 8} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>{t2}</text></g>; })}
      <Lbl x={CX} y={SY + 290} t="THE MOMENT YOU FOCUS" c={C.glow} s={30} />
    </g>); },
  /* the cursor hops between windows; nothing finishes */
  tabs: ({k}) => { const W4 = [[-230, -200], [150, -230], [-160, -20], [220, 0]]; const j = Math.floor(k * 3.4) % 4, nx = (j + 1) % 4, f = (k * 3.4) % 1; const cx = lerp(W4[j][0], W4[nx][0], back(clamp(f * 1.6))) + CX, cy = lerp(W4[j][1], W4[nx][1], back(clamp(f * 1.6))) + SY - 60; return (
    <g>
      {W4.map(([x, y], i) => <g key={i} transform={`translate(${CX + x} ${SY - 60 + y})`}><rect x={-170} y={-90} width={340} height={180} rx={14} fill={C.deep} stroke={i === j ? C.glow : C.dim} strokeWidth={3} /><rect x={-170} y={-90} width={340} height={30} rx={14} fill={C.dim} /><rect x={-150} y={-40} width={160 + hash(i + Math.floor(k * 3.4)) * 20} height={10} rx={5} fill={C.grey} /><rect x={-150} y={-12} width={20} height={10} rx={5} fill={C.grey} /><Lbl x={120} y={70} t="0%" c={C.grey} s={16} /></g>)}
      <Cursor x={cx} y={cy} />
      <Lbl x={CX} y={SY + 290} t="EVERYTHING STARTED. NOTHING DONE." c={C.glow} s={26} />
    </g>); },
  /* LAZY gets struck out and replaced with FULL */
  lazy: ({k}) => { const st = p(k, 0.25, 0.55); const nf = antic(k, 0.6, 0.4, 0.1); return (
    <g>
      <text x={CX} y={SY - 120} fontFamily={SANS} fontSize={150} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={10} opacity={1 - 0.5 * st}>LAZY</text>
      <line x1={CX - 240} y1={SY - 170} x2={CX - 240 + 480 * st} y2={SY - 170} stroke={C.b3} strokeWidth={14} strokeLinecap="round" />
      <text x={CX} y={SY + 70} fontFamily={SANS} fontSize={150} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={10} opacity={clamp(nf * 3)} transform={`translate(0 ${(1 - clamp(nf)) * 40})`} filter="url(#g2S)">FULL</text>
      <Lbl x={CX} y={SY + 290} t="NOT A CHARACTER FLAW" c={C.glow} s={30} />
    </g>); },
  /* a container of loops, overflowing */
  full: ({k}) => (
    <g>
      <path d={`M${CX - 260},${SY - 260} V${SY + 90} Q${CX - 260},${SY + 140} ${CX - 210},${SY + 140} H${CX + 210} Q${CX + 260},${SY + 140} ${CX + 260},${SY + 90} V${SY - 260}`} fill="none" stroke="#fff" strokeWidth={6} />
      {LOOPS.map((t2, i) => { const a = antic(k, i * 0.12, 0.4, 0.06); const row = Math.floor(i / 2); const x = CX + (i % 2 ? 100 : -100) + (hash(i) - 0.5) * 30, y = SY + 100 - row * 62 - (i > 9 ? 20 : 0); const spill = i > 9 ? clamp(k - 1.2) : 0; return <Loop key={i} x={x + spill * (i % 2 ? 260 : -260)} y={lerp(y - 500, y, clamp(a)) + spill * spill * 300} t={t2} s={0.62} rot={(hash(i * 3) - 0.5) * 12 + spill * 60} o={clamp(a * 3)} />; })}
      <Lbl x={CX} y={SY + 290} t="YOUR HEAD IS JUST FULL" c={C.glow} s={30} />
    </g>),
  /* working memory: a few slots; every loop wants one; the task gets pushed out */
  slots: ({k, d}) => { const n = Math.min(4, Math.floor(p(k, 0.1, d * 0.75, lin) * 5)); const push = p(k, d * 0.75, d * 0.95, inOut); return (
    <g>
      <Lbl x={CX} y={SY - 270} t="WORKING MEMORY" c={C.line} s={22} />
      {range(4).map((i) => <rect key={i} x={CX - 400 + i * 205} y={SY - 230} width={185} height={170} rx={18} fill={C.navy} stroke={C.line} strokeWidth={3} strokeDasharray="10 8" />)}
      <g transform={`translate(${CX - 307} ${SY - 145 + push * 330}) rotate(${push * -25})`} opacity={1 - push * 0.5}><rect x={-80} y={-70} width={160} height={140} rx={14} fill={C.b3} stroke="#fff" strokeWidth={3} /><text y={8} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle">THE TASK</text></g>
      {range(n).map((i) => { const slot = i + 1 > 3 ? 0 : i + 1; const a = antic(k, 0.1 + i * d * 0.18, 0.35, 0.08); return <g key={i} transform={`translate(${CX - 307 + slot * 205} ${lerp(SY - 500, SY - 145, clamp(a))})`} opacity={slot === 0 ? push : 1}><rect x={-80} y={-70} width={160} height={140} rx={14} fill={C.deep} stroke={C.glow} strokeWidth={3} /><text y={8} fontFamily={SANS} fontSize={17} fontWeight={800} fill={C.line} textAnchor="middle">{LOOPS[i].toUpperCase().slice(0, 14)}</text></g>; })}
      <Lbl x={CX} y={SY + 290} t="ONLY A FEW SLOTS" c={C.glow} s={34} />
    </g>); },
  /* juggling: too many balls for the hands-free orbit */
  juggle: ({k}) => (
    <g>
      {range(7).map((i) => { const ph = k * 2.6 + i * 0.9; const x = CX + Math.sin(ph) * 280, y = SY - 60 - Math.abs(Math.cos(ph)) * 260 + 120; const drop = i > 3 && k > 0.8 + (i - 4) * 0.35 ? (k - 0.8 - (i - 4) * 0.35) : 0; return <g key={i} transform={`translate(0 ${drop * drop * 500})`} opacity={1 - clamp(drop * 1.5)}><circle cx={x} cy={y} r={34} fill={i < 4 ? C.b3 : C.deep} stroke="#fff" strokeWidth={3} /><Glyph x={x} y={y} i={i} s={0.5} c="#fff" /></g>; })}
      <line x1={CX - 300} y1={SY + 160} x2={CX + 300} y2={SY + 160} stroke={C.dim} strokeWidth={4} />
      <Lbl x={CX} y={SY + 290} t="SOMETHING ALWAYS DROPS" c={C.glow} s={30} />
    </g>),
  /* attention residue: switching leaves a glowing ghost behind */
  residue: ({k, d}) => { const sw = p(k, d * 0.25, d * 0.45, inOut); const left = lerp(1, 0.35, sw); return (
    <g>
      <rect x={CX - 420} y={SY - 250} width={380} height={300} rx={20} fill={C.deep} stroke={C.line} strokeWidth={3} />
      <Lbl x={CX - 230} y={SY - 200} t="TASK A" c={C.line} s={22} />
      <rect x={CX + 40} y={SY - 250} width={380} height={300} rx={20} fill={C.deep} stroke={sw > 0.5 ? C.glow : C.dim} strokeWidth={3} />
      <Lbl x={CX + 230} y={SY - 200} t="TASK B" c={sw > 0.5 ? C.glow : C.grey} s={22} />
      <circle cx={CX - 230} cy={SY - 90} r={110} fill="url(#eiHalo)" opacity={left} />
      <circle cx={lerp(CX - 230, CX + 230, sw)} cy={SY - 90} r={56} fill={C.b3} stroke="#fff" strokeWidth={4} />
      {sw > 0 && range(10).map((i) => <circle key={i} cx={lerp(CX - 230, CX + 230, sw * (1 - i * 0.08))} cy={SY - 90} r={40 - i * 3} fill={C.glow} opacity={0.25 * (1 - i * 0.08)} />)}
      {sw >= 1 && <><circle cx={CX - 230} cy={SY - 90} r={34 + Math.sin(k * 6) * 4} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="6 6" /><Lbl x={CX - 230} y={SY + 20} t="STILL THINKING ABOUT IT" c={C.glow} s={15} /></>}
      <Lbl x={CX} y={SY + 220} t="PART OF YOU STAYS BEHIND" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ATTENTION RESIDUE" c={C.glow} s={38} />
    </g>); },
  /* the attention bar, split */
  splitbar: ({k, d}) => { const e = p(k, 0.1, d * 0.8, inOut); return (
    <g>
      <Lbl x={CX - 360} y={SY - 170} t="YOUR ATTENTION" c={C.line} a="start" s={20} />
      <rect x={CX - 360} y={SY - 140} width={720} height={70} rx={16} fill={C.deep} />
      <rect x={CX - 360} y={SY - 140} width={720 * (1 - 0.35 * e)} height={70} rx={16} fill={C.b3} />
      <rect x={CX - 360 + 720 * (1 - 0.35 * e) + 6} y={SY - 140} width={Math.max(0, 720 * 0.35 * e - 6)} height={70} rx={16} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="8 8" />
      <Lbl x={CX - 360} y={SY - 30} t="ON THE NEW TASK" c="#fff" a="start" s={18} o={e} />
      <Lbl x={CX + 360} y={SY - 30} t="STILL ON THE LAST ONE" c={C.glow} a="end" s={18} o={e} />
      <Lbl x={CX} y={SY + 290} t="NEVER QUITE ALL THERE" c={C.glow} s={30} />
    </g>); },
  /* what first? decisions fork and the load climbs */
  forks: ({k, d}) => { const g = p(k, 0.05, d * 0.8, inOut); const br = (x: number, y: number, a: number, len: number, depth: number, id: string): React.ReactNode => { if (depth === 0) return null; const e = clamp(g * 4 - (4 - depth)); const x2 = x + Math.sin(a) * len * e, y2 = y - Math.cos(a) * len * e; return <g key={id}><line x1={x} y1={y} x2={x2} y2={y2} stroke={depth > 2 ? '#fff' : C.glow} strokeWidth={depth} />{e >= 1 && <circle cx={x2} cy={y2} r={depth + 3} fill={C.glow} />}{e >= 1 && br(x2, y2, a - 0.5, len * 0.72, depth - 1, id + 'a')}{e >= 1 && br(x2, y2, a + 0.5, len * 0.72, depth - 1, id + 'b')}</g>; }; return (
    <g>
      {br(CX, SY + 120, 0, 150, 4, 'r')}
      <rect x={CX - 110} y={SY + 120} width={220} height={52} rx={26} fill={C.card} /><text x={CX} y={SY + 154} fontFamily={SANS} fontSize={20} fontWeight={800} fill={C.bg} textAnchor="middle" letterSpacing={2}>WHAT FIRST?</text>
      <Lbl x={CX + 420} y={SY - 270} t={`DECISIONS ${Math.round(g * 15)}`} c={C.line} a="end" s={20} />
      <Lbl x={CX} y={SY + 290} t="EACH ONE ADDS TO THE LOAD" c={C.glow} s={28} />
    </g>); },
  /* the list grows; done stays at zero */
  list: ({k, d}) => { const n = Math.min(9, Math.floor(p(k, 0, d * 0.85, lin) * 10)); return (
    <g>
      <rect x={CX - 300} y={SY - 300} width={600} height={470} rx={22} fill={C.navy} stroke={C.line} strokeWidth={3} />
      <Lbl x={CX - 260} y={SY - 252} t="TO DO" c="#fff" a="start" s={24} />
      <Lbl x={CX + 260} y={SY - 252} t="DONE 0" c={C.glow} a="end" s={24} />
      {range(n).map((i) => <g key={i}><rect x={CX - 260} y={SY - 222 + i * 42} width={24} height={24} rx={6} fill="none" stroke={C.grey} strokeWidth={3} /><rect x={CX - 220} y={SY - 214 + i * 42} width={200 + hash(i) * 220} height={10} rx={5} fill={C.line} opacity={0.6} /></g>)}
      <Lbl x={CX} y={SY + 290} t="BEFORE YOU'VE EVEN STARTED" c={C.glow} s={28} />
    </g>); },
  /* clarity: the loops leave your head and land on paper */
  writedown: ({k, d}) => { const e = p(k, 0.05, d * 0.85, inOut); return (
    <g>
      <rect x={CX + 60} y={SY - 290} width={360} height={440} rx={14} fill={C.card} />
      {range(7).map((i) => { const t0 = i / 7; const f = clamp((e - t0 * 0.7) / 0.3); const sx = CX - 240 + (hash(i) - 0.5) * 200, sy = SY - 220 + hash(i * 3) * 300; const tx = CX + 240, ty = SY - 240 + i * 56; return <g key={i}>{f < 1 && <Loop x={lerp(sx, tx, inOut(f))} y={lerp(sy, ty, inOut(f))} t={LOOPS[i]} s={lerp(0.6, 0.45, f)} rot={(1 - f) * (hash(i * 5) - 0.5) * 30} o={1 - f * 0.4} />}{f >= 1 && <><rect x={CX + 90} y={ty - 12} width={22} height={22} rx={5} fill="none" stroke={C.bg} strokeWidth={3} /><text x={CX + 124} y={ty + 7} fontFamily={SANS} fontSize={20} fontWeight={700} fill={C.bg}>{LOOPS[i]}</text></>}</g>; })}
      <Lbl x={CX - 240} y={SY + 120} t="OUT OF YOUR HEAD" c={C.line} s={20} o={e} />
      <Lbl x={CX} y={SY + 290} t="WRITE THEM DOWN" c={C.glow} s={38} />
    </g>); },
  /* one next step */
  onestep: ({k, d}) => { const e = p(k, 0.1, d * 0.6, inOut); return (
    <g>
      {range(6).map((i) => <g key={i} opacity={1 - e} transform={`translate(0 ${e * (i - 2.5) * -40})`}><rect x={CX - 320} y={SY - 260 + i * 70} width={640} height={56} rx={14} fill={C.deep} stroke={C.dim} strokeWidth={2} /></g>)}
      <g transform={`translate(${CX} ${SY - 80}) scale(${lerp(0.9, 1.15, e)})`}><circle r={200} fill="url(#eiHalo)" opacity={e} /><rect x={-320} y={-46} width={640} height={92} rx={22} fill={C.b3} stroke="#fff" strokeWidth={4} /><text x={-280} y={-6} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.card} letterSpacing={3}>NEXT STEP</text><text x={-280} y={26} fontFamily={SANS} fontSize={26} fontWeight={800} fill="#fff">Write the first line of the report</text></g>
      <Lbl x={CX} y={SY + 290} t="ONE CLEAR DIRECTION" c={C.glow} s={34} o={e} />
    </g>); },
  /* back to the desk: no clutter, the cursor moves, the bar finally fills */
  return: ({k, d}) => { const f = p(k, 0.2, d, lin); return (
    <g>
      <Laptop y={SY + 40}>
        <text x={-240} y={-250} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff">Report: draft</text>
        <DocLines f={f} y0={-205} />
        <rect x={-240} y={170 - 40} width={480} height={14} rx={7} fill={C.dim} /><rect x={-240} y={130} width={480 * f} height={14} rx={7} fill={C.b3} />
      </Laptop>
      <Lbl x={CX} y={SY + 220} t="SAME TASK" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="QUIETER HEAD" c={C.glow} s={38} />
    </g>); },
  /* the noise collapses into one clean line */
  noise: ({k, d}) => { const e = p(k, 0.1, d * 0.6, inOut); return (
    <g>
      {range(7).map((r) => <path key={r} d={range(61).map((i) => { const x = CX - 420 + i * 14; const amp = (1 - e) * (40 + r * 8); return `${i ? 'L' : 'M'}${x},${SY - 80 + (r - 3) * 22 * (1 - e) + (hash(i * 7 + r * 13 + Math.floor(k * 20)) - 0.5) * amp}`; }).join(' ')} fill="none" stroke={r === 3 ? '#fff' : C.glow} strokeWidth={r === 3 ? 4 : 2} opacity={r === 3 ? 1 : 0.55 * (1 - e)} />)}
      <circle cx={CX - 420 + 840 * clamp(k / d)} cy={SY - 80} r={14 * e} fill="#fff" />
      <Lbl x={CX} y={SY + 220} t="NOT MORE MOTIVATION" c={C.line} s={24} o={p(k, d * 0.3, d * 0.6)} />
      <Lbl x={CX} y={SY + 290} t="LESS MENTAL NOISE" c={C.glow} s={40} o={p(k, d * 0.45, d * 0.75)} />
    </g>); },

  /* reminders multiply around the laptop like sticky notes */
  stickies: ({k}) => (
    <g>
      <Laptop y={SY + 40} s={0.8}><text x={-240} y={-250} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff">Report: draft</text></Laptop>
      {range(10).map((i) => { const a = antic(k, i * 0.13, 0.35, 0.08); const ang = i * 0.63 + 0.3; const x = CX + Math.cos(ang) * (290 + (i % 3) * 30), y = SY - 90 + Math.sin(ang) * 230; return <Loop key={i} x={x} y={lerp(y - 300, y, clamp(a))} t={LOOPS[(i + 3) % LOOPS.length]} s={0.5} rot={(hash(i) - 0.5) * 18} o={clamp(a * 3)} />; })}
      <Lbl x={CX} y={SY + 290} t="AND THEY ALL ARRIVE AT ONCE" c={C.glow} s={28} />
    </g>),
  /* capacity: a container filling past its rim */
  overflow: ({k, d}) => { const lvl = p(k, 0, d * 0.8, lin) * 1.25; return (
    <g>
      <clipPath id="ovCup"><rect x={CX - 180} y={SY - 260} width={360} height={380} rx={20} /></clipPath>
      <rect x={CX - 180} y={SY + 120 - Math.min(1, lvl) * 380} width={360} height={380} fill={C.b3} opacity={0.85} clipPath="url(#ovCup)" />
      <rect x={CX - 180} y={SY - 260} width={360} height={380} rx={20} fill="none" stroke="#fff" strokeWidth={6} />
      {lvl > 1 && range(16).map((i) => { const ph = ((k * 1.4 + hash(i)) % 1); const sd = i % 2 ? 1 : -1; return <circle key={i} cx={CX + sd * (180 + ph * 160)} cy={SY - 260 + ph * ph * 420} r={8} fill={C.glow} opacity={(1 - ph) * clamp((lvl - 1) * 5)} />; })}
      <Lbl x={CX - 200} y={SY - 160} t="CAPACITY" c={C.grey} a="end" s={18} />
      <line x1={CX - 196} y1={SY - 260} x2={CX - 230} y2={SY - 260} stroke={C.grey} strokeWidth={3} />
      <Lbl x={CX} y={SY + 290} t="MORE IN THAN IT CAN HOLD" c={C.glow} s={28} />
    </g>); },
  /* ping-pong: switching back and forth, both bars stuck, residue piling on both */
  pingpong: ({k}) => { const side = Math.floor(k * 2.6) % 2; const f = (k * 2.6) % 1; const x = side ? lerp(CX + 220, CX - 220, back(clamp(f * 2))) : lerp(CX - 220, CX + 220, back(clamp(f * 2))); return (
    <g>
      {[-1, 1].map((sd) => <g key={sd}><rect x={CX + sd * 220 - 170} y={SY - 230} width={340} height={260} rx={18} fill={C.deep} stroke={C.dim} strokeWidth={3} /><rect x={CX + sd * 220 - 140} y={SY - 20} width={280} height={14} rx={7} fill={C.dim} /><rect x={CX + sd * 220 - 140} y={SY - 20} width={280 * (0.12 + 0.02 * Math.sin(k * 3))} height={14} rx={7} fill={C.grey} />{range(Math.floor(k * 2.6)).slice(-6).map((q) => <circle key={q} cx={CX + sd * 220 + (hash(q * 7 + sd) - 0.5) * 220} cy={SY - 120 + (hash(q * 3 + sd) - 0.5) * 120} r={18} fill="none" stroke={C.glow} strokeWidth={2} strokeDasharray="5 5" opacity={0.6} />)}</g>)}
      <circle cx={x} cy={SY - 100} r={46} fill={C.b3} stroke="#fff" strokeWidth={4} />
      <Lbl x={CX} y={SY + 220} t="BACK AND FORTH" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="NEITHER ONE MOVES" c={C.glow} s={36} />
    </g>); },
  /* the menu of possible first moves, cursor hovering over each */
  menu: ({k}) => { const O = ['Answer emails first?', 'Tidy the desk first?', 'Make a coffee first?', 'Plan the week first?', 'Just check one thing?']; const h = Math.floor(k * 3) % O.length; return (
    <g>
      {O.map((o, i) => { const a = antic(k, i * 0.1, 0.35, 0.06); return <g key={i} opacity={clamp(a * 3)}><rect x={CX - 330} y={SY - 270 + i * 82} width={660} height={64} rx={16} fill={i === h ? C.b3 : C.deep} stroke={i === h ? '#fff' : C.dim} strokeWidth={3} /><text x={CX - 300} y={SY - 230 + i * 82} fontFamily={SANS} fontSize={26} fontWeight={700} fill={i === h ? '#fff' : C.line}>{o}</text></g>; })}
      <Cursor x={CX + 240} y={SY - 250 + h * 82} />
      <Lbl x={CX} y={SY + 290} t="DECIDING IS WORK TOO" c={C.glow} s={32} />
    </g>); },
  /* the scatter lines itself up */
  sort: ({k, d}) => { const e = p(k, 0.1, d * 0.85, inOut); return (
    <g>
      {range(8).map((i) => { const sx = CX + (hash(i * 3) - 0.5) * 700, sy = SY - 80 + (hash(i * 5) - 0.5) * 400; const tx = CX, ty = SY - 270 + i * 64; return <Loop key={i} x={lerp(sx, tx, e)} y={lerp(sy, ty, e)} t={`${i + 1}. ${LOOPS[i]}`} s={lerp(0.6, 0.85, e)} rot={(1 - e) * (hash(i * 9) - 0.5) * 40} lit={e > 0.95 && i === 0} />; })}
      <Lbl x={CX} y={SY + 290} t="FROM PILE TO ORDER" c={C.glow} s={32} />
    </g>); },
  /* one task, finished */
  single: ({k}) => { const ck = p(k, 0.4, 0.9, back); return (
    <g>
      <circle cx={CX} cy={SY - 90} r={240} fill="url(#eiHalo)" opacity={0.6} />
      <rect x={CX - 330} y={SY - 150} width={660} height={120} rx={26} fill={C.deep} stroke="#fff" strokeWidth={4} />
      <circle cx={CX - 260} cy={SY - 90} r={30} fill={ck > 0.1 ? C.b3 : 'none'} stroke="#fff" strokeWidth={4} />
      <path d={`M${CX - 276},${SY - 90} l12,12 l22,-26`} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={60} strokeDashoffset={60 * (1 - ck)} />
      <text x={CX - 210} y={SY - 80} fontFamily={SANS} fontSize={30} fontWeight={800} fill="#fff">First line: written</text>
      <Lbl x={CX} y={SY + 220} t="ONE THING" c={C.line} s={24} />
      <Lbl x={CX} y={SY + 290} t="ACTUALLY DONE" c={C.glow} s={40} />
    </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {};

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.15, 0.3, 0.5, 0.2, 0.2, 0.25, 0.3];

export const Overload: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L = lines[li], dm = demos[di];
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
  const pk = p(t, L.s, L.s + 0.7, inOut), n0 = li > 0 ? nums(li - 1) : [0, 0], n1 = nums(li);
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
        {/* edge field: a racing feed of tick marks at the margins during stimulation; slow drifting sparks once the input stops */}
        {(() => { const T1 = lines[a1].s; const spd = (u: number) => (u < T1 ? 220 + 380 * (u / T1) : 30); let off = 0; const N = 80; for (let q = 0; q < N; q++) off += spd(((q + 0.5) / N) * t) * (t / N); const calm = focusOn; return <g opacity={0.22 * (1 - brand)}>{[44, W - 44].map((x0, j) => <g key={j} opacity={1 - calm}>{range(44).map((i) => { const y = ((i * 46 + off * (j ? 1 : -1)) % (H + 46) + H + 46) % (H + 46) - 23; const big = i % 5 === 0; return <line key={i} x1={x0 + (big ? 16 + hash(i + Math.floor(t * 8)) * 18 : 7) * (j ? 1 : -1)} y1={y} x2={x0} y2={y} stroke={big ? C.glow : C.line} strokeWidth={big ? 2.4 : 1.4} />; })}</g>)}{calm > 0 && range(18).map((i) => { const x = i % 2 ? W - 30 - hash(i) * 90 : 30 + hash(i) * 90; const y = ((hash(i * 3) * H - t * (12 + hash(i * 5) * 18)) % H + H) % H; return <circle key={`n${i}`} cx={x + Math.sin(t * 0.7 + i) * 10} cy={y} r={2 + hash(i * 7) * 3} fill={C.glow} opacity={calm * (0.5 + 0.5 * Math.sin(t * 1.3 + i))} />; })}</g>; })()}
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
          {!pillHi && <rect x={-276} y={20} width={552 * clamp(prepN / 12)} height={5} rx={2.5} fill={C.grey} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`OPEN LOOPS ${prepN} · DONE ${doneN}%`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* execution act: the floor line becomes a progress track that fills with finished work, milestones lighting up */}
        {focusOn > 0 && brand < 1 && (() => { const a2s = lines[a2].s; const pr = clamp((t - a2s) / (BRAND - a2s)); const x = 60 + (W - 120) * pr; return <g opacity={focusOn * (1 - brand)}><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.b3} strokeWidth={8} strokeLinecap="round" /><line x1={60} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={2.5} />{range(7).map((q) => { const mx = 60 + (W - 120) * (q / 6); const on = pr >= q / 6 - 0.001; const e = clamp((pr - q / 6) * 30); return <g key={q}><circle cx={mx} cy={FY} r={on ? 9 + (1 - e) * 10 : 6} fill={on ? '#fff' : C.bg} stroke={on ? C.glow : C.grey} strokeWidth={3} />{on && e < 1 && <circle cx={mx} cy={FY} r={12 + e * 40} fill="none" stroke={C.glow} strokeWidth={2} opacity={1 - e} />}</g>; })}<circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })()}

        {/* open loops: dark cards arrive on each beat, park around (and in act 0 over) the task, follow every scene, then fly onto the written list */}
        {INTR.map((ti, i) => { const x = t - ti; if (x < -0.05) return null; const clr = p(t, lines[a2].s - 0.1, lines[a2].s + 0.7, inOut); if (clr >= 1) return null;
          const over = i >= 2 && i < 7; const px = over ? CX + (hash(i * 3) - 0.5) * 380 : (i % 2 ? W - 150 : 150), py = over ? 980 + hash(i * 5) * 380 : 760 + (Math.floor(i / 2) % 7) * 104;
          const inn = p(x, -0.05, 0.45, back); const fromL = i % 2 === 0; const sx = fromL ? -260 : W + 260; const bx = lerp(lerp(sx, px, inn), W + 300, clr * clr), by = lerp(py + (1 - inn) * -80, 900, clr);
          const keep = ai === 0 ? 1 : over ? 0 : 0.6; const fade = over && ai > 0 ? clamp(1 - (t - lines[a1].s) / 0.5) : 1;
          return <g key={`lp${i}`} opacity={clamp(inn * 2) * Math.max(keep, fade) * (1 - brand)}><Loop x={bx} y={by + Math.sin(t * 1.3 + i) * 5} t={LOOPS[i % LOOPS.length]} s={over ? 0.95 : 0.72} rot={(hash(i * 9) - 0.5) * (over ? 16 : 10) + clr * 30} /></g>; })}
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
