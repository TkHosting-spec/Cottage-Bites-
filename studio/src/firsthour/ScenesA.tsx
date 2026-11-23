import React from 'react';
import {C, Check, FONT, Front, Glow, H, LG, PROFILE, Person, POSE, RG, Skyline, Stamp, Tx, W, clamp, hash, inOut, kf, lerp, lin, out, p, range, run, snap, walk} from './lib';

export type Scene = (u: number, d: number, v: string) => React.ReactNode;
const Bg: React.FC<{c: string}> = ({c}) => <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={c} />;
const SkyRect: React.FC<{id: string; stops: [number, string, number?][]; h?: number}> = ({id, stops, h = H}) => (
  <>
    <defs><LG id={id} stops={stops} /></defs>
    <rect x={-300} y={-300} width={W + 600} height={h + 300} fill={`url(#${id})`} />
  </>
);
const DAWN: [number, string][] = [[0, C.navy], [0.32, '#071A4A'], [0.55, C.plum], [0.72, '#A3134A'], [0.86, C.pink], [1, C.orange]];
const SunDisc: React.FC<{x: number; y: number; r: number; id: string}> = ({x, y, r, id}) => (
  <>
    <defs><LG id={id} stops={[[0, '#FFF1C9'], [0.35, C.amber], [0.7, C.orange], [1, C.pink]]} /></defs>
    <Glow id={id + 'g'} x={x} y={y} r={r * 3.2} c={C.orange} o={0.55} />
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </>
);

// 1 — aerial city at first light
const city: Scene = (u, d) => {
  const k = u / d;
  return (
    <g>
      <SkyRect id="cty" stops={DAWN} h={1380} />
      <SunDisc id="ctys" x={600} y={1330 - 90 * k} r={120} />
      <rect x={-300} y={1180} width={W + 600} height={260} fill={C.pink} opacity={0.18} />
      <Skyline seed={3} y={1390} h0={90} h1={260} w0={40} w1={90} fill="#3B1036" dx={-30 * u} />
      <Skyline seed={9} y={1470} h0={140} h1={420} w0={60} w1={130} fill="#1F0A1E" dx={-70 * u} win={C.amber} winK={0.22 - 0.12 * k} />
      <Skyline seed={17} y={1640} h0={200} h1={620} w0={90} w1={190} fill="#0E080D" dx={-150 * u} win={C.orange} winK={0.12 - 0.08 * k} />
      <rect x={-300} y={1640} width={W + 600} height={600} fill="#0B0709" />
      <Tx x={540} y={420} s={30} w={600} c={C.amber} ls={12} o={p(u, 0.2, 0.6)}>05:30 · THE CITY SLEEPS</Tx>
    </g>
  );
};

// 2 — an empty street, one-point perspective
const street: Scene = (u) => {
  const vy = 980;
  const z = (i: number) => ((i + u * 2.6) % 10) / 10;
  return (
    <g>
      <SkyRect id="str" stops={[[0, '#0A0B2A'], [0.4, C.plum], [0.5, C.pink], [0.52, '#1A0D14'], [1, '#120B0E']]} />
      <Glow id="strg" x={540} y={vy} r={420} ry={200} c={C.orange} o={0.9} />
      <polygon points={`540,${vy} -400,${H} 1480,${H}`} fill="#18100F" />
      <polygon points={`540,${vy} -260,${H} -400,${H}`} fill="#2A1A1C" />
      <polygon points={`540,${vy} 1340,${H} 1480,${H}`} fill="#2A1A1C" />
      {range(10).map((i) => {
        const zz = z(i);
        const e = zz * zz;
        const y = vy + (H - vy) * e;
        const len = 30 + 260 * e;
        return <polygon key={i} points={`${540 - 2 - 10 * e},${y} ${540 + 2 + 10 * e},${y} ${540 + 2 + 18 * e},${y + len} ${540 - 2 - 18 * e},${y + len}`} fill={C.amber} opacity={0.5 + 0.4 * e} />;
      })}
      {range(8).map((i) => {
        const zz = ((i + u * 1.6) % 8) / 8;
        const e = zz * zz;
        const side = i % 2 ? 1 : -1;
        const x = 540 + side * (40 + 980 * e);
        const top = vy - (40 + 900 * e);
        return (
          <g key={'l' + i} opacity={clamp(zz * 3)}>
            <line x1={x} y1={vy + (H - vy) * e * 0.9} x2={x} y2={top} stroke="#090607" strokeWidth={2 + 18 * e} />
            <line x1={x} y1={top} x2={x - side * 60 * e} y2={top} stroke="#090607" strokeWidth={2 + 12 * e} />
            <Glow id={`stl${i}`} x={x - side * 60 * e} y={top + 10 * e} r={20 + 160 * e} c={C.amber} o={0.8} />
          </g>
        );
      })}
      <Skyline seed={21} y={vy + 2} h0={20} h1={120} w0={20} w1={50} fill="#1A0A16" />
    </g>
  );
};

// 3 — light raking over architecture
const wall: Scene = (u, d) => {
  const k = u / d;
  const bx = -700 + 2300 * k;
  const facade = (lit: boolean) => (
    <g>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={lit ? '#C4613A' : '#2A1618'} />
      {range(5).map((c) =>
        range(7).map((r) => (
          <g key={`${c}-${r}`}>
            <path d={`M${40 + c * 220} ${120 + r * 270} v170 h150 v-170 a75 75 0 0 0 -150 0Z`} fill={lit ? '#5C1A16' : '#120A0B'} />
            <rect x={40 + c * 220 - 26} y={60 + r * 270} width={18} height={270} fill={lit ? '#E28A52' : '#3A2023'} />
          </g>
        )),
      )}
    </g>
  );
  return (
    <g transform={`translate(${-40 * k} ${-60 * k}) rotate(-4 540 960)`}>
      <defs>
        <clipPath id="wallc"><polygon points={`${bx},-400 ${bx + 520},-400 ${bx + 120},2400 ${bx - 400},2400`} /></clipPath>
        <LG id="wallg" x2={1} y2={0} stops={[[0, '#000', 0.6], [0.5, '#000', 0], [1, '#000', 0.6]]} />
      </defs>
      {facade(false)}
      <g clipPath="url(#wallc)">{facade(true)}</g>
      <polygon points={`${bx},-400 ${bx + 520},-400 ${bx + 120},2400 ${bx - 400},2400`} fill={C.amber} opacity={0.12} />
    </g>
  );
};

