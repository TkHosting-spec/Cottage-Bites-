/**
 * BRAND FILM 01 · "Wealth was never a search result." (client, 8 Dec 2026: new long-run house style from 4 references:
 * premium product-film language: one glowing light on near-black, a horizon of light, elegant serif words that blur in one
 * at a time, clean glass UI pieces (search bar, habit card) with depth of field, slow continuous camera push, music and sound
 * design only (no narrator), logo resolve at the end). House palette only; Electric Blue replaces the references' orange.
 * Type: Bodoni Moda / Cormorant Garamond (brand serif pair) + Outfit for UI. No people.
 */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const BF1_SECONDS = 35;
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b2: '#1F4FB8', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
const SERIF = '"BodoniBF", "Bodoni Moda", Georgia, serif';
const SERIF_I = '"BodoniBFi", "Bodoni Moda", Georgia, serif';
const GARA = '"CormorantBF", "Cormorant Garamond", Georgia, serif';
const SANS = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------------------------------------------------------------- timeline (seconds) */
export const T = {
  a: 0, b: 4.2, c: 10.2, d: 14.0, e: 16.8, f: 23.4, g: 28.4, h: 31.0, end: 35,
};
/** a scene's visibility: blur-dissolve in and out (the references' one transition) */
const vis = (t: number, s: number, e: number, fin = 0.6, fout = 0.5) => Math.min(p(t, s, s + fin, ease), 1 - p(t, e - fout, e, inOut));

