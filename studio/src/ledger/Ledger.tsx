import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import T from './timeline.json';

/**
 * THE INVISIBLE LEDGER — motion-graphics essay for the Millionaire Mindset guide.
 * Style (after the client's references): thin glowing line art + few-word kinetic type on charcoal, in the guide's
 * palette: charcoal #1B1C1D, graphite #373839, metallic gold #AE8625 → #D2AC47 → #F6ED88, highlight #F2E782,
 * text #E9E8E2; serif headings (Prata, as in the guide). No human figures.
 */
const C = {bg: '#1B1C1D', card: '#373839', g0: '#AE8625', g1: '#D2AC47', g2: '#F6ED88', hi: '#F2E782', text: '#E9E8E2', dim: '#8B8A84'};
const Q = T.cues;
const W = 1080;
const H = 1920;

// ------------------------------------------------------------------ helpers
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, b: number, e = out) => e(clamp((t - a) / (b - a)));
/** visible window with fades */
const win = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) => Math.min(p(t, a, a + fi, out), 1 - p(t, b - fo, b, inOut));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** a path that draws itself on between a and b */
const Draw: React.FC<{d: string; t: number; a: number; b: number; len?: number; w?: number; color?: string; fill?: string; glow?: boolean; op?: number}> = ({d, t, a, b, len = 3000, w = 4, color = C.g1, fill = 'none', glow = true, op = 1}) => {
  const k = p(t, a, b, inOut);
  if (k <= 0) return null;
  return (
    <path d={d} fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} filter={glow ? 'url(#glow)' : undefined} opacity={op} />
  );
};

