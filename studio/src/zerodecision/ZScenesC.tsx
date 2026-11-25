import React from 'react';
import {inOut, lerp, lin, out, p, run, snap, walk} from '../firsthour/lib';
import {Beams, C, Card, Clock, Desk, Front, Glow, Lamp, Laptop, Motes, Num, Person, Phone, Plant, POSE, Q, Scene, Shirt, Tick, Tx, W, World, clamp, hash, range} from './kit';

// ============================================================ 41–53  BUILD SIMPLE SYSTEMS
// clothesNight: tomorrow's outfit, folded on the chair under moonlight
const clothesNight: Scene = (u) => {
  const k = p(u, 0.05, 0.6, out);
  return (
    <g>
      <World w="night" id="cn" lx={760} ly={500} />
      <rect x={600} y={260} width={360} height={520} fill={C.deep2} stroke={C.tealD} strokeWidth={14} />
      <circle cx={800} cy={420} r={60} fill={C.cream} />
      <path d="M600 780 L960 780 L1200 1700 L300 1700Z" fill={C.aqua} opacity={0.08} />
      <rect x={-100} y={1380} width={W + 200} height={600} fill={C.deep2} />
      <path d="M300 900 L300 1380 M300 1160 L700 1160 L700 1380 M700 1160 L700 1000" stroke={C.wood} strokeWidth={22} strokeLinecap="round" fill="none" />
      <rect x={290} y={1130} width={430} height={36} rx={10} fill={C.wood} />
      <g transform={`translate(0 ${(1 - k) * -200})`} opacity={k}>
        <rect x={360} y={1078} width={280} height={52} rx={10} fill={C.green} />
        <rect x={370} y={1036} width={260} height={46} rx={10} fill={C.mint} />
        <rect x={390} y={998} width={220} height={40} rx={10} fill={C.navy} />
      </g>
      <path d="M380 1380 Q420 1340 470 1380Z M520 1380 Q560 1340 610 1380Z" fill={C.coral} />
    </g>
  );
};

// morningRing: the routine as a loop that runs itself
const morningRing: Scene = (u) => {
  const steps = ['WAKE', 'WATER', 'MOVE', 'PLAN', 'START'];
  const k = p(u, 0, 0.95, lin) * steps.length;
  return (
    <g>
      <World w="sun" id="mrg" lx={540} ly={960} />
      <Beams u={u} o={0.35} />
      <circle cx={540} cy={960} r={340} fill="none" stroke={C.paper} strokeWidth={18} opacity={0.6} />
      <circle cx={540} cy={960} r={340} fill="none" stroke={C.green} strokeWidth={18} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k / steps.length} transform="rotate(-90 540 960)" strokeLinecap="round" />
      {steps.map((s, i) => {
        const a = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
        const on = k > i;
        return (
          <g key={i} transform={`translate(${540 + Math.cos(a) * 340} ${960 + Math.sin(a) * 340})`}>
            <circle r={on ? 70 : 56} fill={on ? C.green : C.paper} />
            <Tx x={0} y={on ? 10 : 9} s={24} w={700} c={on ? C.paper : C.navy}>{s}</Tx>
          </g>
        );
      })}
      <Clock x={540} y={960} r={150} h={5} m={30 + k * 8} face={C.mint} />
    </g>
  );
};

// notebook: priorities written once — 1, 2, 3
const notebook: Scene = (u) => (
  <g>
    <World w="cream" id="nb" lx={540} ly={700} />
    <g transform="rotate(-6 540 960)">
      <rect x={160} y={360} width={760} height={1180} rx={20} fill="#FFFFFF" />
      <rect x={160} y={360} width={50} height={1180} rx={10} fill={C.green} />
      {range(16).map((i) => <line key={i} x1={240} y1={520 + i * 64} x2={880} y2={520 + i * 64} stroke={C.mint2} strokeWidth={2} />)}
      <Tx x={260} y={480} s={40} w={700} c={C.navy} a="start">TODAY</Tx>
      {range(3).map((i) => {
        const k = p(u, 0.12 + i * 0.22, 0.32 + i * 0.22, out);
        return (
          <g key={i}>
            <Num x={290} y={640 + i * 190} n={i + 1} r={38} />
            <rect x={360} y={622 + i * 190} width={(440 - i * 70) * k} height={30} rx={15} fill={C.navy} opacity={0.8} />
          </g>
        );
      })}
      <rect x={300} y={1260} width={360} height={20} rx={10} fill={C.mist} />
      <rect x={300} y={1320} width={280} height={20} rx={10} fill={C.mist} />
    </g>
    <path d={`M${560 + Math.sin(u * 14) * 30} ${700 + Math.min(2, Math.floor(u * 4.5)) * 190} l220 -260`} stroke={C.ink} strokeWidth={20} strokeLinecap="round" />
  </g>
);

