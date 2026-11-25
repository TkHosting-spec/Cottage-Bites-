import React from 'react';
import {inOut, lerp, lin, out, p, snap, walk} from '../firsthour/lib';
import {Beams, C, Card, Clock, Cross, Desk, Front, Glow, Lamp, Laptop, Motes, Num, Person, Phone, Plant, POSE, Q, Scene, Tick, Tx, W, World, clamp, hash, range} from './kit';

// ============================================================ 19–30  THE COST
// decisionTree: one choice detonates into dozens
const decisionTree: Scene = (u, d) => {
  const k = p(u, 0, d * 0.9, lin);
  const segs: [number, number, number, number, number][] = [];
  const rec = (x: number, y: number, a: number, len: number, l: number) => {
    if (l > 5) return;
    const nx = x + Math.sin(a) * len;
    const ny = y - Math.cos(a) * len;
    segs.push([x, y, nx, ny, l]);
    rec(nx, ny, a - 0.45 - hash(l * 7 + x) * 0.2, len * 0.72, l + 1);
    rec(nx, ny, a + 0.45 + hash(l * 3 + y) * 0.2, len * 0.72, l + 1);
  };
  rec(540, 1560, 0, 360, 0);
  return (
    <g>
      <World w="night" id="dt" lx={540} ly={800} />
      {segs.map(([x, y, nx, ny, l], i) => {
        const g = clamp(k * 6.5 - l);
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={lerp(x, nx, g)} y2={lerp(y, ny, g)} stroke={l < 2 ? C.aqua : C.coral} strokeWidth={Math.max(2, 14 - l * 2.4)} strokeLinecap="round" opacity={0.9} />
            {g >= 1 && l === 5 && <circle cx={nx} cy={ny} r={7} fill={C.coral} />}
          </g>
        );
      })}
      <circle cx={540} cy={1560} r={24} fill={C.aqua} />
    </g>
  );
};

// hesitate: one foot raised at the step — frozen
const hesitate: Scene = (u) => {
  const fr = Math.floor(u * 12) % 2;
  return (
    <g>
      <World w="dusk" id="hs" lx={800} ly={600} />
      <path d="M640 1300 L1200 1300 L1200 2000 L640 2000Z" fill={C.mint2} />
      <path d="M-100 1460 L640 1460 L640 2000 L-100 2000Z" fill={C.teal3} />
      <rect x={640} y={1300} width={12} height={160} fill={C.paper} opacity={0.6} />
      {[0.25, 0.5].map((o, i) => <Person key={i} x={440 - (i + 1) * 18} y={1270} s={1.8} pose={{...POSE.stand, t1: 40, k1: 60, a1: -20, a2: 20, hd: 15}} fill={C.butter} o={o * 0.4} />)}
      <Person x={440 + fr * 3} y={1270} s={1.8} pose={{...POSE.stand, t1: 40, k1: 60, a1: -20, a2: 20, hd: 15}} fill={C.silD} rim={C.butter} />
      <rect x={0} y={0} width={W} height={1920} fill={C.paper} opacity={fr ? 0.03 : 0} />
    </g>
  );
};

// reconsider: a plan written, struck out, rewritten
const reconsider: Scene = (u) => {
  const cyc = (u * 2.2) % 1;
  const rows = 4;
  return (
    <g>
      <World w="cream" id="rc" lx={540} ly={800} />
      <g transform={`rotate(${-4 + Math.floor(u * 2.2) * 3} 540 960)`}>
        <rect x={180} y={420} width={720} height={1040} rx={10} fill="#FFFFFF" />
        {range(14).map((i) => <line key={i} x1={220} y1={560 + i * 62} x2={860} y2={560 + i * 62} stroke={C.mint2} strokeWidth={2} />)}
        <Tx x={240} y={520} s={40} w={700} c={C.navy} a="start">PLAN</Tx>
        {range(rows).map((i) => {
          const w = clamp(cyc * 5 - i);
          return <rect key={i} x={250} y={600 + i * 124} width={520 * w * (0.6 + hash(i + Math.floor(u * 2.2)) * 0.4)} height={22} rx={11} fill={C.navy} opacity={0.75} />;
        })}
        {range(rows).map((i) => {
          const s = clamp(cyc * 6 - 4.2 - i * 0.3);
          return <line key={i} x1={230} y1={612 + i * 124} x2={230 + 600 * s} y2={606 + i * 124} stroke={C.coral2} strokeWidth={10} strokeLinecap="round" />;
        })}
      </g>
    </g>
  );
};

