import React from 'react';
import {BODY, C, Disc, HEAD, Mountain, Ring, SW, StepCard, Tx, You, cam, camT, clamp, hash, inOut, kf, lerp, out, p, range, snap, spring1} from './kit';

const FLOOR = 1500;
const st = {fill: 'none', stroke: C.text, strokeWidth: SW, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/* ───────────── the receipt (the comfort tax), shared ───────────── */
export const RECEIPT: [number, string, string][] = [
  [3.9, 'Easier today', '✓'],
  [7.0, 'Harder future', '+'],
  [10.7, 'Postponed task', '+1 day'],
  [13.7, 'Avoided talk', '+1 week'],
  [16.6, 'Distraction', '+2 hrs'],
];
export const Receipt: React.FC<{t: number; x: number; y: number; s?: number; o?: number; mark?: number[]; total?: number}> = ({t, x, y, s = 1, o = 1, mark = [], total = 0}) => {
  const n = RECEIPT.filter(([a]) => t >= a).length;
  const feed = RECEIPT.reduce((acc, [a]) => acc + p(t, a, a + 0.45), 0);
  const h = 120 + feed * 64 + total * 90;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {/* paper grows upward out of the slot at y=0 */}
      <path d={`M-150 0 V${-h} l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 V0 Z`} fill={C.paper} opacity={0.94} />
      <text x={0} y={-h + 52} fontFamily={HEAD} fontSize={30} fill="#1B1C1D" textAnchor="middle">The Comfort Tax</text>
      <line x1={-124} y1={-h + 74} x2={124} y2={-h + 74} stroke="#1B1C1D" strokeWidth={1.5} strokeDasharray="5 6" />
      {RECEIPT.slice(0, n).map(([a, label, val], i) => {
        const yy = -h + 116 + i * 64;
        const k = p(t, a, a + 0.35);
        const mk = mark.includes(i);
        return (
          <g key={i} opacity={k}>
            <text x={-124} y={yy} fontFamily={BODY} fontSize={24} fontWeight={500} fill="#2A2A2A">{label}</text>
            <text x={124} y={yy} fontFamily={BODY} fontSize={24} fontWeight={600} fill={i < 1 ? '#7A6420' : '#2A2A2A'} textAnchor="end">{val}</text>
            {mk && <rect x={-132} y={yy - 30} width={264} height={42} rx={21} fill="none" stroke={C.gold2} strokeWidth={3.5} strokeDasharray={`${700 * p(t, 57.0 + mark.indexOf(i) * 0.5, 57.6 + mark.indexOf(i) * 0.5)} 700`} />}
          </g>
        );
      })}
      {total > 0 && (
        <g opacity={total}>
          <line x1={-124} y1={-56} x2={124} y2={-56} stroke="#1B1C1D" strokeWidth={2} />
          <text x={0} y={-18} fontFamily={HEAD} fontSize={26} fill="#7A6420" textAnchor="middle">Total: progress delayed</text>
        </g>
      )}
      <rect x={-176} y={-6} width={352} height={52} rx={12} fill={C.card} stroke={C.edge} strokeWidth={2} />
      <rect x={-156} y={6} width={312} height={8} rx={4} fill="#111" />
    </g>
  );
};