/* ---------------------------------------------------------------- kinetic words: each word rises out of a blur */
const Words: React.FC<{t: number; at: number; text: string; font: string; size: number; color?: string; hi?: string[]; gap?: number; weight?: number; ls?: number; per?: number; italic?: boolean}> = ({t, at, text, font, size, color = C.star, hi = [], gap = 0.16, weight = 400, ls = 0, per = 0.55, italic}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.26}px`, fontFamily: font, fontSize: size, fontWeight: weight, letterSpacing: ls, lineHeight: 1.12, fontStyle: italic ? 'italic' : 'normal', textAlign: 'center'}}>
    {text.split(' ').map((w, i) => { const k = p(t, at + i * gap, at + i * gap + per); return (
      <span key={i} style={{display: 'inline-block', opacity: k, filter: `blur(${(1 - k) * 14}px)`, transform: `translateY(${(1 - k) * 22}px)`, color: hi.includes(w.replace(/[.,]/g, '')) ? C.glow : color, textShadow: hi.includes(w.replace(/[.,]/g, '')) ? '0 0 28px rgba(57,125,255,.55)' : '0 0 18px rgba(141,181,255,.18)'}}>{w}</span>); })}
  </div>
);
const Layer: React.FC<{o: number; blur?: number; y?: number; s?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({o, blur = 0, y = 0, s = 1, children, style}) => (
  o <= 0.001 ? null : <AbsoluteFill style={{opacity: o, filter: blur > 0.3 ? `blur(${blur}px)` : undefined, transform: `translateY(${y}px) scale(${s})`, alignItems: 'center', justifyContent: 'center', ...style}}>{children}</AbsoluteFill>
);

/* ---------------------------------------------------------------- the frame */
export const BrandFilm1: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const L = [['BodoniBF', 'bodoni-moda-latin-500-normal.woff', 'normal'], ['BodoniBFi', 'bodoni-moda-latin-400-italic.woff', 'italic'], ['CormorantBF', 'cormorant-garamond-latin-300-italic.woff', 'italic'], ['CormorantBF', 'cormorant-garamond-latin-500-normal.woff', 'normal']];
    const o = [...L.map(([n, file, st]) => new FontFace(n, `url(${staticFile('brandfilm/' + file)})`, {style: st})), new FontFace('Outfit', `url(${staticFile('fonts3d/Outfit_500Medium.ttf')})`, {weight: '500'}), new FontFace('Outfit', `url(${staticFile('fonts3d/Outfit_700Bold.ttf')})`, {weight: '700'}), new FontFace('Outfit', `url(${staticFile('fonts3d/Outfit_300Light.ttf')})`, {weight: '300'})];
    Promise.all(o.map((x) => x.load().then((ff) => (document as any).fonts.add(ff)))).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);

  /* one continuous camera: a slow push in across the whole film, plus a gentle drift */
  const cam = 1 + t * 0.0045;
  const driftX = Math.sin(t * 0.21) * 10, driftY = Math.cos(t * 0.17) * 8;

  /* the light: one orb that travels through every scene (the film's thread) */
  const orbPath: [number, number, number][] = [ // [time, x, y]
    [0, 760, 640], [3.6, 330, 820], [4.6, 540, 1260], [9.6, 540, 1280], [10.4, 540, 1180], [13.8, 540, 1120], [14.4, 540, 960], [16.6, 540, 960],
    [17.2, 540, 1500], [23.0, 540, 1500], [23.8, 160, 1460], [28.2, 920, 520], [29.0, 540, 1250], [31.0, 540, 1250], [31.8, 540, 748], [35, 540, 748]];
  let oi = 0; while (oi < orbPath.length - 2 && orbPath[oi + 1][0] <= t) oi++;
  const [t0, x0, y0] = orbPath[oi], [t1, x1, y1] = orbPath[oi + 1];
  const ou = inOut(clamp((t - t0) / (t1 - t0)));
  const ox = lerp(x0, x1, ou), oy = lerp(y0, y1, ou);
  const flare = Math.max(p(t, T.d + 0.3, T.d + 1.0) * (1 - p(t, T.e - 0.6, T.e)), p(t, T.h + 0.5, T.h + 1.6) * 0.45);
  const orbR = 14 + flare * 40;

  /* horizon of light at the bottom (rises in the open, breathes, swells at the end) */
  const hz = p(t, 0.2, 2.6) * (0.85 + 0.15 * Math.sin(t * 0.8)) * (1 - 0.35 * p(t, T.b, T.b + 1) + 0.35 * p(t, T.g - 0.5, T.g + 1));
  const STARS = range(70).map((i) => { const x = hash(i * 1.7), y = hash(i * 3.3); const xx = x < 0.5 ? x * 0.32 : 1 - (1 - x) * 0.32; return {x: xx * 1080, y: y * 1920, r: 0.6 + hash(i * 7.1) * 1.6, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.86}; });

  /* ---------- scene B: the search bar */
  const sB = vis(t, T.b, T.c, 0.8, 0.7);
  const query = 'how to get rich fast';
  const typed = query.slice(0, Math.floor(clamp((t - (T.b + 1.4)) / 2.0) * query.length));
  const pressed = p(t, T.b + 3.7, T.b + 3.9) * (1 - p(t, T.b + 3.95, T.b + 4.2));
  const results = p(t, T.b + 4.0, T.b + 4.6);
  /* ---------- scene E: habit card + year grid */
  const HAB = ['Read 10 pages', 'Save £5', 'Walk 20 minutes'];
  const sE = vis(t, T.e, T.f, 0.7, 0.6);
  const gridOn = p(t, T.e + 3.2, T.e + 3.9, inOut);
  const gridFill = p(t, T.e + 3.6, T.f - 0.6, Easing.bezier(0.4, 0, 0.6, 1)) * 365;
  /* ---------- scene F: 1 % compounding */
  const sF = vis(t, T.f, T.g, 0.6, 0.6);
  const cu = p(t, T.f + 0.8, T.g - 1.0, Easing.bezier(0.5, 0, 0.75, 1));
  const val = Math.pow(1.01, cu * 365);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${driftX}px, ${driftY}px) scale(${cam})`}}>
        {/* atmosphere */}
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
          <defs>
            <radialGradient id="hz" cx="50%" cy="100%" r="75%"><stop offset={0} stopColor={C.b3} stopOpacity={0.95} /><stop offset={0.35} stopColor={C.b2} stopOpacity={0.55} /><stop offset={0.7} stopColor={C.navy} stopOpacity={0.15} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
            <radialGradient id="orb"><stop offset={0} stopColor="#fff" stopOpacity={1} /><stop offset={0.25} stopColor={C.glow} stopOpacity={0.9} /><stop offset={0.55} stopColor={C.b3} stopOpacity={0.35} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></radialGradient>
            <radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.75} /></radialGradient>
            <filter id="soft"><feGaussianBlur stdDeviation={30} /></filter>
          </defs>
          <rect width={1080} height={1920} fill={C.bg} />
          {/* the horizon: a wide curved glow that rises from below */}
          <g opacity={hz} filter="url(#soft)">
            <ellipse cx={540 + Math.sin(t * 0.3) * 40} cy={1960} rx={1000} ry={330 + Math.sin(t * 0.6) * 30} fill="url(#hz)" />
            <ellipse cx={540} cy={1920} rx={620} ry={150} fill={C.b3} opacity={0.55} />
          </g>
          <path d={`M-60,${1800 - hz * 40} Q540,${1640 - hz * 70} 1140,${1800 - hz * 40}`} fill="none" stroke={C.glow} strokeWidth={3} opacity={0.7 * hz} />
          {/* brand stars, kept to the edges */}
          {STARS.map((s, i) => { const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * (0.7 + (i % 5) * 0.25) + s.ph)); return s.sp
            ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={C.star} opacity={tw * 0.75} />
            : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.8} fill={i % 6 ? C.star : C.glow} opacity={tw * 0.45} />; })}
        </svg>

        {/* ---------------- A · the open: "Most people want a different life." */}
        <Layer o={vis(t, T.a, T.b, 0.01, 0.6)} blur={p(t, T.b - 0.6, T.b) * 16} y={-120}>
          <div style={{width: 900}}><Words t={t} at={0.5} text="Most people want" font={GARA} size={96} italic per={0.7} gap={0.2} /></div>
          <div style={{width: 900, marginTop: 10}}><Words t={t} at={1.6} text="a different life." font={SERIF} size={118} hi={['different', 'life']} per={0.7} gap={0.22} /></div>
        </Layer>

        {/* ---------------- B · "So they search for it." + the search bar */}
        <Layer o={sB} blur={(1 - sB) * 18} s={0.94 + 0.06 * p(t, T.b, T.b + 1.2)}>
          <div style={{position: 'absolute', top: 560, width: 900}}><Words t={t} at={T.b + 0.3} text="So they search for it." font={GARA} size={84} italic /></div>
          <div style={{position: 'absolute', top: 820, width: 880, height: 128, borderRadius: 64, background: 'rgba(23,29,41,.78)', border: `2px solid rgba(201,209,222,${0.25 + 0.5 * pressed})`, boxShadow: `0 0 ${40 + 60 * pressed}px rgba(57,125,255,${0.18 + 0.4 * pressed}), inset 0 1px 0 rgba(255,255,255,.08)`, display: 'flex', alignItems: 'center', padding: '0 44px', transform: `scale(${1 - pressed * 0.015})`}}>
            <svg width={44} height={44} viewBox="0 0 44 44"><circle cx={19} cy={19} r={13} fill="none" stroke={C.line} strokeWidth={4} /><line x1={29} y1={29} x2={40} y2={40} stroke={C.line} strokeWidth={4} strokeLinecap="round" /></svg>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 46, color: typed ? '#fff' : C.grey, marginLeft: 28, whiteSpace: 'nowrap'}}>{typed || 'Search'}<span style={{color: C.glow, opacity: Math.floor(t * 2.4) % 2 ? 1 : 0}}>|</span></div>
            <div style={{marginLeft: 'auto', width: 76, height: 76, borderRadius: 38, background: pressed > 0.2 ? C.b3 : C.dim, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={34} height={34} viewBox="0 0 34 34"><path d="M6,17 H28 M19,8 L28,17 L19,26" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
          {/* results: an endless scroll of the same promises, out of focus */}
          <div style={{position: 'absolute', top: 1000, width: 880, height: 560, overflow: 'hidden', opacity: results, filter: `blur(${2.5 + (1 - results) * 10}px)`, maskImage: 'linear-gradient(to bottom, black 40%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 40%, transparent)'}}>
            {range(9).map((i) => { const y = i * 150 - ((t - (T.b + 4)) * 90 % 150) - 0; const tt = ['Get rich in 30 days', '7 secrets nobody tells you', 'This one trick changed my life', 'Passive income overnight', 'Quit your job by Friday'][i % 5]; return (
              <div key={i} style={{position: 'absolute', top: y, left: 0, right: 0, height: 128, borderRadius: 28, background: 'rgba(23,29,41,.7)', border: '1px solid rgba(201,209,222,.12)', padding: '26px 36px', boxSizing: 'border-box'}}>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.line}}>{tt}</div>
                <div style={{marginTop: 14, width: 300 + hash(i) * 200, height: 12, borderRadius: 6, background: C.dim}} />
              </div>); })}
          </div>
        </Layer>

        {/* ---------------- C · "Wealth was never a search result." */}
        <Layer o={vis(t, T.c, T.d, 0.5, 0.6)} blur={p(t, T.d - 0.6, T.d) * 18} y={-160}>
          <div style={{width: 940}}><Words t={t} at={T.c + 0.25} text="Wealth was never" font={SERIF} size={112} per={0.7} gap={0.2} /></div>
          <div style={{width: 940, marginTop: 6}}><Words t={t} at={T.c + 1.2} text="a search result." font={GARA} size={104} italic color={C.line} per={0.7} gap={0.2} /></div>
        </Layer>

        {/* ---------------- D · "It's a habit." the light flares behind it */}
        <Layer o={vis(t, T.d, T.e, 0.4, 0.6)} blur={p(t, T.e - 0.6, T.e) * 18} y={-140}>
          <div style={{width: 940}}><Words t={t} at={T.d + 0.35} text="It's a habit." font={SERIF_I} size={150} hi={['habit']} per={0.8} gap={0.22} /></div>
        </Layer>

        {/* ---------------- E · the habit card, then the year */}
        <Layer o={sE} blur={(1 - sE) * 18}>
          <div style={{position: 'absolute', top: 360, width: 940}}><Words t={t} at={T.e + 0.3} text="Small. Daily. Quiet." font={SERIF} size={96} hi={['Quiet']} gap={0.5} per={0.6} /></div>
          {/* the card */}
          <div style={{position: 'absolute', top: 700, width: 900, padding: '52px 60px', boxSizing: 'border-box', borderRadius: 44, background: 'rgba(23,29,41,.82)', border: '1.5px solid rgba(201,209,222,.2)', boxShadow: '0 30px 90px rgba(0,0,0,.6), 0 0 70px rgba(57,125,255,.12)', opacity: 1 - gridOn, transform: `scale(${1 - gridOn * 0.7}) translateY(${gridOn * 180}px)`, filter: gridOn > 0.02 ? `blur(${gridOn * 10}px)` : undefined}}>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: C.grey}}>TODAY</div>
            {HAB.map((h, i) => { const ck = p(t, T.e + 1.1 + i * 0.55, T.e + 1.45 + i * 0.55, Easing.bezier(0.34, 1.56, 0.64, 1)); return (
              <div key={h} style={{display: 'flex', alignItems: 'center', marginTop: 34}}>
                <div style={{width: 78, height: 78, borderRadius: 39, border: `3px solid ${ck > 0.5 ? C.b3 : C.dim}`, background: ck > 0.5 ? C.b3 : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: ck > 0.5 ? '0 0 30px rgba(57,125,255,.6)' : 'none'}}>
                  <svg width={36} height={36} viewBox="0 0 36 36" style={{transform: `scale(${ck})`}}><path d="M7,19 l8,8 l15,-17" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 58, color: ck > 0.5 ? '#fff' : C.line, marginLeft: 34}}>{h}</div>
              </div>); })}
          </div>
          {/* the year: 365 days, the card becomes one of them, and the grid fills in a wave */}
          <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', opacity: gridOn}}>
            {range(365).map((i) => { const c = i % 19, r = Math.floor(i / 19); const x = 540 + (c - 9) * 46, y = 770 + r * 46; const on = clamp(gridFill - i); return <rect key={i} x={x - 18} y={y - 18} width={36} height={36} rx={9} fill={on > 0 ? C.b3 : C.navy} fillOpacity={on > 0 ? 0.45 + 0.55 * on : 1} stroke={on > 0 ? C.glow : C.dim} strokeWidth={1.5} />; })}
            <text x={540} y={1720} fontFamily={SANS} fontWeight={700} fontSize={34} letterSpacing={10} fill={C.grey} textAnchor="middle" style={{fontVariantNumeric: 'tabular-nums'}}>{`DAY ${Math.max(1, Math.round(gridFill))} OF 365`}</text>
          </svg>
        </Layer>

        {/* ---------------- F · 1 % a day, compounding */}
        <Layer o={sF} blur={(1 - sF) * 18}>
          <div style={{position: 'absolute', top: 470, width: 940}}><Words t={t} at={T.f + 0.2} text="1% better every day" font={GARA} size={88} italic /></div>
          <div style={{position: 'absolute', top: 700, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: 240, color: '#fff', fontVariantNumeric: 'tabular-nums', textShadow: '0 0 50px rgba(57,125,255,.5)'}}>{val.toFixed(2)}<span style={{fontSize: 130, color: C.glow}}>×</span></div>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
            <line x1={120} y1={1500} x2={960} y2={1500} stroke={C.dim} strokeWidth={2} />
            <polyline points={range(120).filter((i) => i / 119 <= cu).map((i) => { const u = i / 119; return `${120 + u * 840},${1500 - (Math.pow(1.01, u * 365) - 1) / 36.78 * 420}`; }).join(' ')} fill="none" stroke={C.b3} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 12px rgba(57,125,255,.8))'}} />
            <text x={120} y={1550} fontFamily={SANS} fontWeight={700} fontSize={26} letterSpacing={6} fill={C.grey}>DAY 1</text>
            <text x={960} y={1550} fontFamily={SANS} fontWeight={700} fontSize={26} letterSpacing={6} fill={C.grey} textAnchor="end">DAY 365</text>
          </svg>
          <div style={{position: 'absolute', top: 1620, width: 940, opacity: p(t, T.g - 1.6, T.g - 1.0)}}><Words t={t} at={T.g - 1.6} text="by the end of the year." font={GARA} size={64} italic color={C.line} /></div>
        </Layer>

        {/* ---------------- G · "Build the habits. The rest follows." */}
        <Layer o={vis(t, T.g, T.h, 0.5, 0.6)} blur={p(t, T.h - 0.6, T.h) * 18} y={-140}>
          <div style={{width: 940}}><Words t={t} at={T.g + 0.2} text="Build the habits." font={SERIF} size={112} per={0.7} gap={0.2} /></div>
          <div style={{width: 940, marginTop: 8}}><Words t={t} at={T.g + 1.1} text="The rest follows." font={GARA} size={104} italic hi={['follows']} per={0.7} gap={0.2} /></div>
        </Layer>

        {/* the travelling light */}
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', pointerEvents: 'none', mixBlendMode: 'screen'}}>
          <circle cx={ox} cy={oy} r={orbR * 9} fill="url(#orb)" opacity={0.35 + 0.4 * flare} />
          <circle cx={ox} cy={oy} r={orbR} fill="url(#orb)" />
          <circle cx={ox} cy={oy} r={orbR * 0.35} fill="#fff" />
          {flare > 0.05 && <g opacity={flare * 0.7}><line x1={ox - 420 * flare} y1={oy} x2={ox + 420 * flare} y2={oy} stroke={C.glow} strokeWidth={2} /><line x1={ox} y1={oy - 160 * flare} x2={ox} y2={oy + 160 * flare} stroke={C.glow} strokeWidth={1.5} /></g>}
        </svg>

        {/* ---------------- H · logo resolve */}
        <Layer o={p(t, T.h + 0.3, T.h + 1.4)} blur={(1 - p(t, T.h + 0.3, T.h + 1.5)) * 20}>
          <Img src={staticFile('brandfilm/crown.svg')} style={{position: 'absolute', top: 640, width: 260, filter: 'drop-shadow(0 0 36px rgba(57,125,255,.55))'}} />
          <div style={{position: 'absolute', top: 1010, width: 1080, textAlign: 'center', fontFamily: SERIF, fontSize: 52, letterSpacing: 7, color: C.star, opacity: p(t, T.h + 0.9, T.h + 1.9)}}>MILLIONAIRE HABITS OS</div>
          <div style={{position: 'absolute', top: 1110, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, opacity: p(t, T.h + 1.5, T.h + 2.5)}}>
            <div style={{width: 60, height: 2, background: C.b3}} />
            <div style={{fontFamily: GARA, fontStyle: 'italic', fontSize: 46, color: C.line}}>Engineer your own greatness.</div>
            <div style={{width: 60, height: 2, background: C.b3}} />
          </div>
          <div style={{position: 'absolute', top: 1260, display: 'flex', alignItems: 'center', gap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.star, opacity: 0.8 * p(t, T.h + 2.0, T.h + 3.0)}}>Tk<Img src={staticFile('brandfilm/crown.svg')} style={{width: 40}} /></div>
        </Layer>

        {/* film grain + vignette */}
        <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', pointerEvents: 'none'}}>
          <rect width={1080} height={1920} fill="url(#vig)" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#000', opacity: 1 - p(t, 0, 0.35) + p(t, T.end - 0.6, T.end)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
