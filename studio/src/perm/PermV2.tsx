import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * STOP ASKING FOR PERMISSION, v2 (client: every video must look different, no shared HUD, no shared opening).
 * Own format for this video only:
 *  - THE CORRIDOR: a one-point-perspective corridor of door frames floating in space. The camera never stops: it
 *    creeps toward each doorway while the beat plays, then flies through it to the next room (depth travel, no pans).
 *  - Frames are grey while you wait (lines 1–6); from "Now picture someone…" they light up Electric Blue.
 *  - Headline lower-left, wide Unbounded type with a blue rule, wiped in left to right (no counters, nothing on top).
 *  - The end card is the last door: the crown waits in it.
 * Voice and score are unchanged (public/perm/final.wav); beats keep the timeline's cut times so the score's hits land.
 * House palette only, no figures (the orb is "you").
 */
const TLD = TL as any;
export const PERM2_SECONDS: number = TLD.duration;
const BRAND: number = TLD.brand;
const SPLIT: number = TLD.split;
const W = 1080, H = 1920, CX = 540, VY = 640;
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
const FONT = '"Unbounded", "Outfit", sans-serif';
const SMALL = '"Barlow", "Outfit", sans-serif';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const HEADS: Record<number, string> = {
  0: "WAITING FOR SOMEONE|TO SAY YOU'RE CAPABLE.",
  1: 'WAITING TO BE|NOTICED. PICKED. READY.',
  2: 'NOBODY|SENDS IT.',
  3: 'TWO YEARS.|STILL WAITING FOR THE MOMENT.',
  4: 'GOOD WORK.|SHOWN TO NO ONE.',
  5: "YOU DON'T ASK.|NO FEELS UNCOMFORTABLE.",
  6: 'PRACTISE. OFFER. NO.|ADJUST. AGAIN.',
  7: 'THEY TAKE ADVICE.|NOT PERMISSION.',
  8: 'NO GUARANTEES.|IT STARTS WITH TRYING.',
  9: 'IDEA. SOLUTION.|OFFER. INCOME.',
  10: 'STOP WAITING|TO BE CHOSEN.',
};
const ALT = 'START CHOOSING|WHAT YOUR LIFE BECOMES.';