/** kinetic headline: words rise + unblur one by one */
const Words: React.FC<{text: string; t: number; at: number; y: number; size?: number; serif?: boolean; color?: string; gold?: string[]; out?: number; stagger?: number; track?: number}> = ({text, t, at, y, size = 76, serif = true, color = C.text, gold = [], out: o = 1e9, stagger = 0.12, track = 0.04}) => {
  const words = text.split(' ');
  const vis = 1 - p(t, o, o + 0.45, inOut);
  if (t < at - 0.05 || vis <= 0) return null;
  return (
    <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: serif ? 'Prata, serif' : 'Raleway, sans-serif', fontWeight: serif ? 400 : 600, fontSize: size, letterSpacing: `${track}em`, lineHeight: 1.18, color, opacity: vis}}>
      {words.map((w, i) => {
        const k = p(t, at + i * stagger, at + i * stagger + 0.55);
        const isGold = gold.includes(w.replace(/[.,]/g, ''));
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.28em', transform: `translateY(${(1 - k) * 30}px)`, filter: `blur(${(1 - k) * 10}px)`, opacity: k,
            ...(isGold ? {background: `linear-gradient(180deg, ${C.g2}, ${C.g1} 55%, ${C.g0})`, WebkitBackgroundClip: 'text', color: 'transparent', textShadow: 'none'} : {textShadow: '0 0 24px rgba(0,0,0,0.6)'})}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{x: number; y: number; text: string; t: number; at: number; size?: number; color?: string}> = ({x, y, text, t, at, size = 36, color = C.dim}) => {
  const k = p(t, at, at + 0.5);
  return (
    <text x={x} y={y + (1 - k) * 12} textAnchor="middle" fontFamily="Raleway, sans-serif" fontWeight={600} fontSize={size} letterSpacing={size * 0.22} fill={color} opacity={k}>
      {text}
    </text>
  );
};

// ------------------------------------------------------------------ background: charcoal, gold dust, slow vignette breathing
const Backdrop: React.FC<{t: number}> = ({t}) => {
  const dust = useMemo(() => new Array(70).fill(0).map((_, i) => ({x: hash(i) * W, y: hash(i + 9) * H, r: 1 + hash(i + 3) * 2.4, s: 6 + hash(i + 5) * 16, ph: hash(i + 7) * 6})), []);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 46%, #26272A 0%, ${C.bg} 55%, #111213 100%)`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {dust.map((d, i) => (
          <circle key={i} cx={d.x + Math.sin(t * 0.3 + d.ph) * 14} cy={(d.y - t * d.s + H * 4) % H} r={d.r} fill={C.g2} opacity={0.08 + 0.12 * (0.5 + 0.5 * Math.sin(t * 1.3 + d.ph))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scenes (all coordinates in a 1080 × 1920 SVG)
const coin = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;

const Hook: React.FC<{t: number}> = ({t}) => {
  // a single gold coin falls onto an empty ledger line and rings
  const y = interpolate(t, [Q.coin_drop, Q.coin_land, Q.coin_land + 0.12, Q.coin_land + 0.24], [380, 980, 955, 980], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const ring = p(t, Q.coin_land, Q.coin_land + 1.2);
  const o = win(t, 0, 3.5, 0.2, 0.4);
  return (
    <g opacity={o}>
      <Draw d="M 180 1046 L 900 1046" t={t} a={0.1} b={0.9} w={3} color={C.dim} glow={false} />
      {t > Q.coin_drop && (
        <g filter="url(#glow)">
          <circle cx={540} cy={y} r={62} fill="none" stroke={C.g1} strokeWidth={5} />
          <circle cx={540} cy={y} r={44} fill="none" stroke={C.g0} strokeWidth={2.5} />
          <text x={540} y={y + 18} textAnchor="middle" fontFamily="Prata, serif" fontSize={52} fill={C.g2}>$</text>
        </g>
      )}
      {t > Q.coin_land && <circle cx={540} cy={980} r={62 + ring * 260} fill="none" stroke={C.hi} strokeWidth={3 * (1 - ring)} opacity={1 - ring} />}
    </g>
  );
};

const Title: React.FC<{t: number}> = ({t}) => {
  const o = win(t, T.scenes[1].t0, T.scenes[1].t1 + 0.2, 0.3, 0.45);
  const turn = p(t, Q.page_turn - 0.35, Q.page_turn + 0.25, inOut);
  return (
    <g opacity={o} transform={`translate(540 960) scale(${1 - turn * 0.06}) skewY(${-turn * 8}) translate(-540 -960)`}>
      {/* a ledger page drawn in one gold line: border, ruled lines, margin */}
      <Draw d="M 230 560 L 850 560 L 850 1360 L 230 1360 Z" t={t} a={Q.title_line} b={Q.title_line + 0.9} len={2900} w={3.5} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Draw key={i} d={`M 270 ${700 + i * 80} L 810 ${700 + i * 80}`} t={t} a={Q.title_line + 0.4 + i * 0.06} b={Q.title_line + 0.9 + i * 0.06} len={560} w={1.6} color={C.card} glow={false} />
      ))}
      <Draw d="M 330 600 L 330 1320" t={t} a={Q.title_line + 0.5} b={Q.title_line + 1.1} len={720} w={1.6} color={C.g0} glow={false} />
    </g>
  );
};

/** gold serif lettering drawn as SVG text with a gradient fill (reliable at any render scale) */
const GoldText: React.FC<{lines: string[]; y: number; size: number; t: number; shimmer?: number; blur?: number; op?: number; track?: number; id: string}> = ({lines, y, size, shimmer = 0.5, blur = 0, op = 1, track = 0.02, id}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, opacity: op, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.25">
        <stop offset={Math.max(0, shimmer - 0.3)} stopColor={C.g0} />
        <stop offset={Math.min(1, Math.max(0, shimmer))} stopColor={C.g2} />
        <stop offset={Math.min(1, shimmer + 0.3)} stopColor={C.g0} />
      </linearGradient>
    </defs>
    {lines.map((l, i) => (
      <text key={i} x={W / 2} y={y + i * size * 1.08} textAnchor="middle" fontFamily="Prata, serif" fontSize={size} letterSpacing={size * track} fill={`url(#${id})`}>
        {l}
      </text>
    ))}
  </svg>
);

const TitleText: React.FC<{t: number}> = ({t}) => {
  const o = win(t, Q.title_text - 0.1, Q.page_turn + 0.1, 0.1, 0.35);
  const sh = p(t, Q.title_text + 0.6, Q.title_text + 2.2, inOut);
  if (o <= 0) return null;
  const k = p(t, Q.title_text, Q.title_text + 0.8);
  return (
    <>
      <div style={{position: 'absolute', top: 860, width: '100%', textAlign: 'center', opacity: o * p(t, Q.title_text, Q.title_text + 0.6), fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: 30, letterSpacing: '0.5em', color: C.dim}}>THE</div>
      <GoldText id="titleGold" lines={['INVISIBLE', 'LEDGER']} y={1000} size={90} t={t} shimmer={sh * 1.4 - 0.2} blur={(1 - k) * 14} op={o * p(t, Q.title_text, Q.title_text + 0.7)} />
    </>
  );
};

const Chain: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[2];
  const o = win(t, s.t0, s.t1);
  const nodes = [
    {y: 620, at: Q.thought, label: 'THOUGHT'},
    {y: 960, at: Q.decision, label: 'DECISION'},
    {y: 1300, at: Q.outcome, label: 'OUTCOME'},
  ];
  const pulse = (at: number) => 1 + 0.08 * Math.sin(clamp(t - at, 0, 1) * Math.PI);
  return (
    <g opacity={o}>
      {/* thought: a spark inside a circle; decision: a fork; outcome: a coin stack */}
      <g transform={`translate(540 620) scale(${pulse(Q.thought)}) translate(-540 -620)`}>
        <Draw d={coin(540, 620, 90)} t={t} a={Q.thought} b={Q.thought + 0.8} len={600} />
        <Draw d="M 540 570 L 552 608 L 590 620 L 552 632 L 540 670 L 528 632 L 490 620 L 528 608 Z" t={t} a={Q.thought + 0.3} b={Q.thought + 1.0} len={400} color={C.hi} />
      </g>
      <Draw d="M 540 720 L 540 860" t={t} a={Q.thought + 1.2} b={Q.decision} len={140} w={3} color={C.g0} />
      <g transform={`translate(540 960) scale(${pulse(Q.decision)}) translate(-540 -960)`}>
        <Draw d={coin(540, 960, 90)} t={t} a={Q.decision} b={Q.decision + 0.8} len={600} />
        <Draw d="M 540 1010 L 540 965 M 540 965 L 500 915 M 540 965 L 580 915" t={t} a={Q.decision + 0.3} b={Q.decision + 1.0} len={200} color={C.hi} />
      </g>
      <Draw d="M 540 1060 L 540 1200" t={t} a={Q.decision + 1.2} b={Q.outcome} len={140} w={3} color={C.g0} />
      <g transform={`translate(540 1300) scale(${pulse(Q.outcome)}) translate(-540 -1300)`}>
        <Draw d={coin(540, 1300, 90)} t={t} a={Q.outcome} b={Q.outcome + 0.8} len={600} />
        {[0, 1, 2].map((i) => (
          <Draw key={i} d={`M 495 ${1335 - i * 22} L 585 ${1335 - i * 22}`} t={t} a={Q.outcome + 0.3 + i * 0.15} b={Q.outcome + 0.7 + i * 0.15} len={90} color={C.hi} w={5} />
        ))}
      </g>
      {nodes.map((n) => (
        <Label key={n.label} x={790} y={n.y + 10} text={n.label} t={t} at={n.at + 0.4} />
      ))}
    </g>
  );
};

const TimeScene: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[3];
  const o = win(t, s.t0, s.t1);
  // a balance: NOW (one bright coin) tips it at first; LATER grows a compounding curve until it outweighs
  const grow = p(t, Q.later_grow, Q.later_grow + 3.2, inOut);
  const tilt = interpolate(t, [Q.now_drop, Q.now_drop + 0.6, Q.later_grow + 1.6, Q.later_grow + 3.0], [0, -9, -9, 10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
  const curve = p(t, Q.curve, Q.curve + 1.8, inOut);
  const pts = new Array(41).fill(0).map((_, i) => {
    const x = i / 40;
    return [180 + x * 720, 1560 - (Math.pow(1.11, x * 40) - 1) / (Math.pow(1.11, 40) - 1) * 420];
  });
  const curveD = 'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ');
  return (
    <g opacity={o}>
      <Draw d="M 540 520 L 540 1010 M 440 1010 L 640 1010" t={t} a={Q.scale_in} b={Q.scale_in + 0.8} len={700} />
      <g transform={`rotate(${tilt} 540 540)`}>
        <Draw d="M 260 540 L 820 540" t={t} a={Q.scale_in + 0.3} b={Q.scale_in + 1.0} len={560} />
        <g transform={`rotate(${-tilt} 260 540)`}>
          <Draw d="M 260 540 L 190 700 M 260 540 L 330 700 M 170 700 L 350 700" t={t} a={Q.scale_in + 0.6} b={Q.scale_in + 1.3} len={600} w={3} />
          {t > Q.now_drop && <g filter="url(#glow)" opacity={p(t, Q.now_drop, Q.now_drop + 0.3)}><circle cx={260} cy={668} r={26} fill="none" stroke={C.hi} strokeWidth={4} /></g>}
          <Label x={260} y={780} text="NOW" t={t} at={Q.now_drop} />
        </g>
        <g transform={`rotate(${-tilt} 820 540)`}>
          <Draw d="M 820 540 L 750 700 M 820 540 L 890 700 M 730 700 L 910 700" t={t} a={Q.scale_in + 0.6} b={Q.scale_in + 1.3} len={600} w={3} />
          {new Array(9).fill(0).map((_, i) => (
            <circle key={i} cx={820} cy={688 - i * 14} r={30} fill="none" stroke={C.g1} strokeWidth={3} opacity={clamp(grow * 9 - i)} filter="url(#glow)" />
          ))}
          <Label x={820} y={780} text="LATER" t={t} at={Q.later_grow} />
        </g>
      </g>
      {curve > 0 && <path d={curveD} fill="none" stroke={C.g1} strokeWidth={5} strokeDasharray={1400} strokeDashoffset={1400 * (1 - curve)} filter="url(#glow)" />}
      <Draw d="M 180 1580 L 900 1580" t={t} a={Q.curve - 0.2} b={Q.curve + 0.4} len={720} w={2} color={C.card} glow={false} />
    </g>
  );
};

const Discipline: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[4];
  const o = win(t, s.t0, s.t1);
  const flick = 1 + 0.08 * Math.sin(t * 22) + 0.05 * Math.sin(t * 37);
  const fade = 1 - p(t, Q.flame_out - 0.3, Q.flame_out + 0.4, inOut);
  const swing = Math.sin((t - Q.metronome) * Math.PI * 1.6) * 24 * p(t, Q.metronome, Q.metronome + 0.5);
  const bars = p(t, Q.bars, Q.bars + 1.6, out);
  const mot = [0.9, 0.3, 0.75, 0.15, 0.55, 0.05];
  const dis = [0.3, 0.38, 0.47, 0.57, 0.68, 0.8];
  return (
    <g opacity={o}>
      {/* flame (motivation) flickers out; metronome (discipline) keeps time */}
      <g transform={`translate(300 760) scale(${flick * fade + 0.0001}) translate(-300 -760)`} opacity={fade}>
        <Draw d="M 300 640 C 370 720 360 790 300 840 C 240 790 230 720 300 640 Z M 300 720 C 330 760 325 795 300 815 C 275 795 270 760 300 720" t={t} a={Q.flame} b={Q.flame + 0.9} len={900} color={C.hi} />
      </g>
      <Label x={300} y={920} text="MOTIVATION" t={t} at={Q.flame + 0.4} />
      <Draw d="M 720 860 L 690 860 L 740 620 L 840 620 L 890 860 Z" t={t} a={Q.metronome - 0.6} b={Q.metronome + 0.2} len={900} />
      <g transform={`rotate(${swing} 790 840)`}>
        <Draw d="M 790 840 L 790 660 M 770 720 L 810 720" t={t} a={Q.metronome - 0.3} b={Q.metronome + 0.2} len={260} color={C.hi} />
      </g>
      <Label x={790} y={920} text="DISCIPLINE" t={t} at={Q.metronome} />
      {/* bars: motivation spikes and collapses, discipline climbs */}
      <Draw d="M 160 1500 L 920 1500" t={t} a={Q.bars - 0.3} b={Q.bars + 0.2} len={760} w={2} color={C.card} glow={false} />
      {mot.map((v, i) => (
        <rect key={'m' + i} x={190 + i * 120} y={1500 - v * 380 * bars} width={34} height={v * 380 * bars} fill="none" stroke={C.dim} strokeWidth={2.5} />
      ))}
      {dis.map((v, i) => (
        <rect key={'d' + i} x={232 + i * 120} y={1500 - v * 380 * bars} width={34} height={v * 380 * bars} fill={C.g1} opacity={0.9} filter="url(#glow)" />
      ))}
    </g>
  );
};