// 4 — bedroom, asleep, window glow
const bedroom: Scene = (u, d) => {
  const k = u / d;
  const g = 0.35 + 0.65 * k;
  return (
    <g>
      <Bg c="#1B1113" />
      <rect x={720} y={420} width={300} height={560} fill={C.orange} opacity={g} />
      {range(9).map((i) => <rect key={i} x={720} y={430 + i * 62} width={300} height={22} fill="#24120F" opacity={0.85} />)}
      <rect x={700} y={400} width={340} height={600} fill="none" stroke="#0C0809" strokeWidth={22} />
      <defs><LG id="bdl" x1={1} y1={0} x2={0} y2={0.6} stops={[[0, C.orange, 0.55], [1, C.orange, 0]]} /></defs>
      <polygon points={`720,440 1020,440 260,1520 -200,1520`} fill="url(#bdl)" opacity={g * 0.7} />
      <rect x={-300} y={1520} width={W + 600} height={600} fill="#0F0A0B" />
      <rect x={40} y={1240} width={760} height={110} rx={18} fill="#0A0708" />
      <rect x={40} y={1120} width={40} height={400} fill="#0A0708" />
      <rect x={770} y={1200} width={30} height={320} fill="#0A0708" />
      <Person x={500} y={1215} s={1.6} f={1} pose={POSE.stand} rot={-90} />
      <path d={`M150 1250 Q300 1150 520 1170 Q690 1180 760 1250Z`} fill="#140D0E" />
      <ellipse cx={180} cy={1215} rx={95} ry={34} fill="#140D0E" />
      <rect x={850} y={1330} width={150} height={190} fill="#0A0708" />
      <rect x={890} y={1310} width={56} height={22} rx={5} fill="#1A1A22" />
      {range(14).map((i) => (
        <circle key={i} cx={(hash(i) * 900 + 200 + u * 30 * (hash(i + 2) - 0.5)) % 1080} cy={700 + hash(i + 5) * 700 - u * 20} r={2 + hash(i + 3) * 3} fill={C.amber} opacity={0.35 * g} />
      ))}
    </g>
  );
};

// 5 — light falls across a sleeping face
const faceLight: Scene = (u, d) => {
  const k = u / d;
  return (
    <g>
      <Bg c="#2A0A0C" />
      <defs><clipPath id="flc"><path d={PROFILE} transform="translate(180 520) scale(1.9)" /></clipPath></defs>
      <path d={PROFILE} transform="translate(180 520) scale(1.9)" fill="#120707" />
      <g clipPath="url(#flc)">
        {range(5).map((i) => <rect key={i} x={-200} y={640 + i * 140 + 160 * k} width={1600} height={58} fill={C.orange} opacity={0.75} transform="rotate(-12 540 960)" />)}
      </g>
      {range(5).map((i) => <rect key={'w' + i} x={-200} y={640 + i * 140 + 160 * k} width={1600} height={58} fill={C.amber} opacity={0.08} transform="rotate(-12 540 960)" />)}
      <path d="M640 890 q34 18 70 2" stroke="#2A0E0C" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

// 6 — title over the cover mountains
const title: Scene = (u) => {
  const r = p(u, 0, 1.4);
  return (
    <g>
      <SkyRect id="tt" stops={[[0, C.navy], [0.45, '#140A3A'], [0.68, C.magenta], [0.82, C.pink], [1, C.orange]]} />
      <SunDisc id="tts" x={540} y={1340 - 160 * r} r={230} />
      <path d={`M-200 1560 L120 1200 L300 1380 L520 1080 L760 1400 L900 1260 L1300 1560 L1300 2200 L-200 2200Z`} fill="#3C0B2C" />
      <path d={`M-200 1700 L200 1420 L420 1600 L640 1380 L1000 1640 L1300 1520 L1300 2200 L-200 2200Z`} fill="#1E0618" />
      <path d={`M-200 1860 L300 1640 L700 1800 L1300 1660 L1300 2200 L-200 2200Z`} fill="#0D0409" />
      <defs><LG id="ttx" stops={[[0, '#FFF3D6'], [0.45, C.amber], [1, C.orange]]} /></defs>
      <g opacity={p(u, 0.05, 0.4)}>
        <Tx x={540} y={560} s={34} w={700} c={C.amber} ls={16 - 6 * r}>MORNING MASTERY</Tx>
      </g>
      {['WIN THE', 'FIRST HOUR'].map((l, i) => {
        const kk = p(u, 0.12 + i * 0.16, 0.6 + i * 0.16);
        return (
          <g key={i} opacity={kk} transform={`translate(0 ${(1 - kk) * 40})`}>
            <text x={540} y={720 + i * 170} fontFamily={FONT} fontWeight={800} fontSize={i ? 172 : 150} letterSpacing={-2} textAnchor="middle" fill="url(#ttx)">{l}</text>
          </g>
        );
      })}
      <rect x={540 - 220 * p(u, 0.6, 1.2, inOut)} y={930} width={440 * p(u, 0.6, 1.2, inOut)} height={4} fill={C.amber} />
    </g>
  );
};

// 7 — the fork: react or decide (overhead)
const choice: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.7, inOut);
  return (
    <g>
      <Bg c="#100C0D" />
      <path d="M540 2000 L540 1180 C540 1000 260 900 220 600" stroke="#2C3A55" strokeWidth={70} fill="none" />
      <path d="M540 1180 C540 1000 820 900 860 600" stroke="#5A1E14" strokeWidth={70} fill="none" />
      <path d="M540 2000 L540 1180 C540 1000 260 900 220 600" stroke={C.steel} strokeWidth={6} fill="none" strokeDasharray="26 20" opacity={0.7} />
      <path d="M540 1180 C540 1000 820 900 860 600" stroke={C.amber} strokeWidth={8} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - k)} />
      <Glow id="chp" x={220} y={520} r={200} c={C.steel} o={0.6} />
      <rect x={180} y={440} width={80} height={140} rx={14} fill="#0B1424" stroke={C.ice} strokeWidth={4} />
      <SunDisc id="chs" x={860} y={520} r={66} />
      <Tx x={220} y={700} s={30} w={700} c={C.ice} ls={6}>REACT</Tx>
      <Tx x={860} y={700} s={30} w={700} c={C.amber} ls={6}>DECIDE</Tx>
      {(() => {
        const t = clamp(k);
        const x = lerp(540, 760, t * t);
        const y = lerp(1300, 860, t);
        return (
          <g transform={`translate(${x} ${y})`}>
            <ellipse cx={0} cy={0} rx={34} ry={20} fill={C.sil} stroke={C.orange} strokeWidth={2} />
            <circle cx={0} cy={0} r={14} fill="#1A1112" />
          </g>
        );
      })()}
    </g>
  );
};

