import React from 'react';
import TL from './timeline.json';
import {BG, Burst, CX, DP, E, Fig, G1, G2, GY, Pop, Rain, SANS, SW, Spot, Tick, TryzonShell, WH, clamp, fall, inOut, lerp, lin, p, range, sway} from '../tryzon/kit';

/**
 * PAY WHAT GETS YOU FREE (tryzon 10): the credit card minimum payment.
 * New props: a credit card, a statement with a highlighted minimum line, a fishing hook baited with the minimum, a month grid that
 * fills to five and a half years, a jar filling with interest coins, a stack of cards with the dearest one glowing, a direct-debit
 * switch on a calendar of repeating ticks, a pit with steps out, scissors cutting the card.
 * Maths (fixed payment, ~20% APR, 1.67%/month): £1,000 at £25/month = 66 months (5.5 years), ~£660 interest; at £50/month =
 * 25 months (about 2 years), ~£230 interest.
 */
const TLD = TL as any;
export const TRYZON10_SECONDS: number = TLD.duration;


/* a credit card, face on; `glow` lights it */
const Card: React.FC<{x: number; y: number; s?: number; o?: number; rot?: number; glow?: number; label?: string; cut?: number}> = ({x, y, s = 1, o = 1, rot = 0, glow = 0, label = '', cut = 0}) => {
  const half = (side: number) => (
    <g transform={`translate(${side * cut * 60} ${cut * 50 * (side > 0 ? 1 : 0.6)}) rotate(${side * cut * 14})`} clipPath={`url(#half${side > 0 ? 'R' : 'L'})`}>
      <rect x={-170} y={-108} width={340} height={216} rx={22} fill={glow > 0.5 ? WH : BG} stroke={WH} strokeWidth={SW} />
      <rect x={-130} y={-50} width={56} height={42} rx={8} fill={BG} stroke={glow > 0.5 ? BG : WH} strokeWidth={3} />
      {range(4).map((i) => <rect key={i} x={-130 + i * 68} y={30} width={52} height={10} rx={5} fill={glow > 0.5 ? BG : G1} opacity={0.8} />)}
      {label && <text x={120} y={-62} fontFamily={SANS} fontSize={22} fontWeight={800} fill={glow > 0.5 ? BG : WH} textAnchor="end" letterSpacing={3}>{label}</text>}
    </g>
  );
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs><clipPath id="halfL"><rect x={-200} y={-140} width={200 + 6} height={280} /></clipPath><clipPath id="halfR"><rect x={0} y={-140} width={200} height={280} /></clipPath></defs>
      {glow > 0 && <circle r={240} fill="url(#halo)" opacity={glow} />}
      {half(-1)}{half(1)}
    </g>
  );
};
/* a statement on the ground, lines of text, one highlighted row */
const Statement: React.FC<{x: number; s?: number; o?: number; hi?: number; val?: string}> = ({x, s = 1, o = 1, hi = 0, val = '£25'}) => (
  <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-150,0 V-420 H110 L150,-380 V0 Z" />
    <path d="M110,-420 V-380 H150" fill="none" strokeWidth={3} />
    <text x={-120} y={-370} fontFamily={SANS} fontSize={22} fontWeight={800} fill={WH} stroke="none" letterSpacing={4}>STATEMENT</text>
    {range(5).map((i) => <line key={i} x1={-120} y1={-320 + i * 40} x2={60 - (i % 2) * 50} y2={-320 + i * 40} strokeWidth={3} stroke={G2} />)}
    <rect x={-130} y={-112} width={260} height={64} rx={12} fill={hi > 0.5 ? WH : BG} stroke={WH} strokeWidth={3} opacity={0.4 + 0.6 * hi} />
    <text x={-112} y={-70} fontFamily={SANS} fontSize={20} fontWeight={800} fill={hi > 0.5 ? BG : G1} stroke="none" letterSpacing={3}>MINIMUM</text>
    <text x={112} y={-70} fontFamily={SANS} fontSize={28} fontWeight={800} fill={hi > 0.5 ? BG : WH} stroke="none" textAnchor="end">{val}</text>
  </g>
);
/* a fishing hook on a line from above, baited with a pill */
const Hook: React.FC<{x: number; y: number; o?: number; bait: string; swing?: number}> = ({x, y, o = 1, bait, swing = 0}) => (
  <g opacity={o} transform={`translate(${x} 0) rotate(${swing} 0 -40)`}>
    <line x1={0} y1={-40} x2={0} y2={y - 60} stroke={G1} strokeWidth={3} />
    <g transform={`translate(0 ${y}) scale(2.2) translate(0 ${-y})`}>
      <path d={`M0,${y - 60} V${y} a34,34 0 1 1 -60,-20 l-10,-16`} fill="none" stroke={WH} strokeWidth={5} strokeLinecap="round" />
      <line x1={-30} y1={y + 34} x2={-30} y2={y + 52} stroke={G1} strokeWidth={2} /><g transform={`translate(-30 ${y + 74})`}><rect x={-62} y={-22} width={124} height={44} rx={22} fill={WH} /><text y={9} fontFamily={SANS} fontSize={22} fontWeight={800} fill={BG} textAnchor="middle" letterSpacing={2}>{bait}</text></g>
    </g>
  </g>
);
/* months: a grid of small cells, 12 to a row (one row a year); n = months filled */
const Months: React.FC<{x: number; y: number; n: number; total: number; o?: number; cell?: number}> = ({x, y, n, total, o = 1, cell = 34}) => {
  const rows = Math.ceil(total / 12);
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      {range(total).map((i) => { const r = Math.floor(i / 12), c = i % 12, q = clamp(n - i); return (
        <g key={i} transform={`translate(${(c - 5.5) * (cell + 8)} ${(r - rows + 1) * (cell + 8)})`}>
          <rect x={-cell / 2} y={-cell / 2} width={cell} height={cell} rx={6} fill={q > 0.5 ? WH : BG} stroke={WH} strokeWidth={2} opacity={0.35 + 0.65 * q} />
        </g>); })}
      {range(rows).map((r) => <text key={r} x={-6.5 * (cell + 8) - 14} y={(r - rows + 1) * (cell + 8) + 7} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} textAnchor="end" opacity={clamp(n / 12 - r + 0.3)}>Y{r + 1}</text>)}
    </g>
  );
};
/* a glass jar; `fill` 0..1 coins inside */
const Jar: React.FC<{x: number; s?: number; o?: number; fill: number; label?: string}> = ({x, s = 1, o = 1, fill, label}) => {
  const n = Math.round(clamp(fill) * 24);
  return (
    <g transform={`translate(${x} ${GY}) scale(${s})`} opacity={o}>
      {range(n).map((i) => <g key={i} transform={`translate(${((i % 5) - 2) * 40 + (Math.floor(i / 5) % 2) * 18 - 8} ${-26 - Math.floor(i / 5) * 40})`}><circle r={18} fill={BG} stroke={WH} strokeWidth={3} /><text y={7} fontFamily={SANS} fontSize={18} fontWeight={800} fill={WH} textAnchor="middle">£</text></g>)}
      <path d="M-120,-260 V-20 Q-120,0 -100,0 H100 Q120,0 120,-20 V-260" fill="none" stroke={WH} strokeWidth={SW} />
      <rect x={-130} y={-290} width={260} height={30} rx={10} fill={BG} stroke={WH} strokeWidth={SW} />
      {label && <text y={-320} fontFamily={SANS} fontSize={22} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={5}>{label}</text>}
    </g>
  );
};
/* a toggle switch; on 0..1 */
const Switch: React.FC<{x: number; y: number; on: number; o?: number; label: string}> = ({x, y, on, o = 1, label}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {on > 0.5 && <circle cx={40} r={120} fill="url(#halo)" />}
    <rect x={-80} y={-40} width={160} height={80} rx={40} fill={on > 0.5 ? WH : BG} stroke={WH} strokeWidth={SW} />
    <circle cx={lerp(-40, 40, on)} r={30} fill={on > 0.5 ? BG : WH} />
    <text y={86} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={5}>{label}</text>
  </g>
);
/* a pit cut into the ground with steps climbing out to the right; depth in px */
const Pit: React.FC<{x: number; o?: number; steps?: number}> = ({x, o = 1, steps = 1}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`} fill="none" stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-260} y={-2} width={520} height={210} fill={BG} stroke="none" />
    <path d="M-300,0 H-220 V180 H220 V0 H300" />
    {range(5).map((i) => { const q = clamp(steps * 5 - i); return q <= 0 ? null : <path key={i} opacity={q} d={`M${220 - (5 - i) * 44},${180 - i * 36} h44 v-36`} />; })}
  </g>
);
/* scissors (two blades on a pivot); open 0..1 */
const Scissors: React.FC<{x: number; y: number; open: number; o?: number}> = ({x, y, open, o = 1}) => {
  const a = 8 + open * 22;
  const blade = (sgn: number) => (
    <g transform={`rotate(${sgn * a})`}>
      <path d="M0,0 L240,-8 L240,8 Z" fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" transform={`scale(1 ${sgn})`} />
      <ellipse cx={-90} cy={sgn * 30} rx={46} ry={30} fill={BG} stroke={WH} strokeWidth={SW} />
      <line x1={0} y1={0} x2={-50} y2={sgn * 22} stroke={WH} strokeWidth={SW} />
    </g>
  );
  return <g opacity={o} transform={`translate(${x} ${y}) rotate(180)`}>{blade(1)}{blade(-1)}<circle r={8} fill={WH} /></g>;
};

const D: Record<string, React.FC<DP>> = {
  /* your credit card bill says minimum payment, twenty-five pounds; feels like a relief */
  bill: ({k, d, ev}) => { const mn = E(ev, 0, d * 0.25), tw = E(ev, 1, d * 0.4), rl = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX - 120} w={340} /><Spot x={CX + 420} w={220} o={p(k, mn - 0.2, mn + 0.2)} />
      <Statement x={CX - 120} o={p(k, 0, 0.35)} hi={p(k, tw - 0.1, tw + 0.2)} />
      <Card x={CX + 420} y={fall(k, 0.2, GY - 600, GY - 300)} s={0.75} rot={-8 + sway(k, 3)} o={p(k, 0.1, 0.4)} />
      <Fig x={lerp(CX - 900, CX - 560, p(k, 0, 1.0))} y={GY} pose={k < 1 ? 'walk' : k > rl - 0.2 ? 'cheer' : 'stand'} k={k} o={p(k, 0, 0.4)} />
      <Pop x={CX - 120} y={GY - 500} text="PHEW" k={k} at={rl} dark s={20} />
    </g>); },
  /* it shouldn't: that number is there to keep you paying for as long as possible */
  hook: ({k, d, ev}) => { const sh = E(ev, 0, d * 0.05), nb = E(ev, 1, d * 0.3), kp = E(ev, 2, d * 0.6), lg = E(ev, 3, d * 0.85); const reel = p(k, kp, lg + 0.8, inOut); return (
    <g><Spot x={CX} w={420} />
      <Hook x={CX + 160} y={GY - 360 - reel * 60} bait="£25" o={p(k, sh, nb)} swing={sway(k, 5)} />
      <Fig x={CX - 300 + reel * 120} y={GY} pose={reel > 0.1 ? 'walk' : 'think'} k={k} o={p(k, 0, 0.4)} />
      <Pop x={CX + 560} y={GY - 300} text="AS LONG AS POSSIBLE" k={k} at={lg} dark s={20} />
    </g>); },
  /* picture a thousand pounds on a card, at around twenty percent interest */
  balance: ({k, d, ev}) => { const th = E(ev, 0, d * 0.25), cd = E(ev, 1, d * 0.5), pc = E(ev, 2, d * 0.8); return (
    <g><Spot x={CX} w={460} />
      <Card x={CX} y={GY - 290} s={1.1} rot={sway(k, 2)} o={p(k, cd - 0.4, cd)} glow={0.3} />
      <Pop x={CX} y={GY - 520} text="£1,000" k={k} at={th} s={30} />
      <Pop x={CX + 300} y={GY - 120} text="~20% INTEREST" k={k} at={pc} dark s={20} />
      <Rain x={CX} w={500} k={k * 0.6} n={8} y0={-40} y1={GY - 420} o={p(k, th, th + 0.4) * (1 - p(k, cd, cd + 0.4))} />
    </g>); },
  /* pay just twenty-five a month and it takes about five and a half years to clear */
  years: ({k, d, ev}) => { const tf = E(ev, 0, d * 0.15), mo = E(ev, 1, d * 0.3), fv = E(ev, 2, d * 0.7); const fillT = p(k, mo, fv + 0.6, lin); return (
    <g><Spot x={CX + 120} w={560} />
      <Months x={CX + 120} y={GY - 120} n={fillT * 66} total={72} o={p(k, mo - 0.4, mo)} />
      <Pop x={CX - 560} y={GY - 520} text="£25 / MONTH" k={k} at={tf} dark s={20} />
      <Pop x={CX + 120} y={GY - 480} text="5½ YEARS" k={k} at={fv + 0.5} s={26} />
      <Fig x={CX - 620} y={GY} pose="tired" k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* you'd hand over more than six hundred pounds in interest, for a thousand pounds of stuff */
  interest: ({k, d, ev}) => { const ho = E(ev, 0, d * 0.1), sx = E(ev, 1, d * 0.35), st = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX - 300} w={300} /><Spot x={CX + 300} w={300} />
      <Jar x={CX + 300} fill={p(k, ho, sx + 1.2, lin) * 0.66} label="INTEREST" o={p(k, 0, 0.3)} />
      <Pop x={CX + 300} y={GY - 410} text="£600+" k={k} at={sx + 0.4} s={26} />
      <Card x={CX - 300} y={GY - 140} s={0.6} o={p(k, 0, 0.3)} rot={-4} />
      <Pop x={CX - 300} y={GY - 310} text="£1,000 OF STUFF" k={k} at={st} dark s={18} />
    </g>); },
  /* here's what I do: I pay more than the minimum, every month, starting with the card that charges the most */
  more: ({k, d, ev}) => { const pm = E(ev, 0, d * 0.25), ev2 = E(ev, 1, d * 0.45), cm = E(ev, 2, d * 0.85); const lit = p(k, cm - 0.2, cm + 0.3); return (
    <g><Spot x={CX + 260} w={360} />
      {[0, 1, 2].map((i) => <Card key={i} x={CX + 260 + (i - 1) * 40} y={GY - 140 - i * 70 - (i === 2 ? lit * 60 : 0)} s={0.7} rot={(i - 1) * 4} glow={i === 2 ? lit : 0} label={['12%', '18%', '29%'][i]} o={p(k, 0.1 * i, 0.3 + 0.1 * i)} />)}
      <Fig x={CX - 360} y={GY} pose={k > pm - 0.2 ? 'point' : 'stand'} k={k} o={p(k, 0, 0.4)} />
      <Pop x={CX - 360} y={GY - 300} text="MORE THAN £25" k={k} at={pm} s={20} />
      <Pop x={CX - 360} y={GY - 380} text="EVERY MONTH" k={k} at={ev2} dark s={18} />
      <Pop x={CX + 260} y={GY - 560} text="HIGHEST RATE FIRST" k={k} at={cm + 0.3} dark s={20} />
    </g>); },
  /* even fifty a month: gone in about two years; the interest drops to around two hundred */
  faster: ({k, d, ev}) => { const ff = E(ev, 0, d * 0.15), gn = E(ev, 1, d * 0.45), dr = E(ev, 2, d * 0.75); const drop = p(k, dr, dr + 1.0, inOut); return (
    <g><Spot x={CX - 280} w={420} /><Spot x={CX + 440} w={240} />
      <Months x={CX - 280} y={GY - 160} n={p(k, ff + 0.4, gn + 0.6, lin) * 25} total={24} o={p(k, ff - 0.3, ff)} cell={30} />
      <Pop x={CX - 280} y={GY - 360} text="£50 / MONTH" k={k} at={ff} dark s={20} />
      <Tick x={CX - 280} y={GY - 40} e={p(k, gn + 0.4, gn + 0.8)} s={1.4} />
      <Jar x={CX + 440} s={0.7} fill={lerp(0.66, 0.22, drop)} label="INTEREST" o={p(k, dr - 0.6, dr - 0.2)} />
      <Pop x={CX + 440} y={GY - 330} text={drop > 0.5 ? '~£200' : '£600+'} k={k} at={dr - 0.2} s={22} />
    </g>); },
  /* I set it as a direct debit so I never have to decide */
  auto: ({k, d, ev}) => { const st = E(ev, 0, d * 0.2), dd = E(ev, 1, d * 0.4), nv = E(ev, 2, d * 0.75); const on = p(k, dd, dd + 0.35, inOut); return (
    <g><Spot x={CX - 300} w={300} /><Spot x={CX + 300} w={340} />
      <Switch x={CX - 300} y={GY - 240} on={on} label="DIRECT DEBIT" o={p(k, st - 0.3, st)} />
      {range(12).map((i) => { const c = i % 4, r = Math.floor(i / 4), at = dd + 0.4 + i * 0.12; return (
        <g key={i} transform={`translate(${CX + 300 + (c - 1.5) * 96} ${GY - 360 + r * 96})`} opacity={p(k, st, st + 0.4)}>
          <rect x={-38} y={-38} width={76} height={76} rx={12} fill={BG} stroke={WH} strokeWidth={3} opacity={0.7} />
          <Tick x={0} y={8} e={p(k, at, at + 0.25)} s={0.9} />
        </g>); })}
      <Pop x={CX + 300} y={GY - 470} text="EVERY MONTH, AUTOMATIC" k={k} at={nv} dark s={18} />
    </g>); },
  /* the minimum keeps you in debt; anything above it gets you out */
  out: ({k, d, ev}) => { const mn = E(ev, 0, d * 0.1), an = E(ev, 1, d * 0.55), ot = E(ev, 2, d * 0.9); const climb = p(k, an, ot + 0.5, inOut); const fx = lerp(CX - 40, CX + 320, climb), fy = lerp(GY + 180, GY, climb); return (
    <g><Spot x={CX + 40} w={420} />
      <Pit x={CX + 40} steps={p(k, an - 0.2, an + 0.6, lin)} o={p(k, 0, 0.3)} />
      <Fig x={fx} y={fy} pose={climb > 0.02 && climb < 0.98 ? 'walk' : climb >= 0.98 ? 'cheer' : 'tired'} k={k} o={p(k, 0, 0.4)} s={0.8} />
      <Pop x={CX - 120} y={GY - 140} text="MINIMUM" k={k} at={mn} out={an} dark s={18} />
      <Pop x={CX + 380} y={GY - 260} text="ABOVE IT" k={k} at={an + 0.2} s={20} />
    </g>); },
  /* closing: scissors cut the card */
  final: ({k}) => { const cut = p(k, 1.0, 1.4, inOut); return (
    <g><Spot x={CX} w={320} />
      <Card x={CX} y={GY - 200} s={0.8} o={p(k, 0, 0.4)} cut={cut} rot={sway(k, 2)} />
      <Scissors x={CX + 40} y={GY - 200 - 200 * (1 - p(k, 0.2, 0.9))} open={1 - p(k, 0.9, 1.1)} o={p(k, 0.2, 0.5) * (1 - p(k, 1.6, 2.0))} />
      <Burst x={CX} y={GY - 200} e={p(k, 1.1, 1.8, lin)} r={140} />
    </g>); },
};

export const Tryzon10: React.FC<{audio?: string}> = ({audio}) => <TryzonShell audio={audio} TL={TLD} D={D} ALT={"DON'T PAY WHAT THEY ASK FOR.|PAY WHAT GETS YOU FREE."} />;
