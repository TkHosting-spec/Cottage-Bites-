import React from 'react';
import {BODY, C, HEAD, Ring, Sapling, TCard, Tx, You, cam, camT, clamp, hash, inOut, kf, lerp, out, p, range, snap, spring1} from './kit';

const S = {fill: 'none', stroke: C.text, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/* ───────────── objects ───────────── */
export const Phone: React.FC<{x: number; y: number; s?: number; glow?: number; down?: boolean; t: number; buzz?: number}> = ({x, y, s = 1, glow = 1, down = false, t, buzz = 0}) => {
  const jx = buzz > 0 ? Math.sin(t * 70) * 3 * buzz : 0;
  return (
    <g transform={`translate(${x + jx} ${y}) scale(${s})`}>
      {!down && glow > 0 && <ellipse cx={0} cy={0} rx={140} ry={110} fill="url(#fdScreen)" opacity={glow} />}
      <rect x={-22} y={-40} width={44} height={80} rx={9} fill={down ? C.card2 : '#0A1020'} stroke={C.text} strokeWidth={2.5} />
      {!down && <rect x={-17} y={-33} width={34} height={64} rx={5} fill="#7FB4FF" opacity={0.35 + 0.35 * glow} />}
      {!down && glow > 0.3 && <><rect x={-13} y={-26} width={26} height={9} rx={3} fill={C.paper} opacity={0.8} /><rect x={-13} y={-13} width={26} height={9} rx={3} fill={C.paper} opacity={0.6} /></>}
    </g>
  );
};
const Jar: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-62} width={60} height={62} rx={10} fill={C.card} stroke={C.text} strokeWidth={2.5} />
    <rect x={-34} y={-72} width={68} height={12} rx={4} fill={C.coral} />
    {range(5).map((i) => <circle key={i} cx={-16 + (i % 3) * 16} cy={-14 - Math.floor(i / 3) * 18} r={7} fill={i % 2 ? C.sun : C.coral} opacity={0.85} />)}
  </g>
);
const Fruit: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-40 -10 h80 a40 26 0 0 1 -80 0z" fill={C.card} stroke={C.text} strokeWidth={2.5} />
    <circle cx={-14} cy={-22} r={14} fill={C.lime} /><circle cx={12} cy={-24} r={13} fill={C.coral} /><circle cx={0} cy={-36} r={12} fill={C.sun} />
  </g>
);
const Shoes: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-26, 26].map((dx) => <path key={dx} d={`M${dx - 24} 0 h48 a6 6 0 0 0 0 -12 l-12 -4 l-8 -14 h-22 a6 6 0 0 0 -6 6 z`} fill={C.teal} stroke={C.text} strokeWidth={2} />)}
  </g>
);
const Book: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-34} y={-10} width={68} height={20} rx={3} fill={C.sun} stroke={C.text} strokeWidth={2} />
    <line x1={-26} y1={0} x2={26} y2={0} stroke={C.bg} strokeWidth={2} opacity={0.4} />
  </g>
);
const Bottle: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-13} y={-58} width={26} height={58} rx={9} fill={C.cyan} opacity={0.75} stroke={C.text} strokeWidth={2} />
    <rect x={-8} y={-70} width={16} height={12} rx={3} fill={C.text} />
  </g>
);
const Tag: React.FC<{x: number; y: number; text: string; o?: number; good?: boolean}> = ({x, y, text, o = 1, good}) => {
  const w = text.length * 15 + 40;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={-w / 2} y={-22} width={w} height={44} rx={22} fill={good === undefined ? C.card : good ? C.green : '#4A1A2C'} stroke={good === undefined ? C.teal : good ? C.lime : C.coral} strokeWidth={2} />
      <Tx x={0} y={9} s={24} w={600} c={good === false ? '#FFC2D1' : C.head} f={BODY}>{text}</Tx>
    </g>
  );
};
const Bubble: React.FC<{x: number; y: number; o?: number; s?: number; text?: string}> = ({x, y, o = 1, s = 1, text = ''}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-80} y={-26} width={160} height={52} rx={14} fill={C.card} stroke={C.coral} strokeWidth={2} />
    <circle cx={-56} cy={0} r={12} fill={C.coral} />
    <rect x={-36} y={-10} width={90} height={8} rx={4} fill={C.text2} />
    <rect x={-36} y={4} width={60} height={8} rx={4} fill={C.mute} />
    {text && <Tx x={20} y={8} s={20} w={600} c={C.head} f={BODY}>{text}</Tx>}
  </g>
);

