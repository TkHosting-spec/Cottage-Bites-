import React from 'react';
import {Img, staticFile} from 'remotion';
import {Check, Front, Person, POSE, PROFILE, Skyline, clamp, hash, inOut, lerp, lin, out, p, range, snap, walk} from '../firsthour/lib';
import {Badge, Bg, C, Card, FONT, Glow, H, Sky, Tx, W} from './kit';
import {Scene} from './FScenesA';

// 32 — split screen: busy vs productive
const busyVs: Scene = (u, d) => {
  const k = p(u, 0, d, lin);
  return (
    <g>
      <rect x={-300} y={-300} width={840} height={2600} fill="#14132E" />
      <rect x={540} y={-300} width={840} height={2600} fill={C.ind} />
      <line x1={540} y1={-300} x2={540} y2={2300} stroke={C.lav} strokeWidth={3} />
      <Tx x={270} y={360} s={44} w={800} c={C.mute} ls={8}>BUSY</Tx>
      <Tx x={810} y={360} s={44} w={800} c={C.head} ls={8}>PRODUCTIVE</Tx>
      {range(40).map((i) => {
        const t0 = hash(i) * d * 0.9;
        const kk = clamp((u - t0) / 0.25);
        return kk > 0 ? <Check key={i} x={70 + hash(i + 1) * 400} y={480 + hash(i + 2) * 1200} s={0.7} k={kk} c={C.mute} w={5} /> : null;
      })}
      <rect x={660} y={1500 - 1000 * k} width={300} height={1000 * k} rx={14} fill={C.vio} />
      <Tx x={810} y={1560} s={28} w={700} c={C.lav}>{`${Math.round(k * 100)}% SHIPPED`}</Tx>
      <Tx x={270} y={1560} s={28} w={700} c={C.mute}>{`${Math.floor(k * 40)} TASKS · 0 SHIPPED`}</Tx>
    </g>
  );
};

// 33 — inbox zero, the important card untouched
const inbox: Scene = (u, d) => {
  const n = Math.max(0, Math.round(lerp(87, 0, p(u, 0, d * 0.8, inOut))));
  return (
    <g>
      <Bg c={C.bg} />
      <Tx x={540} y={640} s={34} w={700} c={C.lav} ls={10}>INBOX</Tx>
      <Tx x={540} y={880} s={240} w={800} c={C.white}>{n}</Tx>
      <Card x={160} y={1150} w={760} h={190} title="The work that matters" sub="Not started" />
      <circle cx={860} cy={1215} r={16} fill={C.hot} />
    </g>
  );
};

// 34 — a wall of sticky notes
const stickies: Scene = (u) => (
  <g>
    <Bg c="#1E1A44" />
    {range(36).map((i) => {
      const k = p(u, i * 0.022, i * 0.022 + 0.12, snap);
      const x = 60 + (i % 6) * 165 + (hash(i) - 0.5) * 30;
      const y = 260 + Math.floor(i / 6) * 230 + (hash(i + 1) - 0.5) * 30;
      return (
        <g key={i} transform={`translate(${x + 70} ${y + 70}) rotate(${(hash(i + 2) - 0.5) * 16}) scale(${k})`}>
          <rect x={-70} y={-70} width={140} height={140} fill={[C.pink2, C.lav, C.peach, C.vio2][i % 4]} />
          <rect x={-50} y={-30} width={90} height={8} fill={C.deep} opacity={0.4} />
          <rect x={-50} y={-6} width={60} height={8} fill={C.deep} opacity={0.4} />
        </g>
      );
    })}
  </g>
);

// 35 — emails fly over the city like starlings
const emails: Scene = (u) => (
  <g>
    <Sky id="emS" stops={[[0, C.deep], [0.7, C.lil], [1, C.pink2]]} h={1400} />
    <Skyline seed={5} y={1500} h0={180} h1={600} w0={70} w1={150} fill={C.sil} win={C.pink2} winK={0.15} />
    <rect x={-300} y={1500} width={W + 600} height={600} fill={C.sil} />
    {range(40).map((i) => {
      const t = u * 1.1 + hash(i) * 0.6;
      const x = -200 + t * 1200 + Math.sin(i + u * 3) * 60;
      const y = 400 + hash(i + 1) * 700 + Math.sin(t * 4 + i) * 60;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(i) * 15}) scale(${0.6 + hash(i + 2)})`}>
          <rect x={-30} y={-20} width={60} height={40} rx={4} fill={C.white} />
          <path d="M-30 -20 L0 6 L30 -20" stroke={C.lil} strokeWidth={3} fill="none" />
        </g>
      );
    })}
  </g>
);

// 36 — top-down meeting table
const meeting: Scene = (u) => (
  <g>
    <Bg c="#16143A" />
    <rect x={320} y={360} width={440} height={1200} rx={220} fill={C.plum} />
    {range(10).map((i) => {
      const side = i % 2 ? 1 : -1;
      const y = 520 + Math.floor(i / 2) * 220;
      const x = 540 + side * 300;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${side * 90 + Math.sin(u * 3 + i) * 6})`}>
          <ellipse rx={50} ry={34} fill={C.sil} />
          <circle r={22} fill="#2A2850" />
        </g>
      );
    })}
    <Tx x={540} y={250} s={34} w={700} c={C.lav} ls={8}>{`MEETING ${4 + Math.floor(u * 2.5)} OF 6`}</Tx>
    <Tx x={540} y={1720} s={30} w={600} c={C.mute} ls={6}>TALKING ABOUT THE WORK · NOT DOING IT</Tx>
  </g>
);

