import React from 'react';
import {C, Card, H, Tx, W, clamp, hash, inOut, lerp, out, p, range, snap} from './kit';

type K = {k: number; t: number};
const APPS = ['Mail', 'Chat', 'Docs', 'Calendar', 'Browser', 'Slides', 'Sheets', 'Tasks'];
const Bgd: React.FC<{c?: string; glow?: string; o?: number}> = ({c = C.bg, glow = 'url(#bzGlow)', o = 0.35}) => (
  <g><rect width={W} height={H} fill={c} /><circle cx={540} cy={1080} r={760} fill={glow} opacity={o} /></g>
);

/* ------------------------------------------------ desktop: windows keep opening, focus keeps jumping */
export const Desktop: React.FC<K & {n0: number; n1: number; rot?: number; zoom?: number}> = ({k, t, n0, n1, rot = 0, zoom = 1}) => {
  const n = Math.floor(lerp(n0, n1, k));
  const act = Math.floor(t * 5) % Math.max(1, n);
  return (
    <g>
      <Bgd />
      <g transform={`translate(540 1100) rotate(${rot}) scale(${zoom * (1 + k * 0.06)}) translate(-540 -1100)`}>
        {range(n).map((i) => {
          const x = 90 + hash(i * 3) * 470;
          const y = 520 + hash(i * 7) * 900;
          const on = i === act;
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={clamp((lerp(n0, n1, k) - i) * 2)}>
              <rect x={6} y={14} width={480} height={330} rx={18} fill="#000" opacity={0.4} />
              <rect width={480} height={330} rx={18} fill={on ? C.bg3 : C.bg2} stroke={on ? C.pink : C.dim} strokeWidth={on ? 4 : 2} />
              <rect width={480} height={54} rx={18} fill={on ? C.deep : C.ind} />
              {[0, 1, 2].map((d) => <circle key={d} cx={30 + d * 26} cy={27} r={8} fill={d === 0 ? C.hot : C.dim} />)}
              <Tx x={240} y={36} s={24} w={700} c={on ? C.head : C.mute}>{APPS[i % APPS.length]}</Tx>
              {range(4).map((r) => <rect key={r} x={30} y={90 + r * 54} width={420 - r * 60 - hash(i + r) * 80} height={16} rx={8} fill={C.dim} opacity={0.8} />)}
            </g>
          );
        })}
        {/* cursor dashing between windows */}
        <g transform={`translate(${300 + Math.sin(t * 7.3) * 320} ${1000 + Math.cos(t * 5.1) * 420})`}>
          <path d="M 0 0 L 0 46 L 12 34 L 22 56 L 30 52 L 20 30 L 36 30 Z" fill={C.white} stroke={C.bg} strokeWidth={3} />
        </g>
      </g>
    </g>
  );
};

