import React from 'react';
import {PROFILE, inOut, lerp, lin, out, p, run, snap, walk} from '../firsthour/lib';
import {Beams, C, Card, Clock, Cross, Desk, Fill, Front, Glow, Grad, H, Lamp, Laptop, Motes, Person, Phone, Plant, POSE, Q, Scene, Shirt, Tx, W, World, clamp, hash, range} from './kit';

// ============================================================ 0–9  THE INVISIBLE WASTE
// alarm: a phone lighting the dark at 6:30
const alarm: Scene = (u) => {
  const pulse = (u * 2.4) % 1;
  return (
    <g>
      <World w="night" id="al" lx={540} ly={960} />
      {range(3).map((i) => {
        const q = ((u * 1.6 + i / 3) % 1);
        return <circle key={i} cx={540} cy={900} r={180 + q * 520} fill="none" stroke={C.aqua} strokeWidth={4} opacity={(1 - q) * 0.5} />;
      })}
      <rect x={180} y={1270} width={720} height={40} rx={8} fill={C.deep} />
      <Phone x={540} y={900} s={3.2} lit={0.85 + 0.15 * Math.sin(pulse * Math.PI * 2)} rot={Math.sin(u * 40) * 1.5} />
      <Tx x={540} y={900} s={84} w={700} c={C.ink}>6:30</Tx>
      <rect x={430} y={1010} width={220} height={54} rx={27} fill={C.coral} />
      <Tx x={540} y={1047} s={26} w={600} c={C.paper} ls={3}>ALARM</Tx>
    </g>
  );
};

// wake: someone sits up as dawn reaches the window
const wake: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.8, inOut);
  return (
    <g>
      <World w="dusk" id="wk" lx={760} ly={520} />
      <rect x={560} y={260} width={380} height={520} fill="#F7DC96" opacity={0.25 + 0.5 * k} />
      <rect x={560} y={260} width={380} height={520} fill="none" stroke={C.tealD} strokeWidth={16} />
      <line x1={750} y1={260} x2={750} y2={780} stroke={C.tealD} strokeWidth={10} />
      <path d={`M560 780 L940 780 L${640 + 300 * k} 1700 L-200 1700Z`} fill={C.butter} opacity={0.12 + 0.18 * k} />
      <rect x={80} y={1080} width={780} height={130} rx={18} fill="#E9F3F1" opacity={0.92} />
      <rect x={80} y={1200} width={780} height={70} fill={C.teal3} />
      <rect x={90} y={1030} width={210} height={70} rx={30} fill={C.paper} />
      <path d={`M300 1090 Q560 1040 860 1090 L860 1150 L300 1150Z`} fill={C.mint2} />
      <Person x={330} y={1090} s={1.5} pose={{...POSE.sit, a1: 40 + 30 * k, e1: 30, hd: 10 - 20 * k}} rot={lerp(-82, -4, k)} fill={C.silD} rim={C.butter} />
    </g>
  );
};

// fork: top-down — every step splits into more paths
const fork: Scene = (u, d) => {
  const k = p(u, 0, d * 0.9, lin);
  const lv = 4;
  const nodes: [number, number, number, number, number][] = [];
  const rec = (x: number, y: number, l: number, sp: number) => {
    if (l >= lv) return;
    [-1, 1].forEach((s) => {
      const nx = x + s * sp;
      const ny = y - 300;
      nodes.push([x, y, nx, ny, l]);
      rec(nx, ny, l + 1, sp * 0.55);
    });
  };
  rec(540, 1560, 0, 260);
  const jit = Math.sin(u * 9) * 18;
  return (
    <g>
      <World w="paper" id="fk" lx={540} ly={1500} />
      {range(14).map((i) => <line key={i} x1={0} y1={i * 150} x2={W} y2={i * 150} stroke={C.mint2} strokeWidth={2} />)}
      {nodes.map(([x, y, nx, ny, l], i) => {
        const g = clamp(k * lv * 1.1 - l);
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={lerp(x, nx, g)} y2={lerp(y, ny, g)} stroke={l > 1 ? C.coral : C.navy} strokeWidth={14 - l * 3} strokeLinecap="round" opacity={0.9} />
            {g > 0.98 && <circle cx={nx} cy={ny} r={14 - l * 2} fill={l > 1 ? C.coral2 : C.green} />}
          </g>
        );
      })}
      <circle cx={540 + jit} cy={1600} r={46} fill={C.sil} />
      <ellipse cx={540 + jit} cy={1650} rx={70} ry={30} fill={C.sil} opacity={0.85} />
    </g>
  );
};