// 37 — the day passes through the window
const dayPass: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  const sx = lerp(100, 980, k);
  const sy = 700 - Math.sin(k * Math.PI) * 400;
  return (
    <g>
      <Sky id="dpS" stops={[[0, k < 0.8 ? C.lil : C.deep], [1, k < 0.8 ? C.lav : C.pink]]} />
      <circle cx={sx} cy={sy} r={90} fill={C.peach} />
      <Skyline seed={33} y={1250} h0={80} h1={300} w0={60} w1={140} fill={C.deep} />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#000" opacity={0.25 * k} />
      <rect x={60} y={200} width={960} height={1100} fill="none" stroke={C.sil} strokeWidth={50} />
      <rect x={-300} y={1300} width={W + 600} height={800} fill={C.sil} />
      <Person x={420} y={1240} s={1.6} pose={POSE.sit} rim={C.lil} />
      <Tx x={540} y={1650} s={60} w={800} c={C.head}>{`${9 + Math.floor(k * 9.8) > 12 ? 9 + Math.floor(k * 9.8) - 12 : 9 + Math.floor(k * 9.8)}:${String(Math.floor((k * 588) % 60)).padStart(2, '0')} ${9 + k * 9.8 >= 12 ? 'PM' : 'AM'}`}</Tx>
    </g>
  );
};

// 38 — the untouched priority, gathering dust in a spotlight
const untouched: Scene = (u) => (
  <g>
    <Bg c={C.sil} />
    <polygon points="440,0 640,0 900,1500 180,1500" fill={C.lav} opacity={0.1} />
    <Card x={250} y={860} w={580} h={200} title="The one thing" sub="0% done" />
    {range(30).map((i) => <circle key={i} cx={250 + hash(i) * 580} cy={400 + ((hash(i + 1) * 1000 + u * 60) % 1000)} r={2 + hash(i + 2) * 2} fill={C.lav} opacity={0.4} />)}
    <path d="M250 860 Q300 900 250 960 M250 860 Q320 870 360 860 M260 880 L330 860" stroke={C.mute} strokeWidth={2} fill="none" opacity={0.6} />
    <ellipse cx={540} cy={1500} rx={360} ry={30} fill={C.lav} opacity={0.08} />
  </g>
);

// 39 — the scale: many small tasks vs one that matters
const scales: Scene = (u, d) => {
  const k = p(u, d * 0.35, d * 0.8, snap);
  const tilt = lerp(-14, 12, k);
  return (
    <g>
      <Bg c={C.bg} />
      <line x1={540} y1={600} x2={540} y2={1500} stroke={C.lav} strokeWidth={14} />
      <polygon points="440,1500 640,1500 540,1440" fill={C.lav} />
      <g transform={`rotate(${tilt} 540 620)`}>
        <line x1={140} y1={620} x2={940} y2={620} stroke={C.lav} strokeWidth={12} />
        <g transform={`translate(180 620) rotate(${-tilt})`}>
          <line x1={0} y1={0} x2={0} y2={300} stroke={C.mute} strokeWidth={3} />
          {range(18).map((i) => <rect key={i} x={-90 + (i % 6) * 30} y={300 - Math.floor(i / 6) * 30 - 26} width={26} height={26} rx={4} fill={C.mute} />)}
          <Tx x={0} y={360} s={26} w={700} c={C.mute}>18 SMALL TASKS</Tx>
        </g>
        <g transform={`translate(900 620) rotate(${-tilt})`}>
          <line x1={0} y1={0} x2={0} y2={300} stroke={C.lav} strokeWidth={3} />
          <rect x={-80} y={300 - 150 * p(u, 0.05, d * 0.35, snap)} width={160} height={150 * p(u, 0.05, d * 0.35, snap)} rx={10} fill={C.vio2} />
          <Tx x={0} y={360} s={26} w={700} c={C.head}>1 THAT MATTERS</Tx>
        </g>
      </g>
    </g>
  );
};

