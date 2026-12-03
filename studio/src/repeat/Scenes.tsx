import React from 'react';
import {C, clamp, hash, inOut, lerp, out, p, range, snap} from '../quiet/kit';
import {Icon, SP} from '../richer/Scenes';
import {Orb} from '../richer/Meta';

/** pill label sized for Outfit 800 caps with tracking (the shared one is too narrow for long labels) */
const Pill: React.FC<{x: number; y: number; text: string; o?: number; blue?: boolean; s?: number}> = ({x, y, text, o = 1, blue, s = 18}) => {
  if (o <= 0.01) return null;
  const w = text.length * s * 0.84 + 48;
  return (
    <g opacity={clamp(o)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * clamp(o)})`}>
      <rect x={-w / 2} y={-s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={blue ? C.blue : '#E9EEF6'} />
      <text x={0} y={s * 0.36} fontFamily={'"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif'} fontSize={s} fontWeight={800} fill={blue ? '#fff' : '#0B0E14'} textAnchor="middle" letterSpacing={s * 0.14}>{text}</text>
    </g>
  );
};

/**
 * THE HABITS YOU REPEAT ARE DECIDING YOUR FUTURE: scene library (stage 1920×1080, floor at y = 820).
 * Series identity of the long-form docs (richer v4 / Quiet2 glow): one glowing orb as protagonist on a floor line,
 * glowing line-art objects, pill labels, small counters, house palette only.
 * Recurring motif: DAY DOTS. Every day is a small dot; dots line up into paths, grooves, records and finally two diverging lines.
 * Every scene gets u (local seconds), d (beat length) and P (props). f(a, b) = eased progress over fractions of the beat.
 */
const F = 820;
const W = 1920, H = 1080;
const CX = 960;
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const INK = '#0B0E14';
const useF = (u: number, d: number) => (a: number, b: number, e: (x: number) => number = out) => p(u, a * d, b * d, e);

export const T: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 700, c = C.silver, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);
const Counter: React.FC<{x: number; y: number; label: string; value: string; o?: number; blue?: boolean; s?: number; a?: 'start' | 'middle' | 'end'}> = ({x, y, label, value, o = 1, blue, s = 64, a = 'middle'}) => (
  <g opacity={o}>
    <T x={x} y={y} s={18} w={700} c={blue ? C.blue2 : '#9AA6BC'} ls={5} a={a}>{label}</T>
    <T x={x} y={y + s * 1.05} s={s} w={800} c="#fff" a={a}>{value}</T>
  </g>
);
const Floor: React.FC<{x0?: number; x1?: number; y?: number; o?: number}> = ({x0 = -300, x1 = 2220, y = F, o = 1}) => (
  <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeOpacity={0.55 * o} strokeWidth={2.5} />
);
const Draw: React.FC<{d: string; k: number; w?: number; c?: string; o?: number}> = ({d, k, w = 4, c = '#fff', o = 1}) => (
  k <= 0 ? null : <path d={d} pathLength={1} strokeDasharray={`${k} 1`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
const Box: React.FC<{x: number; y: number; w: number; h: number; o?: number; blue?: boolean; r?: number; fill?: string; sw?: number}> = ({x, y, w, h, o = 1, blue, r = 14, fill = INK, sw = 3}) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={blue ? C.blue2 : '#fff'} strokeWidth={sw} opacity={o} />
);
/** source tag: small, bottom of stage, always visible while a study is on screen */
const Cite: React.FC<{text: string; o?: number}> = ({text, o = 1}) => (
  <g opacity={o * 0.9}>
    <rect x={CX - text.length * 6.6 - 26} y={958} width={text.length * 13.2 + 52} height={40} rx={20} fill="#0B0E14" stroke={C.blue} strokeOpacity={0.6} strokeWidth={1.5} />
    <T x={CX} y={985} s={18} w={600} c={C.blue2} ls={2}>{text}</T>
  </g>
);
/** a lit day dot (the film's motif) */
const Dot: React.FC<{x: number; y: number; k: number; r?: number; dim?: boolean; blue?: boolean}> = ({x, y, k, r = 7, dim, blue}) => (
  <g opacity={0.25 + 0.75 * k}>
    {k > 0.5 && !dim && <circle cx={x} cy={y} r={r * 3} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={(k - 0.5) * 1.4} />}
    <circle cx={x} cy={y} r={r * (0.6 + 0.4 * k)} fill={dim ? C.dim : blue ? C.blue2 : '#fff'} />
  </g>
);
const Node: React.FC<{x: number; y: number; label: string; k: number; blue?: boolean; r?: number; pulse?: number; ic?: string}> = ({x, y, label, k, blue, r = 74, pulse = 0, ic}) => (
  <g opacity={clamp(k * 1.3)} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * k})`}>
    <circle r={r * 1.9} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={0.5 + pulse * 0.5} />
    <circle r={r} fill={INK} stroke={blue ? C.blue2 : '#fff'} strokeWidth={3 + pulse * 3} />
    {ic && <Icon k={ic} x={0} y={-8} s={1.5} c={blue ? C.blue2 : '#fff'} />}
    <T x={0} y={ic ? r + 46 : 8} s={ic ? 22 : 20} w={800} ls={ic ? 4 : 2} c={ic ? (blue ? C.blue2 : '#fff') : '#fff'}>{label}</T>
  </g>
);
/** flowing particles along a straight link */
const Flow: React.FC<{x1: number; y1: number; x2: number; y2: number; u: number; k: number; n?: number; sp?: number; w?: number; c?: string}> = ({x1, y1, x2, y2, u, k, n = 6, sp = 0.6, w = 3, c = C.blue2}) => (
  <g opacity={k}>
    <line x1={x1} y1={y1} x2={lerp(x1, x2, k)} y2={lerp(y1, y2, k)} stroke={c} strokeWidth={w} strokeOpacity={0.55} />
    {k > 0.95 && range(n).map((i) => { const q = (u * sp + i / n) % 1; return <circle key={i} cx={lerp(x1, x2, q)} cy={lerp(y1, y2, q)} r={5} fill="#fff" opacity={Math.sin(q * Math.PI)} />; })}
  </g>
);
const Glow: React.FC<{x: number; y: number; rx: number; ry?: number; o?: number; blue?: boolean}> = ({x, y, rx, ry, o = 1, blue = true}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={o} />
);
const Check: React.FC<{x: number; y: number; k: number; s?: number; c?: string}> = ({x, y, k, s = 1, c = '#fff'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Draw d="M-14,0 L-4,10 L16,-12" k={k} w={5} c={c} /></g>
);
const Cross: React.FC<{x: number; y: number; k: number; s?: number; c?: string}> = ({x, y, k, s = 1, c = C.dim}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><Draw d="M-11,-11 L11,11" k={clamp(k * 2)} w={5} c={c} /><Draw d="M11,-11 L-11,11" k={clamp(k * 2 - 1)} w={5} c={c} /></g>
);
const fmt = (v: number) => Math.round(v).toLocaleString('en-GB');

/* ====================================================================== OPENING */

/** the road of days into the future: dots light up from TODAY towards a glowing horizon */
export const FutureLine: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), n = 34, lit = f(0.1, 0.85, inOut);
  const hx = 1540, hy = 430;
  return (
    <g>
      <Floor o={0.6} />
      <Glow x={hx} y={hy} rx={260} o={0.8 + 0.2 * Math.sin(u * 2)} />
      <circle cx={hx} cy={hy} r={34 + 6 * Math.sin(u * 3)} fill="url(#mOrbB)" opacity={f(0.05, 0.3)} />
      <T x={hx} y={hy - 90} s={20} w={800} c={C.blue2} ls={6} o={f(0.2, 0.4)}>{P.end ?? 'YOUR FUTURE'}</T>
      {range(n).map((i) => {
        const q = i / (n - 1), x = lerp(430, hx - 70, Math.pow(q, 0.85)), y = lerp(F - 30, hy + 40, Math.pow(q, 1.25)) + Math.sin(q * 7 + u) * 6;
        return <Dot key={i} x={x} y={y} r={lerp(9, 4, q)} k={clamp((lit * n - i) / 2)} blue={q > 0.7} />;
      })}
      <Orb x={330} u={u} tag={P.tag ?? 'TODAY'} />
      {P.q && <g opacity={f(0.45, 0.6, snap)}><T x={CX} y={240} s={150} w={800} c="#fff" o={0.9}>?</T><Glow x={CX} y={190} rx={140} o={0.6} /></g>}
      {P.label && <Pill x={CX} y={130} text={P.label} o={f(0.3, 0.45, snap)} blue />}
    </g>
  );
};

/** the small things of the day drop in like weights beside the orb */
export const SmallThings: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const items: [string, string, number][] = P.items ?? [['phone', 'FIRST THING THIS MORNING', 0.05], ['cal', 'LAST HOUR LAST NIGHT', 0.3], ['book', "THE TASK YOU DIDN'T START", 0.58]];
  return (
    <g>
      <Floor />
      <Orb x={CX} u={u} dim={0.1} />
      {items.map(([ic, lab, a], i) => {
        const k = f(a, a + 0.16, snap), x = [480, CX, 1440][i], y = lerp(-200, F - 210, k);
        const done = i === 2 ? 0 : 1;
        return (
          <g key={i} opacity={clamp(k * 3)}>
            <line x1={x} y1={y + 70} x2={x} y2={F} stroke={C.blue} strokeOpacity={0.35 * k} strokeWidth={2} strokeDasharray="6 8" />
            <g transform={`translate(${x} ${i === 1 ? y - 170 : y})`}>
              <Box x={-190} y={-70} w={380} h={140} blue={i === 2} />
              <Icon k={ic} x={-110} y={0} s={1.4} c={i === 2 ? C.blue2 : '#fff'} />
              <foreignObject x={-70} y={-48} width={210} height={100}><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 21, letterSpacing: 2, color: '#fff', lineHeight: 1.25}}>{lab}</div></foreignObject>
              {i === 2 && <rect x={148} y={-58} width={30} height={30} rx={6} fill="none" stroke={C.blue2} strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(u * 5)} />}
              {done && <Check x={163} y={-43} k={f(a + 0.12, a + 0.2)} s={0.8} />}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** ambition (one bright distant star) vs repetition (many small daily ticks) on a balance */
export const AmbitionScale: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), tip = f(0.35, 0.85, inOut) * 12, n = Math.floor(f(0.2, 0.8) * 30);
  const L = {x: CX - 420, y: 520}, R = {x: CX + 420, y: 520};
  const ang = (tip * Math.PI) / 180, ly = 520 - Math.sin(ang) * 420, ry = 520 + Math.sin(ang) * 420;
  return (
    <g>
      <Floor />
      <polygon points={`${CX},500 ${CX - 60},${F} ${CX + 60},${F}`} fill={INK} stroke="#fff" strokeWidth={3} />
      <line x1={L.x} y1={ly} x2={R.x} y2={ry} stroke="#fff" strokeWidth={5} />
      <g transform={`translate(${L.x} ${ly})`}>
        <path d="M-150,40 Q0,110 150,40 Z" fill={INK} stroke="#fff" strokeWidth={3} /><line x1={-150} y1={40} x2={0} y2={0} stroke="#fff" strokeOpacity={0.5} /><line x1={150} y1={40} x2={0} y2={0} stroke="#fff" strokeOpacity={0.5} />
        <g transform={`translate(0 -60) rotate(${u * 20})`}><path d="M0,-46 L11,-11 L46,0 L11,11 L0,46 L-11,11 L-46,0 L-11,-11 Z" fill="url(#mOrbB)" /></g>
        <Glow x={0} y={-60} rx={120} o={0.7} />
        <T x={0} y={-150} s={22} w={800} c={C.blue2} ls={6}>AMBITION</T>
      </g>
      <g transform={`translate(${R.x} ${ry})`}>
        <path d="M-150,40 Q0,110 150,40 Z" fill={INK} stroke="#fff" strokeWidth={3} /><line x1={-150} y1={40} x2={0} y2={0} stroke="#fff" strokeOpacity={0.5} /><line x1={150} y1={40} x2={0} y2={0} stroke="#fff" strokeOpacity={0.5} />
        {range(n).map((i) => <circle key={i} cx={-110 + (i % 10) * 24} cy={30 - Math.floor(i / 10) * 22} r={8} fill="#fff" />)}
        <T x={0} y={-90} s={22} w={800} c="#fff" ls={6}>REPETITION</T>
        <T x={0} y={-60} s={16} w={600} c="#9AA6BC" ls={4}>{`${n} DAYS`}</T>
      </g>
    </g>
  );
};

