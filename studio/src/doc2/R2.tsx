import React from 'react';
import {Bg, C, Check, Disc, Fill, Front, G, Glow, Icon, Label, Person, POSE, Rule, SERIF, Skyline, T, W, H, clamp, hash, inOut, lerp, lin, out, p, range, run, snap, walk} from './kit';
import {R} from './R1';

const Sun: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g><Glow x={x} y={y} r={r * 3.4} k="sun" o={0.75} /><circle cx={x} cy={y} r={r} fill="url(#dSun)" /></g>
);
const Mountains: React.FC<{u: number; v?: number; snow?: boolean}> = ({u, v = 0, snow = true}) => {
  const L = [
    {c: '#2B3240', y: 640, a: 260, s: 7, sp: 8},
    {c: '#1E232D', y: 760, a: 320, s: 11, sp: 18},
    {c: '#121419', y: 900, a: 240, s: 17, sp: 36},
  ];
  return (
    <g>
      {L.map((l, i) => {
        const pts = range(9).map((j) => [-300 + j * 320 - ((u * l.sp) % 320), l.y - hash(j * 7 + i * 3 + v * 11 + Math.floor((u * l.sp) / 320)) * l.a]);
        return (
          <g key={i}>
            <path d={`M-400 1200 ${pts.map(([x, y], j) => `L${x} ${y} L${x + 160} ${l.y - (j % 2 ? 0.2 : 0.5) * l.a * 0.6}`).join(' ')} L2400 1200Z`} fill={l.c} />
            {snow && i === 0 && pts.map(([x, y], j) => <path key={j} d={`M${x - 40} ${y + 50} L${x} ${y} L${x + 40} ${y + 50} L${x + 14} ${y + 38} L${x} ${y + 54} L${x - 16} ${y + 36}Z`} fill={C.snow} opacity={0.75} />)}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- city at different times / angles
export const city: R = (u, d, q) => {
  const tod = q.tod || 'dawn';
  const sky = tod === 'night' ? 'dNight' : tod === 'dusk' ? 'dDusk' : tod === 'day' ? 'dDay' : 'dDawn';
  if (q.cam === 'street')
    return (
      <g>
        <Fill id={sky} />
        <Skyline seed={12} y={760} h0={200} h1={620} w0={110} w1={220} fill="#16181D" dx={-(u * 40) % 400} win={C.gold2} winK={0.12} span={2400} />
        <rect x={-400} y={760} width={2800} height={500} fill="#0F1013" />
        {range(14).map((i) => {
          const dir = i % 2 ? 1 : -1;
          const x = ((hash(i) * 2400 + dir * 160 * u) % 2400 + 2400) % 2400 - 240;
          return <Person key={i} x={x} y={860 + (i % 3) * 50} s={1.3 + (i % 3) * 0.25} f={dir} pose={walk(u * 8 + i)} fill={i % 3 === 2 ? C.sil : '#1C1D21'} />;
        })}
      </g>
    );
  return (
    <g>
      <Fill id={sky} />
      {tod !== 'night' && <Sun x={1300} y={720 - u * 22} r={90} />}
      <g transform={`translate(0 ${-u * 8})`}>
        <Skyline seed={4} y={760} h0={60} h1={240} w0={30} w1={80} fill="#2B3240" dx={-u * 16} span={2400} />
        <Skyline seed={9} y={860} h0={120} h1={420} w0={60} w1={140} fill="#1A1D24" dx={-u * 34} win={C.gold2} winK={tod === 'night' ? 0.3 : 0.1} span={2400} />
        <Skyline seed={16} y={1000} h0={180} h1={560} w0={90} w1={200} fill="#0E0F12" dx={-u * 70} win={C.gold1} winK={tod === 'night' ? 0.25 : 0.06} span={2400} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- landscapes (guide mountain, golden path, sunrise, storm, tree)
export const land: R = (u, d, q) => {
  const k = q.kind;
  if (k === 'mountain')
    return (
      <g>
        <Fill id="dDawn" />
        <Sun x={q.v === 1 ? 600 : 1280} y={300 + u * 6} r={110} />
        <path d={`M${560 - u * 10} 1100 L960 ${200 + (q.v || 0) * 40} L1360 1100Z`} fill="#2B3240" />
        <path d={`M960 ${200 + (q.v || 0) * 40} L1040 360 L1000 340 L960 420 L920 330 L880 360Z`} fill={C.snow} />
        <path d={`M960 ${200 + (q.v || 0) * 40} L1360 1100 L1100 1100 L1010 520Z`} fill="#1E232D" />
        <Mountains u={u} v={q.v} />
        <rect x={-400} y={880} width={2800} height={120} fill={C.snow} opacity={0.08} />
      </g>
    );
  if (k === 'path') {
    const pts = range(12).map((i) => [960 + Math.sin(i * 0.9 + (q.v || 0)) * (60 + i * 50), 360 + i * 70]);
    const kk = p(u, 0, d * 0.9, lin);
    return (
      <g>
        <Fill id="dDusk" />
        <Sun x={960} y={250} r={70} />
        <Mountains u={u * 0.4} v={3 + (q.v || 0)} snow={false} />
        <path d={'M' + pts.map((pt) => pt.join(' ')).join(' L')} stroke={C.olive} strokeWidth={36} fill="none" strokeLinejoin="round" />
        <path d={'M' + pts.map((pt) => pt.join(' ')).join(' L')} stroke={G} strokeWidth={10} fill="none" strokeDasharray={2400} strokeDashoffset={2400 * (1 - kk)} strokeLinejoin="round" />
        <Person x={pts[Math.min(11, Math.floor(kk * 11))][0]} y={pts[Math.min(11, Math.floor(kk * 11))][1] - 40} s={0.35 + 0.0} pose={walk(u * 7)} />
      </g>
    );
  }
  if (k === 'sunrise')
    return (
      <g>
        <Fill id="dDusk" />
        <Sun x={q.v === 1 ? 960 : 1200} y={700 - u * 40} r={180} />
        <rect x={-400} y={760} width={2800} height={600} fill="#0E0F12" />
        {range(22).map((i) => <rect key={i} x={i * 90 - 20} y={700} width={8} height={70} fill="#0E0F12" />)}
        <rect x={-400} y={700} width={2800} height={10} fill="#0E0F12" />
        {q.v === 1 ? <Front x={960} y={770} s={2.2} arms={20} /> : <Front x={720} y={770} s={2} arms={10} rim={C.gold2} />}
      </g>
    );
  if (k === 'storm') {
    const roll = Math.sin(u * 2.4) * 8;
    return (
      <g>
        <Fill id="dNight" />
        {range(70).map((i) => {
          const x = hash(i) * 2200;
          const y = ((u * 900 + hash(i + 1) * 1200) % 1200) - 100;
          return <line key={i} x1={x} y1={y} x2={x - 24} y2={y + 60} stroke="#8E98AA" strokeWidth={2} opacity={0.35} />;
        })}
        <path d={`M-400 ${760} ${range(16).map((i) => `Q${-300 + i * 180} ${720 + Math.sin(u * 3 + i) * 50} ${-200 + i * 180} ${760}`).join(' ')} L2400 1200 L-400 1200Z`} fill="#141820" />
        <g transform={`translate(960 720) rotate(${roll})`}>
          <path d="M-160 0 L160 0 L120 60 L-120 60Z" fill={C.sil} stroke={C.gold1} strokeWidth={2} />
          <line x1={0} y1={0} x2={0} y2={-260} stroke={C.sil} strokeWidth={8} />
          <path d="M6 -250 L150 -40 L6 -40Z" fill={C.card} stroke={C.gold1} strokeWidth={2} />
        </g>
        <path d={`M-400 ${820} ${range(16).map((i) => `Q${-300 + i * 180} ${790 + Math.cos(u * 3.4 + i) * 40} ${-200 + i * 180} ${820}`).join(' ')} L2400 1200 L-400 1200Z`} fill="#0D1016" />
      </g>
    );
  }
  if (k === 'tree') {
    const g = p(u, 0, d, inOut);
    return (
      <g>
        <Bg c={C.char} />
        <rect x={-400} y={900} width={2800} height={300} fill={C.char3} />
        {range(14).map((i) => <circle key={i} cx={960} cy={760} r={(i + 1) * 30 * g} fill="none" stroke={i % 3 ? C.card : C.gold1} strokeWidth={i % 3 ? 2 : 3} opacity={0.7} />)}
        <path d={`M940 900 L940 ${900 - 420 * g} L980 ${900 - 420 * g} L980 900Z`} fill="#3A2E1C" />
        {range(9).map((i) => {
          const a = -Math.PI / 2 + (i - 4) * 0.32;
          const L = 300 * g * (0.6 + 0.4 * hash(i));
          return <line key={i} x1={960} y1={900 - 380 * g} x2={960 + Math.cos(a) * L} y2={900 - 380 * g + Math.sin(a) * L} stroke="#3A2E1C" strokeWidth={10} strokeLinecap="round" />;
        })}
        {range(40).map((i) => {
          const a = hash(i) * Math.PI * 2;
          const r = Math.sqrt(hash(i + 1)) * 260 * g;
          return <circle key={'l' + i} cx={960 + Math.cos(a) * r} cy={900 - 520 * g + Math.sin(a) * r * 0.7} r={22 * g} fill={i % 4 ? C.olive2 : C.gold1} opacity={0.9} />;
        })}
        <T x={960} y={1010} s={24} w={700} c={C.grey} a="middle" ls={6}>{q.t || 'GROWTH YOU CAN BARELY SEE — UNTIL YOU CAN'}</T>
      </g>
    );
  }
  // seedling
  const g = p(u, 0.05, d * 0.9, out);
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={700} r={500} o={0.5} />
      <rect x={-400} y={800} width={2800} height={400} fill="#2A2420" />
      <path d={`M960 800 Q${960 - 10} ${800 - 120 * g} 960 ${800 - 240 * g}`} stroke={C.olive2} strokeWidth={12} fill="none" />
      <path d={`M960 ${800 - 160 * g} Q${860} ${800 - 220 * g} ${840} ${800 - 300 * g} Q${930} ${800 - 270 * g} 960 ${800 - 170 * g}Z`} fill={C.olive2} />
      <path d={`M960 ${800 - 210 * g} Q${1060} ${800 - 280 * g} ${1090} ${800 - 360 * g} Q${990} ${800 - 330 * g} 960 ${800 - 220 * g}Z`} fill={C.gold1} />
      {range(5).map((i) => <circle key={i} cx={900 + i * 30} cy={810 + (i % 2) * 6} r={8} fill="url(#dGold)" />)}
    </g>
  );
};

// ---------------------------------------------------------------- the two people (opening / return / end)
export const two: R = (u, d, q) => {
  const m = q.m;
  const k = p(u, 0, d, inOut);
  const left = m === 'end' ? 'owner' : m === 'start' ? 'same' : 'same';
  return (
    <g>
      <Bg c={C.char} />
      <line x1={960} y1={120} x2={960} y2={960} stroke={C.line} strokeWidth={2} />
      <Glow x={520} y={600} r={480} o={m === 'end' ? 0.9 : 0.4} />
      <Glow x={1400} y={600} r={480} k="cool" o={0.4} />
      <rect x={-400} y={880} width={2800} height={300} fill={C.char3} />
      <Person x={520} y={720} s={1.9} pose={walk(u * 6 * (m === 'start' ? 1 : 0.6), m === 'start' ? 1 : 0.6)} rim={C.gold2} />
      <Person x={1400} y={720} s={1.9} f={-1} pose={walk(u * 6 * (m === 'start' ? 1 : 0.6) + 1, m === 'start' ? 1 : 0.6)} rim="#8E98AA" />
      <T x={520} y={260} s={30} w={600} c={C.gold2} a="middle" ls={8}>PERSON A</T>
      <T x={1400} y={260} s={30} w={600} c={C.grey} a="middle" ls={8}>PERSON B</T>
      {m === 'start' && ['SAME AGE', 'SAME SALARY', 'SAME CITY'].map((t, i) => <Label key={i} x={960} y={400 + i * 70} text={t} a="middle" c={C.text} k={p(u, 0.3 + i * 0.4, 0.6 + i * 0.4)} s={30} />)}
      {m !== 'start' && (
        <g>
          {['ASSETS', 'OPTIONS', 'CALM'].map((t, i) => <Label key={i} x={520} y={970 + 0} text={t} a="middle" k={0} />)}
          <g opacity={p(u, 0.3, 0.8)}>
            {range(m === 'end' ? 6 : 3).map((i) => <rect key={i} x={430 + i * 30} y={860 - (i + 1) * 26 * k} width={22} height={(i + 1) * 26 * k} fill={G} />)}
            <rect x={1320} y={830} width={160} height={30} fill={C.card} />
          </g>
          <T x={520} y={1000} s={26} w={600} c={C.butter} a="middle" ls={4} o={p(u, 0.4, 0.8)}>{m === 'end' ? 'OWNS ASSETS · HAS OPTIONS' : 'TWENTY YEARS LATER'}</T>
          <T x={1400} y={1000} s={26} w={600} c={C.grey} a="middle" ls={4} o={p(u, 0.4, 0.8)}>{m === 'end' ? 'EARNS MORE · FEELS BEHIND' : 'TWENTY YEARS LATER'}</T>
        </g>
      )}
      {void left}
    </g>
  );
};

// ---------------------------------------------------------------- interiors with silhouettes
export const room: R = (u, d, q) => {
  const kind = q.kind;
  const warm = <Glow x={q.lx ?? 1400} y={300} r={700} o={0.55} />;
  if (kind === 'kitchen')
    return (
      <g>
        <Bg c="#1E1C19" />
        <rect x={1260} y={160} width={380} height={420} fill={C.sun} opacity={0.18} />
        <rect x={1260} y={160} width={380} height={420} fill="none" stroke="#0E0D0B" strokeWidth={18} />
        <line x1={1450} y1={160} x2={1450} y2={580} stroke="#0E0D0B" strokeWidth={10} />
        <Glow x={960} y={420} r={300} o={0.8} />
        <line x1={960} y1={0} x2={960} y2={330} stroke="#0E0D0B" strokeWidth={4} />
        <path d="M900 330 L1020 330 L990 300 L930 300Z" fill={C.gold2} />
        <rect x={420} y={720} width={1080} height={24} fill="#0E0D0B" />
        <rect x={480} y={744} width={20} height={300} fill="#0E0D0B" />
        <rect x={1420} y={744} width={20} height={300} fill="#0E0D0B" />
        <Person x={560} y={640} s={1.7} pose={{...POSE.sit, a1: q.v === 'argue' ? 120 + Math.sin(u * 8) * 20 : 70, e1: 20}} rim={C.gold1} />
        <Person x={1360} y={640} s={1.7} f={-1} pose={{...POSE.sit, a1: 70, e1: 40, hd: q.v === 'bill' ? 30 : 0}} rim={C.gold1} />
        {q.child !== false && <Person x={960} y={770} s={1.0} pose={{...POSE.stand, hd: -12}} rim={C.gold2} />}
        {q.v === 'bill' && <g transform={`translate(${lerp(700, 900, p(u, 0.2, 0.7))} 700) rotate(-8)`}><rect x={-70} y={-20} width={140} height={90} fill="#E9E2D0" /><T x={0} y={30} s={22} w={700} c={C.red} a="middle">FINAL NOTICE</T></g>}
        {q.v === 'argue' && range(3).map((i) => <T key={i} x={760 + i * 200} y={420 - ((u * 2 + i * 0.3) % 1) * 120} s={44} f="serif" c={C.gold2} a="middle" o={1 - ((u * 2 + i * 0.3) % 1)}>£</T>)}
      </g>
    );
  if (kind === 'child')
    return (
      <g>
        <Bg c="#191A1D" />
        {warm}
        <rect x={1180} y={180} width={460} height={560} fill="url(#dDusk)" />
        <rect x={1180} y={180} width={460} height={560} fill="none" stroke="#0B0B0C" strokeWidth={20} />
        <rect x={-400} y={880} width={2800} height={300} fill="#101113" />
        {q.v === 'piggy' ? (
          <g>
            <rect x={760} y={760} width={400} height={20} fill="#0B0B0C" />
            <g transform={`translate(960 690) scale(1.6)`}><Icon n="piggy" c={C.gold2} sw={3.5} /></g>
            {range(4).map((i) => <circle key={i} cx={960} cy={lerp(480, 640, clamp((u * 1.6 - i * 0.35) % 1.4))} r={14} fill="url(#dGold)" opacity={clamp((u * 1.6 - i * 0.35) % 1.4) < 1 ? 1 : 0} />)}
            <Person x={720} y={790} s={1.0} pose={{...POSE.stand, a1: 60, e1: 30}} rim={C.gold2} />
          </g>
        ) : (
          <g>
            <Person x={760} y={790} s={1.0} f={1} pose={{...POSE.stand, hd: -10}} rim={C.gold2} />
            <rect x={1000} y={200} width={20} height={680} fill="#0B0B0C" />
            <path d="M1020 200 L1600 200 L1600 880 L1020 880Z" fill="#0F1012" opacity={0.6} />
            <Person x={1250} y={720} s={1.7} f={-1} pose={{...POSE.stand, a1: 110, e1: 30}} rim={C.gold1} o={0.7} />
            <Person x={1480} y={720} s={1.7} f={-1} pose={{...POSE.stand, a1: -40, e1: 60}} rim={C.gold1} o={0.7} />
          </g>
        )}
      </g>
    );
  if (kind === 'office')
    return (
      <g>
        <Fill id="dDay" />
        <rect x={-400} y={-400} width={2800} height={1600} fill={C.char} opacity={0.85} />
        {range(6).map((i) => <rect key={i} x={i * 340 - 40} y={120} width={280} height={560} fill="#3E4757" opacity={0.35} />)}
        <rect x={-400} y={760} width={2800} height={500} fill="#141518" />
        <rect x={700} y={640} width={520} height={20} fill={C.sil} />
        <rect x={860} y={480} width={240} height={160} fill={C.sil} stroke={C.gold1} strokeWidth={2} />
        <Person x={760} y={660} s={1.6} pose={{...POSE.sit, a1: q.v === 'promo' && u > d * 0.4 ? 160 : 70, e1: 30}} rim={C.gold2} />
        {q.v === 'promo' && <g opacity={p(u, d * 0.3, d * 0.5)}><rect x={1180} y={300} width={460} height={140} rx={10} fill={C.card} /><T x={1410} y={360} s={30} f="serif" c={C.butter} a="middle">Pay rise approved</T><T x={1410} y={405} s={24} c={C.grey} a="middle">Effective next month</T></g>}
        {q.v === 'raise' && <Label x={1300} y={420} text="ASKING FOR THE PAY RISE" k={p(u, 0.3, 0.6)} c={C.butter} />}
      </g>
    );
  if (kind === 'flat') {
    const lvl = q.k ?? 0;
    const s = clamp(lvl * 0.5 + p(u, 0.1, d * 0.8) * 0.5);
    return (
      <g>
        <Bg c={lerpHex('#1D1D1F', '#2A2622', s)} />
        <rect x={200} y={140} width={lerp(300, 700, s)} height={lerp(380, 560, s)} fill="url(#dDusk)" />
        <rect x={200} y={140} width={lerp(300, 700, s)} height={lerp(380, 560, s)} fill="none" stroke="#0B0B0C" strokeWidth={14} />
        <rect x={-400} y={840} width={2800} height={400} fill={lerpHex('#141416', '#3A2E1C', s)} />
        <path d={`M1000 840 L1000 ${720 - 60 * s} Q1000 ${680 - 60 * s} 1040 ${680 - 60 * s} L${1500 + 200 * s} ${680 - 60 * s} Q${1540 + 200 * s} ${680 - 60 * s} ${1540 + 200 * s} ${720 - 60 * s} L${1540 + 200 * s} 840Z`} fill={s > 0.5 ? C.olive : C.card} />
        {s > 0.4 && <g opacity={p(s, 0.4, 0.7)}><line x1={1300} y1={0} x2={1300} y2={300} stroke={C.gold1} strokeWidth={3} /><circle cx={1300} cy={330} r={46} fill={G} /><Glow x={1300} y={360} r={260} o={0.6} /></g>}
        {s > 0.7 && <g opacity={p(s, 0.7, 0.9)}><rect x={1700} y={520} width={60} height={320} fill={C.sil} /><circle cx={1730} cy={480} r={80} fill={C.olive2} /></g>}
        <Label x={200} y={110} text={lvl ? 'THE UPGRADE' : 'A NICER FLAT'} c={C.gold2} />
        <T x={1500} y={980} s={34} f="serif" c={C.butter} a="middle" o={p(u, 0.4, 0.8)}>{lvl ? '+ £420 a month' : '+ £260 a month'}</T>
      </g>
    );
  }
  if (kind === 'study')
    return (
      <g>
        <Bg c="#17181A" />
        <Glow x={1220} y={420} r={420} o={0.9} />
        <path d="M1160 260 L1280 260 L1250 200 L1190 200Z" fill={C.gold2} />
        <line x1={1220} y1={260} x2={1180} y2={640} stroke="#0B0B0C" strokeWidth={8} />
        <rect x={600} y={640} width={800} height={22} fill="#0B0B0C" />
        <Person x={800} y={620} s={1.7} pose={{...POSE.sit, a1: 60, e1: 50, hd: 22}} rim={C.gold2} />
        <g transform={`translate(1000 600) rotate(${-8 + Math.sin(u * 4) * 2})`}><path d="M-80 -40 L0 -30 L80 -40 L80 30 L0 40 L-80 30Z" fill="#E9E2D0" /><line x1={0} y1={-30} x2={0} y2={40} stroke="#BDB3A0" strokeWidth={3} /></g>
        {range(4).map((r) => range(14).map((i) => <rect key={`${r}-${i}`} x={100 + i * 34 + hash(i + r) * 4} y={180 + r * 150} width={28} height={120 - hash(i * 2 + r) * 30} fill={[C.olive, C.card, C.gold0, '#3A2E1C'][(i + r) % 4]} />))}
        <T x={300} y={980} s={26} w={600} c={C.butter} ls={6} o={p(u, 0.3, 0.6)}>{q.t || ''}</T>
      </g>
    );
  if (kind === 'doorstep') {
    const n = Math.min(9, Math.floor(p(u, 0, d * 0.8, lin) * 9) + 1);
    return (
      <g>
        <Bg c="#1C1C1E" />
        <rect x={720} y={140} width={480} height={760} fill="#121214" stroke={C.card} strokeWidth={6} />
        <circle cx={1140} cy={540} r={12} fill={C.gold2} />
        <rect x={-400} y={900} width={2800} height={300} fill="#262628" />
        {range(n).map((i) => {
          const x = 560 + (i % 4) * 150 + (Math.floor(i / 4) % 2) * 70;
          const y = 900 - (Math.floor(i / 4) + 1) * 110;
          return <g key={i}><rect x={x} y={y} width={140} height={108} fill="#8A6B42" stroke="#5C4528" strokeWidth={3} /><rect x={x + 60} y={y} width={20} height={108} fill="#D9C9A0" opacity={0.6} /></g>;
        })}
        <T x={1500} y={500} s={46} f="serif" c={C.butter} o={p(u, 0.3, 0.6)}>{`${n} deliveries`}</T>
        <T x={1500} y={560} s={26} c={C.grey} o={p(u, 0.4, 0.7)}>this week</T>
      </g>
    );
  }
  // lab: the waiting experiment (child, table, treat)
  const v = q.v;
  const eaten = v === 'eat' && u > d * 0.5;
  return (
    <g>
      <Bg c="#1E1F21" />
      <rect x={-400} y={-400} width={2800} height={1600} fill="url(#dGlowCool)" opacity={0.4} />
      <rect x={-400} y={860} width={2800} height={300} fill="#141517" />
      <rect x={640} y={700} width={640} height={22} fill="#0B0B0C" />
      <rect x={680} y={722} width={16} height={140} fill="#0B0B0C" />
      <rect x={1224} y={722} width={16} height={140} fill="#0B0B0C" />
      <ellipse cx={1000} cy={694} rx={90} ry={14} fill="#E9E2D0" />
      {!eaten && <circle cx={v === 'offer' || v === 'choice' ? 980 : 1000} cy={672} r={24} fill="#F2EEE4" />}
      {(v === 'offer' || v === 'choice') && <circle cx={1030} cy={672} r={24} fill="#F2EEE4" opacity={v === 'choice' ? 0.35 + 0.35 * Math.sin(u * 4) : 0} />}
      <Person x={780} y={660} s={1.25} pose={{...POSE.sit, a1: v === 'eat' ? 80 : v === 'cover' ? 170 : v === 'sing' ? 140 + Math.sin(u * 8) * 20 : 30, e1: v === 'cover' ? 150 : 40, hd: v === 'away' ? -40 : v === 'eat' ? 20 : 0}} f={v === 'away' ? -1 : 1} rim={C.gold2} />
      {v === 'offer' && <Person x={1460} y={720} s={1.8} f={-1} pose={{...POSE.stand, a1: 70, e1: 10}} rim={C.gold1} />}
      {v === 'sing' && range(3).map((i) => <T key={i} x={860 + i * 50} y={420 - ((u + i * 0.3) % 1) * 100} s={40} c={C.gold2} o={1 - ((u + i * 0.3) % 1)}>♪</T>)}
      <T x={1700} y={200} s={24} w={700} c={C.grey} a="end" ls={5}>{v === 'offer' ? 'ONE TREAT NOW…' : v === 'choice' ? '…OR TWO IF YOU WAIT' : v === 'eat' ? 'STRAIGHT AWAY' : v === 'cover' ? 'COVERED THEIR EYES' : v === 'sing' ? 'SANG TO THEMSELVES' : 'TURNED AWAY'}</T>
    </g>
  );
};
const lerpHex = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, '0')).join('');

// ---------------------------------------------------------------- phone interfaces
export const phone: R = (u, d, q) => {
  const m = q.m;
  const tilt = q.tilt ?? -6;
  const screen = (() => {
    if (m === 'one') {
      const press = p(u, d * 0.45, d * 0.55, snap);
      return (
        <g>
          <rect x={-200} y={-300} width={400} height={300} rx={20} fill={C.card} />
          <g transform="translate(0 -150) scale(1.6)"><Icon n="bag" c={C.gold2} /></g>
          <T x={0} y={60} s={32} f="serif" c={C.text} a="middle">Wireless headphones</T>
          <T x={0} y={110} s={30} c={C.butter} a="middle">£129.00</T>
          <g transform={`translate(0 230) scale(${1 - 0.08 * Math.sin(press * Math.PI)})`}><rect x={-170} y={-45} width={340} height={90} rx={45} fill={press > 0.5 ? C.olive : G} /><T x={0} y={12} s={30} w={700} c={C.char} a="middle">{press > 0.5 ? '✓ ORDERED' : 'BUY NOW'}</T></g>
          <T x={0} y={330} s={20} c={C.grey} a="middle">Card saved · Address saved</T>
        </g>
      );
    }
    if (m === 'bnpl')
      return (
        <g>
          <T x={0} y={-260} s={30} f="serif" c={C.text} a="middle">Pay in 4</T>
          {range(4).map((i) => {
            const k = p(u, 0.2 + i * 0.15, 0.45 + i * 0.15, snap);
            return <g key={i} transform={`translate(${-150 + i * 100} -100) scale(${k})`}><circle r={40} fill={i === 0 ? G : C.card} /><T x={0} y={8} s={22} w={700} c={i === 0 ? C.char : C.text} a="middle">{`£${(32.25).toFixed(0)}`}</T></g>;
          })}
          <T x={0} y={40} s={24} c={C.grey} a="middle">Today, then every 2 weeks</T>
          <rect x={-170} y={140} width={340} height={90} rx={45} fill={G} />
          <T x={0} y={196} s={28} w={700} c={C.char} a="middle">PAY £32 TODAY</T>
        </g>
      );
    if (m === 'flash') {
      const s = Math.max(0, 59 - Math.floor(u * 9));
      return (
        <g>
          <rect x={-200} y={-320} width={400} height={120} rx={14} fill={C.red} />
          <T x={0} y={-245} s={40} w={800} c={C.text} a="middle">FLASH SALE</T>
          <T x={0} y={-60} s={110} f="serif" c={C.butter} a="middle">{`00:${String(s).padStart(2, '0')}`}</T>
          <T x={0} y={10} s={24} c={C.grey} a="middle">ENDS AT MIDNIGHT</T>
          <T x={0} y={140} s={60} f="serif" c={C.text} a="middle">−40%</T>
        </g>
      );
    }
    if (m === 'notif')
      return (
        <g>
          <T x={0} y={-250} s={90} f="serif" c={C.text} a="middle" w={400}>21:47</T>
          {range(5).map((i) => {
            const k = p(u, 0.1 + i * 0.12, 0.25 + i * 0.12, snap);
            return (
              <g key={i} transform={`translate(0 ${-140 + i * 110 + (1 - k) * -40})`} opacity={clamp(k)}>
                <rect x={-190} y={-40} width={380} height={90} rx={20} fill={C.card} />
                <circle cx={-140} cy={5} r={24} fill={G} />
                <T x={-100} y={-2} s={20} w={700} c={C.text}>{['Price drop on your wishlist', 'Only 2 left in stock', 'Your basket misses you', 'Weekend deal unlocked', 'Free delivery ends soon'][i]}</T>
                <rect x={-100} y={14} width={200} height={10} rx={5} fill={C.grey} opacity={0.4} />
              </g>
            );
          })}
        </g>
      );
    if (m === 'app') {
      const k = q.k;
      return (
        <g>
          <rect x={-200} y={-330} width={400} height={70} rx={10} fill={C.card} />
          <T x={-170} y={-285} s={22} c={C.grey}>{k === 0 ? 'Recommended for you' : k === 1 ? 'Saved card •••• 4421' : 'Deliver to: Home'}</T>
          {range(4).map((i) => <g key={i} transform={`translate(${-100 + (i % 2) * 200} ${-150 + Math.floor(i / 2) * 230})`} opacity={p(u, 0.1 + i * 0.1, 0.3 + i * 0.1)}><rect x={-85} y={-90} width={170} height={200} rx={14} fill={C.card} /><g transform="translate(0 -20) scale(0.9)"><Icon n={['bag', 'cup', 'laptop', 'phone'][(i + k) % 4]} c={C.gold2} /></g><T x={0} y={80} s={22} c={C.butter} a="middle">{['£24', '£9', '£349', '£59'][(i + k) % 4]}</T></g>)}
          {k === 1 && <rect x={-200} y={-330} width={400} height={70} rx={10} fill="none" stroke={C.gold2} strokeWidth={3} opacity={0.5 + 0.5 * Math.sin(u * 8)} />}
        </g>
      );
    }
    if (m === 'cancel')
      return (
        <g>
          <T x={-180} y={-260} s={30} f="serif" c={C.text}>Subscriptions</T>
          {['Streaming+', 'Cloud Pro', 'Fit app', 'News'].map((t, i) => {
            const off = i === 2 && u > d * 0.4;
            return (
              <g key={i} transform={`translate(0 ${-160 + i * 110})`} opacity={off ? 1 - p(u, d * 0.6, d * 0.9) : 1}>
                <rect x={-190} y={-40} width={380} height={86} rx={16} fill={C.card} />
                <T x={-160} y={10} s={24} c={C.text}>{t}</T>
                <T x={150} y={10} s={24} c={off ? C.red : C.grey} a="end">{off ? 'CANCELLED' : ['£12.99', '£4.99', '£14.99', '£7.99'][i]}</T>
              </g>
            );
          })}
          <T x={0} y={330} s={26} c={C.butter} a="middle" o={p(u, d * 0.6, d * 0.8)}>+£180 a year back</T>
        </g>
      );
    if (m === 'accounts')
      return (
        <g>
          <T x={-180} y={-260} s={30} f="serif" c={C.text}>Your accounts</T>
          {[['Current', '£1,240'], ['Savings', '£3,600'], ['Investments', '£5,180']].map(([a, b], i) => (
            <g key={i} transform={`translate(0 ${-150 + i * 130})`} opacity={p(u, 0.1 + i * 0.15, 0.35 + i * 0.15)}>
              <rect x={-190} y={-50} width={380} height={104} rx={16} fill={C.card} />
              <T x={-160} y={10} s={24} c={C.grey}>{a}</T>
              <T x={160} y={12} s={30} f="serif" c={C.butter} a="end">{b}</T>
            </g>
          ))}
          <T x={0} y={300} s={20} c={C.dim} a="middle">ILLUSTRATIVE FIGURES</T>
        </g>
      );
    // insurance comparison
    return (
      <g>
        <T x={-180} y={-260} s={30} f="serif" c={C.text}>Renewal quotes</T>
        {[['Auto-renew', '£612', false], ['Provider B', '£488', false], ['Provider C', '£451', true]].map(([a, b, hl], i) => (
          <g key={i} transform={`translate(0 ${-150 + i * 130})`} opacity={p(u, 0.1 + i * 0.18, 0.35 + i * 0.18)}>
            <rect x={-190} y={-50} width={380} height={104} rx={16} fill={hl ? C.olive : C.card} stroke={hl ? C.gold2 : 'none'} strokeWidth={2} />
            <T x={-160} y={10} s={24} c={C.grey}>{a as string}</T>
            <T x={160} y={12} s={30} f="serif" c={hl ? C.butter : C.text} a="end">{b as string}</T>
          </g>
        ))}
        <T x={0} y={300} s={20} c={C.dim} a="middle">ILLUSTRATIVE FIGURES</T>
      </g>
    );
  })();
  const L = q.side !== 'right';
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={L ? 640 : 1280} y={540} r={560} o={0.45} />
      <g transform={`translate(${L ? 640 : 1280} 560) rotate(${tilt + Math.sin(u * 1.2) * 1.5})`}>
        <rect x={-240} y={-430} width={480} height={860} rx={60} fill="#0D0D0E" stroke={C.line} strokeWidth={6} />
        <rect x={-220} y={-410} width={440} height={820} rx={46} fill="#151516" />
        {screen}
      </g>
      {q.t && (
        <g opacity={p(u, 0.2, 0.6)} transform={`translate(${(1 - p(u, 0.2, 0.6)) * 40} 0)`}>
          <Rule x={L ? 1080 : 200} y={420} w={160} />
          <T x={L ? 1080 : 200} y={530} s={Math.min(60, 760 / (String(q.t).length * 0.5))} f="serif" c={C.butter}>{q.t}</T>
          {q.s && <T x={L ? 1080 : 200} y={600} s={28} c={C.grey}>{q.s}</T>}
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- receipts & tallies
export const receipt: R = (u, d, q) => {
  const items: [string, number][] = q.items || [['Coffee', 3.4], ['Snack', 2.1], ['App upgrade', 4.99], ['Lunch deal', 5.5], ['Delivery fee', 2.99], ['Magazine', 4.5], ['Phone case', 12], ['Coffee', 3.4], ['Gadget offer', 19.99], ['Takeaway', 18.5]];
  const n = Math.min(items.length, Math.floor(p(u, 0.05, d * 0.8, lin) * items.length) + 1);
  const tot = items.slice(0, n).reduce((a, b) => a + b[1], 0);
  const L = q.side !== 'right';
  return (
    <g>
      <Bg c={C.char3} />
      <g transform={`translate(${L ? 620 : 1300} 0) rotate(${L ? -4 : 4})`}>
        <path d={`M-220 ${120} L220 120 L220 ${220 + n * 64} ${range(12).map((i) => `L${220 - (i + 0.5) * 36.6} ${232 + n * 64} L${220 - (i + 1) * 36.6} ${220 + n * 64}`).join(' ')}Z`} fill="#ECE7DA" />
        <T x={0} y={180} s={30} f="serif" c="#2A2722" a="middle">{q.h || 'LAST MONTH'}</T>
        {items.slice(0, n).map(([a, b], i) => (
          <g key={i}>
            <T x={-190} y={250 + i * 64} s={26} c="#2A2722">{a}</T>
            <T x={190} y={250 + i * 64} s={26} c="#2A2722" a="end">{`£${b.toFixed(2)}`}</T>
          </g>
        ))}
      </g>
      <g opacity={p(u, 0.3, 0.6)}>
        <T x={L ? 1100 : 220} y={480} s={28} w={600} c={C.grey} ls={6}>{q.l || 'SMALL, UNPLANNED'}</T>
        <T x={L ? 1100 : 220} y={620} s={150} f="serif" c="url(#dButter)">{`£${tot.toFixed(2)}`}</T>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- guide brain (gold constellation)
export const brain: R = (u, d, q) => {
  const v = q.v;
  const nodes = range(46).map((i) => {
    const a = hash(i) * Math.PI * 2;
    const r = Math.sqrt(hash(i + 7)) * 1;
    return [960 + Math.cos(a) * r * 330 * (Math.cos(a) > 0 ? 1 : 1), 500 + Math.sin(a) * r * 240];
  });
  const k = p(u, 0, d * 0.8, out);
  return (
    <g>
      <Bg c="#0B0B0C" />
      <Glow x={960} y={500} r={620} o={0.6} />
      <path d="M960 250 Q700 230 660 380 Q560 440 620 560 Q620 700 800 720 Q880 780 960 740 Q1040 780 1120 720 Q1300 700 1300 560 Q1360 440 1260 380 Q1220 230 960 250Z" fill="none" stroke={G} strokeWidth={4} opacity={0.9} />
      <path d="M960 250 L960 740" stroke={C.gold1} strokeWidth={2} opacity={0.5} />
      {nodes.map(([x, y], i) => {
        const j = (i * 7 + 3) % nodes.length;
        const [x2, y2] = nodes[j];
        const on = v === 'rewire' ? (i % 3 === 0 ? p(u, 0.2 + (i % 9) * 0.06, 0.5 + (i % 9) * 0.06) : 1 - p(u, 0.1, 0.6) * 0.8) : k;
        return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke={v === 'rewire' && i % 3 === 0 ? C.gold3 : C.gold1} strokeWidth={v === 'rewire' && i % 3 === 0 ? 3 : 1.5} opacity={on * 0.7} />;
      })}
      {nodes.map(([x, y], i) => <circle key={'n' + i} cx={x} cy={y} r={4 + 4 * Math.abs(Math.sin(u * 2 + i))} fill={C.gold3} opacity={k * (0.5 + 0.5 * Math.abs(Math.sin(u * 2 + i)))} />)}
      {v === 'roots' && range(8).map((i) => <path key={'r' + i} d={`M${880 + i * 22} 740 Q${860 + i * 30} ${860 + i * 10} ${700 + i * 70} ${1000 + (i % 2) * 40}`} stroke={C.gold1} strokeWidth={3} fill="none" strokeDasharray={600} strokeDashoffset={600 * (1 - k)} />)}
      <T x={960} y={960} s={30} w={600} c={C.butter} a="middle" ls={8} o={p(u, 0.3, 0.7)}>{q.t || (v === 'roots' ? 'BELIEFS FORMED IN CHILDHOOD' : v === 'rewire' ? 'A LEARNED BELIEF CAN BE REVISED' : v === 'wire' ? 'PATTERNS, NOT ACCIDENTS' : 'THE WAY WE THINK')}</T>
    </g>
  );
};

// ---------------------------------------------------------------- chess (guide motif)
export const chess: R = (u, d, q) => {
  const v = q.v || 0;
  const k = p(u, d * 0.3, d * 0.7, inOut);
  const piece = (x: number, y: number, s: number, gold: boolean, kind: number) => {
    const f = gold ? G : '#101012';
    const st = gold ? C.gold3 : '#3A3B3C';
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-50 0 L50 0 L40 -20 L-40 -20Z" fill={f} stroke={st} strokeWidth={2} />
        <path d={kind === 0 ? 'M-30 -20 Q-34 -110 0 -130 Q34 -110 30 -20Z' : kind === 1 ? 'M-30 -20 L-24 -120 L-36 -150 L-14 -138 L0 -160 L14 -138 L36 -150 L24 -120 L30 -20Z' : 'M-30 -20 L-30 -110 Q-30 -150 10 -150 Q40 -140 30 -100 L10 -90 L30 -20Z'} fill={f} stroke={st} strokeWidth={2} />
        {kind === 1 && <path d="M-8 -170 L8 -170 M0 -178 L0 -160" stroke={st} strokeWidth={4} />}
      </g>
    );
  };
  return (
    <g>
      <Bg c="#0B0B0C" />
      <g transform="translate(960 760) scale(1 0.42) rotate(45)">
        {range(64).map((i) => <rect key={i} x={(i % 8) * 110 - 440} y={Math.floor(i / 8) * 110 - 440} width={110} height={110} fill={(i + Math.floor(i / 8)) % 2 ? '#1E1F21' : C.olive3} />)}
      </g>
      <Glow x={1100} y={500} r={600} o={0.5} />
      {v === 0 && <g>{piece(700, 820, 1.4, false, 0)}{piece(860, 860, 1.6, false, 2)}{piece(lerp(1260, 1120, k), 800, 2.2, true, 1)}{piece(1400, 860, 1.4, true, 0)}</g>}
      {v === 1 && <g>{range(5).map((i) => piece(560 + i * 120, 880 - i * 10, 1.0, false, 0))}{piece(1360, lerp(900, 820, k), 2.4, true, 1)}<T x={1360} y={300} s={30} w={600} c={C.butter} a="middle" ls={6} o={k}>THINK MOVES AHEAD</T></g>}
      {v === 2 && <g>{piece(lerp(760, 960, k), 860, 2, true, 2)}{piece(1200, 800, 1.5, false, 1)}<T x={960} y={260} s={30} w={600} c={C.butter} a="middle" ls={6} o={k}>STRATEGY OVER EFFORT</T></g>}
    </g>
  );
};

// ---------------------------------------------------------------- time: calendars, dial, hourglass, clocks
export const time: R = (u, d, q) => {
  const k = q.kind;
  if (k === 'calendar') {
    const dec = q.m === 'decades';
    const n = dec ? 4 : 12;
    return (
      <g>
        <Bg c={C.char} />
        <T x={960} y={180} s={56} f="serif" c={C.butter} a="middle">{dec ? 'Thinking in decades' : 'Thinking in months'}</T>
        {range(n).map((i) => {
          const kk = p(u, 0.1 + i * (dec ? 0.25 : 0.07), 0.4 + i * (dec ? 0.25 : 0.07), snap);
          const w = dec ? 330 : 200;
          const x = dec ? 240 + i * 370 : 260 + (i % 6) * 240;
          const y = dec ? 380 : 300 + Math.floor(i / 6) * 300;
          return (
            <g key={i} opacity={clamp(kk)} transform={`translate(0 ${(1 - kk) * 40})`}>
              <rect x={x} y={y} width={w} height={dec ? 420 : 240} fill={C.card} />
              <rect x={x} y={y} width={w} height={46} fill={dec ? G : C.olive} />
              <T x={x + w / 2} y={y + 33} s={24} w={700} c={dec ? C.char : C.butter} a="middle" ls={3}>{dec ? ['2025', '2035', '2045', '2055'][i] : ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][i]}</T>
              {dec ? <T x={x + w / 2} y={y + 260} s={60} f="serif" c={C.text} a="middle">{['Start', '+10 yrs', '+20 yrs', '+30 yrs'][i]}</T> : <T x={x + w / 2} y={y + 160} s={30} c={C.grey} a="middle">{['Bills', 'Payday', 'Bills', 'Payday'][i % 4]}</T>}
            </g>
          );
        })}
      </g>
    );
  }
  if (k === 'dial') {
    const a = lerp(-60, 60, p(u, 0.2, d * 0.8, inOut));
    return (
      <g>
        <Bg c={C.char3} />
        <path d="M560 700 A400 400 0 0 1 1360 700" stroke={C.card} strokeWidth={60} fill="none" />
        <path d="M560 700 A400 400 0 0 1 1360 700" stroke={G} strokeWidth={8} fill="none" strokeDasharray={1257} strokeDashoffset={1257 * (1 - (a + 90) / 180)} />
        {['DAYS', 'MONTHS', 'YEARS', 'DECADES'].map((t, i) => {
          const an = (-90 + (i + 0.5) * 45 - 90) * (Math.PI / 180);
          return <T key={i} x={960 + Math.cos(an) * 500} y={700 + Math.sin(an) * 500} s={28} w={700} c={C.grey} a="middle" ls={4}>{t}</T>;
        })}
        <line x1={960} y1={700} x2={960 + Math.sin((a * Math.PI) / 180) * 360} y2={700 - Math.cos((a * Math.PI) / 180) * 360} stroke={C.gold3} strokeWidth={10} strokeLinecap="round" />
        <circle cx={960} cy={700} r={30} fill={G} />
        <T x={960} y={880} s={44} f="serif" c={C.butter} a="middle">Your time horizon</T>
      </g>
    );
  }
  if (k === 'hourglass') {
    const s = p(u, 0, d, lin);
    return (
      <g>
        <Bg c={C.char} />
        <Glow x={960} y={540} r={500} o={0.6} />
        <rect x={780} y={170} width={360} height={26} rx={10} fill={G} />
        <rect x={780} y={884} width={360} height={26} rx={10} fill={G} />
        <path d="M810 196 Q810 470 950 540 Q810 610 810 884 L1110 884 Q1110 610 970 540 Q1110 470 1110 196Z" fill="#E9E2D0" opacity={0.08} stroke={C.gold1} strokeWidth={4} />
        <path d={`M${830 + 60 * s} ${280 + 200 * s} Q960 ${300 + 200 * s} ${1090 - 60 * s} ${280 + 200 * s} Q1030 500 960 535 Q890 500 ${830 + 60 * s} ${280 + 200 * s}Z`} fill={C.gold2} />
        <path d={`M830 880 Q960 ${780 - 140 * s} 1090 880Z`} fill={C.gold2} />
        <line x1={960} y1={540} x2={960} y2={880} stroke={C.gold2} strokeWidth={3} strokeDasharray="4 8" strokeDashoffset={-u * 60} />
        <T x={1300} y={500} s={50} f="serif" c={C.butter} o={p(u, 0.3, 0.6)}>{q.t || 'Time'}</T>
        <T x={1300} y={560} s={26} c={C.grey} o={p(u, 0.4, 0.7)}>{q.s || 'the ingredient you never get back'}</T>
      </g>
    );
  }
  // tuesday: an ordinary calendar day
  return (
    <g>
      <Bg c={C.char} />
      {['MON', 'TUE', 'WED', 'THU', 'FRI'].map((t, i) => {
        const hl = i === 1;
        return (
          <g key={i} transform={`translate(${260 + i * 290} 300)`} opacity={hl ? 1 : 0.45}>
            <rect width={250} height={460} fill={hl ? C.olive : C.card2} stroke={hl ? C.gold2 : 'none'} strokeWidth={2} />
            <T x={125} y={70} s={34} w={700} c={hl ? C.butter : C.grey} a="middle" ls={4}>{t}</T>
            {range(5).map((j) => <rect key={j} x={30} y={120 + j * 62} width={190 - (j % 3) * 30} height={14} rx={7} fill={C.grey} opacity={0.3} />)}
          </g>
        );
      })}
      <T x={960} y={880} s={40} f="serif" c={C.butter} a="middle" o={p(u, 0.3, 0.7)}>An ordinary Tuesday</T>
    </g>
  );
};

// ---------------------------------------------------------------- flows: automation, Save More Tomorrow, habit → system, the machine
export const flow: R = (u, d, q) => {
  const k = q.kind;
  if (k === 'habit') {
    const st = ['DECISIONS', 'HABITS', 'SYSTEMS', 'RESULTS'];
    return (
      <g>
        <Bg c={C.char} />
        {st.map((t, i) => {
          const kk = p(u, 0.1 + i * 0.22, 0.4 + i * 0.22, snap);
          return (
            <g key={i} opacity={clamp(kk)} transform={`translate(${260 + i * 360} ${780 - i * 140 + (1 - kk) * 60})`}>
              <rect width={320} height={140 + i * 140} fill={i === 3 ? G : C.card} />
              <T x={160} y={80} s={30} w={700} c={i === 3 ? C.char : C.butter} a="middle" ls={4}>{t}</T>
            </g>
          );
        })}
      </g>
    );
  }
  if (k === 'machine') {
    const grow = q.grow ? p(u, 0, d, inOut) : 0;
    return (
      <g>
        <Bg c={C.char3} />
        <g transform={`translate(760 540) scale(${1 + grow * 0.25})`}>
          <rect x={-260} y={-200} width={520} height={400} rx={20} fill={C.card} stroke={C.gold1} strokeWidth={3} />
          {[[-120, -60, 70, 1], [40, 20, 90, -1], [150, -90, 50, 1]].map(([x, y, r, dir], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${u * 80 * dir})`}>
              {range(10).map((j) => <rect key={j} x={-r * 0.14} y={-r - 14} width={r * 0.28} height={28} fill={C.gold1} transform={`rotate(${j * 36})`} />)}
              <circle r={r} fill={C.gold1} /><circle r={r * 0.4} fill={C.card} />
            </g>
          ))}
        </g>
        {range(8).map((i) => {
          const t = (u * 0.9 + i / 8) % 1;
          return <circle key={i} cx={1060 + t * 700} cy={600 + Math.sin(t * 6) * 20} r={22} fill="url(#dGold)" opacity={1 - t * 0.4} />;
        })}
        <T x={1400} y={420} s={40} f="serif" c={C.butter} a="middle" o={p(u, 0.3, 0.6)}>{q.t || 'An asset at work'}</T>
      </g>
    );
  }
  if (k === 'smt') {
    const yrs = ['NOW', 'RAISE 1', 'RAISE 2', 'RAISE 3', 'RAISE 4'];
    return (
      <g>
        <Bg c={C.char} />
        <T x={220} y={180} s={52} f="serif" c={C.butter}>Save More Tomorrow</T>
        <T x={220} y={240} s={26} c={C.grey}>Thaler &amp; Benartzi · commit future pay rises to saving, in advance</T>
        {yrs.map((t, i) => {
          const kk = p(u, 0.2 + i * 0.15, 0.5 + i * 0.15, out);
          const h = (120 + i * 100) * kk;
          return (
            <g key={i}>
              <rect x={300 + i * 280} y={880 - h} width={180} height={h} fill={C.card} />
              <rect x={300 + i * 280} y={880 - h * (0.15 + i * 0.12)} width={180} height={h * (0.15 + i * 0.12)} fill={G} />
              <T x={390 + i * 280} y={930} s={22} w={700} c={C.grey} a="middle" ls={3}>{t}</T>
            </g>
          );
        })}
        <rect x={1360} y={300} width={24} height={24} fill={G} /><T x={1400} y={321} s={22} c={C.grey}>Share saved (illustrative)</T>
      </g>
    );
  }
  // payday automation split
  const pots: [string, string][] = q.pots || [['SAVE', 'piggy'], ['INVEST', 'chart'], ['BILLS', 'house'], ['LIFE', 'cup']];
  return (
    <g>
      <Bg c={C.char} />
      <g transform={`translate(260 540) scale(${p(u, 0, 0.3, snap)})`}>
        <rect x={-130} y={-90} width={260} height={180} rx={14} fill={C.olive} stroke={C.gold2} strokeWidth={3} />
        <T x={0} y={-10} s={30} w={700} c={C.butter} a="middle" ls={4}>PAYDAY</T>
        <T x={0} y={40} s={24} c={C.grey} a="middle">{q.first ? 'pay yourself first' : 'automatic split'}</T>
      </g>
      {pots.map(([t, ic], i) => {
        const y = 200 + i * 230;
        const kk = p(u, 0.2 + i * 0.12, 0.6 + i * 0.12, inOut);
        return (
          <g key={i}>
            <path d={`M390 540 C700 540 800 ${y + 70} 1200 ${y + 70}`} stroke={i === 0 && q.first ? G : C.card} strokeWidth={i === 0 ? 10 : 6} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - kk)} />
            <circle cx={390 + 810 * kk} cy={lerp(540, y + 70, kk)} r={10} fill={C.gold3} opacity={kk < 1 ? 1 : 0} />
            <g transform={`translate(1300 ${y + 70})`} opacity={kk}><circle r={70} fill={C.card} stroke={i === 0 ? C.gold2 : C.line} strokeWidth={3} /><g transform="scale(0.8)"><Icon n={ic} /></g></g>
            <T x={1410} y={y + 82} s={34} w={700} c={i === 0 ? C.butter : C.text} ls={4} o={kk}>{t}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- jars: give every pound a job
export const jars: R = (u, d, q) => (
  <g>
    <Bg c={C.char3} />
    <T x={960} y={170} s={52} f="serif" c={C.butter} a="middle">Give every pound a job</T>
    {['Emergency', 'Investing', 'Bills', 'Learning', 'Enjoyment'].map((t, i) => {
      const lvl = p(u, 0.1 + i * 0.1, 0.6 + i * 0.1, out) * [0.7, 0.85, 0.6, 0.4, 0.5][i];
      const x = 300 + i * 330;
      return (
        <g key={i}>
          <path d={`M${x - 100} 420 L${x + 100} 420 L${x + 110} 860 Q${x + 110} 890 ${x + 80} 890 L${x - 80} 890 Q${x - 110} 890 ${x - 110} 860Z`} fill="#E9E2D0" opacity={0.06} stroke={C.line} strokeWidth={4} />
          <rect x={x - 106} y={890 - 460 * lvl} width={212} height={460 * lvl} fill={i === 1 ? G : C.olive2} opacity={0.9} />
          <rect x={x - 90} y={392} width={180} height={28} rx={6} fill={C.card} />
          <T x={x} y={950} s={26} w={700} c={C.text} a="middle" ls={3}>{t.toUpperCase()}</T>
        </g>
      );
    })}
  </g>
);

// ---------------------------------------------------------------- treadmill / baseline (hedonic adaptation)
export const tread: R = (u, d, q) => {
  if (q.kind === 'baseline') {
    const k = p(u, 0.05, d * 0.9, inOut);
    return (
      <g>
        <Bg c={C.char} />
        {range(5).map((i) => {
          const y = 860 - i * 140;
          const on = k * 5 > i;
          return (
            <g key={i}>
              <rect x={260 + i * 290} y={y} width={290} height={1100 - y} fill={on ? C.card : C.char3} />
              <T x={405 + i * 290} y={y + 60} s={24} w={600} c={C.grey} a="middle" ls={3}>{['FLAT', 'CAR', 'PHONE', 'HOLIDAYS', 'MEALS OUT'][i]}</T>
            </g>
          );
        })}
        <line x1={200} y1={860 - k * 560} x2={1760} y2={860 - k * 560} stroke={C.butter} strokeWidth={4} strokeDasharray="18 12" />
        <Label x={1760} y={840 - k * 560} text="WHAT FEELS NORMAL" a="end" c={C.butter} />
      </g>
    );
  }
  return (
    <g>
      <Bg c={C.char3} />
      <rect x={460} y={760} width={1000} height={70} rx={24} fill={C.card} />
      {range(14).map((i) => <rect key={i} x={480 + ((i * 74 + u * 900) % 960)} y={772} width={36} height={12} fill={C.line} />)}
      <line x1={1400} y1={760} x2={1460} y2={360} stroke={C.card} strokeWidth={22} />
      <rect x={1360} y={300} width={220} height={90} rx={10} fill="#0B0B0C" stroke={C.gold1} strokeWidth={2} />
      <T x={1470} y={358} s={30} f="serif" c={C.butter} a="middle">{`£${(28 + u * 9).toFixed(0)}k`}</T>
      <Person x={900} y={620} s={1.6} pose={run(u * 12)} rim={C.gold2} />
      <T x={960} y={960} s={26} w={600} c={C.grey} a="middle" ls={6}>RUNNING FASTER · STANDING STILL</T>
    </g>
  );
};

// ---------------------------------------------------------------- tank with leaks
export const leak: R = (u, d, q) => {
  const lvl = lerp(0.85, 0.32, p(u, 0, d, lin));
  return (
    <g>
      <Bg c={C.char} />
      <rect x={660} y={200} width={600} height={640} rx={20} fill="#E9E2D0" opacity={0.05} stroke={C.line} strokeWidth={6} />
      <rect x={666} y={840 - 634 * lvl} width={588} height={634 * lvl} fill={C.olive2} opacity={0.85} />
      <path d={`M666 ${840 - 634 * lvl} ${range(12).map((i) => `Q${690 + i * 49} ${840 - 634 * lvl + Math.sin(u * 4 + i) * 6} ${715 + i * 49} ${840 - 634 * lvl}`).join(' ')}`} stroke={C.gold2} strokeWidth={3} fill="none" />
      {range(6).map((i) => {
        const x = 700 + i * 100;
        return range(3).map((j) => {
          const t = (u * 1.4 + j / 3 + i * 0.17) % 1;
          return <ellipse key={`${i}-${j}`} cx={x} cy={850 + t * 180} rx={6} ry={10} fill={C.gold2} opacity={1 - t} />;
        });
      })}
      {['Coffee', 'Subscriptions', 'Deliveries', 'Upgrades', 'Snacks', 'Fees'].map((t, i) => <T key={i} x={700 + i * 100} y={1060} s={18} w={600} c={C.grey} a="middle">{t}</T>)}
      <T x={1360} y={420} s={50} f="serif" c={C.butter} o={p(u, 0.3, 0.6)}>Small leaks,</T>
      <T x={1360} y={490} s={50} f="serif" c={C.butter} o={p(u, 0.5, 0.8)}>repeated daily</T>
    </g>
  );
};

// ---------------------------------------------------------------- the future self (mirror)
export const future: R = (u, d, q) => {
  const k = q.k;
  const conn = k === 0 ? 0.2 : k === 1 ? p(u, 0.1, d * 0.8) : 1;
  return (
    <g>
      <Bg c={C.char} />
      <rect x={1000} y={160} width={520} height={760} rx={260} fill="#14161A" stroke={G} strokeWidth={6} />
      <Glow x={1260} y={540} r={400} k="cool" o={0.4 + 0.4 * conn} />
      <Person x={620} y={760} s={2.2} pose={POSE.stand} rim={C.gold2} />
      <Person x={1260} y={760} s={2.1} f={-1} pose={{...POSE.stand, sp: 6, hd: 8}} fill="#20232A" rim="#8E98AA" o={0.3 + 0.7 * conn} />
      <T x={1260} y={1000} s={26} w={600} c={C.grey} a="middle" ls={6}>{k === 0 ? 'YOUR FUTURE SELF · A STRANGER?' : k === 1 ? 'STRONGER CONNECTION' : 'IT FEELS LIKE YOU'}</T>
      <T x={620} y={1000} s={26} w={600} c={C.butter} a="middle" ls={6}>TODAY</T>
      {k === 2 && <path d={`M760 520 Q960 ${440 - 20 * Math.sin(u * 3)} 1120 520`} stroke={G} strokeWidth={4} fill="none" strokeDasharray={500} strokeDashoffset={500 * (1 - p(u, 0.1, 0.8))} />}
    </g>
  );
};

// ---------------------------------------------------------------- assets: business, shares, property, IP
export const assets: R = (u, d, q) => {
  const k = q.k;
  const flowDots = (x0: number, y0: number, x1: number, y1: number) => range(6).map((i) => {
    const t = (u * 0.8 + i / 6) % 1;
    return <circle key={i} cx={lerp(x0, x1, t)} cy={lerp(y0, y1, t) - Math.sin(t * Math.PI) * 80} r={16} fill="url(#dGold)" opacity={1 - t * 0.5} />;
  });
  const title = {business: ['A business', 'that serves customers'], shares: ['Shares', 'part-ownership of companies'], property: ['Property', 'that generates rent'], ip: ['Intellectual property', 'sold again and again']}[k as 'business'];
  return (
    <g>
      <Bg c={C.char} />
      <g opacity={p(u, 0.1, 0.4)}>
        <Rule x={1180} y={340} w={160} />
        <T x={1180} y={440} s={62} f="serif" c={C.butter}>{title[0]}</T>
        <T x={1180} y={510} s={30} c={C.grey}>{title[1]}</T>
      </g>
      {k === 'business' && (
        <g>
          <rect x={300} y={420} width={520} height={420} fill={C.card} />
          <path d="M280 420 L840 420 L800 340 L320 340Z" fill={C.olive} />
          <rect x={360} y={500} width={180} height={180} fill={C.sun} opacity={0.4} />
          <rect x={600} y={540} width={140} height={300} fill="#141416" />
          <T x={560} y={395} s={30} w={700} c={C.butter} a="middle" ls={6}>OPEN</T>
          {range(5).map((i) => <Person key={i} x={((i * 260 + u * 160) % 1300) - 200} y={920} s={0.8} pose={walk(u * 8 + i)} />)}
          {flowDots(560, 420, 1100, 760)}
        </g>
      )}
      {k === 'shares' && (
        <g>
          {range(3).map((i) => (
            <g key={i} transform={`translate(${380 + i * 230} ${760 - i * 60})`}>
              <rect x={-90} y={-300 - i * 60} width={180} height={300 + i * 60} fill={C.card} />
              {range(6).map((j) => <rect key={j} x={-70 + (j % 2) * 80} y={-270 - i * 60 + Math.floor(j / 2) * 80} width={60} height={50} fill={C.gold1} opacity={0.25 + 0.2 * Math.sin(u * 3 + j)} />)}
              <rect x={-90} y={-300 - i * 60} width={180 * [0.2, 0.12, 0.3][i]} height={300 + i * 60} fill={G} opacity={0.7} />
            </g>
          ))}
          <T x={610} y={880} s={24} w={600} c={C.grey} a="middle" ls={4}>A SLICE OF EACH</T>
          {flowDots(610, 400, 1100, 760)}
        </g>
      )}
      {k === 'property' && (
        <g>
          <path d="M320 560 L560 360 L800 560Z" fill={C.olive} />
          <rect x={360} y={560} width={400} height={300} fill={C.card} />
          {range(4).map((i) => <rect key={i} x={400 + (i % 2) * 200} y={600 + Math.floor(i / 2) * 120} width={120} height={80} fill={C.sun} opacity={0.35 + 0.2 * Math.sin(u * 2 + i)} />)}
          <T x={560} y={930} s={24} w={600} c={C.grey} a="middle" ls={4}>RENT · MONTH AFTER MONTH</T>
          {flowDots(760, 620, 1100, 760)}
        </g>
      )}
      {k === 'ip' && (
        <g>
          {range(9).map((i) => {
            const kk = p(u, 0.1 + i * 0.08, 0.3 + i * 0.08, snap);
            return (
              <g key={i} transform={`translate(${380 + (i % 3) * 170} ${380 + Math.floor(i / 3) * 190}) scale(${kk})`}>
                <rect x={-60} y={-80} width={120} height={160} fill={i === 0 ? G : C.card} />
                <g transform="scale(0.7)"><Icon n={['book', 'laptop', 'doc'][i % 3]} c={i === 0 ? C.char : C.gold2} /></g>
              </g>
            );
          })}
          <T x={550} y={980} s={24} w={600} c={C.grey} a="middle" ls={4}>MADE ONCE · SOLD MANY TIMES</T>
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------- street of homes (comparison / modest wealth)
export const street: R = (u, d, q) => {
  const v = q.v;
  return (
    <g>
      <Fill id="dDusk" />
      <rect x={-400} y={820} width={2800} height={400} fill="#121315" />
      {range(6).map((i) => {
        const x = i * 330 - 60 - (u * 30) % 330;
        const up = v === 'homes' ? clamp(u * 1.5 - i * 0.2) : 0;
        const big = v === 'modest' && i === 2 ? false : up > 0.5;
        const h = big ? 360 : 280;
        return (
          <g key={i}>
            <path d={`M${x} ${820 - h} L${x + 140} ${820 - h - 110} L${x + 280} ${820 - h}Z`} fill={big ? C.olive : '#1E2026'} />
            <rect x={x} y={820 - h} width={280} height={h} fill={big ? C.card : '#1A1C21'} />
            {range(4).map((j) => <rect key={j} x={x + 30 + (j % 2) * 130} y={820 - h + 40 + Math.floor(j / 2) * 110} width={90} height={70} fill={C.sun} opacity={0.25 + (big ? 0.25 : 0)} />)}
            {v === 'homes' && big && <g transform={`translate(${x + 140} ${900}) scale(0.9)`}><Icon n="car" c={C.gold2} /></g>}
            {v === 'modest' && i === 2 && <g><Glow x={x + 140} y={600} r={260} o={0.8} /><T x={x + 140} y={420} s={24} w={700} c={C.butter} a="middle" ls={4}>QUIETLY WEALTHY</T></g>}
          </g>
        );
      })}
      {v === 'homes' && <T x={960} y={1010} s={26} w={600} c={C.grey} a="middle" ls={6}>KEEPING UP</T>}
    </g>
  );
};

// ---------------------------------------------------------------- title, finale, closing CTA
export const title: R = (u, d) => {
  const r = p(u, 0, 1.4, out);
  return (
    <g>
      <Fill id="dDawn" />
      <Sun x={960} y={760 - 160 * r} r={150} />
      <path d={`M${420 - u * 6} 1100 L960 ${660 + (1 - r) * 60} L${1500 + u * 6} 1100Z`} fill="#1E232D" />
      <path d={`M960 ${660 + (1 - r) * 60} L1030 790 L990 775 L960 840 L930 770 L890 790Z`} fill={C.snow} opacity={0.85} />
      <rect x={-400} y={-400} width={2800} height={1600} fill={C.char} opacity={0.35} />
      <g opacity={p(u, 0.15, 0.6)}>
        <T x={960} y={330} s={28} w={600} c={C.gold2} a="middle" ls={lerp(18, 10, r)}>A DOCUMENTARY</T>
      </g>
      <g opacity={p(u, 0.3, 0.9)} transform={`translate(0 ${(1 - p(u, 0.3, 0.9)) * 30})`}>
        <T x={960} y={470} s={104} f="serif" c="url(#dButter)" a="middle">The Psychology of Getting Rich</T>
      </g>
      <g opacity={p(u, 0.7, 1.2)}>
        <T x={960} y={560} s={40} c={C.text} a="middle" ls={4}>Why Most People Never Build Wealth</T>
      </g>
      <Rule x={760} y={610} w={400} k={p(u, 0.9, 1.6, inOut)} />
      {void d}
    </g>
  );
};
export const finale: R = (u, d) => {
  const k = p(u, 0, d, inOut);
  const pts = range(14).map((i) => [960 + Math.sin(i * 0.8) * (40 + i * 46), 300 + i * 60]);
  return (
    <g transform={`translate(960 540) scale(${lerp(1.12, 1, k)}) translate(-960 -540)`}>
      <Fill id="dDawn" />
      <Sun x={960} y={330 - 60 * k} r={130} />
      <Mountains u={u * 0.3} v={5} />
      <path d={'M' + pts.map((pt) => pt.join(' ')).join(' L')} stroke={C.olive} strokeWidth={40} fill="none" strokeLinejoin="round" />
      <path d={'M' + pts.map((pt) => pt.join(' ')).join(' L')} stroke={G} strokeWidth={12} fill="none" strokeLinejoin="round" />
      <Front x={pts[2][0]} y={pts[2][1] + 20} s={0.55} arms={8} rim={C.gold2} />
      <g opacity={p(u, 0.6, 1.4) * (1 - p(u, d - 1.4, d - 0.6))}>
        <T x={960} y={170} s={56} f="serif" c="url(#dButter)" a="middle">The next decision is already in front of you.</T>
      </g>
    </g>
  );
};
export const cta: R = (u, d) => {
  const k = p(u, 0.1, 0.9, out);
  return (
    <g>
      <Bg c={C.char} />
      <g transform={`translate(${(1 - k) * -60} 0)`} opacity={k}>
        <rect x={160} y={180} width={560} height={720} fill="#0E0F12" />
        <Sun x={560} y={330} r={80} />
        <path d="M200 900 L440 420 L680 900Z" fill="#2B3240" />
        <path d="M440 420 L490 520 L460 510 L440 560 L415 505 L390 520Z" fill={C.snow} />
        <path d="M160 900 L320 700 L420 820 L560 640 L720 900Z" fill="#121419" />
      </g>
      <g opacity={p(u, 0.4, 1.0)} transform={`translate(${(1 - p(u, 0.4, 1.0)) * 40} 0)`}>
        <T x={820} y={380} s={66} f="serif" c={C.butter}>Millionaire Mindset:</T>
        <T x={820} y={460} s={66} f="serif" c={C.butter}>Build the Foundation</T>
        <T x={820} y={540} s={66} f="serif" c={C.butter}>of Your Success</T>
        <Rule x={820} y={590} w={300} k={p(u, 0.8, 1.4, inOut)} />
        <T x={820} y={660} s={30} c={C.text}>Explore these principles further.</T>
        <rect x={820} y={720} width={520} height={84} fill={C.olive} />
        <T x={850} y={774} s={28} w={600} c={C.butter} ls={3}>LINK IN THE DESCRIPTION</T>
      </g>
      {void d}
    </g>
  );
};

export const R2: Record<string, R> = {city, land, two, room, phone, receipt, brain, chess, time, flow, jars, tread, leak, future, assets, street, title, finale, cta};
void Disc; void Check; void SERIF; void W; void H; void hash;
