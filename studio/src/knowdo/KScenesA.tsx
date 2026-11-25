import React from 'react';
import {inOut, lerp, lin, out, p, run, snap, walk} from '../firsthour/lib';
import {Book, BOOKC, C, Card, Cover, Front, Glow, Grad, H, Motes, Person, Play, POSE, Range, Scene, Screen, Tick, Tx, W, World, clamp, hash, range} from './kit';

// ============================================================ 0–9  THE UNCOMFORTABLE TRUTH
// bookWall: a tiny figure under a towering wall of books
const bookWall: Scene = (u) => {
  const rise = p(u, 0, 0.9, out);
  return (
    <g>
      <World w="ink" id="bw" lx={540} ly={1500} />
      <g transform={`translate(0 ${(1 - rise) * 300})`}>
        {range(18).map((r) => {
          let x = -40;
          return range(14).map((c) => {
            const w = 50 + hash(r * 14 + c) * 40;
            const el = <Book key={`${r}${c}`} x={x} y={1500 - (r + 1) * 92} w={w} h={86} c={BOOKC[(r * 3 + c) % 8]} />;
            x += w + 4;
            return el;
          });
        })}
      </g>
      <Glow id="bwG" x={540} y={1700} r={420} c={C.red} o={0.5} />
      <rect x={-100} y={1500} width={W + 200} height={600} fill={C.ink} />
      <Person x={540} y={1610} s={0.9} pose={{...POSE.stand, hd: -20}} fill={C.sil} rim={C.red2} />
    </g>
  );
};

// videoGlow: a dark room lit only by the lesson on screen
const videoGlow: Scene = (u) => (
  <g>
    <World w="ember" id="vg" lx={540} ly={700} />
    <Screen x={140} y={440} w={800} h={470} glow={1}>
      <rect x={160} y={460} width={760} height={430} rx={10} fill="#2A0E12" />
      <Play x={540} y={675} r={70} />
      <rect x={180} y={860} width={720} height={10} rx={5} fill="#3A2224" />
      <rect x={180} y={860} width={720 * ((u * 0.5) % 1)} height={10} rx={5} fill={C.red} />
    </Screen>
    <path d="M140 910 L940 910 L1200 1920 L-120 1920Z" fill={C.red} opacity={0.08} />
    <Front x={540} y={1700} s={2.6} fill={C.sil} rim={C.red} arms={10} sitX />
  </g>
);

// notesStorm: index cards orbiting a still figure
const notesStorm: Scene = (u) => (
  <g>
    <World w="crimson" id="ns" lx={540} ly={960} />
    {range(22).map((i) => {
      const a = i * 0.9 + u * (0.8 + hash(i) * 0.6);
      const r = 260 + hash(i + 3) * 300;
      return (
        <g key={i} transform={`translate(${540 + Math.cos(a) * r} ${960 + Math.sin(a) * r * 1.3}) rotate(${a * 40})`}>
          <rect x={-60} y={-40} width={120} height={80} rx={4} fill={C.paper} opacity={0.9} />
          <rect x={-46} y={-20} width={80} height={8} rx={4} fill={C.crim2} />
          <rect x={-46} y={0} width={60} height={6} rx={3} fill={C.grey} />
        </g>
      );
    })}
    <Front x={540} y={1180} s={1.6} fill={C.sil} rim={C.red2} arms={14} />
  </g>
);

// builder: someone else is building
const builder: Scene = (u) => {
  const sw = Math.sin(u * 12);
  const n = Math.floor(u * 6);
  return (
    <g>
      <World w="slate" id="bd" lx={760} ly={500} />
      <Range seed={5} y={1150} amp={300} fill={C.navy2} snow={C.snow} />
      <rect x={-100} y={1350} width={W + 200} height={700} fill={C.navy} />
      {range(5).map((i) => <rect key={i} x={240 + i * 130} y={1350 - 520} width={18} height={520} fill={C.gold} opacity={i <= n ? 1 : 0.15} />)}
      {range(4).map((i) => <rect key={i} x={240} y={850 + i * 130} width={540} height={14} fill={C.gold} opacity={i + 2 <= n ? 1 : 0.15} />)}
      <Person x={860} y={1170} s={1.8} f={-1} pose={{...POSE.stand, a1: 110 + sw * 50, e1: 30, sp: 8}} fill={C.silN} rim={C.snow} />
      <rect x={760 - sw * 30} y={890 - sw * 70} width={80} height={24} rx={4} fill={C.grey} transform={`rotate(${sw * 30} 800 900)`} />
    </g>
  );
};

