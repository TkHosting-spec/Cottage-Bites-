import React from 'react';
import {inOut, lerp, lin, out, p, run, snap, walk} from '../firsthour/lib';
import {C, Card, Cover, Front, Glow, Grad, H, LG, Motes, Person, POSE, Range, Scene, Tick, Tx, W, World, clamp, hash, range} from './kit';

const SunDef: React.FC<{id: string}> = ({id}) => <defs><LG id={id} stops={[[0, C.sun1], [0.55, C.sun2], [1, C.sun3]]} /></defs>;

// ============================================================ 0–9  THE CONTRADICTION
// goalPin: a new goal pinned to the wall, lamp-lit
const goalPin: Scene = (u) => {
  const k = p(u, 0.1, 0.5, snap);
  return (
    <g>
      <World w="ember" id="gp" lx={540} ly={700} />
      <Glow id="gpL" x={300} y={520} r={600} c={C.sun2} o={0.35} />
      <g transform={`translate(0 ${(1 - k) * -120}) rotate(${(1 - k) * -8} 540 760)`}>
        <rect x={290} y={480} width={500} height={560} rx={6} fill={C.light} />
        <circle cx={540} cy={510} r={14} fill={C.sun3} />
        <Tx x={540} y={640} s={60} w={700} c={C.char}>THIS YEAR</Tx>
        {range(4).map((i) => <g key={i}><rect x={340} y={700 + i * 76} width={40} height={40} rx={6} fill="none" stroke={C.char} strokeWidth={4} /><rect x={410} y={712 + i * 76} width={300 - i * 30} height={16} rx={8} fill={C.m3} /></g>)}
      </g>
      <Person x={860} y={1400} s={2.3} f={-1} pose={{...POSE.stand, a1: 120 * (1 - k) + 10, e1: 10, hd: -15}} fill={C.sil} rim={C.sun2} />
    </g>
  );
};

// shoesReady: running shoes by the door, ready for the morning
const shoesReady: Scene = (u) => (
  <g>
    <World w="dawn" id="sr" lx={700} ly={700} />
    <rect x={560} y={260} width={420} height={1180} fill={C.m3} />
    <circle cx={620} cy={900} r={18} fill={C.sun1} />
    <rect x={-100} y={1440} width={W + 200} height={600} fill={C.blue} />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${260 + i * 200} 1440)`}>
        <path d="M-80 0 Q-80 -70 0 -80 L70 -60 Q110 -30 100 0Z" fill={C.sun3} />
        <path d="M-80 0 L100 0 L100 14 L-80 14Z" fill={C.light} />
        {range(3).map((j) => <line key={j} x1={-20 + j * 20} y1={-74} x2={-10 + j * 20} y2={-50} stroke={C.light} strokeWidth={4} />)}
      </g>
    ))}
    <Motes u={u} c={C.sun1} />
  </g>
);

// fallBack: the same shoes, untouched — the screen's blue light instead
const fallBack: Scene = (u) => {
  const fl = 0.75 + 0.25 * Math.sin(u * 20) * Math.sin(u * 7);
  return (
    <g>
      <World w="night" id="fb" lx={540} ly={900} />
      <rect x={180} y={420} width={720} height={420} rx={14} fill="#9FB6D6" opacity={fl} />
      <Glow id="fbG" x={540} y={700} r={700} c="#8FB0E0" o={0.4 * fl} />
      <rect x={-100} y={1360} width={W + 200} height={700} fill="#0E0F14" />
      <rect x={140} y={1120} width={800} height={240} rx={60} fill={C.blue2} />
      <rect x={100} y={1040} width={140} height={320} rx={50} fill={C.blue2} />
      <rect x={840} y={1040} width={140} height={320} rx={50} fill={C.blue2} />
      <Front x={540} y={1240} s={1.7} fill={C.sil} rim="#8FB0E0" sitX />
      {[0, 1].map((i) => <path key={i} d="M-60 0 Q-60 -50 0 -58 L50 -44 Q80 -22 72 0Z" transform={`translate(${120 + i * 120} 1600) scale(0.9)`} fill={C.sun3} opacity={0.5} />)}
    </g>
  );
};

// elastic: walking forward on a mountain path — pulled back to the start
const elastic: Scene = (u) => {
  const ph = (u * 1.3) % 1;
  const x = ph < 0.7 ? lerp(220, 760, ph / 0.7) : lerp(760, 220, out((ph - 0.7) / 0.3));
  return (
    <g>
      <World w="mist" id="el" lx={800} ly={600} />
      <Range seed={4} y={900} amp={300} fill={C.m1} />
      <Range seed={12} y={1200} amp={260} fill={C.m2} />
      <rect x={-100} y={1350} width={W + 200} height={700} fill={C.m3} />
      <path d={`M160 1260 Q${(160 + x) / 2} ${1290 + (x - 160) * 0.05} ${x - 20} 1250`} stroke={C.sun3} strokeWidth={6} fill="none" />
      <rect x={140} y={1200} width={30} height={110} fill={C.peak} />
      <Person x={x} y={1170} s={1.5} pose={ph < 0.7 ? walk(u * 9) : {...POSE.stand, sp: -20, a1: -40}} fill={C.sil} />
    </g>
  );
};

// arrows: intention points forward, action curls back
const arrows: Scene = (u) => {
  const k = p(u, 0.05, 0.8, inOut);
  return (
    <g>
      <World w="char" id="ar" lx={540} ly={960} />
      <path d={`M140 700 L${140 + 760 * k} 700`} stroke={C.light} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${140 + 760 * k} 660 l60 40 l-60 40Z`} fill={C.light} opacity={k} />
      <Tx x={140} y={620} s={38} c={C.grey} a="start">INTENTION</Tx>
      <path d={`M140 1240 C ${140 + 700 * k} 1240 ${140 + 700 * k} 1520 ${lerp(140, 300, k)} 1520`} stroke={C.sun3} strokeWidth={22} strokeLinecap="round" fill="none" />
      <Tx x={140} y={1160} s={38} c={C.grey} a="start">ACTION</Tx>
    </g>
  );
};

