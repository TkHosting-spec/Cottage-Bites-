import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, Check, FONT, Front, Glow, H, LG, Person, POSE, Skyline, Stamp, Tx, W, clamp, hash, inOut, lerp, lin, out, p, range, run, snap, walk} from './lib';
import {Bg, DAWN, Scene, SkyRect, SunDisc} from './ScenesA';

// 38 — reading in the armchair
const reading: Scene = (u) => (
  <g>
    <Bg c="#1E0E0C" />
    {range(4).map((r) =>
      range(10).map((i) => <rect key={`${r}-${i}`} x={560 + i * 46 + (hash(i + r) * 6)} y={300 + r * 210 + hash(i * 3 + r) * 40} width={38} height={170 - hash(i * 3 + r) * 40} fill={[C.crimson, '#4A2A22', C.edge, '#2A1A18'][(i + r) % 4]} />),
    )}
    {range(5).map((r) => <rect key={'s' + r} x={540} y={470 + r * 210} width={520} height={14} fill="#120807" />)}
    <polygon points={`250,520 420,520 900,1700 -200,1700`} fill={C.amber} opacity={0.14 + 0.03 * Math.sin(u * 8)} />
    <Glow id="rdl" x={330} y={540} r={300} c={C.amber} o={0.8} />
    <path d="M260 520 L400 520 L370 430 L290 430Z" fill={C.amber} />
    <line x1={330} y1={520} x2={330} y2={1620} stroke="#0C0707" strokeWidth={10} />
    <rect x={-300} y={1620} width={W + 600} height={500} fill="#0E0707" />
    <path d="M300 1620 L300 1250 Q300 1120 430 1140 L460 1350 L760 1350 Q820 1350 820 1420 L820 1620Z" fill="#130909" />
    <Person x={560} y={1330} s={1.9} f={1} pose={{...POSE.sit, a1: 55, e1: 70, a2: 45, e2: 80, hd: 24}} rim={C.orange} />
    <g transform={`translate(712 1180) rotate(${-20 + Math.sin(u * 6) * 2})`}>
      <rect x={-50} y={-36} width={100} height={72} rx={4} fill={C.paper} />
      <line x1={0} y1={-36} x2={0} y2={36} stroke="#BFB1A0" strokeWidth={3} />
    </g>
  </g>
);

// 39 — pages turning (close-up)
const pages: Scene = (u) => (
  <g>
    <Bg c="#2A1310" />
    <Glow id="pgg" x={540} y={1000} r={700} c={C.orange} o={0.45} />
    <path d="M80 1300 Q300 1240 540 1300 Q780 1240 1000 1300 L1000 720 Q780 660 540 720 Q300 660 80 720Z" fill={C.paper} />
    {range(9).map((i) => <line key={i} x1={130} y1={800 + i * 52} x2={490} y2={800 + i * 52} stroke="#6A5A50" strokeWidth={4} opacity={0.35} />)}
    {range(9).map((i) => <line key={'r' + i} x1={590} y1={800 + i * 52} x2={950} y2={800 + i * 52} stroke="#6A5A50" strokeWidth={4} opacity={0.35} />)}
    {range(4).map((i) => {
      const q = clamp((u * 5.5 - i * 0.9) % 4);
      if (q <= 0 || q >= 1) return null;
      const a = q * Math.PI;
      const ex = 540 + Math.cos(a) * 460;
      const lift = Math.sin(a) * 280;
      return <path key={'p' + i} d={`M540 720 Q${(540 + ex) / 2} ${700 - lift} ${ex} ${720 - lift * 0.4} L${ex} ${1300 - lift * 0.4} Q${(540 + ex) / 2} ${1280 - lift} 540 1300Z`} fill={q < 0.5 ? '#FBF3E8' : '#E9DCCB'} stroke="#D8C6B0" strokeWidth={2} />;
    })}
    <line x1={540} y1={720} x2={540} y2={1300} stroke="#BFB1A0" strokeWidth={4} />
  </g>
);

// 40 — the three priorities (guide card style)
const priorities: Scene = (u) => {
  const items = ['DEEP WORK', 'MOVE', 'LEARN'];
  const ord = u < 0.6 ? [1, 2, 0] : [0, 1, 2];
  return (
    <g>
      <Bg c={C.char} />
      {items.map((t, i) => {
        const slot = ord.indexOf(i);
        const prevSlot = [1, 2, 0].indexOf(i);
        const y = lerp(380 + prevSlot * 300, 380 + slot * 300, p(u, 0.6, 0.85, snap));
        const kk = p(u, i * 0.08, i * 0.08 + 0.3);
        return (
          <g key={i} transform={`translate(${(1 - kk) * 600} ${y})`} opacity={kk}>
            <rect x={120} y={0} width={840} height={240} rx={34} fill={C.crimson} stroke={C.edge} strokeWidth={5} />
            <circle cx={250} cy={120} r={70} fill={C.coral} />
            <Tx x={250} y={146} s={72} w={800} c={C.crimson}>{i + 1}</Tx>
            <Tx x={360} y={145} s={66} w={800} c={C.white} a="start" ls={2}>{t}</Tx>
            {u > 0.9 && i === 0 && <Check x={880} y={120} s={1.6} k={p(u, 0.9, 1.1)} />}
          </g>
        );
      })}
    </g>
  );
};