// 8 — feet meet the floor
const feet: Scene = (u) => {
  const drop = p(u, 0.05, 0.35, snap);
  const foot = (x: number, dl: number) => {
    const yy = lerp(1050, 1360, p(u, 0.05 + dl, 0.35 + dl, out));
    return <path key={x} d={`M${x} ${yy - 340} L${x} ${yy - 40} Q${x} ${yy} ${x + 40} ${yy} L${x + 210} ${yy} Q${x + 240} ${yy} ${x + 236} ${yy - 22} Q${x + 200} ${yy - 52} ${x + 90} ${yy - 80} L${x + 90} ${yy - 340}Z`} fill={C.sil} />;
  };
  return (
    <g>
      <SkyRect id="ftb" stops={[[0, '#3A140E'], [1, '#B4502A']]} />
      <defs><LG id="ftf" x2={1} y2={0} stops={[[0, '#2A120C'], [1, '#D2763A']]} /></defs>
      <rect x={-300} y={1360} width={W + 600} height={600} fill="url(#ftf)" />
      <polygon points={`1400,700 1400,1100 200,1900 -100,1900`} fill={C.orange} opacity={0.16} />
      <rect x={-300} y={560} width={W + 600} height={140} fill="#0B0607" />
      {foot(250, 0)}
      {foot(560, 0.08)}
      {drop > 0.9 && <ellipse cx={540} cy={1368} rx={300 + 300 * p(u, 0.35, 0.7)} ry={18} fill="none" stroke={C.amber} strokeWidth={3} opacity={1 - p(u, 0.35, 0.7)} />}
    </g>
  );
};

