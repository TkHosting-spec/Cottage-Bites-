import React from 'react';
import {C, clamp, hash, inOut, lerp, out, p, range, snap} from '../quiet/kit';
import {Coin, Icon, SP} from './Scenes';

/**
 * Visual-metaphor library (v4) — the client's reference genre: one glowing character on a floor line acting out every
 * sentence with glowing objects; tiny pill labels and small counters instead of text cards. Our character is an orb
 * (no human figures, project rule). Stage is 1920×1080, floor at y = 820. Times are fractions of the beat (f(a, b)).
 */
const F = 820;
const CX = 960;
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const lin = (x: number) => x;
const gbp = (v: number) => '£' + Math.round(v).toLocaleString('en-GB');
const useF = (u: number, d: number) => (a: number, b: number, e: (x: number) => number = out) => p(u, a * d, b * d, e);

const T: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; children: React.ReactNode}> = ({x, y, s, w = 700, c = C.silver, a = 'middle', ls = 0, o = 1, children}) => (
  <text x={x} y={y} fontFamily={SANS} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o}>{children}</text>
);
export const Pill: React.FC<{x: number; y: number; text: string; o?: number; blue?: boolean; s?: number}> = ({x, y, text, o = 1, blue, s = 18}) => {
  if (o <= 0.01) return null;
  const w = text.length * s * 0.66 + 44;
  return (
    <g opacity={clamp(o)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * clamp(o)})`}>
      <rect x={-w / 2} y={-s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={blue ? C.blue : '#E9EEF6'} />
      <T x={0} y={s * 0.36} s={s} w={800} c={blue ? '#fff' : '#0B0E14'} ls={s * 0.14}>{text}</T>
    </g>
  );
};
const Counter: React.FC<{x: number; y: number; label: string; value: string; o?: number; blue?: boolean; s?: number}> = ({x, y, label, value, o = 1, blue, s = 64}) => (
  <g opacity={o}>
    <T x={x} y={y} s={18} w={700} c={blue ? C.blue2 : '#9AA6BC'} ls={5}>{label}</T>
    <T x={x} y={y + s * 1.05} s={s} w={800} c="#fff">{value}</T>
  </g>
);
const Floor: React.FC<{x0?: number; x1?: number; y?: number; o?: number}> = ({x0 = -300, x1 = 2220, y = F, o = 1}) => (
  <line x1={x0} y1={y} x2={x1} y2={y} stroke="#fff" strokeOpacity={0.55 * o} strokeWidth={2.5} />
);
/** the protagonist: a glowing orb that hops, leans and reacts */
export const Orb: React.FC<{x: number; y?: number; u: number; s?: number; blue?: boolean; o?: number; hop?: number; tag?: string; dim?: number}> = ({x, y = F, u, s = 1, blue, o = 1, hop = 0, tag, dim = 0}) => {
  const bob = Math.sin(u * 2.4 + x * 0.01) * 4 + hop * -Math.abs(Math.sin(u * 6)) * 26;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx={46} ry={8} fill="#fff" opacity={0.16} />
      <g transform={`translate(0 ${bob})`}>
        <circle cy={-46} r={92} fill={blue ? 'url(#qGlow)' : 'url(#mHalo)'} opacity={0.9 - dim * 0.6} />
        <circle cy={-46} r={38} fill={blue ? 'url(#mOrbB)' : 'url(#mOrbW)'} opacity={1 - dim * 0.55} />
        {tag && <Pill x={0} y={-118} text={tag} s={15} blue={blue} />}
      </g>
    </g>
  );
};
const Draw: React.FC<{d: string; k: number; w?: number; c?: string; o?: number; dash?: string}> = ({d, k, w = 4, c = '#fff', o = 1}) => (
  k <= 0 ? null : <path d={d} pathLength={1} strokeDasharray={`${k} 1`} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);
const Box: React.FC<{x: number; y: number; w: number; h: number; o?: number; blue?: boolean; r?: number; fill?: string}> = ({x, y, w, h, o = 1, blue, r = 14, fill = '#0B0E14'}) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={blue ? C.blue2 : '#fff'} strokeWidth={3} opacity={o} />
);
const coins = (n: number, x: number, y: number, r = 22, dx = 0) => range(n).map((i) => <Coin key={i} x={x + (i % 2) * dx} y={y - i * r * 0.55} r={r} />);

/* ============================================================ chapter + title cards */
export const Chapter: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <rect x={CX - 360} y={-40} width={720} height={14} rx={7} fill="#fff" opacity={0.9 * f(0, 0.15)} />
      <polygon points={`${CX - 330},-26 ${CX + 330},-26 ${CX + 700},${F} ${CX - 700},${F}`} fill="url(#mCone)" opacity={f(0.05, 0.3)} />
      <Pill x={CX} y={300} text={P.n ? `CHAPTER ${P.n}` : P.kicker ?? 'A DOCUMENTARY'} o={f(0.1, 0.3, snap)} blue />
      <g opacity={f(0.18, 0.4)} transform={`translate(0 ${(1 - f(0.18, 0.45)) * 30})`}>
        <T x={CX} y={440} s={P.l2 ? 92 : 104} w={800} c="#fff" ls={2}>{P.l1}</T>
        {P.l2 && <T x={CX} y={545} s={92} w={800} c={C.blue2} ls={2}>{P.l2}</T>}
      </g>
      <Orb x={lerp(-200, CX, f(0.2, 0.7, inOut))} u={u} hop={1 - f(0.6, 0.75)} />
    </g>
  );
};

/* ============================================================ intro */
/** a paycheck card doubling above the orb */
export const Paycheck: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), k = f(0.15, 0.75, inOut), v = lerp(P.from ?? 30000, P.to ?? 60000, k), sc = 1 + k * (P.grow ?? 0.5);
  return (
    <g>
      <Floor />
      <Orb x={760} u={u} hop={f(0.7, 0.8) * (1 - f(0.85, 0.95))} />
      <g transform={`translate(1150 470) scale(${sc})`} opacity={f(0, 0.15)}>
        <Box x={-190} y={-110} w={380} h={220} />
        <T x={-160} y={-62} s={16} c="#9AA6BC" a="start" ls={4}>PAYSLIP</T>
        <line x1={-160} y1={-40} x2={60} y2={-40} stroke="#fff" strokeOpacity={0.4} strokeWidth={3} />
        <line x1={-160} y1={-16} x2={20} y2={-16} stroke="#fff" strokeOpacity={0.25} strokeWidth={3} />
        <T x={160} y={70} s={52} w={800} c="#fff" a="end">{gbp(v)}</T>
      </g>
      {P.q && <g opacity={f(0.78, 0.9, snap)}><circle cx={760} cy={F - 200} r={34} fill="#0B0E14" stroke="#fff" strokeWidth={3} /><T x={760} y={F - 186} s={40} w={800}>?</T></g>}
      <Counter x={CX} y={130} label={P.label ?? 'SALARY'} value={`×${(v / (P.from ?? 30000)).toFixed(1)}`} o={f(0.1, 0.25)} />
    </g>
  );
};

/** lifestyle upgrades orbiting the orb (Quiet2 tiles) */
export const Orbiting: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const items: [string, string][] = P.items ?? [['flat', 'BIGGER FLAT'], ['car', 'CAR ON FINANCE'], ['plane', 'HOLIDAYS'], ['sub', 'SUBSCRIPTIONS'], ['food', 'EATING OUT']];
  return (
    <g>
      <Floor />
      {items.map(([k, l], i) => {
        const o = f(0.08 + i * 0.13, 0.2 + i * 0.13, snap), ang = u * 0.55 + (i / items.length) * Math.PI * 2;
        const x = CX + Math.cos(ang) * 430, y = 470 + Math.sin(ang) * 170;
        return o > 0 ? <g key={l} opacity={clamp(o)} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * clamp(o)})`}>
          <Box x={-70} y={-70} w={140} h={140} r={18} />
          <Icon k={k} x={0} y={-12} s={1.6} c="#fff" />
          <T x={0} y={44} s={13} w={700} c="#9AA6BC" ls={2}>{l}</T>
        </g> : null;
      })}
      <Orb x={CX} u={u} />
      {P.counter && <Counter x={CX} y={110} label={P.counter} value={gbp(lerp(0, P.total ?? 1160, f(0.1, 0.8, lin))) + ' / mo'} o={f(0.05, 0.2)} />}
    </g>
  );
};

/** a "feel wealthy" gauge stuck near empty while the salary counter climbs */
export const Gauge: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), a = -80 + 20 * Math.sin(u * 3) * (1 - f(0.6, 0.9)) + (P.to ?? 25) * f(0.1, 0.5);
  return (
    <g>
      <Floor />
      <path d={`M${CX - 260},560 A260,260 0 0 1 ${CX + 260},560`} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${CX - 260},560 A260,260 0 0 1 ${CX - 180},380`} fill="none" stroke={C.blue2} strokeWidth={22} strokeLinecap="round" />
      <line x1={CX} y1={560} x2={CX + Math.sin((a * Math.PI) / 180) * 220} y2={560 - Math.cos((a * Math.PI) / 180) * 220} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
      <circle cx={CX} cy={560} r={18} fill="#fff" />
      <Pill x={CX} y={640} text={P.label ?? 'FEELING WEALTHY'} o={f(0.1, 0.25)} />
      <Orb x={CX - 520} u={u} dim={0.2} />
      <Counter x={CX + 520} y={420} label="SALARY" value={gbp(lerp(30000, 60000, f(0.05, 0.7, lin)))} o={f(0.05, 0.2)} />
    </g>
  );
};

/** orb hops up a staircase of labelled steps */
export const Stairs: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const labels: string[] = P.labels ?? ['PROMOTION', 'PAY RISE', 'BETTER JOB'];
  const n = labels.length, sw = 300, sh = 110, x0 = CX - (n * sw) / 2;
  const step = Math.min(n, f(0.1, 0.85, lin) * n), si = Math.floor(step), fr = step - si;
  const ox = x0 + sw * 0.5 + Math.min(si, n - 1) * sw + (si < n ? fr * sw : 0) - (si >= n ? sw : 0);
  const oy = F - (si + (si < n ? Math.sin(fr * Math.PI) * 0.6 + fr : 0)) * sh;
  return (
    <g>
      <Floor />
      <path d={`M${x0 - 200},${F} ` + labels.map((_, i) => `H${x0 + i * sw} V${F - (i + 1) * sh}`).join(' ') + ` H${x0 + n * sw + 200}`} fill="none" stroke="#fff" strokeWidth={3} />
      {labels.map((l, i) => <Pill key={l} x={x0 + i * sw + sw / 2} y={F - (i + 1) * sh - 150} text={l} s={16} o={f(0.1 + (i / n) * 0.75, 0.2 + (i / n) * 0.75, snap)} blue={i === n - 1} />)}
      <Orb x={Math.min(ox, x0 + n * sw - sw / 2)} y={Math.max(F - n * sh, oy)} u={u} />
    </g>
  );
};

/** month-end balance resetting every month */
export const MonthLoop: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), m = Math.floor(f(0, 1, lin) * 6), ph = (f(0, 1, lin) * 6) % 1;
  const bal = ph < 0.2 ? lerp(212, 3400 + m * 300, ph / 0.2) : lerp(3400 + m * 300, 212, (ph - 0.2) / 0.8);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX - 160} 330)`}>
        <Box x={0} y={0} w={320} h={300} />
        <rect x={0} y={0} width={320} height={70} rx={14} fill="#fff" />
        <T x={160} y={48} s={34} w={800} c="#0B0E14" ls={6}>{months[m % 7]}</T>
        <T x={160} y={200} s={66} w={800} c="#fff">{gbp(bal)}</T>
        <T x={160} y={260} s={16} c="#9AA6BC" ls={4}>BALANCE</T>
      </g>
      <Orb x={CX - 420} u={u} />
      <Pill x={CX} y={720} text={P.label ?? 'STRANGELY FAMILIAR'} o={f(0.55, 0.65, snap)} />
    </g>
  );
};