// 41 — the day as a timeline: one clear hour, then the pile-up
const timeline: Scene = (u, d) => {
  const pan = p(u, 0, d, inOut) * 900;
  const hours = range(17).map((i) => 5 + i);
  return (
    <g>
      <Bg c="#120C0D" />
      <g transform={`translate(${-pan} 0)`}>
        <line x1={80} y1={1100} x2={80 + 16 * 200} y2={1100} stroke={C.dim} strokeWidth={4} />
        {hours.map((h, i) => (
          <g key={h}>
            <line x1={80 + i * 200} y1={1080} x2={80 + i * 200} y2={1120} stroke={C.mute} strokeWidth={3} />
            <Tx x={80 + i * 200} y={1180} s={30} w={600} c={C.mute}>{`${((h + 11) % 12) + 1}${h < 12 ? 'AM' : 'PM'}`}</Tx>
          </g>
        ))}
        <rect x={80} y={880} width={200} height={180} rx={20} fill={C.amber} opacity={p(u, 0.05, 0.3)} />
        <Tx x={180} y={990} s={36} w={800} c={C.crimson}>YOURS</Tx>
        {range(48).map((i) => {
          const x = 300 + (i % 16) * 190 + hash(i) * 60;
          const row = Math.floor(i / 16);
          const at = 0.15 + (x - 300) / 3400;
          const kk = p(u, at, at + 0.15, snap);
          return <rect key={i} x={x} y={1040 - (row + 1) * (70 + hash(i + 3) * 30) * kk} width={120 + hash(i + 5) * 60} height={56} rx={12} fill={[C.crimson2, '#3A4A63', '#4A1416'][(i + row) % 3]} opacity={kk * 0.95} />;
        })}
      </g>
      <Tx x={540} y={1380} s={32} w={700} c={C.mute} ls={8}>THE REST OF THE DAY</Tx>
    </g>
  );
};

// 42 — the laptop opens
const laptop: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.7, out);
  const ang = lerp(0, 108, k) * (Math.PI / 180);
  const L = 560;
  const hx = 260;
  const hy = 1260;
  const tx = hx + Math.cos(ang) * L;
  const ty = hy - Math.sin(ang) * L;
  return (
    <g>
      <Bg c="#1A0E0C" />
      <Glow id="lpg" x={(hx + tx) / 2 + 100} y={(hy + ty) / 2 + 100} r={600} c={C.amber} o={0.5 * k} />
      <rect x={-300} y={1270} width={W + 600} height={700} fill="#2A1712" />
      <rect x={hx} y={hy} width={L} height={20} rx={6} fill="#0C0909" />
      <line x1={hx} y1={hy} x2={tx} y2={ty} stroke="#0C0909" strokeWidth={26} strokeLinecap="round" />
      <line x1={hx + Math.cos(ang) * 20} y1={hy - Math.sin(ang) * 20} x2={hx + Math.cos(ang) * (L - 20)} y2={hy - Math.sin(ang) * (L - 20)} stroke={C.amber} strokeWidth={8} opacity={k} />
      <rect x={880} y={1080} width={90} height={190} rx={10} fill="#0C0909" />
      <ellipse cx={925} cy={1050} rx={70} ry={90} fill="#1A2A12" />
    </g>
  );
};

// 43 — deep work: focus ring holds distractions out
const deepWork: Scene = (u) => {
  const t = 45 * 60 - Math.floor(u * 9);
  return (
    <g>
      <Bg c="#100A0B" />
      <Glow id="dwg" x={540} y={900} r={520} c={C.orange} o={0.35} />
      <circle cx={540} cy={760} r={330} fill="none" stroke="#2A1A1B" strokeWidth={18} />
      <circle cx={540} cy={760} r={330} fill="none" stroke={C.amber} strokeWidth={18} strokeDasharray={2073} strokeDashoffset={2073 * p(u, 0, 1, lin) * 0.3} transform="rotate(-90 540 760)" strokeLinecap="round" />
      <Tx x={540} y={720} s={120} w={300} c={C.white}>{`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`}</Tx>
      <Tx x={540} y={800} s={30} w={700} c={C.amber} ls={10}>DEEP WORK</Tx>
      {range(8).map((i) => {
        const a = i * 0.785 + u;
        const r = 520 - 140 * Math.abs(Math.sin(u * 4 + i));
        return <circle key={i} cx={540 + Math.cos(a) * r} cy={760 + Math.sin(a) * r} r={16} fill={C.dim} opacity={0.6} />;
      })}
      <rect x={180} y={1380} width={720} height={26} fill="#0C0909" />
      <rect x={380} y={1180} width={320} height={200} rx={14} fill="#0C0909" stroke={C.amber} strokeWidth={3} strokeOpacity={0.6} />
      <Front x={540} y={1760} s={2} arms={24} fill="#0A0707" rim={C.orange} />
    </g>
  );
};

