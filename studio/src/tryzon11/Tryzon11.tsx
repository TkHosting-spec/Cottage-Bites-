import React from 'react';
import TL from './timeline.json';
import {BG, Burst, Coin, CX, DP, E, Fig, G1, G2, GY, Pop, SANS, SW, Spot, Tick, TryzonShell, WH, clamp, fall, inOut, lerp, lin, p, range} from '../tryzon/kit';

/**
 * WHERE DID MY PAY RISE GO? (tryzon 11): lifestyle creep.
 * New props: a payslip with a +£200 stamp, an empty wallet, a phone-contract sheet, takeaway bowls, a small and a bigger flat,
 * a tank whose water level creeps up, two rising lines (pay and spending), a coin pile split between a safe and a party bowl,
 * a stack of twelve monthly blocks, two buckets (one with a hole), an envelope to your future self.
 * Maths: half of a £200 rise = £100 a month = £1,200 a year.
 */
const TLD = TL as any;
export const TRYZON11_SECONDS: number = TLD.duration;

const Payslip: React.FC<{x: number; s?: number; o?: number; stamp?: number}> = ({x, s = 1, o = 1, stamp = 0}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-150} y={-400} width={300} height={400} rx={10} />
    <text x={-120} y={-350} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} stroke="none" letterSpacing={4}>PAYSLIP</text>
    {range(4).map((i) => <g key={i}><line x1={-120} y1={-300 + i * 46} x2={20} y2={-300 + i * 46} stroke={G2} strokeWidth={3} /><line x1={70} y1={-300 + i * 46} x2={120} y2={-300 + i * 46} stroke={G2} strokeWidth={3} /></g>)}
    {stamp > 0 && <g transform={`translate(10 -90) rotate(-8) scale(${lerp(1.6, 1, stamp)})`} opacity={stamp}><rect x={-110} y={-36} width={220} height={72} rx={12} fill="none" stroke={WH} strokeWidth={5} /><text y={13} fontFamily={SANS} fontSize={36} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={3}>+£200</text></g>}
  </g>
);
const Wallet: React.FC<{x: number; s?: number; o?: number; open?: number}> = ({x, s = 1, o = 1, open = 0}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-120} y={-150} width={240} height={150} rx={20} />
    <path d={`M-120,-150 L${-110 + open * 20},${-150 - open * 70} H${110 + open * 10} L120,-150`} fill={BG} />
    <rect x={60} y={-100} width={60} height={50} rx={12} />
    <circle cx={90} cy={-75} r={7} fill={WH} stroke="none" />
  </g>
);
const Contract: React.FC<{x: number; s?: number; o?: number}> = ({x, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-80} y={-300} width={160} height={300} rx={26} />
    <rect x={-64} y={-280} width={128} height={240} rx={12} strokeWidth={2} opacity={0.6} />
    <text y={-150} fontFamily={SANS} fontSize={26} fontWeight={800} fill={WH} stroke="none" textAnchor="middle">£45</text>
    <text y={-120} fontFamily={SANS} fontSize={14} fontWeight={800} fill={G1} stroke="none" textAnchor="middle" letterSpacing={3}>/MONTH</text>
  </g>
);
const Bowl: React.FC<{x: number; s?: number; o?: number; y?: number}> = ({x, s = 1, o = 1, y = GY}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-100,-90 H100 C100,-20 60,0 0,0 C-60,0 -100,-20 -100,-90 Z" />
    {range(3).map((i) => <path key={i} d={`M${-30 + i * 30},-110 c-10,-20 10,-30 0,-50`} fill="none" stroke={G1} strokeWidth={3} opacity={0.7} />)}
    <path d="M40,-150 L110,-100 M60,-160 L120,-112" fill="none" strokeWidth={3} />
  </g>
);
const Flat: React.FC<{x: number; s?: number; o?: number; w?: number}> = ({x, s = 1, o = 1, w = 1}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d={`M${-120 * w},0 V-220 L0,-320 L${120 * w},-220 V0 Z`} />
    {range(Math.round(2 * w)).map((i) => <rect key={i} x={-90 * w + i * 110} y={-190} width={60} height={60} rx={6} strokeWidth={3} />)}
    <rect x={-30} y={-100} width={60} height={100} rx={6} strokeWidth={3} />
  </g>
);
/* a tank with a slowly rising water level; lvl 0..1 */
const Tank: React.FC<{x: number; lvl: number; o?: number; k: number}> = ({x, lvl, o = 1, k}) => {
  const h = 360, y = -20 - h * clamp(lvl);
  const wave = range(13).map((i) => `${-140 + i * 23.3},${y + Math.sin(k * 3 + i * 0.9) * 5}`).join(' L');
  return (
    <g opacity={o} transform={`translate(${x} ${GY})`}>
      {lvl > 0.01 && <path d={`M${wave} L140,-20 L-140,-20 Z`} fill={WH} opacity={0.25} />}
      {lvl > 0.01 && <path d={`M${wave}`} fill="none" stroke={WH} strokeWidth={3} />}
      <path d="M-150,-400 V-10 Q-150,0 -140,0 H140 Q150,0 150,-10 V-400" fill="none" stroke={WH} strokeWidth={SW} />
      {range(4).map((i) => <line key={i} x1={150} y1={-100 - i * 80} x2={170} y2={-100 - i * 80} stroke={G2} strokeWidth={3} />)}
    </g>
  );
};
/* two lines on axes: pay (white) and spending (grey dashed); step-ups at each rise; `gap` 0..1 opens a gap */
const Lines: React.FC<{x: number; k: number; draw: number; gap: number; o?: number; w?: number}> = ({x, draw, gap, o = 1, w = 760}) => {
  const steps = 4, hh = 380;
  const pay = (u: number) => -40 - (Math.floor(u * steps) + clamp((u * steps % 1) * 4)) * (hh / steps) * 0.85;
  const spend = (u: number) => lerp(pay(Math.max(0, u - 0.04)) + 10, -40 - u * hh * 0.25, gap);
  const path = (f: (u: number) => number) => range(81).filter((i) => i / 80 <= draw).map((i) => `${i === 0 ? 'M' : 'L'}${-w / 2 + (i / 80) * w},${f(i / 80)}`).join(' ');
  return (
    <g opacity={o} transform={`translate(${x} ${GY})`} fill="none">
      <path d={`M${-w / 2},-480 V-20 H${w / 2 + 30}`} stroke={G2} strokeWidth={3} />
      <path d={path(pay)} stroke={WH} strokeWidth={6} strokeLinejoin="round" />
      <path d={path(spend)} stroke={G1} strokeWidth={5} strokeDasharray="14 10" strokeLinejoin="round" />
      {draw > 0.95 && <><text x={w / 2 + 20} y={pay(1) - 14} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} textAnchor="end" letterSpacing={3}>PAY</text>
        <text x={w / 2 + 20} y={spend(1) + 34} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} textAnchor="end" letterSpacing={3}>SPENDING</text></>}
    </g>
  );
};
const Safe: React.FC<{x: number; s?: number; o?: number; dial?: number; lit?: number}> = ({x, s = 1, o = 1, dial = 0, lit = 0}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW}>
    {lit > 0 && <circle cy={-160} r={220} fill="url(#halo)" stroke="none" opacity={lit} />}
    <rect x={-150} y={-320} width={300} height={300} rx={20} />
    <path d="M-120,0 v-20 M120,0 v-20" />
    <circle cx={0} cy={-170} r={64} />
    <g transform={`translate(0 -170) rotate(${dial * 360})`}>{range(8).map((i) => <line key={i} x1={0} y1={-50} x2={0} y2={-40} transform={`rotate(${i * 45})`} strokeWidth={3} />)}<line x1={0} y1={0} x2={0} y2={-34} strokeWidth={5} /></g>
    <text y={-46} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} stroke="none" textAnchor="middle" letterSpacing={5}>SAVINGS</text>
  </g>
);
/* a bucket; `hole` shows a leak stream */
const Bucket: React.FC<{x: number; lvl: number; hole?: boolean; k: number; o?: number; label: string}> = ({x, lvl, hole, k, o = 1, label}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`}>
    <defs><clipPath id={`bk${hole ? 1 : 0}`}><path d="M-130,-300 L-100,0 H100 L130,-300 Z" /></clipPath></defs>
    <rect x={-140} y={-300 * clamp(lvl)} width={280} height={300} fill={WH} opacity={0.25} clipPath={`url(#bk${hole ? 1 : 0})`} />
    <path d="M-130,-300 L-100,0 H100 L130,-300" fill="none" stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
    <path d="M-110,-300 C-110,-380 110,-380 110,-300" fill="none" stroke={G2} strokeWidth={3} strokeDasharray="2 10" strokeLinecap="round" />
    {hole && <>{range(6).map((i) => { const q = (k * 1.6 + i / 6) % 1; return <circle key={i} cx={104 + q * 40} cy={-40 + q * q * 60} r={9 * (1 - q)} fill={WH} opacity={0.9} />; })}<circle cx={102} cy={-40} r={6} fill={BG} stroke={WH} strokeWidth={2} /></>}
    <text y={60} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={5}>{label}</text>
  </g>
);
const Envelope: React.FC<{x: number; y: number; s?: number; o?: number; open?: number}> = ({x, y, s = 1, o = 1, open = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-180} y={-120} width={360} height={240} rx={14} />
    <path d={`M-180,-120 L0,${lerp(20, -260, open)} L180,-120`} />
    <path d="M-180,120 L-40,10 M180,120 L40,10" strokeWidth={3} opacity={0.6} />
    <text y={80} fontFamily={SANS} fontSize={20} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={4}>TO: FUTURE ME</text>
  </g>
);

const D: Record<string, React.FC<DP>> = {
  /* you got a pay rise, two hundred more a month, and somehow you still feel broke */
  rise: ({k, d, ev}) => { const tw = E(ev, 1, d * 0.3), br = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX - 120} w={320} /><Spot x={CX + 420} w={240} o={p(k, br - 0.5, br)} />
      <Payslip x={CX - 120} o={p(k, 0, 0.35)} stamp={p(k, tw - 0.1, tw + 0.3, inOut)} />
      <Wallet x={CX + 420} o={p(k, br - 0.5, br)} open={p(k, br, br + 0.5)} />
      <Fig x={lerp(CX - 900, CX - 560, p(k, 0, 1.0))} y={GY} pose={k < 1 ? 'walk' : k > br - 0.2 ? 'tired' : k > tw ? 'cheer' : 'stand'} k={k} o={p(k, 0, 0.4)} />
      <Pop x={CX + 420} y={GY - 260} text="EMPTY" k={k} at={br + 0.4} dark s={18} />
    </g>); },
  /* a nicer phone contract; takeaways twice a week instead of once; a slightly bigger flat */
  creep: ({k, d, ev}) => { const ph = E(ev, 0, d * 0.1), tk = E(ev, 1, d * 0.4), fl = E(ev, 2, d * 0.8); const grow = p(k, fl, fl + 0.8, inOut); return (
    <g><Spot x={CX - 480} w={220} /><Spot x={CX} w={260} /><Spot x={CX + 480} w={260} />
      <Contract x={CX - 480} o={p(k, ph - 0.3, ph)} />
      <Bowl x={CX - 70} y={fall(k, tk - 0.3, GY - 400, GY)} o={p(k, tk - 0.3, tk)} s={0.8} />
      <Bowl x={CX + 90} y={fall(k, tk + 0.5, GY - 400, GY)} o={p(k, tk + 0.5, tk + 0.8)} s={0.8} />
      <Flat x={CX + 480} w={lerp(1, 1.5, grow)} s={lerp(0.8, 1, grow)} o={p(k, fl - 0.4, fl)} />
    </g>); },
  /* none of it feels like a choice; it just creeps in */
  choice: ({k, d, ev}) => { const nn = E(ev, 0, d * 0.05), cr = E(ev, 1, d * 0.7); return (
    <g><Spot x={CX + 100} w={420} />
      <Tank x={CX + 100} lvl={0.12 + 0.55 * p(k, nn, cr + 1.2, lin)} k={k} o={p(k, 0, 0.3)} />
      <Coin x={CX + 100} y={GY - 60 - 0.55 * 360 * p(k, nn, cr + 1.2, lin) * 0.5} r={40} o={0.8} />
      <Fig x={CX - 420} y={GY} pose="think" k={k} o={p(k, 0, 0.4)} />
      <Pop x={CX + 100} y={GY - 480} text="IT JUST CREEPS IN" k={k} at={cr} dark s={20} />
    </g>); },
  /* your spending grows to fit whatever you earn, unless you stop it */
  grows: ({k, d, ev}) => { const sp = E(ev, 0, d * 0.3), ea = E(ev, 1, d * 0.55), st = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX} w={560} />
      <Lines x={CX} k={k} draw={p(k, sp - 0.3, ea + 0.6, lin)} gap={p(k, st, st + 0.8, inOut)} o={p(k, 0, 0.3)} />
      <Pop x={CX + 120} y={GY - 560} text="UNLESS YOU STOP IT" k={k} at={st} s={20} />
    </g>); },
  /* every pay rise, half goes straight to savings, before I get used to it */
  half: ({k, d, ev}) => { const ev0 = E(ev, 0, d * 0.3), hf = E(ev, 1, d * 0.55), bf = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX - 360} w={300} /><Spot x={CX + 300} w={260} o={p(k, ev0 - 0.3, ev0)} />
      <Safe x={CX - 360} dial={p(k, bf, bf + 1.0, inOut)} lit={p(k, hf + 0.6, hf + 1.0)} o={p(k, 0, 0.3)} />
      {range(10).map((i) => { const toSafe = i < 5; const x0 = CX + 220 + (i % 5) * 40, y0 = GY - 30 - Math.floor(i / 5) * 46; const tx = toSafe ? CX - 360 : x0, ty = toSafe ? GY - 170 : y0;
        const q = toSafe ? p(k, hf + i * 0.08, hf + 0.5 + i * 0.08, inOut) : 0; return <Coin key={i} x={lerp(x0, tx, q)} y={lerp(y0, ty, q) - Math.sin(q * Math.PI) * 160} r={20} o={p(k, ev0 - 0.2, ev0 + 0.2) * (toSafe ? 1 - p(q, 0.85, 1) : 1)} />; })}
      <Pop x={CX + 300} y={GY - 180} text="+£200" k={k} at={ev0} dark s={20} />
      <Pop x={CX - 360} y={GY - 400} text="HALF, FIRST" k={k} at={hf + 0.6} s={20} />
    </g>); },
  /* the other half? enjoy it, properly, no guilt */
  enjoy: ({k, d, ev}) => { const en = E(ev, 1, d * 0.3), pr = E(ev, 2, d * 0.5), ng = E(ev, 3, d * 0.85); return (
    <g><Spot x={CX + 200} w={340} />
      <Bowl x={CX + 200} y={fall(k, en - 0.3, GY - 400, GY)} o={p(k, en - 0.3, en)} />
      {range(5).map((i) => <Coin key={i} x={CX + 380 + (i % 3) * 44} y={GY - 26 - Math.floor(i / 3) * 44} r={20} o={p(k, 0, 0.3)} />)}
      <Fig x={CX - 300} y={GY} pose={k > pr - 0.2 ? 'cheer' : 'stand'} k={k} o={p(k, 0, 0.4)} />
      <Burst x={CX - 300} y={GY - 200} e={p(k, pr, pr + 0.8, lin)} r={120} />
      <Pop x={CX - 300} y={GY - 360} text="NO GUILT" k={k} at={ng} dark s={20} />
    </g>); },
  /* a hundred a month you never miss; twelve hundred a year */
  maths: ({k, d, ev}) => { const hm = E(ev, 0, d * 0.35), nv = E(ev, 1, d * 0.6), ty = E(ev, 2, d * 0.75); return (
    <g><Spot x={CX + 160} w={360} />
      <Pop x={CX - 420} y={GY - 420} text="£100 / MONTH" k={k} at={hm} dark s={22} />
      {range(12).map((i) => { const at = nv + i * 0.12; const yy = fall(k, at, GY - 700, GY - 22 - i * 36, 0.35); return k < at ? null : (
        <g key={i} transform={`translate(${CX + 160 + (i % 2 ? 8 : -8)} ${yy})`}><rect x={-120} y={-16} width={240} height={32} rx={8} fill={BG} stroke={WH} strokeWidth={3} /><text y={6} fontFamily={SANS} fontSize={16} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={3}>£100</text></g>); })}
      <Pop x={CX - 420} y={GY - 520} text="£1,200 A YEAR" k={k} at={ty + 1.4} s={24} />
      <Fig x={CX - 420} y={GY} pose="point" k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* do that with every rise and your savings grow as fast as your lifestyle does */
  every: ({k, d, ev}) => { const er = E(ev, 0, d * 0.2), sv = E(ev, 1, d * 0.5); const st = range(4).map((i) => p(k, er + i * 0.5, er + i * 0.5 + 0.3, inOut)); return (
    <g><Spot x={CX} w={560} />
      {range(4).map((i) => <g key={i}>
        <rect x={CX - 420 + i * 200} y={GY - 80 - i * 70 - 40 * st[i]} width={150} height={80 + i * 70 + 40 * st[i]} rx={10} fill={BG} stroke={G1} strokeWidth={3} opacity={p(k, er + i * 0.5 - 0.2, er + i * 0.5)} />
        <rect x={CX - 380 + i * 200} y={GY - 40 * (i + 1) * p(k, sv + i * 0.3, sv + i * 0.3 + 0.5)} width={70} height={40 * (i + 1) * p(k, sv + i * 0.3, sv + i * 0.3 + 0.5)} rx={6} fill={WH} opacity={0.85} />
      </g>)}
      <Pop x={CX - 300} y={GY - 520} text="LIFESTYLE" k={k} at={er} dark s={18} />
      <Pop x={CX + 300} y={GY - 520} text="SAVINGS" k={k} at={sv} s={18} />
    </g>); },
  /* earning more doesn't make you better off; keeping more does */
  keep: ({k, d, ev}) => { const ea = E(ev, 0, d * 0.05), kp = E(ev, 1, d * 0.6); return (
    <g><Spot x={CX - 320} w={280} /><Spot x={CX + 320} w={280} o={p(k, kp - 0.4, kp)} />
      <Bucket x={CX - 320} lvl={0.25 + 0.05 * Math.sin(k * 2)} hole k={k} label="EARN MORE" o={p(k, ea - 0.2, ea + 0.2)} />
      <Bucket x={CX + 320} lvl={0.1 + 0.6 * p(k, kp, kp + 1.4, inOut)} k={k} label="KEEP MORE" o={p(k, kp - 0.4, kp)} />
      <Tick x={CX + 320} y={GY - 460} e={p(k, kp + 1.0, kp + 1.4)} s={1.4} />
    </g>); },
  /* closing: half the coins go into an envelope for your future self */
  final: ({k}) => (
    <g><Spot x={CX} w={320} />
      <Envelope x={CX} y={GY - 160} s={0.8} o={p(k, 0, 0.4)} open={p(k, 0.3, 0.8, inOut) * (1 - p(k, 2.0, 2.4, inOut))} />
      {range(4).map((i) => { const q = p(k, 0.8 + i * 0.2, 1.3 + i * 0.2, inOut); return q <= 0 || q >= 1 ? null : <Coin key={i} x={CX - 60 + i * 40} y={lerp(GY - 520, GY - 180, q)} r={18} o={1 - q * 0.6} />; })}
      <Burst x={CX} y={GY - 160} e={p(k, 2.4, 3.0, lin)} r={130} />
    </g>),
};

export const Tryzon11: React.FC<{audio?: string}> = ({audio}) => <TryzonShell audio={audio} TL={TLD} D={D} ALT={'NEXT TIME YOU GET A RISE...|GIVE HALF TO YOUR FUTURE SELF.'} />;