/* ───────────── S1 · 0–9 · comfort feels harmless ───────────── */
export const S1: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[0, 560, 1150, 1.25], [2.4, 550, 1140, 1.28], [5.8, 590, 1130, 1.25], [8.9, 820, 1060, 1.9]]);
  const tick = Math.floor(t);
  const away = p(t, 6.0, 8.6, inOut);
  return (
    <g transform={camT(c, 5, t)}>
      {/* lamp glow */}
      <ellipse cx={190} cy={1050} rx={520} ry={460} fill="url(#fdLamp)" opacity={0.9 + 0.08 * Math.sin(t * 3)} />
      <line x1={-400} y1={FLOOR} x2={1600} y2={FLOOR} stroke={C.edge} strokeWidth={3} />
      {/* lamp */}
      <g {...st}>
        <path d="M150 1500 V1080 M110 1500 h80" />
        <path d="M95 1080 L205 1080 L180 980 L120 980 Z" fill={C.card} stroke={C.gold} />
      </g>
      {/* armchair */}
      <g {...st}>
        <path d="M290 1500 v-40 M640 1500 v-40" />
        <path d="M300 1460 h330 a20 20 0 0 0 20 -20 v-110 a30 30 0 0 0 -60 0 v40 h-210 v-40 a30 30 0 0 0 -60 0 v110 a20 20 0 0 0 20 20z" fill={C.card} />
        <path d="M350 1370 v-190 a40 40 0 0 1 40 -40 h150 a40 40 0 0 1 40 40 v190" fill={C.card2} />
        <path d="M350 1370 h230" />
      </g>
      <You x={465} y={1300} t={t} s={0.9} />
      {/* wall clock */}
      <g transform="translate(470 860)" {...st}>
        <circle r={62} fill={C.card2} />
        {range(12).map((i) => <line key={i} x1={Math.sin(i * 0.5236) * 52} y1={-Math.cos(i * 0.5236) * 52} x2={Math.sin(i * 0.5236) * 58} y2={-Math.cos(i * 0.5236) * 58} strokeWidth={2} />)}
        <line x1={0} y1={0} x2={Math.sin(tick * 0.1047) * 46} y2={-Math.cos(tick * 0.1047) * 46} stroke={C.gold} strokeWidth={2.5} />
        <line x1={0} y1={0} x2={Math.sin(1.2 + t * 0.01) * 30} y2={-Math.cos(1.2 + t * 0.01) * 30} />
      </g>
      {/* window to the future */}
      <defs><clipPath id="cmWin"><rect x={700} y={900} width={260} height={340} rx={6} /></clipPath></defs>
      <rect x={700} y={900} width={260} height={340} rx={6} fill="#141516" />
      <g clipPath="url(#cmWin)">
        <Mountain x={830} y={lerp(1240, 1140, away)} s={lerp(0.42, 0.16, away)} sun={1} t={t} o={lerp(1, 0.75, away)} />
      </g>
      <rect x={700} y={900} width={260} height={340} rx={6} {...st} />
      <line x1={830} y1={900} x2={830} y2={1240} stroke={C.text} strokeWidth={2} />
      <Tx x={830} y={880} s={20} w={600} c={C.gold} ls={5} f={BODY} o={p(t, 6.4, 7.0)}>YOUR FUTURE</Tx>
      {/* side table + receipt printer */}
      <g {...st}><path d="M690 1500 V1380 M760 1500 V1380 M670 1380 h110" /></g>
      <Receipt t={t} x={725} y={1370} s={0.72} />
    </g>
  );
};