// 44 — the chaos curve
const chaosCurve: Scene = (u, d) => {
  const k = p(u, 0, d * 0.85, lin);
  const N = 120;
  const pts = range(N + 1).map((i) => {
    const x = i / N;
    const noise = x < 0.18 ? 0 : (x - 0.18) * 1.4 * (Math.sin(i * 1.9) * 0.6 + Math.sin(i * 4.3) * 0.4);
    const y = 0.1 + x * 0.6 + noise * 0.35;
    return [100 + x * 880, 1300 - y * 700];
  });
  const shown = pts.slice(0, Math.max(2, Math.floor(k * N)));
  return (
    <g>
      <Bg c={C.char} />
      <rect x={100} y={500} width={160} height={800} fill={C.amber} opacity={0.18} />
      <Tx x={180} y={470} s={26} w={700} c={C.amber} ls={4}>6–7 AM</Tx>
      <line x1={100} y1={1300} x2={980} y2={1300} stroke={C.dim} strokeWidth={4} />
      <line x1={100} y1={500} x2={100} y2={1300} stroke={C.dim} strokeWidth={4} />
      <path d={'M' + shown.map((q) => q.join(' ')).join(' L')} stroke={C.coral} strokeWidth={7} fill="none" strokeLinejoin="round" />
      {range(3).map((i) => <Check key={i} x={180} y={1100 - i * 150} s={1.2} k={p(u, 0.15 + i * 0.12, 0.35 + i * 0.12)} />)}
      <Tx x={960} y={1370} s={26} w={700} c={C.mute} a="end" ls={4}>DEMANDS ON YOUR ATTENTION</Tx>
    </g>
  );
};

// 45 — the elaborate routine you don't need
const complexList: Scene = (u, d) => {
  const items = ['4:00 Ice bath', '4:12 Breathwork x3', '4:30 Gratitude list', '4:41 Cold brew ritual', '4:55 Affirmations', '5:10 Sauna', '5:25 Vision board', '5:40 Supplements x14', '5:52 Journaling x2', '6:05 Red light', '6:20 Visualise', '6:33 Second journal', '6:47 Mobility', '7:00 Read 50 pages', '7:30 Meditate again', '7:45 Plan the plan'];
  const sc = u * 600;
  const strike = p(u, d * 0.5, d * 0.7, inOut);
  const col = p(u, d * 0.75, d, inOut);
  return (
    <g>
      <Bg c="#151213" />
      <g transform={`translate(540 960) scale(1 ${1 - col * 0.98}) translate(-540 -960)`}>
        {items.map((t, i) => {
          const y = 480 + i * 110 - sc;
          return (
            <g key={i}>
              <rect x={200} y={y - 34} width={40} height={40} rx={8} fill="none" stroke={C.dim} strokeWidth={3} />
              <Tx x={270} y={y} s={44} w={500} c={C.mute} a="start">{t}</Tx>
            </g>
          );
        })}
        <line x1={160} y1={500} x2={160 + 780 * strike} y2={1500} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
        <line x1={940} y1={500} x2={940 - 780 * strike} y2={1500} stroke={C.coral} strokeWidth={14} strokeLinecap="round" />
      </g>
    </g>
  );
};

// 46 — the "perfect morning" picture cracks and falls
const postcard: Scene = (u, d) => {
  const crack = p(u, d * 0.35, d * 0.55, lin);
  const fall = p(u, d * 0.6, d, (x) => x * x);
  return (
    <g>
      <Bg c="#1E1617" />
      <g transform={`translate(${540 + fall * 200} ${960 + fall * 1400}) rotate(${-6 + fall * 40})`}>
        <rect x={-380} y={-480} width={760} height={960} fill={C.white} />
        <defs><LG id="pcs" stops={[[0, '#7FB5FF'], [0.6, '#FFD9E6'], [1, '#FFE9A8']]} /></defs>
        <rect x={-340} y={-440} width={680} height={760} fill="url(#pcs)" />
        <circle cx={0} cy={140} r={120} fill="#FFF6C9" />
        <path d="M-340 320 Q-100 200 0 280 Q200 180 340 300 L340 320Z" fill="#8FD19E" />
        <Tx x={0} y={420} s={44} w={300} c="#9C9592" it>the perfect morning</Tx>
        <path d={`M-60 -440 L-10 -200 L-90 -40 L30 120 L-20 320`} stroke="#1E1617" strokeWidth={6} fill="none" strokeDasharray={1200} strokeDashoffset={1200 * (1 - crack)} />
        <path d={`M-10 -200 L160 -120 L260 40`} stroke="#1E1617" strokeWidth={4} fill="none" strokeDasharray={600} strokeDashoffset={600 * (1 - crack)} />
      </g>
    </g>
  );
};

// 47 — three small intentional actions
const threeActions: Scene = (u) => {
  const icon = (i: number) => {
    if (i === 0) return <path d="M-30 -40 L30 -40 L22 44 L-22 44Z M-26 0 L26 0" stroke={C.crimson} strokeWidth={8} fill="none" strokeLinejoin="round" />;
    if (i === 1) return <path d="M-44 30 L-44 -6 Q-36 -30 -10 -32 L10 -40 Q30 -14 46 0 Q52 14 52 30Z" fill={C.crimson} />;
    return <path d="M-30 40 L30 -30 L40 -20 L-20 50 L-36 54Z" fill={C.crimson} />;
  };
  return (
    <g>
      <SkyRect id="tha" stops={[[0, '#2A0A0C'], [1, C.crimson]]} />
      {range(3).map((i) => {
        const kk = p(u, 0.1 + i * 0.28, 0.4 + i * 0.28, snap);
        const y = 560 + i * 380;
        return (
          <g key={i}>
            {i > 0 && <line x1={540} y1={y - 270} x2={540} y2={y - 270 + 160 * p(u, i * 0.28, 0.1 + i * 0.28)} stroke={C.amber} strokeWidth={4} />}
            <g transform={`translate(540 ${y}) scale(${kk})`}>
              <circle r={130} fill={C.coral} />
              <g transform="scale(1.6)">{icon(i)}</g>
            </g>
            <Tx x={540} y={y + 190} s={38} w={700} c={C.white} ls={8} o={kk}>{['HYDRATE', 'MOVE', 'PLAN'][i]}</Tx>
          </g>
        );
      })}
    </g>
  );
};