// gymBag: packed, zipped — then dropped and left
const gymBag: Scene = (u) => {
  const drop = p(u, 0.45, 0.65, out);
  return (
    <g>
      <World w="steel" id="gb" lx={540} ly={700} />
      <rect x={-100} y={1360} width={W + 200} height={700} fill="#14161C" />
      <g transform={`translate(${drop * 120} ${lerp(0, 220, drop)}) rotate(${drop * 14} 540 1100)`}>
        <rect x={280} y={940} width={520} height={260} rx={90} fill={C.sun3} />
        <path d="M380 940 Q540 820 700 940" stroke={C.char} strokeWidth={20} fill="none" />
        <line x1={300} y1={1010} x2={780} y2={1010} stroke={C.char} strokeWidth={6} strokeDasharray="14 8" />
      </g>
      <Person x={260} y={1180} s={1.9} pose={drop > 0.5 ? {...walk(u * 6), sp: -4} : {...POSE.stand, a1: 60, e1: 30}} fill={C.sil} f={drop > 0.5 ? -1 : 1} />
    </g>
  );
};

// rewind: the progress timeline snaps back to zero
const rewind: Scene = (u) => {
  const ph = (u * 1.4) % 1;
  const x = ph < 0.75 ? lerp(140, 820, ph / 0.75) : lerp(820, 140, inOut((ph - 0.75) / 0.25));
  return (
    <g>
      <World w="fog" id="rw" lx={540} ly={900} />
      <rect x={140} y={950} width={800} height={20} rx={10} fill={C.m3} />
      <rect x={140} y={950} width={x - 140} height={20} rx={10} fill={C.sun2} />
      <circle cx={x} cy={960} r={34} fill={C.white} />
      {ph > 0.75 && <Tx x={540} y={820} s={110} w={800} c={C.char}>◀◀</Tx>}
      <Tx x={140} y={1060} s={30} c={C.char} a="start">DAY 1</Tx>
    </g>
  );
};