/* ───────────── the house cutaway (shared world for 0–19, 30–41) ───────────── */
// rooms: bedroom (60..520, 700..1120) · office (520..1020, 700..1120) · kitchen (60..560, 1120..1540) · living (560..1020, 1120..1540)
type Lay = {phone: [number, number]; jar: [number, number]; fruit: [number, number]; shoes: [number, number]; book: [number, number]; bottle: [number, number]; remote: [number, number]};
const MESSY: Lay = {phone: [470, 1004], jar: [330, 1448], fruit: [140, 1188], shoes: [880, 1520], book: [190, 1088], bottle: [130, 1460], remote: [760, 1460]};
const DESIGNED: Lay = {phone: [240, 1240], jar: [455, 1186], fruit: [330, 1452], shoes: [612, 1522], book: [210, 978], bottle: [860, 1006], remote: [452, 1240]};

export const House: React.FC<{t: number; lay: Lay; blue?: number; pulls?: number; many?: number; tags?: number; you: [number, number]}> = ({t, lay, blue = 0, pulls = 0, many = 0, tags = 0, you}) => {
  const wall = blue > 0 ? C.teal : C.text2;
  return (
    <g>
      {/* blueprint grid */}
      {blue > 0 && <g opacity={blue * 0.35}>{range(30).map((i) => <line key={`v${i}`} x1={40 + i * 34} y1={660} x2={40 + i * 34} y2={1580} stroke={C.teal} strokeWidth={1} />)}{range(28).map((i) => <line key={`h${i}`} x1={40} y1={660 + i * 34} x2={1040} y2={660 + i * 34} stroke={C.teal} strokeWidth={1} />)}</g>}
      {/* shell */}
      <path d="M40 700 L540 470 L1040 700" fill="none" stroke={wall} strokeWidth={4} strokeLinejoin="round" />
      <rect x={60} y={700} width={960} height={840} fill={blue > 0 ? 'rgba(14,26,56,0.5)' : C.card2} stroke={wall} strokeWidth={4} strokeDasharray={blue > 0.5 ? '14 8' : undefined} />
      <line x1={60} y1={1120} x2={1020} y2={1120} stroke={wall} strokeWidth={4} />
      <line x1={520} y1={700} x2={520} y2={1120} stroke={wall} strokeWidth={3} />
      <line x1={560} y1={1120} x2={560} y2={1540} stroke={wall} strokeWidth={3} />
      {/* bedroom: bed + nightstand + window */}
      <g {...S} stroke={wall}>
        <path d="M90 1110 v-70 h300 v70 M90 1040 v-60 a10 10 0 0 1 10 -10 h40 v70" fill={C.card} />
        <rect x={110} y={1010} width={90} height={24} rx={10} fill={C.lilac} opacity={0.5} />
        <rect x={420} y={1030} width={90} height={80} fill={C.card} />
        <rect x={150} y={760} width={170} height={140} rx={6} fill="url(#fdWin)" opacity={0.6} />
      </g>
      {/* office: desk + chair + monitor */}
      <g {...S} stroke={wall}>
        <path d="M600 1040 h360 M620 1040 v70 M940 1040 v70" />
        <rect x={700} y={930} width={160} height={100} rx={8} fill="#0A1020" />
        <rect x={712} y={942} width={136} height={76} rx={4} fill={blue > 0 ? C.green : '#2A3F7A'} opacity={0.8} />
        <path d="M780 1030 v10" />
        <rect x={880} y={760} width={110} height={90} rx={6} fill="url(#fdWin)" opacity={0.5} />
      </g>
      {/* kitchen: counter + cupboards + fridge */}
      <g {...S} stroke={wall}>
        <path d="M90 1460 h400 M90 1460 v70 M490 1460 v70" fill={C.card} />
        <rect x={100} y={1160} width={170} height={110} rx={6} fill={C.card} />
        <rect x={290} y={1160} width={200} height={110} rx={6} fill={C.card} />
        <line x1={385} y1={1160} x2={385} y2={1270} />
        <rect x={190} y={1300} width={110} height={60} rx={6} fill={C.card} />
      </g>
      {/* living: sofa + tv + door */}
      <g {...S} stroke={wall}>
        <rect x={720} y={1360} width={150} height={90} rx={6} fill="#0A1020" />
        <path d="M640 1530 v-60 h300 v60 M660 1470 v-40 h260 v40" fill={C.card} />
        <rect x={960} y={1300} width={50} height={230} fill={C.card} />
        <circle cx={1000} cy={1420} r={5} fill={wall} />
      </g>
      {/* movable things */}
      <Shoes x={lay.shoes[0]} y={lay.shoes[1]} s={0.8} />
      <Book x={lay.book[0]} y={lay.book[1]} s={0.9} />
      <Bottle x={lay.bottle[0]} y={lay.bottle[1]} s={0.8} />
      <Fruit x={lay.fruit[0]} y={lay.fruit[1]} s={0.8} />
      <Jar x={lay.jar[0]} y={lay.jar[1]} s={0.85} />
      <Phone x={lay.phone[0]} y={lay.phone[1]} s={0.85} t={t} glow={blue > 0.5 ? 0.2 : 0.8 + 0.2 * Math.sin(t * 3)} buzz={blue > 0 ? 0 : 0.3} />
      <g transform={`translate(${lay.remote[0]} ${lay.remote[1]})`}><rect x={-10} y={-26} width={20} height={52} rx={6} fill={C.card} stroke={C.text} strokeWidth={2} /><circle cx={0} cy={-12} r={4} fill={C.coral} /></g>
      {/* invisible pulls */}
      {pulls > 0 && [lay.phone, lay.jar, lay.remote].map(([x, y], i) => {
        const k = clamp(pulls * 3 - i);
        const mx = (x + you[0]) / 2 + (i - 1) * 60;
        const my = Math.min(y, you[1]) - 120;
        return <path key={i} d={`M${you[0]} ${you[1]} Q${mx} ${my} ${x} ${y}`} fill="none" stroke={C.coral} strokeWidth={3} strokeDasharray="3 10" strokeDashoffset={t * 40} opacity={k * 0.9} />;
      })}
      {many > 0 && range(18).map((i) => {
        const x = 90 + hash(i * 3) * 900;
        const y = 740 + hash(i * 7) * 760;
        return <path key={i} d={`M${you[0]} ${you[1]} Q${(x + you[0]) / 2} ${(y + you[1]) / 2 - 80} ${x} ${y}`} fill="none" stroke={C.teal} strokeWidth={1.6} strokeDasharray="2 9" opacity={clamp(many * 2 - hash(i) * 1.2) * 0.55} strokeDashoffset={-t * 30} />;
      })}
      {tags > 0 && <>
        <Tag x={lay.phone[0] - 10} y={lay.phone[1] - 80} text="1 sec away" o={clamp(tags * 3)} />
        <Tag x={lay.jar[0] + 20} y={lay.jar[1] - 110} text="1 sec away" o={clamp(tags * 3 - 1)} />
        <Tag x={lay.remote[0]} y={lay.remote[1] - 70} text="1 sec away" o={clamp(tags * 3 - 2)} />
      </>}
      <You x={you[0]} y={you[1] - 50} t={t} s={0.75} />
    </g>
  );
};