// 9 — alarm (digital 5:30) / (analog 6:30 callback)
const alarm: Scene = (u, d, v) => {
  if (v === '530') {
    const flip = p(u, 0.12, 0.26, snap);
    const sh = Math.sin(u * 90) * 6 * p(u, 0.2, 0.3);
    return (
      <g>
        <Bg c="#120B0C" />
        <Glow id="alg" x={540} y={960} r={600} c={C.crimson2} o={0.7 + 0.3 * Math.sin(u * 30)} />
        <g transform={`translate(${sh} 0)`}>
          <rect x={160} y={720} width={760} height={420} rx={60} fill="#0A0707" stroke="#3A1416" strokeWidth={6} />
          <Tx x={540} y={1035} s={250} w={600} c={C.coral} ls={8}>{flip > 0.5 ? '5:30' : '5:29'}</Tx>
        </g>
        {range(3).map((i) => {
          const q = ((u * 2.4 + i / 3) % 1);
          return <rect key={i} x={160 - q * 160} y={720 - q * 160} width={760 + q * 320} height={420 + q * 320} rx={60 + q * 60} fill="none" stroke={C.coral} strokeWidth={4} opacity={(1 - q) * 0.6 * p(u, 0.2, 0.3)} />;
        })}
      </g>
    );
  }
  const k = p(u, 0, d, out);
  const hr = lerp(150, 195, k);
  const mn = lerp(-180, 180, k);
  return (
    <g>
      <SkyRect id="al6" stops={[[0, '#3A0A12'], [1, C.orange]]} />
      <circle cx={540} cy={900} r={360} fill="#170D0E" stroke={C.amber} strokeWidth={8} />
      {range(60).map((i) => <line key={i} x1={540} y1={560} x2={540} y2={i % 5 ? 580 : 610} stroke={C.amber} strokeWidth={i % 5 ? 3 : 7} transform={`rotate(${i * 6} 540 900)`} opacity={i / 60 < k ? 1 : 0.3} />)}
      <line x1={540} y1={900} x2={540} y2={700} stroke={C.white} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hr} 540 900)`} />
      <line x1={540} y1={900} x2={540} y2={620} stroke={C.amber} strokeWidth={8} strokeLinecap="round" transform={`rotate(${mn} 540 900)`} />
      <circle cx={540} cy={900} r={18} fill={C.amber} />
      <Tx x={540} y={1360} s={40} w={700} c={C.white} ls={14}>YOUR HOUR</Tx>
    </g>
  );
};

// 10 — reaching for the phone in the dark
const reach: Scene = (u, d) => {
  const k = p(u, 0, d * 0.85, out);
  const buzz = Math.sin(u * 80) * 4;
  return (
    <g>
      <Bg c="#06080F" />
      <Glow id="rcg" x={760} y={1150} r={480} c={C.steel} o={0.8} />
      <rect x={520} y={1200} width={700} height={800} fill="#090B12" />
      <g transform={`translate(${buzz} 0)`}>
        <rect x={680} y={1140} width={190} height={56} rx={12} fill="#0B1424" stroke={C.ice} strokeWidth={3} />
        <rect x={690} y={1148} width={170} height={40} rx={8} fill={C.ice} opacity={0.85} />
      </g>
      <path d={`M-60 ${900} Q${200 + 260 * k} ${930 - 40 * k} ${300 + 380 * k} ${1100 + 30 * k}`} stroke={C.sil} strokeWidth={56} strokeLinecap="round" fill="none" />
      <path d={`M-60 ${900} Q${200 + 260 * k} ${930 - 40 * k} ${300 + 380 * k} ${1100 + 30 * k}`} stroke={C.ice} strokeWidth={56} strokeLinecap="round" fill="none" opacity={0.12} strokeDasharray="2 2000" />
    </g>
  );
};

// 11 — notification stack on a phone screen
const notifs: Scene = (u) => {
  const n = Math.min(9, Math.floor(u * 14));
  const tags = ['MESSAGE', 'REPLY NEEDED', 'BREAKING', 'REMINDER', 'NEW FOLLOWER', 'SALE ENDS', '3 MISSED', 'MENTION', 'URGENT'];
  return (
    <g>
      <Bg c="#070A12" />
      <Glow id="ntg" x={540} y={960} r={700} c={C.blue} o={0.7} />
      <rect x={230} y={260} width={620} height={1300} rx={80} fill="#0B1424" stroke="#22324F" strokeWidth={10} />
      <Tx x={540} y={420} s={92} w={300} c={C.ice}>5:41</Tx>
      {range(n).map((i) => {
        const age = u - i / 14;
        const kk = p(age, 0, 0.12, snap);
        const y = 480 + (n - 1 - i) * 112;
        return (
          <g key={i} transform={`translate(0 ${(1 - kk) * -60})`} opacity={kk * (1 - (n - 1 - i) * 0.07)}>
            <rect x={265} y={y} width={550} height={96} rx={24} fill="#17233A" />
            <circle cx={318} cy={y + 48} r={24} fill={i % 3 ? C.coral : C.steel} />
            <Tx x={360} y={y + 42} s={24} w={700} c={C.white} a="start" ls={2}>{tags[i]}</Tx>
            <rect x={360} y={y + 56} width={300 - (i % 3) * 60} height={12} rx={6} fill={C.steel} opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};

// 12 — the feed, fast scroll
const feed: Scene = (u) => {
  const sp = 2400 * u + 900 * u * u;
  const cols = [C.steel, C.crimson2, '#22324F', C.coral, C.blue, '#3A4A63'];
  return (
    <g>
      <Bg c="#05070C" />
      <defs><filter id="fdb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`0 ${6 + u * 10}`} /></filter></defs>
      <g filter="url(#fdb)">
        {range(3).map((c) =>
          range(9).map((r) => {
            const hh = 300 + hash(c * 9 + r) * 260;
            const y = ((r * 420 - sp * (0.8 + c * 0.15)) % 3780 + 3780) % 3780 - 600;
            return (
              <g key={`${c}-${r}`}>
                <rect x={60 + c * 330} y={y} width={300} height={hh} rx={26} fill={cols[(c + r) % 6]} opacity={0.85} />
                <rect x={80 + c * 330} y={y + hh - 60} width={180} height={14} rx={7} fill={C.white} opacity={0.5} />
                {hash(c + r * 3) > 0.5 && <polygon points={`${190 + c * 330},${y + hh / 2 - 40} ${190 + c * 330},${y + hh / 2 + 40} ${250 + c * 330},${y + hh / 2}`} fill={C.white} opacity={0.8} />}
              </g>
            );
          }),
        )}
      </g>
    </g>
  );
};

// 13 — attention pulled out of the head
const attention: Scene = (u, d) => {
  const k = p(u, 0, d * 0.6, out);
  const icons = range(9).map((i) => ({x: 620 + hash(i) * 400, y: 380 + i * 140 + hash(i + 3) * 60, r: 34 + hash(i + 1) * 20}));
  const jx = Math.sin(u * 50) * 6 * k;
  return (
    <g>
      <Bg c="#0A0C14" />
      <path d={PROFILE} transform={`translate(${-80 + jx} 600) scale(1.25)`} fill={C.sil} stroke="#2A3550" strokeWidth={3} />
      {icons.map((ic, i) => {
        const kk = p(u, i * 0.04, i * 0.04 + 0.3);
        const sx = 200 + jx;
        const sy = 760 + (i - 4) * 18;
        return (
          <g key={i} opacity={kk}>
            <path d={`M${sx} ${sy} Q${(sx + ic.x) / 2} ${sy - 60 + i * 10} ${ic.x} ${ic.y}`} stroke={i % 2 ? C.coral : C.ice} strokeWidth={3} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - kk)} />
            <circle cx={ic.x} cy={ic.y} r={ic.r * (1 + 0.12 * Math.sin(u * 20 + i))} fill={i % 2 ? C.crimson2 : '#1A2A48'} stroke={i % 2 ? C.coral : C.ice} strokeWidth={3} />
            <Tx x={ic.x} y={ic.y + 12} s={ic.r} w={800} c={C.white}>{['!', '@', '♥', '✉', '…', '#', '!', '?', '$'][i]}</Tx>
          </g>
        );
      })}
    </g>
  );
};

// 14 — crowded, tense street; one person still
const crowd: Scene = (u) => (
  <g>
    <SkyRect id="crw" stops={[[0, '#5A0E10'], [0.6, C.crimson2], [1, '#3A0708']]} />
    {range(3).map((row) =>
      range(12).map((i) => {
        const dir = (i + row) % 2 ? 1 : -1;
        const s = 1.3 + row * 0.7;
        const sp = (90 + hash(i * 7 + row) * 120) * s;
        const x = ((hash(i + row * 13) * 1600 + dir * sp * u) % 1600 + 1600) % 1600 - 260;
        return <Person key={`${row}-${i}`} x={x} y={1000 + row * 300} s={s} f={dir} pose={walk(u * 9 + i, 1)} fill={['#6A1A1C', '#3A0B0C', '#120505'][row]} />;
      }),
    )}
    <Person x={540} y={1520} s={2.3} f={1} pose={{...POSE.stand, a1: 40, e1: 80, hd: 26}} fill={C.sil} rim={C.ice} />
    <Glow id="crp" x={600} y={1100} r={90} c={C.ice} o={0.7} />
  </g>
);

// 15 — overhead: lying in the dark, face lit by the phone
const phoneDark: Scene = (u, d) => {
  const k = u / d;
  return (
    <g transform={`rotate(${-6 + 8 * k} 540 960)`}>
      <Bg c="#030409" />
      <rect x={210} y={300} width={660} height={1340} rx={30} fill="#0B0D14" />
      <rect x={270} y={360} width={540} height={220} rx={60} fill="#11141D" />
      <Glow id="pdg" x={560} y={720} r={360} c={C.steel} o={0.85} />
      <ellipse cx={540} cy={560} rx={64} ry={78} fill="#0A0B10" />
      <path d="M420 660 Q540 620 660 660 L700 1300 Q540 1360 380 1300Z" fill="#0A0B10" />
      <path d="M300 900 L880 900 L880 1560 L300 1560Z" fill="#141826" opacity={0.95} />
      <rect x={500} y={690} width={100} height={170} rx={14} fill={C.ice} transform="rotate(-10 550 775)" />
      <Tx x={550} y={790} s={30} w={700} c="#0B1424">5:47</Tx>
      <Tx x={540} y={1760} s={28} w={700} c={C.steel} ls={8} o={p(u, 0.2, 0.5)}>23 MINUTES LATER</Tx>
    </g>
  );
};

// 16 — messages: chat bubbles everywhere
const bubbles: Scene = (u) => (
  <g>
    <Bg c="#0B0E18" />
    {range(26).map((i) => {
      const at = hash(i) * 0.55;
      const kk = p(u, at, at + 0.14, snap);
      const right = hash(i + 4) > 0.5;
      const x = 60 + hash(i + 1) * 640;
      const y = 120 + (i % 13) * 135 + (i > 12 ? 60 : 0);
      const w = 220 + hash(i + 2) * 200;
      return (
        <g key={i} transform={`translate(${x + w / 2} ${y + 40}) scale(${kk}) translate(${-x - w / 2} ${-y - 40})`} opacity={kk}>
          <rect x={x} y={y} width={w} height={84} rx={42} fill={right ? C.coral : '#22324F'} />
          <polygon points={right ? `${x + w - 40},${y + 70} ${x + w + 12},${y + 96} ${x + w - 70},${y + 78}` : `${x + 40},${y + 70} ${x - 12},${y + 96} ${x + 70},${y + 78}`} fill={right ? C.coral : '#22324F'} />
          {range(3).map((j) => <circle key={j} cx={x + w / 2 - 30 + j * 30} cy={y + 42} r={8} fill={C.white} opacity={0.75} />)}
        </g>
      );
    })}
  </g>
);

// 17 — notifications: app grid with badges
const badges: Scene = (u) => (
  <g>
    <SkyRect id="bdg" stops={[[0, '#0E1730'], [1, '#05070C']]} />
    {range(24).map((i) => {
      const c = i % 4;
      const r = Math.floor(i / 4);
      const x = 120 + c * 220;
      const y = 300 + r * 230;
      const at = hash(i * 2.3) * 0.5;
      const kk = p(u, at, at + 0.12, snap);
      const n = Math.max(1, Math.floor((u - at) * 40 * hash(i + 9)) + 1);
      return (
        <g key={i}>
          <rect x={x} y={y} width={160} height={160} rx={40} fill={['#22324F', '#3A4A63', '#173052', '#2B2627'][(i + r) % 4]} />
          <rect x={x + 50} y={y + 50} width={60} height={60} rx={14} fill={C.ice} opacity={0.25} />
          {kk > 0 && (
            <g transform={`translate(${x + 150} ${y + 10}) scale(${kk})`}>
              <circle r={36} fill="#E0242B" stroke="#05070C" strokeWidth={5} />
              <Tx x={0} y={11} s={30} w={800} c={C.white}>{n > 99 ? '99+' : n}</Tx>
            </g>
          )}
        </g>
      );
    })}
  </g>
);

// 18 — opinions: typographic noise
const opinions: Scene = (u) => {
  const words = ['SHOULD', 'MUST', 'WHY?', 'NEVER', 'ALWAYS', 'THEY SAY', 'HURRY', 'BETTER', 'NOW!', 'WRONG', 'LOOK', 'REPLY'];
  return (
    <g>
      <Bg c="#1A0607" />
      {words.map((w, i) => {
        const at = i * 0.045;
        const kk = p(u, at, at + 0.2);
        const side = i % 4;
        const fx = [-400, 1480, 540, 540][side];
        const fy = [960, 960, -200, 2100][side];
        const tx = 120 + hash(i) * 840;
        const ty = 220 + hash(i + 7) * 1480;
        return (
          <g key={i} transform={`translate(${lerp(fx, tx, kk)} ${lerp(fy, ty, kk)}) rotate(${(hash(i + 2) - 0.5) * 30})`}>
            <Tx x={0} y={0} s={60 + hash(i + 3) * 90} w={800} c={i % 3 === 0 ? C.coral : i % 3 === 1 ? C.white : '#7A2A2C'} o={0.9}>{w}</Tx>
          </g>
        );
      })}
    </g>
  );
};

// 19–21 — rapid distraction flashes
const flash: Scene = (u, d, v) => {
  if (v === 'a')
    return (
      <g>
        <Bg c={C.crimson} />
        {range(16).map((i) => <polygon key={i} points={`540,960 ${540 + Math.cos(i * 0.39 + u) * 1600},${960 + Math.sin(i * 0.39 + u) * 1600} ${540 + Math.cos(i * 0.39 + u + 0.18) * 1600},${960 + Math.sin(i * 0.39 + u + 0.18) * 1600}`} fill={C.crimson2} />)}
        <g transform={`translate(540 960) scale(${0.8 + 0.6 * p(u, 0, 0.2, snap)})`}>
          <circle r={260} fill="#E0242B" stroke={C.white} strokeWidth={14} />
          <Tx x={0} y={70} s={200} w={800} c={C.white}>99+</Tx>
        </g>
      </g>
    );
  if (v === 'b')
    return (
      <g>
        <Bg c="#05070C" />
        {range(15).map((i) => {
          const c = i % 3;
          const r = Math.floor(i / 3);
          const on = hash(i + Math.floor(u * 30)) > 0.4;
          return (
            <g key={i}>
              <rect x={40 + c * 340} y={80 + r * 360} width={320} height={340} rx={20} fill={on ? '#22324F' : '#121A2C'} />
              <polygon points={`${170 + c * 340},${200 + r * 360} ${170 + c * 340},${300 + r * 360} ${250 + c * 340},${250 + r * 360}`} fill={C.white} opacity={on ? 0.9 : 0.3} />
            </g>
          );
        })}
      </g>
    );
  return (
    <g>
      <Bg c="#0E0A1E" />
      {range(30).map((i) => {
        const y = 2000 - ((u * 2400 + hash(i) * 2000) % 2200);
        const x = 80 + hash(i + 1) * 920;
        const s = 0.6 + hash(i + 2) * 1.4;
        return <path key={i} d="M0 -10 C-20 -40 -60 -10 0 30 C60 -10 20 -40 0 -10Z" transform={`translate(${x} ${y}) scale(${s * 2})`} fill={i % 2 ? C.pink : C.coral} opacity={0.85} />;
      })}
      <Tx x={540} y={1000} s={150} w={800} c={C.white}>+{1204 + Math.floor(u * 3000)}</Tx>
    </g>
  );
};

// 22 — glitch, then the screen dies
const glitch: Scene = (u, d) => {
  const off = p(u, d * 0.55, d * 0.8, inOut);
  const sy = 1 - off * 0.995;
  return (
    <g>
      <Bg c="#000" />
      <g transform={`translate(540 960) scale(${1 + off * 0.2} ${sy}) translate(-540 -960)`} opacity={1 - p(u, d * 0.8, d * 0.95)}>
        {range(22).map((i) => {
          const o = (hash(i + Math.floor(u * 40)) - 0.5) * 220 * (1 - off * 0.5);
          return (
            <g key={i}>
              <rect x={o - 12} y={i * 88} width={W} height={88} fill={C.coral} opacity={0.35} />
              <rect x={o + 12} y={i * 88} width={W} height={88} fill={C.steel} opacity={0.35} />
              <rect x={o} y={i * 88} width={W} height={84} fill={i % 3 ? '#17233A' : '#2B2627'} />
              {i % 2 === 0 && <rect x={o + 120 + hash(i) * 300} y={i * 88 + 30} width={300} height={22} fill={C.white} opacity={0.5} />}
            </g>
          );
        })}
      </g>
      {off > 0.8 && <rect x={540 - 500 * (1 - p(u, d * 0.8, d))} y={958} width={1000 * (1 - p(u, d * 0.8, d))} height={4} fill={C.white} />}
      {u > d * 0.85 && <Tx x={540} y={1000} s={110} w={800} c={C.amber} ls={20} o={p(u, d * 0.85, d * 0.95)}>STOP.</Tx>}
    </g>
  );
};

// 23 — the phone goes face down
const faceDown: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.6, inOut);
  const lit = 1 - k;
  return (
    <g>
      <Bg c="#1E1212" />
      <rect x={-300} y={1180} width={W + 600} height={900} fill="#3A2420" />
      <Glow id="fdw" x={1080} y={600} r={800} c={C.orange} o={0.15 + 0.5 * k} />
      <Glow id="fdp" x={540} y={1100} r={320} c={C.ice} o={0.6 * lit} />
      <g transform={`translate(540 1150) scale(1 ${Math.cos(k * Math.PI)}) translate(-540 -1150)`}>
        <rect x={360} y={1120} width={360} height={60} rx={14} fill={k < 0.5 ? C.ice : '#0B0B0D'} stroke="#2A2A30" strokeWidth={4} />
      </g>
      <ellipse cx={540} cy={1200} rx={260} ry={14} fill="#000" opacity={0.6} />
    </g>
  );
};

// 24 — curtains open on the sunrise
const curtains: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.8, inOut);
  const curtain = (side: number) => {
    const edge = 540 + side * (10 + 470 * k);
    const outer = side < 0 ? -100 : 1180;
    const wv = range(6).map((i) => `${edge + Math.sin(i * 1.3 + u * 3) * 18 * side},${200 + i * 300}`).join(' L');
    return <path d={`M${outer} 160 L${wv} L${outer} 1900Z`} fill={C.crimson} stroke="#4A0405" strokeWidth={6} />;
  };
  return (
    <g>
      <SkyRect id="crt" stops={DAWN} h={1500} />
      <SunDisc id="crs" x={540} y={1150 - 200 * k} r={150} />
      <Skyline seed={41} y={1500} h0={80} h1={260} w0={50} w1={120} fill="#2A0A20" />
      <rect x={-300} y={1500} width={W + 600} height={600} fill="#130A0B" />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#000" opacity={0.85 * (1 - k)} />
      <rect x={80} y={180} width={920} height={1320} fill="none" stroke="#0C0809" strokeWidth={30} />
      <line x1={540} y1={180} x2={540} y2={1500} stroke="#0C0809" strokeWidth={18} />
      <line x1={80} y1={840} x2={1000} y2={840} stroke="#0C0809" strokeWidth={18} />
      {curtain(-1)}
      {curtain(1)}
      <Front x={540} y={1880} s={2.6} arms={10 + 20 * k} rim={C.orange} />
    </g>
  );
};

// 25 — light floods the floor (overhead)
const flood: Scene = (u, d) => {
  const k = p(u, 0, d, out);
  const L = lerp(80, 1300, k);
  return (
    <g>
      <Bg c="#140D0D" />
      {range(14).map((i) => <line key={i} x1={-300} y1={i * 150} x2={1400} y2={i * 150 + 80} stroke="#0A0606" strokeWidth={5} />)}
      <polygon points={`820,-40 1180,-40 ${1180 - L * 0.3},${L} ${820 - L * 0.6},${L}`} fill={C.orange} opacity={0.85} />
      <line x1={1000} y1={-40} x2={1000 - L * 0.45} y2={L} stroke="#140D0D" strokeWidth={18} />
      <line x1={820 - L * 0.22} y1={L * 0.45} x2={1180 - L * 0.12} y2={L * 0.45} stroke="#140D0D" strokeWidth={18} />
      <ellipse cx={360} cy={1200} rx={290} ry={200} fill="#5A0F12" opacity={0.85} />
      <circle cx={180} cy={420} r={90} fill="#10190F" />
      {range(7).map((i) => <ellipse key={i} cx={180 + Math.cos(i) * 70} cy={420 + Math.sin(i) * 70} rx={50} ry={22} transform={`rotate(${i * 51} ${180 + Math.cos(i) * 70} ${420 + Math.sin(i) * 70})`} fill="#24361A" />)}
    </g>
  );
};

// 26 — water poured into a glass
const water: Scene = (u, d) => {
  const lvl = p(u, 0.1, d, lin);
  const top = 1460 - 640 * lvl;
  return (
    <g>
      <Bg c="#1A0C0B" />
      <Glow id="wtg" x={540} y={1050} r={700} c={C.orange} o={0.6} />
      <defs>
        <clipPath id="wtc"><polygon points="340,700 740,700 700,1480 380,1480" /></clipPath>
        <LG id="wtw" stops={[[0, '#FFE6B0', 0.85], [1, C.orange, 0.7]]} />
      </defs>
      <rect x={520} y={-100} width={28 - 10 * lvl} height={top + 120} fill="#FFE6B0" opacity={0.85} rx={12} />
      <g clipPath="url(#wtc)">
        <path d={`M300 ${top} ${range(9).map((i) => `Q${330 + i * 55} ${top + Math.sin(u * 14 + i) * 12} ${357 + i * 55} ${top}`).join(' ')} L800 1500 L300 1500Z`} fill="url(#wtw)" />
        {range(12).map((i) => <circle key={i} cx={400 + hash(i) * 280} cy={1460 - ((u * 500 + hash(i + 1) * 600) % Math.max(10, 1460 - top))} r={3 + hash(i + 2) * 6} fill={C.white} opacity={0.5} />)}
      </g>
      <polygon points="340,700 740,700 700,1480 380,1480" fill="none" stroke={C.paper} strokeWidth={8} strokeLinejoin="round" opacity={0.9} />
      <line x1={380} y1={760} x2={410} y2={1400} stroke={C.white} strokeWidth={10} opacity={0.35} strokeLinecap="round" />
      <rect x={-300} y={1480} width={W + 600} height={600} fill="#0E0707" />
    </g>
  );
};

// 27 — stillness: seated, breathing with the sun
const meditate: Scene = (u) => {
  const br = 0.5 + 0.5 * Math.sin(u * 3.2 - 1.5);
  return (
    <g>
      <SkyRect id="mdt" stops={[[0, '#2A0508'], [0.6, C.crimson], [1, C.coral2]]} />
      <SunDisc id="mds" x={540} y={900} r={300} />
      {range(4).map((i) => <circle key={i} cx={540} cy={900} r={340 + i * 90 + br * 40} fill="none" stroke={C.amber} strokeWidth={2} opacity={0.5 - i * 0.1} />)}
      <rect x={-300} y={1500} width={W + 600} height={700} fill="#1E0506" />
      <Front x={540} y={1500} s={3.2} arms={28} sitX fill={C.sil} />
    </g>
  );
};

// 28 — wide horizon, a small figure on the ridge
const horizon: Scene = (u) => (
  <g>
    <SkyRect id="hzn" stops={[[0, C.navy], [0.4, '#2A0E4A'], [0.62, C.magenta], [0.75, C.pink], [0.85, C.orange]]} h={1300} />
    <SunDisc id="hzs" x={300} y={1180} r={90} />
    <path d={`M-300 1250 Q${100 - u * 30} 1050 400 1200 T1000 1140 T1500 1200 L1500 2200 L-300 2200Z`} fill="#5A0C3A" />
    <rect x={-300} y={1230} width={W + 600} height={60} fill={C.pink} opacity={0.2} />
    <path d={`M-300 1420 Q${200 - u * 60} 1280 600 1400 T1500 1380 L1500 2200 L-300 2200Z`} fill="#30071F" />
    <path d={`M-300 1640 Q${350 - u * 110} 1520 760 1560 Q900 1570 1500 1700 L1500 2200 L-300 2200Z`} fill="#110309" />
    <Person x={760} y={1478} s={0.9} f={-1} pose={POSE.stand} />
  </g>
);

// 29 — journal opens (top-down)
const journal: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.75, inOut);
  const sx = Math.cos(k * Math.PI);
  return (
    <g>
      <Bg c="#2A1712" />
      {range(8).map((i) => <rect key={i} x={-300} y={i * 260} width={W + 600} height={4} fill="#1C0E0B" />)}
      <rect x={540} y={560} width={400} height={760} rx={10} fill={C.paper} />
      {range(14).map((i) => <line key={i} x1={580} y1={640 + i * 46} x2={900} y2={640 + i * 46} stroke={C.coral} strokeWidth={2} opacity={0.35} />)}
      <rect x={140} y={560} width={400} height={760} rx={10} fill={C.paper} opacity={k > 0.5 ? 1 : 0} />
      <g transform={`translate(540 0) scale(${sx} 1) translate(-540 0)`}>
        <rect x={540} y={560} width={404} height={760} rx={12} fill={sx > 0 ? C.crimson : '#E9DCCB'} />
        {sx > 0 && <rect x={860} y={560} width={22} height={760} fill="#4A0405" />}
        {sx > 0 && <Tx x={740} y={960} s={40} w={700} c={C.amber} ls={8}>MORNING</Tx>}
      </g>
      <rect x={950} y={700} width={22} height={420} rx={11} fill="#0C0909" transform="rotate(12 960 900)" />
    </g>
  );
};

// 30 — the plan gets written
const writeToday: Scene = (u, d) => {
  const lines = ['Today, three things:', '1  Deep work — 90 min', '2  Move — 20 min', '3  Read — 10 pages'];
  const k = p(u, 0.05, d * 0.95, lin) * lines.length;
  const li = Math.min(lines.length - 1, Math.floor(k));
  const frac = k - li;
  return (
    <g transform={`rotate(-5 540 960)`}>
      <Bg c={C.paper} />
      {range(26).map((i) => <line key={i} x1={-300} y1={i * 90} x2={1400} y2={i * 90} stroke={C.coral} strokeWidth={2} opacity={0.3} />)}
      <line x1={150} y1={-300} x2={150} y2={2300} stroke={C.coral} strokeWidth={3} opacity={0.6} />
      {lines.map((l, i) => {
        const vis = i < li ? 1 : i === li ? frac : 0;
        return (
          <g key={i}>
            <defs><clipPath id={`wtc${i}`}><rect x={170} y={640 + i * 180 - 90} width={(i ? 780 : 860) * vis} height={130} /></clipPath></defs>
            <g clipPath={`url(#wtc${i})`}>
              <Tx x={190} y={720 + i * 180} s={i ? 64 : 72} w={i ? 500 : 700} c={i ? '#2A1A1B' : C.crimson} a="start" it>{l}</Tx>
            </g>
          </g>
        );
      })}
      <g transform={`translate(${190 + (li ? 780 : 860) * frac} ${700 + li * 180})`}>
        <rect x={-8} y={-300} width={26} height={300} rx={10} fill="#0C0909" transform="rotate(28)" />
        <circle r={6} fill="#0C0909" />
      </g>
    </g>
  );
};