// 40 — the guide's Distraction Loop, spinning
const loop: Scene = (u, d) => {
  const labs = ['BOREDOM', 'QUICK HIT', 'DOPAMINE', 'LOSS OF FOCUS', 'GUILT', 'REPEAT'];
  const rot = u * 220;
  const act = Math.floor((u / d) * 6) % 6;
  return (
    <g>
      <Bg c={C.bg} />
      <g transform={`rotate(${rot} 540 960)`}>
        {range(6).map((i) => {
          const a0 = (i / 6) * Math.PI * 2 + 0.03;
          const a1 = ((i + 1) / 6) * Math.PI * 2 - 0.03;
          const R = 330;
          const r = 170;
          const pt = (a: number, rr: number) => `${540 + Math.cos(a) * rr},${960 + Math.sin(a) * rr}`;
          return <path key={i} d={`M${pt(a0, r)} L${pt(a0, R)} A${R} ${R} 0 0 1 ${pt(a1, R)} L${pt(a1, r)} A${r} ${r} 0 0 0 ${pt(a0, r)}Z`} fill={i === act ? C.pink : C.plum} />;
        })}
      </g>
      {labs.map((l, i) => {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6 + (rot * Math.PI) / 180;
        return <Tx key={i} x={540 + Math.cos(a) * 440} y={970 + Math.sin(a) * 440} s={i === act ? 34 : 26} w={700} c={i === act ? C.white : C.mute}>{l}</Tx>;
      })}
      <Tx x={540} y={300} s={34} w={700} c={C.lav} ls={8}>THE DISTRACTION LOOP</Tx>
    </g>
  );
};

// 41 — the loop breaks open
const breakLoop: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.7, out);
  return (
    <g>
      <Bg c={C.bg} />
      <circle cx={540} cy={960} r={250} fill="none" stroke={C.plum} strokeWidth={160} strokeDasharray={`${1571 * (1 - k * 0.25)} 2000`} transform={`rotate(${-90 + k * 40} 540 960)`} />
      <path d={`M${540 + 250} 960 L${790 + 300 * k} ${960 - 600 * k}`} stroke={C.head} strokeWidth={14} strokeLinecap="round" />
      <circle cx={790 + 300 * k} cy={960 - 600 * k} r={26} fill={C.head} />
      <Tx x={540} y={1460} s={44} w={800} c={C.head} ls={8} o={k}>BREAK THE LOOP</Tx>
    </g>
  );
};

// 42 — a shield closes around the desk; pings bounce off
const shield: Scene = (u, d) => {
  const k = p(u, 0, d * 0.5, out);
  return (
    <g>
      <Bg c={C.bg2} />
      <rect x={-300} y={1300} width={W + 600} height={800} fill="#0B0A1E" />
      <path d={`M140 1300 A400 ${460 * k} 0 0 1 940 1300`} fill={C.vio2} opacity={0.12} stroke={C.lav} strokeWidth={4} />
      <rect x={430} y={1120} width={220} height={150} rx={8} fill={C.sil} stroke={C.lav} strokeWidth={2} />
      <Person x={330} y={1250} s={1.3} pose={POSE.sit} rim={C.lav} />
      {range(8).map((i) => {
        const a = (i / 8) * Math.PI + Math.PI;
        const q = (u * 2.2 + i / 8) % 1;
        const r = q < 0.5 ? lerp(800, 470, q * 2) : lerp(470, 800, (q - 0.5) * 2);
        return <Badge key={i} x={540 + Math.cos(a) * r} y={1300 + Math.sin(a) * r * 1.1} n="!" r={26} />;
      })}
    </g>
  );
};

// 43 — Do Not Disturb, switched on
const dnd: Scene = (u) => {
  const k = p(u, 0.1, 0.3, snap);
  return (
    <g>
      <Bg c={C.ind} />
      <rect x={240} y={800} width={600} height={300} rx={150} fill={k > 0.5 ? C.vio2 : C.dim} />
      <circle cx={lerp(390, 690, k)} cy={950} r={120} fill={C.white} />
      <path d={`M${lerp(390, 690, k) + 20} 890 A60 60 0 1 0 ${lerp(390, 690, k) + 40} 1000 A50 50 0 1 1 ${lerp(390, 690, k) + 20} 890Z`} fill={C.deep} opacity={k} />
      <Tx x={540} y={1300} s={52} w={800} c={C.white} o={k}>DO NOT DISTURB</Tx>
    </g>
  );
};

// 44 — the phone goes in a drawer, another room
const phoneAway: Scene = (u, d) => {
  const k = p(u, d * 0.35, d * 0.9, inOut);
  return (
    <g>
      <Bg c="#1E1A44" />
      <rect x={200} y={300} width={680} height={1300} fill={C.peach} opacity={0.18} />
      <rect x={260} y={1300} width={200} height={50} rx={10} fill="#0C0B22" stroke={C.pink2} strokeWidth={3} />
      <g transform={`translate(200 0) scale(${lerp(0.05, 1, k)} 1) translate(-200 0)`}>
        <rect x={200} y={300} width={680} height={1300} fill={C.plum} stroke={C.sil} strokeWidth={10} />
        <circle cx={820} cy={950} r={20} fill={C.lav} />
      </g>
      <Tx x={540} y={1750} s={30} w={700} c={C.lav} ls={8}>PHONE · ANOTHER ROOM</Tx>
    </g>
  );
};