/** three glowing chapter icons for the documentary agenda */
export const Agenda: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const it: [string, string][] = P.items ?? [['chart', 'INCOME VS WEALTH'], ['skill', 'PSYCHOLOGY'], ['gear', 'HABITS']];
  return (
    <g>
      <Floor />
      {it.map(([k, l], i) => { const x = CX + (i - 1) * 420, o = f(0.1 + i * 0.25, 0.25 + i * 0.25, snap); return (
        <g key={l} opacity={clamp(o)} transform={`translate(${x} 470) scale(${0.7 + 0.3 * clamp(o)})`}>
          <circle r={110} fill="url(#mHalo)" opacity={0.5} />
          <circle r={84} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
          <Icon k={k} x={0} y={0} s={2.4} c="#fff" />
          <Pill x={0} y={150} text={l} s={16} />
        </g>
      ); })}
      <Orb x={lerp(CX - 420, CX + 420, f(0.15, 0.85, inOut))} u={u} />
    </g>
  );
};

/** fork in the road: earn more vs build wealth */
export const Fork: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), k = f(0.05, 0.4, inOut);
  return (
    <g>
      <Floor x1={CX - 100} />
      <Draw d={`M${CX - 100},${F} C${CX + 100},${F} ${CX + 200},${F - 240} ${CX + 520 * N},${F - 300}`} k={k} w={3} />
      <Draw d={`M${CX - 100},${F} C${CX + 100},${F} ${CX + 200},${F + 0} ${CX + 620 * N},${F}`} k={k} w={3} />
      <g transform={`translate(${CX + 560 * N} ${F - 300})`} opacity={f(0.3, 0.45, snap)}><line x1={0} y1={0} x2={0} y2={-120} stroke="#fff" strokeWidth={3} /><Pill x={0} y={-140} text={P.a ?? 'EARN MORE'} /></g>
      <g transform={`translate(${CX + 640 * N} ${F})`} opacity={f(0.4, 0.55, snap)}><line x1={0} y1={0} x2={0} y2={-120} stroke={C.blue2} strokeWidth={3} /><Pill x={0} y={-140} text={P.b ?? 'BUILD WEALTH'} blue /></g>
      <Orb x={lerp(CX - 600 * N, CX - 140, f(0.0, 0.5, inOut))} u={u} />
      {P.q && <g opacity={f(0.6, 0.7, snap)}><T x={CX - 140} y={F - 170} s={44} w={800}>?</T></g>}
    </g>
  );
};

/** coins pour in the top; most leak out; few stay */
export const Bucket: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), lvl = f(0.2, 1, lin) * (P.keep ?? 0.18);
  return (
    <g>
      <Floor />
      <path d={`M${CX - 170},380 L${CX - 130},760 H${CX + 130} L${CX + 170},380`} fill="none" stroke="#fff" strokeWidth={4} />
      <clipPath id="mbk"><path d={`M${CX - 170},380 L${CX - 130},760 H${CX + 130} L${CX + 170},380 Z`} /></clipPath>
      <rect x={CX - 180} y={760 - 380 * lvl} width={360} height={380 * lvl} fill="url(#qBlueV)" opacity={0.8} clipPath="url(#mbk)" />
      {range(14).map((i) => { const ph = (u * 0.9 + i / 14) % 1; return <Coin key={i} x={CX - 60 + hash(i) * 120} y={lerp(120, 700, ph)} r={18} o={Math.sin(ph * Math.PI) * f(0.05, 0.15)} />; })}
      {[0, 1, 2].map((j) => range(5).map((i) => { const ph = (u * 1.2 + i / 5 + j * 0.33) % 1; return <circle key={`${j}-${i}`} cx={CX - 120 + j * 120 + ph * (j - 1) * 60} cy={765 + ph * 200} r={6} fill={C.blue2} opacity={(1 - ph) * f(0.15, 0.25)} />; }))}
      <Pill x={CX} y={300} text="WHAT COMES IN" o={f(0.05, 0.2)} />
      <Pill x={CX + 360} y={700} text="WHAT STAYS" blue o={f(0.45, 0.6, snap)} />
      <Orb x={CX - 480} u={u} />
    </g>
  );
};

/* ============================================================ chapter 1 */
/** income as a pipe flowing past the orb */
export const Pipe: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const labels: string[] = P.labels ?? ['WAGES', 'SALARY', 'PROFITS'];
  return (
    <g>
      <Floor />
      <rect x={-300} y={430} width={2520} height={90} rx={45} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      {range(26).map((i) => { const x = ((u * 320 + i * 100) % 2520) - 300; return <Coin key={i} x={x} y={475} r={22} />; })}
      {labels.map((l, i) => <Pill key={l} x={CX + (i - 1) * 420} y={380} text={l} s={16} o={f(0.15 + i * 0.18, 0.25 + i * 0.18, snap)} />)}
      <Orb x={CX} u={u} />
      <Pill x={CX} y={F + 70} text={P.label ?? 'INCOME = A FLOW'} blue o={f(0.05, 0.15)} />
    </g>
  );
};

/** wealth as a vault that fills with assets (minus debt) */
export const Vault: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const items = ['wallet', 'chart', 'house', 'shop'], names = ['SAVINGS', 'INVESTMENTS', 'PROPERTY', 'BUSINESS'];
  const debt = f(0.72, 0.85, snap);
  return (
    <g>
      <Floor />
      <Box x={CX - 330} y={240} w={660} h={560} r={26} />
      <circle cx={CX + 260} cy={520} r={34} fill="none" stroke="#fff" strokeWidth={3} />
      {items.map((k, i) => { const o = f(0.1 + i * 0.13, 0.2 + i * 0.13, snap); return o > 0 ? <g key={k} opacity={clamp(o)} transform={`translate(${CX - 200 + (i % 2) * 260} ${380 + Math.floor(i / 2) * 220 + (1 - clamp(o)) * -300})`}>
        <Box x={-90} y={-70} w={180} h={140} blue /><Icon k={k} x={0} y={-12} s={1.5} c={C.blue2} /><T x={0} y={50} s={13} c={C.blue2} ls={2}>{names[i]}</T></g> : null; })}
      {debt > 0 && <g opacity={debt}><Box x={CX + 360} y={420} w={220} h={120} /><T x={CX + 470} y={495} s={34} w={800}>− DEBT</T></g>}
      <Pill x={CX} y={190} text="WEALTH = A STOCK" blue o={f(0.02, 0.12)} />
      <Orb x={CX - 520} u={u} />
    </g>
  );
};

/** a coin reaches a fork: leave through the door or stay in the jar */
export const LeaveStay: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <Box x={CX + 420} y={480} w={200} h={340} r={6} />
      <rect x={CX + 430} y={490} width={180 * f(0.2, 0.35)} height={330} fill="#fff" opacity={0.1} />
      <Pill x={CX + 520} y={430} text="LEAVE" o={f(0.15, 0.3, snap)} />
      <path d={`M${CX - 500},560 V800 Q${CX - 500},820 ${CX - 480},820 H${CX - 300} Q${CX - 280},820 ${CX - 280},800 V560`} fill="none" stroke={C.blue2} strokeWidth={4} />
      {range(Math.floor(f(0.3, 1, lin) * 8)).map((i) => <Coin key={i} x={CX - 390} y={790 - i * 14} r={30} />)}
      <Pill x={CX - 390} y={510} text="STAY" blue o={f(0.25, 0.4, snap)} />
      {range(10).map((i) => { const ph = (u * 0.7 + i / 10) % 1, left = i % 3 === 0; return <Coin key={`c${i}`} x={lerp(CX, left ? CX - 390 : CX + 520, ph)} y={300 + Math.sin(ph * Math.PI) * -120 + ph * (left ? 470 : 350)} r={20} o={Math.sin(ph * Math.PI) * f(0.15, 0.25)} />; })}
      <Orb x={CX} y={340} u={u} s={0.8} />
      <Counter x={CX} y={120} label="RETAINED" value={gbp(f(0.3, 1, lin) * 640)} blue o={f(0.25, 0.4)} />
    </g>
  );
};

/** two orbs, same salary: one stores, one leaks */
export const TwoOrbs: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), k = f(0.2, 1, lin);
  const side = (x: number, keep: number, blue: boolean, label: string) => (
    <g>
      <Orb x={x} u={u} blue={blue} tag={P.tag ?? 'SAME SALARY'} />
      <path d={`M${x + 120},560 V800 Q${x + 120},820 ${x + 140},820 H${x + 300} Q${x + 320},820 ${x + 320},800 V560`} fill="none" stroke={blue ? C.blue2 : '#fff'} strokeWidth={4} />
      <rect x={x + 124} y={816 - 250 * keep * k} width={192} height={250 * keep * k} rx={8} fill={blue ? 'url(#qBlueV)' : '#4A5670'} />
      {!blue && range(4).map((i) => { const ph = (u * 1.3 + i / 4) % 1; return <circle key={i} cx={x + 220} cy={824 + ph * 150} r={6} fill="#fff" opacity={1 - ph} />; })}
      <Pill x={x + 220} y={F + 80} text={label} s={15} blue={blue} />
    </g>
  );
  return <g><Floor />{side(CX - 640, P.a ?? 0.85, true, P.la ?? 'STORES MORE')}{side(CX + 160, P.b ?? 0.12, false, P.lb ?? 'LEAKS AWAY')}</g>;
};

