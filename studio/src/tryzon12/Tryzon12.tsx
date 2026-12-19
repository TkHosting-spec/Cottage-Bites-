import React from 'react';
import TL from './timeline.json';
import {BG, Burst, Coin, Cross, CX, DP, E, Fig, G1, G2, GY, Page, Pop, Rain, SANS, SW, Spot, Tick, Timer, TryzonShell, WH, clamp, hash, inOut, lerp, lin, p, range} from '../tryzon/kit';

/**
 * GIVE EVERY POUND A JOB (tryzon 12): pots on payday.
 * New props: one big coin pile on payday, labels tumbling together, a balance display, a row of days with ten left and an empty
 * floor, four glass pots (savings, bills, food, fun) filling in order, a banking-app panel with switches and a five-minute
 * timer, a fun pot with a £40 gauge, a measuring jug filled exactly to the line.
 */
const TLD = TL as any;
export const TRYZON12_SECONDS: number = TLD.duration;
const JOBS = ['SAVINGS', 'BILLS', 'FOOD', 'FUN'];

/* a mound of coins; amt 0..1 */
const Pile: React.FC<{x: number; amt: number; o?: number; spread?: number}> = ({x, amt, o = 1, spread = 1}) => {
  const n = Math.round(clamp(amt) * 28);
  return (
    <g opacity={o}>{range(n).map((i) => {
      const row = i < 9 ? 0 : i < 16 ? 1 : i < 21 ? 2 : i < 25 ? 3 : 4; const start = [0, 9, 16, 21, 25][row]; const inRow = [9, 7, 5, 4, 3][row];
      const c = i - start; return <Coin key={i} x={x + (c - (inRow - 1) / 2) * 44 * spread + (hash(i) - 0.5) * 6} y={GY - 22 - row * 38} r={22} />;
    })}</g>
  );
};
const Display: React.FC<{x: number; y: number; o?: number; val: string; lit?: number}> = ({x, y, o = 1, val, lit = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {lit > 0 && <circle r={220} fill="url(#halo)" opacity={lit} />}
    <rect x={-200} y={-90} width={400} height={180} rx={22} fill={BG} stroke={WH} strokeWidth={SW} />
    <text y={-30} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={6}>BALANCE</text>
    <text y={44} fontFamily={SANS} fontSize={62} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={2}>{val}</text>
  </g>
);
/* a strip of days, the last `left` ones outlined dashed */
const DayStrip: React.FC<{x: number; y: number; n: number; left: number; o?: number; hi?: number}> = ({x, y, n, left, o = 1, hi = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {range(n).map((i) => { const isLeft = i >= n - left; return (
      <rect key={i} x={(i - n / 2) * 26} y={-24} width={20} height={48} rx={5} fill={!isLeft ? WH : BG} stroke={WH} strokeWidth={2} strokeDasharray={isLeft ? '4 4' : undefined} opacity={!isLeft ? 0.6 : 0.5 + 0.5 * hi} />); })}
  </g>
);
/* a glass pot with a lid label; fill 0..1 of coins */
const Pot: React.FC<{x: number; fill: number; label: string; o?: number; s?: number; lit?: number}> = ({x, fill, label, o = 1, s = 1, lit = 0}) => {
  const n = Math.round(clamp(fill) * 12);
  return (
    <g opacity={o} transform={`translate(${x} ${GY}) scale(${s})`}>
      {lit > 0 && <circle cy={-150} r={190} fill="url(#halo)" opacity={lit} />}
      {range(n).map((i) => <Coin key={i} x={((i % 3) - 1) * 40} y={-24 - Math.floor(i / 3) * 40} r={18} />)}
      <rect x={-75} y={-230} width={150} height={230} rx={22} fill="none" stroke={WH} strokeWidth={SW} />
      <rect x={-85} y={-262} width={170} height={34} rx={12} fill={BG} stroke={WH} strokeWidth={SW} />
      <text y={36} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{label}</text>
    </g>
  );
};
/* the app panel: a rounded screen with four rows and switches */
const App: React.FC<{x: number; on: number[]; o?: number}> = ({x, on, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`}>
    <rect x={-170} y={-520} width={340} height={500} rx={36} fill={BG} stroke={WH} strokeWidth={SW} />
    <text y={-460} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={6}>POTS</text>
    {JOBS.map((j, i) => { const q = on[i] || 0; return (
      <g key={j} transform={`translate(0 ${-380 + i * 90})`}>
        <text x={-130} y={8} fontFamily={SANS} fontSize={20} fontWeight={800} fill={WH} letterSpacing={3}>{j}</text>
        <rect x={50} y={-22} width={80} height={44} rx={22} fill={q > 0.5 ? WH : BG} stroke={WH} strokeWidth={3} />
        <circle cx={lerp(72, 108, q)} r={16} fill={q > 0.5 ? BG : WH} />
      </g>); })}
  </g>
);
/* a measuring jug with a marked line; lvl 0..1, line at mark */
const Jug: React.FC<{x: number; lvl: number; mark?: number; o?: number; label: string; k: number}> = ({x, lvl, mark = 0.6, o = 1, label, k}) => {
  const h = 320, y = -h * clamp(lvl);
  return (
    <g opacity={o} transform={`translate(${x} ${GY})`}>
      <defs><clipPath id="jug"><path d="M-110,-320 L-90,0 H90 L110,-320 Z" /></clipPath></defs>
      <rect x={-130} y={y + Math.sin(k * 3) * 3} width={260} height={h + 20} fill={WH} opacity={0.25} clipPath="url(#jug)" />
      <path d="M-110,-320 L-90,0 H90 L110,-320" fill="none" stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
      <path d="M110,-280 C180,-270 180,-140 100,-120" fill="none" stroke={WH} strokeWidth={SW} />
      {range(5).map((i) => <line key={i} x1={-100 + i * 2} y1={-60 - i * 60} x2={-70} y2={-60 - i * 60} stroke={G2} strokeWidth={3} />)}
      <line x1={-110} y1={-h * mark} x2={40} y2={-h * mark} stroke={WH} strokeWidth={4} strokeDasharray="10 8" />
      <text x={-130} y={-h * mark + 8} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} textAnchor="end">{label}</text>
    </g>
  );
};

const D: Record<string, React.FC<DP>> = {
  /* payday: the money lands and just sits there in one big pile */
  pile: ({k, d, ev}) => { const ml = E(ev, 0, d * 0.25), si = E(ev, 1, d * 0.6), bp = E(ev, 2, d * 0.9); return (
    <g><Spot x={CX + 160} w={380} /><Spot x={CX - 440} w={200} />
      <Page x={CX - 440} y={GY} day="PAY" s={0.8} o={p(k, 0, 0.3)} />
      <Rain x={CX + 160} w={300} k={k * 0.8} n={12} y0={-60} y1={GY - 140} o={p(k, ml - 0.2, ml) * (1 - p(k, si, si + 0.6))} />
      <Pile x={CX + 160} amt={p(k, ml, si + 0.4, lin)} />
      <Pop x={CX + 160} y={GY - 300} text="ONE BIG PILE" k={k} at={bp} dark s={20} />
    </g>); },
  /* rent, food, fun, savings: all mixed together */
  mixed: ({k, d, ev}) => { const ts = [E(ev, 0, d * 0.05), E(ev, 1, d * 0.2), E(ev, 2, d * 0.4), E(ev, 3, d * 0.55)], mx = E(ev, 4, d * 0.8); const jumble = p(k, mx, mx + 0.8, inOut); return (
    <g><Spot x={CX} w={480} />
      <Pile x={CX} amt={1} />
      {['RENT', 'FOOD', 'FUN', 'SAVINGS'].map((t, i) => { const x0 = CX - 360 + i * 240, y0 = GY - 400; const a = i * 1.7 + k * 2.2;
        const x = lerp(x0, CX + Math.cos(a) * 90, jumble), y = lerp(y0, GY - 230 + Math.sin(a) * 40, jumble);
        return <Pop key={t} x={x} y={y} text={t} k={k} at={ts[i]} dark s={20} />; })}
    </g>); },
  /* you check the balance, think you're fine, and spend */
  balance: ({k, d, ev}) => { const ch = E(ev, 0, d * 0.2), fn = E(ev, 1, d * 0.6), sp = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX + 200} w={420} />
      <Display x={CX + 200} y={GY - 420} val="£1,240" o={p(k, ch - 0.3, ch)} lit={p(k, fn - 0.2, fn + 0.2) * 0.6} />
      <Tick x={CX + 440} y={GY - 520} e={p(k, fn, fn + 0.4)} s={1.1} />
      <Pile x={CX + 200} amt={1 - 0.4 * p(k, sp, sp + 1.2, lin)} />
      {range(4).map((i) => { const q = p(k, sp + i * 0.15, sp + 0.7 + i * 0.15, inOut); return q <= 0 || q >= 1 ? null : <Coin key={i} x={lerp(CX + 200, CX + 900, q)} y={GY - 150 - Math.sin(q * Math.PI) * 120} r={20} />; })}
      <Fig x={CX - 420} y={GY} pose={k > fn ? 'cheer' : 'think'} k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* ten days before payday it's gone, and you're not quite sure where */
  gone: ({k, d, ev}) => { const td = E(ev, 0, d * 0.15), gn = E(ev, 1, d * 0.5), wh = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX + 160} w={420} />
      <DayStrip x={CX + 120} y={GY - 470} n={30} left={10} o={p(k, 0, 0.3)} hi={p(k, td, td + 0.4)} />
      <Pop x={CX + 380} y={GY - 550} text="10 DAYS LEFT" k={k} at={td + 0.2} dark s={18} />
      <Pile x={CX + 160} amt={0.6 * (1 - p(k, gn - 0.6, gn + 0.2, inOut))} />
      <Fig x={CX - 360} y={GY} pose={k > wh - 0.4 ? 'think' : 'tired'} k={k} o={p(k, 0, 0.4)} />
      <Pop x={CX - 260} y={GY - 320} text="WHERE?" k={k} at={wh} s={22} />
    </g>); },
  /* the day I get paid, every pound gets a job */
  jobs: ({k, d, ev}) => { const pd = E(ev, 0, d * 0.35), ep = E(ev, 1, d * 0.6), jb = E(ev, 2, d * 0.85); const split = p(k, ep, jb + 0.5, inOut); return (
    <g><Spot x={CX + 200} w={460} />
      <Page x={CX - 520} y={GY} day="PAY" s={0.6} o={p(k, pd - 0.3, pd)} rot={-4} />
      <Pile x={CX + 200} amt={1} spread={lerp(1, 1.7, split)} o={p(k, 0, 0.3)} />
      {JOBS.map((t, i) => <Pop key={t} x={CX + 200 + (i - 1.5) * 190 * lerp(0.6, 1, split)} y={GY - 260} text={t} k={k} at={jb - 0.2 + i * 0.12} s={16} dark={i !== 0} />)}
      <Fig x={CX - 300} y={GY} pose={k > ep - 0.3 ? 'point' : 'stand'} k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* savings first, in its own pot; then bills; then food; then fun money */
  pots: ({k, d, ev}) => { const ts = [E(ev, 0, d * 0.05), E(ev, 1, d * 0.45), E(ev, 2, d * 0.65), E(ev, 3, d * 0.85)]; return (
    <g>{JOBS.map((t, i) => <Spot key={t} x={CX - 450 + i * 300} w={160} o={p(k, ts[i] - 0.3, ts[i])} />)}
      {JOBS.map((t, i) => <Pot key={t} x={CX - 450 + i * 300} label={t} fill={p(k, ts[i], ts[i] + 0.8, lin) * [1, 0.85, 0.6, 0.4][i]} o={p(k, ts[i] - 0.4, ts[i])} lit={i === 0 ? p(k, ts[0] + 0.4, ts[0] + 0.8) * 0.6 : 0} />)}
      <Pop x={CX - 450} y={GY - 340} text="FIRST" k={k} at={ts[0] + 0.5} s={18} />
    </g>); },
  /* most banking apps let you set this up in about five minutes */
  app: ({k, d, ev}) => { const ba = E(ev, 0, d * 0.2), su = E(ev, 1, d * 0.45), fv = E(ev, 2, d * 0.8); return (
    <g><Spot x={CX - 160} w={360} /><Spot x={CX + 400} w={220} o={p(k, fv - 0.4, fv)} />
      <App x={CX - 160} o={p(k, ba - 0.3, ba)} on={JOBS.map((_, i) => p(k, su + i * 0.3, su + i * 0.3 + 0.25, inOut))} />
      <Timer x={CX + 400} y={GY - 260} k={p(k, fv, fv + 1.2, lin)} label="5 MIN" o={p(k, fv - 0.4, fv)} />
    </g>); },
  /* now when my fun pot says forty pounds, that's the real number, not a guess */
  fun: ({k, d, ev}) => { const fp = E(ev, 0, d * 0.2), ft = E(ev, 1, d * 0.4), rl = E(ev, 2, d * 0.65), ng = E(ev, 3, d * 0.9); return (
    <g><Spot x={CX - 200} w={340} /><Spot x={CX + 400} w={240} o={p(k, ng - 0.4, ng)} />
      <Pot x={CX - 200} s={1.4} fill={0.4} label="FUN" o={p(k, fp - 0.4, fp)} lit={p(k, rl, rl + 0.4) * 0.7} />
      <Pop x={CX - 200} y={GY - 430} text="£40" k={k} at={ft} s={30} />
      <Tick x={CX + 40} y={GY - 300} e={p(k, rl, rl + 0.4)} s={1.6} />
      <g opacity={p(k, ng - 0.4, ng)}><text x={CX + 400} y={GY - 200} fontFamily={SANS} fontSize={150} fontWeight={800} fill={G2} textAnchor="middle">?</text></g>
      <Cross x={CX + 400} y={GY - 250} e={p(k, ng + 0.1, ng + 0.6, lin)} r={80} />
    </g>); },
  /* it's not about spending less; it's about knowing exactly what you can spend */
  know: ({k, d, ev}) => { const sl = E(ev, 0, d * 0.25), kn = E(ev, 1, d * 0.6), ex = E(ev, 2, d * 0.75); return (
    <g><Spot x={CX - 340} w={260} /><Spot x={CX + 300} w={300} o={p(k, kn - 0.4, kn)} />
      <Pile x={CX - 340} amt={0.45 - 0.2 * p(k, sl - 0.3, sl + 0.5, inOut)} spread={0.8} o={p(k, 0, 0.3)} />
      <Pop x={CX - 340} y={GY - 300} text="SPEND LESS" k={k} at={sl - 0.3} dark s={18} />
      <Cross x={CX - 340} y={GY - 300} e={p(k, sl + 0.4, sl + 0.9, lin)} r={70} />
      <Jug x={CX + 300} lvl={0.6 * p(k, ex - 0.2, ex + 1.0, inOut)} mark={0.6} label="£40" k={k} o={p(k, kn - 0.4, kn)} />
      <Tick x={CX + 470} y={GY - 360} e={p(k, ex + 1.0, ex + 1.4)} s={1.2} />
    </g>); },
  /* closing: the pile sorts itself into four pots */
  final: ({k}) => { const sort = p(k, 0.6, 2.2, inOut); return (
    <g>{JOBS.map((t, i) => <Pot key={t} x={CX - 450 + i * 300} s={0.55} label={t} fill={sort * [1, 0.85, 0.6, 0.4][i]} o={p(k, 0, 0.4)} />)}
      <Pile x={CX} amt={0.6 * (1 - sort)} o={1 - p(k, 2.0, 2.3)} />
      <Burst x={CX} y={GY - 160} e={p(k, 2.2, 2.9, lin)} r={140} />
    </g>); },
};

export const Tryzon12: React.FC<{audio?: string}> = ({audio}) => <TryzonShell audio={audio} TL={TLD} D={D} ALT={"DON'T LET YOUR MONEY SIT IN A PILE.|GIVE EVERY POUND A JOB."} />;