/** a 24-hour day ring: 43% of segments light up as repeated, same-setting, mind-elsewhere actions */
export const DayRing: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), k = f(0.15, 0.75, inOut), n = 64, r = 290;
  return (
    <g>
      <Glow x={CX} y={500} rx={480} o={0.5} />
      {range(n).map((i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2, on = i / n < 0.43 * k;
        const x1 = CX + Math.cos(a) * (r - 30), y1 = 500 + Math.sin(a) * (r - 30), x2 = CX + Math.cos(a) * (r + 30), y2 = 500 + Math.sin(a) * (r + 30);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? C.blue2 : C.dim} strokeWidth={on ? 9 : 6} strokeLinecap="round" opacity={on ? 1 : 0.6} />;
      })}
      {range(12).map((h) => { const a = (h / 12) * Math.PI * 2 - Math.PI / 2; return <circle key={h} cx={CX + Math.cos(a) * (r + 70)} cy={500 + Math.sin(a) * (r + 70)} r={3} fill="#9AA6BC" />; })}
      <line x1={CX} y1={500} x2={CX + Math.cos(u * 0.9 - Math.PI / 2) * 200} y2={500 + Math.sin(u * 0.9 - Math.PI / 2) * 200} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      <T x={CX} y={530} s={110} w={800} c="#fff">{`${Math.round(43 * k)}%`}</T>
      <T x={CX} y={575} s={18} w={700} c="#9AA6BC" ls={5}>OF DAILY ACTIONS</T>
      {['REPEATED ALMOST DAILY', 'SAME SETTING', 'MIND ELSEWHERE'].map((s, i) => <Pill key={s} x={[400, CX, 1520][i]} y={[300, 120, 300][i]} text={s} s={17} blue={i === 2} o={f(0.35 + i * 0.12, 0.5 + i * 0.12, snap)} />)}
      <Cite text="WOOD, QUINN & KASHY · J. PERS. SOC. PSYCHOL. · 2002" o={f(0.1, 0.3)} />
    </g>
  );
};

/** the surroundings fire a cue that reaches the orb before the decision bubble can appear */
export const BeforeDecide: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), pulse = f(0.15, 0.45, inOut), act = f(0.45, 0.6, snap), late = f(0.65, 0.8, snap);
  return (
    <g>
      <Floor />
      {/* surroundings: desk, lamp, phone, door */}
      <g opacity={f(0, 0.15)}>
        <rect x={260} y={F - 170} width={360} height={14} rx={6} fill="none" stroke="#fff" strokeWidth={3} />
        <line x1={290} y1={F - 156} x2={290} y2={F} stroke="#fff" strokeWidth={3} /><line x1={590} y1={F - 156} x2={590} y2={F} stroke="#fff" strokeWidth={3} />
        <path d={`M330,${F - 170} V${F - 290} L400,${F - 330}`} fill="none" stroke="#fff" strokeWidth={3} /><path d={`M380,${F - 345} L440,${F - 310} L420,${F - 290} Z`} fill="#fff" opacity={0.8} />
        <g transform={`translate(520 ${F - 200})`}><rect x={-22} y={-34} width={44} height={68} rx={8} fill={INK} stroke={C.blue2} strokeWidth={3} /><Glow x={0} y={0} rx={70} o={0.4 + 0.6 * Math.abs(Math.sin(u * 4))} /></g>
        <rect x={1500} y={F - 360} width={200} height={360} rx={6} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
      </g>
      <T x={440} y={F + 60} s={18} w={700} c="#9AA6BC" ls={5}>YOUR SURROUNDINGS</T>
      {pulse > 0 && pulse < 1 && <circle cx={520} cy={F - 200} r={pulse * 560} fill="none" stroke={C.blue2} strokeWidth={6 * (1 - pulse)} opacity={1 - pulse} />}
      <Orb x={1080} u={u} blue={act > 0.5} hop={act * (1 - late)} tag={act > 0.5 ? 'AUTOPILOT' : undefined} />
      <g opacity={late} transform={`translate(1250 ${F - 260})`}>
        <rect x={-110} y={-40} width={220} height={80} rx={40} fill={INK} stroke={C.dim} strokeWidth={3} strokeDasharray="6 6" />
        <T x={0} y={9} s={22} w={800} c={C.dim} ls={4}>DECIDE?</T>
      </g>
      <Pill x={CX} y={130} text="BEFORE YOU'VE DECIDED ANYTHING" o={f(0.55, 0.7, snap)} blue />
    </g>
  );
};

/* ====================================================================== PART 1: REPETITION */

/** three tiny actions on a precision scale that reads zero */
export const Singles: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const it: [string, string][] = [['book', '10 PAGES'], ['skill', '1 SKIPPED WORKOUT'], ['phone', '1 AFTERNOON SCROLLING']];
  return (
    <g>
      <Floor />
      {it.map(([ic, lab], i) => {
        const a = 0.05 + i * 0.22, k = f(a, a + 0.15, snap), x = 520 + i * 440;
        const on = f(a + 0.1, a + 0.2);
        return (
          <g key={i} opacity={clamp(k * 2)}>
            <rect x={x - 150} y={F - 70} width={300} height={70} rx={10} fill={INK} stroke="#fff" strokeWidth={3} />
            <rect x={x - 70} y={F - 52} width={140} height={34} rx={6} fill="#0F1A2E" stroke={C.blue} strokeWidth={2} />
            <T x={x} y={F - 26} s={24} w={800} c={C.blue2}>{on > 0.5 ? '0.00' : (hash(u * 40 + i) * 0.04).toFixed(2)}</T>
            <g transform={`translate(${x} ${lerp(F - 400, F - 150, k)})`}><Icon k={ic} x={0} y={0} s={2.2} /></g>
            <T x={x} y={F + 50} s={18} w={700} c="#9AA6BC" ls={4}>{lab}</T>
          </g>
        );
      })}
      <Pill x={CX} y={160} text="ON ITS OWN: INSIGNIFICANT" o={f(0.7, 0.82, snap)} />
    </g>
  );
};

/** the orb runs the same loop again and again; each pass deepens a glowing groove between SITUATION and ACTION */
export const Groove: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), laps = f(0.1, 0.95, (x) => x) * 7, lap = Math.floor(laps), q = laps - lap;
  const A = {x: 520, y: 480}, B = {x: 1400, y: 480};
  const path = `M${A.x},${A.y} C${A.x + 200},${A.y - 260} ${B.x - 200},${B.y - 260} ${B.x},${B.y} C${B.x - 200},${B.y + 260} ${A.x + 200},${A.y + 260} ${A.x},${A.y}`;
  const w = 2 + Math.min(7, lap) * 2.6;
  const ang = q * Math.PI * 2;
  // parametric approximation of the loop
  const ox = lerp(A.x, B.x, 0.5 - 0.5 * Math.cos(ang)), oy = 480 - Math.sin(ang) * 195;
  return (
    <g>
      <path d={path} fill="none" stroke={C.blue} strokeWidth={w * 3} opacity={0.18} />
      <path d={path} fill="none" stroke={C.blue2} strokeWidth={w} opacity={0.85} />
      <Node x={A.x} y={A.y} label="SITUATION" k={f(0, 0.12, snap)} r={86} pulse={q < 0.08 ? 1 - q / 0.08 : 0} />
      <Node x={B.x} y={B.y} label="ACTION" k={f(0.05, 0.17, snap)} r={86} blue pulse={Math.abs(q - 0.5) < 0.08 ? 1 - Math.abs(q - 0.5) / 0.08 : 0} />
      <g transform={`translate(${ox} ${oy})`}><circle r={60} fill="url(#mHalo)" /><circle r={22} fill="url(#mOrbW)" /></g>
      <Counter x={CX} y={830} label="REPETITIONS" value={`${lap}`} o={f(0.1, 0.2)} />
      <Pill x={CX} y={130} text={lap >= 4 ? 'LINK GETS STRONGER' : 'SAME SITUATION · SAME ACTION'} o={f(0.15, 0.3, snap)} blue={lap >= 4} />
    </g>
  );
};

/** 96 volunteers as a grid of dots, each rating automaticity daily */
export const Volunteers: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = Math.round(f(0.05, 0.5) * 96), day = Math.floor(f(0.5, 0.95, (x) => x) * 84);
  return (
    <g>
      <Glow x={CX} y={520} rx={720} ry={360} o={0.35} />
      {range(96).map((i) => {
        const cx = 420 + (i % 16) * 72, cy = 300 + Math.floor(i / 16) * 72, on = i < n;
        const lvl = clamp(day / (18 + hash(i) * 120));
        return <g key={i} opacity={on ? 1 : 0}>
          <circle cx={cx} cy={cy} r={22} fill="none" stroke={C.dim} strokeWidth={3} />
          <circle cx={cx} cy={cy} r={22} fill="none" stroke={C.blue2} strokeWidth={4} pathLength={1} strokeDasharray={`${lvl} 1`} transform={`rotate(-90 ${cx} ${cy})`} />
          <circle cx={cx} cy={cy} r={6} fill="#fff" opacity={0.5 + 0.5 * lvl} />
        </g>;
      })}
      <Counter x={430} y={150} a="start" label="VOLUNTEERS" value={`${n}`} o={f(0.02, 0.1)} />
      <Counter x={1490} y={150} a="end" label="DAY" value={`${day}`} blue o={f(0.5, 0.6)} />
      <Pill x={CX} y={830} text="ONE NEW DAILY BEHAVIOUR · AUTOMATICITY RATED EVERY DAY" s={17} o={f(0.2, 0.35, snap)} />
      <Cite text="LALLY ET AL. · UCL · EUR. J. SOC. PSYCHOL. · 2010" o={f(0.05, 0.2)} />
    </g>
  );
};

