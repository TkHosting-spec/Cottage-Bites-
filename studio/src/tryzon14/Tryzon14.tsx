import React from 'react';
import TL from './timeline.json';
import {BG, Burst, Coin, Cross, CX, DP, E, Fig, G1, G2, G3, GY, Pop, SANS, SW, Spot, Tick, TryzonShell, WH, clamp, fall, hash, inOut, lerp, lin, p, range} from '../tryzon/kit';

/**
 * FIX THE BIG THREE (tryzon 14): coffee vs rent, car and food.
 * New props: a takeaway coffee cup with steam, a shelf of thirty tiny cups, three heavy crates (RENT, CAR, FOOD) that dwarf
 * the cup, a flat with two door keys, a car with a lowering payment meter, a trolley with a list vs three small baskets,
 * a pay bar that the crates eat into, a pair of cuts (a nick and a deep cut) in one bar.
 */
const TLD = TL as any;
export const TRYZON14_SECONDS: number = TLD.duration;
const BIG = ['RENT', 'CAR', 'FOOD'];

/* a takeaway coffee cup with a lid and a little steam */
const Cup: React.FC<{x: number; y?: number; s?: number; o?: number; k: number; lit?: number; steam?: number}> = ({x, y = GY, s = 1, o = 1, k, lit = 0, steam = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    {lit > 0 && <circle cy={-110} r={170} fill="url(#halo)" opacity={lit} />}
    {steam > 0 && [-20, 14].map((dx, i) => <path key={i} d={`M${dx},-250 c-14,-20 14,-34 0,-56 c-14,-20 14,-34 0,-50`} fill="none" stroke={G1} strokeWidth={3} strokeLinecap="round" opacity={steam * (0.35 + 0.3 * Math.sin(k * 3 + i * 2))} transform={`translate(0 ${-((k * 30 + i * 20) % 20)})`} />)}
    <path d="M-62,-200 L-48,0 H48 L62,-200 Z" fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={-72} y={-226} width={144} height={30} rx={10} fill={BG} stroke={WH} strokeWidth={SW} />
    <rect x={-58} y={-140} width={116} height={56} fill={BG} stroke={WH} strokeWidth={3} />
    <text y={-104} fontFamily={SANS} fontSize={24} fontWeight={800} fill={WH} textAnchor="middle">£3</text>
  </g>
);
/* a mini cup for the shelf */
const Mini: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}><path d="M-14,-44 L-11,0 H11 L14,-44 Z" fill={BG} stroke={WH} strokeWidth={2.5} /><rect x={-16} y={-50} width={32} height={8} rx={3} fill={WH} /></g>
);
/* a heavy crate with a label; h in px */
const Crate: React.FC<{x: number; w?: number; h: number; label: string; o?: number; lit?: number; y?: number}> = ({x, w = 260, h, label, o = 1, lit = 0, y = GY}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    {lit > 0 && <circle cy={-h / 2} r={Math.max(w, h) * 0.8} fill="url(#halo)" opacity={lit} />}
    <rect x={-w / 2} y={-h} width={w} height={h} rx={14} fill={BG} stroke={WH} strokeWidth={SW} />
    <path d={`M${-w / 2 + 16},${-h + 16} L${w / 2 - 16},-16 M${w / 2 - 16},${-h + 16} L${-w / 2 + 16},-16`} stroke={G3} strokeWidth={3} />
    <rect x={-80} y={-h / 2 - 26} width={160} height={52} rx={10} fill={BG} stroke={WH} strokeWidth={3} />
    <text y={-h / 2 + 10} fontFamily={SANS} fontSize={26} fontWeight={800} fill={WH} textAnchor="middle" letterSpacing={4}>{label}</text>
  </g>
);
/* a flat (block of flats) with a door; keys = 1 or 2 keys hanging beside it */
const Flat: React.FC<{x: number; o?: number; keys: number; lit?: number}> = ({x, o = 1, keys, lit = 0}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`}>
    {lit > 0 && <circle cy={-220} r={260} fill="url(#halo)" opacity={lit} />}
    <path d="M-170,0 V-420 H170 V0" fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round" />
    {range(6).map((i) => <rect key={i} x={-130 + (i % 3) * 100} y={-380 + Math.floor(i / 3) * 110} width={60} height={70} rx={6} fill={i === 4 ? WH : BG} fillOpacity={i === 4 ? 0.7 : 1} stroke={WH} strokeWidth={3} />)}
    <rect x={-40} y={-130} width={80} height={130} rx={6} fill={BG} stroke={WH} strokeWidth={SW} />
    {range(2).map((i) => { const q = clamp(keys - i); return q <= 0 ? null : (
      <g key={i} opacity={q} transform={`translate(${230 + i * 70} ${-250 + (1 - q) * -40}) rotate(${Math.sin(i * 2 + q * 6) * 6})`} stroke={WH} strokeWidth={4} fill={BG}>
        <line x1={0} y1={-40} x2={0} y2={0} strokeWidth={2} /><circle cy={20} r={20} /><path d="M0,40 V100 M0,72 h16 M0,90 h12" fill="none" strokeLinecap="round" />
      </g>); })}
  </g>
);
/* a car side view */
const Car: React.FC<{x: number; o?: number; s?: number; k: number; drive?: number}> = ({x, o = 1, s = 1, k, drive = 0}) => (
  <g opacity={o} transform={`translate(${x} ${GY}) scale(${s})`} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-240,-50 V-110 Q-230,-130 -190,-134 L-120,-140 L-70,-210 H90 L150,-140 L220,-128 Q244,-122 244,-96 V-50 Z" />
    <path d="M-52,-196 H10 V-144 H-96 Z M30,-196 H82 L126,-144 H30 Z" strokeWidth={3} />
    {[-140, 150].map((wx) => <g key={wx} transform={`translate(${wx} -46) rotate(${drive * k * 400})`}><circle r={46} /><circle r={16} strokeWidth={3} /><line x1={0} y1={-16} x2={0} y2={-44} strokeWidth={3} /></g>)}
  </g>
);
/* a payment meter: a horizontal gauge from high to low */
const Meter: React.FC<{x: number; y: number; v: number; label: string; o?: number}> = ({x, y, v, label, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-18} width={300} height={36} rx={18} fill={BG} stroke={WH} strokeWidth={3} />
    <rect x={-146} y={-14} width={292 * clamp(v)} height={28} rx={14} fill={WH} opacity={0.85} />
    <text y={-34} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>{label}</text>
  </g>
);
/* a shopping trolley; list = 0..1 for a paper list clipped on */
const Trolley: React.FC<{x: number; o?: number; s?: number; list?: number; fill?: number}> = ({x, o = 1, s = 1, list = 0, fill = 0}) => (
  <g opacity={o} transform={`translate(${x} ${GY}) scale(${s})`} fill="none" stroke={WH} strokeWidth={SW} strokeLinejoin="round" strokeLinecap="round">
    <path d="M-200,-280 L-160,-280 L-110,-90 H140 L180,-240 H-140" />
    {range(4).map((i) => <line key={i} x1={-130 + i * 75} y1={-238} x2={-110 + i * 65} y2={-92} strokeWidth={2} opacity={0.5} />)}
    {range(Math.round(clamp(fill) * 5)).map((i) => <rect key={i} x={-90 + i * 44} y={-280 - (i % 2) * 20} width={36} height={60 + (i % 2) * 20} rx={6} fill={BG} strokeWidth={3} />)}
    <circle cx={-90} cy={-30} r={24} /><circle cx={110} cy={-30} r={24} />
    <path d="M-110,-90 L-120,-60 H120" />
    {list > 0 && <g opacity={list} transform="translate(-230 -340)" strokeWidth={3}>
      <rect x={-50} y={0} width={100} height={130} rx={6} fill={BG} />
      {range(4).map((i) => <line key={i} x1={-32} y1={28 + i * 26} x2={i % 2 ? 18 : 30} y2={28 + i * 26} stroke={G1} />)}
    </g>}
  </g>
);
/* a small basket */
const Basket: React.FC<{x: number; o?: number}> = ({x, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${GY})`} fill={BG} stroke={WH} strokeWidth={SW} strokeLinejoin="round">
    <path d="M-50,-100 C-50,-150 50,-150 50,-100" fill="none" /><path d="M-70,-100 H70 L56,0 H-56 Z" />
    <line x1={-58} y1={-60} x2={58} y2={-60} strokeWidth={2} opacity={0.6} />
  </g>
);