// delay: days peel off the calendar
const delay: Scene = (u) => {
  const n = Math.floor(u * 6);
  const k = (u * 6) % 1;
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON'];
  return (
    <g>
      <World w="slate" id="dl" lx={540} ly={900} />
      <rect x={250} y={520} width={580} height={720} rx={30} fill={C.paper} />
      <rect x={250} y={520} width={580} height={150} rx={30} fill={C.coral2} />
      <Tx x={540} y={1060} s={210} w={800} c={C.navy}>{12 + n + 1}</Tx>
      <Tx x={540} y={620} s={50} w={700} c={C.paper}>{days[(n + 1) % 7]}</Tx>
      <g transform={`translate(${540 + k * 500} ${880 - k * 300 + k * k * 900}) rotate(${k * 70})`} opacity={1 - k}>
        <rect x={-290} y={-360} width={580} height={720} rx={30} fill={C.paper} />
        <rect x={-290} y={-360} width={580} height={150} rx={30} fill={C.coral2} />
        <Tx x={0} y={180} s={210} w={800} c={C.navy}>{12 + n}</Tx>
        <Tx x={0} y={-260} s={50} w={700} c={C.paper}>{days[n % 7]}</Tx>
      </g>
    </g>
  );
};

// unfinished: progress stuck at 12%
const unfinished: Scene = (u) => (
  <g>
    <World w="mint" id="uf" lx={540} ly={900} />
    <rect x={120} y={640} width={840} height={640} rx={30} fill={C.paper} />
    <rect x={120} y={640} width={840} height={80} rx={30} fill={C.navy} />
    {range(3).map((i) => <circle key={i} cx={170 + i * 40} cy={680} r={11} fill={[C.coral, C.butter, C.aqua3][i]} />)}
    <Tx x={180} y={850} s={40} w={700} c={C.navy} a="start">The important thing</Tx>
    <rect x={180} y={930} width={720} height={44} rx={22} fill={C.mist} />
    <rect x={180} y={930} width={86 + Math.sin(u * 5) * 4} height={44} rx={22} fill={C.coral} />
    <Tx x={900} y={1060} s={40} w={700} c={C.coral2} a="end">12%</Tx>
    <g transform={`translate(540 1170) rotate(${u * 360})`}>
      {range(8).map((i) => <rect key={i} x={-5} y={-40} width={10} height={20} rx={5} fill={C.slate} opacity={(i + 1) / 8} transform={`rotate(${i * 45})`} />)}
    </g>
  </g>
);

// sunArc: the light crosses the room; the desk doesn't change
const sunArc: Scene = (u, d) => {
  const k = p(u, 0, d, lin);
  const sx = lerp(-100, 1180, k);
  const sy = 420 - Math.sin(k * Math.PI) * 260;
  const sky = k < 0.5 ? C.butter : C.coral;
  return (
    <g>
      <World w={k < 0.6 ? 'sun' : 'dusk'} id="sa" lx={sx} ly={sy} />
      <circle cx={sx} cy={sy} r={70} fill={sky} />
      <Beams u={u} o={0.35 * (1 - k)} ang={-60 + k * 120} />
      <rect x={-100} y={1240} width={W + 200} height={800} fill={k < 0.6 ? C.butter2 : C.tealD} />
      <path d={`M${300 - (k - 0.5) * 900} 1240 L${780 - (k - 0.5) * 900} 1240 L${700 - (k - 0.5) * 1400} 1700 L${200 - (k - 0.5) * 1400} 1700Z`} fill="#000" opacity={0.12} />
      <Desk x={540} y={1000} w={520} />
      <Laptop x={540} y={1000} s={0.9} />
      <Clock x={540} y={720} r={90} h={9 + k * 8} m={k * 480} />
    </g>
  );
};