/** automaticity curve that levels off around day 66, with the 18-day to projected 254-day range */
export const Plateau: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.55, inOut), rng = f(0.55, 0.85, inOut);
  const x0 = 300, y0 = 760, w = 1320, h = 460, X = (day: number) => x0 + (day / 260) * w;
  const curve = (day: number) => 1 - Math.exp(-day / 22);
  const pts = range(61).map((i) => { const dd = (i / 60) * 260 * k; return `${X(dd)},${y0 - curve(dd) * h * 0.92}`; }).join(' ');
  const cur = 260 * k;
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
      <line x1={x0} y1={y0} x2={x0} y2={y0 - h} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
      <T x={x0 - 20} y={y0 - h + 10} s={16} w={700} c="#9AA6BC" ls={4} a="end">AUTO</T>
      <polyline points={pts} fill="none" stroke={C.blue2} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={X(cur)} cy={y0 - curve(cur) * h * 0.92} r={12} fill="#fff" />
      <g opacity={f(0.3, 0.42, snap)}>
        <line x1={X(66)} y1={y0} x2={X(66)} y2={y0 - h} stroke="#fff" strokeWidth={2} strokeDasharray="6 8" />
        <Pill x={X(66)} y={y0 - h - 30} text="DAY 66 · AVERAGE" blue />
      </g>
      <g opacity={rng}>
        <line x1={X(18)} y1={y0 + 70} x2={X(18 + (84 - 18) * rng)} y2={y0 + 70} stroke={C.blue2} strokeWidth={10} strokeLinecap="round" />
        <line x1={X(84)} y1={y0 + 70} x2={X(84 + (254 - 84) * rng)} y2={y0 + 70} stroke={C.blue2} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round" />
        <T x={X(18)} y={y0 + 120} s={20} w={800} c="#fff" ls={3}>18 DAYS</T>
        <T x={X(254)} y={y0 + 120} s={20} w={800} c={C.blue2} ls={3}>~254 (PROJECTED)</T>
      </g>
      <Counter x={1560} y={210} a="end" label="DAY" value={`${Math.round(cur)}`} o={f(0.05, 0.15)} />
      <Cite text="LALLY ET AL. · 2010" o={f(0, 0.15)} />
    </g>
  );
};

/** a decision is stamped once; a pattern keeps redrawing itself */
export const DecisionPattern: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), st = f(0.08, 0.2, snap);
  return (
    <g>
      <Floor />
      <g transform={`translate(560 470) rotate(-6) scale(${lerp(1.6, 1, st)})`} opacity={st}>
        <rect x={-210} y={-80} width={420} height={160} rx={14} fill="none" stroke="#fff" strokeWidth={5} />
        <T x={0} y={18} s={56} w={800} c="#fff" ls={8}>DECISION</T>
      </g>
      <T x={560} y={650} s={20} w={700} c="#9AA6BC" ls={5} o={f(0.2, 0.3)}>MADE ONCE</T>
      <line x1={CX} y1={260} x2={CX} y2={700} stroke="#fff" strokeOpacity={0.2} strokeWidth={2} />
      <g transform="translate(1380 470)">
        {range(6).map((i) => { const ph = (u * 0.5 + i / 6) % 1; return <circle key={i} r={40 + ph * 170} fill="none" stroke={C.blue2} strokeWidth={4 * (1 - ph) + 1} opacity={(1 - ph) * f(0.3, 0.45)} />; })}
        <g transform={`rotate(${u * 90})`}><path d="M-70,0 A70,70 0 1 1 0,70" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={f(0.3, 0.45)} /><path d="M0,70 l-18,-6 l12,18 z" fill="#fff" opacity={f(0.3, 0.45)} /></g>
        <circle r={22} fill="url(#mOrbB)" opacity={f(0.3, 0.45)} />
      </g>
      <T x={1380} y={760} s={20} w={700} c={C.blue2} ls={5} o={f(0.45, 0.55)}>KEEPS MAKING ITSELF</T>
      <Pill x={CX} y={130} text="ON AUTOPILOT: NO DECISION NEEDED" o={f(0.0, 0.12, snap)} />
    </g>
  );
};

/** ten pages a night stacking into a shelf of books; twenty minutes a day filling an hours bar */
export const Accumulate: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.08, 0.55, inOut), h = f(0.55, 0.92, inOut);
  const pages = 3650 * k, books = Math.min(12, Math.floor(pages / 300));
  return (
    <g>
      <Floor />
      {range(books).map((i) => <g key={i} transform={`translate(${300 + i * 58} ${F})`}><rect x={0} y={-180 - (i % 3) * 22} width={48} height={180 + (i % 3) * 22} rx={4} fill={INK} stroke={i % 4 === 0 ? C.blue2 : '#fff'} strokeWidth={3} /><line x1={10} y1={-150 - (i % 3) * 22} x2={38} y2={-150 - (i % 3) * 22} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} /></g>)}
      <Counter x={300} y={300} a="start" label="10 PAGES A NIGHT" value={`${fmt(pages)} pages`} o={f(0.05, 0.15)} />
      <T x={300} y={430} s={22} w={700} c={C.blue2} ls={4} a="start" o={f(0.3, 0.4)}>{`≈ ${books} BOOKS A YEAR`}</T>
      <g opacity={f(0.5, 0.6)}>
        <rect x={1150} y={F - 480} width={130} height={480} rx={14} fill={INK} stroke="#fff" strokeWidth={3} />
        <rect x={1158} y={F - 8 - 464 * h} width={114} height={464 * h} rx={10} fill="url(#qBlueV)" />
        <Glow x={1215} y={F - 470 * h} rx={120} ry={60} o={h} />
        <Counter x={1340} y={F - 380} a="start" label="20 MIN A DAY" value={`${Math.round(121.7 * h)} hours`} blue />
      </g>
    </g>
  );
};

/** small daily leaks filling a jar of cost; an hour a night pouring into a screen */
export const Leak: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.9, inOut), money = 3 * 365 * k, hours = 365 * k;
  return (
    <g>
      <Floor />
      <g transform="translate(560 0)">
        <path d={`M-140,${F - 360} V${F - 20} Q-140,${F} -120,${F} H120 Q140,${F} 140,${F - 20} V${F - 360}`} fill={INK} stroke="#fff" strokeWidth={3} />
        <rect x={-132} y={F - 8 - 340 * k} width={264} height={340 * k} rx={8} fill="url(#qBlueV)" opacity={0.7} />
        {range(6).map((i) => { const ph = (u * 1.1 + i / 6) % 1; return <circle key={i} cx={(hash(i) - 0.5) * 80} cy={lerp(F - 520, F - 40 - 340 * k, ph)} r={9} fill={C.blue2} opacity={Math.sin(ph * Math.PI)} />; })}
        <T x={0} y={F - 560} s={20} w={800} c="#9AA6BC" ls={4}>£3 A DAY</T>
        <Counter x={0} y={F + 50} label="A YEAR" value={`£${fmt(money)}`} s={52} />
      </g>
      <g transform="translate(1360 0)">
        <rect x={-120} y={F - 420} width={240} height={420} rx={26} fill={INK} stroke={C.blue2} strokeWidth={3} />
        <Glow x={0} y={F - 210} rx={200} o={0.5 + 0.3 * Math.sin(u * 6)} />
        {range(7).map((i) => <rect key={i} x={-90} y={F - 390 + ((i * 60 + u * 140) % 380)} width={180} height={40} rx={8} fill="#fff" opacity={0.12} />)}
        <T x={0} y={F - 450} s={20} w={800} c="#9AA6BC" ls={4}>1 HOUR A NIGHT</T>
        <Counter x={0} y={F + 50} label="A YEAR" value={`${fmt(hours)} h`} s={52} blue />
      </g>
      <Pill x={CX} y={130} text={k > 0.85 ? 'THE TOTAL ISN’T TRIVIAL' : 'EACH ONE IS TRIVIAL'} o={f(0.05, 0.15, snap)} blue={k > 0.85} />
    </g>
  );
};

/** not always exponential: a straight line held for years still ends somewhere very different */
export const StraightLine: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), x0 = 300, y0 = 780, w = 1320, k1 = f(0.05, 0.35, inOut), cross = f(0.35, 0.45), k2 = f(0.45, 0.95, inOut);
  const exp = range(41).map((i) => { const q = (i / 40) * k1; return `${x0 + q * w},${y0 - (Math.exp(q * 4) - 1) / (Math.exp(4) - 1) * 560}`; }).join(' ');
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
      {['YEAR 1', 'YEAR 3', 'YEAR 5'].map((s, i) => <T key={s} x={x0 + [0.2, 0.6, 1][i] * w} y={y0 + 40} s={18} w={700} c="#9AA6BC" ls={3}>{s}</T>)}
      <polyline points={exp} fill="none" stroke={C.dim} strokeWidth={4} strokeDasharray="10 10" opacity={1 - cross * 0.4} />
      <Draw d={`M${x0 + w * 0.62},${y0 - 300} L${x0 + w * 0.78},${y0 - 140}`} k={cross} w={6} c={C.dim} />
      <T x={x0 + w * 0.84} y={y0 - 360} s={20} w={800} c={C.dim} ls={4} o={cross}>NOT ALWAYS</T>
      <line x1={x0} y1={y0} x2={x0 + w * k2} y2={y0 - 380 * k2} stroke={C.blue2} strokeWidth={7} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={x0 + w * k2} y2={y0 - 20 * k2} stroke="#fff" strokeOpacity={0.5} strokeWidth={4} strokeLinecap="round" />
      {k2 > 0.95 && <g><Draw d={`M${x0 + w + 30},${y0 - 380} V${y0 - 20}`} k={f(0.9, 1)} w={3} c="#fff" /><T x={x0 + w + 50} y={y0 - 190} s={20} w={800} c={C.blue2} ls={3} a="start">VERY</T><T x={x0 + w + 50} y={y0 - 160} s={20} w={800} c={C.blue2} ls={3} a="start">DIFFERENT</T></g>}
      <Pill x={CX} y={130} text="MOST HABITS ADD UP IN A FAIRLY STRAIGHT LINE" o={f(0.42, 0.55, snap)} />
    </g>
  );
};

/* ====================================================================== PART 2: IDENTITY */

/** the orb's reflection below the floor is built from the actions it repeats */
export const Reflection: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), k = f(0.15, 0.85, inOut), n = Math.floor(k * 18);
  return (
    <g>
      <Floor />
      <Orb x={CX} u={u} />
      <g opacity={0.9}>
        {range(n).map((i) => { const a = (i / 18) * Math.PI * 2 + u * 0.3; return <circle key={i} cx={CX + Math.cos(a) * (70 + (i % 3) * 22)} cy={F + 120 + Math.sin(a) * (40 + (i % 3) * 12)} r={6} fill={C.blue2} />; })}
        <circle cx={CX} cy={F + 120} r={36 * k} fill="url(#mOrbB)" opacity={k} />
        <Glow x={CX} y={F + 120} rx={160} ry={90} o={k * 0.8} />
      </g>
      <Pill x={CX - 420} y={F - 60} text="WHAT YOU DO" o={f(0.05, 0.2, snap)} />
      <Pill x={CX + 420} y={F + 120} text="WHAT YOU BELIEVE ABOUT YOURSELF" blue o={f(0.4, 0.55, snap)} />
    </g>
  );
};