// title: the cover
const title: Scene = (u) => {
  const a = p(u, 0.1, 0.6, out);
  const b = p(u, 0.3, 0.85, out);
  return (
    <g>
      <Cover u={u} id="tt" sunY={940} />
      <rect x={0} y={0} width={W} height={720} fill={C.char} opacity={0.9 * a} />
      <g opacity={a} transform={`translate(${(1 - a) * -60} 0)`}><Tx x={80} y={330} s={78} w={700} a="start">THE PATTERN</Tx></g>
      <g opacity={b} transform={`translate(${(1 - b) * 60} 0)`}><Tx x={80} y={450} s={78} w={700} a="start" c={C.grey2}>YOU KEEP</Tx><Tx x={80} y={570} s={78} w={700} a="start">REPEATING</Tx></g>
    </g>
  );
};

// ============================================================ 9–19  THE REPEATING BEHAVIOUR
// postpone: the task card dragged on, day after day
const postpone: Scene = (u) => {
  const d = Math.floor(u * 6);
  const k = inOut(clamp(((u * 6) % 1) * 2));
  return (
    <g>
      <World w="char" id="pp" lx={540} ly={600} />
      {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((dd, i) => (
        <g key={i}>
          <rect x={60 + (i % 4) * 245} y={420 + Math.floor(i / 4) * 560} width={225} height={520} rx={10} fill={C.panel} stroke={C.edge} strokeWidth={2} />
          <Tx x={172 + (i % 4) * 245} y={490 + Math.floor(i / 4) * 560} s={30} c={C.grey}>{dd}</Tx>
        </g>
      ))}
      {(() => {
        const a = Math.min(d, 6);
        const b = Math.min(d + 1, 6);
        const x = lerp(75 + (a % 4) * 245, 75 + (b % 4) * 245, k);
        const y = lerp(560 + Math.floor(a / 4) * 560, 560 + Math.floor(b / 4) * 560, k);
        return (
          <g transform={`translate(${x} ${y - Math.sin(k * Math.PI) * 50})`}>
            <rect width={195} height={150} rx={8} fill={C.sun2} />
            <rect x={20} y={30} width={140} height={16} rx={8} fill={C.char} />
            <rect x={20} y={64} width={100} height={12} rx={6} fill={C.char} opacity={0.5} />
          </g>
        );
      })()}
    </g>
  );
};

// skipTraining: the cones are out; nobody runs
const skipTraining: Scene = (u) => {
  const st = p(u, 0.3, 0.55, snap);
  return (
    <g>
      <World w="steel" id="sk" lx={540} ly={500} />
      <rect x={-100} y={1100} width={W + 200} height={900} fill={C.ember} />
      {range(5).map((i) => <rect key={i} x={-100} y={1150 + i * 150} width={W + 200} height={6} fill={C.light} opacity={0.6} />)}
      {range(5).map((i) => <path key={i} d={`M${160 + i * 190} 1260 l30 -70 l30 70Z`} fill={C.sun3} />)}
      <g transform={`translate(540 640) scale(${lerp(1.6, 1, st)}) rotate(-8)`} opacity={st}>
        <rect x={-260} y={-90} width={520} height={180} rx={14} fill="none" stroke={C.light} strokeWidth={10} />
        <Tx x={0} y={36} s={100} w={800} c={C.light}>SKIP</Tx>
      </g>
    </g>
  );
};

// schedule: the study timetable peels off the wall, block by block
const schedule: Scene = (u) => (
  <g>
    <World w="fog" id="sc" lx={540} ly={600} />
    <rect x={100} y={380} width={880} height={1100} rx={12} fill={C.light} />
    {range(20).map((i) => {
      const fall = clamp((u - 0.1 - hash(i) * 0.6) * 3);
      const x = 140 + (i % 5) * 165;
      const y = 440 + Math.floor(i / 5) * 250;
      return <rect key={i} x={x} y={y + fall * fall * 900} width={150} height={220} rx={8} fill={[C.m2, C.blue2, C.steel, C.m3][i % 4]} transform={`rotate(${fall * (hash(i + 2) - 0.5) * 80} ${x + 75} ${y + 110})`} opacity={1 - fall * 0.5} />;
    })}
  </g>
);