// 45 — notifications off, one by one
const toggles: Scene = (u) => {
  const apps = ['Mail', 'Chat', 'News', 'Social', 'Shopping', 'Video', 'Games'];
  return (
    <g>
      <Bg c="#E9E2F7" />
      <Tx x={120} y={330} s={46} w={800} c={C.deep} a="start">Notifications</Tx>
      {apps.map((a, i) => {
        const k = p(u, 0.08 + i * 0.08, 0.16 + i * 0.08, snap);
        const y = 450 + i * 170;
        return (
          <g key={i}>
            <rect x={100} y={y} width={880} height={140} rx={24} fill={C.white} />
            <rect x={140} y={y + 35} width={70} height={70} rx={16} fill={[C.pink, C.vio, C.lil, C.plum2, C.hot, C.vio2, C.deep][i]} />
            <Tx x={250} y={y + 86} s={40} w={600} c={C.deep} a="start">{a}</Tx>
            <rect x={790} y={y + 40} width={140} height={60} rx={30} fill={k > 0.5 ? '#CFC4EA' : C.vio2} />
            <circle cx={lerp(900, 820, k)} cy={y + 70} r={24} fill={C.white} />
          </g>
        );
      })}
    </g>
  );
};

// 46 — walking into the library
const library: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  return (
    <g>
      <Bg c={C.bg2} />
      {[-1, 1].map((s) => (
        <g key={s}>
          {range(6).map((i) => {
            const x0 = 540 + s * (80 + i * 120);
            return (
              <g key={i}>
                <polygon points={`${x0},${700 - i * 90} ${x0 + s * 110},${640 - i * 100} ${x0 + s * 110},${1500 + i * 70} ${x0},${1400 + i * 60}`} fill={i % 2 ? C.ind : '#1E1A44'} />
                {range(6).map((j) => <line key={j} x1={x0} y1={760 - i * 90 + j * 120} x2={x0 + s * 110} y2={710 - i * 100 + j * 140} stroke={C.plum2} strokeWidth={6} />)}
              </g>
            );
          })}
        </g>
      ))}
      {range(3).map((i) => <Glow key={i} id={`lbG${i}`} x={540} y={500 + i * 300} r={120} c={C.peach} o={0.4} />)}
      <Person x={540} y={lerp(1520, 1240, k)} s={lerp(2.2, 1.3, k)} pose={walk(u * 8)} f={1} rim={C.peach} />
    </g>
  );
};

// 47 — the door sign flips: focus block
const doorSign: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.6, inOut);
  const sx = Math.cos(k * Math.PI);
  return (
    <g>
      <Bg c={C.plum} />
      {range(10).map((i) => <line key={i} x1={-300} y1={i * 200} x2={1400} y2={i * 200} stroke={C.plum2} strokeWidth={6} />)}
      <line x1={420} y1={500} x2={540} y2={360} stroke={C.lav} strokeWidth={4} />
      <line x1={660} y1={500} x2={540} y2={360} stroke={C.lav} strokeWidth={4} />
      <g transform={`translate(540 0) scale(${sx} 1) translate(-540 0)`}>
        <rect x={240} y={500} width={600} height={360} rx={20} fill={sx > 0 ? '#E9E2F7' : C.deep} />
        {sx > 0 ? (
          <Tx x={540} y={710} s={64} w={800} c={C.lil}>OPEN</Tx>
        ) : (
          <g transform="translate(1080 0) scale(-1 1)">
            <Tx x={540} y={660} s={56} w={800} c={C.white}>FOCUS BLOCK</Tx>
            <Tx x={540} y={740} s={40} w={600} c={C.lav}>09:00 – 10:30</Tx>
          </g>
        )}
      </g>
    </g>
  );
};

// 48 — writing the priority by hand
const writePriority: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.9, lin);
  return (
    <g transform="rotate(-4 540 960)">
      <Bg c="#F3EEFB" />
      {range(26).map((i) => <line key={i} x1={-300} y1={i * 90} x2={1400} y2={i * 90} stroke={C.lav} strokeWidth={2} />)}
      <defs><clipPath id="wpC"><rect x={120} y={700} width={880 * k} height={300} /></clipPath></defs>
      <g clipPath="url(#wpC)">
        <Tx x={140} y={800} s={52} w={600} c={C.pink} a="start">01</Tx>
        <Tx x={140} y={900} s={76} w={800} c={C.deep} a="start">Finish the proposal</Tx>
      </g>
      <line x1={140} y1={940} x2={140 + 820 * p(u, d * 0.7, d, out)} y2={940} stroke={C.pink} strokeWidth={6} />
      <g transform={`translate(${140 + 820 * k} 880)`}>
        <rect x={-10} y={-320} width={28} height={320} rx={10} fill={C.sil} transform="rotate(26)" />
      </g>
    </g>
  );
};

// 49 — the guide's 1–3 priority rule
const rule13: Scene = (u) => (
  <g>
    <Bg c={C.bg} />
    <Tx x={120} y={480} s={58} w={700} c={C.head} a="start">The 1–3 Priority Rule</Tx>
    {[['01', 'One non-negotiable task', 'Must complete. Everything else is secondary.'], ['02', 'Up to two secondary tasks', 'Important, not critical.']].map(([n, t, s], i) => {
      const k = p(u, 0.1 + i * 0.3, 0.4 + i * 0.3);
      const y = 640 + i * 340;
      return (
        <g key={i} opacity={k} transform={`translate(${(1 - k) * 60} 0)`}>
          <Tx x={120} y={y} s={34} w={600} c={C.lav} a="start">{n}</Tx>
          <rect x={120} y={y + 24} width={840 * k} height={4} fill={C.pink} />
          <Tx x={120} y={y + 100} s={46} w={700} c={C.white} a="start">{t}</Tx>
          <Tx x={120} y={y + 160} s={30} w={500} c={C.mute} a="start">{s}</Tx>
        </g>
      );
    })}
    <Card x={120} y={1370} w={840} h={140} title="If everything is important, nothing is." o={p(u, 0.7, 0.95)} />
  </g>
);

