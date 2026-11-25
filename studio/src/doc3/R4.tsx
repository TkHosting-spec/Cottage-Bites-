import React from 'react';
import {Bg, C, Card, Disc, Fill, Front, G, Glow, Icon, Label, Person, POSE, Rule, SERIF, T, TH, clamp, hash, inOut, lerp, lin, out, p, range, run, snap, walk} from './kit';

/** Daily Habits renderers (1920×1080 design space). Each takes (u = seconds into shot, d = shot length, q = params). */
export type R = (u: number, d: number, q: any) => React.ReactNode;

// ---------------------------------------------------------------- the cover world: teal ranges, yellow sun, pines
const Pine: React.FC<{x: number; y: number; s: number; c: string}> = ({x, y, s, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <rect x={-4} y={-10} width={8} height={40} />
    <path d="M0 -150 L36 -70 L18 -74 L48 -10 L-48 -10 L-18 -74 L-36 -70Z" />
  </g>
);
const Ridge: React.FC<{seed: number; y: number; amp: number; fill: string; dx?: number; hi?: string}> = ({seed, y, amp, fill, dx = 0, hi}) => {
  const pts = range(17).map((i) => [-400 + i * 170 + dx, y - amp * (0.25 + 0.75 * hash(seed + i * 2.3))]);
  const d = `M-500 1300 L` + pts.map(([x, yy]) => `${x} ${yy}`).join(' L') + ' L2500 1300Z';
  return (
    <g>
      <path d={d} fill={fill} />
      {hi && <path d={'M' + pts.map(([x, yy]) => `${x} ${yy}`).join(' L')} stroke={hi} strokeWidth={3} fill="none" opacity={0.5} />}
    </g>
  );
};
export const CoverWorld: React.FC<{u: number; sunY?: number; peak?: boolean; tint?: number}> = ({u, sunY = 330, peak = true, tint = 0}) => (
  <g>
    <defs>
      <linearGradient id="cwSky" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={tint ? '#1B3A6A' : '#5ED8C6'} /><stop offset={0.55} stopColor={tint ? '#7A5C9A' : '#A8EBCB'} /><stop offset={1} stopColor={tint ? '#FFB28A' : '#EAF7B6'} /></linearGradient>
      <linearGradient id="cwPeak" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#9BEFD0" /><stop offset={0.5} stopColor="#2BB5A2" /><stop offset={1} stopColor="#0E4F6A" /></linearGradient>
    </defs>
    <rect x={-400} y={-400} width={2800} height={1900} fill="url(#cwSky)" />
    <circle cx={980} cy={sunY} r={190} fill="#FFD54F" />
    <circle cx={980} cy={sunY} r={260} fill="#FFE98A" opacity={0.25} />
    <Ridge seed={3} y={640} amp={180} fill="#7FD3C0" dx={-u * 8} />
    {peak && (
      <g>
        <path d="M560 1080 L960 300 L1400 1080Z" fill="url(#cwPeak)" />
        <path d="M960 300 L1010 420 L985 410 L1040 520 L1000 505 L1080 640 L960 470 L900 560 L930 430 L890 450Z" fill="#E9FFB8" opacity={0.85} />
      </g>
    )}
    <Ridge seed={7} y={800} amp={200} fill="#1F8C8A" dx={-u * 16} hi="#9BEFD0" />
    <Ridge seed={11} y={930} amp={180} fill="#0F5B72" dx={-u * 26} hi="#5ED8C6" />
    <Ridge seed={19} y={1040} amp={150} fill="#0A2E4A" dx={-u * 38} />
    {range(9).map((i) => <Pine key={i} x={((i * 260 - u * 38) % 2340 + 2340) % 2340 - 200} y={1010 - hash(i) * 80} s={0.7 + hash(i + 3) * 0.6} c="#061A2E" />)}
  </g>
);

// ---------------------------------------------------------------- title / finale / CTA
export const title: R = (u) => {
  const a = p(u, 0.15, 0.8);
  const b = p(u, 0.5, 1.2);
  return (
    <g>
      <CoverWorld u={u} sunY={320 - u * 6} />
      <rect x={-400} y={-400} width={1300} height={1900} fill={C.night} opacity={0.82 * a} />
      <g opacity={a} transform={`translate(${(1 - a) * -40} 0)`}>
        <T x={140} y={430} s={30} w={600} c="#55CDCB" ls={8}>A DOCUMENTARY</T>
        <T x={140} y={540} s={96} f="serif" c="#F2FFF9">The Architecture</T>
        <T x={140} y={640} s={96} f="serif" c="#F2FFF9">of Success</T>
      </g>
      <rect x={144} y={680} width={300 * b} height={5} fill={G} />
      <T x={140} y={750} s={34} c="#ADEAB1" o={b}>How your daily habits shape your destiny</T>
    </g>
  );
};
export const finale: R = (u) => {
  const a = p(u, 0.2, 1.0);
  const b = p(u, 1.0, 1.8);
  return (
    <g>
      <CoverWorld u={u} sunY={420 - u * 18} />
      <rect x={-400} y={620} width={2800} height={900} fill={C.night} opacity={0.55 * a} />
      <T x={960} y={820} s={72} f="serif" c="#F2FFF9" a="middle" o={a}>Built one day at a time.</T>
      <rect x={960 - 180 * b} y={860} width={360 * b} height={5} fill={G} />
    </g>
  );
};
export const cta: R = (u) => {
  const a = p(u, 0.2, 0.8);
  return (
    <g>
      <Bg />
      <Glow x={1400} y={500} r={700} o={0.6} />
      <g transform="translate(1180 170)">
        <rect width={560} height={740} rx={18} fill={C.char2} stroke={C.gold1} strokeWidth={2} strokeOpacity={0.5} />
        <svg x={20} y={20} width={520} height={460} viewBox="560 160 820 760" preserveAspectRatio="xMidYMid slice"><CoverWorld u={0} sunY={340} /></svg>
        <T x={40} y={560} s={40} f="serif" c={C.butter}>Daily Habits &amp; Routines</T>
        <T x={40} y={608} s={26} c={C.grey}>Build Success One Day at a Time</T>
        <rect x={40} y={640} width={140} height={4} fill={G} />
      </g>
      <g opacity={a} transform={`translate(${(1 - a) * -40} 0)`}>
        <T x={160} y={420} s={60} f="serif" c={C.butter}>Build routines that support</T>
        <T x={160} y={500} s={60} f="serif" c={C.butter}>the person you’re becoming</T>
        <rect x={164} y={560} width={260} height={4} fill={G} />
        <g transform="translate(160 620)">
          <rect width={460} height={84} rx={42} fill={C.olive} stroke={C.gold2} strokeWidth={2} />
          <T x={230} y={54} s={28} w={600} c={C.butter} a="middle" ls={3}>LINK IN THE DESCRIPTION</T>
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- architecture: the blueprint becomes a building of days
export const archi: R = (u, d, q) => {
  const m = q.m || 'build';
  const k = p(u, 0.05, d * 0.9, lin);
  const rows = 9;
  const cols = 8;
  const n = m === 'blue' ? 0 : m === 'done' ? rows * cols : Math.floor(k * rows * cols);
  const icons = ['book', 'heart', 'pen', 'calendar', 'leaf', 'clock', 'target', 'cup'];
  return (
    <g>
      <Bg />
      {range(24).map((i) => <line key={i} x1={i * 90} y1={0} x2={i * 90} y2={1080} stroke={C.gold1} strokeWidth={1} opacity={0.12} />)}
      {range(13).map((i) => <line key={i} x1={0} y1={i * 90} x2={1920} y2={i * 90} stroke={C.gold1} strokeWidth={1} opacity={0.12} />)}
      <path d="M560 980 L560 260 L960 120 L1360 260 L1360 980Z" stroke={C.gold2} strokeWidth={3} fill="none" strokeDasharray="14 10" opacity={0.7} />
      {range(rows * cols).map((i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        if (i >= n) return null;
        const drop = i === n - 1 && m === 'build' ? snap(clamp(((k * rows * cols) % 1) * 3)) : 1;
        return (
          <g key={i} transform={`translate(${580 + c * 97} ${900 - r * 78 - (1 - drop) * 120})`} opacity={drop}>
            <rect width={92} height={72} rx={6} fill={(r + c) % 3 === 0 ? C.olive : C.card} stroke={C.gold1} strokeWidth={1.5} strokeOpacity={0.6} />
            <g transform="translate(46 36) scale(0.38)"><Icon n={icons[(i * 5) % 8]} c={C.gold3} sw={6} /></g>
          </g>
        );
      })}
      <T x={160} y={180} s={30} w={600} c={C.gold2} ls={6}>{m === 'blue' ? 'THE PLAN' : 'ONE ORDINARY DAY AT A TIME'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- extraordinary moments vs ordinary repeated behaviours
export const moments: R = (u, d, q) => {
  const v = q.v || 'bolt';
  const k = p(u, 0.1, d * 0.6, out);
  return (
    <g>
      <Bg />
      <Glow x={960} y={480} r={600} o={0.7} />
      {v === 'bolt' && (
        <g transform={`translate(960 520) scale(${0.6 + 0.4 * k})`} opacity={0.4 + 0.6 * k}>
          <path d="M40 -260 L-120 40 L-10 40 L-60 280 L130 -40 L20 -40 L80 -260Z" fill={C.sun} />
        </g>
      )}
      {v === 'door' && (
        <g>
          <rect x={800} y={200} width={320} height={640} fill={C.sun} opacity={0.85} />
          <rect x={780} y={180} width={360} height={680} fill="none" stroke={C.gold2} strokeWidth={14} />
          <Front x={960} y={900} s={1.8} rim={C.sun} arms={12} />
        </g>
      )}
      {v === 'split' && (
        <g>
          <path d={`M960 ${300 - k * 40} L960 820`} stroke={C.gold2} strokeWidth={6} />
          {[-1, 1].map((s) => <path key={s} d={`M960 560 Q${960 + s * 300} 520 ${960 + s * 560} ${300 + k * 40}`} stroke={s < 0 ? C.grey : C.sun} strokeWidth={8} fill="none" />)}
          <circle cx={960} cy={560} r={28} fill={C.sun} />
        </g>
      )}
      <T x={960} y={980} s={30} w={600} c={C.grey} a="middle" ls={6}>{q.t || 'THE BIG MOMENT'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- a person's day in silhouette: morning light, attention, follow-through
export const scene: R = (u, d, q) => {
  const v = q.v;
  if (v === 'morning')
    return (
      <g>
        <Fill id="dDawn" />
        <rect x={1100} y={160} width={520} height={600} fill="#F6F1A0" opacity={0.85} />
        <rect x={1100} y={160} width={520} height={600} fill="none" stroke={C.char} strokeWidth={22} />
        <line x1={1360} y1={160} x2={1360} y2={760} stroke={C.char} strokeWidth={14} />
        <path d="M1100 760 L1620 760 L1900 1080 L700 1080Z" fill="#F6F1A0" opacity={0.18} />
        <rect x={-400} y={880} width={2800} height={300} fill={C.char} />
        <Person x={lerp(600, 760, p(u, 0, d))} y={760} s={1.6} pose={walk(u * 5, 0.6)} rim="#F6F1A0" />
      </g>
    );
  if (v === 'focus')
    return (
      <g>
        <Bg />
        <path d="M760 -100 L1160 -100 L1500 1080 L420 1080Z" fill={C.gold3} opacity={0.08} />
        <rect x={500} y={700} width={920} height={24} rx={6} fill={C.card} />
        <rect x={760} y={520} width={300} height={180} rx={10} fill={C.char3} stroke={C.gold1} strokeWidth={3} />
        {range(5).map((i) => <rect key={i} x={790} y={550 + i * 28} width={(200 + hash(i) * 40) * clamp(u * 1.5 - i * 0.2)} height={10} rx={5} fill={C.gold2} opacity={0.8} />)}
        <Person x={1250} y={760} s={1.3} f={-1} pose={{...POSE.sit, a1: 75, e1: 30 + Math.sin(u * 14) * 5, hd: 6}} rim={C.gold2} />
      </g>
    );
  if (v === 'unseen')
    return (
      <g>
        <Fill id="dNight" />
        {range(60).map((i) => <circle key={i} cx={hash(i) * 1920} cy={hash(i + 9) * 600} r={1.5 + hash(i + 2) * 2} fill={C.snow} opacity={0.4} />)}
        <rect x={-400} y={820} width={2800} height={400} fill={C.char} />
        <rect x={300} y={500} width={300} height={320} fill={C.char2} />
        <rect x={360} y={560} width={80} height={80} fill={C.sun} opacity={0.7} />
        <Person x={1100 + u * 60} y={700} s={1.4} pose={run(u * 11)} rim={C.gold2} />
        <T x={960} y={980} s={28} w={600} c={C.grey} a="middle" ls={6}>5:40 AM · NOBODY WATCHING</T>
      </g>
    );
  if (v === 'promise')
    return (
      <g>
        <Bg />
        <Card x={600} y={300} w={720} h={360} />
        <T x={660} y={400} s={42} f="serif" c={C.butter}>Today I will…</T>
        {range(3).map((i) => {
          const kk = clamp(u * 2.5 - i * 0.5);
          return (
            <g key={i}>
              <rect x={660} y={440 + i * 66} width={40} height={40} rx={8} fill="none" stroke={C.gold2} strokeWidth={3} />
              <path d={`M668 ${460 + i * 66} L680 ${472 + i * 66} L696 ${448 + i * 66}`} stroke={C.gold2} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - kk} />
              <rect x={720} y={452 + i * 66} width={360 - i * 50} height={14} rx={7} fill={C.dim} />
            </g>
          );
        })}
      </g>
    );
  return <Bg />;
};

// ---------------------------------------------------------------- small actions shown in isolation
export const small: R = (u, d, q) => {
  const v = q.v;
  const k = p(u, 0.1, d * 0.8, inOut);
  return (
    <g>
      <Bg />
      <Glow x={700} y={520} r={500} o={0.6} />
      {v === 'read' && (
        <g transform="translate(700 560)">
          <path d="M0 160 L-280 120 L-280 -140 L0 -100Z" fill={C.snow} />
          <path d="M0 160 L280 120 L280 -140 L0 -100Z" fill="#F3FFF9" />
          {range(6).map((i) => <rect key={i} x={-250} y={-90 + i * 34} width={200} height={8} rx={4} fill={C.dim} transform={`skewY(${-8})`} />)}
        </g>
      )}
      {v === 'workout' && (
        <g>
          <rect x={300} y={780} width={800} height={14} rx={7} fill={C.line} />
          <Person x={700} y={700} s={1.5} pose={{sp: 70, t1: 80, k1: 10, t2: 80, k2: 10, a1: 90 + Math.sin(u * 6) * 20, e1: 0, a2: 90 + Math.sin(u * 6) * 20, e2: 0, hd: 70}} rim={C.gold2} />
        </g>
      )}
      {v === 'afternoon' && (
        <g>
          <rect x={360} y={300} width={680} height={460} rx={16} fill={C.card} stroke={C.gold1} strokeWidth={2} />
          {range(4).map((i) => <rect key={i} x={400} y={350 + i * 90} width={600} height={60} rx={8} fill={i < Math.floor(k * 5) ? C.olive : C.char3} />)}
        </g>
      )}
      <g transform="translate(1320 380)">
        <T x={0} y={0} s={28} w={600} c={C.gold2} ls={6}>{q.l}</T>
        <T x={0} y={90} s={70} f="serif" c={C.butter}>{q.t}</T>
        <T x={0} y={150} s={30} c={C.grey}>{q.s}</T>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- the habit loop
const LOOP = [['CUE', 'eye'], ['CRAVING', 'heart'], ['RESPONSE', 'bolt'], ['REWARD', 'target']];
export const loop: R = (u, d, q) => {
  const hl = q.hl ?? -1;
  const spin = q.spin ? u * 1.2 : 0;
  const R0 = 300;
  const cur = hl >= 0 ? hl : Math.floor(spin * 4) % 4;
  return (
    <g>
      <Bg />
      <Glow x={960} y={540} r={520} o={0.7} />
      <circle cx={960} cy={540} r={R0} fill="none" stroke={C.line} strokeWidth={10} />
      <circle cx={960} cy={540} r={R0} fill="none" stroke={G} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - (hl >= 0 ? (hl + p(u, 0, 0.6)) / 4 : (spin % 1))} transform="rotate(-90 960 540)" />
      {LOOP.map(([l, ic], i) => {
        const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
        const x = 960 + Math.cos(a) * R0;
        const y = 540 + Math.sin(a) * R0;
        const on = i === cur || (hl < 0 && !q.spin);
        const sc = on ? 1 + 0.12 * Math.exp(-u * 4) : 1;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <circle r={80} fill={on ? C.olive : C.card} stroke={on ? C.gold2 : C.line} strokeWidth={4} />
            <g transform="scale(0.8)"><Icon n={ic} c={on ? C.gold3 : C.dim} sw={5} /></g>
            <T x={0} y={i === 0 ? -110 : i === 2 ? 140 : 0} s={30} w={700} c={on ? C.butter : C.grey} a="middle" ls={4}>{i === 1 || i === 3 ? '' : l}</T>
            {(i === 1 || i === 3) && <T x={i === 1 ? 110 : -110} y={10} s={30} w={700} c={on ? C.butter : C.grey} a={i === 1 ? 'start' : 'end'} ls={4}>{l}</T>}
          </g>
        );
      })}
      {q.s && <T x={960} y={555} s={30} c={C.grey} a="middle">{q.s}</T>}
    </g>
  );
};

// ---------------------------------------------------------------- the phone that triggers the morning
export const phoneCue: R = (u, d, q) => {
  const lit = q.v === 'tired' ? 1 : p(u, 0.15, 0.3);
  const reach = p(u, 0.35, 0.8, inOut);
  return (
    <g>
      {q.v === 'tired' ? <Fill id="dNight" /> : <Fill id="dDawn" />}
      <rect x={-400} y={760} width={2800} height={400} fill={C.char} />
      <rect x={300} y={620} width={520} height={140} rx={20} fill={C.card} />
      {q.v !== 'tired' && <rect x={200} y={560} width={720} height={80} rx={40} fill={C.snow} opacity={0.85} />}
      <g transform="translate(1180 620)">
        <rect x={-60} y={-110} width={120} height={220} rx={18} fill={C.sil} />
        <rect x={-52} y={-100} width={104} height={200} rx={12} fill={lit > 0.5 ? '#BFF5EF' : '#1E2A44'} />
        {range(3).map((i) => <rect key={i} x={-44} y={-86 + i * 50} width={88} height={40} rx={8} fill="#FFFFFF" opacity={lit * clamp(u * 4 - i * 0.5)} />)}
        <circle r={180} fill={C.gold2} opacity={0.12 * lit} />
      </g>
      {q.v === 'tired' ? (
        <Person x={820} y={700} s={1.5} pose={{...POSE.sit, a1: 40 + reach * 50, e1: 40 - reach * 30, hd: 20}} rim={C.gold2} />
      ) : (
        <Person x={620} y={600} s={1.5} rot={-80 + reach * 40} pose={{...POSE.stand, a1: 60 + reach * 40, e1: 10}} rim={C.sun} />
      )}
      {q.t && <T x={960} y={980} s={30} w={600} c={C.grey} a="middle" ls={6}>{q.t}</T>}
    </g>
  );
};

// ---------------------------------------------------------------- association: the same situation, the same response (neural path deepening)
export const groove: R = (u, d) => {
  const k = p(u, 0, d * 0.9, lin);
  const reps = Math.floor(k * 8);
  return (
    <g>
      <Bg />
      <circle cx={420} cy={540} r={90} fill={C.card} stroke={C.gold1} strokeWidth={4} />
      <g transform="translate(420 540) scale(0.9)"><Icon n="eye" c={C.gold3} sw={5} /></g>
      <T x={420} y={690} s={26} w={700} c={C.grey} a="middle" ls={5}>SITUATION</T>
      <circle cx={1500} cy={540} r={90} fill={C.card} stroke={C.gold1} strokeWidth={4} />
      <g transform="translate(1500 540) scale(0.9)"><Icon n="bolt" c={C.gold3} sw={5} /></g>
      <T x={1500} y={690} s={26} w={700} c={C.grey} a="middle" ls={5}>RESPONSE</T>
      {range(reps + 1).map((i) => <path key={i} d={`M510 540 C 800 ${540 - 120 + i * 4} 1120 ${540 + 120 - i * 4} 1410 540`} stroke={C.gold2} strokeWidth={2 + i * 2.2} fill="none" opacity={0.15 + i * 0.1} />)}
      <circle cx={lerp(510, 1410, (k * 8) % 1)} cy={540} r={14} fill={C.gold3} />
      <T x={960} y={880} s={34} f="serif" c={C.butter} a="middle">{`Repetition ${reps + 1}`}</T>
    </g>
  );
};

// ---------------------------------------------------------------- motivation wave vs a system
export const wave: R = (u, d, q) => {
  const m = q.m || 'both';
  const k = p(u, 0.05, d * 0.9, lin);
  const N = 120;
  const X = (i: number) => 160 + (i / N) * 1600;
  const mot = (x: number) => 540 + Math.sin(x * 9) * 150 + Math.sin(x * 23 + 1) * 60;
  const n = Math.max(2, Math.floor(k * N));
  const pm = range(n).map((i) => `${X(i)} ${mot(i / N)}`).join(' L');
  const steps = range(n).map((i) => `${X(i)} ${720 - Math.floor((i / N) * 10) * 30}`).join(' L');
  return (
    <g>
      <Bg />
      <line x1={160} y1={860} x2={1760} y2={860} stroke={C.line} strokeWidth={3} />
      {m !== 'system' && <path d={'M' + pm} stroke={C.red} strokeWidth={6} fill="none" opacity={m === 'both' ? 0.8 : 1} />}
      {m !== 'wave' && <path d={'M' + steps} stroke={G} strokeWidth={9} fill="none" />}
      {m !== 'system' && <Label x={170} y={300} text="MOTIVATION" c={C.red} s={24} />}
      {m !== 'wave' && <Label x={1500} y={430} text="A SYSTEM" c={C.gold2} s={24} />}
      <T x={160} y={940} s={24} w={600} c={C.dim} ls={4}>{q.x || 'MON  →  SUN'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- the conditions that fluctuate
export const fluctuate: R = (u) => {
  const items = [['bolt', 'ENERGY'], ['case', 'RESPONSIBILITIES'], ['heart', 'MOOD'], ['warning', 'THE UNEXPECTED']];
  return (
    <g>
      <Bg />
      {items.map(([ic, l], i) => {
        const v = 0.5 + 0.4 * Math.sin(u * (2 + i * 0.7) + i * 1.7);
        return (
          <g key={i} transform={`translate(${300 + i * 400} 0)`}>
            <rect x={-40} y={300} width={80} height={460} rx={40} fill={C.char3} />
            <rect x={-40} y={300 + 460 * (1 - v)} width={80} height={460 * v} rx={40} fill={i === 3 ? C.red : G} />
            <g transform="translate(0 220) scale(0.7)"><Icon n={ic} c={C.gold3} sw={5} /></g>
            <T x={0} y={830} s={24} w={700} c={C.grey} a="middle" ls={4}>{l}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- reducing the decisions between intention and action
export const decisions: R = (u, d) => {
  const k = p(u, 0.1, d * 0.8, inOut);
  const n = 7;
  return (
    <g>
      <Bg />
      <circle cx={260} cy={540} r={70} fill={C.card} stroke={C.gold1} strokeWidth={4} />
      <T x={260} y={660} s={24} w={700} c={C.grey} a="middle" ls={4}>INTEND</T>
      <circle cx={1660} cy={540} r={70} fill={C.olive} stroke={C.gold2} strokeWidth={4} />
      <T x={1660} y={660} s={24} w={700} c={C.butter} a="middle" ls={4}>BEGIN</T>
      <line x1={330} y1={540} x2={1590} y2={540} stroke={C.line} strokeWidth={4} />
      {range(n).map((i) => {
        const gone = clamp(k * (n + 1) - i);
        return (
          <g key={i} transform={`translate(${440 + i * 170} ${540 - gone * 400})`} opacity={1 - gone}>
            <path d="M0 -60 L50 0 L0 60 L-50 0Z" fill={C.char3} stroke={C.red} strokeWidth={3} />
            <T x={0} y={14} s={40} w={700} c={C.red} a="middle">?</T>
          </g>
        );
      })}
      <circle cx={lerp(330, 1590, clamp(k * 1.4 - 0.3))} cy={540} r={18} fill={C.gold3} />
    </g>
  );
};

// ---------------------------------------------------------------- skill practice: sessions build capability
export const practice: R = (u, d, q) => {
  const k = p(u, 0.05, d * 0.9, lin);
  const n = 20;
  return (
    <g>
      <Bg />
      <T x={160} y={180} s={44} f="serif" c={C.butter}>{q.h || 'Practice sessions'}</T>
      {range(n).map((i) => {
        const on = k * n > i;
        const h = 40 + Math.pow(i / n, 1.5) * 520 + (hash(i) - 0.5) * 30;
        return <rect key={i} x={180 + i * 78} y={860 - h * (on ? 1 : 0.0)} width={56} height={h * (on ? 1 : 0)} rx={6} fill={i === Math.floor(k * n) ? C.gold3 : G} opacity={on ? 1 : 0} />;
      })}
      <line x1={160} y1={862} x2={1760} y2={862} stroke={C.line} strokeWidth={3} />
      <Label x={180} y={920} text="SESSION 1" s={20} />
      <Label x={1740} y={920} text={`SESSION ${n}`} a="end" s={20} />
    </g>
  );
};

// ---------------------------------------------------------------- the year of dots: important behaviours, frequently enough
export const dots: R = (u, d, q) => {
  const k = p(u, 0.05, d * 0.9, lin);
  const N = 364;
  const miss = q.miss ? new Set([37, 38, 120, 201, 202, 290]) : new Set<number>();
  const n = Math.floor(k * N);
  return (
    <g>
      <Bg />
      {range(N).map((i) => {
        const c = i % 28;
        const r = Math.floor(i / 28);
        const on = i < n;
        const ms = miss.has(i);
        return <circle key={i} cx={330 + c * 46} cy={250 + r * 46} r={15} fill={!on ? C.char3 : ms ? 'none' : i === n - 1 ? C.gold3 : C.gold1} stroke={ms && on ? C.red : 'none'} strokeWidth={3} opacity={on ? 1 : 0.6} />;
      })}
      <T x={330} y={180} s={30} w={600} c={C.gold2} ls={6}>{q.t || 'ONE DOT = ONE DAY'}</T>
      <T x={1590} y={180} s={30} w={700} c={C.butter} a="end">{`DAY ${Math.max(1, n)}`}</T>
    </g>
  );
};

// ---------------------------------------------------------------- the virtuous chain: action → repetition → improvement → capability
export const chain: R = (u) => {
  const items = [['bolt', 'SMALL ACTION'], ['gear', 'REPETITION'], ['chart', 'IMPROVEMENT'], ['target', 'CAPABILITY']];
  return (
    <g>
      <Bg />
      {items.map(([ic, l], i) => {
        const k = snap(clamp(u * 2.4 - i * 0.55));
        return (
          <g key={i}>
            {i > 0 && <line x1={260 + (i - 1) * 470 + 110} y1={520} x2={260 + (i - 1) * 470 + 110 + 250 * clamp(u * 2.4 - i * 0.55 + 0.4)} y2={520} stroke={G} strokeWidth={6} />}
            <g transform={`translate(${260 + i * 470} 520) scale(${k})`}>
              <circle r={100} fill={i === 3 ? C.olive : C.card} stroke={C.gold2} strokeWidth={4} />
              <g transform="scale(0.9)"><Icon n={ic} c={C.gold3} sw={5} /></g>
            </g>
            <T x={260 + i * 470} y={700} s={26} w={700} c={C.butter} a="middle" ls={4} o={k}>{l}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- a missed day vs abandonment
export const streak: R = (u, d, q) => {
  const m = q.m || 'return';
  const k = p(u, 0.05, d * 0.9, lin);
  const N = 21;
  const n = Math.floor(k * N);
  return (
    <g>
      <Bg />
      {range(N).map((i) => {
        const missed = i === 9 || (m === 'abandon' && i > 9);
        const on = i < n;
        return (
          <g key={i} transform={`translate(${220 + (i % 7) * 220} ${260 + Math.floor(i / 7) * 220})`}>
            <rect width={180} height={180} rx={16} fill={C.char3} stroke={C.line} strokeWidth={2} />
            {on && !missed && <path d="M50 92 L82 124 L134 62" stroke={C.gold2} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            {on && missed && <path d="M60 60 L120 120 M120 60 L60 120" stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={m === 'abandon' && i > 9 ? 0.4 : 1} />}
          </g>
        );
      })}
      <T x={220} y={200} s={30} w={600} c={m === 'abandon' ? C.red : C.gold2} ls={6}>{m === 'abandon' ? 'ONE MISS BECOMES A REASON TO QUIT' : 'MISS ONE · RETURN THE NEXT DAY'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- workspace: cluttered vs prepared
export const workspace: R = (u, d, q) => {
  const prep = q.m === 'prepared';
  const k = p(u, 0.05, 0.6, out);
  return (
    <g>
      {prep ? <Fill id="dDawn" /> : <Bg />}
      {prep && <rect x={1200} y={120} width={500} height={560} fill="#F6F1A0" opacity={0.25} />}
      <rect x={-400} y={780} width={2800} height={400} fill={prep ? C.olive3 ?? C.char : C.char} />
      <rect x={360} y={660} width={1200} height={28} rx={6} fill={prep ? '#C9A27A' : '#5A4A3A'} />
      <path d="M420 688 L380 1000 M1500 688 L1540 1000" stroke={prep ? '#A8825A' : '#3A2E24'} strokeWidth={14} />
      <rect x={760} y={460} width={380} height={200} rx={10} fill={C.char3} stroke={prep ? C.gold2 : C.line} strokeWidth={4} />
      {prep ? (
        <g>
          <rect x={790} y={490} width={320} height={30} rx={8} fill={C.olive} />
          <T x={810} y={514} s={20} w={700} c={C.butter}>NEXT: CHAPTER 3 DRAFT</T>
          <rect x={460} y={600} width={160} height={60} rx={4} fill={C.gold1} />
          <rect x={1260} y={560} width={60} height={100} rx={12} fill={C.gold3} opacity={0.6} />
          <g transform="translate(1440 560)"><path d="M0 100 L0 20 M0 40 Q-40 0 -60 20 M0 30 Q40 -10 60 10" stroke="#3FA06C" strokeWidth={10} fill="none" /><rect x={-40} y={90} width={80} height={70} rx={8} fill="#F4F6F5" /></g>
        </g>
      ) : (
        <g>
          {range(14).map((i) => <rect key={i} x={420 + hash(i) * 1000} y={600 + hash(i + 3) * 50} width={100} height={70} rx={4} fill={[C.snow, C.red, C.sun, C.dim][i % 4]} opacity={0.8} transform={`rotate(${(hash(i + 7) - 0.5) * 40} ${470 + hash(i) * 1000} 630)`} />)}
          <g transform="translate(600 620)">
            <rect x={-40} y={-70} width={80} height={140} rx={14} fill={C.sil} />
            <rect x={-34} y={-62} width={68} height={124} rx={10} fill="#BFF5EF" opacity={0.6 + 0.4 * Math.sin(u * 14)} />
            {range(4).map((i) => <circle key={i} cx={40} cy={-70} r={16 + i * 22 * ((u * 2 + i * 0.25) % 1)} fill="none" stroke={C.red} strokeWidth={3} opacity={1 - ((u * 2 + i * 0.25) % 1)} />)}
          </g>
        </g>
      )}
      <Person x={1180} y={800} s={1.5} f={-1} pose={prep ? {...POSE.sit, a1: 75, e1: 30 + Math.sin(u * 14) * 5, hd: 4} : {...POSE.sit, a1: 30, e1: 60, hd: -25 + Math.sin(u * 4) * 20}} rim={prep ? C.sun : C.dim} />
      <T x={160} y={180} s={30} w={600} c={prep ? C.butter : C.red} ls={6} o={k}>{prep ? 'PREPARED' : 'DISORGANISED'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- friction: the path to an action, with obstacles added or removed
export const friction: R = (u, d, q) => {
  const easy = q.m === 'easy';
  const k = p(u, 0.05, d * 0.9, inOut);
  return (
    <g>
      <Bg />
      <rect x={160} y={700} width={1600} height={16} rx={8} fill={C.line} />
      {range(5).map((i) => {
        const gone = easy ? clamp(k * 6 - i) : 0;
        const x = 480 + i * 230;
        return <rect key={i} x={x} y={560 - gone * 300} width={60} height={140} rx={8} fill={C.red} opacity={(1 - gone) * 0.9} />;
      })}
      <circle cx={1700} cy={620} r={60} fill={C.olive} stroke={C.gold2} strokeWidth={4} />
      <g transform="translate(1700 620) scale(0.6)"><Icon n={q.icon || 'book'} c={C.gold3} sw={6} /></g>
      <Person x={easy ? lerp(260, 1600, k) : lerp(260, 420, Math.min(1, k * 2))} y={620} s={1.0} pose={easy ? walk(u * 8) : {...POSE.stand, hd: 10}} rim={C.gold2} />
      <T x={160} y={200} s={44} f="serif" c={C.butter}>{q.t || (easy ? 'Make it easy to begin' : 'Every obstacle is a decision')}</T>
    </g>
  );
};

// ---------------------------------------------------------------- environment design examples
export const envEx: R = (u, d, q) => {
  const v = q.v;
  const k = p(u, 0.1, d * 0.6, out);
  return (
    <g>
      {v === 'clothes' ? <Fill id="dNight" /> : <Bg />}
      <Glow x={700} y={560} r={520} o={0.55} />
      {v === 'book' && (
        <g>
          <rect x={300} y={720} width={800} height={30} rx={6} fill="#C9A27A" />
          <g transform={`translate(700 ${720 - 40 * k})`}><path d="M0 0 L-180 -30 L-180 -120 L0 -90 L180 -120 L180 -30Z" fill={C.gold1} /><path d="M0 -90 L0 0" stroke={C.char} strokeWidth={4} /></g>
          <circle cx={1000} cy={660} r={50} fill={C.snow} opacity={0.8} />
          <rect x={980} y={600} width={40} height={60} fill={C.snow} opacity={0.8} />
        </g>
      )}
      {v === 'clothes' && (
        <g>
          <rect x={900} y={180} width={300} height={360} fill="#0B2A4A" stroke="#13607A" strokeWidth={12} />
          <circle cx={1080} cy={290} r={46} fill="#F6F1A0" />
          <path d="M400 500 L400 860 M400 700 L760 700 L760 860 M760 700 L760 560" stroke="#C9A27A" strokeWidth={20} strokeLinecap="round" fill="none" />
          <g opacity={k} transform={`translate(0 ${(1 - k) * -80})`}>
            <rect x={450} y={650} width={260} height={46} rx={10} fill={C.gold1} />
            <rect x={460} y={612} width={240} height={40} rx={10} fill={C.snow} />
          </g>
          <path d="M440 860 Q440 820 500 820 L560 830 Q580 860 560 860Z M600 860 Q600 820 660 820 L720 830 Q740 860 720 860Z" fill={C.red} />
        </g>
      )}
      {v === 'distance' && (
        <g>
          <rect x={200} y={700} width={600} height={24} rx={6} fill="#C9A27A" />
          <Person x={620} y={760} s={1.4} f={-1} pose={{...POSE.sit, a1: 75, e1: 30, hd: 4}} rim={C.gold2} />
          <rect x={1100} y={300} width={500} height={560} rx={10} fill="none" stroke={C.line} strokeWidth={6} />
          <rect x={1300} y={640} width={60} height={110} rx={12} fill={C.sil} />
          <line x1={820} y1={700} x2={lerp(820, 1280, k)} y2={700} stroke={C.gold2} strokeWidth={4} strokeDasharray="16 12" />
          <T x={1050} y={680} s={26} w={700} c={C.gold2} a="middle" o={k}>ANOTHER ROOM</T>
        </g>
      )}
      <g transform="translate(1320 400)">
        <T x={0} y={0} s={26} w={600} c={C.gold2} ls={6}>{q.l}</T>
        <T x={0} y={80} s={56} f="serif" c={C.butter}>{q.t}</T>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- notifications switched off
export const notifOff: R = (u) => {
  const apps = ['MESSAGES', 'SOCIAL', 'NEWS', 'SHOPPING', 'EMAIL', 'GAMES'];
  return (
    <g>
      <Bg />
      <rect x={720} y={120} width={480} height={860} rx={60} fill={C.sil} />
      <rect x={744} y={160} width={432} height={780} rx={40} fill={C.char2} />
      <T x={780} y={230} s={30} w={700} c={C.butter}>Notifications</T>
      {apps.map((a, i) => {
        const off = snap(clamp((u - 0.15 - i * 0.12) * 6));
        return (
          <g key={i} transform={`translate(780 ${290 + i * 100})`}>
            <T x={0} y={36} s={24} w={600} c={C.grey}>{a}</T>
            <rect x={240} y={8} width={110} height={50} rx={25} fill={off > 0.5 ? C.char3 : C.gold1} />
            <circle cx={lerp(325, 265, off)} cy={33} r={20} fill={C.snow} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- does your environment support or compete?
export const supportCompete: R = (u, d) => {
  const k = p(u, 0.1, d * 0.8, inOut);
  return (
    <g>
      <Bg />
      <circle cx={960} cy={540} r={70} fill={C.olive} stroke={C.gold2} strokeWidth={4} />
      <g transform="translate(960 540) scale(0.6)"><Icon n="target" c={C.gold3} sw={6} /></g>
      {range(10).map((i) => {
        const a = (i / 10) * Math.PI * 2;
        const sup = i % 2 === 0;
        const r = sup ? lerp(420, 160, k) : lerp(160, 460, k);
        return (
          <g key={i} transform={`translate(${960 + Math.cos(a) * r} ${540 + Math.sin(a) * r})`}>
            <circle r={34} fill={sup ? C.gold1 : C.red} opacity={0.9} />
          </g>
        );
      })}
      <Label x={160} y={980} text="● SUPPORTS YOUR PRIORITIES" c={C.gold2} s={24} />
      <Label x={1760} y={980} text="● COMPETES AGAINST THEM" c={C.red} s={24} a="end" />
    </g>
  );
};

// ---------------------------------------------------------------- routines as a sequence (morning / evening / the overloaded plan)
export const routine: R = (u, d, q) => {
  const kind = q.kind || 'morning';
  const SETS: Record<string, [string, string][]> = {
    morning: [['clock', 'OUT OF BED'], ['cup', 'DRINK WATER'], ['shield', 'PREPARE'], ['target', 'TOP TASK']],
    evening: [['eye', 'REVIEW THE DAY'], ['pen', "TOMORROW'S PRIORITIES"], ['phone', 'FEWER DISTRACTIONS'], ['clock', 'SLEEP']],
    overload: [['clock', '4:30 AM'], ['heart', 'EXERCISE 1H'], ['book', 'READ 50 PAGES'], ['leaf', 'MEDITATE'], ['pen', 'JOURNAL'], ['laptop', '3H WORK']],
  };
  const items = SETS[kind];
  const n = items.length;
  const gap = 1600 / n;
  return (
    <g>
      {kind === 'evening' ? <Fill id="dNight" /> : kind === 'morning' ? <Fill id="dDawn" /> : <Bg />}
      <rect x={-400} y={-400} width={2800} height={1900} fill={C.char} opacity={kind === 'overload' ? 0 : 0.55} />
      <line x1={160 + gap / 2} y1={520} x2={160 + gap * (n - 0.5)} y2={520} stroke={C.line} strokeWidth={6} />
      {items.map(([ic, l], i) => {
        const k = snap(clamp(u * (n / (d * 0.7)) - i));
        const x = 160 + gap * (i + 0.5);
        const shake = kind === 'overload' ? Math.sin(u * 20 + i) * 4 * clamp(u - 1) : 0;
        return (
          <g key={i} transform={`translate(${x + shake} 520)`}>
            <circle r={kind === 'overload' ? 70 : 84} fill={k > 0.5 ? (kind === 'overload' ? C.card : C.olive) : C.char3} stroke={kind === 'overload' ? C.red : C.gold2} strokeWidth={4} />
            <g transform="scale(0.75)"><Icon n={ic} c={k > 0.5 ? C.gold3 : C.dim} sw={5} /></g>
            <T x={0} y={150} s={24} w={700} c={C.butter} a="middle" ls={3} o={k}>{l}</T>
          </g>
        );
      })}
      <T x={160} y={200} s={30} w={600} c={kind === 'overload' ? C.red : C.gold2} ls={6}>{kind === 'morning' ? 'A MORNING ROUTINE' : kind === 'evening' ? 'AN EVENING ROUTINE' : 'BEFORE BREAKFAST'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- effort and recovery: a sustainable rhythm vs burnout
export const rhythm: R = (u, d, q) => {
  const k = p(u, 0.05, d * 0.9, lin);
  const N = 100;
  const n = Math.max(2, Math.floor(k * N));
  const burn = q.m === 'burn';
  const f = (x: number) => (burn ? 700 - Math.min(1, x * 1.6) * 420 + (x > 0.62 ? (x - 0.62) * 1400 : 0) : 700 - x * 300 - Math.sin(x * 28) * 50);
  const pts = range(n).map((i) => `${160 + (i / N) * 1600} ${Math.min(900, f(i / N))}`).join(' L');
  return (
    <g>
      <Bg />
      <line x1={160} y1={900} x2={1760} y2={900} stroke={C.line} strokeWidth={3} />
      <path d={'M' + pts} stroke={burn ? C.red : G} strokeWidth={8} fill="none" />
      <T x={160} y={200} s={44} f="serif" c={C.butter}>{burn ? 'Depending on exhaustion' : 'Effort, then recovery'}</T>
      {!burn && <Label x={1760} y={980} text="CHALLENGE · REST · CHALLENGE" a="end" c={C.gold2} s={22} />}
    </g>
  );
};

// ---------------------------------------------------------------- resistance: the forces that interrupt routines
export const resistance: R = (u) => {
  const items = [['clock', 'TIRED'], ['calendar', 'SCHEDULE CHANGES'], ['people', 'NEW RESPONSIBILITY'], ['heart', "DON'T FEEL LIKE IT"]];
  return (
    <g>
      <Bg />
      <Person x={960 - Math.sin(u * 2) * 10} y={720} s={1.8} pose={{...walk(u * 3, 0.5), sp: 20}} rim={C.gold2} />
      {items.map(([ic, l], i) => {
        const k = out(clamp(u * 1.8 - i * 0.35));
        const x = 1700 - k * 500;
        return (
          <g key={i} transform={`translate(${x} ${260 + i * 160})`} opacity={k}>
            <rect x={-170} y={-50} width={340} height={100} rx={50} fill={C.card} stroke={C.red} strokeWidth={3} />
            <g transform="translate(-120 0) scale(0.45)"><Icon n={ic} c={C.red} sw={7} /></g>
            <T x={-80} y={10} s={22} w={700} c={C.butter}>{l}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- judgement: avoidance vs genuine rest
export const judge: R = (u, d) => {
  const k = p(u, 0.1, d * 0.6, out);
  return (
    <g>
      <Bg />
      <rect x={958} y={160} width={4} height={760} fill={C.line} />
      <g opacity={k}>
        <circle cx={520} cy={460} r={120} fill={C.char3} stroke={C.red} strokeWidth={4} />
        <g transform="translate(520 460) scale(1.1)"><Icon n="warning" c={C.red} sw={5} /></g>
        <T x={520} y={680} s={40} f="serif" c={C.butter} a="middle">Avoiding discomfort</T>
        <T x={520} y={730} s={24} c={C.grey} a="middle">“I just don’t want to”</T>
      </g>
      <g opacity={p(u, 0.3, 0.9)}>
        <circle cx={1400} cy={460} r={120} fill={C.olive} stroke={C.gold2} strokeWidth={4} />
        <g transform="translate(1400 460) scale(1.1)"><Icon n="leaf" c={C.gold3} sw={5} /></g>
        <T x={1400} y={680} s={40} f="serif" c={C.butter} a="middle">Genuine recovery</T>
        <T x={1400} y={730} s={24} c={C.grey} a="middle">rest that lets you continue</T>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- the recovery loop: identify · adjust · continue
export const recover: R = (u) => {
  const steps = [['eye', 'IDENTIFY'], ['gear', 'ADJUST'], ['bolt', 'CONTINUE']];
  return (
    <g>
      <Bg />
      {steps.map(([ic, l], i) => {
        const k = snap(clamp(u * 2.2 - i * 0.55));
        return (
          <g key={i} transform={`translate(${460 + i * 500} 500) scale(${k})`}>
            <rect x={-170} y={-170} width={340} height={340} rx={30} fill={i === 2 ? C.olive : C.card} stroke={C.gold2} strokeWidth={3} />
            <g transform="translate(0 -30) scale(1.1)"><Icon n={ic} c={C.gold3} sw={5} /></g>
            <T x={0} y={110} s={30} w={700} c={C.butter} a="middle" ls={5}>{l}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- months and years: day pages flowing into seasons
export const seasons: R = (u, d) => {
  const k = p(u, 0, d, lin);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const m = Math.floor(k * 23.99);
  return (
    <g>
      <Bg />
      {range(12).map((i) => {
        const on = m % 12 >= i || m >= 12;
        return <rect key={i} x={200 + i * 128} y={420} width={112} height={240} rx={10} fill={on ? (m >= 12 ? C.olive : C.card) : C.char3} stroke={C.gold1} strokeWidth={on ? 2 : 0} strokeOpacity={0.6} />;
      })}
      {range(12).map((i) => <T key={i} x={256 + i * 128} y={700} s={20} w={700} c={C.grey} a="middle" ls={2}>{months[i]}</T>)}
      <T x={960} y={300} s={90} f="serif" c={C.butter} a="middle">{`Year ${m >= 12 ? 2 : 1}`}</T>
    </g>
  );
};

// ---------------------------------------------------------------- four lives, repeated behaviour (skill · reading · exercise · attention)
export const lives: R = (u, d, q) => {
  const v = q.v;
  const k = p(u, 0.05, d * 0.9, lin);
  return (
    <g>
      <Bg />
      <Glow x={640} y={520} r={500} o={0.5} />
      {v === 'skill' && (
        <g>
          <rect x={260} y={600} width={760} height={240} rx={14} fill={C.char3} />
          {range(14).map((i) => <rect key={i} x={280 + i * 52} y={620} width={46} height={200} rx={6} fill={Math.floor(u * 8) % 14 === i ? C.gold3 : C.snow} />)}
          <Person x={640} y={520} s={1.3} pose={{...POSE.sit, a1: 80, e1: 20, hd: 15}} rim={C.gold2} />
        </g>
      )}
      {v === 'read' && (
        <g>
          {range(Math.floor(k * 12) + 1).map((i) => <rect key={i} x={400 + hash(i) * 20} y={820 - i * 40} width={320} height={36} rx={3} fill={[C.gold1, C.slate2, C.red, C.olive2][i % 4]} />)}
          <Person x={860} y={720} s={1.3} f={-1} pose={{...POSE.sit, a1: 70, e1: 60, hd: 25}} rim={C.gold2} />
        </g>
      )}
      {v === 'exercise' && (
        <g>
          <rect x={-400} y={800} width={2800} height={400} fill={C.char3} />
          <Person x={300 + k * 700} y={680} s={1.5} pose={run(u * 13)} rim={C.gold2} />
        </g>
      )}
      {v === 'plan' && (
        <g>
          <rect x={300} y={340} width={700} height={460} rx={14} fill={C.card} stroke={C.gold1} strokeWidth={2} />
          {range(5).map((i) => <rect key={i} x={340} y={380 + i * 80} width={(500 - i * 40) * clamp(k * 3 - i * 0.4)} height={50} rx={8} fill={i === 0 ? C.olive : C.char3} />)}
          <g transform="translate(920 300) scale(0.7)"><Icon n="shield" c={C.gold3} sw={6} /></g>
        </g>
      )}
      <g transform="translate(1180 420)">
        <T x={0} y={0} s={26} w={600} c={C.gold2} ls={6}>{q.l}</T>
        <T x={0} y={80} s={56} f="serif" c={C.butter}>{q.t}</T>
        <T x={0} y={136} s={28} c={C.grey}>{q.s}</T>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- not a guarantee: the factors
export const factors: R = (u) => {
  const items = [['target', 'QUALITY OF ACTIONS'], ['house', 'CIRCUMSTANCES'], ['key', 'RESOURCES'], ['compass', 'MANY OTHER FACTORS']];
  return (
    <g>
      <Bg />
      <T x={960} y={240} s={48} f="serif" c={C.butter} a="middle">Not an automatic guarantee</T>
      {items.map(([ic, l], i) => {
        const k = out(clamp(u * 2 - i * 0.3));
        return (
          <g key={i} transform={`translate(${330 + i * 420} ${560 + (1 - k) * 60})`} opacity={k}>
            <circle r={90} fill={C.card} stroke={C.gold1} strokeWidth={3} />
            <g transform="scale(0.85)"><Icon n={ic} c={C.gold3} sw={5} /></g>
            <T x={0} y={160} s={22} w={700} c={C.grey} a="middle" ls={3}>{l}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- one day as one contribution to a longer line
export const contribution: R = (u, d) => {
  const k = p(u, 0.1, d * 0.85, inOut);
  return (
    <g>
      <Bg />
      {range(60).map((i) => <rect key={i} x={160 + i * 27} y={530} width={22} height={22} rx={4} fill={i === 30 ? C.gold3 : C.char3} opacity={i === 30 ? 1 : 0.4 + 0.6 * k} />)}
      <circle cx={160 + 30 * 27 + 11} cy={541} r={40 + (1 - k) * 200} fill="none" stroke={C.gold2} strokeWidth={4} opacity={1 - k * 0.6} />
      <T x={960} y={400} s={44} f="serif" c={C.butter} a="middle">{k < 0.5 ? 'One day' : 'One contribution to a longer process'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- direction: patterns steer the path
export const direction: R = (u, d) => {
  const k = p(u, 0, d * 0.9, lin);
  const N = 60;
  const a = range(Math.max(2, Math.floor(k * N))).map((i) => `${160 + i * 27} ${540 - i * i * 0.09}`).join(' L');
  const b = range(Math.max(2, Math.floor(k * N))).map((i) => `${160 + i * 27} ${540 + i * i * 0.04}`).join(' L');
  return (
    <g>
      <Bg />
      <path d={'M' + b} stroke={C.dim} strokeWidth={6} fill="none" />
      <path d={'M' + a} stroke={G} strokeWidth={9} fill="none" />
      <circle cx={160} cy={540} r={16} fill={C.butter} />
      <Label x={1760} y={200} text="PATTERNS YOU REPEAT" a="end" c={C.gold2} s={22} />
      <Label x={1760} y={900} text="PATTERNS LEFT TO CHANCE" a="end" c={C.dim} s={22} />
    </g>
  );
};

// ---------------------------------------------------------------- identity: every action is evidence
export const evidence: R = (u, d, q) => {
  const k = p(u, 0, d * 0.9, lin);
  const n = Math.floor(k * 14);
  return (
    <g>
      <Bg />
      <path d="M760 360 L1160 360 L1180 900 Q960 950 740 900Z" fill={C.gold3} opacity={0.08} stroke={C.gold2} strokeWidth={5} />
      <rect x={740} y={320} width={440} height={50} rx={14} fill={C.card} />
      <T x={960} y={1000} s={30} w={700} c={C.butter} a="middle" ls={6}>{q.l || 'EVIDENCE OF WHO I AM'}</T>
      {range(n).map((i) => <circle key={i} cx={810 + (i % 5) * 75 + (Math.floor(i / 5) % 2) * 37} cy={860 - Math.floor(i / 5) * 70} r={32} fill={G} />)}
      {(() => {
        const qq = (k * 14) % 1;
        return <circle cx={960} cy={lerp(120, 860 - Math.floor(n / 5) * 70, qq * qq)} r={32} fill={C.gold3} />;
      })()}
      <T x={300} y={540} s={34} f="serif" c={C.butter} a="middle" o={p(u, 0.2, 0.6)}>{q.a || 'Followed through'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- the staircase (guide image): climbing teal steps
export const stairs: R = (u, d) => {
  const st = u * 2.6;
  return (
    <g>
      <defs><linearGradient id="stS" x1={0} y1={0} x2={1} y2={1}><stop offset={0} stopColor="#5ED8C6" /><stop offset={1} stopColor="#C9F27A" /></linearGradient></defs>
      <rect x={-400} y={-400} width={2800} height={1900} fill="url(#stS)" />
      <circle cx={1500} cy={260} r={140} fill="#FFD54F" />
      <g transform={`translate(${-st * 110} ${st * 80})`}>
        {range(18).map((i) => <rect key={i} x={500 + i * 110} y={900 - i * 80} width={2400} height={80} fill={i % 2 ? '#13907F' : '#18A390'} />)}
        <Person x={560 + st * 110} y={760 - st * 80} s={1.2} pose={walk(u * 9)} fill="#0A2E4A" />
      </g>
      {range(6).map((i) => <path key={i} d={`M${200 + i * 50} 1080 Q${180 + i * 60} ${900 - i * 30} ${260 + i * 40} ${760 - i * 20}`} stroke="#0F6B5A" strokeWidth={14} fill="none" />)}
      <circle cx={d * 0} cy={0} r={0} />
    </g>
  );
};

// ---------------------------------------------------------------- habit tracker (track your consistency)
export const tracker: R = (u) => {
  const habits = ['Read 10 pages', 'Move 20 minutes', 'Plan tomorrow'];
  return (
    <g>
      <Bg />
      <rect x={260} y={220} width={1400} height={640} rx={20} fill={C.card} stroke={C.gold1} strokeWidth={2} strokeOpacity={0.6} />
      {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((dd, i) => <T key={i} x={800 + i * 120} y={300} s={26} w={700} c={C.grey} a="middle">{dd}</T>)}
      {habits.map((h, r) => (
        <g key={r}>
          <T x={320} y={420 + r * 160} s={32} c={C.butter}>{h}</T>
          {range(7).map((c) => {
            const k = clamp(u * 7 - c * 0.6 - r * 0.2);
            const miss = r === 1 && c === 3;
            return (
              <g key={c} transform={`translate(${800 + c * 120} ${408 + r * 160})`}>
                <circle r={36} fill={C.char3} />
                {!miss && <circle r={36 * snap(k)} fill={G} />}
                {miss && k > 0.5 && <circle r={30} fill="none" stroke={C.dim} strokeWidth={3} />}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

export const R4: Record<string, R> = {
  title, finale, cta, archi, moments, scene, small, loop, phoneCue, groove, wave, fluctuate, decisions, practice, dots, chain, streak,
  workspace, friction, envEx, notifOff, supportCompete, routine, rhythm, resistance, judge, recover, seasons, lives, factors,
  contribution, direction, evidence, stairs, tracker,
};
void Card; void Disc; void Front; void Rule; void SERIF; void TH;
