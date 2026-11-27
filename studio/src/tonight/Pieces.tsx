import React from 'react';
import {C, Card, Disc, H, Tx, W, clamp, hash, inOut, lerp, mix, out, p, range, snap} from './kit';

type K = {k: number; t: number};

/* ------------------------------------------------ sky + city: phase 0 dusk · 1 night · 2 dawn */
const skyAt = (ph: number) => {
  const top = ph <= 1 ? mix('#2A1046', C.navy, ph) : mix(C.navy, '#2B1A5A', ph - 1);
  const mid = ph <= 1 ? mix(C.magenta, '#0B0B2E', ph) : mix('#0B0B2E', C.pink, ph - 1);
  const low = ph <= 1 ? mix(C.orange, '#141433', ph) : mix('#141433', C.amber, ph - 1);
  return [top, mid, low];
};
export const City: React.FC<K & {ph0: number; ph1: number; zoom?: number; pan?: number; horizon?: number; street?: boolean}> = ({k, t, ph0, ph1, zoom = 1, pan = 0, horizon = 1380, street}) => {
  const ph = lerp(ph0, ph1, k);
  const [a, b, c] = skyAt(ph);
  const sunY = ph <= 1 ? lerp(horizon - 260, horizon + 240, ph) : lerp(horizon + 240, horizon - 900, inOut(clamp((ph - 1) * 1.05)));
  const moon = clamp(1 - Math.abs(ph - 1) * 1.6);
  const stars = clamp(1 - Math.abs(ph - 1) * 1.3);
  const lit = clamp(1 - Math.abs(ph - 1) * 0.9);
  const z = zoom * (1 + k * 0.06);
  return (
    <g>
      <defs>
        <linearGradient id={`sky${ph0}${ph1}${horizon}`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor={a} /><stop offset={0.62} stopColor={b} /><stop offset={1} stopColor={c} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#sky${ph0}${ph1}${horizon})`} />
      {range(70).map((i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 40) * horizon * 0.8} r={hash(i + 9) * 2 + 0.6} fill="#FFFFFF" opacity={stars * (0.4 + 0.5 * Math.sin(t * 3 + i))} />)}
      <g transform={`translate(540 ${horizon}) scale(${z}) translate(${-540 + pan * k} ${-horizon})`}>
        {(ph < 0.95 || ph > 1.05) && <g><circle cx={720} cy={sunY} r={300} fill="url(#tnGlow)" /><circle cx={720} cy={sunY} r={120} fill="url(#tnSun)" /></g>}
        {moon > 0 && <g opacity={moon}><circle cx={300} cy={horizon - 820 + (1 - moon) * 200} r={70} fill="url(#tnMoon)" /><circle cx={330} cy={horizon - 840 + (1 - moon) * 200} r={62} fill={a} opacity={0.9} /></g>}
        {/* far skyline */}
        {range(18).map((i) => {
          const bw = 60 + hash(i * 3) * 70;
          const bh = 180 + hash(i * 7) * 380;
          const x = i * 66 - 120;
          return <rect key={`f${i}`} x={x} y={horizon - bh} width={bw} height={bh + 40} fill={mix('#1B1530', '#0A0816', clamp(ph))} opacity={0.75} />;
        })}
        {/* near skyline with windows that light up */}
        {range(11).map((i) => {
          const bw = 120 + hash(i * 5 + 1) * 110;
          const bh = 300 + hash(i * 11 + 2) * 520;
          const x = i * 112 - 140;
          return (
            <g key={`n${i}`}>
              <rect x={x} y={horizon - bh} width={bw} height={bh + 600} fill={C.char} />
              {range(Math.floor(bh / 46)).map((r) => range(Math.floor(bw / 34)).map((cc) => {
                const on = hash(i * 131 + r * 17 + cc * 3) < lit * 0.75;
                return on ? <rect key={`${r}-${cc}`} x={x + 12 + cc * 34} y={horizon - bh + 18 + r * 46} width={16} height={22} fill={hash(r + cc + i) > 0.5 ? C.amber2 : C.orange} opacity={0.85} /> : null;
              }))}
            </g>
          );
        })}
        {street && (
          <g>
            <rect x={-400} y={horizon} width={1900} height={700} fill="#0E0C0D" />
            {range(12).map((i) => <rect key={i} x={((i * 180 - t * 260) % 2000) - 300} y={horizon + 180} width={90} height={10} fill={C.amber2} opacity={0.6} />)}
            {range(6).map((i) => <g key={`l${i}`} transform={`translate(${i * 220 - 60} ${horizon})`}><rect x={-4} y={-220} width={8} height={220} fill="#2B2627" /><circle cy={-226} r={14} fill={C.amber2} opacity={lit} /><circle cy={-226} r={90} fill="url(#tnLamp)" opacity={lit * 0.7} /></g>)}
          </g>
        )}
      </g>
    </g>
  );
};

