/**
 * HABITS REEL 01 · "You don't need Monday. You need a system." (client, 9 Dec 2026: the photoreal luxury film was "too much";
 * "I want it kinda like this style" + a reference motion reel).
 * The reference's language, rebuilt vertical in the house palette (dark ground instead of its paper white, Electric Blue
 * instead of its lime): a camera-viewfinder HUD (corner brackets, mono labels, running timecode, chapter + progress ruler),
 * heavy grotesk (Inter Tight) set against an italic serif (Instrument Serif), a highlighter swipe, small UI tag cards that
 * fly in and float, formula cards with rolling, motion-blurred numbers, a tilted card grid, a colour-block stat panel, dots
 * that burst and orbit, and a crown end card with a CTA pill. Music + UI sound design only (tools/soundtrack_reel1.py).
 * Crown: the current video crown public/quiet2/crown.png. No people.
 */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const BEAT = 60 / 110;
export const S = {spark: 0, someday: 3 * BEAT, head: 9 * BEAT, f1: 13 * BEAT, f2: 18 * BEAT, sys: 22 * BEAT, pct: 28 * BEAT, mot: 31 * BEAT, end: 35 * BEAT, total: 43 * BEAT + 0.4};
export const REEL1_SECONDS = S.total;
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const SERIF = '"InstrumentR", Georgia, serif';
const MONO = '"JetMonoR", ui-monospace, monospace';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const expo = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const back = Easing.bezier(0.34, 1.45, 0.64, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = expo) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
/** in/out window: snappy in, blurred out */
const win = (t: number, s: number, e: number, fin = 0.45, fout = 0.3) => Math.min(p(t, s, s + fin), 1 - p(t, e - fout, e, inOut));

/* ---------------------------------------------------------------- small pieces */
const Pill: React.FC<{children: React.ReactNode; top: number; o: number}> = ({children, top, o}) => (
  <div style={{position: 'absolute', top, left: 0, width: 1080, display: 'flex', justifyContent: 'center', opacity: o}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '10px 22px', borderRadius: 999, border: `1.5px solid ${C.dim}`, background: 'rgba(23,29,41,.7)', fontFamily: MONO, fontWeight: 500, fontSize: 22, letterSpacing: '0.16em', color: C.line}}>
      <div style={{width: 10, height: 10, borderRadius: 5, background: C.b3, boxShadow: `0 0 10px ${C.b3}`}} />{children}
    </div>
  </div>
);
/** a word or line that rises out of a blur */
const Rise: React.FC<{t: number; at: number; children: React.ReactNode; style?: React.CSSProperties}> = ({t, at, children, style}) => {
  const k = p(t, at, at + 0.5);
  return <span style={{display: 'inline-block', opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, transform: `translateY(${(1 - k) * 40}px)`, ...style}}>{children}</span>;
};
/** a highlighter swipe behind a phrase */
const Mark: React.FC<{t: number; at: number; children: React.ReactNode}> = ({t, at, children}) => {
  const k = p(t, at, at + 0.4, inOut);
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{position: 'absolute', left: -10, right: -10, top: '18%', bottom: '6%', background: C.b3, borderRadius: 6, transformOrigin: 'left', transform: `scaleX(${k}) skewX(-8deg)`, boxShadow: `0 0 30px rgba(57,125,255,${0.35 * k})`}} />
      <span style={{position: 'relative', color: k > 0.6 ? '#fff' : undefined}}>{children}</span>
    </span>
  );
};
/** a number that rolls with vertical motion blur while it changes */
const Roll: React.FC<{v: number; dv: number; dec?: number; suffix?: string; style?: React.CSSProperties}> = ({v, dv, dec = 0, suffix = '', style}) => {
  const b = Math.min(3, Math.round(Math.abs(dv) * 3));
  const txt = v.toLocaleString('en-GB', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  return <span style={{display: 'inline-block', fontVariantNumeric: 'tabular-nums', filter: b ? `url(#vb${b})` : undefined, ...style}}>{txt}{suffix}</span>;
};
const Icon: React.FC<{k: string; size?: number; fg?: string; bg?: string}> = ({k, size = 52, fg = C.glow, bg = C.bg}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      {k === 'gym' && <><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" /></>}
      {k === 'book' && <><path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5C4.7 20 4 19.3 4 18.5z" /><path d="M20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z" /></>}
      {k === 'save' && <><circle cx={12} cy={12} r={8} /><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.4-1.2-1.6 0-2.6 1-2.6 2.6v5.2M8.4 13h4.6M8.4 16h7" /></>}
      {k === 'alarm' && <><circle cx={12} cy={13} r={7} /><path d="M12 10v3.5l2 1.5M5 4 3 6M19 4l2 2" /></>}
      {k === 'skill' && <><path d="M12 3l2.4 5.6L20 9.3l-4.3 3.9 1.2 5.8L12 16.1 7.1 19l1.2-5.8L4 9.3l5.6-.7z" /></>}
      {k === 'biz' && <><rect x={3.5} y={7.5} width={17} height={12} rx={2} /><path d="M9 7.5V5.5c0-.6.4-1 1-1h4c.6 0 1 .4 1 1v2M3.5 12.5h17" /></>}
      {k === 'move' && <><path d="M13 4.5a1.5 1.5 0 1 0 0 .01M9 20l2.5-5.5L14 16v4M8 11l3-3 3 2.5 3 .5" /></>}
      {k === 'sleep' && <><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" /></>}
      {k === 'os' && <><path d="M12 3.5l1.4 7.1 7.1 1.4-7.1 1.4L12 20.5l-1.4-7.1-7.1-1.4 7.1-1.4z" /></>}
    </svg>
  </div>
);
/** a small UI tag card (light) */
const Tag: React.FC<{icon: string; title: string; sub: string; w?: number}> = ({icon, title, sub, w}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 26px 18px 18px', width: w, borderRadius: 20, background: C.card, boxShadow: '0 18px 50px rgba(0,0,0,.55), 0 2px 0 rgba(255,255,255,.6) inset'}}>
    <Icon k={icon} />
    <div>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.bg, letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>{title}</div>
      <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 18, letterSpacing: '0.14em', color: C.grey, marginTop: 4, whiteSpace: 'nowrap'}}>{sub}</div>
    </div>
  </div>
);
/** a formula card: mono label + index, big number, caption */
const FCard: React.FC<{label: string; idx: string; children: React.ReactNode; cap: string; hi?: number; w?: number}> = ({label, idx, children, cap, hi = 0, w = 330}) => (
  <div style={{position: 'relative', width: w, height: 230, borderRadius: 26, background: C.card, padding: '22px 26px', boxSizing: 'border-box', boxShadow: '0 22px 60px rgba(0,0,0,.55)', overflow: 'hidden', outline: hi > 0.01 ? `3px solid rgba(57,125,255,${hi})` : undefined}}>
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 500, fontSize: 17, letterSpacing: '0.16em', color: C.grey}}><span>{label}</span><span>{idx}</span></div>
    <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: '-0.04em', color: C.bg, lineHeight: 1, marginTop: 22}}>{children}</div>
    <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.grey, marginTop: 14}}>{cap}</div>
  </div>
);