// 31 — filter: what deserves attention
const funnel: Scene = (u, d) => {
  const k = u / d;
  return (
    <g>
      <Bg c={C.char} />
      <path d="M140 640 L940 640 L620 1180 L620 1400 L460 1400 L460 1180Z" fill="#241012" stroke={C.edge} strokeWidth={6} />
      {range(40).map((i) => {
        const at = hash(i) * 0.9;
        const q = clamp((u - at) / 0.6);
        if (q <= 0) return null;
        const pass = i % 13 === 0;
        const x0 = 160 + hash(i + 2) * 760;
        const y = lerp(200, pass ? 1520 : 900 + hash(i + 5) * 120, q);
        const x = pass ? lerp(x0, 540, clamp(q * 1.3)) : x0 + (q > 0.7 ? (x0 < 540 ? -1 : 1) * (q - 0.7) * 900 : 0);
        return <circle key={i} cx={x} cy={y} r={pass ? 20 : 12} fill={pass ? C.amber : C.dim} opacity={pass ? 1 : 1 - clamp((q - 0.7) * 3)} />;
      })}
      {range(3).map((i) => (
        <g key={'s' + i} opacity={p(u, 0.8 + i * 0.12, 1.0 + i * 0.12)}>
          <rect x={210 + i * 230} y={1580} width={200} height={130} rx={20} fill={C.crimson} stroke={C.edge} strokeWidth={4} />
          <Tx x={310 + i * 230} y={1668} s={64} w={800} c={C.amber}>{i + 1}</Tx>
        </g>
      ))}
      <Tx x={540} y={520} s={30} w={700} c={C.mute} ls={8} o={1 - k * 0.5}>EVERYTHING ELSE CAN WAIT</Tx>
    </g>
  );
};