// split: one person acts, one stays in their head
const split: Scene = (u) => {
  const ph = u * 7;
  return (
    <g>
      <defs>
        <clipPath id="spT"><rect x={0} y={0} width={W} height={958} /></clipPath>
        <clipPath id="spB"><rect x={0} y={962} width={W} height={958} /></clipPath>
      </defs>
      <g clipPath="url(#spT)">
        <World w="sun" id="spa" lx={900} ly={300} />
        <Beams u={u} o={0.3} />
        <rect x={780} y={250} width={220} height={560} fill="#FFF7DC" />
        <rect x={780} y={250} width={220} height={560} fill="none" stroke={C.teal3} strokeWidth={10} />
        <rect x={0} y={810} width={W} height={150} fill={C.butter2} />
        <Person x={320 + u * 260} y={690} s={1.25} pose={walk(ph)} fill={C.sil} />
      </g>
      <g clipPath="url(#spB)">
        <World w="night" id="spb" lx={540} ly={1300} />
        <rect x={0} y={1770} width={W} height={150} fill={C.deep} />
        <Person x={420} y={1650} s={1.25} pose={{...POSE.stand, hd: 20, a1: 160, e1: 140}} fill={C.silD} rim={C.coral} />
        {range(3).map((i) => <ellipse key={i} cx={440} cy={1310} rx={60 + i * 50} ry={30 + i * 22} fill="none" stroke={C.coral} strokeWidth={5} opacity={0.75 - i * 0.2} strokeDasharray="30 18" strokeDashoffset={u * (120 + i * 60) * (i % 2 ? 1 : -1)} />)}
        <Q x={680} y={1290} s={1} />
      </g>
      <rect x={0} y={956} width={W} height={8} fill={C.mint} />
    </g>
  );
};

// crosswalk: everyone moves; one person waits
const crosswalk: Scene = (u) => (
  <g>
    <World w="dusk" id="cw" lx={540} ly={700} />
    {range(9).map((i) => <rect key={i} x={i * 130 - 40} y={420 - hash(i) * 260} width={110} height={900} fill={C.tealD} opacity={0.55} />)}
    {range(9).map((i) => range(6).map((j) => hash(i * 7 + j) > 0.55 && <rect key={`${i}${j}`} x={i * 130 - 20 + (j % 2) * 44} y={470 - hash(i) * 260 + Math.floor(j / 2) * 70} width={26} height={34} fill={C.butter} opacity={0.5} />))}
    <rect x={-100} y={1240} width={W + 200} height={800} fill="#0F3A43" />
    {range(7).map((i) => <path key={i} d={`M${170 + i * 110} 1300 L${120 + i * 140} 1300 L${-20 + i * 190} 1920 L${60 + i * 170} 1920Z`} fill={C.mint} opacity={0.22} />)}
    {range(5).map((i) => {
      const x = ((u * (300 + i * 60) + i * 260) % 1500) - 200;
      return <Person key={i} x={x} y={1290 + i * 40} s={0.9 + i * 0.08} pose={walk(u * (7 + i))} fill={C.silD} o={0.85} />;
    })}
    <Front x={560} y={1600} s={1.7} fill={C.silD} rim={C.aqua} arms={6} />
  </g>
);