/* ------------------------------------------------ clocks */
const fmt = (m: number) => {
  const mm = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`;
};
export const Clock: React.FC<K & {from: number; to: number; digital?: boolean; tilt?: number; zoom?: number; warm?: boolean}> = ({k, t, from, to, digital, tilt = 0, zoom = 1, warm}) => {
  const m = lerp(from, to, inOut(k));
  const z = zoom * (1 + k * 0.08);
  if (digital) {
    return (
      <g>
        <rect width={W} height={H} fill={C.char} />
        <circle cx={540} cy={1080} r={520} fill={warm ? 'url(#tnLamp)' : 'url(#tnScreen)'} opacity={0.35} />
        <g transform={`translate(540 1080) rotate(${tilt}) scale(${z})`}>
          <rect x={-380} y={-170} width={760} height={340} rx={40} fill="#0E0C0D" stroke={C.char3} strokeWidth={4} />
          <Tx x={0} y={70} s={210} w={600} c={warm ? C.amber : C.coral} ls={6}>{fmt(m)}</Tx>
          <circle cx={318} cy={-118} r={10} fill={C.coral} opacity={Math.sin(t * 8) > 0 ? 1 : 0.2} />
        </g>
      </g>
    );
  }
  const ha = ((m / 60) % 12) * 30;
  const ma = (m % 60) * 6;
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <circle cx={540} cy={1080} r={600} fill={warm ? 'url(#tnLamp)' : 'url(#tnGlow)'} opacity={0.25} />
      <g transform={`translate(540 1080) rotate(${tilt}) scale(${z})`}>
        <circle r={340} fill={C.char2} stroke={C.edge} strokeWidth={8} />
        {range(12).map((i) => <rect key={i} x={-5} y={-320} width={10} height={i % 3 ? 22 : 44} fill={i % 3 ? C.dim : C.coral} transform={`rotate(${i * 30})`} />)}
        <rect x={-9} y={-190} width={18} height={210} rx={9} fill={C.white} transform={`rotate(${ha})`} />
        <rect x={-6} y={-290} width={12} height={310} rx={6} fill={C.coral} transform={`rotate(${ma})`} />
        <circle r={20} fill={C.orange} />
        <Tx x={0} y={150} s={44} w={700} c={C.mute} ls={4}>{fmt(m)}</Tx>
      </g>
    </g>
  );
};

/* ------------------------------------------------ phone in the dark */
export const Phone: React.FC<K & {mode: 'scroll' | 'notif' | 'down' | 'drawer' | 'dim'; time?: string; n0?: number; n1?: number; tilt?: number}> = ({k, t, mode, time = '00:47', n0 = 3, n1 = 47, tilt = -6}) => {
  const down = mode === 'down' ? p(k, 0.15, 0.7, inOut) : 0;
  const drawer = mode === 'drawer' ? p(k, 0.1, 0.8, inOut) : 0;
  const dim = mode === 'dim' ? p(k, 0.1, 0.9, inOut) : 0;
  const bright = (1 - down) * (1 - dim * 0.85) * (1 - drawer);
  const scroll = (mode === 'scroll' || mode === 'notif' ? k * 2600 : 0) + t * 40;
  const n = Math.round(lerp(n0, n1, k));
  return (
    <g>
      <rect width={W} height={H} fill="#0B0909" />
      <ellipse cx={540} cy={1060} rx={560} ry={700} fill="url(#tnScreen)" opacity={0.7 * bright} />
      {mode === 'drawer' && <g><rect x={120} y={1240} width={840} height={420} rx={20} fill={C.char2} stroke={C.char3} strokeWidth={4} /><rect x={120} y={1240 - drawer * 260} width={840} height={60} rx={12} fill={C.char3} /></g>}
      <g transform={`translate(540 ${1060 + drawer * 380}) rotate(${tilt + down * 8}) scale(${(1 - down * 0.08) * (1 - drawer * 0.3)}, ${(1 - down) * 0.98 + 0.02 + down * 0.0})`}>
        <rect x={-230} y={-460} width={460} height={920} rx={56} fill="#0E0C0D" stroke={C.char3} strokeWidth={6} />
        <g opacity={bright}>
          <clipPath id="phclip"><rect x={-210} y={-440} width={420} height={880} rx={40} /></clipPath>
          <g clipPath="url(#phclip)">
            <rect x={-210} y={-440} width={420} height={880} fill="#121722" />
            {range(14).map((i) => {
              const y = ((i * 230 - scroll) % 3220 + 3220) % 3220 - 440;
              return (
                <g key={i} transform={`translate(-180 ${y})`}>
                  <rect width={360} height={200} rx={18} fill={i % 3 === 0 ? C.crimson : i % 3 === 1 ? C.steel : '#2A2F45'} />
                  <rect x={20} y={140} width={200} height={14} rx={7} fill="#FFFFFF" opacity={0.6} />
                  <rect x={20} y={166} width={130} height={10} rx={5} fill="#FFFFFF" opacity={0.35} />
                  <circle cx={310} cy={40} r={20} fill={C.coral} opacity={0.8} />
                </g>
              );
            })}
            <rect x={-210} y={-440} width={420} height={70} fill="#0E0C0D" opacity={0.85} />
            <Tx x={0} y={-392} s={34} w={700} c={C.white}>{time}</Tx>
          </g>
          {mode === 'notif' && (
            <g transform="translate(170 -420)">
              <circle r={48} fill={C.pink} />
              <Tx x={0} y={16} s={44} w={800} c={C.white}>{n}</Tx>
            </g>
          )}
        </g>
      </g>
      {mode === 'dim' && <g transform="translate(540 1680)"><rect x={-260} y={-14} width={520} height={28} rx={14} fill={C.char3} /><rect x={-260} y={-14} width={520 * (1 - dim * 0.85)} height={28} rx={14} fill={C.amber} /><Tx x={0} y={-40} s={30} w={700} c={C.mute} ls={4}>BRIGHTNESS</Tx></g>}
    </g>
  );
};

/* ------------------------------------------------ bedroom (side view) */
export const Bedroom: React.FC<K & {lamp?: number; screen?: number; messy?: number; moon?: number; dawn?: number; zoom?: number; cx?: number}> = ({k, t, lamp = 1, screen = 0, messy = 0, moon = 0.4, dawn = 0, zoom = 1, cx = 540}) => {
  const z = zoom * (1 + k * 0.07);
  return (
    <g>
      <rect width={W} height={H} fill={mix('#120F14', '#2A1C24', dawn)} />
      <g transform={`translate(540 1100) scale(${z}) translate(${-cx} -1100)`}>
        {/* window */}
        <rect x={600} y={560} width={360} height={480} rx={10} fill={mix('#0B0B2E', C.orange, dawn)} stroke={C.char3} strokeWidth={10} />
        <line x1={780} y1={560} x2={780} y2={1040} stroke={C.char3} strokeWidth={8} />
        {moon > 0 && dawn < 0.5 && <circle cx={700} cy={660} r={36} fill="url(#tnMoon)" opacity={moon} />}
        {dawn > 0 && <circle cx={860} cy={1000 - dawn * 260} r={70} fill="url(#tnSun)" opacity={dawn} />}
        <path d={`M 600 1040 L 960 1040 L ${520 + 0} 1720 L ${80} 1720 Z`} fill={dawn > 0 ? C.amber2 : '#9FB0D8'} opacity={0.08 + dawn * 0.2 + moon * 0.04} />
        {/* lamp */}
        <rect x={160} y={1060} width={160} height={200} rx={10} fill={C.char2} />
        <rect x={232} y={940} width={14} height={120} fill={C.char3} />
        <path d="M 180 940 L 298 940 L 270 860 L 208 860 Z" fill={lamp > 0.1 ? C.amber2 : C.char3} />
        <circle cx={240} cy={930} r={360} fill="url(#tnLamp)" opacity={lamp * 0.85} />
        {/* bed */}
        <rect x={140} y={1260} width={820} height={190} rx={30} fill={C.crimson} />
        <rect x={140} y={1230} width={820} height={70} rx={30} fill={C.crimson2} />
        <rect x={720} y={1180} width={200} height={80} rx={34} fill={C.paper} opacity={0.85} />
        <rect x={140} y={1440} width={820} height={30} rx={10} fill={C.char3} />
        {/* glowing laptop / phone on the bed */}
        {screen > 0 && <g><rect x={400} y={1180} width={170} height={110} rx={10} fill="#121722" stroke={C.char3} strokeWidth={4} /><rect x={410} y={1190} width={150} height={90} fill={C.ice} opacity={0.6 * screen + Math.sin(t * 9) * 0.05} /><circle cx={485} cy={1230} r={300} fill="url(#tnScreen)" opacity={screen} /></g>}
        {/* clutter */}
        {messy > 0 && range(7).map((i) => <rect key={i} x={170 + hash(i) * 720} y={1560 + hash(i + 4) * 120} width={70 + hash(i + 2) * 90} height={22 + hash(i + 7) * 30} rx={8} fill={[C.edge, C.steel, C.paper, C.dim][i % 4]} transform={`rotate(${(hash(i + 1) - 0.5) * 60} ${200 + hash(i) * 700} 1600)`} opacity={messy} />)}
        <rect x={0} y={1720} width={W} height={400} fill="#0E0B0D" />
      </g>
    </g>
  );
};

/* ------------------------------------------------ checklist card (guide style) */
export const Checklist: React.FC<K & {title: string; items: string[]; done: number; blank?: boolean; zoom?: number; tilt?: number}> = ({k, t, title, items, done, blank, zoom = 1, tilt = -2}) => {
  const z = zoom * (1 + k * 0.05);
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <circle cx={540} cy={1060} r={640} fill="url(#tnLamp)" opacity={0.25} />
      <g transform={`translate(540 1080) rotate(${tilt + k * 1.5}) scale(${z})`}>
        <Card x={-380} y={-430} w={760} h={860} r={30} fill="url(#tnCard)">
          <Disc x={-300} y={-350} r={38}><path d="M -14 0 L -4 10 L 16 -12" fill="none" stroke={C.white} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></Disc>
          <Tx x={-240} y={-334} s={52} w={800} a="start">{title}</Tx>
          {items.map((it, i) => {
            const shown = blank ? 0 : clamp(done * 1.0 - i + 1);
            const tick = clamp(done - i);
            return (
              <g key={i} transform={`translate(-320 ${-200 + i * 150})`}>
                <rect width={64} height={64} rx={14} fill="none" stroke={C.coral} strokeWidth={4} />
                {tick > 0 && <path d={`M 14 32 L 28 46 L 52 18`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - tick)} />}
                {blank ? <rect x={96} y={26} width={460} height={8} rx={4} fill={C.edge} opacity={0.6} /> : <Tx x={96} y={46} s={42} w={600} a="start" o={shown}>{it}</Tx>}
              </g>
            );
          })}
          {blank && <rect x={-224} y={-224} width={6} height={56} fill={C.white} opacity={Math.sin(t * 7) > 0 ? 1 : 0} />}
        </Card>
      </g>
    </g>
  );
};

/* ------------------------------------------------ overhead flat-lay of tomorrow's essentials */
const ITEMS = [
  {n: 'keys', w: 150, h: 70, c: C.amber}, {n: 'notebook', w: 230, h: 300, c: C.crimson}, {n: 'water', w: 90, h: 280, c: C.ice},
  {n: 'clothes', w: 300, h: 220, c: C.steel}, {n: 'wallet', w: 170, h: 120, c: C.char3}, {n: 'charger', w: 120, h: 120, c: C.dim},
];
const HOME: [number, number][] = [[300, 860], [690, 950], [300, 1160], [640, 1330], [300, 1420], [880, 1220]];
export const Flatlay: React.FC<K & {order: number; count?: number; zoom?: number; rot?: number}> = ({k, t, order, count = 6, zoom = 1, rot = 0}) => {
  const z = zoom * (1 + k * 0.06);
  return (
    <g>
      <rect width={W} height={H} fill="#2B2223" />
      {range(9).map((i) => <rect key={i} x={0} y={i * 230} width={W} height={4} fill="#000" opacity={0.18} />)}
      <g transform={`translate(540 1140) rotate(${rot + k * 4}) scale(${z}) translate(-540 -1140)`}>
        {ITEMS.slice(0, count).map((it, i) => {
          const sx = 120 + hash(i * 9) * 760;
          const sy = 700 + hash(i * 13) * 900;
          const sr = (hash(i * 5) - 0.5) * 90;
          const o = clamp(order * 1.4 - i * 0.12);
          const x = lerp(sx, HOME[i][0], o);
          const y = lerp(sy, HOME[i][1], o);
          return (
            <g key={it.n} transform={`translate(${x} ${y}) rotate(${sr * (1 - o)})`}>
              <rect x={-it.w / 2 + 8} y={-it.h / 2 + 14} width={it.w} height={it.h} rx={16} fill="#000" opacity={0.35} />
              <rect x={-it.w / 2} y={-it.h / 2} width={it.w} height={it.h} rx={it.n === 'water' ? 40 : 16} fill={it.c} />
              {it.n === 'notebook' && <g>{range(5).map((r) => <rect key={r} x={-80} y={-100 + r * 40} width={160 - r * 12} height={8} rx={4} fill={C.paper} opacity={0.7} />)}</g>}
              {it.n === 'keys' && <circle cx={-40} cy={0} r={24} fill="none" stroke={C.char} strokeWidth={8} />}
              {it.n === 'clothes' && <rect x={-110} y={-80} width={220} height={20} rx={8} fill={C.ice} opacity={0.5} />}
            </g>
          );
        })}
        {order > 0.9 && <Tx x={540} y={1640} s={34} w={700} c={C.amber} ls={6} o={p(order, 0.9, 1)}>READY FOR TOMORROW</Tx>}
      </g>
    </g>
  );
};

/* ------------------------------------------------ kinetic type */
export const Type: React.FC<K & {word: string; sub?: string; strike?: boolean; warm?: boolean; size?: number; bg?: string}> = ({k, t, word, sub, strike, warm, size = 190, bg = C.char}) => {
  const inK = snap(clamp(k / 0.35));
  const st = strike ? p(k, 0.45, 0.8, inOut) : 0;
  const letters = word.split('');
  return (
    <g>
      <rect width={W} height={H} fill={bg} />
      <circle cx={540} cy={1060} r={700 * (0.6 + k * 0.4)} fill={warm ? 'url(#tnGlow)' : 'url(#tnLamp)'} opacity={warm ? 0.6 : 0.18} />
      <g transform={`translate(540 1100) scale(${0.85 + inK * 0.15 + k * 0.05})`}>
        <text y={0} fontFamily={FONT_W} fontSize={size} fontWeight={800} textAnchor="middle" letterSpacing={-2}>
          {letters.map((ch, i) => <tspan key={i} fill={warm ? 'url(#tnWarm)' : C.white} opacity={clamp(k * 6 - i * 0.25)}>{ch}</tspan>)}
        </text>
        {strike && <rect x={-word.length * size * 0.29} y={-size * 0.36} width={word.length * size * 0.58 * st} height={size * 0.1} fill={C.coral} />}
        {sub && <Tx x={0} y={size * 0.55} s={44} w={600} c={C.mute} ls={8} o={p(k, 0.3, 0.6)}>{sub}</Tx>}
      </g>
    </g>
  );
};
const FONT_W = 'Barlow, Helvetica, Arial, sans-serif';

/* ------------------------------------------------ morning chaos: open questions pile up */
export const Questions: React.FC<K & {list: string[]; dawn?: number}> = ({k, t, list, dawn = 1}) => (
  <g>
    <Bedroom k={k} t={t} lamp={0} dawn={dawn} messy={1} zoom={1.05} />
    <rect width={W} height={H} fill="#000" opacity={0.35} />
    {list.map((q, i) => {
      const at = i / (list.length + 0.5);
      const s = snap(clamp((k - at) / 0.18));
      const cw = q.length * 24 + 110;
      const x = 60 + hash(i * 7) * Math.max(0, 960 - cw);
      const y = 620 + i * 230 + hash(i * 3) * 60;
      return (
        <g key={q} transform={`translate(${x} ${y}) rotate(${(hash(i) - 0.5) * 14}) scale(${s})`}>
          <Card x={0} y={0} w={q.length * 24 + 110} h={100} r={22}>
            <Disc x={50} y={50} r={26}><Tx x={0} y={11} s={32} w={800}>?</Tx></Disc>
            <Tx x={92} y={64} s={40} w={700} a="start">{q}</Tx>
          </Card>
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------ alarm clock */
export const Alarm: React.FC<K & {ring?: boolean; time?: string; gentle?: boolean}> = ({k, t, ring, time = '06:30', gentle}) => {
  const sh = ring ? Math.sin(t * 60) * 6 * (gentle ? 0.15 : 1) : 0;
  return (
    <g>
      <rect width={W} height={H} fill={gentle ? '#2A1C24' : C.char} />
      {gentle && <circle cx={760} cy={600} r={700} fill="url(#tnGlow)" opacity={0.6 * k + 0.2} />}
      <g transform={`translate(${540 + sh} 1120) rotate(${sh * 0.8}) scale(${1 + k * 0.08})`}>
        <circle cx={-170} cy={-260} r={70} fill={C.edge} /><circle cx={170} cy={-260} r={70} fill={C.edge} />
        <circle r={300} fill={C.crimson} stroke={C.edge} strokeWidth={12} />
        <circle r={250} fill={C.char2} />
        <Tx x={0} y={44} s={130} w={700} c={gentle ? C.amber : C.coral} ls={4}>{time}</Tx>
        <rect x={-150} y={290} width={30} height={70} rx={10} fill={C.edge} /><rect x={120} y={290} width={30} height={70} rx={10} fill={C.edge} />
      </g>
      {ring && range(3).map((i) => {
        const u = ((t * 2 + i / 3) % 1);
        return <circle key={i} cx={540} cy={1120} r={320 + u * 300} fill="none" stroke={gentle ? C.amber : C.coral} strokeWidth={6} opacity={(1 - u) * (gentle ? 0.4 : 0.8)} />;
      })}
    </g>
  );
};

/* ------------------------------------------------ carrying decisions: cards fly into tomorrow's bag */
export const Carry: React.FC<K & {labels: string[]; heavy?: number}> = ({k, t, labels, heavy = 0}) => {
  const sink = heavy * p(k, 0.4, 1, inOut) * 120;
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <circle cx={540} cy={1300} r={600} fill="url(#tnGlow)" opacity={0.15} />
      <g transform={`translate(540 ${1420 + sink})`}>
        <rect x={-280} y={-200} width={560} height={360} rx={40} fill={C.char3} stroke={C.edge} strokeWidth={6} />
        <path d="M -140 -200 Q 0 -360 140 -200" fill="none" stroke={C.edge} strokeWidth={14} />
        <Tx x={0} y={20} s={46} w={800} c={C.mute} ls={6}>TOMORROW</Tx>
      </g>
      {labels.map((l, i) => {
        const at = i * 0.18;
        const f = p(k, at, at + 0.45, inOut);
        const x = lerp(170 + (i % 2) * 520 + hash(i) * 100, 540, f);
        const y = lerp(640 + i * 110, 1380 + sink, f);
        return (
          <g key={l} transform={`translate(${x} ${y}) scale(${1 - f * 0.6}) rotate(${(1 - f) * (hash(i + 3) - 0.5) * 30})`} opacity={1 - p(k, at + 0.4, at + 0.5)}>
            <Card x={-l.length * 13 - 40} y={-44} w={l.length * 26 + 80} h={88} r={20}><Tx x={0} y={14} s={38} w={700}>{l}</Tx></Card>
          </g>
        );
      })}
      {heavy > 0 && <Tx x={540} y={1760 + sink * 0.3} s={40} w={700} c={C.coral} ls={6} o={p(k, 0.5, 0.8)}>{`${labels.length} DECISIONS STILL OPEN`}</Tx>}
    </g>
  );
};

/* ------------------------------------------------ fork: a decision you now make half-awake */
export const Fork: React.FC<K & {q: string; options: string[]}> = ({k, t, q, options}) => {
  const spin = (1 - p(k, 0.1, 0.95)) * 14 + k * 3;
  const sel = Math.floor((spin * 3) % options.length);
  return (
    <g>
      <rect width={W} height={H} fill="#1E1416" />
      <Tx x={540} y={720} s={64} w={800} c={C.white}>{q}</Tx>
      {options.map((o, i) => (
        <g key={o} transform={`translate(${200 + i * 340} ${1100 + Math.sin(t * 4 + i) * 10})`}>
          <rect x={-150} y={-110} width={300} height={220} rx={24} fill={i === sel ? C.crimson : C.char2} stroke={i === sel ? C.coral : C.char3} strokeWidth={4} />
          <Tx x={0} y={14} s={42} w={700} c={i === sel ? C.white : C.mute}>{o}</Tx>
        </g>
      ))}
      <g transform="translate(540 1500)">
        <circle r={90} fill="none" stroke={C.char3} strokeWidth={14} />
        <circle r={90} fill="none" stroke={C.coral} strokeWidth={14} strokeDasharray={565} strokeDashoffset={565 * (1 - (k * 3) % 1)} transform="rotate(-90)" />
        <Tx x={0} y={16} s={36} w={700} c={C.mute}>…</Tx>
      </g>
    </g>
  );
};

/* ------------------------------------------------ meter (momentum, sleep) */
export const Meter: React.FC<K & {label: string; from: number; to: number; warm?: boolean; unit?: string}> = ({k, t, label, from, to, warm, unit = '%'}) => {
  const v = lerp(from, to, inOut(k));
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <circle cx={540} cy={1100} r={620} fill={warm ? 'url(#tnGlow)' : 'url(#tnScreen)'} opacity={0.18} />
      <g transform={`translate(540 1100) scale(${1 + k * 0.06})`}>
        <Tx x={0} y={-260} s={50} w={800} c={C.mute} ls={8}>{label}</Tx>
        <rect x={-400} y={-60} width={800} height={120} rx={60} fill={C.char2} stroke={C.char3} strokeWidth={4} />
        <rect x={-400} y={-60} width={Math.max(120, 800 * v / 100)} height={120} rx={60} fill={warm ? 'url(#tnWarm)' : C.edge} />
        <Tx x={0} y={220} s={150} w={800} c={warm ? C.amber : C.coral}>{`${Math.round(v)}${unit}`}</Tx>
      </g>
    </g>
  );
};

/* ------------------------------------------------ timeline: night → morning */
export const Timeline: React.FC<K & {mode: 'travel' | 'start' | 'routine'}> = ({k, t, mode}) => {
  const X0 = 120;
  const X1 = 960;
  const marks = mode === 'routine' ? ['21:00', '21:30', '22:00', '22:30'] : ['22:00', '02:00', '06:00', '07:00'];
  const icons = mode === 'routine' ? ['PLAN', 'DIM', 'READ', 'SLEEP'] : ['NIGHT', '', 'WAKE', 'START'];
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <defs><linearGradient id="tlg" x1={0} x2={1}><stop offset={0} stopColor={C.navy} /><stop offset={0.6} stopColor={C.plum} /><stop offset={1} stopColor={C.orange} /></linearGradient></defs>
      <rect x={X0} y={1060} width={X1 - X0} height={40} rx={20} fill="url(#tlg)" />
      {marks.map((m, i) => {
        const x = lerp(X0 + 40, X1 - 40, i / 3);
        const s = snap(clamp(k * 4 - i * 0.6));
        const hi = mode === 'start' && i === 3 ? p(k, 0.5, 0.8) : 0;
        return (
          <g key={m} transform={`translate(${x} 1080)`}>
            <circle r={36 * s + hi * 10} fill={hi > 0 ? C.amber : C.coral} />
            <Tx x={0} y={-80} s={38} w={700} c={C.white} o={s}>{m}</Tx>
            {icons[i] && <Tx x={0} y={120} s={30} w={800} c={hi > 0 ? C.amber : C.mute} ls={4} o={s}>{icons[i]}</Tx>}
          </g>
        );
      })}
      {mode === 'travel' && range(4).map((i) => {
        const f = clamp(k * 1.3 - i * 0.1);
        return <g key={i} transform={`translate(${lerp(X0 + 40, X1 - 120, f)} ${880 - i * 90})`} opacity={1 - p(k, 0.9, 1)}><Card x={-70} y={-34} w={140} h={68} r={16}><Tx x={0} y={12} s={30} w={800}>?</Tx></Card></g>;
      })}
      {mode === 'start' && <g opacity={p(k, 0.5, 0.8)} transform="translate(900 1300)"><Card x={-200} y={-60} w={260} h={120} r={20}><Tx x={-70} y={14} s={36} w={800}>START HERE</Tx></Card></g>}
    </g>
  );
};

/* ------------------------------------------------ desk overhead: chaos → one clear starting point */
export const Desk: React.FC<K & {tidy: number; note?: string}> = ({k, t, tidy, note = '1. Finish the proposal'}) => (
  <g>
    <rect width={W} height={H} fill="#3A2A26" />
    <g transform={`translate(540 1120) rotate(${k * 3 - 1.5}) scale(${1 + k * 0.06}) translate(-540 -1120)`}>
      <rect x={180} y={760} width={720} height={460} rx={24} fill="#121722" stroke={C.char3} strokeWidth={8} />
      <rect x={210} y={790} width={660} height={400} rx={10} fill={C.steel} opacity={0.6} />
      {range(9).map((i) => {
        const a = (1 - tidy);
        return <rect key={i} x={160 + hash(i) * 700 + a * 0} y={1250 + hash(i + 2) * 420} width={170} height={220} rx={10} fill={C.paper} opacity={a * 0.95} transform={`rotate(${(hash(i + 5) - 0.5) * 50} ${240 + hash(i) * 700} 1360)`} />;
      })}
      <g opacity={tidy}>
        <rect x={360} y={1300} width={360} height={300} rx={16} fill={C.paper} />
        <Tx x={540} y={1400} s={36} w={800} c={C.crimson}>TOMORROW</Tx>
        <Tx x={540} y={1470} s={30} w={600} c={C.char}>{note}</Tx>
      </g>
      {note && tidy > 0.5 && <g transform={`translate(760 820) rotate(6) scale(${snap(p(tidy, 0.5, 1))})`}><rect width={150} height={150} fill={C.amber} /><Tx x={75} y={70} s={30} w={800} c={C.char}>START</Tx><Tx x={75} y={106} s={30} w={800} c={C.char}>HERE</Tx></g>}
    </g>
  </g>
);

/* ------------------------------------------------ week of consistent bedtimes */
export const Week: React.FC<K> = ({k, t}) => (
  <g>
    <rect width={W} height={H} fill={C.navy} />
    <Tx x={540} y={720} s={46} w={800} c={C.mute} ls={8}>LIGHTS OUT</Tx>
    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
      const s = snap(clamp(k * 4 - i * 0.4));
      const x = 130 + i * 137;
      return (
        <g key={i} transform={`translate(${x} 1060) scale(${s})`}>
          <circle r={50} fill="url(#tnMoon)" /><circle cx={18} cy={-12} r={44} fill={C.navy} />
          <Tx x={0} y={120} s={40} w={800}>{d}</Tx>
          <Tx x={0} y={180} s={30} w={600} c={C.amber}>22:30</Tx>
        </g>
      );
    })}
    <rect x={80} y={1000} width={920 * p(k, 0.5, 1)} height={4} fill={C.amber} opacity={0.7} />
  </g>
);

/* ------------------------------------------------ shield over sleep */
export const Shield: React.FC<K> = ({k, t}) => (
  <g>
    <Bedroom k={k} t={t} lamp={0} moon={1} zoom={1.1} />
    <g transform={`translate(560 1240) scale(${snap(p(k, 0.05, 0.5))})`} opacity={0.95}>
      <path d="M 0 -300 L 240 -210 L 240 20 Q 240 220 0 320 Q -240 220 -240 20 L -240 -210 Z" fill="none" stroke={C.amber} strokeWidth={10} />
      <path d="M 0 -300 L 240 -210 L 240 20 Q 240 220 0 320 Q -240 220 -240 20 L -240 -210 Z" fill={C.amber} opacity={0.08} />
      {range(4).map((i) => {
        const a = -Math.PI / 2 + i * 0.9 - 1.35;
        const d = 520 - p(k, 0.3, 0.9) * 180;
        return <g key={i} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d})`} opacity={1 - p(k, 0.7, 1)}><rect x={-46} y={-46} width={92} height={92} rx={20} fill={C.steel} /><circle r={18} fill={C.pink} /></g>;
      })}
    </g>
  </g>
);