/* ───────────── S2 · 9–19 · three comfortable choices ───────────── */
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
const MSG = 'We need to talk about the…';
export const S2: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[9.0, 540, 1080, 1.0], [11.4, 540, 1080, 1.0], [11.9, 1740, 1080, 1.0], [14.2, 1740, 1080, 1.02], [14.7, 2940, 1080, 1.0], [19, 2940, 1060, 1.06]], inOut);
  // postpone: card hops MON→TUE→WED→THU
  const hop = kf(t, [9.6, 10.1, 10.4, 10.9, 11.2, 11.7], [0, 1, 1, 2, 2, 3]);
  // conversation: type then delete
  const typed = t < 13.0 ? Math.floor(MSG.length * clamp((t - 11.9) / 1.0)) : Math.floor(MSG.length * (1 - clamp((t - 13.2) / 0.8)));
  // feed scroll
  const scroll = Math.max(0, t - 14.6) * 520;
  const dim = p(t, 15.2, 18.4);
  const mins = Math.floor(kf(t, [14.6, 18.8], [0, 134], (x) => x));
  return (
    <g transform={camT(c, 4, t)}>
      {/* A · the week board */}
      <g>
        <rect x={60} y={700} width={960} height={720} rx={10} fill={C.bg2} stroke={C.edge} strokeWidth={2} />
        {DAYS.map((d, i) => (
          <g key={d}>
            <Tx x={156 + i * 192} y={770} s={24} w={600} c={i === Math.round(hop) ? C.head : C.text2} ls={4} f={BODY}>{d}</Tx>
            <line x1={252 + i * 192} y1={740} x2={252 + i * 192} y2={1390} stroke={C.edge} strokeWidth={1.5} />
            {range(3).map((k) => <rect key={k} x={84 + i * 192} y={830 + k * 130} width={144} height={92} rx={6} fill={C.card2} opacity={(i + k) % 3 === 0 ? 0 : 0.8} />)}
          </g>
        ))}
        <g transform={`translate(${156 + hop * 192} ${1260 - Math.abs(Math.sin(hop * Math.PI)) * 60})`}>
          <rect x={-80} y={-60} width={160} height={120} rx={6} fill={C.card} stroke={C.edge} strokeWidth={2} />
          <rect x={-80} y={-62} width={160} height={8} rx={3} fill="url(#fdBar)" />
          <Tx x={0} y={-8} s={22} c={C.head}>Difficult</Tx>
          <Tx x={0} y={24} s={22} c={C.head}>task</Tx>
        </g>
        <Tx x={540} y={1490} s={26} w={500} c={C.text2} f={BODY}>{['Today', 'Tomorrow', 'Wednesday', 'Thursday'][Math.round(hop)]}</Tx>
      </g>
      {/* B · the message never sent */}
      <g transform="translate(1200 0)">
        <rect x={110} y={680} width={860} height={760} rx={28} fill={C.bg2} stroke={C.edge} strokeWidth={2} />
        <circle cx={190} cy={760} r={34} fill={C.card} stroke={C.edge} strokeWidth={2} />
        <rect x={244} y={744} width={180} height={16} rx={8} fill={C.card} />
        <line x1={110} y1={820} x2={970} y2={820} stroke={C.edge} strokeWidth={1.5} />
        <rect x={150} y={880} width={420} height={80} rx={40} fill={C.card} />
        <rect x={150} y={990} width={300} height={80} rx={40} fill={C.card} />
        <rect x={150} y={1300} width={680} height={96} rx={48} fill={C.card2} stroke={typed > 0 ? C.gold2 : C.edge} strokeWidth={2} />
        <text x={190} y={1360} fontFamily={BODY} fontSize={30} fill={C.text}>{MSG.slice(0, typed)}<tspan fill={C.gold}>{Math.floor(t * 2.5) % 2 ? '|' : ''}</tspan></text>
        <g transform="translate(890 1348)">
          <circle r={44} fill={C.card} stroke={C.gold2} strokeWidth={2.5} opacity={0.5 + 0.5 * Math.sin(t * 5) ** 2} />
          <path d="M-14 10 L0 -14 L14 10 M0 -14 V18" fill="none" stroke={C.gold} strokeWidth={4} strokeLinecap="round" />
        </g>
        <Tx x={540} y={1240} s={24} w={500} c={C.mute} f={BODY} o={p(t, 13.3, 13.8)}>Draft deleted</Tx>
      </g>
      {/* C · another distraction */}
      <g transform="translate(2400 0)">
        <defs><clipPath id="cmFeed"><rect x={136} y={660} width={388} height={760} rx={30} /></clipPath></defs>
        <rect x={120} y={640} width={420} height={800} rx={44} fill="#111213" stroke={C.text} strokeWidth={SW} />
        <g clipPath="url(#cmFeed)">
          {range(14).map((k) => {
            const yy = 680 + k * 280 - (scroll % 280) - Math.floor(scroll / 280) * 0;
            return (
              <g key={k} transform={`translate(0 ${yy - 680})`}>
                <rect x={156} y={680} width={348} height={200} rx={16} fill={k % 3 === 0 ? C.card : k % 3 === 1 ? '#4A3A1A' : C.card2} />
                <rect x={156} y={896} width={240} height={14} rx={7} fill={C.edge} />
                <rect x={156} y={920} width={160} height={14} rx={7} fill={C.card} />
              </g>
            );
          })}
        </g>
        <Tx x={330} y={1500} s={30} w={500} c={C.text2} f={BODY}>{`${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`}</Tx>
        <g opacity={1 - dim * 0.75}>
          <StepCard x={600} y={880} w={380} h={240} title="What matters" sub="still waiting" />
        </g>
      </g>
      <Ring x={156 + 3 * 192} y={1260} r={110} t={t} at={11.7} />
      <Ring x={1200 + 890} y={1348} r={70} t={t} at={13.0} />
    </g>
  );
};

