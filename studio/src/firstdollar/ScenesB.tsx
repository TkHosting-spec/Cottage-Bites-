import React from 'react';
import {BODY, C, Card, Coin, HEAD, Pill, Ring, SW, Tx, cam, camT, clamp, hash, inOut, kf, lerp, out, p, range, snap, spring1} from './kit';
import {Icon, Product} from './ScenesA';

/* shared: a phone (someone's screen — no people shown) */
export const Phone: React.FC<{x: number; y: number; s?: number; icon: 'cal' | 'inbox' | 'chart' | 'knot' | 'clock' | 'plant'; got?: number; t: number; o?: number; likes?: number}> = ({x, y, s = 1, icon, got = 0, t, o = 1, likes = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-74} y={-142} width={148} height={284} rx={26} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
    <rect x={-62} y={-126} width={124} height={238} rx={16} fill={got > 0 ? C.lav2 : C.mist} />
    <rect x={-22} y={-136} width={44} height={8} rx={4} fill={C.ink} opacity={0.8} />
    <g transform={`translate(0 ${-30 - got * 30}) scale(${0.85 - got * 0.25})`} opacity={1 - got * 0.5}><Icon k={icon} t={t} /></g>
    {got > 0 && (
      <g opacity={got} transform={`translate(0 ${40 - (1 - got) * 20})`}>
        <Product w={100} h={112} t={t} />
      </g>
    )}
    {likes > 0 && (
      <g opacity={clamp(likes)}>
        <rect x={-46} y={118} width={92} height={36} rx={18} fill={C.vio} />
        <path d="M-26 136 c-6 -6 -12 -2 -12 4 c0 6 12 12 12 12 s12 -6 12 -12 c0 -6 -6 -10 -12 -4z" fill={C.paper} transform="translate(0 -6)" />
        <Tx x={12} y={142} s={20} w={700} c={C.paper} f={BODY}>{Math.round(likes * 24)}</Tx>
      </g>
    )}
  </g>
);

/* ───────────────────────── S4 · 30–41 s · creating isn't enough → show it to the right people ───────────────────────── */
type PH = {x: number; y: number; d: number; icon: 'cal' | 'inbox' | 'chart' | 'clock' | 'plant'; match: boolean; at: number};
const PHONES: PH[] = (() => {
  const pts: [number, number, number][] = [
    [-180, 520, 0.8], [140, 300, 0.7], [520, 420, 0.75], [930, 340, 0.7], [1270, 560, 0.8],
    [-300, 980, 0.9], [1380, 1000, 0.9], [-160, 1500, 1.0], [1260, 1470, 1.0],
    [80, 1900, 1.1], [520, 2040, 1.15], [980, 1920, 1.1], [-360, 1980, 0.85], [1440, 2010, 0.85],
    [180, 760, 0.85], [900, 760, 0.85], [160, 1700, 0.95], [920, 1700, 0.95],
  ];
  const matchIdx = [2, 6, 7, 10, 14, 17];
  const icons: PH['icon'][] = ['inbox', 'chart', 'clock', 'plant', 'inbox'];
  return pts.map(([x, y, d], i) => {
    const m = matchIdx.includes(i);
    return {x, y, d, icon: m ? 'cal' : icons[i % icons.length], match: m, at: m ? 35.0 + matchIdx.indexOf(i) * 0.55 : 99};
  });
})();
const PX = 540;
const PY = 1150;

