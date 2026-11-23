import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import T from './timeline.json';

/**
 * THE APPROVAL TRAP — Confidence Accelerator guide.
 * Guide palette (sampled from the PDF): white pages, pale-blue cards #CEE6FD (borders #84C1FA, #B5DAFC),
 * deep-navy headings #091C53, slate body #495D89, chart blues #03274A → #064B8C → #086FCF. Clean sans.
 * The individual is an abstract "self" mark (a royal-blue circle) — no human figures or silhouettes.
 */
const C = {white: '#FFFFFF', bg2: '#EEF6FE', card: '#CEE6FD', line: '#84C1FA', line2: '#B5DAFC', navy: '#091C53', slate: '#495D89', b1: '#03274A', b2: '#064B8C', b3: '#086FCF', soft: '#A9B8D1', warn: '#9AA8C2'};
const BLUE_CSS = `linear-gradient(100deg, ${C.b2} 0%, ${C.b3} 60%, #3D92E0 100%)`;
const Q = T.cues;
const W = 1080;
const H = 1920;
const FONT = '"Plus Jakarta Sans", sans-serif';
const CX = 540;
const CY = 1000;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const snap = Easing.bezier(0.3, 1.45, 0.5, 1);
const p = (t: number, a: number, b: number, e = out) => e(clamp((t - a) / (b - a)));
const win = (t: number, a: number, b: number, fi = 0.16, fo = 0.16) => Math.min(p(t, a, a + fi), 1 - p(t, b - fo, b, inOut));
const kf = (t: number, xs: number[], ys: number[], e = inOut) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const Lbl: React.FC<{x: number; y: number; text: string; t: number; at: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; weight?: number}> = ({x, y, text, t, at, size = 28, color = C.slate, anchor = 'middle', weight = 700}) => {
  const k = p(t, at, at + 0.32);
  if (k <= 0) return null;
  return <text x={x} y={y + (1 - k) * 12} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} letterSpacing={size * 0.12} fill={color} opacity={k}>{text}</text>;
};