/* ───────────── SA · 0–19 · the house trains you ───────────── */
export const SA: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[0, 540, 1040, 1.1], [2.0, 540, 1045, 1.13], [5.8, 540, 1040, 1.15], [8.9, 520, 1030, 1.18], [9.6, 450, 1010, 2.3], [11.2, 440, 1020, 2.4], [11.9, 300, 1400, 2.0], [13.4, 280, 1390, 2.1], [14.1, 780, 1000, 2.1], [15.8, 790, 1000, 2.2], [16.6, 540, 1060, 1.12], [19, 540, 1060, 1.14]], inOut);
  const pulls = p(t, 2.6, 4.4, (x) => x) * (1 - p(t, 8.6, 9.2));
  const many = p(t, 5.6, 8.0, (x) => x) * (1 - p(t, 8.6, 9.2));
  const tags = p(t, 16.6, 18.0, (x) => x);
  const clock = t < 11.4 ? '12:47' : '';
  return (
    <g transform={camT(c, 3, t)}>
      <House t={t} lay={MESSY} pulls={pulls} many={many} tags={tags} you={[780, 1100]} />
      {/* bedside: the phone wins the night */}
      <g opacity={p(t, 9.4, 9.9) * (1 - p(t, 11.3, 11.7))}>
        <Tx x={466} y={958} s={20} w={700} c={C.head} f={BODY}>{clock}</Tx>
        {[0, 1, 2].map((k) => <g key={k} transform={`translate(${470} ${960 - k * 34 - p(t, 9.8 + k * 0.4, 10.2 + k * 0.4) * 20})`} opacity={p(t, 9.8 + k * 0.4, 10.2 + k * 0.4)}><rect x={-48} y={-12} width={96} height={24} rx={8} fill={C.card} stroke={C.sky} strokeWidth={1.5} /><rect x={-40} y={-4} width={60} height={6} rx={3} fill={C.text2} /></g>)}
      </g>
      {/* kitchen: reach */}
      <g opacity={p(t, 11.9, 12.4) * (1 - p(t, 13.6, 14.0))}>
        <path d={`M200 1460 A140 140 0 0 1 460 1460`} fill="none" stroke={C.coral} strokeWidth={3} strokeDasharray="6 8" />
        <Tag x={330} y={1300} text="within reach" good={false} />
        <Tag x={150} y={1150} text="4 m away" />
      </g>
      {/* desk: pings */}
      <g opacity={p(t, 14.1, 14.5) * (1 - p(t, 16.0, 16.5))}>
        {range(4).map((k) => <Bubble key={k} x={700 + (k % 2) * 160} y={880 - Math.floor(k / 2) * 66} s={0.62} o={p(t, 14.3 + k * 0.35, 14.6 + k * 0.35)} />)}
      </g>
      <Ring x={470} y={1004} r={60} t={t} at={9.8} c={C.coral} />
      <Ring x={330} y={1420} r={70} t={t} at={12.1} c={C.coral} />
    </g>
  );
};

