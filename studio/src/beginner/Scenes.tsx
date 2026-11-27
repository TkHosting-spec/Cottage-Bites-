import React from 'react';
import {C, Card, Pill, Ring, Self, Tx, cam, camT, clamp, hash, inOut, kf, lerp, out, p, range, spring1} from './kit';

const FLOOR = 1520;

/** The unfamiliar challenge: a tall navy door in the guide's blues. open 0..1 */
const Door: React.FC<{t: number; open?: number; label?: string; lo?: number}> = ({t, open = 0, label = 'NEW SKILL', lo = 1}) => {
  const x = 650;
  const y = 760;
  const w = 280;
  const h = FLOOR - y;
  const leaf = w * (1 - 0.82 * open);
  return (
    <g>
      {open > 0 && <ellipse cx={x + w / 2} cy={y + h * 0.55} rx={420 * (0.6 + open)} ry={560 * (0.6 + open)} fill="url(#bgLight)" opacity={open} />}
      <rect x={x - 18} y={y - 18} width={w + 36} height={h + 18} rx={10} fill={C.white} stroke={C.line} strokeWidth={3} />
      <rect x={x} y={y} width={w} height={h} fill={open > 0 ? '#FFFFFF' : C.b1} />
      {open > 0 && <rect x={x} y={y} width={w} height={h} fill="url(#bgBlueV)" opacity={0.08 * (1 - open)} />}
      {open > 0 && range(5).map((i) => (
        <path key={i} d={`M ${x + 30 + i * 55} ${FLOOR} L ${x - 260 + i * 150} ${FLOOR + 420} L ${x - 180 + i * 150} ${FLOOR + 420} L ${x + 60 + i * 55} ${FLOOR} Z`} fill="#FFFFFF" opacity={open * 0.5} />
      ))}
      <g transform={`translate(${x} ${y})`}>
        <path d={`M 0 0 L ${leaf} ${70 * open} L ${leaf} ${h - 40 * open} L 0 ${h} Z`} fill="url(#bgDoor)" stroke={C.b2} strokeWidth={2} />
        {open > 0 && <path d={`M 0 0 L ${leaf} ${70 * open} L ${leaf} ${h - 40 * open} L 0 ${h} Z`} fill={C.b3} opacity={open * 0.35} />}
        {leaf > 60 && <circle cx={leaf - 34} cy={h * 0.52} r={9} fill={C.line} />}
        {leaf > 120 && range(3).map((i) => <rect key={i} x={26} y={60 + i * 220} width={leaf - 52} height={170} rx={6} fill="none" stroke={C.b3} strokeWidth={2} opacity={0.45} />)}
      </g>
      <Pill x={x + w / 2} y={y - 70} label={label} s={24} o={lo} />
      <ellipse cx={x + w / 2} cy={FLOOR + 6} rx={w * 0.8} ry={16} fill="url(#bgShade)" />
    </g>
  );
};

const Floor: React.FC<{x0?: number; x1?: number}> = ({x0 = -800, x1 = 2200}) => (
  <g>
    <rect x={x0} y={FLOOR} width={x1 - x0} height={900} fill="url(#bgFloor)" />
    <line x1={x0} y1={FLOOR} x2={x1} y2={FLOOR} stroke={C.line} strokeWidth={3} />
    {range(30).map((i) => <line key={i} x1={x0 + i * 120} y1={FLOOR + 4} x2={x0 + i * 120 - 260} y2={FLOOR + 600} stroke={C.line2} strokeWidth={1.5} opacity={0.6} />)}
  </g>
);

const StartLine: React.FC<{x: number; o?: number; glow?: number}> = ({x, o = 1, glow = 0}) => (
  <g opacity={o}>
    <line x1={x} y1={FLOOR - 230} x2={x} y2={FLOOR} stroke={C.b3} strokeWidth={4} strokeDasharray="14 12" />
    <ellipse cx={x} cy={FLOOR + 30} rx={150} ry={22} fill="none" stroke={C.b3} strokeWidth={3} strokeDasharray="12 10" opacity={0.7} />
    <Pill x={x} y={FLOOR - 270} label="START" s={20} fill={glow > 0 ? C.b3 : C.white} c={glow > 0 ? C.white : C.b2} />
  </g>
);

