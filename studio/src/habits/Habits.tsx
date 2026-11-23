import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import T from './timeline.json';

/**
 * THE COMPOUND EFFECT OF ORDINARY DAYS — Daily Habits & Routines guide.
 * Guide palette (sampled from the PDF): indigo-black #07061D → navy #072151 background; mint #16FFBB, aqua #29DDDA,
 * sky #37A7E7, teal #23B7B8 accents; emerald #004D36 and deep-teal #073E4C cards; off-white #E0E4E6 text.
 * Bold geometric sans (Plus Jakarta Sans). No human figures. A meaningful change every second.
 */
const C = {bg0: '#07061D', bg1: '#072151', mint: '#16FFBB', aqua: '#29DDDA', sky: '#37A7E7', teal: '#23B7B8', emer: '#004D36', card: '#073E4C', text: '#E0E4E6', dim: '#7C8AA0', dim2: '#33405E'};
const ACC = 'url(#acc)'; // mint → aqua → sky stroke
const ACC_CSS = `linear-gradient(100deg, ${C.mint} 0%, ${C.aqua} 55%, ${C.sky} 100%)`;
const Q = T.cues;
const W = 1080;
const H = 1920;
const FONT = '"Plus Jakarta Sans", sans-serif';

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

const Draw: React.FC<{d: string; t: number; a: number; b: number; len?: number; w?: number; color?: string; op?: number; glow?: boolean}> = ({d, t, a, b, len = 2000, w = 5, color = ACC, op = 1, glow = true}) => {
  const k = p(t, a, b, inOut);
  if (k <= 0) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} opacity={op} filter={glow ? 'url(#soft)' : undefined} />;
};

const Lbl: React.FC<{x: number; y: number; text: string; t: number; at: number; size?: number; color?: string; anchor?: 'middle' | 'start' | 'end'; weight?: number}> = ({x, y, text, t, at, size = 30, color = C.dim, anchor = 'middle', weight = 700}) => {
  const k = p(t, at, at + 0.35);
  if (k <= 0) return null;
  return (
    <text x={x} y={y + (1 - k) * 14} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} letterSpacing={size * 0.14} fill={color} opacity={k}>
      {text}
    </text>
  );
};