/** river flows past; a reservoir fills beside it */
export const Reservoir: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), lvl = f(0.25, 1, lin);
  return (
    <g>
      <path d={`M-300,520 C300,470 700,600 ${CX},560 S1700,480 2220,540`} fill="none" stroke={C.blue} strokeWidth={70} opacity={0.4} />
      {range(28).map((i) => { const tt = ((u * 0.22 + i / 28) % 1); const x = -300 + tt * 2520, y = 540 + Math.sin(tt * 6) * 30; return <line key={i} x1={x} y1={y} x2={x + 70} y2={y + 2} stroke="#fff" strokeWidth={4} opacity={0.75} />; })}
      <path d={`M${CX - 220},640 Q${CX - 220},900 ${CX},910 Q${CX + 220},900 ${CX + 220},640`} fill="none" stroke="#fff" strokeWidth={4} />
      <clipPath id="mres"><path d={`M${CX - 220},640 Q${CX - 220},900 ${CX},910 Q${CX + 220},900 ${CX + 220},640 Z`} /></clipPath>
      <rect x={CX - 230} y={910 - 270 * lvl} width={460} height={270 * lvl} fill="url(#qBlueV)" opacity={0.85} clipPath="url(#mres)" />
      <Pill x={420} y={430} text="INCOME: THE RIVER" o={f(0.05, 0.2)} />
      <Pill x={CX} y={980} text="WEALTH: WHAT YOU STORE" blue o={f(0.35, 0.5, snap)} />
      <Orb x={CX + 420} y={640} u={u} s={0.8} />
    </g>
  );
};

/* ============================================================ chapter 2 */
/** a road through the years, salary doubling as the orb walks */
export const Road: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), k = f(0.1, 0.9, inOut);
  return (
    <g>
      <Floor />
      {range(11).map((i) => { const x = 260 + i * 140; return <g key={i}><line x1={x} y1={F} x2={x} y2={F + 18} stroke="#fff" strokeWidth={3} opacity={0.6} />{i % 5 === 0 && <T x={x} y={F + 56} s={18} c="#9AA6BC" ls={3}>{`AGE ${25 + i}`}</T>}</g>; })}
      <Orb x={260 + k * 1400} u={u} hop={0.4} />
      <Counter x={CX} y={160} label="SALARY" value={gbp(lerp(30000, 60000, k))} o={f(0, 0.12)} />
      <Pill x={CX} y={400} text="INCOME DOUBLED" blue o={f(0.85, 0.95, snap)} />
    </g>
  );
};

/** a balance scale: income on one pan, upgrades loading the other until level */
export const Scale: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), n = Math.floor(f(0.1, 0.8, lin) * 5), tilt = lerp(-12, 0, n / 5) + Math.sin(u * 4) * (1 - n / 5) * 1.5;
  const a = (tilt * Math.PI) / 180, L = {x: CX - Math.cos(a) * 380, y: 400 - Math.sin(a) * 380}, R = {x: CX + Math.cos(a) * 380, y: 400 + Math.sin(a) * 380};
  const icons = ['flat', 'car', 'plane', 'sub', 'food'];
  return (
    <g>
      <Floor />
      <line x1={CX} y1={400} x2={CX} y2={F} stroke="#fff" strokeWidth={5} />
      <polygon points={`${CX - 90},${F} ${CX + 90},${F} ${CX},${F - 50}`} fill="none" stroke="#fff" strokeWidth={3} />
      <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      {[L, R].map((pt, i) => <g key={i}><line x1={pt.x} y1={pt.y} x2={pt.x - 110} y2={pt.y + 150} stroke="#fff" strokeWidth={2} /><line x1={pt.x} y1={pt.y} x2={pt.x + 110} y2={pt.y + 150} stroke="#fff" strokeWidth={2} /><path d={`M${pt.x - 150},${pt.y + 150} Q${pt.x},${pt.y + 210} ${pt.x + 150},${pt.y + 150} Z`} fill="#0B0E14" stroke={i ? C.blue2 : '#fff'} strokeWidth={3} /></g>)}
      <g transform={`translate(${R.x} ${R.y + 110})`}>{coins(6, 0, 0, 30)}</g>
      {icons.slice(0, n).map((k, i) => <g key={k} transform={`translate(${L.x - 90 + (i % 3) * 90} ${L.y + 110 - Math.floor(i / 3) * 70})`}><Icon k={k} x={0} y={0} s={1.2} c="#fff" /></g>)}
      <Pill x={L.x} y={L.y + 280} text="SPENDING" s={15} o={f(0.1, 0.2)} />
      <Pill x={R.x} y={R.y + 280} text="NEW INCOME" s={15} blue o={f(0.05, 0.15)} />
      {P.label && <Pill x={CX} y={250} text={P.label} o={f(0.8, 0.9, snap)} />}
    </g>
  );
};

/** spending and income rise in lockstep: the gap never widens */
export const Lockstep: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), k = f(0.05, 0.9, inOut);
  return (
    <g>
      <Floor />
      <rect x={CX - 260} y={F - 160 - 420 * k} width={200} height={160 + 420 * k} rx={10} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      <rect x={CX + 60} y={F - 140 - 410 * k} width={200} height={140 + 410 * k} rx={10} fill="#0B0E14" stroke={C.blue2} strokeWidth={3} />
      <line x1={CX - 60} y1={F - 160 - 420 * k} x2={CX + 60} y2={F - 140 - 410 * k} stroke="#fff" strokeWidth={2} strokeDasharray="8 8" />
      <Pill x={CX - 160} y={F + 60} text="INCOME" s={15} />
      <Pill x={CX + 160} y={F + 60} text="SPENDING" s={15} blue />
      <Pill x={CX} y={160} text={P.label ?? 'LIFESTYLE INFLATION'} blue o={f(0.1, 0.25, snap)} />
      <Orb x={CX - 560 * N} u={u} />
      <Counter x={CX + 560 * N} y={420} label="GAP" value={gbp(lerp(150, 180, k)) + ' / mo'} o={f(0.3, 0.45)} />
    </g>
  );
};

/** the orb runs in a wheel; the cost of life keeps climbing */
export const Wheel: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), r = 300, rot = u * 120;
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} ${F - r - 20}) rotate(${rot})`}>
        <circle r={r} fill="none" stroke="#fff" strokeWidth={4} />
        <circle r={r - 24} fill="none" stroke="#fff" strokeWidth={2} opacity={0.5} />
        {range(16).map((i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 16) * Math.PI * 2) * (r - 24)} y2={Math.sin((i / 16) * Math.PI * 2) * (r - 24)} stroke="#fff" strokeWidth={1.5} opacity={0.35} />)}
      </g>
      <line x1={CX - 160} y1={F} x2={CX} y2={F - r - 20} stroke="#fff" strokeWidth={4} />
      <line x1={CX + 160} y1={F} x2={CX} y2={F - r - 20} stroke="#fff" strokeWidth={4} />
      <Orb x={CX + Math.sin(u * 8) * 10} y={F - 46} u={u} hop={0.6} />
      <Counter x={CX + 600 * N} y={360} label="COST OF LIFE" value={gbp(lerp(1800, 3600, f(0.05, 0.9, lin))) + ' / mo'} o={f(0.05, 0.15)} />
      <Pill x={CX - 600 * N} y={420} text={P.label ?? 'TWICE THE INCOME'} o={f(0.1, 0.25, snap)} />
      <Pill x={CX - 600 * N} y={480} text="NOTHING EXTRA KEPT" blue o={f(0.45, 0.6, snap)} />
    </g>
  );
};

/** a £300 rise split into pieces that fly to their destinations */
export const Split: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d);
  const parts: [number, string, string][] = P.parts ?? [[50, 'sub', 'SUBSCRIPTIONS'], [100, 'car', 'CAR UPGRADE'], [80, 'food', 'EATING OUT'], [70, 'bag', 'EVERYTHING ELSE']];
  const remain = 300 - parts.reduce((a, [v], i) => a + v * f(0.25 + i * 0.13, 0.36 + i * 0.13, inOut), 0);
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} 520)`}>{coins(Math.max(0, Math.round(remain / 25)), 0, 0, 40)}</g>
      <Counter x={CX} y={150} label={P.label ?? 'PAY RISE'} value={gbp(remain) + ' / mo'} blue o={f(0, 0.1)} />
      {parts.map(([v, k, l], i) => {
        const x = CX + (i - 1.5) * 380, k2 = f(0.25 + i * 0.13, 0.36 + i * 0.13, inOut);
        return <g key={l}>
          <g opacity={f(0.12 + i * 0.05, 0.22 + i * 0.05)}><Box x={x - 80} y={640} w={160} h={130} /><Icon k={k} x={x} y={690} s={1.4} c="#fff" /><T x={x} y={750} s={13} c="#9AA6BC" ls={2}>{l}</T></g>
          {k2 > 0 && k2 < 1 && <Coin x={lerp(CX, x, k2)} y={lerp(500, 700, k2) - Math.sin(k2 * Math.PI) * 200} r={30} />}
          {k2 >= 1 && <T x={x} y={620} s={30} w={800} c={C.blue2}>{`−£${v}`}</T>}
        </g>;
      })}
      <Pill x={CX} y={440} text={P.end ?? 'NEVER FELT LIKE A CHOICE'} o={f(0.85, 0.93, snap)} />
    </g>
  );
};

