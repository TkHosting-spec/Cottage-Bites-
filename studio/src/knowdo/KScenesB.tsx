import React from 'react';
import {inOut, lerp, lin, out, p, run, snap, walk} from '../firsthour/lib';
import {Book, BOOKC, C, Card, Cover, Front, Glow, Motes, Person, Play, POSE, Range, Scene, Screen, Tick, Tx, W, World, clamp, hash, range} from './kit';

// ============================================================ 30–41  THE EXECUTION GAP
// bridge: knowledge blocks become the bridge under each step
const bridge: Scene = (u) => {
  const k = p(u, 0.05, 0.95, lin);
  return (
    <g>
      <World w="slate" id="br" lx={540} ly={600} />
      <path d="M-100 1100 L300 1100 L260 1920 L-100 1920Z" fill={C.navy} />
      <path d="M780 1100 L1180 1100 L1180 1920 L820 1920Z" fill={C.navy} />
      {range(8).map((i) => {
        const on = clamp(k * 9 - i);
        return <rect key={i} x={300 + i * 60} y={1100 - (1 - snap(on)) * 400} width={58} height={34} rx={3} fill={BOOKC[i % 8]} opacity={on > 0 ? 1 : 0} />;
      })}
      <Person x={lerp(220, 860, k)} y={1010} s={1.0} pose={walk(u * 8)} fill={C.sil} rim={C.red2} />
      <Tx x={540} y={1300} s={50} c={C.red2}>EXECUTION</Tx>
    </g>
  );
};

// gapDiagram: KNOW → [ execution ] → DO
const gapDiagram: Scene = (u) => {
  const k = p(u, 0.1, 0.7, inOut);
  return (
    <g>
      <World w="ink" id="gd" lx={540} ly={960} />
      <circle cx={240} cy={960} r={150} fill="none" stroke={C.grey} strokeWidth={8} />
      <Tx x={240} y={976} s={40} c={C.grey}>KNOW</Tx>
      <circle cx={840} cy={960} r={150} fill={C.red} opacity={0.2 + 0.8 * k} />
      <Tx x={840} y={976} s={46} c={C.paper}>DO</Tx>
      <line x1={390} y1={960} x2={390 + 300 * k} y2={960} stroke={C.red2} strokeWidth={14} strokeLinecap="round" />
      <path d={`M${680 * k + 10 * (1 - k)} 960 l-30 -24 l0 48Z`} fill={C.red2} opacity={k} />
      <Card x={300} y={1220} w={480} h={150} title="EXECUTION" ts={44} o={k} />
    </g>
  );
};

// launch: the product goes live, orders arrive
const launch: Scene = (u) => {
  const pr = snap(clamp((u - 0.2) * 5));
  return (
    <g>
      <World w="crimson" id="la" lx={540} ly={800} />
      <Screen x={120} y={420} w={840} h={620} c="#1E0A0C" glow={1}>
        <rect x={160} y={470} width={760} height={80} rx={10} fill={C.ink} />
        <Tx x={200} y={524} s={30} c={C.grey} a="start">your-product</Tx>
        <rect x={340} y={700} width={400} height={130} rx={65} fill={pr > 0.5 ? C.red2 : C.crim2} transform={`translate(0 ${pr * 8})`} />
        <Tx x={540} y={784 + pr * 8} s={50} c={C.paper}>{pr > 0.5 ? 'LIVE' : 'LAUNCH'}</Tx>
      </Screen>
      {range(6).map((i) => {
        const k = snap(clamp((u - 0.35 - i * 0.08) * 6));
        return (
          <g key={i} transform={`translate(${150 + (i % 2) * 420} ${1140 + Math.floor(i / 2) * 140}) scale(${k})`}>
            <rect width={360} height={110} rx={14} fill={C.paper} />
            <circle cx={55} cy={55} r={30} fill={C.red} />
            <rect x={110} y={34} width={200} height={18} rx={9} fill={C.ink3} />
            <rect x={110} y={66} width={130} height={14} rx={7} fill={C.grey} />
          </g>
        );
      })}
    </g>
  );
};

// sled: a brutal training session — pushing uphill
const sled: Scene = (u) => (
  <g>
    <World w="slate" id="sl" lx={760} ly={400} />
    <g transform="rotate(-12 540 1300)">
      <rect x={-300} y={1300} width={1800} height={900} fill={C.navy} />
      {range(10).map((i) => <rect key={i} x={((i * 200 - u * 300) % 2000 + 2000) % 2000 - 300} y={1300} width={8} height={40} fill={C.snow} opacity={0.4} />)}
      <rect x={560} y={1140} width={220} height={160} rx={10} fill={C.red} />
      <rect x={600} y={1080} width={140} height={60} rx={8} fill={C.grey2} />
      <Person x={430} y={1190} s={1.7} pose={{sp: 52, t1: 30 + Math.sin(u * 7) * 25, k1: 50, t2: -10 - Math.sin(u * 7) * 25, k2: 30, a1: 95, e1: 10, a2: 85, e2: 10, hd: -40}} fill={C.silN} rim={C.snow} />
    </g>
  </g>
);