const D: Record<string, React.FC<DP>> = {
  /* you've been told your coffee is why you're broke: three pounds a day */
  coffee: ({k, d, ev}) => { const cf = E(ev, 0, d * 0.3), br = E(ev, 1, d * 0.55), th = E(ev, 2, d * 0.8); return (
    <g><Spot x={CX} w={320} />
      <Cup x={CX} s={1.3} k={k} o={p(k, cf - 0.5, cf)} />
      <Pop x={CX - 260} y={GY - 360} text="WHY YOU'RE BROKE?" k={k} at={br} dark s={18} />
      <Pop x={CX + 230} y={GY - 200} text="£3 A DAY" k={k} at={th} s={20} />
    </g>); },
  /* about ninety pounds a month */
  month: ({k, d, ev}) => { const su = E(ev, 0, d * 0.15), nn = E(ev, 1, d * 0.5), mo = E(ev, 2, d * 0.8); const n = Math.round(p(k, su - 0.2, nn + 0.4, lin) * 30); return (
    <g><Spot x={CX} w={540} />
      {range(n).map((i) => <Mini key={i} x={CX - 435 + (i % 15) * 62} y={GY - (i < 15 ? 0 : 90)} />)}
      {n > 14 && <line x1={CX - 470} y1={GY - 90} x2={CX + 470} y2={GY - 90} stroke={G2} strokeWidth={3} />}
      <Pop x={CX} y={GY - 260} text="£90 A MONTH" k={k} at={mo} s={24} />
    </g>); },
  /* you cut the coffee while rent, car and food take most of your pay */
  big: ({k, d, ev}) => { const cf = E(ev, 0, d * 0.15), ts = [E(ev, 1, d * 0.3), E(ev, 2, d * 0.5), E(ev, 3, d * 0.65)], mo = E(ev, 4, d * 0.85); return (
    <g><Spot x={CX + 160} w={560} /><Spot x={CX - 600} w={140} />
      <Cup x={CX - 600} s={0.6} k={k} o={p(k, 0, 0.3)} />
      <Cross x={CX - 600} y={GY - 80} e={p(k, cf, cf + 0.5, lin)} r={56} />
      {BIG.map((t, i) => <Crate key={t} x={CX - 160 + i * 300} h={[460, 340, 300][i]} label={t} y={fall(k, ts[i], -500, GY)} o={k > ts[i] ? 1 : 0} />)}
      <Pop x={CX + 140} y={GY - 560} text="MOST OF YOUR PAY" k={k} at={mo} dark s={20} />
    </g>); },
  /* here's how I see it: those three are where the real money is */
  three: ({k, d, ev}) => { const th = E(ev, 0, d * 0.4), rl = E(ev, 1, d * 0.75); return (
    <g>{BIG.map((t, i) => <Spot key={t} x={CX - 280 + i * 300} w={200} o={p(k, th + i * 0.15 - 0.3, th + i * 0.15)} />)}
      {BIG.map((t, i) => <Crate key={t} x={CX - 280 + i * 300} h={[460, 340, 300][i]} label={t} lit={p(k, th + i * 0.15, th + i * 0.15 + 0.3) * 0.5} />)}
      <Fig x={CX - 700} y={GY} pose={k > th - 0.3 ? 'point' : 'think'} k={k} o={p(k, 0, 0.4)} />
      {range(3).map((i) => <Coin key={i} x={CX - 280 + i * 300} y={GY - [460, 340, 300][i] - 50} r={26} o={p(k, rl + i * 0.12, rl + i * 0.12 + 0.3)} />)}
    </g>); },
  /* sharing a flat or moving somewhere cheaper can save more than every coffee */
  flat: ({k, d, ev}) => { const sh = E(ev, 0, d * 0.1), mv = E(ev, 1, d * 0.35), mo = E(ev, 2, d * 0.65); const grow = p(k, mo - 0.3, mo + 1.2, inOut); return (
    <g><Spot x={CX - 220} w={380} /><Spot x={CX + 440} w={260} o={p(k, mo - 0.5, mo)} />
      <Flat x={CX - 280} keys={1 + p(k, sh + 0.3, sh + 0.9)} o={p(k, 0, 0.3)} lit={p(k, mv, mv + 0.5) * 0.4} />
      <Pop x={CX - 280} y={GY - 500} text="SHARE OR MOVE" k={k} at={mv} dark s={18} />
      <g opacity={p(k, mo - 0.5, mo)}>
        <rect x={CX + 340} y={GY - 40} width={70} height={40} rx={8} fill={WH} opacity={0.8} />
        <text x={CX + 375} y={GY + 36} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={3}>COFFEE</text>
        <rect x={CX + 450} y={GY - 40 - 380 * grow} width={110} height={40 + 380 * grow} rx={10} fill={WH} opacity={0.9} />
        <text x={CX + 505} y={GY + 36} fontFamily={SANS} fontSize={18} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={3}>HOME</text>
      </g>
    </g>); },
  /* a car a few years older: lower payments, cheaper insurance */
  car: ({k, d, ev}) => { const ol = E(ev, 0, d * 0.3), lo = E(ev, 1, d * 0.55), ins = E(ev, 2, d * 0.8); const roll = p(k, 0, ol, inOut); return (
    <g><Spot x={CX - 160} w={460} /><Spot x={CX + 480} w={240} o={p(k, lo - 0.4, lo)} />
      <Car x={lerp(CX - 900, CX - 160, roll)} k={k} drive={1 - roll} o={p(k, 0, 0.3)} />
      <Pop x={CX - 160} y={GY - 300} text="A FEW YEARS OLDER" k={k} at={ol} dark s={16} />
      <Meter x={CX + 480} y={GY - 420} v={1 - 0.45 * p(k, lo, lo + 0.9, inOut)} label="PAYMENTS" o={p(k, lo - 0.4, lo)} />
      <Meter x={CX + 480} y={GY - 260} v={1 - 0.35 * p(k, ins, ins + 0.9, inOut)} label="INSURANCE" o={p(k, ins - 0.4, ins)} />
    </g>); },
  /* one planned food shop with a list instead of three top-up trips */
  shop: ({k, d, ev}) => { const pl = E(ev, 0, d * 0.15), li = E(ev, 1, d * 0.4), th = E(ev, 2, d * 0.65); return (
    <g><Spot x={CX - 280} w={420} /><Spot x={CX + 460} w={320} o={p(k, th - 0.5, th)} />
      <Trolley x={CX - 280} list={p(k, li, li + 0.4)} fill={p(k, pl, li + 0.8, lin)} o={p(k, 0, 0.3)} />
      {range(3).map((i) => <Basket key={i} x={CX + 300 + i * 160} o={p(k, th + i * 0.15 - 0.3, th + i * 0.15)} />)}
      <Cross x={CX + 460} y={GY - 80} e={p(k, th + 0.8, th + 1.3, lin)} r={110} />
      <Pop x={CX + 460} y={GY - 230} text="3 TRIPS" k={k} at={th + 0.3} dark s={16} />
    </g>); },
  /* fix those once, and you can keep the coffee, guilt-free */
  keep: ({k, d, ev}) => { const fx = E(ev, 0, d * 0.15), kp = E(ev, 1, d * 0.5), gf = E(ev, 2, d * 0.8); const sh = p(k, fx, fx + 1.0, inOut); return (
    <g><Spot x={CX - 200} w={520} /><Spot x={CX + 520} w={200} o={p(k, kp - 0.4, kp)} />
      {BIG.map((t, i) => <Crate key={t} x={CX - 500 + i * 300} w={lerp(260, 220, sh)} h={lerp([460, 340, 300][i], [300, 220, 190][i], sh)} label={t} />)}
      <Tick x={CX - 200} y={GY - 560} e={p(k, fx + 0.9, fx + 1.3)} s={1.1} />
      <Cup x={CX + 520} s={1.1} k={k} o={p(k, kp - 0.4, kp)} lit={p(k, gf, gf + 0.4) * 0.6} />
      <Pop x={CX + 520} y={GY - 380} text="GUILT-FREE" k={k} at={gf} s={20} />
    </g>); },
  /* small cuts feel like discipline; big cuts change things */
  cuts: ({k, d, ev}) => { const sm = E(ev, 0, d * 0.1), bg = E(ev, 1, d * 0.5), ch = E(ev, 2, d * 0.75); const a = p(k, sm + 0.3, sm + 0.8, inOut), b = p(k, bg + 0.2, bg + 1.0, inOut); return (
    <g><Spot x={CX - 300} w={240} /><Spot x={CX + 300} w={240} o={p(k, bg - 0.4, bg)} />
      <rect x={CX - 380} y={GY - 460} width={160} height={460} rx={14} fill={WH} opacity={0.85} />
      <rect x={CX - 380} y={GY - 460} width={160} height={30 * a} rx={6} fill={BG} />
      <text x={CX - 300} y={GY + 44} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>SMALL CUT</text>
      <g opacity={p(k, bg - 0.4, bg)}>
        <rect x={CX + 220} y={GY - 460} width={160} height={460} rx={14} fill={WH} opacity={0.85} />
        <rect x={CX + 220} y={GY - 460} width={160} height={260 * b} rx={6} fill={BG} />
        <text x={CX + 300} y={GY + 44} fontFamily={SANS} fontSize={20} fontWeight={800} fill={G1} textAnchor="middle" letterSpacing={4}>BIG CUT</text>
      </g>
      <Burst x={CX + 300} y={GY - 200} e={p(k, ch, ch + 0.7, lin)} r={140} />
    </g>); },
  /* closing: the three crates shrink, the coffee stays */
  final: ({k}) => { const sh = p(k, 0.6, 2.0, inOut); return (
    <g>{BIG.map((t, i) => <Crate key={t} x={CX - 520 + i * 260} w={220} h={lerp([300, 220, 200][i], [180, 140, 130][i], sh)} label={t} o={p(k, 0, 0.4)} />)}
      <Cup x={CX + 560} s={0.8} k={k} o={p(k, 0.3, 0.7)} lit={p(k, 2.0, 2.6) * 0.5} />
    </g>); },
};

export const Tryzon14: React.FC<{audio?: string}> = ({audio}) => <TryzonShell audio={audio} TL={TLD} D={D} ALT={'STOP FIGHTING OVER PENNIES...|FIX THE BIG THREE.'} />;