/* ───────────── SB · 19–30 · convenience gets repeated; willpower runs out ───────────── */
export const SB: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[19.0, 540, 1100, 1.0], [25.2, 540, 1100, 1.0], [26.2, 1740, 1100, 1.0], [30, 1740, 1080, 1.04]], inOut);
  const passes = clamp((t - 19.6) / 5.4);
  const wear = passes;
  const count = Math.round(kf(t, [19.6, 25.0], [1, 300], (x) => x * x));
  // walker along shortcut
  const lap = ((t - 19.6) * 0.9) % 1;
  const A0: [number, number] = [180, 1600];
  const A1: [number, number] = [900, 780];
  const wx = lerp(A0[0], A1[0], lap);
  const wy = lerp(A0[1], A1[1], lap);
  // willpower hill
  const bat = kf(t, [26.4, 29.6], [1, 0.12], (x) => x);
  const prog = kf(t, [26.4, 28.2, 29.6], [0, 0.45, 0.22]);
  const hx = lerp(1300, 2100, prog);
  const hy = lerp(1520, 920, prog);
  return (
    <g transform={camT(c, 3, t)}>
      {/* PARK */}
      <rect x={60} y={720} width={960} height={960} rx={30} fill={C.green} opacity={0.55} />
      {range(40).map((i) => <path key={i} d={`M${100 + hash(i) * 880} ${760 + hash(i + 5) * 880} l4 -14 l4 14`} fill="none" stroke={C.lime} strokeWidth={2} opacity={0.45} />)}
      {/* paved path (the intended route) */}
      <path d="M180 1640 V820 H1000" fill="none" stroke={C.text2} strokeWidth={44} strokeLinejoin="round" opacity={0.55} />
      <path d="M180 1640 V820 H1000" fill="none" stroke={C.bg} strokeWidth={2} strokeDasharray="14 14" opacity={0.6} />
      {/* desire path wearing in */}
      <path d={`M${A0[0]} ${A0[1]} L${A1[0]} ${A1[1]}`} stroke="#6B5A3A" strokeWidth={4 + wear * 46} strokeLinecap="round" opacity={0.25 + wear * 0.6} />
      {range(16).map((i) => {
        const k = (i + 0.5) / 16;
        return <ellipse key={i} cx={lerp(A0[0], A1[0], k) + (i % 2 ? 8 : -8)} cy={lerp(A0[1], A1[1], k)} rx={6} ry={9} fill="#C9B48A" opacity={wear * 0.6} />;
      })}
      {/* trees, bench, lamp */}
      {[[860, 1300], [960, 1500], [340, 960], [760, 1560]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse cx={0} cy={22} rx={60} ry={12} fill="#000" opacity={0.3} />
          <line x1={0} y1={20} x2={0} y2={-30} stroke="#3A2A1A" strokeWidth={8} />
          <path d="M0 -150 L50 -60 L30 -62 L60 -10 L-60 -10 L-30 -62 L-50 -60 Z" fill="url(#fdHill)" stroke={C.mint} strokeWidth={2} />
        </g>
      ))}
      <g {...S}><path d="M560 1120 h120 M570 1120 v30 M670 1120 v30 M560 1100 h120" /></g>
      <Tx x={600} y={1660} s={44} w={700} c={C.head} o={p(t, 20.0, 20.4)}>{`×${count}`}</Tx>
      <You x={wx} y={wy - 40} t={t} s={0.7} label={false} o={p(t, 19.4, 19.8) * (1 - p(t, 25.2, 25.6))} />
      <Tag x={760} y={1060} text="convenient" good o={p(t, 20.6, 21.0)} />
      {/* HILL: pushing against the slope */}
      <path d="M1180 1560 L2200 860 L2200 1700 L1180 1700 Z" fill="url(#fdHill)" opacity={0.75} />
      <path d="M1180 1560 L2200 860" stroke={C.mint} strokeWidth={4} />
      <g transform="translate(2160 820)"><line x1={0} y1={40} x2={0} y2={-60} stroke={C.text} strokeWidth={4} /><path d="M0 -60 l60 18 l-60 18z" fill={C.lime} /></g>
      <Phone x={1250} y={1500} s={1.1} t={t} glow={0.9} />
      <You x={hx} y={hy - 50} t={t} s={0.9} />
      <g transform={`translate(${hx - 20} ${hy - 170})`} opacity={p(t, 26.3, 26.8)}>
        <rect x={-60} y={-26} width={120} height={52} rx={10} fill={C.card} stroke={C.text} strokeWidth={2.5} />
        <rect x={60} y={-10} width={8} height={20} rx={2} fill={C.text} />
        <rect x={-52} y={-18} width={104 * bat} height={36} rx={6} fill={bat > 0.4 ? C.lime : C.coral} />
        <Tx x={0} y={-40} s={22} w={700} c={C.text2} ls={3} f={BODY}>WILLPOWER</Tx>
      </g>
    </g>
  );
};