// controller: back to the old distraction — the console glows on
const controller: Scene = (u) => {
  const on = p(u, 0.15, 0.4, out);
  return (
    <g>
      <World w="night" id="ct" lx={540} ly={800} />
      <rect x={120} y={360} width={840} height={500} rx={16} fill="#1A1E2C" />
      <rect x={140} y={380} width={800} height={460} rx={10} fill="#5A7ABF" opacity={on * 0.7} />
      <Glow id="ctG" x={540} y={620} r={700} c="#6A8AD0" o={0.4 * on} />
      <g transform="translate(540 1260)">
        <path d="M-240 -60 Q-300 -60 -320 40 Q-340 160 -260 170 Q-210 170 -160 90 L160 90 Q210 170 260 170 Q340 160 320 40 Q300 -60 240 -60Z" fill={C.blue2} />
        <circle cx={180} cy={0} r={22} fill={C.sun3} opacity={0.5 + on * 0.5} />
        <circle cx={230} cy={40} r={22} fill={C.m1} />
        <rect x={-210} y={-12} width={90} height={26} rx={8} fill={C.m2} />
        <rect x={-178} y={-44} width={26} height={90} rx={8} fill={C.m2} />
      </g>
    </g>
  );
};

// doorLight: an opportunity — light under the door; turning away
const doorLight: Scene = (u) => {
  const turn = p(u, 0.35, 0.6, inOut);
  return (
    <g>
      <World w="char" id="dl" lx={540} ly={900} />
      <rect x={340} y={420} width={400} height={1020} fill={C.card} stroke={C.edge} strokeWidth={6} />
      <rect x={340} y={1430} width={400} height={14} fill={C.sun1} />
      <path d="M340 1444 L740 1444 L1000 1920 L80 1920Z" fill={C.sun2} opacity={0.18} />
      <circle cx={700} cy={940} r={16} fill={C.grey} />
      <Person x={lerp(540, 300, turn)} y={1600} s={2.0} f={turn > 0.3 ? -1 : 1} pose={turn > 0.3 ? walk(u * 8) : POSE.stand} fill={C.sil} />
    </g>
  );
};

// promiseTorn: a promise to yourself, torn in two
const promiseTorn: Scene = (u) => {
  const k = p(u, 0.35, 0.8, out);
  return (
    <g>
      <World w="ember" id="pt" lx={540} ly={800} />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * k * 140} ${k * 80}) rotate(${s * k * 14} 540 960)`}>
          <defs><clipPath id={`ptC${s}`}><path d={s < 0 ? 'M0 0 L540 0 L520 300 L560 600 L510 900 L550 1200 L530 1920 L0 1920Z' : 'M540 0 L1080 0 L1080 1920 L530 1920 L550 1200 L510 900 L560 600 L520 300Z'} /></clipPath></defs>
          <g clipPath={`url(#ptC${s})`}>
            <rect x={200} y={620} width={680} height={680} rx={6} fill={C.light} />
            <Tx x={540} y={800} s={52} w={700} c={C.char}>I PROMISE</Tx>
            {range(5).map((i) => <rect key={i} x={280} y={880 + i * 70} width={520 - i * 40} height={18} rx={9} fill={C.m2} />)}
          </g>
        </g>
      ))}
    </g>
  );
};

// excuses: excuse after excuse, stacking into a wall
const excuses: Scene = (u) => {
  const words = ['TOO TIRED', 'TOMORROW', 'NOT NOW', 'TOO BUSY', 'NEXT WEEK', 'BAD TIMING'];
  return (
    <g>
      <World w="fog" id="ex" lx={540} ly={700} />
      <rect x={-100} y={1500} width={W + 200} height={500} fill={C.m3} />
      {words.map((w, i) => {
        const k = snap(clamp((u - i * 0.12) * 5));
        return (
          <g key={i} transform={`translate(${i % 2 ? 560 : 120} ${1380 - Math.floor(i / 2) * 150 - (1 - k) * 600})`} opacity={k}>
            <rect width={400} height={130} rx={12} fill={C.char} />
            <Tx x={200} y={84} s={36} c={C.light}>{w}</Tx>
          </g>
        );
      })}
      <Person x={540} y={700} s={0.9} pose={{...POSE.stand, hd: 20}} fill={C.sil} o={0.7} />
    </g>
  );
};