// trainMissed: the doors close as they arrive
const trainMissed: Scene = (u) => {
  const tx = p(u, 0.25, 1.0, inOut) * 1400;
  return (
    <g>
      <World w="night" id="tm" lx={540} ly={700} />
      <rect x={-100} y={300} width={W + 200} height={140} fill={C.deep2} />
      {range(6).map((i) => <rect key={i} x={i * 200} y={320} width={120} height={80} fill={C.butter} opacity={0.15} />)}
      <g transform={`translate(${tx} 0)`}>
        <rect x={-200} y={620} width={1500} height={560} rx={60} fill="#E7F2F0" />
        <rect x={-200} y={1080} width={1500} height={40} fill={C.coral2} />
        {range(6).map((i) => <rect key={i} x={-120 + i * 240} y={700} width={170} height={260} rx={20} fill={C.deep} />)}
        {range(6).map((i) => <rect key={i} x={-90 + i * 240} y={720} width={110} height={120} rx={10} fill={C.aqua} opacity={0.5} />)}
      </g>
      <rect x={-100} y={1180} width={W + 200} height={60} fill={C.butter} opacity={0.9} />
      <rect x={-100} y={1240} width={W + 200} height={700} fill={C.deep2} />
      <Person x={260 + u * 160} y={1300} s={1.6} pose={walk(u * 10)} fill={C.silD} rim={C.aqua} />
    </g>
  );
};

// maze: top-down, the route keeps changing
const maze: Scene = (u) => {
  const ph = Math.floor(u * 3);
  const dotX = 540 + Math.sin(u * 6) * 220;
  const dotY = 1120 + Math.cos(u * 4.5) * 120;
  return (
    <g>
      <World w="paper" id="mz" lx={540} ly={960} />
      {range(8).map((i) => range(8).map((j) => {
        const on = hash(i * 8 + j + ph * 31) > 0.5;
        return on && <rect key={`${i}${j}`} x={120 + i * 110} y={520 + j * 110} width={hash(i + j + ph) > 0.5 ? 110 : 14} height={hash(i * j + ph) > 0.5 ? 14 : 110} rx={7} fill={C.navy} opacity={0.85} />;
      }))}
      <rect x={110} y={510} width={890} height={890} fill="none" stroke={C.navy} strokeWidth={14} rx={10} />
      <circle cx={dotX} cy={dotY} r={26} fill={C.coral} />
      <circle cx={dotX} cy={dotY} r={46} fill={C.coral} opacity={0.25} />
      <circle cx={940} cy={570} r={30} fill={C.green} />
    </g>
  );
};

// gears: friction — the machine grinds
const gears: Scene = (u) => {
  const g = (cx: number, cy: number, r: number, n: number, a: number, c: string) => (
    <g transform={`translate(${cx} ${cy}) rotate(${a})`}>
      {range(n).map((i) => <rect key={i} x={-r * 0.12} y={-r - r * 0.18} width={r * 0.24} height={r * 0.36} rx={6} fill={c} transform={`rotate(${(i * 360) / n})`} />)}
      <circle r={r} fill={c} />
      <circle r={r * 0.35} fill={C.deep2} />
    </g>
  );
  const jam = Math.sin(u * 30) * 2;
  return (
    <g>
      <World w="slate" id="gr" lx={540} ly={960} />
      {g(400, 800, 220, 12, u * 40 + jam, C.teal)}
      {g(700, 1120, 170, 10, -u * 52 - jam, C.mint2)}
      {g(420, 1350, 130, 8, u * 68 + jam, C.slate)}
      {range(14).map((i) => {
        const q = (u * 2 + i / 14) % 1;
        return <circle key={i} cx={560 + q * 160 * Math.cos(i)} cy={960 - q * 220 * Math.sin(i * 1.7)} r={6} fill={i % 2 ? C.coral : C.butter} opacity={1 - q} />;
      })}
      <rect x={180} y={1600} width={720} height={30} rx={15} fill={C.navy2} />
      <rect x={180} y={1600} width={720 * clamp(0.3 + u * 0.6)} height={30} rx={15} fill={C.coral} />
      <Tx x={180} y={1580} s={26} w={700} c={C.mist} a="start" ls={4}>FRICTION</Tx>
    </g>
  );
};