// 50 — a clean focus block drops into the calendar
const calendarBlock: Scene = (u) => {
  const k = p(u, 0.1, 0.45, snap);
  return (
    <g>
      <Bg c="#E9E2F7" />
      {range(12).map((r) => (
        <g key={r}>
          <line x1={220} y1={300 + r * 120} x2={980} y2={300 + r * 120} stroke={C.lav} strokeWidth={2} />
          <Tx x={190} y={312 + r * 120} s={26} w={600} c={C.lil} a="end">{`${7 + r}:00`}</Tx>
        </g>
      ))}
      <g transform={`translate(0 ${(1 - k) * -700})`}>
        <rect x={240} y={540} width={720} height={330} rx={20} fill={C.vio} />
        <Tx x={290} y={640} s={48} w={800} c={C.white} a="start">DEEP FOCUS</Tx>
        <Tx x={290} y={700} s={30} w={600} c={C.lav} a="start">One task · no notifications</Tx>
      </g>
      <rect x={240} y={1140} width={720} height={100} rx={14} fill={C.lav} opacity={0.6} />
      <Tx x={290} y={1205} s={30} w={600} c={C.deep} a="start">Email · after</Tx>
    </g>
  );
};

// 51 — headphones on: the noise falls away
const headphones: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.5, out);
  return (
    <g>
      <Bg c={C.ind} />
      {range(6).map((i) => <circle key={i} cx={540} cy={960} r={300 + i * 90 + (u * 200) % 90} fill="none" stroke={C.pink} strokeWidth={4} opacity={(1 - k) * (0.6 - i * 0.08)} />)}
      <path d={PROFILE} transform="translate(280 560) scale(1.15)" fill={C.sil} />
      <g transform={`translate(0 ${(1 - k) * -300})`}>
        <path d="M330 700 Q420 420 640 520" stroke={C.lav} strokeWidth={34} fill="none" strokeLinecap="round" />
        <rect x={300} y={680} width={90} height={160} rx={40} fill={C.lav} />
      </g>
      <Tx x={540} y={1520} s={40} w={800} c={C.head} ls={10} o={k}>SILENCE</Tx>
    </g>
  );
};

// 52 — deep focus: one pool of light, everything else dark
const deepFocus: Scene = (u, d) => {
  const t = 60 * 60 - Math.floor(u * 12);
  const k = u / d;
  return (
    <g>
      <Bg c="#05051A" />
      <polygon points="460,0 620,0 900,1400 180,1400" fill={C.lav} opacity={0.12} />
      <Glow id="dfoG" x={540} y={1240} r={420} ry={140} c={C.lav} o={0.5} />
      <rect x={320} y={1220} width={440} height={20} fill={C.sil} />
      <Person x={430} y={1170} s={1.4} pose={{...POSE.sit, a1: 70, e1: 45, a2: 64, e2: 50, hd: 18}} rim={C.lav} />
      <rect x={560} y={1060} width={180} height={140} rx={8} fill={C.sil} stroke={C.lav} strokeWidth={2} />
      <Tx x={540} y={420} s={110} w={300} c={C.white}>{`${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`}</Tx>
      <Tx x={540} y={490} s={28} w={700} c={C.lav} ls={10}>FOCUS BLOCK · ONE TASK</Tx>
      <path d={`M140 640 ${range(34).map((i) => `L${140 + i * 24} ${640 + Math.sin(i * 0.5 - u * 5) * 18}`).join(' ')}`} stroke={C.pink2} strokeWidth={5} fill="none" />
      <Tx x={540} y={1600} s={28} w={600} c={C.mute} ls={6}>{`INTERRUPTIONS: 0 · PROGRESS ${Math.round(20 + k * 30)}%`}</Tx>
    </g>
  );
};

// 53 — balanced stones on a still lake (guide image)
const stones: Scene = (u) => (
  <g>
    <Sky id="stS" stops={[[0, C.white], [0.5, C.lav], [1, C.lil]]} h={1100} />
    <path d="M-300 1100 L100 760 L300 900 L520 700 L760 940 L1000 780 L1400 1100Z" fill={C.lil} opacity={0.6} />
    <rect x={-300} y={1100} width={W + 600} height={1000} fill={C.deep} />
    {[[200, 70], [160, 60], [120, 52], [80, 44]].map(([rx, ry], i) => {
      const k = p(u, i * 0.12, i * 0.12 + 0.25, snap);
      const y = 1080 - [0, 110, 200, 275][i];
      return <ellipse key={i} cx={540} cy={y - (1 - k) * 200} rx={rx} ry={ry} fill={C.sil} opacity={k} />;
    })}
    {range(4).map((i) => <ellipse key={'r' + i} cx={540} cy={1110} rx={220 + i * 80 + (u * 60) % 80} ry={20 + i * 8} fill="none" stroke={C.lav} strokeWidth={2} opacity={0.5 - i * 0.1} />)}
  </g>
);