// whiteboard: working through a hard problem, line by line
const whiteboard: Scene = (u) => (
  <g>
    <World w="snow" id="wb" lx={540} ly={600} />
    <rect x={100} y={360} width={880} height={820} rx={10} fill="#FFFFFF" stroke={C.slate} strokeWidth={10} />
    {range(6).map((i) => {
      const k = clamp(u * 4.5 - i * 0.6);
      return <path key={i} d={`M160 ${450 + i * 110} q60 -30 120 0 t120 0 t120 0 t120 0 t120 0`} stroke={i === 5 ? C.red : C.navy} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />;
    })}
    <circle cx={860} cy={1010} r={60} fill="none" stroke={C.red} strokeWidth={8} opacity={clamp(u * 4.5 - 3.8)} />
    <Person x={860} y={1430} s={1.9} f={-1} pose={{...POSE.stand, a1: 150 + Math.sin(u * 14) * 10, e1: 10, hd: -10}} fill={C.silN} />
    <rect x={-100} y={1600} width={W + 200} height={400} fill={C.slate} />
  </g>
);

// publish: the upload completes — it is out in the world
const publish: Scene = (u) => {
  const k = p(u, 0.05, 0.75, inOut);
  return (
    <g>
      <World w="mauve" id="pu" lx={540} ly={700} />
      <rect x={160} y={480} width={760} height={900} rx={30} fill={C.ink2} />
      <rect x={210} y={540} width={660} height={400} rx={14} fill={C.crim3} />
      <Play x={540} y={740} r={60} />
      <rect x={210} y={1020} width={660} height={20} rx={10} fill={C.ink3} />
      <rect x={210} y={1020} width={660 * k} height={20} rx={10} fill={C.red2} />
      <Tx x={540} y={1130} s={44} c={k >= 1 ? C.red2 : C.grey}>{k >= 1 ? 'PUBLISHED' : `UPLOADING ${Math.round(k * 100)}%`}</Tx>
      <rect x={350} y={1200} width={380} height={110} rx={55} fill={k >= 1 ? C.red : C.crim2} />
      <Tx x={540} y={1272} s={40} c={C.paper}>PUBLISH</Tx>
    </g>
  );
};

// piano: practising, not studying — keys going down
const piano: Scene = (u) => (
  <g>
    <World w="ember" id="pn" lx={540} ly={700} />
    <rect x={40} y={1000} width={1000} height={460} rx={14} fill={C.ink3} />
    {range(14).map((i) => {
      const dn = Math.floor(u * 9 + hash(i) * 3) % 14 === i;
      return <rect key={i} x={60 + i * 69} y={1060 + (dn ? 10 : 0)} width={64} height={360} rx={6} fill={dn ? '#FFD6CC' : C.paper} />;
    })}
    {range(9).map((i) => <rect key={i} x={110 + [0, 1, 3, 4, 5, 7, 8, 10, 11][i] * 69} y={1060} width={40} height={220} rx={4} fill={C.ink} />)}
    {range(5).map((i) => {
      const q = (u * 1.4 + i * 0.2) % 1;
      return <circle key={i} cx={200 + i * 170} cy={980 - q * 500} r={14} fill={C.red2} opacity={1 - q} />;
    })}
  </g>
);

// rain: motivation at zero — still out the door
const rain: Scene = (u) => (
  <g>
    <World w="slate" id="rn" lx={540} ly={400} />
    {range(60).map((i) => {
      const y = ((hash(i) * 2000 + u * 2400) % 2100) - 100;
      return <line key={i} x1={hash(i + 1) * W} y1={y} x2={hash(i + 1) * W - 20} y2={y + 70} stroke={C.snow} strokeWidth={3} opacity={0.4} />;
    })}
    <rect x={-100} y={1350} width={W + 200} height={700} fill={C.navy} />
    {range(5).map((i) => <ellipse key={i} cx={200 + i * 180} cy={1420 + (i % 2) * 60} rx={70} ry={10} fill={C.snow} opacity={0.2} />)}
    <Person x={300 + u * 300} y={1170} s={1.8} pose={run(u * 12)} fill={C.silN} rim={C.snow} />
    <rect x={720} y={300} width={260} height={90} rx={20} fill={C.ink} opacity={0.8} />
    <Tx x={850} y={360} s={30} c={C.red2}>MOTIVATION 0%</Tx>
  </g>
);