// thought: the head full of tangled loops
const thought: Scene = (u) => {
  const pts = range(40).map((i) => [520 + Math.sin(i * 2.3) * 190 + Math.cos(i * 0.9) * 80, 820 + Math.cos(i * 1.7) * 170 + Math.sin(i * 3.1) * 60]);
  const dPath = 'M' + pts.map(([x, y], i) => (i === 0 ? `${x} ${y}` : `Q${(x + pts[i - 1][0]) / 2 + 40} ${(y + pts[i - 1][1]) / 2 - 40} ${x} ${y}`)).join(' ');
  return (
    <g>
      <World w="cream" id="th" lx={420} ly={700} />
      <g transform="translate(130 450) scale(1.55)">
        <path d={PROFILE} fill={C.navy} />
      </g>
      <defs><clipPath id="thC"><path d={PROFILE} transform="translate(130 450) scale(1.55)" /></clipPath></defs>
      <g clipPath="url(#thC)">
        <path d={dPath} stroke={C.coral} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(u * 1.4)} />
        <path d={dPath} stroke={C.aqua} strokeWidth={3} fill="none" opacity={0.6} transform="translate(30 20)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(u * 1.4 - 0.2)} />
      </g>
    </g>
  );
};

// battery: every small choice takes a bite of energy
const battery: Scene = (u, d) => {
  const steps = Math.floor(p(u, 0.05, d * 0.95, lin) * 6);
  const lvl = 1 - steps * 0.11;
  const col = lvl > 0.6 ? C.aqua3 : lvl > 0.42 ? C.butter : C.coral;
  return (
    <g>
      <World w="night" id="bt" lx={540} ly={960} />
      <rect x={340} y={560} width={400} height={860} rx={50} fill="none" stroke={C.mint} strokeWidth={14} />
      <rect x={470} y={510} width={140} height={50} rx={14} fill={C.mint} />
      <rect x={372} y={592 + 796 * (1 - lvl)} width={336} height={796 * lvl} rx={30} fill={col} />
      <Glow id="btG" x={540} y={1000} r={420} c={col} o={0.35} />
      {range(steps).map((i) => <Q key={i} x={i % 2 ? 820 : 260} y={640 + i * 120} s={0.9 * clamp((u - i * d / 6.2) * 6)} />)}
      <Tx x={540} y={1530} s={64} w={700} c={C.paper}>{`${Math.round(lvl * 100)}%`}</Tx>
    </g>
  );
};

// drain: the guide's "energy drain" plate — tipped, spilling
const drain: Scene = (u) => {
  const w = Math.sin(u * 6);
  return (
    <g>
      <World w="cream" id="dr" lx={540} ly={760} />
      <g transform={`translate(300 820) rotate(${-32 + w * 1.5})`}>
        <rect x={-160} y={-260} width={320} height={520} rx={40} fill="#3FC7BE" />
        <rect x={-160} y={-260} width={110} height={520} rx={40} fill="#6BE0D7" opacity={0.6} />
        <ellipse cx={0} cy={260} rx={160} ry={46} fill="#2A9C95" />
        <ellipse cx={0} cy={260} rx={130} ry={34} fill="#123A44" />
        <text x={-20} y={-60} fontFamily={HEAD_} fontSize={64} fontWeight={700} fill={C.deep} transform="rotate(16)">energy</text>
        <text x={10} y={20} fontFamily={HEAD_} fontSize={64} fontWeight={700} fill={C.deep} transform="rotate(16)">drain</text>
      </g>
      <path d={`M420 1050 Q560 ${1180 + w * 20} 640 1320 Q720 1480 900 ${1500 + w * 12} Q1000 1560 1100 1540 L1100 1700 Q760 ${1720 + w * 10} 380 1660 Q300 1600 460 1500 Q560 1420 520 1300 Q480 1180 420 1050Z`} fill="#8EEAE2" opacity={0.9} />
      {range(10).map((i) => {
        const q = (u * 1.3 + i / 10) % 1;
        return <circle key={i} cx={520 + q * 420 + Math.sin(i) * 40} cy={1200 + q * 380} r={10 + hash(i) * 14} fill="#BFF6F1" opacity={1 - q} />;
      })}
    </g>
  );
};
const HEAD_ = 'Unbounded, sans-serif';