// weight: small decisions stack up and slow the walk
const weight: Scene = (u) => {
  const n = Math.min(9, Math.floor(u * 10));
  return (
    <g>
      <World w="cream" id="wg" lx={540} ly={700} />
      <rect x={-100} y={1450} width={W + 200} height={600} fill="#EED9B4" />
      <Person x={420 + u * 80} y={1290} s={1.9} pose={{...walk(u * 4, 0.6), sp: 18 + n * 1.8, a1: 160, e1: 20, a2: 150, e2: 30}} fill={C.sil} />
      {range(n).map((i) => <rect key={i} x={380 + u * 80 + (hash(i) - 0.5) * 30 + i * 4} y={1060 - i * 56} width={110} height={52} rx={8} fill={[C.coral, C.butter, C.aqua3, C.rose, C.green][i % 5]} stroke={C.paper} strokeWidth={4} />)}
    </g>
  );
};

// prepVsProgress: preparation 90 · progress 10
const prepVsProgress: Scene = (u) => {
  const k = p(u, 0.05, 0.7, out);
  return (
    <g>
      <World w="mint" id="pp" lx={540} ly={700} />
      <line x1={140} y1={1400} x2={940} y2={1400} stroke={C.navy} strokeWidth={6} />
      <rect x={220} y={1400 - 780 * k} width={260} height={780 * k} rx={12} fill={C.navy} />
      <rect x={600} y={1400 - 90 * k} width={260} height={90 * k} rx={12} fill={C.coral} />
      <Tx x={350} y={1470} s={34} w={700} c={C.navy}>PREPARING</Tx>
      <Tx x={730} y={1470} s={34} w={700} c={C.coral2}>PROGRESS</Tx>
      <Tx x={350} y={1370 - 780 * k} s={54} w={800} c={C.paper}>{Math.round(90 * k)}</Tx>
      <Tx x={730} y={1380 - 90 * k - 20} s={54} w={800} c={C.coral2}>{Math.round(10 * k)}</Tx>
    </g>
  );
};

// buried: the one task that matters, under a pile of little ones
const buried: Scene = (u) => (
  <g>
    <World w="dusk" id="bu" lx={540} ly={1100} />
    <rect x={260} y={1040} width={560} height={240} rx={16} fill={C.mint} stroke={C.green} strokeWidth={8} />
    <Glow id="buG" x={540} y={1160} r={360} c={C.aqua} o={0.4 + 0.2 * Math.sin(u * 6)} />
    <Tx x={540} y={1178} s={42} w={800} c={C.navy}>THE REAL WORK</Tx>
    {range(16).map((i) => {
      const k = p(u, i * 0.04, i * 0.04 + 0.35, out);
      return <rect key={i} x={200 + hash(i) * 520} y={880 + hash(i + 4) * 480 - (1 - k) * 900} width={190} height={160} rx={8} fill={[C.butter, C.rose, '#FFE8A0', C.coral, '#C8F2EB'][i % 5]} transform={`rotate(${(hash(i + 9) - 0.5) * 40} ${290 + hash(i) * 520} ${960 + hash(i + 4) * 480})`} opacity={k} />;
    })}
  </g>
);

// deskPile: pull back — the whole desk drowned in sticky notes
const deskPile: Scene = (u) => (
  <g>
    <World w="sun" id="dp" lx={800} ly={300} />
    <Beams u={u} o={0.25} />
    <rect x={-100} y={1250} width={W + 200} height={700} fill={C.butter2} />
    <Desk x={540} y={1000} w={760} />
    <Laptop x={540} y={1000} s={1.1} />
    {range(40).map((i) => <rect key={i} x={170 + hash(i) * 680} y={620 + hash(i + 3) * 380} width={70} height={64} rx={4} fill={[C.butter, C.rose, '#FFE8A0', C.coral, '#C8F2EB'][i % 5]} transform={`rotate(${(hash(i + 9) - 0.5) * 50} ${205 + hash(i) * 680} ${650 + hash(i + 3) * 380})`} opacity={clamp(u * 3 - hash(i + 2))} />)}
    <Person x={150} y={1160} s={1.6} pose={{...POSE.stand, hd: 25, a1: 170, e1: 150}} fill={C.sil} />
  </g>
);