// 54 — three priorities ticked
const ticks3: Scene = (u) => (
  <g>
    <Bg c={C.bg} />
    {['Finish the proposal', 'Review the numbers', 'Plan tomorrow'].map((t, i) => {
      const k = p(u, 0.15 + i * 0.25, 0.4 + i * 0.25);
      const y = 640 + i * 260;
      return (
        <g key={i}>
          <rect x={120} y={y} width={840} height={200} rx={14} fill={i === 0 ? C.plum : C.bg3} stroke={C.plum2} strokeWidth={3} />
          <rect x={170} y={y + 60} width={80} height={80} rx={14} fill="none" stroke={C.lav} strokeWidth={5} />
          <Check x={210} y={y + 100} s={1.6} k={k} c={C.pink2} w={9} />
          <Tx x={290} y={y + 118} s={42} w={700} c={k > 0.9 ? C.mute : C.white} a="start">{t}</Tx>
          {k > 0.9 && <line x1={290} y1={y + 104} x2={290 + 560 * p(u, 0.4 + i * 0.25, 0.55 + i * 0.25)} y2={y + 104} stroke={C.mute} strokeWidth={4} />}
        </g>
      );
    })}
  </g>
);

// 55 — daily blocks stack into a tower
const tower: Scene = (u, d) => {
  const n = Math.floor(p(u, 0, d * 0.9, lin) * 12);
  return (
    <g>
      <Bg c={C.ind} />
      {range(12).map((i) => {
        const vis = i < n;
        const drop = i === n - 1 ? p((u * 12) / (d * 0.9) - i, 0, 1, snap) : 1;
        return vis ? (
          <g key={i} transform={`translate(0 ${(1 - drop) * -400})`}>
            <rect x={360 + (i % 2) * 20} y={1560 - (i + 1) * 92} width={360} height={84} rx={8} fill={i % 2 ? C.vio : C.vio2} />
            <Tx x={540 + (i % 2) * 20} y={1560 - (i + 1) * 92 + 54} s={26} w={700} c={C.white}>{`DAY ${i + 1}`}</Tx>
          </g>
        ) : null;
      })}
      <rect x={-300} y={1560} width={W + 600} height={600} fill={C.sil} />
    </g>
  );
};

// 56 — building the bridge plank by plank
const bridge: Scene = (u, d) => {
  const k = p(u, 0, d, lin);
  const n = Math.floor(k * 14);
  return (
    <g>
      <Sky id="brS" stops={[[0, C.deep], [0.7, C.lil], [1, C.pink2]]} />
      <path d="M-300 1200 L180 1200 L220 2200 L-300 2200Z" fill={C.sil} />
      <path d="M900 1200 L1400 1200 L1400 2200 L860 2200Z" fill={C.sil} />
      {range(n).map((i) => <rect key={i} x={180 + i * 52} y={1196} width={46} height={18} fill={C.peach} />)}
      <Person x={150 + n * 52} y={1100} s={0.9} pose={walk(u * 8, 0.8)} rim={C.peach} />
    </g>
  );
};

// 57 — the system: gears mesh (guide)
const gears: Scene = (u) => {
  const gear = (cx: number, cy: number, r: number, teeth: number, rot: number, fill: string) => (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {range(teeth).map((i) => <rect key={i} x={-r * 0.12} y={-r - r * 0.2} width={r * 0.24} height={r * 0.4} fill={fill} transform={`rotate(${(i * 360) / teeth})`} />)}
      <circle r={r} fill={fill} />
      <circle r={r * 0.4} fill={C.bg} />
      <circle r={r * 0.2} fill={C.pink} />
    </g>
  );
  return (
    <g>
      <Bg c={C.bg} />
      {range(12).map((i) => <path key={i} d={`M${hash(i) * W} 0 V${400 + hash(i + 1) * 600} H${hash(i + 2) * W}`} stroke={C.deep} strokeWidth={6} fill="none" />)}
      {gear(380, 800, 220, 14, u * 90, C.vio)}
      {gear(720, 1080, 150, 10, -u * 132 + 18, C.lil)}
      {gear(560, 1400, 110, 8, u * 180, C.plum2)}
      <Tx x={540} y={1580} s={34} w={700} c={C.lav} ls={10}>SYSTEMS, NOT WILLPOWER</Tx>
    </g>
  );
};