// doorway: ready to go — then a step back
const doorway: Scene = (u, d) => {
  const st = Math.sin(p(u, 0, d, lin) * Math.PI * 2.2);
  return (
    <g>
      <World w="slate" id="dw" lx={540} ly={900} />
      <rect x={330} y={420} width={420} height={1060} fill="#FFF3D0" />
      <Glow id="dwG" x={540} y={950} r={520} c={C.butter} o={0.7} />
      <path d="M330 1480 L750 1480 L1100 1920 L-20 1920Z" fill={C.butter} opacity={0.25} />
      <rect x={300} y={400} width={480} height={1080} fill="none" stroke={C.navy2} strokeWidth={40} />
      <Front x={540} y={1640 - st * 60} s={2.2 + st * 0.15} fill={C.silD} arms={8} />
    </g>
  );
};

// title — the cover's sunlit room above, the white page below
const title: Scene = (u) => {
  const r = p(u, 0.05, 0.6, out);
  const l = p(u, 0.2, 0.75, out);
  return (
    <g>
      <World w="sun" id="tt" lx={760} ly={300} />
      <Beams u={u} o={0.45} />
      <rect x={720} y={80} width={160} height={700} fill={C.butter} opacity={0.75} />
      <Desk x={420} y={720} w={480} />
      <Laptop x={420} y={720} s={0.9} />
      <Lamp x={250} y={720} />
      <Plant x={940} y={850} s={0.9} sway={Math.sin(u * 2) * 3} />
      <g transform={`translate(0 ${(1 - r) * 900})`}>
        <rect x={-50} y={1000} width={W + 100} height={1000} fill={C.paper} />
        <Tx x={80} y={1180} s={44} w={600} c={C.slate} a="start" o={l}>THE COST OF</Tx>
        <g transform={`translate(${(1 - l) * -60} 0)`} opacity={l}>
          <Tx x={76} y={1330} s={112} w={800} c={C.navy} a="start">OVER-</Tx>
          <Tx x={76} y={1460} s={112} w={800} c={C.navy} a="start">THINKING</Tx>
        </g>
        <rect x={80} y={1520} width={420 * p(u, 0.4, 0.9, inOut)} height={10} rx={5} fill={C.green} />
      </g>
    </g>
  );
};

// ============================================================ 9–19  THE CONSTANT NEGOTIATION
const SHIRTS = [C.coral, C.green, C.butter, C.navy, C.aqua3, C.rose, C.teal3];

// wardrobe: hangers racing past
const wardrobe: Scene = (u) => {
  const off = u * 900;
  return (
    <g>
      <World w="mint" id="wd" lx={540} ly={600} />
      <rect x={90} y={300} width={900} height={1180} rx={14} fill="#F7FBFA" stroke={C.teal} strokeWidth={14} />
      <line x1={110} y1={420} x2={970} y2={420} stroke={C.wood2} strokeWidth={12} />
      {range(10).map((i) => {
        const x = ((i * 170 - off) % 1700 + 1700) % 1700 - 200;
        return (
          <g key={i}>
            <path d={`M${x} 420 L${x} 440 L${x - 60} 470 L${x + 60} 470Z`} stroke={C.slate} strokeWidth={4} fill="none" />
            <Shirt x={x} y={560} s={1.25} c={SHIRTS[i % SHIRTS.length]} />
          </g>
        );
      })}
      <Front x={540} y={1760} s={2.4} fill={C.sil} arms={18} />
    </g>
  );
};

