import React from 'react';
import {inOut, lerp, lin, out, p, run, snap, walk} from '../firsthour/lib';
import {C, Card, Cover, Front, Glow, LG, Motes, Person, POSE, Range, Scene, Tick, Tx, W, World, clamp, hash, range} from './kit';

const SunDef: React.FC<{id: string}> = ({id}) => <defs><LG id={id} stops={[[0, C.sun1], [0.55, C.sun2], [1, C.sun3]]} /></defs>;
const NODES = ['AVOID', 'RELIEF', 'FRUSTRATION', 'NEW INTENTION'];

/** the cycle: four stations on a ring, a marker travelling ever faster */
const Cycle: React.FC<{u: number; speed: number; id: string; trail?: number; crack?: number}> = ({u, speed, id, trail = 0, crack = 0}) => {
  const a = (u * speed * Math.PI * 2) % (Math.PI * 2) - Math.PI / 2;
  const R = 330;
  return (
    <g>
      <circle cx={540} cy={980} r={R} fill="none" stroke={C.edge} strokeWidth={14} strokeDasharray={crack > 0 ? `${2073 * (1 - crack * 0.15)} 400` : undefined} />
      {trail > 0 && range(14).map((i) => {
        const b = a - i * 0.08 * trail;
        return <circle key={i} cx={540 + Math.cos(b) * R} cy={980 + Math.sin(b) * R} r={22 - i * 1.2} fill={C.sun2} opacity={(1 - i / 14) * 0.7} />;
      })}
      {NODES.map((n, i) => {
        const b = (i / 4) * Math.PI * 2 - Math.PI / 2;
        const near = Math.abs(((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.5;
        const x = 540 + Math.cos(b) * R;
        const y = 980 + Math.sin(b) * R;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={near ? 40 : 30} fill={near ? C.light : C.card} stroke={C.edge} strokeWidth={3} />
            <Tx x={x} y={y + (i === 0 ? -66 : 92)} s={i === 3 ? 26 : 30} c={near ? C.light : C.grey}>{n}</Tx>
          </g>
        );
      })}
      <circle cx={540 + Math.cos(a) * R} cy={980 + Math.sin(a) * R} r={24} fill={C.sun2} />
      <defs><LG id={`${id}x`} stops={[[0, C.sun1], [1, C.sun3]]} /></defs>
    </g>
  );
};

// ============================================================ 30–41  THE CYCLE
const cycle1: Scene = (u) => (
  <g>
    <World w="char" id="c1" lx={540} ly={980} />
    <Cycle u={u} speed={0.5} id="c1c" />
  </g>
);

// avoidTask: the folder closed, pushed away
const avoidTask: Scene = (u) => {
  const k = p(u, 0.15, 0.6, inOut);
  return (
    <g>
      <World w="steel" id="at" lx={540} ly={700} />
      <rect x={60} y={1200} width={960} height={30} rx={6} fill={C.m3} />
      <g transform={`translate(${k * 360} ${-k * 20}) rotate(${k * 12} 400 1100)`}>
        <rect x={220} y={940} width={420} height={260} rx={10} fill={C.sun3} />
        <path d="M220 940 L330 940 L360 900 L640 900 L640 940Z" fill={C.ember} />
        <Tx x={430} y={1090} s={34} c={C.white}>THE TASK</Tx>
      </g>
      <Person x={260} y={1380} s={1.7} f={-1} pose={{...walk(u * 6), sp: -4}} fill={C.sil} o={k} />
    </g>
  );
};

// relief: the exhale — warm, easy, brief
const relief: Scene = (u) => {
  const k = p(u, 0.05, 0.5, out);
  return (
    <g>
      <World w="dusk" id="rl" lx={540} ly={800} />
      <Glow id="rlG" x={540} y={900} r={600} c={C.sun1} o={0.4 * k} />
      <rect x={140} y={1100} width={800} height={220} rx={60} fill={C.m3} />
      <Front x={540} y={1200} s={1.8} fill={C.sil} sitX />
      <rect x={220} y={500} width={640} height={60} rx={30} fill={C.char} opacity={0.7} />
      <rect x={230} y={510} width={620 * k} height={40} rx={20} fill={C.sun2} />
      <Tx x={540} y={470} s={30} c={C.light}>RELIEF</Tx>
    </g>
  );
};

// frustration: the warmth drains to grey; the clock is still running
const frustration: Scene = (u) => {
  const k = p(u, 0.05, 0.8, inOut);
  return (
    <g>
      <World w="fog" id="fr" lx={540} ly={800} />
      <rect x={220} y={500} width={640} height={60} rx={30} fill={C.char} opacity={0.7} />
      <rect x={230} y={510} width={620 * (1 - k)} height={40} rx={20} fill={C.sun2} />
      <Tx x={540} y={470} s={30} c={C.char}>RELIEF</Tx>
      <g transform="translate(540 1050)">
        <circle r={240} fill={C.light} stroke={C.char} strokeWidth={16} />
        {range(12).map((i) => <rect key={i} x={-4} y={-220} width={8} height={30} fill={C.char} transform={`rotate(${i * 30})`} />)}
        <rect x={-8} y={-190} width={16} height={190} rx={8} fill={C.sun3} transform={`rotate(${u * 900})`} />
        <rect x={-10} y={-120} width={20} height={120} rx={10} fill={C.char} transform={`rotate(${u * 75 + 200})`} />
      </g>
    </g>
  );
};

// renew: a new note on the wall — "this time"
const renew: Scene = (u) => {
  const k = p(u, 0.1, 0.45, snap);
  return (
    <g>
      <World w="ember" id="rn" lx={540} ly={700} />
      {range(5).map((i) => <rect key={i} x={160 + (i % 3) * 260} y={480 + Math.floor(i / 3) * 340} width={220} height={220} rx={4} fill={C.edge} opacity={0.6} transform={`rotate(${(hash(i) - 0.5) * 16} ${270 + (i % 3) * 260} ${590 + Math.floor(i / 3) * 340})`} />)}
      <g transform={`translate(540 1150) scale(${k}) rotate(-4)`}>
        <rect x={-200} y={-180} width={400} height={360} rx={4} fill={C.sun1} />
        <Tx x={0} y={-20} s={50} w={700} c={C.char}>THIS</Tx>
        <Tx x={0} y={60} s={50} w={700} c={C.char}>TIME.</Tx>
      </g>
    </g>
  );
};

const cycle2: Scene = (u) => (
  <g>
    <World w="night" id="c2" lx={540} ly={980} />
    <Cycle u={u} speed={1.6} id="c2c" trail={1} />
  </g>
);

// carousel: running in circles on a ring track (seen from above)
const carousel: Scene = (u) => {
  const a = u * 6;
  return (
    <g>
      <World w="steel" id="cr" lx={540} ly={960} />
      <ellipse cx={540} cy={960} rx={420} ry={420} fill="none" stroke={C.ember} strokeWidth={120} />
      {range(3).map((i) => <ellipse key={i} cx={540} cy={960} rx={380 + i * 40} ry={380 + i * 40} fill="none" stroke={C.light} strokeWidth={3} opacity={0.5} />)}
      {range(6).map((i) => {
        const b = a - i * 0.12;
        return <circle key={i} cx={540 + Math.cos(b) * 420} cy={960 + Math.sin(b) * 420} r={26 - i * 3} fill={C.sil} opacity={1 - i * 0.15} />;
      })}
      <Tx x={540} y={985} s={70} w={800} c={C.light}>{`LAP ${Math.floor(u * 6 / (Math.PI * 2)) + 7}`}</Tx>
    </g>
  );
};

// record: the needle stuck in the same groove
const record: Scene = (u) => {
  const skip = Math.floor(u * 6) % 2;
  return (
    <g>
      <World w="char" id="rc" lx={540} ly={900} />
      <g transform={`translate(540 960) rotate(${u * 400})`}>
        <circle r={400} fill="#0E0E10" />
        {range(14).map((i) => <circle key={i} r={140 + i * 18} fill="none" stroke="#2A2A2E" strokeWidth={2} />)}
        <circle r={120} fill={C.sun3} />
        <circle r={14} fill={C.char} />
        <path d="M0 -380 A380 380 0 0 1 120 -360" stroke={C.light} strokeWidth={4} fill="none" opacity={0.3} />
      </g>
      <g transform={`rotate(${skip ? 1.5 : 0} 920 420)`}>
        <line x1={920} y1={420} x2={720 + skip * 8} y2={760} stroke={C.m1} strokeWidth={14} strokeLinecap="round" />
        <rect x={680 + skip * 8} y={740} width={60} height={40} rx={6} fill={C.m1} />
        <circle cx={920} cy={420} r={40} fill={C.m2} />
      </g>
    </g>
  );
};

// corridor: identical doors, endlessly
const corridor: Scene = (u) => (
  <g>
    <World w="fog" id="co" lx={540} ly={900} />
    {range(9).map((i) => {
      const z = ((i + u * 3) % 9) / 9;
      const s = 1 / (1 + (1 - z) * 6);
      const w = 1080 * s * 3;
      return (
        <g key={i} opacity={clamp(z * 2)}>
          <rect x={540 - w / 2} y={960 - w * 0.9} width={w} height={w * 1.8} fill="none" stroke={C.m3} strokeWidth={10 * s * 3} />
          <rect x={540 - w * 0.18} y={960 - w * 0.6} width={w * 0.36} height={w * 1.5} fill={C.m2} opacity={0.6} />
        </g>
      );
    })}
    <Person x={540} y={1500} s={1.2} pose={walk(u * 9)} fill={C.sil} />
  </g>
);

const cycle3: Scene = (u, d) => {
  const crack = p(u, d * 0.55, d * 0.9, snap);
  return (
    <g>
      <World w="ember" id="c3" lx={540} ly={980} />
      <Cycle u={u} speed={3.6} id="c3c" trail={2} crack={crack} />
      {crack > 0 && <rect x={720} y={560} width={60 * crack} height={300} fill={C.sun2} transform="rotate(35 750 710)" />}
    </g>
  );
};

// ringBreak: the loop cracks open and straightens out
const ringBreak: Scene = (u) => {
  const k = p(u, 0.05, 0.85, inOut);
  const N = 80;
  const pts = range(N + 1).map((i) => {
    const t = i / N;
    const a = -Math.PI / 2 + 0.25 + t * (Math.PI * 2 - 0.5);
    const cx = 540 + Math.cos(a) * 330;
    const cy = 980 + Math.sin(a) * 330;
    return [lerp(cx, 140 + t * 800, k), lerp(cy, 980, k)];
  });
  return (
    <g>
      <World w="dawn" id="rb" lx={900} ly={980} />
      <path d={'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} stroke={k > 0.6 ? C.char : C.edge} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={pts[N][0]} cy={pts[N][1]} r={26} fill={C.sun3} />
    </g>
  );
};

// ============================================================ 41–53  BREAK THE PATTERN
// spotlight: awareness — the worn loop of footprints lit from above
const spotlight: Scene = (u) => {
  const on = p(u, 0.1, 0.35, out);
  return (
    <g>
      <World w="char" id="sp" lx={540} ly={1100} />
      <ellipse cx={540} cy={1150} rx={460} ry={460} fill="#FFFFFF" opacity={0.1 * on} />
      <Glow id="spG" x={540} y={1150} r={500} c="#FFFFFF" o={0.35 * on} />
      {range(24).map((i) => {
        const a = (i / 24) * Math.PI * 2;
        return <ellipse key={i} cx={540 + Math.cos(a) * 320} cy={1150 + Math.sin(a) * 320} rx={14} ry={24} fill={C.light} opacity={0.15 + 0.6 * on} transform={`rotate(${(a * 180) / Math.PI} ${540 + Math.cos(a) * 320} ${1150 + Math.sin(a) * 320})`} />;
      })}
      <circle cx={540} cy={1150} r={50} fill={C.sil} />
      <ellipse cx={540} cy={1210} rx={80} ry={36} fill={C.sil} />
    </g>
  );
};

// triggers: a day's timeline, the trigger points marked
const triggers: Scene = (u) => {
  const T = [[0.28, 'TIRED'], [0.55, 'BORED'], [0.82, 'STRESSED']] as [number, string][];
  return (
    <g>
      <World w="steel" id="trg" lx={540} ly={900} />
      <line x1={120} y1={1000} x2={960} y2={1000} stroke={C.light} strokeWidth={6} />
      {range(9).map((i) => <line key={i} x1={120 + i * 105} y1={985} x2={120 + i * 105} y2={1015} stroke={C.light} strokeWidth={3} />)}
      <Tx x={120} y={1070} s={26} c={C.grey} a="start" f="t" w={500}>07:00</Tx>
      <Tx x={960} y={1070} s={26} c={C.grey} a="end" f="t" w={500}>23:00</Tx>
      <circle cx={120 + 840 * clamp(u * 1.1)} cy={1000} r={16} fill={C.light} />
      {T.map(([x, l], i) => {
        const k = snap(clamp((u * 1.1 - x) * 6));
        return (
          <g key={i} transform={`translate(${120 + 840 * x} 1000)`}>
            <circle r={36 * k} fill="none" stroke={C.sun2} strokeWidth={6} />
            <line x1={0} y1={-40} x2={0} y2={-160 - (i % 2) * 80} stroke={C.sun2} strokeWidth={3} opacity={k} />
            <rect x={-110} y={-230 - (i % 2) * 80} width={220} height={70} rx={8} fill={C.char} opacity={k} />
            <Tx x={0} y={-184 - (i % 2) * 80} s={28} c={C.sun1} o={k}>{l}</Tx>
          </g>
        );
      })}
    </g>
  );
};

// fork: the worn grey path, or the deliberate warm one
const fork: Scene = (u) => {
  const k = p(u, 0.3, 0.95, inOut);
  return (
    <g>
      <World w="mist" id="fk" lx={800} ly={600} />
      <SunDef id="fkS" />
      <circle cx={860} cy={640} r={120} fill="url(#fkS)" />
      <Range seed={8} y={900} amp={260} fill={C.m1} />
      <path d="M440 1920 L520 1300 L200 900 L120 900 L440 1300 L380 1920Z" fill={C.m2} />
      <path d="M560 1920 L560 1300 L860 860 L920 880 L620 1300 L660 1920Z" fill="#F1E2C8" />
      <Person x={lerp(520, 700, k)} y={lerp(1600, 1150, k)} s={lerp(1.6, 1.0, k)} pose={walk(u * 8)} fill={C.sil} />
    </g>
  );
};

// startTask: callback — the folder pulled back and opened
const startTask: Scene = (u) => {
  const k = p(u, 0.1, 0.5, inOut);
  return (
    <g>
      <World w="dawn" id="st2" lx={540} ly={700} />
      <rect x={60} y={1200} width={960} height={30} rx={6} fill={C.m3} />
      <g transform={`translate(${(1 - k) * 360} 0)`}>
        <rect x={220} y={940} width={420} height={260} rx={10} fill={C.sun3} />
        <path d={`M220 940 L640 940 L${640 - k * 40} ${940 - k * 240} L${220 + k * 40} ${940 - k * 240}Z`} fill={C.light} opacity={k} />
        {k > 0.8 && range(3).map((i) => <rect key={i} x={300} y={760 + i * 40} width={260 - i * 40} height={14} rx={7} fill={C.char} />)}
      </g>
      <Person x={860} y={1380} s={1.7} f={-1} pose={{...POSE.stand, a1: 70, e1: 30}} fill={C.sil} />
    </g>
  );
};

// backOnTrack: missed one — then straight back to it
const backOnTrack: Scene = (u) => (
  <g>
    <World w="steel" id="bt" lx={540} ly={500} />
    {['M', 'T', 'W', 'T', 'F'].map((dd, i) => {
      const k = clamp(u * 5 - i * 0.7);
      return (
        <g key={i} transform={`translate(${120 + i * 180} 420)`}>
          <rect width={150} height={150} rx={12} fill={C.card} stroke={C.edge} strokeWidth={2} />
          <Tx x={75} y={-20} s={28} c={C.grey}>{dd}</Tx>
          {i === 1 ? <Tx x={75} y={100} s={70} w={800} c={C.grey}>—</Tx> : <Tick x={75} y={70} s={1.3} k={k} />}
        </g>
      );
    })}
    <rect x={-100} y={1200} width={W + 200} height={800} fill={C.ember} />
    {range(4).map((i) => <rect key={i} x={-100} y={1260 + i * 160} width={W + 200} height={6} fill={C.light} opacity={0.6} />)}
    <Person x={200 + u * 600} y={1120} s={1.6} pose={run(u * 13)} fill={C.sil} />
  </g>
);

// unplug: the distraction unplugged; the screen goes dark
const unplug: Scene = (u) => {
  const k = p(u, 0.2, 0.45, snap);
  return (
    <g>
      <World w="char" id="up" lx={540} ly={800} />
      <rect x={120} y={420} width={840} height={500} rx={16} fill="#1A1E2C" />
      <rect x={140} y={440} width={800} height={460} rx={10} fill="#5A7ABF" opacity={0.7 * (1 - k)} />
      <path d={`M540 920 L540 1200 Q540 1300 ${lerp(640, 900, k)} 1300`} stroke={C.m2} strokeWidth={12} fill="none" />
      <rect x={lerp(620, 880, k)} y={1280} width={70} height={44} rx={8} fill={C.m1} />
      <rect x={640} y={1270} width={80} height={60} rx={8} fill={C.m3} />
      {k > 0.5 && <Tx x={540} y={1560} s={40} c={C.grey}>OFF</Tx>}
    </g>
  );
};

// heavyBox: the difficult thing — carried all the way up
const heavyBox: Scene = (u) => {
  const st = u * 4;
  return (
    <g>
      <World w="fog" id="hbx" lx={800} ly={500} />
      <g transform={`translate(${-st * 110} ${st * 95})`}>
        {range(14).map((i) => <rect key={i} x={i * 110} y={1500 - i * 95} width={2200} height={95} fill={i % 2 ? C.m2 : C.m3} />)}
        <g transform={`translate(${250 + st * 110} ${1330 - st * 95})`}>
          <Person x={0} y={0} s={1.3} pose={{...walk(u * 10), sp: 15, a1: 70, e1: 50, a2: 60, e2: 60}} fill={C.sil} />
          <rect x={10} y={-120} width={120} height={100} rx={6} fill={C.sun3} />
        </g>
      </g>
    </g>
  );
};

// excusesFall: the excuse wall knocked flat
const excusesFall: Scene = (u) => {
  const words = ['TOO TIRED', 'TOMORROW', 'NOT NOW', 'TOO BUSY', 'NEXT WEEK', 'BAD TIMING'];
  const k = p(u, 0.15, 0.8, inOut);
  return (
    <g>
      <World w="dawn" id="exf" lx={540} ly={800} />
      <rect x={-100} y={1500} width={W + 200} height={500} fill={C.m3} />
      {words.map((w, i) => (
        <g key={i} transform={`translate(${(i % 2 ? 560 : 120) + k * (i % 2 ? 300 : -300)} ${1380 - Math.floor(i / 2) * 150 + k * k * (300 + i * 80)}) rotate(${k * (i % 2 ? 40 : -40)})`} opacity={1 - k * 0.8}>
          <rect width={400} height={130} rx={12} fill={C.char} />
          <Tx x={200} y={84} s={36} c={C.light}>{w}</Tx>
        </g>
      ))}
      <Person x={540} y={1330} s={1.8} pose={walk(u * 8)} fill={C.sil} o={k} />
    </g>
  );
};

// choose: AUTOPILOT or CHOOSE — the deliberate button pressed
const choose: Scene = (u) => {
  const k = snap(clamp((u - 0.3) * 5));
  return (
    <g>
      <World w="steel" id="ch" lx={540} ly={900} />
      <rect x={140} y={740} width={360} height={360} rx={40} fill={C.card} stroke={C.edge} strokeWidth={3} />
      <Tx x={320} y={950} s={30} c={C.grey}>AUTOPILOT</Tx>
      <rect x={580} y={740 + k * 14} width={360} height={360 - k * 14} rx={40} fill={k > 0.5 ? C.sun2 : C.card} stroke={C.edge} strokeWidth={3} />
      <Tx x={760} y={950 + k * 7} s={38} c={k > 0.5 ? C.char : C.light}>CHOOSE</Tx>
      <Glow id="chG" x={760} y={920} r={400} c={C.sun1} o={0.4 * k} />
    </g>
  );
};

// ============================================================ 53–63  BUILD A DIFFERENT RESPONSE
// smallSteps: one giant step becomes five small ones
const smallSteps: Scene = (u) => {
  const k = p(u, 0.05, 0.6, inOut);
  return (
    <g>
      <World w="mist" id="ss" lx={540} ly={700} />
      {range(5).map((i) => {
        const h = lerp(i === 4 ? 600 : 0, (i + 1) * 120, k);
        return <rect key={i} x={160 + i * 160} y={1500 - h} width={160} height={h} fill={i % 2 ? C.m2 : C.m3} />;
      })}
      <rect x={-100} y={1500} width={W + 200} height={500} fill={C.peak} />
      <Person x={lerp(120, 240 + Math.min(4, Math.floor(clamp((u - 0.6) * 2.5) * 5)) * 160, clamp((u - 0.6) * 2.5))} y={1410 - Math.min(4, Math.floor(clamp((u - 0.6) * 2.5) * 5)) * 120 * (k > 0.99 ? 1 : 0)} s={1.0} pose={walk(u * 8)} fill={C.sil} />
    </g>
  );
};

// fiveMin: just five minutes — the timer starts
const fiveMin: Scene = (u) => {
  const k = clamp(u * 0.8);
  return (
    <g>
      <World w="dawn" id="fm" lx={540} ly={900} />
      <circle cx={540} cy={920} r={300} fill={C.light} />
      <circle cx={540} cy={920} r={260} fill="none" stroke={C.m1} strokeWidth={30} />
      <circle cx={540} cy={920} r={260} fill="none" stroke={C.sun3} strokeWidth={30} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} transform="rotate(-90 540 920)" strokeLinecap="round" />
      <Tx x={540} y={960} s={120} w={800} c={C.char}>{`4:${String(59 - Math.floor(u * 50) % 60).padStart(2, '0')}`}</Tx>
      <Tx x={540} y={1340} s={36} c={C.char}>JUST FIVE MINUTES</Tx>
    </g>
  );
};

// kept: small promises stamped KEPT — the pile of evidence grows
const kept: Scene = (u) => {
  const n = Math.min(8, Math.floor(u * 9));
  return (
    <g>
      <World w="char" id="kp" lx={540} ly={900} />
      {range(n).map((i) => (
        <g key={i} transform={`translate(${200 + hash(i) * 120} ${1350 - i * 90}) rotate(${(hash(i + 3) - 0.5) * 10})`}>
          <rect width={560} height={160} rx={10} fill={C.light} />
          <rect x={30} y={40} width={300} height={16} rx={8} fill={C.m2} />
          <rect x={30} y={80} width={220} height={14} rx={7} fill={C.m1} />
          <g transform="translate(450 80) rotate(-12)"><rect x={-80} y={-34} width={160} height={68} rx={8} fill="none" stroke={C.sun3} strokeWidth={6} /><Tx x={0} y={14} s={34} c={C.sun3}>KEPT</Tx></g>
        </g>
      ))}
    </g>
  );
};

// jar: evidence — one token at a time
const jar: Scene = (u) => {
  const n = Math.floor(u * 12);
  return (
    <g>
      <World w="fog" id="jr" lx={540} ly={800} />
      <path d="M340 760 L740 760 L760 1500 Q540 1560 320 1500Z" fill="#FFFFFF" opacity={0.25} stroke={C.light} strokeWidth={8} />
      <rect x={320} y={710} width={440} height={60} rx={14} fill={C.m3} />
      {range(n * 3).map((i) => <circle key={i} cx={380 + (i % 6) * 64 + (Math.floor(i / 6) % 2) * 30} cy={1470 - Math.floor(i / 6) * 56} r={28} fill={i % 3 ? C.sun2 : C.sun3} />)}
      {(() => {
        const q = (u * 12) % 1;
        return <circle cx={540} cy={lerp(400, 1400 - Math.floor(n * 3 / 6) * 56, q * q)} r={28} fill={C.sun1} />;
      })()}
    </g>
  );
};

// longerRuns: a short run, then longer — across weeks, not overnight
const longerRuns: Scene = (u) => (
  <g>
    <World w="dawn" id="lr" lx={800} ly={600} />
    {range(5).map((i) => {
      const k = clamp(u * 5 - i * 0.7);
      return (
        <g key={i}>
          <Tx x={110} y={600 + i * 190} s={26} c={C.char} a="start">{`WEEK ${i + 1}`}</Tx>
          <rect x={300} y={570 + i * 190} width={(140 + i * 130) * k} height={40} rx={20} fill={i === 4 ? C.sun3 : C.m2} />
        </g>
      );
    })}
    <Person x={300 + (140 + 4 * 130) * clamp(u * 5 - 2.8) + 30} y={1460} s={1.2} pose={run(u * 13)} fill={C.sil} />
    <rect x={-100} y={1560} width={W + 200} height={400} fill={C.m3} />
  </g>
);

// flashcards: a new language, a card at a time
const flashcards: Scene = (u) => {
  const n = Math.floor(u * 4);
  const flip = Math.cos(((u * 4) % 1) * Math.PI);
  const words = ['hola', 'gracias', 'mañana', 'siempre', 'ahora'];
  return (
    <g>
      <World w="steel" id="fc" lx={540} ly={900} />
      {range(3).map((i) => <rect key={i} x={240 + i * 10} y={780 + i * 10} width={600} height={380} rx={20} fill={C.m2} opacity={0.6} />)}
      <g transform={`translate(540 960) scale(${Math.abs(flip)} 1)`}>
        <rect x={-300} y={-190} width={600} height={380} rx={20} fill={flip > 0 ? C.light : C.sun2} />
        <Tx x={0} y={24} s={76} w={700} c={C.char}>{flip > 0 ? words[n % 5] : '✓'}</Tx>
      </g>
      <Tx x={540} y={1300} s={32} c={C.grey}>{`${12 + n} LEARNED`}</Tx>
    </g>
  );
};

// garden: planted, watered, day after day — the sprout appears
const garden: Scene = (u) => {
  const g = p(u, 0.1, 0.95, inOut);
  return (
    <g>
      <World w="mist" id="gd" lx={700} ly={500} />
      <rect x={-100} y={1300} width={W + 200} height={700} fill="#4A3A2E" />
      <path d={`M540 1300 L540 ${1300 - 300 * g}`} stroke="#4E7A3A" strokeWidth={14} />
      <path d={`M540 ${1300 - 200 * g} Q${540 - 120 * g} ${1260 - 260 * g} ${540 - 160 * g} ${1300 - 200 * g} Q${540 - 80 * g} ${1300 - 140 * g} 540 ${1300 - 200 * g}Z`} fill="#6A9A4A" />
      <path d={`M540 ${1300 - 280 * g} Q${540 + 120 * g} ${1240 - 340 * g} ${540 + 170 * g} ${1300 - 280 * g} Q${540 + 80 * g} ${1300 - 220 * g} 540 ${1300 - 280 * g}Z`} fill="#7AAA5A" />
      {range(8).map((i) => {
        const q = (u * 3 + i / 8) % 1;
        return <rect key={i} x={480 + i * 14} y={900 + q * 380} width={4} height={24} fill="#9AB8E0" opacity={(1 - q) * (u < 0.7 ? 1 : 0)} />;
      })}
      <Tx x={540} y={1500} s={34} c={C.light}>{`DAY ${1 + Math.floor(g * 40)}`}</Tx>
    </g>
  );
};

// trust: a self-trust ring, segment by kept segment
const trust: Scene = (u) => {
  const n = Math.floor(u * 14);
  return (
    <g>
      <World w="night" id="ts" lx={540} ly={960} />
      {range(20).map((i) => {
        const a0 = (i / 20) * Math.PI * 2 - Math.PI / 2 + 0.03;
        const a1 = ((i + 1) / 20) * Math.PI * 2 - Math.PI / 2 - 0.03;
        const R = 330;
        return <path key={i} d={`M${540 + Math.cos(a0) * R} ${960 + Math.sin(a0) * R} A${R} ${R} 0 0 1 ${540 + Math.cos(a1) * R} ${960 + Math.sin(a1) * R}`} stroke={i < n ? C.sun2 : C.edge} strokeWidth={46} fill="none" />;
      })}
      <Tx x={540} y={950} s={110} w={800} c={C.light}>{n}</Tx>
      <Tx x={540} y={1020} s={28} c={C.grey}>SELF-TRUST</Tx>
    </g>
  );
};

// planks: a plank a day across the gap
const planks: Scene = (u) => {
  const n = Math.floor(u * 9);
  return (
    <g>
      <World w="fog" id="pk" lx={540} ly={700} />
      <path d="M-100 1100 L220 1100 L180 1920 L-100 1920Z" fill={C.m3} />
      <path d="M860 1100 L1180 1100 L1180 1920 L900 1920Z" fill={C.m3} />
      {range(Math.min(n, 8)).map((i) => <rect key={i} x={220 + i * 80} y={1090} width={74} height={24} rx={3} fill={C.sun3} />)}
      <Person x={160 + Math.min(n, 8) * 80} y={1000} s={1.0} pose={walk(u * 7)} fill={C.sil} />
    </g>
  );
};

// ============================================================ 63–70  THE FINAL REALISATION
// shoesGo: callback — the shoes from the opening, laced, out the door
const shoesGo: Scene = (u) => {
  const k = p(u, 0.15, 0.9, inOut);
  return (
    <g>
      <World w="dawn" id="sg" lx={700} ly={700} />
      <rect x={560} y={260} width={420} height={1180} fill={C.m3} />
      <path d={`M560 260 L${560 + 420 * (1 - k * 0.7)} ${260 + k * 60} L${560 + 420 * (1 - k * 0.7)} ${1440 - k * 60} L560 1440Z`} fill={C.blue2} />
      <rect x={560 + 420 * (1 - k * 0.7)} y={260 + k * 60} width={420 * k * 0.7} height={1180 - k * 120} fill="#FFE8C0" opacity={k} />
      <rect x={-100} y={1440} width={W + 200} height={600} fill={C.blue} />
      <Person x={lerp(260, 820, k)} y={1260} s={1.7} pose={run(u * 12)} fill={C.sil} />
    </g>
  );
};

// loopExit: footprints going round — then one line out
const loopExit: Scene = (u) => {
  const k = p(u, 0.05, 0.95, lin);
  const prints = range(40).map((i) => {
    const t = i / 40;
    if (t < 0.6) {
      const a = (t / 0.6) * Math.PI * 2 - Math.PI / 2;
      return [540 + Math.cos(a) * 260, 1100 + Math.sin(a) * 260, a + Math.PI / 2];
    }
    const q = (t - 0.6) / 0.4;
    return [540 + q * 100, 840 - q * 600, -0.2];
  });
  return (
    <g>
      <World w="mist" id="lx" lx={540} ly={400} />
      {prints.map(([x, y, a], i) => i / 40 < k && <ellipse key={i} cx={x + (i % 2 ? 14 : -14)} cy={y} rx={12} ry={22} fill={i / 40 > 0.6 ? C.sun3 : C.m2} transform={`rotate(${(a * 180) / Math.PI} ${x} ${y})`} />)}
    </g>
  );
};

// sunrise: the cover — the sun clears the ridge, the figure stands
const sunrise: Scene = (u) => {
  const k = p(u, 0, 1, inOut);
  return (
    <g transform={`translate(540 960) scale(${1.2 - 0.2 * k}) translate(-540 -960)`}>
      <Cover u={u} id="srs" sunY={lerp(1080, 920, k)} sunK={1 + 0.1 * k} />
      <Motes u={u} />
    </g>
  );
};

// finale: BREAK THE PATTERN.
const finale: Scene = (u) => {
  const a = p(u, 0.15, 0.6, out);
  const b = p(u, 0.5, 1.0, out);
  const N = 60;
  const kk = p(u, 0.9, 1.8, inOut);
  const line = range(N + 1).map((i) => {
    const t = i / N;
    const ang = -Math.PI / 2 + 0.3 + t * (Math.PI * 2 - 0.6);
    const cx = 540 + Math.cos(ang) * 90;
    const cy = 1520 + Math.sin(ang) * 90;
    return [lerp(cx, 140 + t * 800, kk), lerp(cy, 1520, kk)];
  });
  return (
    <g>
      <Cover u={u} id="fn" sunY={920} />
      <rect x={0} y={0} width={W} height={720} fill={C.char} opacity={0.92 * a} />
      <g opacity={a} transform={`translate(${(1 - a) * -60} 0)`}><Tx x={80} y={360} s={120} w={700} a="start" c={C.grey2}>BREAK</Tx></g>
      <g opacity={b} transform={`translate(${(1 - b) * 60} 0)`}><Tx x={80} y={540} s={92} w={700} a="start" c={C.white}>THE PATTERN.</Tx></g>
      <path d={'M' + line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')} stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" opacity={a} />
      <circle cx={line[N][0]} cy={line[N][1]} r={16} fill={C.sun2} opacity={a} />
    </g>
  );
};

export const PScenesB: Record<string, Scene> = {
  cycle1, avoidTask, relief, frustration, renew, cycle2, carousel, record, corridor, cycle3, ringBreak,
  spotlight, triggers, fork, startTask, backOnTrack, unplug, heavyBox, excusesFall, choose,
  smallSteps, fiveMin, kept, jar, longerRuns, flashcards, garden, trust, planks,
  shoesGo, loopExit, sunrise, finale,
};
void Card; void Front; void Range;
