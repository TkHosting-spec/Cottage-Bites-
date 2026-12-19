import React from 'react';
import TL from './timeline.json';
import {BG, Burst, Coin, Cross, CX, DP, E, Fig, G1, G2, G3, GY, Pop, SANS, SW, Spot, Tick, TryzonShell, WH, clamp, fall, hash, inOut, lerp, lin, p, range} from '../tryzon/kit';

/**
 * PAY IN FOUR IS STILL NINETY (tryzon 13): buy now, pay later.
 * New props: a trainer box with a big price card that splits into four payment chips, a pair of stacks (£90 vs 4 x £22.50)
 * on a level shelf, shopping bags dropping in one by one, next month's wallet being emptied by slices, a four-step payment
 * track with a missed step and a credit file, a receipt list that adds up to one number, two bars (your guess vs the real
 * total), a curtain sliding over the price.
 */
const TLD = TL as any;
export const TRYZON13_SECONDS: number = TLD.duration;

/* a trainer box with a lid */
const Box: React.FC<{x: number; s?: number; o?: number; lid?: number; label?: string}> = ({x, s = 1, o = 1, lid = 0, label = 'TRAINERS'}) => (
  <g opacity={o} transform={`translate(${x} ${GY}) scale(${s})`} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <rect x={-170} y={-150} width={340} height={150} rx={10} />
    <g transform={`translate(0 ${-lid * 50}) rotate(${-lid * 8} -170 -150)`}><rect x={-180} y={-190} width={360} height={46} rx={10} /></g>
    <path d="M-120,-60 C-60,-100 40,-100 110,-70" fill="none" strokeWidth={3} opacity={0.5} />
    <text y={-28} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} stroke="none" textAnchor="middle" letterSpacing={6}>{label}</text>
  </g>
);
/* a price card; split 0..1 cuts it into four payment chips that spread apart */
const Price: React.FC<{x: number; y: number; split: number; o?: number; s?: number; whole?: string; part?: string; lit?: number}> = ({x, y, split, o = 1, s = 1, whole = '£90', part = '£22.50', lit = 0}) => {
  const q = clamp(split);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
      {lit > 0 && <circle r={230} fill="url(#halo)" opacity={lit} />}
      {q < 0.5 && <g opacity={1 - q * 2}>
        <rect x={-180} y={-80} width={360} height={160} rx={20} fill={BG} stroke={WH} strokeWidth={SW} />
        <text y={30} fontFamily={SANS} fontSize={88} fontWeight={800} fill={WH} textAnchor="middle">{whole}</text>
      </g>}
      {q > 0 && range(4).map((i) => { const dx = (i - 1.5) * lerp(90, 230, q); return (
        <g key={i} opacity={clamp(q * 2)} transform={`translate(${dx} ${Math.sin(q * Math.PI) * -20})`}>
          <rect x={-100} y={-70} width={200} height={140} rx={18} fill={BG} stroke={WH} strokeWidth={SW} />
          <text y={-24} fontFamily={SANS} fontSize={16} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{`${i + 1} OF 4`}</text>
          <text y={36} fontFamily={SANS} fontSize={46} fontWeight={800} fill={WH} textAnchor="middle">{part}</text>
        </g>); })}
    </g>
  );
};
/* a stack of coins on the floor */
const Stack: React.FC<{x: number; n: number; o?: number; r?: number; label?: string}> = ({x, n, o = 1, r = 34, label}) => (
  <g opacity={o}>
    {range(Math.max(0, Math.round(n))).map((i) => <g key={i} transform={`translate(${x} ${GY - 14 - i * 16})`}>
      <ellipse rx={r} ry={10} fill={BG} stroke={WH} strokeWidth={3} /></g>)}
    {label && <text x={x} y={GY + 40} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{label}</text>}
  </g>
);
/* a shopping bag with a word on it */
const Bag: React.FC<{x: number; y: number; label: string; o?: number; s?: number; rot?: number}> = ({x, y, label, o = 1, s = 1, rot = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-45,-150 C-45,-210 45,-210 45,-150" fill="none" />
    <path d="M-95,-150 H95 L110,0 H-110 Z" />
    <text y={-58} fontFamily={SANS} fontSize={label.length > 6 ? 20 : 26} fontWeight={800} fill={WH} stroke="none" textAnchor="middle" letterSpacing={3}>{label}</text>
  </g>
);
/* a wallet labelled with a month; fill 0..1 of notes inside */
const Wallet: React.FC<{x: number; fill: number; o?: number; label: string; lit?: number}> = ({x, fill, o = 1, label, lit = 0}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`}>
    {lit > 0 && <circle cy={-150} r={220} fill="url(#halo)" opacity={lit} />}
    {range(4).map((i) => <rect key={i} x={-130 + i * 8} y={-250 + (1 - clamp(fill * 4 - i)) * 120} width={250} height={110} rx={10} fill={BG} stroke={WH} strokeWidth={3} opacity={clamp(fill * 4 - i)} />)}
    <rect x={-170} y={-200} width={340} height={200} rx={26} fill={BG} stroke={WH} strokeWidth={SW} />
    <rect x={60} y={-130} width={110} height={70} rx={14} fill={BG} stroke={WH} strokeWidth={3} />
    <circle cx={95} cy={-95} r={10} fill={WH} />
    <text x={-60} y={-80} fontFamily={SANS} fontSize={22} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{label}</text>
  </g>
);
/* four payment steps on a track; done = how many are paid, miss = index of a missed one (-1 none) */
const Track: React.FC<{x: number; y: number; done: number; miss?: number; o?: number; mk?: number}> = ({x, y, done, miss = -1, o = 1, mk = 0}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <line x1={-330} y1={0} x2={330} y2={0} stroke={G2} strokeWidth={4} strokeDasharray="10 10" />
    {range(4).map((i) => { const q = clamp(done - i); const missed = i === miss; return (
      <g key={i} transform={`translate(${(i - 1.5) * 220} 0)`}>
        <circle r={54} fill={!missed && q > 0.5 ? WH : BG} stroke={WH} strokeWidth={SW} strokeDasharray={missed ? '8 8' : undefined} />
        <text y={14} fontFamily={SANS} fontSize={38} fontWeight={800} fill={!missed && q > 0.5 ? BG : WH} textAnchor="middle">{missed ? (mk > 0.5 ? '!' : '') : i + 1}</text>
      </g>); })}
  </g>
);
/* a credit file: a folder with lines; extra = 0..1, a new line writes itself in */
const File: React.FC<{x: number; o?: number; extra: number}> = ({x, o = 1, extra}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-160,-380 H-40 L-10,-350 H160 V0 H-160 Z" />
    <text x={0} y={-300} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} stroke="none" textAnchor="middle" letterSpacing={5}>CREDIT FILE</text>
    {range(4).map((i) => <line key={i} x1={-120} y1={-250 + i * 44} x2={i % 2 ? 60 : 110} y2={-250 + i * 44} stroke={G2} strokeWidth={6} strokeLinecap="round" />)}
    <line x1={-120} y1={-74} x2={lerp(-120, 120, clamp(extra))} y2={-74} stroke={WH} strokeWidth={10} strokeLinecap="round" />
  </g>
);
/* a receipt that lists plans one by one, then a total line */
const PLANS = [['TRAINERS', '£90'], ['JACKET', '£60'], ['HOODIE', '£45'], ['PARTY', '£35'], ['HEADPHONES', '£80']];
const Receipt: React.FC<{x: number; rows: number; total: number; o?: number; lit?: number}> = ({x, rows, total, o = 1, lit = 0}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`}>
    {lit > 0 && <circle cy={-300} r={280} fill="url(#halo)" opacity={lit} />}
    <path d="M-190,-620 H190 V-20 l-24,20 l-24,-20 l-24,20 l-24,-20 l-24,20 l-24,-20 l-24,20 l-24,-20 l-24,20 l-24,-20 l-24,20 l-24,-20 l-24,20 l-24,-20 l-24,20 l-22,-20 Z" fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
    <text y={-560} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={6}>MY PLANS</text>
    {PLANS.map(([a, b], i) => { const q = clamp(rows - i); return q <= 0 ? null : (
      <g key={a} opacity={q} transform={`translate(${(1 - q) * 30} ${-490 + i * 64})`}>
        <text x={-150} fontFamily={SANS} fontSize={24} fontWeight={700} fill={WH} letterSpacing={2}>{a}</text>
        <text x={150} fontFamily={SANS} fontSize={24} fontWeight={700} fill={WH} textAnchor="end">{b}</text>
      </g>); })}
    <line x1={-150} y1={-150} x2={lerp(-150, 150, clamp(total * 2))} y2={-150} stroke={WH} strokeWidth={3} />
    {total > 0.3 && <text y={-70} fontFamily={SANS} fontSize={64} fontWeight={800} fill={WH} textAnchor="middle" opacity={clamp((total - 0.3) / 0.4)}>£310</text>}
  </g>
);
/* a tall bar with a label under it; h 0..1 of 560 px */
const Bar: React.FC<{x: number; h: number; label: string; val?: string; o?: number; dashed?: boolean}> = ({x, h, label, val = '', o = 1, dashed}) => {
  const hh = 560 * clamp(h);
  return (
    <g opacity={o} transform={`translate(${x} ${GY})`}>
      <rect x={-80} y={-hh} width={160} height={hh} rx={14} fill={dashed ? BG : WH} fillOpacity={dashed ? 1 : 0.85} stroke={WH} strokeWidth={SW} strokeDasharray={dashed ? '12 10' : undefined} />
      {val && hh > 40 && <text y={-hh - 24} fontFamily={SANS} fontSize={40} fontWeight={800} fill={WH} textAnchor="middle">{val}</text>}
      <text y={44} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{label}</text>
    </g>
  );
};

