import React from 'react';
import {Bg, C, Fill, Front, G, Glow, Icon, Label, Person, POSE, Rule, T, clamp, hash, inOut, lerp, lin, out, p, range, run, snap, walk} from './kit';
import {R} from './R1';

// a person running after a coin that always stays ahead
export const runner: R = (u) => (
  <g>
    <Fill id="dDusk" />
    <rect x={-400} y={800} width={2800} height={400} fill="#121315" />
    {range(10).map((i) => <rect key={i} x={((i * 260 - u * 700) % 2600 + 2600) % 2600 - 300} y={812} width={120} height={8} fill={C.line} />)}
    <Person x={700} y={660} s={1.6} pose={run(u * 13)} rim={C.gold2} />
    <g transform={`translate(${1100 + Math.sin(u * 3) * 20} ${560 + Math.sin(u * 6) * 14})`}>
      <Glow x={0} y={0} r={140} o={0.9} />
      <circle r={44} fill={G} stroke={C.gold3} strokeWidth={2} />
      <g transform="scale(0.8)"><Icon n="pound" c={C.char} sw={6} /></g>
    </g>
    <T x={960} y={1000} s={26} w={600} c={C.grey} a="middle" ls={6}>CHASING IT FOR A LIFETIME</T>
  </g>
);

// money scripts: belief cards drift in
export const scripts: R = (u, d, q) => {
  const v = q.v;
  const all = ['Money is the root of all evil', 'Rich people are greedy', 'There will never be enough', 'Money will solve everything'];
  const focus = v === 'evil' ? 0 : v === 'greedy' ? 1 : v === 'solve' ? 3 : -1;
  return (
    <g>
      <Bg c={C.char} />
      {v === 'title' && (
        <g>
          <T x={960} y={430} s={34} w={600} c={C.gold2} a="middle" ls={10} o={p(u, 0, 0.4)}>BRAD KLONTZ · FINANCIAL PSYCHOLOGIST</T>
          <T x={960} y={600} s={150} f="serif" c="url(#dButter)" a="middle" o={p(u, 0.2, 0.7)}>Money scripts</T>
          <Rule x={760} y={660} w={400} k={p(u, 0.5, 1.1, inOut)} />
          <T x={960} y={740} s={30} c={C.grey} a="middle" o={p(u, 0.6, 1.0)}>deeply held, often unconscious beliefs, usually formed in childhood</T>
        </g>
      )}
      {v !== 'title' && all.map((t, i) => {
        const f = i === focus;
        const k = p(u, 0.05 + i * 0.08, 0.4 + i * 0.08, out);
        const x = [260, 1040, 300, 1000][i];
        const y = [220, 300, 640, 700][i];
        return (
          <g key={i} opacity={(f ? 1 : 0.28) * clamp(k)} transform={`translate(${x + (1 - k) * (i % 2 ? 60 : -60)} ${y + Math.sin(u * 1.4 + i) * 8}) scale(${f ? 1.1 : 0.9})`}>
            <rect width={640} height={190} fill={f ? C.olive : C.card} stroke={f ? C.gold2 : 'none'} strokeWidth={2} />
            <T x={40} y={70} s={22} w={700} c={C.gold2} ls={6}>{`SCRIPT 0${i + 1}`}</T>
            <T x={40} y={135} s={i === 0 ? 36 : 40} f="serif" c={f ? C.butter : C.text} it>{`“${t}.”`}</T>
          </g>
        );
      })}
    </g>
  );
};