/* ----------------------------------------------------------------- S1 · 0–9: the unfamiliar challenge */
export const S1: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[0, 620, 1080, 1.05], [3.2, 580, 1100, 1.15], [8.8, 470, 1130, 1.3]]);
  const sx = kf(t, [0, 2.6, 3.4, 9], [-120, 310, 330, 300], out);
  const maskIn = p(t, 3.4, 4.3);
  const maskOut = p(t, 7.4, 8.3, inOut);
  const mask = maskIn * (1 - maskOut);
  const tag = p(t, 5.6, 6.2);
  const shove = p(t, 6.9, 7.8, inOut);
  return (
    <g transform={camT(c, t)}>
      <Floor />
      <Door t={t} lo={p(t, 0.6, 1.4)} />
      {/* the "beginner" tag the self would rather hide */}
      {tag > 0 && (
        <g transform={`translate(${lerp(300, 120, shove)} ${lerp(1290, 1180, shove) - (1 - tag) * 30}) rotate(${-8 + shove * -14})`} opacity={tag * (1 - p(t, 7.8, 8.5))}>
          <line x1={0} y1={40} x2={0} y2={90} stroke={C.line} strokeWidth={3} />
          <Pill x={0} y={20} label="BEGINNER" s={22} fill={C.card} c={C.b2} />
        </g>
      )}
      <Self x={sx} y={FLOOR - 40} t={t} conf={0.45 - mask * 0.15} shake={p(t, 2.6, 3.0) * (1 - mask) * 0.6} />
      {/* the mask: performing capability */}
      {mask > 0 && (
        <g transform={`translate(${sx - 120 - maskOut * 60} ${FLOOR - 150 + (1 - maskIn) * 160 - maskOut * 120}) rotate(${-maskOut * 10})`} opacity={mask}>
          <Card x={0} y={0} w={240} h={140} r={16} fill={C.navy} stroke={C.b2}>
            <Tx x={120} y={62} s={26} w={800} c={C.white} ls={1}>I’VE GOT</Tx>
            <Tx x={120} y={98} s={26} w={800} c={C.white} ls={1}>THIS.</Tx>
          </Card>
        </g>
      )}
    </g>
  );
};

/* ----------------------------------------------------------------- S2 · 9–19: hesitation */
const Doubt: React.FC<{x: number; y: number; at: number; t: number; lines: string[]; w?: number}> = ({x, y, at, t, lines, w = 400}) => {
  const k = spring1(t, at, 0.8);
  if (t < at) return null;
  const h = 70 + lines.length * 46;
  return (
    <g transform={`translate(${x} ${y - (1 - clamp(k)) * 80}) rotate(${(hash(at) - 0.5) * 6})`} opacity={clamp((t - at) / 0.25)}>
      <Card x={-w / 2} y={0} w={w} h={h} r={20} fill={C.white} stroke={C.line}>
        <circle cx={-w / 2 + 40} cy={44} r={14} fill="none" stroke={C.b3} strokeWidth={3} />
        <Tx x={-w / 2 + 40} y={52} s={20} w={800} c={C.b3}>?</Tx>
        {lines.map((l, i) => <Tx key={i} x={-w / 2 + 70} y={56 + i * 46} s={34} w={700} c={C.navy} a="start">{l}</Tx>)}
      </Card>
    </g>
  );
};