// heavyBag: practising a skill
const heavyBag: Scene = (u) => {
  const hit = Math.max(0, Math.sin(u * 14));
  return (
    <g>
      <World w="crimson" id="hb" lx={700} ly={600} />
      <line x1={700} y1={0} x2={700 + hit * 20} y2={500} stroke={C.grey} strokeWidth={8} />
      <rect x={600 + hit * 30} y={500} width={200} height={620} rx={90} fill={C.red} transform={`rotate(${hit * 6} 700 500)`} />
      <rect x={-100} y={1450} width={W + 200} height={500} fill="#1A0606" />
      <Person x={430} y={1270} s={1.9} pose={{...POSE.stand, sp: 10, t1: 20, t2: -15, a1: 70 + hit * 20, e1: 90 - hit * 80, a2: 60, e2: 110, hd: -5}} fill={C.sil} rim={C.red2} />
    </g>
  );
};

// ridge: climbing the cover's ridge into the wind
const ridge: Scene = (u) => (
  <g>
    <World w="dawn" id="rg" lx={760} ly={500} />
    <Range seed={41} y={900} amp={380} fill={C.slate} snow={C.snow} />
    <path d="M-100 1920 L700 820 L1180 1300 L1180 1920Z" fill={C.navy} />
    {range(30).map((i) => {
      const x = ((hash(i) * 1400 - u * 1400) % 1400 + 1400) % 1400 - 200;
      return <line key={i} x1={x} y1={hash(i + 2) * 1800} x2={x + 60} y2={hash(i + 2) * 1800 - 6} stroke={C.snow} strokeWidth={2} opacity={0.5} />;
    })}
    <Person x={lerp(380, 520, u)} y={lerp(1300, 1120, u)} s={1.4} pose={{...walk(u * 6), sp: 25, hd: -15}} fill={C.sil} rim={C.red2} />
  </g>
);

// ============================================================ 41–53  CONSISTENT ACTION
// dive: ready at 60 % — dives anyway
const dive: Scene = (u) => {
  const k = p(u, 0.3, 0.95, inOut);
  return (
    <g>
      <World w="snow" id="dv" lx={540} ly={600} />
      <rect x={-100} y={1250} width={W + 200} height={700} fill="#3D78B8" />
      {range(8).map((i) => <rect key={i} x={((i * 160 + u * 60) % 1300) - 100} y={1290 + i * 70} width={120} height={8} rx={4} fill={C.snow2} opacity={0.4} />)}
      <rect x={-100} y={1150} width={480} height={40} fill={C.slate} />
      <Person x={lerp(300, 700, k)} y={lerp(1060, 1350, k * k)} s={1.5} rot={lerp(0, 120, k)} pose={k > 0 ? {...POSE.stand, a1: 170, a2: -170} : {...POSE.stand, sp: 20, a1: -40}} fill={C.silN} />
      <rect x={640} y={300} width={360} height={110} rx={20} fill={C.navy} />
      <Tx x={820} y={350} s={24} c={C.snow}>READY</Tx>
      <rect x={680} y={370} width={280} height={14} rx={7} fill={C.slate} />
      <rect x={680} y={370} width={168} height={14} rx={7} fill={C.red2} />
    </g>
  );
};

// apply: the book's pages fly out and become a chair on the bench
const apply: Scene = (u) => {
  const k = p(u, 0.1, 0.85, inOut);
  return (
    <g>
      <World w="ember" id="ap" lx={540} ly={800} />
      <rect x={100} y={1200} width={880} height={40} fill={C.wood} />
      <path d="M200 760 L340 740 L480 760 L480 860 L340 840 L200 860Z" fill={C.paper} opacity={1 - k} />
      {range(10).map((i) => {
        const q = clamp(k * 1.4 - i * 0.04);
        return <rect key={i} x={lerp(300, 560 + (i % 5) * 50, q)} y={lerp(780, 980 + Math.floor(i / 5) * 80, q)} width={lerp(60, 46, q)} height={lerp(40, 70, q)} fill={q > 0.9 ? C.red : C.paper} transform={`rotate(${(1 - q) * i * 40} 560 900)`} />;
      })}
      <g opacity={k}>
        <rect x={560} y={1060} width={250} height={26} fill={C.red} />
        <rect x={560} y={850} width={26} height={340} fill={C.red} />
        <rect x={784} y={1060} width={26} height={140} fill={C.red} />
      </g>
    </g>
  );
};

