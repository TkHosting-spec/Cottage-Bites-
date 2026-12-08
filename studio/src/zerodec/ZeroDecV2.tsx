import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';

/**
 * THE FREEDOM OF HAVING NOTHING TO FIGURE OUT, v2 (client: every video must look different, no shared HUD/opening).
 * Own format for this video only:
 *  - THE MAP OF YOUR DAY: a top-down map (topographic contour lines, dot grid). One road runs from your bed at sunrise
 *    down to what you build. The camera travels DOWN the road (vertical travel, gentle banking), never stops.
 *  - While every little thing is a decision the road wiggles, forks, loops and knots; from "Now imagine the big stuff is
 *    already decided" it pulls straight and its edges light Electric Blue.
 *  - Headline: Prata serif, sentence case, centred between two hairlines; letter-spacing settles as it appears.
 *  - The end: the road arrives at a giant four-point star plaza; a map pin drops and becomes the crown.
 * Voice and score unchanged (public/zerodec/final.wav); beats keep the timeline's cut times.
 * House palette only, no figures (the orb is "you").
 */
const TLD = TL as any;
export const ZERODEC2_SECONDS: number = TLD.duration;
const BRAND: number = TLD.brand;
const SPLIT: number = TLD.split;
const W = 1080, H = 1920, CX = 540, CY = 780;
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
const SERIF = '"Prata", Georgia, serif';
const SMALL = '"Barlow", "Outfit", sans-serif';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const HEADS: Record<number, string> = {
  0: 'Nothing to|figure out.',
  1: 'Twenty minutes in bed.|Nothing decided.',
  2: 'Gym or study?|Work or scroll?',
  3: 'Lunch. A takeaway.|A quick purchase.',
  4: 'Small choices.|Together, they drain you.',
  5: 'The big stuff,|already decided.',
  6: 'A time slot. Three rules.|A routine.',
  7: 'A good system|gives you room.',
  8: 'A skill. A business.|Savings that grow.',
  9: 'Less on the ordinary.|More for the extraordinary.',
};
const ALT = 'Build something|extraordinary.';

type SP = {k: number; d: number};
const S = {stroke: '#fff', strokeWidth: 5, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/* ================================================================ map pieces (top-down, local coords around the station) */
const Orb: React.FC<{x: number; y: number; r?: number; dim?: number}> = ({x, y, r = 30, dim = 0}) => (
  <g>
    <circle cx={x} cy={y} r={r * 3} fill="url(#zHalo)" opacity={1 - dim * 0.85} />
    <circle cx={x} cy={y} r={r} fill={dim > 0.5 ? C.dim : C.b3} stroke="#fff" strokeWidth={4} />
    <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.28} fill="#fff" opacity={0.5} />
  </g>
);
const Road: React.FC<{d: string; w?: number; lit?: boolean; draw?: number; len?: number; o?: number}> = ({d, w = 110, lit, draw = 1, len = 3000, o = 1}) => (
  <g opacity={o}>
    <path d={d} stroke={lit ? C.b3 : C.grey} strokeWidth={w + 10} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * draw} ${len}`} />
    <path d={d} stroke={C.deep} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${len * draw} ${len}`} />
    <path d={d} stroke="#fff" strokeWidth={3} fill="none" strokeDasharray="22 22" opacity={0.45 * Math.min(1, draw * 3)} />
  </g>
);
const Bed: React.FC<{x?: number; y?: number; s?: number; phone?: number}> = ({x = 0, y = 0, s = 1, phone = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-210} width={300} height={420} rx={22} {...S} fill={C.navy} />
    <rect x={-120} y={-185} width={240} height={90} rx={30} fill={C.deep} stroke={C.line} strokeWidth={4} />
    <path d="M-150,-40 H150 M-150,-10 Q0,20 150,-10" stroke={C.line} strokeWidth={4} fill="none" />
    {phone > 0 && <g transform="translate(70 80) rotate(-12)"><circle r={90} fill="url(#zHalo)" opacity={phone} /><rect x={-28} y={-50} width={56} height={100} rx={10} fill={C.card} opacity={phone} /></g>}
  </g>
);
const Cone: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-22} y={-22} width={44} height={44} rx={6} fill={C.navy} stroke={C.line} strokeWidth={3} /><circle r={16} fill={C.b3} /><circle r={6} fill="#fff" /></g>
);
const Sign: React.FC<{x: number; y: number; i: number; lit?: boolean}> = ({x, y, i, lit}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={58} fill={lit ? C.b3 : C.navy} stroke="#fff" strokeWidth={4} />
    <g stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {i === 0 && <path d="M-30,0 H30 M-30,-14 V14 M-22,-20 V20 M30,-14 V14 M22,-20 V20" />}
      {i === 1 && <path d="M0,-22 V24 M0,-22 Q-16,-30 -32,-22 V20 Q-16,12 0,24 Q16,12 32,20 V-22 Q16,-30 0,-22" />}
      {i === 2 && <path d="M-28,-20 H28 V12 H-28 Z M-36,20 H36" />}
      {i === 3 && <path d="M-16,-30 H16 V30 H-16 Z M-6,22 H6" />}
      {i === 4 && <path d="M-14,-26 V-4 M-22,-26 V-10 Q-14,-2 -6,-10 V-26 M-14,-4 V26 M16,-26 Q28,-10 16,4 V26" />}
      {i === 5 && <path d="M-24,-10 H24 L20,26 H-20 Z M-10,-10 V-18 A10,10 0 0 1 10,-18 V-10" />}
      {i === 6 && <path d="M-30,-20 H-20 L-12,14 H22 L28,-10 H-16 M-8,26 A3,3 0 1 0 -8,27 M18,26 A3,3 0 1 0 18,27" />}
      {i === 7 && <path d="M-18,-12 H14 V18 Q14,26 6,26 H-10 Q-18,26 -18,18 Z M14,-4 H22 Q28,-4 28,4 Q28,12 20,12 H14 M-10,-26 Q-4,-20 -10,-16" />}
      {i === 8 && <path d="M-14,-24 L14,-24 L26,-12 L18,-4 L12,-10 V26 H-12 V-10 L-18,-4 L-26,-12 Z" />}
      {i === 9 && <path d="M-24,0 L0,-24 L24,0 M-16,-6 V24 H16 V-6 M-6,24 V8 H6 V24" />}
      {i === 10 && <><rect x={-24} y={-24} width={48} height={48} rx={6} /><circle r={10} /><path d="M0,-10 V-4" /></>}
      {i === 11 && <path d="M0,26 V-4 M0,-4 Q-24,-6 -24,-28 Q0,-28 0,-4 Q0,-24 22,-26 Q24,-4 0,-4" />}
      {i === 12 && <path d="M-24,10 Q-24,-14 0,-14 Q24,-14 24,10 Z M-28,10 H28 M-14,-24 Q-8,-30 -14,-36 M2,-24 Q8,-30 2,-36" />}
      {i === 13 && <path d="M-26,-6 Q-26,-20 -12,-20 H18 Q28,-20 28,-6 V8 H-26 Z M-26,8 H30 V16 H-26 Z" />}
      {i === 14 && <path d="M-20,-28 H14 L22,-20 V28 H-20 Z M-12,-14 H12 M-12,-2 H12 M-12,10 H6" />}
    </g>
  </g>
);
const Q: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => <text x={x} y={y} fontFamily={SERIF} fontSize={64 * s} fill={C.glow} textAnchor="middle" opacity={o}>?</text>;