export const S2: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[8.85, 470, 1120, 1.3], [12.2, 470, 1110, 1.2], [16.4, 500, 1060, 0.92], [19.2, 470, 1080, 1.0]]);
  const step = kf(t, [9, 10.4, 11.6], [0, 1, 0], inOut);
  const back = p(t, 12.5, 13.2) * 50 + p(t, 14.3, 15.0) * 60 + p(t, 16.5, 17.2) * 60 + p(t, 17.6, 19.0, inOut) * 90;
  const sx = 400 + step * 110 - back;
  const r = 34 - p(t, 12.5, 13) * 3 - p(t, 14.3, 14.8) * 3 - p(t, 16.5, 17) * 4;
  const watchers = p(t, 14.3, 15.6);
  const exit = p(t, 17.3, 18.0);
  return (
    <g transform={camT(c, t)}>
      <Floor />
      <StartLine x={560} />
      {/* watchers: the imagined audience, rings that turn toward the self */}
      {range(14).map((i) => {
        const a = Math.PI * (0.98 + (i / 13) * 1.04);
        const R = 560 + hash(i) * 120;
        const wx = 460 + Math.cos(a) * R;
        const wy = 1250 + Math.sin(a) * R * 0.75;
        const k = clamp(watchers * 1.6 - (i / 14) * 0.6);
        const look = Math.atan2(FLOOR - 40 - wy, sx - wx);
        return (
          <g key={i} transform={`translate(${wx} ${wy}) scale(${k})`} opacity={k * 0.9}>
            <circle r={26} fill={C.white} stroke={C.line} strokeWidth={3} />
            <circle cx={Math.cos(look) * 10} cy={Math.sin(look) * 10} r={9} fill={C.b1} />
          </g>
        );
      })}
      <Doubt x={260} y={720} at={12.5} t={t} lines={['What if', 'I fail?']} w={330} />
      <Doubt x={760} y={860} at={14.3} t={t} lines={['What if', 'people notice?']} w={420} />
      <Doubt x={470} y={1010} at={16.5} t={t} lines={['What if I’m not', 'good enough?']} w={470} />
      {/* the way out glows */}
      <g transform="translate(70 1290)" opacity={exit}>
        <rect x={-70} y={-48} width={170} height={96} rx={14} fill={C.white} stroke={C.b3} strokeWidth={3} />
        <path d="M 46 0 L -30 0 M -6 -22 L -32 0 L -6 22" fill="none" stroke={C.b3} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <Tx x={15} y={-62} s={20} w={800} c={C.b3} ls={3}>WALK AWAY</Tx>
        <circle r={160} fill="url(#bgGlow)" opacity={0.5 + Math.sin(t * 6) * 0.2} />
      </g>
      <Self x={sx} y={FLOOR - 40} t={t} r={r} conf={0.4 - back / 900} shake={clamp(back / 120) * 0.8} />
    </g>
  );
};

/* ----------------------------------------------------------------- S3 · 19–30: waiting vs beginning */
export const S3: React.FC<{t: number}> = ({t}) => {
  const go = p(t, 26.4, 29.4, inOut);
  const sx = lerp(360, 820, go);
  const c = cam(t, [[18.85, 480, 1080, 1.0], [22.4, 470, 1110, 1.12], [26.2, 520, 1110, 1.1], [30.1, 700, 1100, 1.12]]);
  const swap = p(t, 25.4, 26.0);
  const ready = kf(t, [19.4, 21, 22.6, 25.4], [0, 0.11, 0.14, 0.14]) * (1 - swap);
  const exp = clamp((sx - 560) / 260);
  const day = Math.round(kf(t, [19.4, 25.2], [1, 214], (x) => x * x));
  const steps = range(9).filter((i) => 560 + i * 34 < sx);
  return (
    <g transform={camT(c, t)}>
      <Floor />
      <StartLine x={560} glow={go > 0 ? 1 : 0} />
      <Ring x={560} y={FLOOR - 40} r={90} t={t} at={27.0} />
      {/* the readiness meter that never fills — until it measures experience */}
      <g transform={`translate(${lerp(170, 360, go)} 760)`}>
        <Card x={0} y={0} w={560} h={210} r={22} fill={C.white} stroke={C.line2}>
          <Tx x={36} y={62} s={26} w={800} c={C.slate} a="start" ls={3} o={1 - swap}>FEELING READY</Tx>
          <Tx x={36} y={62} s={26} w={800} c={C.b3} a="start" ls={3} o={swap}>EXPERIENCE</Tx>
          <rect x={36} y={96} width={488} height={30} rx={15} fill={C.bg2} stroke={C.line2} strokeWidth={2} />
          <rect x={36} y={96} width={Math.max(30, 488 * Math.max(ready, exp))} height={30} rx={15} fill="url(#bgBlue)" opacity={ready > 0 || exp > 0 ? 1 : 0} />
          <Tx x={36} y={174} s={24} w={600} c={C.mute} a="start" o={1 - swap}>{`Day ${day} of waiting`}</Tx>
          <Tx x={36} y={174} s={24} w={700} c={C.b2} a="start" o={swap}>{exp > 0 ? `${Math.round(exp * 100)}% · built by doing` : 'Starts at the first step'}</Tx>
          {/* clock */}
          <g transform="translate(486 160)" opacity={1 - swap}>
            <circle r={26} fill="none" stroke={C.line} strokeWidth={3} />
            <line x1={0} y1={0} x2={Math.sin(t * 4) * 18} y2={-Math.cos(t * 4) * 18} stroke={C.b2} strokeWidth={3} strokeLinecap="round" />
            <line x1={0} y1={0} x2={Math.sin(t * 0.4) * 12} y2={-Math.cos(t * 0.4) * 12} stroke={C.b2} strokeWidth={4} strokeLinecap="round" />
          </g>
        </Card>
      </g>
      {/* footsteps of experience */}
      {steps.map((i) => <circle key={i} cx={575 + i * 34} cy={FLOOR + 22 + (i % 2) * 14} r={7} fill={C.b3} opacity={0.55} />)}
      <Self x={sx} y={FLOOR - 40} t={t} r={30 + go * 4} conf={0.3 + go * 0.35} />
    </g>
  );
};