/* ───────────── SC · 30–41 · design the space ───────────── */
const mixLay = (a: Lay, b: Lay, ks: Partial<Record<keyof Lay, number>>): Lay => {
  const o = {} as Lay;
  (Object.keys(a) as (keyof Lay)[]).forEach((k) => {
    const e = inOut(ks[k] ?? 0);
    o[k] = [lerp(a[k][0], b[k][0], e), lerp(a[k][1], b[k][1], e) - Math.sin(Math.PI * e) * 90];
  });
  return o;
};
export const SC: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[30.0, 540, 1060, 1.14], [32.6, 540, 1050, 1.1], [41, 540, 1060, 1.12]], inOut);
  const blue = p(t, 32.4, 33.2);
  const ks = {shoes: p(t, 35.0, 35.8, (x) => x), book: p(t, 35.6, 36.4, (x) => x), bottle: p(t, 36.2, 37.0, (x) => x), fruit: p(t, 36.8, 37.6, (x) => x),
    phone: p(t, 38.0, 38.8, (x) => x), jar: p(t, 38.6, 39.4, (x) => x), remote: p(t, 39.2, 40.0, (x) => x)};
  const lay = mixLay(MESSY, DESIGNED, ks);
  const chip = (k: keyof Lay, from: string, to: string, good: boolean, at: number) => {
    const [x, y] = DESIGNED[k];
    const v = p(t, at + 0.5, at + 0.9);
    return v > 0 ? <Tag key={k} x={x} y={y - 80} text={t > at + 1.1 ? to : from} good={good} o={v} /> : null;
  };
  return (
    <g transform={camT(c, 3, t)}>
      <House t={t} lay={lay} blue={blue} you={[780, 1100]} />
      {chip('shoes', '20 s', '2 s', true, 35.0)}
      {chip('book', '20 s', '2 s', true, 35.6)}
      {chip('bottle', '20 s', '2 s', true, 36.2)}
      {chip('phone', '2 s', '20 s', false, 38.0)}
      {chip('jar', '2 s', '20 s', false, 38.6)}
      <Tx x={540} y={1650} s={30} w={700} c={C.mint} ls={6} f={BODY} o={blue * (1 - p(t, 34.6, 35.0))}>REDESIGN THE ROOMS</Tx>
      <g opacity={p(t, 35.2, 35.6) * (1 - p(t, 40.4, 41))}>
        <Tag x={300} y={1650} text="easier to begin" good />
        <Tag x={780} y={1650} text="harder to reach" good={false} o={p(t, 38.0, 38.4)} />
      </g>
    </g>
  );
};