/* ================================================================ stations (one per beat) */
const ST: React.FC<SP>[] = [
  // 0 clutter: sunrise over the bed
  ({k}) => (
    <g>
      <path d={`M-560,-620 L${-200 + k * 120},-620 L${260 + k * 140},420 L-560,420 Z`} fill="url(#zSun)" opacity={p(k, 0, 1.2)} />
      <rect x={-420} y={-470} width={170} height={300} rx={8} fill="none" stroke={C.line} strokeWidth={4} />
      <path d="M-335,-470 V-170 M-420,-320 H-250" stroke={C.line} strokeWidth={3} />
      <Bed />
      <Orb x={0} y={-140} r={34} />
      <g transform="translate(260 -160)"><circle r={60} {...S} fill={C.navy} />{range(12).map((i) => { const a = i / 12 * 6.283; return <line key={i} x1={Math.sin(a) * 46} y1={-Math.cos(a) * 46} x2={Math.sin(a) * 54} y2={-Math.cos(a) * 54} stroke={C.line} strokeWidth={3} />; })}<line x1={0} y1={0} x2={0} y2={-42} stroke={C.b3} strokeWidth={6} strokeLinecap="round" /><line x1={0} y1={0} x2={-22} y2={12} stroke="#fff" strokeWidth={7} strokeLinecap="round" /></g>
    </g>
  ),
  // 1 clear: the day's road unrolls ahead, clean and straight
  ({k}) => {
    const dr = p(k, 0.1, 1.6, inOut);
    return (
      <g>
        <Bed y={-420} s={0.7} />
        <Road d="M0,-270 V560" draw={dr} len={830} lit />
        {['7 AM', '9 AM', '12 PM'].map((tx, i) => <text key={tx} x={110} y={-130 + i * 230} fontFamily={SMALL} fontSize={30} fontWeight={800} fill={C.line} letterSpacing={5} opacity={p(k, 0.5 + i * 0.35, 0.9 + i * 0.35)}>{tx}</text>)}
        {range(3).map((i) => <line key={i} x1={60} y1={-140 + i * 230} x2={92} y2={-140 + i * 230} stroke={C.line} strokeWidth={3} opacity={p(k, 0.5 + i * 0.35, 0.9 + i * 0.35)} />)}
        <Orb x={0} y={lerp(-300, 300, dr)} r={30} />
      </g>
    );
  },
  // 2 bedq: twenty minutes in bed, questions circling
  ({k}) => (
    <g>
      <Bed s={1.15} phone={1} />
      <Orb x={0} y={-160} r={34} dim={0.3} />
      {range(7).map((i) => { const a = k * 0.9 + i * 0.9; const r = 330 + Math.sin(k * 2 + i) * 20; return <Q key={i} x={Math.cos(a) * r} y={Math.sin(a) * r * 1.2 + 20} s={0.7 + hash(i) * 0.6} o={0.5 + 0.5 * Math.sin(k * 3 + i)} />; })}
    </g>
  ),
  // 3 timer20: a roundabout: round and round, every exit coned off, the clock running
  ({k}) => {
    const a = k * 2.1;
    return (
      <g>
        {[0, 1, 2, 3].map((i) => <g key={i} transform={`rotate(${i * 90})`}><Road d="M0,-250 V-520" w={90} /><Cone x={-22} y={-300} s={0.8} /><Cone x={22} y={-300} s={0.8} /></g>)}
        <circle r={230} fill="none" stroke={C.grey} strokeWidth={100} />
        <circle r={230} fill="none" stroke={C.deep} strokeWidth={90} />
        <circle r={180} fill={C.navy} stroke={C.line} strokeWidth={3} />
        <circle r={300} fill="none" stroke={C.dim} strokeWidth={10} />
        <path d={`M0,-300 A300,300 0 ${k / 3.2 > 0.5 ? 1 : 0} 1 ${Math.sin(clamp(k / 3.2) * 6.283) * 300},${-Math.cos(clamp(k / 3.2) * 6.283) * 300}`} fill="none" stroke={C.b3} strokeWidth={10} strokeLinecap="round" />
        <text y={10} fontFamily={SERIF} fontSize={90} fill="#fff" textAnchor="middle">{Math.min(20, Math.round(k / 3.2 * 20))}</text>
        <text y={60} fontFamily={SMALL} fontSize={26} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={6}>MINUTES</text>
        <Orb x={Math.cos(a) * 230} y={Math.sin(a) * 230} r={26} />
      </g>
    );
  },
  // 4 fork4: a crossroads with four signs; the orb keeps turning between them
  ({k}) => {
    const look = Math.floor(k * 2.6) % 4;
    return (
      <g>
        <Road d="M-480,0 H480" w={100} />
        <Road d="M0,-540 V540" w={100} />
        {[[-370, 0, 0], [0, -370, 1], [370, 0, 2], [0, 370, 3]].map(([x, y, i]) => <Sign key={i} x={x} y={y} i={i} lit={look === i} />)}
        <line x1={0} y1={0} x2={[-1, 0, 1, 0][look] * 120} y2={[0, -1, 0, 1][look] * 120} stroke={C.glow} strokeWidth={6} strokeDasharray="10 10" />
        <Orb x={0} y={0} r={32} />
      </g>
    );
  },
  // 5 debate: the road ties itself in a knot, and the orb loops it
  ({k}) => {
    const path = 'M0,-560 C0,-360 -300,-300 -260,-120 C-220,60 220,40 220,-140 C220,-320 -200,-300 -220,-40 C-240,220 260,260 240,40 C220,-160 -120,-100 -40,120 C20,280 0,400 0,560';
    const u = (k * 0.35) % 1;
    const pts = [[0, -560], [-260, -120], [220, -140], [-220, -40], [240, 40], [-40, 120], [0, 560]];
    const seg = u * (pts.length - 1), i0 = Math.floor(seg), f2 = seg - i0;
    const ox = lerp(pts[i0][0], pts[Math.min(6, i0 + 1)][0], f2), oy = lerp(pts[i0][1], pts[Math.min(6, i0 + 1)][1], f2);
    return (
      <g>
        <Road d={path} w={80} draw={p(k, 0, 0.9)} len={4200} />
        <Orb x={ox} y={oy} r={26} />
        <rect x={-120} y={400} width={240} height={180} fill="url(#zFog)" />
      </g>
    );
  },
  // 6 choices: side streets everywhere — then the same detours, every day of the week
  ({k}) => {
    if (k < 3.2) {
      const side = [[-1, -380, 4], [1, -230, 12], [-1, -80, 5], [1, 70, 6], [-1, 220, 7], [1, 370, 3]];
      return (
        <g>
          <Road d="M0,-560 V560" w={100} />
          {side.map(([dir, y, ic], i) => { const o = p(k, 0.2 + i * 0.35, 0.6 + i * 0.35); return <g key={i} opacity={o}><Road d={`M0,${y} H${dir * 300}`} w={60} draw={o} len={300} /><Sign x={dir * 360} y={y} i={ic} lit={i === Math.floor(k / 0.5) % 6} /></g>; })}
          <Orb x={0} y={lerp(-480, 480, k / 3.2)} r={26} />
        </g>
      );
    }
    const q = k - 3.2;
    const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    return (
      <g>
        <Road d="M0,-560 V560" w={80} />
        {DAYS.map((dd, i) => { const y = -480 + i * 160; const o = p(q, i * 0.3, i * 0.3 + 0.4); return (
          <g key={dd} opacity={o}>
            {range(3).map((j) => <path key={j} d={`M0,${y} q${(j % 2 ? 1 : -1) * (60 + j * 40)},${-30 + j * 20} ${(j % 2 ? 1 : -1) * (120 + j * 70)},${10 + j * 8}`} stroke={C.grey} strokeWidth={10} fill="none" strokeLinecap="round" />)}
            <circle cx={0} cy={y} r={20} fill={C.navy} stroke="#fff" strokeWidth={4} />
            <text x={-330} y={y + 10} fontFamily={SMALL} fontSize={28} fontWeight={800} fill={C.line} letterSpacing={5}>{dd}</text>
          </g>
        ); })}
      </g>
    );
  },
  // 7 drain: none of them matter… together they drain you: the orb leaks, the gauge falls
  ({k, d}) => {
    const u = k / d;
    return (
      <g>
        <Road d="M0,-560 V560" w={100} />
        {range(24).map((i) => { const y = -500 + i * 40; if (y > lerp(-500, 380, u)) return null; return <circle key={i} cx={Math.sin(i * 1.3) * 8} cy={y} r={6 - i * 0.12} fill={C.b3} opacity={0.25 + (i / 24) * 0.5} />; })}
        <Orb x={0} y={lerp(-500, 380, u)} r={lerp(34, 22, u)} dim={u} />
        <g transform="translate(300 60)">
          <path d="M-150,0 A150,150 0 0 1 150,0" fill="none" stroke={C.dim} strokeWidth={22} />
          <path d="M-150,0 A150,150 0 0 1 150,0" fill="none" stroke={C.b3} strokeWidth={22} strokeDasharray={`${471 * (1 - u * 0.85)} 471`} transform="scale(-1 1)" />
          <line x1={0} y1={0} x2={Math.cos(Math.PI * (u * 0.85)) * 120} y2={-Math.sin(Math.PI * (u * 0.85)) * 120} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
          <circle r={12} fill="#fff" />
          <text x={-150} y={50} fontFamily={SMALL} fontSize={30} fontWeight={800} fill={C.grey} textAnchor="middle">E</text>
          <text x={150} y={50} fontFamily={SMALL} fontSize={30} fontWeight={800} fill={C.line} textAnchor="middle">F</text>
        </g>
      </g>
    );
  },
  // 8 settle: the detours fall away and the road pulls straight; lane lines snap in
  ({k}) => {
    const s = p(k, 0.2, 1.4, inOut);
    return (
      <g>
        <Road d={`M0,-560 C${lerp(-260, 0, s)},-300 ${lerp(260, 0, s)},-100 0,40 C${lerp(-260, 0, s)},200 ${lerp(220, 0, s)},360 0,560`} w={120} lit={s > 0.9} />
        {range(8).map((i) => { const y = -480 + i * 130; return <path key={i} d={`M0,${y} q${(i % 2 ? 1 : -1) * 140},-20 ${(i % 2 ? 1 : -1) * 280},10`} stroke={C.grey} strokeWidth={10} fill="none" strokeLinecap="round" opacity={1 - s} />; })}
        {[-1, 1].map((sd) => <line key={sd} x1={sd * 80} y1={-560} x2={sd * 80} y2={lerp(-560, 560, p(k, 1.3, 2.2, inOut))} stroke={C.glow} strokeWidth={4} />)}
        <Orb x={0} y={lerp(-200, 200, p(k, 1.0, 2.8, inOut))} r={lerp(22, 34, s)} dim={1 - s} />
      </g>
    );
  },
  // 9 slot: your best work has a reserved block on the road
  ({k}) => (
    <g>
      <Road d="M0,-560 V560" w={120} lit />
      <g opacity={p(k, 0.2, 0.7)}>
        <rect x={-150} y={-230} width={300} height={420} rx={18} fill={C.b3} fillOpacity={0.25} stroke={C.glow} strokeWidth={5} strokeDasharray={`${1440 * p(k, 0.2, 1.1, inOut)} 1440`} />
        <g transform="translate(0 -60)"><rect x={-70} y={-46} width={140} height={86} rx={8} {...S} fill={C.navy} /><path d="M-90,52 H90" {...S} /></g>
        <text x={0} y={110} fontFamily={SERIF} fontSize={52} fill="#fff" textAnchor="middle">9 – 11</text>
      </g>
      <Orb x={0} y={lerp(-480, -10, p(k, 0.3, 2.2, inOut))} r={30} />
    </g>
  ),
  // 10 rules: money flows down the road and splits into three lanes
  ({k}) => (
    <g>
      <Road d="M0,-560 V-120" w={120} lit />
      {[-1, 0, 1].map((dd) => <Road key={dd} d={`M0,-120 C0,0 ${dd * 260},60 ${dd * 260},200 V420`} w={90} lit draw={p(k, 0.1, 0.8)} len={640} />)}
      {range(15).map((i) => { const lane = i % 3 - 1; const q = ((k * 0.55 + i / 15) % 1); const y = lerp(-540, 400, q); const x = y < -120 ? 0 : y < 200 ? lane * 260 * p(y, -120, 200, inOut) : lane * 260; return <circle key={i} cx={x} cy={y} r={15} fill="#fff" stroke={C.b3} strokeWidth={4} opacity={p(k, 0.4, 0.8)} />; })}
      {[9, 10, 11].map((ic, i) => <Sign key={ic} x={(i - 1) * 260} y={470} i={ic} lit={k > 0.9 + i * 0.4} />)}
    </g>
  ),
  // 11 routine: mornings on stepping stones — the same three steps, lit one after another
  ({k}) => (
    <g>
      <Road d="M0,-560 V560" w={120} lit />
      {[7, 8, 14].map((ic, i) => <Sign key={ic} x={0} y={-300 + i * 300} i={ic} lit={k > 0.4 + i * 0.6} />)}
      <Orb x={0} y={lerp(-300, 300, p(k, 0.4, 2.0, inOut))} r={20} />
      <path d="M-420,-460 A420,420 0 0 1 420,-460" fill="none" stroke={C.glow} strokeWidth={3} strokeDasharray="8 14" opacity={0.6} />
    </g>
  ),
  // 12 flex: guard rails, not tracks: the orb weaves freely — then the morning roadworks get cleared away
  ({k}) => {
    const clr = p(k, 3.6, 5.2, inOut);
    return (
      <g>
        <rect x={-260} y={-600} width={520} height={1200} fill={C.deep} />
        {[-1, 1].map((sd) => <g key={sd}><line x1={sd * 260} y1={-600} x2={sd * 260} y2={600} stroke={C.b3} strokeWidth={8} />{range(13).map((i) => <line key={i} x1={sd * 260} y1={-600 + i * 100} x2={sd * 285} y2={-600 + i * 100} stroke={C.glow} strokeWidth={3} />)}</g>)}
        {range(30).map((i) => { const y = -560 + i * 38; const x = Math.sin((y + k * 140) / 140) * 150; return <circle key={i} cx={x} cy={y} r={4} fill={C.glow} opacity={0.4} />; })}
        <Orb x={Math.sin((k * 140) / 140 + 2) * 150} y={-40 + Math.sin(k * 0.8) * 60} r={30} />
        <g opacity={p(k, 2.4, 2.9) * (1 - clr)} transform={`translate(0 ${200 + clr * 400})`}>
          {[-150, -50, 50, 150].map((x) => <Cone key={x} x={x} y={0} />)}
          <rect x={-200} y={-80} width={400} height={40} rx={8} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="20 12" />
          <text y={110} fontFamily={SMALL} fontSize={28} fontWeight={800} fill={C.line} textAnchor="middle" letterSpacing={6}>REBUILDING YOUR DAY</text>
        </g>
      </g>
    );
  },
  // 13 energy: what you stop spending on deciding flows into a plot, and the first lines get drawn
  ({k}) => (
    <g>
      <Road d="M-200,-560 V560" w={110} lit />
      <rect x={60} y={-260} width={400} height={400} fill="none" stroke={C.dim} strokeWidth={3} />
      {range(9).map((i) => <line key={`a${i}`} x1={60 + i * 50} y1={-260} x2={60 + i * 50} y2={140} stroke={C.dim} strokeWidth={1.5} />)}
      {range(9).map((i) => <line key={`b${i}`} x1={60} y1={-260 + i * 50} x2={460} y2={-260 + i * 50} stroke={C.dim} strokeWidth={1.5} />)}
      <path d="M-200,-60 C-60,-60 -40,-60 60,-60" stroke={C.b3} strokeWidth={14} fill="none" opacity={0.5} />
      {range(16).map((i) => { const q = (k * 0.8 + i / 16) % 1; const x = q < 0.5 ? -200 : lerp(-200, 260, (q - 0.5) * 2); const y = q < 0.5 ? lerp(-540, -60, q * 2) : lerp(-60, -60 + Math.sin(i) * 120, (q - 0.5) * 2); return <circle key={i} cx={x} cy={y} r={7} fill="#fff" opacity={0.85} />; })}
      <path d="M110,-210 H410 V90 H110 Z M110,-60 H260 V90 M260,-210 V-60 H410" stroke="#fff" strokeWidth={6} fill="none" strokeDasharray={`${2000 * p(k, 0.6, 3.6, inOut)} 2000`} />
      <Orb x={-200} y={-440} r={30} />
    </g>
  ),
  // 14 grow3: a skill, a business, savings that grow: three plots rise beside the road
  ({k}) => (
    <g>
      <Road d="M0,-560 V560" w={100} lit />
      {/* skill: a stack of books */}
      <g transform="translate(-290 -250)" opacity={p(k, 0.1, 0.5)}>
        {range(5).map((i) => { const o = p(k, 0.2 + i * 0.18, 0.4 + i * 0.18); return <rect key={i} x={-90 + (i % 2) * 12} y={100 - i * 44 - 40 * (1 - o)} width={180} height={36} rx={6} fill={i % 2 ? C.navy : C.b3} stroke="#fff" strokeWidth={4} opacity={o} />; })}
      </g>
      {/* business: a shop front */}
      <g transform="translate(290 -60)" opacity={p(k, 1.3, 1.7)}>
        <rect x={-110} y={-40} width={220} height={150} {...S} fill={C.navy} />
        {range(5).map((i) => <path key={i} d={`M${-120 + i * 48},-40 v-40 h48 v40 a24,24 0 0 1 -48,0`} fill={i % 2 ? C.b3 : C.card} stroke="#fff" strokeWidth={3} />)}
        <rect x={-30} y={30} width={60} height={80} {...S} fill={C.deep} />
      </g>
      {/* savings: a tree, its rings of coins growing */}
      <g transform="translate(-260 330)" opacity={p(k, 2.5, 2.9)}>
        {range(3).map((i) => { const r = 40 + i * 45; return <circle key={i} r={r * p(k, 2.6 + i * 0.3, 3.2 + i * 0.3)} fill="none" stroke={i === 2 ? C.b3 : C.glow} strokeWidth={5} />; })}
        {range(8).map((i) => { const a = i / 8 * 6.283 + k * 0.4; const o = p(k, 3.0 + i * 0.08, 3.3 + i * 0.08); return <circle key={i} cx={Math.cos(a) * 130} cy={Math.sin(a) * 130} r={14 * o} fill="#fff" stroke={C.b3} strokeWidth={3} />; })}
        <circle r={18} fill="#fff" />
      </g>
    </g>
  ),
  // 15 final: the road runs straight into a giant four-point star of light — something extraordinary
  ({k}) => {
    const g = p(k, 1.0, 5.0, inOut);
    const blocks = range(140).map((i) => { const a = hash(i * 3.7) * 6.283; const r = hash(i * 1.3); const rr = Math.pow(r, 0.7); const lim = 0.18 + 0.82 * Math.pow(Math.abs(Math.cos(2 * a)), 6); const R = rr * lim * 520; return {x: Math.cos(a) * R, y: Math.sin(a) * R, s: 18 + hash(i * 9) * 30, on: hash(i * 5.5)}; });
    return (
      <g>
        <Road d="M0,-700 V-40" w={110} lit />
        <circle r={560} fill="url(#zHalo)" opacity={0.6 * g} />
        {blocks.map((b, i) => { const lit = g > b.on; return <rect key={i} x={b.x - b.s / 2} y={b.y - b.s / 2} width={b.s} height={b.s} rx={3} fill={lit ? (i % 4 ? C.b3 : '#fff') : C.navy} stroke={lit ? C.glow : C.dim} strokeWidth={2} opacity={lit ? 0.95 : 0.6} />; })}
        <path d="M0,-560 Q40,-40 560,0 Q40,40 0,560 Q-40,40 -560,0 Q-40,-40 0,-560 Z" fill="none" stroke={C.glow} strokeWidth={4} strokeDasharray={`${4000 * g} 4000`} />
        <Orb x={0} y={lerp(-640, -40, p(k, 0.2, 2.2, inOut))} r={30} />
      </g>
    );
  },
];