// knowDo: top — the pile of books grows; bottom — the wall rises
const knowDo: Scene = (u) => {
  const n = Math.floor(u * 10);
  return (
    <g>
      <defs>
        <clipPath id="kdT"><rect x={0} y={0} width={W} height={956} /></clipPath>
        <clipPath id="kdB"><rect x={0} y={964} width={W} height={956} /></clipPath>
      </defs>
      <g clipPath="url(#kdT)">
        <World w="ink" id="kda" lx={540} ly={700} />
        {range(n).map((i) => <rect key={i} x={360 + hash(i) * 40} y={860 - i * 46} width={240} height={42} rx={3} fill={BOOKC[i % 8]} />)}
        <Person x={760} y={790} s={1.1} pose={{...POSE.sit, a1: 70, e1: 60, hd: 30}} fill={C.sil} rim={C.red} />
        <Tx x={60} y={120} s={44} c={C.grey} a="start">KNOW</Tx>
      </g>
      <g clipPath="url(#kdB)">
        <World w="slate" id="kdb" lx={540} ly={1500} />
        {range(n * 3).map((i) => <rect key={i} x={250 + (i % 5) * 110 + (Math.floor(i / 5) % 2) * 55} y={1820 - Math.floor(i / 5) * 60} width={104} height={54} rx={4} fill={C.red} stroke={C.navy} strokeWidth={4} />)}
        <Person x={880} y={1700} s={1.1} f={-1} pose={{...POSE.stand, a1: 90 + Math.sin(u * 10) * 30, e1: 20, sp: 15}} fill={C.silN} rim={C.snow} />
        <Tx x={60} y={1080} s={44} c={C.snow} a="start">DO</Tx>
      </g>
      <rect x={0} y={956} width={W} height={8} fill={C.red} />
    </g>
  );
};

// years: the years flip, the pile grows, the results jar stays empty
const years: Scene = (u, d) => {
  const y = 2021 + Math.floor(p(u, 0, d * 0.9, lin) * 5.99);
  return (
    <g>
      <World w="mauve" id="yr" lx={540} ly={700} />
      <Tx x={540} y={560} s={180} c={C.paper}>{y}</Tx>
      {range((y - 2020) * 3).map((i) => <rect key={i} x={170 + hash(i) * 20} y={1500 - i * 40} width={300} height={36} rx={3} fill={BOOKC[i % 8]} />)}
      <path d="M640 1060 L900 1060 L880 1500 L660 1500Z" fill="none" stroke={C.paper} strokeWidth={8} opacity={0.8} />
      <rect x={630} y={1030} width={280} height={34} rx={8} fill={C.paper} opacity={0.8} />
      <Tx x={770} y={1580} s={30} c={C.grey}>RESULTS</Tx>
    </g>
  );
};

// emptyShelf: the shelf for things you made — empty
const emptyShelf: Scene = (u) => (
  <g>
    <World w="ember" id="es" lx={540} ly={600} />
    <Glow id="esG" x={540} y={400} r={500} c="#FFD0C0" o={0.25} />
    {range(3).map((i) => <rect key={i} x={120} y={700 + i * 300} width={840} height={24} rx={4} fill={C.wood} />)}
    <rect x={120} y={500} width={20} height={850} fill={C.wood2} />
    <rect x={940} y={500} width={20} height={850} fill={C.wood2} />
    <Motes u={u} n={30} o={0.6} />
    <Tx x={540} y={1560} s={34} w={500} c={C.grey} f="b">nothing to show</Tx>
  </g>
);

// hourglass: pages, not sand
const hourglass: Scene = (u) => (
  <g>
    <World w="crimson" id="hg" lx={540} ly={960} />
    <path d="M330 440 L750 440 Q750 760 560 950 L560 970 Q750 1160 750 1480 L330 1480 Q330 1160 520 970 L520 950 Q330 760 330 440Z" fill="#FFFFFF" opacity={0.08} stroke={C.paper} strokeWidth={6} />
    <rect x={300} y={410} width={480} height={34} rx={10} fill={C.wood} />
    <rect x={300} y={1476} width={480} height={34} rx={10} fill={C.wood} />
    {range(14).map((i) => {
      const q = (u * 1.4 + i / 14) % 1;
      return <rect key={i} x={530 + Math.sin(i * 3 + q * 9) * 30 * q} y={700 + q * 760} width={34} height={44} rx={2} fill={C.paper} transform={`rotate(${q * 360 + i * 40} ${547 + Math.sin(i * 3) * 30 * q} ${722 + q * 760})`} opacity={0.9} />;
    })}
    <path d={`M360 1470 Q540 ${1330 - u * 60} 720 1470Z`} fill={C.paper} opacity={0.85} />
  </g>
);