type SP = {k: number; d: number; u: number; lit: boolean};
const S = {stroke: '#fff', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/* ================================================================ props (local coords: door centre 0,0; floor y = 520) */
const FL = 520;
const Orb: React.FC<{x: number; y: number; r?: number; dim?: number; o?: number}> = ({x, y, r = 46, dim = 0, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2.8} fill="url(#pHalo)" opacity={1 - dim * 0.85} />
    <circle cx={x} cy={y} r={r} fill={dim > 0.5 ? C.dim : C.b3} stroke="#fff" strokeWidth={4} />
    <circle cx={x - r * 0.32} cy={y - r * 0.32} r={r * 0.26} fill="#fff" opacity={0.5} />
  </g>
);
const Shadow: React.FC<{x?: number; w?: number; o?: number}> = ({x = 0, w = 120, o = 0.35}) => <ellipse cx={x} cy={FL} rx={w} ry={10} fill="#000" opacity={o} />;
const Chair: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${FL}) scale(${s})`} opacity={o} {...S}>
    <path d="M-70,0 L-62,-150 M70,0 L62,-150 M-80,-150 H80 M-74,-150 L-74,-360 M-74,-360 Q-74,-380 -54,-380 H50 Q70,-380 70,-360 L70,-150" />
    <path d="M-60,-300 H56 M-60,-250 H56" strokeWidth={3} opacity={0.5} />
  </g>
);
const Clock: React.FC<{x: number; y: number; r?: number; m: number}> = ({x, y, r = 70, m}) => (
  <g>
    <circle cx={x} cy={y} r={r} {...S} fill={C.navy} />
    {range(12).map((i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.sin(a) * r * 0.8} y1={y - Math.cos(a) * r * 0.8} x2={x + Math.sin(a) * r * 0.9} y2={y - Math.cos(a) * r * 0.9} stroke={C.line} strokeWidth={3} />; })}
    <line x1={x} y1={y} x2={x + Math.sin(m * 6.283) * r * 0.75} y2={y - Math.cos(m * 6.283) * r * 0.75} stroke={C.b3} strokeWidth={6} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x + Math.sin(m * 0.52) * r * 0.45} y2={y - Math.cos(m * 0.52) * r * 0.45} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Env: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number; fill?: string}> = ({x, y, s = 1, o = 1, rot = 0, fill = C.card}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-80} y={-52} width={160} height={104} rx={10} fill={fill} />
    <path d="M-80,-52 L0,12 L80,-52" fill="none" stroke={C.grey} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const DoorPanel: React.FC<{open: number; lit?: boolean; slot?: boolean}> = ({open, lit, slot}) => {
  // a door 300 x 560 standing on the floor, hinged on its left edge; open 0..1 (perspective squash)
  const w = 300 * Math.cos(open * 1.25);
  return (
    <g>
      <rect x={-150} y={FL - 560} width={300} height={560} fill={lit ? C.glow : C.deep} opacity={lit ? 0.18 + open * 0.5 : 1} />
      {lit && open > 0 && <path d={`M-150,${FL} L150,${FL} L${150 + open * 260},${FL + 120} L${-150 - open * 60},${FL + 120} Z`} fill="url(#pBeam)" opacity={open} />}
      <path d={`M-150,${FL - 560} L${-150 + w},${FL - 560 - open * 40} L${-150 + w},${FL + open * 40} L-150,${FL} Z`} fill={C.navy} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
      <circle cx={-150 + w * 0.85} cy={FL - 270} r={9} fill="#fff" opacity={w > 60 ? 1 : 0} />
      {slot && <rect x={-150 + w * 0.28} y={FL - 330} width={w * 0.44} height={26} rx={6} fill={C.bg} stroke="#fff" strokeWidth={4} />}
      <rect x={-170} y={FL - 580} width={340} height={580} fill="none" stroke={C.line} strokeWidth={6} />
    </g>
  );
};

/* ================================================================ the rooms (one per beat) */
const ROOMS: React.FC<SP>[] = [
  // 0 tethers: the waiting room — a chair, a ticket, the orb sat waiting
  ({k}) => (
    <g>
      <Shadow w={150} />
      <Chair x={0} />
      <Orb x={0} y={FL - 200} r={44} />
      <g transform="translate(250 0)">
        <line x1={0} y1={FL} x2={0} y2={FL - 360} {...S} />
        <rect x={-70} y={FL - 470} width={140} height={110} rx={12} {...S} fill={C.navy} />
        <rect x={-50} y={FL - 360 + Math.min(1, k / 1.4) * 70} width={100} height={60} rx={4} fill={C.card} />
        <text x={0} y={FL - 360 + Math.min(1, k / 1.4) * 70 + 40} fontFamily={SMALL} fontSize={26} fontWeight={800} fill={C.bg} textAnchor="middle">Nº 1</text>
      </g>
      <Clock x={0} y={-320} r={70} m={k * 0.7} />
    </g>
  ),
  // 1 await: the intercom, its reply dots pulsing forever
  ({k}) => (
    <g>
      <Shadow w={90} />
      <Orb x={-150} y={FL - 60} r={40} />
      <rect x={30} y={-260} width={250} height={340} rx={24} {...S} fill={C.navy} />
      {range(5).map((i) => <line key={i} x1={80} y1={-200 + i * 26} x2={230} y2={-200 + i * 26} stroke={C.line} strokeWidth={4} opacity={0.5} />)}
      <circle cx={155} cy={20} r={22} fill={C.dim} stroke="#fff" strokeWidth={3} />
      <g transform="translate(-60 -340)">
        <path d="M-120,-70 H120 a20,20 0 0 1 20,20 V40 a20,20 0 0 1 -20,20 H-40 L-80,100 V60 H-120 a20,20 0 0 1 -20,-20 V-50 a20,20 0 0 1 20,-20 Z" {...S} fill={C.deep} />
        {range(3).map((i) => <circle key={i} cx={-50 + i * 50} cy={-5} r={13} fill="#fff" opacity={0.25 + 0.75 * Math.max(0, Math.sin(k * 5 - i * 0.9))} />)}
      </g>
    </g>
  ),
  // 2 eye: a spotlight sweeps the room and keeps missing the orb
  ({k}) => {
    const x = Math.sin(k * 1.7 + 1.2) * 260 + 90;
    return (
      <g>
        <path d={`M-30,-640 L30,-640 L${x + 120},${FL} L${x - 120},${FL} Z`} fill="url(#pCone)" />
        <ellipse cx={x} cy={FL} rx={130} ry={18} fill="#fff" opacity={0.35} />
        <rect x={-40} y={-680} width={80} height={50} rx={8} {...S} fill={C.navy} />
        <Shadow x={-230} w={70} />
        <Orb x={-230} y={FL - 50} r={40} dim={0.6} />
      </g>
    );
  },
  // 3 stamp: the approval stamp hovers over a blank slip and never lands
  ({k}) => {
    const y = -240 + Math.sin(k * 4) * 40 - Math.max(0, Math.sin(k * 2.2)) * 30;
    return (
      <g>
        <rect x={-210} y={FL - 140} width={420} height={140} rx={10} {...S} fill={C.navy} />
        <rect x={-150} y={FL - 290} width={300} height={170} rx={6} fill={C.card} transform={`rotate(-4 0 ${FL - 200})`} />
        {range(3).map((i) => <rect key={i} x={-120} y={FL - 260 + i * 30} width={170 - i * 40} height={10} rx={5} fill={C.line} transform={`rotate(-4 0 ${FL - 200})`} />)}
        <rect x={-50} y={FL - 165} width={100} height={30} rx={6} fill="none" stroke={C.grey} strokeWidth={3} strokeDasharray="10 8" transform={`rotate(-4 0 ${FL - 200})`} />
        <g transform={`translate(0 ${y})`}>
          <circle cx={0} cy={-60} r={42} {...S} fill={C.navy} />
          <rect x={-18} y={-30} width={36} height={80} {...S} fill={C.navy} />
          <rect x={-80} y={50} width={160} height={46} rx={8} fill={C.b3} stroke="#fff" strokeWidth={4} />
        </g>
        <ellipse cx={0} cy={FL - 150} rx={70 - (y + 240) * 0.3} ry={10} fill="#000" opacity={0.25} />
      </g>
    );
  },
  // 4 inbox: a mail slot in a closed door, years flip by, nothing comes through
  ({k}) => (
    <g>
      <DoorPanel open={0} slot />
      <rect x={-60} y={FL - 332 + Math.abs(Math.sin(k * 9)) * 4 * (k % 1.2 < 0.4 ? 1 : 0)} width={120} height={8} fill="#fff" opacity={0.6} />
      {[2019, 2020, 2021, 2022, 2023, 2024, 2025].map((yr, i) => {
        const q = clamp(k * 2.4 - i);
        return q > 0 && q < 1 || i === Math.min(6, Math.floor(k * 2.4)) ? (
          <g key={yr} transform={`translate(260 ${-260 + q * 260})`} opacity={1 - q * 0.9}>
            <rect x={-80} y={-70} width={160} height={150} rx={12} fill={C.card} />
            <rect x={-80} y={-70} width={160} height={38} rx={12} fill={C.grey} />
            <text x={0} y={52} fontFamily={SMALL} fontSize={46} fontWeight={800} fill={C.bg} textAnchor="middle">{yr}</text>
          </g>
        ) : null;
      })}
      <Shadow x={-260} w={60} />
      <Orb x={-260} y={FL - 46} r={38} dim={0.5} />
    </g>
  ),
  // 5 bulb: the idea kept under glass, dust settling on it
  ({k}) => (
    <g>
      <rect x={-130} y={FL - 220} width={260} height={220} {...S} fill={C.navy} />
      <path d={`M-120,${FL - 220} V${FL - 520} a120,120 0 0 1 240,0 V${FL - 220}`} fill="#fff" fillOpacity={0.04} stroke={C.line} strokeWidth={4} />
      <circle cx={0} cy={FL - 430} r={110} fill="url(#pHalo)" />
      <path d={`M-48,${FL - 400} a60,60 0 1 1 96,0 q-14,16 -16,40 h-64 q-2,-24 -16,-40 Z`} fill={C.b3} stroke="#fff" strokeWidth={4} />
      <rect x={-30} y={FL - 356} width={60} height={30} rx={6} fill={C.line} />
      {range(40).map((i) => { const x = -110 + hash(i) * 220, y0 = FL - 640 + hash(i * 3) * 200; const y = Math.min(FL - 228, y0 + ((k * 40 + hash(i * 7) * 300) % 420)); return <circle key={i} cx={x} cy={y} r={1.5 + hash(i * 9) * 2} fill={C.line} opacity={0.6} />; })}
      <text x={0} y={FL - 120} fontFamily={SMALL} fontSize={30} fontWeight={700} fill={C.line} textAnchor="middle" letterSpacing={6}>2 YEARS</text>
    </g>
  ),
  // 6 moment: a signal stuck on wait, the go lamp never lights
  ({k}) => (
    <g>
      <line x1={0} y1={FL} x2={0} y2={-80} {...S} />
      <rect x={-90} y={-470} width={180} height={420} rx={40} {...S} fill={C.navy} />
      <circle cx={0} cy={-385} r={48} fill={C.b3} opacity={0.35 + 0.65 * (0.5 + 0.5 * Math.sin(k * 6))} stroke="#fff" strokeWidth={4} />
      <circle cx={0} cy={-385} r={110} fill="url(#pHalo)" opacity={0.5 + 0.5 * Math.sin(k * 6)} />
      <circle cx={0} cy={-260} r={48} fill={C.deep} stroke={C.grey} strokeWidth={4} />
      <circle cx={0} cy={-135} r={48} fill={C.deep} stroke={C.grey} strokeWidth={4} />
      <path d="M-18,-135 l30,0 m-12,-14 l14,14 l-14,14" stroke={C.grey} strokeWidth={5} fill="none" strokeLinecap="round" />
      <Shadow x={-240} w={60} />
      <Orb x={-240} y={FL - 46} r={38} dim={0.4} />
    </g>
  ),
  // 7 drawer: your best work, its face turned to the wall, light leaking round the edges
  ({k}) => (
    <g>
      <line x1={-330} y1={-420} x2={330} y2={-420} stroke={C.grey} strokeWidth={3} />
      <g transform={`rotate(${Math.sin(k * 1.5) * 1.2} 0 -420)`}>
        <rect x={-210} y={-370} width={420} height={560} fill="url(#pLeak)" opacity={0.8} />
        <rect x={-190} y={-350} width={380} height={520} fill={C.navy} stroke={C.line} strokeWidth={5} />
        <path d="M-190,-350 L190,170 M190,-350 L-190,170 M0,-350 V170 M-190,-90 H190" stroke={C.grey} strokeWidth={5} />
        <line x1={-80} y1={-420} x2={0} y2={-350} stroke={C.line} strokeWidth={3} /><line x1={80} y1={-420} x2={0} y2={-350} stroke={C.line} strokeWidth={3} />
      </g>
      {range(14).map((i) => { const a = (i / 14) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 240} y1={-90 + Math.sin(a) * 300} x2={Math.cos(a) * (270 + 20 * Math.sin(k * 3 + i))} y2={-90 + Math.sin(a) * (335 + 20 * Math.sin(k * 3 + i))} stroke={C.glow} strokeWidth={3} opacity={0.6} />; })}
    </g>
  ),
  // 8 ask: the knocker lifts… and lowers. Never knocks.
  ({k}) => {
    const lift = Math.max(0, Math.sin(k * 2.6)) * (k % 2.4 < 1.8 ? 1 : 0.3);
    return (
      <g>
        <DoorPanel open={0} />
        <g transform={`translate(0 ${FL - 380})`}>
          <circle cx={0} cy={0} r={22} {...S} fill={C.navy} />
          <g transform={`rotate(${-lift * 55} 0 0)`}><circle cx={0} cy={58} r={46} fill="none" stroke="#fff" strokeWidth={9} /></g>
          {lift > 0.85 && range(2).map((i) => <circle key={i} cx={0} cy={60} r={70 + i * 30} fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="6 14" opacity={0.4} />)}
        </g>
        <Shadow x={-280} w={60} />
        <Orb x={-280} y={FL - 46 - lift * 10} r={38} dim={0.3} />
      </g>
    );
  },
  // 9 practice: same skills, a different orb: arrows land closer to the centre every time
  ({k}) => (
    <g>
      <g transform="translate(120 -150)">
        {[200, 150, 100, 50].map((r, i) => <circle key={r} r={r} fill={i % 2 ? C.navy : C.deep} stroke="#fff" strokeWidth={4} />)}
        <circle r={22} fill={C.b3} />
        {range(4).map((i) => { const q = clamp((k - 0.25 - i * 0.5) / 0.3); if (q <= 0) return null; const r = 170 - i * 50, a = 2.3 + i * 1.7; const x = Math.cos(a) * r, y = Math.sin(a) * r; return <g key={i} transform={`translate(${lerp(-700, x, q)} ${lerp(y + 60, y, q)})`}><line x1={0} y1={0} x2={-90} y2={0} stroke="#fff" strokeWidth={5} /><path d="M-90,0 l-16,-12 M-90,0 l-16,12" stroke={C.glow} strokeWidth={5} /><circle r={7} fill="#fff" /></g>; })}
      </g>
      <Shadow x={-260} w={70} />
      <Orb x={-260} y={FL - 50} r={44} />
    </g>
  ),
  // 10 offer: the offer slides under the door… and slides back out
  ({k, d}) => {
    const q = k / d;
    const x = q < 0.45 ? lerp(-380, 0, p(q, 0, 0.45)) : lerp(0, -330, p(q, 0.55, 0.85));
    return (
      <g>
        <DoorPanel open={0} lit />
        <g transform={`translate(${x} ${FL - 14}) scale(1 0.32)`}><Env x={0} y={0} s={1.2} fill={C.card} /></g>
        {q > 0.62 && <g opacity={p(q, 0.62, 0.75)}><circle cx={-330} cy={FL - 120} r={34} fill={C.deep} stroke="#fff" strokeWidth={4} /><path d={`M-344,${FL - 134} l28,28 m0,-28 l-28,28`} stroke="#fff" strokeWidth={5} /></g>}
        <Orb x={-310} y={FL - 220} r={40} />
      </g>
    );
  },
  // 11 retry: refold the corner, slide it again: the door opens a crack, light spills out
  ({k, d}) => {
    const q = k / d;
    const fold = p(q, 0, 0.25);
    const x = lerp(-380, -20, p(q, 0.25, 0.55));
    const open = p(q, 0.6, 0.95);
    return (
      <g>
        <DoorPanel open={open * 0.45} lit />
        <g transform={`translate(${x} ${FL - 14}) scale(1 0.32)`}><Env x={0} y={0} s={1.2} fill={C.card} /><path d={`M${96 - fold * 40},-62 L96,-62 L96,${-62 + fold * 40} Z`} fill={C.b3} /></g>
        <Orb x={-310} y={FL - 220} r={40} />
      </g>
    );
  },
  // 12 advice2: a signpost of advice; the orb reads it and picks its own way
  ({k}) => (
    <g>
      <line x1={0} y1={FL} x2={0} y2={-420} {...S} strokeWidth={8} />
      {[[-1, -360, 'MENTOR'], [1, -260, 'BOOKS'], [-1, -160, 'FEEDBACK']].map(([dir, y, lb], i) => {
        const q = p(k, 0.2 + i * 0.25, 0.6 + i * 0.25);
        const dx = dir as number;
        return (
          <g key={i} opacity={q} transform={`translate(0 ${y}) rotate(${(1 - q) * 20 * dx})`}>
            <path d={`M0,-32 H${dx * 230} L${dx * 270},0 L${dx * 230},32 H0 Z`} fill={C.navy} stroke="#fff" strokeWidth={4} />
            <text x={dx * 120} y={11} fontFamily={SMALL} fontSize={28} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={4}>{lb}</text>
          </g>
        );
      })}
      <Shadow x={220} w={60} />
      <Orb x={220} y={FL - 46} r={40} />
      <path d={`M220,${FL - 110} q0,-60 -40,-90`} stroke={C.glow} strokeWidth={3} strokeDasharray="6 10" fill="none" opacity={p(k, 1, 1.5)} />
    </g>
  ),
  // 13 cut: the velvet rope unhooks itself — the orb goes through without asking
  ({k}) => {
    const un = p(k, 0.5, 1.2, inOut);
    const ox = lerp(-300, 260, p(k, 1.1, 2.5, inOut));
    return (
      <g>
        {[-170, 170].map((x) => <g key={x}><line x1={x} y1={FL} x2={x} y2={FL - 230} {...S} strokeWidth={8} /><circle cx={x} cy={FL - 240} r={16} fill="#fff" /><ellipse cx={x} cy={FL} rx={44} ry={10} fill={C.navy} stroke="#fff" strokeWidth={4} /></g>)}
        <path d={`M-170,${FL - 225} Q${lerp(0, -150, un)},${lerp(FL - 130, FL - 20, un)} ${lerp(170, -140, un)},${lerp(FL - 225, FL - 30, un)}`} stroke={C.b3} strokeWidth={14} fill="none" strokeLinecap="round" />
        <Shadow x={ox} w={60} />
        <Orb x={ox} y={FL - 50 - Math.abs(Math.sin(k * 7)) * 12 * p(k, 1.1, 1.3)} r={42} />
      </g>
    );
  },
  // 14 paths: no guarantee (a coin in the air) — then offer, pitch, business: three doors pushed open
  ({k}) => {
    if (k < 2.6) {
      const y = -300 - Math.sin(clamp(k / 2.4) * Math.PI) * 200;
      const sq = Math.cos(k * 14);
      return (
        <g>
          <g transform={`translate(0 ${y}) scale(1 ${Math.abs(sq) * 0.95 + 0.05})`}>
            <circle r={90} fill={sq > 0 ? C.b3 : C.deep} stroke="#fff" strokeWidth={5} />
            <text y={26} fontFamily={FONT} fontSize={70} fontWeight={700} fill="#fff" textAnchor="middle">?</text>
          </g>
          <Shadow w={80} o={0.25} />
          <Orb x={-260} y={FL - 46} r={40} />
        </g>
      );
    }
    const ICON = [
      <Env key="e" x={0} y={0} s={0.55} />,
      <path key="m" d="M-40,-20 L30,-50 V50 L-40,20 Z M-40,-20 H-60 V20 H-40 M-30,22 L-20,56" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />,
      <path key="s" d="M-60,-10 H60 L50,-50 H-50 Z M-50,-10 V50 H50 V-10 M-15,50 V15 H15 V50" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />,
    ];
    return (
      <g>
        {[-270, 0, 270].map((x, i) => {
          const open = p(k, 2.9 + i * 1.05, 3.6 + i * 1.05, inOut);
          return (
            <g key={i} transform={`translate(${x} 0) scale(0.62) translate(0 ${FL * 0.6})`}>
              <DoorPanel open={open} lit />
              <g transform={`translate(0 ${FL - 280})`} opacity={open}>{ICON[i]}</g>
            </g>
          );
        })}
      </g>
    );
  },
  // 15 chain: idea → solution → offer → income: one token travels and changes shape at each station
  ({k}) => {
    const st = [-330, -110, 110, 330];
    const T = [0.3, 2.0, 3.6, 5.2];
    let n = 0; T.forEach((v, i) => { if (k >= v) n = i; });
    const tx = n < 3 ? lerp(st[n], st[n + 1], p(k, T[n] + 0.9, T[n + 1] - 0.05, inOut)) : st[3];
    const GL = [
      <path key="b" d="M-26,10 a34,34 0 1 1 52,0 q-8,10 -8,22 h-36 q0,-12 -8,-22 Z" fill="#fff" />,
      <g key="g">{range(8).map((i) => <rect key={i} x={-7} y={-40} width={14} height={20} fill="#fff" transform={`rotate(${i * 45 + k * 40})`} />)}<circle r={26} fill="#fff" /><circle r={10} fill={C.b3} /></g>,
      <g key="e"><rect x={-40} y={-26} width={80} height={52} rx={6} fill="#fff" /><path d="M-40,-26 L0,6 L40,-26" stroke={C.b3} strokeWidth={5} fill="none" /></g>,
      <g key="c"><circle r={40} fill="#fff" /><text y={18} fontFamily={FONT} fontSize={48} fontWeight={700} fill={C.b3} textAnchor="middle">£</text></g>,
    ];
    return (
      <g>
        <line x1={-400} y1={-60} x2={400} y2={-60} stroke={C.dim} strokeWidth={6} />
        <line x1={-400} y1={-60} x2={tx} y2={-60} stroke={C.b3} strokeWidth={6} />
        {st.map((x, i) => (
          <g key={i} transform={`translate(${x} -60)`}>
            <circle r={78} fill={k >= T[i] ? C.navy : C.bg} stroke={k >= T[i] ? '#fff' : C.dim} strokeWidth={4} />
            {k >= T[i] && <circle r={110} fill="url(#pHalo)" opacity={0.6} />}
            <g opacity={k >= T[i] ? 1 : 0.15} transform="scale(0.8)">{GL[i]}</g>
          </g>
        ))}
        <g transform={`translate(${tx} -200)`}><circle r={18} fill="#fff" /><circle r={40} fill="url(#pHalo)" /></g>
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={st[i]} cy={FL} r={6} fill={k >= T[i] ? C.glow : C.dim} />)}
      </g>
    );
  },
  // 16 final: the chair sits empty, the ticket falls — beyond the door, a field of open doors, the orb picks one
  ({k}) => {
    const out = p(k, 3.4, 4.6, inOut);
    return (
      <g>
        <g opacity={1 - out}>
          <Chair x={-200} o={0.7} />
          <g transform={`translate(-200 ${lerp(FL - 420, FL - 8, p(k, 0.3, 1.6))}) rotate(${k * 70})`}><rect x={-40} y={-24} width={80} height={48} rx={4} fill={C.card} /><text y={9} fontFamily={SMALL} fontSize={22} fontWeight={800} fill={C.bg} textAnchor="middle">Nº 1</text></g>
          <DoorPanel open={p(k, 0.6, 2.2, inOut)} lit />
          <Orb x={lerp(-60, 0, p(k, 2.0, 3.4, inOut))} y={FL - 60} r={42} />
        </g>
        {out > 0 && (
          <g opacity={out}>
            {range(15).map((i) => {
              const col = i % 5, row = Math.floor(i / 5);
              const x = -360 + col * 180, y = -60 + row * 170, s = 0.24 + row * 0.07;
              const chosen = i === 12;
              const o2 = p(k, 4.6 + hash(i) * 1.2, 5.2 + hash(i) * 1.2);
              return <g key={i} transform={`translate(${x} ${y}) scale(${s}) translate(0 ${-FL + 280})`} opacity={o2}><DoorPanel open={chosen ? p(k, 6.2, 7.2, inOut) : 0.25 + hash(i * 3) * 0.3} lit /></g>;
            })}
            <Orb x={lerp(0, 0, 1)} y={lerp(FL - 50, 360, p(k, 6.0, 7.4, inOut))} r={lerp(42, 30, p(k, 6, 7.4))} />
          </g>
        )}
      </g>
    );
  },
];

/* ================================================================ crown door (end card) */
const CrownRoom: React.FC<{k: number}> = ({k}) => (
  <g>
    <circle cx={0} cy={-120} r={420} fill="url(#pHalo)" opacity={0.7 * p(k, 0.2, 1.2)} />
    <image href={staticFile('quiet2/crown.png')} x={-170} y={-380} width={340} height={340} opacity={p(k, 0.1, 0.9)} />
    <text x={0} y={70} fontFamily={'"Outfit", sans-serif'} fontSize={76} fontWeight={800} fill={C.star} textAnchor="middle" opacity={p(k, 0.4, 1.1)}>Tk♛</text>
    <text x={0} y={136} fontFamily={'"Outfit", sans-serif'} fontSize={28} fontWeight={700} fill="#8A96AD" textAnchor="middle" letterSpacing={11} opacity={p(k, 0.6, 1.3)}>MILLIONAIRE HABITS OS</text>
  </g>
);

const STARS = range(170).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const e = Math.abs(x - CX) / CX; return {x: e < 0.6 ? (x < CX ? x * 0.32 : W - (W - x) * 0.32) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });

export const PermV2: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const demos = TLD.demos as {s: number; d: number}[];
  const lines = TLD.lines as {s: number; e: number}[];
  const beats = [...demos, {s: BRAND, d: TLD.duration - BRAND}];
  let di = 0; while (di < beats.length - 1 && beats[di + 1].s <= t) di++;
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;

  // camera: creep toward the doorway, then fly through it into the next room
  const DZ = 1400, A0 = 700, A1 = 560, TR = 0.6, F = 650;
  const zOf = (j: number) => j * DZ;
  const camZ = (() => {
    const b = beats[di];
    const k = t - b.s;
    const hold = Math.max(0.3, b.d - TR);
    if (di === beats.length - 1 || k < hold) return zOf(di) - lerp(A0, A1, ease(clamp(k / Math.max(hold, 2.5)))) ;
    const from = zOf(di) - lerp(A0, A1, ease(clamp(hold / Math.max(hold, 2.5))));
    return lerp(from, zOf(di + 1) - A0, inOut(clamp((k - hold) / TR)));
  })();
  const sway = Math.sin(t * 0.6) * 18, bob = Math.sin(t * 0.9) * 10;
  const proj = (X: number, Y: number, z: number) => { const d = Math.max(1, z - camZ); const s = F / d; return [CX + (X - sway) * s, VY + (Y - bob) * s, s]; };
  const litFrom = demos.findIndex((d) => d.s >= lines[6].s - 0.01);

  // corridor geometry
  const frames = range(beats.length + 3).map((j) => j).filter((j) => { const d = zOf(j) - camZ; return d > 40 && d < 9000; });
  const corner = (j: number, cx: number, cy: number) => proj(cx * 430, cy < 0 ? -760 : FL, zOf(j));
  const frameCol = (j: number) => (j >= litFrom ? C.b3 : C.grey);
  const depthO = (j: number) => { const d = zOf(j) - camZ; return clamp((9000 - d) / 6500) * clamp((d - 40) / 260); };

  const head = (() => { const last = li === lines.length - 1; if (last && t >= SPLIT) return {txt: ALT, s: SPLIT, e: BRAND}; return {txt: HEADS[li], s: lines[li].s, e: last ? SPLIT : lines[li].e}; })();
  const hp = head.txt.split('|');
  const fs = Math.min(52, 930 / (Math.max(...hp.map((x) => x.length)) * 0.8));
  const hOut = clamp((t - (head.e - 0.14)) / 0.14);
  const brand = p(t, BRAND - 0.2, BRAND + 0.4, inOut);

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="pHalo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="pVP" cx="50%" cy="40%" r="45%"><stop offset={0} stopColor="#1A2F66" stopOpacity={0.55} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <linearGradient id="pCone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.35} /><stop offset={1} stopColor="#fff" stopOpacity={0.06} /></linearGradient>
          <linearGradient id="pBeam" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.glow} stopOpacity={0.55} /><stop offset={1} stopColor={C.glow} stopOpacity={0} /></linearGradient>
          <radialGradient id="pLeak"><stop offset={0.6} stopColor={C.glow} stopOpacity={0.6} /><stop offset={1} stopColor={C.glow} stopOpacity={0} /></radialGradient>
          <radialGradient id="pVig" cx="50%" cy="45%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.75} /></radialGradient>
          <filter id="pGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={5} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          {hp.map((_, j) => <clipPath key={j} id={`pWipe${j}`}><rect x={0} y={0} width={110 + 940 * p(t, head.s + 0.05 + j * 0.16, head.s + 0.5 + j * 0.16, inOut)} height={H} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#pVP)" />
        {/* brand stars at the edges */}
        {STARS.map((s, i) => { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.3) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? C.star : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? C.star : C.glow} opacity={tw * 0.5} />; })}

        {/* the corridor: far frames first */}
        <g filter="url(#pGlow)">
          {[...frames].reverse().map((j) => {
            const o = depthO(j);
            const [x0, y0, s] = corner(j, -1, -1); const [x1, y1] = corner(j, 1, 1);
            const n = j + 1;
            const nd = zOf(n) - camZ;
            const links = nd > 40 && nd < 9000 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b2], q) => { const [ax, ay] = corner(j, a, b2); const [bx, by] = corner(n, a, b2); return <line key={q} x1={ax} y1={ay} x2={bx} y2={by} stroke={frameCol(j)} strokeWidth={Math.max(1, 2.5 * s)} opacity={o * 0.5} />; }) : null;
            const floorTicks = range(4).map((q) => { const z = zOf(j) + (q + 1) * DZ / 5; const d = z - camZ; if (d < 40) return null; const [ax, ay] = proj(-430, FL, z); const [bx] = proj(430, FL, z); return <line key={`f${q}`} x1={ax} y1={ay} x2={bx} y2={ay} stroke={frameCol(j)} strokeWidth={1.5} opacity={o * 0.25} />; });
            return (
              <g key={j}>
                {links}{floorTicks}
                <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" stroke={frameCol(j)} strokeWidth={Math.max(1.5, 7 * s)} opacity={o} />
              </g>
            );
          })}
        </g>

        {/* rooms: the current one, plus the next appearing as we fly in */}
        {[di + 1, di].map((j) => {
          if (j >= beats.length) return null;
          const b = beats[j];
          const d = zOf(j) - 40 - camZ;
          if (d < 60) return null;
          const o = clamp((d - 260) / 160) * clamp((1500 - d) / 300);
          if (o <= 0) return null;
          const [x, y, s] = proj(0, 0, zOf(j) - 40);
          const k = clamp(t - b.s, 0, b.d);
          const R = j < ROOMS.length ? ROOMS[j] : null;
          return (
            <g key={`r${j}`} opacity={o} transform={`translate(${x} ${y}) scale(${s})`} filter="url(#pGlow)">
              {R ? <R k={k} d={b.d} u={k / b.d} lit={j >= litFrom} /> : <CrownRoom k={k} />}
            </g>
          );
        })}

        <rect width={W} height={H} fill="url(#pVig)" />

        {/* headline: lower-left, wiped in */}
        <g opacity={(1 - hOut) * (1 - brand)} transform={`translate(${-hOut * 40} 0)`}>
          <rect x={64} y={1520 - fs * 0.95} width={8} height={(fs * 1.25) * hp.length * p(t, head.s, head.s + 0.4, inOut)} fill={C.b3} />
          {hp.map((ln, j) => (
            <text key={j} clipPath={`url(#pWipe${j})`} x={96} y={1520 + j * fs * 1.25} fontFamily={FONT} fontSize={fs} fontWeight={700} fill={j ? C.glow : '#fff'} letterSpacing={0.5}>{ln}</text>
          ))}
        </g>
        {/* signature, small, top-right */}
        <g opacity={0.5 * (1 - brand)}>
          <text x={1012} y={150} fontFamily={'"Outfit", sans-serif'} fontSize={26} fontWeight={700} fill={C.star} textAnchor="end">Tk♛</text>
          <text x={1012} y={176} fontFamily={'"Outfit", sans-serif'} fontSize={12} fontWeight={600} fill="#8A96AD" textAnchor="end" letterSpacing={4}>MILLIONAIRE HABITS OS</text>
        </g>
        <rect width={W} height={H} fill="#000" opacity={1 - clamp(t / 0.3)} />
        <rect width={W} height={H} fill="#000" opacity={p(t, TLD.duration - 0.6, TLD.duration)} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