/* ============================================================ chapter 3 */
/** a happiness battery: the win charges it, adaptation drains it back */
export const Battery: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), lvl = f(0.15, 0.4, inOut) * 0.62 + 0.3 - f(0.5, 0.92, inOut) * 0.4;
  const segs = 5;
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX - 300 * N} 300)`}>
        <rect x={0} y={0} width={600} height={260} rx={30} fill="#0B0E14" stroke="#fff" strokeWidth={5} />
        <rect x={600} y={90} width={34} height={80} rx={8} fill="#fff" />
        {range(segs).map((i) => { const on = clamp(lvl * segs - i); return <rect key={i} x={24 + i * 112} y={24} width={100} height={212} rx={12} fill="#fff" opacity={0.12 + on * 0.85} />; })}
        <T x={300} y={330} s={20} c="#9AA6BC" ls={5}>{`${P.label ?? 'HAPPINESS'}  ${Math.round(lvl * 100)}%`}</T>
      </g>
      <g opacity={f(0.08, 0.18, snap) * (1 - f(0.45, 0.55))} transform={`translate(${CX + 480 * N} 380)`}><Icon k="ticket" x={0} y={0} s={2.6} c="#fff" /><Pill x={0} y={-90} text="THE WIN" s={15} blue /></g>
      <Pill x={CX} y={F - 120} text="THE NEW NORMAL" o={f(0.75, 0.85, snap)} />
      <Orb x={CX - 560 * N} u={u} hop={f(0.2, 0.3) * (1 - f(0.4, 0.5))} />
    </g>
  );
};

/** a street of houses: the neighbours' homes grow; the orb's meter dips */
export const Street: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.2, 0.8, inOut);
  return (
    <g>
      <Floor />
      {range(5).map((i) => { const x = CX + (i - 2) * 330, me = i === 2, s = me ? 1 : 1 + hash(i * 7) * 0.7 * k; return (
        <g key={i} transform={`translate(${x} ${F}) scale(${s})`}>
          <path d="M-120,0 V-170 L0,-260 L120,-170 V0 Z" fill="#0B0E14" stroke={me ? C.blue2 : '#fff'} strokeWidth={3 / s} />
          <rect x={-28} y={-90} width={56} height={90} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={2 / s} />
        </g>
      ); })}
      <Orb x={CX} y={F - 280} u={u} s={0.7} blue dim={k * 0.5} />
      <Pill x={CX} y={160} text="COMPARED WITH THE NEIGHBOURS" o={f(0.05, 0.2, snap)} />
      <Counter x={CX} y={210} label="" value={`${Math.round(lerp(78, 61, k))}% HAPPY`} o={f(0.3, 0.45)} s={46} />
    </g>
  );
};

/** spotlit pedestal, camera flashes: spending to signal status */
export const Showcase: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <polygon points={`${CX - 70},-40 ${CX + 70},-40 ${CX + 300 * N},${F} ${CX - 300 * N},${F}`} fill="url(#mCone)" />
      <rect x={CX - 170} y={F - 170} width={340} height={170} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      <g transform={`translate(${CX} ${F - 330 + Math.sin(u * 1.6) * 8}) rotate(${Math.sin(u) * 6})`}><Icon k={P.icon ?? 'diamond'} x={0} y={0} s={4.2} c="#fff" /></g>
      {range(10).map((i) => { const ph = (u * 1.6 + hash(i)) % 1, k = ph < 0.12 ? 1 - ph / 0.12 : 0, fx = CX + (hash(i * 3) - 0.5) * 900, fy = 400 + (hash(i * 5) - 0.5) * 500; return k > 0 ? <g key={i}><circle cx={fx} cy={fy} r={60 * k} fill="#fff" opacity={0.2 * k} /><path d={`M${fx - 26},${fy} L${fx + 26},${fy} M${fx},${fy - 26} L${fx},${fy + 26}`} stroke="#fff" strokeWidth={3} opacity={k} /></g> : null; })}
      <Pill x={CX} y={F + 70} text={P.label ?? 'CONSPICUOUS CONSUMPTION · VEBLEN 1899'} s={16} o={f(0.2, 0.35, snap)} />
      <Orb x={CX - 520 * N} u={u} />
    </g>
  );
};

/** two buttons: £100 now vs £120 next year; the orb is pulled to NOW */
export const NowLater: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), pull = f(0.3, 0.8, inOut);
  return (
    <g>
      <Floor />
      {[['£100', 'TODAY', CX - 380, false], ['£120', 'NEXT YEAR', CX + 380, true]].map(([v, l, x, b]: any) => (
        <g key={l} transform={`translate(${x} 430) scale(${!b ? 1 + pull * 0.12 + Math.sin(u * 6) * 0.02 * pull : 1 - pull * 0.1})`} opacity={b ? 1 - pull * 0.5 : 1}>
          <circle r={150} fill={!b ? 'url(#mHalo)' : 'none'} opacity={0.6} />
          <circle r={120} fill="#0B0E14" stroke={b ? C.blue2 : '#fff'} strokeWidth={4} />
          <T x={0} y={18} s={62} w={800} c={b ? C.blue2 : '#fff'}>{v}</T>
          <Pill x={0} y={190} text={l} s={15} blue={b} />
        </g>
      ))}
      <Orb x={lerp(CX, CX - 380, pull)} u={u} />
      <Pill x={CX} y={160} text="INSTANT GRATIFICATION" o={f(0.05, 0.2, snap)} />
    </g>
  );
};

/* ============================================================ chapter 4 */
/** a good life: icons with check marks around the orb */
export const GoodLife: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const it: [string, string][] = [['food', 'FOOD'], ['house', 'SHELTER'], ['plane', 'EXPERIENCES'], ['skill', 'COMFORT']];
  return (
    <g>
      <Floor />
      {it.map(([k, l], i) => { const x = CX + (i - 1.5) * 330, o = f(0.08 + i * 0.12, 0.2 + i * 0.12, snap); return (
        <g key={l} opacity={clamp(o)} transform={`translate(${x} 430)`}>
          <Box x={-90} y={-90} w={180} h={180} r={22} /><Icon k={k} x={0} y={-10} s={1.8} c="#fff" /><T x={0} y={62} s={14} c="#9AA6BC" ls={3}>{l}</T>
          <g transform="translate(78 -78)" opacity={f(0.5 + i * 0.08, 0.6 + i * 0.08, snap)}><circle r={24} fill={C.blue} /><path d="M-10,0 l7,8 l14,-16" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></g>
        </g>
      ); })}
      <Orb x={CX} u={u} hop={f(0.6, 0.7) * (1 - f(0.8, 0.9))} />
      <Pill x={CX} y={190} text="SPENDING ISN'T WRONG" o={f(0.05, 0.18, snap)} />
    </g>
  );
};

/** a question card pointing to the future */
export const Question: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <g opacity={f(0.05, 0.25)} transform={`translate(${CX} 420) scale(${0.9 + 0.1 * f(0.05, 0.3, snap)})`}>
        <Box x={-430} y={-150} w={860} h={300} r={24} />
        <T x={0} y={-50} s={20} c="#9AA6BC" ls={5}>{P.kicker ?? 'THE USEFUL QUESTION'}</T>
        <T x={0} y={30} s={58} w={800} c="#fff">{P.l1 ?? 'WHAT DOES THIS'}</T>
        <T x={0} y={100} s={58} w={800} c={C.blue2}>{P.l2 ?? 'BUILD FOR ME?'}</T>
      </g>
      <Draw d={`M${CX + 440 * N},420 C${CX + 600 * N},420 ${CX + 640 * N},600 ${CX + 780 * N},640`} k={f(0.4, 0.7)} w={3} c={C.blue2} />
      <g opacity={f(0.65, 0.75, snap)}><Pill x={CX + 800 * N} y={700} text="YOUR FUTURE" blue s={15} /></g>
      <Orb x={CX - 620 * N} u={u} />
    </g>
  );
};

/** two shelves: consumption depreciates, ownership grows */
export const Shelves: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.3, 0.95, inOut);
  const L: [string, number][] = [['car', 32000], ['phone', 1200], ['bag', 2500]], R: [string, number][] = [['house', 40000], ['chart', 15000], ['shop', 20000]];
  return (
    <g>
      <Floor />
      <line x1={CX} y1={260} x2={CX} y2={F} stroke="#fff" strokeOpacity={0.3} strokeWidth={2} strokeDasharray="8 10" />
      <Pill x={CX - 420} y={220} text="CONSUMPTION" o={f(0.05, 0.15)} /><Pill x={CX + 420} y={220} text="OWNERSHIP" blue o={f(0.1, 0.2)} />
      {L.map(([ic, v], i) => <g key={ic} transform={`translate(${CX - 420} ${330 + i * 160})`} opacity={1 - k * 0.45}><Box x={-230} y={-60} w={460} h={120} /><Icon k={ic} x={-170} y={0} s={1.3} c="#fff" /><T x={190} y={14} s={36} w={800} a="end">{gbp(v * lerp(1, 0.5, k))}</T><T x={-100} y={12} s={26} w={800} c="#9AA6BC" a="start">↓</T></g>)}
      {R.map(([ic, v], i) => <g key={ic} transform={`translate(${CX + 420} ${330 + i * 160})`}><Box x={-230} y={-60} w={460} h={120} blue /><Icon k={ic} x={-170} y={0} s={1.3} c={C.blue2} /><T x={190} y={14} s={36} w={800} c={C.blue2} a="end">{gbp(v * lerp(1, 1.35, k))}</T><T x={-100} y={12} s={26} w={800} c={C.blue2} a="start">↑</T></g>)}
    </g>
  );
};

/** a wallet with an asset pipe feeding in and a liability pipe draining out */
export const WalletPipes: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} 470)`}><Icon k="wallet" x={0} y={0} s={5} c="#fff" /></g>
      <rect x={160} y={450} width={600} height={46} rx={23} fill="#0B0E14" stroke={C.blue2} strokeWidth={3} />
      <rect x={1160} y={450} width={600} height={46} rx={23} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      {range(7).map((i) => { const ph = (u * 0.6 + i / 7) % 1; return <g key={i}><Coin x={lerp(180, 740, ph)} y={473} r={16} o={f(0.1, 0.2)} /><Coin x={lerp(1180, 1740, ph)} y={473} r={16} o={0.6 * f(0.35, 0.45)} /></g>; })}
      <Pill x={460} y={400} text="ASSET: PUTS MONEY IN" blue s={16} o={f(0.1, 0.25, snap)} />
      <Pill x={1460} y={400} text="LIABILITY: TAKES MONEY OUT" s={16} o={f(0.35, 0.5, snap)} />
      <Orb x={CX} u={u} />
    </g>
  );
};

/** income enters a machine; one output is chains (debt), the other bricks building something */
export const Conveyor: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = Math.floor(f(0.4, 1, lin) * 10);
  return (
    <g>
      <Floor />
      <rect x={-300} y={560} width={1000} height={20} rx={10} fill="none" stroke="#fff" strokeWidth={3} />
      {range(8).map((i) => { const x = ((u * 220 + i * 130) % 1000) - 300; return <Coin key={i} x={x} y={545} r={18} />; })}
      <Box x={CX - 260} y={420} w={300} h={240} />
      <T x={CX - 110} y={560} s={20} c="#9AA6BC" ls={4}>DECISIONS</T>
      <Draw d={`M${CX + 40},480 C${CX + 200},480 ${CX + 240},380 ${CX + 420},380`} k={f(0.2, 0.35)} w={3} />
      <Draw d={`M${CX + 40},600 C${CX + 200},600 ${CX + 240},700 ${CX + 420},700`} k={f(0.25, 0.4)} w={3} c={C.blue2} />
      <g transform={`translate(${CX + 520} 380)`} opacity={f(0.3, 0.45)}>{range(4).map((i) => <ellipse key={i} cx={i * 50} cy={0} rx={28} ry={16} fill="none" stroke="#fff" strokeWidth={5} />)}<Pill x={80} y={-60} text="LIABILITIES" s={15} /></g>
      <g transform={`translate(${CX + 460} ${F})`}>{range(n).map((i) => <rect key={i} x={(i % 4) * 70} y={-50 - Math.floor(i / 4) * 50} width={64} height={44} rx={5} fill="#0B0E14" stroke={C.blue2} strokeWidth={3} />)}<Pill x={140} y={-220} text="ASSETS" s={15} blue o={f(0.45, 0.6, snap)} /></g>
    </g>
  );
};