// 32 — breakfast (top-down bowl)
const breakfast: Scene = (u) => (
  <g>
    <Bg c="#3A1A12" />
    <circle cx={540} cy={900} r={420} fill="#E9DCCB" />
    <circle cx={540} cy={900} r={330} fill="#F3E7DA" stroke="#D8C6B0" strokeWidth={10} />
    <circle cx={540} cy={900} r={290} fill="#E8C98E" />
    {range(30).map((i) => {
      const at = (i % 10) * 0.05 + Math.floor(i / 10) * 0.2;
      const kk = p(u, at, at + 0.2, snap);
      const a = hash(i) * Math.PI * 2;
      const r = Math.sqrt(hash(i + 3)) * 230;
      const kind = Math.floor(i / 10);
      return <circle key={i} cx={540 + Math.cos(a) * r} cy={900 + Math.sin(a) * r} r={(kind === 0 ? 26 : kind === 1 ? 38 : 18) * kk} fill={[C.magenta, C.amber, C.crimson2][kind]} stroke={kind === 1 ? '#F5E2A8' : 'none'} strokeWidth={6} />;
    })}
    <path d="M900 1240 L1100 1640" stroke="#BFB1A0" strokeWidth={30} strokeLinecap="round" />
    <ellipse cx={890} cy={1220} rx={48} ry={70} fill="#BFB1A0" transform="rotate(-27 890 1220)" />
  </g>
);