/* ------------------------------------------------ notification toasts */
export const Toasts: React.FC<K & {list: string[]; phone?: boolean}> = ({k, t, list, phone}) => (
  <g>
    <Bgd glow="url(#bzPink)" o={0.25} />
    {phone && <rect x={210} y={420} width={660} height={1360} rx={70} fill={C.bg2} stroke={C.dim} strokeWidth={6} />}
    {phone && <Tx x={540} y={640} s={130} w={300} c={C.head}>{`10:4${Math.floor(k * 9)}`}</Tx>}
    {list.map((m, i) => {
      const at = (i / list.length) * 0.85;
      const s = snap(clamp((k - at) / 0.15));
      const y = (phone ? 760 : 560) + i * 150;
      const w = phone ? 580 : 860;
      return (
        <g key={i} transform={`translate(${540 - w / 2 + (1 - s) * 400} ${y})`} opacity={clamp(s)}>
          <rect width={w} height={124} rx={26} fill={C.bg3} stroke={C.dim} strokeWidth={2} />
          <rect x={22} y={22} width={80} height={80} rx={20} fill={[C.vio, C.pink, C.plum2, C.lil][i % 4]} />
          <Tx x={124} y={56} s={26} w={800} a="start">{m.split('|')[0]}</Tx>
          <Tx x={124} y={94} s={24} w={500} c={C.mute} a="start">{m.split('|')[1] ?? 'now'}</Tx>
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------ inbox stream */
export const Inbox: React.FC<K & {from: number; to: number}> = ({k, t, from, to}) => {
  const n = Math.round(lerp(from, to, k));
  const off = (k * 900 + t * 60) % 130;
  return (
    <g>
      <Bgd />
      <Card x={60} y={470} w={960} h={1360} r={30} fill={C.bg2} stroke={C.dim}>
        <Tx x={110} y={560} s={48} w={800} a="start">Inbox</Tx>
        <g transform="translate(900 545)"><rect x={-90} y={-40} width={180} height={64} rx={32} fill={C.hot} /><Tx x={0} y={6} s={34} w={800} c={C.white}>{n}</Tx></g>
        <clipPath id="ibx"><rect x={60} y={600} width={960} height={1200} /></clipPath>
        <g clipPath="url(#ibx)">
          {range(11).map((i) => {
            const y = 620 + i * 130 - off;
            return (
              <g key={i} transform={`translate(100 ${y})`}>
                <circle cx={30} cy={50} r={30} fill={[C.vio, C.pink, C.lil, C.plum2][(i + Math.floor(k * 9)) % 4]} />
                <rect x={80} y={26} width={300 + hash(i) * 200} height={18} rx={9} fill={C.head} opacity={0.8} />
                <rect x={80} y={62} width={480 + hash(i + 3) * 200} height={14} rx={7} fill={C.mute} opacity={0.6} />
                <circle cx={860} cy={50} r={10} fill={C.pink} />
              </g>
            );
          })}
        </g>
      </Card>
    </g>
  );
};

/* ------------------------------------------------ chat: reacting instantly */
export const Chat: React.FC<K> = ({k, t}) => {
  const msgs = ['Got a sec?', 'Sure!', 'Can you check this?', 'On it', 'Also, quick one…', '👍'];
  return (
    <g>
      <Bgd c={C.bg2} />
      {msgs.map((m, i) => {
        const at = i * 0.15;
        const s = snap(clamp((k - at) / 0.12));
        const mine = i % 2 === 1;
        const w = m.length * 22 + 70;
        return (
          <g key={i} transform={`translate(${mine ? 1000 - w : 80} ${560 + i * 170}) scale(${clamp(s)})`} style={{transformOrigin: mine ? `${w}px 0px` : '0px 0px'}}>
            <rect width={w} height={110} rx={40} fill={mine ? C.vio : C.bg3} stroke={mine ? 'none' : C.dim} strokeWidth={2} />
            <Tx x={w / 2} y={68} s={38} w={600} c={C.head}>{m}</Tx>
          </g>
        );
      })}
      <g transform="translate(120 1660)">{range(3).map((d) => <circle key={d} cx={d * 36} cy={0} r={12} fill={C.mute} opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 6 + d))} />)}</g>
    </g>
  );
};

/* ------------------------------------------------ browser tabs */
export const Tabs: React.FC<K> = ({k, t}) => {
  const n = 30;
  const act = Math.floor(t * 9) % n;
  return (
    <g>
      <Bgd />
      <g transform={`translate(540 1000) scale(${1.15 + k * 0.1}) translate(-540 -1000)`}>
        <rect x={20} y={700} width={1040} height={700} rx={24} fill={C.bg2} stroke={C.dim} strokeWidth={3} />
        {range(n).map((i) => (
          <g key={i} transform={`translate(${30 + i * 34} 714)`}>
            <rect width={32} height={46} rx={8} fill={i === act ? C.pink : C.bg3} />
            <circle cx={16} cy={23} r={7} fill={i === act ? C.white : C.mute} opacity={0.7} />
          </g>
        ))}
        <Tx x={540} y={1060} s={120} w={800} c={C.head}>{`${n} TABS`}</Tx>
        <Tx x={540} y={1130} s={34} w={600} c={C.mute}>{`now on tab ${act + 1}`}</Tx>
      </g>
    </g>
  );
};

/* ------------------------------------------------ task board: the important task never moves (until it does) */
export const Board: React.FC<K & {mode: 'busy' | 'focus' | 'done'}> = ({k, t, mode}) => {
  const cols = ['TO DO', 'DOING', 'DONE'];
  const smalls = range(6).map((i) => {
    const f = mode === 'busy' ? (Math.floor(t * 3 + i * 0.7) % 2) : 0;
    return {i, col: f, y: 820 + i * 130};
  });
  const big = mode === 'busy' ? 0 : mode === 'focus' ? p(k, 0.1, 0.6, inOut) : 1 + p(k, 0.1, 0.6, inOut);
  const bx = lerp(70, 70 + 330 * Math.min(2, big), 1);
  return (
    <g>
      <Bgd />
      {cols.map((c, i) => (
        <g key={c}>
          <rect x={50 + i * 330} y={520} width={310} height={1300} rx={24} fill={C.bg2} stroke={C.dim} strokeWidth={2} />
          <Tx x={205 + i * 330} y={580} s={28} w={800} c={C.mute} ls={4}>{c}</Tx>
        </g>
      ))}
      {mode !== 'done' && smalls.map(({i, col, y}) => (
        <g key={i} transform={`translate(${70 + col * 330} ${y})`} opacity={mode === 'focus' ? 0.35 : 1}>
          <rect width={270} height={100} rx={16} fill={C.bg3} stroke={C.dim} strokeWidth={2} />
          <rect x={20} y={30} width={150 + hash(i) * 70} height={14} rx={7} fill={C.mute} />
          <rect x={20} y={58} width={90} height={12} rx={6} fill={C.dim} />
        </g>
      ))}
      <g transform={`translate(${bx} 640)`}>
        <rect width={270} height={150} rx={18} fill={C.plum} stroke={big >= 2 ? C.peach : C.pink} strokeWidth={4} />
        <Tx x={135} y={58} s={28} w={800} c={C.white}>Quarterly</Tx>
        <Tx x={135} y={94} s={28} w={800} c={C.white}>report</Tx>
        {mode === 'busy' && <Tx x={135} y={132} s={20} w={700} c={C.pink2} o={0.6 + 0.4 * Math.sin(t * 5)}>{`untouched · ${Math.floor(3 + k * 4)}h`}</Tx>}
        {big >= 1.9 && <Tx x={135} y={132} s={22} w={800} c={C.peach}>DONE ✓</Tx>}
      </g>
    </g>
  );
};

/* ------------------------------------------------ attention as light: scattered rays vs one beam */
export const Beam: React.FC<K & {focus: number}> = ({k, t, focus}) => {
  const f = clamp(focus);
  return (
    <g>
      <Bgd c={C.bg} o={0.15} />
      <g transform="translate(540 1720)">
        <circle r={70} fill="url(#bzGlow)" opacity={1} />
        <circle r={34} fill={C.head} />
      </g>
      {range(12).map((i) => {
        const tx = 120 + (i / 11) * 840;
        const ty = 640 + hash(i) * 380 + Math.sin(t * 3 + i) * 20;
        const x = lerp(tx, 540, f);
        const y = lerp(ty, 760, f);
        return (
          <g key={i}>
            <path d={`M 520 1700 L ${x - 6} ${y} L ${x + 6} ${y} L 560 1700 Z`} fill={C.lav} opacity={(1 - f) * 0.16 + f * 0.05} />
            <circle cx={tx} cy={ty} r={22} fill="none" stroke={C.mute} strokeWidth={3} opacity={1 - f} />
            <circle cx={tx} cy={ty} r={6} fill={C.lav} opacity={(1 - f) * 0.6} />
          </g>
        );
      })}
      {f > 0 && (
        <g>
          <path d="M 500 1700 L 470 760 L 610 760 L 580 1700 Z" fill="url(#bzGrad)" opacity={f * 0.55} />
          <circle cx={540} cy={760} r={110} fill="url(#bzPink)" opacity={f} />
          <circle cx={540} cy={760} r={60} fill={C.plum} stroke={C.pink2} strokeWidth={5} opacity={f} />
          <Tx x={540} y={770} s={22} w={800} c={C.white} o={f}>THE WORK</Tx>
        </g>
      )}
    </g>
  );
};

/* ------------------------------------------------ the guide's target */
export const Target: React.FC<K & {focus: number; label?: string}> = ({k, t, focus, label}) => (
  <g>
    <Bgd />
    <g transform={`translate(540 1120) scale(${1 + k * 0.06})`}>
      {[330, 260, 190, 120, 55].map((r, i) => <circle key={r} r={r} fill={i % 2 ? C.lil : C.deep} stroke={C.vio} strokeWidth={3} />)}
      {range(9).map((i) => {
        const at = i * 0.09;
        const s = clamp((k - at) / 0.1);
        const spread = lerp(320, 22, clamp(focus));
        const a = hash(i * 3) * Math.PI * 2;
        const r = spread * (0.5 + hash(i * 7) * 0.6);
        return <g key={i} opacity={s}><circle cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={16} fill={C.pink2} stroke={C.white} strokeWidth={3} /></g>;
      })}
    </g>
    {label && <Tx x={540} y={1580} s={44} w={800} c={C.head} ls={4} o={p(k, 0.4, 0.7)}>{label}</Tx>}
  </g>
);

/* ------------------------------------------------ activity vs progress */
export const Meters: React.FC<K & {act: number; prog: number}> = ({k, t, act, prog}) => {
  const a = lerp(0, act, inOut(k));
  const pr = lerp(0, prog, inOut(k));
  const row = (label: string, v: number, y: number, grad: string, c: string) => (
    <g transform={`translate(110 ${y})`}>
      <Tx x={0} y={0} s={40} w={800} c={C.mute} a="start" ls={6}>{label}</Tx>
      <rect x={0} y={30} width={860} height={90} rx={45} fill={C.bg2} stroke={C.dim} strokeWidth={3} />
      <rect x={0} y={30} width={Math.max(90, 860 * v / 100)} height={90} rx={45} fill={grad} />
      <Tx x={860} y={0} s={56} w={800} c={c} a="end">{`${Math.round(v)}%`}</Tx>
    </g>
  );
  return (
    <g>
      <Bgd />
      {row('ACTIVITY', a, 820, 'url(#bzVio)', C.lav)}
      {row('PROGRESS', pr, 1160, 'url(#bzGrad)', C.pink2)}
    </g>
  );
};

/* ------------------------------------------------ the day: fragments vs blocks */
export const Day: React.FC<K & {mode: 'frag' | 'block'}> = ({k, t, mode}) => {
  const hours = ['9', '10', '11', '12', '1', '2', '3', '4', '5'];
  return (
    <g>
      <Bgd />
      <Tx x={540} y={620} s={40} w={800} c={C.mute} ls={8}>{mode === 'frag' ? 'YOUR DAY' : 'A FOCUSED DAY'}</Tx>
      {hours.map((h, i) => <Tx key={h} x={120} y={760 + i * 120} s={30} w={600} c={C.dim} a="end">{h}</Tx>)}
      {mode === 'frag'
        ? range(60).map((i) => {
            const s = clamp(k * 70 - i);
            return <rect key={i} x={160 + (i % 6) * 140} y={735 + Math.floor(i / 6) * 108} width={120 * s} height={90} rx={10} fill={[C.vio, C.plum, C.lil, C.deep, C.pink][i % 5]} opacity={0.85} />;
          })
        : [[0, 3, 'Deep work: the report'], [3.4, 1, 'Messages (batched)'], [4.6, 3, 'Deep work: finish & ship']].map(([a, d, l], i) => {
            const s = p(k, i * 0.2, i * 0.2 + 0.35);
            return (
              <g key={i} transform={`translate(160 ${740 + (a as number) * 120})`}>
                <rect width={860 * s} height={(d as number) * 120 - 12} rx={18} fill={i === 1 ? C.bg3 : C.plum} stroke={i === 1 ? C.dim : C.pink} strokeWidth={3} />
                <Tx x={30} y={56} s={34} w={800} c={C.head} a="start" o={s}>{l as string}</Tx>
              </g>
            );
          })}
    </g>
  );
};

/* ------------------------------------------------ big counter */
export const Counter: React.FC<K & {label: string; from: number; to: number; c?: string}> = ({k, t, label, from, to, c = C.pink2}) => (
  <g>
    <Bgd glow="url(#bzPink)" o={0.2} />
    <g transform={`translate(540 1100) scale(${1 + k * 0.08})`}>
      <Tx x={0} y={0} s={280} w={800} c={c}>{Math.round(lerp(from, to, out(k))).toLocaleString('en-GB')}</Tx>
      <Tx x={0} y={110} s={44} w={700} c={C.mute} ls={6}>{label}</Tx>
    </g>
  </g>
);

/* ------------------------------------------------ kinetic type */
export const Type: React.FC<K & {word: string; strike?: boolean; grad?: boolean; size?: number; sub?: string}> = ({k, t, word, strike, grad, size = 180, sub}) => {
  const inK = snap(clamp(k / 0.35));
  const st = strike ? p(k, 0.45, 0.8, inOut) : 0;
  return (
    <g>
      <Bgd glow={grad ? 'url(#bzPink)' : 'url(#bzGlow)'} o={0.3} />
      <g transform={`translate(540 1100) scale(${0.85 + inK * 0.15 + k * 0.05})`}>
        <text fontFamily={'"Plus Jakarta Sans", sans-serif'} fontSize={size} fontWeight={800} textAnchor="middle" letterSpacing={-3}>
          {word.split('').map((ch, i) => <tspan key={i} fill={grad ? 'url(#bzGrad)' : C.head} opacity={clamp(k * 6 - i * 0.25)}>{ch}</tspan>)}
        </text>
        {strike && <rect x={-word.length * size * 0.3} y={-size * 0.36} width={word.length * size * 0.6 * st} height={size * 0.1} fill={C.hot} />}
        {sub && <Tx x={0} y={size * 0.55} s={44} w={600} c={C.mute} ls={6} o={p(k, 0.3, 0.6)}>{sub}</Tx>}
      </g>
    </g>
  );
};

/* ------------------------------------------------ prioritise: many tasks funnel to one */
export const Funnel: React.FC<K> = ({k, t}) => {
  const tasks = ['Reply to Sam', 'Tidy files', 'Check stats', 'Update deck', 'Quarterly report', 'Book call', 'Read thread', 'Fix typo'];
  return (
    <g>
      <Bgd />
      <path d="M 140 1080 L 940 1080 L 600 1440 L 600 1560 L 480 1560 L 480 1440 Z" fill={C.bg3} stroke={C.vio} strokeWidth={4} />
      {tasks.map((tk, i) => {
        const key = tk === 'Quarterly report';
        const f = p(k, i * 0.06, i * 0.06 + 0.5, inOut);
        const x0 = 180 + (i % 4) * 230;
        const y0 = 560 + Math.floor(i / 4) * 140;
        const x = key ? lerp(x0, 540, f) : lerp(x0, x0 + (x0 < 540 ? -400 : 400), p(k, 0.4, 0.9));
        const y = key ? lerp(y0, 1660, f) : y0 + p(k, 0.4, 0.9) * 200;
        return (
          <g key={tk} transform={`translate(${x} ${y})`} opacity={key ? 1 : 1 - p(k, 0.45, 0.9)}>
            <rect x={-tk.length * 9 - 26} y={-38} width={tk.length * 18 + 52} height={76} rx={18} fill={key ? C.plum : C.bg2} stroke={key ? C.pink : C.dim} strokeWidth={key ? 4 : 2} />
            <Tx x={0} y={10} s={28} w={key ? 800 : 600} c={key ? C.white : C.mute}>{tk}</Tx>
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------------------------ do not disturb */
export const DND: React.FC<K> = ({k, t}) => {
  const on = p(k, 0.1, 0.35, snap);
  return (
    <g>
      <Bgd />
      <g transform="translate(540 820)">
        <rect x={-210} y={-90} width={420} height={180} rx={90} fill={on > 0.5 ? C.vio : C.dim} />
        <circle cx={lerp(-120, 120, clamp(on))} cy={0} r={72} fill={C.white} />
        <Tx x={0} y={180} s={44} w={800} c={C.head} ls={4}>DO NOT DISTURB</Tx>
      </g>
      {range(7).map((i) => {
        const a = hash(i) * Math.PI - Math.PI;
        const d = lerp(520, 260, p(k, 0.2, 0.5)) + p(k, 0.5, 1) * 600;
        return (
          <g key={i} transform={`translate(${540 + Math.cos(a + i) * d} ${1350 + Math.sin(a + i) * d * 0.4})`} opacity={1 - p(k, 0.5, 0.9)}>
            <rect x={-60} y={-60} width={120} height={120} rx={28} fill={C.bg3} stroke={C.dim} strokeWidth={2} />
            <circle cx={36} cy={-36} r={20} fill={C.hot} />
          </g>
        );
      })}
      <g transform="translate(540 1350)"><circle r={200 * on} fill="none" stroke={C.pink} strokeWidth={6} opacity={0.8} /><circle r={90} fill={C.plum} opacity={on} /><path d="M -30 0 A 30 30 0 1 0 10 -28 A 24 24 0 1 1 -30 0" fill={C.peach} opacity={on} /></g>
    </g>
  );
};

/* ------------------------------------------------ one document, written with full attention */
export const Doc: React.FC<K & {p0: number; p1: number; timer?: boolean}> = ({k, t, p0, p1, timer = true}) => {
  const pr = lerp(p0, p1, k);
  const lines = Math.floor(pr * 14);
  return (
    <g>
      <Bgd o={0.2} />
      <g transform={`translate(540 1150) rotate(${-2 + k * 2}) scale(${1 + k * 0.05})`}>
        <rect x={-360} y={-560} width={720} height={1060} rx={20} fill={C.head} />
        <Tx x={-300} y={-470} s={44} w={800} c={C.bg} a="start">Quarterly report</Tx>
        {range(14).map((r) => <rect key={r} x={-300} y={-400 + r * 58} width={(r < lines ? 1 : r === lines ? (pr * 14) % 1 : 0) * (600 - hash(r) * 120)} height={14} rx={7} fill={C.bg} opacity={0.55} />)}
        <rect x={-300 + ((pr * 14) % 1) * (600 - hash(lines) * 120)} y={-408 + lines * 58} width={5} height={30} fill={C.vio} opacity={Math.sin(t * 8) > 0 ? 1 : 0} />
      </g>
      <g transform="translate(540 1780)">
        <rect x={-400} y={-16} width={800} height={32} rx={16} fill={C.bg2} />
        <rect x={-400} y={-16} width={800 * pr} height={32} rx={16} fill="url(#bzGrad)" />
        <Tx x={-400} y={-36} s={30} w={800} c={C.mute} a="start" ls={4}>PROGRESS</Tx>
        <Tx x={400} y={-36} s={30} w={800} c={C.pink2} a="end">{`${Math.round(pr * 100)}%`}</Tx>
      </g>
      {timer && <g transform="translate(860 520)"><circle r={80} fill={C.bg2} stroke={C.dim} strokeWidth={4} /><circle r={80} fill="none" stroke={C.pink} strokeWidth={8} strokeDasharray={503} strokeDashoffset={503 * pr} transform="rotate(-90)" /><Tx x={0} y={12} s={34} w={800}>{`${String(Math.floor(50 - pr * 50)).padStart(2, '0')}:00`}</Tx></g>}
    </g>
  );
};

/* ------------------------------------------------ split: fragmented | focused */
export const Split: React.FC<K> = ({k, t}) => (
  <g>
    <defs>
      <clipPath id="bzL"><rect x={0} y={0} width={540} height={H} /></clipPath>
      <clipPath id="bzR"><rect x={540} y={0} width={540} height={H} /></clipPath>
    </defs>
    <g clipPath="url(#bzL)"><g transform="translate(-270 0)"><Desktop k={k} t={t} n0={6} n1={9} /></g></g>
    <g clipPath="url(#bzR)"><g transform="translate(270 0)"><Doc k={k} t={t} p0={0.2} p1={0.45} timer={false} /></g></g>
    <rect x={536} y={0} width={8} height={H} fill={C.pink} />
    <Tx x={270} y={1880} s={32} w={800} c={C.mute} ls={4}>FRAGMENTED</Tx>
    <Tx x={810} y={1880} s={32} w={800} c={C.pink2} ls={4}>FOCUSED</Tx>
  </g>
);

/* ------------------------------------------------ myths struck out */
export const Myth: React.FC<K & {kind: 'day' | 'system'}> = ({k, t, kind}) => {
  const st = p(k, 0.5, 0.85, inOut);
  return (
    <g>
      <Bgd />
      {kind === 'day' ? (
        <g transform="translate(540 1100)">
          <circle r={300} fill={C.bg2} stroke={C.vio} strokeWidth={8} />
          {range(30).map((i) => <rect key={i} x={-3} y={-290} width={6} height={i % 5 ? 14 : 30} fill={i >= 24 ? C.hot : C.mute} transform={`rotate(${i * 12})`} />)}
          <rect x={-6} y={-260} width={12} height={270} rx={6} fill={C.pink} transform={`rotate(${k * 720})`} />
          <Tx x={0} y={120} s={70} w={800} c={C.head}>{`${Math.round(lerp(24, 30, k))} h`}</Tx>
          <Tx x={0} y={-370} s={40} w={800} c={C.mute} ls={6}>A LONGER DAY?</Tx>
        </g>
      ) : (
        <g>
          <Tx x={540} y={640} s={40} w={800} c={C.mute} ls={6}>ANOTHER SYSTEM?</Tx>
          {range(12).map((i) => <rect key={i} x={120 + (i % 4) * 220} y={760 + Math.floor(i / 4) * 260} width={180} height={120} rx={16} fill={C.bg3} stroke={C.vio} strokeWidth={3} opacity={clamp(k * 6 - i * 0.3)} />)}
          {range(14).map((i) => <line key={i} x1={210 + (i % 4) * 220} y1={880 + Math.floor((i % 12) / 4) * 260} x2={210 + ((i * 3) % 4) * 220} y2={760 + Math.floor(((i * 5) % 12) / 4) * 260} stroke={C.lil} strokeWidth={3} opacity={clamp(k * 5 - 1)} />)}
        </g>
      )}
      <line x1={140} y1={760} x2={140 + 800 * st} y2={760 + 760 * st} stroke={C.hot} strokeWidth={22} strokeLinecap="round" />
      <line x1={940} y1={760} x2={940 - 800 * st} y2={760 + 760 * st} stroke={C.hot} strokeWidth={22} strokeLinecap="round" opacity={st > 0 ? 1 : 0} />
    </g>
  );
};

/* ------------------------------------------------ results */
export const Results: React.FC<K & {n: number}> = ({k, t, n}) => {
  const items = ['Quarterly report', 'Client proposal', 'Launch plan'];
  return (
    <g>
      <Bgd glow="url(#bzPeach)" o={0.25} />
      <Tx x={540} y={620} s={44} w={800} c={C.mute} ls={8}>ACCOMPLISHED</Tx>
      {items.slice(0, n).map((it, i) => {
        const s = snap(clamp((k - i * 0.22) / 0.25));
        return (
          <g key={it} transform={`translate(540 ${780 + i * 220}) scale(${clamp(s)})`}>
            <Card x={-400} y={-80} w={800} h={160} r={26} fill={C.plum} stroke={C.pink}>
              <circle cx={-310} cy={0} r={44} fill={C.peach} />
              <path d="M -330 0 L -314 16 L -288 -14" fill="none" stroke={C.bg} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
              <Tx x={-240} y={14} s={44} w={800} a="start" c={C.white}>{it}</Tx>
            </Card>
          </g>
        );
      })}
      <path d={range(21).map((i) => `${i ? 'L' : 'M'} ${140 + i * 40} ${1720 - Math.pow(i / 20, 1.6) * 300 * p(k, 0.3, 1)}`).join(' ')} fill="none" stroke="url(#bzGrad)" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/* ------------------------------------------------ ledger: busy hours vs things done */
export const Ledger: React.FC<K> = ({k, t}) => (
  <g>
    <Bgd />
    <Card x={90} y={640} w={900} h={340} r={28} fill={C.bg2} stroke={C.dim}>
      <Tx x={140} y={730} s={36} w={800} c={C.mute} a="start" ls={4}>HOURS BUSY</Tx>
      <Tx x={940} y={880} s={150} w={800} c={C.mute} a="end">11</Tx>
      <rect x={140} y={820 - 10} width={800 * p(k, 0.35, 0.6, inOut)} height={20} fill={C.hot} />
    </Card>
    <g opacity={p(k, 0.5, 0.75)} transform={`translate(0 ${(1 - p(k, 0.5, 0.75)) * 40})`}>
      <Card x={90} y={1060} w={900} h={340} r={28} fill={C.plum} stroke={C.pink}>
        <Tx x={140} y={1150} s={36} w={800} c={C.pink2} a="start" ls={4}>WORK THAT MATTERS, DONE</Tx>
        <Tx x={940} y={1300} s={150} w={800} c={C.peach} a="end">3</Tx>
      </Card>
    </g>
  </g>
);

/* ------------------------------------------------ peach sunset: clarity and calm */
export const Sunset: React.FC<K & {rise?: number}> = ({k, t, rise = 0}) => {
  const sy = 1200 - rise * 200 - k * 60;
  return (
    <g>
      <defs><linearGradient id="bzSky" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor={C.bg} /><stop offset={0.45} stopColor={C.deep} /><stop offset={0.75} stopColor={C.plum2} /><stop offset={1} stopColor={C.peach} /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#bzSky)" />
      {range(50).map((i) => <circle key={i} cx={hash(i) * W} cy={hash(i + 9) * 800} r={hash(i + 3) * 2 + 0.5} fill={C.white} opacity={0.5} />)}
      <circle cx={540} cy={sy} r={520} fill="url(#bzPeach)" />
      <circle cx={540} cy={sy} r={170} fill="url(#bzSun)" />
      <g transform={`translate(540 1420) scale(${1 + k * 0.05}) translate(-540 -1420)`}>
        {range(13).map((i) => {
          const bw = 70 + hash(i * 5) * 70;
          const bh = 120 + hash(i * 9) * 300;
          return <rect key={i} x={i * 88 - 30} y={1420 - bh} width={bw} height={bh + 600} fill={C.bg} />;
        })}
        {range(40).map((i) => <rect key={`w${i}`} x={hash(i) * 1060} y={1300 + hash(i + 2) * 200} width={10} height={14} fill={C.peach} opacity={0.6} />)}
      </g>
    </g>
  );
};