/** self-perception: a lens observes the orb's actions and writes notes */
export const Observer: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const notes = ['GOT UP ON TIME', 'READ 10 PAGES', 'FINISHED THE REPORT'];
  return (
    <g>
      <Floor />
      <Orb x={620} u={u} hop={0.3} />
      <g transform="translate(1260 400)" opacity={f(0.02, 0.15)}>
        <circle r={130} fill={INK} stroke="#fff" strokeWidth={4} />
        {range(6).map((i) => <path key={i} d={`M0,0 L${Math.cos(i + u * 0.4) * 120},${Math.sin(i + u * 0.4) * 120}`} stroke={C.blue} strokeOpacity={0.4} strokeWidth={2} />)}
        <circle r={56} fill="url(#mOrbB)" /><circle r={18} fill={INK} />
        <Glow x={0} y={0} rx={240} o={0.5} />
      </g>
      <Draw d={`M1140,450 Q900,560 700,${F - 60}`} k={f(0.1, 0.3)} w={2} c={C.blue2} o={0.6} />
      {notes.map((s, i) => <g key={s} opacity={f(0.3 + i * 0.15, 0.42 + i * 0.15, snap)} transform={`translate(1460 ${620 + i * 70})`}><Check x={-20} y={0} k={f(0.35 + i * 0.15, 0.45 + i * 0.15)} s={0.8} c={C.blue2} /><T x={10} y={8} s={22} w={700} c="#fff" a="start" ls={3}>{s}</T></g>)}
      <Pill x={CX} y={130} text="WE LEARN WHO WE ARE BY WATCHING WHAT WE DO" o={f(0.05, 0.18, snap)} />
      <Cite text="SELF-PERCEPTION THEORY · BEM · 1972" o={f(0.1, 0.25)} />
    </g>
  );
};

/** promises kept drop into an EVIDENCE jar; kept or broken, the jar fills */
export const EvidenceJar: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), neg = !!P.neg, n = 9;
  const fill = f(0.15, 0.85);
  return (
    <g>
      <Floor />
      <g transform="translate(1180 0)">
        <path d={`M-170,${F - 420} V${F - 20} Q-170,${F} -150,${F} H150 Q170,${F} 170,${F - 20} V${F - 420}`} fill={INK} stroke="#fff" strokeWidth={3} />
        <rect x={-162} y={F - 8 - 380 * fill} width={324} height={380 * fill} rx={10} fill={neg ? '#1A2130' : 'url(#qBlueV)'} opacity={0.75} />
        {!neg && <Glow x={0} y={F - 200} rx={300} o={fill * 0.8} />}
        <T x={0} y={F - 450} s={22} w={800} c={neg ? '#9AA6BC' : C.blue2} ls={6}>EVIDENCE</T>
      </g>
      {range(n).map((i) => {
        const a = 0.08 + i * 0.08, k = f(a, a + 0.12, inOut), x = lerp(460, 1180 + (hash(i) - 0.5) * 200, k), y = lerp(F - 300, F - 60 - fill * 300, Math.pow(k, 2)) - Math.sin(k * Math.PI) * 140;
        return <g key={i} opacity={k > 0 && k < 1 ? 1 : 0}>{neg ? <Cross x={x} y={y} k={1} c="#9AA6BC" /> : <Check x={x} y={y} k={1} c="#fff" />}</g>;
      })}
      <Orb x={420} u={u} dim={neg ? 0.5 : 0} />
      <Pill x={CX} y={130} text={neg ? 'EXPECTATION: WHEN IT GETS HARD, I STOP' : 'KEPT PROMISES → SELF-TRUST'} o={f(0.6, 0.75, snap)} blue={!neg} />
    </g>
  );
};

/** a DIFFICULTY block: one orb learns to climb steps over it, the other learns to go around */
export const Difficulty: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.1, 0.6, inOut), b = f(0.45, 0.95, inOut);
  const steps = (x: number) => range(5).map((i) => <rect key={i} x={x - 120 - (5 - i) * 32} y={F - 44 * (i + 1)} width={(5 - i) * 32} height={44} fill="none" stroke={C.blue2} strokeWidth={2} opacity={a > i / 5 ? 1 : 0.15} />);
  return (
    <g>
      <Floor />
      <line x1={CX} y1={220} x2={CX} y2={F + 60} stroke="#fff" strokeOpacity={0.18} strokeWidth={2} />
      <g>
        <rect x={420} y={F - 220} width={240} height={220} rx={10} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={540} y={F - 100} s={20} w={800} c="#fff" ls={4}>DIFFICULTY</T>
        {steps(540)}
        <Orb x={lerp(240, 540, clamp(a * 1.3))} y={F - 220 * clamp((lerp(240, 540, clamp(a * 1.3)) - 260) / 160)} u={u} s={0.8} blue />
        <Pill x={540} y={300} text="PART OF THE WORK" blue o={f(0.4, 0.55, snap)} />
      </g>
      <g>
        <rect x={1260} y={F - 220} width={240} height={220} rx={10} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={1380} y={F - 100} s={20} w={800} c="#fff" ls={4}>DIFFICULTY</T>
        <Draw d={`M1100,${F} Q1100,${F + 110} 1380,${F + 110} Q1660,${F + 110} 1660,${F}`} k={b} w={3} c={C.dim} />
        <Orb x={b < 0.5 ? lerp(1100, 1380, b * 2) : lerp(1380, 1660, b * 2 - 1)} y={F + Math.sin(b * Math.PI) * 110} u={u} s={0.8} dim={0.5} />
        <Pill x={1380} y={300} text="AVOIDANCE BECOMES NORMAL" o={f(0.8, 0.92, snap)} />
      </g>
    </g>
  );
};

/** a long record of day dots: one cross doesn't change the trend */
export const Record: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = 60, k = f(0.05, 0.75, (x) => x) * n;
  return (
    <g>
      <Glow x={CX} y={480} rx={800} ry={260} o={0.35} />
      {range(n).map((i) => {
        const x = 300 + (i % 20) * 69, y = 330 + Math.floor(i / 20) * 120, on = i < k, miss = i === 23;
        return <g key={i} opacity={on ? 1 : 0.15}>
          <rect x={x - 26} y={y - 26} width={52} height={52} rx={10} fill={INK} stroke={miss ? C.dim : C.blue2} strokeWidth={2} />
          {on && (miss ? <Cross x={x} y={y} k={1} s={0.8} c="#9AA6BC" /> : <Check x={x} y={y} k={1} s={0.8} />)}
        </g>;
      })}
      <g opacity={f(0.3, 0.4)} transform={`translate(${300 + 3 * 69} ${330 + 120})`}><circle r={48} fill="none" stroke="#9AA6BC" strokeWidth={2} strokeDasharray="5 6" /><T x={0} y={-62} s={16} w={700} c="#9AA6BC" ls={3}>A BAD DAY</T></g>
      <Pill x={CX} y={760} text="ONE ACTION DOESN’T DEFINE YOU" o={f(0.25, 0.38, snap)} />
      <Pill x={CX} y={840} text="REPEATED ACTIONS BECOME A RECORD" o={f(0.6, 0.72, snap)} blue />
    </g>
  );
};

/** generic three-node loop with a travelling pulse; speed ramps; optional reverse */
export const Loop3: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), labels: string[] = P.labels, icons: string[] | undefined = P.icons, r = 300;
  const pos = (i: number) => { const a = -Math.PI / 2 + (i * Math.PI * 2) / 3; return {x: CX + Math.cos(a) * r * 1.25, y: 500 + Math.sin(a) * r}; };
  const speed = P.ramp ? 0.3 + f(0.2, 0.95, inOut) * 1.4 : 0.45;
  const rev = P.reverse && u > d * 0.65;
  const ph = ((u * speed) % 1) * (rev ? -1 : 1);
  const a = -Math.PI / 2 + ph * Math.PI * 2;
  return (
    <g>
      <ellipse cx={CX} cy={500} rx={r * 1.25} ry={r} fill="none" stroke={C.blue} strokeOpacity={0.4} strokeWidth={3} strokeDasharray="4 12" />
      {range(3).map((i) => { const A = pos(i), B = pos((i + 1) % 3); const s = rev ? -1 : 1; return <g key={i} opacity={f(0.1 + i * 0.12, 0.25 + i * 0.12)}><Flow x1={s > 0 ? A.x : B.x} y1={s > 0 ? A.y : B.y} x2={s > 0 ? B.x : A.x} y2={s > 0 ? B.y : A.y} u={u} k={1} sp={speed} /></g>; })}
      <g transform={`translate(${CX + Math.cos(a) * r * 1.25} ${500 + Math.sin(a) * r})`} opacity={f(0.45, 0.55)}><circle r={50} fill="url(#mHalo)" /><circle r={14} fill="#fff" /></g>
      {labels.map((l, i) => { const q = pos(i); const near = Math.abs(((ph * 3 - i) % 3 + 3) % 3) < 0.25; return <Node key={l} x={q.x} y={q.y} label={l} ic={icons?.[i]} k={f(0.05 + i * 0.12, 0.2 + i * 0.12, snap)} blue={i === (P.hi ?? 2)} pulse={near ? 1 : 0} r={P.icons ? 70 : 92} />; })}
      {P.label && <Pill x={CX} y={500} text={rev ? P.label2 ?? P.label : P.label} o={f(0.5, 0.62, snap)} blue={rev} />}
      {P.cite && <Cite text={P.cite} o={f(0.1, 0.2)} />}
    </g>
  );
};

/* ====================================================================== PART 3: WHY BAD HABITS STICK */

/** a knot of tangled line that tightens: knowing vs stopping */
export const Knot: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.6, inOut), tight = f(0.5, 0.95, inOut);
  const pts = range(240).map((i) => { const q = i / 239, a = q * Math.PI * 2 * 5; const R = lerp(320, 150, tight) * (0.6 + 0.4 * Math.sin(q * 13 + u * 0.6)); return `${CX + Math.cos(a) * R * 1.3 + Math.sin(q * 9) * 40},${500 + Math.sin(a * 1.07) * R * 0.8}`; }).join(' ');
  return (
    <g>
      <Glow x={CX} y={500} rx={500} o={0.4} />
      <polyline points={pts} fill="none" stroke="#fff" strokeWidth={4} pathLength={1} strokeDasharray={`${k} 1`} opacity={0.9} />
      <line x1={200} y1={500} x2={CX - 420} y2={500} stroke="#fff" strokeWidth={4} opacity={k} />
      <line x1={CX + 420} y1={500} x2={1720} y2={500} stroke={C.blue2} strokeWidth={4} opacity={k} />
      <T x={200} y={460} s={20} w={800} c="#fff" ls={5} a="start" o={f(0.1, 0.2)}>YOU KNOW</T>
      <T x={1720} y={460} s={20} w={800} c={C.blue2} ls={5} a="end" o={f(0.3, 0.4)}>YOU STOP?</T>
      <Pill x={CX} y={870} text="WHY IS IT SO HARD TO STOP?" o={f(0.4, 0.55, snap)} blue />
    </g>
  );
};

/** a constellation of cues around the orb, each lighting up and firing a line into it */
export const Cues: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const cs: [string, string, number, number][] = [['house', 'A PLACE', 380, 300], ['cal', 'A TIME', 760, 210], ['skill', 'A MOOD', 1160, 210], ['gear', 'THE PEOPLE AROUND YOU', 1540, 300], ['phone', 'THE PHONE LIGHTS UP', 420, 650], ['flat', 'SOFA AFTER DINNER', 1500, 650]];
  return (
    <g>
      <Orb x={CX} y={620} u={u} blue={f(0.85, 0.95) > 0.5} />
      {cs.map(([ic, lab, x, y], i) => {
        const a = 0.05 + i * 0.12, k = f(a, a + 0.1, snap), fire = f(a + 0.06, a + 0.16, inOut);
        const lit = Math.max(0, 1 - Math.abs(u / d - (a + 0.08)) * 8);
        return <g key={lab} opacity={clamp(k * 1.5)}>
          <line x1={x} y1={y} x2={lerp(x, CX, fire)} y2={lerp(y, 574, fire)} stroke={C.blue2} strokeWidth={2 + lit * 3} opacity={0.35 + lit * 0.6} />
          <Node x={x} y={y} label={lab} ic={ic} k={k} r={52} pulse={lit} blue={lit > 0.3} />
        </g>;
      })}
      <g opacity={f(0.78, 0.88)}><T x={CX} y={420} s={20} w={800} c="#9AA6BC" ls={5}>A FLICKER OF BOREDOM</T><path d={`M${CX - 90},445 ${range(18).map((i) => `L${CX - 90 + i * 10},${445 + Math.sin(i * 1.5 + u * 8) * 8}`).join(' ')}`} fill="none" stroke="#9AA6BC" strokeWidth={2} /></g>
      <Pill x={CX} y={120} text="THE CUE" blue o={f(0, 0.1, snap)} />
    </g>
  );
};