// mirror: outfit after outfit, the pile grows
const mirror: Scene = (u) => {
  const n = Math.floor(u * 7);
  return (
    <g>
      <World w="paper" id="mr" lx={360} ly={700} />
      <rect x={110} y={300} width={460} height={1260} rx={230} fill={C.mint} stroke={C.wood} strokeWidth={22} />
      <path d="M170 600 L360 360 L420 400 L210 700Z" fill="#FFFFFF" opacity={0.6} />
      <g>
        <Front x={340} y={1460} s={2} fill={C.sil} arms={12} />
        <Shirt x={340} y={1245} s={1.05} c={SHIRTS[n % SHIRTS.length]} />
      </g>
      <rect x={640} y={1280} width={420} height={140} rx={16} fill={C.teal3} />
      <rect x={640} y={1230} width={420} height={60} rx={20} fill={C.paper} />
      {range(Math.min(n, 9)).map((i) => <rect key={i} x={680 + (i % 3) * 110 + hash(i) * 20} y={1200 - Math.floor(i / 3) * 46} width={130} height={50} rx={18} fill={SHIRTS[i % SHIRTS.length]} transform={`rotate(${(hash(i + 3) - 0.5) * 30} ${740 + (i % 3) * 110} 1220)`} />)}
    </g>
  );
};

// fridge: cold light, no decision
const fridge: Scene = (u) => (
  <g>
    <World w="night" id="fr" lx={380} ly={900} />
    <path d="M560 400 L560 1500 L1200 1900 L1200 300Z" fill="#CFFAF5" opacity={0.18} />
    <rect x={150} y={340} width={420} height={1180} rx={20} fill="#E9FBF8" />
    <Glow id="frG" x={360} y={900} r={460} c="#FFFFFF" o={0.55} />
    {range(4).map((i) => <rect key={i} x={170} y={560 + i * 220} width={380} height={10} fill="#BFE9E3" />)}
    {range(4).map((i) => range(3).map((j) => <rect key={`${i}${j}`} x={190 + j * 120} y={480 + i * 220 + (hash(i * 3 + j) * 30)} width={70} height={80 - hash(i + j) * 30} rx={10} fill={[C.coral, C.orange, C.green, C.butter, C.rose][(i + j) % 5]} />))}
    <path d={`M570 340 L${700 - Math.sin(u * 2) * 10} 400 L${700 - Math.sin(u * 2) * 10} 1460 L570 1520Z`} fill="#D6F3EF" />
    <rect x={-100} y={1520} width={W + 200} height={500} fill={C.deep2} />
    <Person x={840} y={1340} s={1.9} f={-1} pose={{...POSE.stand, hd: 18 + Math.sin(u * 3) * 10, a1: 30, e1: 90}} fill={C.silD} rim="#CFFAF5" />
  </g>
);

// menu: top-down plates — the cursor never settles
const menu: Scene = (u) => {
  const sel = 1.5 + Math.sin(u * 7) * 1.4;
  return (
    <g>
      <World w="cream" id="mn" lx={540} ly={960} />
      <rect x={-100} y={560} width={W + 200} height={800} fill="#F2DDB7" opacity={0.6} />
      {range(4).map((i) => {
        const x = 150 + i * 260 - (u * 60);
        return (
          <g key={i} transform={`translate(${x} 960)`}>
            <circle r={115} fill="#FFFFFF" />
            <circle r={88} fill="#F5F0E6" />
            {i === 0 && range(5).map((j) => <circle key={j} cx={Math.cos(j * 1.3) * 40} cy={Math.sin(j * 1.3) * 40} r={22} fill={j % 2 ? C.green : '#6CC08A'} />)}
            {i === 1 && <><rect x={-50} y={-40} width={100} height={80} rx={16} fill={C.wood} /><rect x={-38} y={-28} width={76} height={56} rx={10} fill="#F2C88E" /></>}
            {i === 2 && <><ellipse rx={58} ry={44} fill="#FFFFFF" stroke="#EEE" strokeWidth={4} /><circle r={24} fill={C.orange} /></>}
            {i === 3 && range(3).map((j) => <circle key={j} cx={-30 + j * 30} cy={(j % 2) * 20 - 8} r={26} fill={C.orange} />)}
          </g>
        );
      })}
      <circle cx={150 + sel * 260 - u * 60} cy={960} r={140} fill="none" stroke={C.coral2} strokeWidth={10} strokeDasharray="40 22" strokeDashoffset={u * 200} />
    </g>
  );
};