// ============================================================ 30–41  THE SOLUTION
// conveyor: decisions arriving faster than anyone can sort them
const conveyor: Scene = (u) => (
  <g>
    <World w="slate" id="cv" lx={540} ly={900} />
    <rect x={-100} y={1100} width={W + 200} height={80} fill={C.ink} />
    {range(30).map((i) => <rect key={i} x={((i * 60 - u * 500) % 1800 + 1800) % 1800 - 300} y={1110} width={30} height={60} fill={C.navy} />)}
    {range(9).map((i) => {
      const x = ((i * 170 - u * (500 + u * 300)) % 1500 + 1500) % 1500 - 200;
      return <Q key={i} x={x} y={1050} s={1.2} c={i % 3 ? C.coral : C.butter} />;
    })}
    <Person x={540} y={940} s={1.6} pose={{...POSE.stand, sp: 20, a1: 70 + Math.sin(u * 18) * 30, e1: 30, a2: 50 - Math.sin(u * 18) * 30, hd: 30}} fill={C.silD} rim={C.coral} />
  </g>
);

// loopRing: the guide's endless-loop ring — coral and aqua, turning
const loopRing: Scene = (u) => (
  <g>
    <World w="night" id="lr" lx={540} ly={960} />
    <g transform={`translate(540 960) rotate(${u * 50})`}>
      {range(24).map((i) => {
        const a = (i / 24) * Math.PI * 2;
        return <ellipse key={i} cx={Math.cos(a) * 320} cy={Math.sin(a) * 320} rx={64} ry={30} fill={i % 2 ? C.coral : C.aqua3} transform={`rotate(${(a * 180) / Math.PI + 60} ${Math.cos(a) * 320} ${Math.sin(a) * 320})`} />;
      })}
      {range(24).map((i) => {
        const a = ((i + 0.5) / 24) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * 320} cy={Math.sin(a) * 320} r={10} fill={C.paper} opacity={0.8} />;
      })}
    </g>
    <Tx x={540} y={985} s={64} w={800} c={C.paper}>ENDLESS</Tx>
  </g>
);

// wipeClean: the clutter swept away by one clean line
const wipeClean: Scene = (u) => {
  const k = p(u, 0.1, 0.8, inOut);
  const x = lerp(-100, 1200, k);
  return (
    <g>
      <World w="slate" id="wc" lx={540} ly={960} />
      {range(30).map((i) => <Q key={i} x={hash(i) * W} y={300 + hash(i + 5) * 1300} s={0.6 + hash(i + 2) * 0.8} c={i % 3 ? C.coral : C.butter} o={0.85} />)}
      <defs><clipPath id="wcC"><rect x={-200} y={-200} width={x + 200} height={2400} /></clipPath></defs>
      <g clipPath="url(#wcC)">
        <World w="paper" id="wc2" lx={540} ly={960} />
        <circle cx={540} cy={960} r={60} fill={C.green} />
      </g>
      <rect x={x - 8} y={-100} width={16} height={2200} fill={C.aqua3} />
      <Glow id="wcG" x={x} y={960} r={300} ry={1100} c={C.aqua} o={0.6} />
    </g>
  );
};

// eliminate: the repeat decisions struck out, one line left
const eliminate: Scene = (u) => {
  const rows = ['What to wear', 'What to eat', 'When to start', 'Which task first', 'Now or later'];
  return (
    <g>
      <World w="paper" id="el" lx={540} ly={700} />
      {rows.map((r, i) => {
        const s = p(u, 0.1 + i * 0.1, 0.3 + i * 0.1, inOut);
        const gone = p(u, 0.75, 0.95, inOut);
        return (
          <g key={i} opacity={1 - gone} transform={`translate(${-gone * 300 * (i % 2 ? -1 : 1)} 0)`}>
            <Tx x={160} y={560 + i * 170} s={50} w={600} c={C.navy} a="start">{r}</Tx>
            <line x1={150} y1={544 + i * 170} x2={150 + 780 * s} y2={544 + i * 170} stroke={C.coral2} strokeWidth={12} strokeLinecap="round" />
            <Cross x={950} y={540 + i * 170} s={0.8} k={s} />
          </g>
        );
      })}
    </g>
  );
};

// funnel: many lines in, one line out
const funnel: Scene = (u) => (
  <g>
    <World w="mint" id="fn" lx={540} ly={1100} />
    {range(12).map((i) => {
      const x0 = 90 + i * 82;
      const q = (u * 1.2 + i * 0.07) % 1;
      return (
        <g key={i}>
          <path d={`M${x0} 260 C${x0} 600 540 640 540 900`} stroke={i % 2 ? C.coral : C.slate} strokeWidth={6} fill="none" opacity={0.7} />
          <circle cx={lerp(x0, 540, q * q)} cy={260 + q * 640} r={11} fill={i % 2 ? C.coral : C.navy} />
        </g>
      );
    })}
    <path d="M200 860 L880 860 L600 1080 L480 1080Z" fill={C.navy} />
    <rect x={520} y={1080} width={40} height={700} fill={C.green} />
    <circle cx={540} cy={1080 + ((u * 900) % 700)} r={22} fill={C.paper} />
  </g>
);