// 33 — coffee steam at the window
const coffee: Scene = (u) => (
  <g>
    <SkyRect id="cfw" stops={[[0, '#5A1A2A'], [0.6, C.coral2], [1, C.amber]]} h={1300} />
    <rect x={-300} y={1300} width={W + 600} height={700} fill="#140A0A" />
    <rect x={60} y={200} width={960} height={1100} fill="none" stroke="#140A0A" strokeWidth={40} />
    <path d="M360 1000 L360 1270 Q360 1320 410 1320 L670 1320 Q720 1320 720 1270 L720 1000Z" fill={C.sil} />
    <path d="M720 1060 Q840 1060 840 1150 Q840 1240 720 1240" stroke={C.sil} strokeWidth={34} fill="none" />
    {range(4).map((i) => (
      <path key={i} d={`M${440 + i * 60} 980 ${range(6).map((j) => `Q${440 + i * 60 + Math.sin(u * 3 + j + i) * 40} ${940 - j * 80} ${440 + i * 60 + Math.sin(u * 3 + j + 1 + i) * 20} ${900 - j * 80}`).join(' ')}`} stroke={C.white} strokeWidth={10} fill="none" opacity={0.25} strokeLinecap="round" />
    ))}
  </g>
);

// 34 — laces tie, shoe ready
const shoes: Scene = (u, d) => {
  const k = p(u, 0, d * 0.85, inOut);
  return (
    <g>
      <Bg c="#2A1310" />
      <rect x={-300} y={1300} width={W + 600} height={700} fill="#140A09" />
      <path d="M120 1300 L120 1120 Q140 980 300 960 L520 900 Q640 1000 820 1080 Q980 1140 990 1240 L990 1300Z" fill={C.sil} />
      <path d="M100 1300 L1010 1300 L1000 1340 L110 1340Z" fill={C.coral} />
      {range(5).map((i) => {
        const kk = clamp(k * 6 - i);
        const x = 380 + i * 80;
        const y = 960 + i * 34;
        return <path key={i} d={`M${x} ${y} L${x + 70} ${y + 60} M${x + 70} ${y} L${x} ${y + 60}`} stroke={C.amber} strokeWidth={8} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - kk)} />;
      })}
      <path d="M400 940 C300 820 220 900 340 950 C240 1020 330 1080 400 960" stroke={C.amber} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800 * (1 - clamp(k * 6 - 5))} />
    </g>
  );
};