/* ───────────── SD · 41–53 · prepare the workspace ───────────── */
const CLUTTER = range(9).map((i) => ({x: 200 + hash(i) * 680, y: 1180 + hash(i + 4) * 90, r: hash(i + 8) * 50 - 25, k: i % 3}));
export const SD: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[41.0, 540, 1180, 1.12], [43.8, 540, 1190, 1.16], [47.6, 540, 1160, 1.14], [53, 540, 1150, 1.16]], inOut);
  const clear = (i: number) => p(t, 41.6 + i * 0.12, 42.4 + i * 0.12, inOut);
  const place = (at: number) => spring1(t, at, 0.6);
  const reach = p(t, 44.0, 44.8);
  const tools: [string, number, number, number][] = [['Notes', 300, 1215, 44.6], ['Pen', 420, 1250, 45.1], ['Water', 760, 1210, 45.6], ['Headphones', 860, 1250, 46.1], ['Timer', 640, 1262, 46.6]];
  const lamp = place(43.2);
  const laptop = place(42.9);
  const focus = p(t, 50.4, 51.2);
  return (
    <g transform={camT(c, 3, t)}>
      {/* window light */}
      <rect x={160} y={560} width={760} height={420} rx={14} fill="url(#fdWin)" opacity={0.25 + 0.25 * p(t, 42.6, 43.6)} />
      <ellipse cx={540} cy={1000} rx={600} ry={360} fill="url(#fdWarm)" opacity={p(t, 42.8, 44)} />
      {/* desk */}
      <rect x={120} y={1290} width={840} height={26} rx={8} fill={C.card} stroke={C.teal} strokeWidth={2.5} />
      <path d="M170 1316 v300 M910 1316 v300" stroke={C.text2} strokeWidth={6} />
      {/* clutter leaves */}
      {CLUTTER.map((cl, i) => {
        const k = clear(i);
        return (
          <g key={i} transform={`translate(${cl.x + (cl.x > 540 ? 1 : -1) * k * 700} ${cl.y - k * 120}) rotate(${cl.r + k * 90})`} opacity={1 - k}>
            {cl.k === 0 && <path d="M-40 0 h80 l-6 -40 h-68z" fill={C.card} stroke={C.text2} strokeWidth={2} />}
            {cl.k === 1 && <rect x={-50} y={-30} width={100} height={60} rx={4} fill={C.lilac} opacity={0.6} />}
            {cl.k === 2 && <circle r={26} fill={C.coral} opacity={0.7} />}
          </g>
        );
      })}
      {/* prepared setup */}
      <g transform={`translate(540 ${1290 - (1 - laptop) * 60}) scale(${laptop})`}>
        <path d="M-170 0 h340 l-24 -14 h-292z" fill={C.text2} />
        <rect x={-140} y={-210} width={280} height={196} rx={10} fill="#0A1020" stroke={C.text} strokeWidth={3} />
        <rect x={-126} y={-196} width={252} height={168} rx={4} fill={focus > 0 ? C.green : '#16244A'} />
        <g opacity={focus}><Tx x={0} y={-118} s={30} w={700} c={C.head}>What matters</Tx><rect x={-90} y={-92} width={180} height={10} rx={5} fill={C.mint} /></g>
      </g>
      <g transform={`translate(860 ${1290}) scale(${lamp})`} {...S}>
        <path d="M0 0 v-150 l-70 -60" /><path d="M-100 -230 l60 -10 l20 50 l-60 10z" fill={C.sun} />
      </g>
      {/* reach radius */}
      <path d={`M${540 - 380 * reach} 1290 A${380 * reach} ${180 * reach} 0 0 1 ${540 + 380 * reach} 1290`} fill="none" stroke={C.teal} strokeWidth={3} strokeDasharray="6 10" opacity={reach} />
      <Tx x={540} y={1360} s={24} w={700} c={C.mint} ls={5} f={BODY} o={reach * (1 - p(t, 50.0, 50.6))}>WITHIN REACH</Tx>
      {tools.map(([label, x, y, at]) => {
        const k = place(at);
        if (t < at) return null;
        return (
          <g key={label} transform={`translate(${x} ${y - (1 - k) * 60})`} opacity={clamp(k * 1.4)}>
            {label === 'Notes' && <rect x={-40} y={-50} width={80} height={60} rx={4} fill={C.sun} opacity={0.85} />}
            {label === 'Pen' && <rect x={-40} y={-6} width={80} height={10} rx={5} fill={C.teal} transform="rotate(-20)" />}
            {label === 'Water' && <Bottle x={0} y={10} s={0.9} />}
            {label === 'Headphones' && <path d="M-34 0 v-20 a34 34 0 0 1 68 0 v20" fill="none" stroke={C.text} strokeWidth={6} />}
            {label === 'Timer' && <g><circle cy={-18} r={22} fill={C.card} stroke={C.text} strokeWidth={3} /><line x1={0} y1={-18} x2={10} y2={-30} stroke={C.coral} strokeWidth={3} /></g>}
          </g>
        );
      })}
      {/* interruptions, removed */}
      {range(5).map((k) => {
        const inn = p(t, 47.8 + k * 0.25, 48.2 + k * 0.25);
        const gone = p(t, 49.0 + k * 0.22, 49.5 + k * 0.22, inOut);
        return <Bubble key={k} x={250 + (k % 3) * 290 + gone * 900} y={780 + Math.floor(k / 3) * 90} o={inn * (1 - gone)} s={0.95} />;
      })}
      {/* phone goes face-down into the tray */}
      <g opacity={p(t, 48.0, 48.4)}>
        <rect x={60} y={1230} width={120} height={56} rx={8} fill={C.card2} stroke={C.text2} strokeWidth={2} />
        <Phone x={lerp(330, 120, p(t, 49.6, 50.3, inOut))} y={lerp(1150, 1252, p(t, 49.6, 50.3, inOut))} s={0.8} t={t} down={t > 50.0} glow={1} buzz={t < 49.6 ? 0.6 : 0} />
      </g>
      <Ring x={540} y={1180} r={210} t={t} at={50.6} />
    </g>
  );
};