/* ───────────── S3 · 19–30 · one decision → a pattern → a direction ───────────── */
const O = [540, 1640];
export const S3: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[19.0, 540, 1420, 1.25], [22.2, 540, 1420, 1.25], [25.6, 540, 1300, 0.95], [29.8, 680, -800, 0.36]], inOut);
  const dev = p(t, 20.4, 21.6);
  const loopK = p(t, 22.4, 23.0);
  const laps = clamp((t - 22.6) / 3.0) * 6;
  const lapLabel = ['×1', '×7', '×30', '×90', '×180', '×365'][Math.min(5, Math.floor(laps))];
  const ang = laps * Math.PI * 2;
  const wide = p(t, 25.6, 29.4, inOut);
  const ext = p(t, 25.8, 29.2, inOut);
  const a2 = (9 * Math.PI) / 180;
  const L = lerp(500, 3400, ext);
  const dx = Math.sin(a2) * L;
  const dy = -Math.cos(a2) * L;
  return (
    <g transform={camT(c, 3, t)}>
      {/* the summit, far away */}
      <Mountain x={540} y={-1760} s={1.6} sun={1} t={t} o={0.95} />
      {/* intended route */}
      <line x1={O[0]} y1={O[1]} x2={O[0]} y2={lerp(O[1] - 520, -1780, ext)} stroke={C.gold} strokeWidth={6} strokeDasharray="2 18" strokeLinecap="round" opacity={p(t, 19.2, 19.8)} />
      {/* the small deviation */}
      <line x1={O[0]} y1={O[1]} x2={O[0] + dx * dev} y2={O[1] + dy * dev} stroke={C.text} strokeWidth={5} strokeLinecap="round" opacity={dev} />
      <path d={`M${O[0]} ${O[1] - 200} A200 200 0 0 1 ${O[0] + Math.sin(a2) * 200} ${O[1] - Math.cos(a2) * 200}`} fill="none" stroke={C.gold} strokeWidth={3} opacity={dev * (1 - wide)} />
      <Tx x={O[0] + 70} y={O[1] - 230} s={34} c={C.head} o={dev * (1 - wide) * (1 - loopK)}>2°</Tx>
      {/* the loop: the same choice, again */}
      <g opacity={loopK * (1 - wide)}>
        <ellipse cx={O[0]} cy={O[1] - 40} rx={300} ry={120} fill="none" stroke={C.edge} strokeWidth={4 + laps * 5} opacity={0.6 + laps * 0.06} />
        <ellipse cx={O[0]} cy={O[1] - 40} rx={300} ry={120} fill="none" stroke={C.gold2} strokeWidth={2} strokeDasharray="6 12" strokeDashoffset={-t * 60} />
        <Tx x={O[0]} y={O[1] - 220} s={56} c={C.head}>{lapLabel}</Tx>
      </g>
      <You x={loopK > 0 && wide < 0.5 && t > 22.5 ? O[0] + Math.sin(ang) * 300 : O[0]} y={(loopK > 0 && wide < 0.5 && t > 22.5 ? O[1] - 40 - Math.cos(ang) * 120 : O[1]) - 40} t={t} s={0.9 / Math.max(0.4, lerp(1, 0.4, wide))} label={wide < 0.3} />
      {/* years along the deviation */}
      {range(5).map((k) => {
        const f = (k + 1) / 5;
        const show = ext > f * 0.95;
        return show ? <g key={k}><circle cx={O[0] + Math.sin(a2) * 3400 * f} cy={O[1] - Math.cos(a2) * 3400 * f} r={18} fill={C.text} /><Tx x={O[0] + Math.sin(a2) * 3400 * f + 70} y={O[1] - Math.cos(a2) * 3400 * f + 14} s={60} w={500} c={C.text2} a="start" f={BODY}>{`${k * 2 + 1} yr`}</Tx></g> : null;
      })}
      {/* the gap */}
      <g opacity={p(t, 28.2, 28.9)}>
        <line x1={O[0]} y1={O[1] - 3300} x2={O[0] + Math.sin(a2) * 3340} y2={O[1] - 3300} stroke={C.gold} strokeWidth={8} />
        <Tx x={O[0] + 270} y={O[1] - 3360} s={110} c={C.head}>the gap</Tx>
      </g>
    </g>
  );
};