export const S4: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[30.0, 540, 960, 1.0], [31.3, 540, 1130, 1.42], [33.5, 540, 1140, 1.5], [35.6, 540, 1160, 0.5], [41.0, 540, 1150, 0.52]], inOut);
  const net = p(t, 33.6, 35.0);
  const views = Math.round(kf(t, [35.0, 40.6], [0, 1284], (x) => x));
  return (
    <g>
      <g transform={camT(c, 3, t)}>
        {/* the lonely moment: spotlight, plinth, flat line */}
        <g opacity={1 - net * 0.85}>
          <path d={`M${PX - 120} 200 L${PX + 120} 200 L${PX + 330} 1330 L${PX - 330} 1330 Z`} fill="url(#fdSpot)" opacity={p(t, 30.2, 31.2) * (0.9 + 0.1 * Math.sin(t * 2))} />
          <ellipse cx={PX} cy={1330} rx={240} ry={34} fill={C.lav} stroke={C.line} strokeWidth={2} />
        </g>
        {/* network: paths and phones */}
        {PHONES.map((ph, i) => {
          const appear = p(t, 33.8 + hash(i) * 0.9, 34.6 + hash(i) * 0.9);
          const fly = ph.match ? clamp((t - ph.at) / 0.8) : 0;
          const got = ph.match ? p(t, ph.at + 0.75, ph.at + 1.15) : 0;
          const likes = ph.match ? clamp((t - ph.at - 1.1) / 1.4) : 0;
          const mx = (PX + ph.x) / 2 + (ph.x < PX ? -160 : 160);
          const my = Math.min(PY, ph.y) - 260;
          const q = (k: number) => [(1 - k) * (1 - k) * PX + 2 * (1 - k) * k * mx + k * k * ph.x, (1 - k) * (1 - k) * PY + 2 * (1 - k) * k * my + k * k * ph.y];
          const [fx, fy] = q(out(fly));
          return (
            <g key={i}>
              <path d={`M${PX} ${PY} Q${mx} ${my} ${ph.x} ${ph.y}`} fill="none" stroke={ph.match ? C.vio : C.line} strokeWidth={ph.match ? 4 : 2.5} strokeDasharray="4 14" strokeLinecap="round" opacity={appear * (ph.match ? 0.4 + 0.6 * clamp((t - ph.at) * 2) : 0.5)} strokeDashoffset={-t * 30} />
              <Phone x={ph.x} y={ph.y} s={ph.d * (0.85 + 0.15 * appear)} icon={ph.icon} got={got} likes={likes} t={t} o={appear * (ph.match ? 1 : 0.55)} />
              {fly > 0 && fly < 1 && <g transform={`translate(${fx} ${fy}) scale(${lerp(0.9, 0.4, fly)})`}><Product w={250} h={281} t={t} /></g>}
              {ph.match && <Ring x={ph.x} y={ph.y} r={190 * ph.d} t={t} at={ph.at + 0.85} />}
            </g>
          );
        })}
        {/* the product */}
        <g transform={`translate(${PX} ${PY + Math.sin(t * 1.6) * 6})`}><Product w={250} h={281} t={t} /></g>
      </g>
      {/* HUD: views */}
      <g opacity={p(t, 30.6, 31.3)}>
        <rect x={340} y={440} width={400} height={84} rx={42} fill={C.paper} stroke={C.line} strokeWidth={2} />
        <Tx x={420} y={493} s={22} w={600} c={C.mute} ls={4} f={BODY}>VIEWS</Tx>
        <Tx x={600} y={498} s={40} w={600} c={views > 0 ? C.vio2 : C.head}>{views.toLocaleString('en-GB')}</Tx>
        <polyline points={range(14).map((i) => `${690 + i * 0} ${0}`).join(' ')} />
      </g>
    </g>
  );
};