// mosaic: small tasks, each a tile — together the mountain
const mosaic: Scene = (u) => {
  const N = 12;
  return (
    <g>
      <World w="ink" id="mo" lx={540} ly={960} />
      {range(N).map((r) => range(N).map((c) => {
        const idx = r * N + c;
        const k = clamp(u * 3 - hash(idx) * 2);
        const x = 120 + c * 70;
        const y = 540 + r * 70;
        const inMtn = r > 2 + Math.abs(c - 6) * 0.9;
        const sun = (c - 6) ** 2 + (r - 4) ** 2 < 6;
        return <rect key={idx} x={x} y={y} width={64} height={64} rx={6} fill={inMtn ? C.slate : sun ? C.sun : C.crim2} opacity={k} transform={`translate(0 ${(1 - out(k)) * 40})`} />;
      }))}
    </g>
  );
};

// bricks: laid one at a time, a rhythm
const bricks: Scene = (u) => {
  const n = Math.floor(u * 16);
  return (
    <g>
      <World w="dawn" id="bk" lx={540} ly={600} />
      <rect x={-100} y={1500} width={W + 200} height={500} fill={C.navy} />
      {range(Math.min(n, 30)).map((i) => {
        const row = Math.floor(i / 6);
        return <rect key={i} x={150 + (i % 6) * 130 + (row % 2) * 65} y={1430 - row * 70} width={124} height={64} rx={4} fill={i === n - 1 ? C.red2 : C.scar} stroke={C.navy} strokeWidth={4} />;
      })}
      <Person x={960} y={1320} s={1.6} f={-1} pose={{...POSE.stand, sp: 30 + Math.sin(u * 16) * 15, a1: 80, e1: 30}} fill={C.sil} />
    </g>
  );
};

// laps: the same lap, again — the groove deepens
const laps: Scene = (u) => {
  const lap = Math.floor(u * 2.4);
  const a = (u * 2.4 * Math.PI * 2) % (Math.PI * 2);
  return (
    <g>
      <World w="crimson" id="lp" lx={540} ly={960} />
      {range(lap + 1).map((i) => <ellipse key={i} cx={540} cy={960} rx={380 - i * 6} ry={600 - i * 6} fill="none" stroke={C.red2} strokeWidth={6 + i * 4} opacity={0.25 + i * 0.2} />)}
      <circle cx={540 + Math.cos(a) * 380} cy={960 + Math.sin(a) * 600} r={24} fill={C.paper} />
      <Tx x={540} y={990} s={120} c={C.paper}>{`×${lap + 1}`}</Tx>
    </g>
  );
};

// wheel: the pot rising on the wheel
const wheel: Scene = (u) => {
  const h = lerp(60, 420, p(u, 0, 0.9, inOut));
  return (
    <g>
      <World w="mauve" id="wh" lx={540} ly={700} />
      <ellipse cx={540} cy={1300} rx={360} ry={70} fill={C.ink3} />
      {range(10).map((i) => <line key={i} x1={540} y1={1300} x2={540 + Math.cos(i * 0.63 + u * 9) * 340} y2={1300 + Math.sin(i * 0.63 + u * 9) * 64} stroke={C.grey2} strokeWidth={3} />)}
      <path d={`M400 1290 Q370 ${1290 - h * 0.6} 470 ${1290 - h} L610 ${1290 - h} Q710 ${1290 - h * 0.6} 680 1290Z`} fill="#C4785A" />
      <ellipse cx={540} cy={1290 - h} rx={70} ry={16} fill="#8E4A36" />
      {range(4).map((i) => <path key={i} d={`M${420 + i * 10} ${1290 - h * (0.2 + i * 0.2)} Q540 ${1300 - h * (0.2 + i * 0.2)} ${660 - i * 10} ${1290 - h * (0.2 + i * 0.2)}`} stroke="#A85E44" strokeWidth={3} fill="none" opacity={0.6} />)}
    </g>
  );
};

// constellation: skill dots light along the line of the peak
const constellation: Scene = (u) => {
  const pts = [[160, 1500], [260, 1320], [340, 1380], [430, 1150], [520, 1240], [600, 900], [690, 1060], [780, 980], [860, 1200], [940, 1420]];
  const k = u * 7;
  return (
    <g>
      <World w="slate" id="cs" lx={540} ly={800} />
      {range(80).map((i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 9) * 1300} r={1.5 + hash(i + 2) * 2} fill={C.snow} opacity={0.4} />)}
      {pts.slice(0, -1).map((a, i) => {
        const g = clamp(k - i);
        const b = pts[i + 1];
        return <line key={i} x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], g)} y2={lerp(a[1], b[1], g)} stroke={C.red2} strokeWidth={5} />;
      })}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={k > i ? 16 : 8} fill={k > i ? C.paper : C.slate2} />)}
    </g>
  );
};