/** reward arrives now as one bright spike; cost is spread as thin dust over years */
export const RewardCost: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), x0 = 260, y0 = 640, w = 1400, sp = f(0.08, 0.25, snap), dust = f(0.35, 0.9, inOut);
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} />
      <T x={x0} y={y0 + 44} s={18} w={700} c="#fff" ls={4} a="start">NOW</T><T x={x0 + w} y={y0 + 44} s={18} w={700} c="#9AA6BC" ls={4} a="end">YEARS LATER</T>
      <g transform={`translate(${x0 + 70} ${y0})`}>
        <rect x={-30} y={-420 * sp} width={60} height={420 * sp} rx={8} fill="url(#qBlueV)" />
        <Glow x={0} y={-420 * sp} rx={160} o={sp} />
        {['RELIEF', 'NOVELTY', 'COMFORT'].map((s, i) => <Pill key={s} x={170} y={-380 + i * 64} text={s} s={16} blue o={f(0.15 + i * 0.06, 0.25 + i * 0.06, snap)} />)}
      </g>
      {range(80).map((i) => { const q = i / 80, x = x0 + 300 + q * (w - 330); return <rect key={i} x={x} y={y0 + 4} width={10} height={(10 + hash(i) * 20) * dust} fill="#9AA6BC" opacity={q < dust ? 0.6 : 0} />; })}
      <T x={x0 + 300 + (w - 330) / 2} y={y0 + 130} s={20} w={800} c="#9AA6BC" ls={5} o={f(0.5, 0.6)}>THE COST · SPREAD SO THIN YOU BARELY FEEL IT</T>
    </g>
  );
};

/** the gate of deliberation is bypassed: the cue line learns a shortcut straight to behaviour */
export const Bypass: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), by = f(0.3, 0.7, inOut), dim = f(0.55, 0.85);
  return (
    <g>
      <Node x={360} y={520} label="CUE" k={f(0, 0.1, snap)} r={80} />
      <Node x={1560} y={520} label="BEHAVIOUR" k={f(0.03, 0.13, snap)} r={96} blue />
      <g opacity={1 - dim * 0.75}>
        <path d="M440,500 Q700,240 960,240 Q1220,240 1480,500" fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="8 8" />
        <rect x={860} y={180} width={200} height={120} rx={14} fill={INK} stroke="#fff" strokeWidth={3} />
        <T x={960} y={250} s={22} w={800} c="#fff" ls={4}>DECIDE</T>
      </g>
      <line x1={440} y1={540} x2={lerp(440, 1464, by)} y2={540} stroke={C.blue2} strokeWidth={8} strokeLinecap="round" />
      <line x1={440} y1={540} x2={lerp(440, 1464, by)} y2={540} stroke={C.blue} strokeWidth={26} opacity={0.25} strokeLinecap="round" />
      {by > 0.98 && range(5).map((i) => { const q = (u * 1.2 + i / 5) % 1; return <circle key={i} cx={lerp(440, 1464, q)} cy={540} r={8} fill="#fff" opacity={Math.sin(q * Math.PI)} />; })}
      <Pill x={CX} y={680} text="THE BRAIN NO LONGER WAITS FOR A DECISION" o={f(0.62, 0.75, snap)} blue />
    </g>
  );
};

/** cinema: a bucket of week-old popcorn; habitual eaters eat about as much as fresh */
const Bucket: React.FC<{x: number; y: number; k: number; u: number; stale?: boolean}> = ({x, y, k, u, stale}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-80,-150 L80,-150 L60,0 L-60,0 Z" fill={INK} stroke="#fff" strokeWidth={3} />
    {range(5).map((i) => <line key={i} x1={-64 + i * 32} y1={-150} x2={-48 + i * 24} y2={0} stroke={C.blue2} strokeWidth={2} opacity={0.5} />)}
    {range(Math.round(14 * k)).map((i) => <circle key={i} cx={-62 + (i % 7) * 21} cy={-158 - Math.floor(i / 7) * 18 + Math.sin(u * 2 + i) * 2} r={13} fill={stale ? '#8A96AD' : '#E9EEF6'} />)}
  </g>
);
export const Popcorn: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), room = !!P.room;
  const eatF = f(0.15, 0.75, inOut), eatS = f(0.15, 0.75, inOut) * (room ? 0.45 : 0.95);
  return (
    <g>
      {!room ? <g>
        <rect x={360} y={150} width={1200} height={420} rx={10} fill="#0F1A2E" stroke={C.blue2} strokeWidth={3} />
        <rect x={360} y={150} width={1200} height={420} rx={10} fill="url(#rSheen)" opacity={0.6 + 0.3 * Math.sin(u * 3)} />
        <polygon points={`${CX - 40},150 ${CX + 40},150 ${CX + 620},${F + 40} ${CX - 620},${F + 40}`} fill="url(#mCone)" opacity={0.35} />
        <Pill x={CX} y={120} text="IN THE CINEMA" blue o={f(0, 0.1, snap)} />
      </g> : <g>
        <rect x={420} y={640} width={1080} height={22} rx={8} fill="none" stroke="#fff" strokeWidth={3} />
        <line x1={470} y1={662} x2={470} y2={F} stroke="#fff" strokeWidth={3} /><line x1={1450} y1={662} x2={1450} y2={F} stroke="#fff" strokeWidth={3} />
        <rect x={700} y={200} width={520} height={300} rx={10} fill="#0F1A2E" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
        <T x={CX} y={360} s={20} w={700} c="#9AA6BC" ls={5}>MUSIC VIDEOS</T>
        <Pill x={CX} y={120} text="IN A MEETING ROOM" o={f(0, 0.1, snap)} />
      </g>}
      <Floor />
      <Bucket x={660} y={room ? 638 : F} k={1 - eatF} u={u} />
      <Bucket x={1260} y={room ? 638 : F} k={1 - eatS} u={u} stale />
      <T x={660} y={F + 50} s={18} w={800} c="#fff" ls={4}>FRESH</T>
      <T x={1260} y={F + 50} s={18} w={800} c="#9AA6BC" ls={4}>7 DAYS OLD</T>
      <g transform="translate(1660 380)" opacity={f(0.2, 0.3)}>
        <T x={0} y={-40} s={16} w={700} c="#9AA6BC" ls={4}>EATEN</T>
        <rect x={-60} y={0} width={44} height={240} rx={6} fill={INK} stroke="#fff" strokeWidth={2} /><rect x={-56} y={236 - 232 * eatF} width={36} height={232 * eatF} rx={4} fill="#fff" />
        <rect x={16} y={0} width={44} height={240} rx={6} fill={INK} stroke="#fff" strokeWidth={2} /><rect x={20} y={236 - 232 * eatS} width={36} height={232 * eatS} rx={4} fill={C.blue2} />
      </g>
      {!room && <Pill x={1260} y={360} text="DIDN’T EVEN LIKE IT" s={16} o={f(0.6, 0.72, snap)} />}
      <Cite text="NEAL, WOOD, WU & KURLANDER · PERS. SOC. PSYCHOL. BULL. · 2011" o={f(0.05, 0.2)} />
    </g>
  );
};

/** terrain: the unhelpful option rolls downhill, the helpful one is uphill; feelings push the ball down */
export const Slope: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), roll = f(0.15, 0.6, inOut);
  const hill = (x: number) => 560 - 260 * Math.exp(-Math.pow((x - CX) / 330, 2));
  const bx = lerp(CX, 1640, roll), by = hill(bx) - 36;
  return (
    <g>
      <path d={`M140,${hill(140)} ${range(80).map((i) => { const x = 140 + i * 21; return `L${x},${hill(x)}`; }).join(' ')} L1820,${F} L140,${F} Z`} fill={INK} stroke="#fff" strokeWidth={3} />
      <Floor />
      <circle cx={bx} cy={by} r={34} fill="url(#mOrbW)" /><Glow x={bx} y={by} rx={90} o={0.6} blue={false} />
      <Pill x={1600} y={hill(1600) - 140} text="THE EASY, UNHELPFUL OPTION" s={16} o={f(0.3, 0.4, snap)} />
      <g opacity={f(0.05, 0.2)}><Draw d={`M380,${hill(380) - 50} Q600,${hill(600) - 140} 860,${hill(860) - 90}`} k={f(0.1, 0.4)} w={4} c={C.blue2} /><Pill x={420} y={hill(420) - 140} text="THE HELPFUL ONE TAKES EFFORT" s={16} blue /></g>
      {['STRESS', 'BOREDOM', 'TIREDNESS'].map((s, i) => { const k = f(0.55 + i * 0.1, 0.65 + i * 0.1, snap); return <g key={s} opacity={k} transform={`translate(${1060 + i * 150} ${180 + (1 - k) * -60})`}><path d="M0,0 V60 M-12,46 L0,62 L12,46" stroke="#9AA6BC" strokeWidth={3} fill="none" /><T x={0} y={-14} s={16} w={800} c="#9AA6BC" ls={4}>{s}</T></g>; })}
    </g>
  );
};

/** two lanes: intention travels in the deliberate lane; the habit runs on its own conveyor in the situation lane */
export const TwoLanes: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.6, inOut);
  return (
    <g>
      <rect x={200} y={230} width={1520} height={180} rx={20} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2} strokeDasharray="10 10" />
      <T x={230} y={210} s={18} w={800} c="#9AA6BC" ls={5} a="start">THE DELIBERATE MIND</T>
      <g transform={`translate(${lerp(300, 1050, k)} 320)`}><rect x={-120} y={-36} width={240} height={72} rx={36} fill={INK} stroke="#fff" strokeWidth={3} /><T x={0} y={8} s={22} w={800} c="#fff" ls={4}>INTENTION</T></g>
      {k > 0.95 && <T x={1350} y={330} s={20} w={700} c="#9AA6BC" ls={4}>… TOO LATE</T>}
      <rect x={200} y={560} width={1520} height={180} rx={20} fill="#0F1A2E" stroke={C.blue2} strokeWidth={3} />
      <T x={230} y={790} s={18} w={800} c={C.blue2} ls={5} a="start">THE SITUATION</T>
      {range(14).map((i) => { const x = 200 + ((i * 120 + u * 260) % 1520); return <g key={i}><rect x={x} y={630} width={70} height={40} rx={10} fill={C.blue} opacity={0.6} /><Check x={x + 35} y={650} k={1} s={0.6} /></g>; })}
      <T x={CX} y={560 - 24} s={20} w={800} c={C.blue2} ls={5} o={f(0.3, 0.4)}>HABIT</T>
      <Pill x={CX} y={130} text="KNOWING BETTER ISN’T ENOUGH" o={f(0.0, 0.12, snap)} />
    </g>
  );
};