// 48 — repetition: the week fills, then the next
const weekRepeat: Scene = (u) => {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const filled = u * 18;
  const rows = 4;
  const lift = Math.max(0, Math.floor(filled / 7) - 1) * 150 + clamp((filled % 7) / 7) * 0;
  return (
    <g>
      <Bg c={C.char} />
      <g transform={`translate(0 ${-lift + 0})`}>
        {range(rows).map((r) =>
          days.map((dd, i) => {
            const idx = r * 7 + i;
            const kk = clamp(filled - idx);
            const x = 110 + i * 130;
            const y = 700 + r * 150;
            return (
              <g key={`${r}-${i}`}>
                <rect x={x} y={y} width={110} height={120} rx={20} fill={kk > 0 ? C.crimson : C.char2} stroke={kk > 0 ? C.edge : '#3A3335'} strokeWidth={3} />
                {r === 0 && <Tx x={x + 55} y={y - 24} s={28} w={700} c={C.mute}>{dd}</Tx>}
                <Check x={x + 55} y={y + 60} s={1.2} k={kk} />
              </g>
            );
          }),
        )}
      </g>
      <Tx x={540} y={560} s={40} w={800} c={C.amber} ls={10}>{`WEEK ${Math.min(rows, Math.floor(filled / 7) + 1)}`}</Tx>
    </g>
  );
};

// 49 — rainy morning, water on the sill
const dayWater: Scene = (u) => (
  <g>
    <SkyRect id="dws" stops={[[0, '#1A2236'], [1, '#3A3A4A']]} />
    {range(60).map((i) => {
      const x = hash(i) * 1100;
      const y = ((u * 1800 + hash(i + 1) * 2000) % 2000) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 70} stroke="#9FB0D0" strokeWidth={2} opacity={0.45} />;
    })}
    <rect x={60} y={200} width={960} height={1160} fill="none" stroke="#0C0A0E" strokeWidth={40} />
    <rect x={-300} y={1360} width={W + 600} height={700} fill="#0C0A0E" />
    <polygon points="430,1060 650,1060 630,1360 450,1360" fill="#FFE6B0" opacity={0.25} stroke={C.paper} strokeWidth={6} />
    <rect x={455} y={1180} width={170} height={176} fill={C.orange} opacity={0.45} />
    <Glow id="dwl" x={900} y={1300} r={260} c={C.orange} o={0.6} />
    <Stamp u={u} text="DAY 12 · RAIN" />
  </g>
);

// 50/52 — run in the rain (dark), run in full sun (giant)
const dayRun: Scene = (u, d, v) => {
  if (v === 'rain')
    return (
      <g>
        <SkyRect id="drr" stops={[[0, '#141A2A'], [1, '#2A2A36']]} />
        <rect x={-300} y={1380} width={W + 600} height={700} fill="#0E0E14" />
        {range(14).map((i) => <rect key={'r' + i} x={((i * 160 - u * 900) % 2240 + 2240) % 2240 - 400} y={1390} width={90} height={6} fill="#5A6A8A" opacity={0.5} />)}
        <Person x={540} y={1250} s={1.5} pose={run(u * 14)} rim="#7A8AAA" />
        {range(80).map((i) => {
          const x = hash(i) * 1300 - 100;
          const y = ((u * 2600 + hash(i + 1) * 2000) % 2000) - 100;
          return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 90} stroke="#AFC0E0" strokeWidth={2.5} opacity={0.5} />;
        })}
        <Stamp u={u} text="DAY 27 · STILL GOING" c={C.ice} />
      </g>
    );
  return (
    <g>
      <SkyRect id="drb" stops={[[0, C.orange], [0.5, C.amber], [1, '#FFF1C9']]} />
      <circle cx={540} cy={900} r={560} fill="#FFF6DC" opacity={0.75} />
      <Person x={540 + Math.sin(u * 3) * 10} y={1180} s={4.6} pose={run(u * 11 + 1)} />
      <rect x={-300} y={1580} width={W + 600} height={500} fill={C.sil} />
      <Stamp u={u} text="DAY 63" c={C.crimson} />
    </g>
  );
};

// 51 — dark winter morning, lamp on the journal
const dayJournal: Scene = (u) => (
  <g>
    <Bg c="#08070C" />
    <polygon points="620,420 760,420 1100,1400 200,1400" fill={C.amber} opacity={0.18} />
    <Glow id="djl" x={690} y={430} r={260} c={C.amber} o={0.9} />
    <path d="M620 420 L760 420 L730 340 L650 340Z" fill={C.amber} />
    <path d="M690 340 L560 160 L400 160" stroke="#1A1416" strokeWidth={12} fill="none" />
    <rect x={-300} y={1400} width={W + 600} height={700} fill="#140E0F" />
    <path d="M250 1360 L540 1330 L830 1360 L830 1390 L250 1390Z" fill={C.paper} />
    {range(4).map((i) => <line key={i} x1={300} y1={1350 + i * 0} x2={500 - i * 30} y2={1352} stroke="#6A5A50" strokeWidth={0} />)}
    <Tx x={540} y={1650} s={150} w={200} c={C.white} o={0.12}>5:30</Tx>
    <Stamp u={u} text="DAY 48 · DARK OUTSIDE" />
  </g>
);