// plates: the bar gets heavier, session by session
const plates: Scene = (u) => {
  const n = Math.min(4, Math.floor(u * 5));
  return (
    <g>
      <World w="ink" id="pl" lx={540} ly={900} />
      <rect x={80} y={940} width={920} height={24} rx={10} fill={C.grey} />
      {[-1, 1].map((s) => range(n + 1).map((i) => <rect key={`${s}${i}`} x={540 + s * (260 + i * 46) - 20} y={820 - i * 6} width={40} height={264 + i * 12} rx={8} fill={i % 2 ? C.crim3 : C.red} />))}
      <Tx x={540} y={1300} s={110} c={C.paper}>{`${60 + n * 10} kg`}</Tx>
      <Tx x={540} y={1380} s={30} w={500} c={C.grey} f="b">{`session ${n * 6 + 1}`}</Tx>
    </g>
  );
};

// sketches: the same circle drawn again and again — better each time
const sketches: Scene = (u) => (
  <g>
    <World w="snow" id="sk2" lx={540} ly={800} />
    {range(4).map((i) => {
      const k = clamp(u * 4.4 - i);
      const wob = (3 - i) * 22;
      const d = range(41).map((j) => {
        const a = (j / 40) * Math.PI * 2;
        const r = 110 + Math.sin(a * 3 + i) * wob * 0.5 + Math.cos(a * 5) * wob * 0.3;
        return `${(i % 2) * 460 + 310 + Math.cos(a) * r} ${Math.floor(i / 2) * 520 + 700 + Math.sin(a) * r}`;
      }).join(' L');
      return (
        <g key={i}>
          <rect x={(i % 2) * 460 + 160} y={Math.floor(i / 2) * 520 + 550} width={300} height={300} rx={8} fill="#FFFFFF" />
          <path d={'M' + d} stroke={i === 3 ? C.red : C.navy} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
          <Tx x={(i % 2) * 460 + 310} y={Math.floor(i / 2) * 520 + 900} s={26} c={C.slate}>{`DAY ${[1, 10, 30, 60][i]}`}</Tx>
        </g>
      );
    })}
  </g>
);

// chain: the habit chain on the calendar
const chain: Scene = (u) => (
  <g>
    <World w="crimson" id="ch" lx={540} ly={800} />
    <rect x={100} y={480} width={880} height={980} rx={16} fill={C.paper} />
    {range(28).map((i) => {
      const x = 150 + (i % 7) * 115;
      const y = 560 + Math.floor(i / 7) * 220;
      const k = clamp(u * 9 - i * 0.3);
      return (
        <g key={i}>
          <rect x={x} y={y} width={100} height={100} rx={8} fill="none" stroke={C.grey} strokeWidth={3} />
          <path d={`M${x + 18} ${y + 18} L${x + 82} ${y + 82} M${x + 82} ${y + 18} L${x + 18} ${y + 82}`} stroke={C.red} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
        </g>
      );
    })}
  </g>
);

// footprints: a path pressed into the snow, up the slope
const footprints: Scene = (u) => (
  <g>
    <World w="snow" id="fp" lx={700} ly={400} />
    <Range seed={77} y={700} amp={260} fill="#B7BFD8" />
    <path d="M-100 1920 L-100 900 Q540 700 1180 600 L1180 1920Z" fill="#F4F6FB" />
    {range(18).map((i) => {
      const k = clamp(u * 8 - i * 0.4);
      const x = 200 + i * 40 + (i % 2) * 24;
      const y = 1800 - i * 60;
      return <ellipse key={i} cx={x} cy={y} rx={14} ry={22} fill={C.slate2} opacity={0.6 * k} transform={`rotate(-30 ${x} ${y})`} />;
    })}
    <Person x={lerp(260, 880, u)} y={lerp(1700, 760, u)} s={1.2} pose={{...walk(u * 9), sp: 20}} fill={C.silN} />
  </g>
);