/* ───────────── SE · 53–63 · before / after: friction, consistency, support ───────────── */
export const SE: React.FC<{t: number}> = ({t}) => {
  const split = p(t, 53.0, 53.8, inOut);
  const fric = kf(t, [53.8, 56.2], [0.85, 0.22]);
  const days = Math.floor(clamp((t - 56.4) / 2.0) * 14);
  const chat = p(t, 57.4, 57.9);
  const roll = p(t, 59.0, 62.4, inOut);
  return (
    <g>
      {/* panels */}
      <g opacity={split}>
        <rect x={40} y={560} width={490} height={1240} rx={22} fill="#0B0E1E" stroke={C.edge2} strokeWidth={2} />
        <rect x={550} y={560} width={490} height={1240} rx={22} fill="url(#fdCard)" stroke={C.teal} strokeWidth={2.5} />
        <Tx x={285} y={620} s={26} w={700} c={C.text2} ls={6} f={BODY}>DEFAULT</Tx>
        <Tx x={795} y={620} s={26} w={700} c={C.mint} ls={6} f={BODY}>DESIGNED</Tx>
        {/* friction meters */}
        {[0, 1].map((side) => {
          const v = side === 0 ? 0.85 : fric;
          const x0 = side === 0 ? 80 : 590;
          return (
            <g key={side}>
              <Tx x={x0} y={690} s={22} w={600} c={C.text2} a="start" ls={3} f={BODY}>FRICTION</Tx>
              <rect x={x0} y={705} width={410} height={22} rx={11} fill={C.card2} stroke={C.edge2} strokeWidth={1.5} />
              <rect x={x0} y={705} width={410 * v} height={22} rx={11} fill={side === 0 ? C.coral : 'url(#fdBar)'} />
            </g>
          );
        })}
        {/* rooms in miniature */}
        <g transform="translate(285 930)">
          <rect x={-180} y={-120} width={360} height={220} rx={10} fill={C.card2} stroke={C.edge2} strokeWidth={2} />
          <Phone x={-90} y={20} s={1} t={t} glow={0.9} buzz={0.4} />
          <Jar x={40} y={60} s={0.9} />
          {range(5).map((i) => <rect key={i} x={-160 + hash(i) * 280} y={-90 + hash(i + 9) * 120} width={40} height={20} rx={3} fill={C.lilac} opacity={0.35} transform={`rotate(${hash(i) * 40 - 20})`} />)}
        </g>
        <g transform="translate(795 930)">
          <rect x={-180} y={-120} width={360} height={220} rx={10} fill={C.card2} stroke={C.teal} strokeWidth={2} />
          <Shoes x={-100} y={80} s={0.9} />
          <Bottle x={20} y={70} s={1} />
          <Book x={100} y={60} s={0.9} />
          <rect x={-150} y={-100} width={130} height={80} rx={6} fill="url(#fdWin)" opacity={0.7} />
        </g>
        {/* consistency tracker */}
        {[0, 1].map((side) => {
          const x0 = side === 0 ? 90 : 600;
          return (
            <g key={side}>
              <Tx x={x0} y={1130} s={22} w={600} c={C.text2} a="start" ls={3} f={BODY}>14 DAYS</Tx>
              {range(14).map((d) => {
                const done = side === 0 ? [0, 1, 4, 9].includes(d) && d < days : d < days;
                return <rect key={d} x={x0 + (d % 7) * 56} y={1150 + Math.floor(d / 7) * 56} width={44} height={44} rx={8} fill={done ? (side === 0 ? C.coral : C.teal) : C.card2} stroke={C.edge2} strokeWidth={1.5} opacity={side === 0 && done ? 0.6 : 1} />;
              })}
            </g>
          );
        })}
        {/* supportive people (a group chat) */}
        <g opacity={chat} transform={`translate(795 ${1360 + (1 - chat) * 30})`}>
          <rect x={-200} y={-30} width={300} height={56} rx={20} fill={C.card} stroke={C.teal} strokeWidth={2} />
          <Tx x={-50} y={6} s={24} w={600} c={C.head} f={BODY}>Walk at 7?</Tx>
          <g opacity={p(t, 58.1, 58.5)}><rect x={-100} y={40} width={300} height={56} rx={20} fill={C.green} />
            <Tx x={50} y={76} s={24} w={600} c={C.head} f={BODY}>I’m in. See you there</Tx></g>
        </g>
        {/* the easy slope */}
        {[0, 1].map((side) => {
          const x0 = side === 0 ? 80 : 590;
          const up = side === 0;
          const k = up ? Math.min(roll, 0.35) - Math.max(0, roll - 0.6) * 0.5 : roll;
          const bx = lerp(x0 + 40, x0 + 370, k);
          const by = up ? lerp(1720, 1560, k) : lerp(1560, 1720, k);
          return (
            <g key={side} opacity={p(t, 58.8, 59.3)}>
              <path d={up ? `M${x0} 1740 L${x0 + 410} 1540` : `M${x0} 1540 L${x0 + 410} 1740`} stroke={up ? C.text2 : C.teal} strokeWidth={5} strokeLinecap="round" />
              <circle cx={bx} cy={by - 22} r={20} fill={up ? C.text2 : 'url(#fdJewel)'} />
              <g transform={`translate(${x0 + 390} ${up ? 1500 : 1700})`}><circle r={24} fill={C.green} stroke={C.lime} strokeWidth={2} /><path d="M-10 0 l7 8 l13 -14" fill="none" stroke={C.lime} strokeWidth={4} strokeLinecap="round" /></g>
            </g>
          );
        })}
      </g>
    </g>
  );
};