// priorityStack: cards sort themselves into order
const priorityStack: Scene = (u) => {
  const k = p(u, 0.1, 0.7, inOut);
  return (
    <g>
      <World w="mint" id="ps" lx={540} ly={600} />
      {range(6).map((i) => {
        const top = i < 3;
        const x0 = 100 + hash(i) * 600;
        const y0 = 400 + hash(i + 5) * 1000;
        const x1 = top ? 160 : 160 + (i - 3) * 260;
        const y1 = top ? 520 + i * 250 : 1420;
        return (
          <g key={i} transform={`translate(${lerp(x0, x1, k)} ${lerp(y0, y1, k)}) rotate(${lerp((hash(i + 2) - 0.5) * 40, 0, k)})`} opacity={top ? 1 : 1 - 0.65 * k}>
            <rect width={top ? 760 : 240} height={top ? 200 : 120} rx={12} fill={C.paper} />
            <rect width={10} height={top ? 200 : 120} rx={4} fill={top ? C.green : C.mist} />
            {top && <Num x={80} y={100} n={i + 1} r={40} />}
            <rect x={top ? 150 : 30} y={top ? 80 : 50} width={top ? 420 : 150} height={top ? 36 : 20} rx={14} fill={top ? C.navy : C.mist} />
          </g>
        );
      })}
    </g>
  );
};

// weekPlan: the same block, same time, every day
const weekPlan: Scene = (u) => (
  <g>
    <World w="paper" id="wp" lx={540} ly={500} />
    <rect x={60} y={420} width={960} height={1100} rx={18} fill="#F6FAFB" />
    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((dd, i) => <Tx key={i} x={140 + i * 134} y={500} s={30} w={700} c={C.slate}>{dd}</Tx>)}
    {range(7).map((i) => <line key={i} x1={70} y1={540 + i * 150} x2={1010} y2={540 + i * 150} stroke={C.mint2} strokeWidth={3} />)}
    {range(7).map((i) => {
      const k = p(u, 0.05 + i * 0.08, 0.25 + i * 0.08, snap);
      return <rect key={i} x={84 + i * 134} y={560 + 150 * (1 - k) - 150} width={112} height={130 * k} rx={12} fill={C.green} transform={`translate(0 ${150})`} />;
    })}
    {range(5).map((i) => {
      const k = p(u, 0.4 + i * 0.07, 0.6 + i * 0.07, snap);
      return <rect key={i} x={84 + i * 134} y={1010} width={112} height={130 * k} rx={12} fill={C.aqua3} />;
    })}
  </g>
);

// mealPrep: containers filled, lids snapped
const mealPrep: Scene = (u) => (
  <g>
    <World w="cream" id="mp" lx={540} ly={800} />
    <rect x={-100} y={1100} width={W + 200} height={900} fill="#EAD3AA" />
    {range(6).map((i) => {
      const x = 140 + (i % 3) * 300;
      const y = 820 + Math.floor(i / 3) * 330;
      const f = p(u, 0.05 + i * 0.09, 0.25 + i * 0.09, out);
      const lid = p(u, 0.45 + i * 0.07, 0.6 + i * 0.07, snap);
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-120} y={-80} width={240} height={170} rx={24} fill="#FFFFFF" opacity={0.9} />
          {f > 0 && <>
            <rect x={-104} y={-60} width={110 * f} height={130} rx={14} fill={C.green} />
            <rect x={10} y={-60} width={94 * f} height={60} rx={14} fill={C.orange} />
            <rect x={10} y={8} width={94 * f} height={62} rx={14} fill="#F2E4C0" />
          </>}
          <rect x={-130} y={-104 - (1 - lid) * 160} width={260} height={30} rx={14} fill={C.teal} opacity={lid} />
        </g>
      );
    })}
  </g>
);

