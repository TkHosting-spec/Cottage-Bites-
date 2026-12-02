import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * STOP NEGOTIATING WITH YOURSELF (Zero-Decision Living). Same series engine as Every Interruption Has a Price /
 * Who Owns Your First Hour?: fixed editorial board (kinetic headline + status pill), a new visual every ~1.5 s on the
 * floor line, calm act-to-act camera glide, crown end card, Tk♛ watermark, brand stars at the edges, house palette.
 * The form follows the idea:
 *  - NEGOTIATION ACT: "Should I…?" decision dialogs (YES / LATER, cursor hovering between them) crowd into the frame,
 *    the stage displaces and slices for a beat, the headline splits, and the DECISIONS pill counts up 2 → 212.
 *  - THE TURN: a stamp slams DECIDED; the questions are locked away; DECISIONS collapses to 1, then 0.
 *  - SYSTEM ACT: no dialogs. A focus pull into crisp line-art, the floor line becomes a guided rail with a light
 *    travelling smoothly along it, and a quiet aligned dot grid sits behind the stage.
 * No human figures.
 */
const TLD = TL as any;
export const NZ_SECONDS: number = TLD.duration;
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

/* ===================================================================== demos (stage centred at CX, SY) */
/** a decision dialog centred on 0,0: question + two buttons, the cursor hovering between them */
const Dialog: React.FC<{w?: number; q: string; a?: string; b?: string; k?: number}> = ({w = 480, q, a = 'YES', b = 'LATER', k = 0}) => (
  <g>
    <rect x={-w / 2} y={-62} width={w} height={124} rx={22} fill={C.card} />
    <text x={-w / 2 + 28} y={-16} fontFamily={SANS} fontSize={25} fontWeight={800} fill={C.bg}>{q}</text>
    <rect x={-w / 2 + 28} y={8} width={w / 2 - 42} height={38} rx={19} fill={C.b3} /><text x={-w / 4 + 7} y={34} fontFamily={SANS} fontSize={18} fontWeight={800} fill="#fff" textAnchor="middle" letterSpacing={3}>{a}</text>
    <rect x={14} y={8} width={w / 2 - 42} height={38} rx={19} fill="none" stroke={C.grey} strokeWidth={2.5} /><text x={w / 4 - 7} y={34} fontFamily={SANS} fontSize={18} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={3}>{b}</text>
    <g transform={`translate(${Math.sin(k * 7) * w * 0.22} ${44})`}><path d="M0,0 l0,26 l7,-7 l6,12 l5,-2 l-6,-12 l10,0 Z" fill={C.bg} stroke="#fff" strokeWidth={1.5} /></g>
  </g>
);
const Q: React.FC<{x: number; y: number; s?: number; c?: string; o?: number; r?: number}> = ({x, y, s = 1, c = C.white, o = 1, r = 0}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={60 * s} fontWeight={800} fill={c} opacity={o} textAnchor="middle" transform={`rotate(${r} ${x} ${y})`}>?</text>
);
const Chk: React.FC<{x: number; y: number; s?: number; k?: number; c?: string}> = ({x, y, s = 1, k = 1, c = '#fff'}) => (
  <path d={`M${x - 24 * s},${y} l${18 * s},${20 * s} l${34 * s},${-40 * s}`} fill="none" stroke={c} strokeWidth={8 * s} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${100 * s * k} 999`} />
);
/* a decision tree used by junction (growing, hesitating) and prune (branches removed, one path left) */
const TREE = (() => { const segs: {x1: number; y1: number; x2: number; y2: number; lv: number; main: boolean}[] = []; const go = (x: number, y: number, lv: number, span: number, main: boolean) => { if (lv > 4) return; [-1, 1].forEach((d) => { const x2 = x + d * span, y2 = y - 85; const m = main && d === (lv % 2 ? 1 : -1); segs.push({x1: x, y1: y, x2, y2, lv, main: m}); go(x2, y2, lv + 1, span * 0.52, m); }); }; go(CX, SY + 260, 0, 300, true); return segs; })();

const D: Record<string, React.FC<DP>> = {
  // L1 · should I work out today? now, or later?
  repeatq: ({k, d}) => { const n = 1 + Math.floor(p(k, 0, d * 0.85, lin) * 11);
    return (
      <g>
        {range(n).map((i) => { const a = antic(k - (i / 11) * d * 0.85, 0, 0.25, 0.1); return <g key={i} transform={`translate(${CX - 150 + i * 28} ${SY - 200 + i * 38}) scale(${0.8 + 0.2 * clamp(a)})`} opacity={i === n - 1 ? 1 : 0.35 + 0.05 * i}><Dialog w={460} q="Should I work out today?" k={k + i} /></g>; })}
        <Lbl x={CX + 330} y={SY - 260} t={`×${n}`} c={C.glow} s={44} a="end" />
      </g>); },
  coin: ({k}) => { const ang = k * 10; const c = Math.cos(ang); const face = c > 0 ? 'NOW' : 'LATER'; const y = SY - 40 - Math.abs(Math.sin(k * 3.2)) * 160;
    return (
      <g>
        {range(6).map((j) => { const yy = SY - 40 - Math.abs(Math.sin((k - j * 0.025) * 3.2)) * 160; return <ellipse key={j} cx={CX} cy={yy} rx={150} ry={Math.max(4, Math.abs(Math.cos(ang - j * 0.25)) * 150)} fill="none" stroke={C.glow} strokeWidth={3} opacity={0.25 - j * 0.04} />; })}
        <ellipse cx={CX} cy={y} rx={150} ry={Math.max(6, Math.abs(c) * 150)} fill={c > 0 ? C.b3 : C.deep} stroke={C.white} strokeWidth={5} />
        {Math.abs(c) > 0.35 && <text x={CX} y={y + 18} fontFamily={SANS} fontSize={52} fontWeight={800} fill="#fff" textAnchor="middle" transform={`translate(0 ${y}) scale(1 ${Math.abs(c)}) translate(0 ${-y})`}>{face}</text>}
        <ellipse cx={CX} cy={SY + 250} rx={130 - Math.abs(Math.sin(k * 3.2)) * 50} ry={12} fill="#fff" opacity={0.08} />
        <Lbl x={CX} y={SY + 300} t="IT NEVER LANDS" c={C.line} />
      </g>); },
  // L2 · what first? do it, or push it back?
  junction: ({k, d}) => { const g = p(k, 0, d * 0.7, lin) * 5; const hes = Math.sin(k * 9) * 60 * p(k, d * 0.5, d * 0.7);
    return (
      <g>
        <line x1={CX} y1={SY + 340} x2={CX} y2={SY + 260} stroke={C.white} strokeWidth={5} />
        {TREE.map((s, i) => { const q = clamp(g - s.lv); if (q <= 0) return null; return <line key={i} x1={s.x1} y1={s.y1} x2={lerp(s.x1, s.x2, q)} y2={lerp(s.y1, s.y2, q)} stroke={s.lv < 2 ? C.white : C.line} strokeWidth={5 - s.lv} opacity={1 - s.lv * 0.12} />; })}
        {TREE.filter((s) => s.lv === 4).map((s, i) => g > 4.9 && <Q key={i} x={s.x2} y={s.y2 - 10} s={0.45} c={C.glow} />)}
        <Dot x={CX + hes} y={SY + 260 - Math.abs(hes) * 0.3} r={20} fill c={C.white} glow />
        <Lbl x={CX} y={SY + 390} t="WHAT FIRST?" c={C.glow} />
      </g>); },
  snooze: ({k, d}) => { const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const st = p(k, 0, d * 0.9, lin) * 5; const i = Math.floor(st), f = back(clamp((st - i) / 0.35)); const x = CX - 330 + (i + f) * 110;
    return (
      <g>
        {days.map((dd, j) => <g key={dd}><rect x={CX - 380 + j * 110} y={SY - 70} width={100} height={170} rx={14} fill={C.navy} stroke={C.dim} strokeWidth={3} /><Lbl x={CX - 330 + j * 110} y={SY - 90} t={dd} c={C.grey} s={18} /></g>)}
        {range(5).map((j) => { const gx = CX - 330 + (i + f - j * 0.35 - 0.2) * 110; return <rect key={j} x={gx - 44} y={SY - 40} width={88} height={110} rx={12} fill={C.b3} opacity={0.18 - j * 0.03} />; })}
        <g transform={`translate(${x} ${SY + 15})`}><rect x={-44} y={-55} width={88} height={110} rx={12} fill={C.b3} stroke={C.white} strokeWidth={3} /><text x={0} y={8} fontFamily={SANS} fontSize={17} fontWeight={800} fill="#fff" textAnchor="middle">WORKOUT</text></g>
        <Lbl x={CX} y={SY + 200} t={`PUSHED BACK ×${i}`} c={C.line} s={24} />
      </g>); },
  // L3 · small questions, every single day
  calgrid: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.85, lin) * 35);
    return (
      <g>
        {range(35).map((i) => { const c = i % 7, r = Math.floor(i / 7); const x = CX - 330 + c * 110, y = SY - 220 + r * 100; const on = i < n; const a = antic(k - (i / 35) * d * 0.85, 0, 0.25, 0.15);
          return <g key={i}><rect x={x - 48} y={y - 42} width={96} height={84} rx={12} fill={on ? C.deep : C.navy} stroke={on ? C.line : C.dim} strokeWidth={2} />{on && <Q x={x} y={y + 20} s={0.85 * clamp(a, 0, 1.2)} c={i % 6 === 0 ? C.glow : C.white} />}</g>; })}
        <Lbl x={CX} y={SY + 300} t={`${n} QUESTIONS · 1 MONTH`} c={C.line} />
      </g>); },
  stackq: ({k}) => { const N = 46;
    return (
      <g>
        <line x1={CX - 400} y1={SY + 250} x2={CX + 400} y2={SY + 250} stroke={C.dim} strokeWidth={3} />
        <g opacity={clamp(1.4 - k * 0.6)}><rect x={CX - 90} y={SY + 190} width={180} height={56} rx={28} fill={C.b3} /><Lbl x={CX} y={SY + 226} t="START" c="#fff" s={22} /></g>
        {range(N).map((i) => { const t0 = i * 0.035, e = k - t0; if (e < 0) return null; const col = Math.floor(hash(i * 3) * 9), row = range(i).filter((q) => Math.floor(hash(q * 3) * 9) === col).length; const fx = CX - 320 + col * 80 + (hash(i) - 0.5) * 20; const fy = SY + 220 - row * 52; const y = Math.min(fy, SY - 500 + 2200 * e * e);
          return <Q key={i} x={fx} y={y} s={0.9} c={i % 5 ? C.white : C.glow} r={(hash(i * 5) - 0.5) * 40} />; })}
        <Lbl x={CX} y={SY + 300} t="BURIED" c={C.grey} />
      </g>); },
  // L4 · each one reopens a decision you made
  reopen: ({k}) => { const cyc = (k * 1.6) % 1; const lid = cyc < 0.35 ? back(cyc / 0.35) : 1 - inOut((cyc - 0.35) / 0.65); const n = Math.floor(k * 1.6);
    return (
      <g>
        <rect x={CX - 200} y={SY - 40} width={400} height={240} rx={18} fill={C.navy} stroke={C.white} strokeWidth={5} />
        <text x={CX} y={SY + 100} fontFamily={SANS} fontSize={44} fontWeight={800} fill={C.white} textAnchor="middle" letterSpacing={6}>DECIDED</text>
        <g transform={`rotate(${-lid * 38} ${CX - 210} ${SY - 40})`}><rect x={CX - 215} y={SY - 70} width={430} height={34} rx={10} fill={C.card} /></g>
        {range(5).map((j) => { const ph = cyc * 1.8 - j * 0.1; if (ph <= 0 || ph > 1) return null; return <rect key={j} x={CX - 30 + (j - 2) * 60 * ph} y={SY - 60 - ph * 260} width={60} height={76} rx={6} fill={C.line} opacity={1 - ph} transform={`rotate(${(j - 2) * 30 * ph} ${CX} ${SY - 60 - ph * 260})`} />; })}
        <Lbl x={CX} y={SY + 270} t={`REOPENED ×${n + 1}`} c={C.glow} s={24} />
      </g>); },
  sealbreak: ({k, d}) => { const cr = p(k, d * 0.25, d * 0.45), mo = p(k, d * 0.45, d * 0.8, inOut);
    return (
      <g>
        <circle cx={CX} cy={SY} r={190} fill={lerp(0, 1, mo) > 0.5 ? C.deep : C.b3} stroke={C.white} strokeWidth={5} />
        {range(7).map((i) => { const a = (i / 7) * Math.PI * 2 + 0.3; return <polyline key={i} points={`${CX},${SY} ${CX + Math.cos(a + 0.2) * 80 * cr},${SY + Math.sin(a + 0.2) * 80 * cr} ${CX + Math.cos(a) * 190 * cr},${SY + Math.sin(a) * 190 * cr}`} fill="none" stroke={C.bg} strokeWidth={5} />; })}
        <g opacity={1 - mo}><Chk x={CX} y={SY + 10} s={2.6} /></g>
        <text x={CX} y={SY + 75} fontFamily={SANS} fontSize={230} fontWeight={800} fill={C.glow} textAnchor="middle" opacity={mo} transform={`rotate(${(1 - mo) * -40} ${CX} ${SY})`}>?</text>
        <Lbl x={CX} y={SY + 270} t={mo > 0.5 ? 'UP FOR DEBATE AGAIN' : 'DECIDED'} c={C.line} />
      </g>); },
  // L5 · not a discipline problem
  gates: ({k, d}) => { const G = [CX - 220, CX - 40, CX + 140, CX + 300]; let x = CX - 400; const sp = 380; let tt = 0; const stops: number[] = []; for (const g of G) { const travel = (g - 30 - x) / sp; if (k < tt + travel) { x = x + (k - tt) * sp; break; } tt += travel; x = g - 30; stops.push(g); if (k < tt + 0.32) break; tt += 0.32; x = g + 30; } const en = 1 - stops.length * 0.2;
    return (
      <g>
        <line x1={CX - 420} y1={SY + 80} x2={CX + 420} y2={SY + 80} stroke={C.dim} strokeWidth={4} />
        {G.map((g, i) => { const up = stops.includes(g) && x > g; return <g key={g}><line x1={g} y1={SY + 80} x2={g} y2={SY - 60} stroke={C.line} strokeWidth={4} /><g transform={`rotate(${up ? -80 : 0} ${g} ${SY - 40})`}><rect x={g - 6} y={SY - 46} width={130} height={14} rx={7} fill={i % 2 ? C.card : C.b3} transform={`translate(${-62} 0)`} /></g><Q x={g} y={SY - 80} s={0.6} c={C.glow} /></g>; })}
        <Dot x={x} y={SY + 50} r={24} fill c={C.white} glow />
        <rect x={CX - 300} y={SY + 170} width={600} height={30} rx={15} fill={C.navy} stroke={C.line} strokeWidth={2} /><rect x={CX - 296} y={SY + 174} width={592 * en} height={22} rx={11} fill={C.b3} />
        <Lbl x={CX} y={SY + 250} t="SAME STRENGTH · MORE GATES" c={C.line} s={20} />
      </g>); },
  maze: ({k, d}) => { const w = p(k, 0, d * 0.4); const pts = [[CX - 360, SY + 200], [CX - 360, SY - 220], [CX - 200, SY - 220], [CX - 200, SY + 120], [CX - 40, SY + 120], [CX - 40, SY - 220], [CX + 120, SY - 220], [CX + 120, SY + 120], [CX + 280, SY + 120], [CX + 280, SY - 220], [CX + 360, SY - 220]]; const tr = p(k, d * 0.3, d, lin) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(tr)), f = tr - i;
    return (
      <g>
        <line x1={CX - 360} y1={SY + 200} x2={CX + 360} y2={SY - 220} stroke={C.glow} strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />
        {[CX - 280, CX - 120, CX + 40, CX + 200].map((x, j) => <rect key={x} x={x - 8} y={j % 2 ? SY - 260 : SY - 160} width={16} height={(j % 2 ? 400 : 420) * w} rx={8} fill={C.line} />)}
        <polyline points={pts.slice(0, i + 1).map((q) => q.join(',')).join(' ') + ` ${lerp(pts[i][0], pts[i + 1][0], f)},${lerp(pts[i][1], pts[i + 1][1], f)}`} fill="none" stroke={C.white} strokeWidth={5} strokeLinejoin="round" />
        <Dot x={lerp(pts[i][0], pts[i + 1][0], f)} y={lerp(pts[i][1], pts[i + 1][1], f)} r={18} fill c={C.white} glow />
        <Lbl x={CX - 360} y={SY + 250} t="START" c={C.grey} s={18} /><Lbl x={CX + 360} y={SY - 250} t="DONE" c={C.glow} s={18} />
        <Lbl x={CX} y={SY + 300} t="SIMPLE, MADE COMPLICATED" c={C.line} s={20} />
      </g>); },
  // L6 · a negotiation with yourself
  mirror: ({k, d}) => { const lines = [['LET\'S GO', 0], ['TOMORROW?', 1], ['JUST TODAY', 0], ['YOU\'RE TIRED', 1], ['FINE. LATER.', 1]] as const; const n = Math.floor(p(k, 0, d * 0.95, lin) * 5);
    return (
      <g>
        <rect x={CX - 400} y={SY - 260} width={395} height={520} rx={20} fill={C.navy} stroke={C.line} strokeWidth={2} />
        <rect x={CX + 5} y={SY - 260} width={395} height={520} rx={20} fill={C.deep} stroke={C.line} strokeWidth={2} />
        <Dot x={CX - 200} y={SY + 180} r={34} fill c={C.white} glow /><Dot x={CX + 200} y={SY + 180} r={34} fill c={C.grey} />
        <Lbl x={CX - 200} y={SY + 245} t="YOU" c={C.line} s={18} /><Lbl x={CX + 200} y={SY + 245} t="ALSO YOU" c={C.grey} s={18} />
        {lines.slice(0, n + 1).map(([l, side], i) => { const a = antic(k - (i / 5) * d * 0.95, 0, 0.3, 0.1); const x = side ? CX + 200 : CX - 200, y = SY - 200 + i * 70; return <g key={i} transform={`translate(${x} ${y}) scale(${clamp(a, 0, 1.2)})`}><rect x={-160} y={-26} width={320} height={52} rx={26} fill={side ? C.dim : C.b3} /><text x={0} y={9} fontFamily={SANS} fontSize={22} fontWeight={800} fill="#fff" textAnchor="middle">{l}</text></g>; })}
      </g>); },
  scales: ({k}) => { const tilt = Math.sin(k * 3.1) * 16 * (1 + 0.3 * Math.sin(k * 7)); const a = (tilt * Math.PI) / 180;
    return (
      <g>
        <polygon points={`${CX},${SY - 120} ${CX - 60},${SY + 220} ${CX + 60},${SY + 220}`} fill={C.navy} stroke={C.white} strokeWidth={4} />
        <g transform={`rotate(${tilt} ${CX} ${SY - 120})`}><rect x={CX - 330} y={SY - 128} width={660} height={16} rx={8} fill={C.white} /></g>
        {[-1, 1].map((s) => { const px = CX + s * 320 * Math.cos(a), py = SY - 120 + s * 320 * Math.sin(a); return <g key={s}><line x1={px} y1={py} x2={px} y2={py + 90} stroke={C.line} strokeWidth={3} /><path d={`M${px - 100},${py + 90} H${px + 100} Q${px},${py + 160} ${px - 100},${py + 90} Z`} fill={s < 0 ? C.b3 : C.dim} stroke={C.white} strokeWidth={3} /><Lbl x={px} y={py + 125} t={s < 0 ? 'DO IT' : 'SKIP IT'} c="#fff" s={20} /></g>; })}
        <circle cx={CX} cy={SY - 120} r={12} fill={C.glow} />
        <Lbl x={CX} y={SY + 280} t="NEVER SETTLES" c={C.line} />
      </g>); },
  bubbles: ({k, d}) => { const T = ['BUT…', 'WHAT IF', 'LATER', 'MAYBE', 'TOO TIRED', 'NOT NOW', 'ONE DAY', 'WHY TODAY', 'SKIP?', 'AFTER LUNCH', 'MONDAY', 'IS IT WORTH IT', 'REST DAY?', 'FIVE MINS']; const n = Math.floor(p(k, 0, d * 0.85, lin) * T.length);
    return (
      <g>
        <circle cx={CX} cy={SY} r={70} fill={C.b3} stroke={C.white} strokeWidth={4} /><Lbl x={CX} y={SY + 8} t="TASK" c="#fff" s={22} />
        {T.slice(0, n + 1).map((l, i) => { const a = hash(i * 7) * Math.PI * 2, r = 150 + hash(i * 3) * 190; const x = CX + Math.cos(a) * r * 1.15, y = SY + Math.sin(a) * r * 0.75; const s = antic(k - (i / T.length) * d * 0.85, 0, 0.3, 0.15); const w = 40 + l.length * 15;
          return <g key={i} transform={`translate(${x + Math.sin(k * 4 + i) * 6} ${y}) scale(${clamp(s, 0, 1.2)})`}><rect x={-w / 2} y={-24} width={w} height={48} rx={24} fill={i % 3 ? C.navy : C.dim} stroke={C.line} strokeWidth={2} /><text x={0} y={8} fontFamily={SANS} fontSize={19} fontWeight={800} fill={C.line} textAnchor="middle">{l}</text></g>; })}
      </g>); },
  // L7 · friction, hesitation, excuses
  gears: ({k}) => { const jam = Math.sin(k * 6) > 0.4; const ang = k * 90 - (jam ? Math.sin(k * 60) * 4 : 0); const gear = (cx: number, cy: number, r: number, n: number, a: number, c: string) => <g transform={`rotate(${a} ${cx} ${cy})`}>{range(n).map((i) => <rect key={i} x={cx - 14} y={cy - r - 26} width={28} height={36} rx={5} fill={c} transform={`rotate(${(i / n) * 360} ${cx} ${cy})`} />)}<circle cx={cx} cy={cy} r={r} fill={c} /><circle cx={cx} cy={cy} r={r * 0.35} fill={C.bg} /></g>;
    return (
      <g>
        <circle cx={CX - 20} cy={SY - 10} r={120} fill="url(#eiHalo)" opacity={jam ? 1 : 0.3} />
        {gear(CX - 170, SY - 60, 140, 12, ang, C.line)}
        {gear(CX + 175, SY + 90, 110, 10, -ang * 1.27 + 18, C.b3)}
        {jam && range(14).map((i) => { const ph = (k * 4 + hash(i)) % 1; return <line key={i} x1={CX - 20} y1={SY + 10} x2={CX - 20 + Math.cos(i) * (30 + ph * 140)} y2={SY + 10 + Math.sin(i) * (30 + ph * 140)} stroke={C.glow} strokeWidth={3} opacity={1 - ph} />; })}
        <Lbl x={CX} y={SY + 290} t="FRICTION" c={jam ? C.glow : C.line} s={28} />
      </g>); },
  tangle: ({k, d}) => { const amp = p(k, 0, d * 0.9, inOut);
    const pts = range(161).map((i) => { const u = i / 160; const x = CX - 380 + u * 760 + amp * (Math.sin(u * 37 + k) * 120 + Math.sin(u * 13) * 80) * Math.sin(u * Math.PI); const y = SY + amp * (Math.cos(u * 41 + k * 1.3) * 170 + Math.sin(u * 17) * 60) * Math.sin(u * Math.PI); return `${x},${y}`; }).join(' ');
    return (
      <g>
        <polyline points={pts} fill="none" stroke={C.white} strokeWidth={4} strokeLinejoin="round" />
        <Dot x={CX - 380} y={SY} r={14} fill c={C.glow} /><Dot x={CX + 380} y={SY} r={14} fill c={C.glow} />
        <Lbl x={CX - 380} y={SY + 260} t="INTENTION" c={C.grey} s={18} a="start" /><Lbl x={CX + 380} y={SY + 260} t="ACTION" c={C.grey} s={18} a="end" />
        <Lbl x={CX} y={SY + 300} t="HESITATION · EXCUSES" c={C.line} s={22} o={amp} />
      </g>); },
  // L8 · decide once, in advance (the turn)
  stamp: ({k, d}) => { const lift = p(k, 0.05, 0.35, inOut), slam = p(k, 0.35, 0.47, (x) => x * x * x), e = k - 0.47; const y = lerp(SY - 140, SY - 360, lift) + (k > 0.35 ? lerp(0, 220, slam) : 0);
    return (
      <g>
        <rect x={CX - 280} y={SY - 40} width={560} height={300} rx={18} fill={C.card} />
        {e > 0 && <g transform={`rotate(-8 ${CX} ${SY + 110})`}><rect x={CX - 210} y={SY + 50} width={420} height={120} rx={14} fill="none" stroke={C.b3} strokeWidth={8} /><text x={CX} y={SY + 132} fontFamily={SANS} fontSize={64} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={8}>DECIDED</text></g>}
        {e > 0 && range(20).map((i) => { const a = (i / 20) * Math.PI * 2, r = 230 + e * 400; return <circle key={i} cx={CX + Math.cos(a) * r} cy={SY + 110 + Math.sin(a) * r * 0.4} r={4} fill={C.glow} opacity={clamp(1 - e * 2)} />; })}
        <g transform={`translate(0 ${e > 0 ? Math.max(0, e - 0.1) * -900 : 0})`} opacity={e > 0.4 ? 0 : 1}><rect x={CX - 60} y={y - 220} width={120} height={150} rx={20} fill={C.line} /><rect x={CX - 170} y={y - 80} width={340} height={70} rx={12} fill={C.b3} stroke={C.white} strokeWidth={3} /></g>
        <Lbl x={CX} y={SY + 320} t="ONCE" c={C.glow} s={30} o={p(k, 0.7, 0.95)} />
      </g>); },
  lockin: ({k, d}) => { const s = p(k, 0, d * 0.6, inOut), lk = p(k, d * 0.6, d * 0.8, back);
    return (
      <g>
        {range(24).map((i) => { const a = hash(i * 7) * Math.PI * 2, r = 220 + hash(i * 3) * 240; const x = lerp(CX + Math.cos(a) * r, CX, s), y = lerp(SY - 40 + Math.sin(a) * r * 0.7, SY + 40, s); return <Q key={i} x={x} y={y} s={lerp(0.8, 0.2, s)} c={C.white} o={1 - s * 0.9} r={(1 - s) * 30} />; })}
        <rect x={CX - 130} y={SY - 10} width={260} height={200} rx={24} fill={C.b3} stroke={C.white} strokeWidth={4} />
        <path d={`M${CX - 80},${SY - 10} V${SY - 80 - (1 - lk) * 50} a80,80 0 0 1 160,0 V${SY - 10 - (1 - lk) * 50}`} fill="none" stroke={C.white} strokeWidth={20} strokeLinecap="round" />
        <circle cx={CX} cy={SY + 80} r={18} fill={C.bg} />
        <Lbl x={CX} y={SY + 270} t="DECIDED IN ADVANCE" c={C.glow} o={lk} />
      </g>); },
  // L9 · same time, same place, same first step
  triad: ({k, d}) => { const items = [['07:00', 'SAME TIME'], ['GYM', 'SAME PLACE'], ['SHOES ON', 'SAME FIRST STEP']];
    return (
      <g>
        <line x1={CX - 260} y1={SY} x2={lerp(CX - 260, CX + 260, p(k, d * 0.2, d * 0.8, inOut))} y2={SY} stroke={C.glow} strokeWidth={4} />
        {items.map(([a, b], i) => { const s = antic(k, 0.05 + i * d * 0.22, 0.42, 0.12); const x = CX - 260 + i * 260; return <g key={a} transform={`translate(${x} ${SY + (1 - clamp(s)) * 120})`} opacity={clamp(s * 2)}><rect x={-110} y={-90} width={220} height={180} rx={20} fill={C.navy} stroke={C.white} strokeWidth={4} /><text x={0} y={2} fontFamily={SANS} fontSize={a.length > 5 ? 32 : 44} fontWeight={800} fill={C.white} textAnchor="middle">{a}</text><Chk x={0} y={52} s={0.55} c={C.glow} k={p(k, 0.4 + i * d * 0.22, 0.7 + i * d * 0.22)} /><Lbl x={0} y={140} t={b} c={C.line} s={15} /></g>; })}
      </g>); },
  rails: ({k}) => { const vy = SY - 260;
    return (
      <g>
        {[-1, 1].map((s) => <line key={s} x1={CX + s * 20} y1={vy} x2={CX + s * 400} y2={SY + 260} stroke={C.white} strokeWidth={5} />)}
        {range(12).map((i) => { const z = ((i + k * 2.2) % 12) / 12; const e = z * z; const y = lerp(vy, SY + 260, e), w = lerp(20, 400, e); return <line key={i} x1={CX - w * 1.15} y1={y} x2={CX + w * 1.15} y2={y} stroke={C.line} strokeWidth={1 + e * 7} opacity={0.2 + e * 0.8} />; })}
        <circle cx={CX} cy={vy + 20} r={60} fill="url(#eiHalo)" /><circle cx={CX} cy={vy + 20} r={10} fill={C.glow} />
        <Lbl x={CX} y={SY + 320} t="THE TRACK IS LAID" c={C.glow} s={22} />
      </g>); },
  // L10 · let the system make the next move obvious
  prune: ({k, d}) => { const r = p(k, 0.05, d * 0.7, lin); const pathOn = p(k, d * 0.55, d * 0.9, inOut);
    return (
      <g>
        <line x1={CX} y1={SY + 340} x2={CX} y2={SY + 260} stroke={C.white} strokeWidth={5} />
        {TREE.map((s, i) => { const gone = !s.main && hash(i * 5) * 0.9 < r; if (gone && r - hash(i * 5) * 0.9 > 0.15) return null; const o = gone ? 1 - (r - hash(i * 5) * 0.9) / 0.15 : 1; return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.main ? (pathOn > 0 ? C.glow : C.white) : C.line} strokeWidth={s.main ? 6 + pathOn * 4 : 5 - s.lv} opacity={o * (s.main ? 1 : 0.8)} />; })}
        {TREE.filter((s) => s.main).map((s, i) => <circle key={i} cx={s.x2} cy={s.y2} r={9} fill={C.glow} opacity={pathOn} />)}
        <Lbl x={CX} y={SY + 390} t="ONE OBVIOUS PATH" c={C.glow} o={pathOn} />
      </g>); },
  nextcard: ({k, d}) => { const L = ['WARM UP', 'SET ONE', 'SET TWO', 'SET THREE', 'STRETCH']; const st = p(k, 0, d * 0.95, lin) * 4; const cur = Math.floor(st), f = inOut(clamp((st - cur - 0.55) / 0.45));
    return (
      <g>
        {L.map((l, i) => { const rel = i - cur - f; if (rel < -1 || rel > 3) return null; const y = SY - 40 + rel * 120, s = 1 - Math.max(0, rel) * 0.12, o = rel < 0 ? 1 + rel : 1 - Math.max(0, rel) * 0.25; const done = i < cur || (i === cur && st - cur > 0.3);
          return <g key={l} transform={`translate(${CX} ${y}) scale(${s})`} opacity={o}><rect x={-300} y={-50} width={600} height={100} rx={20} fill={i === cur ? C.navy : C.deep} stroke={i === cur ? C.white : C.dim} strokeWidth={3} /><text x={-250} y={14} fontFamily={SANS} fontSize={38} fontWeight={800} fill={C.glow}>{i + 1}</text><text x={-200} y={13} fontFamily={SANS} fontSize={32} fontWeight={800} fill={C.white}>{l}</text><circle cx={240} cy={0} r={28} fill={done ? C.b3 : 'none'} stroke={C.line} strokeWidth={3} />{done && <Chk x={240} y={3} s={0.5} />}</g>; })}
        <Lbl x={CX} y={SY - 150} t="NEXT, NOT WHETHER" c={C.line} s={20} />
      </g>); },
  // L11 · no debate, just the next action
  path: ({k, d}) => { const dis = p(k, 0, d * 0.35, inOut), mv = p(k, d * 0.3, d * 0.9, inOut); const x = lerp(CX - 360, CX + 360, mv), y = lerp(SY + 200, SY - 220, mv);
    return (
      <g>
        {[CX - 280, CX - 120, CX + 40, CX + 200].map((wx, j) => range(10).map((q) => { const y0 = (j % 2 ? SY - 260 : SY - 160) + q * 42; const a = hash(j * 10 + q) * Math.PI * 2; return <rect key={`${j}${q}`} x={wx - 8 + Math.cos(a) * dis * 260} y={y0 + Math.sin(a) * dis * 200} width={16} height={36} rx={6} fill={C.line} opacity={1 - dis} />; }))}
        <line x1={CX - 360} y1={SY + 200} x2={x} y2={y} stroke={C.glow} strokeWidth={6} strokeLinecap="round" />
        {range(8).map((q) => <circle key={q} cx={lerp(CX - 360, CX + 360, Math.max(0, mv - q * 0.02))} cy={lerp(SY + 200, SY - 220, Math.max(0, mv - q * 0.02))} r={18 - q * 2} fill={C.glow} opacity={0.4 - q * 0.04} />)}
        <Dot x={x} y={y} r={18} fill c={C.white} glow />
        <Lbl x={CX - 360} y={SY + 250} t="START" c={C.grey} s={18} /><Lbl x={CX + 360} y={SY - 250} t="DONE" c={C.glow} s={18} />
      </g>); },
  streak: ({k, d}) => { const n = Math.floor(p(k, 0, d * 0.9, inOut) * 28);
    return (
      <g>
        {range(28).map((i) => { const c = i % 7, r = Math.floor(i / 7); const x = CX - 330 + c * 110, y = SY - 180 + r * 110; const on = i < n; return <g key={i}><circle cx={x} cy={y} r={40} fill={on ? C.b3 : C.navy} stroke={on ? C.white : C.dim} strokeWidth={3} />{on && <Chk x={x} y={y + 2} s={0.55} />}</g>; })}
        <Lbl x={CX} y={SY + 300} t={`${n} DAYS · 0 DEBATES`} c={C.glow} s={24} />
      </g>); },
  // L12 · stop deciding what you've already decided
  collapse: ({k, d}) => { const c = p(k, d * 0.15, d * 0.6, inOut), ck = p(k, d * 0.6, d * 0.85, inOut);
    return (
      <g>
        {range(36).map((i) => { const a = hash(i * 7) * Math.PI * 2, r = 160 + hash(i * 3) * 330; const x = lerp(CX + Math.cos(a) * r, CX, c), y = lerp(SY + Math.sin(a) * r * 0.7, SY, c); return i % 3 ? <Q key={i} x={x} y={y + 18} s={lerp(0.9, 0.1, c)} c={C.line} o={1 - c} /> : <g key={i} transform={`translate(${x} ${y}) scale(${lerp(0.35, 0.02, c)})`} opacity={1 - c}><Dialog q="Should I?" k={k} /></g>; })}
        <circle cx={CX} cy={SY} r={lerp(6, 110, ck)} fill={C.b3} stroke={C.white} strokeWidth={4} opacity={c > 0.9 ? 1 : 0} />
        <circle cx={CX} cy={SY} r={260} fill="url(#eiHalo)" opacity={ck} />
        <Chk x={CX} y={SY + 8} s={1.4} k={ck} />
      </g>); },
  zero: ({k, d}) => { const v = Math.round(lerp(212, 0, p(k, 0.05, d * 0.6, inOut))); const z = v === 0;
    return (
      <g>
        <text x={CX} y={SY + 90} fontFamily={SANS} fontSize={300} fontWeight={800} fill={z ? C.glow : C.white} textAnchor="middle">{v}</text>
        <Lbl x={CX} y={SY - 170} t="DECISIONS TO MAKE" c={C.line} s={26} />
        <rect x={CX - 300} y={SY + 170} width={600} height={6} rx={3} fill={C.dim} /><rect x={CX - 300} y={SY + 170} width={600 * (v / 212)} height={6} rx={3} fill={C.b3} />
        <Lbl x={CX} y={SY + 250} t="JUST THE NEXT ACTION" c={C.glow} o={z ? p(k, d * 0.65, d * 0.85) : 0} s={24} />
      </g>); },
};

/* where each demo's base sits below its centre (rests on the floor line) */
const FLOOR: Record<string, number> = {repeatq: 280, coin: 310, junction: 400, snooze: 210, calgrid: 310, stackq: 310, reopen: 280, sealbreak: 280, gates: 260, maze: 310,
  mirror: 270, scales: 290, bubbles: 300, gears: 300, tangle: 310, stamp: 330, lockin: 280, triad: 250, rails: 330, prune: 400, nextcard: 300,
  path: 260, streak: 310, collapse: 260, zero: 260};

const BAN = [['Work out today?', 'YES', 'LATER'], ['Start now?', 'NOW', 'IN 10'], ['Which task first?', 'THIS', 'THAT'], ['Skip just once?', 'NO', 'MAYBE'], ['Too tired today?', 'PUSH', 'REST'], ['Do it tomorrow?', 'NO', 'SURE'], ['Five more minutes?', 'UP', 'SNOOZE'], ['Reply to emails first?', 'NO', 'QUICKLY'], ['Is now a good time?', 'YES', 'LATER'], ['Plan or just start?', 'START', 'PLAN'], ['Gym or home?', 'GYM', 'HOME']] as const;

/* ===================================================================== board */
const STARS = range(220).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });
const CHAOS = [0.15, 0.3, 0.45, 0.55, 0.65, 0.85, 1, 0, 0, 0, 0, 0];

export const Negotiate: React.FC<{audio?: string}> = ({audio}) => {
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
  const act = (q: number) => (q <= 6 ? 0 : q <= 8 ? 1 : 2);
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
  const num = (q: number) => parseInt((lines[Math.max(0, q)].pill.match(/\d+/) || ['0'])[0], 10);
  const shownN = Math.round(lerp(li > 0 ? num(li - 1) : 0, num(li), p(t, L.s, L.s + 0.7, inOut)));
  const pillHi = li >= 7;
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
    const fo = FLOOR[dj.id] ?? 200;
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
          <linearGradient id="eiScan" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.glow} stopOpacity={0} /><stop offset={1} stopColor={C.glow} stopOpacity={0.35} /></linearGradient>
          <filter id="g2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={6} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="g2S" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={9} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.55 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          {frag > 0.03 && <filter id="eiDisp" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.003 0.09" numOctaves={2} seed={seed} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={frag * 110} xChannelSelector="R" yChannelSelector="G" /></filter>}
          {pull > 0.01 && <filter id="eiPull" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={pull * 16} /></filter>}
          <radialGradient id="eiVig" cx="50%" cy="50%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <radialGradient id="eiTunnelVig" cx="50%" cy="58%" r="60%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.55} /></radialGradient>
          {range(BANDS).map((b) => <clipPath key={b} id={`eiBand${b}`}><rect x={-200} y={(b * H) / BANDS} width={W + 400} height={H / BANDS + 1} /></clipPath>)}
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#eiNeb)" />
        {/* focus act: a quiet aligned dot grid behind everything */}
        {focusOn > 0 && <g opacity={0.22 * focusOn}>{range(14 * 24).map((i) => { const x = 40 + (i % 14) * 77, y = 60 + Math.floor(i / 14) * 80; return <circle key={i} cx={x} cy={y} r={1.6} fill={C.glow} />; })}</g>}
        {/* chaos act: drifting fragments multiply as focus drains */}
        {ai < 2 && range(Math.round(60 * chaos)).map((i) => { const x = ((hash(i * 3.1) * W + t * (20 + hash(i) * 60) * (i % 2 ? 1 : -1)) % W + W) % W, y = ((hash(i * 5.7) * H + t * 30 * hash(i * 2)) % H); const sz = 3 + hash(i * 9) * 9; return <rect key={`fr${i}`} x={x} y={y} width={sz} height={sz * (0.3 + hash(i * 4))} fill={i % 4 ? '#D9E3F2' : C.b3} opacity={0.12 + 0.18 * hash(i * 6)} transform={`rotate(${hash(i) * 90 + t * 40} ${x} ${y})`} />; })}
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
          <rect x={-210} y={-30} width={420} height={60} rx={30} fill={pillHi ? C.b3 : C.card} />
          {!pillHi && <rect x={-196} y={20} width={392 * clamp(shownN / 212)} height={5} rx={2.5} fill={C.b3} />}
          <text x={0} y={10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={pillHi ? '#fff' : C.bg} textAnchor="middle" letterSpacing={4}>{`DECISIONS: ${shownN}`}</text>
        </g>

        {/* stage: displaced + sliced into offset strips while an interruption hits */}
        <g filter={pull > 0.01 ? 'url(#eiPull)' : undefined}>
          {frag > 0.03
            ? <g filter="url(#eiDisp)">{range(BANDS).map((b) => <g key={b} clipPath={`url(#eiBand${b})`} transform={`translate(${(hash(b * 13 + seed) - 0.5) * 120 * frag} 0)`}>{stage}</g>)}</g>
            : stage}
        </g>

        {/* system act: a guided rail with light travelling smoothly along the floor line */}
        {focusOn > 0 && brand < 1 && <g opacity={focusOn * (1 - brand)}>{range(3).map((q) => { const ph = ((t * 0.45 + q / 3) % 1); const x = 60 + ph * (W - 120); return <g key={q}><line x1={Math.max(60, x - 220)} y1={FY} x2={x} y2={FY} stroke={C.glow} strokeWidth={4} strokeLinecap="round" opacity={0.85} /><circle cx={x} cy={FY} r={7} fill="#fff" /><circle cx={x} cy={FY} r={26} fill="url(#eiHalo)" /></g>; })}{range(9).map((q) => { const x = 120 + q * 105 + ((t * 40) % 105); return <path key={`c${q}`} d={`M${x},${FY + 22} l12,10 l-12,10`} fill="none" stroke={C.line} strokeWidth={2.5} opacity={0.45} />; })}</g>}

        {/* interruptions: notification cards that break into the composition */}
        {INTR.map((ti, i) => { const x = t - ti; if (x < -0.1 || x > 0.62 || ai === 2) return null; const fromL = i % 2 === 0, band = Math.floor(hash(i * 7) * 3); const y = [790, 1680, 880][band]; const xf = CX + (hash(i * 3) - 0.5) * 200; const inn = p(x, -0.1, 0.04, (q) => q * q * q); const out = p(x, 0.42, 0.62, (q) => q * q); const bx = lerp(fromL ? -400 : W + 400, xf, inn) + (fromL ? -1 : 1) * out * -60; const by = y - out * 90; const blur = (1 - inn) * 40; const bn = BAN[i % BAN.length];
          return <g key={`in${i}`} opacity={1 - out}>
            {blur > 0.5 && <filter id={`eiNB${i}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter>}
            <g filter={blur > 0.5 ? `url(#eiNB${i})` : undefined}>
              <g transform={`translate(${bx - 10} ${by}) rotate(${(hash(i) - 0.5) * 6})`} opacity={0.5}><rect x={-280} y={-62} width={560} height={124} rx={22} fill={C.b3} /></g>
              <g transform={`translate(${bx + 10} ${by}) rotate(${(hash(i) - 0.5) * 6})`} opacity={0.4}><rect x={-280} y={-62} width={560} height={124} rx={22} fill={C.cyan} /></g>
              <g transform={`translate(${bx} ${by}) rotate(${(hash(i) - 0.5) * 6})`}><Dialog w={560} q={bn[0]} a={bn[1]} b={bn[2]} k={t * 0.8 + i} /></g>
            </g>
          </g>; })}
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