/* the end card: a map pin drops on the star plaza and becomes the crown */
const PinCrown: React.FC<{k: number}> = ({k}) => {
  const drop = p(k, 0, 0.6), morph = p(k, 0.7, 1.4, inOut);
  return (
    <g>
      <circle r={480} fill="url(#zHalo)" opacity={0.8} />
      <g opacity={1 - morph} transform={`translate(0 ${lerp(-600, -110, drop)})`}>
        <path d="M0,100 C-30,40 -80,0 -80,-60 A80,80 0 0 1 80,-60 C80,0 30,40 0,100 Z" fill={C.b3} stroke="#fff" strokeWidth={5} />
        <circle cy={-60} r={28} fill="#fff" />
      </g>
      <image href={staticFile('quiet2/crown.png')} x={-170} y={-400} width={340} height={340} opacity={morph} />
      <text x={0} y={50} fontFamily={'"Outfit", sans-serif'} fontSize={76} fontWeight={800} fill={C.star} textAnchor="middle" opacity={p(k, 1.0, 1.6)}>Tk♛</text>
      <text x={0} y={116} fontFamily={'"Outfit", sans-serif'} fontSize={28} fontWeight={700} fill="#8A96AD" textAnchor="middle" letterSpacing={11} opacity={p(k, 1.2, 1.8)}>MILLIONAIRE HABITS OS</text>
    </g>
  );
};