// chainBreak: the routine streak — 1, 2, 3, then the gap
const chainBreak: Scene = (u) => {
  const n = Math.floor(u * 7);
  return (
    <g>
      <World w="steel" id="cb" lx={540} ly={960} />
      {range(7).map((i) => {
        const broken = i === 4;
        const show = i <= n;
        return show && (
          <g key={i} transform={`translate(${120 + i * 140} 960) rotate(${broken ? 30 : 0})`}>
            <ellipse rx={78} ry={44} fill="none" stroke={broken ? C.sun3 : C.light} strokeWidth={16} transform={broken ? `translate(0 ${(u - 0.6) * 200})` : undefined} />
          </g>
        );
      })}
      <Tx x={540} y={1200} s={40} c={C.grey}>{`DAY ${Math.min(n + 1, 7)}`}</Tx>
    </g>
  );
};

// revolving: through the revolving door — back into the old room
const revolving: Scene = (u) => {
  const a = u * 220;
  return (
    <g>
      <World w="char" id="rv" lx={540} ly={800} />
      <ellipse cx={540} cy={1500} rx={380} ry={80} fill={C.panel} />
      {range(4).map((i) => {
        const ang = ((a + i * 90) * Math.PI) / 180;
        return <rect key={i} x={540 + Math.cos(ang) * 0 - 10} y={600} width={Math.abs(Math.cos(ang)) * 360} height={900} fill="#C9CED8" opacity={0.18} transform={`translate(${Math.cos(ang) < 0 ? -Math.abs(Math.cos(ang)) * 360 : 0} 0)`} />;
      })}
      <rect x={530} y={600} width={20} height={900} fill={C.edge} />
      <Person x={540 + Math.cos(u * 3.5) * 220} y={1330} s={1.7} f={Math.sin(u * 3.5) > 0 ? -1 : 1} pose={walk(u * 8)} fill={C.sil} />
    </g>
  );
};

// monday: "Monday" — and again, and again (the guide's Monday Restart Trap)
const monday: Scene = (u) => {
  const n = Math.floor(u * 4.5);
  return (
    <g>
      <World w="dusk" id="mo" lx={540} ly={1100} />
      {range(Math.min(n + 1, 5)).map((i) => (
        <g key={i} transform={`translate(${200 + i * 40} ${520 + i * 60}) rotate(${(hash(i) - 0.5) * 10})`}>
          <rect width={560} height={420} rx={14} fill={C.light} stroke={C.edge} strokeWidth={2} />
          <rect width={560} height={100} rx={14} fill={C.sun3} />
          <Tx x={280} y={66} s={44} c={C.white}>MONDAY</Tx>
          <Tx x={280} y={300} s={120} w={800} c={C.char}>{`${3 + i * 7}`}</Tx>
        </g>
      ))}
    </g>
  );
};

// ============================================================ 19–30  BENEATH THE SURFACE
// approach: walking towards the lit stage — slower, slower, stop
const approach: Scene = (u) => {
  const k = 1 - Math.pow(1 - clamp(u * 1.1), 2.2);
  return (
    <g>
      <World w="fog" id="apr" lx={540} ly={700} />
      <rect x={300} y={500} width={480} height={700} fill={C.light} />
      <Glow id="aprG" x={540} y={850} r={500} c="#FFFFFF" o={0.6} />
      <path d="M300 1200 L780 1200 L1100 1920 L-20 1920Z" fill={C.m2} />
      <Person x={540} y={lerp(1760, 1460, k)} s={lerp(2.4, 1.6, k)} pose={u < 0.8 ? walk(u * (8 - u * 7)) : POSE.stand} f={1} fill={C.sil} rot={0} />
    </g>
  );
};