/* ====================================================================== PART 4: ENVIRONMENT */

/** a maze whose walls slide: change the conditions and the orb's easiest path changes */
export const Maze: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), m = f(0.35, 0.6, inOut);
  const walls: [number, number, number, number][] = [[600, 260, 600, 640], [900, 380, 900, 820], [1200, 260, 1200, 640], [1500, 380, 1500, 820]];
  const path1 = 'M360,560 H540 V720 H840 V320 H1140 V720 H1440 V320 H1700';
  const path2 = 'M360,560 H1700';
  const run = f(0.6, 0.95, inOut);
  return (
    <g>
      <rect x={300} y={260} width={1460} height={560} rx={10} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
      {walls.map(([x1, y1, x2, y2], i) => <line key={i} x1={x1} y1={lerp(y1, i % 2 ? 820 : 260, m)} x2={x2} y2={lerp(y2, i % 2 ? 820 : 260, m) + (i % 2 ? 0 : 0)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />)}
      <path d={path1} fill="none" stroke={C.dim} strokeWidth={4} strokeDasharray="8 10" opacity={1 - m} />
      <Draw d={path2} k={m} w={6} c={C.blue2} />
      <circle cx={lerp(360, 1700, run)} cy={560} r={26} fill="url(#mOrbB)" /><Glow x={lerp(360, 1700, run)} y={560} rx={90} o={0.8} />
      <Pill x={CX} y={130} text={m > 0.5 ? 'NEW PATH OF LEAST RESISTANCE' : 'FIGHT THE BEHAVIOUR?'} o={f(0, 0.1, snap)} blue={m > 0.5} />
      <Pill x={CX} y={900} text="CHANGE THE CONDITIONS AROUND IT" o={f(0.4, 0.55, snap)} />
    </g>
  );
};

/** entertainment: one tap. work: three steps. the orb takes the shortest route */
export const OneTap: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), go = f(0.55, 0.85, inOut);
  return (
    <g>
      <Floor />
      <g transform={`translate(560 ${F - 260})`} opacity={f(0, 0.1)}>
        <rect x={-80} y={-140} width={160} height={260} rx={22} fill={INK} stroke={C.blue2} strokeWidth={4} />
        <Glow x={0} y={0} rx={180} o={0.5 + 0.4 * Math.abs(Math.sin(u * 3))} />
        {range(3).map((i) => { const ph = (u * 0.8 + i / 3) % 1; return <rect key={i} x={-60} y={-110 + ph * 200} width={120} height={36} rx={8} fill="#fff" opacity={0.35 * Math.sin(ph * Math.PI)} />; })}
        <T x={0} y={170} s={20} w={800} c={C.blue2} ls={5}>1 TAP</T>
      </g>
      <g transform={`translate(1380 ${F})`} opacity={f(0.1, 0.2)}>
        {range(3).map((i) => <rect key={i} x={-180 + i * 80} y={-90 - i * 90} width={360 - i * 160} height={90} fill="none" stroke="#fff" strokeWidth={3} />)}
        <rect x={-50} y={-360} width={100} height={70} rx={8} fill="none" stroke="#fff" strokeWidth={3} /><T x={0} y={-310} s={18} w={800} c="#fff" ls={3}>WORK</T>
        <T x={0} y={60} s={20} w={800} c="#fff" ls={5}>3 STEPS TO START</T>
      </g>
      <Orb x={lerp(CX, 700, go)} u={u} hop={go * (1 - go) * 3} />
      <Pill x={CX} y={130} text="THE EASIEST OPTION USUALLY WINS" o={f(0.5, 0.65, snap)} blue />
    </g>
  );
};

/** cafeteria: a dish slides ten inches further away; intake drops 8–16% */
export const Reach: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), mv = f(0.15, 0.4, inOut), drop = f(0.45, 0.9, inOut);
  return (
    <g>
      <Floor />
      <rect x={300} y={F - 240} width={1320} height={30} rx={10} fill={INK} stroke="#fff" strokeWidth={3} />
      <T x={360} y={F - 270} s={18} w={800} c="#9AA6BC" ls={5} a="start">SALAD BAR</T>
      {[560, 820].map((x, i) => <g key={i} transform={`translate(${x} ${F - 240})`}><path d="M-80,0 Q-80,-60 0,-60 Q80,-60 80,0 Z" fill="none" stroke="#fff" strokeWidth={3} /></g>)}
      <g transform={`translate(${lerp(1080, 1320, mv)} ${F - 240})`}><path d="M-80,0 Q-80,-60 0,-60 Q80,-60 80,0 Z" fill="none" stroke={C.blue2} strokeWidth={4} /><Glow x={0} y={-30} rx={120} ry={60} o={0.6} /></g>
      <g opacity={mv}>
        <line x1={1080} y1={F - 150} x2={1320} y2={F - 150} stroke={C.blue2} strokeWidth={3} />
        {range(11).map((i) => <line key={i} x1={1080 + i * 24} y1={F - 150} x2={1080 + i * 24} y2={F - (i % 5 === 0 ? 170 : 162)} stroke={C.blue2} strokeWidth={2} />)}
        <T x={1200} y={F - 110} s={20} w={800} c={C.blue2} ls={4}>≈ 10 INCHES</T>
      </g>
      <Counter x={CX} y={300} label="HOW MUCH PEOPLE ATE" value={`−${Math.round(lerp(0, 8, Math.min(1, drop * 1.6)))}${drop > 0.6 ? ` to ${Math.round(lerp(8, 16, (drop - 0.6) / 0.4))}` : ''}%`} o={f(0.42, 0.52)} blue />
      <Cite text="ROZIN ET AL. · JUDGM. DECIS. MAK. · 2011" o={f(0.05, 0.2)} />
    </g>
  );
};

/** visible reminders lower the effort of starting: an effort gauge falls as each one appears */
export const Reminders: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const it: [string, string][] = [['book', 'BOOK ON THE PILLOW'], ['skill', 'SHOES BY THE DOOR'], ['cal', 'DESK CLEARED THE NIGHT BEFORE']];
  const lvl = 1 - (f(0.15, 0.25) + f(0.4, 0.5) + f(0.65, 0.75)) * 0.27;
  return (
    <g>
      <Floor />
      {it.map(([ic, lab], i) => { const a = 0.1 + i * 0.25, k = f(a, a + 0.12, snap), x = 420 + i * 420; return <g key={lab} opacity={clamp(k * 2)} transform={`translate(${x} ${F - 160}) scale(${0.8 + 0.2 * k})`}><Glow x={0} y={0} rx={150} o={0.6} /><Icon k={ic} x={0} y={0} s={2.6} c={C.blue2} /><T x={0} y={130} s={17} w={800} c="#fff" ls={3}>{lab}</T></g>; })}
      <g transform="translate(1690 260)">
        <T x={0} y={-24} s={16} w={800} c="#9AA6BC" ls={4}>EFFORT TO START</T>
        <rect x={-40} y={0} width={80} height={460} rx={12} fill={INK} stroke="#fff" strokeWidth={3} />
        <rect x={-32} y={8 + 444 * (1 - lvl)} width={64} height={444 * lvl} rx={8} fill="#fff" opacity={0.8} />
      </g>
    </g>
  );
};

/** social norms: a crowd of small orbs drifts through one door; our orb follows */
export const Norms: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), go = f(0.1, 0.85, inOut);
  return (
    <g>
      <Floor />
      <rect x={1320} y={F - 300} width={170} height={300} rx={8} fill="none" stroke={C.blue2} strokeWidth={4} /><T x={1405} y={F - 320} s={18} w={800} c={C.blue2} ls={4}>REUSE THE TOWEL</T>
      <rect x={1600} y={F - 300} width={170} height={300} rx={8} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />
      {range(26).map((i) => { const q = clamp(go * 1.5 - hash(i) * 0.5), x = lerp(260 + hash(i * 3) * 700, 1405, q), y = lerp(F - 30 - hash(i * 7) * 260, F - 120, q); return <circle key={i} cx={x} cy={y} r={10 + hash(i) * 6} fill="#fff" opacity={(1 - q * 0.8) * 0.7} />; })}
      <Orb x={lerp(600, 1350, f(0.55, 0.95, inOut))} u={u} blue s={0.9} />
      <Counter x={420} y={200} a="start" label="MOST GUESTS" value="reuse theirs" s={48} o={f(0.1, 0.2)} />
      <Cite text="GOLDSTEIN, CIALDINI & GRISKEVICIUS · J. CONSUM. RES. · 2008" o={f(0.05, 0.2)} />
    </g>
  );
};

/** moving house: old cue lines snap, new home, a new path is easier to lay */
export const NewHome: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), snapK = f(0.25, 0.4, inOut), mv = f(0.3, 0.6, inOut), path = f(0.6, 0.9);
  return (
    <g>
      <Floor />
      <g opacity={1 - mv * 0.7}><Icon k="house" x={480} y={F - 90} s={4} /><T x={480} y={F + 50} s={18} w={800} c="#9AA6BC" ls={4}>OLD HOME</T></g>
      {['car', 'shop', 'phone'].map((ic, i) => { const x = 360 + i * 120, y = 300; return <g key={ic}><Icon k={ic} x={x} y={y} s={1.4} c="#9AA6BC" /><line x1={x} y1={y + 30} x2={lerp(x, 480, 1)} y2={F - 180} stroke="#9AA6BC" strokeWidth={2} strokeDasharray={snapK > 0.5 ? '4 30' : '0'} opacity={1 - snapK * 0.8} /></g>; })}
      <g opacity={mv}><Icon k="house" x={1400} y={F - 90} s={4} c={C.blue2} /><Glow x={1400} y={F - 90} rx={220} o={0.6} /><T x={1400} y={F + 50} s={18} w={800} c={C.blue2} ls={4}>JUST MOVED</T></g>
      <Draw d={`M1400,${F - 200} Q1500,320 1700,300`} k={path} w={4} c={C.blue2} />
      <Pill x={1700} y={260} text="GREENER HABITS" s={16} blue o={path} />
      <Orb x={lerp(700, 1150, mv)} u={u} s={0.85} />
      <Pill x={CX} y={130} text="OLD CUES WEAKEN" o={f(0.3, 0.45, snap)} />
      <Cite text="VERPLANKEN & ROY · J. ENVIRON. PSYCHOL. · 2016" o={f(0.05, 0.2)} />
    </g>
  );
};

/** willpower battery drains uphill; a redesigned ramp needs far less */
export const Willpower: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), a = f(0.05, 0.45, inOut), b = f(0.55, 0.95, inOut);
  const bat = (x: number, lvl: number, lab: string, blue: boolean) => (
    <g transform={`translate(${x} 240)`}>
      <rect x={-100} y={-40} width={200} height={80} rx={12} fill={INK} stroke="#fff" strokeWidth={3} /><rect x={100} y={-16} width={12} height={32} rx={3} fill="#fff" />
      <rect x={-92} y={-32} width={184 * lvl} height={64} rx={8} fill={blue ? C.blue2 : '#9AA6BC'} />
      <T x={0} y={80} s={16} w={800} c={blue ? C.blue2 : '#9AA6BC'} ls={4}>{lab}</T>
    </g>
  );
  return (
    <g>
      <Floor />
      <path d={`M260,${F} L760,${F - 360} L760,${F}`} fill={INK} stroke="#fff" strokeWidth={3} />
      <Orb x={lerp(300, 740, a)} y={lerp(F, F - 330, a)} u={u} s={0.75} dim={a * 0.4} />
      {bat(510, 1 - a * 0.85, 'WILLPOWER', false)}
      <path d={`M1160,${F} L1760,${F - 120} L1760,${F}`} fill={INK} stroke={C.blue2} strokeWidth={3} />
      <Orb x={lerp(1200, 1740, b)} y={lerp(F, F - 112, b)} u={u} s={0.75} blue />
      {bat(1460, 1 - b * 0.2, 'DESIGNED SURROUNDINGS', true)}
      <Pill x={CX} y={130} text="WILLPOWER ISN’T USELESS. IT’S EXPENSIVE." o={f(0.05, 0.18, snap)} />
    </g>
  );
};