// studentDesk: books swap places, nothing opens
const studentDesk: Scene = (u) => {
  const perm = [[0, 1, 2], [2, 0, 1], [1, 2, 0], [0, 2, 1]];
  const ph = u * 4;
  const a = perm[Math.floor(ph) % 4];
  const b = perm[(Math.floor(ph) + 1) % 4];
  const k = inOut(clamp((ph % 1) * 2.5));
  return (
    <g>
      <World w="dusk" id="sd" lx={300} ly={700} />
      <Lamp x={180} y={1080} />
      <Desk x={540} y={1080} w={820} top="#E7C9A0" leg={C.wood2} />
      {range(3).map((i) => {
        const x = lerp(380 + a[i] * 150, 380 + b[i] * 150, k);
        return <rect key={i} x={x} y={960 - i * 10 - (k > 0 && k < 1 ? Math.sin(k * Math.PI) * 60 : 0)} width={120} height={120 + i * 10} rx={6} fill={[C.coral, C.aqua3, C.butter][i]} />;
      })}
      <Person x={880} y={1130} s={1.6} f={-1} pose={{...POSE.sit, hd: Math.sin(u * 6) * 18, a1: 60, e1: 50}} fill={C.silD} rim={C.butter} />
    </g>
  );
};

// taskCards: the to-do column reshuffles; DONE stays empty
const taskCards: Scene = (u) => {
  const order = [[0, 1, 2, 3], [2, 0, 3, 1], [3, 2, 1, 0], [1, 3, 0, 2]];
  const ph = u * 3.2;
  const A = order[Math.floor(ph) % 4];
  const B = order[(Math.floor(ph) + 1) % 4];
  const k = inOut(clamp((ph % 1) * 2));
  const cols = ['TO DO', 'DOING', 'DONE'];
  return (
    <g>
      <World w="paper" id="tc" lx={540} ly={600} />
      {cols.map((c, i) => (
        <g key={i}>
          <rect x={60 + i * 330} y={380} width={300} height={1180} rx={14} fill={i === 2 ? C.mint3 : '#F2F5F8'} />
          <Tx x={84 + i * 330} y={450} s={28} w={700} c={C.slate} a="start">{c}</Tx>
        </g>
      ))}
      {range(4).map((i) => {
        const y = lerp(500 + A[i] * 200, 500 + B[i] * 200, k);
        const lift = Math.sin(k * Math.PI) * (i % 2 ? 40 : -40);
        return (
          <g key={i} transform={`translate(${80 + lift} ${y})`}>
            <rect width={260} height={170} rx={10} fill={C.paper} stroke={C.mist} strokeWidth={3} />
            <rect x={0} y={0} width={10} height={170} rx={4} fill={[C.coral, C.green, C.butter, C.aqua3][i]} />
            <rect x={30} y={40} width={180} height={18} rx={9} fill={C.navy} opacity={0.75} />
            <rect x={30} y={80} width={140} height={14} rx={7} fill={C.mist} />
            <rect x={30} y={110} width={160} height={14} rx={7} fill={C.mist} />
          </g>
        );
      })}
    </g>
  );
};