// a belief as a glass ceiling over a person
export const ceiling: R = (u, d, q) => {
  const z = q.zoom ? p(u, 0, d, inOut) : 0;
  return (
    <g transform={`translate(960 600) scale(${1 + z * 0.35}) translate(-960 -600)`}>
      <Bg c={C.char} />
      <Glow x={960} y={200} r={700} o={0.4} />
      <rect x={-400} y={880} width={2800} height={400} fill={C.char3} />
      <rect x={560} y={480} width={800} height={10} fill="#C9D3E3" opacity={0.35} />
      <rect x={560} y={490} width={800} height={4} fill="#C9D3E3" opacity={0.15} />
      {range(8).map((i) => <circle key={i} cx={620 + i * 100} cy={260 + Math.sin(u * 2 + i) * 20} r={20} fill="url(#dGold)" opacity={0.85} />)}
      <Person x={960} y={740} s={1.5} pose={{...POSE.stand, a1: 165, e1: 0, hd: -20}} rim={C.gold2} />
      <T x={960} y={1000} s={26} w={600} c={C.grey} a="middle" ls={6}>{q.zoom ? 'LEARNED, NOT FIXED' : 'THE BELIEF BECOMES A CEILING'}</T>
    </g>
  );
};

// two siblings, same house, different scripts
export const siblings: R = (u, d, q) => {
  const k = q.k;
  return (
    <g>
      <Bg c="#1C1D20" />
      <path d="M560 420 L960 180 L1360 420Z" fill={C.olive3} />
      <rect x={600} y={420} width={720} height={500} fill="#141518" />
      <rect x={-400} y={920} width={2800} height={300} fill="#0F1012" />
      <Glow x={960} y={600} r={400} o={0.5} />
      <Person x={820} y={830} s={0.95} pose={{...POSE.stand, hd: k === 0 ? 30 : 0, a1: k === 0 ? 150 : 10, e1: k === 0 ? 40 : 10}} rim={k === 0 ? '#8E98AA' : C.gold1} o={k === 1 ? 0.4 : 1} />
      <Person x={1100} y={830} s={0.95} f={-1} pose={{...POSE.stand, hd: -10, a1: k === 1 ? 70 : 10, e1: k === 1 ? 60 : 10}} rim={k === 1 ? C.gold2 : '#8E98AA'} o={k === 0 ? 0.4 : 1} />
      {k === 1 && <g transform="translate(1180 700) scale(0.7)"><Icon n="book" c={C.gold2} /></g>}
      <T x={k === 0 ? 820 : 1100} y={1010} s={26} w={600} c={k === 0 ? C.grey : C.butter} a="middle" ls={5} o={p(u, 0.2, 0.6)}>{k === 0 ? 'NEVER LOOK AT IT' : 'UNDERSTAND IT COMPLETELY'}</T>
    </g>
  );
};

// a snowball growing as it rolls downhill
export const snowball: R = (u, d) => {
  const k = p(u, 0, d, lin);
  const x = lerp(260, 1600, k);
  const y = lerp(300, 820, k) - 20;
  const r = lerp(20, 150, k * k);
  return (
    <g>
      <Fill id="dDawn" />
      <path d="M-400 260 L2400 900 L2400 1200 L-400 1200Z" fill="#2B3240" />
      <path d="M-400 260 L2400 900" stroke={C.snow} strokeWidth={10} opacity={0.6} />
      <path d={`M260 ${300 - 20} L${x} ${y + r * 0.9}`} stroke={C.snow} strokeWidth={8} opacity={0.4} />
      <g transform={`translate(${x} ${y - r * 0.6}) rotate(${k * 900})`}>
        <circle r={r} fill={C.snow} />
        <path d={`M${-r * 0.6} 0 Q0 ${-r * 0.3} ${r * 0.6} 0`} stroke="#B8C0CC" strokeWidth={4} fill="none" />
      </g>
      <T x={260} y={180} s={44} f="serif" c={C.butter} o={p(u, 0.2, 0.6)}>Returns earning returns</T>
    </g>
  );
};