// title: the cover
const title: Scene = (u) => {
  const a = p(u, 0.1, 0.6, out);
  const b = p(u, 0.3, 0.8, out);
  return (
    <g>
      <Cover u={u} id="tt" sunY={560} />
      <rect x={0} y={1180} width={W} height={740} fill={C.ink} opacity={0.82 * a} />
      <g opacity={a} transform={`translate(${(1 - a) * -60} 0)`}><Tx x={80} y={1380} s={104} a="start">KNOWING</Tx></g>
      <g opacity={b} transform={`translate(${(1 - b) * 60} 0)`}>
        <Tx x={80} y={1510} s={104} c={C.sun} a="start">ISN'T DOING</Tx>
      </g>
      <rect x={84} y={1560} width={360 * p(u, 0.5, 1.0, inOut)} height={8} fill={C.red} />
    </g>
  );
};

// ============================================================ 9–19  THE ILLUSION OF PROGRESS
// tutorial: playback at 2×, the next video already queued
const tutorial: Scene = (u) => (
  <g>
    <World w="ink" id="tu" lx={540} ly={600} />
    <Screen x={80} y={360} w={920} h={560} glow={1}>
      <rect x={100} y={380} width={880} height={520} rx={10} fill="#22090C" />
      <Play x={540} y={630} r={64} />
      <rect x={120} y={870} width={840} height={10} rx={5} fill="#3A2224" />
      <rect x={120} y={870} width={840 * ((u * 1.2) % 1)} height={10} rx={5} fill={C.red} />
      <rect x={860} y={400} width={100} height={46} rx={10} fill={C.red} />
      <Tx x={910} y={433} s={24} c={C.paper}>2×</Tx>
    </Screen>
    {range(4).map((i) => (
      <g key={i} transform={`translate(${80} ${1000 + i * 200 - (u * 200) % 200})`}>
        <rect width={300} height={170} rx={10} fill={C.crim2} />
        <Play x={150} y={85} r={30} c={C.red2} />
        <rect x={330} y={40} width={500} height={24} rx={12} fill={C.grey2} />
        <rect x={330} y={90} width={360} height={18} rx={9} fill={C.ink3} />
      </g>
    ))}
  </g>
);

// feed: a feed of lessons flicked past
const feed: Scene = (u) => {
  const off = (u * 2600) % 520;
  return (
    <g>
      <World w="mauve" id="fd" lx={540} ly={900} />
      <rect x={250} y={260} width={580} height={1220} rx={70} fill={C.ink} />
      <defs><clipPath id="fdC"><rect x={276} y={300} width={528} height={1140} rx={50} /></clipPath></defs>
      <g clipPath="url(#fdC)">
        {range(5).map((i) => (
          <g key={i} transform={`translate(276 ${300 + i * 520 - off})`}>
            <rect width={528} height={500} fill={[C.crim2, C.slate, C.crim3, C.navy2, C.mauve][i % 5]} />
            <Tx x={40} y={120} s={44} a="start">{['7 HABITS', 'MINDSET', 'THE PLAN', '5 RULES', 'FOCUS'][i % 5]}</Tx>
            <rect x={40} y={160} width={380} height={18} rx={9} fill={C.paper} opacity={0.5} />
            <path d={`M460 380 l18 0 l0 50 l-9 -10 l-9 10Z`} fill={C.paper} />
          </g>
        ))}
      </g>
      <Front x={540} y={1900} s={2.3} fill={C.sil} arms={30} />
    </g>
  );
};