// workspacePrep: everything placed before the work begins
const workspacePrep: Scene = (u) => {
  const drop = (i: number) => snap(clamp((u - 0.05 - i * 0.12) * 4));
  return (
    <g>
      <World w="sun" id="wsp" lx={820} ly={300} />
      <Beams u={u} o={0.4} />
      <rect x={-100} y={1250} width={W + 200} height={700} fill={C.butter2} />
      <Desk x={540} y={1000} w={760} />
      <g transform={`translate(0 ${(1 - drop(0)) * -700})`}><Laptop x={520} y={1000} s={1.1} screen="#BFE7E4" /></g>
      <g transform={`translate(0 ${(1 - drop(1)) * -700})`}><rect x={700} y={970} width={130} height={30} rx={4} fill={C.green} /><rect x={710} y={950} width={110} height={22} rx={4} fill={C.paper} /></g>
      <g transform={`translate(0 ${(1 - drop(2)) * -700})`}><rect x={270} y={920} width={50} height={80} rx={10} fill="#BFF0EA" opacity={0.9} /></g>
      <g transform={`translate(0 ${(1 - drop(3)) * -700})`}><Lamp x={230} y={1000} /></g>
      <Plant x={950} y={1190} s={0.9} sway={Math.sin(u * 2) * 3} />
    </g>
  );
};

// systemCards: the guide's five protocols, assembled
const systemCards: Scene = (u) => {
  const names = ['Fixed Time Blocks', 'Default Modes', 'Decision Lock Rules', 'Minimum Output', 'No-Reset Recovery'];
  return (
    <g>
      <World w="paper" id="sc" lx={540} ly={960} />
      {names.map((n, i) => {
        const k = p(u, 0.04 + i * 0.1, 0.3 + i * 0.1, out);
        return (
          <g key={i} transform={`translate(${(1 - k) * (i % 2 ? 700 : -700)} 0)`} opacity={k}>
            <rect x={90} y={420 + i * 230} width={900} height={190} rx={10} fill={C.paper} stroke={C.mist} strokeWidth={3} />
            <rect x={90} y={420 + i * 230} width={900} height={10} rx={4} fill={C.green} />
            <Num x={170} y={525 + i * 230} n={i + 1} r={40} />
            <Tx x={250} y={540 + i * 230} s={40} w={700} c={C.navy} a="start">{n}</Tx>
          </g>
        );
      })}
    </g>
  );
};

// dominos: set up once, it runs
const dominos: Scene = (u) => {
  const n = 9;
  return (
    <g>
      <World w="dusk" id="dm" lx={540} ly={900} />
      <rect x={-100} y={1300} width={W + 200} height={700} fill="#0E3640" />
      {range(n).map((i) => {
        const t = clamp((u - 0.1) * 6 - i * 0.55);
        const a = 72 * snap(t);
        return <rect key={i} x={-24} y={-260} width={48} height={260} rx={8} fill={i === n - 1 ? C.butter : C.mint} transform={`translate(${140 + i * 100} 1300) rotate(${a})`} />;
      })}
      <Glow id="dmG" x={960} y={1200} r={260} c={C.butter} o={clamp((u - 0.75) * 4)} />
    </g>
  );
};

// weekTicks: the same three ticks, Monday to Friday
const weekTicks: Scene = (u) => (
  <g>
    <World w="aqua" id="wt" lx={540} ly={600} />
    <rect x={80} y={520} width={920} height={900} rx={24} fill={C.paper} />
    {['M', 'T', 'W', 'T', 'F'].map((dd, i) => <Tx key={i} x={330 + i * 150} y={620} s={34} w={700} c={C.slate}>{dd}</Tx>)}
    {range(3).map((r) => (
      <g key={r}>
        <rect x={120} y={700 + r * 220} width={130} height={26} rx={13} fill={C.navy} opacity={0.75} />
        {range(5).map((c) => <Tick key={c} x={330 + c * 150} y={720 + r * 220} s={1.1} k={clamp((u - 0.05) * 3.2 - c * 0.45 - r * 0.15)} />)}
      </g>
    ))}
  </g>
);