const CONTOURS = range(26).map((i) => ({x: hash(i * 2.9) * W, y: i * 1100 + hash(i * 4.1) * 600, r: 140 + hash(i * 6.3) * 260, n: 2 + Math.floor(hash(i * 8.8) * 4), ph: hash(i) * 6}));
const STARS = range(120).map((i) => { const left = i % 2 === 0; return {x: left ? hash(i * 1.7) * 150 : W - hash(i * 1.7) * 150, y: hash(i * 3.3) * H, r: 0.7 + hash(i * 7.1) * 2, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.85}; });

export const ZeroDecV2: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const demos = TLD.demos as {s: number; d: number}[];
  const lines = TLD.lines as {s: number; e: number}[];
  const beats = [...demos, {s: BRAND, d: TLD.duration - BRAND}];
  let di = 0; while (di < beats.length - 1 && beats[di + 1].s <= t) di++;
  let li = 0; while (li < lines.length - 1 && lines[li + 1].s <= t) li++;
  const settleJ = 8;

  // camera: drift down along the station, then travel down the road to the next one (with a gentle bank)
  const DY = 1500, TR = 0.7;
  const Ys = (j: number) => j * DY;
  const ROADX = (Y: number) => { const a = clamp((Ys(settleJ) - Y) / 900); return a * (Math.sin(Y / 420) * 140 + Math.sin(Y / 190) * 40); };
  const stX = (j: number) => (j === beats.length - 1 ? ROADX(Ys(j - 1)) : ROADX(Ys(j)));
  const cam = (() => {
    const b = beats[di]; const k = t - b.s; const hold = Math.max(0.3, b.d - TR);
    const yA = Ys(di) - 60, yB = Ys(di) + 70;
    if (di === beats.length - 1 || k < hold) { const y = lerp(yA, yB, clamp(k / Math.max(hold, 2.5))); return {y, x: stX(di), bank: 0}; }
    const q = inOut(clamp((k - hold) / TR));
    const y0 = lerp(yA, yB, clamp(hold / Math.max(hold, 2.5)));
    return {y: lerp(y0, Ys(di + 1) - 60, q), x: lerp(stX(di), stX(di + 1), q), bank: Math.sin(q * Math.PI) * (di % 2 ? 4 : -4)};
  })();
  const drift = Math.sin(t * 0.5) * 1.2;
  const world = `translate(${CX} ${CY}) rotate(${cam.bank + drift}) translate(${-cam.x} ${-cam.y})`;

  // the long road between stations
  // stations that lay out their own roads (roundabout, crossroads, knot, splitter) cut a gap in the long road
  const OWN = [3, 4, 5, 10, beats.length - 1];
  const gap = (Y: number) => OWN.some((j) => Math.abs(Y - Ys(j)) < 520);
  let pen = false;
  const roadPts = range(140).map((i) => { const Y = cam.y - 1600 + i * 25; if (gap(Y)) { pen = false; return ''; } const cmd = pen ? 'L' : 'M'; pen = true; return `${cmd}${ROADX(Y).toFixed(1)},${Y.toFixed(1)}`; }).join(' ');
  const straight = cam.y > Ys(settleJ) - 300;

  const head = (() => { const last = li === lines.length - 1; if (last && t >= SPLIT) return {txt: ALT, s: SPLIT, e: BRAND}; return {txt: HEADS[li], s: lines[li].s, e: last ? SPLIT : lines[li].e}; })();
  const hp = head.txt.split('|');
  const fs = Math.min(66, 960 / (Math.max(...hp.map((x) => x.length)) * 0.56));
  const hIn = p(t, head.s, head.s + 0.6), hOut = clamp((t - (head.e - 0.16)) / 0.16);
  const brand = p(t, BRAND - 0.2, BRAND + 0.4, inOut);
  const HY = 1500;

  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
        <defs>
          <radialGradient id="zHalo"><stop offset={0} stopColor={C.b3} stopOpacity={0.5} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
          <linearGradient id="zSun" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor={C.glow} stopOpacity={0.35} /><stop offset={1} stopColor={C.glow} stopOpacity={0} /></linearGradient>
          <linearGradient id="zFog" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg} stopOpacity={0} /><stop offset={1} stopColor={C.bg} stopOpacity={1} /></linearGradient>
          <radialGradient id="zVig" cx="50%" cy="45%" r="75%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.75} /></radialGradient>
          <linearGradient id="zBand" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg} stopOpacity={0} /><stop offset={0.25} stopColor={C.bg} stopOpacity={0.88} /><stop offset={1} stopColor={C.bg} stopOpacity={0.95} /></linearGradient>
          <filter id="zGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={5} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <rect width={W} height={H} fill={C.bg} />
        <g transform={world}>
          {/* the map: dot grid + topographic contours */}
          {range(16 * 26).map((i) => { const gx = -400 + (i % 16) * 120, gy = Math.floor((cam.y - 1500) / 120) * 120 + Math.floor(i / 16) * 120; return <circle key={`d${i}`} cx={gx} cy={gy} r={2} fill={C.dim} />; })}
          {CONTOURS.filter((c) => Math.abs(c.y - cam.y) < 1800).map((c, i) => <g key={`c${i}`}>{range(c.n).map((q) => { const r = c.r - q * 40; return <path key={q} d={range(41).map((s) => { const a = s / 40 * 6.283; const rr = r * (1 + 0.18 * Math.sin(a * 3 + c.ph) + 0.08 * Math.sin(a * 5 + c.ph * 2)); return `${s ? 'L' : 'M'}${(c.x - CX + Math.cos(a) * rr).toFixed(1)},${(c.y + Math.sin(a) * rr * 0.8).toFixed(1)}`; }).join(' ') + 'Z'} fill="none" stroke={C.dim} strokeWidth={2} opacity={0.8} />; })}</g>)}
          {/* the day's road */}
          <path d={roadPts} stroke={straight ? C.b3 : C.grey} strokeWidth={130} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
          <path d={roadPts} stroke={C.deep} strokeWidth={120} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={roadPts} stroke="#fff" strokeWidth={3} fill="none" strokeDasharray="22 22" opacity={0.35} />
          {/* stations */}
          <g filter="url(#zGlow)">
            {[di - 1, di, di + 1].map((j) => {
              if (j < 0 || j >= beats.length) return null;
              const b = beats[j];
              if (Math.abs(Ys(j) - cam.y) > 1700) return null;
              const k = clamp(t - b.s, 0, b.d);
              const Stn = j < ST.length ? ST[j] : null;
              return <g key={j} transform={`translate(${stX(j)} ${Ys(j)})`}>{Stn ? <Stn k={k} d={b.d} /> : <PinCrown k={k} />}</g>;
            })}
          </g>
        </g>
        {/* brand stars at the left/right edges */}
        {STARS.map((s, i) => { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.3) + s.ph)); return s.sp ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={i % 3 ? C.star : C.glow} opacity={tw * 0.9} /> : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 7 ? C.star : C.glow} opacity={tw * 0.5} />; })}
        <rect width={W} height={H} fill="url(#zVig)" />
        {/* lower band for the headline */}
        <rect x={0} y={HY - 300} width={W} height={H - HY + 300} fill="url(#zBand)" opacity={1 - brand} />
        <g opacity={hIn * (1 - hOut) * (1 - brand)}>
          <line x1={CX - 260 * p(t, head.s, head.s + 0.7, inOut)} y1={HY - fs * 1.15} x2={CX + 260 * p(t, head.s, head.s + 0.7, inOut)} y2={HY - fs * 1.15} stroke={C.glow} strokeWidth={2} opacity={0.7} />
          {hp.map((ln, j) => (
            <text key={j} x={CX} y={HY + j * fs * 1.22} fontFamily={SERIF} fontSize={fs} fill={j ? C.glow : '#fff'} textAnchor="middle" letterSpacing={lerp(10, 0.5, p(t, head.s + j * 0.12, head.s + 0.7 + j * 0.12))} opacity={p(t, head.s + j * 0.12, head.s + 0.5 + j * 0.12)}>{ln}</text>
          ))}
          <line x1={CX - 260 * p(t, head.s, head.s + 0.7, inOut)} y1={HY + (hp.length - 1) * fs * 1.22 + fs * 0.65} x2={CX + 260 * p(t, head.s, head.s + 0.7, inOut)} y2={HY + (hp.length - 1) * fs * 1.22 + fs * 0.65} stroke={C.glow} strokeWidth={2} opacity={0.7} />
        </g>
        {/* signature, small, bottom centre */}
        <g opacity={0.45 * (1 - brand)}>
          <text x={CX} y={1810} fontFamily={'"Outfit", sans-serif'} fontSize={24} fontWeight={700} fill={C.star} textAnchor="middle">Tk♛ <tspan fontSize={12} fill="#8A96AD" letterSpacing={4}>MILLIONAIRE HABITS OS</tspan></text>
        </g>
        <rect width={W} height={H} fill="#000" opacity={1 - clamp(t / 0.3)} />
        <rect width={W} height={H} fill="#000" opacity={p(t, TLD.duration - 0.6, TLD.duration)} />
      </svg>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