const D: Record<string, React.FC<DP>> = {
  /* ninety pounds for trainers, or four easy payments of twenty-two fifty */
  price: ({k, d, ev}) => { const nn = E(ev, 0, d * 0.1), fo = E(ev, 1, d * 0.45), tw = E(ev, 2, d * 0.8); return (
    <g><Spot x={CX} w={460} />
      <Box x={CX} o={p(k, 0, 0.3)} lid={p(k, fo - 0.4, fo + 0.2, inOut)} />
      <Price x={CX} y={GY - 400} split={p(k, fo, tw + 0.2, inOut)} o={p(k, nn - 0.2, nn + 0.1)} />
      <Pop x={CX} y={GY - 560} text="EASY" k={k} at={fo + 0.8} dark s={18} />
    </g>); },
  /* it feels cheaper; it isn't; it's the same ninety pounds */
  same: ({k, d, ev}) => { const ch = E(ev, 0, d * 0.2), is = E(ev, 1, d * 0.5), sm = E(ev, 2, d * 0.75); const grow = p(k, sm - 0.2, sm + 0.9, lin); return (
    <g><Spot x={CX - 320} w={240} /><Spot x={CX + 320} w={300} />
      <Stack x={CX - 320} n={18} label="IN ONE" o={p(k, 0, 0.3)} />
      <Stack x={CX + 320} n={4.5 + 13.5 * grow} label="IN FOUR" o={p(k, 0, 0.3)} />
      <Pop x={CX + 320} y={GY - 140 - 216 * grow} text="CHEAPER?" k={k} at={ch} out={is} s={18} dark />
      <Cross x={CX + 320} y={GY - 260} e={p(k, is, is + 0.4, lin)} r={60} />
      <line x1={CX - 420} y1={GY - 312} x2={CX + 420} y2={GY - 312} stroke={WH} strokeWidth={3} strokeDasharray="10 8" opacity={p(k, sm + 0.8, sm + 1.2)} />
      <Pop x={CX} y={GY - 380} text="SAME £90" k={k} at={sm + 0.9} s={24} />
    </g>); },
  /* never just one: a jacket, a hoodie, something for a party */
  bags: ({k, d, ev}) => { const ts = [E(ev, 0, d * 0.1), E(ev, 1, d * 0.3), E(ev, 2, d * 0.5), E(ev, 3, d * 0.75)]; const L = ['TRAINERS', 'JACKET', 'HOODIE', 'PARTY']; return (
    <g><Spot x={CX} w={560} />
      {L.map((t, i) => { const x = CX - 390 + i * 260; return <Bag key={t} x={x} y={i === 0 ? GY : fall(k, ts[i], -300, GY)} label={t} rot={i === 0 ? 0 : (hash(i) - 0.5) * 8 * (1 - p(k, ts[i] + 0.5, ts[i] + 1))} o={i === 0 ? p(k, 0, 0.3) : (k > ts[i] ? 1 : 0)} />; })}
      {L.map((t, i) => i === 0 ? null : <Pop key={t} x={CX - 390 + i * 260} y={GY - 270} text="4 x" k={k} at={ts[i] + 0.6} s={14} dark />)}
    </g>); },
  /* each one is small; together it's next month's money already gone */
  month: ({k, d, ev}) => { const sm = E(ev, 0, d * 0.2), tg = E(ev, 1, d * 0.45), gn = E(ev, 2, d * 0.85); const drain = p(k, tg, gn + 0.3, inOut); return (
    <g><Spot x={CX + 280} w={380} /><Spot x={CX - 420} w={220} />
      <Price x={CX - 420} y={GY - 320} split={1} s={0.42} o={p(k, sm - 0.3, sm)} />
      <Pop x={CX - 420} y={GY - 160} text="SMALL" k={k} at={sm} dark s={16} />
      <Wallet x={CX + 280} fill={1 - drain} label="NEXT MONTH" o={p(k, tg - 0.6, tg - 0.2)} />
      {range(6).map((i) => { const q = p(k, tg + i * 0.3, tg + i * 0.3 + 0.7, inOut); return q <= 0 || q >= 1 ? null : (
        <rect key={i} x={lerp(CX + 160, CX - 360, q)} y={GY - 300 - Math.sin(q * Math.PI) * 120} width={120} height={56} rx={8} fill={BG} stroke={WH} strokeWidth={3} />); })}
      <Pop x={CX + 280} y={GY - 300} text="GONE" k={k} at={gn} s={22} />
    </g>); },
  /* miss one: late fees, and it can show up on your credit file */
  miss: ({k, d, ev}) => { const ms = E(ev, 0, d * 0.1), lt = E(ev, 1, d * 0.35), cr = E(ev, 2, d * 0.8); const slide = p(k, cr - 1.0, cr - 0.4, inOut); return (
    <g><Spot x={lerp(CX, CX - 300, slide)} w={480} /><Spot x={CX + 400} w={240} o={slide} />
      <Track x={lerp(CX, CX - 300, slide)} y={GY - 300} done={1 + p(k, 0, ms - 0.2, lin)} miss={2} mk={p(k, ms, ms + 0.3)} o={p(k, 0, 0.3)} />
      <Pop x={lerp(CX + 110, CX - 190, slide)} y={GY - 420} text="LATE FEE" k={k} at={lt} dark s={20} />
      <File x={CX + 400} o={slide} extra={p(k, cr, cr + 0.8, lin)} />
    </g>); },
  /* if I can't pay in full today, I don't buy it today */
  rule: ({k, d, ev}) => { const fl = E(ev, 0, d * 0.4), dn = E(ev, 1, d * 0.75); return (
    <g><Spot x={CX + 200} w={420} /><Spot x={CX - 420} w={200} />
      <Fig x={CX - 420} y={GY} pose={k > dn ? 'point' : 'think'} k={k} o={p(k, 0, 0.4)} />
      <Box x={CX + 200} s={0.9} o={p(k, 0, 0.3)} />
      <Price x={CX + 200} y={GY - 380} split={0} s={0.8} o={p(k, fl - 0.4, fl)} lit={p(k, fl, fl + 0.3) * 0.5 * (1 - p(k, dn, dn + 0.3))} />
      <Pop x={CX + 200} y={GY - 520} text="IN FULL, TODAY?" k={k} at={fl} dark s={18} />
      <Cross x={CX + 200} y={GY - 120} e={p(k, dn, dn + 0.5, lin)} r={110} />
      <Pop x={CX + 200} y={GY - 260} text="NOT TODAY" k={k} at={dn + 0.5} s={20} />
    </g>); },
  /* if I do split something, I add up every plan: one number, all of it */
  addup: ({k, d, ev}) => { const ad = E(ev, 0, d * 0.3), on = E(ev, 1, d * 0.7), al = E(ev, 2, d * 0.9); return (
    <g><Spot x={CX + 120} w={420} />
      <Receipt x={CX + 120} rows={p(k, ad - 0.3, on - 0.2, lin) * 5} total={p(k, on - 0.1, al + 0.4, lin)} o={p(k, 0, 0.3)} lit={p(k, al, al + 0.4) * 0.5} />
      <Fig x={CX - 440} y={GY} pose={k > on ? 'point' : 'think'} k={k} o={p(k, 0, 0.4)} />
    </g>); },
  /* most people never see that total; it's usually bigger than you'd guess */
  total: ({k, d, ev}) => { const nv = E(ev, 0, d * 0.2), bg = E(ev, 1, d * 0.6), gs = E(ev, 2, d * 0.85); return (
    <g><Spot x={CX - 200} w={240} /><Spot x={CX + 200} w={260} o={p(k, bg - 0.4, bg)} />
      <Bar x={CX - 200} h={0.32 * p(k, nv - 0.2, nv + 0.5, inOut)} label="YOUR GUESS" val="£120" dashed o={p(k, nv - 0.3, nv)} />
      <Bar x={CX + 200} h={0.82 * p(k, bg, bg + 1.0, inOut)} label="REAL TOTAL" val="£310" o={p(k, bg - 0.3, bg)} />
      <Pop x={CX - 200} y={GY - 300} text="?" k={k} at={gs} dark s={22} />
    </g>); },
  /* splitting a price doesn't make it smaller; it just hides it */
  hides: ({k, d, ev}) => { const sm = E(ev, 0, d * 0.25), hd = E(ev, 1, d * 0.7); const join = p(k, sm - 0.2, sm + 0.6, inOut), cur = p(k, hd - 0.3, hd + 0.5, inOut); return (
    <g><Spot x={CX} w={460} />
      <Price x={CX} y={GY - 340} split={1 - join} s={0.9} o={p(k, 0, 0.3)} />
      <Pop x={CX} y={GY - 500} text="STILL £90" k={k} at={sm + 0.5} dark s={20} out={hd - 0.2} />
      <g opacity={cur}>
        <rect x={CX - 240} y={GY - 480} width={480 * cur} height={300} rx={16} fill={G3} stroke={WH} strokeWidth={SW} />
        {range(5).map((i) => <line key={i} x1={CX - 240 + (i + 1) * 80 * cur} y1={GY - 470} x2={CX - 240 + (i + 1) * 80 * cur} y2={GY - 190} stroke={G2} strokeWidth={3} />)}
      </g>
      <Box x={CX} s={0.8} o={p(k, 0, 0.3)} />
    </g>); },
  /* closing: four chips slide back into one coin, paid in one */
  final: ({k}) => { const m = p(k, 0.5, 2.0, inOut); return (
    <g><Spot x={CX} w={360} />
      <Price x={CX} y={GY - 130} split={1 - m} s={0.5} o={p(k, 0, 0.3) * (1 - p(k, 2.0, 2.3))} />
      <Coin x={CX} y={GY - 130} r={90} o={p(k, 2.0, 2.3)} />
      <Tick x={CX + 140} y={GY - 230} e={p(k, 2.4, 2.8)} s={1.2} />
      <Burst x={CX} y={GY - 130} e={p(k, 2.1, 2.8, lin)} r={160} />
    </g>); },
};

export const Tryzon13: React.FC<{audio?: string}> = ({audio}) => <TryzonShell audio={audio} TL={TLD} D={D} ALT={'BEFORE YOU PAY IN FOUR...|ASK IF YOU COULD PAY IN ONE.'} />;