/* ============================================================ chapter 5 */
/** two earners with jars: £30k keeping 15%, £60k keeping 2% */
export const Earners: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.25, 0.85, inOut);
  const side = (x: number, inc: string, pct: number, kept: string, blue: boolean) => (
    <g>
      <Orb x={x - 140} u={u} blue={blue} tag={inc} />
      <path d={`M${x + 20},520 V800 Q${x + 20},820 ${x + 40},820 H${x + 220} Q${x + 240},820 ${x + 240},800 V520`} fill="none" stroke={blue ? C.blue2 : '#fff'} strokeWidth={4} />
      <rect x={x + 24} y={816 - 290 * pct * 5 * k} width={212} height={290 * pct * 5 * k} rx={8} fill={blue ? 'url(#qBlueV)' : '#4A5670'} />
      <T x={x + 130} y={480} s={46} w={800} c={blue ? C.blue2 : '#fff'}>{`${Math.round(pct * 100 * k)}%`}</T>
      <Pill x={x + 130} y={F + 70} text={kept} s={15} blue={blue} />
    </g>
  );
  return <g><Floor />{side(CX - 560, '£30K', 0.15, 'KEEPS £4,500 / YR', true)}{side(CX + 260, '£60K', 0.02, 'KEEPS £1,200 / YR', false)}</g>;
};

/** two towers of coins growing over 20 years (illustrative 5%) */
export const Race: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.1, 0.85, lin);
  const fv = (pmt: number, m: number) => { const r = Math.pow(1.05, 1 / 12) - 1; let b = 0; for (let i = 0; i < m; i++) b = b * (1 + r) + pmt; return b; };
  const a = fv(375, Math.round(k * 240)), b = fv(100, Math.round(k * 240));
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX - 360} ${F})`}>{range(Math.round((a / 152000) * 22)).map((i) => <Coin key={i} x={0} y={-14 - i * 22} r={70} />)}</g>
      <g transform={`translate(${CX + 360} ${F})`}>{range(Math.round((b / 152000) * 22)).map((i) => <ellipse key={i} cx={0} cy={-14 - i * 22} rx={70} ry={22} fill="#0B0E14" stroke="#fff" strokeWidth={2} />)}</g>
      <Counter x={CX - 360} y={140} label="PERSON A · £30K" value={gbp(a)} blue />
      <Counter x={CX + 360} y={140} label="PERSON B · £60K" value={gbp(b)} />
      <Pill x={CX} y={F + 70} text={`YEAR ${Math.round(k * 20)} · ILLUSTRATIVE 5% A YEAR`} s={15} />
      <Pill x={CX} y={360} text="HALF THE INCOME · NEARLY 4× THE RESULT" blue o={f(0.88, 0.96, snap)} />
    </g>
  );
};

/** a road with dips: returns vary */
export const Bumpy: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), k = f(0.05, 0.9, inOut);
  const y = (x: number) => 640 - Math.sin(x / 140) * 50 - Math.sin(x / 61) * 22 + (x > 900 && x < 1150 ? Math.sin(((x - 900) / 250) * Math.PI) * 120 : 0) - x * 0.12;
  const pts = range(97).map((i) => [i * 20, y(i * 20)]);
  const ox = 100 + k * 1700;
  return (
    <g>
      <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={4} />
      <Orb x={ox} y={y(ox)} u={u} s={0.8} />
      <Pill x={CX} y={180} text={P.label ?? 'RETURNS VARY · THEY CAN BE NEGATIVE'} o={f(0.05, 0.2, snap)} />
      {P.l2 && <Pill x={CX} y={250} text={P.l2} blue o={f(0.55, 0.7, snap)} />}
    </g>
  );
};

/** income node branching into categories (cash flow) */
export const Network: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const cats: [string, string, boolean][] = [['house', 'ESSENTIALS', false], ['food', 'LIFESTYLE', false], ['umbrella', 'SAFETY FUND', true], ['chart', 'INVESTING', true], ['plane', 'ENJOYMENT', false]];
  return (
    <g>
      <Floor />
      <circle cx={420} cy={480} r={90} fill="url(#mHalo)" /><circle cx={420} cy={480} r={58} fill="#0B0E14" stroke="#fff" strokeWidth={4} />
      <T x={420} y={492} s={30} w={800}>£</T><Pill x={420} y={610} text="WHAT COMES IN" s={14} />
      {cats.map(([k, l, b], i) => { const y = 220 + i * 130, x = 1360, kk = f(0.1 + i * 0.1, 0.3 + i * 0.1, inOut); return (
        <g key={l}>
          <Draw d={`M480,480 C800,480 900,${y} ${x - 70},${y}`} k={kk} w={3} c={b ? C.blue2 : '#fff'} />
          {range(3).map((j) => { const ph = (u * 0.5 + j / 3 + i * 0.1) % 1; return kk >= 1 ? <circle key={j} cx={lerp(480, x - 70, ph)} cy={lerp(480, y, inOut(ph))} r={6} fill={b ? C.blue2 : '#fff'} /> : null; })}
          <g opacity={kk}><circle cx={x} cy={y} r={52} fill="#0B0E14" stroke={b ? C.blue2 : '#fff'} strokeWidth={3} /><Icon k={k} x={x} y={y} s={1.1} c={b ? C.blue2 : '#fff'} /><T x={x + 80} y={y + 8} s={18} c={b ? C.blue2 : '#9AA6BC'} a="start" ls={4}>{l}</T></g>
        </g>
      ); })}
      <Orb x={260} u={u} s={0.8} />
    </g>
  );
};

/** rain falls; an umbrella (emergency fund) shelters the orb */
export const Umbrella: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), open = f(0.2, 0.4, snap);
  return (
    <g>
      <Floor />
      {range(80).map((i) => { const x = hash(i) * 2200 - 140, y = ((u * 900 + hash(i * 3) * 1100) % 1100) - 100; const shelter = Math.abs(x - CX) < 250 * open && y > 470; return shelter ? null : <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#fff" strokeWidth={2} opacity={0.4} />; })}
      <g transform={`translate(${CX} 470) scale(${open} 1)`}><path d="M-260,0 A260,200 0 0 1 260,0 Q195,-30 130,0 Q65,-30 0,0 Q-65,-30 -130,0 Q-195,-30 -260,0 Z" fill="#0B0E14" stroke={C.blue2} strokeWidth={4} /></g>
      <line x1={CX} y1={470} x2={CX} y2={F - 110} stroke={C.blue2} strokeWidth={4} opacity={open} />
      <Orb x={CX} u={u} blue />
      <Pill x={CX} y={260} text="EMERGENCY FUND" blue o={f(0.3, 0.45, snap)} />
      <Pill x={CX} y={F + 70} text="ONE BAD MONTH, NOT YEARS OF DEBT" s={15} o={f(0.55, 0.7, snap)} />
    </g>
  );
};

/** two walls; the space between them widens around the orb */
export const Gap: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), g = lerp(120, 520, f(0.15, 0.8, inOut));
  return (
    <g>
      <Floor />
      <rect x={CX - g / 2 - 300} y={300} width={300} height={F - 300} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      <rect x={CX + g / 2} y={360} width={300} height={F - 360} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      <Pill x={CX - g / 2 - 150} y={260} text="WHAT YOU EARN" s={15} />
      <Pill x={CX + g / 2 + 150} y={320} text="WHAT YOU SPEND" s={15} />
      <rect x={CX - g / 2} y={F - 8} width={g} height={8} fill={C.blue2} opacity={0.8} />
      <Orb x={CX} u={u} blue hop={f(0.75, 0.85) * (1 - f(0.9, 1))} />
      <Pill x={CX} y={160} text="FINANCIAL RESILIENCE" blue o={f(0.3, 0.45, snap)} />
    </g>
  );
};

/** keep half of every raise: the coin splits between the vault and the orb */
export const Half: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), s = f(0.25, 0.5, inOut);
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} 360)`} opacity={f(0.02, 0.12)}>
        <path d="M0,-120 A120,120 0 0 0 0,120 Z" fill="url(#mOrbW)" transform={`translate(${-s * 380} ${s * 300})`} />
        <path d="M0,-120 A120,120 0 0 1 0,120 Z" fill="url(#mOrbB)" transform={`translate(${s * 380} ${s * 300})`} />
        <T x={0} y={20} s={56} w={800} c="#0B0E14" o={1 - s}>£300</T>
      </g>
      <Box x={CX + 280} y={560} w={240} h={260} blue />
      <T x={CX + 400} y={600} s={16} c={C.blue2} ls={4}>FUTURE</T>
      <Orb x={CX - 400} u={u} hop={f(0.55, 0.65) * (1 - f(0.8, 0.9))} />
      <Pill x={CX - 400} y={540} text="£150 ENJOYED" s={15} o={f(0.5, 0.62, snap)} />
      <Pill x={CX + 400} y={500} text="£150 SAVED / INVESTED" s={15} blue o={f(0.5, 0.62, snap)} />
      <Pill x={CX} y={150} text="KEEP HALF OF EVERY RAISE" o={f(0.05, 0.18, snap)} />
    </g>
  );
};

/* ============================================================ chapter 6 */
/** hourglass filled with coins */
export const Hourglass: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 1, lin);
  return (
    <g>
      <Floor />
      <path d={`M${CX - 170},220 H${CX + 170} M${CX - 170},${F} H${CX + 170} M${CX - 150},220 C${CX - 150},400 ${CX - 20},440 ${CX - 20},520 C${CX - 20},600 ${CX - 150},640 ${CX - 150},${F} M${CX + 150},220 C${CX + 150},400 ${CX + 20},440 ${CX + 20},520 C${CX + 20},600 ${CX + 150},640 ${CX + 150},${F}`} fill="none" stroke="#fff" strokeWidth={4} />
      <g transform={`translate(${CX} ${F - 20})`}>{range(Math.round(k * 9)).map((i) => <Coin key={i} x={((i % 3) - 1) * 70} y={-Math.floor(i / 3) * 26} r={30} />)}</g>
      <g transform={`translate(${CX} 420)`}>{range(Math.round((1 - k) * 9)).map((i) => <Coin key={i} x={((i % 3) - 1) * 50} y={-Math.floor(i / 3) * 24} r={24} />)}</g>
      {range(4).map((i) => { const ph = (u * 2 + i / 4) % 1; return <circle key={i} cx={CX} cy={lerp(520, F - 100, ph)} r={6} fill={C.blue2} />; })}
      <Pill x={CX} y={160} text="TIME STARTS TO WORK" blue o={f(0.1, 0.25, snap)} />
      <Orb x={CX - 520} u={u} />
    </g>
  );
};