// doorReady: keys on the hook, bag and shoes by the door
const doorReady: Scene = (u) => {
  const k = p(u, 0.1, 0.5, snap);
  return (
    <g>
      <World w="mint" id="dr2" lx={540} ly={700} />
      <rect x={560} y={300} width={420} height={1180} rx={8} fill={C.teal} />
      <circle cx={620} cy={900} r={20} fill={C.butter} />
      <rect x={140} y={620} width={300} height={30} rx={10} fill={C.wood} />
      {range(3).map((i) => <rect key={i} x={180 + i * 100} y={650} width={12} height={40} rx={6} fill={C.wood2} />)}
      <g transform={`translate(196 ${690 - (1 - k) * 200}) rotate(${Math.sin(u * 8) * 8 * (1 - k * 0.6)})`}>
        <circle cx={0} cy={20} r={22} fill="none" stroke={C.navy} strokeWidth={8} />
        <rect x={-8} y={40} width={16} height={70} rx={6} fill={C.navy} />
      </g>
      <rect x={180} y={1180} width={260} height={300} rx={40} fill={C.green} />
      <rect x={250} y={1130} width={120} height={70} rx={30} fill="none" stroke={C.green} strokeWidth={14} />
      <path d="M140 1480 Q140 1430 220 1430 L300 1440 Q330 1480 300 1480Z M330 1480 Q330 1430 410 1430 L490 1440 Q520 1480 490 1480Z" fill={C.coral} />
    </g>
  );
};

// sunroomStart: the cover's room — sit, and begin immediately
const sunroomStart: Scene = (u) => {
  const sit = p(u, 0.05, 0.4, inOut);
  return (
    <g>
      <World w="sun" id="srs" lx={820} ly={260} />
      <Beams u={u} o={0.5} />
      <rect x={760} y={100} width={160} height={820} fill={C.butter} opacity={0.8} />
      <rect x={-100} y={1240} width={W + 200} height={700} fill={C.butter2} />
      <rect x={60} y={1260} width={820} height={60} rx={6} fill="#F6EEDC" />
      <Desk x={460} y={980} w={620} />
      <Laptop x={440} y={980} s={1.05} screen={sit > 0.9 ? C.mint : '#B9D7D6'} />
      <Lamp x={240} y={980} />
      <Plant x={960} y={1190} s={1} sway={Math.sin(u * 2) * 3} />
      <rect x={560} y={1060} width={150} height={20} rx={8} fill="#8FD3C9" />
      <Person x={640} y={lerp(1000, 1060, sit)} s={1.5} f={-1} pose={sit > 0.95 ? {...POSE.sit, a1: 75, e1: 35 + Math.sin(u * 16) * 5, hd: 8} : {...walk(u * 8, 1 - sit), sp: 10 * sit, t1: 86 * sit, k1: 86 * sit, t2: 80 * sit, k2: 82 * sit}} fill={C.sil} />
      <Motes u={u} />
    </g>
  );
};

// ============================================================ 53–63  FREE YOUR ENERGY
// counterDrop: decisions fall away, energy fills
const counterDrop: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.85, inOut);
  const n = Math.round(lerp(35, 3, k));
  return (
    <g>
      <World w="aqua" id="cdp" lx={540} ly={900} />
      <Tx x={540} y={560} s={36} w={700} c={C.teal3} ls={6}>DECISIONS TODAY</Tx>
      <Tx x={540} y={880} s={300} w={800} c={C.navy}>{n}</Tx>
      <rect x={180} y={1160} width={720} height={60} rx={30} fill={C.paper} />
      <rect x={180} y={1160} width={720 * lerp(0.22, 1, k)} height={60} rx={30} fill={C.green} />
      <Tx x={540} y={1300} s={36} w={700} c={C.teal3} ls={6}>ENERGY</Tx>
    </g>
  );
};

// batteryFull: the battery refills
const batteryFull: Scene = (u, d) => {
  const lvl = lerp(0.3, 1, p(u, 0, d * 0.9, inOut));
  return (
    <g>
      <World w="mint" id="bf" lx={540} ly={960} />
      <rect x={340} y={560} width={400} height={860} rx={50} fill="none" stroke={C.navy} strokeWidth={14} />
      <rect x={470} y={510} width={140} height={50} rx={14} fill={C.navy} />
      <rect x={372} y={592 + 796 * (1 - lvl)} width={336} height={796 * lvl} rx={30} fill={C.green} />
      <path d="M560 760 L470 1010 L545 1010 L515 1220 L620 930 L545 930Z" fill={C.paper} opacity={lvl > 0.6 ? 1 : 0.4} />
      <Tx x={540} y={1530} s={64} w={700} c={C.navy}>{`${Math.round(lvl * 100)}%`}</Tx>
    </g>
  );
};