/* ───────────── SF · 63–70 · help your habits survive ───────────── */
export const SF: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[63.0, 540, 1300, 1.7], [65.6, 540, 1260, 1.5], [69.4, 540, 1120, 0.95], [70, 540, 1110, 0.94]], inOut);
  const g = kf(t, [63.0, 65.4, 69.0], [0.25, 0.4, 1]);
  const room = p(t, 65.6, 67.2);
  const sun = p(t, 66.0, 69.0, inOut);
  return (
    <g transform={camT(c, 2, t)}>
      {/* the designed room around it */}
      <g opacity={room}>
        <rect x={180} y={600} width={720} height={560} rx={14} fill="url(#fdWin)" opacity={0.85} />
        <circle cx={700} cy={lerp(1100, 820, sun)} r={150} fill="url(#fdWarm)" />
        <circle cx={700} cy={lerp(1100, 820, sun)} r={70} fill="url(#fdSun)" opacity={sun} />
        <path d="M180 1100 L380 920 L470 990 L620 860 L900 1100 Z" fill="url(#fdHill)" opacity={0.85} />
        <line x1={540} y1={600} x2={540} y2={1160} stroke={C.text} strokeWidth={4} />
        <rect x={180} y={600} width={720} height={560} rx={14} fill="none" stroke={C.text} strokeWidth={5} />
        <rect x={140} y={1160} width={800} height={30} rx={6} fill={C.card} stroke={C.teal} strokeWidth={2.5} />
        <Bottle x={850} y={1160} s={1.1} />
        <Book x={260} y={1148} s={1.1} />
      </g>
      {/* soil cutaway + pot */}
      <path d="M440 1190 h200 l-24 170 h-152z" fill={C.coral} opacity={0.85} stroke={C.text} strokeWidth={3} />
      <rect x={428} y={1176} width={224} height={26} rx={6} fill={C.coral} stroke={C.text} strokeWidth={3} />
      <Sapling x={540} y={1200} s={1.1} g={g} t={t} />
      <ellipse cx={540} cy={1000} rx={300 * room} ry={260 * room} fill="url(#fdGlow)" opacity={0.25 * sun} />
    </g>
  );
};