/* ───────────────────────── S5 · 41–53 s · feedback → improve → worth paying for ───────────────────────── */
const Bubble: React.FC<{x: number; y: number; text: string; o?: number; s?: number; done?: number; left?: boolean}> = ({x, y, text, o = 1, s = 1, done = 0, left = true}) => {
  const w = text.length * 15 + 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <rect x={-w / 2 + 4} y={-34 + 12} width={w - 8} height={68} rx={34} fill={C.vio2} opacity={0.12} filter="url(#fdBlur)" />
      <path d={`M${-w / 2 + 34} -34 h${w - 68} a34 34 0 0 1 0 68 h${-(w - 68) + (left ? 0 : 20)} ${left ? `l-26 18 v-18` : 'l0 0'} a34 34 0 0 1 0 -68 z`} fill={C.paper} stroke={C.line} strokeWidth={2.5} />
      <Tx x={done > 0 ? 18 : 0} y={9} s={26} w={500} c={C.ink} f={BODY}>{text}</Tx>
      {done > 0 && (
        <g transform={`translate(${-w / 2 + 34} 0) scale(${snap(clamp(done))})`}>
          <circle r={18} fill={C.vio} />
          <path d="M-8 0 l5 6 l11 -12" fill="none" stroke={C.paper} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};
const FEED: {text: string; x: number; y: number; from: number; at: number; fix: number}[] = [
  {text: 'Step 2 confused me', x: 290, y: 720, from: -1, at: 41.4, fix: 44.6},
  {text: 'Can it include a template?', x: 700, y: 840, from: 1, at: 42.0, fix: 45.3},
  {text: 'Love the checklist!', x: 300, y: 1560, from: -1, at: 42.6, fix: 46.0},
  {text: 'Make it shorter', x: 780, y: 1680, from: 1, at: 43.2, fix: 46.6},
];
const METERS: [string, number][] = [['Easier to understand', 47.7], ['More useful', 49.5], ['Worth paying for', 51.0]];

export const S5: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[41.0, 540, 1150, 0.52], [42.3, 540, 1180, 1.0], [53, 540, 1180, 1.0]], inOut);
  const grow = p(t, 41.0, 42.4, inOut);
  const toMeters = p(t, 47.3, 48.2, inOut);
  const ds = lerp(lerp(1, 2.25, grow), 1.5, toMeters);
  const dy = lerp(1150, lerp(1190, 860, toMeters), grow);
  const v = clamp((t - 44.6) / 2.4);
  const ver = t < 45.3 ? 'v1' : t < 46.5 ? 'v2' : 'v3';
  const tmpl = p(t, 45.4, 46.0);
  return (
    <g transform={camT(c, 3, t)}>
      {/* document being improved */}
      <g transform={`translate(540 ${dy}) scale(${ds})`}>
        <Product w={250} h={281} t={t} v={v} />
        {/* template block slides into the doc */}
        <g opacity={tmpl} transform={`translate(${lerp(60, 0, tmpl)} 0)`}>
          <rect x={-100} y={88} width={190} height={38} rx={8} fill={C.lav} stroke={C.vio} strokeWidth={1.5} />
          {range(5).map((k) => <rect key={k} x={-92 + k * 36} y={96} width={28} height={22} rx={4} fill={k % 2 ? C.peri : C.sky2} />)}
        </g>
        <g opacity={grow} transform={`translate(${78} ${-118})`}>
          <rect x={-26} y={-15} width={52} height={30} rx={15} fill={ver === 'v1' ? C.grey : C.vio} />
          <Tx x={0} y={7} s={17} w={700} c={ver === 'v1' ? C.ink2 : C.paper} f={BODY}>{ver}</Tx>
        </g>
      </g>
      {/* feedback arriving */}
      {FEED.map((f, i) => {
        const ink = p(t, f.at, f.at + 0.7);
        const absorb = p(t, f.fix + 0.35, f.fix + 0.9, inOut);
        const x = lerp(f.x + f.from * 700, f.x, ink);
        const tx = lerp(x, 540, absorb);
        const ty = lerp(f.y, dy, absorb);
        return <Bubble key={i} x={tx} y={ty} text={f.text} o={ink * (1 - absorb)} s={1 - absorb * 0.6} done={clamp((t - f.fix) / 0.3)} left={f.from < 0} />;
      })}
      {/* meters */}
      {METERS.map(([label, at], i) => {
        const y = 1330 + i * 150;
        const show = p(t, 47.5 + i * 0.25, 48.1 + i * 0.25);
        const fill = p(t, at, at + 1.1, inOut);
        return (
          <g key={i} opacity={show} transform={`translate(0 ${(1 - show) * 30})`}>
            <Tx x={130} y={y} s={30} w={500} c={C.head} a="start">{label}</Tx>
            <rect x={130} y={y + 22} width={740} height={30} rx={15} fill={C.lav2} stroke={C.line} strokeWidth={2} />
            <rect x={130} y={y + 22} width={Math.max(30, 740 * fill)} height={30} rx={15} fill="url(#fdBar)" />
            <g transform={`translate(925 ${y + 37}) scale(${snap(p(t, at + 1.0, at + 1.3, (x) => x))})`}>
              <circle r={26} fill={C.vio} />
              <path d="M-11 0 l7 8 l15 -16" fill="none" stroke={C.paper} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/* ───────────────────────── S6 · 53–63 s · not rich overnight — proof of value ───────────────────────── */
export const S6: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[53.0, 540, 1100, 1.05], [56.8, 540, 1080, 1.12], [57.8, 540, 1200, 1.28], [63, 540, 1200, 1.32]], inOut);
  const night = p(t, 53.0, 53.8);
  const nightOut = p(t, 57.1, 57.8, inOut);
  const big = Math.round(kf(t, [54.6, 56.6], [0, 1000000], (x) => x * x));
  const strike = p(t, 56.7, 57.1);
  const ex = p(t, 57.6, 58.3);
  const cardFly = clamp((t - 58.6) / 1.0);
  const coinFly = clamp((t - 60.4) / 1.1);
  const note = spring1(t, 61.5, 0.7);
  const cx0 = 270;
  const ph = {x: 810, y: 1110};
  const cq = (k: number) => {
    const e = inOut(k);
    return [lerp(cx0, ph.x, e), lerp(1150, ph.y - 40, e) - Math.sin(Math.PI * e) * 300];
  };
  const kq = (k: number) => {
    const e = inOut(k);
    return [lerp(ph.x, 540, e), lerp(ph.y + 20, 1180, e) + Math.sin(Math.PI * e) * 220];
  };
  const [cfx, cfy] = cq(cardFly);
  const [kx, ky] = kq(coinFly);
  return (
    <g transform={camT(c, 3, t)}>
      {/* overnight jackpot fantasy */}
      {nightOut < 1 && (
        <g opacity={night * (1 - nightOut)} transform={`translate(540 1100) scale(${lerp(0.92, 1, night) * (1 - nightOut * 0.8)}) translate(-540 -1100)`}>
          <rect x={120} y={640} width={840} height={900} rx={36} fill="url(#fdSky)" />
          {range(26).map((i) => <circle key={i} cx={150 + hash(i) * 780} cy={670 + hash(i + 9) * 400} r={1.5 + hash(i + 3) * 2} fill={C.paper} opacity={0.4 + 0.5 * Math.sin(t * 2 + i)} />)}
          <circle cx={800} cy={780} r={62} fill={C.paper} opacity={0.92} />
          <circle cx={826} cy={764} r={62} fill="#2C2D5C" />
          {range(9).map((i) => {
            const h = clamp((t - 54.5 - i * 0.12) / 1.6) * (80 + i * 55);
            return <rect key={i} x={190 + i * 76} y={1460 - h} width={56} height={h} rx={8} fill={i % 2 ? C.peri : C.vio3} opacity={0.9} />;
          })}
          <Tx x={540} y={1000} s={96} w={600} c={C.paper}>{'$' + big.toLocaleString('en-GB')}</Tx>
          <Tx x={540} y={1060} s={26} w={500} c={C.peri} ls={8} f={BODY}>OVERNIGHT</Tx>
          <line x1={160} y1={1380} x2={lerp(160, 920, strike)} y2={lerp(1380, 760, strike)} stroke={C.paper} strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
      {/* the real exchange */}
      <g opacity={ex}>
        <path d={`M${cx0} 1150 Q ${(cx0 + ph.x) / 2} 750 ${ph.x} ${ph.y - 40}`} fill="none" stroke={C.peri} strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" opacity={0.8} />
        <path d={`M${ph.x} ${ph.y + 20} Q ${(ph.x + 540) / 2} 1540 540 1180`} fill="none" stroke={C.vio} strokeWidth={3} strokeDasharray="4 14" strokeLinecap="round" opacity={clamp((t - 60.2) * 2) * 0.8} />
        <Phone x={ph.x} y={ph.y} s={1.25} icon="cal" got={p(t, 59.4, 59.9)} t={t} />
        {cardFly < 1 && <g transform={`translate(${cfx} ${cfy}) scale(${lerp(0.82, 0.4, cardFly)})`}><Product w={250} h={281} t={t} v={1} /></g>}
        {coinFly > 0 && <Coin x={kx} y={ky} r={lerp(30, 54, coinFly)} spin={coinFly * 12} glow={coinFly > 0.9 ? 0.7 + 0.2 * Math.sin(t * 3) : 0} />}
        <Ring x={540} y={1180} r={90} t={t} at={61.6} />
        <g transform={`translate(540 ${1430 + (1 - note) * 60})`} opacity={clamp(note * 1.3)}>
          <Card x={-300} y={-60} w={600} h={120} r={28} fill={C.paper}>
            <circle cx={-236} cy={0} r={30} fill={C.vio} />
            <path d="M-249 0 l9 10 l18 -20" fill="none" stroke={C.paper} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <Tx x={-186} y={-8} s={26} w={600} c={C.head} a="start">Payment received</Tx>
            <Tx x={-186} y={28} s={22} w={400} c={C.mute} a="start" f={BODY}>For: Weekly Planner</Tx>
            <Tx x={270} y={12} s={40} w={600} c={C.vio2} a="end">+$1.00</Tx>
          </Card>
        </g>
        <Pill x={540} y={1600} label="PROOF OF VALUE" s={22} o={p(t, 62.0, 62.5)} c={C.vio2} stroke={C.peri} fill={C.lav2} />
      </g>
    </g>
  );
};

/* ───────────────────────── S7 · 63–70 s · start small, solve, give a reason → resolution ───────────────────────── */
const KNOT = [[140, 1180], [190, 1100], [250, 1260], [300, 1120], [240, 1140], [330, 1240], [380, 1110], [430, 1230], [480, 1180]];
const STEPS: {x: number; icon: string; label: string}[] = [{x: -1160, icon: 'tower', label: 'Skip the empire'}, {x: -860, icon: 'window', label: 'Find a problem'}, {x: -560, icon: 'spark', label: 'Create'}, {x: -260, icon: 'phone', label: 'Show it'}, {x: 40, icon: 'bubble', label: 'Improve'}];

export const S7: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[63.0, 540, 1200, 1.32], [64.4, 520, 1180, 1.45], [66.3, 440, 1180, 1.3], [69.2, -300, 1180, 0.52], [70, -310, 1180, 0.51]], inOut);
  const fadeOld = p(t, 63.0, 63.7);
  const coinR = lerp(54, 26, p(t, 63.1, 64.0, inOut));
  const knotIn = p(t, 64.4, 64.9);
  const untangle = p(t, 64.9, 66.0, inOut);
  const pts = KNOT.map(([x, y], i) => [lerp(x, 140 + i * (378 / (KNOT.length - 1)), untangle), lerp(y, 1180, untangle)]);
  const d = 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L ');
  const extend = p(t, 66.4, 68.6, inOut);
  return (
    <g transform={camT(c, 2, t)}>
      {/* remnants of the exchange fade away */}
      <g opacity={1 - fadeOld}>
        <Card x={-300 + 540} y={1430 - 60} w={600} h={120} r={28} fill={C.paper} />
      </g>
      {/* the path */}
      <path d={d} fill="none" stroke={untangle > 0.5 ? C.vio2 : C.vio2} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={knotIn} />
      <line x1={140} y1={1180} x2={lerp(140, -1300, extend)} y2={1180} stroke={C.vio2} strokeWidth={6} strokeLinecap="round" opacity={extend > 0 ? 1 : 0} />
      {STEPS.map((s, i) => {
        const at = 66.6 + (STEPS.length - 1 - i) * 0.3;
        const k = spring1(t, at, 0.6);
        if (t < at) return null;
        return (
          <g key={i} transform={`translate(${s.x} 1180) scale(${k})`}>
            <circle r={110} fill={C.paper} stroke={C.line} strokeWidth={3} />
            <circle r={110} fill="url(#fdCard)" opacity={0.6} />
            <g fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
              {s.icon === 'tower' && <g><rect x={-26} y={-50} width={52} height={96} rx={4} /><path d="M-26 -18 h52 M-26 14 h52" /><line x1={-50} y1={30} x2={50} y2={-40} stroke={C.vio2} strokeWidth={7} /></g>}
              {s.icon === 'window' && <g><rect x={-42} y={-36} width={84} height={72} rx={6} /><path d="M-18 4 C-8 -14 6 18 18 -4" stroke={C.vio2} /></g>}
              {s.icon === 'spark' && <path d="M0 -44 C5 -8 8 -5 44 0 C8 5 5 8 0 44 C-5 8 -8 5 -44 0 C-8 -5 -5 -8 0 -44Z" fill={C.vio} stroke="none" />}
              {s.icon === 'phone' && <g><rect x={-28} y={-48} width={56} height={96} rx={10} /><circle cx={0} cy={4} r={10} fill={C.vio} stroke="none" /></g>}
              {s.icon === 'bubble' && <path d="M-40 -28 h80 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-46 l-18 16 v-16 h-16 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10z" />}
            </g>
            <Tx x={0} y={190} s={38} w={500} c={C.head}>{s.label}</Tx>
          </g>
        );
      })}
      <Tx x={540} y={1370} s={38} w={600} c={C.vio2} o={p(t, 67.8, 68.4)}>$1</Tx>
      <Coin x={540} y={1180} r={coinR} glow={0.5 + 0.25 * Math.sin(t * 2.4) + p(t, 67.5, 69) * 0.4} />
      <Ring x={540} y={1180} r={70} t={t} at={63.2} />
      <Ring x={540} y={1180} r={70} t={t} at={68.4} />
    </g>
  );
};