// 53 — the streak to 90
const streak: Scene = (u, d) => {
  const n = Math.round(p(u, 0.05, d * 0.85, inOut) * 90);
  return (
    <g>
      <Bg c={C.char} />
      {range(90).map((i) => (
        <line key={i} x1={540} y1={520} x2={540} y2={i % 10 === 9 ? 580 : 560} stroke={i < n ? C.amber : '#3A3335'} strokeWidth={i % 10 === 9 ? 10 : 6} strokeLinecap="round" transform={`rotate(${i * 4} 540 960)`} />
      ))}
      <Tx x={540} y={1030} s={260} w={800} c={C.white}>{n}</Tx>
      <Tx x={540} y={1110} s={36} w={700} c={C.amber} ls={12}>DAYS TO HABIT</Tx>
    </g>
  );
};

// 54 — the sun climbs; a long shadow across the field
const sunHigh: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  return (
    <g>
      <SkyRect id="shs" stops={[[0, lerpC('#2A0E4A', '#E85A3A', k)], [0.7, C.orange], [1, C.amber]]} h={1200} />
      <SunDisc id="shd" x={540} y={1100 - 500 * k} r={130} />
      <path d="M-300 1200 Q540 1150 1400 1200 L1400 2200 L-300 2200Z" fill="#5A1A12" />
      <polygon points={`530,1420 552,1420 ${600 + 50 * k},2000 ${440 - 40 * k},2000`} fill="#2A0A08" opacity={0.85} />
      <Person x={540} y={1340} s={0.95} f={1} pose={POSE.stand} />
      <Tx x={540} y={1700} s={34} w={700} c={C.amber} ls={10} o={p(u, 0.4, 0.8)}>1 HOUR · 100% YOUR CONTROL</Tx>
    </g>
  );
};
const lerpC = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], k)).toString(16).padStart(2, '0')).join('');
};

// 55 — confident walk through the waking city
const walkCity: Scene = (u) => (
  <g>
    <SkyRect id="wcs" stops={[[0, '#3A0E3A'], [0.6, C.pink], [1, C.amber]]} h={1300} />
    <Skyline seed={61} y={1300} h0={200} h1={520} w0={80} w1={160} fill="#4A1030" dx={-(u * 60) % 400} />
    <Skyline seed={71} y={1420} h0={260} h1={720} w0={100} w1={220} fill="#1E0814" dx={-(u * 160) % 600} win={C.amber} winK={0.18} />
    <rect x={-300} y={1420} width={W + 600} height={700} fill="#0F070A" />
    <rect x={-300} y={1420} width={W + 600} height={10} fill={C.orange} opacity={0.5} />
    <Person x={540} y={1250} s={1.7} pose={walk(u * 8.5, 1.15)} rim={C.amber} />
    {range(4).map((i) => {
      const x = ((i * 560 - u * 700) % 2240 + 2240) % 2240 - 400;
      return <rect key={i} x={x} y={300} width={60} height={1700} fill="#050304" />;
    })}
  </g>
);

const EnvLabel: React.FC<{u: number; t: string}> = ({u, t}) => <Stamp u={u} text={t} y={360} c={C.amber} />;