/* ====================================================================== PART 5: BUILDING */

/** an ambitious bar shrinks to something small enough to repeat */
export const Shrink: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const rows: [string, string, number][] = [['AN HOUR AT THE GYM', '10 SQUATS', 0.1], ['A CHAPTER', 'A PAGE', 0.4]];
  return (
    <g>
      {rows.map(([big, small, a], i) => { const k = f(a + 0.12, a + 0.3, inOut), y = 330 + i * 230, w = lerp(1200, 220, k); return <g key={big} opacity={f(a, a + 0.08)}>
        <rect x={360} y={y} width={w} height={130} rx={18} fill={k > 0.9 ? 'url(#qBlueV)' : INK} stroke={k > 0.9 ? C.blue2 : '#fff'} strokeWidth={3} />
        <T x={360 + w / 2} y={y + 78} s={k > 0.5 ? 30 : 40} w={800} c="#fff" ls={4}>{k > 0.5 ? small : big}</T>
        {k > 0.9 && range(5).map((j) => <Check key={j} x={700 + j * 120} y={y + 65} k={f(a + 0.3 + j * 0.04, a + 0.36 + j * 0.04)} c={C.blue2} />)}
      </g>; })}
      <Pill x={CX} y={860} text="AT FIRST: REPETITION, NOT RESULTS" blue o={f(0.75, 0.88, snap)} />
    </g>
  );
};

/** habit stacking: a new block hooks onto an existing routine */
export const Stacking: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), hook = f(0.2, 0.45, snap), txt = f(0.5, 0.62);
  return (
    <g>
      <Floor />
      <g transform={`translate(640 ${F - 110})`}><rect x={-230} y={-80} width={460} height={160} rx={20} fill={INK} stroke="#fff" strokeWidth={3} /><Icon k="food" x={-150} y={0} s={1.4} /><T x={40} y={12} s={26} w={800} c="#fff" ls={3}>POUR COFFEE</T><T x={0} y={-100} s={16} w={700} c="#9AA6BC" ls={4}>EXISTING ROUTINE</T></g>
      <g transform={`translate(${lerp(1700, 1210, hook)} ${F - 110})`}><rect x={-260} y={-80} width={520} height={160} rx={20} fill="url(#qBlueV)" stroke={C.blue2} strokeWidth={3} /><T x={0} y={-8} s={24} w={800} c="#fff" ls={3}>WRITE DOWN</T><T x={0} y={28} s={24} w={800} c="#fff" ls={3}>TOMORROW’S PRIORITY</T><T x={0} y={-100} s={16} w={700} c={C.blue2} ls={4}>NEW HABIT</T></g>
      {hook > 0.95 && <g><circle cx={870} cy={F - 110} r={18} fill="#fff" /><Glow x={870} y={F - 110} rx={90} o={0.8} /></g>}
      <g opacity={txt}><T x={CX} y={300} s={56} w={800} c="#fff">AFTER I <tspan fill={C.blue2}>[CUE]</tspan>, I’LL <tspan fill={C.blue2}>[ACTION]</tspan></T></g>
      <Cite text="IMPLEMENTATION INTENTIONS · GOLLWITZER & SHEERAN · 2006 META-ANALYSIS" o={f(0.55, 0.7)} />
    </g>
  );
};

/** steps between the orb and START are removed one by one */
export const EasyStart: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), friction = !!P.friction;
  const labs: string[] = friction ? ['LOG OUT', 'PHONE IN ANOTHER ROOM'] : ['PREPARED THE NIGHT BEFORE', 'IN PLAIN SIGHT', 'NO EXTRA STEPS'];
  const n = labs.length;
  return (
    <g>
      <Floor />
      {friction ? <g>
        <g transform={`translate(1560 ${F - 200})`}><rect x={-60} y={-100} width={120} height={200} rx={18} fill={INK} stroke="#9AA6BC" strokeWidth={3} /><T x={0} y={150} s={18} w={800} c="#9AA6BC" ls={4}>THE UNHELPFUL OPTION</T></g>
        {labs.map((l, i) => { const k = f(0.15 + i * 0.25, 0.3 + i * 0.25, snap); return <g key={l} opacity={k} transform={`translate(${1100 + i * 200} ${F - 160 + (1 - k) * -200})`}><rect x={-20} y={-160} width={40} height={320} rx={8} fill={INK} stroke={C.blue2} strokeWidth={3} /><T x={0} y={-190} s={16} w={800} c={C.blue2} ls={3}>{l}</T></g>; })}
        <Orb x={lerp(520, 960, f(0.6, 0.9, inOut))} u={u} hop={0.4} />
        <Pill x={CX} y={130} text="ADD FRICTION WHERE YOU WANT LESS" o={f(0.05, 0.18, snap)} />
      </g> : <g>
        {labs.map((l, i) => { const gone = f(0.15 + i * 0.22, 0.3 + i * 0.22, inOut), h = 70 * (i + 1); return <g key={l}><rect x={760 + i * 200} y={F - h * (1 - gone)} width={160} height={h * (1 - gone)} fill={INK} stroke="#fff" strokeWidth={3} opacity={1 - gone} /><Pill x={840 + i * 200} y={F - 260 - i * 50} text={l} s={15} blue o={gone} /></g>; })}
        <g transform={`translate(1600 ${F - 60})`}><rect x={-110} y={-50} width={220} height={100} rx={50} fill="url(#qBlueV)" /><T x={0} y={10} s={28} w={800} c="#fff" ls={6}>START</T><Glow x={0} y={0} rx={200} o={0.5 + 0.3 * Math.sin(u * 4)} /></g>
        <Orb x={lerp(420, 1440, f(0.75, 0.98, inOut))} u={u} blue />
        <Pill x={CX} y={130} text="MAKE THE FIRST STEP EASY" o={f(0.05, 0.18, snap)} blue />
      </g>}
    </g>
  );
};

/** a simple calendar of ticks with a few gaps: awareness, not perfection */
export const Tracker: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), n = 35, k = f(0.05, 0.8, (x) => x) * n, gaps = P.gaps ?? [9, 22];
  return (
    <g>
      <rect x={560} y={210} width={800} height={600} rx={22} fill={INK} stroke="#fff" strokeWidth={3} />
      <T x={600} y={262} s={20} w={800} c="#9AA6BC" ls={5} a="start">THIS MONTH</T>
      {range(n).map((i) => { const x = 640 + (i % 7) * 106, y = 340 + Math.floor(i / 7) * 96, on = i < k, gap = gaps.includes(i); return <g key={i}><rect x={x - 34} y={y - 34} width={68} height={68} rx={12} fill="none" stroke={gap && on ? '#9AA6BC' : C.dim} strokeWidth={2} />{on && !gap && <Check x={x} y={y} k={clamp(k - i)} c={C.blue2} />}{on && gap && P.back && i + 1 < k && <circle cx={x} cy={y} r={6} fill="#9AA6BC" />}</g>; })}
      <Pill x={CX} y={890} text={P.text ?? 'AWARENESS, NOT A PERFECT STREAK'} blue o={f(0.5, 0.62, snap)} />
    </g>
  );
};

/** a chain of days: one miss is absorbed, the chain continues; two misses in a row is what breaks it */
export const Chain: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.85, (x) => x) * 16;
  return (
    <g>
      <Floor o={0.3} />
      {range(16).map((i) => { const x = 230 + i * 98, miss = i === 6, on = i < k; return <g key={i} opacity={on ? 1 : 0.15}>
        {i > 0 && <line x1={x - 98 + 30} y1={500} x2={x - 30} y2={500} stroke={miss || i === 7 ? '#9AA6BC' : C.blue2} strokeWidth={6} strokeDasharray={miss || i === 7 ? '6 8' : '0'} />}
        <circle cx={x} cy={500} r={30} fill={miss ? INK : 'url(#mOrbB)'} stroke={miss ? '#9AA6BC' : C.blue2} strokeWidth={3} />
        {miss && on && <Cross x={x} y={500} k={1} s={0.9} c="#9AA6BC" />}
      </g>; })}
      <g opacity={f(0.45, 0.55)}><Pill x={230 + 7 * 98} y={400} text="CAME BACK" s={16} blue /></g>
      <Pill x={CX} y={680} text="ONE MISS DOESN’T BREAK IT" o={f(0.35, 0.5, snap)} />
      <Pill x={CX} y={760} text="DON’T LET ONE BECOME SEVERAL" blue o={f(0.65, 0.78, snap)} />
      <Cite text="LALLY ET AL. · 2010" o={f(0.1, 0.25)} />
    </g>
  );
};

/** megastudy: 61,293 members; 54 approaches; one lights up */
export const Megastudy: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = f(0.05, 0.4, inOut) * 61293, hi = f(0.6, 0.72, snap);
  return (
    <g>
      <Counter x={CX} y={180} label="GYM MEMBERS" value={fmt(n)} s={72} o={f(0.02, 0.1)} />
      {range(54).map((i) => { const x = 420 + (i % 18) * 63, y = 420 + Math.floor(i / 18) * 90, win = i === 31, k = f(0.3 + i * 0.004, 0.4 + i * 0.004, snap);
        return <g key={i} opacity={k * (win ? 1 : 1 - hi * 0.6)} transform={`translate(${x} ${y}) scale(${win ? 1 + hi * 0.5 : 1})`}><rect x={-24} y={-30} width={48} height={60} rx={8} fill={win && hi > 0.5 ? 'url(#qBlueV)' : INK} stroke={win ? C.blue2 : '#fff'} strokeWidth={2} />{win && <Glow x={0} y={0} rx={90} o={hi} />}</g>; })}
      <T x={CX} y={720} s={18} w={700} c="#9AA6BC" ls={5} o={f(0.35, 0.45)}>54 DIFFERENT APPROACHES</T>
      <Pill x={CX} y={800} text="A SMALL REWARD FOR COMING BACK AFTER A MISSED WORKOUT" blue o={hi} s={18} />
      <Cite text="MILKMAN ET AL. · NATURE · 2021" o={f(0.05, 0.2)} />
    </g>
  );
};