/* ------------------------------------------------ balance: tonight vs tomorrow */
export const Scale: React.FC<K & {tip: number; left: string; right: string}> = ({k, t, tip, left, right}) => {
  const a = lerp(0, tip, inOut(clamp(k * 1.4)));
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <g transform="translate(540 1100)">
        <path d="M -60 360 L 60 360 L 0 0 Z" fill={C.char3} />
        <g transform={`rotate(${a})`}>
          <rect x={-420} y={-10} width={840} height={20} rx={10} fill={C.edge} />
          <g transform="translate(-380 0)"><line x1={0} y1={0} x2={0} y2={140} stroke={C.mute} strokeWidth={4} /><g transform={`rotate(${-a})`}><Card x={-150} y={140} w={300} h={120} r={20}><Tx x={0} y={210} s={34} w={700}>{left}</Tx></Card></g></g>
          <g transform="translate(380 0)"><line x1={0} y1={0} x2={0} y2={140} stroke={C.mute} strokeWidth={4} /><g transform={`rotate(${-a})`}><Card x={-150} y={140} w={300} h={120} r={20} fill={C.char2} stroke={C.char3}><Tx x={0} y={210} s={34} w={700} c={C.mute}>{right}</Tx></Card></g></g>
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------ dominoes: tonight's choice tips tomorrow */
export const Domino: React.FC<K> = ({k, t}) => (
  <g>
    <rect width={W} height={H} fill={C.char} />
    {range(8).map((i) => {
      const f = p(k, i * 0.09, i * 0.09 + 0.18, inOut);
      const x = 160 + i * 110;
      return (
        <g key={i} transform={`translate(${x} 1360) rotate(${f * 62})`}>
          <rect x={-22} y={-240} width={44} height={240} rx={6} fill={i === 0 ? C.navy : i === 7 ? C.orange : C.crimson} stroke={C.edge} strokeWidth={3} />
        </g>
      );
    })}
    <Tx x={160} y={1460} s={34} w={800} c={C.ice} ls={4}>TONIGHT</Tx>
    <Tx x={930} y={1460} s={34} w={800} c={C.orange} ls={4}>TOMORROW</Tx>
  </g>
);

/* ------------------------------------------------ path into the morning */
export const Path: React.FC<K & {flag?: boolean}> = ({k, t, flag}) => (
  <g>
    <City k={0.5 + k * 0.5} t={t} ph0={1.6} ph1={2} horizon={1060} />
    <path d="M 440 1920 L 520 1060 L 560 1060 L 900 1920 Z" fill="#1C1416" />
    {range(10).map((i) => {
      const u = ((i / 10 + k * 0.8 + t * 0.15) % 1);
      const y = lerp(1060, 1920, u * u);
      const w = lerp(4, 40, u * u);
      return <rect key={i} x={540 - w / 2 + (u * u) * 130} y={y} width={w} height={w * 2.2} fill={C.amber} opacity={0.7} />;
    })}
    {flag && <g transform={`translate(560 1240) scale(${snap(p(k, 0.1, 0.5))})`}><rect x={-4} y={-180} width={8} height={180} fill={C.white} /><path d="M 4 -180 L 120 -150 L 4 -120 Z" fill={C.coral} /><Tx x={60} y={40} s={34} w={800} c={C.white} ls={4}>DAY ONE</Tx></g>}
  </g>
);

/* ------------------------------------------------ the "perfect morning" myth */
export const Perfect: React.FC<K> = ({k, t}) => {
  const list = ['4:30 wake-up', 'Ice bath', '2-hour workout', 'Journal 3 pages', 'Meditate 1 hour', 'Read 50 pages'];
  return (
    <g>
      <rect width={W} height={H} fill={C.char} />
      <Tx x={540} y={640} s={50} w={800} c={C.mute} ls={8}>THE PERFECT MORNING</Tx>
      {list.map((l, i) => {
        const s = clamp(k * 3 - i * 0.3);
        const st = p(k, 0.55 + i * 0.05, 0.7 + i * 0.05, inOut);
        return (
          <g key={l} transform={`translate(540 ${760 + i * 140})`} opacity={s}>
            <Tx x={0} y={0} s={56} w={700} c={C.white}>{l}</Tx>
            <rect x={-l.length * 15} y={-22} width={l.length * 30 * st} height={8} fill={C.coral} />
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------------------------ split screen: unplanned vs prepared */
export const Split: React.FC<K> = ({k, t}) => (
  <g>
    <g clipPath="url(#leftHalf)"><Bedroom k={k} t={t} lamp={0.2} screen={1} messy={1} moon={0.3} zoom={1.2} cx={420} /></g>
    <g clipPath="url(#rightHalf)"><Bedroom k={k} t={t} lamp={0.9} screen={0} messy={0} moon={0.6} zoom={1.2} cx={660} /></g>
    <defs>
      <clipPath id="leftHalf"><rect x={0} y={0} width={540 + Math.sin(t * 1.5) * 4} height={H} /></clipPath>
      <clipPath id="rightHalf"><rect x={540} y={0} width={540} height={H} /></clipPath>
    </defs>
    <rect x={536} y={0} width={8} height={H} fill={C.amber} />
    <Tx x={270} y={1820} s={34} w={800} c={C.mute} ls={4}>DRIFTING</Tx>
    <Tx x={810} y={1820} s={34} w={800} c={C.amber} ls={4}>PREPARING</Tx>
  </g>
);

/* ------------------------------------------------ book (wind-down) */
export const Book: React.FC<K> = ({k, t}) => {
  const turn = (k * 2.2) % 1;
  return (
    <g>
      <rect width={W} height={H} fill="#1A1214" />
      <circle cx={540} cy={1000} r={700} fill="url(#tnLamp)" opacity={0.5} />
      <g transform={`translate(540 1180) rotate(-4) scale(${1 + k * 0.08})`}>
        <path d="M 0 -260 L -400 -220 L -400 240 L 0 280 Z" fill={C.paper} />
        <path d="M 0 -260 L 400 -220 L 400 240 L 0 280 Z" fill="#E9DACB" />
        {range(8).map((r) => <rect key={r} x={-360} y={-170 + r * 50} width={300} height={10} rx={5} fill={C.dim} opacity={0.4} />)}
        <g transform={`scale(${Math.cos(turn * Math.PI)} 1)`}><path d="M 0 -260 L 400 -220 L 400 240 L 0 280 Z" fill={C.paper} opacity={0.95} stroke="#D8C8B8" strokeWidth={2} /></g>
      </g>
    </g>
  );
};