// 58 — the arrow finds the centre (guide target)
const target: Scene = (u, d) => {
  const k = p(u, 0.05, d * 0.45, (x) => x * x);
  const hit = k >= 1;
  return (
    <g>
      <Bg c={C.lil} />
      {[400, 320, 240, 160, 80].map((r, i) => <circle key={i} cx={540} cy={960} r={r + (hit ? Math.sin(u * 60) * 4 * (1 - p(u, d * 0.45, d)) : 0)} fill={i % 2 ? C.white : C.sil} />)}
      <g transform={`translate(${lerp(-400, 540, k)} ${lerp(1500, 960, k)}) rotate(-36)`}>
        <line x1={-500} y1={0} x2={0} y2={0} stroke={C.sil} strokeWidth={10} />
        <polygon points="0,-20 40,0 0,20" fill={C.pink} />
        <polygon points="-500,0 -540,-26 -470,0 -540,26" fill={C.pink} />
      </g>
    </g>
  );
};

// 59 — steady steps up the progress chart
const chartUp: Scene = (u, d) => {
  const k = p(u, 0, d * 0.9, lin);
  const n = Math.floor(k * 10) + 1;
  return (
    <g>
      <Bg c={C.bg} />
      <line x1={120} y1={1500} x2={980} y2={1500} stroke={C.dim} strokeWidth={4} />
      {range(n).map((i) => <rect key={i} x={140 + i * 82} y={1500 - (i + 1) * 80} width={66} height={(i + 1) * 80} rx={8} fill={i === n - 1 ? C.pink : C.vio} />)}
      <Tx x={540} y={500} s={34} w={700} c={C.lav} ls={10}>ONE BLOCK A DAY</Tx>
    </g>
  );
};

// 60 — climbing the ridge toward the peak
const ridge: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  return (
    <g>
      <Sky id="rgS" stops={[[0, C.ind], [0.5, C.vio], [0.8, C.pink2], [1, C.peach]]} h={1300} />
      <circle cx={780} cy={900} r={130} fill={C.peach} />
      <path d="M-300 1300 L200 980 L460 1160 L760 760 L1100 1120 L1400 1000 L1400 2200 L-300 2200Z" fill={C.lil} opacity={0.7} />
      <path d="M-300 1900 L300 1500 L640 1260 L900 1100 L1400 1500 L1400 2200 L-300 2200Z" fill={C.sil} />
      <Person x={lerp(220, 820, k)} y={lerp(1520, 1020, k) - 95} s={0.9} pose={walk(u * 8, 0.9)} rim={C.peach} />
    </g>
  );
};

// 61 — you don't need to do everything: the list shrinks to three
const everything: Scene = (u, d) => {
  const k = p(u, d * 0.3, d * 0.8, inOut);
  return (
    <g>
      <Bg c={C.bg} />
      {range(20).map((i) => {
        const keep = [3, 9, 15].includes(i);
        const y0 = 300 + i * 66;
        const y1 = 760 + [3, 9, 15].indexOf(i) * 140;
        return (
          <g key={i} opacity={keep ? 1 : 1 - k} transform={`translate(0 ${keep ? lerp(y0, y1, k) - y0 : 0})`}>
            <Tx x={160} y={y0} s={keep ? lerp(34, 56, k) : 34} w={keep ? 800 : 500} c={keep ? C.head : C.mute} a="start">{keep ? ['Ship the proposal', 'Train 30 min', 'Call the client'][[3, 9, 15].indexOf(i)] : ['Reorganise files', 'Check stats', 'Inbox sweep', 'New app?', 'Update profile', 'Read thread', 'Tidy desktop', 'Watch tutorial', 'Rename folders', 'Browse ideas', 'Reply later', 'Plan the plan', 'Compare tools', 'Scroll', 'Archive', 'Clean tabs', 'Bookmark'][i % 17]}</Tx>
          </g>
        );
      })}
    </g>
  );
};

// 62 — macro keyboard, a rhythm of keystrokes
const keys: Scene = (u) => (
  <g>
    <Bg c="#0C0B22" />
    <g transform="rotate(-14 540 960) translate(-120 0)">
      {range(5).map((r) =>
        range(9).map((c) => {
          const pressed = hash(r * 9 + c + Math.floor(u * 22)) > 0.85;
          return (
            <g key={`${r}-${c}`}>
              <rect x={60 + c * 150 + r * 30} y={500 + r * 170 + (pressed ? 10 : 0)} width={134} height={150} rx={20} fill={pressed ? C.vio2 : '#1E1A44'} stroke={C.dim} strokeWidth={3} />
              <Tx x={127 + c * 150 + r * 30} y={590 + r * 170 + (pressed ? 10 : 0)} s={40} w={700} c={pressed ? C.white : C.mute}>{'QWERTYUIOASDFGHJKLZXCVBNMQWERTYUIOASDFGHJKL'[(r * 9 + c) % 42]}</Tx>
            </g>
          );
        }),
      )}
    </g>
    <rect x={140} y={1640} width={800} height={20} rx={10} fill={C.bg3} />
    <rect x={140} y={1640} width={800 * (0.5 + u * 0.4)} height={20} rx={10} fill={C.pink} />
  </g>
);