/* ----------------------------------------------------------------- S4 · 30–41: every skilled person was a beginner */
const Lane: React.FC<{y: number; t: number; label: string; at: number; kind: number}> = ({y, t, label, at, kind}) => {
  const q = p(t, at, at + 5.6, inOut);
  const o = p(t, at - 0.6, at);
  const attempt = Math.max(1, Math.round(q * q * 1000));
  const X0 = 110;
  const X1 = 970;
  return (
    <g transform={`translate(0 ${y + (1 - o) * 40})`} opacity={o}>
      <Card x={70} y={0} w={940} h={250} r={24} fill={C.white} stroke={C.line2} />
      <Pill x={70 + label.length * 9 + 64} y={38} label={label} s={18} />
      {/* visual */}
      <g transform="translate(0 0)">
        {kind === 0 && (() => {
          // physical skill: throws converge on the target
          const tx = 840;
          const ty = 120;
          return (
            <g>
              <circle cx={tx} cy={ty} r={30} fill="none" stroke={C.b2} strokeWidth={4} />
              <circle cx={tx} cy={ty} r={12} fill={C.b3} />
              {range(6).map((k) => {
                const qq = clamp(q - (5 - k) * 0.06);
                const err = (1 - qq) * (hash(k + attempt * 0.01) - 0.5) * 220;
                const ex = tx + err * 0.6;
                const ey = ty + err * 0.5;
                return <path key={k} d={`M 160 200 Q ${(160 + ex) / 2} ${-20 - qq * 30} ${ex} ${ey}`} fill="none" stroke={k === 5 ? C.b3 : C.line} strokeWidth={k === 5 ? 4 : 2} strokeDasharray={k === 5 ? 'none' : '6 8'} opacity={0.35 + k * 0.12} />;
              })}
            </g>
          );
        })()}
        {kind === 1 && (
          // presentation: a slide that tidies itself; filler words fade
          <g>
            <rect x={600} y={70} width={330} height={150} rx={10} fill={C.bg2} stroke={C.line} strokeWidth={2} />
            {range(4).map((k) => <rect key={k} x={624 + (1 - q) * (hash(k) - 0.5) * 60} y={94 + k * 30 + (1 - q) * (hash(k + 9) - 0.5) * 18} width={(k === 0 ? 200 : 260 - k * 30) * (0.7 + q * 0.3)} height={k === 0 ? 16 : 10} rx={5} fill={k === 0 ? C.b2 : C.line} transform={`rotate(${(1 - q) * (hash(k + 3) - 0.5) * 10} 760 140)`} />)}
            {['um…', 'uh…', 'so…'].map((w, k) => <Tx key={w} x={200 + k * 120} y={150 + (k % 2) * 30} s={28} w={600} c={C.mute} o={(1 - q) * 0.9}>{w}</Tx>)}
            <Tx x={300} y={160} s={28} w={700} c={C.b2} o={q}>clear and calm</Tx>
          </g>
        )}
        {kind === 2 && (
          // creative work: a shaky stroke becomes a confident one
          <path d={range(41).map((k) => {
            const xx = 150 + k * 20;
            const yy = 140 + Math.sin(k * 0.32) * 46 + (1 - q) * (hash(k * 3.1 + Math.floor(t * 8)) - 0.5) * 50;
            return `${k ? 'L' : 'M'} ${xx} ${yy}`;
          }).join(' ')} fill="none" stroke={C.b3} strokeWidth={5 + q * 2} strokeLinecap="round" strokeLinejoin="round" />
        )}
        {kind === 3 && (() => {
          // new language: scrambled words fall into order
          const words = ['I', 'can', 'say', 'this', 'now.'];
          const order = [3, 0, 4, 1, 2];
          let acc = 160;
          return words.map((w, k) => {
            const ww = w.length * 22 + 40;
            const fx = acc;
            acc += ww + 14;
            const sx0 = 160 + order[k] * 150;
            const sy0 = 90 + (hash(k) - 0.5) * 60;
            const x = lerp(sx0, fx, q);
            const yy = lerp(sy0, 110, q);
            return (
              <g key={w} transform={`translate(${x} ${yy}) rotate(${(1 - q) * (hash(k + 5) - 0.5) * 24})`}>
                <rect width={ww} height={56} rx={12} fill={q > 0.95 ? C.card : C.bg2} stroke={C.line} strokeWidth={2} />
                <Tx x={ww / 2} y={38} s={28} w={700} c={C.navy}>{w}</Tx>
              </g>
            );
          });
        })()}
      </g>
      {/* attempts timeline with the self as playhead */}
      <line x1={X0} y1={222} x2={X1} y2={222} stroke={C.line2} strokeWidth={4} strokeLinecap="round" />
      <line x1={X0} y1={222} x2={lerp(X0, X1, q)} y2={222} stroke="url(#bgBlue)" strokeWidth={4} strokeLinecap="round" />
      <circle cx={lerp(X0, X1, q)} cy={222} r={11} fill="url(#bgSelf)" />
      <Tx x={X1} y={204} s={18} w={700} c={C.mute} a="end" ls={1}>{`ATTEMPT ${attempt.toLocaleString('en-GB')}`}</Tx>
    </g>
  );
};