// withdraw: a step back into the shadow
const withdraw: Scene = (u) => {
  const k = p(u, 0.1, 0.8, inOut);
  return (
    <g>
      <World w="char" id="wd" lx={760} ly={800} />
      <rect x={640} y={0} width={600} height={1920} fill="#E9E7E2" opacity={0.25} />
      <path d="M640 0 L1180 0 L1180 1920 L400 1920Z" fill={C.sun1} opacity={0.08} />
      <Person x={lerp(700, 360, k)} y={1260} s={2.0} f={1} pose={k < 0.95 ? {...walk(-u * 6), sp: -6} : {...POSE.stand, hd: 15}} fill={C.sil} rim={k < 0.4 ? C.sun1 : undefined} />
    </g>
  );
};

// tug: pulled between the warm path forward and the grey familiar one
const tug: Scene = (u) => {
  const s = Math.sin(u * 5) * 50;
  return (
    <g>
      <World w="steel" id="tg" lx={900} ly={900} />
      <SunDef id="tgS" />
      <circle cx={980} cy={900} r={140} fill="url(#tgS)" />
      <rect x={-60} y={780} width={260} height={260} rx={20} fill={C.m3} />
      <line x1={200} y1={910} x2={480 + s} y2={910} stroke={C.m1} strokeWidth={10} />
      <line x1={600 + s} y1={910} x2={860} y2={910} stroke={C.sun2} strokeWidth={10} />
      <Front x={540 + s} y={1160} s={1.6} fill={C.sil} arms={90} />
      <Tx x={70} y={1110} s={30} c={C.grey}>FAMILIAR</Tx>
      <Tx x={980} y={1110} s={30} c={C.sun2}>PROGRESS</Tx>
    </g>
  );
};

// comfort: the safe circle — a step out, and straight back
const comfort: Scene = (u) => {
  const r = Math.max(0, Math.sin(u * 3.2)) * 330;
  return (
    <g>
      <World w="night" id="cf" lx={540} ly={960} />
      <circle cx={540} cy={960} r={300} fill={C.sun2} opacity={0.12} />
      <circle cx={540} cy={960} r={300} fill="none" stroke={C.sun2} strokeWidth={6} />
      <Tx x={540} y={720} s={30} c={C.sun2}>COMFORT</Tx>
      <circle cx={540 + r} cy={960} r={34} fill={C.light} />
      <circle cx={540 + r} cy={960} r={60} fill="none" stroke={C.light} strokeWidth={3} opacity={r / 330} />
    </g>
  );
};

// discomfort: a gauge climbing as the edge gets closer
const discomfort: Scene = (u) => {
  const k = p(u, 0, 0.9, inOut);
  const a = -120 + 240 * k;
  return (
    <g>
      <World w="ember" id="dc" lx={540} ly={960} />
      <path d="M240 1100 A300 300 0 1 1 840 1100" stroke={C.edge} strokeWidth={40} fill="none" strokeLinecap="round" />
      <path d="M240 1100 A300 300 0 1 1 840 1100" stroke={C.sun3} strokeWidth={40} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      <g transform={`translate(540 960) rotate(${a})`}><rect x={-8} y={-260} width={16} height={260} rx={8} fill={C.light} /></g>
      <circle cx={540} cy={960} r={30} fill={C.light} />
      <Tx x={540} y={1250} s={38} c={C.light}>DISCOMFORT</Tx>
    </g>
  );
};

// shadow: the shadow on the wall grows far larger than the person
const shadow: Scene = (u) => {
  const g = lerp(1, 2.2, p(u, 0, 0.9, inOut));
  return (
    <g>
      <World w="fog" id="sh" lx={300} ly={1500} />
      <rect x={-100} y={1500} width={W + 200} height={500} fill={C.m2} />
      <g transform={`translate(640 1500) scale(${g}) translate(-640 -1500)`} opacity={0.55}>
        <Front x={640} y={1500} s={3} fill={C.m3} arms={30} />
      </g>
      <Front x={360} y={1640} s={1.5} fill={C.sil} arms={10} />
      <Glow id="shL" x={120} y={1700} r={300} c="#FFFFFF" o={0.6} />
    </g>
  );
};

