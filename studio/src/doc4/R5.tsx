import React from 'react';
import {Bg, C, G, Glow, H, Icon, Label, Person, SERIF, T, W, clamp, hash, inOut, lerp, out, p, range, snap, BU} from './kit';
import type {R} from './R1';

/* YOU BECOME WHO YOU BELIEVE YOU ARE — scenes written for this documentary (identity, belief, evidence). */
const Self: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => <Person x={x} y={y + 70 * s} s={s} o={o} />;
const Pill: React.FC<{x: number; y: number; t: string; k?: number; hl?: boolean; s?: number}> = ({x, y, t, k = 1, hl, s = 26}) => {
  const w = t.length * s * 0.62 + s * 2;
  return (
    <g opacity={clamp(k)} transform={`translate(${x} ${y + (1 - clamp(k)) * 16})`}>
      <rect x={-w / 2} y={-s * 0.95} width={w} height={s * 1.9} rx={s * 0.95} fill={hl ? C.gold1 : C.card} stroke={hl ? C.gold1 : C.line} strokeWidth={2} />
      <T x={0} y={s * 0.36} s={s} w={700} c={hl ? '#FFFFFF' : C.text} a="middle" ls={s * 0.06}>{t}</T>
    </g>
  );
};
const Head: React.FC<{u: number; t?: string}> = ({u, t}) => (t ? <Label x={960} y={150} text={t} a="middle" k={p(u, 0.05, 0.3)} c={C.grey} s={24} /> : null);

/* ---------------------------------------------------------------- title */
export const btitle: R = (u) => {
  const k = p(u, 0.1, 0.5, inOut);
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={470} r={700} o={0.7} />
      <g transform={`translate(960 400)`}>
        <rect x={-150} y={-210} width={300} height={420} rx={150} fill="none" stroke={G} strokeWidth={6} opacity={k} />
        <rect x={-130} y={-190} width={260} height={380} rx={130} fill={C.char3} opacity={k * 0.8} />
        <Self x={0} y={10} s={1.2 * k} o={k} />
      </g>
      <T x={960} y={780} s={74} f="serif" w={800} c={C.butter} a="middle" ls={-1} o={p(u, 0.3, 0.6)}>YOU BECOME WHO</T>
      <T x={960} y={870} s={74} f="serif" w={800} a="middle" ls={-1} o={p(u, 0.4, 0.7)} c={C.gold2}>YOU BELIEVE YOU ARE</T>
      <Label x={960} y={940} text="A DOCUMENTARY ON IDENTITY AND SELF-BELIEF" a="middle" k={p(u, 0.6, 0.9)} />
    </g>
  );
};

/* ---------------------------------------------------------------- mirror: what you privately believe */
export const mirror: R = (u, d, q) => {
  const labels: string[] = q.labels || [];
  const trust = q.m === 'trust';
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={540} r={620} o={0.5} />
      <g transform={`translate(960 560) scale(${1 + u * 0.05})`}>
        <ellipse rx={300} ry={400} fill={C.char3} stroke={G} strokeWidth={8} />
        <ellipse rx={276} ry={376} fill={trust ? C.olive : C.char2} />
        <Self x={0} y={-20} s={trust ? 1.5 : 1.1 - p(u, 0.2, 0.9) * 0.2} />
      </g>
      {labels.map((l, i) => {
        const a = (i / labels.length) * Math.PI * 2 - Math.PI / 2 + 0.4;
        const k = p(u, 0.15 + i * 0.12, 0.4 + i * 0.12, snap);
        return <Pill key={l} x={960 + Math.cos(a) * 520} y={560 + Math.sin(a) * 360} t={l} k={k} hl={trust} s={28} />;
      })}
      <Head u={u} t={q.t} />
    </g>
  );
};