// calendar: an organised week, rearranged again
const calendar: Scene = (u) => {
  const blocks = range(9).map((i) => ({c: i % 5, r: Math.floor(hash(i) * 6), col: [C.green, C.coral, C.aqua3, C.butter, C.navy][i % 5]}));
  return (
    <g>
      <World w="mint" id="cl" lx={540} ly={500} />
      <rect x={60} y={420} width={960} height={1100} rx={18} fill={C.paper} />
      {['M', 'T', 'W', 'T', 'F'].map((dd, i) => <Tx key={i} x={160 + i * 190} y={500} s={30} w={700} c={C.slate}>{dd}</Tx>)}
      {range(7).map((i) => <line key={i} x1={70} y1={540 + i * 150} x2={1010} y2={540 + i * 150} stroke={C.mint2} strokeWidth={3} />)}
      {blocks.map((b, i) => {
        const ph = u * 2.2 + hash(i + 2);
        const mv = Math.floor(ph);
        const k = inOut(clamp((ph % 1) * 1.8));
        const c0 = (b.c + mv * (i % 2 ? 1 : 2)) % 5;
        const c1 = (b.c + (mv + 1) * (i % 2 ? 1 : 2)) % 5;
        const r0 = (b.r + mv) % 6;
        const r1 = (b.r + mv + 1) % 6;
        return <rect key={i} x={lerp(80 + c0 * 190, 80 + c1 * 190, k)} y={lerp(560 + r0 * 150, 560 + r1 * 150, k)} width={170} height={130} rx={12} fill={b.col} opacity={0.9} />;
      })}
      <path d={`M${600 + Math.sin(u * 5) * 200} ${900 + Math.cos(u * 4) * 200} l0 70 l18 -16 l14 30 l14 -6 l-14 -30 l24 -2Z`} fill={C.ink} stroke={C.paper} strokeWidth={4} />
    </g>
  );
};

// phoneCheck: reach, look, put down — again
const phoneCheck: Scene = (u) => {
  const r = 0.5 - 0.5 * Math.cos(u * 9);
  return (
    <g>
      <World w="sun" id="pc" lx={800} ly={400} />
      <Beams u={u} o={0.3} />
      <Desk x={540} y={1100} w={760} />
      <Laptop x={360} y={1100} s={1.1} screen={C.mint} />
      <Phone x={700} y={1080} s={0.5} rot={-90} lit={r > 0.6 ? 1 : 0.2} />
      <Person x={860} y={1180} s={1.7} f={-1} pose={{...POSE.sit, a1: 40 + r * 50, e1: 40 - r * 30, hd: 10 + r * 20}} fill={C.sil} />
      {range(3).map((i) => <Phone key={i} x={700 - i * 4} y={1080 - (i + 1) * 40 * r} s={0.5} rot={-90} lit={0.4} />).slice(0, r > 0.7 ? 1 : 0)}
    </g>
  );
};

// nowLater: the switch that never stays put
const nowLater: Scene = (u) => {
  const ph = u * 3.4;
  const sw = Math.floor(ph) % 2;
  const k = snap(clamp((ph % 1) * 3));
  const pos = sw ? 1 - k : k;
  return (
    <g>
      <World w="night" id="nl" lx={540} ly={960} />
      <Clock x={540} y={560} r={150} h={7} m={u * 40} face={C.mint} ink={C.deep} />
      <rect x={190} y={900} width={700} height={260} rx={130} fill={C.deep} stroke={C.aqua} strokeWidth={6} />
      <circle cx={320 + pos * 440} cy={1030} r={110} fill={pos > 0.5 ? C.coral : C.aqua3} />
      <Tx x={320} y={1240} s={44} w={700} c={pos < 0.5 ? C.aqua : C.slate}>NOW</Tx>
      <Tx x={760} y={1240} s={44} w={700} c={pos >= 0.5 ? C.coral : C.slate}>LATER</Tx>
    </g>
  );
};

// laptopOpen: sit down to work — another decision arrives
const laptopOpen: Scene = (u) => {
  const o = p(u, 0, 0.35, out);
  return (
    <g>
      <World w="aqua" id="lo" lx={540} ly={500} />
      <Desk x={520} y={1150} w={800} top={C.paper} leg={C.slate} />
      <Laptop x={460} y={1150} s={1.6} open={o} screen="#F4FFFD" />
      {range(4).map((i) => {
        const k = snap(clamp((u - 0.3 - i * 0.12) * 5));
        return <Q key={i} x={[260, 700, 330, 640][i]} y={[640, 600, 470, 430][i]} s={k * 1.3} c={i % 2 ? C.coral : C.navy} />;
      })}
      <Person x={880} y={1230} s={1.8} f={-1} pose={{...POSE.sit, hd: -25 * p(u, 0.4, 0.7), a1: 50, e1: 40}} fill={C.sil} />
    </g>
  );
};