const Decide: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[5];
  const o = win(t, s.t0, s.t1);
  // an erratic pulse line (emotion) flattens into one clean straight line that ends at a chess knight
  const flat = p(t, Q.flatten, Q.flatten + 1.0, inOut);
  const draw = p(t, Q.heartbeat, Q.heartbeat + 1.4, inOut);
  const pts = new Array(61).fill(0).map((_, i) => {
    const x = 120 + i * 11;
    const j = hash(i * 3.3) - 0.5;
    const spike = i % 7 === 3 ? -170 : i % 7 === 4 ? 120 : j * 70;
    return [x, 960 + spike * (1 - flat)];
  });
  const d = 'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ');
  const kn = p(t, Q.knight, Q.knight + 0.9, inOut);
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={flat < 0.5 ? C.dim : C.g1} strokeWidth={4} strokeDasharray={2400} strokeDashoffset={2400 * (1 - draw)} filter="url(#glow)" />
      <Label x={420} y={720} text="REACT" t={t} at={Q.heartbeat + 0.4} color={C.dim} />
      {t > Q.flatten && <line x1={330} y1={708} x2={510} y2={708} stroke={C.hi} strokeWidth={3} strokeDasharray={180} strokeDashoffset={180 * (1 - p(t, Q.flatten, Q.flatten + 0.5))} />}
      {kn > 0 && (
        <path d="M 840 1060 L 960 1060 L 950 1030 L 930 1030 C 930 990 950 960 940 930 C 930 900 900 880 870 870 L 860 850 L 845 880 C 820 890 800 910 805 935 L 835 945 C 850 950 860 960 855 975 C 845 1000 845 1020 850 1030 L 840 1030 Z"
          fill="none" stroke={C.g1} strokeWidth={4} strokeDasharray={900} strokeDashoffset={900 * (1 - kn)} filter="url(#glow)" />
      )}
    </g>
  );
};