/** a snowball rolling down a hill, growing (compounding) */
export const Snowball: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), k = f(0.05, 0.92, inOut);
  const later = P.later;
  const fv = (m: number) => { const r = Math.pow(1.05, 1 / 12) - 1; let b = 0; for (let i = 0; i < m; i++) b = b * (1 + r) + 300; return b; };
  const hill = (x: number) => 260 + (x / 1920) * 560;
  const ball = (kk: number, blue: boolean, months: number) => { const x = 160 + kk * 1600, r = 18 + Math.sqrt(fv(months) / 245000) * 110; return <g transform={`translate(${x} ${hill(x) - r})`}><circle r={r} fill={blue ? 'url(#mOrbB)' : 'url(#mOrbW)'} /><g transform={`rotate(${kk * 900})`}><line x1={-r * 0.6} y1={0} x2={r * 0.6} y2={0} stroke="#0B0E14" strokeOpacity={0.3} strokeWidth={3} /></g></g>; };
  const m = Math.round(k * 360);
  return (
    <g>
      <line x1={-300} y1={hill(-300)} x2={2220} y2={hill(2220)} stroke="#fff" strokeWidth={4} />
      {ball(k, true, m)}
      {later && k > 0.33 && ball((k - 0.33) / 0.67 * 0.67, false, Math.max(0, m - 120))}
      {!P.plain && <Counter x={CX + 400 * N} y={130} label="CONTRIBUTED" value={gbp(300 * m)} o={f(0.02, 0.12)} s={52} />}
      {!P.plain && <Counter x={CX - 400 * N} y={130} label="COULD GROW TO" value={gbp(fv(m))} blue o={f(0.02, 0.12)} s={52} />}
      {later && <Pill x={CX} y={320} text={`STARTED 10 YEARS LATER: ${gbp(fv(Math.max(0, m - 120)))}`} s={16} o={f(0.4, 0.55, snap)} />}
      {P.plain ? <Pill x={CX} y={F + 120} text={P.label ?? 'GROWS OVER TIME'} blue s={18} o={f(0.3, 0.45, snap)} /> : <Pill x={CX} y={F + 120} text={`£300 A MONTH · YEAR ${Math.round(k * 30)} · ILLUSTRATIVE 5%`} s={15} />}
    </g>
  );
};

/** a leaking tank: fees drip away part of the balance */
export const Leak: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.15, 0.85, inOut), v = lerp(245000, 206000, k);
  return (
    <g>
      <Floor />
      <Box x={CX - 220} y={260} w={440} h={520} r={24} />
      <rect x={CX - 214} y={774 - 500 * (v / 245000) * 0.9} width={428} height={500 * (v / 245000) * 0.9} rx={18} fill="url(#qBlueV)" opacity={0.85} />
      <rect x={CX + 220} y={700} width={90} height={30} rx={8} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      {range(5).map((i) => { const ph = (u * 1.4 + i / 5) % 1; return <circle key={i} cx={CX + 300} cy={735 + ph * 80} r={7} fill={C.blue2} opacity={(1 - ph) * f(0.1, 0.2)} />; })}
      <Pill x={CX + 420} y={660} text="1% EXTRA FEES" s={15} o={f(0.1, 0.25, snap)} />
      <Counter x={CX} y={130} label="AFTER 30 YEARS" value={gbp(v)} blue />
      <Orb x={CX - 560} u={u} />
    </g>
  );
};

/** a pound coin shrinking with inflation */
export const Shrink: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.15, 0.85, inOut), v = 1000 / Math.pow(1.02, 20 * k);
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} 470) scale(${v / 1000})`}><circle r={210} fill="url(#mHalo)" opacity={0.5} /><circle r={170} fill="#0B0E14" stroke="#fff" strokeWidth={5} /><T x={0} y={26} s={80} w={800}>£1,000</T></g>
      <Counter x={CX} y={130} label={`BUYING POWER · YEAR ${Math.round(20 * k)}`} value={gbp(v)} />
      <Pill x={CX} y={F + 70} text="INFLATION AT 2% A YEAR" s={15} o={f(0.05, 0.2, snap)} />
      <Orb x={CX - 560} u={u} />
    </g>
  );
};

/** the orb rides a rising, falling line forward (risk + patience) */
export const Coaster: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.95, inOut);
  const y = (x: number) => 720 - x * 0.22 - Math.sin(x / 120) * 60 - Math.sin(x / 47) * 18 + (x > 1000 && x < 1300 ? Math.sin(((x - 1000) / 300) * Math.PI) * 150 : 0);
  const pts = range(97).map((i) => [i * 20, y(i * 20)]);
  const ox = 80 + k * 1760;
  return (
    <g>
      <polyline points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={4} />
      <Orb x={ox} y={y(ox)} u={u} blue s={0.8} />
      <Pill x={CX} y={170} text="MARKETS FALL AS WELL AS RISE" o={f(0.05, 0.2, snap)} />
      <Pill x={CX} y={240} text="PATIENCE · CONSISTENCY" blue o={f(0.55, 0.7, snap)} />
    </g>
  );
};

/* ============================================================ chapter 7 */
/** interlocking gears start turning */
export const Gears: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), sp = f(0.2, 0.6, inOut) * u * 40;
  const gear = (x: number, y: number, r: number, n: number, rot: number, blue: boolean) => (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <circle r={r} fill="#0B0E14" stroke={blue ? C.blue2 : '#fff'} strokeWidth={4} />
      {range(n).map((i) => <rect key={i} x={-12} y={-r - 22} width={24} height={30} rx={4} fill="#0B0E14" stroke={blue ? C.blue2 : '#fff'} strokeWidth={3} transform={`rotate(${(i / n) * 360})`} />)}
      <circle r={r * 0.3} fill="none" stroke={blue ? C.blue2 : '#fff'} strokeWidth={3} />
    </g>
  );
  return (
    <g>
      <Floor />
      {gear(CX - 230, 480, 150, 12, sp, false)}{gear(CX + 70, 400, 100, 8, -sp * 1.5 + 22, true)}{gear(CX + 280, 560, 120, 10, sp * 1.25, false)}
      <Pill x={CX} y={160} text={P.label ?? 'NOT A DECISION · A SYSTEM'} blue o={f(0.1, 0.25, snap)} />
      <Orb x={CX - 600} u={u} />
    </g>
  );
};

/** four stations along the floor; the orb travels through them */
export const Stations: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d);
  const st: [string, string, string][] = P.items ?? [['skill', 'EARN', 'GROW SKILLS + INCOME'], ['shield', 'RETAIN', 'KEEP BEFORE YOU SPEND'], ['wallet', 'ALLOCATE', 'EVERY POUND A JOB'], ['chart', 'INVEST', 'DIVERSIFIED, LOW COST']];
  const gap = (st.length === 3 ? 520 : 420) * N, x00 = CX - (gap * (st.length - 1)) / 2;
  const upto: number = P.upto ?? st.length, from: number = P.from ?? 0;
  const k = f(0.05, 0.9, inOut), pos = from + (upto - 1 - from) * k;
  return (
    <g>
      <Floor />
      {st.map(([ic, n, s], i) => { const x = x00 + i * gap, on = i <= pos + 0.05; return (
        <g key={n} opacity={i < upto ? 1 : 0.25}>
          <rect x={x - 130} y={360} width={260} height={300} rx={20} fill="#0B0E14" stroke={on ? C.blue2 : '#fff'} strokeWidth={3} />
          <circle cx={x} cy={360} r={30} fill={on ? C.blue : '#0B0E14'} stroke="#fff" strokeWidth={3} />
          <T x={x} y={372} s={30} w={800} c="#fff">{i + 1}</T>
          <Icon k={ic} x={x} y={470} s={1.8} c={on ? C.blue2 : '#fff'} />
          <T x={x} y={570} s={34} w={800} c={on ? C.blue2 : '#fff'}>{n}</T>
          <T x={x} y={615} s={13} c="#9AA6BC" ls={2}>{s}</T>
        </g>
      ); })}
      <Orb x={x00 + pos * gap} u={u} blue />
      {P.auto && <g opacity={f(0.2, 0.35, snap)}><Pill x={CX} y={220} text="THEN AUTOMATE IT" blue /></g>}
    </g>
  );
};

/** payday calendar: the transfer happens on its own every month */
export const AutoPay: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), m = f(0.05, 0.95, lin) * 6, mi = Math.floor(m), ph = m - mi;
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX - 520} 320)`}>
        <Box x={0} y={0} w={300} h={280} /><rect x={0} y={0} width={300} height={64} rx={14} fill="#fff" />
        <T x={150} y={44} s={28} w={800} c="#0B0E14" ls={5}>{['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'][mi]}</T>
        <T x={150} y={190} s={90} w={800}>25</T><T x={150} y={250} s={14} c="#9AA6BC" ls={4}>PAYDAY</T>
      </g>
      <Coin x={lerp(CX - 220, CX + 380, inOut(clamp(ph * 2)))} y={460 - Math.sin(clamp(ph * 2) * Math.PI) * 140} r={34} o={ph < 0.6 ? 1 : 0} />
      <Box x={CX + 280} y={360} w={240} h={260} blue />
      <g transform={`translate(${CX + 400} 600)`}>{range(Math.min(12, mi * 2 + (ph > 0.5 ? 2 : 0))).map((i) => <Coin key={i} x={((i % 2) - 0.5) * 70} y={-i * 8} r={30} />)}</g>
      <Pill x={CX + 400} y={320} text="AUTOMATIC" blue s={15} />
      <Pill x={CX} y={170} text="NO WILLPOWER NEEDED" o={f(0.2, 0.35, snap)} />
      <Orb x={CX - 80} u={u} />
    </g>
  );
};