// saved: bookmarks pouring into a SAVED folder that overflows
const saved: Scene = (u) => {
  const n = Math.floor(lerp(1180, 1284, clamp(u * 1.2)));
  return (
    <g>
      <World w="crimson" id="sv" lx={540} ly={900} />
      {range(24).map((i) => {
        const q = (u * 1.6 + hash(i)) % 1;
        return <path key={i} d="M-18 -26 L18 -26 L18 26 L0 12 L-18 26Z" transform={`translate(${300 + hash(i + 2) * 480} ${200 + q * 900}) rotate(${hash(i) * 60 - 30})`} fill={i % 3 ? C.paper : C.red2} opacity={1 - q * 0.5} />;
      })}
      <path d="M180 1000 L440 1000 L490 1060 L900 1060 L900 1560 L180 1560Z" fill={C.red} />
      <path d="M180 1110 L900 1110 L860 1560 L220 1560Z" fill={C.scar} />
      <Tx x={540} y={1330} s={56} c={C.paper}>SAVED</Tx>
      <Tx x={540} y={1440} s={64} c={C.paper}>{n.toLocaleString('en-GB')}</Tx>
    </g>
  );
};

// highlight: every line highlighted
const highlight: Scene = (u) => (
  <g>
    <World w="snow" id="hl" lx={540} ly={700} />
    <g transform="rotate(-5 540 960)">
      <rect x={120} y={380} width={840} height={1160} rx={8} fill="#FBFAF7" />
      {range(15).map((i) => {
        const k = clamp(u * 2.6 - i * 0.16);
        const w = 620 + hash(i) * 120;
        return (
          <g key={i}>
            <rect x={190} y={470 + i * 66} width={w * k} height={36} fill={C.red2} opacity={0.35} />
            <rect x={200} y={482 + i * 66} width={w - 20} height={12} rx={6} fill={C.navy} opacity={0.75} />
          </g>
        );
      })}
    </g>
  </g>
);

// planBoard: the board of plans, strings multiplying
const planBoard: Scene = (u) => {
  const pins = range(12).map((i) => [180 + hash(i) * 720, 420 + hash(i + 7) * 1000]);
  const n = Math.floor(u * 16);
  return (
    <g>
      <World w="ember" id="pb" lx={540} ly={800} />
      <rect x={100} y={340} width={880} height={1180} rx={8} fill="#3A1A16" />
      {range(Math.min(n, 18)).map((i) => {
        const a = pins[i % 12];
        const b = pins[(i * 5 + 3) % 12];
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.red2} strokeWidth={4} />;
      })}
      {pins.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 70} y={y - 48} width={140} height={96} rx={3} fill={i % 3 ? C.paper : '#F2D2C2'} transform={`rotate(${(hash(i + 1) - 0.5) * 12} ${x} ${y})`} />
          <circle cx={x} cy={y - 40} r={10} fill={C.red} />
        </g>
      ))}
    </g>
  );
};

// todo: a list that scrolls forever, nothing ticked
const todo: Scene = (u) => {
  const off = (u * 700) % 110;
  return (
    <g>
      <World w="slate" id="td" lx={540} ly={600} />
      <rect x={140} y={300} width={800} height={1320} rx={20} fill={C.snow2} />
      <defs><clipPath id="tdC"><rect x={140} y={300} width={800} height={1320} rx={20} /></clipPath></defs>
      <g clipPath="url(#tdC)">
        {range(14).map((i) => (
          <g key={i} transform={`translate(0 ${340 + i * 110 - off})`}>
            <rect x={190} y={0} width={46} height={46} rx={8} fill="none" stroke={C.slate} strokeWidth={5} />
            <rect x={270} y={14} width={420 + hash(i + Math.floor(u * 7)) * 180} height={20} rx={10} fill={C.navy} opacity={0.7} />
          </g>
        ))}
      </g>
      <Tx x={540} y={1720} s={40} c={C.snow}>{`${42 + Math.floor(u * 30)} TASKS`}</Tx>
    </g>
  );
};

// podcast: headphones on, walking through the city, listening
const podcast: Scene = (u) => (
  <g>
    <World w="dawn" id="pd" lx={540} ly={900} />
    {range(8).map((i) => <rect key={i} x={((i * 170 - u * 200) % 1360 + 1360) % 1360 - 200} y={700 - hash(i) * 300} width={150} height={1000} fill={C.navy} opacity={0.75} />)}
    <rect x={-100} y={1400} width={W + 200} height={600} fill={C.navy} />
    {range(4).map((i) => <circle key={i} cx={560} cy={1010} r={60 + ((u * 200 + i * 50) % 200)} fill="none" stroke={C.paper} strokeWidth={3} opacity={0.5 - ((u * 200 + i * 50) % 200) / 400} />)}
    <Person x={540} y={1240} s={1.7} pose={walk(u * 8)} fill={C.sil} />
    <path d="M520 1000 Q540 960 580 990" stroke={C.red2} strokeWidth={8} fill="none" />
  </g>
);

