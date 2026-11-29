import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * THE APPROVAL TRAP v3 — rebuilt around the client's reference ("cheap vs expensive animation"):
 *  - a fixed editorial board: bold caps headline with ONE italic serif accent word, a status pill under it
 *    ("SELF-TRUST: LOW" → "HIGH", like the reference's "LOOKS: CHEAP" → "ALIVE"), and a demo stage below;
 *  - a NEW visual demo every ~1.5 s so something fresh is always arriving;
 *  - motion rules from the reference on every element: ease everything (start fast, finish slow),
 *    anticipate (pull back first), overshoot, then settle; tiny caps labels annotate the action.
 * Guide identity (Confidence Accelerator): deep navy, electric/chart blues, pale-blue cards, numbered badges,
 * glowing circuit nodes; brand stars at the edges. No human figures.
 */
const TLD = TL as any;
export const AP3_SECONDS: number = TLD.duration;
const W = 1080, H = 1920, CX = 540, SY = 1150; // demo stage centre
const SANS = '"Plus Jakarta Sans", "Outfit", Helvetica, Arial, sans-serif';
const SERIF = '"BodoniIt", "Prata", Georgia, serif';
const C = {bg: '#020817', navy: '#091C53', deep: '#03274A', b2: '#064B8C', b3: '#086FCF', b4: '#3D92E0', glow: '#8CC4FF', card: '#CEE6FD', line: '#84C1FA', grey: '#5C6B8A', dim: '#24355C', white: '#FFFFFF'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1); // start fast, finish slow
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.56, 0.64, 1); // overshoot then land
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** anticipate → overshoot → settle: pulls back by `pb` first, overshoots, lands at 1 */
const antic = (t: number, a: number, d = 0.55, pb = 0.12) => { const x = clamp((t - a) / d); if (x <= 0) return 0; if (x < 0.25) return -pb * Math.sin((x / 0.25) * Math.PI / 2); return lerp(-pb, 1, back((x - 0.25) / 0.75)); };

type DP = {k: number; d: number}; // local seconds, demo length