// snooze: 6:30, 6:39, 6:48…
const snooze: Scene = (u) => {
  const n = Math.floor(u * 4.2);
  const mm = 30 + n * 9;
  const press = clamp(1 - ((u * 4.2) % 1) * 4);
  return (
    <g>
      <World w="dusk" id="sz" lx={540} ly={900} />
      <rect x={160} y={720} width={760} height={400} rx={60} fill={C.ink} />
      <rect x={200} y={760} width={680} height={320} rx={40} fill="#071A2A" />
      <Tx x={540} y={980} s={150} w={700} c={C.coral}>{`${6 + Math.floor(mm / 60)}:${String(mm % 60).padStart(2, '0')}`}</Tx>
      <rect x={360} y={680 + press * 16} width={360} height={56 - press * 16} rx={20} fill={C.butter} />
      <Tx x={540} y={720} s={26} w={700} c={C.ink}>SNOOZE</Tx>
      <path d="M-100 1400 Q300 1260 700 1380 Q1000 1460 1200 1400 L1200 2000 L-100 2000Z" fill={C.teal3} />
      <path d="M-100 1480 Q400 1380 1200 1500 L1200 2000 L-100 2000Z" fill={C.mint2} opacity={0.8} />
    </g>
  );
};

// loopWalk: heads for the desk, turns back
const loopWalk: Scene = (u) => {
  const s = Math.sin(u * 3.6);
  const f = Math.cos(u * 3.6) > 0 ? 1 : -1;
  return (
    <g>
      <World w="slate" id="lw" lx={800} ly={900} />
      <rect x={-100} y={1360} width={W + 200} height={700} fill="#141B38" />
      <Desk x={860} y={1060} w={300} top={C.mint2} leg={C.slate} />
      <Laptop x={860} y={1060} s={0.8} />
      <path d="M200 1460 Q540 1600 880 1460" stroke={C.coral} strokeWidth={6} fill="none" strokeDasharray="24 18" strokeDashoffset={u * 120} />
      <path d="M880 1460 Q540 1320 200 1460" stroke={C.coral} strokeWidth={6} fill="none" strokeDasharray="24 18" strokeDashoffset={-u * 120} opacity={0.5} />
      <Person x={540 + s * 300} y={1260} s={1.4} f={f} pose={walk(u * 9)} fill={C.silD} rim={C.coral} />
    </g>
  );
};

// chairSpin: top-down, an office chair turning in circles
const chairSpin: Scene = (u) => (
  <g>
    <World w="paper" id="cs" lx={540} ly={960} />
    {range(10).map((i) => <line key={i} x1={i * 120} y1={0} x2={i * 120} y2={H} stroke={C.mint} strokeWidth={3} />)}
    {range(3).map((i) => <circle key={i} cx={540} cy={960} r={330 + i * 70} fill="none" stroke={C.coral} strokeWidth={4} opacity={0.4 - i * 0.1} strokeDasharray="60 40" strokeDashoffset={u * 400} />)}
    <g transform={`translate(540 960) rotate(${u * 300})`}>
      {range(5).map((i) => <g key={i} transform={`rotate(${i * 72})`}><rect x={-10} y={0} width={20} height={240} rx={10} fill={C.slate} /><circle cx={0} cy={240} r={22} fill={C.ink} /></g>)}
      <rect x={-150} y={-150} width={300} height={280} rx={60} fill={C.teal} />
      <rect x={-160} y={-190} width={320} height={70} rx={30} fill={C.teal3} />
      <ellipse cx={0} cy={-30} rx={130} ry={70} fill={C.sil} />
      <circle cx={0} cy={-30} r={56} fill="#2A3563" />
    </g>
  </g>
);

export const ZScenesA: Record<string, Scene> = {
  alarm, wake, fork, split, crosswalk, thought, battery, drain, doorway, title,
  wardrobe, mirror, fridge, menu, studentDesk, taskCards, calendar, phoneCheck, nowLater, laptopOpen, snooze, loopWalk, chairSpin,
};
void Card; void Cross; void Fill; void Grad; void Motes; void H; void run;