const Standards: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[6];
  const o = win(t, s.t0, s.t1);
  // a staircase draws; a gold bar (the standard) lifts step by step and the floor rises with it
  const lvl = interpolate(t, [Q.raise1, Q.raise1 + 0.5, Q.raise2, Q.raise2 + 0.5, Q.raise3, Q.raise3 + 0.5], [0, 1, 1, 2, 2, 3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: out});
  const steps = 'M 160 1460 L 360 1460 L 360 1300 L 560 1300 L 560 1140 L 760 1140 L 760 980 L 920 980';
  const by = 1438 - lvl * 160;
  return (
    <g opacity={o}>
      <Draw d={steps} t={t} a={Q.steps} b={Q.steps + 1.2} len={1600} />
      {t > Q.raise1 - 0.5 && (
        <g opacity={p(t, Q.raise1 - 0.5, Q.raise1)}>
          <rect x={180 + lvl * 200} y={by} width={160} height={22} rx={4} fill={C.g1} filter="url(#glow)" />
          <rect x={180 + lvl * 200} y={by} width={160} height={6} rx={3} fill={C.g2} />
        </g>
      )}
      <Label x={540} y={1600} text="THE STANDARD BECOMES THE FLOOR" t={t} at={Q.raise3} size={30} />
    </g>
  );
};