const Lbl: React.FC<{x: number; y: number; t: string; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; s?: number}> = ({x, y, t, c = C.line, a = 'middle', o = 1, s = 22}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={800} fill={c} textAnchor={a} letterSpacing={s * 0.18} opacity={o}>{t}</text>
);
const Dot: React.FC<{x: number; y: number; r?: number; fill?: boolean; c?: string; o?: number; glow?: boolean}> = ({x, y, r = 34, fill, c = C.white, o = 1, glow}) => (
  <g opacity={o}>{glow && <circle cx={x} cy={y} r={r * 2.4} fill="url(#a3Halo)" />}<circle cx={x} cy={y} r={r} fill={fill ? c : 'none'} stroke={c} strokeWidth={5} /></g>
);
const Card: React.FC<{x: number; y: number; w: number; h: number; dark?: boolean; o?: number; children?: React.ReactNode}> = ({x, y, w, h, dark, o = 1, children}) => (
  <g opacity={o}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill={dark ? C.navy : C.card} stroke={C.line} strokeWidth={3} />{children}</g>
);
const Thumb: React.FC<{x: number; y: number; s?: number; c?: string; down?: boolean}> = ({x, y, s = 1, c = C.white, down}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${down ? 180 : 0})`}><path d="M-14,2 H-6 V18 H-14 Z M-6,4 L2,-12 Q8,-14 7,-6 L5,2 H15 Q19,3 18,8 L15,16 Q14,18 10,18 H-6" fill="none" stroke={c} strokeWidth={3.2} strokeLinejoin="round" strokeLinecap="round" /></g>
);
const Eye: React.FC<{x: number; y: number; s?: number; c?: string; o?: number}> = ({x, y, s = 1, c = C.white, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-22,0 Q0,-17 22,0 Q0,17 -22,0 Z" fill="none" stroke={c} strokeWidth={3.2} /><circle r={6} fill={c} /></g>
);
const Meter: React.FC<{v: number; label: string; y?: number; c?: string}> = ({v, label, y = SY + 230, c = C.b3}) => (
  <g>
    <rect x={CX - 330} y={y - 26} width={660} height={52} rx={26} fill="#04102E" stroke={C.line} strokeWidth={3} />
    <rect x={CX - 324} y={y - 20} width={648 * clamp(v)} height={40} rx={20} fill={c} />
    <Lbl x={CX} y={y + 80} t={`${label}  ${Math.round(v * 100)}%`} c={C.card} s={24} />
  </g>
);

/* ===================================================================== demos (stage centred at CX, SY) */
const D: Record<string, React.FC<DP>> = {
  // L1
  crowd: ({k}) => (
    <g>
      <Dot x={CX} y={SY} r={50} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 112} t="YOU" />
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, s = antic(k, 0.1 + i * 0.09, 0.45, 0.2); return <g key={i} transform={`translate(${CX + Math.cos(a) * 250} ${SY + Math.sin(a) * 250}) scale(${Math.max(0, s)})`}><circle r={44} fill="#04102E" stroke={C.line} strokeWidth={3} /><Thumb x={0} y={-2} s={1.25} /></g>; })}
    </g>
  ),
  needed: ({k, d}) => { const n = [1, 3, 8, 24, 99][Math.min(4, Math.floor(p(k, 0.1, d - 0.2, (x) => x) * 5))]; return (
    <g>
      <Lbl x={CX} y={SY - 150} t="APPROVALS NEEDED" />
      <text x={CX} y={SY + 60} fontFamily={SANS} fontSize={220} fontWeight={800} fill={C.white} textAnchor="middle" transform={`translate(0 ${-antic(k % 0.4 + 0.0, 0, 0.3, 0.05) * 0})`}>{n}</text>
      <Lbl x={CX} y={SY + 150} t="BEFORE YOU ACT" c={C.grey} />
    </g>); },
  // L2
  checkbox: ({k, d}) => { const ph = Math.floor((k / d) * 4); const on = ph % 2 === 0 && ph < 3; return (
    <g>
      <rect x={CX - 110} y={SY - 110} width={220} height={220} rx={30} fill="#04102E" stroke={C.white} strokeWidth={6} />
      {on ? <path d={`M${CX - 60},${SY} l45,45 l80,-90`} fill="none" stroke={C.glow} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /> : <text x={CX} y={SY + 50} fontFamily={SANS} fontSize={150} fontWeight={800} fill={C.grey} textAnchor="middle">?</text>}
      <Lbl x={CX} y={SY + 190} t={on ? 'DECIDED' : 'UNDECIDED'} c={on ? C.glow : C.grey} />
    </g>); },
  swing: ({k}) => { const x = Math.sin(k * 5.2) * 300 * (0.6 + 0.4 * Math.cos(k * 2)); return (
    <g>
      <line x1={CX - 340} y1={SY} x2={CX + 340} y2={SY} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
      <Lbl x={CX - 340} y={SY - 50} t="NO" c={C.grey} a="start" /><Lbl x={CX + 340} y={SY - 50} t="YES" c={C.grey} a="end" />
      <Dot x={CX + x} y={SY} r={36} fill c={C.white} glow />
      <Lbl x={CX} y={SY + 110} t="NEVER LANDS" />
    </g>); },
  // L3
  square: ({k}) => { const m = p(k, 0.35, 0.95, back); return (
    <g>
      {[-2, -1, 1, 2].map((i) => <rect key={i} x={CX + i * 190 - 60} y={SY - 60} width={120} height={120} rx={10} fill="none" stroke={C.grey} strokeWidth={5} />)}
      <rect x={CX - 60} y={SY - 60} width={120} height={120} rx={lerp(60, 10, clamp(m))} fill={lerp(0, 1, m) > 0.5 ? 'none' : C.b4} stroke={lerp(0, 1, m) > 0.5 ? C.grey : C.white} strokeWidth={5} transform={`rotate(${(1 - clamp(m)) * 0} ${CX} ${SY})`} />
      <Lbl x={CX} y={SY + 140} t={m > 0.5 ? 'BLENDED IN' : 'YOU'} c={m > 0.5 ? C.grey : C.glow} />
    </g>); },
  grey: ({k}) => { const g = p(k, 0.3, 0.9); return (
    <g>
      {range(9).map((i) => { const x = CX + ((i % 3) - 1) * 170, y = SY + (Math.floor(i / 3) - 1) * 150, me = i === 4; return <Dot key={i} x={x} y={y} r={46} fill c={me ? (g > 0.5 ? C.grey : C.b4) : C.grey} glow={me && g < 0.5} />; })}
      <Lbl x={CX} y={SY + 260} t="SAME AS EVERYONE" c={C.grey} o={p(k, 0.7, 1)} />
    </g>); },
  // L4
  chat: ({k}) => (
    <g>
      <g opacity={p(k, 0, 0.3)} transform={`translate(${lerp(80, 0, p(k, 0, 0.45))} 0)`}><rect x={CX - 40} y={SY - 170} width={400} height={96} rx={48} fill={C.b3} /><text x={CX + 160} y={SY - 108} fontFamily={SANS} fontSize={32} fontWeight={800} fill={C.white} textAnchor="middle">Is this okay?</text></g>
      <Lbl x={CX + 330} y={SY - 40} t="SEEN" c={C.grey} a="end" o={p(k, 0.5, 0.7)} />
      <g opacity={p(k, 0.6, 0.8)}><rect x={CX - 360} y={SY + 10} width={190} height={90} rx={45} fill={C.card} />{range(3).map((j) => <circle key={j} cx={CX - 310 + j * 45} cy={SY + 55} r={11} fill={C.navy} opacity={0.3 + 0.7 * Math.abs(Math.sin(k * 6 - j * 0.6))} />)}</g>
      <Lbl x={CX} y={SY + 220} t={`WAITING  ${(k * 7).toFixed(0)} MIN`} />
    </g>
  ),
  ready: ({k}) => { const v = Math.min(0.99, p(k, 0, 0.7) * 0.99); return (
    <g>
      <Meter v={v} label="READY" y={SY - 60} c={C.b3} />
      <rect x={CX - 170} y={SY + 120} width={340} height={100} rx={22} fill={C.dim} opacity={0.6 + 0.2 * Math.sin(k * 6)} />
      <text x={CX} y={SY + 183} fontFamily={SANS} fontSize={36} fontWeight={800} fill={C.grey} textAnchor="middle" letterSpacing={6}>START</text>
      <Lbl x={CX} y={SY + 280} t="WAITING FOR A YES" c={C.grey} />
    </g>); },
  capable: ({k}) => (
    <g>
      {['SKILLS', 'TIME', 'ABILITY'].map((l, i) => { const s = antic(k, 0.05 + i * 0.22, 0.4, 0.15); return <g key={l} opacity={clamp(s * 2)}><rect x={CX - 260} y={SY - 170 + i * 120} width={70} height={70} rx={14} fill="#04102E" stroke={C.line} strokeWidth={4} /><path d={`M${CX - 245},${SY - 135 + i * 120} l14,14 l26,-28`} fill="none" stroke={C.glow} strokeWidth={8} strokeLinecap="round" transform={`scale(1)`} opacity={clamp(s)} /><Lbl x={CX - 160} y={SY - 125 + i * 120} t={l} c={C.white} a="start" s={34} /></g>; })}
      <Lbl x={CX} y={SY + 230} t="YOU ALREADY CAN" c={C.glow} o={p(k, 0.8, 1.0)} />
    </g>
  ),
  // L5
  strings: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.8, (x) => x) * 6); const lift = n * 12; return (
    <g>
      {range(n).map((i) => <line key={i} x1={CX - 250 + i * 100} y1={SY - 380} x2={CX + (i - 2.5) * 14} y2={SY - lift - 50} stroke={C.line} strokeWidth={3} opacity={0.8} />)}
      <line x1={CX - 330} y1={SY - 380} x2={CX + 330} y2={SY - 380} stroke={C.grey} strokeWidth={6} />
      <Dot x={CX} y={SY - lift} r={50} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 140} t={`STRINGS ATTACHED  ${n}`} />
    </g>); },
  opinions: ({k, d}) => { const n = Math.round(lerp(3, 27, p(k, 0, d - 0.2, (x) => x))); return (
    <g>
      {range(Math.min(18, n)).map((i) => <Eye key={i} x={CX - 340 + (i % 6) * 136} y={SY - 150 + Math.floor(i / 6) * 120} s={1.3} c={C.line} o={0.9} />)}
      <Lbl x={CX} y={SY + 260} t={`OPINIONS CHECKED  ${n}`} />
    </g>); },
  // L6
  drain: ({k, d}) => <g><Dot x={CX} y={SY - 90} r={lerp(70, 30, p(k, 0, d))} fill c={C.b4} o={lerp(1, 0.4, p(k, 0, d))} glow /><Meter v={lerp(1, 0.12, p(k, 0.05, d - 0.1, inOut))} label="SELF-TRUST" y={SY + 130} /></g>,
  shrink: ({k}) => (
    <g>
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2; return <g key={i}><line x1={CX + Math.cos(a) * 320} y1={SY + Math.sin(a) * 320} x2={CX + Math.cos(a) * 60} y2={SY + Math.sin(a) * 60} stroke={C.line} strokeWidth={3} opacity={0.6} /><circle cx={CX + Math.cos(a) * 320} cy={SY + Math.sin(a) * 320} r={22} fill={C.line} /></g>; })}
      <Dot x={CX} y={SY} r={lerp(48, 18, p(k, 0, 0.8))} fill c={C.grey} />
      <Lbl x={CX} y={SY + 410} t="CONTROLLED FROM OUTSIDE" c={C.grey} />
    </g>
  ),
  // interrupt
  snap: ({k}) => { const r = p(k, 0, 0.5) * 900; return <g><circle cx={CX} cy={SY} r={r} fill="none" stroke={C.glow} strokeWidth={8 * (1 - p(k, 0, 0.5))} opacity={1 - p(k, 0, 0.5)} /><Dot x={CX} y={SY} r={20} fill c={C.white} glow /></g>; },
  // L7
  audience: ({k, d}) => { const off = Math.floor(p(k, 0.1, d * 0.85, (x) => x) * 12); return (
    <g>
      {range(12).map((i) => <Eye key={i} x={CX - 330 + (i % 4) * 220} y={SY - 200 + Math.floor(i / 4) * 150} s={1.6} c={i < off ? C.dim : C.white} o={i < off ? 0.35 : 1} />)}
      <Lbl x={CX} y={SY + 300} t={`AUDIENCE  ${12 - off}`} />
    </g>); },
  alone: ({k}) => (
    <g>
      <polygon points={`${CX - 50},${SY - 520} ${CX + 50},${SY - 520} ${CX + 260},${SY + 60} ${CX - 260},${SY + 60}`} fill="url(#a3Cone)" opacity={p(k, 0, 0.4)} />
      <Dot x={CX} y={SY} r={lerp(30, 56, p(k, 0, 0.6, back))} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 140} t="JUST YOU" c={C.glow} o={p(k, 0.3, 0.6)} />
    </g>
  ),
  // L8: the reference's principles, applied
  land: ({k}) => { const a = antic(k, 0.15, 0.9, 0.14); return (
    <g>
      <line x1={CX - 340} y1={SY} x2={CX + 340} y2={SY} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
      <line x1={CX + 300} y1={SY - 70} x2={CX + 300} y2={SY + 70} stroke={C.line} strokeWidth={3} strokeDasharray="8 8" />
      <rect x={lerp(CX - 300, CX + 300, a) - 40} y={SY - 40} width={80} height={80} rx={16} fill={C.white} />
      <Lbl x={CX - 300} y={SY - 70} t="← PULL BACK" c={C.grey} a="start" o={p(k, 0.1, 0.3) * (1 - p(k, 0.5, 0.7))} />
      <Lbl x={CX + 300} y={SY - 90} t="DECIDED" c={C.glow} a="end" o={p(k, 0.9, 1.1)} />
      <Lbl x={CX + 300} y={SY + 110} t="LAND" a="middle" o={p(k, 1.0, 1.2)} />
    </g>); },
  stamp: ({k}) => { const s = 1 + (1 - p(k, 0.1, 0.5, back)) * 0.6; return (
    <g>
      <Card x={CX} y={SY - 40} w={560} h={300} />
      <Lbl x={CX - 230} y={SY - 130} t="MY DECISION" c={C.navy} a="start" />
      <g transform={`translate(${CX} ${SY + 20}) scale(${s}) rotate(-8)`} opacity={p(k, 0.1, 0.25)}><rect x={-190} y={-60} width={380} height={120} rx={12} fill="none" stroke={C.b3} strokeWidth={8} /><text x={0} y={22} fontFamily={SANS} fontSize={64} fontWeight={800} fill={C.b3} textAnchor="middle" letterSpacing={8}>FINAL</text></g>
      <Lbl x={CX} y={SY + 200} t="NO VOTE NEEDED" o={p(k, 0.5, 0.8)} />
    </g>); },
  // L9
  values: ({k}) => (
    <g>
      {['HONESTY', 'COURAGE', 'GROWTH'].map((l, i) => { const a = antic(k, 0.05 + i * 0.18, 0.5, 0.15); return <g key={l} transform={`translate(0 ${(1 - a) * -260})`} opacity={clamp(a * 3)}><rect x={CX - 330 + i * 230 - 95} y={SY - 160} width={190} height={300} rx={18} fill={[C.deep, C.b2, C.b3][i]} stroke={C.line} strokeWidth={3} /><g><rect x={CX - 330 + i * 230 - 28} y={SY - 140} width={56} height={56} rx={12} fill={C.card} /><text x={CX - 330 + i * 230} y={SY - 100} fontFamily={SANS} fontSize={32} fontWeight={800} fill={C.navy} textAnchor="middle">{i + 1}</text></g><Lbl x={CX - 330 + i * 230} y={SY + 190} t={l} c={C.card} s={22} /></g>; })}
    </g>
  ),
  wind: ({k}) => { const wob = Math.sin(k * 9) * 10 * (1 - p(k, 0.3, 1.2)); return (
    <g>
      {range(6).map((i) => { const ph = (k * 1.4 + i / 6) % 1; return <line key={i} x1={CX - 460 + ph * 300} y1={SY - 120 + i * 50} x2={CX - 380 + ph * 300} y2={SY - 120 + i * 50} stroke={C.grey} strokeWidth={5} strokeLinecap="round" opacity={Math.sin(ph * Math.PI)} />; })}
      <line x1={CX - 200} y1={SY + 120} x2={CX + 300} y2={SY + 120} stroke={C.white} strokeWidth={6} />
      <line x1={CX + 50} y1={SY + 120} x2={CX + 50 + wob * 0.3} y2={SY + 40} stroke={C.white} strokeWidth={6} />
      <Dot x={CX + 50 + wob} y={SY} r={50} fill c={C.b4} glow />
      <Lbl x={CX - 330} y={SY - 170} t="OPINIONS →" c={C.grey} a="start" />
      <Lbl x={CX + 50} y={SY + 200} t="ANCHORED" c={C.glow} o={p(k, 0.6, 0.9)} />
    </g>); },
  // L10
  stack: ({k, d}) => { const n = Math.floor(p(k, 0.05, d * 0.9, (x) => x) * 7); return (
    <g>
      <line x1={CX - 300} y1={SY + 230} x2={CX + 300} y2={SY + 230} stroke={C.white} strokeWidth={5} />
      {range(n + 1).map((i) => { const a = i === n ? antic(k - (0.05 + (i / 7) * d * 0.9 * 0.9), 0, 0.3, 0.1) : 1; return i < 7 ? <g key={i} transform={`translate(0 ${(1 - clamp(a)) * -200})`}><rect x={CX - 150} y={SY + 160 - i * 76} width={300} height={66} rx={12} fill={C.card} stroke={C.line} strokeWidth={2} /><Lbl x={CX} y={SY + 202 - i * 76} t="ACTION" c={C.navy} s={22} /></g> : null; })}
      <Lbl x={CX + 330} y={SY + 200} t={`× ${n}`} c={C.glow} a="start" s={40} />
    </g>); },
  refill: ({k, d}) => <g><Dot x={CX} y={SY - 90} r={lerp(30, 70, p(k, 0, d, back))} fill c={C.b4} glow /><Meter v={lerp(0.12, 1, p(k, 0.05, d - 0.15, inOut))} label="SELF-TRUST" y={SY + 130} c={C.glow} /></g>,
  // L11
  permission: ({k, d}) => { const x = p(k, d * 0.2, d * 0.45); const fly = p(k, d * 0.62, d * 0.92, inOut); return (
    <g>
      <g transform={`translate(${fly * 900} ${-fly * 80}) rotate(${fly * 20} ${CX} ${SY})`} opacity={1 - fly}>
        <Card x={CX} y={SY - 30} w={560} h={220} dark><text x={CX} y={SY - 10} fontFamily={SANS} fontSize={60} fontWeight={800} fill={C.card} textAnchor="middle" letterSpacing={4}>PERMISSION?</text></Card>
        <line x1={CX - 260} y1={SY - 30} x2={lerp(CX - 260, CX + 260, x)} y2={SY - 30} stroke={C.glow} strokeWidth={10} strokeLinecap="round" />
      </g>
      <Lbl x={CX} y={SY + 200} t="NOT REQUIRED" c={C.glow} o={p(k, d * 0.45, d * 0.6)} />
    </g>); },
  unsquare: ({k}) => { const m = p(k, 0.15, 0.85, back); return (
    <g>
      {[-2, -1, 1, 2].map((i) => <rect key={i} x={CX + i * 190 - 60} y={SY - 60} width={120} height={120} rx={10} fill="none" stroke={C.grey} strokeWidth={5} />)}
      <rect x={CX - 60 - m * 10} y={SY - 60 - m * 10} width={120 + m * 20} height={120 + m * 20} rx={lerp(10, 70, clamp(m))} fill={m > 0.4 ? C.b4 : 'none'} stroke={C.white} strokeWidth={5} />
      {m > 0.4 && <circle cx={CX} cy={SY} r={170} fill="url(#a3Halo)" opacity={m} />}
      <Lbl x={CX} y={SY + 150} t="YOURSELF" c={C.glow} o={p(k, 0.6, 0.9)} />
    </g>); },
  // L12
  compass: ({k}) => { const a = lerp(130, 0, antic(k, 0.1, 1.0, 0.18)); return (
    <g>
      <circle cx={CX} cy={SY} r={230} fill="#030C24" stroke={C.b4} strokeWidth={5} />
      {range(36).map((i) => { const an = (i / 36) * Math.PI * 2; return <line key={i} x1={CX + Math.cos(an) * 220} y1={SY + Math.sin(an) * 220} x2={CX + Math.cos(an) * (i % 9 === 0 ? 190 : 205)} y2={SY + Math.sin(an) * (i % 9 === 0 ? 190 : 205)} stroke={C.line} strokeWidth={3} />; })}
      <text x={CX} y={SY - 140} fontFamily={SANS} fontSize={34} fontWeight={800} fill={C.white} textAnchor="middle">N</text>
      <g transform={`rotate(${a} ${CX} ${SY})`}><polygon points={`${CX},${SY - 180} ${CX + 20},${SY} ${CX},${SY + 30} ${CX - 20},${SY}`} fill={C.white} /><polygon points={`${CX},${SY + 160} ${CX + 15},${SY} ${CX - 15},${SY}`} fill={C.b2} /></g>
      <circle cx={CX} cy={SY} r={12} fill={C.navy} stroke={C.white} strokeWidth={3} />
      <Lbl x={CX} y={SY + 310} t="YOUR JUDGEMENT" c={C.glow} o={p(k, 0.9, 1.2)} />
    </g>); },
  steady: ({k}) => (
    <g>
      {range(8).map((i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, s = antic(k, i * 0.08, 0.4, 0.2); const bounce = Math.sin(k * 6 + i) * 8; return <g key={i} transform={`translate(${CX + Math.cos(a) * (300 + bounce)} ${SY + Math.sin(a) * (300 + bounce)}) scale(${Math.max(0, s) * 0.9})`}><circle r={40} fill="#04102E" stroke={C.dim} strokeWidth={3} /><Thumb x={0} y={-2} s={1.1} c={C.grey} down={i % 3 === 0} /></g>; })}
      <circle cx={CX} cy={SY} r={175} fill="none" stroke={C.glow} strokeWidth={6} opacity={0.8} />
      <Dot x={CX} y={SY} r={60} fill c={C.b4} glow />
      <Lbl x={CX} y={SY + 450} t="STEADY" c={C.glow} o={p(k, 0.4, 0.8)} />
    </g>
  ),
};

/* ===================================================================== board */
const STARS = range(110).map((i) => { const x = hash(i * 1.7) * W, y = hash(i * 3.3) * H; const edge = Math.abs(x - CX) / CX; return {x: edge < 0.55 ? (x < CX ? x * 0.3 : W - (W - x) * 0.3) : x, y, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.9}; });

export const Approval3: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const lines = TLD.lines as {s: number; e: number; head: string; pill: string; demos: string[]}[];
  const demos = TLD.demos as {s: number; d: number; id: string}[];
  // current line + demo
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  let di = 0; while (di < demos.length - 1 && demos[di + 1].s <= t) di++;
  const L = lines[li], dm = demos[di];
  const Demo = D[dm.id];
  const k = t - dm.s;
  // demo transitions: exit with anticipation (swell then drop), enter with overshoot
  const exitK = clamp((t - (dm.s + dm.d - 0.18)) / 0.18);
  const enterS = antic(t, dm.s, 0.42, 0.06);
  const sc = 1.2 * (exitK > 0 ? 1 + 0.05 * Math.sin(exitK * Math.PI / 2) - exitK * 0.25 : 0.88 + 0.12 * enterS);
  const op = exitK > 0 ? 1 - exitK : clamp(enterS * 2.2);
  // headline: two parts; *word* in italic serif
  const hk = antic(t, L.s - 0.08, 0.38, 0.05);
  const hout = clamp((t - (L.e - 0.1)) / 0.12);
  const parts = L.head.split('|');
  const fs = Math.min(92, 960 / (Math.max(...parts.map((x) => x.replace(/\*/g, '').length)) * 0.66));
  const pillLow = L.pill.includes('LOW');
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <style>{`@font-face{font-family:"BodoniIt";font-style:italic;src:url(${staticFile('fonts-editorial/bodoni-moda-latin-500-italic.woff2')}) format("woff2");}`}</style>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="a3Halo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <radialGradient id="a3Neb" cx="50%" cy="58%" r="60%"><stop offset={0} stopColor={C.navy} stopOpacity={0.85} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
          <linearGradient id="a3Cone" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#fff" stopOpacity={0.22} /><stop offset={1} stopColor="#fff" stopOpacity={0.02} /></linearGradient>
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <rect width={W} height={H} fill="url(#a3Neb)" />
        {STARS.map((s, i) => { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.9 + (i % 5) * 0.3) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 4 ? C.white : C.glow} opacity={tw * 0.5} />; })}

        {/* headline */}
        <g opacity={clamp(hk * 2) * (1 - hout)} transform={`translate(0 ${(1 - clamp(hk)) * 24})`}>
          {parts.map((ln, j) => {
            const segs = ln.split('*');
            return (
              <text key={j} x={CX} y={430 + j * fs * 1.12} fontFamily={SANS} fontSize={fs} fontWeight={800} fill={C.white} textAnchor="middle" letterSpacing={0.5}>
                {segs.map((sg, si) => si % 2 ? <tspan key={si} fontFamily={SERIF} fontStyle="italic" fontWeight={500} fill={C.glow} fontSize={fs * 1.08}>{sg}</tspan> : <tspan key={si}>{sg}</tspan>)}
              </text>
            );
          })}
        </g>
        {/* status pill */}
        <g transform={`translate(${CX} ${430 + parts.length * fs * 1.12 + 40})`}>
          <rect x={-200} y={-34} width={400} height={68} rx={34} fill={pillLow ? 'none' : C.card} stroke={pillLow ? C.line : C.card} strokeWidth={3} />
          <text x={0} y={11} fontFamily={SANS} fontSize={28} fontWeight={800} fill={pillLow ? C.line : C.navy} textAnchor="middle" letterSpacing={4}>{L.pill}</text>
        </g>
        {/* demo */}
        {Demo && <g opacity={op} transform={`translate(${CX} ${SY}) scale(${sc}) translate(${-CX} ${-SY})`}><Demo k={k} d={dm.d} /></g>}
        <rect width={W} height={H} fill="#000" opacity={1 - clamp(t / 0.25) * clamp((AP3_SECONDS - t) / 0.6)} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