/* ───────────── S4 · 30–41 · instant reward vs delayed results ───────────── */
const GX = 130;
const GY = 1380;
const GW = 820;
const comfortY = (u: number) => GY - 360 * Math.exp(-u * 9) * (u > 0.004 ? 1 : u / 0.004) - 40 * (1 - Math.exp(-u * 3)) * 0.4;
const progY = (u: number) => GY + 150 * Math.sin(Math.PI * clamp(u / 0.45)) - Math.max(0, u - 0.45) ** 2 * 1700;
export const S4: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[30.0, 540, 1150, 0.98], [34.4, 520, 1150, 1.02], [39.0, 560, 1120, 1.04], [41, 540, 1140, 1.02]], inOut);
  const cK = p(t, 30.6, 33.4, (x) => x);
  const pK = p(t, 34.8, 40.0, inOut);
  const path = (fn: (u: number) => number, k: number) => 'M' + range(81).filter((i) => i / 80 <= k + 1e-6).map((i) => `${GX + (i / 80) * GW} ${fn(i / 80)}`).join(' L');
  const cross = 0.79;
  return (
    <g transform={camT(c, 3, t)}>
      <rect x={70} y={640} width={940} height={1000} rx={8} fill={C.bg2} stroke={C.edge} strokeWidth={2} />
      <rect x={70} y={637} width={940} height={9} rx={3} fill="url(#fdBar)" />
      <line x1={GX} y1={GY} x2={GX + GW} y2={GY} stroke={C.text2} strokeWidth={2.5} />
      <line x1={GX} y1={GY + 200} x2={GX} y2={700} stroke={C.text2} strokeWidth={2.5} />
      <Tx x={GX + GW} y={GY + 50} s={24} w={600} c={C.text2} a="end" ls={4} f={BODY}>TIME</Tx>
      <Tx x={GX + 20} y={720} s={24} w={600} c={C.text2} a="start" ls={4} f={BODY}>REWARD</Tx>
      {/* effort zone */}
      <rect x={GX + 6} y={GY + 4} width={GW * 0.45 * p(t, 35.2, 36.4)} height={170} fill={C.gold2} opacity={0.12} />
      <Tx x={GX + GW * 0.22} y={GY + 120} s={26} w={600} c={C.gold} ls={5} f={BODY} o={p(t, 35.8, 36.4)}>EFFORT</Tx>
      {/* comfort curve */}
      <path d={path(comfortY, cK)} fill="none" stroke={C.text} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <g opacity={p(t, 31.0, 31.5)} transform={`translate(${GX + 30} ${GY - 400})`}>
        <rect x={-10} y={-36} width={200} height={52} rx={26} fill={C.card} stroke={C.edge} strokeWidth={2} />
        <Tx x={90} y={-2} s={24} w={600} c={C.text} f={BODY}>Comfort</Tx>
      </g>
      <Tx x={GX + 260} y={GY - 300} s={30} c={C.text2} a="start" o={p(t, 32.0, 32.6)}>instant…</Tx>
      <Tx x={GX + 300} y={GY - 50} s={30} c={C.text2} a="start" o={p(t, 33.0, 33.6)}>then flat</Tx>
      {/* progress curve */}
      <path d={path(progY, pK)} fill="none" stroke="url(#fdGold)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <g opacity={p(t, 39.2, 39.8)} transform={`translate(${GX + GW - 220} ${progY(1) + 30})`}>
        <rect x={-10} y={-36} width={210} height={52} rx={26} fill="url(#fdGoldV)" />
        <Tx x={95} y={-2} s={24} w={700} c="#1B1C1D" f={BODY}>Progress</Tx>
      </g>
      {pK > cross && <circle cx={GX + cross * GW} cy={progY(cross)} r={14} fill={C.head} />}
      <Ring x={GX + cross * GW} y={progY(cross)} r={60} t={t} at={38.9} c={C.gold3} />
      <Tx x={GX + GW * 0.62} y={GY + 120} s={26} w={600} c={C.text2} ls={5} f={BODY} o={p(t, 38.0, 38.6)}>RESULTS ARRIVE LATER</Tx>
    </g>
  );
};

