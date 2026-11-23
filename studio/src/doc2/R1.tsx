import React from 'react';
import {Bg, C, Card, Check, Disc, G, Glow, H, Icon, Label, Rule, SERIF, T, W, clamp, hash, inOut, lerp, lin, out, p, range, snap} from './kit';

export type R = (u: number, d: number, q: any) => React.ReactNode;
const BG = (q: any) => <Bg c={q.bg === 'olive' ? C.olive3 : q.bg === 'card' ? C.char3 : C.char} />;
const Dust: React.FC<{u: number; n?: number; seed?: number}> = ({u, n = 30, seed = 0}) => (
  <g>{range(n).map((i) => <circle key={i} cx={(hash(i + seed) * W + u * 14 * (hash(i + 3) - 0.5) * 6 + W) % W} cy={(hash(i + seed + 9) * H - u * 10 * hash(i + 5) + H) % H} r={0.8 + hash(i + 2) * 2.2} fill={C.gold3} opacity={0.12 + 0.18 * hash(i + 4)} />)}</g>
);

// ---------------------------------------------------------------- kinetic typography (four layouts)
export const kin: R = (u, d, q) => {
  const lines: string[] = q.l;
  const v = q.v || 'center';
  const big = lines.length === 1 ? 150 : lines.length === 2 ? 112 : 92;
  const acc = (w: string) => q.acc && w.replace(/[.,?']/g, '') === q.acc.replace(/[.,?']/g, '');
  const word = (w: string, i: number, j: number) => {
    const k = p(u, 0.08 + (i * 3 + j) * 0.06, 0.5 + (i * 3 + j) * 0.06);
    return (
      <tspan key={j} fill={acc(w) ? 'url(#dButter)' : C.text} opacity={k} dy={0}>
        {w + ' '}
      </tspan>
    );
  };
  if (v === 'box') {
    const k = p(u, 0.05, 0.4, inOut);
    return (
      <g>
        <Bg c={C.char} />
        <Dust u={u} />
        <rect x={260} y={340} width={1400 * k} height={400} fill={C.olive} />
        <rect x={260} y={340} width={10} height={400} fill={G} />
        {lines.map((l, i) => (
          <text key={i} x={330} y={520 + i * 130 - (lines.length - 1) * 50} fontFamily={SERIF} fontSize={big * 0.92} fill={C.text}>{l.split(' ').map((w, j) => word(w, i, j))}</text>
        ))}
      </g>
    );
  }
  if (v === 'left') {
    return (
      <g>
        <Bg c={C.char} />
        <Glow x={1500} y={540} r={700} o={0.5} />
        <Rule x={180} y={330} w={260} k={p(u, 0, 0.5, inOut)} />
        {lines.map((l, i) => (
          <g key={i} transform={`translate(${(1 - p(u, 0.05 + i * 0.12, 0.6 + i * 0.12)) * -60} 0)`}>
            <text x={180} y={470 + i * (big + 20)} fontFamily={SERIF} fontSize={big} fill={C.text}>{l.split(' ').map((w, j) => word(w, i, j))}</text>
          </g>
        ))}
        <Dust u={u} seed={4} />
      </g>
    );
  }
  if (v === 'stack') {
    return (
      <g>
        <Bg c={C.char3} />
        {lines.map((l, i) => {
          const k = p(u, 0.1 + i * 0.32, 0.5 + i * 0.32, snap);
          const y = 540 - ((lines.length - 1) * (big + 10)) / 2 + i * (big + 10) + big * 0.35;
          return (
            <g key={i} opacity={clamp(k)} transform={`translate(0 ${(1 - k) * 50})`}>
              <text x={960} y={y} textAnchor="middle" fontFamily={SERIF} fontSize={big} fill={acc(l.split(' ')[0]) || l.split(' ').some((w) => acc(w)) ? 'url(#dButter)' : C.text}>{l}</text>
            </g>
          );
        })}
        <Rule x={960 - 160} y={540 + ((lines.length + 1) * (big + 10)) / 2} w={320} k={p(u, 0.6, 1.2, inOut)} />
      </g>
    );
  }
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={540} r={760} o={0.45} />
      <Dust u={u} seed={8} />
      {lines.map((l, i) => (
        <text key={i} x={960} y={540 + i * (big + 16) - ((lines.length - 1) * (big + 16)) / 2 + big * 0.33} textAnchor="middle" fontFamily={SERIF} fontSize={big} fill={C.text} letterSpacing={lerp(8, 0, p(u, 0, 1.4))}>
          {l.split(' ').map((w, j) => word(w, i, j))}
        </text>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- big number counter
export const num: R = (u, d, q) => {
  const k = p(u, 0.1, d * 0.7, inOut);
  const v = Math.round(lerp(q.from ?? 0, q.n, k));
  return (
    <g>
      <Bg c={C.char} />
      <Glow x={960} y={480} r={800} o={0.6} />
      <T x={960} y={560} s={210} f="serif" c="url(#dButter)" a="middle">{(q.pre ?? '£') + v.toLocaleString('en-GB')}</T>
      <Rule x={760} y={630} w={400} k={p(u, 0.3, 0.9, inOut)} />
      <Label x={960} y={700} text={q.l} a="middle" k={p(u, 0.4, 0.8)} s={26} />
      <T x={960} y={900} s={22} c={C.dim} a="middle" ls={4} o={0.9}>{q.foot ?? 'ILLUSTRATION ONLY · ASSUMES A STEADY 7% A YEAR · NOT A PROMISE OF RETURNS'}</T>
    </g>
  );
};

// ---------------------------------------------------------------- guide cards (graphite, gold discs)
export const cards: R = (u, d, q) => {
  const items: [string, string, string][] = q.items;
  const n = items.length;
  const w = Math.min(420, 1500 / n - 30);
  return (
    <g>
      {BG(q)}
      {q.h && <T x={180} y={240} s={64} f="serif" c={C.butter} o={p(u, 0, 0.4)}>{q.h}</T>}
      {items.map(([t, s, ic], i) => {
        const k = p(u, 0.15 + i * 0.16, 0.55 + i * 0.16, snap);
        return (
          <g key={i} transform={`translate(0 ${(1 - k) * 80})`} opacity={clamp(k)}>
            <Card x={180 + i * (w + 30)} y={340} w={w} h={q.tall ? 460 : 380} title={t} sub={s} icon={ic} hl={q.hl === i} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- guide numbered steps on a gold bar
export const steps: R = (u, d, q) => {
  const items: string[] = q.items;
  return (
    <g>
      <Bg c={C.char} />
      <T x={180} y={230} s={60} f="serif" c={C.butter} o={p(u, 0, 0.4)}>{q.h}</T>
      {items.map((t, i) => {
        const k = p(u, 0.2 + i * 0.35, 0.6 + i * 0.35);
        const y = 400 + i * 190;
        return (
          <g key={i} opacity={clamp(k * 1.4)}>
            <rect x={180} y={y} width={1300} height={130} fill="none" stroke={C.line} strokeWidth={2} />
            <Rule x={180} y={y - 2} w={1300} k={k} t={5} />
            <Disc x={180 + 650} y={y} n={i + 1} k={p(u, 0.2 + i * 0.35, 0.45 + i * 0.35, snap)} />
            <T x={220} y={y + 82} s={40} f="serif" c={C.text} o={k}>{t}</T>
            <Check x={1420} y={y + 66} s={1.4} k={p(u, 0.6 + i * 0.35, 0.85 + i * 0.35)} c={C.gold2} />
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- guide comparison panels (offset)
export const compare: R = (u, d, q) => {
  const a = q.a as [string, string, string];
  const b = q.b as [string, string, string];
  const ka = p(u, 0.05, 0.5, out);
  const kb = p(u, 0.45, 0.95, out);
  const panel = (x: number, y: number, v: [string, string, string], k: number, hl: boolean) => (
    <g opacity={clamp(k)} transform={`translate(${(1 - k) * (hl ? 80 : -80)} 0)`}>
      <rect x={x} y={y} width={700} height={300} fill={hl ? C.card : C.card2} />
      <T x={x + 350} y={y + 80} s={40} f="serif" c={hl ? C.butter : C.text} a="middle">{v[0]}</T>
      <T x={x + 350} y={y + 140} s={26} c={C.grey} a="middle" it>{v[1]}</T>
      <T x={x + 350} y={y + 210} s={24} c={C.dim} a="middle">{v[2]}</T>
    </g>
  );
  return (
    <g>
      <Bg c={C.char} />
      {panel(220, 200, a, ka, false)}
      {panel(1000, 560, b, kb, true)}
      <Rule x={220} y={920} w={1480} k={p(u, 0.8, 1.4, inOut)} />
    </g>
  );
};

// ---------------------------------------------------------------- hero icon composition (many layouts)
const Motif: React.FC<{u: number; m: number}> = ({u, m}) => {
  if (m === 0) return <g opacity={0.5}>{range(7).map((i) => <circle key={i} cx={960} cy={540} r={160 + i * 120 + (u * 30) % 120} fill="none" stroke={C.card} strokeWidth={2} />)}</g>;
  if (m === 1) return <g opacity={0.6}>{range(24).map((i) => <line key={i} x1={i * 90 - (u * 20) % 90} y1={0} x2={i * 90 - (u * 20) % 90 - 300} y2={1080} stroke={C.char3} strokeWidth={3} />)}</g>;
  if (m === 2) return <path d={`M-200 ${900} Q400 ${700 - u * 10} 900 820 T2100 760 L2100 1300 L-200 1300Z`} fill={C.char3} opacity={0.9} />;
  if (m === 3) return <g>{range(60).map((i) => <circle key={i} cx={(hash(i) * 1920 + u * 8 * (i % 3)) % 1920} cy={hash(i + 5) * 1080} r={1 + hash(i + 2) * 2} fill={C.gold3} opacity={0.25} />)}</g>;
  return <g opacity={0.55}>{range(12).map((i) => <rect key={i} x={0} y={i * 96 + ((u * 24) % 96)} width={1920} height={1.5} fill={C.char3} />)}{range(20).map((i) => <rect key={'v' + i} x={i * 100} y={0} width={1.5} height={1080} fill={C.char3} />)}</g>;
};
export const hero: R = (u, d, q) => {
  const lay = q.lay || 'left';
  const k = p(u, 0.05, 0.5, snap);
  const mot = <Motif u={u} m={Math.floor(hash(String(q.t).length * 7.3 + (q.icon || '').length) * 5)} />;
  const ic = (
    <g>
      <circle r={190} fill={C.char3} stroke={G} strokeWidth={3} />
      <circle r={190 + 24 + 6 * Math.sin(u * 3)} fill="none" stroke={C.gold1} strokeWidth={1} opacity={0.5} />
      <g transform="scale(3)"><Icon n={q.icon} sw={3.2} /></g>
    </g>
  );
  if (lay === 'center')
    return (
      <g>
        {BG(q)}
        {mot}
        <Glow x={960} y={480} r={600} o={0.6} />
        <g transform={`translate(960 450) scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * -10})`}>{ic}</g>
        <T x={960} y={820} s={Math.min(58, 1500 / (String(q.t).length * 0.5))} f="serif" c={C.butter} a="middle" o={p(u, 0.3, 0.7)}>{q.t}</T>
        {q.s && <Label x={960} y={890} text={q.s} a="middle" k={p(u, 0.5, 0.9)} />}
      </g>
    );
  if (lay === 'orbit') {
    const sats: string[] = q.sats || ['coin', 'chart', 'house', 'key'];
    return (
      <g>
        {BG(q)}
        <g transform="translate(960 540) scale(0.8)">{ic}</g>
        {sats.map((s, i) => {
          const a = (i / sats.length) * Math.PI * 2 + u * 0.6;
          const kk = p(u, 0.2 + i * 0.12, 0.5 + i * 0.12, snap);
          return (
            <g key={i} transform={`translate(${960 + Math.cos(a) * 380 * kk} ${540 + Math.sin(a) * 300 * kk}) scale(${kk})`}>
              <circle r={64} fill={C.card} />
              <g transform="scale(0.9)"><Icon n={s} sw={4} /></g>
            </g>
          );
        })}
        <T x={960} y={1000} s={40} f="serif" c={C.butter} a="middle" o={p(u, 0.4, 0.8)}>{q.t}</T>
      </g>
    );
  }
  const L = lay === 'left';
  return (
    <g>
      {BG(q)}
      {mot}
      <Glow x={L ? 560 : 1360} y={540} r={620} o={0.55} />
      <g transform={`translate(${L ? 560 : 1360} 540) scale(${0.7 + 0.3 * k})`}>{ic}</g>
      <g transform={`translate(${(1 - p(u, 0.2, 0.7)) * (L ? 60 : -60)} 0)`} opacity={p(u, 0.2, 0.6)}>
        <Rule x={L ? 940 : 260} y={400} w={180} />
        <T x={L ? 940 : 260} y={520} s={Math.min(66, 860 / (String(q.t).length * 0.5))} f="serif" c={C.butter}>{q.t}</T>
        {q.s && <T x={L ? 940 : 260} y={600} s={30} c={C.grey}>{q.s}</T>}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- icon row: things accumulate one by one
export const row: R = (u, d, q) => {
  const items: [string, string][] = q.items;
  const n = items.length;
  const gap = 1560 / n;
  return (
    <g>
      {BG(q)}
      {q.h && <T x={960} y={250} s={56} f="serif" c={C.butter} a="middle" o={p(u, 0, 0.4)}>{q.h}</T>}
      {items.map(([ic, l], i) => {
        const k = p(u, 0.1 + i * (0.8 / n) * d * 0.9 / Math.max(1, d * 0.9) * 1.2, 0.4 + i * 0.22, snap);
        const x = 180 + gap * (i + 0.5);
        return (
          <g key={i} opacity={clamp(k)} transform={`translate(${x} ${560 + (1 - k) * 60})`}>
            <circle r={96} fill={C.card} stroke={q.warn ? C.red : C.gold1} strokeWidth={2} />
            <g transform="scale(1.3)"><Icon n={ic} c={q.warn ? '#D9826A' : C.gold2} /></g>
            <T x={0} y={170} s={26} w={600} c={C.text} a="middle" ls={3}>{l}</T>
            {q.price && <T x={0} y={215} s={26} f="serif" c={q.warn ? '#D9826A' : C.butter} a="middle">{q.price[i]}</T>}
          </g>
        );
      })}
      {q.sum && <T x={960} y={960} s={44} f="serif" c={C.butter} a="middle" o={p(u, d * 0.75, d * 0.9)}>{q.sum}</T>}
    </g>
  );
};

// ---------------------------------------------------------------- bar charts
export const bars: R = (u, d, q) => {
  const vals: number[] = q.vals;
  const labs: string[] = q.labs || [];
  const mx = Math.max(...vals);
  const n = vals.length;
  const bw = Math.min(140, 1300 / n - 24);
  return (
    <g>
      <Bg c={C.char} />
      {q.h && <T x={200} y={200} s={54} f="serif" c={C.butter} o={p(u, 0, 0.4)}>{q.h}</T>}
      <line x1={200} y1={880} x2={1720} y2={880} stroke={C.line} strokeWidth={2} />
      {vals.map((v, i) => {
        const k = p(u, 0.15 + i * (q.stagger ?? 0.12), 0.6 + i * (q.stagger ?? 0.12), out);
        const h = (v / mx) * 560 * k;
        const x = 260 + i * ((1400 - bw) / Math.max(1, n - 1));
        const hi = q.hi?.includes(i);
        return (
          <g key={i}>
            <rect x={x} y={880 - h} width={bw} height={h} fill={hi ? G : C.card} stroke={hi ? 'none' : C.line} />
            {q.top && <T x={x + bw / 2} y={860 - h} s={26} f="serif" c={hi ? C.butter : C.grey} a="middle" o={k}>{q.top[i]}</T>}
            <T x={x + bw / 2} y={925} s={22} w={600} c={C.grey} a="middle" ls={2}>{labs[i]}</T>
          </g>
        );
      })}
      {q.note && <T x={1720} y={1000} s={20} c={C.dim} a="end" ls={3}>{q.note}</T>}
    </g>
  );
};

// ---------------------------------------------------------------- generic curve chart
export const curve: R = (u, d, q) => {
  const f: (x: number) => number = CURVES[q.c];
  const N = 160;
  const k = p(u, 0.05, d * 0.85, lin);
  const pts = range(N + 1).map((i) => [220 + (i / N) * 1480, 860 - f(i / N) * 600]);
  const sh = pts.slice(0, Math.max(2, Math.floor(k * N) + 1));
  const head = sh[sh.length - 1];
  return (
    <g>
      <Bg c={C.char} />
      {q.h && <T x={220} y={180} s={52} f="serif" c={C.butter} o={p(u, 0, 0.4)}>{q.h}</T>}
      {range(5).map((i) => <line key={i} x1={220} y1={860 - i * 150} x2={1700} y2={860 - i * 150} stroke={C.char3} strokeWidth={2} />)}
      <line x1={220} y1={860} x2={1700} y2={860} stroke={C.line} strokeWidth={3} />
      <path d={'M' + sh.map((pt) => pt.join(' ')).join(' L') + ` L${head[0]} 860 L220 860Z`} fill={C.gold1} opacity={0.1} />
      <path d={'M' + sh.map((pt) => pt.join(' ')).join(' L')} stroke={q.warn ? C.red : G} strokeWidth={6} fill="none" strokeLinejoin="round" />
      <circle cx={head[0]} cy={head[1]} r={12} fill={q.warn ? C.red : C.gold3} />
      {q.x && <T x={220} y={910} s={22} w={600} c={C.grey} ls={3}>{q.x[0]}</T>}
      {q.x && <T x={1700} y={910} s={22} w={600} c={C.grey} a="end" ls={3}>{q.x[1]}</T>}
      {q.mark && <Label x={220 + q.mark[0] * 1480} y={860 - f(q.mark[0]) * 600 - 40} text={q.mark[1]} a="middle" k={p(u, d * 0.5, d * 0.7)} c={C.butter} />}
    </g>
  );
};
export const CURVES: Record<string, (x: number) => number> = {
  discount: (x) => 0.95 / (1 + 9 * x),
  dopamine: (x) => (x < 0.55 ? 0.15 + 0.8 * Math.pow(x / 0.55, 2) : 0.95 * Math.exp(-(x - 0.55) * 7) + 0.1),
  accel: (x) => (Math.pow(1.07, x * 40) - 1) / (Math.pow(1.07, 40) - 1),
  market: (x) => 0.12 + x * 0.6 + Math.sin(x * 23) * 0.04 - (x > 0.42 && x < 0.62 ? Math.sin(((x - 0.42) / 0.2) * Math.PI) * 0.28 : 0) + Math.sin(x * 61) * 0.015,
  crash: (x) => (x < 0.4 ? 0.3 + x * 0.9 : x < 0.5 ? 0.66 - (x - 0.4) * 4 : 0.26 + (x - 0.5) * 1.1),
  flat: (x) => 0.4 + Math.sin(x * 30) * 0.03 + Math.sin(x * 7) * 0.05 + x * 0.05,
  erode: (x) => 0.08 + (Math.pow(1.22, x * 20) - 1) / (Math.pow(1.22, 20) - 1) * 0.85,
  noise: (x) => 0.2 + x * 0.6 + Math.sin(x * 90) * 0.08 * (1 - x * 0.5),
  overtake: (x) => (Math.pow(1.08, x * 35) - 1) / (Math.pow(1.08, 35) - 1),
};

// ---------------------------------------------------------------- income vs spending (lifestyle inflation)
export const lines2: R = (u, d, q) => {
  const m = q.m || 'together';
  const k = p(u, 0.05, d * 0.85, lin);
  const N = 100;
  const inc = (x: number) => 0.15 + 0.7 * x;
  const spd = (x: number) => (m === 'widen' ? 0.13 + 0.7 * x * (1 - 0.45 * x) : m === 'gap' ? 0.13 + 0.45 * x : 0.13 + 0.68 * x);
  const X = (x: number) => 220 + x * 1480;
  const Y = (v: number) => 880 - v * 640;
  const n = Math.max(2, Math.floor(k * N));
  const A = range(n + 1).map((i) => [X(i / N), Y(inc(i / N))]);
  const B = range(n + 1).map((i) => [X(i / N), Y(spd(i / N))]);
  const raise = range(6).map((i) => (i + 1) / 7);
  return (
    <g>
      <Bg c={C.char} />
      <T x={220} y={160} s={50} f="serif" c={C.butter}>{m === 'widen' ? 'Raise savings first' : m === 'closed' ? 'The gap never opens' : 'Income vs spending'}</T>
      <line x1={220} y1={880} x2={1700} y2={880} stroke={C.line} strokeWidth={3} />
      <path d={'M' + A.map((pt) => pt.join(' ')).join(' L') + ' L' + B.slice().reverse().map((pt) => pt.join(' ')).join(' L') + 'Z'} fill={C.olive} opacity={0.85} />
      <path d={'M' + A.map((pt) => pt.join(' ')).join(' L')} stroke={G} strokeWidth={6} fill="none" />
      <path d={'M' + B.map((pt) => pt.join(' ')).join(' L')} stroke={C.grey} strokeWidth={5} fill="none" strokeDasharray={m === 'chart' ? '14 10' : undefined} />
      {raise.map((x, i) => (x < k ? <g key={i}><circle cx={X(x)} cy={Y(inc(x))} r={9} fill={C.gold3} /><T x={X(x)} y={Y(inc(x)) - 24} s={20} w={700} c={C.gold2} a="middle" ls={2}>PAY RISE</T></g> : null))}
      <Label x={X(Math.min(k, 1)) + 20} y={Y(inc(Math.min(k, 1))) + 8} text="INCOME" c={C.gold2} k={k * 3} />
      <Label x={X(Math.min(k, 1)) + 20} y={Y(spd(Math.min(k, 1))) + 30} text="SPENDING" k={k * 3} />
      <T x={X(k * 0.7)} y={(Y(inc(k * 0.7)) + Y(spd(k * 0.7))) / 2 + 12} s={24} w={700} c={C.butter} a="middle" ls={4} o={k > 0.5 ? 1 : 0}>SURPLUS</T>
    </g>
  );
};

// ---------------------------------------------------------------- compounding: contributions vs growth (accurate maths, 7% illustration)
export const compound: R = (u, d, q) => {
  const yrs = q.m === 'start' ? 3 : q.m === 10 ? 10 : 30;
  const k = p(u, 0.1, d * 0.85, inOut);
  const shown = Math.max(1, Math.round(k * yrs));
  const fv = (y: number) => 200 * ((Math.pow(1 + 0.07 / 12, y * 12) - 1) / (0.07 / 12));
  const mx = fv(yrs);
  const bw = 1400 / 30 - 8;
  return (
    <g>
      <Bg c={C.char} />
      <T x={220} y={170} s={50} f="serif" c={C.butter}>£200 a month · illustration at 7% a year</T>
      <line x1={220} y1={900} x2={1700} y2={900} stroke={C.line} strokeWidth={3} />
      {range(shown).map((i) => {
        const y = i + 1;
        const tot = fv(y);
        const dep = 2400 * y;
        const ht = (tot / mx) * 640;
        const hd = (dep / mx) * 640;
        const x = 240 + i * (bw + 8);
        return (
          <g key={i}>
            <rect x={x} y={900 - ht} width={bw} height={ht - hd} fill={G} />
            <rect x={x} y={900 - hd} width={bw} height={hd} fill={C.card} />
          </g>
        );
      })}
      <rect x={1300} y={240} width={26} height={26} fill={C.card} />
      <T x={1340} y={262} s={24} c={C.grey}>Paid in</T>
      <rect x={1300} y={290} width={26} height={26} fill={G} />
      <T x={1340} y={312} s={24} c={C.grey}>Growth</T>
      <T x={240 + (shown - 1) * (bw + 8) + bw / 2} y={900 - (fv(shown) / mx) * 640 - 24} s={28} f="serif" c={C.butter} a="middle">{`£${Math.round(fv(shown)).toLocaleString('en-GB')}`}</T>
      <T x={1700} y={950} s={24} w={600} c={C.grey} a="end" ls={3}>{`YEAR ${shown}`}</T>
    </g>
  );
};

// ---------------------------------------------------------------- donut split (where a pay rise goes)
export const donut: R = (u, d, q) => {
  const parts: [number, string, string][] = q.parts;
  const k = p(u, 0.1, d * 0.7, inOut);
  let a0 = -Math.PI / 2;
  return (
    <g>
      <Bg c={C.char} />
      <T x={960} y={160} s={52} f="serif" c={C.butter} a="middle">{q.h}</T>
      {parts.map(([v, l, c], i) => {
        const a1 = a0 + v * Math.PI * 2 * k;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const R1 = 300;
        const R0 = 190;
        const pt = (a: number, r: number) => `${960 + Math.cos(a) * r},${560 + Math.sin(a) * r}`;
        const path = `M${pt(a0, R0)} L${pt(a0, R1)} A${R1} ${R1} 0 ${large} 1 ${pt(a1, R1)} L${pt(a1, R0)} A${R0} ${R0} 0 ${large} 0 ${pt(a0, R0)}Z`;
        const mid = (a0 + a1) / 2;
        const el = (
          <g key={i}>
            <path d={path} fill={c === 'gold' ? G : c} stroke={C.char} strokeWidth={6} />
            <T x={960 + Math.cos(mid) * 420} y={560 + Math.sin(mid) * 380} s={28} w={600} c={c === 'gold' ? C.butter : C.grey} a="middle" ls={3} o={k}>{l}</T>
          </g>
        );
        a0 = a1;
        return el;
      })}
      <T x={960} y={580} s={40} f="serif" c={C.text} a="middle">{q.c}</T>
    </g>
  );
};

// ---------------------------------------------------------------- balance scale (now vs later)
export const scale: R = (u, d, q) => {
  const k = p(u, d * 0.3, d * 0.75, snap);
  const tilt = lerp(q.from ?? -12, q.to ?? 14, k);
  return (
    <g>
      <Bg c={C.char3} />
      <Glow x={960} y={540} r={700} o={0.4} />
      <rect x={952} y={300} width={16} height={620} fill={G} />
      <path d="M820 930 L1100 930 L960 880Z" fill={G} />
      <g transform={`rotate(${tilt} 960 320)`}>
        <rect x={460} y={312} width={1000} height={14} fill={G} />
        {[0, 1].map((s) => (
          <g key={s} transform={`translate(${s ? 1420 : 500} 320) rotate(${-tilt})`}>
            <line x1={0} y1={0} x2={-80} y2={260} stroke={C.gold1} strokeWidth={2} />
            <line x1={0} y1={0} x2={80} y2={260} stroke={C.gold1} strokeWidth={2} />
            <path d="M-120 260 L120 260 Q100 310 0 310 Q-100 310 -120 260Z" fill={C.card} stroke={C.gold1} strokeWidth={2} />
            <g transform="translate(0 200) scale(1.1)"><Icon n={s ? q.b[0] : q.a[0]} sw={4} /></g>
            <T x={0} y={380} s={30} w={700} c={s ? C.butter : C.grey} a="middle" ls={4}>{s ? q.b[1] : q.a[1]}</T>
          </g>
        ))}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- fork / choice
export const fork: R = (u, d, q) => {
  const k = p(u, 0.05, d * 0.6, inOut);
  const pick = q.pick ?? 1;
  return (
    <g>
      <Bg c={C.char} />
      <path d="M960 1100 L960 700" stroke={C.card} strokeWidth={60} />
      <path d="M960 720 C960 560 560 520 480 300" stroke={pick === 0 ? G : C.card} strokeWidth={pick === 0 ? 14 : 60} fill="none" />
      <path d="M960 720 C960 560 1360 520 1440 300" stroke={pick === 1 ? C.card : C.card} strokeWidth={60} fill="none" />
      <path d="M960 1100 L960 720 C960 560 1360 520 1440 300" stroke={G} strokeWidth={10} fill="none" strokeDasharray={1400} strokeDashoffset={1400 * (1 - k)} opacity={pick === 1 ? 1 : 0} />
      <T x={480} y={240} s={40} f="serif" c={pick === 0 ? C.butter : C.grey} a="middle">{q.a}</T>
      <T x={1440} y={240} s={40} f="serif" c={pick === 1 ? C.butter : C.grey} a="middle">{q.b}</T>
      <circle cx={pick === 1 ? lerp(960, 1440, k * k) : 960} cy={lerp(1000, 300, k)} r={18} fill={C.gold3} />
    </g>
  );
};

// ---------------------------------------------------------------- handwritten journal question
export const journal: R = (u, d, q) => {
  const k = p(u, 0.1, d * 0.85, lin);
  return (
    <g transform="rotate(-3 960 540)">
      <Bg c="#2A2722" />
      <rect x={300} y={140} width={1320} height={820} rx={8} fill="#EDE6D6" />
      <line x1={960} y1={140} x2={960} y2={960} stroke="#CFC5B0" strokeWidth={3} />
      {range(12).map((i) => <line key={i} x1={340} y1={260 + i * 58} x2={1580} y2={260 + i * 58} stroke="#D8CDB6" strokeWidth={2} />)}
      <defs><clipPath id={`jc${q.q.length}`}><rect x={340} y={300} width={1240 * k} height={300} /></clipPath></defs>
      <g clipPath={`url(#jc${q.q.length})`}>
        <T x={360} y={420} s={52} f="serif" c="#2A2722" it>{q.q.length > 34 ? q.q.slice(0, q.q.lastIndexOf(' ', 34)) : q.q}</T>
        {q.q.length > 34 && <T x={360} y={500} s={52} f="serif" c="#2A2722" it>{q.q.slice(q.q.lastIndexOf(' ', 34) + 1)}</T>}
      </g>
      <g transform={`translate(${360 + 1200 * k} ${q.q.length > 34 && k > 0.5 ? 490 : 410})`}>
        <rect x={-8} y={-260} width={22} height={260} rx={8} fill={C.sil} transform="rotate(28)" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- seven forces on the golden path (opening map)
export const sevenMap: R = (u, d, q) => {
  const names = ['Inherited beliefs', 'The pull of now', 'The lifestyle trap', 'Learning to wait', 'Thinking in decades', 'Earning vs owning', 'Everyday decisions'];
  const icons = ['brain', 'bolt', 'house', 'hourglass', 'calendar', 'key', 'pen'];
  const n = q.n;
  const pts = range(7).map((i) => [240 + i * 240, 760 - Math.sin(i * 0.9) * 120 - i * 40]);
  const cx = pts[n - 1][0];
  const cam = lerp(pts[Math.max(0, n - 2)][0], cx, p(u, 0, 0.6, inOut));
  return (
    <g transform={`translate(${960 - cam} 0)`}>
      <rect x={-2000} y={-400} width={6000} height={2000} fill={C.char} />
      <path d={'M' + [[0, 900], ...pts, [2200, 400]].map((pt) => pt.join(' ')).join(' L')} stroke={C.card} strokeWidth={34} fill="none" strokeLinejoin="round" />
      <path d={'M' + [[0, 900], ...pts.slice(0, n)].map((pt) => pt.join(' ')).join(' L')} stroke={G} strokeWidth={8} fill="none" strokeLinejoin="round" />
      {pts.map(([x, y], i) => {
        const on = i < n;
        const cur = i === n - 1;
        const kk = cur ? p(u, 0.2, 0.5, snap) : 1;
        return (
          <g key={i} transform={`translate(${x} ${y})`} opacity={on ? 1 : 0.35}>
            <circle r={cur ? 70 * kk : 46} fill={on ? C.olive : C.char3} stroke={on ? C.gold2 : C.line} strokeWidth={3} />
            <g transform={`scale(${cur ? 0.9 * kk : 0.55})`}><Icon n={icons[i]} c={on ? C.gold3 : C.dim} /></g>
            <T x={0} y={cur ? -110 : -76} s={cur ? 38 : 24} f="serif" c={cur ? C.butter : C.grey} a="middle" o={cur ? kk : 0.8}>{names[i]}</T>
            <T x={0} y={cur ? 130 : 90} s={20} w={700} c={C.gold2} a="middle" ls={4}>{`0${i + 1}`}</T>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- recap montage card (conclusion)
export const recap: R = (u, d, q) => {
  const items = [['Noticed the money story', 'and rewrote it', 'brain'], ['Resisted the pull of now', 'instant rewards lost their grip', 'bolt'], ['Let the gap widen', 'income up, lifestyle slower', 'chart'], ['Learned to wait', 'designed the situation', 'hourglass'], ['Thought in decades', 'let compounding work', 'calendar'], ['Turned earnings into ownership', 'assets that keep working', 'key']];
  const [t, s, ic] = items[q.k];
  const k = p(u, 0.05, 0.45, snap);
  return (
    <g>
      <Bg c={q.k % 2 ? C.char3 : C.char} />
      <T x={180} y={200} s={24} w={700} c={C.gold2} ls={8}>{`0${q.k + 1} / 06`}</T>
      {range(6).map((i) => <rect key={i} x={180 + i * 90} y={230} width={70} height={5} fill={i <= q.k ? G : C.card} />)}
      <g transform={`translate(${q.k % 2 ? 1380 : 540} 560) scale(${k})`}>
        <circle r={220} fill={C.olive} />
        <circle r={220} fill="none" stroke={G} strokeWidth={4} strokeDasharray={1382} strokeDashoffset={1382 * (1 - p(u, 0.1, d * 0.8))} transform="rotate(-90)" />
        <g transform="scale(2.6)"><Icon n={ic} c={C.gold3} sw={3.4} /></g>
      </g>
      <g transform={`translate(${q.k % 2 ? 0 : 0} 0)`} opacity={p(u, 0.25, 0.6)}>
        <T x={q.k % 2 ? 180 : 920} y={520} s={Math.min(66, 860 / (t.length * 0.5))} f="serif" c={C.butter}>{t}</T>
        <T x={q.k % 2 ? 180 : 920} y={600} s={32} c={C.grey}>{s}</T>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- start-where-you-are checklist (conclusion)
export const startList: R = (u, d, q) => {
  const items = ['Question one money belief', 'Remove one instant temptation', 'Protect part of your next pay rise', 'Automate one good decision', 'Learn about one asset you could own'];
  return (
    <g>
      <Bg c={C.char} />
      <T x={260} y={200} s={56} f="serif" c={C.butter}>Start where you are</T>
      {items.map((t, i) => {
        const done = i < q.k;
        const cur = i === q.k;
        const k = cur ? p(u, 0.1, 0.6) : done ? 1 : 0;
        return (
          <g key={i} opacity={done || cur ? 1 : 0.3} transform={`translate(${cur ? (1 - p(u, 0, 0.4)) * 40 : 0} 0)`}>
            <rect x={260} y={300 + i * 140} width={1400} height={110} fill={cur ? C.olive : C.card2} />
            <rect x={300} y={330 + i * 140} width={50} height={50} rx={6} fill="none" stroke={C.gold2} strokeWidth={3} />
            <Check x={325} y={355 + i * 140} s={1.1} k={k} c={C.gold3} />
            <T x={390} y={372 + i * 140} s={38} f="serif" c={cur ? C.butter : C.text}>{t}</T>
          </g>
        );
      })}
    </g>
  );
};

export const R1: Record<string, R> = {kin, num, cards, steps, compare, hero, row, bars, curve, lines2, compound, donut, scale, fork, journal, sevenMap, recap, startList};
void H; void W;