const Words: React.FC<{text: string; t: number; at: number; out: number; y: number; size?: number; acc?: string[]}> = ({text, t, at, out: o, y, size = 72, acc = []}) => {
  const vis = 1 - p(t, o, o + 0.2, inOut);
  if (t < at - 0.05 || vis <= 0) return null;
  return (
    <div style={{position: 'absolute', top: y - (t - at) * 5 - p(t, o, o + 0.2) * 24, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.02em', color: C.navy, opacity: vis}}>
      {text.split(' ').map((w, i) => {
        const k = p(t, at + i * 0.065, at + i * 0.065 + 0.36);
        const isAcc = acc.includes(w.replace(/[.,?']/g, ''));
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.24em', transform: `translateY(${(1 - k) * 32}px)`, filter: `blur(${(1 - k) * 7}px)`, opacity: k, ...(isAcc ? {background: BLUE_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {})}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** the self mark: royal-blue disc, white inner ring, YOU */
const Self: React.FC<{x?: number; y?: number; r?: number; op?: number; hidden?: number; label?: string; glow?: number}> = ({x = CX, y = CY, r = 92, op = 1, hidden = 0, label = 'YOU', glow = 0}) => {
  // hidden: fraction of the disc covered by slices (hiding parts of yourself)
  const a0 = -Math.PI / 2;
  const a1 = a0 + Math.PI * 2 * (1 - hidden);
  const big = 1 - hidden > 0.5 ? 1 : 0;
  const d = hidden <= 0.001 ? '' : `M ${x} ${y} L ${x + Math.cos(a0) * r} ${y + Math.sin(a0) * r} A ${r} ${r} 0 ${big} 1 ${x + Math.cos(a1) * r} ${y + Math.sin(a1) * r} Z`;
  return (
    <g opacity={op}>
      {glow > 0 && <circle cx={x} cy={y} r={r + 40 * glow} fill={C.b3} opacity={0.12 * glow} filter="url(#blur18)" />}
      <circle cx={x} cy={y + 14} r={r} fill={C.navy} opacity={0.12} filter="url(#blur18)" />
      {hidden <= 0.001 ? <circle cx={x} cy={y} r={r} fill="url(#selfG)" /> : <path d={d} fill="url(#selfG)" />}
      {hidden > 0.001 && <circle cx={x} cy={y} r={r} fill="none" stroke={C.line} strokeWidth={2} strokeDasharray="6 8" />}
      <circle cx={x} cy={y} r={r * 0.72} fill="none" stroke={C.white} strokeWidth={r * 0.035} opacity={0.6 * (1 - hidden)} />
      {label && <text x={x} y={y + r * 0.16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={r * 0.42} letterSpacing={r * 0.04} fill={C.white} opacity={1 - hidden}>{label}</text>}
    </g>
  );
};

/** an expectation card: white, pale-blue border, soft shadow */
const Card: React.FC<{x: number; y: number; text: string; k: number; w?: number; tone?: string}> = ({x, y, text, k, w = 250, tone = C.navy}) => (
  k > 0 ? (
    <g opacity={clamp(k * 1.5)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * k})`}>
      <rect x={-w / 2} y={-30 + 8} width={w} height={60} rx={14} fill={C.navy} opacity={0.08} filter="url(#blur8)" />
      <rect x={-w / 2} y={-30} width={w} height={60} rx={14} fill={C.white} stroke={C.line} strokeWidth={2} />
      <text y={9} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} letterSpacing={2.5} fill={tone}>{text}</text>
    </g>
  ) : null
);

const EXPECT = [
  {txt: 'BE QUIETER', a: -2.4}, {txt: 'BE IMPRESSIVE', a: -1.55}, {txt: 'AGREE WITH US', a: -0.75}, {txt: 'FIT IN', a: 0.1},
  {txt: 'DON’T STAND OUT', a: 0.95}, {txt: 'BE MORE', a: 1.8}, {txt: 'PLAY IT SAFE', a: 2.6}, {txt: 'WHAT WILL THEY SAY?', a: 3.5},
];

// ------------------------------------------------------------------ backdrop: white → pale blue, soft drifting light, faint grid
const Backdrop: React.FC<{t: number; px: number; py: number; tension: number}> = ({t, px, py, tension}) => {
  const dots = useMemo(() => new Array(60).fill(0).map((_, i) => ({x: hash(i) * W, y: hash(i + 9) * H, r: 1.2 + hash(i + 2) * 2.4, s: 3 + hash(i + 4) * 9, ph: hash(i + 6) * 6})), []);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.white} 0%, ${C.bg2} 100%)`}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 45% at ${50 + Math.sin(t * 0.15) * 12}% ${50 + Math.cos(t * 0.12) * 6}%, rgba(132,193,250,${0.18 + 0.12 * tension}) 0%, transparent 70%)`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {new Array(13).fill(0).map((_, i) => <line key={'v' + i} x1={(i * 90 - px * 0.3 + W * 4) % W} y1={0} x2={(i * 90 - px * 0.3 + W * 4) % W} y2={H} stroke={C.line2} strokeWidth={1} opacity={0.22} />)}
        {new Array(22).fill(0).map((_, i) => <line key={'h' + i} x1={0} y1={(i * 90 - py * 0.3 + H * 4) % H} x2={W} y2={(i * 90 - py * 0.3 + H * 4) % H} stroke={C.line2} strokeWidth={1} opacity={0.22} />)}
        {dots.map((d, i) => <circle key={i} cx={(d.x - px * 0.6 + W * 3) % W} cy={(d.y - t * d.s - py * 0.6 + H * 6) % H} r={d.r} fill={C.line} opacity={0.25 + 0.2 * Math.sin(t * 1.3 + d.ph)} />)}
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ top meter: SELF-TRUST vs APPROVAL SOUGHT (changes every second)
const Meter: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 3.2, 69.8, 0.3, 0.4);
  if (o <= 0) return null;
  const trust = kf(t, [3, 9, 20, 31, 43, 49, 54, 64, 68], [62, 48, 34, 18, 9, 30, 52, 86, 100]);
  const sought = Math.floor(kf(t, [3, 9, 20, 31, 43, 54, 70], [0, 14, 46, 120, 188, 196, 196], (x) => x));
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 160, opacity: o, fontFamily: FONT}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 23, fontWeight: 700, letterSpacing: '0.12em', color: C.slate}}>
        <span>SELF-TRUST <span style={{color: C.b3}}>{Math.round(trust)}%</span></span>
        <span>APPROVAL SOUGHT <span style={{color: C.navy}}>{sought}</span></span>
      </div>
      <div style={{position: 'relative', height: 10, marginTop: 14, background: C.card, borderRadius: 5}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: 10, width: `${trust}%`, background: `linear-gradient(90deg, ${C.b1}, ${C.b3})`, borderRadius: 5}} />
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 1 (0–9): fear of what someone else might think
const Fear: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 0, 9);
  const s = p(t, Q.you, Q.you + 0.5, snap);
  const ring = kf(t, [Q.crowd, 8.9], [440, 300]);
  return (
    <g opacity={o}>
      <Self r={92 * s} op={s} />
      {EXPECT.map((e, i) => {
        const at = Q.others + i * 0.28;
        const k = p(t, at, at + 0.4, snap);
        const rr = ring + Math.sin(t * 1.4 + i) * 10;
        const x = CX + Math.cos(e.a) * rr * 0.95;
        const y = CY + Math.sin(e.a) * rr * 1.25;
        const bub = p(t, Q.bubbles + i * 0.3, Q.bubbles + i * 0.3 + 0.3);
        return k > 0 ? (
          <g key={i}>
            <line x1={x} y1={y} x2={CX + Math.cos(e.a) * 100} y2={CY + Math.sin(e.a) * 100} stroke={C.line} strokeWidth={2} strokeDasharray="5 9" opacity={k} />
            {t < Q.crowd + 0.3 + i * 0.12 && <circle cx={x} cy={y} r={30 * k} fill={C.white} stroke={C.line} strokeWidth={3} />}
            <Card x={CX + (x - CX) * 0.92} y={y} text={e.txt} k={p(t, Q.crowd + i * 0.12, Q.crowd + 0.4 + i * 0.12, snap)} w={e.txt.length > 12 ? 290 : 220} />
            {bub > 0 && t < Q.crowd + i * 0.12 && (
              <g opacity={bub} transform={`translate(${x + 26} ${y - 52}) scale(${bub})`}>
                <rect x={0} y={-24} width={74} height={44} rx={22} fill={C.card} />
                {[0, 1, 2].map((d) => <circle key={d} cx={20 + d * 17} cy={-2} r={4.5} fill={C.b2} opacity={0.4 + 0.6 * ((Math.floor(t * 6) + d) % 3 === 0 ? 1 : 0)} />)}
              </g>
            )}
          </g>
        ) : null;
      })}
      <Lbl x={CX} y={1600} text={`${Math.floor(clamp((t - Q.bubbles) / 4) * 8)} OPINIONS YOU IMAGINE`} t={t} at={Q.bubbles + 0.3} size={26} color={C.slate} />
    </g>
  );
};

const TitleCard: React.FC<{t: number}> = ({t}) => {
  const o = win(t, Q.title, Q.title_out, 0.1, 0.22);
  if (o <= 0) return null;
  const k1 = p(t, Q.title, Q.title + 0.45);
  const k2 = p(t, Q.title + 0.25, Q.title + 0.75);
  return (
    <div style={{position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, opacity: o}}>
      <div style={{fontSize: 28, fontWeight: 700, letterSpacing: '0.42em', color: C.slate, opacity: k1}}>CONFIDENCE ACCELERATOR</div>
      <div style={{marginTop: 18, fontSize: 124, fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.03em', color: C.navy, opacity: k2, transform: `translateY(${(1 - k2) * 36}px)`, filter: `blur(${(1 - k2) * 9}px)`}}>
        THE<br />
        <span style={{background: BLUE_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>APPROVAL</span><br />
        TRAP
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 2 (9–20): hesitate · change opinions · question · hide
const Shrink: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 9, 20);
  const part = t < Q.change ? 0 : t < Q.question ? 1 : t < Q.hide ? 2 : 3;
  const typed = 'I think we should'.slice(0, Math.max(0, Math.ceil(17 * clamp((t - Q.speak - 0.2) / 0.9)) - Math.ceil(17 * clamp((t - Q.erase) / 0.6))));
  const flips = [Q.flip1, Q.flip2, Q.flip3].filter((f) => t > f).length;
  const flipK = Math.max(...[Q.flip1, Q.flip2, Q.flip3].map((f) => p(t, f, f + 0.3)), 0);
  const qN = [Q.q1, Q.q2, Q.q3].filter((f) => t > f).length;
  const hidden = kf(t, [Q.s1, Q.s1 + 0.25, Q.s2, Q.s2 + 0.25, Q.s3, Q.s3 + 0.25, Q.s4, Q.s4 + 0.25], [0, 0.25, 0.25, 0.5, 0.5, 0.75, 0.75, 0.88], snap);
  return (
    <g opacity={o}>
      <Self hidden={part === 3 ? hidden : 0} r={92 - (part === 3 ? 0 : 0)} />
      {part === 0 && (
        <g opacity={win(t, 9, Q.change)}>
          <rect x={CX - 210} y={720} width={420} height={110} rx={28} fill={C.white} stroke={C.line} strokeWidth={2.5} />
          <path d={`M ${CX - 20} 830 L ${CX} 870 L ${CX + 20} 830`} fill={C.white} stroke={C.line} strokeWidth={2.5} />
          <text x={CX - 180} y={790} fontFamily={FONT} fontWeight={700} fontSize={36} fill={C.navy}>{typed}</text>
          {Math.floor(t * 3) % 2 === 0 && <rect x={CX - 180 + typed.length * 19.5} y={760} width={4} height={40} fill={C.b3} />}
          <Lbl x={CX} y={1250} text="HESITATE" t={t} at={Q.speak + 0.3} size={30} color={C.b3} />
          <Lbl x={CX} y={1300} text="DELETED BEFORE IT WAS SAID" t={t} at={Q.erase + 0.4} size={22} />
        </g>
      )}
      {part === 1 && (
        <g opacity={win(t, Q.change, Q.question)}>
          {[-1, 1].map((sd) => <path key={sd} d={`M ${CX + sd * 420} ${CY} L ${CX + sd * 140} ${CY}`} stroke={C.line} strokeWidth={4} markerEnd="url(#arr)" opacity={0.5 + 0.5 * Math.sin((t - Q.change) * 6 + sd)} />)}
          <g transform={`translate(${CX} 760) scale(${1 - 0.06 * Math.sin(flipK * Math.PI)}, ${Math.cos(flipK * Math.PI) * (flips % 2 ? -1 : 1) || 1})`}>
            <rect x={-170} y={-50} width={340} height={100} rx={22} fill={flips % 2 ? C.card : C.white} stroke={C.b3} strokeWidth={3} />
            <text y={14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} letterSpacing={3} fill={C.navy}>{flips % 2 ? 'I AGREE' : 'I DISAGREE'}</text>
          </g>
          <Lbl x={CX} y={1250} text="CHANGE YOUR OPINION" t={t} at={Q.change + 0.3} size={30} color={C.b3} />
          <Lbl x={CX} y={1300} text={`REVISED ${flips}×`} t={t} at={Q.flip1} size={22} />
        </g>
      )}
      {part === 2 && (
        <g opacity={win(t, Q.question, Q.hide)}>
          {[-1, 0, 1].map((b) => <path key={b} d={`M ${CX} ${CY - 100} C ${CX} 820 ${CX + b * 260} 820 ${CX + b * 260} 700`} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="8 10" />)}
          {[-1, 0, 1].map((b, i) => {
            const isQ = qN > i;
            return (
              <g key={b} transform={`translate(${CX + b * 260} 680) scale(${1 + 0.15 * Math.sin(clamp((t - [Q.q1, Q.q2, Q.q3][i]) / 0.3) * Math.PI)})`}>
                <circle r={44} fill={isQ ? C.white : C.b3} stroke={C.b3} strokeWidth={3} />
                <text y={16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={46} fill={isQ ? C.b3 : C.white}>{isQ ? '?' : '✓'}</text>
              </g>
            );
          })}
          <Lbl x={CX} y={1250} text="QUESTION EVERY DECISION" t={t} at={Q.question + 0.3} size={30} color={C.b3} />
          <Lbl x={CX} y={1300} text={`SECOND-GUESSED ${qN} OF 3`} t={t} at={Q.q1} size={22} />
        </g>
      )}
      {part === 3 && (
        <g>
          <Lbl x={CX} y={1250} text="HIDE PARTS OF YOURSELF" t={t} at={Q.hide + 0.3} size={30} color={C.b3} />
          <Lbl x={CX} y={1300} text={`${Math.round((1 - hidden) * 100)}% VISIBLE`} t={t} at={Q.s1} size={22} />
          {['HUMOUR', 'AMBITION', 'OPINIONS', 'TASTE'].map((s, i) => {
            const at = [Q.s1, Q.s2, Q.s3, Q.s4][i];
            const k = p(t, at, at + 0.4, out);
            const a = -Math.PI / 2 + (i + 0.5) * (Math.PI / 2);
            return k > 0 ? <Card key={s} x={CX + Math.cos(a) * (150 + 160 * k)} y={CY + Math.sin(a) * (150 + 140 * k)} text={s} k={1 - p(t, at + 0.6, at + 1.4) * 0.6} w={190} tone={C.soft} /> : null;
          })}
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 3 (20–31): approval reassures → strings attach, control drains
const Depend: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 20, 31);
  const likes = Math.floor(kf(t, [Q.likes, 24.6], [0, 128], (x) => x));
  const glow = p(t, Q.glow, Q.glow + 1) * (1 - p(t, Q.strings, Q.strings + 1));
  const nStr = Math.floor(clamp((t - Q.strings) / 4.8) * 10);
  const ctrl = kf(t, [Q.control, 30.6], [100, 22]);
  const pull = p(t, Q.pulled, 30.8, inOut);
  const sx = CX + Math.sin(t * 3.1) * 14 * pull;
  const sy = CY - 120 * pull;
  return (
    <g opacity={o}>
      {new Array(10).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + (i - 4.5) * 0.33;
        const ax = CX + Math.cos(a) * 520;
        const ay = 430 + Math.abs(i - 4.5) * 30;
        const k = p(t, Q.strings + i * 0.48, Q.strings + i * 0.48 + 0.35);
        return i < nStr + 1 && k > 0 ? (
          <g key={i}>
            <path d={`M ${ax} ${ay} Q ${(ax + sx) / 2} ${(ay + sy) / 2 + 60 * (1 - pull)} ${sx + (ax - sx) * (1 - k)} ${sy - 90 + (ay - sy + 90) * (1 - k)}`} fill="none" stroke={C.b2} strokeWidth={2.5} opacity={0.75} />
            <circle cx={ax} cy={ay} r={18} fill={C.white} stroke={C.b2} strokeWidth={3} />
            <text x={ax} y={ay + 7} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={18} fill={C.b2}>♥</text>
          </g>
        ) : null;
      })}
      <Self x={sx} y={sy} glow={glow} r={92 - 14 * pull} />
      {/* like counter */}
      <g opacity={1 - p(t, Q.strings + 0.5, Q.strings + 1)} transform={`translate(${CX} 1240)`}>
        <rect x={-150} y={-50} width={300} height={100} rx={50} fill={C.white} stroke={C.line} strokeWidth={2} />
        <text x={-60} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={C.b3}>♥</text>
        <text x={40} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={48} fill={C.navy}>{likes}</text>
      </g>
      <Lbl x={CX} y={1340} text="FEELS REASSURING" t={t} at={Q.glow} size={26} color={C.b3} />
      {/* control transfer bar */}
      {t > Q.control && (
        <g opacity={p(t, Q.control, Q.control + 0.3)}>
          <text x={200} y={1440} fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={3} fill={C.slate}>CONTROL</text>
          <rect x={200} y={1460} width={680} height={36} rx={18} fill={C.card} />
          <rect x={200} y={1460} width={680 * (ctrl / 100)} height={36} rx={18} fill="url(#barG)" />
          <text x={200} y={1540} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.b3}>YOU {Math.round(ctrl)}%</text>
          <text x={880} y={1540} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.navy}>OTHERS {100 - Math.round(ctrl)}%</text>
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 4 (31–43): worth follows reactions; you split; 'good enough' never fills
const Worth: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 31, 43);
  const n = Math.floor(clamp((t - Q.chart) / 5.2) * 22);
  const vals = useMemo(() => new Array(23).fill(0).map((_, i) => (i === 0 ? 0.5 : clamp(0.5 + (hash(i * 2.3) - 0.5) * 0.9))), []);
  const x0 = 140;
  const x1 = 940;
  const yc = 1400;
  const pts = vals.slice(0, n + 1).map((v, i) => [x0 + (i / 22) * (x1 - x0), yc - (v - 0.5) * 300]);
  const d = pts.length > 1 ? 'M ' + pts.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L ') : '';
  const split = p(t, Q.split, Q.split + 1.2, inOut);
  const versions = [{dx: -260, dy: -60, shape: 'square', lab: 'FOR WORK'}, {dx: 260, dy: -60, shape: 'tri', lab: 'FOR FRIENDS'}, {dx: -170, dy: 210, shape: 'star', lab: 'FOR FAMILY'}, {dx: 170, dy: 210, shape: 'hex', lab: 'ONLINE'}];
  const bar = t < Q.prove ? 0 : t < Q.reset1 ? p(t, Q.prove, Q.reset1 - 0.1, out) * 0.98 : t < Q.reset2 ? p(t, Q.reset1 + 0.1, Q.reset2 - 0.1, out) * 0.98 : p(t, Q.reset2 + 0.1, 43.2, out) * 0.98;
  const chartOut = 1 - p(t, Q.split - 0.3, Q.split + 0.2);
  return (
    <g opacity={o}>
      {chartOut > 0 && (
        <g opacity={chartOut}>
          <Self y={820} r={80} />
          <line x1={x0} y1={yc} x2={x1} y2={yc} stroke={C.line2} strokeWidth={2} />
          <text x={x0} y={yc - 190} fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={3} fill={C.slate}>SELF-WORTH</text>
          {d && <path d={d} fill="none" stroke="url(#lineG)" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />}
          {pts.slice(1).map((q, i) => {
            const up = vals[i + 1] >= vals[i];
            return <text key={i} x={q[0]} y={q[1] + (up ? -22 : 42)} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={up ? C.b3 : C.warn}>{up ? '+' : '−'}</text>;
          })}
          <Lbl x={CX} y={1640} text="MOOD FOLLOWS REACTIONS" t={t} at={Q.chart + 0.5} size={24} />
        </g>
      )}
      {split > 0 && (
        <g>
          {versions.map((v, i) => {
            const x = CX + v.dx * split;
            const y = 900 + v.dy * split;
            const r = 70;
            const shape = v.shape === 'square' ? `M ${x - r} ${y - r} h ${2 * r} v ${2 * r} h ${-2 * r} Z` : v.shape === 'tri' ? `M ${x} ${y - r * 1.15} L ${x + r * 1.1} ${y + r * 0.8} L ${x - r * 1.1} ${y + r * 0.8} Z` : v.shape === 'hex' ? 'M ' + new Array(6).fill(0).map((_, k) => `${x + Math.cos(k * Math.PI / 3) * r * 1.1} ${y + Math.sin(k * Math.PI / 3) * r * 1.1}`).join(' L ') + ' Z' : 'M ' + new Array(10).fill(0).map((_, k) => `${x + Math.cos(k * Math.PI / 5 - Math.PI / 2) * (k % 2 ? r * 0.55 : r * 1.15)} ${y + Math.sin(k * Math.PI / 5 - Math.PI / 2) * (k % 2 ? r * 0.55 : r * 1.15)}`).join(' L ') + ' Z';
            return (
              <g key={i} opacity={split}>
                <path d={shape} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="7 7" />
                <Self x={x} y={y} r={54} label="" op={0.55 + 0.45 * Math.abs(Math.sin(t * 2 + i))} />
                <text x={x} y={y + 120} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={21} letterSpacing={2.5} fill={C.slate}>{v.lab}</text>
              </g>
            );
          })}
          <Lbl x={CX} y={1280} text="WHICH ONE IS YOU?" t={t} at={Q.split + 0.8} size={30} color={C.navy} />
        </g>
      )}
      {t > Q.prove && (
        <g opacity={p(t, Q.prove, Q.prove + 0.3)}>
          <text x={200} y={1420} fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={3} fill={C.slate}>GOOD ENOUGH?</text>
          <rect x={200} y={1440} width={680} height={36} rx={18} fill={C.card} />
          <rect x={200} y={1440} width={680 * bar} height={36} rx={18} fill="url(#barG)" />
          <text x={880} y={1520} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.navy}>{Math.round(bar * 100)}%</text>
          {(t > Q.reset1 && t < Q.reset1 + 0.7) || (t > Q.reset2 && t < Q.reset2 + 0.7) ? <text x={200} y={1520} fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={2} fill={C.warn}>RESET</text> : null}
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 5 (43–54): versions merge; a storm of reactions passes, you stay you
const Remain: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 43, 54);
  const merge = p(t, Q.merge, Q.merge + 1.1, inOut);
  const storm = useMemo(() => new Array(36).fill(0).map((_, i) => ({at: Q.storm + i * 0.15, y: 520 + hash(i * 3.3) * 900, good: hash(i * 7.1) > 0.45, sp: 0.9 + hash(i) * 0.6})), []);
  const steady = p(t, Q.steady, Q.steady + 0.6);
  const pulse = p(t, Q.pulse, Q.pulse + 1.2);
  return (
    <g opacity={o}>
      {[[-260, -60], [260, -60], [-170, 210], [170, 210]].map(([dx, dy], i) => merge < 1 ? <Self key={i} x={CX + dx * (1 - merge)} y={900 + dy * (1 - merge) + (CY - 900) * merge} r={54 + 38 * merge} label="" op={0.6 * (1 - merge)} /> : null)}
      <Self y={900 + (CY - 900) * merge} r={92 * merge + 0.001} op={merge} />
      {storm.map((s, i) => {
        const k = (t - s.at) / (1.6 / s.sp);
        if (k <= 0 || k >= 1) return null;
        const x = -80 + k * (W + 160);
        const near = Math.abs(x - CX) < 140 && Math.abs(s.y - CY) < 140;
        return (
          <g key={i} transform={`translate(${x} ${s.y + (near ? (s.y < CY ? -60 : 60) : 0)})`}>
            <rect x={-46} y={-26} width={92} height={52} rx={26} fill={s.good ? C.white : C.bg2} stroke={s.good ? C.b3 : C.warn} strokeWidth={2.5} />
            <text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={s.good ? C.b3 : C.warn}>{s.good ? '♥' : '✕'}</text>
          </g>
        );
      })}
      {/* "everyone likes you" bar, crossed out */}
      <g opacity={p(t, Q.storm - 0.2, Q.storm + 0.2) * (1 - p(t, Q.steady, Q.steady + 0.4))}>
        <text x={CX} y={1440} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.soft}>EVERYONE LIKES ME</text>
        <line x1={CX - 230} y1={1428} x2={CX - 230 + 460 * p(t, Q.crossed, Q.crossed + 0.4)} y2={1428} stroke={C.b3} strokeWidth={5} />
      </g>
      {steady > 0 && (
        <g opacity={steady}>
          <path d={`M 140 1460 L 940 1460`} stroke="url(#lineG)" strokeWidth={6} strokeLinecap="round" />
          <text x={140} y={1430} fontFamily={FONT} fontWeight={700} fontSize={22} letterSpacing={3} fill={C.slate}>SELF-WORTH · STEADY</text>
        </g>
      )}
      <Lbl x={CX} y={1580} text="REMAIN YOURSELF" t={t} at={Q.remain} size={32} color={C.b3} />
      {t > Q.pulse && <circle cx={CX} cy={CY} r={92 + pulse * 300} fill="none" stroke={C.b3} strokeWidth={4 * (1 - pulse)} opacity={1 - pulse} />}
    </g>
  );
};

// ------------------------------------------------------------------ scene 6 (54–64): cut the strings; values lock in; your judgement
const Values: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 54, 64);
  const lock = p(t, Q.lock, Q.lock + 0.6, snap);
  const orbit = p(t, Q.orbit, Q.orbit + 0.4);
  const vals = ['HONESTY', 'GROWTH', 'COURAGE'];
  return (
    <g opacity={o}>
      {new Array(8).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + (i - 3.5) * 0.36;
        const ax = CX + Math.cos(a) * 520;
        const ay = 430 + Math.abs(i - 3.5) * 34;
        const cut = Q.snip + i * 0.55;
        const k = p(t, cut, cut + 0.5, Easing.in(Easing.quad));
        const mx = (ax + CX) / 2;
        const my = (ay + CY - 90) / 2;
        return (
          <g key={i}>
            {t < cut ? <line x1={ax} y1={ay} x2={CX} y2={CY - 90} stroke={C.b2} strokeWidth={2.5} opacity={0.7} /> : (
              <g opacity={1 - k}>
                <line x1={ax} y1={ay} x2={mx} y2={my + k * 200} stroke={C.b2} strokeWidth={2.5} />
                <line x1={mx} y1={my + 20 + k * 260} x2={CX} y2={CY - 90} stroke={C.b2} strokeWidth={2.5} />
              </g>
            )}
            <circle cx={ax} cy={ay + k * 300} r={18} fill={C.white} stroke={C.b2} strokeWidth={3} opacity={1 - k} />
            {t > cut && t < cut + 0.4 && <text x={mx + 20} y={my} fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.b3}>✂</text>}
          </g>
        );
      })}
      <Self r={92 + 10 * lock} />
      {orbit > 0 && vals.map((v, i) => {
        const a = (i / 3) * Math.PI * 2 + (t - Q.orbit) * (1.4 - lock * 1.25) - Math.PI / 2;
        const r = 330 - 110 * lock;
        return <Card key={v} x={CX + Math.cos(a) * r} y={CY + Math.sin(a) * r} text={v} k={orbit} w={200} tone={C.b2} />;
      })}
      {lock > 0 && <circle cx={CX} cy={CY} r={220} fill="none" stroke={C.b3} strokeWidth={3} strokeDasharray="4 10" opacity={lock} />}
      {t > Q.arrows && [0, 1, 2, 3].map((i) => {
        const a = -Math.PI / 2 + (i - 1.5) * 0.5;
        const k = p(t, Q.arrows + i * 0.2, Q.arrows + i * 0.2 + 0.5, inOut);
        return <line key={i} x1={CX + Math.cos(a) * 250} y1={CY + Math.sin(a) * 250} x2={CX + Math.cos(a) * (250 + 260 * k)} y2={CY + Math.sin(a) * (250 + 260 * k)} stroke={C.b3} strokeWidth={5} strokeLinecap="round" markerEnd="url(#arrB)" />;
      })}
      {t > Q.judge && (
        <g opacity={p(t, Q.judge, Q.judge + 0.3)} transform={`translate(${CX} 1480)`}>
          <rect x={-250} y={-46} width={500} height={92} rx={46} fill={C.white} stroke={C.line} strokeWidth={2} />
          <rect x={-242 + 242 * p(t, Q.judge + 0.2, Q.judge + 0.5, snap)} y={-38} width={242} height={76} rx={38} fill={C.b3} />
          <text x={-121} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.slate}>THEIRS</text>
          <text x={121} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.white}>YOURS</text>
          <text y={-70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} letterSpacing={3} fill={C.slate}>JUDGEMENT</text>
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 7 (64–70): no permission needed
const SelfEnd: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 64, 70.05, 0.16, 0.5);
  const ex = p(t, Q.expand, Q.expand + 0.7, snap);
  const fall = p(t, Q.fall, Q.fall + 1.4, Easing.in(Easing.quad));
  return (
    <g opacity={o}>
      {EXPECT.map((e, i) => {
        const x = CX + Math.cos(e.a) * 360;
        const y = CY + Math.sin(e.a) * 420 + fall * (900 + i * 60);
        return <Card key={i} x={x} y={y} text={e.txt} k={1 - fall * 0.8} w={240} tone={C.soft} />;
      })}
      <circle cx={CX} cy={CY} r={(92 + 70 * ex) + 30 * Math.sin((t - 64) * 2)} fill="none" stroke={C.line} strokeWidth={2} opacity={0.6} />
      <Self r={92 + 70 * ex} glow={ex} />
      {t > Q.end && (
        <g opacity={p(t, Q.end, Q.end + 0.4)}>
          <text x={CX} y={1460} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={9} fill={C.slate}>THE APPROVAL TRAP</text>
          <line x1={CX - 200 * p(t, Q.end + 0.1, Q.end + 0.8, inOut)} y1={1490} x2={CX + 200 * p(t, Q.end + 0.1, Q.end + 0.8, inOut)} y2={1490} stroke={C.b3} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ main + camera
const BOUNDS = T.scenes.slice(1).map((s) => s.t0);
const BEATS = Object.values(Q) as number[];

export const Approval: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const si = Math.max(0, T.scenes.findIndex((s) => t >= s.t0 && t < s.t1));
  const sc = T.scenes[si];
  const k = clamp((t - sc.t0) / (sc.t1 - sc.t0));
  const move = si % 2 === 0 ? 1 + 0.06 * inOut(k) : 1.06 - 0.06 * inOut(k);
  const driftX = Math.sin(t * 0.39 + si) * 12;
  const driftY = Math.cos(t * 0.31 + si * 1.4) * 9;
  let punch = 0;
  for (const b of BEATS) if (t >= b && t < b + 0.6) punch += 0.013 * Math.min(1, (t - b) / 0.04) * Math.exp(-(t - b) / 0.16);
  let whipX = 0;
  let whipY = 0;
  let blur = 0;
  BOUNDS.forEach((b, i) => {
    const w = Math.exp(-Math.pow((t - b) / 0.08, 2));
    const s = (t < b ? 1 : -1) * (i % 2 ? 1 : -1);
    if (i % 3 === 1) whipY += s * w * 260;
    else whipX += s * w * 240;
    blur += w * 30;
  });
  // pressure: the frame tightens (slight shake) while approval controls you, then releases
  const tension = kf(t, [0, 20, 31, 43, 54, 64, 70], [0.2, 0.5, 0.9, 1, 0.5, 0.1, 0]);
  const shake = t > 25 && t < 43 ? Math.sin(t * 23) * 1.6 * tension : 0;
  return (
    <AbsoluteFill style={{backgroundColor: C.white}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="whip" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={`${(Math.abs(whipX) > 1 ? blur : blur * 0.05).toFixed(2)} ${(Math.abs(whipY) > 1 ? blur : blur * 0.05).toFixed(2)}`} />
        </filter>
      </svg>
      <Backdrop t={t} px={driftX + whipX} py={driftY + whipY} tension={tension} />
      <AbsoluteFill style={{transform: `translate(${whipX + driftX + shake}px, ${whipY + driftY}px) scale(${move + punch})`, filter: blur > 0.6 ? 'url(#whip)' : undefined}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="selfG" cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#3D92E0" />
              <stop offset="0.55" stopColor={C.b3} />
              <stop offset="1" stopColor={C.b2} />
            </radialGradient>
            <linearGradient id="barG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={C.b1} />
              <stop offset="0.6" stopColor={C.b2} />
              <stop offset="1" stopColor={C.b3} />
            </linearGradient>
            <linearGradient id="lineG" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={C.b2} />
              <stop offset="1" stopColor={C.b3} />
            </linearGradient>
            <filter id="blur18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18" /></filter>
            <filter id="blur8" x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
            <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={C.line} /></marker>
            <marker id="arrB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={C.b3} /></marker>
          </defs>
          {t < 9.2 && <Fear t={t} />}
          {t > 8.9 && t < 20.2 && <Shrink t={t} />}
          {t > 19.9 && t < 31.2 && <Depend t={t} />}
          {t > 30.9 && t < 43.2 && <Worth t={t} />}
          {t > 42.9 && t < 54.2 && <Remain t={t} />}
          {t > 53.9 && t < 64.2 && <Values t={t} />}
          {t > 63.9 && <SelfEnd t={t} />}
        </svg>
        <TitleCard t={t} />
        <Words text="Decided by the fear of what they might think?" t={t} at={3.4} out={8.85} y={330} size={64} acc={['fear']} />
        <Words text="You hesitate." t={t} at={9.25} out={11.75} y={330} size={84} acc={['hesitate']} />
        <Words text="You change your opinions." t={t} at={11.95} out={14.45} y={330} size={72} acc={['opinions']} />
        <Words text="You question your decisions." t={t} at={14.65} out={17.15} y={330} size={72} acc={['question']} />
        <Words text="You hide parts of yourself." t={t} at={17.35} out={19.85} y={330} size={72} acc={['hide']} />
        <Words text="At first, approval feels reassuring." t={t} at={20.3} out={24.85} y={330} size={68} acc={['reassuring']} />
        <Words text="The more you depend on it, the more control you give away." t={t} at={25.0} out={30.85} y={330} size={58} acc={['control']} />
        <Words text="When your worth depends on their reactions…" t={t} at={31.2} out={36.6} y={330} size={62} acc={['reactions']} />
        <Words text="you're always proving you're good enough." t={t} at={36.8} out={42.85} y={330} size={62} acc={['enough']} />
        <Words text="Confidence isn't believing everyone will like you." t={t} at={43.3} out={48.85} y={330} size={60} acc={['everyone']} />
        <Words text="It's remaining yourself when they don't." t={t} at={49.0} out={53.85} y={330} size={64} acc={['yourself']} />
        <Words text="Decide by your values, not the applause." t={t} at={54.3} out={58.6} y={330} size={64} acc={['values']} />
        <Words text="Trust your own judgement." t={t} at={58.8} out={63.85} y={330} size={72} acc={['judgement']} />
        <Words text="You don't need everyone's permission" t={t} at={64.3} out={70.5} y={300} size={66} acc={[]} />
        <Words text="to become yourself." t={t} at={65.6} out={70.5} y={450} size={80} acc={['yourself']} />
      </AbsoluteFill>
      <Meter t={t} />
      {withAudio && <Audio src={staticFile('audio/approval-trap.wav')} />}
    </AbsoluteFill>
  );
};