/* ---------------------------------------------------------------- three selves: told, posted, privately believed */
export const selves: R = (u, d, q) => {
  const items = q.items || [['What you tell others', 'people'], ['What you show online', 'phone'], ['What you privately believe', 'eye']];
  const hl = q.hl ?? 2;
  return (
    <g>
      <Bg c={C.char} />
      {items.map(([t, ic]: [string, string], i: number) => {
        const k = p(u, 0.08 + i * 0.12, 0.38 + i * 0.12, snap);
        const on = i === hl && u > 0.55;
        const dim = i !== hl && u > 0.55 ? 0.35 : 1;
        const x = 330 + i * 630;
        return (
          <g key={t} transform={`translate(${x} ${560 + (1 - k) * 60}) scale(${on ? 1.06 : 1})`} opacity={k * dim}>
            <rect x={-260} y={-260} width={520} height={520} rx={28} fill={on ? C.olive : C.card} stroke={on ? C.gold2 : C.line} strokeWidth={on ? 4 : 2} />
            <circle cy={-90} r={80} fill={C.char3} stroke={G} strokeWidth={3} />
            <g transform="translate(0 -90) scale(1.3)"><Icon n={ic} sw={3.6} /></g>
            <T x={0} y={90} s={34} f="serif" w={700} c={C.butter} a="middle">{t.split(' ').slice(0, 2).join(' ')}</T>
            <T x={0} y={140} s={34} f="serif" w={700} c={on ? C.gold2 : C.butter} a="middle">{t.split(' ').slice(2).join(' ')}</T>
          </g>
        );
      })}
    </g>
  );
};

/* ---------------------------------------------------------------- the belief cycle */
export const cycle: R = (u, d, q) => {
  const pos = q.m === 'pos';
  const nodes: string[] = q.n || ['BELIEF', 'BEHAVIOUR', 'EXPERIENCE'];
  const subs: string[] = q.s || (pos ? ['“I can improve”', 'Practise · adjust', 'Evidence of growth'] : ['“I can’t do this”', 'Avoid · hesitate', '“See? I was right”']);
  const hl = q.hl ?? Math.min(2, Math.floor(u * 3.2));
  const R0 = 300;
  const spin = q.spin ? u * 120 : 0;
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={560} r={520} o={0.45} />
      <g transform={`translate(960 570) rotate(${spin})`}>
        <circle r={R0} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="10 14" />
        {range(3).map((i) => {
          const a0 = (i / 3) * Math.PI * 2 - Math.PI / 2 + 0.35;
          const a1 = a0 + Math.PI * 2 / 3 - 0.7;
          const k = p(u, 0.1 + i * 0.15, 0.4 + i * 0.15);
          const x1 = Math.cos(a1) * R0;
          const y1 = Math.sin(a1) * R0;
          return <path key={i} d={`M ${Math.cos(a0) * R0} ${Math.sin(a0) * R0} A ${R0} ${R0} 0 0 1 ${x1} ${y1}`} fill="none" stroke={pos ? C.gold2 : C.dim} strokeWidth={6} strokeDasharray={700} strokeDashoffset={700 * (1 - k)} strokeLinecap="round" />;
        })}
        {nodes.map((n, i) => {
          const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
          const on = i === hl;
          const k = p(u, 0.05 + i * 0.12, 0.3 + i * 0.12, snap);
          return (
            <g key={n} transform={`translate(${Math.cos(a) * R0} ${Math.sin(a) * R0}) rotate(${-spin}) scale(${k * (on ? 1.12 : 1)})`}>
              <circle r={110} fill={on ? (pos ? C.gold1 : C.olive) : C.card} stroke={on ? C.gold2 : C.line} strokeWidth={4} />
              <T x={0} y={8} s={26} w={800} c={on && pos ? '#FFFFFF' : C.butter} a="middle" ls={2}>{n}</T>
              <T x={0} y={160} s={26} c={on ? C.gold2 : C.grey} a="middle" o={on ? 1 : 0.6}>{subs[i]}</T>
            </g>
          );
        })}
      </g>
      <Head u={u} t={q.t} />
    </g>
  );
};