// ============================================================ 53–63  RESULTS COME FROM APPLICATION
// twoPaths: callback — the reader still reading; the builder with something real
const twoPaths: Scene = (u) => (
  <g>
    <defs>
      <clipPath id="tpT"><rect x={0} y={0} width={W} height={956} /></clipPath>
      <clipPath id="tpB"><rect x={0} y={964} width={W} height={956} /></clipPath>
    </defs>
    <g clipPath="url(#tpT)">
      <World w="ink" id="tpa" lx={540} ly={700} />
      {range(16).map((i) => <rect key={i} x={360 + hash(i) * 40} y={860 - i * 40} width={240} height={36} rx={3} fill={BOOKC[i % 8]} />)}
      <Person x={760} y={790} s={1.1} pose={{...POSE.sit, a1: 70, e1: 60, hd: 30}} fill={C.sil} rim={C.red} />
    </g>
    <g clipPath="url(#tpB)">
      <World w="redsun" id="tpb" lx={540} ly={1200} />
      <circle cx={760} cy={1250} r={130} fill={C.sun} />
      <rect x={-100} y={1700} width={W + 200} height={300} fill={C.navy} />
      <path d="M200 1700 L200 1460 L380 1340 L560 1460 L560 1700Z" fill={C.navy2} stroke={C.gold} strokeWidth={6} />
      <rect x={340} y={1580} width={80} height={120} fill={C.gold} />
      <Person x={720} y={1610} s={1.1} pose={{...POSE.stand, a1: 160, e1: 10}} fill={C.sil} />
    </g>
    <rect x={0} y={956} width={W} height={8} fill={C.red} />
  </g>
);

// cabin: the frame from the opening, finished
const cabin: Scene = (u) => (
  <g>
    <World w="dawn" id="cb" lx={760} ly={700} />
    <Range seed={5} y={1150} amp={300} fill={C.navy2} snow={C.snow} />
    <rect x={-100} y={1350} width={W + 200} height={700} fill={C.navy} />
    <path d="M220 1350 L220 960 L510 760 L800 960 L800 1350Z" fill={C.crim2} />
    <path d="M180 980 L510 720 L840 980" stroke={C.ink} strokeWidth={30} fill="none" />
    <rect x={440} y={1140} width={140} height={210} fill={C.ink3} />
    <rect x={280} y={1020} width={110} height={90} fill="#FFD0A0" opacity={0.9} />
    <rect x={630} y={1020} width={110} height={90} fill="#FFD0A0" opacity={0.9} />
    <Glow id="cbG" x={510} y={1080} r={400} c="#FFB080" o={0.3} />
    <Person x={900} y={1270} s={1.4} f={-1} pose={{...POSE.stand, hd: 10}} fill={C.sil} />
    <Motes u={u} />
  </g>
);

// stage: presenting to a room
const stage: Scene = (u) => (
  <g>
    <World w="crimson" id="st" lx={540} ly={600} />
    <path d="M300 0 L780 0 L1000 1300 L80 1300Z" fill="#FFE2D6" opacity={0.08} />
    <rect x={160} y={360} width={760} height={420} rx={10} fill={C.ink2} />
    <path d="M220 700 L380 600 L520 640 L700 480 L860 420" stroke={C.red2} strokeWidth={10} fill="none" />
    <rect x={-100} y={1150} width={W + 200} height={120} fill={C.ink3} />
    <Person x={680} y={1020} s={1.4} f={-1} pose={{...POSE.stand, a1: 100 + Math.sin(u * 4) * 20, e1: 20}} fill={C.sil} rim={C.paper} />
    {range(14).map((i) => <circle key={i} cx={60 + (i % 7) * 160 + (Math.floor(i / 7) % 2) * 80} cy={1460 + Math.floor(i / 7) * 160 + Math.sin(u * 10 + i) * 6} r={50} fill={C.sil} />)}
    {range(14).map((i) => <rect key={i} x={20 + (i % 7) * 160 + (Math.floor(i / 7) % 2) * 80} y={1500 + Math.floor(i / 7) * 160} width={80} height={140} rx={36} fill={C.sil} />)}
  </g>
);

// finishLine: breaking the tape
const finishLine: Scene = (u) => {
  const k = p(u, 0.2, 0.6, out);
  return (
    <g>
      <World w="snow" id="fl" lx={540} ly={600} />
      <rect x={-100} y={1200} width={W + 200} height={800} fill={C.red} />
      {range(5).map((i) => <rect key={i} x={-100} y={1250 + i * 130} width={W + 200} height={8} fill={C.paper} opacity={0.8} />)}
      <rect x={140} y={700} width={16} height={520} fill={C.slate} />
      <rect x={924} y={700} width={16} height={520} fill={C.slate} />
      <path d={`M150 900 Q${540} ${900 + k * 80} ${lerp(930, 620, k)} ${900 + k * 40}`} stroke={C.paper} strokeWidth={10} fill="none" />
      <path d={`M930 900 Q${760} ${900 + k * 60} ${lerp(930, 640, k)} ${900 + k * 40}`} stroke={C.paper} strokeWidth={10} fill="none" opacity={k} />
      <Person x={lerp(300, 620, u)} y={1040} s={1.8} pose={{...run(u * 14), a1: 150, a2: -150}} fill={C.silN} />
    </g>
  );
};