// 63 — shipped: the stamp lands
const shipped: Scene = (u, d) => {
  const k = p(u, d * 0.3, d * 0.45, snap);
  return (
    <g>
      <Bg c={C.ind} />
      <rect x={200} y={400} width={680} height={900} rx={14} fill="#F3EEFB" transform="rotate(3 540 850)" />
      {range(10).map((i) => <rect key={i} x={260} y={520 + i * 60} width={560 - (i % 3) * 120} height={16} rx={8} fill={C.lil} opacity={0.5} transform="rotate(3 540 850)" />)}
      <g transform={`translate(560 1000) rotate(-14) scale(${lerp(2.2, 1, k)})`} opacity={k}>
        <rect x={-230} y={-80} width={460} height={160} rx={16} fill="none" stroke={C.pink} strokeWidth={12} />
        <Tx x={0} y={32} s={96} w={800} c={C.pink} ls={8}>DONE</Tx>
      </g>
    </g>
  );
};

// 64 — the storm freezes and falls away
const freeze: Scene = (u, d) => {
  const k = p(u, d * 0.3, d, (x) => x * x);
  return (
    <g>
      <Bg c={C.bg} />
      {range(24).map((i) => {
        const x = 100 + hash(i) * 880;
        const y = 300 + hash(i + 1) * 1200 + k * (900 + hash(i + 2) * 600);
        return <Badge key={i} x={x} y={y} n={Math.floor(hash(i + 3) * 9) + 1} r={30} k={1 - k * 0.4} />;
      })}
      <Tx x={540} y={980} s={60} w={800} c={C.head} o={p(u, d * 0.4, d * 0.7)}>NOT NOW.</Tx>
    </g>
  );
};

// 65 — summit: take control
const summit: Scene = (u, d) => {
  const k = p(u, 0, d, inOut);
  return (
    <g>
      <Sky id="smS" stops={[[0, C.bg], [0.35, C.ind], [0.6, C.vio], [0.78, C.pink2], [0.9, C.peach]]} />
      <circle cx={680} cy={1260 - 100 * k} r={150} fill={C.peach} />
      <path d="M-300 1500 L120 1220 L380 1380 L700 1080 L860 1180 L1000 1060 L1400 1400 L1400 2200 L-300 2200Z" fill={C.lil} opacity={0.75} />
      <path d="M700 1080 L760 1120 L720 1160 L650 1130Z" fill={C.white} opacity={0.6} />
      <g transform={`translate(540 1700) scale(${lerp(1.12, 1, k)}) translate(-540 -1700)`}>
        <path d="M-300 2200 L-300 1800 L300 1640 L440 1560 L560 1600 L1400 1900 L1400 2200Z" fill={C.sil} />
        <Person x={470} y={1470} s={0.95} pose={POSE.stand} rim={C.peach} />
      </g>
      <defs><linearGradient id="smT" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.head} /><stop offset={1} stopColor={C.pink2} /></linearGradient></defs>
      {['TAKE CONTROL', 'OF WHAT', 'GETS DONE.'].map((l, i) => {
        const kk = p(u, 0.25 + i * 0.2, 0.65 + i * 0.2);
        return (
          <g key={i} opacity={kk} transform={`translate(0 ${(1 - kk) * 36})`}>
            <text x={540} y={420 + i * 130} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={i ? 108 : 124} letterSpacing={-1} fill={i === 0 ? 'url(#smT)' : C.white}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};

// 66 — end card with the guide's numbers
const endCard: Scene = (u) => (
  <g>
    <Bg c={C.bg} />
    <Glow id="ecG" x={540} y={700} r={700} c={C.deep} o={0.8} />
    <g opacity={p(u, 0.1, 0.5)} transform={`translate(0 ${(1 - p(u, 0.1, 0.5)) * 30})`}>
      <Tx x={540} y={560} s={34} w={600} c={C.pink} ls={14}>INSTALL THE</Tx>
      <text x={540} y={720} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={150} letterSpacing={-2} fill={C.head}>FOCUS OS</text>
    </g>
    {[['1', 'SYSTEM'], ['100%', 'FOCUS'], ['0', 'EXCUSES']].map(([n, l], i) => {
      const k = p(u, 0.4 + i * 0.15, 0.7 + i * 0.15);
      return (
        <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 30})`}>
          <Tx x={200 + i * 340} y={1000} s={96} w={300} c={C.white}>{n}</Tx>
          <Tx x={200 + i * 340} y={1060} s={26} w={700} c={C.lav} ls={6}>{l}</Tx>
        </g>
      );
    })}
    <g opacity={p(u, 1.0, 1.5)}>
      <foreignObject x={490} y={1360} width={100} height={100}>
        <Img src={staticFile('brand/crown-symbol-mono-silver.svg')} style={{width: 100, height: 100, objectFit: 'contain'}} />
      </foreignObject>
      <Tx x={540} y={1520} s={28} w={600} c={C.white} ls={10}>Tk♛ · MILLIONAIRE HABITS OS</Tx>
    </g>
  </g>
);

export const FScenesB: Record<string, Scene> = {busyVs, inbox, stickies, emails, meeting, dayPass, untouched, scales, loop, breakLoop, shield, dnd, phoneAway, toggles, library, doorSign, writePriority, rule13, calendarBlock, headphones, deepFocus, stones, ticks3, tower, bridge, gears, target, chartUp, ridge, everything, keys, shipped, freeze, summit, endCard};
void Front; void Skyline; void H; void W; void out; void hash;