/* ---------------------------------------------------------------- an experience hardens into an identity */
export const morph: R = (u, d, q) => {
  const a = q.a || 'I failed at something';
  const b = q.b || 'I’m a failure';
  const k = p(u, 0.4, 0.62, inOut);
  const stamp = p(u, 0.62, 0.75, snap);
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={520} r={600} o={0.4} />
      <g transform="translate(960 470)">
        <T x={0} y={0} s={110} f="serif" w={700} c={C.butter} a="middle" o={1 - k}>{`“${a}”`}</T>
        <T x={0} y={0} s={130} f="serif" w={800} c={C.red} a="middle" o={k}>{`“${b}”`}</T>
      </g>
      <g opacity={1 - k}><Label x={960} y={620} text={q.la || 'DESCRIBES AN EXPERIENCE'} a="middle" k={p(u, 0.1, 0.3)} c={C.gold2} /></g>
      <g transform={`translate(960 690) rotate(-4) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}>
        <rect x={-300} y={-50} width={600} height={100} rx={12} fill="none" stroke={C.red} strokeWidth={6} />
        <T x={0} y={18} s={44} w={800} c={C.red} a="middle" ls={8}>{q.lb || 'BECOMES AN IDENTITY'}</T>
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- opportunities closing */
export const doors: R = (u, d, q) => {
  const labels: string[] = q.labels || ['APPLY', 'SPEAK UP', 'TRY AGAIN', 'VOLUNTEER', 'ASK'];
  const open = q.m === 'open';
  return (
    <g>
      <Bg c={C.char} />
      <rect x={-200} y={820} width={2400} height={400} fill={C.char2} />
      {labels.map((l, i) => {
        const x = 260 + i * 350;
        const close = open ? 1 - p(u, 0.15 + i * 0.1, 0.4 + i * 0.1) : p(u, 0.15 + i * 0.12, 0.35 + i * 0.12, inOut);
        const lw = 220 * (1 - 0.85 * (1 - close));
        return (
          <g key={l} transform={`translate(${x} 380)`}>
            <rect x={-130} y={-20} width={260} height={460} rx={8} fill={C.card} stroke={C.line} strokeWidth={3} />
            <rect x={-110} y={0} width={220} height={440} fill={close < 1 ? '#FFFFFF' : C.char3} opacity={close < 1 ? 0.85 * (1 - close) + 0.15 : 1} />
            <rect x={-110} y={0} width={lw} height={440} fill={C.char3} stroke={C.line} strokeWidth={2} />
            <circle cx={-110 + lw - 26} cy={230} r={8} fill={C.gold2} opacity={close} />
            <T x={0} y={-50} s={24} w={800} c={C.grey} a="middle" ls={4}>{l}</T>
          </g>
        );
      })}
      <Self x={960} y={900} s={0.9} />
      <Head u={u} t={q.t} />
    </g>
  );
};

/* ---------------------------------------------------------------- the stage: avoiding vs stepping into the light */
export const stage: R = (u, d, q) => {
  const step = q.m === 'step';
  const sx = step ? lerp(380, 960, p(u, 0.25, 0.8, inOut)) : lerp(520, 300, p(u, 0.3, 0.8, inOut));
  const other = !step && u > 0.45;
  return (
    <g>
      <Bg c={C.night} />
      <path d={`M 860 0 L 1060 0 L 1300 900 L 620 900 Z`} fill="#FFFFFF" opacity={0.08 + (step ? p(u, 0.5, 1) * 0.08 : 0)} />
      <ellipse cx={960} cy={900} rx={340} ry={60} fill="#FFFFFF" opacity={0.18} />
      <rect x={-200} y={900} width={2400} height={300} fill={C.char2} />
      <rect x={-200} y={890} width={2400} height={14} fill={C.line} />
      {/* curtains */}
      <path d="M 0 0 L 300 0 Q 240 450 300 900 L 0 900 Z" fill={C.card} />
      <path d="M 1920 0 L 1620 0 Q 1680 450 1620 900 L 1920 900 Z" fill={C.card} />
      {/* microphone */}
      <g transform="translate(960 900)"><rect x={-4} y={-260} width={8} height={260} fill={C.grey} /><rect x={-20} y={-310} width={40} height={60} rx={20} fill={C.text} /></g>
      {other && <g opacity={p(u, 0.45, 0.65)}><circle cx={lerp(1500, 1040, p(u, 0.45, 0.9, inOut))} cy={830} r={34} fill="none" stroke={C.grey} strokeWidth={4} /></g>}
      <Self x={sx} y={830} s={1} />
      <Head u={u} t={q.t} />
    </g>
  );
};

/* ---------------------------------------------------------------- iceberg: the result you see, the practice you don't */
export const iceberg: R = (u, d, q) => {
  const top = q.top || 'A confident performance';
  const below: string[] = q.below || ['Years of practice', 'Failed attempts', 'Uncertainty', 'Quiet repetition'];
  const reveal = p(u, 0.3, 0.6, inOut);
  return (
    <g>
      <Bg c={C.char} />
      <rect x={-200} y={430} width={2400} height={900} fill={C.gold0} opacity={0.35} />
      <rect x={-200} y={426} width={2400} height={6} fill={C.gold2} opacity={0.7} />
      <path d="M 820 430 L 900 300 L 960 250 L 1030 320 L 1100 430 Z" fill="#FFFFFF" />
      <T x={960} y={220} s={34} f="serif" w={700} c={C.butter} a="middle" o={p(u, 0.05, 0.25)}>{top}</T>
      <g opacity={reveal}>
        <path d="M 820 430 L 600 700 L 700 960 L 1220 980 L 1340 700 L 1100 430 Z" fill={C.gold3} opacity={0.35} />
        {below.map((b, i) => <T key={b} x={960} y={560 + i * 92} s={34} w={700} c={C.butter} a="middle" o={p(u, 0.4 + i * 0.1, 0.55 + i * 0.1)}>{b}</T>)}
      </g>
      <Label x={1500} y={400} text="WHAT YOU SEE" k={p(u, 0.1, 0.3)} c={C.gold2} />
      <Label x={1500} y={480} text="WHAT YOU DON’T" k={p(u, 0.35, 0.5)} c={C.gold2} />
    </g>
  );
};

/* ---------------------------------------------------------------- private doubts vs public performance */
export const compareSplit: R = (u, d, q) => {
  const thoughts = ['Am I good enough?', 'They’ll notice', 'I’m not ready', 'Everyone else knows'];
  return (
    <g>
      <Bg c={C.char} />
      <rect x={0} y={0} width={960} height={1080} fill={C.char2} />
      <rect x={958} y={0} width={4} height={1080} fill={G} />
      <Label x={480} y={140} text="YOUR PRIVATE DOUBTS" a="middle" k={p(u, 0.05, 0.2)} c={C.grey} />
      <Label x={1440} y={140} text="THEIR PUBLIC PERFORMANCE" a="middle" k={p(u, 0.05, 0.2)} c={C.gold2} />
      <Self x={480} y={760} s={0.9} />
      {thoughts.map((t, i) => {
        const k = p(u, 0.15 + i * 0.12, 0.35 + i * 0.12, snap);
        return <Pill key={t} x={240 + (i % 2) * 480} y={330 + Math.floor(i / 2) * 150 + (i % 2) * 40} t={t} k={k} s={24} />;
      })}
      <path d="M 1340 0 L 1540 0 L 1700 860 L 1180 860 Z" fill="#FFFFFF" opacity={0.1} />
      <ellipse cx={1440} cy={860} rx={240} ry={40} fill="#FFFFFF" opacity={0.2} />
      <Self x={1440} y={790} s={1.2} />
      {range(10).map((i) => <circle key={i} cx={1120 + i * 70} cy={1000 + (i % 2) * 20} r={18} fill={C.card} opacity={p(u, 0.4, 0.6)} />)}
      <T x={960} y={1040} s={30} w={700} c={C.red} a="middle" o={p(u, 0.7, 0.9)}>AN UNFAIR STANDARD</T>
    </g>
  );
};

/* ---------------------------------------------------------------- nervous AND still acting */
export const both: R = (u, d, q) => {
  const a = q.a || 'Feel nervous';
  const b = q.b || 'Still participate';
  return (
    <g>
      <Bg c={C.char} />
      <g transform="translate(560 540)" opacity={p(u, 0.05, 0.25)}>
        <rect x={-320} y={-200} width={640} height={400} rx={30} fill={C.card} stroke={C.line} strokeWidth={2} />
        <path d={range(41).map((i) => `${i ? 'L' : 'M'} ${-260 + i * 13} ${Math.sin(i * 1.3 + u * 40) * (i % 7 === 3 ? 70 : 12)}`).join(' ')} fill="none" stroke={C.red} strokeWidth={5} />
        <T x={0} y={150} s={40} f="serif" w={700} c={C.butter} a="middle">{a}</T>
      </g>
      <T x={960} y={560} s={64} w={800} c={C.gold2} a="middle" o={p(u, 0.3, 0.45)}>AND</T>
      <g transform="translate(1360 540)" opacity={p(u, 0.45, 0.65)}>
        <rect x={-320} y={-200} width={640} height={400} rx={30} fill={C.olive} stroke={C.gold2} strokeWidth={3} />
        <circle cy={-40} r={70} fill={C.gold1} />
        <path d="M -30 -40 L -6 -16 L 34 -62" fill="none" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <T x={0} y={150} s={40} f="serif" w={700} c={C.butter} a="middle">{b}</T>
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- evidence: promises kept */
export const tally: R = (u, d, q) => {
  const n = q.n || 28;
  const kept = Math.floor(lerp(q.from ?? 0, n, p(u, 0.1, 0.9)));
  const trust = kept / n;
  return (
    <g>
      <Bg c={C.char} />
      <Label x={960} y={150} text={q.t || 'PROMISES MADE · PROMISES KEPT'} a="middle" k={p(u, 0.05, 0.2)} c={C.grey} />
      {range(n).map((i) => {
        const x = 420 + (i % 7) * 120;
        const y = 280 + Math.floor(i / 7) * 120;
        const on = i < kept;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <rect x={-40} y={-40} width={80} height={80} rx={16} fill={on ? C.gold1 : C.card} stroke={on ? C.gold2 : C.line} strokeWidth={2} />
            {on && <path d="M -18 0 L -4 14 L 20 -14" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
      <g transform="translate(1500 300)">
        <T x={0} y={0} s={24} w={800} c={C.grey} a="middle" ls={4}>SELF-TRUST</T>
        <rect x={-40} y={30} width={80} height={460} rx={40} fill={C.card} />
        <rect x={-40} y={30 + 460 * (1 - trust)} width={80} height={460 * trust} rx={40} fill={G} />
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- the past: information, not a sentence */
export const sentence: R = (u, d, q) => {
  const swap = p(u, 0.5, 0.65, inOut);
  const items: string[] = q.items || ['Procrastinated', 'Abandoned goals', 'Avoided challenges', 'Let fear decide'];
  return (
    <g>
      <Bg c={C.char} />
      <g transform="translate(960 560) rotate(-2)">
        <rect x={-420} y={-360} width={840} height={720} rx={10} fill={C.snow} />
        <T x={0} y={-270} s={30} w={800} c="#091C53" a="middle" ls={8}>MY PAST</T>
        {items.map((it, i) => <T key={it} x={-340} y={-170 + i * 80} s={36} w={600} c="#495D89" o={p(u, 0.1 + i * 0.08, 0.25 + i * 0.08)}>{`·  ${it}`}</T>)}
        <g transform={`translate(0 230) rotate(-6) scale(${1 + (1 - p(u, 0.25, 0.35, snap)) * 0.6})`} opacity={p(u, 0.25, 0.35) * (1 - swap)}>
          <rect x={-300} y={-60} width={600} height={120} rx={12} fill="none" stroke="#B4364E" strokeWidth={8} />
          <T x={0} y={20} s={56} w={800} c="#B4364E" a="middle" ls={6}>LIFE SENTENCE</T>
        </g>
        <g transform={`translate(0 230) rotate(-6) scale(${1 + (1 - swap) * 0.5})`} opacity={swap}>
          <rect x={-300} y={-60} width={600} height={120} rx={12} fill="none" stroke="#086FCF" strokeWidth={8} />
          <T x={0} y={20} s={56} w={800} c="#086FCF" a="middle" ls={6}>INFORMATION</T>
        </g>
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- outgrowing the old shell */
export const outgrow: R = (u, d, q) => {
  const g = p(u, 0.3, 0.85, inOut);
  const words: string[] = q.words || ['FEAR', 'INSECURITY', 'AVOIDANCE'];
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={540} r={500 + g * 200} o={0.3 + g * 0.4} />
      <circle cx={960} cy={540} r={260} fill="none" stroke={C.dim} strokeWidth={5} strokeDasharray="16 14" opacity={1 - g * 0.6} />
      {words.map((w, i) => {
        const a = (i / words.length) * Math.PI * 2 - Math.PI / 2;
        return <T key={w} x={960 + Math.cos(a) * 330} y={548 + Math.sin(a) * 330} s={28} w={800} c={C.dim} a="middle" ls={4} o={(1 - g) * p(u, 0.05, 0.25)}>{w}</T>;
      })}
      <Self x={960} y={540} s={0.9 + g * 1.6} />
    </g>
  );
};

/* ---------------------------------------------------------------- an audience of opinions */
export const audience: R = (u, d, q) => {
  const fade = q.m === 'release' ? p(u, 0.35, 0.85, inOut) : 0;
  return (
    <g>
      <Bg c={C.char} />
      {range(5).map((r) => range(9).map((c) => {
        const x = 240 + c * 180 + (r % 2) * 90;
        const y = 250 + r * 110;
        const k = p(u, 0.03 + (r * 9 + c) * 0.006, 0.2 + (r * 9 + c) * 0.006);
        return (
          <g key={`${r}-${c}`} transform={`translate(${x} ${y}) scale(${k * (1 - fade * 0.5)})`} opacity={k * (1 - fade * 0.8)}>
            <circle r={34} fill={C.card} stroke={C.line} strokeWidth={2} />
            <circle cx={0} cy={8} r={11} fill={C.text} />
          </g>
        );
      }))}
      <Self x={960} y={900} s={1 + fade * 0.5} />
      <T x={960} y={1030} s={34} w={700} c={fade > 0.5 ? C.gold2 : C.grey} a="middle" o={p(u, 0.4, 0.6)}>{q.m === 'release' ? 'Their opinion is not the final authority' : 'What will they think?'}</T>
    </g>
  );
};

/* ---------------------------------------------------------------- rewriting the sentence */
export const rewrite: R = (u, d, q) => {
  const a = q.a || 'I can’t do this.';
  const b = q.b || 'I haven’t developed this ability yet.';
  const st = p(u, 0.25, 0.42, inOut);
  const ty = clamp((u - 0.45) / 0.4);
  const shown = b.slice(0, Math.floor(b.length * ty));
  return (
    <g>
      <Bg c={C.char} />
      <rect x={260} y={300} width={1400} height={480} rx={28} fill={C.card} stroke={C.line} strokeWidth={2} />
      <Label x={320} y={380} text={q.l || 'ABSOLUTE CONCLUSION → ACCURATE OBSERVATION'} k={p(u, 0.05, 0.2)} c={C.grey} />
      <T x={320} y={500} s={64} f="serif" w={700} c={C.dim}>{a}</T>
      <rect x={316} y={480} width={a.length * 32 * st} height={8} fill={C.red} />
      <T x={320} y={640} s={58} f="serif" w={800} c={C.gold2}>{shown}</T>
      {ty < 1 && ty > 0 && <rect x={322 + shown.length * 29} y={596} width={5} height={56} fill={C.gold2} />}
    </g>
  );
};

/* ---------------------------------------------------------------- a path of decisions */
export const path: R = (u, d, q) => {
  const steps = q.steps || ['Participate', 'Practise', 'Speak up', 'Follow through', 'Try again'];
  const k = p(u, 0.05, 0.9);
  return (
    <g>
      <Bg c={C.char} />
      <path d="M 120 900 C 600 900 700 600 1000 560 S 1600 300 1840 200" fill="none" stroke={C.line} strokeWidth={6} strokeDasharray="14 14" />
      {steps.map((s: string, i: number) => {
        const f = (i + 1) / (steps.length + 1);
        const x = lerp(220, 1720, f);
        const y = 900 - Math.pow(f, 1.1) * 640;
        const on = k > f - 0.05;
        return (
          <g key={s} transform={`translate(${x} ${y})`}>
            <circle r={on ? 22 : 14} fill={on ? C.gold1 : C.card} stroke={C.gold2} strokeWidth={3} />
            <T x={0} y={-44} s={26} w={700} c={on ? C.butter : C.dim} a="middle">{s}</T>
          </g>
        );
      })}
      <Self x={lerp(220, 1720, k * steps.length / (steps.length + 1))} y={900 - Math.pow(k * steps.length / (steps.length + 1), 1.1) * 640 + 70} s={0.6} />
      <Head u={u} t={q.t} />
    </g>
  );
};

/* ---------------------------------------------------------------- finale and CTA */
export const bfinale: R = (u, d, q) => (
  <g>
    <Bg c={C.char} />
    <Glow x={960} y={460} r={760} o={0.6 + p(u, 0.2, 0.9) * 0.3} />
    <Self x={960} y={380} s={1.4 + p(u, 0.1, 0.8) * 0.3} />
    <T x={960} y={720} s={64} f="serif" w={800} c={C.butter} a="middle" o={p(u, 0.2, 0.45)}>{q.a || 'Stop waiting to become someone you believe in.'}</T>
    <T x={960} y={820} s={64} f="serif" w={800} c={C.gold2} a="middle" o={p(u, 0.45, 0.7)}>{q.b || 'Start becoming someone you can trust.'}</T>
  </g>
);
export const bcta: R = (u) => (
  <g>
    <Bg c={C.char} />
    <Glow x={960} y={540} r={700} o={0.5} />
    <Label x={960} y={360} text="CONFIDENCE ACCELERATOR" a="middle" k={p(u, 0.05, 0.25)} c={C.gold1} s={26} />
    <T x={960} y={500} s={72} f="serif" w={800} c={C.butter} a="middle" o={p(u, 0.15, 0.4)}>Build Unshakeable Self-Belief</T>
    <g transform="translate(960 680)" opacity={p(u, 0.4, 0.6)}>
      <rect x={-260} y={-44} width={520} height={88} rx={44} fill={C.gold1} />
      <T x={0} y={12} s={28} w={800} c="#FFFFFF" a="middle" ls={3}>LINK IN THE DESCRIPTION</T>
    </g>
  </g>
);

/** the engine passes local seconds (u) and duration (d); these scenes animate on normalised progress */
const P = (f: R): R => (u, d, q) => f(clamp(u / Math.max(0.001, d)), d, q);
export const R5: Record<string, R> = Object.fromEntries(
  Object.entries({btitle, mirror, selves, cycle, morph, doors, stage, iceberg, compareSplit, both, tally, sentence, outgrow, audience, rewrite, path, bfinale, bcta}).map(([k, f]) => [k, P(f)]),
);
void SERIF; void BU; void H; void W; void hash; void out;