// gallery: the canvas from earlier — finished, on the wall
const gallery: Scene = (u) => (
  <g>
    <World w="mauve" id="ga" lx={540} ly={500} />
    <Glow id="gaL" x={540} y={500} r={600} c="#FFE2D6" o={0.35} />
    <rect x={200} y={460} width={680} height={820} fill={C.wood} />
    <rect x={230} y={490} width={620} height={760} fill={C.red2} />
    <circle cx={540} cy={760} r={150} fill={C.sun} />
    <circle cx={540} cy={760} r={150} fill="#FFB0A0" opacity={0.3} />
    <path d="M230 1250 L470 900 L560 980 L700 820 L850 1000 L850 1250Z" fill={C.navy} />
    <path d="M470 900 L440 1000 L480 980" fill={C.snow} />
    <rect x={-100} y={1500} width={W + 200} height={500} fill="#2A141E" />
    <Person x={200 + u * 80} y={1440} s={1.3} pose={{...POSE.stand, hd: -10}} fill={C.sil} />
  </g>
);

// growthCurve: hours of practice in, results out — the curve bends
const growthCurve: Scene = (u) => {
  const k = p(u, 0, 0.9, lin);
  const N = 50;
  const pts = range(Math.max(2, Math.floor(k * N))).map((i) => [140 + i * 16, 1460 - Math.pow(i / N, 2.6) * 900]);
  const [lx, ly] = pts[pts.length - 1];
  return (
    <g>
      <World w="ink" id="gc" lx={800} ly={600} />
      {range(7).map((i) => <line key={i} x1={140} y1={560 + i * 150} x2={960} y2={560 + i * 150} stroke={C.ink3} strokeWidth={2} />)}
      <path d={'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L')} stroke={C.red2} strokeWidth={10} fill="none" />
      <circle cx={lx} cy={ly} r={22} fill={C.paper} />
      <Tx x={960} y={1540} s={28} c={C.grey} a="end">PRACTICE →</Tx>
      <Tx x={150} y={520} s={28} c={C.grey} a="start">RESULTS</Tx>
    </g>
  );
};

// shelfFull: callback — the empty shelf, now full of things made
const shelfFull: Scene = (u) => {
  const k = (i: number) => snap(clamp((u - 0.05 - i * 0.07) * 6));
  return (
    <g>
      <World w="ember" id="sf" lx={540} ly={600} />
      <Glow id="sfG" x={540} y={400} r={500} c="#FFD0C0" o={0.35} />
      {range(3).map((i) => <rect key={i} x={120} y={700 + i * 300} width={840} height={24} rx={4} fill={C.wood} />)}
      <g transform={`translate(0 ${(1 - k(0)) * -300})`}><rect x={200} y={560} width={160} height={140} rx={8} fill={C.red} /></g>
      <g transform={`translate(0 ${(1 - k(1)) * -300})`}><circle cx={540} cy={640} r={60} fill={C.gold} /><rect x={530} y={580} width={20} height={20} fill={C.red} /></g>
      <g transform={`translate(0 ${(1 - k(2)) * -300})`}><path d="M720 700 L720 580 L800 540 L880 580 L880 700Z" fill={C.snow} /></g>
      <g transform={`translate(0 ${(1 - k(3)) * -300})`}><rect x={200} y={830} width={260} height={170} rx={8} fill={C.slate} /><Play x={330} y={915} r={40} /></g>
      <g transform={`translate(0 ${(1 - k(4)) * -300})`}><path d="M600 1000 C560 1000 560 900 620 880 L680 860 L700 1000Z" fill="#C4785A" /></g>
      <g transform={`translate(0 ${(1 - k(5)) * -300})`}><rect x={760} y={850} width={30} height={150} fill={C.crim3} /><rect x={800} y={870} width={30} height={130} fill={C.slate2} /><rect x={840} y={840} width={30} height={160} fill={C.red} /></g>
      <g transform={`translate(0 ${(1 - k(6)) * -300})`}><rect x={260} y={1120} width={560} height={180} rx={10} fill={C.paper} /><path d="M300 1260 L420 1200 L520 1220 L640 1160 L780 1140" stroke={C.red} strokeWidth={8} fill="none" /></g>
    </g>
  );
};