export const S4: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[29.95, 540, 660, 1.45], [33.4, 540, 1000, 0.98], [41.2, 540, 1030, 1.02]]);
  const stamp = (label: string, at: number, x: number, y: number, rot: number) => {
    const k = spring1(t, at, 0.6);
    if (t < at) return null;
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.6 - 0.6 * clamp(k)})`} opacity={clamp((t - at) / 0.15)}>
        <rect x={-label.length * 17 - 34} y={-46} width={label.length * 34 + 68} height={92} rx={14} fill={C.navy} />
        <Tx x={0} y={14} s={40} w={800} c={C.white} ls={4}>{label}</Tx>
      </g>
    );
  };
  return (
    <g transform={camT(c, t, 4)}>
      <Lane y={520} t={t} label="PHYSICAL SKILL" at={30.4} kind={0} />
      <Lane y={800} t={t} label="PRESENTATION" at={31.4} kind={1} />
      <Lane y={1080} t={t} label="CREATIVE WORK" at={32.2} kind={2} />
      <Lane y={1360} t={t} label="NEW LANGUAGE" at={33.0} kind={3} />
      {stamp('MISTAKES', 36.6, 330, 1690, -4)}
      {stamp('REPETITION', 37.5, 720, 1760, 3)}
      {stamp('FIRST ATTEMPTS', 38.8, 540, 1850, -2)}
    </g>
  );
};

/* ----------------------------------------------------------------- S5 · 41–53: mistakes are information */
const SHOTS: [number, number, number, string][] = [
  [41.9, 210, -170, 'TOO HIGH'], [43.1, -230, 60, 'TOO LEFT'], [44.4, 150, 120, 'TOO LOW'], [45.7, -90, -80, 'CLOSER'],
  [46.9, 60, 40, 'CLOSER'], [48.1, -30, -22, 'ALMOST'], [49.3, 12, 8, ''], [50.5, 0, 0, ''],
];
export const S5: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[40.9, 540, 1150, 0.9], [44.6, 540, 1120, 1.0], [50.4, 540, 1080, 1.12], [53.2, 540, 1100, 1.06]]);
  const TX = 540;
  const TY = 1060;
  const flip = p(t, 44.7, 45.3, inOut);
  const meter = (label: string, at: number, i: number) => {
    const k = p(t, at, at + 1.2);
    const o = p(t, at - 0.4, at);
    return (
      <g key={label} transform={`translate(${130 + i * 280} 1500)`} opacity={o}>
        <Card x={0} y={0} w={260} h={110} r={18} fill={C.white} stroke={C.line2}>
          <Tx x={22} y={44} s={20} w={800} c={C.b2} a="start" ls={2}>{label}</Tx>
          <rect x={22} y={66} width={216} height={18} rx={9} fill={C.bg2} />
          <rect x={22} y={66} width={Math.max(18, 216 * k)} height={18} rx={9} fill="url(#bgBlue)" />
        </Card>
      </g>
    );
  };
  return (
    <g transform={camT(c, t)}>
      {/* target */}
      {[260, 200, 140, 80, 30].map((r, i) => <circle key={r} cx={TX} cy={TY} r={r} fill={i % 2 ? C.white : C.bg2} stroke={i === 4 ? C.b2 : C.line} strokeWidth={i === 4 ? 4 : 2.5} />)}
      <circle cx={TX} cy={TY} r={12} fill={C.b2} />
      {SHOTS.map(([at, dx, dy, lab], i) => {
        if (t < at) return null;
        const fly = p(t, at, at + 0.45, inOut);
        const sx = lerp(540, TX + dx, fly);
        const sy = lerp(1740, TY + dy, fly) - Math.sin(fly * Math.PI) * 120;
        const fade = i < SHOTS.length - 1 ? 1 - p(t, SHOTS[i + 1][0] + 0.8, SHOTS[i + 1][0] + 1.6) * 0.6 : 1;
        const hit = i >= 6;
        return (
          <g key={i} opacity={fade}>
            <circle cx={sx} cy={sy} r={hit ? 16 : 13} fill={hit ? 'url(#bgSelf)' : C.white} stroke={C.b3} strokeWidth={3} />
            {fly >= 1 && lab && (
              <g transform={`translate(${TX + dx + (dx >= 0 ? 30 : -30)} ${TY + dy - 26})`} opacity={p(t, at + 0.45, at + 0.7)}>
                <rect x={dx >= 0 ? 0 : -lab.length * 15 - 28} y={-24} width={lab.length * 15 + 28} height={40} rx={10} fill={C.navy} />
                <Tx x={dx >= 0 ? (lab.length * 15 + 28) / 2 : -(lab.length * 15 + 28) / 2} y={4} s={18} w={800} c={C.white} ls={1.5}>{lab}</Tx>
              </g>
            )}
            {fly >= 1 && i < 6 && (
              <path d={`M ${TX + dx * 0.85} ${TY + dy * 0.85} L ${TX + dx * 0.45} ${TY + dy * 0.45}`} stroke={C.b3} strokeWidth={3} strokeDasharray="6 6" opacity={p(t, at + 0.6, at + 0.9) * 0.8} markerEnd="" />
            )}
          </g>
        );
      })}
      <Ring x={TX} y={TY} r={60} t={t} at={50.95} />
      <Ring x={TX} y={TY} r={120} t={t} at={51.15} />
      {/* MISTAKE → INFORMATION */}
      <g transform={`translate(540 640) scale(${Math.abs(Math.cos(flip * Math.PI))} 1)`} opacity={p(t, 41.4, 41.9)}>
        <Card x={-230} y={-60} w={460} h={120} r={22} fill={flip < 0.5 ? C.white : C.navy} stroke={flip < 0.5 ? C.line : C.b2}>
          <Tx x={0} y={14} s={40} w={800} c={flip < 0.5 ? C.slate : C.white} ls={4}>{flip < 0.5 ? 'MISTAKE' : 'INFORMATION'}</Tx>
        </Card>
      </g>
      {meter('ADJUST', 46.9, 0)}
      {meter('PRACTISE', 48.1, 1)}
      {meter('IMPROVE', 49.6, 2)}
      <Self x={540} y={1740} t={t} r={32} conf={0.55 + p(t, 46, 52) * 0.35} />
    </g>
  );
};

/* ----------------------------------------------------------------- S6 · 53–63: stay a beginner long enough */
const curve = (u: number) => {
  // long low plateau, then a rise: capability over time
  const plateau = 0.08 + u * 0.12;
  const rise = 1 / (1 + Math.exp(-(u - 0.68) * 14));
  return plateau * (1 - rise) + (0.2 + 0.75 * (u - 0.45) / 0.55) * rise;
};
export const S6: React.FC<{t: number}> = ({t}) => {
  const X0 = 170;
  const X1 = 930;
  const Y0 = 1400;
  const Y1 = 640;
  const pt = (u: number) => [lerp(X0, X1, u), lerp(Y0, Y1, clamp(curve(u)))];
  const u = kf(t, [53.6, 59.6, 61.9], [0, 0.6, 1], (x) => x);
  const draw = clamp(u);
  const [sx, sy] = pt(draw);
  const c = cam(t, [[52.95, 540, 1060, 0.95], [56.0, 420, 1180, 1.18], [59.6, 640, 1080, 1.12], [62.0, 700, 940, 1.04], [63.3, 640, 1000, 0.98]]);
  const path = range(81).filter((i) => i / 80 <= draw).map((i) => {
    const [x, y] = pt(i / 80);
    return `${i ? 'L' : 'M'} ${x} ${y}`;
  }).join(' ');
  return (
    <g transform={camT(c, t)}>
      <Card x={80} y={520} w={920} h={1020} r={30} fill={C.white} stroke={C.line2} />
      <line x1={X0} y1={Y0} x2={X1 + 20} y2={Y0} stroke={C.line} strokeWidth={3} />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 40} stroke={C.line} strokeWidth={3} />
      <Tx x={X1} y={Y0 + 54} s={22} w={800} c={C.mute} a="end" ls={3}>TIME</Tx>
      <Tx x={X0 - 10} y={Y1 - 60} s={22} w={800} c={C.mute} a="start" ls={3}>CAPABILITY</Tx>
      {/* the beginner stretch */}
      <g opacity={p(t, 56.8, 57.6)}>
        <rect x={X0 + 4} y={Y0 - 260} width={(X1 - X0) * 0.56} height={256} fill={C.bg2} opacity={0.9} />
        <Tx x={X0 + (X1 - X0) * 0.28} y={Y0 - 200} s={22} w={800} c={C.b2} ls={3}>THE BEGINNER STRETCH</Tx>
        <Tx x={X0 + (X1 - X0) * 0.28} y={Y0 - 166} s={20} w={600} c={C.slate}>stay here long enough</Tx>
      </g>
      <path d={path} fill="none" stroke="url(#bgBlue)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <g opacity={p(t, 53.8, 54.4) * (1 - p(t, 56.6, 57.2))}>
        <rect x={X0 + 30} y={Y0 - 150} width={300} height={56} rx={12} fill={C.navy} />
        <Tx x={X0 + 180} y={Y0 - 113} s={20} w={800} c={C.white} ls={1.5}>DAY 1: NOT IMPRESSIVE</Tx>
      </g>
      <g opacity={p(t, 61.7, 62.3)} transform={`translate(${X1 - 60} ${Y1 - 10})`}>
        <Pill x={0} y={-60} label="CAPABLE" s={24} fill={C.b3} c={C.white} stroke={C.b3} />
      </g>
      <Ring x={pt(1)[0]} y={pt(1)[1]} r={60} t={t} at={61.95} />
      <Self x={sx} y={sy - 30} t={t} r={26 + draw * 8} conf={0.45 + draw * 0.5} />
    </g>
  );
};

/* ----------------------------------------------------------------- S7 · 63–70: back to the door, with self-trust */
export const S7: React.FC<{t: number}> = ({t}) => {
  const c = cam(t, [[62.95, 520, 1100, 1.05], [66.4, 640, 1110, 1.15], [70, 780, 1120, 1.35]]);
  const open = p(t, 63.6, 65.4, inOut);
  const sx = kf(t, [63.2, 65.0, 67.6], [300, 470, 790], inOut);
  const relabel = p(t, 64.6, 65.0);
  const tagFade = 1 - p(t, 67.4, 68.0);
  return (
    <g transform={camT(c, t)}>
      <Floor />
      <Door t={t} open={open} label="NEW SKILL" />
      <g transform={`translate(${sx - 6} ${FLOOR - 150})`} opacity={p(t, 63.6, 64.1) * tagFade}>
        <line x1={0} y1={30} x2={0} y2={70} stroke={C.line} strokeWidth={3} />
        <Pill x={0} y={10} label="BEGINNER" s={20} fill={C.card} c={C.b2} o={1 - relabel} />
        <Pill x={0} y={10} label="LEARNING" s={20} fill={C.b3} c={C.white} stroke={C.b3} o={relabel} />
      </g>
      <Ring x={sx} y={FLOOR - 40} r={80} t={t} at={65.0} />
      <Self x={sx} y={FLOOR - 40} t={t} r={36} conf={0.95} />
      <rect x={-1000} y={-1000} width={4000} height={4000} fill="#FFFFFF" opacity={p(t, 68.8, 70, inOut) * 0.28} />
    </g>
  );
};