// 35 — running over the hills at sunrise
const runHills: Scene = (u) => (
  <g>
    <SkyRect id="rhs" stops={[[0, '#1A0A3A'], [0.5, C.magenta], [0.75, C.pink], [1, C.amber]]} h={1300} />
    <SunDisc id="rhd" x={760} y={1120} r={170} />
    {[['#7A1440', 1240, 60, 0.2], ['#3A0A22', 1380, 90, 0.5], ['#140509', 1520, 60, 1.2]].map(([c, y, a, sp], i) => (
      <path key={i} d={`M-400 ${y} ${range(8).map((j) => `Q${-400 + j * 300 + 150 - ((u * 400 * (sp as number)) % 600)} ${(y as number) - (a as number)} ${-400 + (j + 1) * 300 - ((u * 400 * (sp as number)) % 600)} ${y}`).join(' ')} L1800 2200 L-400 2200Z`} fill={c as string} />
    ))}
    <Person x={480} y={1440} s={1.6} pose={run(u * 13)} rim={C.amber} />
    {range(10).map((i) => <circle key={i} cx={430 - ((u * 900 + i * 60) % 500)} cy={1520 + hash(i) * 10} r={4 + hash(i) * 6} fill={C.orange} opacity={0.4} />)}
  </g>
);

// 36 — overhead track, a glowing trail
const track: Scene = (u, d) => {
  const a = -Math.PI / 2 + (u / d) * Math.PI * 1.1;
  const R = 430;
  const px = 540 + Math.cos(a) * R;
  const py = 960 + Math.sin(a) * R * 1.6;
  return (
    <g>
      <Bg c="#13200F" />
      <ellipse cx={540} cy={960} rx={500} ry={800} fill={C.crimson} />
      <ellipse cx={540} cy={960} rx={360} ry={580} fill="#1E3018" />
      {range(5).map((i) => <ellipse key={i} cx={540} cy={960} rx={375 + i * 30} ry={600 + i * 50} fill="none" stroke={C.white} strokeWidth={3} opacity={0.55} />)}
      <path d={`M${540} ${960 - R * 1.6} A${R} ${R * 1.6} 0 ${u / d > 0.9 ? 1 : 0} 1 ${px} ${py}`} stroke={C.amber} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={px} cy={py} r={22} fill={C.sil} stroke={C.amber} strokeWidth={5} />
      <Tx x={540} y={980} s={70} w={800} c={C.amber}>{(0.2 + (u / d) * 0.6).toFixed(2)} KM</Tx>
    </g>
  );
};

// 37 — stretch in the window light
const stretch: Scene = (u, d) => {
  const k = p(u, 0, d * 0.7, inOut);
  return (
    <g>
      <Bg c="#3A1210" />
      <rect x={140} y={200} width={800} height={1200} fill={C.amber} />
      {range(3).map((i) => <rect key={i} x={140 + i * 266 + 128} y={200} width={10} height={1200} fill="#3A1210" />)}
      {range(4).map((i) => <rect key={'h' + i} x={140} y={200 + i * 300 + 145} width={800} height={10} fill="#3A1210" />)}
      <polygon points="140,1400 940,1400 1300,2000 -200,2000" fill={C.orange} opacity={0.35} />
      <rect x={-300} y={1400} width={W + 600} height={10} fill="#140606" />
      <Front x={540} y={1600} s={3} arms={lerp(20, 172, k)} legs={30} />
    </g>
  );
};

export const ScenesA: Record<string, Scene> = {city, street, wall, bedroom, faceLight, title, choice, feet, alarm, reach, notifs, feed, attention, crowd, phoneDark, bubbles, badges, opinions, flash, glitch, faceDown, curtains, flood, water, meditate, horizon, journal, writeToday, funnel, breakfast, coffee, shoes, runHills, track, stretch};
export {Bg, SkyRect, SunDisc, DAWN};
export {Check, Stamp, RG};