// ============================================================ 63–70  THE FINAL REALISATION
// bookClose: the book shuts
const bookClose: Scene = (u) => {
  const k = p(u, 0.1, 0.45, inOut);
  return (
    <g>
      <World w="crimson" id="bc" lx={540} ly={960} />
      <path d="M540 1300 L140 1250 L140 760 L540 820Z" fill="#F4EAE6" />
      <g transform={`translate(540 0) scale(${Math.cos(k * Math.PI)} 1) translate(-540 0)`}>
        <path d="M540 1300 L940 1250 L940 760 L540 820Z" fill={k > 0.5 ? C.crim3 : '#FBF4F1'} />
      </g>
      {k > 0.95 && range(14).map((i) => {
        const q = clamp((u - 0.45) * 2);
        return <circle key={i} cx={540 + (hash(i) - 0.5) * 700 * q} cy={1280 - hash(i + 3) * 200 * q} r={6 + hash(i) * 8} fill={C.paper} opacity={(1 - q) * 0.6} />;
      })}
    </g>
  );
};

// unsave: the SAVED folder empties into the workshop
const unsave: Scene = (u) => {
  const n = Math.round(lerp(1284, 0, p(u, 0.05, 0.7, inOut)));
  return (
    <g>
      <World w="ink" id="us" lx={540} ly={900} />
      <path d="M180 600 L440 600 L490 660 L900 660 L900 1160 L180 1160Z" fill={C.crim2} />
      <Tx x={540} y={930} s={50} c={C.paper}>SAVED</Tx>
      <Tx x={540} y={1040} s={64} c={C.red2}>{n.toLocaleString('en-GB')}</Tx>
      {range(16).map((i) => {
        const q = clamp((u - i * 0.03) * 1.6) % 1;
        return <path key={i} d="M-18 -26 L18 -26 L18 26 L0 12 L-18 26Z" transform={`translate(${540 + (hash(i) - 0.5) * 300} ${1100 + q * 700}) rotate(${q * 200})`} fill={C.paper} opacity={1 - q} />;
      })}
      <rect x={140} y={1720} width={800} height={40} fill={C.wood} />
    </g>
  );
};

// walkOut: through the library doors into the red light
const walkOut: Scene = (u) => (
  <g>
    <World w="ink" id="wo" lx={540} ly={900} />
    {range(2).map((s) => range(10).map((r) => <rect key={`${s}${r}`} x={s ? 760 : 20} y={300 + r * 120} width={300} height={110} fill={BOOKC[(r + s * 3) % 8]} opacity={0.5} />))}
    <rect x={340} y={480} width={400} height={1100} fill={C.red2} />
    <circle cx={540} cy={900} r={170} fill={C.sun} />
    <Glow id="woG" x={540} y={1000} r={600} c={C.red2} o={0.6} />
    <path d="M340 1580 L740 1580 L1100 1920 L-20 1920Z" fill={C.red} opacity={0.3} />
    <Front x={540} y={1640 - u * 120} s={2.2 - u * 0.6} fill={C.sil} arms={8 + Math.sin(u * 10) * 6} legs={7 + Math.sin(u * 10) * 6} />
  </g>
);

// summitStep: the last step onto the peak
const summitStep: Scene = (u) => {
  const k = p(u, 0.1, 0.8, inOut);
  return (
    <g transform={`translate(540 960) scale(${1.25 - 0.25 * k}) translate(-540 -960)`}>
      <Cover u={u} id="ss" sunY={620} fig={false} />
      <Person x={lerp(600, 668, k)} y={lerp(1000, 918, k)} s={0.55} pose={k < 1 ? {...walk(u * 8), sp: 15} : {...POSE.stand, a1: 160}} fill={C.sil} />
    </g>
  );
};

// finale: KNOW MORE. DO MORE.
const finale: Scene = (u) => {
  const a = p(u, 0.15, 0.6, out);
  const b = p(u, 0.75, 1.2, out);
  return (
    <g>
      <Cover u={u} id="fn" sunY={560} />
      <rect x={0} y={1120} width={W} height={800} fill={C.ink} opacity={0.85 * a} />
      <g opacity={a} transform={`translate(${(1 - a) * -60} 0)`}><Tx x={80} y={1350} s={112} a="start" c={C.paper}>KNOW MORE.</Tx></g>
      <g opacity={b} transform={`translate(${(1 - b) * 60} 0)`}><Tx x={80} y={1500} s={112} a="start" c={C.sun}>DO MORE.</Tx></g>
      <rect x={84} y={1550} width={420 * p(u, 1.0, 1.6, inOut)} height={10} fill={C.red} />
      <Motes u={u} />
    </g>
  );
};

export const KScenesB: Record<string, Scene> = {
  bridge, gapDiagram, launch, sled, whiteboard, publish, piano, rain, heavyBag, ridge,
  dive, apply, mosaic, bricks, laps, wheel, constellation, plates, sketches, chain, footprints,
  twoPaths, cabin, stage, finishLine, gallery, growthCurve, shelfFull,
  bookClose, unsave, walkOut, summitStep, finale,
};
void Book; void Tick; void lin;