const Entries: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[7];
  const o = win(t, s.t0, s.t1);
  // a year of small entries: a 15 × 24 grid of days lights up in gold, with a running counter
  const fill = p(t, Q.grid, Q.grid + 5.0, Easing.bezier(0.4, 0, 0.6, 1));
  const n = 360;
  const lit = Math.floor(fill * n);
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => {
        const c = i % 15;
        const r = Math.floor(i / 15);
        const on = i < lit;
        const fresh = on && i > lit - 12;
        return <rect key={i} x={180 + c * 49} y={560 + r * 40} width={36} height={28} rx={4} fill={on ? (fresh ? C.g2 : C.g1) : 'none'} stroke={on ? 'none' : C.card} strokeWidth={1.6} opacity={on ? 0.95 : p(t, Q.grid - 0.4, Q.grid + 0.6) * 0.8} />;
      })}
      <text x={540} y={1600} textAnchor="middle" fontFamily="Prata, serif" fontSize={96} fill={C.g2} opacity={p(t, Q.counter, Q.counter + 0.4)} filter="url(#glow)">
        {String(lit).padStart(3, '0')}
      </text>
      <Label x={540} y={1660} text="ENTRIES" t={t} at={Q.counter} />
    </g>
  );
};

const Reveal: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[8];
  const o = win(t, s.t0, s.t1 + 0.3, 0.3, 0.5);
  // the ledger closes into a single seal: pages fold together, a gold ring stamps shut
  const fold = p(t, Q.fold, Q.fold + 1.4, inOut);
  const seal = p(t, Q.seal, Q.seal + 0.5, out);
  const ring = p(t, Q.seal, Q.seal + 1.4);
  const wPage = 300 * (1 - fold);
  return (
    <g opacity={o}>
      <path d={`M 540 760 L ${540 - wPage} ${760 + fold * 40} L ${540 - wPage} ${1160 - fold * 40} L 540 1160 Z`} fill="none" stroke={C.g1} strokeWidth={3.5} filter="url(#glow)" />
      <path d={`M 540 760 L ${540 + wPage} ${760 + fold * 40} L ${540 + wPage} ${1160 - fold * 40} L 540 1160 Z`} fill="none" stroke={C.g1} strokeWidth={3.5} filter="url(#glow)" />
      {seal > 0 && (
        <g filter="url(#glow)" opacity={seal} transform={`translate(540 960) scale(${(0.6 + 0.4 * seal) * (1 + 0.05 * p(t, Q.seal + 0.5, s.t1 + 0.3, inOut))}) rotate(${p(t, Q.seal, s.t1, inOut) * 12}) translate(-540 -960)`}>
          <circle cx={540} cy={960} r={120} fill="none" stroke={C.g2} strokeWidth={6} />
          <circle cx={540} cy={960} r={96} fill="none" stroke={C.g0} strokeWidth={2.5} />
          <text x={540} y={990} textAnchor="middle" fontFamily="Prata, serif" fontSize={88} fill={C.g2}>$</text>
        </g>
      )}
      {t > Q.seal && <circle cx={540} cy={960} r={120 + ring * 420} fill="none" stroke={C.hi} strokeWidth={4 * (1 - ring)} opacity={1 - ring} />}
    </g>
  );
};