/** footprints up a mountain to a flag (small, boring, repeatable steps / building) */
export const Mountain2: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), k = f(0.1, 0.92, lin);
  const path = [[160, F], [520, 560], [700, 640], [1080, 300], [1180, 360], [1360, 180], [1600, 420], [2000, F]];
  const peak = {x: 1360, y: 180};
  const climb = (t: number) => { const x = lerp(240, peak.x - 20, t); let y = F; for (let i = 0; i < path.length - 1; i++) { const [x0, y0] = path[i], [x1, y1] = path[i + 1]; if (x >= x0 && x <= x1) { y = lerp(y0, y1, (x - x0) / (x1 - x0)); break; } } return {x, y}; };
  const steps = Math.floor(k * 22);
  const o = climb(k);
  return (
    <g>
      <Floor x1={240} />
      <polyline points={path.map((q) => q.join(',')).join(' ')} fill="none" stroke="#fff" strokeWidth={4} />
      <g transform={`translate(${peak.x} ${peak.y})`}><line x1={0} y1={0} x2={0} y2={-80} stroke="#fff" strokeWidth={4} /><path d="M0,-80 L50,-64 L0,-48 Z" fill="#fff" /></g>
      <circle cx={peak.x} cy={peak.y - 40} r={140} fill="url(#mHalo)" opacity={0.6} />
      <Pill x={peak.x} y={peak.y - 130} text={P.flag ?? 'WHAT YOU\'RE BUILDING'} blue s={16} o={f(0.1, 0.25, snap)} />
      {range(steps).map((i) => { const q = climb((i + 0.5) / 22); return <ellipse key={i} cx={q.x} cy={q.y - 8 + (i % 2) * 6} rx={7} ry={4} fill="#fff" opacity={0.7} />; })}
      <Orb x={o.x} y={o.y} u={u} s={0.7} blue />
      <Pill x={420} y={F - 120} text={`STEPS TAKEN: ${steps}`} s={15} o={f(0.05, 0.15)} />
    </g>
  );
};

/** three staircases with different starting heights; every one still rises */
export const ThreeStairs: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  return (
    <g>
      <Floor />
      {[0, 1, 2].map((s) => { const x0 = 260 + s * 520, base = F - s * 70; const k = f(0.1 + s * 0.08, 0.85, lin) * 4; const si = Math.min(4, k); return (
        <g key={s}>
          <rect x={x0} y={base} width={420} height={F - base} fill="#0B0E14" stroke="#fff" strokeOpacity={0.6} strokeWidth={2} />
          <path d={`M${x0},${base} ` + range(4).map((i) => `H${x0 + i * 100 + 20} V${base - (i + 1) * 80}`).join(' ') + ` H${x0 + 420}`} fill="none" stroke={s === 1 ? C.blue2 : '#fff'} strokeWidth={3} />
          <Orb x={x0 + 70 + Math.min(3, Math.floor(si)) * 100} y={base - Math.min(4, Math.floor(si) + 1) * 80 + 80} u={u + s} s={0.6} blue={s === 1} />
        </g>
      ); })}
      <Pill x={CX} y={160} text="DIFFERENT STARTING POINTS" o={f(0.05, 0.2, snap)} />
      <Pill x={CX} y={225} text="A DELIBERATE SYSTEM STILL RISES" blue o={f(0.6, 0.75, snap)} />
    </g>
  );
};

/* ============================================================ conclusion */
/** income pipe into the orb; a valve (decisions) routes coins to the vault */
export const Valve: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), turn = f(0.45, 0.65, inOut);
  return (
    <g>
      <Floor />
      <rect x={-300} y={420} width={1140} height={60} rx={30} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      {range(10).map((i) => { const x = ((u * 260 + i * 114) % 1140) - 300; return <Coin key={i} x={x} y={450} r={18} />; })}
      <Pill x={300} y={370} text="INCOME: HOW MUCH COMES IN" s={15} o={f(0.05, 0.2, snap)} />
      <g transform={`translate(${CX - 60} 450)`}><circle r={70} fill="#0B0E14" stroke={C.blue2} strokeWidth={4} /><g transform={`rotate(${turn * 90})`}><line x1={-50} y1={0} x2={50} y2={0} stroke={C.blue2} strokeWidth={10} strokeLinecap="round" /></g></g>
      <Draw d={`M${CX + 10},450 C${CX + 200},450 ${CX + 260},600 ${CX + 440},620`} k={turn} w={4} c={C.blue2} />
      <Draw d={`M${CX + 10},450 C${CX + 200},450 ${CX + 260},300 ${CX + 440},300`} k={1 - turn * 0.8} w={3} o={0.5} />
      <Box x={CX + 440} y={540} w={260} h={240} blue />
      <g transform={`translate(${CX + 570} 760)`}>{range(Math.floor(f(0.6, 1, lin) * 10)).map((i) => <Coin key={i} x={((i % 2) - 0.5) * 70} y={-i * 9} r={30} />)}</g>
      <Pill x={CX + 300} y={250} text="DECISIONS: WHAT HAPPENS TO IT" blue s={15} o={f(0.4, 0.55, snap)} />
      <Orb x={CX - 60} y={F} u={u} blue />
    </g>
  );
};

/** three doors open: options, security, time */
export const Doors: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const it: [string, string][] = [['skill', 'OPTIONS'], ['shield', 'SECURITY'], ['cal', 'TIME']];
  return (
    <g>
      <Floor />
      {it.map(([k, l], i) => { const x = CX + (i - 1) * 460, o = f(0.08 + i * 0.18, 0.3 + i * 0.18, inOut); return (
        <g key={l}>
          <rect x={x - 110} y={F - 380} width={220} height={380} fill="#fff" opacity={0.08 + o * 0.5} />
          <circle cx={x} cy={F - 190} r={160} fill="url(#mHalo)" opacity={o * 0.8} />
          <rect x={x - 110} y={F - 380} width={220} height={380} fill="none" stroke="#fff" strokeWidth={3} />
          <path d={`M${x - 110},${F - 380} L${x - 110 + 220 * (1 - o * 0.75)},${F - 380 + 30 * o} V${F - 30 * o} L${x - 110},${F} Z`} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
          <g opacity={o}><Icon k={k} x={x} y={F - 220} s={1.8} c="#0B0E14" /></g>
          <Pill x={x} y={F - 440} text={l} blue={i === 2} s={16} o={o} />
        </g>
      ); })}
      <Orb x={lerp(CX - 760, CX - 460, f(0.6, 0.9, inOut))} u={u} blue />
      <Pill x={CX} y={160} text="THE FREEDOM TO CHOOSE" o={f(0.7, 0.85, snap)} />
    </g>
  );
};


/* ============================================================ short-form extras (Quieter / Autopilot) */
/** a blue orb quietly laying blocks into a growing wall */
export const Bricks: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), n = Math.floor(f(0.05, 0.95, lin) * 18);
  return (
    <g>
      <Floor />
      {range(n).map((i) => { const row = Math.floor(i / 6), col = i % 6, off = row % 2 ? 40 : 0; return <rect key={i} x={CX - 240 + col * 82 + off} y={F - 60 - row * 62} width={76} height={56} rx={6} fill="#0B0E14" stroke={C.blue2} strokeWidth={3} />; })}
      {n < 18 && <rect x={lerp(CX - 520 * N, CX - 240 + (n % 6) * 82 + (Math.floor(n / 6) % 2 ? 40 : 0), (u * 2) % 1)} y={F - 60 - Math.floor(n / 6) * 62 - Math.sin(((u * 2) % 1) * Math.PI) * 120} width={76} height={56} rx={6} fill="#0B0E14" stroke="#fff" strokeWidth={3} />}
      <Orb x={CX - 560 * N} u={u} blue tag={P.tag ?? 'QUIETLY'} />
      <Counter x={CX + 560 * N} y={420} label={P.label ?? 'QUIETLY OWNED'} value={gbp(f(0.05, 0.95, lin) * (P.to ?? 58000))} blue o={f(0.05, 0.2)} />
    </g>
  );
};

/** two identical houses; a scan line reveals what is behind each door */
export const TwoHouses: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), scan = f(0.3, 0.6, inOut);
  const house = (x: number, blue: boolean, v: string, l: string) => (
    <g>
      <path d={`M${x - 220},${F} V430 L${x},300 L${x + 220},430 V${F} Z`} fill="#0B0E14" stroke="#fff" strokeWidth={3} />
      {[[-140, 470], [40, 470], [-140, 610], [40, 610]].map(([dx, y], i) => <rect key={i} x={x + dx} y={y} width={100} height={100} rx={6} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={2} />)}
      <clipPath id={`th${x}`}><rect x={x - 230} y={290} width={460} height={Math.max(0, (F - 290) * scan)} /></clipPath>
      <g clipPath={`url(#th${x})`}><rect x={x - 216} y={300} width={432} height={F - 300} fill="#0B0E14" /><T x={x} y={520} s={18} c={blue ? C.blue2 : '#9AA6BC'} ls={4}>BEHIND THE DOOR</T><T x={x} y={600} s={56} w={800} c={blue ? C.blue2 : '#fff'}>{v}</T><T x={x} y={650} s={18} c="#9AA6BC">{l}</T></g>
    </g>
  );
  return (
    <g>
      <Floor />
      {house(CX - 300, false, '−£48,200', 'loans · card debt')}{house(CX + 300, true, '£212,000', 'savings · investments')}
      {scan > 0 && scan < 1 && <rect x={CX - 560} y={290 + (F - 290) * scan - 3} width={1120} height={6} fill={C.blue} />}
      <Pill x={CX} y={220} text="SAME FROM THE STREET" o={f(0.02, 0.15, snap)} />
    </g>
  );
};