// treadmill: running hard, going nowhere
const treadmill: Scene = (u) => (
  <g>
    <World w="crimson" id="tm" lx={540} ly={900} />
    <rect x={180} y={1300} width={720} height={60} rx={20} fill={C.ink3} />
    {range(12).map((i) => <rect key={i} x={200 + ((i * 60 + u * 600) % 680)} y={1306} width={30} height={48} fill={C.grey2} opacity={0.6} />)}
    <path d="M820 1300 L880 900 L940 900" stroke={C.grey} strokeWidth={14} fill="none" strokeLinecap="round" />
    <rect x={860} y={860} width={140} height={60} rx={10} fill={C.ink} />
    <Tx x={930} y={902} s={26} c={C.red2}>0.0 km</Tx>
    <Person x={520} y={1120} s={1.6} pose={run(u * 14)} fill={C.sil} rim={C.red2} />
  </g>
);

// almost: the map — the flag keeps sliding away
const almost: Scene = (u) => {
  const dot = lerp(200, 700, clamp(u * 1.2));
  const flag = 760 + u * 300;
  return (
    <g>
      <World w="snow" id="al" lx={540} ly={800} />
      <path d={`M120 1100 C400 900 600 1300 ${flag + 100} 1000`} stroke={C.slate} strokeWidth={10} fill="none" strokeDasharray="30 20" />
      <circle cx={dot} cy={1100 - Math.sin((dot - 120) / 300) * 80} r={26} fill={C.red} />
      <line x1={flag} y1={1000} x2={flag} y2={820} stroke={C.navy} strokeWidth={8} />
      <path d={`M${flag} 820 l90 30 l-90 30Z`} fill={C.red} />
      <Tx x={540} y={1400} s={40} c={C.navy}>ALMOST THERE</Tx>
    </g>
  );
};

// ============================================================ 19–30  NOTHING CHANGES
// infoVsProgress: two lines — one soars, one flat
const infoVsProgress: Scene = (u) => {
  const k = p(u, 0.05, 0.85, lin);
  const N = 40;
  const pa = range(Math.max(2, Math.floor(k * N))).map((i) => `${140 + i * 20} ${1400 - Math.pow(i / N, 1.6) * 800}`).join(' L');
  const pb = range(Math.max(2, Math.floor(k * N))).map((i) => `${140 + i * 20} ${1400 - i * 0.6}`).join(' L');
  return (
    <g>
      <World w="ink" id="ip" lx={540} ly={900} />
      <line x1={140} y1={1410} x2={960} y2={1410} stroke={C.grey2} strokeWidth={4} />
      <path d={'M' + pa} stroke={C.paper} strokeWidth={9} fill="none" />
      <path d={'M' + pb} stroke={C.red2} strokeWidth={9} fill="none" />
      <Tx x={150} y={560} s={36} c={C.paper} a="start" o={k}>INFORMATION</Tx>
      <Tx x={150} y={1500} s={36} c={C.red2} a="start">PROGRESS</Tx>
    </g>
  );
};

// blueprint: a perfect plan, rolled up, gathering dust
const blueprint: Scene = (u) => (
  <g>
    <World w="slate" id="bp" lx={540} ly={800} />
    <rect x={140} y={520} width={800} height={600} rx={6} fill="#1E3A6A" />
    {range(10).map((i) => <line key={i} x1={140} y1={520 + i * 60} x2={940} y2={520 + i * 60} stroke={C.snow} strokeWidth={1} opacity={0.25} />)}
    <path d="M260 1000 L260 700 L540 600 L820 700 L820 1000Z M420 1000 L420 840 L560 840 L560 1000" stroke={C.snow} strokeWidth={6} fill="none" />
    <path d={`M140 1120 L940 1120 L940 ${1120 + 40 + u * 20} Q540 ${1160 + u * 20} 140 ${1160 + u * 20}Z`} fill="#16305A" />
    <Motes u={u} c={C.snow} n={30} o={0.5} />
    <path d="M140 520 L260 520 Q200 560 140 640Z" stroke={C.snow} strokeWidth={2} fill="none" opacity={0.5} />
    <Tx x={540} y={1340} s={34} w={500} c={C.snow} f="b">planned · never built</Tx>
  </g>
);