// sprint: out of the blocks, tracking alongside
const sprint: Scene = (u) => (
  <g>
    <World w="sun" id="sp" lx={540} ly={300} />
    <rect x={-100} y={1150} width={W + 200} height={800} fill={C.coral2} />
    {range(4).map((i) => <rect key={i} x={-100} y={1190 + i * 170} width={W + 200} height={8} fill={C.paper} opacity={0.8} />)}
    {range(12).map((i) => <rect key={i} x={((i * 220 - u * 2200) % 2640 + 2640) % 2640 - 300} y={1190} width={8} height={520} fill={C.paper} opacity={0.4} />)}
    {range(6).map((i) => <rect key={i} x={((i * 300 - u * 900) % 1800 + 1800) % 1800 - 200} y={700 + hash(i) * 200} width={160} height={460} fill={C.teal3} opacity={0.4} />)}
    <Person x={520} y={1080} s={2} pose={run(u * 16)} fill={C.sil} />
  </g>
);

// typing: the work moving — words appearing, bar racing
const typing: Scene = (u) => (
  <g>
    <World w="paper" id="ty" lx={540} ly={700} />
    <rect x={120} y={420} width={840} height={760} rx={24} fill="#F6FAFB" stroke={C.mist} strokeWidth={4} />
    {range(9).map((i) => <rect key={i} x={180} y={500 + i * 70} width={clamp(u * 5 - i * 0.45) * (560 + hash(i) * 160)} height={22} rx={11} fill={i % 4 === 0 ? C.navy : C.slate} opacity={0.8} />)}
    <rect x={180} y={1120} width={720} height={20} rx={10} fill={C.mist} />
    <rect x={180} y={1120} width={720 * clamp(u * 1.3)} height={20} rx={10} fill={C.green} />
    <rect x={120} y={1250} width={840} height={20} rx={6} fill={C.wood} />
    <Person x={860} y={1380} s={1.9} f={-1} pose={{...POSE.sit, a1: 80, e1: 30 + Math.sin(u * 30) * 8, hd: 4}} fill={C.sil} />
  </g>
);

// study: pages turning, notes filling
const study: Scene = (u) => {
  const pg = (u * 3) % 1;
  return (
    <g>
      <World w="dusk" id="st" lx={300} ly={800} />
      <Front x={540} y={1210} s={2.3} fill={C.silD} rim={C.butter} arms={30} />
      <Lamp x={160} y={1150} on={1} />
      <Desk x={540} y={1150} w={820} top="#E7C9A0" />
      <path d="M340 1150 L540 1120 L740 1150 L740 980 L540 950 L340 980Z" fill={C.paper} />
      <path d={`M540 950 L540 1120 L${540 + 200 * Math.cos(pg * Math.PI)} ${1150 - 30 * Math.sin(pg * Math.PI) - 20} L${540 + 200 * Math.cos(pg * Math.PI)} ${980 - 60 * Math.sin(pg * Math.PI)}Z`} fill={C.mint} />
      {range(4).map((i) => <Tick key={i} x={830} y={980 + i * 60} s={0.6} k={clamp(u * 3 - i * 0.6)} c={C.aqua} w={10} />)}
    </g>
  );
};

// lift: the gym — a clean rep
const lift: Scene = (u) => {
  const r = 0.5 - 0.5 * Math.cos(u * 6);
  return (
    <g>
      <World w="slate" id="lf" lx={540} ly={600} />
      <rect x={-100} y={1420} width={W + 200} height={600} fill="#141B38" />
      <rect x={140} y={1420} width={800} height={20} fill={C.teal3} />
      <g transform={`translate(0 ${-r * 360})`}>
        <rect x={180} y={1040} width={720} height={22} rx={10} fill={C.mist} />
        {[-1, 1].map((s) => <g key={s}><rect x={540 + s * 330 - 30} y={960} width={60} height={180} rx={10} fill={C.coral} /><rect x={540 + s * 280 - 20} y={990} width={40} height={120} rx={8} fill={C.aqua3} /></g>)}
      </g>
      <Front x={540} y={1420} s={2.2} fill={C.silD} rim={C.aqua} arms={lerp(20, 165, r)} legs={20} />
    </g>
  );
};

// easel: creating — strokes building a canvas
const easel: Scene = (u) => (
  <g>
    <World w="cream" id="ez" lx={540} ly={700} />
    <path d="M360 1600 L520 500 M720 1600 L560 500 M540 520 L540 1600" stroke={C.wood2} strokeWidth={18} strokeLinecap="round" />
    <rect x={260} y={560} width={560} height={700} rx={6} fill="#FFFFFF" />
    {range(7).map((i) => <path key={i} d={`M${300 + hash(i) * 120} ${640 + i * 85} Q${540} ${600 + i * 85 + hash(i + 1) * 80} ${780 - hash(i + 2) * 100} ${660 + i * 85}`} stroke={[C.teal, C.coral, C.butter, C.aqua3, C.green, C.navy, C.rose][i]} strokeWidth={46} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(u * 4 - i * 0.45)} />)}
    <Person x={880} y={1300} s={1.8} f={-1} pose={{...POSE.stand, a1: 90 + Math.sin(u * 10) * 25, e1: 20, hd: -8}} fill={C.sil} />
  </g>
);