// untangle: a knot pulled straight
const untangle: Scene = (u) => {
  const k = p(u, 0.1, 0.85, inOut);
  const pts = range(60).map((i) => {
    const t = i / 59;
    const x = 120 + t * 840;
    const y = 960;
    const kx = 540 + Math.sin(t * 19) * 260 * Math.sin(t * Math.PI);
    const ky = 960 + Math.cos(t * 23) * 260 * Math.sin(t * Math.PI);
    return [lerp(kx, x, k), lerp(ky, y, k)];
  });
  const d = 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
  return (
    <g>
      <World w="cream" id="ut" lx={540} ly={960} />
      <path d={d} stroke={k > 0.6 ? C.green : C.coral} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[0][0]} cy={pts[0][1]} r={22} fill={C.navy} />
      <circle cx={pts[59][0]} cy={pts[59][1]} r={22} fill={C.navy} />
    </g>
  );
};

// clearDesk: clutter slides off — the cover's calm desk remains
const clearDesk: Scene = (u) => (
  <g>
    <World w="sun" id="cd" lx={800} ly={300} />
    <Beams u={u} o={0.45} />
    <rect x={740} y={120} width={150} height={760} fill={C.butter} opacity={0.75} />
    <rect x={-100} y={1250} width={W + 200} height={700} fill={C.butter2} />
    <Desk x={480} y={980} w={620} />
    <Laptop x={480} y={980} s={1} screen="#BFE7E4" />
    <Lamp x={260} y={980} />
    <Plant x={930} y={1180} s={1} sway={Math.sin(u * 2) * 3} />
    {range(14).map((i) => {
      const k = p(u, 0.1 + hash(i) * 0.3, 0.6 + hash(i) * 0.3, inOut);
      const dir = i % 2 ? 1 : -1;
      return <rect key={i} x={260 + hash(i + 2) * 420 + dir * k * 900} y={900 + hash(i + 4) * 60 + k * k * 300} width={70} height={60} rx={4} fill={[C.butter, C.rose, '#FFE8A0', C.coral, '#C8F2EB'][i % 5]} transform={`rotate(${(hash(i + 9) - 0.5) * 40 + dir * k * 120} ${300 + hash(i + 2) * 420} 930)`} opacity={1 - k * 0.6} />;
    })}
    <Motes u={u} />
  </g>
);

// nightPlan: tomorrow decided tonight
const nightPlan: Scene = (u) => (
  <g>
    <World w="night" id="np" lx={300} ly={900} />
    <rect x={620} y={300} width={340} height={460} fill={C.deep2} stroke={C.tealD} strokeWidth={14} />
    <circle cx={840} cy={430} r={50} fill={C.cream} />
    <circle cx={862} cy={414} r={46} fill={C.deep2} />
    {range(12).map((i) => <circle key={i} cx={640 + hash(i) * 300} cy={330 + hash(i + 3) * 400} r={2.5} fill={C.paper} opacity={0.7} />)}
    <Lamp x={200} y={1100} on={1} />
    <Desk x={520} y={1100} w={760} top="#E6C49A" />
    <rect x={380} y={1060} width={260} height={40} rx={4} fill={C.paper} transform="rotate(-4 510 1080)" />
    <path d={`M420 1070 L${420 + clamp(u * 1.6) * 180} 1062`} stroke={C.navy} strokeWidth={5} />
    <Person x={760} y={1150} s={1.6} f={-1} pose={{...POSE.sit, a1: 80, e1: 40 + Math.sin(u * 12) * 6, hd: 30}} fill={C.silD} rim={C.butter} />
  </g>
);