// edge: at the cliff edge over the fog
const edge: Scene = (u) => (
  <g>
    <World w="mist" id="ed" lx={540} ly={1300} />
    {range(4).map((i) => <rect key={i} x={-200 + ((u * (40 + i * 20) + i * 300) % 1400)} y={1250 + i * 120} width={700} height={90} rx={45} fill="#FFFFFF" opacity={0.4} />)}
    <path d="M-100 1100 L620 1100 L560 1920 L-100 1920Z" fill={C.peak} />
    <Person x={560 + Math.sin(u * 3) * 6} y={1010} s={1.0} pose={{...POSE.stand, hd: 30 + Math.sin(u * 2) * 5}} fill={C.sil} />
  </g>
);

// pulse: the heart rate spikes on the approach
const pulse: Scene = (u) => {
  const N = 120;
  const pts = range(N).map((i) => {
    const x = 60 + i * 8;
    const ph = (i / N) * 5 + u * 4;
    const amp = 40 + (i / N) * 260;
    const spike = (ph % 1) < 0.08 ? -amp : (ph % 1) < 0.12 ? amp * 0.5 : 0;
    return `${x} ${960 + spike}`;
  }).join(' L');
  return (
    <g>
      <World w="night" id="pl" lx={540} ly={960} />
      <path d={'M' + pts} stroke={C.sun3} strokeWidth={6} fill="none" />
      <Tx x={940} y={600} s={90} w={800} c={C.light} a="end">{Math.round(lerp(72, 128, u))}</Tx>
      <Tx x={940} y={650} s={28} c={C.grey} a="end">BPM</Tx>
    </g>
  );
};

// glass: walking into a wall nobody else can see
const glass: Scene = (u) => {
  const ph = (u * 1.6) % 1;
  const x = ph < 0.6 ? lerp(200, 500, ph / 0.6) : lerp(500, 420, out((ph - 0.6) / 0.4));
  return (
    <g>
      <World w="steel" id="gl" lx={760} ly={700} />
      <rect x={540} y={300} width={24} height={1400} fill="#DDE6F2" opacity={0.25} />
      <rect x={564} y={300} width={300} height={1400} fill="#DDE6F2" opacity={0.05} />
      {ph > 0.6 && ph < 0.75 && range(6).map((i) => <line key={i} x1={552} y1={1000} x2={552 + Math.cos(i) * 80} y2={1000 + Math.sin(i) * 80} stroke={C.light} strokeWidth={3} opacity={0.6} />)}
      <rect x={-100} y={1500} width={W + 200} height={500} fill={C.m3} />
      <Person x={x} y={1320} s={1.8} pose={ph < 0.6 ? walk(u * 10) : {...POSE.stand, sp: -10}} fill={C.sil} />
    </g>
  );
};

// threeRoots: fear · discomfort · avoiding failure — different roots, one behaviour
const threeRoots: Scene = (u) => {
  const k = p(u, 0.05, 0.7, inOut);
  const roots = ['FEAR', 'DISCOMFORT', 'AVOIDING FAILURE'];
  return (
    <g>
      <World w="char" id="tr" lx={540} ly={1300} />
      {roots.map((r, i) => {
        const x = 200 + i * 340;
        return (
          <g key={i}>
            <path d={`M${x} 620 C ${x} 1000 540 1000 540 ${lerp(620, 1300, k)}`} stroke={C.edge} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
            <Card x={x - 150} y={460} w={300} h={130} o={1} />
            <Tx x={x} y={540} s={r.length > 10 ? 22 : 30} c={C.light}>{r}</Tx>
          </g>
        );
      })}
      <circle cx={540} cy={1340} r={90 * k} fill={C.sun3} />
      <Tx x={540} y={1500} s={40} c={C.light} o={k}>AVOID</Tx>
    </g>
  );
};

export const PScenesA: Record<string, Scene> = {
  goalPin, shoesReady, fallBack, elastic, arrows, gymBag, rewind, title,
  postpone, skipTraining, schedule, controller, doorLight, promiseTorn, excuses, chainBreak, revolving, monday,
  approach, withdraw, tug, comfort, discomfort, shadow, edge, pulse, glass, threeRoots,
};
void Grad; void H; void Tick; void run; void lin; void Motes;