/* ───────────── S5 · 41–53 · tolerate discomfort, do the work, decide for future-you ───────────── */
const STEPS: [string, string][] = [['1', 'Start now'], ['2', 'Say it'], ['3', 'Focus'], ['4', 'Again'], ['5', 'Follow through']];
const sx = (i: number) => 120 + i * 170;
const sy = (i: number) => 1620 - i * 210;
export const S5: React.FC<{t: number}> = ({t}) => {
  const climb = kf(t, [41.6, 43.6, 44.8, 46.6, 47.8, 49.6, 50.6, 51.8], [0, 1, 1, 2, 2.6, 3, 3.6, 4]);
  const ix = Math.floor(climb);
  const fr = climb - ix;
  const yx = lerp(sx(ix) + 90, sx(Math.min(4, ix + 1)) + 90, inOut(fr));
  const yy = lerp(sy(ix), sy(Math.min(4, ix + 1)), inOut(fr)) - 70 - Math.sin(Math.PI * fr) * 40;
  const c = cam(t, [[41.0, 560, 1400, 1.05], [44.8, 580, 1260, 1.05], [48.6, 640, 1060, 1.05], [53, 680, 980, 1.03]], inOut);
  const night = p(t, 45.4, 46.0) * (1 - p(t, 48.2, 48.9));
  const meter = kf(t, [41.8, 43.4, 45.6, 52], [0, 0.72, 0.68, 0.4]);
  const future = p(t, 48.8, 49.6);
  const glow = clamp((climb - 2.4) / 1.6);
  return (
    <g>
      <rect width={1080} height={1920} fill="#0E0F10" opacity={night * 0.55} />
      <g transform={camT(c, 3, t)}>
        {/* rain */}
        <g opacity={night * 0.7}>
          {range(70).map((i) => {
            const x0 = hash(i) * 1500 - 200;
            const y0 = ((hash(i + 3) * 2000 + t * 1400) % 2100) - 200;
            return <line key={i} x1={x0} y1={y0} x2={x0 - 18} y2={y0 + 60} stroke={C.text2} strokeWidth={2} opacity={0.5} />;
          })}
        </g>
        {STEPS.map(([n, label], i) => {
          const at = 41.4 + i * 0.5;
          const k = spring1(t, at, 0.6);
          if (t < at) return null;
          return <g key={i} transform={`translate(0 ${(1 - k) * 80})`}><StepCard x={sx(i)} y={sy(i)} w={250} h={150} n={n} title={label} o={clamp(k * 1.3)} bar={k} /></g>;
        })}
        <You x={yx} y={yy} t={t} />
        {/* future self waiting at the top */}
        <g opacity={future}>
          <line x1={yx} y1={yy} x2={sx(4) + 125} y2={sy(4) - 270} stroke={C.gold} strokeWidth={3} strokeDasharray="3 12" strokeLinecap="round" opacity={0.3 + glow * 0.7} />
          <g transform={`translate(${sx(4) + 125} ${sy(4) - 270})`}>
            <circle r={120} fill="url(#fdGlow)" opacity={0.4 + glow * 0.6} />
            <path d="M0 -50 L36 -10 L0 48 L-36 -10 Z" fill="none" stroke={C.head} strokeWidth={3} opacity={0.5 + glow * 0.5} />
            <path d="M0 -50 L36 -10 L0 48 L-36 -10 Z" fill="url(#fdJewel)" opacity={glow} />
            <Tx x={0} y={96} s={22} w={600} c={C.head} ls={4} f={BODY}>FUTURE YOU</Tx>
          </g>
        </g>
      </g>
      {/* discomfort meter (screen) */}
      <g opacity={p(t, 41.6, 42.2) * (1 - p(t, 52.4, 53))}>
        <Tx x={70} y={560} s={20} w={600} c={C.text2} a="start" ls={4} f={BODY}>DISCOMFORT</Tx>
        <rect x={70} y={584} width={300} height={22} rx={11} fill={C.card} stroke={C.edge} strokeWidth={1.5} />
        <rect x={70} y={584} width={300 * meter} height={22} rx={11} fill="url(#fdBar)" />
        <Tx x={380} y={603} s={20} w={500} c={C.gold} a="start" f={BODY} o={p(t, 43.6, 44.2)}>temporary</Tx>
      </g>
      {/* inconvenient hours */}
      <g opacity={night} transform="translate(780 560)">
        <rect x={-130} y={-40} width={260} height={64} rx={32} fill={C.card} stroke={C.edge} strokeWidth={2} />
        <Tx x={0} y={6} s={30} w={600} c={C.head} f={BODY}>{t < 47.1 ? '10:47 PM' : '6:00 AM'}</Tx>
      </g>
    </g>
  );
};