/** a tall overhaul tower wobbles and falls; small blocks keep stacking with returns */
export const Overhaul: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), fall = f(0.2, 0.45, inOut), grow = f(0.45, 0.95, (x) => x) * 9;
  return (
    <g>
      <Floor />
      <g transform={`translate(640 ${F}) rotate(${fall * 64 + Math.sin(u * 9) * 2 * (1 - fall)})`}>
        {range(9).map((i) => <rect key={i} x={-90 + (i % 2) * 14} y={-60 * (i + 1)} width={180} height={56} rx={6} fill={INK} stroke="#9AA6BC" strokeWidth={3} />)}
      </g>
      <T x={560} y={F + 90} s={18} w={800} c="#9AA6BC" ls={4}>THE OVERHAUL</T>
      {range(Math.floor(grow)).map((i) => <rect key={i} x={1290} y={F - 46 * (i + 1)} width={140} height={42} rx={6} fill="url(#qBlueV)" stroke={C.blue2} strokeWidth={2} />)}
      <T x={1360} y={F + 50} s={18} w={800} c={C.blue2} ls={4}>ORDINARY DAYS</T>
      <Pill x={CX} y={130} text="BUILT ON ORDINARY DAYS, AND ON RETURNING" blue o={f(0.6, 0.72, snap)} />
    </g>
  );
};

/* ====================================================================== PART 6: TWO PATTERNS */

/** two orbs side by side; the same 24-hour clock above both */
export const Twins: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <Orb x={720} u={u} tag="A" o={f(0, 0.12)} />
      <Orb x={1200} u={u + 1} tag="B" o={f(0.08, 0.2)} />
      <g transform="translate(960 330)" opacity={f(0.3, 0.45)}>
        <circle r={110} fill={INK} stroke="#fff" strokeWidth={3} />
        {range(24).map((i) => { const a = (i / 24) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 90} y1={Math.sin(a) * 90} x2={Math.cos(a) * 102} y2={Math.sin(a) * 102} stroke="#fff" strokeWidth={2} />; })}
        <line x1={0} y1={0} x2={Math.cos(u * 1.4) * 80} y2={Math.sin(u * 1.4) * 80} stroke={C.blue2} strokeWidth={4} strokeLinecap="round" />
        <T x={0} y={160} s={18} w={800} c="#9AA6BC" ls={5}>THE SAME 24 HOURS</T>
      </g>
      <Pill x={CX} y={130} text="SIMILAR JOBS · SIMILAR EVENINGS" o={f(0.15, 0.28, snap)} />
    </g>
  );
};

/** one orb's evening routine: actions drop in as glowing tiles and build a step */
export const Routine: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), b = !!P.b;
  const acts: [string, string][] = b ? [['phone', 'SCROLLS'], ['cal', 'DELAYS HARD WORK'], ['bag', 'WHAT FEELS GOOD NOW']] : [['skill', 'LEARNS A SKILL'], ['house', 'WALKS'], ['book', 'HARD TASK FIRST']];
  return (
    <g>
      <Floor />
      <Orb x={b ? 1400 : 520} u={u} blue={!b} dim={b ? 0.4 : 0} tag={b ? 'B' : 'A'} />
      {acts.map(([ic, lab], i) => { const a = 0.1 + i * 0.22, k = f(a, a + 0.14, snap), x = b ? 1080 - i * 300 : 820 + i * 300;
        return <g key={lab} opacity={clamp(k * 2)} transform={`translate(${x} ${b ? F - 120 : F - 120 - i * 80})`}>
          <rect x={-135} y={-60} width={270} height={120} rx={18} fill={b ? INK : 'url(#qBlueV)'} stroke={b ? '#9AA6BC' : C.blue2} strokeWidth={3} />
          <Icon k={ic} x={0} y={-12} s={1.3} c="#fff" /><T x={0} y={42} s={15} w={800} c="#fff" ls={3}>{lab}</T>
        </g>; })}
      <Pill x={CX} y={130} text={b ? 'THE SAME HALF HOUR, SPENT ELSEWHERE' : 'HALF AN HOUR, MOST EVENINGS'} blue={!b} o={f(0.02, 0.15, snap)} />
    </g>
  );
};

/** the two lines over time: overlap at a week and a month, separate after a year and five years */
export const Diverge: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), x0 = 260, y0 = 620, w = 1380;
  const stage = P.stage ?? 0; // 0 week/month, 1 year, 2 five years, 3 uneven start
  const span = [0.2, 0.55, 1, 1][stage];
  const k = f(0.05, 0.6, inOut) * span + [0, 0.2, 0.55, 0][stage] * (1 - f(0.05, 0.6, inOut));
  const ka = Math.max(k, stage === 3 ? f(0.05, 0.7, inOut) : 0);
  const kk = stage === 3 ? ka : Math.max(k, [0, 0.2, 0.55, 0][stage]);
  const off = stage === 3 ? 60 : 0;
  const A = (q: number) => y0 - off - Math.pow(q, 1.15) * 360 - Math.sin(q * 18) * 6;
  const B = (q: number) => y0 + off * 0.6 - Math.pow(q, 1.15) * 30 + Math.sin(q * 14) * 6;
  const pts = (fn: (q: number) => number) => range(80).map((i) => { const q = (i / 79) * kk; return `${x0 + q * w},${fn(q)}`; }).join(' ');
  const marks: [number, string][] = [[0.02, '1 WEEK'], [0.08, '1 MONTH'], [0.2, '1 YEAR'], [1, '5 YEARS']];
  return (
    <g>
      <line x1={x0} y1={y0 + 40} x2={x0 + w} y2={y0 + 40} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
      {stage !== 3 && marks.map(([q, s]) => <g key={s} opacity={q <= kk + 0.001 ? 1 : 0.25}><line x1={x0 + q * w} y1={y0 + 30} x2={x0 + q * w} y2={y0 + 50} stroke="#fff" strokeWidth={2} /><T x={x0 + q * w} y={y0 + 84} s={16} w={700} c="#9AA6BC" ls={3}>{s}</T></g>)}
      <polyline points={pts(B)} fill="none" stroke="#9AA6BC" strokeWidth={5} strokeLinejoin="round" />
      <polyline points={pts(A)} fill="none" stroke={C.blue2} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={x0 + kk * w} cy={A(kk)} r={14} fill="url(#mOrbB)" /><Glow x={x0 + kk * w} y={A(kk)} rx={80} o={0.8} />
      <circle cx={x0 + kk * w} cy={B(kk)} r={12} fill="#9AA6BC" />
      {stage === 0 && <Pill x={CX} y={130} text="YOU COULDN’T TELL THEM APART" o={f(0.3, 0.45, snap)} />}
      {stage === 1 && <Counter x={x0 + kk * w - 20} y={A(kk) - 120} a="end" label="HOURS OF PRACTICE" value={`${Math.round(lerp(10, 150, f(0.05, 0.7, inOut)))}+`} blue o={f(0.2, 0.3)} />}
      {stage === 2 && ['DIFFERENT OPPORTUNITIES', 'DIFFERENT BELIEFS', 'DIFFERENT HEALTH'].map((s, i) => <Pill key={s} x={x0 + w - 200} y={140 + i * 60} text={s} s={16} blue o={f(0.55 + i * 0.1, 0.65 + i * 0.1, snap)} />)}
      {stage === 3 && <g><Pill x={CX} y={120} text="NOT GUARANTEED" o={f(0.05, 0.18, snap)} /><Pill x={CX} y={190} text="CIRCUMSTANCES & LUCK ARE NEVER EQUAL" s={16} o={f(0.2, 0.32, snap)} /><Pill x={x0 + w - 220} y={A(kk) - 70} text="REPETITION BENDS THE LINE" s={16} blue o={f(0.6, 0.75, snap)} /></g>}
    </g>
  );
};

/* ====================================================================== CONCLUSION */

/** thousands of ordinary day dots condense into one luminous path */
export const Thousands: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.8, inOut), n = 420;
  return (
    <g>
      {range(n).map((i) => {
        const sx = hash(i * 1.3) * W, sy = hash(i * 2.7) * H, q = i / n;
        const tx = lerp(260, 1680, q), ty = 760 - Math.pow(q, 1.3) * 480 + Math.sin(q * 30) * 6;
        const kk = clamp(k * 1.4 - hash(i) * 0.4);
        return <circle key={i} cx={lerp(sx, tx, kk)} cy={lerp(sy, ty, kk)} r={2 + hash(i * 5) * 2.5} fill={q > 0.85 ? C.blue2 : '#fff'} opacity={0.4 + 0.6 * kk} />;
      })}
      <Glow x={1680} y={280} rx={220} o={k} />
      <Pill x={CX} y={900} text="NOT ONE DRAMATIC MOMENT · THOUSANDS OF ORDINARY ONES" o={f(0.5, 0.62, snap)} s={17} />
    </g>
  );
};

/** a searchlight sweeps three things to look at */
export const LookAt: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), sw = f(0.05, 0.9, inOut);
  const it: [string, string][] = [['cal', 'THE FIRST HOUR OF YOUR DAY'], ['skill', 'WHERE YOUR ATTENTION GOES'], ['shield', 'WHAT YOU DO WHEN IT’S UNCOMFORTABLE']];
  const lx = lerp(360, 1560, sw);
  return (
    <g>
      <Floor />
      <polygon points={`${CX - 30},-40 ${CX + 30},-40 ${lx + 220},${F} ${lx - 220},${F}`} fill="url(#mCone)" opacity={0.8} />
      {it.map(([ic, lab], i) => { const x = 360 + i * 600, lit = clamp(1 - Math.abs(lx - x) / 300); return <g key={lab} transform={`translate(${x} ${F - 150})`} opacity={0.3 + lit * 0.7}>
        <Glow x={0} y={0} rx={170} o={lit} /><Icon k={ic} x={0} y={0} s={2.4} c={lit > 0.5 ? C.blue2 : '#fff'} /><T x={0} y={120} s={18} w={800} c="#fff" ls={3}>{lab}</T></g>; })}
      <Pill x={CX} y={130} text="LOOK AT WHAT YOU REPEAT" blue o={f(0, 0.12, snap)} />
    </g>
  );
};

/** three single changes light three rings */
export const OneChange: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const it = ['CHANGE ONE CUE', 'MAKE ONE ACTION SMALLER', 'COME BACK AFTER ONE MISSED DAY'];
  return (
    <g>
      {it.map((s, i) => { const a = 0.12 + i * 0.25, k = f(a, a + 0.12, snap), x = 400 + i * 560; return <g key={s} opacity={clamp(k * 1.5)} transform={`translate(${x} 480) scale(${0.8 + 0.2 * k})`}>
        <circle r={120} fill="none" stroke={C.blue2} strokeWidth={5} pathLength={1} strokeDasharray={`${f(a, a + 0.2)} 1`} transform="rotate(-90)" />
        <Glow x={0} y={0} rx={220} o={0.5 * k} /><T x={0} y={26} s={80} w={800} c="#fff">1</T>
        <T x={0} y={200} s={19} w={800} c="#fff" ls={3}>{s}</T>
      </g>; })}
      <Pill x={CX} y={130} text="YOU DON’T HAVE TO CHANGE EVERYTHING" o={f(0, 0.1, snap)} />
    </g>
  );
};

export const HABIT_SCENES: Record<string, React.FC<SP>> = {
  FutureLine, SmallThings, AmbitionScale, DayRing, BeforeDecide, Singles, Groove, Volunteers, Plateau, DecisionPattern, Accumulate, Leak,
  StraightLine, Reflection, Observer, EvidenceJar, Difficulty, Record, Loop3, Knot, Cues, RewardCost, Bypass, Popcorn, Slope, TwoLanes,
  Maze, OneTap, Reach, Reminders, Norms, NewHome, Willpower, Shrink, Stacking, EasyStart, Tracker, Chain, Megastudy, Overhaul, Twins,
  Routine, Diverge, Thousands, LookAt, OneChange,
};