// canvas: sketch lines only, the brush put down
const canvas: Scene = (u) => (
  <g>
    <World w="mauve" id="cv" lx={540} ly={700} />
    <path d="M360 1600 L520 520 M720 1600 L560 520 M540 540 L540 1600" stroke={C.wood} strokeWidth={18} strokeLinecap="round" />
    <rect x={260} y={560} width={560} height={700} rx={6} fill="#F4EDE8" />
    <path d="M330 1100 Q450 820 540 900 Q640 980 740 760" stroke={C.grey} strokeWidth={4} fill="none" strokeDasharray="12 10" />
    <circle cx={600} cy={720} r={60} stroke={C.grey} strokeWidth={4} fill="none" strokeDasharray="10 8" />
    <rect x={620} y={1580} width={200} height={16} rx={8} fill={C.wood2} transform={`rotate(${8 + Math.sin(u) * 2} 720 1588)`} />
    <rect x={800} y={1570} width={40} height={34} rx={6} fill={C.red} />
  </g>
);

// guitar: in the corner, a tag still on it
const guitar: Scene = (u) => (
  <g>
    <World w="ember" id="gt" lx={700} ly={700} />
    <g transform={`rotate(${-14 + Math.sin(u * 2) * 0.5} 600 1400)`}>
      <rect x={570} y={400} width={60} height={620} rx={10} fill={C.wood2} />
      <rect x={550} y={340} width={100} height={110} rx={14} fill={C.wood2} />
      <path d="M600 1000 C420 1000 400 1180 470 1240 C380 1330 420 1560 600 1560 C780 1560 820 1330 730 1240 C800 1180 780 1000 600 1000Z" fill={C.crim3} />
      <circle cx={600} cy={1250} r={60} fill={C.ink} />
      {range(6).map((i) => <line key={i} x1={580 + i * 8} y1={360} x2={580 + i * 8} y2={1450} stroke={C.paper} strokeWidth={1.5} opacity={0.6} />)}
    </g>
    <path d="M640 520 L760 600" stroke={C.paper} strokeWidth={3} />
    <rect x={740} y={590} width={110} height={70} rx={8} fill={C.paper} transform="rotate(20 795 625)" />
    <Motes u={u} n={24} o={0.6} />
  </g>
);

// stairs: every step understood — standing at the bottom
const stepsKnown: Scene = (u) => (
  <g>
    <World w="crimson" id="sk" lx={800} ly={500} />
    {range(7).map((i) => {
      const k = clamp(u * 4 - i * 0.4);
      return (
        <g key={i}>
          <rect x={260 + i * 110} y={1500 - (i + 1) * 120} width={2000} height={120} fill={i % 2 ? '#3A0C10' : '#4A1014'} />
          <Tx x={310 + i * 110} y={1460 - i * 120} s={34} c={C.paper} o={k}>{i + 1}</Tx>
          <rect x={260 + i * 110} y={1500 - (i + 1) * 120} width={110} height={6} fill={C.red2} opacity={k} />
        </g>
      );
    })}
    <rect x={-100} y={1500} width={W + 200} height={500} fill="#1A0606" />
    <Person x={160} y={1410} s={1.1} pose={{...POSE.stand, hd: -25}} fill={C.sil} rim={C.red2} />
  </g>
);

// doors: opportunities sliding past
const doors: Scene = (u) => (
  <g>
    <World w="ink" id="dr" lx={540} ly={900} />
    <rect x={-100} y={1400} width={W + 200} height={600} fill={C.ink3} />
    {range(6).map((i) => {
      const x = ((i * 380 - u * 700) % 2280 + 2280) % 2280 - 400;
      return (
        <g key={i}>
          <rect x={x} y={760} width={280} height={640} fill="#FFE2D6" opacity={0.9} />
          <Glow id={`drG${i}`} x={x + 140} y={1080} r={260} c={C.sun} o={0.35} />
          <rect x={x - 20} y={740} width={320} height={660} fill="none" stroke={C.crim2} strokeWidth={24} />
        </g>
      );
    })}
    <Person x={540} y={1300} s={1.3} pose={{...POSE.stand, hd: 20}} fill={C.sil} rim={C.red} />
  </g>
);