/* ───────────── S6 · 53–63 · not overnight → recognise the cost → choose differently ───────────── */
export const S6: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[53.0, 540, 1080, 1.0], [56.4, 540, 1080, 1.0], [60.0, 540, 1100, 1.0], [63, 540, 1120, 1.04]], inOut);
  const grid = p(t, 53.2, 53.8) * (1 - p(t, 55.6, 56.3));
  const keepOne = p(t, 55.4, 56.2);
  const rec = p(t, 56.3, 57.0, inOut) * (1 - p(t, 59.6, 60.2));
  const sw = p(t, 61.0, 61.5, inOut);
  const swIn = p(t, 59.9, 60.5);
  return (
    <g transform={camT(c, 3, t)}>
      {/* everything at once */}
      {range(30).map((i) => {
        const cx = 170 + (i % 5) * 185;
        const cy = 700 + Math.floor(i / 5) * 150;
        const on = (Math.floor(t * 7 + hash(i) * 10) % 2) === 0;
        const isOne = i === 17;
        const o = isOne ? Math.max(grid, 1 - p(t, 56.0, 56.4)) : grid * (1 - keepOne);
        return (
          <g key={i} transform={`translate(${cx} ${cy})`} opacity={o}>
            <rect x={-60} y={-28} width={120} height={56} rx={28} fill={on ? C.gold2 : C.card} stroke={C.edge} strokeWidth={2} />
            <circle cx={on ? 32 : -32} cy={0} r={22} fill={C.text} />
          </g>
        );
      })}
      <Tx x={540} y={1690} s={34} c={C.text2} o={grid * (1 - keepOne)}>everything, overnight</Tx>
      {/* the receipt, read properly */}
      <Receipt t={t} x={540} y={1480} s={1.55} o={rec} mark={[2, 4]} total={p(t, 58.6, 59.2)} />
      {/* one different choice */}
      <g opacity={swIn} transform={`translate(540 1000) scale(${lerp(0.9, 1, swIn)})`}>
        <rect x={-260} y={-80} width={520} height={160} rx={80} fill={C.bg2} stroke={sw > 0.5 ? C.gold : C.edge} strokeWidth={3} />
        <rect x={lerp(-250, 10, sw)} y={-70} width={240} height={140} rx={70} fill={sw > 0.5 ? 'url(#fdGoldV)' : C.card} />
        <Tx x={-130} y={12} s={34} c={sw > 0.5 ? C.text2 : C.text}>Easy</Tx>
        <Tx x={130} y={12} s={34} c={sw > 0.5 ? '#1B1C1D' : C.text2}>Meaningful</Tx>
      </g>
      {/* the path turns uphill */}
      <g opacity={p(t, 61.6, 62.2)}>
        <path d="M540 1460 C540 1300 540 1250 540 1200" fill="none" stroke={C.edge} strokeWidth={5} />
        <path d={`M540 1460 C 540 1380 ${lerp(540, 760, p(t, 61.7, 62.5))} 1360 ${lerp(540, 900, p(t, 61.7, 62.5))} ${lerp(1460, 1240, p(t, 61.7, 62.5))}`} fill="none" stroke="url(#fdGold)" strokeWidth={7} strokeLinecap="round" />
        <You x={lerp(540, 860, p(t, 61.9, 62.9, inOut))} y={lerp(1420, 1220, p(t, 61.9, 62.9, inOut))} t={t} s={0.85} />
      </g>
      <Ring x={540} y={1000} r={300} t={t} at={61.2} />
    </g>
  );
};

/* ───────────── S7 · 63–70 · what you repeatedly choose → the summit ───────────── */
export const S7: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[63.0, 540, 1250, 1.0], [66.4, 560, 1130, 0.86], [70, 560, 1060, 0.8]], inOut);
  const sun = p(t, 64.0, 69.0, inOut);
  const trail: [number, number][] = range(12).map((i) => [180 + i * 32 + Math.sin(i * 1.3) * 40, 1700 - i * 58]);
  const n = Math.floor(clamp((t - 63.4) / 3.4) * trail.length);
  const yi = Math.min(trail.length - 1, Math.max(0, n - 1));
  return (
    <g transform={camT(c, 2, t)}>
      <Mountain x={600} y={1820} s={1.25} sun={sun} t={t} />
      {trail.slice(0, n).map(([x, y], i) => (
        <g key={i} opacity={p(t, 63.4 + (i / trail.length) * 3.4, 63.7 + (i / trail.length) * 3.4)}>
          <ellipse cx={x} cy={y} rx={12} ry={7} fill="url(#fdGoldV)" />
        </g>
      ))}
      <You x={trail[yi][0]} y={trail[yi][1] - 64} t={t} s={0.8} label={false} o={p(t, 63.2, 63.8)} />
      <Tx x={trail[yi][0] + 70} y={trail[yi][1] - 40} s={34} c={C.head} a="start" o={p(t, 63.6, 64.0) * (1 - p(t, 66.6, 67.2))}>{`×${n}`}</Tx>
    </g>
  );
};