/** hearts float up from a showy purchase: attention climbs, progress stays at zero */
export const Attention: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), n = Math.floor(f(0.05, 0.9, lin) * 26);
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} ${F - 200})`}><Icon k="car" x={0} y={0} s={5} c="#fff" /></g>
      {range(n).map((i) => { const age = u - (0.05 * d + i * 0.85 * d / 26); return age > 0 && age < 2.4 ? <g key={i} opacity={clamp(1 - age / 2.4)} transform={`translate(${CX - 200 + hash(i) * 400} ${F - 320 - age * 160})`}><circle r={30} fill="#0B0E14" stroke="#fff" strokeOpacity={0.6} strokeWidth={2} /><path d="M0,12 C-18,0 -14,-13 -5,-11 C-2,-10 0,-7 0,-5 C0,-7 2,-10 5,-11 C14,-13 18,0 0,12 Z" fill="none" stroke="#fff" strokeWidth={2.5} /></g> : null; })}
      <Counter x={CX - 380} y={200} label="ATTENTION" value={`${(f(0.05, 0.9, lin) * 24.8).toFixed(1)}K`} />
      <Counter x={CX + 380} y={200} label="PROGRESS" value="£0" blue />
      <Pill x={CX} y={F + 70} text="ATTENTION ≠ PROGRESS" blue o={f(0.55, 0.7, snap)} />
    </g>
  );
};

/** beneath the floor: four layers nobody sees fill in */
export const Beneath: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d);
  const L: [string, string][] = [['wallet', 'MONEY RETAINED'], ['house', 'ASSETS ACCUMULATED'], ['skill', 'OPPORTUNITIES CREATED'], ['shield', 'EXPENSES AVOIDED']];
  return (
    <g>
      <line x1={-300} y1={300} x2={2220} y2={300} stroke="#fff" strokeOpacity={0.55} strokeWidth={2.5} />
      <Orb x={CX} y={300} u={u} blue s={0.8} />
      <Pill x={CX} y={130} text="THE THINGS NOBODY SEES" o={f(0.02, 0.12, snap)} />
      {L.map(([k, l], i) => { const y = 340 + i * 175, kk = f(0.15 + i * 0.18, 0.32 + i * 0.18, inOut); return (
        <g key={l}>
          <rect x={CX - 520} y={y} width={1040} height={150} rx={14} fill="#0B0E14" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} />
          <rect x={CX - 520} y={y} width={1040 * kk} height={150} rx={14} fill="#121A2C" stroke={C.blue2} strokeWidth={kk > 0 ? 3 : 0} />
          <Icon k={k} x={CX - 440} y={y + 75} s={1.4} c={kk > 0.1 ? C.blue2 : '#4A5670'} />
          <T x={CX - 380} y={y + 86} s={30} w={800} a="start" c={kk > 0.1 ? '#fff' : '#4A5670'} ls={4}>{l}</T>
        </g>
      ); })}
    </g>
  );
};

/** a coin spins from SPEND to OWN */
export const CoinFlip: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), turns = f(0.1, 0.55, out) * 3.5, cs = Math.cos(turns * Math.PI * 2), own = turns > 3.2;
  return (
    <g>
      <Floor />
      <g transform={`translate(${CX} ${440 - Math.sin(f(0.1, 0.55) * Math.PI) * 120}) scale(${Math.max(0.05, Math.abs(cs))} 1)`}>
        <circle r={190} fill={own ? 'url(#mOrbB)' : 'url(#mOrbW)'} />
        <T x={0} y={28} s={84} w={800} c="#0B0E14">{own ? 'OWN' : 'SPEND'}</T>
      </g>
      <Orb x={CX - 560 * N} u={u} blue={own} hop={f(0.6, 0.7) * (1 - f(0.8, 0.9))} />
      <Pill x={CX} y={F + 70} text="A DIFFERENT RELATIONSHIP WITH MONEY" s={16} o={f(0.6, 0.75, snap)} />
    </g>
  );
};

/** the orb laps a closed track with an AUTO badge */
export const Loop: React.FC<SP> = ({u, d, P}) => {
  const f = useF(u, d), a = u * 2.2, rx = 520, ry = 210, cy = 560;
  const exit = P.exit ? f(0.45, 0.95, inOut) : 0;
  const ox = exit > 0 ? lerp(CX + rx, CX + rx + 700, exit) : CX + Math.cos(a) * rx, oy = exit > 0 ? lerp(cy, cy - 420, exit) : cy + Math.sin(a) * ry;
  return (
    <g>
      <ellipse cx={CX} cy={cy} rx={rx} ry={ry} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - exit * 0.6} />
      <ellipse cx={CX} cy={cy} rx={rx - 40} ry={ry - 40} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} strokeDasharray="10 12" />
      {P.exit && <Draw d={`M${CX + rx},${cy} C${CX + rx + 200},${cy} ${CX + rx + 300},${cy - 300} ${CX + rx + 700},${cy - 420}`} k={f(0.25, 0.5)} w={4} c={C.blue2} />}
      {P.exit && <g opacity={f(0.5, 0.7)}><circle cx={CX + rx + 760} cy={cy - 470} r={110} fill="url(#qGlow)" /><circle cx={CX + rx + 760} cy={cy - 470} r={50} fill="url(#mOrbB)" /></g>}
      {P.goal && <g opacity={f(0.05, 0.2)}><line x1={CX} y1={170} x2={CX} y2={90} stroke="#fff" strokeWidth={4} /><path d={`M${CX},90 L${CX + 50},106 L${CX},122 Z`} fill="#fff" /><Pill x={CX} y={210} text="YOUR BIGGEST GOALS" s={15} /></g>}
      <Pill x={CX} y={cy + 8} text="AUTO" blue s={22} o={f(0.1, 0.25, snap) * (1 - exit)} />
      <Orb x={ox} y={oy + 46} u={u} blue={!!P.exit} s={0.9} />
      <Counter x={CX} y={F + 20} label={P.label ?? 'LAPS'} value={`${Math.floor(u * 2.2 / (Math.PI * 2)) + (P.lap0 ?? 0)}`} o={f(0.15, 0.3) * (1 - exit)} s={48} />
    </g>
  );
};

/** a morning in sequence: alarm, phone, postponed task, the decision counter stays at zero */
export const Morning: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d);
  const it: [string, string, string][] = [['cal', '06:47', 'ALARM'], ['phone', '07:02', 'SCROLLING'], ['book', '09:30', 'TASK: LATER'], ['sub', '13:15', 'DISTRACTION']];
  return (
    <g>
      <Floor />
      {it.map(([k, tm, l], i) => { const x = CX + (i - 1.5) * 360, o = f(0.05 + i * 0.18, 0.18 + i * 0.18, snap); return (
        <g key={l} opacity={clamp(o)} transform={`translate(${x} 470) scale(${0.8 + 0.2 * clamp(o)})`}>
          <Box x={-130} y={-130} w={260} h={260} r={22} />
          <T x={0} y={-70} s={38} w={800}>{tm}</T>
          <Icon k={k} x={0} y={10} s={1.6} c="#fff" />
          <Pill x={0} y={90} text={l} s={14} />
        </g>
      ); })}
      <Orb x={lerp(CX - 540 * N, CX + 540 * N, f(0.05, 0.85, inOut))} u={u} />
      <Counter x={CX} y={150} label="CONSCIOUS DECISIONS TODAY" value="0" blue o={f(0.1, 0.25)} />
    </g>
  );
};

/** repetition: effort ring empties, automatic ring fills, the groove deepens */
export const Rings: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.05, 0.92, inOut);
  const ring = (x: number, v: number, l: string, blue: boolean) => (
    <g transform={`translate(${x} 470)`}>
      <circle r={170} fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={22} />
      <circle r={170} fill="none" stroke={blue ? C.blue2 : '#fff'} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={`${v} 1`} transform="rotate(-90)" />
      <T x={0} y={22} s={70} w={800} c={blue ? C.blue2 : '#fff'}>{`${Math.round(v * 100)}%`}</T>
      <Pill x={0} y={250} text={l} s={16} blue={blue} />
    </g>
  );
  return (
    <g>
      <Floor />
      {ring(CX - 360, lerp(1, 0.08, k), 'EFFORT', false)}{ring(CX + 360, lerp(0, 0.96, k), 'AUTOMATIC', true)}
      <Counter x={CX} y={130} label="REPETITIONS" value={`${Math.round(k * 365)}`} />
      <Pill x={CX} y={F + 70} text={k < 0.6 ? 'A DECISION' : 'A ROUTINE'} blue={k >= 0.6} s={18} />
    </g>
  );
};

/** a big switch flips from AUTO to OFF */
export const Switch: React.FC<SP> = ({u, d}) => {
  const f = useF(u, d), k = f(0.3, 0.45, snap);
  return (
    <g>
      <Floor />
      <rect x={CX - 260} y={360} width={520} height={220} rx={110} fill="#0B0E14" stroke="#fff" strokeWidth={5} />
      <circle cx={lerp(CX - 150, CX + 150, k)} cy={470} r={86} fill={k > 0.5 ? 'url(#mOrbB)' : 'url(#mOrbW)'} />
      <T x={CX - 340} y={490} s={40} w={800} a="end" c={k < 0.5 ? '#fff' : '#4A5670'}>AUTO</T>
      <T x={CX + 340} y={490} s={40} w={800} a="start" c={k > 0.5 ? C.blue2 : '#4A5670'}>AWARE</T>
      <Pill x={CX} y={190} text="GOALS AREN'T ENOUGH" o={f(0.05, 0.2, snap)} />
      <Orb x={CX} u={u} blue={k > 0.5} />
    </g>
  );
};

/** distractions are swept off the floor; the good choices stay */
export const Sweep: React.FC<SP> = ({u, d, P}) => {
  const N = P.narrow ? 0.7 : 1;
  const f = useF(u, d), sw = f(0.2, 0.5, inOut);
  const bad = ['phone', 'sub', 'food', 'bag'], good = ['book', 'skill', 'cal'];
  return (
    <g>
      <Floor />
      {bad.map((k, i) => { const x = CX - 600 * N + i * 170, fl = clamp(sw * 2.2 - i * 0.25); return <g key={k} transform={`translate(${x + fl * 1400} ${F - 90 - fl * 300}) rotate(${fl * 200})`} opacity={1 - fl}><Box x={-60} y={-60} w={120} h={120} /><Icon k={k} x={0} y={0} s={1.3} c="#fff" /></g>; })}
      {good.map((k, i) => { const x = CX + 260 + i * 170, o = f(0.45 + i * 0.1, 0.55 + i * 0.1, snap); return <g key={k} opacity={clamp(o)} transform={`translate(${x} ${F - 90})`}><Box x={-60} y={-60} w={120} h={120} blue /><Icon k={k} x={0} y={0} s={1.3} c={C.blue2} /></g>; })}
      <Pill x={CX} y={300} text="REMOVE THE FRICTION" o={f(0.1, 0.25, snap)} />
      <Pill x={CX} y={370} text="MAKE GOOD DECISIONS EASIER" blue o={f(0.5, 0.65, snap)} />
      <Orb x={lerp(CX - 700 * N, CX + 100, sw)} u={u} />
    </g>
  );
};

export const META: Record<string, React.FC<SP>> = {
  Bricks, TwoHouses, Attention, Beneath, CoinFlip, Loop, Morning, Rings, Switch, Sweep,
  Chapter, Paycheck, Orbiting, Gauge, Stairs, MonthLoop, Agenda, Fork, Bucket, Pipe, Vault, LeaveStay, TwoOrbs, Reservoir,
  Road, Scale, Lockstep, Wheel, Split, Battery, Street, Showcase, NowLater, GoodLife, Question, Shelves, WalletPipes, Conveyor,
  Earners, Race, Bumpy, Network, Umbrella, Gap, Half, Hourglass, Snowball, Leak, Shrink, Coaster, Gears, Stations, AutoPay,
  Mountain2, ThreeStairs, Valve, Doors,
};