// years flying past (twenty years later)
export const years: R = (u, d, q) => {
  const y = Math.round(lerp(q.y0, q.y1, p(u, 0.05, d * 0.85, inOut)));
  return (
    <g>
      <Bg c={C.char} />
      {range(10).map((i) => {
        const t = (u * 1.6 + i / 10) % 1;
        return <rect key={i} x={760 + (hash(i) - 0.5) * 900 * t} y={300 - t * 300 + hash(i + 3) * 200} width={260} height={320} fill={C.card} opacity={(1 - t) * 0.6} transform={`rotate(${(hash(i + 1) - 0.5) * 60 * t} 960 540)`} />;
      })}
      <T x={960} y={620} s={260} f="serif" c="url(#dButter)" a="middle">{y}</T>
      <T x={960} y={720} s={28} w={600} c={C.grey} a="middle" ls={10}>TWENTY YEARS LATER</T>
    </g>
  );
};

// two versions of the same person: tiny differences, widening results
export const twoVersions: R = (u, d, q) => {
  const span = q.m === 'day' ? 0.03 : q.m === 'year' ? 0.25 : 1;
  const k = p(u, 0.05, d * 0.9, lin);
  const N = 80;
  const A = (x: number) => 0.2 + x * 0.25 * span + Math.pow(x * span, 2) * 0.45;
  const B = (x: number) => 0.2 + x * 0.1 * span;
  const X = (x: number) => 240 + x * 1440;
  const Y = (v: number) => 880 - v * 620;
  const n = Math.max(2, Math.floor(k * N));
  const pa = range(n + 1).map((i) => `${X(i / N)} ${Y(A(i / N))}`).join(' L');
  const pb = range(n + 1).map((i) => `${X(i / N)} ${Y(B(i / N))}`).join(' L');
  return (
    <g>
      <Bg c={C.char} />
      <T x={240} y={170} s={52} f="serif" c={C.butter}>{q.m === 'day' ? 'After one day' : q.m === 'year' ? 'After one year' : 'After a decade'}</T>
      <line x1={240} y1={880} x2={1680} y2={880} stroke={C.line} strokeWidth={3} />
      <path d={'M' + pb} stroke={C.grey} strokeWidth={5} fill="none" />
      <path d={'M' + pa} stroke={G} strokeWidth={7} fill="none" />
      <Label x={X(k) + 16} y={Y(A(k)) + 8} text="SLIGHTLY BETTER CHOICES" c={C.butter} k={k * 3} s={20} />
      <Label x={X(k) + 16} y={Y(B(k)) + 30} text="NO CHANGE" k={k * 3} s={20} />
      <T x={1680} y={930} s={22} w={600} c={C.grey} a="end" ls={3}>{q.m === 'day' ? 'MON → TUE' : q.m === 'year' ? 'JAN → DEC' : 'YEAR 1 → YEAR 10'}</T>
      <T x={1680} y={1000} s={18} c={C.dim} a="end" ls={3}>SHAPE ONLY · ILLUSTRATIVE</T>
    </g>
  );
};

// the 24-hour rule
export const wait24: R = (u, d) => {
  const k = p(u, 0.05, d * 0.9, lin);
  const h = Math.max(0, 24 - Math.floor(k * 24));
  return (
    <g>
      <Bg c={C.char3} />
      <circle cx={700} cy={540} r={300} fill="none" stroke={C.card} strokeWidth={30} />
      <circle cx={700} cy={540} r={300} fill="none" stroke={G} strokeWidth={30} strokeDasharray={1885} strokeDashoffset={1885 * k} transform="rotate(-90 700 540)" />
      <T x={700} y={570} s={120} f="serif" c={C.butter} a="middle">{`${h}h`}</T>
      <T x={700} y={640} s={24} w={600} c={C.grey} a="middle" ls={6}>BEFORE YOU BUY</T>
      <g transform="translate(1340 540) scale(2.6)"><Icon n="cart" c={k > 0.9 ? C.dim : C.gold2} /></g>
      <T x={1340} y={760} s={30} f="serif" c={C.text} a="middle" o={p(u, d * 0.6, d * 0.9)}>Still want it?</T>
    </g>
  );
};

export const R3: Record<string, R> = {runner, scripts, ceiling, siblings, snowball, years, twoVersions, wait24};
void Front; void snap; void walk;