// lockRule: a rule locked in advance
const lockRule: Scene = (u) => {
  const k = snap(clamp((u - 0.35) * 4));
  return (
    <g>
      <World w="mint" id="lk" lx={540} ly={800} />
      <Card x={110} y={1160} w={860} h={300} title="IF STUCK" sub="continue the last action" ts={56} />
      <g transform="translate(540 760)">
        <path d={`M-120 0 L-120 ${-120 - (1 - k) * 60} Q-120 -260 0 -260 Q120 -260 120 ${-120 - (1 - k) * 60} L120 ${-40 - (1 - k) * 60}`} stroke={C.navy} strokeWidth={44} fill="none" strokeLinecap="round" transform={`translate(0 ${-(1 - k) * 40})`} />
        <rect x={-200} y={-20} width={400} height={320} rx={40} fill={C.green} />
        <circle cx={0} cy={110} r={34} fill={C.mint} />
        <rect x={-12} y={120} width={24} height={80} rx={10} fill={C.mint} />
      </g>
    </g>
  );
};

// modes: one dial, preset modes (the guide's Default Modes: Build · Learn)
const modes: Scene = (u) => {
  const M = ['BUILD', 'LEARN'];
  const A = [-50, 50];
  const i0 = Math.floor(u * 2.6) % 2;
  const a = A[i0];
  return (
    <g>
      <World w="aqua" id="md" lx={540} ly={700} />
      <circle cx={540} cy={1000} r={340} fill={C.paper} />
      <circle cx={540} cy={1000} r={300} fill={C.mint} />
      {A.map((d, i) => (
        <g key={i} transform={`translate(540 1000) rotate(${d}) translate(0 -430) rotate(${-d})`}>
          <rect x={-120} y={-46} width={240} height={92} rx={46} fill={i === i0 ? C.green : C.paper} />
          <Tx x={0} y={14} s={34} w={700} c={i === i0 ? C.paper : C.navy}>{M[i]}</Tx>
        </g>
      ))}
      <g transform={`translate(540 1000) rotate(${a})`}>
        <rect x={-22} y={-270} width={44} height={270} rx={22} fill={C.navy} />
        <circle r={70} fill={C.navy} />
      </g>
      <circle cx={540} cy={1000} r={24} fill={C.aqua} />
    </g>
  );
};

// switchboard: toggles switching off, one stays on
const switchboard: Scene = (u) => (
  <g>
    <World w="slate" id="sb" lx={540} ly={960} />
    {range(4).map((r) => range(3).map((c) => {
      const i = r * 3 + c;
      const keep = i === 4;
      const off = keep ? 0 : p(u, 0.05 + hash(i) * 0.6, 0.15 + hash(i) * 0.6, snap);
      return (
        <g key={i} transform={`translate(${220 + c * 320} ${560 + r * 260})`}>
          <rect x={-110} y={-55} width={220} height={110} rx={55} fill={keep ? C.green : lerp(1, 0, off) > 0.5 ? C.coral : C.navy2} />
          <circle cx={lerp(55, -55, off)} cy={0} r={44} fill={C.paper} />
        </g>
      );
    }))}
  </g>
);

// timeBlock: one fixed block on the clock (05:30–06:30)
const timeBlock: Scene = (u) => {
  const k = p(u, 0.1, 0.7, inOut);
  const a0 = (5.5 / 12) * 360 - 90;
  const a1 = a0 + 30 * k;
  const R = 330;
  const arc = (a: number) => [540 + Math.cos((a * Math.PI) / 180) * R, 960 + Math.sin((a * Math.PI) / 180) * R];
  const [x0, y0] = arc(a0);
  const [x1, y1] = arc(a1);
  return (
    <g>
      <World w="sun" id="tb" lx={800} ly={300} />
      <Beams u={u} o={0.3} />
      <Clock x={540} y={960} r={380} h={5} m={30 + u * 30} face={C.paper} />
      <path d={`M540 960 L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}Z`} fill={C.green} opacity={0.55} />
      <rect x={260} y={1450} width={560} height={120} rx={60} fill={C.navy} />
      <Tx x={540} y={1530} s={50} w={700} c={C.paper}>05:30 – 06:30</Tx>
    </g>
  );
};

export const ZScenesB: Record<string, Scene> = {
  decisionTree, hesitate, reconsider, delay, unfinished, sunArc, trainMissed, maze, gears, weight, prepVsProgress, buried, deskPile,
  conveyor, loopRing, wipeClean, eliminate, funnel, untangle, clearDesk, nightPlan, lockRule, modes, switchboard, timeBlock,
};
void Front; void Num; void Phone; void Tick; void out;