/* ---------------------------------------------------------------- the frame */
export const HabitsReel1: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const F: [string, string, FontFaceDescriptors][] = [
      ['InterTightR', 'inter-tight-latin-600-normal.woff2', {weight: '600'}], ['InterTightR', 'inter-tight-latin-700-normal.woff2', {weight: '700'}], ['InterTightR', 'inter-tight-latin-800-normal.woff2', {weight: '800'}],
      ['InstrumentR', 'instrument-serif-latin-400-italic.woff2', {style: 'italic'}], ['InstrumentR', 'instrument-serif-latin-400-normal.woff2', {style: 'normal'}],
      ['JetMonoR', 'jetbrains-mono-latin-500-normal.woff2', {weight: '500'}], ['JetMonoR', 'jetbrains-mono-latin-700-normal.woff2', {weight: '700'}]];
    Promise.all(F.map(([n, file, d]) => new FontFace(n, `url(${staticFile('fonts-reel/' + file)})`, d).load().then((ff) => (document as any).fonts.add(ff)))).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);

  /* the content layer never sits still: a slow push that restarts gently per chapter */
  const chapters = [S.spark, S.someday, S.head, S.f1, S.sys, S.pct, S.mot, S.end];
  let ci = 0; while (ci < chapters.length - 1 && chapters[ci + 1] <= t) ci++;
  const push = 1 + 0.035 * clamp((t - chapters[ci]) / 4);
  const drift = Math.sin(t * 0.7) * 6;

  /* ---------- HUD */
  const tc = (() => { const ff = Math.floor((t % 1) * 30), s = Math.floor(t); return `00:00:${String(s).padStart(2, '0')}:${String(ff).padStart(2, '0')}`; })();
  const CH: [number, string][] = [[S.spark, '01 — SPARK'], [S.someday, '02 — SOMEDAY'], [S.f1, '03 — THE MATHS'], [S.sys, '04 — THE SYSTEM'], [S.pct, '05 — PROOF'], [S.mot, '06 — DISCIPLINE'], [S.end, '07 — THE OS']];
  let chi = 0; while (chi < CH.length - 1 && CH[chi + 1][0] <= t) chi++;
  const chK = p(t, CH[chi][0], CH[chi][0] + 0.35);
  const prog = clamp(t / (S.total - 0.4));
  const hudIn = p(t, 0.05, 0.6);

  /* ---------- 01 SPARK: a blue dot drops, bounces and bursts into a star of dots */
  const sp = win(t, 0, S.someday + 0.15, 0.01, 0.3);
  const drop = p(t, 0.0, 0.55, Easing.bezier(0.5, 0, 0.9, 0.6));
  const bounce = Math.sin(clamp((t - 0.55) / 0.3) * Math.PI) * (1 - clamp((t - 0.55) / 0.3));
  const dotY = lerp(560, 960, drop) - bounce * 70;
  const squash = t > 0.5 && t < 0.62 ? 1 - 0.3 * Math.sin(clamp((t - 0.5) / 0.12) * Math.PI) : 1;
  const burst = p(t, 0.85, 1.35);
  const flyOut = p(t, S.someday - 0.15, S.someday + 0.2, Easing.bezier(0.5, 0, 0.9, 0.5));
  const typed = '> millionaire habits os — initializing'.slice(0, Math.floor(clamp((t - 0.9) / 0.6) * 39));

  /* ---------- 02 SOMEDAY */
  const sd = win(t, S.someday, S.head + 0.05, 0.4, 0.3);
  const TAGS = [
    {icon: 'gym', title: 'Start the gym', sub: 'DUE · MONDAY', x: 70, y: 470, r: -6, from: [-500, -200]},
    {icon: 'book', title: 'Read more', sub: 'DUE · NEXT MONTH', x: 600, y: 560, r: 5, from: [600, -300]},
    {icon: 'save', title: 'Start saving', sub: 'DUE · AFTER PAYDAY', x: 50, y: 1260, r: 4, from: [-600, 200]},
    {icon: 'alarm', title: 'Wake up at 6', sub: 'DUE · TOMORROW', x: 590, y: 1340, r: -5, from: [600, 300]},
    {icon: 'skill', title: 'Learn a skill', sub: 'DUE · ONE DAY', x: 120, y: 1520, r: -3, from: [-400, 600]},
    {icon: 'biz', title: 'Side business', sub: 'DUE · NEXT YEAR', x: 560, y: 1580, r: 6, from: [500, 600]},
  ];
  const daysV = 1095 * p(t, S.someday + 0.6, S.someday + 2.4, Easing.bezier(0.3, 0, 0.2, 1));
  const daysDv = (1095 * p(t + 1 / fps, S.someday + 0.6, S.someday + 2.4, Easing.bezier(0.3, 0, 0.2, 1)) - daysV) / 1095 * fps * 0.25;
  const strike = p(t, S.head - 0.75, S.head - 0.45, inOut);

  /* ---------- 03 HEADLINE */
  const hd = win(t, S.head, S.f1 + 0.05, 0.3, 0.3);

  /* ---------- 04/05 THE MATHS */
  const fm = win(t, S.f1, S.sys + 0.1, 0.3, 0.35);
  const row1 = p(t, S.f1 + 0.5, S.f1 + 0.95, back), row1b = p(t, S.f1 + 0.75, S.f1 + 1.2, back);
  const r1u = p(t, S.f1 + 1.2, S.f2 - 0.1, Easing.bezier(0.55, 0, 0.75, 1));
  const r1v = Math.pow(1.01, 365 * r1u), r1d = (Math.pow(1.01, 365 * p(t + 1 / fps, S.f1 + 1.2, S.f2 - 0.1, Easing.bezier(0.55, 0, 0.75, 1))) - r1v) * fps * 0.04;
  const row2 = p(t, S.f2 + 0.1, S.f2 + 0.55, back), row2b = p(t, S.f2 + 0.3, S.f2 + 0.75, back);
  const r2u = p(t, S.f2 + 0.75, S.sys - 0.5, Easing.bezier(0.55, 0, 0.75, 1));
  const r2v = Math.pow(0.99, 365 * r2u), r2d = (Math.pow(0.99, 365 * p(t + 1 / fps, S.f2 + 0.75, S.sys - 0.5, Easing.bezier(0.55, 0, 0.75, 1))) - r2v) * fps * 2;
  const hiSweep = p(t, S.f2 - 0.6, S.f2 - 0.1, inOut);

  /* ---------- 06 THE SYSTEM */
  const sy = win(t, S.sys - 0.15, S.pct + 0.05, 0.45, 0.3);
  const sysIn = (i: number) => p(t, S.sys - 0.15 + i * 0.14, S.sys + 0.4 + i * 0.14);
  const checks = (i: number) => p(t, S.sys + 1.0 + i * 0.35, S.sys + 1.2 + i * 0.35, back);

  /* ---------- 07 1 % */
  const pc = win(t, S.pct, S.mot + 0.05, 0.4, 0.3);
  const panel = p(t, S.pct, S.pct + 0.45, back);

  /* ---------- 08 DISCIPLINE */
  const mo = win(t, S.mot, S.end + 0.1, 0.3, 0.35);
  const fade = p(t, S.mot + 0.75, S.mot + 1.35, inOut);

  /* ---------- 09 END */
  const en = p(t, S.end, S.end + 0.3);
  const loader = 1 - p(t, S.end + 0.9, S.end + 1.25, inOut);
  const crown = p(t, S.end + 1.0, S.end + 1.6, back);

  const STARS = [[70, 230, 1.6], [1010, 300, 1.2], [60, 1650, 1.3], [1020, 1580, 1.7], [985, 980, 1.0], [95, 1010, 1.1]];

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="vb1"><feGaussianBlur stdDeviation="0 3" /></filter>
          <filter id="vb2"><feGaussianBlur stdDeviation="0 7" /></filter>
          <filter id="vb3"><feGaussianBlur stdDeviation="0 12" /></filter>
        </defs>
      </svg>
      {/* the ground: a faint grid, like the reference's paper, in navy */}
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
        <defs>
          <pattern id="rg" width={54} height={54} patternUnits="userSpaceOnUse"><path d="M54 0H0V54" fill="none" stroke={C.deep} strokeWidth={1} /></pattern>
          <radialGradient id="rv" cx="50%" cy="48%" r="70%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.55} /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#rg)" opacity={0.55} transform={`translate(0 ${-(t * 9) % 54})`} />
        <rect width={1080} height={1920} fill="url(#rv)" />
      </svg>

      <AbsoluteFill style={{transform: `translateY(${drift}px) scale(${push})`}}>
        {/* ================= 01 SPARK */}
        {sp > 0.001 && (
          <AbsoluteFill style={{opacity: sp}}>
            <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
              <ellipse cx={540} cy={960} rx={260 * burst} ry={90 * burst} fill="none" stroke={C.line} strokeWidth={2} opacity={0.5 * burst * (1 - flyOut)} transform={`rotate(${-14 + t * 40} 540 960)`} />
              {range(8).map((i) => { const a = i * Math.PI / 4 + t * 0.6; const r = 170 * burst + flyOut * 900; return (
                <circle key={i} cx={540 + Math.cos(a) * r} cy={960 + Math.sin(a) * r * 0.9} r={18 * burst} fill={i % 3 === 0 ? C.glow : C.card} opacity={burst} style={{filter: flyOut > 0.05 ? 'blur(6px)' : undefined}} />); })}
              {range(10).map((i) => { const a = i * 2.4 + 1; const r = (240 + (i % 3) * 70) * burst; return <circle key={'s' + i} cx={540 + Math.cos(a) * r} cy={960 + Math.sin(a) * r * 0.6} r={4} fill={C.grey} opacity={0.8 * burst * (1 - flyOut)} />; })}
              {/* the star at the heart of the burst */}
              <g transform={`translate(540 960) scale(${burst * (1 - flyOut * 0.6)}) rotate(${t * 30})`} opacity={1 - flyOut}>
                {range(4).map((i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * Math.PI / 2) * 92} y2={Math.sin(i * Math.PI / 2) * 92} stroke={C.card} strokeWidth={12} strokeLinecap="round" />)}
                {range(4).map((i) => <line key={'d' + i} x1={0} y1={0} x2={Math.cos(Math.PI / 4 + i * Math.PI / 2) * 56} y2={Math.sin(Math.PI / 4 + i * Math.PI / 2) * 56} stroke={C.card} strokeWidth={10} strokeLinecap="round" />)}
              </g>
              <ellipse cx={540} cy={dotY} rx={26 / squash} ry={26 * squash} fill={C.b3} style={{filter: 'drop-shadow(0 0 22px rgba(57,125,255,.8))'}} opacity={1 - flyOut} />
              <ellipse cx={540} cy={998} rx={30 * (0.4 + drop * 0.6)} ry={6} fill="#000" opacity={0.6 * (1 - burst)} />
            </svg>
            <div style={{position: 'absolute', top: 1250, width: 1080, textAlign: 'center', fontFamily: MONO, fontWeight: 500, fontSize: 28, color: C.line, letterSpacing: '0.04em', opacity: 1 - flyOut}}>{typed}<span style={{color: C.b3, opacity: Math.floor(t * 4) % 2 ? 1 : 0}}>▌</span></div>
          </AbsoluteFill>
        )}

        {/* ================= 02 SOMEDAY */}
        {sd > 0.001 && (
          <AbsoluteFill style={{opacity: sd, filter: sd < 1 ? `blur(${(1 - sd) * 14}px)` : undefined}}>
            {TAGS.map((g, i) => { const k = p(t, S.someday + 0.15 + i * BEAT * 0.5, S.someday + 0.6 + i * BEAT * 0.5, back); const fl = Math.sin(t * 1.3 + i) * 8; return (
              <div key={i} style={{position: 'absolute', left: g.x, top: g.y, opacity: clamp(k * 1.5), transform: `translate(${g.from[0] * (1 - k)}px, ${g.from[1] * (1 - k) + fl}px) rotate(${g.r + (1 - k) * 25}deg)`, filter: k < 0.85 ? `blur(${(1 - k) * 10}px)` : undefined}}>
                <Tag icon={g.icon} title={g.title} sub={g.sub} />
              </div>); })}
            <div style={{position: 'absolute', top: 770, width: 1080, textAlign: 'center'}}>
              {(() => { const k = p(t, S.someday + 0.05, S.someday + 0.55); return (
                <span style={{position: 'relative', display: 'inline-block', fontFamily: SERIF, fontStyle: 'italic', fontSize: 270, lineHeight: 1, color: '#fff', letterSpacing: '-0.02em', opacity: k, filter: k < 1 ? `blur(${(1 - k) * 18}px)` : undefined, transform: `scale(${1.12 - 0.12 * k})`}}>
                  Someday
                  <span style={{position: 'absolute', left: -20, right: -20, top: '54%', height: 16, borderRadius: 8, background: C.b3, transformOrigin: 'left', transform: `scaleX(${strike})`, boxShadow: '0 0 24px rgba(57,125,255,.7)'}} />
                </span>); })()}
            </div>
            <div style={{position: 'absolute', top: 1110, width: 1080, display: 'flex', justifyContent: 'center', opacity: p(t, S.someday + 0.45, S.someday + 0.8)}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 34px', borderRadius: 999, background: C.deep, border: `1.5px solid ${C.dim}`, boxShadow: '0 20px 50px rgba(0,0,0,.6)'}}>
                <div style={{width: 12, height: 12, borderRadius: 6, background: C.b3}} />
                <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 21, letterSpacing: '0.16em', color: C.grey}}>DAYS SINCE "MONDAY"</div>
                <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.glow, minWidth: 140, textAlign: 'right'}}><Roll v={Math.round(daysV)} dv={daysDv} /></div>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= 03 HEADLINE */}
        {hd > 0.001 && (
          <AbsoluteFill style={{opacity: hd, filter: hd < 1 ? `blur(${(1 - hd) * 14}px)` : undefined, alignItems: 'center', justifyContent: 'center'}}>
            <div style={{marginTop: -140, textAlign: 'center', width: 1000}}>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 112, letterSpacing: '-0.045em', color: '#fff', lineHeight: 1.0}}>
                <Rise t={t} at={S.head + 0.05}>You</Rise>{' '}<Rise t={t} at={S.head + 0.15}>don't</Rise>{' '}<Rise t={t} at={S.head + 0.25}>need</Rise><br />
                <Rise t={t} at={S.head + 0.4}>Monday.</Rise>
              </div>
              <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 132, color: C.glow, lineHeight: 1.1, marginTop: 18}}>
                <Rise t={t} at={S.head + 0.85}>you need</Rise>{' '}<Rise t={t} at={S.head + 1.0}><Mark t={t} at={S.head + 1.15}>a system.</Mark></Rise>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= 04/05 THE MATHS */}
        {fm > 0.001 && (
          <AbsoluteFill style={{opacity: fm, filter: fm < 1 ? `blur(${(1 - fm) * 16}px)` : undefined, transform: `translateY(${-p(t, S.sys - 0.35, S.sys + 0.1, inOut) * 260}px)`}}>
            <Pill top={300} o={p(t, S.f1, S.f1 + 0.3)}>THE MATHS · NO MAGIC</Pill>
            <div style={{position: 'absolute', top: 390, width: 1080, textAlign: 'center'}}>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: '-0.045em', color: '#fff', lineHeight: 1}}><Rise t={t} at={S.f1 + 0.05}>Habits are maths,</Rise></div>
              <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 118, color: C.glow, lineHeight: 1.15}}><Rise t={t} at={S.f1 + 0.3}>not magic.</Rise></div>
            </div>
            {/* row 1: 1 % better */}
            <div style={{position: 'absolute', top: 720, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
              <div style={{opacity: row1, transform: `translateY(${(1 - row1) * 80}px) scale(${0.9 + 0.1 * row1})`}}><FCard label="DAILY" idx="01" cap="1% better" hi={hiSweep}>1.01</FCard></div>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 70, color: C.grey, opacity: row1b}}>^</div>
              <div style={{opacity: row1b, transform: `translateY(${(1 - row1b) * 80}px) scale(${0.9 + 0.1 * row1b})`}}><FCard label="DAYS" idx="02" cap="one year">365</FCard></div>
            </div>
            <div style={{position: 'absolute', top: 985, width: 1080, display: 'flex', justifyContent: 'center', opacity: p(t, S.f1 + 1.05, S.f1 + 1.35)}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '16px 40px', borderRadius: 999, background: C.b3, boxShadow: `0 0 ${30 + 40 * r1u}px rgba(57,125,255,.55)`}}>
                <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: C.card}}>=</div>
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 76, letterSpacing: '-0.03em', color: '#fff', minWidth: 250, textAlign: 'center'}}><Roll v={r1v} dv={r1d} dec={2} suffix="×" /></div>
              </div>
            </div>
            {/* row 2: 1 % worse */}
            <div style={{position: 'absolute', top: 1190, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26}}>
              <div style={{opacity: row2, transform: `translateY(${(1 - row2) * 80}px) scale(${0.9 + 0.1 * row2})`}}><FCard label="DAILY" idx="03" cap="1% worse">0.99</FCard></div>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 70, color: C.grey, opacity: row2b}}>^</div>
              <div style={{opacity: row2b, transform: `translateY(${(1 - row2b) * 80}px) scale(${0.9 + 0.1 * row2b})`}}><FCard label="DAYS" idx="04" cap="one year">365</FCard></div>
            </div>
            <div style={{position: 'absolute', top: 1455, width: 1080, display: 'flex', justifyContent: 'center', opacity: p(t, S.f2 + 0.65, S.f2 + 0.95)}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '16px 40px', borderRadius: 999, background: C.deep, border: `1.5px solid ${C.dim}`}}>
                <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: C.grey}}>=</div>
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 76, letterSpacing: '-0.03em', color: C.grey, minWidth: 250, textAlign: 'center'}}><Roll v={r2v} dv={r2d} dec={2} suffix="×" /></div>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= 06 THE SYSTEM: the habit cards, tilted on a table */}
        {sy > 0.001 && (
          <AbsoluteFill style={{opacity: sy}}>
            <Pill top={300} o={p(t, S.sys, S.sys + 0.3)}>THE SYSTEM</Pill>
            <div style={{position: 'absolute', top: 390, width: 1080, textAlign: 'center'}}>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: '-0.045em', color: '#fff', lineHeight: 1}}><Rise t={t} at={S.sys + 0.1}>Every habit,</Rise></div>
              <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 118, color: C.glow, lineHeight: 1.15}}><Rise t={t} at={S.sys + 0.35}>one system.</Rise></div>
            </div>
            <div style={{position: 'absolute', left: 0, top: 700, width: 1080, height: 1100, perspective: 1900}}>
              <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateX(30px) scale(0.9) rotateX(${22 - 4 * p(t, S.sys, S.pct, inOut)}deg) rotateZ(${-6 + 2.5 * p(t, S.sys, S.pct, inOut)}deg) translateY(${-20 * p(t, S.sys, S.pct)}px)`}}>
                {/* hero card */}
                {(() => { const k = sysIn(0); return (
                  <div style={{position: 'absolute', left: 110, top: 40, width: 860, height: 430, borderRadius: 34, background: `linear-gradient(140deg, ${C.deep}, ${C.bg} 70%)`, border: `1.5px solid ${C.dim}`, boxShadow: '0 40px 90px rgba(0,0,0,.7), 0 0 60px rgba(57,125,255,.15)', padding: 40, boxSizing: 'border-box', opacity: clamp(k * 1.4), transform: `translateY(${(1 - k) * 700}px) translateZ(${(1 - k) * 200}px)`, filter: k < 0.9 ? `blur(${(1 - k) * 12}px)` : undefined}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                      <Icon k="os" size={64} fg={C.bg} bg={C.b3} />
                      <div>
                        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 46, color: '#fff', letterSpacing: '-0.03em'}}>Morning routine</div>
                        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.grey}}>Wake · water · read · move</div>
                      </div>
                      <div style={{marginLeft: 'auto', fontFamily: MONO, fontWeight: 500, fontSize: 17, letterSpacing: '0.16em', color: C.glow}}>DAY 47</div>
                    </div>
                    <div style={{marginTop: 26, borderRadius: 18, background: 'rgba(9,11,16,.7)', padding: '20px 26px', fontFamily: MONO, fontWeight: 500, fontSize: 25, lineHeight: 1.75}}>
                      {[['06:00', 'wake up'], ['06:05', 'glass of water'], ['06:15', 'read 10 pages'], ['06:45', 'move 20 min']].map(([h, w], i) => { const c = checks(i); return (
                        <div key={h} style={{display: 'flex', color: C.line}}><span style={{color: C.grey, width: 110}}>{h}</span><span>{w}</span>
                          <span style={{marginLeft: 'auto', color: C.b3, transform: `scale(${c})`, display: 'inline-block'}}>{c > 0.05 ? '✓' : ''}</span></div>); })}
                    </div>
                  </div>); })()}
                {/* small cards */}
                {[
                  {x: 110, y: 500, icon: 'book', title: 'Read', sub: '10 pages a day', viz: 'dots'},
                  {x: 550, y: 500, icon: 'save', title: 'Save', sub: '£5 a day', viz: 'bars'},
                  {x: 110, y: 760, icon: 'move', title: 'Move', sub: '20 minutes', viz: 'ring'},
                  {x: 550, y: 760, icon: 'sleep', title: 'Streak', sub: 'days in a row', viz: 'num'},
                ].map((c, i) => { const k = sysIn(i + 1); const g = p(t, S.sys + 0.9 + i * 0.2, S.sys + 1.8 + i * 0.2); return (
                  <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: 420, height: 230, borderRadius: 28, background: C.card, boxShadow: '0 30px 70px rgba(0,0,0,.6)', padding: '26px 28px', boxSizing: 'border-box', opacity: clamp(k * 1.4), transform: `translateY(${(1 - k) * 700}px) translateZ(${(1 - k) * 200}px)`, filter: k < 0.9 ? `blur(${(1 - k) * 12}px)` : undefined}}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                      <Icon k={c.icon} size={50} />
                      <div><div style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: C.bg, letterSpacing: '-0.03em'}}>{c.title}</div><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, color: C.grey}}>{c.sub}</div></div>
                    </div>
                    <div style={{position: 'absolute', left: 28, right: 28, bottom: 26, height: 70}}>
                      {c.viz === 'dots' && <svg width={364} height={70}>{range(7).map((j) => { const on = g * 7 > j; return <g key={j}><line x1={20 + j * 54} y1={40} x2={j < 6 ? 74 + j * 54 : 20 + j * 54} y2={40} stroke={on ? C.b3 : C.line} strokeWidth={4} /><circle cx={20 + j * 54} cy={40} r={13} fill={on ? C.b3 : C.card} stroke={on ? C.b3 : C.line} strokeWidth={4} /></g>; })}</svg>}
                      {c.viz === 'bars' && <svg width={364} height={70}>{range(9).map((j) => { const h = (14 + j * 6.5) * g; return <rect key={j} x={8 + j * 40} y={68 - h} width={24} height={h} rx={5} fill={j === 8 ? C.b3 : C.bg} />; })}</svg>}
                      {c.viz === 'ring' && <svg width={364} height={70}><circle cx={330} cy={35} r={28} fill="none" stroke={C.line} strokeWidth={7} /><circle cx={330} cy={35} r={28} fill="none" stroke={C.b3} strokeWidth={7} strokeDasharray={`${176 * g} 176`} transform="rotate(-90 330 35)" strokeLinecap="round" /><text x={0} y={52} fontFamily={SANS} fontWeight={800} fontSize={44} fill={C.bg}>{Math.round(20 * g)}<tspan fontSize={24} fill={C.grey}> / 20 min</tspan></text></svg>}
                      {c.viz === 'num' && <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 68, color: C.bg, letterSpacing: '-0.04em', lineHeight: 1}}><Roll v={Math.round(47 * g)} dv={g < 1 ? 1.5 : 0} /><span style={{fontSize: 26, color: C.b3, marginLeft: 12}}>DAYS</span></div>}
                    </div>
                  </div>); })}
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= 07 1 %: the colour block */}
        {pc > 0.001 && (
          <AbsoluteFill style={{opacity: pc}}>
            <div style={{position: 'absolute', left: 60, right: 60, top: 470, height: 980, borderRadius: 44, background: C.b3, transform: `scale(${0.6 + 0.4 * panel})`, opacity: clamp(panel * 2), boxShadow: '0 0 120px rgba(57,125,255,.35)', overflow: 'hidden'}}>
              <svg viewBox="0 0 960 980" width="100%" height="100%" style={{position: 'absolute'}}>{range(5).map((j) => <circle key={j} cx={480} cy={470} r={140 + j * 120 + (t * 40) % 120} fill="none" stroke="#fff" strokeOpacity={0.09} strokeWidth={2} />)}</svg>
              <div style={{position: 'absolute', top: 44, left: 48, fontFamily: MONO, fontWeight: 500, fontSize: 22, letterSpacing: '0.16em', color: C.card}}>05 / 07</div>
              <div style={{position: 'absolute', top: 44, right: 48, fontFamily: MONO, fontWeight: 500, fontSize: 22, letterSpacing: '0.16em', color: C.card}}>EVERY DAY</div>
              <div style={{position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 380, letterSpacing: '-0.06em', color: '#fff', lineHeight: 1}}>
                <Rise t={t} at={S.pct + 0.15}>1%</Rise>
              </div>
              <div style={{position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: '0.3em', color: '#fff', opacity: p(t, S.pct + 0.45, S.pct + 0.75)}}>BETTER · EVERY DAY</div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= 08 DISCIPLINE: motivation fades, discipline compounds */}
        {mo > 0.001 && (
          <AbsoluteFill style={{opacity: mo, filter: mo < 1 ? `blur(${(1 - mo) * 14}px)` : undefined}}>
            <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
              {range(9).map((i) => { const k = p(t, S.mot + 0.9, S.mot + 1.5, inOut); const sx = 540 + Math.cos(i * 2.1) * (380 + (i % 3) * 90), sy = 960 + Math.sin(i * 2.1) * 520; const ex = 540 + (i - 4) * 52, ey = 1215; return (
                <circle key={i} cx={lerp(sx, ex, k)} cy={lerp(sy, ey, k)} r={12} fill={i === 4 ? C.b3 : C.card} opacity={0.9} style={{filter: k > 0.05 && k < 0.95 ? 'blur(4px)' : undefined}} />); })}
            </svg>
            <div style={{position: 'absolute', top: 760, width: 1080, textAlign: 'center'}}>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 112, letterSpacing: '-0.045em', lineHeight: 1}}>
                {'Motivation fades.'.split('').map((ch, i) => { const k = p(t, S.mot + 0.05, S.mot + 0.45); const fd = clamp(fade * 1.6 - (i / 17) * 0.6); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', color: '#fff', opacity: k * (1 - fd * 0.6), filter: fd > 0.05 ? `blur(${fd * 2.5}px)` : (k < 1 ? `blur(${(1 - k) * 12}px)` : undefined), transform: `translateY(${(1 - k) * 30 + fd * 12}px)`}}>{ch}</span>; })}
              </div>
              <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, color: C.glow, lineHeight: 1.15, marginTop: 18}}>
                <Rise t={t} at={S.mot + 0.75}>Discipline</Rise>{' '}<Rise t={t} at={S.mot + 0.95}><Mark t={t} at={S.mot + 1.15}>compounds.</Mark></Rise>
              </div>
            </div>
          </AbsoluteFill>
        )}

        {/* ================= 09 END: the loader resolves into the crown */}
        {en > 0.001 && (
          <AbsoluteFill style={{opacity: en}}>
            <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
              {range(8).map((i) => { const a = i * Math.PI / 4 + t * 3.2; const r = 120 * loader; const lit = (Math.floor(t * 8) % 8) === i; return <circle key={i} cx={540 + Math.cos(a) * r} cy={820 + Math.sin(a) * r} r={14 * loader} fill={lit ? C.b3 : C.card} opacity={loader} />; })}
            </svg>
            <div style={{position: 'absolute', left: 540 - 175, top: 620, width: 350, height: 350, opacity: clamp(crown * 1.5), transform: `scale(${0.5 + 0.5 * crown})`, filter: crown < 0.9 ? `blur(${(1 - crown) * 10}px)` : undefined}}>
              <Img src={staticFile('quiet2/crown.png')} style={{width: 350, height: 350, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.45))'}} />
            </div>
            <div style={{position: 'absolute', top: 1010, width: 1080, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 86, letterSpacing: '-0.04em', color: '#fff', lineHeight: 1}}><Rise t={t} at={S.end + 1.45}>Millionaire Habits OS</Rise></div>
            <div style={{position: 'absolute', top: 1110, width: 1080, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 70, color: C.glow}}><Rise t={t} at={S.end + 1.7}>Engineer your own greatness.</Rise></div>
            <div style={{position: 'absolute', top: 1260, width: 1080, display: 'flex', justifyContent: 'center', opacity: p(t, S.end + 2.0, S.end + 2.3), transform: `translateY(${(1 - p(t, S.end + 2.0, S.end + 2.4, back)) * 30}px)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '20px 40px', borderRadius: 999, background: C.card, boxShadow: '0 20px 50px rgba(0,0,0,.55)'}}>
                <div style={{width: 12, height: 12, borderRadius: 6, background: C.b3}} />
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.bg, letterSpacing: '-0.02em'}}>Follow @themhos</div>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.b3}}>→</div>
              </div>
            </div>
            <div style={{position: 'absolute', top: 1400, width: 1080, textAlign: 'center', fontFamily: MONO, fontWeight: 500, fontSize: 24, letterSpacing: '0.2em', color: C.grey, opacity: p(t, S.end + 2.4, S.end + 2.8)}}>BY Tk♛</div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* ================= HUD: the viewfinder frame */}
      <AbsoluteFill style={{opacity: hudIn, pointerEvents: 'none'}}>
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
          {[[44, 44, 1, 1], [1036, 44, -1, 1], [44, 1876, 1, -1], [1036, 1876, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M${x},${y + sy * 46} V${y} H${x + sx * 46}`} fill="none" stroke={C.grey} strokeWidth={2.5} />)}
          <line x1={78} y1={1804} x2={1002} y2={1804} stroke={C.dim} strokeWidth={2} />
          {range(23).map((i) => <line key={i} x1={78 + i * 42} y1={1798} x2={78 + i * 42} y2={1810} stroke={C.dim} strokeWidth={2} />)}
          <line x1={78} y1={1804} x2={78 + 924 * prog} y2={1804} stroke={C.line} strokeWidth={2.5} />
          {STARS.map(([x, y, r], i) => { const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * (1 + i * 0.3) + i)); return <path key={i} d={`M${x},${y - r * 8} L${x + r * 1.5},${y} L${x},${y + r * 8} L${x - r * 1.5},${y} Z M${x - r * 8},${y} L${x},${y + r * 1.5} L${x + r * 8},${y} L${x},${y - r * 1.5} Z`} fill={C.star} opacity={tw * 0.7} />; })}
        </svg>
        <div style={{position: 'absolute', top: 76, left: 78, fontFamily: MONO, fontSize: 21, letterSpacing: '0.14em', color: C.grey}}><span style={{color: C.line, fontWeight: 700}}>MILLIONAIRE HABITS OS</span>&nbsp;&nbsp;/&nbsp;&nbsp;TK♛ '26</div>
        <div style={{position: 'absolute', top: 76, right: 78, display: 'flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 21, letterSpacing: '0.14em', color: C.grey}}>
          <div style={{width: 10, height: 10, borderRadius: 5, background: C.b3, opacity: Math.floor(t * 2) % 2 ? 1 : 0.35}} />TC {tc}
        </div>
        <div style={{position: 'absolute', top: 1828, left: 78, fontFamily: MONO, fontSize: 21, letterSpacing: '0.14em', color: C.line, opacity: chK, transform: `translateY(${(1 - chK) * 10}px)`}}>{CH[chi][1].split(' — ')[0]}<span style={{color: C.grey}}> — {CH[chi][1].split(' — ')[1]}</span></div>
        <div style={{position: 'absolute', top: 1828, right: 78, fontFamily: MONO, fontSize: 21, letterSpacing: '0.14em', color: C.grey}}>1080 × 1920 · 60 FPS</div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: p(t, S.total - 0.5, S.total, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