// cyclist: tracking along a coastal road
const cyclist: Scene = (u) => {
  const wheel = (cx: number, cy: number) => (
    <g transform={`translate(${cx} ${cy}) rotate(${u * 900})`}>
      <circle r={90} fill="none" stroke={C.silD} strokeWidth={12} />
      {range(6).map((i) => <line key={i} x1={0} y1={0} x2={0} y2={-86} stroke={C.silD} strokeWidth={3} transform={`rotate(${i * 60})`} />)}
    </g>
  );
  return (
    <g>
      <World w="aqua" id="cy" lx={800} ly={300} />
      <circle cx={820} cy={400} r={90} fill={C.butter} />
      {range(5).map((i) => <path key={i} d={`M${((i * 500 - u * 300) % 2500 + 2500) % 2500 - 600} 1000 l300 -260 l300 260Z`} fill={C.teal} opacity={0.6} />)}
      <rect x={-100} y={1000} width={W + 200} height={300} fill={C.aqua3} />
      {range(8).map((i) => <rect key={i} x={((i * 160 - u * 600) % 1280 + 1280) % 1280 - 100} y={1100 + (i % 2) * 60} width={90} height={8} rx={4} fill={C.paper} opacity={0.7} />)}
      <rect x={-100} y={1300} width={W + 200} height={700} fill={C.navy2} />
      {range(10).map((i) => <rect key={i} x={((i * 200 - u * 1600) % 2000 + 2000) % 2000 - 100} y={1480} width={110} height={14} fill={C.butter} />)}
      {wheel(360, 1210)}
      {wheel(720, 1210)}
      <path d="M360 1210 L500 1050 L700 1050 L720 1210 M500 1050 L560 1210 L700 1050 M480 1020 L540 1020 M690 1000 L720 1050" stroke={C.silD} strokeWidth={14} fill="none" strokeLinecap="round" />
      <Person x={520} y={1010} s={1.5} pose={{sp: 40, t1: 40 + Math.sin(u * 14) * 30, k1: 70 + Math.cos(u * 14) * 30, t2: 40 - Math.sin(u * 14) * 30, k2: 70 - Math.cos(u * 14) * 30, a1: 70, e1: 10, a2: 70, e2: 10, hd: -20}} fill={C.silD} />
    </g>
  );
};

// growth: the guide's aqua chart — up and to the right
const growth: Scene = (u) => {
  const k = p(u, 0, 0.9, lin);
  const pts = range(30).map((i) => [140 + i * 28, 1460 - Math.pow(i / 29, 2.2) * 900 - Math.sin(i) * 12]);
  const n = Math.max(2, Math.floor(k * 30));
  return (
    <g>
      <World w="aqua" id="gw" lx={800} ly={500} />
      {range(10).map((i) => <rect key={i} x={160 + i * 84} y={1460 - Math.pow((i + 1) / 10, 2) * 800 * clamp(k * 1.6 - i * 0.08)} width={50} height={Math.pow((i + 1) / 10, 2) * 800 * clamp(k * 1.6 - i * 0.08)} rx={6} fill={C.paper} opacity={0.55} />)}
      <path d={'M' + pts.slice(0, n).map(([x, y]) => `${x} ${y}`).join(' L')} stroke={C.teal3} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={pts[n - 1][0]} cy={pts[n - 1][1]} r={24} fill={C.green} />
      <line x1={120} y1={1470} x2={960} y2={1470} stroke={C.teal3} strokeWidth={6} />
    </g>
  );
};

// stairs: climbing briskly, camera rising with them
const stairs: Scene = (u) => {
  const st = u * 3.4;
  return (
    <g>
      <World w="sun" id="sr" lx={800} ly={300} />
      <Beams u={u} o={0.35} />
      <g transform={`translate(${-st * 130} ${st * 110})`}>
        {range(16).map((i) => <rect key={i} x={i * 130} y={1500 - i * 110} width={2200} height={110} fill={i % 2 ? C.paper : '#F2FAF8'} />)}
        <Person x={250 + st * 130} y={1310 - st * 110} s={1.4} pose={run(u * 12)} fill={C.sil} />
      </g>
    </g>
  );
};