// boat: the boat leaves the dock
const boat: Scene = (u) => {
  const bx = 600 + p(u, 0.1, 1, inOut) * 500;
  return (
    <g>
      <World w="dawn" id="bo" lx={760} ly={900} />
      <circle cx={760} cy={980} r={130} fill="#F7A07A" opacity={0.9} />
      <rect x={-100} y={1050} width={W + 200} height={900} fill={C.navy} />
      {range(8).map((i) => <rect key={i} x={((i * 150 + u * 40) % 1200) - 60} y={1110 + i * 80} width={120} height={6} rx={3} fill="#F7A07A" opacity={0.35} />)}
      <g transform={`translate(${bx} 1060)`}>
        <path d="M-120 0 L120 0 L90 50 L-90 50Z" fill={C.sil} />
        <path d="M0 0 L0 -220 L110 -10Z" fill={C.paper} opacity={0.9} />
      </g>
      <rect x={-100} y={1150} width={480} height={30} fill={C.wood2} />
      {range(4).map((i) => <rect key={i} x={i * 110} y={1150} width={16} height={200} fill={C.wood2} />)}
      <Person x={300} y={1040} s={1.2} pose={{...POSE.stand, a1: 80, e1: 0, hd: -5}} fill={C.sil} />
    </g>
  );
};

// firstStep: someone takes the first one
const firstStep: Scene = (u) => {
  const k = p(u, 0.15, 0.7, inOut);
  return (
    <g>
      <World w="snow" id="fs" lx={540} ly={700} />
      <rect x={560} y={1200} width={700} height={140} fill={C.slate} />
      <rect x={-100} y={1340} width={W + 200} height={700} fill={C.slate2} />
      <ellipse cx={680} cy={1200} rx={140 * k} ry={24 * k} fill={C.red2} opacity={0.5} />
      <Person x={lerp(420, 640, k)} y={lerp(1150, 1030, k)} s={1.7} pose={k < 1 ? {...walk(k * 3.2), t1: 50 * (1 - k) + 10} : POSE.stand} fill={C.silN} />
    </g>
  );
};

// gap: KNOW on one cliff, DO on the other
const gap: Scene = (u) => (
  <g>
    <World w="slate" id="gp" lx={540} ly={600} />
    <path d="M-100 1100 L420 1100 L380 1920 L-100 1920Z" fill={C.navy} />
    <path d="M660 1100 L1180 1100 L1180 1920 L700 1920Z" fill={C.navy} />
    <Glow id="gpG" x={540} y={1800} r={240} c={C.red} o={0.5} />
    <Tx x={200} y={1220} s={46} c={C.snow}>KNOW</Tx>
    <Tx x={900} y={1220} s={46} c={C.red2}>DO</Tx>
    <Person x={330} y={1010} s={1.0} pose={{...POSE.stand, hd: 15}} fill={C.sil} rim={C.snow} />
    <path d="M420 1100 Q540 1160 660 1100" stroke={C.red2} strokeWidth={5} fill="none" strokeDasharray="16 14" strokeDashoffset={u * 80} />
  </g>
);

// plank: another person walks straight across
const plank: Scene = (u) => {
  const k = p(u, 0.05, 0.95, lin);
  return (
    <g>
      <World w="redsun" id="pk" lx={540} ly={600} />
      <circle cx={540} cy={560} r={200} fill={C.sun} />
      <path d="M-100 1100 L420 1100 L380 1920 L-100 1920Z" fill={C.navy} />
      <path d="M660 1100 L1180 1100 L1180 1920 L700 1920Z" fill={C.navy} />
      <rect x={380} y={1090} width={320} height={22} rx={4} fill={C.wood} />
      <Person x={lerp(240, 860, k)} y={1000} s={1.0} pose={walk(u * 8)} fill={C.sil} />
    </g>
  );
};

export const KScenesA: Record<string, Scene> = {
  bookWall, videoGlow, notesStorm, builder, knowDo, years, emptyShelf, hourglass, title,
  tutorial, feed, saved, highlight, planBoard, todo, podcast, treadmill, almost,
  infoVsProgress, blueprint, canvas, guitar, stepsKnown, doors, boat, firstStep, gap, plank,
};
void Card; void Grad; void H; void Tick; void snap;
