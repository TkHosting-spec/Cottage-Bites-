import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import T from './timeline.json';

/**
 * THE INVISIBLE LEDGER — motion-graphics essay for the Millionaire Mindset guide (v2: premium finish).
 * Guide palette: charcoal #1B1C1D, graphite #373839, text #E9E8E2; gold refined from the guide's own gold
 * (#AE8625 → #D2AC47 → #F6ED88) into a five-tone metallic: antique shadow → base → mid → champagne → specular.
 * Pacing rule: a meaningful change every second (scene beats + a live ledger that writes an entry ~every second),
 * camera always moving (per-scene push/pull, a punch on every beat), 0.2 s whip transitions with directional blur.
 */
const C = {bg: '#1B1C1D', card: '#373839', text: '#E9E8E2', dim: '#8B8A84', dim2: '#5E5D59'};
const G = {shadow: '#7A5C23', base: '#AE8625', mid: '#D2AC47', champ: '#EBDCA6', spec: '#FBF4DC'};
const GOLD_CSS = `linear-gradient(172deg, ${G.spec} 0%, ${G.champ} 20%, ${G.mid} 48%, ${G.base} 72%, ${G.shadow} 100%)`;
const S = 'url(#gS)'; // metallic stroke (moving light sweep)
const F = 'url(#gF)'; // metallic fill (vertical dimensional shading)
const Q = T.cues;
const W = 1080;
const H = 1920;

// ------------------------------------------------------------------ helpers
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const snap = Easing.bezier(0.3, 1.4, 0.5, 1);
const p = (t: number, a: number, b: number, e = out) => e(clamp((t - a) / (b - a)));
/** visible window with fast in/out (cuts are covered by whip transitions) */
const win = (t: number, a: number, b: number, fi = 0.16, fo = 0.16) => Math.min(p(t, a, a + fi, out), 1 - p(t, b - fo, b, inOut));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const kf = (t: number, xs: number[], ys: number[], e = out) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const Draw: React.FC<{d: string; t: number; a: number; b: number; len?: number; w?: number; color?: string; fill?: string; glow?: boolean; op?: number; dash?: string}> = ({d, t, a, b, len = 3000, w = 4, color = S, fill = 'none', glow = true, op = 1, dash}) => {
  const k = p(t, a, b, inOut);
  if (k <= 0) return null;
  return (
    <path d={d} fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ?? len} strokeDashoffset={dash ? 0 : len * (1 - k)} filter={glow ? 'url(#lift)' : undefined} opacity={dash ? op * k : op} />
  );
};