// cascade: tasks ticked one after another
const cascade: Scene = (u) => (
  <g>
    <World w="paper" id="cc" lx={540} ly={700} />
    {range(7).map((i) => {
      const k = clamp(u * 4.5 - i * 0.5);
      return (
        <g key={i} transform={`translate(${(1 - out(clamp(u * 6 - i * 0.4))) * 400} 0)`}>
          <rect x={120} y={420 + i * 170} width={840} height={130} rx={14} fill={k >= 1 ? C.mint : C.paper} stroke={C.mist} strokeWidth={3} />
          <circle cx={200} cy={485 + i * 170} r={34} fill={k >= 1 ? C.green : C.paper} stroke={C.green} strokeWidth={5} />
          <Tick x={200} y={485 + i * 170} s={0.7} k={k} c={C.paper} />
          <rect x={270} y={470 + i * 170} width={400 + hash(i) * 200} height={28} rx={14} fill={C.navy} opacity={k >= 1 ? 0.35 : 0.75} />
        </g>
      );
    })}
  </g>
);

// splitAct: the opening split, resolved — both halves now move
const splitAct: Scene = (u) => (
  <g>
    <defs>
      <clipPath id="saT"><rect x={0} y={0} width={W} height={958} /></clipPath>
      <clipPath id="saB"><rect x={0} y={962} width={W} height={958} /></clipPath>
    </defs>
    <g clipPath="url(#saT)">
      <World w="sun" id="sat" lx={900} ly={300} />
      <Beams u={u} o={0.3} />
      <rect x={0} y={810} width={W} height={150} fill={C.butter2} />
      <Person x={300 + u * 300} y={690} s={1.25} pose={walk(u * 7)} fill={C.sil} />
    </g>
    <g clipPath="url(#saB)">
      <World w="aqua" id="sab" lx={540} ly={1300} />
      <rect x={0} y={1770} width={W} height={150} fill={C.aqua3} />
      <Person x={260 + u * 420} y={1650} s={1.25} pose={run(u * 12)} fill={C.sil} />
    </g>
    <rect x={0} y={956} width={W} height={8} fill={C.paper} />
  </g>
);

// ============================================================ 63–70  THE FINAL MESSAGE
// negotiate: the little questions popped, one by one
const negotiate: Scene = (u) => (
  <g>
    <World w="slate" id="ng" lx={540} ly={900} />
    {range(12).map((i) => {
      const a = (i / 12) * Math.PI * 2;
      const pop = clamp((u - 0.05 - i * 0.055) * 10);
      return pop < 1 ? <Q key={i} x={540 + Math.cos(a + u) * 380} y={940 + Math.sin(a + u) * 480} s={1.1 * (1 + pop * 0.5)} c={i % 2 ? C.coral : C.butter} o={1 - pop} /> : <circle key={i} cx={540 + Math.cos(a + u) * 380} cy={940 + Math.sin(a + u) * 480} r={8} fill={C.aqua} opacity={0.6} />;
    })}
    <Front x={540} y={1300} s={2.1} fill={C.silD} rim={C.aqua} arms={10} />
  </g>
);

