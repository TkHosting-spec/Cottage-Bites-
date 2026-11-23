import React from 'react';
import {Front, Person, POSE, PROFILE, Skyline, clamp, hash, inOut, lerp, lin, out, p, range, run, snap, walk} from '../firsthour/lib';
import {Badge, Bg, C, Card, FONT, Glow, H, NIGHT, Sky, Tx, W} from './kit';

export type Scene = (u: number, d: number, v: string) => React.ReactNode;

// 1 — extreme close-up: an eye, screens flickering in the iris
const eye: Scene = (u) => {
  const fl = Math.floor(u * 24);
  return (
    <g>
      <Bg c={C.bg} />
      <Glow id="eyG" x={540} y={960} r={760} c={C.deep} o={0.9} />
      <path d="M40 960 Q540 560 1040 960 Q540 1300 40 960Z" fill="#E9E2F7" />
      <defs><clipPath id="eyC"><path d="M40 960 Q540 560 1040 960 Q540 1300 40 960Z" /></clipPath></defs>
      <g clipPath="url(#eyC)">
        <circle cx={540} cy={960} r={250} fill={C.lil} />
        {range(36).map((i) => <line key={i} x1={540} y1={960} x2={540 + Math.cos(i * 0.1745) * 245} y2={960 + Math.sin(i * 0.1745) * 245} stroke={C.deep} strokeWidth={3} opacity={0.5} />)}
        <circle cx={540} cy={960} r={250} fill="none" stroke={C.ind} strokeWidth={22} />
        <circle cx={540} cy={960} r={110} fill="#05051A" />
        {range(4).map((i) => <rect key={i} x={470 + i * 34} y={880} width={26} height={44} rx={5} fill={hash(fl + i) > 0.4 ? C.pink2 : C.lav} opacity={0.85} transform={`rotate(${-8 + i * 5} 540 960)`} />)}
        <circle cx={600} cy={880} r={26} fill={C.white} opacity={0.9} />
      </g>
      <path d="M40 960 Q540 560 1040 960" fill="none" stroke={C.sil} strokeWidth={18} />
      {range(16).map((i) => {
        const q = 0.06 + i * 0.058;
        const x = lerp(40, 1040, q);
        const y = 960 - 400 * 2 * q * (1 - q);
        return <line key={i} x1={x} y1={y} x2={x + (q - 0.5) * 60} y2={y - 70} stroke={C.sil} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};

// 2 — the hourglass: every grain a moment of attention
const hourglass: Scene = (u, d) => {
  const k = u / d;
  return (
    <g>
      <Bg c={C.ind} />
      <Glow id="hgG" x={540} y={960} r={600} c={C.vio} o={0.6} />
      <rect x={300} y={420} width={480} height={40} rx={14} fill={C.peach} opacity={0.8} />
      <rect x={300} y={1460} width={480} height={40} rx={14} fill={C.peach} opacity={0.8} />
      <path d="M340 460 Q340 760 520 950 L520 970 Q340 1160 340 1460 L740 1460 Q740 1160 560 970 L560 950 Q740 760 740 460Z" fill="#E9E2F7" opacity={0.18} stroke={C.lav} strokeWidth={6} />
      <path d={`M${370 + 60 * k} ${600 + 260 * k} Q540 ${640 + 260 * k} ${710 - 60 * k} ${600 + 260 * k} Q620 900 540 950 Q460 900 ${370 + 60 * k} ${600 + 260 * k}Z`} fill={C.peach} />
      <path d={`M370 1450 Q540 ${1330 - 120 * k} 710 1450Z`} fill={C.peach} />
      {range(20).map((i) => <circle key={i} cx={540 + (hash(i) - 0.5) * 6} cy={960 + ((u * 900 + i * 40) % 440)} r={4} fill={C.peach} />)}
      <Tx x={540} y={1620} s={30} w={700} c={C.lav} ls={10}>YOUR MOST VALUABLE RESOURCE</Tx>
    </g>
  );
};

// 3 — title
const title: Scene = (u) => {
  const r = p(u, 0, 1.2);
  return (
    <g>
      <Sky id="ttS" stops={[[0, C.bg], [0.6, C.ind], [1, C.deep]]} />
      {range(40).map((i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 9) * H} r={1.5 + hash(i + 2) * 2} fill={C.lav} opacity={0.3} />)}
      <circle cx={540} cy={960} r={300 + 40 * r} fill="none" stroke={C.lil} strokeWidth={2} opacity={0.5} />
      <circle cx={540} cy={960} r={200 + 30 * r} fill="none" stroke={C.pink} strokeWidth={3} strokeDasharray={1300} strokeDashoffset={1300 * (1 - r)} transform="rotate(-90 540 960)" />
      <defs><linearGradient id="ttT" x1={0} y1={0} x2={1} y2={0}><stop offset={0} stopColor={C.head} /><stop offset={1} stopColor={C.pink2} /></linearGradient></defs>
      <g opacity={p(u, 0.05, 0.4)}><Tx x={540} y={860} s={34} w={600} c={C.lav} ls={14 - 4 * r}>THE FOCUS OS</Tx></g>
      {['YOUR ATTENTION', 'IS BEING', 'STOLEN'].map((l, i) => {
        const kk = p(u, 0.15 + i * 0.14, 0.55 + i * 0.14);
        return (
          <g key={i} opacity={kk} transform={`translate(0 ${(1 - kk) * 36})`}>
            <text x={540} y={990 + i * 112} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={i === 2 ? 132 : 94} letterSpacing={-1} fill={i === 2 ? 'url(#ttT)' : C.white}>{l}</text>
          </g>
        );
      })}
    </g>
  );
};

// 4 — overhead scramble crossing: everyone in a different direction
const intersection: Scene = (u) => (
  <g>
    <Bg c="#12112A" />
    <rect x={340} y={-300} width={400} height={2600} fill="#2A2850" />
    <rect x={-300} y={760} width={1700} height={400} fill="#2A2850" />
    {range(9).map((i) => <rect key={i} x={360 + i * 42} y={700} width={26} height={50} fill={C.lav} opacity={0.4} />)}
    {range(9).map((i) => <rect key={'b' + i} x={360 + i * 42} y={1170} width={26} height={50} fill={C.lav} opacity={0.4} />)}
    {range(70).map((i) => {
      const a = hash(i) * Math.PI * 2;
      const sp = 120 + hash(i + 1) * 160;
      const x0 = 540 + (hash(i + 2) - 0.5) * 700;
      const y0 = 960 + (hash(i + 3) - 0.5) * 700;
      const x = x0 + Math.cos(a) * sp * u;
      const y = y0 + Math.sin(a) * sp * u;
      const glow = hash(i + 7) > 0.55;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}>
          <ellipse rx={28} ry={17} fill={C.sil} />
          <circle r={12} fill={C.plum2} />
          {glow && <circle cx={14} cy={0} r={5} fill={C.pink2} opacity={0.9} />}
        </g>
      );
    })}
    <Tx x={540} y={300} s={28} w={700} c={C.lav} ls={10} o={p(u, 0.1, 0.4)}>8:47 AM · 2,400 PEOPLE · 2,400 SCREENS</Tx>
  </g>
);

// 5 — threads of attention peel away to the billboards
const threads: Scene = (u, d) => {
  const k = p(u, 0, d * 0.8, out);
  return (
    <g>
      <Sky id="thS" stops={[[0, C.bg], [1, C.ind]]} />
      {range(5).map((i) => {
        const x = 80 + i * 200;
        const y = 280 + (i % 2) * 180;
        return (
          <g key={i}>
            <rect x={x} y={y} width={170} height={240} rx={8} fill={[C.pink, C.vio, C.plum2, C.lil, C.hot][i]} opacity={0.85} />
            <Tx x={x + 85} y={y + 135} s={36} w={800} c={C.white}>{['BUY', 'NEW', 'LIVE', 'NOW', 'LOOK'][i]}</Tx>
          </g>
        );
      })}
      <rect x={-300} y={1500} width={W + 600} height={600} fill="#0B0A1E" />
      <Person x={520 + u * 40} y={1330} s={1.7} pose={walk(u * 8)} rim={C.lil} />
      {range(5).map((i) => {
        const tx = 165 + i * 200;
        const ty = 520 + (i % 2) * 180;
        const hx = 540 + u * 40;
        return <path key={'t' + i} d={`M${hx} 1130 Q${(hx + tx) / 2} ${900 - i * 30} ${lerp(hx, tx, k)} ${lerp(1130, ty, k)}`} stroke={C.pink2} strokeWidth={3} fill="none" opacity={0.8} />;
      })}
    </g>
  );
};

// 6 — a wall of screens, every one bidding
const screens: Scene = (u) => (
  <g>
    <Bg c={C.sil} />
    {range(28).map((i) => {
      const c = i % 4;
      const r = Math.floor(i / 4);
      const on = hash(i + Math.floor(u * 10)) > 0.25;
      const col = [C.pink, C.vio2, C.lil, C.plum2, C.hot, C.lav][(i + Math.floor(u * 6)) % 6];
      return (
        <g key={i}>
          <rect x={30 + c * 260} y={60 + r * 260} width={240} height={240} rx={6} fill={on ? col : '#151333'} opacity={0.9} />
          {on && <Tx x={150 + c * 260} y={200 + r * 260} s={44} w={800} c={C.white}>{['NEW', 'SALE', '!!', 'LIVE', 'TAP', 'WOW', '24h'][(i + Math.floor(u * 8)) % 7]}</Tx>}
        </g>
      );
    })}
  </g>
);

// 7 — attention leaks out as coins, unnoticed
const leak: Scene = (u) => (
  <g>
    <Sky id="lkS" stops={[[0, C.ind], [1, C.bg]]} />
    <rect x={-300} y={1400} width={W + 600} height={700} fill="#0B0A1E" />
    {range(14).map((i) => {
      const x = 640 - ((i * 70 + u * 280) % 900);
      return <ellipse key={i} cx={x} cy={1396} rx={18} ry={6} fill={C.peach} opacity={clamp(1 - (640 - x) / 900)} />;
    })}
    {range(4).map((i) => {
      const q = (u * 3 + i / 4) % 1;
      return <circle key={'f' + i} cx={630 - q * 30} cy={1190 + q * 200} r={12} fill={C.peach} />;
    })}
    <Person x={640} y={1230} s={1.9} pose={walk(u * 8 + 1)} rim={C.lil} />
    <Glow id="lkP" x={720} y={1080} r={50} c={C.pink2} o={0.9} />
  </g>
);

// 8 — the attention meter drains
const meter: Scene = (u, d) => {
  const v = Math.round(lerp(100, 61, p(u, 0, d, lin)));
  const items = ['scrolling', 'a ping', 'a headline', 'a reply', 'one more video'];
  return (
    <g>
      <Bg c={C.bg} />
      <rect x={240} y={560} width={600} height={260} rx={40} fill="none" stroke={C.lav} strokeWidth={10} />
      <rect x={840} y={640} width={40} height={100} rx={10} fill={C.lav} />
      <rect x={265} y={585} width={550 * (v / 100)} height={210} rx={24} fill={v > 75 ? C.vio2 : C.pink} />
      <Tx x={540} y={1000} s={140} w={800} c={C.white}>{v}%</Tx>
      {items.map((t, i) => <Tx key={i} x={540} y={1120 + i * 56} s={30} w={500} c={C.mute} o={clamp(u * 8 - i)}>{`− spent on ${t}`}</Tx>)}
    </g>
  );
};

// 9 — the platform: every head bowed to a glow
const platform: Scene = (u) => (
  <g>
    <Sky id="plS" stops={[[0, '#0E0D26'], [1, '#1E1A44']]} />
    <rect x={-300} y={300} width={W + 600} height={40} fill={C.lil} opacity={0.5} />
    {range(6).map((i) => <rect key={i} x={i * 220 - 60} y={340} width={14} height={1200} fill="#0A0920" />)}
    <rect x={-300} y={1500} width={W + 600} height={30} fill={C.pink} opacity={0.6} />
    <rect x={-300} y={1530} width={W + 600} height={600} fill="#08071A" />
    {range(7).map((i) => {
      const x = 60 + i * 150 + (i % 2) * 30;
      const s = 1.5 + (i % 3) * 0.12;
      return (
        <g key={i}>
          <Person x={x} y={1500 - 95 * s} s={s} f={i % 2 ? -1 : 1} pose={{...POSE.stand, a1: 40, e1: 95, hd: 32, sp: 6}} />
          <Glow id={`plG${i}`} x={x + (i % 2 ? -1 : 1) * 30 * s} y={1500 - 160 * s} r={40} c={C.pink2} o={0.8 + 0.2 * Math.sin(u * 9 + i)} />
        </g>
      );
    })}
    <rect x={-300 + ((u * 3000) % 2400) - 1200} y={700} width={1400} height={600} fill={C.lav} opacity={0.05} />
  </g>
);

// 10 — at the desk, in rhythm (the flow line)
const deskFlow: Scene = (u) => (
  <g>
    <Bg c={C.bg3} />
    <Glow id="dfG" x={700} y={900} r={500} c={C.vio} o={0.5} />
    <rect x={-300} y={1300} width={W + 600} height={30} fill={C.sil} />
    <rect x={600} y={960} width={340} height={230} rx={10} fill={C.sil} stroke={C.lav} strokeWidth={3} />
    <rect x={740} y={1190} width={60} height={110} fill={C.sil} />
    <Person x={400} y={1240} s={1.8} pose={{...POSE.sit, a1: 70, e1: 40 + Math.sin(u * 30) * 6, a2: 64, e2: 46 + Math.cos(u * 30) * 6}} rim={C.lil} />
    <path d={`M80 520 ${range(40).map((i) => `L${80 + i * 24} ${520 + Math.sin(i * 0.6 - u * 8) * 40}`).join(' ')}`} stroke={C.pink2} strokeWidth={6} fill="none" />
    <Tx x={80} y={440} s={26} w={700} c={C.lav} a="start" ls={6}>FLOW · 18 MIN UNBROKEN</Tx>
  </g>
);

// 11 — extreme close-up: the banner slams in
const ping: Scene = (u) => {
  const k = p(u, 0, 0.14, snap);
  return (
    <g>
      <Bg c="#0C0B22" />
      <g transform={`translate(0 ${(1 - k) * -420}) rotate(-6 540 900)`}>
        <rect x={-60} y={640} width={1200} height={420} rx={70} fill="#2A2850" />
        <circle cx={130} cy={850} r={80} fill={C.pink} />
        <Tx x={130} y={878} s={80} w={800} c={C.white}>✉</Tx>
        <Tx x={260} y={820} s={56} w={800} c={C.white} a="start">1 new message</Tx>
        <Tx x={260} y={900} s={40} w={500} c={C.lav} a="start">“quick question…”</Tx>
      </g>
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={C.white} opacity={0.4 * (1 - p(u, 0, 0.12))} />
    </g>
  );
};

// 12 — the flow line snaps
const snapLine: Scene = (u, d) => {
  const k = p(u, 0.1, d * 0.6, out);
  return (
    <g>
      <Bg c={C.bg} />
      <path d={`M80 960 ${range(18).map((i) => `L${80 + i * 24} ${960 + Math.sin(i * 0.6 - u * 8) * 40}`).join(' ')}`} stroke={C.pink2} strokeWidth={8} fill="none" />
      <path d={`M560 960 ${range(18).map((i) => `L${560 + i * 24 + k * 80} ${960 + k * (200 + i * 40) + Math.sin(i * 0.6) * 40}`).join(' ')}`} stroke={C.pink2} strokeWidth={8} fill="none" opacity={1 - k * 0.7} />
      {range(10).map((i) => <circle key={i} cx={540 + Math.cos(i) * 200 * k} cy={960 + Math.sin(i) * 200 * k} r={6} fill={C.white} opacity={1 - k} />)}
      <Tx x={540} y={700} s={40} w={800} c={C.hot} ls={10} o={k}>RHYTHM LOST</Tx>
    </g>
  );
};

// 13 — overhead: an arm crosses the desk toward the glow
const reachTop: Scene = (u, d) => {
  const k = p(u, 0, d * 0.7, out);
  return (
    <g>
      <Bg c="#1C1A3C" />
      <rect x={140} y={300} width={560} height={760} fill="#E9E2F7" opacity={0.9} />
      {range(14).map((i) => <rect key={i} x={190} y={360 + i * 48} width={420 - (i % 4) * 60} height={12} rx={6} fill={C.dim} opacity={0.5} />)}
      <rect x={780} y={1200} width={170} height={300} rx={26} fill="#0C0B22" />
      <Glow id="rtG" x={865} y={1350} r={260} c={C.pink2} o={0.7} />
      <rect x={792} y={1212} width={146} height={276} rx={18} fill={C.pink} opacity={0.6} />
      <path d={`M-100 ${1700} Q${300 + 300 * k} ${1500} ${400 + 400 * k} ${1600 - 250 * k}`} stroke={C.sil} strokeWidth={70} strokeLinecap="round" fill="none" />
    </g>
  );
};

// 14 — the thread opens: just one reply
const thread: Scene = (u) => (
  <g>
    <Bg c="#100F2A" />
    {range(7).map((i) => {
      const k = p(u, i * 0.1, i * 0.1 + 0.15, snap);
      const me = i % 2 === 1;
      const y = 300 + i * 190;
      const w = 360 + hash(i) * 240;
      return (
        <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 40})`}>
          <rect x={me ? 1000 - w : 80} y={y} width={w} height={140} rx={48} fill={me ? C.vio : '#2A2850'} />
          <rect x={(me ? 1000 - w : 80) + 40} y={y + 50} width={w - 120} height={14} rx={7} fill={C.white} opacity={0.6} />
          <rect x={(me ? 1000 - w : 80) + 40} y={y + 82} width={(w - 120) * 0.6} height={14} rx={7} fill={C.white} opacity={0.4} />
        </g>
      );
    })}
  </g>
);

// 15 — task switching: app cards fan and swipe
const appSwitch: Scene = (u) => {
  const off = u * 2600;
  return (
    <g>
      <Bg c={C.bg} />
      {range(8).map((i) => {
        const x = 540 + i * 520 - off;
        const sc = 1 - Math.min(1, Math.abs(x - 540) / 1400) * 0.3;
        return (
          <g key={i} transform={`translate(${x} 960) scale(${sc}) rotate(${(x - 540) / 60})`}>
            <rect x={-230} y={-480} width={460} height={960} rx={50} fill={[C.plum, C.deep, '#2A2850', C.plum2, C.vio, C.ind, C.lil, C.plum][i]} stroke={C.lav} strokeWidth={3} />
            <Tx x={0} y={-400} s={34} w={700} c={C.white}>{['Mail', 'Chat', 'News', 'Shop', 'Video', 'Docs', 'Feed', 'Mail'][i]}</Tx>
            {range(6).map((j) => <rect key={j} x={-180} y={-330 + j * 120} width={360} height={80} rx={18} fill={C.white} opacity={0.12} />)}
          </g>
        );
      })}
      <Tx x={540} y={1620} s={32} w={700} c={C.pink2} ls={8}>{`SWITCH ${1 + Math.floor(u * 9)}`}</Tx>
    </g>
  );
};

// 16 — tabs multiply until unreadable
const tabs: Scene = (u) => {
  const n = 3 + Math.floor(u * 50);
  const w = Math.max(16, 980 / n);
  return (
    <g>
      <Bg c="#E9E2F7" />
      <rect x={-300} y={200} width={W + 600} height={150} fill="#CFC4EA" />
      {range(Math.min(n, 60)).map((i) => <path key={i} d={`M${50 + i * w} 350 L${54 + i * w} 260 Q${56 + i * w} 250 ${66 + i * w} 250 L${44 + (i + 1) * w} 250 Q${54 + (i + 1) * w} 250 ${56 + (i + 1) * w} 260 L${60 + (i + 1) * w} 350`} fill={i === n - 1 ? '#E9E2F7' : '#BDB0E0'} stroke={C.lil} strokeWidth={2} />)}
      <Tx x={540} y={900} s={200} w={800} c={C.deep}>{n}</Tx>
      <Tx x={540} y={990} s={40} w={700} c={C.lil} ls={10}>TABS OPEN</Tx>
      {range(6).map((i) => <rect key={'l' + i} x={140} y={1200 + i * 70} width={800 - (i % 3) * 180} height={24} rx={12} fill={C.lil} opacity={0.3} />)}
    </g>
  );
};

// 17 — the rabbit hole: a tunnel of feed cards
const tunnel: Scene = (u) => (
  <g>
    <Bg c={C.sil} />
    {range(14).map((i) => {
      const z = ((i / 14 + u * 0.9) % 1);
      const s = 0.05 + z * z * 2.2;
      const rot = i * 18 + u * 40;
      return (
        <g key={i} transform={`translate(540 960) rotate(${rot}) scale(${s})`} opacity={clamp(z * 2) * (1 - clamp((z - 0.85) * 6))}>
          <rect x={-420} y={-700} width={840} height={1400} rx={60} fill="none" stroke={i % 2 ? C.pink : C.vio2} strokeWidth={10 / Math.max(0.3, s)} />
          <rect x={-300} y={-560} width={600} height={360} rx={30} fill={i % 2 ? C.plum : C.deep} />
        </g>
      );
    })}
  </g>
);

// 18 — the clock: twenty minutes gone
const clock: Scene = (u, d) => {
  const k = p(u, 0, d * 0.8, inOut);
  const mins = Math.round(k * 20);
  return (
    <g>
      <Bg c={C.ind} />
      <circle cx={540} cy={860} r={380} fill="#E9E2F7" />
      <path d={`M540 860 L540 480 A380 380 0 ${k > 0.5 ? 1 : 0} 1 ${540 + Math.sin(k * Math.PI * 2 * (20 / 60)) * 380} ${860 - Math.cos(k * Math.PI * 2 * (20 / 60)) * 380}Z`} fill={C.pink} opacity={0.5} />
      {range(12).map((i) => <line key={i} x1={540} y1={500} x2={540} y2={540} stroke={C.deep} strokeWidth={10} transform={`rotate(${i * 30} 540 860)`} />)}
      <line x1={540} y1={860} x2={540} y2={540} stroke={C.deep} strokeWidth={12} strokeLinecap="round" transform={`rotate(${k * 120} 540 860)`} />
      <line x1={540} y1={860} x2={540} y2={650} stroke={C.deep} strokeWidth={18} strokeLinecap="round" transform={`rotate(${270 + k * 10} 540 860)`} />
      <Tx x={540} y={1420} s={150} w={800} c={C.white}>{`${mins} MIN`}</Tx>
      <Tx x={540} y={1500} s={34} w={700} c={C.lav} ls={10}>GONE</Tx>
    </g>
  );
};

// 19 — the abandoned work: cursor still blinking on page one
const ghostDesk: Scene = (u) => (
  <g>
    <Bg c="#100F2A" />
    <rect x={140} y={340} width={800} height={1100} rx={14} fill="#E9E2F7" />
    <Tx x={200} y={460} s={44} w={800} c={C.deep} a="start">Project proposal</Tx>
    {range(2).map((i) => <rect key={i} x={200} y={510 + i * 50} width={600 - i * 200} height={16} rx={8} fill={C.lil} opacity={0.5} />)}
    {Math.floor(u * 4) % 2 === 0 && <rect x={604} y={556} width={6} height={44} fill={C.deep} />}
    <Tx x={540} y={1360} s={30} w={700} c={C.pink} ls={6}>PAGE 1 OF 12 · LAST EDIT 22 MIN AGO</Tx>
    <rect x={700} y={1500} width={170} height={190} rx={20} fill="#2A2850" />
    <Tx x={540} y={1800} s={26} w={600} c={C.mute} ls={6}>COFFEE: COLD</Tx>
  </g>
);

// 20 — inside the train: a row of bowed heads, windows streaking
const train: Scene = (u) => (
  <g>
    <Bg c="#0E0D26" />
    {range(3).map((i) => (
      <g key={i}>
        <rect x={60 + i * 340} y={420} width={300} height={500} rx={40} fill="#1E1A44" />
        {range(6).map((j) => <rect key={j} x={((j * 160 - u * 2400) % 960 + 960) % 960 - 300 + 60 + i * 340} y={460 + j * 70} width={120} height={8} fill={C.lav} opacity={0.25} />)}
      </g>
    ))}
    <rect x={-300} y={1250} width={W + 600} height={900} fill="#16143A" />
    {range(5).map((i) => {
      const x = 100 + i * 220;
      return (
        <g key={i}>
          <rect x={x - 70} y={1100} width={150} height={240} rx={20} fill={C.plum} />
          <Person x={x} y={1210} s={1.45} pose={{...POSE.sit, sp: 18, hd: 40, a1: 50, e1: 80, a2: 44, e2: 86}} />
          <Glow id={`trG${i}`} x={x + 70} y={1080} r={50} c={C.pink2} o={0.85} />
        </g>
      );
    })}
    {range(4).map((i) => <line key={'h' + i} x1={i * 300 + 60} y1={300} x2={i * 300 + 60} y2={1100} stroke="#3A3766" strokeWidth={8} />)}
  </g>
);

// 21 — twenty minutes, sliced into fragments
const slices: Scene = (u) => {
  const segs = range(16).map((i) => ({w: 20 + hash(i) * 60, c: [C.pink, C.vio2, C.lil, C.plum2, C.hot][i % 5], l: ['MAIL', 'CHAT', 'NEWS', 'FEED', 'PING'][i % 5]}));
  const tot = segs.reduce((a, s) => a + s.w, 0);
  let x = 90;
  return (
    <g>
      <Bg c={C.bg} />
      <Tx x={90} y={760} s={30} w={700} c={C.lav} a="start" ls={6}>9:00</Tx>
      <Tx x={990} y={760} s={30} w={700} c={C.lav} a="end" ls={6}>9:20</Tx>
      {segs.map((s, i) => {
        const w = (s.w / tot) * 900;
        const k = p(u, i * 0.04, i * 0.04 + 0.15, snap);
        const el = (
          <g key={i} opacity={k}>
            <rect x={x} y={820 - (i % 2) * 20} width={w - 4} height={140 * k} rx={6} fill={s.c} />
            {w > 50 && <Tx x={x + w / 2} y={1010 + (i % 3) * 34} s={20} w={700} c={C.mute}>{s.l}</Tx>}
          </g>
        );
        x += w;
        return el;
      })}
      <rect x={90} y={1180} width={900 * 0.04} height={60} rx={6} fill={C.head} />
      <Tx x={150} y={1222} s={28} w={700} c={C.head} a="start">REAL WORK: 48 SECONDS</Tx>
    </g>
  );
};

// 22 — one person, three half-present copies
const ghosts: Scene = (u) => (
  <g>
    <Sky id="ghS" stops={[[0, C.bg3], [1, C.ind]]} />
    <rect x={-300} y={1360} width={W + 600} height={700} fill="#0B0A1E" />
    {[180, 540, 900].map((x, i) => (
      <g key={i} opacity={i === Math.floor(u * 6) % 3 ? 1 : 0.32}>
        <rect x={x - 130} y={1060} width={260} height={180} rx={10} fill={C.sil} stroke={[C.pink, C.lav, C.vio2][i]} strokeWidth={4} />
        <Person x={x - 150} y={1310} s={1.2} pose={POSE.sit} rim={[C.pink, C.lav, C.vio2][i]} />
        <Tx x={x} y={980} s={30} w={700} c={[C.pink, C.lav, C.vio2][i]} ls={6}>{['EMAIL', 'REPORT', 'CHAT'][i]}</Tx>
      </g>
    ))}
  </g>
);

// 23 — the switching cost diagram (attention residue)
const switchCost: Scene = (u, d) => {
  const k = p(u, 0, d * 0.9, lin);
  const row = (y: number, items: [string, number, string][], lbl: string) => {
    let x = 120;
    return (
      <g>
        <Tx x={120} y={y - 30} s={28} w={700} c={C.lav} a="start" ls={6}>{lbl}</Tx>
        {items.map(([t, w, c], i) => {
          const el = (
            <g key={i}>
              <rect x={x} y={y} width={Math.max(0, Math.min(w, (k * 1000 - (x - 120))))} height={90} rx={8} fill={c} opacity={c === 'gap' ? 0 : 1} />
              {c === 'gap' && k * 1000 > x - 120 && <rect x={x} y={y} width={Math.min(w, k * 1000 - (x - 120))} height={90} fill="url(#hatch)" />}
              {c !== 'gap' && <Tx x={x + w / 2} y={y + 58} s={30} w={800} c={C.white}>{t}</Tx>}
            </g>
          );
          x += w;
          return el;
        })}
      </g>
    );
  };
  return (
    <g>
      <Bg c={C.bg} />
      <defs>
        <pattern id="hatch" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={8} height={16} fill={C.hot} opacity={0.55} /></pattern>
      </defs>
      {row(620, [['A', 280, C.vio], ['', 60, 'gap'], ['B', 140, C.plum2], ['', 60, 'gap'], ['A', 120, C.vio], ['', 60, 'gap'], ['C', 120, C.plum2]], 'SWITCHING')}
      {row(1000, [['A — ONE TASK', 840, C.vio]], 'FOCUSED')}
      <Tx x={540} y={1300} s={32} w={700} c={C.hot} ls={4} o={p(u, d * 0.5, d * 0.8)}>EVERY SWITCH COSTS RE-ENTRY TIME</Tx>
    </g>
  );
};

// 24 — the busy open office
const office: Scene = (u) => (
  <g>
    <Sky id="ofS" stops={[[0, '#1E1A44'], [1, C.bg3]]} />
    {range(5).map((i) => <rect key={i} x={i * 240 - 60} y={200} width={200} height={500} fill={C.lav} opacity={0.08} />)}
    <rect x={-300} y={1300} width={W + 600} height={800} fill="#0E0D26" />
    {range(4).map((i) => <rect key={'d' + i} x={i * 300 - 80} y={1180} width={240} height={20} fill={C.sil} />)}
    {range(10).map((i) => {
      const dir = i % 2 ? 1 : -1;
      const x = ((hash(i) * 1400 + dir * 260 * u) % 1400 + 1400) % 1400 - 160;
      return <Person key={i} x={x} y={1110 + (i % 3) * 60} s={1.2 + (i % 3) * 0.2} f={dir} pose={walk(u * 9 + i)} fill={['#2A2850', '#1A1840', C.sil][i % 3]} />;
    })}
    <Person x={540} y={1260} s={1.7} pose={{...POSE.sit, hd: 10}} rim={C.pink} />
    {range(5).map((i) => {
      const k = (u * 2 + i * 0.37) % 1;
      return <Tx key={'r' + i} x={150 + i * 200} y={900 - k * 200} s={40} w={800} c={C.pink2} o={1 - k}>{['☎', '!', '@', '☎', '?'][i]}</Tx>;
    })}
  </g>
);

// 25 — "got a minute?"
const knock: Scene = (u, d) => {
  const k = p(u, 0, d * 0.5, out);
  return (
    <g>
      <Bg c={C.bg3} />
      <rect x={300} y={300} width={480} height={1200} fill={C.peach} opacity={0.75} />
      <g transform={`translate(300 0) scale(${Math.cos(k * 1.2)} 1) translate(-300 0)`}>
        <rect x={300} y={300} width={480} height={1200} fill={C.plum} stroke={C.sil} strokeWidth={8} />
        <circle cx={720} cy={900} r={18} fill={C.lav} />
      </g>
      <Front x={600} y={1500} s={3.4} arms={12} fill={C.sil} />
      <g opacity={p(u, d * 0.35, d * 0.55)} transform={`translate(0 ${(1 - p(u, d * 0.35, d * 0.55, snap)) * 30})`}>
        <rect x={420} y={180} width={560} height={150} rx={75} fill={C.white} />
        <Tx x={700} y={275} s={52} w={800} c={C.deep}>Got a minute?</Tx>
      </g>
    </g>
  );
};

// 26 — a calendar shredded into fragments
const calendarMess: Scene = (u) => (
  <g>
    <Bg c="#E9E2F7" />
    {range(5).map((c) => <Tx key={c} x={200 + c * 170} y={300} s={30} w={800} c={C.lil}>{['MON', 'TUE', 'WED', 'THU', 'FRI'][c]}</Tx>)}
    {range(10).map((r) => <line key={r} x1={110} y1={360 + r * 130} x2={1000} y2={360 + r * 130} stroke={C.lav} strokeWidth={2} />)}
    {range(40).map((i) => {
      const c = i % 5;
      const y = 370 + hash(i) * 1150;
      const h = 30 + hash(i + 1) * 80;
      const k = p(u, hash(i + 2) * 0.6, hash(i + 2) * 0.6 + 0.12, snap);
      return <rect key={i} x={130 + c * 170 + (hash(i + 4) > 0.5 ? 70 : 0)} y={y} width={70 * k + 70 * (hash(i + 5) > 0.7 ? 1 : 0) * k} height={h} rx={8} fill={[C.pink, C.vio, C.plum2, C.hot][i % 4]} opacity={0.9} />;
    })}
  </g>
);

// 27 — attention residue: ink clouds clear water
const residue: Scene = (u) => (
  <g>
    <Bg c={C.bg} />
    <Glow id="rsG" x={540} y={1000} r={560} c={C.vio} o={0.4} />
    <defs><clipPath id="rsC"><path d="M330 600 L750 600 L720 1460 L360 1460Z" /></clipPath></defs>
    <path d="M330 600 L750 600 L720 1460 L360 1460Z" fill="#E9E2F7" opacity={0.15} />
    <g clipPath="url(#rsC)">
      {range(5).map((i) => {
        const t0 = i * 0.15;
        const k = clamp((u - t0) / 0.6);
        const x = 420 + i * 60;
        return (
          <g key={i} opacity={k > 0 ? 1 : 0}>
            <circle cx={x} cy={700 + k * 400} r={10 + k * 160} fill={[C.pink, C.vio2, C.plum2, C.hot, C.lil][i]} opacity={0.35 * (1 - k * 0.3)} />
            <path d={`M${x} 640 Q${x + 60 * Math.sin(i)} ${700 + k * 300} ${x - 40} ${720 + k * 600}`} stroke={[C.pink, C.vio2, C.plum2, C.hot, C.lil][i]} strokeWidth={14} fill="none" opacity={0.5} />
          </g>
        );
      })}
    </g>
    <path d="M330 600 L750 600 L720 1460 L360 1460Z" fill="none" stroke={C.lav} strokeWidth={6} />
    <Tx x={540} y={1600} s={30} w={700} c={C.lav} ls={8}>THE LAST TASK LINGERS</Tx>
  </g>
);

// 28 — overhead maze: the path keeps doubling back
const maze: Scene = (u, d) => {
  const pts = [[540, 1700], [540, 1400], [300, 1400], [300, 1150], [540, 1150], [540, 1400], [780, 1400], [780, 1000], [540, 1000], [540, 1150], [300, 1150], [300, 800]];
  const k = p(u, 0, d, lin) * (pts.length - 1);
  const n = Math.floor(k);
  const f = k - n;
  const head = n < pts.length - 1 ? [lerp(pts[n][0], pts[n + 1][0], f), lerp(pts[n][1], pts[n + 1][1], f)] : pts[pts.length - 1];
  const path = pts.slice(0, n + 1).concat([head]);
  return (
    <g>
      <Bg c={C.bg2} />
      {range(10).map((i) => <rect key={i} x={140 + (i % 3) * 280} y={480 + Math.floor(i / 3) * 300} width={200} height={140} rx={12} fill={C.ind} stroke={C.dim} strokeWidth={4} />)}
      <path d={'M' + path.map((q) => q.join(' ')).join(' L')} stroke={C.pink2} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={head[0]} cy={head[1]} r={24} fill={C.white} />
      <rect x={480} y={260} width={120} height={120} rx={14} fill={C.vio2} />
      <Tx x={540} y={335} s={34} w={800} c={C.white}>GOAL</Tx>
    </g>
  );
};

// 29 — the progress bar that keeps resetting
const resetBar: Scene = (u) => {
  const vals = [12, 3, 9, 2, 14, 4, 7];
  const i = Math.min(vals.length - 1, Math.floor(u * 8));
  const v = vals[i];
  return (
    <g>
      <Bg c={C.bg} />
      <Tx x={540} y={760} s={34} w={700} c={C.lav} ls={10}>MEANINGFUL PROGRESS</Tx>
      <rect x={140} y={820} width={800} height={80} rx={40} fill={C.bg3} stroke={C.dim} strokeWidth={3} />
      <rect x={146} y={826} width={788 * (v / 100)} height={68} rx={34} fill={C.pink} />
      <Tx x={540} y={1080} s={130} w={800} c={C.white}>{v}%</Tx>
      <Tx x={540} y={1160} s={28} w={600} c={C.mute} ls={6}>{`RESTARTED ${i} TIMES`}</Tx>
    </g>
  );
};

// 30 — the treadmill: effort, no distance
const treadmill: Scene = (u) => (
  <g>
    <Sky id="tmS" stops={[[0, C.ind], [1, C.bg]]} />
    {range(3).map((i) => <rect key={i} x={140 + i * 300} y={300} width={220} height={700} fill={C.lav} opacity={0.06} />)}
    <rect x={180} y={1380} width={720} height={60} rx={20} fill="#2A2850" />
    {range(10).map((i) => <rect key={'b' + i} x={200 + ((i * 80 + u * 700) % 680)} y={1388} width={30} height={10} fill={C.dim} />)}
    <line x1={860} y1={1380} x2={900} y2={900} stroke="#2A2850" strokeWidth={20} />
    <rect x={820} y={860} width={160} height={70} rx={10} fill={C.sil} stroke={C.pink} strokeWidth={3} />
    <Tx x={900} y={908} s={30} w={700} c={C.pink2}>0.00 KM</Tx>
    <Person x={520} y={1250} s={1.7} pose={run(u * 14)} rim={C.lil} />
  </g>
);

// 31 — the glass shatters
const shatter: Scene = (u, d) => {
  const k = p(u, d * 0.3, d, out);
  return (
    <g>
      <Bg c={C.bg} />
      {range(16).map((i) => {
        const a = (i / 16) * Math.PI * 2;
        const a2 = ((i + 1) / 16) * Math.PI * 2;
        const dx = Math.cos(a + 0.2) * 500 * k;
        const dy = Math.sin(a + 0.2) * 500 * k;
        return <polygon key={i} points={`540,960 ${540 + Math.cos(a) * 900},${960 + Math.sin(a) * 900} ${540 + Math.cos(a2) * 900},${960 + Math.sin(a2) * 900}`} fill={i % 2 ? C.deep : C.ind} stroke={C.lav} strokeWidth={3} transform={`translate(${dx} ${dy}) rotate(${k * 30 * (i % 2 ? 1 : -1)} 540 960)`} />;
      })}
      <Tx x={540} y={990} s={64} w={800} c={C.white} o={1 - k}>FOCUS</Tx>
    </g>
  );
};

export const FScenesA: Record<string, Scene> = {eye, hourglass, title, intersection, threads, screens, leak, meter, platform, deskFlow, ping, snapLine, reachTop, thread, appSwitch, tabs, tunnel, clock, ghostDesk, train, slices, ghosts, switchCost, office, knock, calendarMess, residue, maze, resetBar, treadmill, shatter};
export {Card, Badge, Front, PROFILE, Skyline};