const End: React.FC<{t: number}> = ({t}) => {
  const o = win(t, Q.end_mark, 70.1, 0.6, 0.9);
  if (o <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', top: 900, width: '100%', textAlign: 'center', opacity: o, fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: 24, letterSpacing: '0.5em', color: C.dim}}>THE</div>
      <GoldText id="endGold" lines={['INVISIBLE LEDGER']} y={992} size={56} t={t} shimmer={0.5} op={o} track={0.04 + 0.08 * p(t, Q.end_mark, 70, inOut)} />
    </>
  );
};

export const Ledger: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // gentle camera: slow push throughout, a tiny settle bump on each scene change
  const push = 1 + t * 0.0016 + 0.012 * Math.sin(t * 0.21);
  const scene = T.scenes.find((s) => t >= s.t0 && t < s.t1) ?? T.scenes[T.scenes.length - 1];
  const bump = 1 + 0.025 * (1 - p(t, scene.t0, scene.t0 + 0.7));
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <Backdrop t={t} />
      <AbsoluteFill style={{transform: `scale(${push * bump})`}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="7" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {t < 3.6 && <Hook t={t} />}
          {t > 3.1 && t < 7.8 && <Title t={t} />}
          {t > 7.2 && t < 16.4 && <Chain t={t} />}
          {t > 15.8 && t < 25.9 && <TimeScene t={t} />}
          {t > 25.3 && t < 34.9 && <Discipline t={t} />}
          {t > 34.3 && t < 42.9 && <Decide t={t} />}
          {t > 42.3 && t < 50.9 && <Standards t={t} />}
          {t > 50.3 && t < 60.9 && <Entries t={t} />}
          {t > 60.3 && t < 67.5 && <Reveal t={t} />}
        </svg>
        {/* typography layer */}
        <Words text="Every fortune is written twice." t={t} at={Q.hook_text} y={420} size={85} gold={['twice']} out={3.0} />
        <TitleText t={t} />
        <Words text="The first time, no one sees it." t={t} at={7.6} y={300} size={73} out={9.7} gold={['first']} />
        <Words text="It is written in thought." t={t} at={Q.chain_text} y={1520} size={78} gold={['thought']} out={15.6} />
        <Words text="The price of now" t={t} at={16.4} y={300} size={76} out={18.9} gold={['now']} />
        <Words text="is paid later." t={t} at={Q.time_text} y={300} size={76} out={25.1} gold={['later']} />
        <Words text="Motivation is a feeling." t={t} at={26.0} y={300} size={73} out={29.0} gold={['feeling']} />
        <Words text="Discipline is a decision." t={t} at={Q.disc_text} y={300} size={73} out={34.1} gold={['decision']} />
        <Words text="Emotion reacts." t={t} at={35.0} y={340} size={78} out={37.8} gold={[]} />
        <Words text="Clarity decides." t={t} at={Q.decide_text} y={1260} size={85} out={42.1} gold={['decides']} />
        <Words text="You don't rise to a goal." t={t} at={43.0} y={300} size={73} out={47.4} gold={['goal']} />
        <Words text="You rise to a standard." t={t} at={Q.std_text} y={420} size={73} out={50.1} gold={['standard']} />
        <Words text="Small entries." t={t} at={51.0} y={300} size={81} out={55.6} gold={['Small']} />
        <Words text="Every single day." t={t} at={Q.entries_text} y={300} size={81} out={60.1} gold={['day']} />
        <Words text="By the time wealth is visible," t={t} at={Q.reveal_text1} y={360} size={71} out={66.4} gold={['visible']} />
        <Words text="the ledger was written years ago." t={t} at={Q.reveal_text2} y={1300} size={71} out={66.6} gold={['years']} />
        <End t={t} />
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile('audio/invisible-ledger.wav')} />}
    </AbsoluteFill>
  );
};