// scale: the endless weighing, stopped dead
const scale: Scene = (u) => {
  const lock = p(u, 0.45, 0.6, snap);
  const a = Math.sin(u * 10) * 18 * (1 - lock);
  return (
    <g>
      <World w="dusk" id="scl" lx={540} ly={900} />
      <rect x={520} y={700} width={40} height={800} rx={10} fill={C.mint} />
      <path d="M380 1500 L700 1500 L640 1440 L440 1440Z" fill={C.mint} />
      <g transform={`translate(540 720) rotate(${a})`}>
        <rect x={-380} y={-14} width={760} height={28} rx={14} fill={C.mint} />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 360} 0) rotate(${-a})`}>
            <line x1={-90} y1={200} x2={0} y2={0} stroke={C.mint} strokeWidth={5} />
            <line x1={90} y1={200} x2={0} y2={0} stroke={C.mint} strokeWidth={5} />
            <path d="M-120 200 L120 200 Q100 260 0 260 Q-100 260 -120 200Z" fill={C.mint2} />
            <Q x={0} y={170} s={0.8} c={s < 0 ? C.coral : C.butter} />
          </g>
        ))}
      </g>
      <circle cx={540} cy={720} r={36} fill={lock > 0.5 ? C.green : C.coral} />
    </g>
  );
};

// simplify: the tangle collapses into one clean form
const simplify: Scene = (u) => {
  const k = p(u, 0.05, 0.75, inOut);
  return (
    <g>
      <World w="mint" id="sim" lx={540} ly={960} />
      {range(18).map((i) => {
        const r = lerp(120 + hash(i) * 340, 220, k);
        const cx = lerp(540 + (hash(i + 3) - 0.5) * 500, 540, k);
        const cy = lerp(960 + (hash(i + 6) - 0.5) * 700, 960, k);
        return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={k > 0.9 ? C.green : i % 2 ? C.coral : C.navy} strokeWidth={lerp(6, 22, k)} opacity={lerp(0.6, 1 / 18 + 0.06, k)} />;
      })}
      <circle cx={540} cy={960} r={220} fill="none" stroke={C.green} strokeWidth={24} opacity={k} />
      <circle cx={540} cy={960} r={40} fill={C.navy} opacity={k} />
    </g>
  );
};

// walkForward: decisive steps down a clean path into the light
const walkForward: Scene = (u) => (
  <g>
    <World w="sun" id="wf" lx={540} ly={560} />
    <Beams u={u} o={0.4} ang={-10} />
    <circle cx={540} cy={620} r={150} fill="#FFF3CC" />
    <Glow id="wfG" x={540} y={640} r={600} c="#FFF6D8" o={0.8} />
    <path d="M-100 900 Q540 860 1180 900 L1180 2000 L-100 2000Z" fill={C.mint2} />
    <path d="M500 900 L580 900 L900 2000 L180 2000Z" fill={C.paper} />
    {range(10).map((i) => {
      const q = ((u * 0.9 + i / 10) % 1);
      const y = 920 + q * q * 1100;
      return <rect key={i} x={540 - 6 - q * 26} y={y} width={12 + q * 52} height={20 + q * 50} fill={C.green} opacity={0.6} />;
    })}
    <Front x={540} y={1500 - u * 120} s={2.4 - u * 0.5} fill={C.sil} arms={10 + Math.sin(u * 10) * 6} legs={7 + Math.sin(u * 10) * 6} />
  </g>
);

// finale: SIMPLIFY. THEN EXECUTE.
const finale: Scene = (u, d) => {
  const a = p(u, 0.15, 0.6, out);
  const b = p(u, 0.75, 1.25, out);
  const line = p(u, 1.1, 1.8, inOut);
  return (
    <g>
      <World w="sun" id="fin" lx={760} ly={260} />
      <Beams u={u} o={0.5} />
      <rect x={-100} y={1280} width={W + 200} height={800} fill={C.butter2} opacity={0.6} />
      <path d="M470 1280 L610 1280 L760 2000 L320 2000Z" fill={C.paper} opacity={0.7} />
      <Front x={540 + 0} y={1500 - u * 40} s={0.9 - u * 0.05} fill={C.sil} arms={10 + Math.sin(u * 9) * 6} legs={7 + Math.sin(u * 9) * 6} />
      <rect x={60} y={420} width={960} height={720} rx={16} fill={C.paper} opacity={0.93 * a} />
      <g opacity={a} transform={`translate(${(1 - a) * -80} 0)`}>
        <Tx x={130} y={680} s={118} w={800} c={C.navy} a="start">SIMPLIFY.</Tx>
      </g>
      <g opacity={b} transform={`translate(${(1 - b) * 80} 0)`}>
        <Tx x={130} y={840} s={70} w={700} c={C.slate} a="start">THEN</Tx>
        <Tx x={130} y={990} s={118} w={800} c={C.green} a="start">EXECUTE.</Tx>
      </g>
      <rect x={134} y={1040} width={520 * line} height={12} rx={6} fill={C.green} />
      <Motes u={u} />
      <rect x={-200} y={-200} width={W + 400} height={2400} fill={C.paper} opacity={0.0 * d} />
    </g>
  );
};

export const ZScenesC: Record<string, Scene> = {
  clothesNight, morningRing, notebook, priorityStack, weekPlan, mealPrep, workspacePrep, systemCards, dominos, weekTicks, doorReady, sunroomStart,
  counterDrop, batteryFull, sprint, typing, study, lift, easel, cyclist, growth, stairs, cascade, splitAct,
  negotiate, scale, simplify, walkForward, finale,
};
void Card; void Phone; void Shirt; void lin;