// 56 — shoes by the door
const envShoes: Scene = (u) => (
  <g>
    <Bg c="#1A0E0C" />
    <rect x={300} y={300} width={480} height={1160} fill="#0C0707" />
    <polygon points={`${300 + 380 * p(u, 0, 0.6)},300 780,300 780,1460 ${300 + 380 * p(u, 0, 0.6)},1460`} fill={C.amber} opacity={0.85} />
    <polygon points="380,1460 780,1460 1200,2000 -100,2000" fill={C.amber} opacity={0.2 * p(u, 0, 0.6)} />
    <rect x={-300} y={1460} width={W + 600} height={600} fill="#140A09" />
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${380 + i * 170} ${1520 + i * 40}) scale(0.38)`}>
        <path d="M120 300 L120 120 Q140 -20 300 -40 L520 -100 Q640 0 820 80 Q980 140 990 240 L990 300Z" fill={C.sil} />
        <path d="M100 300 L1010 300 L1000 340 L110 340Z" fill={C.coral} />
      </g>
    ))}
    <EnvLabel u={u} t="SHOES BY THE DOOR" />
  </g>
);

// 57 — water by the bed
const envWater: Scene = (u) => (
  <g>
    <Bg c="#24100E" />
    <Glow id="ewg" x={300} y={900} r={520} c={C.orange} o={0.5} />
    <rect x={160} y={1180} width={760} height={60} fill="#0C0707" />
    <rect x={200} y={1240} width={680} height={700} fill="#130909" />
    <g transform={`translate(0 ${(1 - p(u, 0, 0.35, snap)) * -200})`}>
      <path d="M440 760 L440 700 L520 700 L520 760 Q580 790 580 860 L580 1150 Q580 1180 550 1180 L410 1180 Q380 1180 380 1150 L380 860 Q380 790 440 760Z" fill="none" stroke={C.paper} strokeWidth={8} />
      <rect x={392} y={900} width={176} height={268} rx={16} fill={C.orange} opacity={0.55} />
    </g>
    <rect x={680} y={1060} width={180} height={120} rx={20} fill="#0C0707" stroke={C.coral} strokeWidth={4} />
    <Tx x={770} y={1140} s={48} w={600} c={C.coral}>5:30</Tx>
    <EnvLabel u={u} t="WATER BY THE BED" />
  </g>
);

// 58 — phone into the drawer
const envPhone: Scene = (u, d) => {
  const drop = p(u, 0.05, 0.35, inOut);
  const close = p(u, 0.4, d * 0.85, inOut);
  return (
    <g>
      <Bg c="#1A1213" />
      <rect x={140} y={900} width={800} height={900} fill="#2A1A1B" />
      <rect x={180} y={1300} width={720} height={420} fill="#140C0D" />
      <g transform={`translate(${(1 - close) * 0} ${-(1 - close) * 0})`}>
        <rect x={180} y={lerp(1050, 1300, close)} width={720} height={250} fill="#3A2425" stroke="#0C0707" strokeWidth={6} />
        <rect x={500} y={lerp(1150, 1400, close)} width={80} height={20} rx={10} fill="#0C0707" />
        {close < 0.95 && <rect x={420} y={lerp(700, 1080, drop) + (lerp(1050, 1300, close) - 1050)} width={240} height={46} rx={10} fill="#0B1424" stroke={C.ice} strokeWidth={3} />}
      </g>
      <rect x={140} y={880} width={800} height={30} fill="#0C0707" />
      <EnvLabel u={u} t="PHONE OUT OF REACH" />
    </g>
  );
};

// 59 — the desk set the night before
const envDesk: Scene = (u) => (
  <g>
    <SkyRect id="eds" stops={[[0, '#2A1210'], [1, '#4A1A12']]} />
    <Glow id="edg" x={760} y={700} r={480} c={C.amber} o={0.6 * p(u, 0, 0.4)} />
    <rect x={-300} y={1180} width={W + 600} height={40} fill="#0C0707" />
    <rect x={80} y={1220} width={40} height={700} fill="#0C0707" />
    <rect x={960} y={1220} width={40} height={700} fill="#0C0707" />
    <g transform={`translate(0 ${(1 - p(u, 0.1, 0.4, snap)) * -60})`}>
      <rect x={300} y={1130} width={320} height={50} rx={6} fill={C.crimson} />
      <rect x={300} y={1120} width={320} height={14} rx={4} fill={C.paper} />
    </g>
    <path d="M760 1180 L760 820 L860 700" stroke="#0C0707" strokeWidth={14} fill="none" />
    <path d="M820 640 L940 720 L900 780 L780 700Z" fill={C.amber} />
    <g transform={`translate(680 1000) rotate(${-8 + 8 * p(u, 0.3, 0.6, snap)})`} opacity={p(u, 0.3, 0.5)}>
      <rect x={0} y={0} width={130} height={130} fill={C.amber} />
      <Tx x={65} y={88} s={60} w={800} c={C.crimson}>#1</Tx>
    </g>
    <EnvLabel u={u} t="DESK SET THE NIGHT BEFORE" />
  </g>
);

// 60 — overhead intersection, the city comes alive
const traffic: Scene = (u) => (
  <g>
    <Bg c="#3A1A14" />
    {[[-300, -300], [640, -300], [-300, 1220], [640, 1220]].map(([x, y], i) => <rect key={i} x={x} y={y} width={740} height={1000} fill={['#2A0E0C', '#1E0A08', '#24100C', '#2A120E'][i]} />)}
    {[[-300, -300], [640, -300], [-300, 1220], [640, 1220]].map(([x, y], i) => <polygon key={'s' + i} points={`${x + 740},${y} ${x + 900},${y + 160} ${x + 900},${y + 1000} ${x + 740},${y + 1000}`} fill="#000" opacity={0.25} />)}
    <rect x={440} y={-300} width={200} height={2600} fill="#161010" />
    <rect x={-300} y={700} width={1700} height={520} fill="#161010" />
    {range(8).map((i) => <rect key={'z' + i} x={460 + i * 22} y={640} width={12} height={50} fill={C.white} opacity={0.6} />)}
    {range(14).map((i) => {
      const lane = i % 4;
      const sp = 500 + hash(i) * 400;
      const pos = ((hash(i + 1) * 2600 + u * sp) % 2600) - 400;
      if (lane < 2) {
        const y = lane ? 1100 : 820;
        const x = lane ? pos : 1080 - pos;
        return (
          <g key={i}>
            <rect x={x - 50} y={y - 24} width={100} height={48} rx={12} fill={[C.coral, C.amber, '#D8C6B0', C.crimson2][i % 4]} />
            <Glow id={`trh${i}`} x={x + (lane ? 70 : -70)} y={y} r={60} c={C.amber} o={0.6} />
          </g>
        );
      }
      const x = lane === 2 ? 490 : 590;
      const y = lane === 2 ? pos : 1920 - pos;
      return <rect key={i} x={x - 22} y={y - 48} width={44} height={96} rx={12} fill={[C.amber, C.coral, '#D8C6B0'][i % 3]} />;
    })}
  </g>
);

// 61 — shutters rise, shops open
const cafe: Scene = (u) => (
  <g>
    <SkyRect id="cfs" stops={[[0, C.orange], [1, '#7A2A1A']]} h={500} />
    <rect x={-300} y={500} width={W + 600} height={1100} fill="#2A0E0C" />
    {range(3).map((i) => {
      const x = 60 + i * 330;
      const up = p(u, i * 0.15, i * 0.15 + 0.45, out);
      return (
        <g key={i}>
          <rect x={x} y={760} width={300} height={600} fill={C.amber} />
          {range(3).map((j) => <circle key={j} cx={x + 70 + j * 80} cy={820} r={16} fill="#FFF6DC" />)}
          <rect x={x + 30} y={1100} width={240} height={30} fill="#7A3A1A" />
          <rect x={x} y={760} width={300} height={600 * (1 - up)} fill="#3A2A2A" />
          {range(Math.floor(20 * (1 - up))).map((j) => <line key={'l' + j} x1={x} y1={790 + j * 30} x2={x + 300} y2={790 + j * 30} stroke="#1A1212" strokeWidth={3} />)}
          <path d={`M${x - 10} 760 L${x + 310} 760 L${x + 290} 680 L${x + 10} 680Z`} fill={i % 2 ? C.crimson : C.edge} />
          {up > 0.9 && <Tx x={x + 150} y={640} s={34} w={800} c={C.amber} ls={6}>OPEN</Tx>}
        </g>
      );
    })}
    <rect x={-300} y={1360} width={W + 600} height={700} fill="#140A09" />
    <Person x={((u * 300) % 1400) - 200} y={1500} s={0.9} pose={walk(u * 9)} />
    <Person x={1200 - ((u * 240) % 1400)} y={1560} s={1} f={-1} pose={walk(u * 8 + 2)} />
  </g>
);

// 62 — climbing toward who you are becoming
const stairs: Scene = (u, d) => {
  const k = p(u, 0, d, lin);
  const st = 7;
  const sx = 110;
  const sy = 120;
  const pos = k * 4.2;
  const step_ = Math.floor(pos);
  const fr = pos - step_;
  const hx = 160 + pos * sx;
  const hy = 1640 - step_ * sy - (fr > 0.5 ? sy : 0) * 1;
  return (
    <g>
      <SkyRect id="sts" stops={[[0, '#2A0E3A'], [0.6, C.magenta], [1, C.orange]]} />
      <path d={`M-100 1700 ${range(st).map((i) => `L${100 + i * sx} ${1700 - i * sy} L${100 + (i + 1) * sx} ${1700 - i * sy}`).join(' ')} L1300 ${1700 - st * sy} L1300 2200 L-100 2200Z`} fill="#140509" />
      <g opacity={0.7}>
        <Person x={100 + 6.5 * sx} y={1700 - 6 * sy - 96} s={1.25} pose={POSE.stand} fill="none" rim={C.amber} />
      </g>
      <g strokeDasharray="10 10">
        <Person x={100 + 6.5 * sx} y={1700 - 6 * sy - 96} s={1.25} pose={POSE.stand} fill="rgba(253,206,92,0.18)" />
      </g>
      <Person x={hx} y={hy - 96} s={1.25} pose={walk(pos * Math.PI * 2, 1.2)} rim={C.orange} />
    </g>
  );
};

// 63 — rooftop at sunrise, from behind
const rooftop: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  return (
    <g transform={`translate(0 ${-80 * k})`}>
      <SkyRect id="rfs" stops={DAWN} h={1500} />
      <SunDisc id="rfd" x={700} y={1060} r={110} />
      <Skyline seed={81} y={1480} h0={80} h1={300} w0={50} w1={120} fill="#4A1236" win={C.amber} winK={0.15} />
      <Skyline seed={91} y={1620} h0={60} h1={200} w0={80} w1={160} fill="#2A0A1E" win={C.orange} winK={0.25} />
      <rect x={-300} y={1640} width={W + 600} height={700} fill="#0A0507" />
      <rect x={-300} y={1630} width={W + 600} height={20} fill="#1E0A10" />
      <Front x={400} y={1640} s={2.3} arms={14} rim={C.orange} />
    </g>
  );
};

// 64 — checklist wave
const ticks: Scene = (u) => (
  <g>
    <Bg c={C.crimson} />
    {range(48).map((i) => {
      const c = i % 6;
      const r = Math.floor(i / 6);
      const x = 140 + c * 160;
      const y = 400 + r * 160;
      const kk = p(u, (c + r) * 0.04, (c + r) * 0.04 + 0.18);
      return (
        <g key={i}>
          <rect x={x - 50} y={y - 50} width={100} height={100} rx={20} fill={kk > 0.5 ? C.coral : '#5A0507'} />
          <Check x={x} y={y} s={1.3} k={kk} c={C.white} />
        </g>
      );
    })}
  </g>
);

// 66 — the eye opens; sunrise in the iris
const eyesOpen: Scene = (u, d) => {
  const o = p(u, 0.05, d * 0.6, out);
  const lid = lerp(0, 230, o);
  return (
    <g>
      <Bg c="#3A120E" />
      <Glow id="eyg" x={540} y={960} r={700} c={C.orange} o={0.4 + 0.4 * o} />
      <defs><clipPath id="eyc"><path d={`M120 960 Q540 ${960 - lid * 1.6} 960 960 Q540 ${960 + lid * 1.3} 120 960Z`} /></clipPath></defs>
      <path d={`M120 960 Q540 ${960 - lid * 1.6} 960 960 Q540 ${960 + lid * 1.3} 120 960Z`} fill={C.paper} />
      <g clipPath="url(#eyc)">
        <circle cx={540} cy={960} r={200} fill="#5A2A12" />
        <circle cx={540} cy={960} r={200} fill="none" stroke="#2A0E08" strokeWidth={16} />
        {range(24).map((i) => <line key={i} x1={540} y1={960} x2={540 + Math.cos(i * 0.26) * 190} y2={960 + Math.sin(i * 0.26) * 190} stroke={C.gold} strokeWidth={3} opacity={0.35} />)}
        <circle cx={540} cy={960} r={80 - 20 * o} fill="#0A0505" />
        <circle cx={590} cy={910} r={34} fill={C.amber} />
        <circle cx={590} cy={910} r={50} fill={C.amber} opacity={0.25} />
      </g>
      <path d={`M120 960 Q540 ${960 - lid * 1.6} 960 960`} fill="none" stroke="#0C0707" strokeWidth={14} />
      {range(12).map((i) => {
        const q = 0.1 + i * 0.07;
        const x = lerp(120, 960, q);
        const y = 960 - lid * 1.6 * 2 * q * (1 - q) * 1;
        return <line key={i} x1={x} y1={y} x2={x + (q - 0.5) * 40} y2={y - 40 - 20 * Math.sin(q * Math.PI)} stroke="#0C0707" strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

// 67 — the summit: take control
const summit: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  const sc = lerp(1.18, 1, k);
  return (
    <g>
      <SkyRect id="sms" stops={[[0, C.navy], [0.35, '#1E0A40'], [0.6, C.magenta], [0.78, C.pink], [0.92, C.orange]]} />
      <g transform={`translate(540 1200) rotate(${u * 6}) translate(-540 -1200)`}>
        {range(18).map((i) => <polygon key={i} points={`540,1200 ${540 + Math.cos(i * 0.349) * 1800},${1200 + Math.sin(i * 0.349) * 1800} ${540 + Math.cos(i * 0.349 + 0.09) * 1800},${1200 + Math.sin(i * 0.349 + 0.09) * 1800}`} fill={C.amber} opacity={0.08} />)}
      </g>
      <SunDisc id="smd" x={540} y={1200 - 120 * k} r={200} />
      <g transform={`translate(540 1500) scale(${sc}) translate(-540 -1500)`}>
        <path d="M-300 2000 L-300 1700 L200 1520 L440 1400 L540 1340 L640 1400 L900 1540 L1400 1720 L1400 2000Z" fill="#120509" />
        <path d="M540 1340 L640 1400 L700 1460 L580 1420Z" fill={C.pink} opacity={0.3} />
        <Person x={540} y={1250} s={0.95} pose={kfPose(u)} rim={C.amber} />
      </g>
      <defs><LG id="smt" stops={[[0, '#FFF3D6'], [0.5, C.amber], [1, C.orange]]} /></defs>
      {['TAKE CONTROL', 'OF HOW YOUR', 'DAY BEGINS.'].map((l, i) => {
        const kk = p(u, 0.25 + i * 0.22, 0.65 + i * 0.22);
        return (
          <g key={i} opacity={kk} transform={`translate(0 ${(1 - kk) * 40})`}>
            <text x={540} y={430 + i * 130} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={i ? 104 : 128} letterSpacing={-1} fill={i ? C.white : 'url(#smt)'}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};
const kfPose = (u: number) => {
  const k = p(u, 0.9, 1.6, inOut);
  const s = POSE.stand;
  const pw = POSE.power;
  return {sp: lerp(s.sp, pw.sp, k), t1: lerp(s.t1, pw.t1, k), k1: 0, t2: lerp(s.t2, pw.t2, k), k2: 0, a1: lerp(s.a1, pw.a1, k), e1: lerp(s.e1, pw.e1, k), a2: lerp(s.a2, pw.a2, k), e2: lerp(s.e2, pw.e2, k), hd: lerp(0, -10, k)};
};

// 68 — end card
const endTitle: Scene = (u) => {
  const r = p(u, 0.1, 1.0);
  return (
    <g>
      <Bg c={C.char} />
      <Glow id="etg" x={540} y={820} r={700} c={C.crimson2} o={0.7} />
      <circle cx={540} cy={760} r={210} fill="none" stroke={C.amber} strokeWidth={4} strokeDasharray={1320} strokeDashoffset={1320 * (1 - r)} transform="rotate(-90 540 760)" />
      <SunDisc id="ets" x={540} y={760 + 60 * (1 - r)} r={150 * r} />
      <rect x={-300} y={760} width={W + 600} height={1400} fill={C.char} opacity={0.92} />
      <rect x={300} y={760} width={480} height={4} fill={C.amber} opacity={r} />
      <defs><LG id="etx" stops={[[0, '#FFF3D6'], [0.5, C.amber], [1, C.orange]]} /></defs>
      <g opacity={p(u, 0.3, 0.7)} transform={`translate(0 ${(1 - p(u, 0.3, 0.7)) * 30})`}>
        <Tx x={540} y={900} s={34} w={700} c={C.coral} ls={16}>MORNING MASTERY</Tx>
        <text x={540} y={1050} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={128} letterSpacing={-1} fill="url(#etx)">WIN THE</text>
        <text x={540} y={1190} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={146} letterSpacing={-1} fill="url(#etx)">FIRST HOUR</text>
      </g>
      <g opacity={p(u, 0.9, 1.4)}>
        <foreignObject x={490} y={1400} width={100} height={100}>
          <Img src={staticFile('brand/crown-symbol-mono-silver.svg')} style={{width: 100, height: 100, objectFit: 'contain'}} />
        </foreignObject>
        <Tx x={540} y={1560} s={30} w={600} c={C.white} ls={10}>Tk♛ · MILLIONAIRE HABITS OS</Tx>
      </g>
    </g>
  );
};

export const ScenesB: Record<string, Scene> = {reading, pages, priorities, timeline, laptop, deepWork, chaosCurve, complexList, postcard, threeActions, weekRepeat, dayWater, dayRun, dayJournal, streak, sunHigh, walkCity, envShoes, envWater, envPhone, envDesk, traffic, cafe, stairs, rooftop, ticks, eyesOpen, summit, endTitle};