/** kinetic headline in the guide's bold sans; accent words get the mint→sky gradient */
const Words: React.FC<{text: string; t: number; at: number; out: number; y: number; size?: number; acc?: string[]; weight?: number}> = ({text, t, at, out: o, y, size = 76, acc = [], weight = 800}) => {
  const vis = 1 - p(t, o, o + 0.2, inOut);
  if (t < at - 0.05 || vis <= 0) return null;
  const words = text.split(' ');
  return (
    <div style={{position: 'absolute', top: y - (t - at) * 6 - p(t, o, o + 0.2) * 26, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.015em', color: C.text, opacity: vis}}>
      {words.map((w, i) => {
        const k = p(t, at + i * 0.07, at + i * 0.07 + 0.38);
        const isAcc = acc.includes(w.replace(/[.,']/g, ''));
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.24em', transform: `translateY(${(1 - k) * 36}px) scale(${0.96 + 0.04 * k})`, filter: `blur(${(1 - k) * 8}px)`, opacity: k,
            ...(isAcc ? {background: ACC_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {textShadow: '0 4px 24px rgba(0,0,0,0.5)'})}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ background: indigo → navy, soft aurora, parallax particles
const Backdrop: React.FC<{t: number; px: number; py: number; mood: number}> = ({t, px, py, mood}) => {
  const pts = useMemo(() => new Array(80).fill(0).map((_, i) => ({x: hash(i) * W, y: hash(i + 11) * H, r: 0.8 + hash(i + 3) * 2, s: 4 + hash(i + 5) * 12, far: i % 3 !== 0, ph: hash(i + 7) * 6})), []);
  return (
    <AbsoluteFill style={{background: `linear-gradient(200deg, ${C.bg1} 0%, #0A1340 30%, ${C.bg0} 70%)`}}>
      {/* aurora: two slow mint/sky blooms, brightening as the story builds */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at ${50 + Math.sin(t * 0.17) * 14}% ${28 + Math.cos(t * 0.13) * 6}%, rgba(41,221,218,${0.07 + 0.08 * mood}) 0%, transparent 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 35% at ${40 + Math.cos(t * 0.11) * 18}% ${78 + Math.sin(t * 0.15) * 5}%, rgba(22,255,187,${0.04 + 0.06 * mood}) 0%, transparent 70%)`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {pts.map((d, i) => {
          const k = d.far ? 0.35 : 1;
          return <circle key={i} cx={(d.x - px * k * 0.5 + W * 3) % W} cy={(d.y - t * d.s * k - py * k * 0.5 + H * 6) % H} r={d.r * (d.far ? 0.7 : 1)} fill={d.far ? C.sky : C.mint} opacity={(d.far ? 0.08 : 0.16) * (0.6 + 0.4 * Math.sin(t * 1.4 + d.ph))} />;
        })}
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(4,3,15,0.65) 100%)'}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ habit-tracker strip: the days advance through the whole film
const Tracker: React.FC<{t: number}> = ({t}) => {
  const day = Math.min(365, Math.floor(t * 5.25) + 1);
  const o = win(t, 3.2, 69.8, 0.3, 0.4);
  if (o <= 0) return null;
  const missing = (d: number) => t > 47 && t < 54 && hash(d * 1.7) < 0.38; // the abandoned pattern in the miss section
  const week = Math.floor((day - 1) / 7);
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 160, opacity: o, fontFamily: FONT}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 700, letterSpacing: '0.14em', color: C.dim}}>
        <span>DAY <span style={{background: ACC_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{String(day).padStart(3, '0')}</span></span>
        <span>WEEK {String(week + 1).padStart(2, '0')}</span>
      </div>
      <div style={{display: 'flex', gap: 10, marginTop: 14}}>
        {'MTWTFSS'.split('').map((d, i) => {
          const dd = week * 7 + i + 1;
          const done = dd <= day && !missing(dd);
          const today = dd === day;
          return (
            <div key={i} style={{flex: 1, height: 34, borderRadius: 9, border: `2px solid ${today ? C.mint : C.dim2}`, background: done ? (today ? C.mint : 'rgba(35,183,184,0.45)') : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 800, color: done ? C.bg0 : C.dim, boxShadow: today ? '0 0 16px rgba(22,255,187,0.45)' : 'none'}}>
              {dd <= day && missing(dd) ? '×' : d}
            </div>
          );
        })}
      </div>
      <div style={{position: 'relative', height: 3, marginTop: 14, background: C.dim2, borderRadius: 2}}>
        <div style={{position: 'absolute', left: 0, top: 0, height: 3, width: `${(day / 365) * 100}%`, background: ACC_CSS, borderRadius: 2}} />
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 1 (0–9): things you don't notice
const Notice: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 0, 9.0);
  const dots = useMemo(() => new Array(46).fill(0).map((_, i) => ({x: 140 + hash(i * 2.1) * 800, y: 620 + hash(i * 3.7) * 820, d: hash(i * 5.3) * 1.6})), []);
  // a lens sweeps the field; under it the tiny dots reveal what they are
  const lx = kf(t, [Q.lens, 5.8, 6.8, 7.8, 8.8], [300, 760, 330, 720, 540]);
  const ly = kf(t, [Q.lens, 5.8, 6.8, 7.8, 8.8], [820, 960, 1160, 1300, 1060]);
  const lens = p(t, Q.lens - 0.3, Q.lens + 0.2);
  const reveals = [
    {at: Q.reveal1, x: 300, y: 820, txt: '5 MIN READING'},
    {at: Q.reveal2, x: 760, y: 960, txt: 'ONE MORE REP'},
    {at: Q.reveal3, x: 330, y: 1160, txt: 'GLASS OF WATER'},
    {at: Q.reveal4, x: 720, y: 1300, txt: 'KEPT A PROMISE'},
  ];
  const pulse = 1 + 0.25 * Math.sin(clamp((t - Q.dot) / 0.6) * Math.PI);
  return (
    <g opacity={o}>
      {t < Q.spread + 0.4 && <circle cx={540} cy={960} r={12 * pulse * (1 - p(t, Q.spread, Q.spread + 0.4))} fill={C.mint} filter="url(#soft)" />}
      {dots.map((d, i) => {
        const k = p(t, Q.spread + d.d * 0.6, Q.spread + d.d * 0.6 + 0.6);
        const near = Math.hypot(d.x - lx, d.y - ly) < 150 && t > Q.lens;
        return k > 0 ? <circle key={i} cx={540 + (d.x - 540) * k} cy={960 + (d.y - 960) * k} r={near ? 7 : 4} fill={near ? C.mint : C.teal} opacity={near ? 1 : 0.35} /> : null;
      })}
      {lens > 0 && (
        <g opacity={lens}>
          <circle cx={lx} cy={ly} r={150} fill="rgba(41,221,218,0.06)" stroke={ACC} strokeWidth={4} filter="url(#soft)" />
          <line x1={lx + 106} y1={ly + 106} x2={lx + 190} y2={ly + 190} stroke={ACC} strokeWidth={10} strokeLinecap="round" />
        </g>
      )}
      {reveals.map((r) => {
        const k = p(t, r.at, r.at + 0.3, snap);
        return k > 0 ? (
          <g key={r.txt} opacity={k}>
            <circle cx={r.x} cy={r.y} r={10} fill={C.mint} filter="url(#soft)" />
            <rect x={r.x - 150} y={r.y + 24} width={300} height={50} rx={25} fill={C.card} stroke={C.teal} strokeWidth={1.5} />
            <text x={r.x} y={r.y + 57} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={22} letterSpacing={3} fill={C.mint}>{r.txt}</text>
          </g>
        ) : null;
      })}
    </g>
  );
};

const TitleCard: React.FC<{t: number}> = ({t}) => {
  const o = win(t, Q.title, Q.title_out, 0.1, 0.22);
  if (o <= 0) return null;
  const l1 = p(t, Q.title, Q.title + 0.45);
  const l2 = p(t, Q.title + 0.25, Q.title + 0.75);
  const rule = p(t, Q.title + 0.6, Q.title + 1.3, inOut);
  return (
    <div style={{position: 'absolute', top: 700, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, opacity: o, transform: `scale(${1 + (t - Q.title) * 0.012})`}}>
      <div style={{fontSize: 30, fontWeight: 700, letterSpacing: '0.42em', color: C.dim, opacity: l1, transform: `translateY(${(1 - l1) * 20}px)`}}>THE COMPOUND EFFECT OF</div>
      <div style={{marginTop: 22, fontSize: 118, fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.025em', color: C.text, opacity: l2, transform: `translateY(${(1 - l2) * 40}px)`, filter: `blur(${(1 - l2) * 10}px)`}}>
        ORDINARY<br />
        <span style={{background: ACC_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>DAYS</span>
      </div>
      <div style={{margin: '34px auto 0', height: 4, width: 420 * rule, borderRadius: 2, background: ACC_CSS}} />
    </div>
  );
};

// ------------------------------------------------------------------ scene 2 (9–19): three small actions
const ring = (cx: number, cy: number, r: number) => `M ${cx} ${cy - r} a ${r} ${r} 0 1 1 -0.01 0`;
const Actions: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 9, 19);
  // A: reading — a book, a 5:00 timer ring counting down, pages turning
  const a = win(t, 9, 12.6, 0.16, 0.16);
  const timer = p(t, Q.book + 0.2, Q.timer_end, (x) => x);
  const secs = Math.max(0, Math.round(300 * (1 - timer)));
  const page = (at: number) => p(t, at, at + 0.45, inOut);
  // B: workout — SKIP / GO toggle flips, a weight lifts three reps
  const b = win(t, 12.6, 16.0, 0.16, 0.16);
  const tog = p(t, Q.toggle, Q.toggle + 0.3, snap);
  const lift = [Q.rep1, Q.rep2, Q.rep3].reduce((s, r) => s + Math.sin(clamp((t - r) / 0.5) * Math.PI) * (t > r ? 1 : 0), 0);
  // C: nobody watching — an eye closes; the checkmarks keep coming in the dark
  const c = win(t, 16.0, 19, 0.16, 0.16);
  const lid = p(t, Q.eye_close, Q.eye_close + 0.35, inOut);
  return (
    <g opacity={o}>
      {a > 0 && (
        <g opacity={a} transform={`translate(0 ${(1 - a) * 40})`}>
          <Draw d={ring(540, 900, 230)} t={t} a={Q.book} b={Q.book + 0.5} len={1500} w={4} color={C.dim2} glow={false} />
          <path d={ring(540, 900, 230)} fill="none" stroke={ACC} strokeWidth={14} strokeLinecap="round" strokeDasharray={1446} strokeDashoffset={1446 * timer} filter="url(#soft)" transform="rotate(0 540 900)" opacity={p(t, Q.book + 0.2, Q.book + 0.4)} />
          <Draw d="M 420 960 L 420 860 Q 480 840 540 870 Q 600 840 660 860 L 660 960 Q 600 940 540 970 Q 480 940 420 960 Z M 540 870 L 540 970" t={t} a={Q.book + 0.1} b={Q.book + 0.7} len={900} />
          {[Q.page1, Q.page2].map((at, i) => {
            const k = page(at);
            return k > 0 && k < 1 ? <path key={i} d={`M 540 870 Q ${540 + 60 * Math.cos(k * Math.PI)} ${845 - 10 * Math.sin(k * Math.PI)} ${540 + 120 * Math.cos(k * Math.PI)} ${860} L ${540 + 120 * Math.cos(k * Math.PI)} 960 Q ${540 + 60 * Math.cos(k * Math.PI)} 945 540 970 Z`} fill="rgba(41,221,218,0.12)" stroke={C.aqua} strokeWidth={3} /> : null;
          })}
          <text x={540} y={1060} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={64} fill={C.text}>{`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`}</text>
          <Lbl x={540} y={1250} text="5 MINUTES · READING" t={t} at={Q.book + 0.5} color={C.mint} />
          <Lbl x={540} y={1300} text="PAGES TODAY  5" t={t} at={Q.page2} size={24} />
        </g>
      )}
      {b > 0 && (
        <g opacity={b} transform={`translate(${(1 - b) * 60} 0)`}>
          <rect x={340} y={640} width={400} height={110} rx={55} fill={C.card} stroke={C.dim2} strokeWidth={2} />
          <rect x={348 + tog * 192} y={648} width={192} height={94} rx={47} fill={tog > 0.5 ? C.mint : C.dim2} filter="url(#soft)" />
          <text x={444} y={710} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={tog > 0.5 ? C.dim : C.text}>SKIP</text>
          <text x={636} y={710} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={tog > 0.5 ? C.bg0 : C.dim}>GO</text>
          <g transform={`translate(0 ${-lift * 120})`}>
            <Draw d="M 380 1060 L 700 1060 M 400 1010 L 400 1110 M 440 1020 L 440 1100 M 680 1010 L 680 1110 M 640 1020 L 640 1100" t={t} a={Q.gym + 0.2} b={Q.gym + 0.8} len={900} w={12} />
          </g>
          <Draw d="M 320 1240 L 760 1240" t={t} a={Q.gym + 0.4} b={Q.gym + 0.8} len={440} w={3} color={C.dim2} glow={false} />
          {[Q.rep1, Q.rep2, Q.rep3].map((r, i) => (
            <rect key={i} x={320 + i * 150} y={1222} width={140 * p(t, r + 0.25, r + 0.5)} height={36} rx={18} fill={ACC} opacity={0.9} />
          ))}
          <Lbl x={540} y={1330} text="THE WORKOUT YOU ALMOST SKIPPED" t={t} at={Q.toggle + 0.2} color={C.mint} size={26} />
        </g>
      )}
      {c > 0 && (
        <g opacity={c} transform={`translate(${(1 - c) * -60} 0)`}>
          <g transform="translate(540 760)">
            <path d={`M -170 0 Q 0 ${-120 * (1 - lid)} 170 0 Q 0 120 -170 0 Z`} fill="none" stroke={ACC} strokeWidth={6} filter="url(#soft)" />
            {lid < 0.95 && <circle cx={0} cy={0} r={46 * (1 - lid)} fill={C.aqua} opacity={0.85} />}
          </g>
          <Lbl x={540} y={940} text={lid > 0.5 ? 'NOBODY IS WATCHING' : 'WATCHED'} t={t} at={Q.eye + 0.2} color={lid > 0.5 ? C.dim : C.text} size={26} />
          {[Q.tick1, Q.tick2, Q.tick3, Q.tick4].map((tk, i) => {
            const k = p(t, tk, tk + 0.3, snap);
            const x = 300 + i * 160;
            return k > 0 ? (
              <g key={i} opacity={k} transform={`translate(${x} 1160) scale(${k})`}>
                <circle r={54} fill={C.emer} stroke={C.mint} strokeWidth={3} />
                <path d="M -22 2 L -6 18 L 24 -16" fill="none" stroke={C.mint} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : null;
          })}
          <Lbl x={540} y={1300} text="KEEP GOING" t={t} at={Q.tick2} color={C.mint} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 3 (19–30): insignificant → repetition compounds (1.01^n)
const Repeat: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 19, 30);
  const unit = p(t, Q.unit, Q.unit + 0.4, snap);
  const stackN = Math.floor(p(t, Q.stack, Q.chart - 0.2, (x) => x) * 120);
  const chart = p(t, Q.chart, Q.chart_peak, Easing.bezier(0.5, 0, 0.7, 1));
  const day = Math.max(1, Math.round(chart * 365));
  const val = Math.pow(1.01, day);
  const gx0 = 150;
  const gx1 = 930;
  const gy0 = 1500;
  const gy1 = 760;
  const yv = (d: number) => gy0 - (Math.pow(1.01, d) - 1) / (Math.pow(1.01, 365) - 1) * (gy0 - gy1);
  const N = Math.max(2, Math.floor(chart * 120));
  const curve = 'M ' + new Array(N + 1).fill(0).map((_, i) => {
    const d = (i / 120) * 365;
    return `${(gx0 + (d / 365) * (gx1 - gx0)).toFixed(1)} ${yv(d).toFixed(1)}`;
  }).join(' L ');
  const stackOut = 1 - p(t, Q.chart - 0.3, Q.chart);
  return (
    <g opacity={o}>
      {/* one tiny unit: 1% */}
      {stackOut > 0 && (
        <g opacity={stackOut}>
          <rect x={540 - 18 * unit} y={1000 - 18 * unit} width={36 * unit} height={36 * unit} rx={6} fill={C.mint} filter="url(#soft)" />
          <Lbl x={540} y={1090} text="1% BETTER" t={t} at={Q.unit + 0.2} color={C.mint} />
          <Lbl x={540} y={1140} text="BARELY VISIBLE" t={t} at={Q.unit + 0.9} size={24} />
          {new Array(stackN).fill(0).map((_, i) => {
            const c = i % 12;
            const r = Math.floor(i / 12);
            return <rect key={i} x={300 + c * 40} y={1300 + r * -40 + 300} width={30} height={30} rx={5} fill={i === stackN - 1 ? C.mint : C.teal} opacity={0.85} />;
          })}
          {t > Q.stack && <Lbl x={540} y={1200} text={`× ${stackN} DAYS`} t={t} at={Q.stack} size={28} color={C.text} />}
        </g>
      )}
      {chart > 0 && (
        <g>
          <line x1={gx0} y1={gy0} x2={gx1} y2={gy0} stroke={C.dim2} strokeWidth={2} />
          <line x1={gx0} y1={gy0} x2={gx0} y2={gy1 - 40} stroke={C.dim2} strokeWidth={2} />
          {[0.25, 0.5, 0.75].map((f) => <line key={f} x1={gx0} y1={gy0 - f * (gy0 - gy1)} x2={gx1} y2={gy0 - f * (gy0 - gy1)} stroke={C.dim2} strokeWidth={1} strokeDasharray="4 10" />)}
          <path d={curve + ` L ${gx0 + (chart) * (gx1 - gx0)} ${gy0} L ${gx0} ${gy0} Z`} fill="url(#area)" />
          <path d={curve} fill="none" stroke={ACC} strokeWidth={7} strokeLinecap="round" filter="url(#soft)" />
          <circle cx={gx0 + chart * (gx1 - gx0)} cy={yv(day)} r={12} fill={C.mint} filter="url(#soft)" />
          <text x={gx0 + 10} y={gy1 - 70} fontFamily={FONT} fontWeight={800} fontSize={110} fill={C.text}>{val.toFixed(val < 10 ? 2 : 1)}×</text>
          <text x={gx1} y={gy0 + 60} textAnchor="end" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={3} fill={C.dim}>DAY {day}</text>
          <Lbl x={gx0} y={gy0 + 60} text="1.01 ^ DAYS" t={t} at={Q.chart + 0.3} size={26} anchor="start" color={C.mint} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 4 (30–42): every habit is a vote; identity strengthens
const Vote: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 30, 42);
  const cx = 540;
  const cy = 1020;
  const R = 250;
  const votes = useMemo(() => new Array(40).fill(0).map((_, i) => ({at: 31.0 + i * 0.25, a: hash(i * 3.1) * Math.PI * 2, kind: i % 3})), []);
  const landed = votes.filter((v) => t > v.at + 0.45).length;
  const strength = landed / votes.length;
  const ringK = p(t, Q.ring, Q.ring + 0.6, inOut);
  const ids = [{at: Q.id1, txt: 'READER', a: -0.6}, {at: Q.id2, txt: 'ATHLETE', a: 0.9}, {at: Q.id3, txt: 'DISCIPLINED', a: 2.6}];
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.dim2} strokeWidth={4} />
      <path d={ring(cx, cy, R)} fill="none" stroke={ACC} strokeWidth={6 + strength * 30} strokeLinecap="round" strokeDasharray={1571} strokeDashoffset={1571 * (1 - Math.max(ringK * 0.06, strength))} filter="url(#soft)" />
      <circle cx={cx} cy={cy} r={R - 70} fill={`rgba(0,77,54,${0.25 + 0.45 * strength})`} />
      <text x={cx} y={cy - 10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill={C.text}>WHO YOU</text>
      <text x={cx} y={cy + 50} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill={C.mint}>BECOME</text>
      <text x={cx} y={cy + 110} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} letterSpacing={4} fill={C.dim}>{`${landed} VOTES`}</text>
      {votes.map((v, i) => {
        const k = p(t, v.at, v.at + 0.45, inOut);
        if (k <= 0 || k >= 1) return null;
        const sx = cx + Math.cos(v.a) * 640;
        const sy = cy + Math.sin(v.a) * 640;
        const ex = cx + Math.cos(v.a) * R;
        const ey = cy + Math.sin(v.a) * R;
        return (
          <g key={i} transform={`translate(${sx + (ex - sx) * k} ${sy + (ey - sy) * k}) scale(${1 - 0.4 * k})`}>
            <circle r={22} fill={C.emer} stroke={C.mint} strokeWidth={2.5} />
            <path d="M -9 1 L -2 8 L 10 -7" fill="none" stroke={C.mint} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
      {ids.map((d) => {
        const k = p(t, d.at, d.at + 0.35, snap);
        const x = cx + Math.cos(d.a) * (R + 120);
        const y = cy + Math.sin(d.a) * (R + 120);
        return k > 0 ? (
          <g key={d.txt} opacity={k} transform={`translate(${x} ${y}) scale(${k})`}>
            <rect x={-130} y={-30} width={260} height={60} rx={30} fill={C.card} stroke={C.mint} strokeWidth={2} />
            <text y={10} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} letterSpacing={3} fill={C.mint}>{d.txt}</text>
          </g>
        ) : null;
      })}
      {t > Q.stronger && <circle cx={cx} cy={cy} r={R + p(t, Q.stronger, Q.stronger + 1.0) * 260} fill="none" stroke={C.mint} strokeWidth={4 * (1 - p(t, Q.stronger, Q.stronger + 1.0))} opacity={1 - p(t, Q.stronger, Q.stronger + 1.0)} />}
    </g>
  );
};

// ------------------------------------------------------------------ scene 5 (42–54): one miss vs a pattern of misses; two timelines
const Miss: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 42, 54);
  const cells = 49;
  const fillN = Math.floor(p(t, Q.row, Q.misses + 2.4, (x) => x) * cells);
  const isMiss = (i: number) => i === 10 || (t > Q.misses && hash(i * 1.7) < 0.42 && i > 14);
  const gx0 = 150;
  const gx1 = 930;
  const gy = 1360;
  const up = p(t, Q.decline, Q.decline + 2.0, inOut);
  const yUp = (f: number) => gy - (Math.pow(1.01, f * 365) - 1) / (Math.pow(1.01, 365) - 1) * 420;
  const yDn = (f: number) => gy - 120 * Math.pow(0.99, f * 365) + 0;
  const mk = (fn: (f: number) => number, k: number) => 'M ' + new Array(Math.max(2, Math.floor(k * 80)) + 1).fill(0).map((_, i) => {
    const f = i / 80;
    return `${(gx0 + f * (gx1 - gx0)).toFixed(1)} ${fn(f).toFixed(1)}`;
  }).join(' L ');
  const dip = kf(t, [Q.miss1, Q.miss1 + 0.4, Q.recover, Q.recover + 0.6], [0, 1, 1, 0]);
  return (
    <g opacity={o}>
      {/* 7 × 7 habit tracker */}
      {new Array(cells).fill(0).map((_, i) => {
        const c = i % 7;
        const r = Math.floor(i / 7);
        const on = i < fillN;
        const m = on && isMiss(i);
        const x = 270 + c * 80;
        const y = 560 + r * 80;
        return (
          <g key={i}>
            <rect x={x} y={y} width={64} height={64} rx={14} fill={on ? (m ? 'transparent' : C.emer) : 'transparent'} stroke={on ? (m ? C.sky : C.mint) : C.dim2} strokeWidth={2} opacity={on ? 1 : 0.7} />
            {on && !m && <path d={`M ${x + 20} ${y + 33} L ${x + 29} ${y + 42} L ${x + 45} ${y + 24}`} fill="none" stroke={C.mint} strokeWidth={4} strokeLinecap="round" />}
            {m && <path d={`M ${x + 22} ${y + 22} L ${x + 42} ${y + 42} M ${x + 42} ${y + 22} L ${x + 22} ${y + 42}`} stroke={C.sky} strokeWidth={4} strokeLinecap="round" opacity={0.9} />}
          </g>
        );
      })}
      {t > Q.miss1 && t < Q.misses && <Lbl x={540} y={1180} text="ONE MISS · STILL ON TRACK" t={t} at={Q.miss1 + 0.3} color={C.sky} size={26} />}
      {/* the single-miss chart: a tiny dip and recovery */}
      {t < Q.decline && (
        <g opacity={p(t, Q.miss1, Q.miss1 + 0.3) * (1 - p(t, Q.decline - 0.3, Q.decline))}>
          <path d={`M ${gx0} ${gy} L 400 ${gy - 60} L 520 ${gy - 90 + dip * 40} L 640 ${gy - 120} L ${gx1} ${gy - 180}`} fill="none" stroke={ACC} strokeWidth={6} strokeLinecap="round" filter="url(#soft)" />
        </g>
      )}
      {t > Q.misses && <Lbl x={540} y={1180} text="A PATTERN FORMS" t={t} at={Q.misses + 0.5} color={C.text} size={28} />}
      {up > 0 && (
        <g>
          <line x1={gx0} y1={gy} x2={gx1} y2={gy} stroke={C.dim2} strokeWidth={2} />
          <path d={mk(yUp, up)} fill="none" stroke={ACC} strokeWidth={6} strokeLinecap="round" filter="url(#soft)" />
          <path d={mk(yDn, up)} fill="none" stroke={C.sky} strokeWidth={5} strokeDasharray="10 12" strokeLinecap="round" opacity={0.85} />
          <Lbl x={gx1} y={yUp(1) - 24} text="CONSISTENT  37.8×" t={t} at={Q.lab_up} size={26} anchor="end" color={C.mint} />
          <Lbl x={gx1} y={yDn(1) + 50} text="ABANDONED  0.03×" t={t} at={Q.lab_down} size={26} anchor="end" color={C.sky} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 6 (54–64): one moment fizzles; ordinary days build the staircase
const Ordinary: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 54, 64);
  const burst = p(t, Q.spark, Q.spark + 0.6);
  const fizz = p(t, Q.fizzle, Q.fizzle + 0.6, inOut);
  const N = 365;
  const fillK = p(t, Q.year, Q.stairs - 0.2, (x) => x);
  const lit = Math.floor(fillK * N);
  const morph = p(t, Q.stairs, Q.stairs + 1.8, inOut);
  const climb = p(t, Q.climb, 64, inOut);
  const cells = useMemo(() => new Array(N).fill(0).map((_, i) => {
    const gc = i % 19;
    const gr = Math.floor(i / 19);
    const gx = 160 + gc * 40;
    const gy = 560 + gr * 40;
    // staircase: 12 steps rising to the right; cells stack inside each step
    const step = Math.min(11, Math.floor((i / N) * 12));
    const inStep = i - Math.floor((step * N) / 12);
    const sx = 140 + step * 68 + (inStep % 2) * 32;
    const sy = 1560 - Math.floor(inStep / 2) * 0 - (inStep % 15) * 0 - step * 60 - (Math.floor(inStep / 2) % 1) * 0 - Math.floor(inStep / 2 / 1) * 0;
    return {gx, gy, sx, sy: sy - Math.floor(inStep / 2) * 5.6, d: hash(i * 0.37)};
  }), []);
  return (
    <g opacity={o}>
      {burst > 0 && fizz < 1 && (
        <g opacity={1 - fizz}>
          {new Array(18).fill(0).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            const r = 40 + burst * 260;
            return <line key={i} x1={540 + Math.cos(a) * r * 0.5} y1={960 + Math.sin(a) * r * 0.5} x2={540 + Math.cos(a) * r} y2={960 + Math.sin(a) * r} stroke={i % 2 ? C.aqua : C.mint} strokeWidth={5} strokeLinecap="round" opacity={1 - burst * 0.4} />;
          })}
          <circle cx={540} cy={960} r={60 * (1 - burst * 0.6)} fill={C.mint} opacity={0.8} filter="url(#soft)" />
          <Lbl x={540} y={1340} text="ONE EXTRAORDINARY MOMENT" t={t} at={Q.spark + 0.2} size={26} color={C.text} />
        </g>
      )}
      {t > Q.fizzle && t < Q.year + 0.4 && <line x1={300} y1={1330} x2={300 + 480 * p(t, Q.fizzle + 0.1, Q.fizzle + 0.4)} y2={1330} stroke={C.sky} strokeWidth={4} opacity={1 - p(t, Q.year, Q.year + 0.4)} />}
      {t > Q.year - 0.1 && cells.map((c, i) => {
        const on = i < lit;
        const m = clamp(morph * 1.4 - c.d * 0.4);
        const x = c.gx + (c.sx - c.gx) * m;
        const y = c.gy + (c.sy - c.gy) * m - climb * 0;
        return <rect key={i} x={x} y={y} width={30 - m * 4} height={30 - m * 24} rx={5 - m * 3} fill={on ? (i === lit - 1 ? C.mint : C.teal) : 'transparent'} stroke={on ? 'none' : C.dim2} strokeWidth={1.2} opacity={on ? 0.9 : 0.6} />;
      })}
      {t > Q.year && <Lbl x={540} y={1480} text={morph > 0.5 ? '' : `${lit} ORDINARY DAYS`} t={t} at={Q.year + 0.2} size={28} color={C.text} />}
      {morph > 0.6 && (
        <g opacity={p(t, Q.stairs + 1.2, Q.stairs + 1.6)}>
          <Draw d="M 120 1575 L 140 1575 L 140 1515 L 208 1515 L 208 1455 L 276 1455 L 276 1395 L 344 1395 L 344 1335 L 412 1335 L 412 1275 L 480 1275 L 480 1215 L 548 1215 L 548 1155 L 616 1155 L 616 1095 L 684 1095 L 684 1035 L 752 1035 L 752 975 L 820 975 L 820 915 L 888 915 L 888 860 L 960 860" t={t} a={Q.stairs + 1.2} b={Q.stairs + 2.4} len={2400} w={4} />
          <circle cx={140 + 820 * climb} cy={1560 - 700 * climb} r={14} fill={C.mint} filter="url(#soft)" opacity={climb > 0 ? 1 : 0} />
          <Lbl x={960} y={820} text="ONE YEAR" t={t} at={Q.climb + 0.6} size={26} anchor="end" color={C.mint} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ scene 7 (64–70): make today count; the days gather around TODAY
const Today: React.FC<{t: number}> = ({t}) => {
  const o = win(t, 64, 70.05, 0.16, 0.5);
  const z = p(t, Q.zoom_today, Q.zoom_today + 0.6, snap);
  const ringK = p(t, Q.ring_days, Q.ring_days + 1.4, inOut);
  const breathe = 1 + 0.03 * Math.sin((t - 64) * 3);
  return (
    <g opacity={o}>
      {new Array(84).fill(0).map((_, i) => {
        const a = (i / 84) * Math.PI * 2 + (t - 64) * 0.15;
        const r = 330 * breathe;
        const sx = 540 + (hash(i) - 0.5) * 900;
        const sy = 960 + (hash(i + 3) - 0.5) * 1100;
        const x = sx + (540 + Math.cos(a) * r - sx) * ringK;
        const y = sy + (960 + Math.sin(a) * r * 0.62 - sy) * ringK;
        return <rect key={i} x={x - 9} y={y - 9} width={18} height={18} rx={4} fill={i % 7 === 0 ? C.mint : C.teal} opacity={0.25 + 0.6 * ringK} />;
      })}
      <g transform={`translate(540 960) scale(${z * breathe})`}>
        <rect x={-120} y={-120} width={240} height={240} rx={44} fill={C.emer} stroke={C.mint} strokeWidth={6} filter="url(#soft)" />
        <text y={-18} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={6} fill={C.dim}>DAY</text>
        <text y={58} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70} fill={C.mint}>TODAY</text>
      </g>
      {t > Q.end && (
        <g opacity={p(t, Q.end, Q.end + 0.4)}>
          <text x={540} y={1480} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} letterSpacing={9} fill={C.dim}>THE COMPOUND EFFECT OF ORDINARY DAYS</text>
          <line x1={540 - 240 * p(t, Q.end + 0.1, Q.end + 0.8, inOut)} y1={1510} x2={540 + 240 * p(t, Q.end + 0.1, Q.end + 0.8, inOut)} y2={1510} stroke={ACC} strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// ------------------------------------------------------------------ main + camera
const BOUNDS = T.scenes.slice(1).map((s) => s.t0);
const BEATS = Object.values(Q) as number[];

export const Habits: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const si = Math.max(0, T.scenes.findIndex((s) => t >= s.t0 && t < s.t1));
  const sc = T.scenes[si];
  const k = clamp((t - sc.t0) / (sc.t1 - sc.t0));
  const move = si % 2 === 0 ? 1 + 0.06 * inOut(k) : 1.06 - 0.06 * inOut(k);
  const driftX = Math.sin(t * 0.41 + si) * 12;
  const driftY = Math.cos(t * 0.33 + si * 1.3) * 9;
  let punch = 0;
  for (const b of BEATS) if (t >= b && t < b + 0.6) punch += 0.014 * Math.min(1, (t - b) / 0.04) * Math.exp(-(t - b) / 0.16);
  let whipX = 0;
  let whipY = 0;
  let blur = 0;
  BOUNDS.forEach((b, i) => {
    const w = Math.exp(-Math.pow((t - b) / 0.08, 2));
    const vertical = i % 3 === 2; // mix horizontal whips with a vertical wipe now and then
    const s = (t < b ? 1 : -1) * (i % 2 ? 1 : -1);
    if (vertical) whipY += s * w * 260;
    else whipX += s * w * 240;
    blur += w * 30;
  });
  const mood = clamp(t / 60);
  return (
    <AbsoluteFill style={{backgroundColor: C.bg0}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="whip" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation={`${(Math.abs(whipX) > 1 ? blur : blur * 0.05).toFixed(2)} ${(Math.abs(whipY) > 1 ? blur : blur * 0.05).toFixed(2)}`} />
        </filter>
      </svg>
      <Backdrop t={t} px={driftX + whipX} py={driftY + whipY} mood={mood} />
      <AbsoluteFill style={{transform: `translate(${whipX + driftX}px, ${whipY + driftY}px) scale(${move + punch})`, filter: blur > 0.6 ? 'url(#whip)' : undefined}}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
          <defs>
            <linearGradient id="acc" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={W} y2={H * 0.4}>
              <stop offset="0" stopColor={C.mint} />
              <stop offset="0.55" stopColor={C.aqua} />
              <stop offset="1" stopColor={C.sky} />
            </linearGradient>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.aqua} stopOpacity="0.32" />
              <stop offset="1" stopColor={C.teal} stopOpacity="0" />
            </linearGradient>
            <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
              <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.45 0" result="g" />
              <feMerge>
                <feMergeNode in="g" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {t < 9.2 && <Notice t={t} />}
          {t > 8.9 && t < 19.2 && <Actions t={t} />}
          {t > 18.9 && t < 30.2 && <Repeat t={t} />}
          {t > 29.9 && t < 42.2 && <Vote t={t} />}
          {t > 41.9 && t < 54.2 && <Miss t={t} />}
          {t > 53.9 && t < 64.2 && <Ordinary t={t} />}
          {t > 63.9 && <Today t={t} />}
        </svg>
        <TitleCard t={t} />
        <Words text="Shaped by things you don't even notice." t={t} at={4.0} out={8.85} y={330} size={70} acc={['notice']} />
        <Words text="Five minutes reading." t={t} at={9.25} out={12.45} y={330} size={74} acc={['reading']} />
        <Words text="The workout you almost skipped." t={t} at={12.7} out={15.85} y={330} size={70} acc={['skipped']} />
        <Words text="When nobody is watching." t={t} at={16.1} out={18.85} y={330} size={74} acc={['watching']} />
        <Words text="Individually, insignificant." t={t} at={19.4} out={24.7} y={330} size={74} acc={['insignificant']} />
        <Words text="Repetition changes everything." t={t} at={25.2} out={29.85} y={330} size={74} acc={['everything']} />
        <Words text="Every habit is a vote" t={t} at={30.5} out={34.3} y={330} size={78} acc={['vote']} />
        <Words text="for the person you're becoming." t={t} at={34.5} out={38.4} y={330} size={70} acc={['becoming']} />
        <Words text="Each repeat makes it stronger." t={t} at={38.6} out={41.85} y={330} size={70} acc={['stronger']} />
        <Words text="Miss a day." t={t} at={42.5} out={44.3} y={330} size={84} acc={[]} />
        <Words text="The world doesn't collapse." t={t} at={44.4} out={46.9} y={330} size={72} acc={['collapse']} />
        <Words text="But abandoning creates a pattern too." t={t} at={47.1} out={53.85} y={330} size={68} acc={['pattern']} />
        <Words text="Not one extraordinary moment." t={t} at={54.4} out={57.9} y={330} size={70} acc={['extraordinary']} />
        <Words text="Ordinary days, repeated with intention." t={t} at={58.0} out={63.85} y={330} size={68} acc={['intention']} />
        <Words text="Make today count." t={t} at={64.4} out={66.5} y={330} size={88} acc={['today']} />
        <Words text="Your future is watching." t={t} at={66.6} out={70.5} y={330} size={78} acc={['watching']} />
      </AbsoluteFill>
      <Tracker t={t} />
      {withAudio && <Audio src={staticFile('audio/compound-days.wav')} />}
    </AbsoluteFill>
  );
};