/** kinetic headline: words rise + unblur, then the line drifts up slightly while held */
const Words: React.FC<{text: string; t: number; at: number; y: number; size?: number; gold?: string[]; out?: number; stagger?: number}> = ({text, t, at, y, size = 76, gold = [], out: o = 1e9, stagger = 0.085}) => {
  const words = text.split(' ');
  const vis = 1 - p(t, o, o + 0.22, inOut);
  if (t < at - 0.05 || vis <= 0) return null;
  const drift = (t - at) * -6;
  const exitY = p(t, o, o + 0.22, inOut) * -26;
  return (
    <div style={{position: 'absolute', top: y + drift + exitY, left: 60, right: 60, textAlign: 'center', fontFamily: 'Prata, serif', fontSize: size, letterSpacing: '0.035em', lineHeight: 1.16, color: C.text, opacity: vis}}>
      {words.map((w, i) => {
        const k = p(t, at + i * stagger, at + i * stagger + 0.42);
        const isGold = gold.includes(w.replace(/[.,]/g, ''));
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.26em', transform: `translateY(${(1 - k) * 34}px)`, filter: `blur(${(1 - k) * 9}px)`, opacity: k,
            ...(isGold ? {background: GOLD_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {textShadow: '0 2px 20px rgba(0,0,0,0.55)'})}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const Label: React.FC<{x: number; y: number; text: string; t: number; at: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'}> = ({x, y, text, t, at, size = 34, color = C.dim, anchor = 'middle'}) => {
  const k = p(t, at, at + 0.4);
  if (k <= 0) return null;
  return (
    <text x={x} y={y + (1 - k) * 12} textAnchor={anchor} fontFamily="Raleway, sans-serif" fontWeight={600} fontSize={size} letterSpacing={size * 0.22} fill={color} opacity={k}>
      {text}
    </text>
  );
};

/** gold serif lettering as SVG text: vertical metallic fill + a moving specular sheen */
const GoldText: React.FC<{lines: string[]; y: number; size: number; sheen: number; blur?: number; op?: number; track?: number; id: string}> = ({lines, y, size, sheen, blur = 0, op = 1, track = 0.02, id}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, opacity: op, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>
    <defs>
      <linearGradient id={id + 'b'} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={G.champ} />
        <stop offset="0.45" stopColor={G.mid} />
        <stop offset="0.78" stopColor={G.base} />
        <stop offset="1" stopColor={G.shadow} />
      </linearGradient>
      <linearGradient id={id + 's'} x1="0" y1="0" x2="1" y2="0.3">
        <stop offset={clamp(sheen - 0.12)} stopColor={G.spec} stopOpacity="0" />
        <stop offset={clamp(sheen)} stopColor={G.spec} stopOpacity="0.85" />
        <stop offset={clamp(sheen + 0.12)} stopColor={G.spec} stopOpacity="0" />
      </linearGradient>
      <filter id={id + 'f'} x="-10%" y="-30%" width="120%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#000" floodOpacity="0.55" />
      </filter>
    </defs>
    {lines.map((l, i) => (
      <g key={i}>
        <text x={W / 2} y={y + i * size * 1.08} textAnchor="middle" fontFamily="Prata, serif" fontSize={size} letterSpacing={size * track} fill={`url(#${id}b)`} filter={`url(#${id}f)`}>
          {l}
        </text>
        <text x={W / 2} y={y + i * size * 1.08} textAnchor="middle" fontFamily="Prata, serif" fontSize={size} letterSpacing={size * track} fill={`url(#${id}s)`}>
          {l}
        </text>
      </g>
    ))}
  </svg>
);

// ------------------------------------------------------------------ background: charcoal, two parallax dust layers, vignette
const Backdrop: React.FC<{t: number; px: number; py: number}> = ({t, px, py}) => {
  const dust = useMemo(() => new Array(90).fill(0).map((_, i) => ({x: hash(i) * W, y: hash(i + 9) * H, r: 0.8 + hash(i + 3) * 2.2, s: 5 + hash(i + 5) * 14, ph: hash(i + 7) * 6, far: i % 3 !== 0})), []);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 44%, #27282B 0%, ${C.bg} 52%, #0F1011 100%)`}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {dust.map((d, i) => {
          const k = d.far ? 0.35 : 1;
          return (
            <circle key={i} cx={(d.x + Math.sin(t * 0.3 + d.ph) * 14 - px * k * 0.6 + W * 3) % W} cy={(d.y - t * d.s * k - py * k * 0.6 + H * 6) % H} r={d.r * (d.far ? 0.7 : 1.1)}
              fill={G.champ} opacity={(d.far ? 0.06 : 0.12) + 0.08 * (0.5 + 0.5 * Math.sin(t * 1.3 + d.ph))} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ live ledger ticker (an entry roughly every second)
const Ticker: React.FC<{t: number}> = ({t}) => {
  const L = T.ledger;
  let i = -1;
  for (let k = 0; k < L.length; k++) if (L[k].t <= t) i = k;
  const o = win(t, L[0].t - 0.3, 66.9, 0.3, 0.3);
  if (i < 0 || o <= 0) return null;
  const cur = L[i];
  const prev = i > 0 ? L[i - 1] : null;
  const k = p(t, cur.t, cur.t + 0.22, out);
  const typed = cur.text.slice(0, Math.ceil(cur.text.length * clamp((t - cur.t) / 0.32)));
  const progress = clamp((t - L[0].t) / (66.9 - L[0].t));
  const box: React.CSSProperties = {position: 'absolute', right: 90, top: 0, fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: 25, letterSpacing: '0.24em', color: C.dim, whiteSpace: 'nowrap'};
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 168, height: 70, opacity: o}}>
      <div style={{position: 'absolute', left: 90, top: 0, fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: 25, letterSpacing: '0.24em', color: C.dim2}}>
        LEDGER <span style={{background: GOLD_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>№ {String(i + 1).padStart(3, '0')}</span>
      </div>
      <div style={{position: 'absolute', right: 0, left: 0, top: 0, height: 34, overflow: 'hidden'}}>
        {prev && <div style={{...box, transform: `translateY(${-k * 34}px)`, opacity: 1 - k}}>{prev.text}</div>}
        <div style={{...box, transform: `translateY(${(1 - k) * 34}px)`, opacity: k, color: C.text}}>{typed}</div>
      </div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 50, height: 1.5, background: C.card}} />
      <div style={{position: 'absolute', left: 90, width: 900 * progress, top: 49.5, height: 2.5, background: `linear-gradient(90deg, ${G.base}, ${G.champ})`}} />
    </div>
  );
};

// ------------------------------------------------------------------ scenes (all coordinates in a 1080 × 1920 SVG)
const coin = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`;

const CoinMark: React.FC<{cx: number; cy: number; r: number; spin?: number}> = ({cx, cy, r, spin = 0}) => (
  <g filter="url(#lift)">
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={S} strokeWidth={r * 0.085} />
    <circle cx={cx} cy={cy} r={r * 0.72} fill="none" stroke={G.base} strokeWidth={r * 0.035} />
    <ellipse cx={cx} cy={cy} rx={r * 0.72 * Math.abs(Math.cos(spin))} ry={r * 0.72} fill="none" stroke={G.champ} strokeWidth={r * 0.02} opacity={0.5} />
    <text x={cx} y={cy + r * 0.3} textAnchor="middle" fontFamily="Prata, serif" fontSize={r * 0.86} fill={F}>$</text>
  </g>
);

const Hook: React.FC<{t: number}> = ({t}) => {
  const y = kf(t, [Q.coin_drop, Q.coin_land, Q.coin_land + 0.12, Q.coin_land + 0.24], [380, 980, 952, 980], Easing.in(Easing.quad));
  const ring = p(t, Q.coin_land, Q.coin_land + 1.0);
  const ring2 = p(t, Q.coin_land + 0.15, Q.coin_land + 1.3);
  const o = win(t, 0, 3.35, 0.15, 0.15);
  // after landing, ledger rule extends with tick marks: the first entry is written
  return (
    <g opacity={o}>
      <Draw d="M 180 1046 L 900 1046" t={t} a={0.05} b={0.7} w={2.5} color={C.dim2} glow={false} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
        <Draw key={k} d={`M ${180 + k * 90} 1046 L ${180 + k * 90} ${k === 4 ? 1072 : 1060}`} t={t} a={Q.coin_land + 0.1 + k * 0.05} b={Q.coin_land + 0.3 + k * 0.05} len={30} w={2} color={k === 4 ? G.base : C.dim2} glow={false} />
      ))}
      {t > Q.coin_drop && <CoinMark cx={540} cy={y} r={62} spin={t * 9} />}
      {t > Q.coin_land && <circle cx={540} cy={980} r={62 + ring * 260} fill="none" stroke={G.champ} strokeWidth={3 * (1 - ring)} opacity={1 - ring} />}
      {t > Q.coin_land + 0.15 && <circle cx={540} cy={980} r={62 + ring2 * 380} fill="none" stroke={G.base} strokeWidth={2 * (1 - ring2)} opacity={0.7 * (1 - ring2)} />}
      <Label x={540} y={1130} text="ENTRY 001" t={t} at={2.2} size={28} color={C.dim} />
    </g>
  );
};

const Title: React.FC<{t: number}> = ({t}) => {
  const o = win(t, T.scenes[1].t0, T.scenes[1].t1 + 0.1, 0.2, 0.2);
  const turn = p(t, Q.page_turn - 0.25, Q.page_turn + 0.2, inOut);
  const rows = [
    {at: 5.25, txt: '01   THOUGHT', val: '—'},
    {at: 5.75, txt: '02   DECISION', val: '—'},
    {at: 6.25, txt: '03   HABIT', val: '+1'},
  ];
  return (
    <g opacity={o} transform={`translate(540 960) scale(${1 - turn * 0.06}) skewY(${-turn * 8}) translate(-540 -960)`}>
      <Draw d="M 230 560 L 850 560 L 850 1360 L 230 1360 Z" t={t} a={Q.title_line} b={Q.title_line + 0.8} len={2900} w={3.5} />
      <Draw d="M 230 560 L 850 560" t={t} a={Q.title_line + 0.2} b={Q.title_line + 0.7} len={620} w={6} color={G.champ} op={0.35} glow={false} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <Draw key={i} d={`M 270 ${700 + i * 80} L 810 ${700 + i * 80}`} t={t} a={Q.title_line + 0.35 + i * 0.05} b={Q.title_line + 0.75 + i * 0.05} len={560} w={1.6} color={C.card} glow={false} />
      ))}
      <Draw d="M 330 600 L 330 1320" t={t} a={Q.title_line + 0.45} b={Q.title_line + 1.0} len={720} w={1.6} color={G.base} glow={false} />
      <Label x={290} y={1170} text="№" t={t} at={5.1} size={20} color={C.dim2} />
      <Label x={790} y={1170} text="VALUE" t={t} at={5.1} size={20} color={C.dim2} anchor="end" />
      {rows.map((r, i) => {
        const typed = r.txt.slice(0, Math.ceil(r.txt.length * clamp((t - r.at) / 0.3)));
        return t > r.at ? (
          <g key={i}>
            <text x={350} y={1218 + i * 46} fontFamily="Raleway, sans-serif" fontWeight={600} fontSize={22} letterSpacing={5} fill={C.text} opacity={0.85}>{typed}</text>
            <text x={790} y={1218 + i * 46} textAnchor="end" fontFamily="Prata, serif" fontSize={26} fill={F} opacity={p(t, r.at + 0.2, r.at + 0.4)}>{r.val}</text>
          </g>
        ) : null;
      })}
    </g>
  );
};

const TitleText: React.FC<{t: number}> = ({t}) => {
  const o = win(t, Q.title_text - 0.05, Q.page_turn + 0.05, 0.1, 0.25);
  if (o <= 0) return null;
  const k = p(t, Q.title_text, Q.title_text + 0.6);
  const sheen = p(t, Q.title_text + 0.5, Q.title_text + 1.9, inOut) * 1.5 - 0.25;
  return (
    <>
      <div style={{position: 'absolute', top: 816, width: '100%', textAlign: 'center', opacity: o * p(t, Q.title_text, Q.title_text + 0.5), fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: 30, letterSpacing: `${0.5 + 0.15 * p(t, Q.title_text, 7.2)}em`, color: C.dim}}>THE</div>
      <GoldText id="titleGold" lines={['INVISIBLE', 'LEDGER']} y={960} size={92} sheen={sheen} blur={(1 - k) * 14} op={o * k} />
    </>
  );
};

const Chain: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[2];
  const o = win(t, s.t0, s.t1);
  const pulse = (at: number) => 1 + 0.07 * Math.sin(clamp((t - at) / 0.5, 0, 1) * Math.PI);
  const dot = (a: number, b: number, y0: number, y1: number) => {
    const k = p(t, a, b, inOut);
    return k > 0 && k < 1 ? <circle cx={540} cy={y0 + (y1 - y0) * k} r={9} fill={G.spec} filter="url(#lift)" /> : null;
  };
  const loop = p(t, 13.8, 14.7, inOut);
  const lp = (k: number) => {
    // point on the feedback loop: outcome (450,1300) → around the left → thought (450,620)
    const a = Math.PI / 2 + k * Math.PI;
    return [450 + Math.cos(a) * 250 * 0.0 - Math.sin(k * Math.PI) * 260, 960 + Math.sin(a) * 340];
  };
  const loopD = 'M ' + new Array(41).fill(0).map((_, i) => lp(i / 40).map((v) => v.toFixed(1)).join(' ')).join(' L ');
  const ld = p(t, 14.7, 15.6, inOut);
  const [lx, ly] = lp(ld);
  return (
    <g opacity={o}>
      <g transform={`translate(540 620) scale(${pulse(Q.thought)}) translate(-540 -620)`}>
        <Draw d={coin(540, 620, 90)} t={t} a={Q.thought} b={Q.thought + 0.7} len={600} />
        <Draw d="M 540 570 L 552 608 L 590 620 L 552 632 L 540 670 L 528 632 L 490 620 L 528 608 Z" t={t} a={Q.thought + 0.25} b={Q.thought + 0.85} len={400} color={G.champ} />
      </g>
      <Draw d="M 540 720 L 540 860" t={t} a={Q.thought + 0.9} b={Q.thought + 1.4} len={140} w={3} color={G.base} />
      {dot(9.0, 9.7, 720, 860)}
      <g transform={`translate(540 960) scale(${pulse(Q.decision)}) translate(-540 -960)`}>
        <Draw d={coin(540, 960, 90)} t={t} a={Q.decision} b={Q.decision + 0.7} len={600} />
        <Draw d="M 540 1010 L 540 965 M 540 965 L 500 915 M 540 965 L 580 915" t={t} a={Q.decision + 0.25} b={Q.decision + 0.85} len={200} color={G.champ} />
      </g>
      <Draw d="M 540 1060 L 540 1200" t={t} a={Q.decision + 0.9} b={Q.decision + 1.4} len={140} w={3} color={G.base} />
      {dot(11.0, 11.7, 1060, 1200)}
      <g transform={`translate(540 1300) scale(${pulse(Q.outcome)}) translate(-540 -1300)`}>
        <Draw d={coin(540, 1300, 90)} t={t} a={Q.outcome} b={Q.outcome + 0.7} len={600} />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={495} y={1328 - i * 22 - 6 * p(t, Q.outcome + 0.3 + i * 0.15, Q.outcome + 0.55 + i * 0.15, snap)} width={90} height={12} rx={3} fill={F} opacity={p(t, Q.outcome + 0.3 + i * 0.15, Q.outcome + 0.45 + i * 0.15)} />
        ))}
      </g>
      <Label x={800} y={630} text="THOUGHT" t={t} at={Q.thought + 0.35} />
      <Label x={800} y={970} text="DECISION" t={t} at={Q.decision + 0.35} />
      <Label x={800} y={1310} text="OUTCOME" t={t} at={Q.outcome + 0.35} />
      {/* feedback loop: outcomes reshape thinking */}
      {loop > 0 && <path d={loopD} fill="none" stroke={S} strokeWidth={2.5} strokeDasharray="10 12" opacity={loop * 0.9} />}
      {ld > 0 && ld < 1 && <circle cx={lx} cy={ly} r={8} fill={G.spec} filter="url(#lift)" />}
      <Label x={200} y={970} text="LOOP" t={t} at={14.5} size={26} color={C.dim} />
    </g>
  );
};

const TimeScene: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[3];
  const o = win(t, s.t0, s.t1);
  const grow = p(t, Q.later_grow, Q.later_grow + 3.0, inOut);
  const tilt = kf(t, [Q.now_drop, Q.now_drop + 0.5, Q.later_grow + 1.6, Q.later_grow + 2.8], [0, -9, -9, 10], inOut);
  const curve = p(t, Q.curve, Q.curve + 1.6, inOut);
  const yv = (x: number) => 1560 - (Math.pow(1.11, x * 40) - 1) / (Math.pow(1.11, 40) - 1) * 420;
  const curveD = 'M ' + new Array(61).fill(0).map((_, i) => `${(180 + (i / 60) * 720).toFixed(1)} ${yv(i / 60).toFixed(1)}`).join(' L ');
  const area = curveD + ' L 900 1580 L 180 1580 Z';
  const marks = [{x: 0.1, l: '1Y', at: 23.3}, {x: 0.5, l: '5Y', at: 23.9}, {x: 1.0, l: '10Y', at: 24.5}];
  return (
    <g opacity={o}>
      <Draw d="M 540 520 L 540 1010 M 440 1010 L 640 1010" t={t} a={Q.scale_in} b={Q.scale_in + 0.7} len={700} />
      <g transform={`rotate(${tilt} 540 540)`}>
        <Draw d="M 260 540 L 820 540" t={t} a={Q.scale_in + 0.25} b={Q.scale_in + 0.9} len={560} />
        <g transform={`rotate(${-tilt} 260 540)`}>
          <Draw d="M 260 540 L 190 700 M 260 540 L 330 700 M 170 700 L 350 700" t={t} a={Q.scale_in + 0.5} b={Q.scale_in + 1.1} len={600} w={3} />
          {t > Q.now_drop && <g opacity={p(t, Q.now_drop, Q.now_drop + 0.2)}><CoinMark cx={260} cy={668 - 30 * (1 - p(t, Q.now_drop, Q.now_drop + 0.3, snap))} r={26} spin={t * 4} /></g>}
          <Label x={260} y={780} text="NOW" t={t} at={Q.now_drop} />
        </g>
        <g transform={`rotate(${-tilt} 820 540)`}>
          <Draw d="M 820 540 L 750 700 M 820 540 L 890 700 M 730 700 L 910 700" t={t} a={Q.scale_in + 0.5} b={Q.scale_in + 1.1} len={600} w={3} />
          {new Array(9).fill(0).map((_, i) => {
            const k = clamp(grow * 9 - i);
            return k > 0 ? <ellipse key={i} cx={820} cy={688 - i * 14 - (1 - k) * 40} rx={30} ry={8} fill={F} stroke={G.shadow} strokeWidth={1} opacity={k} /> : null;
          })}
          <Label x={820} y={780} text="LATER" t={t} at={Q.later_grow} />
        </g>
      </g>
      <Draw d="M 180 1580 L 900 1580" t={t} a={Q.curve - 0.3} b={Q.curve + 0.3} len={720} w={2} color={C.card} glow={false} />
      {curve > 0 && <path d={area} fill="url(#gArea)" opacity={curve * 0.55} />}
      {curve > 0 && <path d={curveD} fill="none" stroke={S} strokeWidth={5} strokeDasharray={1400} strokeDashoffset={1400 * (1 - curve)} filter="url(#lift)" />}
      {marks.map((m) => {
        const x = 180 + m.x * 720;
        const y = yv(m.x);
        const k = p(t, m.at, m.at + 0.3, snap);
        return k > 0 ? (
          <g key={m.l}>
            <circle cx={x} cy={y} r={10 * k} fill={G.spec} filter="url(#lift)" />
            <Label x={x} y={y - 26} text={m.l} t={t} at={m.at} size={26} color={C.text} />
          </g>
        ) : null;
      })}
      <Label x={900} y={1100} text="+97%" t={t} at={25.0} size={44} color={G.champ} anchor="end" />
    </g>
  );
};

const Discipline: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[4];
  const o = win(t, s.t0, s.t1);
  const flick = 1 + 0.08 * Math.sin(t * 22) + 0.05 * Math.sin(t * 37);
  const fade = 1 - p(t, Q.flame_out - 0.3, Q.flame_out + 0.35, inOut);
  const smoke = p(t, Q.flame_out, Q.flame_out + 1.0);
  const swing = Math.sin((t - Q.metronome) * Math.PI * 1.6) * 24 * p(t, Q.metronome, Q.metronome + 0.4);
  const bars = p(t, Q.bars, Q.bars + 1.4, out);
  const mot = [0.9, 0.3, 0.75, 0.15, 0.55, 0.05];
  const dis = [0.3, 0.38, 0.47, 0.57, 0.68, 0.8];
  const trend = p(t, 33.0, 33.8, inOut);
  return (
    <g opacity={o}>
      <g transform={`translate(300 760) scale(${flick * fade + 0.0001}) translate(-300 -760)`} opacity={fade}>
        <Draw d="M 300 640 C 370 720 360 790 300 840 C 240 790 230 720 300 640 Z M 300 720 C 330 760 325 795 300 815 C 275 795 270 760 300 720" t={t} a={Q.flame} b={Q.flame + 0.8} len={900} color={G.champ} />
      </g>
      {smoke > 0 && smoke < 1 && <path d={`M 300 ${700 - smoke * 120} C ${320} ${670 - smoke * 160} ${280} ${640 - smoke * 200} ${305} ${600 - smoke * 240}`} fill="none" stroke={C.dim} strokeWidth={2} opacity={0.5 * (1 - smoke)} />}
      <Label x={300} y={920} text="MOTIVATION" t={t} at={Q.flame + 0.35} />
      <Draw d="M 720 860 L 690 860 L 740 620 L 840 620 L 890 860 Z" t={t} a={Q.metronome - 0.5} b={Q.metronome + 0.15} len={900} />
      <g transform={`rotate(${swing} 790 840)`}>
        <Draw d="M 790 840 L 790 660 M 770 720 L 810 720" t={t} a={Q.metronome - 0.25} b={Q.metronome + 0.15} len={260} color={G.champ} />
      </g>
      <Label x={790} y={920} text="DISCIPLINE" t={t} at={Q.metronome} />
      <Draw d="M 160 1500 L 920 1500" t={t} a={Q.bars - 0.3} b={Q.bars + 0.15} len={760} w={2} color={C.card} glow={false} />
      {mot.map((v, i) => {
        const k = p(t, Q.bars + i * 0.12, Q.bars + 0.6 + i * 0.12, snap);
        return <rect key={'m' + i} x={190 + i * 120} y={1500 - v * 380 * k} width={34} height={v * 380 * k} fill="none" stroke={C.dim2} strokeWidth={2.5} />;
      })}
      {dis.map((v, i) => {
        const k = p(t, Q.bars + 0.06 + i * 0.12, Q.bars + 0.66 + i * 0.12, snap);
        return <rect key={'d' + i} x={232 + i * 120} y={1500 - v * 380 * k} width={34} height={v * 380 * k} rx={2} fill={F} filter="url(#lift)" />;
      })}
      {trend > 0 && <path d={`M 249 ${1500 - 0.3 * 380 - 24} L ${249 + 600 * trend} ${1500 - (0.3 + 0.5 * trend) * 380 - 24}`} stroke={G.champ} strokeWidth={3} strokeDasharray="4 10" strokeLinecap="round" />}
      <Label x={930} y={1150} text="+167%" t={t} at={33.6} size={42} color={G.champ} anchor="end" />
      {bars > 0 && <Label x={190} y={1550} text="FEELING" t={t} at={Q.bars + 0.4} size={22} color={C.dim2} anchor="start" />}
      {bars > 0 && <Label x={890} y={1550} text="SYSTEM" t={t} at={Q.bars + 0.6} size={22} color={G.base} anchor="end" />}
    </g>
  );
};

const Decide: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[5];
  const o = win(t, s.t0, s.t1);
  const flat = p(t, Q.flatten, Q.flatten + 0.9, inOut);
  const draw = p(t, Q.heartbeat, Q.heartbeat + 1.3, inOut);
  const jitter = (1 - flat) * Math.sin(t * 30) * 6;
  const pts = new Array(61).fill(0).map((_, i) => {
    const x = 120 + i * 11;
    const j = hash(i * 3.3 + Math.floor(t * 8) * 0.0) - 0.5;
    const spike = i % 7 === 3 ? -170 : i % 7 === 4 ? 120 : j * 70;
    return [x, 960 + spike * (1 - flat) + jitter];
  });
  const d = 'M ' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ');
  const lineFade = 1 - 0.65 * p(t, 40.2, 40.6);
  // knight + board: two deliberate L-moves
  const kn = p(t, Q.knight, Q.knight + 0.8, inOut);
  const board = p(t, 40.2, 40.7);
  const j1 = p(t, 41.0, 41.4, inOut);
  const j2 = p(t, 41.8, 42.2, inOut);
  const kx = -240 * j1 + 240 * j2;
  const ky = -120 * j1 - 120 * j2 - 60 * (Math.sin(j1 * Math.PI) + Math.sin(j2 * Math.PI));
  return (
    <g opacity={o}>
      <g opacity={lineFade}>
        <path d={d} fill="none" stroke={flat < 0.5 ? C.dim : S} strokeWidth={4} strokeDasharray={2400} strokeDashoffset={2400 * (1 - draw)} filter="url(#lift)" />
      </g>
      <Label x={420} y={720} text="REACT" t={t} at={Q.heartbeat + 0.35} color={C.dim} />
      {t > Q.flatten && <line x1={330} y1={708} x2={510} y2={708} stroke={G.champ} strokeWidth={3} strokeDasharray={180} strokeDashoffset={180 * (1 - p(t, Q.flatten, Q.flatten + 0.4))} />}
      <Label x={420} y={780} text="RESPOND" t={t} at={Q.flatten + 0.5} color={G.champ} />
      {board > 0 && new Array(12).fill(0).map((_, i) => {
        const c = i % 4;
        const r = Math.floor(i / 4);
        return <rect key={i} x={480 + c * 120} y={700 + r * 120} width={120} height={120} fill={(c + r) % 2 ? '#26272A' : 'none'} stroke={C.card} strokeWidth={1.5} opacity={board * 0.9} />;
      })}
      {board > 0 && <rect x={480 + 1 * 120} y={700 + 1 * 120} width={120} height={120} fill="none" stroke={G.base} strokeWidth={2} strokeDasharray="6 8" opacity={board * (1 - j1)} />}
      {kn > 0 && (
        <g transform={`translate(${kx} ${ky})`}>
          <path d="M 840 1060 L 960 1060 L 950 1030 L 930 1030 C 930 990 950 960 940 930 C 930 900 900 880 870 870 L 860 850 L 845 880 C 820 890 800 910 805 935 L 835 945 C 850 950 860 960 855 975 C 845 1000 845 1020 850 1030 L 840 1030 Z"
            fill={kn > 0.95 ? 'url(#gFk)' : 'none'} fillOpacity={0.25} stroke={S} strokeWidth={4} strokeDasharray={900} strokeDashoffset={900 * (1 - kn)} filter="url(#lift)" />
        </g>
      )}
    </g>
  );
};

const Standards: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[6];
  const o = win(t, s.t0, s.t1);
  const lvl = kf(t, [Q.raise1, Q.raise1 + 0.4, Q.raise2, Q.raise2 + 0.4, Q.raise3, Q.raise3 + 0.4], [0, 1, 1, 2, 2, 3], snap);
  const steps = 'M 160 1460 L 360 1460 L 360 1300 L 560 1300 L 560 1140 L 760 1140 L 760 980 L 920 980';
  const by = 1438 - lvl * 160;
  const raises = [Q.raise1, Q.raise2, Q.raise3];
  const ring = (at: number) => p(t, at + 0.35, at + 1.1);
  return (
    <g opacity={o}>
      <Draw d={steps} t={t} a={Q.steps} b={Q.steps + 1.0} len={1600} />
      {/* previous floors: dashed lines left behind as the standard rises */}
      {raises.map((at, i) => (
        <Draw key={i} d={`M 120 ${1438 + 11 - i * 160} L 960 ${1438 + 11 - i * 160}`} t={t} a={at + 0.2} b={at + 0.5} w={1.5} color={C.dim2} glow={false} dash="6 12" op={0.8} />
      ))}
      {t > Q.raise1 - 0.4 && (
        <g opacity={p(t, Q.raise1 - 0.4, Q.raise1)}>
          <rect x={180 + lvl * 200} y={by} width={160} height={22} rx={4} fill={F} filter="url(#lift)" />
          <rect x={184 + lvl * 200} y={by + 2} width={152} height={4} rx={2} fill={G.spec} opacity={0.7} />
        </g>
      )}
      {raises.map((at, i) => {
        const k = ring(at);
        return k > 0 && k < 1 ? <ellipse key={'r' + i} cx={260 + (i + 1) * 200} cy={1449 - (i + 1) * 160} rx={80 + k * 120} ry={11 + k * 18} fill="none" stroke={G.champ} strokeWidth={2 * (1 - k)} opacity={1 - k} /> : null;
      })}
      {raises.map((at, i) => (
        <Label key={'l' + i} x={260 + (i + 1) * 200} y={1400 - (i + 1) * 160} text={`LEVEL ${i + 1}`} t={t} at={at + 0.3} size={24} color={i === 2 ? G.champ : C.dim} />
      ))}
      <Label x={540} y={1600} text="THE STANDARD BECOMES THE FLOOR" t={t} at={Q.raise3 + 0.6} size={30} />
    </g>
  );
};

const Entries: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[7];
  const o = win(t, s.t0, s.t1);
  const fill = p(t, Q.grid, Q.grid + 5.0, Easing.bezier(0.4, 0, 0.6, 1));
  const n = 360;
  const lit = Math.floor(fill * n);
  const sweep = p(t, 56.6, 57.8, inOut) * 2.4 - 0.4;
  const zoom = p(t, 58.9, 59.6, inOut);
  const sc = 1 - 0.74 * zoom;
  const tx = (35 - sc * 180) * zoom;
  const ty = (760 - sc * 560) * zoom;
  const years = [1, 2, 3, 4];
  const counter = t < 59.4 ? String(lit).padStart(3, '0') : (360 + Math.floor(1440 * p(t, 59.4, 60.3))).toLocaleString('en-US');
  return (
    <g opacity={o}>
      <g transform={zoom > 0 ? `translate(${tx} ${ty}) scale(${sc})` : undefined}>
        {new Array(n).fill(0).map((_, i) => {
          const c = i % 15;
          const r = Math.floor(i / 15);
          const on = i < lit;
          const fresh = on && i > lit - 10;
          const sw = Math.exp(-Math.pow(((c / 15 + r / 24) / 2 - sweep) / 0.06, 2));
          return <rect key={i} x={180 + c * 49} y={560 + r * 40} width={36} height={28} rx={4} fill={on ? (fresh || sw > 0.5 ? G.champ : F) : 'none'} stroke={on ? 'none' : C.card} strokeWidth={1.6} opacity={on ? 0.82 + 0.18 * sw : p(t, Q.grid - 0.3, Q.grid + 0.4) * 0.8} />;
        })}
      </g>
      {zoom > 0 && years.map((y, k) => {
        const f = p(t, 59.3 + k * 0.18, 59.9 + k * 0.18, inOut);
        const x0 = 35 + (k + 1) * (191 + 14);
        const cells = Math.floor(f * 360);
        return (
          <g key={y} opacity={zoom}>
            {new Array(360).fill(0).map((_, i) => {
              const c = i % 15;
              const r = Math.floor(i / 15);
              return <rect key={i} x={x0 + c * 12.74} y={760 + r * 10.4} width={9.4} height={7.3} rx={1.2} fill={i < cells ? F : 'none'} stroke={i < cells ? 'none' : C.card} strokeWidth={0.8} />;
            })}
          </g>
        );
      })}
      {zoom > 0 && [1, 2, 3, 4, 5].map((y, k) => <Label key={y} x={35 + 95 + k * 205} y={1060} text={`Y${y}`} t={t} at={59.5 + k * 0.1} size={22} color={k === 0 ? G.champ : C.dim} />)}
      <text x={540} y={1600} textAnchor="middle" fontFamily="Prata, serif" fontSize={96} fill={F} opacity={p(t, Q.counter, Q.counter + 0.3)} filter="url(#lift)">
        {counter}
      </text>
      <Label x={540} y={1660} text="ENTRIES" t={t} at={Q.counter} />
    </g>
  );
};

const Reveal: React.FC<{t: number}> = ({t}) => {
  const s = T.scenes[8];
  const o = win(t, s.t0, 70.05, 0.16, 0.6);
  const fold = p(t, Q.fold, Q.fold + 1.2, inOut);
  const seal = p(t, Q.seal, Q.seal + 0.4, snap);
  const ring = p(t, Q.seal, Q.seal + 1.2);
  const shrink = p(t, 66.5, 67.2, inOut);
  const wPage = 300 * (1 - fold);
  const rot = p(t, Q.seal, 67, inOut) * 18;
  const sc = (0.6 + 0.4 * seal) * (1 - 0.72 * shrink);
  return (
    <g opacity={o}>
      {fold < 1 && (
        <g opacity={1 - p(t, Q.fold + 1.0, Q.fold + 1.3)}>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={540 - wPage * 0.85} y1={820 + i * 70 + fold * 10} x2={540 - 20} y2={820 + i * 70 + fold * 10} stroke={C.card} strokeWidth={1.5} />
          ))}
          <path d={`M 540 760 L ${540 - wPage} ${760 + fold * 40} L ${540 - wPage} ${1160 - fold * 40} L 540 1160 Z`} fill="none" stroke={S} strokeWidth={3.5} filter="url(#lift)" />
          <path d={`M 540 760 L ${540 + wPage} ${760 + fold * 40} L ${540 + wPage} ${1160 - fold * 40} L 540 1160 Z`} fill="none" stroke={S} strokeWidth={3.5} filter="url(#lift)" />
        </g>
      )}
      {seal > 0 && (
        <g opacity={clamp(seal * 1.5)} transform={`translate(540 ${960 - 140 * shrink}) scale(${sc}) rotate(${rot}) translate(-540 -960)`}>
          <circle cx={540} cy={960} r={150} fill="none" stroke={G.base} strokeWidth={1.5} opacity={0.7} />
          <path id="sealPath" d="M 540 960 m -136 0 a 136 136 0 1 1 272 0 a 136 136 0 1 1 -272 0" fill="none" />
          <text fontFamily="Raleway, sans-serif" fontWeight={600} fontSize={17} letterSpacing={7} fill={G.champ} opacity={p(t, Q.seal + 0.5, Q.seal + 1.1) * (1 - shrink)}>
            <textPath href="#sealPath">WRITTEN DAILY · COMPOUNDED QUIETLY · SEALED YEARS AGO ·</textPath>
          </text>
          <g filter="url(#lift)">
            <circle cx={540} cy={960} r={120} fill="none" stroke={S} strokeWidth={7} />
            <circle cx={540} cy={960} r={98} fill="none" stroke={G.base} strokeWidth={2.5} />
            <text x={540} y={992} textAnchor="middle" fontFamily="Prata, serif" fontSize={90} fill={F}>$</text>
          </g>
        </g>
      )}
      {t > Q.seal && ring < 1 && <circle cx={540} cy={960} r={120 + ring * 420} fill="none" stroke={G.champ} strokeWidth={4 * (1 - ring)} opacity={1 - ring} />}
    </g>
  );
};

const End: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 67.0, 70.05, 0.35, 0.7);
  if (o <= 0) return null;
  return (
    <>
      <div style={{position: 'absolute', top: 930, width: '100%', textAlign: 'center', opacity: o * p(t, 67.1, 67.5), fontFamily: 'Raleway, sans-serif', fontWeight: 600, fontSize: 24, letterSpacing: '0.5em', color: C.dim}}>THE</div>
      <GoldText id="endGold" lines={['INVISIBLE LEDGER']} y={1022} size={58} sheen={p(t, 67.6, 69.0, inOut) * 1.5 - 0.25} op={o * p(t, 67.1, 67.6)} track={0.04 + 0.06 * p(t, 67.0, 70, inOut)} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
        <line x1={540 - 220 * p(t, 67.5, 68.1, inOut)} y1={1062} x2={540 + 220 * p(t, 67.5, 68.1, inOut)} y2={1062} stroke={S} strokeWidth={2.5} />
        {t > 68.15 && (
          <text x={540} y={1112} textAnchor="middle" fontFamily="Raleway, sans-serif" fontWeight={600} fontSize={22} letterSpacing={7} fill={C.text} opacity={0.85}>
            {'ENTRY № 059 · TODAY'.slice(0, Math.ceil(19 * clamp((t - 68.15) / 0.55)))}
          </text>
        )}
        {t > 68.7 && <circle cx={540 + 150} cy={1105} r={4} fill={G.champ} opacity={0.5 + 0.5 * Math.sin((t - 68.7) * 9)} />}
      </svg>
    </>
  );
};

// ------------------------------------------------------------------ camera
const BOUNDS = T.scenes.slice(1, 9).map((s) => s.t0); // whip transitions at scene starts (end uses a match cut)
const BEATS = Object.values(Q) as number[];

export const Ledger: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const si = Math.max(0, T.scenes.findIndex((s) => t >= s.t0 && t < s.t1));
  const sc = T.scenes[si];
  const k = clamp((t - sc.t0) / (sc.t1 - sc.t0));
  // per-scene move: alternate slow push-in and pull-out, with a lateral drift
  const move = si === 9 ? 1 + 0.09 * inOut(k) : si % 2 === 0 ? 1 + 0.07 * inOut(k) : 1.07 - 0.07 * inOut(k);
  const driftX = Math.sin(t * 0.37 + si) * 14;
  const driftY = Math.cos(t * 0.29 + si * 1.7) * 10;
  // punch on every beat: quick attack, smooth decay
  let punch = 0;
  for (const b of BEATS) if (t >= b && t < b + 0.6) punch += 0.016 * Math.min(1, (t - b) / 0.05) * Math.exp(-(t - b) / 0.18);
  // whip transitions: horizontal travel + directional motion blur, centred on each scene boundary
  let whipX = 0;
  let blur = 0;
  BOUNDS.forEach((b, i) => {
    const w = Math.exp(-Math.pow((t - b) / 0.085, 2));
    const dir = i % 2 === 0 ? 1 : -1;
    whipX += dir * w * 230 * Math.sign(t - b || 1) * -1;
    blur += w * 34;
  });
  // standards: camera follows the rising bar
  const follow = si === 6 ? kf(t, [Q.raise1, Q.raise1 + 0.5, Q.raise2, Q.raise2 + 0.5, Q.raise3, Q.raise3 + 0.5], [0, 60, 60, 120, 120, 180], inOut) : 0;
  const zoom = move + punch;
  const sheenX = ((t * 260) % 2600) - 600;
  return (
    <AbsoluteFill style={{backgroundColor: C.bg}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="whipBlur" x="-15%" y="-5%" width="130%" height="110%">
          <feGaussianBlur stdDeviation={`${blur.toFixed(2)} ${(blur * 0.06).toFixed(2)}`} />
        </filter>
      </svg>
      <Backdrop t={t} px={driftX + whipX} py={driftY + follow} />
      <AbsoluteFill style={{transform: `translate(${whipX + driftX}px, ${driftY + follow}px) scale(${zoom})`, filter: blur > 0.6 ? 'url(#whipBlur)' : undefined}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
          <defs>
            {/* metallic stroke: antique → base → champagne → base, with a slow light sweep across the frame */}
            <linearGradient id="gS" gradientUnits="userSpaceOnUse" x1={sheenX} y1={0} x2={sheenX + 900} y2={700} spreadMethod="reflect">
              <stop offset="0" stopColor={G.shadow} />
              <stop offset="0.3" stopColor={G.base} />
              <stop offset="0.55" stopColor={G.mid} />
              <stop offset="0.72" stopColor={G.champ} />
              <stop offset="0.8" stopColor={G.spec} />
              <stop offset="0.88" stopColor={G.mid} />
              <stop offset="1" stopColor={G.base} />
            </linearGradient>
            <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={G.champ} />
              <stop offset="0.42" stopColor={G.mid} />
              <stop offset="0.78" stopColor={G.base} />
              <stop offset="1" stopColor={G.shadow} />
            </linearGradient>
            <linearGradient id="gFk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={G.mid} />
              <stop offset="1" stopColor={G.shadow} />
            </linearGradient>
            <linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={G.mid} stopOpacity="0.35" />
              <stop offset="1" stopColor={G.base} stopOpacity="0" />
            </linearGradient>
            {/* restrained lift: soft shadow beneath + faint warm bloom (no heavy glow) */}
            <filter id="lift" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#000" floodOpacity="0.6" result="sh" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" />
              <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.35 0" result="bl" />
              <feMerge>
                <feMergeNode in="sh" />
                <feMergeNode in="bl" />
              </feMerge>
            </filter>
          </defs>
          {t < 3.5 && <Hook t={t} />}
          {t > 3.1 && t < 7.6 && <Title t={t} />}
          {t > 7.3 && t < 16.2 && <Chain t={t} />}
          {t > 15.9 && t < 25.7 && <TimeScene t={t} />}
          {t > 25.4 && t < 34.7 && <Discipline t={t} />}
          {t > 34.4 && t < 42.7 && <Decide t={t} />}
          {t > 42.4 && t < 50.7 && <Standards t={t} />}
          {t > 50.4 && t < 60.7 && <Entries t={t} />}
          {t > 60.4 && <Reveal t={t} />}
        </svg>
        <Words text="Every fortune is written twice." t={t} at={Q.hook_text} y={420} size={85} gold={['twice']} out={3.05} />
        <TitleText t={t} />
        <Words text="The first time, no one sees it." t={t} at={7.6} y={300} size={73} out={9.75} gold={['first']} />
        <Words text="It is written in thought." t={t} at={Q.chain_text} y={1520} size={78} gold={['thought']} out={15.75} />
        <Words text="The price of now" t={t} at={16.4} y={300} size={76} out={19.0} gold={['now']} />
        <Words text="is paid later." t={t} at={Q.time_text} y={300} size={76} out={25.25} gold={['later']} />
        <Words text="Motivation is a feeling." t={t} at={26.0} y={300} size={73} out={29.1} gold={['feeling']} />
        <Words text="Discipline is a decision." t={t} at={Q.disc_text} y={300} size={73} out={34.25} gold={['decision']} />
        <Words text="Emotion reacts." t={t} at={35.0} y={340} size={78} out={37.8} gold={[]} />
        <Words text="Clarity decides." t={t} at={Q.decide_text} y={1260} size={85} out={42.25} gold={['decides']} />
        <Words text="You don't rise to a goal." t={t} at={43.0} y={300} size={73} out={47.5} gold={['goal']} />
        <Words text="You rise to a standard." t={t} at={Q.std_text} y={420} size={73} out={50.25} gold={['standard']} />
        <Words text="Small entries." t={t} at={51.0} y={300} size={81} out={55.7} gold={['Small']} />
        <Words text="Every single day." t={t} at={Q.entries_text} y={300} size={81} out={60.25} gold={['day']} />
        <Words text="By the time wealth is visible," t={t} at={Q.reveal_text1} y={360} size={71} out={66.4} gold={['visible']} />
        <Words text="the ledger was written years ago." t={t} at={Q.reveal_text2} y={1300} size={71} out={66.6} gold={['years']} />
        <End t={t} />
      </AbsoluteFill>
      <Ticker t={t} />
      {withAudio && <Audio src={staticFile('audio/invisible-ledger.wav')} />}
    </AbsoluteFill>
  );
};
