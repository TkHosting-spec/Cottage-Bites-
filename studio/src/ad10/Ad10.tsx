/**
 * AD 10 · THE INVISIBLE SKILL YOU'RE MISSING, voiced (Algenib) + score, ~35 s, 1080x1920 60 fps.
 * Sells the shift (from collecting advice to finishing), not the contents:
 * saved videos / posts / courses pile up in depth with a SAVED counter → they dim ("nothing has changed") → fall away
 * into blur ("you don't need more information") → one point of light remains ("the one skill") → it ticks off a row of
 * days, also on the dim ones ("even when you don't feel like it") → it flies into the guide → the counter is replaced by
 * one finished ring ("stop collecting, start finishing") → the old saved cards return lit along a rising curve
 * ("everything you know finally pays off") → crown + "Click See Details." (nothing after it).
 * One gliding camera on the LiveSky, depth by scale/blur, the glow leads the eye. Score: tools/soundtrack_ad10.py.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, Rise, inOut, kv, lerp, p, range, tiltCss, useReelFonts} from '../reel/kit';
import words from './words.json';

type Wd = [string, number, number];
const W = words as unknown as Wd[][];
export const VO_OFF = 0.4;
const wt = (l: number, i: number) => W[l][i][1] + VO_OFF - 0.06;
const we = (l: number) => W[l][W[l].length - 1][2] + VO_OFF;
const L = range(9).map((l) => wt(l, 0));
export const AD10_SECONDS = we(8) + 2.6;
const END = AD10_SECONDS;

const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const H: React.CSSProperties = {fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.035em', color: '#fff', lineHeight: 1.04};
const BLUE: React.CSSProperties = {color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.6)'};
const FLOOR = 1500;

type Part = [string, number, boolean?];
const Line: React.FC<{t: number; l: number; parts: Part[]; out: number; y: number; size?: number; sub?: boolean}> = ({t, l, parts, out, y, size = 88, sub}) => {
  const at = wt(l, parts[0][1]);
  const o = 1 - p(t, out, out + 0.45, inOut);
  if (t < at - 0.05 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', ...H, fontSize: size, ...(sub ? {fontWeight: 500, color: C.line, letterSpacing: '-0.02em'} : {}),
      opacity: o, filter: o < 1 ? `blur(${(1 - o) * 12}px)` : undefined, transform: `translateY(${-(1 - o) * 26}px)`}}>
      {parts.map(([w, i, acc], k) => <Rise key={k} t={t} at={wt(l, i)} dur={0.38} style={acc ? BLUE : undefined}>{w + (k < parts.length - 1 ? ' ' : '')}</Rise>)}
    </div>
  );
};

/* icons */
const PLAY = <svg width={24} height={24} viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#8DB5FF" /></svg>;
const DOC = <svg width={22} height={26} viewBox="0 0 22 26"><rect x={2} y={2} width={18} height={22} rx={3} fill="none" stroke="#8DB5FF" strokeWidth={2} /><path d="M6 9h10M6 13h10M6 17h6" stroke="#8DB5FF" strokeWidth={2} /></svg>;
const CAP = <svg width={26} height={22} viewBox="0 0 26 22"><path d="M13 2L1 8l12 6 12-6z" fill="#8DB5FF" /><path d="M6 11v5c4 4 10 4 14 0v-5" fill="none" stroke="#8DB5FF" strokeWidth={2} /></svg>;

/* a saved card: glass, icon, title, a bookmark that fills blue when it is saved */
const Card: React.FC<{x: number; y: number; w: number; ry: number; s: number; a: number; blur: number; icon: React.ReactNode; label: string; mark: number; lit?: number}> = ({x, y, w, ry, s, a, blur, icon, label, mark, lit = 0}) => {
  if (a <= 0.01) return null;
  const h = w * 0.26;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: a, transform: `${tiltCss(8, ry, 0)} scale(${s})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      borderRadius: 24, background: `linear-gradient(160deg, rgba(57,125,255,${0.14 + 0.2 * lit}), rgba(23,29,41,.86) 50%, rgba(11,14,20,.93))`, border: `1px solid rgba(141,181,255,${0.3 + 0.35 * lit})`,
      boxShadow: `0 40px 80px rgba(0,0,0,.6), 0 0 ${60 * lit}px rgba(57,125,255,${0.45 * lit}), inset 0 1px 0 rgba(255,255,255,.12)`}}>
      <div style={{position: 'absolute', left: 28, top: h / 2 - 30, width: 60, height: 60, borderRadius: 15, background: '#171D29', border: '1px solid rgba(141,181,255,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
      <div style={{position: 'absolute', left: 110, top: h / 2 - 30, fontFamily: SANS, fontWeight: 500, fontSize: 28, color: C.line, whiteSpace: 'nowrap'}}>{label}</div>
      <div style={{position: 'absolute', left: 110, top: h / 2 + 14, width: '50%', height: 9, borderRadius: 5, background: C.dim}} />
      <svg width={26} height={32} viewBox="0 0 26 32" style={{position: 'absolute', right: 30, top: h / 2 - 16}}>
        <path d="M3 2h20v28l-10-7.5L3 30z" fill={mark > 0.5 ? '#397DFF' : 'none'} stroke={mark > 0.5 ? '#397DFF' : '#4A5670'} strokeWidth={2} style={{filter: mark > 0.5 ? 'drop-shadow(0 0 8px #397DFF)' : undefined}} transform={`translate(13 16) scale(${1 + 0.25 * Math.sin(Math.PI * Math.min(1, mark))}) translate(-13 -16)`} />
      </svg>
    </div>
  );
};

/* the guide, drawn as an object of light (the printed cover shows a figure, so it is not used) */
const Guide: React.FC<{x: number; y: number; s: number; a: number; blur: number; glow: number; t: number}> = ({x, y, s, a, blur, glow, t}) => {
  if (a <= 0.01) return null;
  const breathe = 1 + 0.012 * Math.sin(t * 1.6);
  return (
    <div style={{position: 'absolute', left: x - 250, top: y - 320, width: 500, height: 640, opacity: a, transform: `${tiltCss(4, 14 - 3 * Math.sin(t * 0.5), 0)} scale(${s * breathe})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      borderRadius: '14px 22px 22px 14px', background: 'linear-gradient(150deg, #1E2740, #0D111B 60%, #090B10)', border: '1px solid rgba(141,181,255,.42)',
      boxShadow: `-18px 0 0 #0B0E14, -20px 0 0 rgba(141,181,255,.3), 0 80px 140px rgba(0,0,0,.8), 0 0 ${80 + 90 * glow}px rgba(57,125,255,${0.2 + 0.3 * glow}), inset 0 1px 0 rgba(255,255,255,.2)`}}>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 190, top: 86, width: 120, height: 120, objectFit: 'contain', filter: 'drop-shadow(0 0 20px rgba(57,125,255,.7))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', ...H, fontSize: 56, lineHeight: 1.04}}>The Invisible</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...H, ...BLUE, fontSize: 56, lineHeight: 1.04}}>Skill</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 372, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 24, color: C.line}}>You&apos;re Missing</div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 436, height: 1, background: 'linear-gradient(90deg, transparent, #C9D1DE, transparent)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 562, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 16, letterSpacing: '0.42em', color: '#6E7A93'}}>MILLIONAIRE HABITS OS</div>
    </div>
  );
};

/* the pile: [x, y, width, tilt, icon, label, depth 0 near .. 1 far] — appear on their spoken words */
const PILE: [number, number, number, number, React.ReactNode, string, number][] = [
  [380, 880, 620, 12, PLAY, '10 habits of millionaires', 0.35],
  [690, 1060, 600, -12, DOC, 'Saved: morning routine', 0.15],
  [420, 1250, 660, 10, CAP, 'Productivity masterclass', 0.0],
  [700, 720, 520, -10, PLAY, 'How to stop procrastinating', 0.7],
  [330, 1430, 580, 8, DOC, 'The ultimate goal planner', 0.25],
  [640, 560, 480, -8, CAP, 'Mindset course: Module 1', 0.9],
];
/* where each card returns on the curve (line 8) */
const CURVE = (k: number) => {
  // a cubic from bottom left to top right: flat for a long time, then compounding
  const x = lerp(120, 940, k);
  const y = 1460 - 700 * Math.pow(k, 3.2);
  return {x, y};
};
const NODES = 7;

export const Ad10: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const cam = (tt: number) => ({x: kv(tt, [[0, 0], [L[2], 40], [L[4], -30], [L[7], 20], [END, 0]]), y: kv(tt, [[0, 0], [L[2], 200], [L[3], 380], [L[5], 700], [L[7], 950], [END, 1250]]),
    z: kv(tt, [[0, 0], [L[1], 0.25], [L[2], 0.35], [L[3] + 0.5, 0.7], [L[5], 0.9], [L[7], 1.1], [END, 1.4]])});

  /* -- 1 · 2 · 3: the pile */
  const cardAt = [wt(0, 3), wt(0, 6), wt(0, 9), wt(0, 9) + 0.35, wt(0, 9) + 0.65, wt(0, 9) + 0.9];
  const dim = p(t, wt(1, 1), wt(1, 3) + 0.4, inOut);
  const fall = p(t, L[2] + 0.2, L[3] - 0.1, inOut);
  const savedN = Math.round(1284 * p(t, cardAt[0], L[1] - 0.1, (x) => x * x * (3 - 2 * x)));
  const cntA = p(t, cardAt[0] - 0.2, cardAt[0] + 0.5) * (1 - fall);

  /* the flat line under "nothing has changed" */
  const flat = p(t, wt(1, 1), wt(1, 3) + 0.3, inOut) * (1 - p(t, L[2] + 0.5, L[3], inOut));

  /* -- 4: one point of light */
  const ign = p(t, wt(3, 3) - 0.2, wt(3, 4) + 0.6);
  /* -- 5: the days */
  const dayAt = range(NODES).map((i) => L[4] + 0.1 + i * ((we(4) - L[4] + 0.3) / NODES));
  const rowA = p(t, L[4] - 0.5, L[4] + 0.2) * (1 - p(t, L[5] + 0.2, L[5] + 0.9, inOut));
  const hard = p(t, wt(4, 2), wt(4, 2) + 0.6) * (1 - p(t, we(4), we(4) + 0.6)); // the hard days: the sky dims a little
  const nx = (i: number) => 150 + i * 130;
  const NY = 1100;

  /* the light: centre → along the row → into the guide → out */
  let lx = 540, ly = 1060, ls = 0.25 + 0.75 * ign, la = ign;
  if (t > L[4] - 0.4) {
    const k = range(NODES).reduce((acc, i) => acc + p(t, dayAt[i] - 0.3, dayAt[i], inOut), 0); // 0..7
    const kk = Math.max(0, k - 1);
    const fx = lerp(540, nx(0), p(t, L[4] - 0.4, dayAt[0], inOut));
    lx = k < 1 ? fx : lerp(nx(Math.floor(kk)), nx(Math.min(NODES - 1, Math.floor(kk) + 1)), kk - Math.floor(kk));
    ly = (k < 1 ? lerp(1060, NY, p(t, L[4] - 0.4, dayAt[0], inOut)) : NY) - Math.sin(Math.PI * (kk - Math.floor(kk))) * 40;
    ls = 0.8;
  }
  const toGuide = p(t, L[5] - 0.1, L[5] + 0.9, inOut);
  if (toGuide > 0) { lx = lerp(lx, 700, toGuide); ly = lerp(ly, 770, toGuide) - Math.sin(Math.PI * toGuide) * 150; ls = lerp(0.8, 0.6, toGuide); }
  la *= 1 - p(t, L[6] - 0.3, L[6] + 0.2, inOut);

  /* -- 6: the guide */
  const gIn = p(t, L[5] + 0.2, L[5] + 1.3);
  const gOut = p(t, L[6] - 0.3, L[6] + 0.5, inOut);
  const gA = gIn * (1 - gOut);

  /* -- 7: SAVED → one finished ring */
  const c7 = p(t, L[6] - 0.1, L[6] + 0.6) * (1 - p(t, L[7] - 0.3, L[7] + 0.4, inOut));
  const strike = p(t, wt(6, 1), wt(6, 1) + 0.5, inOut);
  const ring = p(t, wt(6, 2) - 0.05, wt(6, 3) + 0.4, inOut);
  const tick = p(t, wt(6, 3) + 0.25, wt(6, 3) + 0.6, inOut);

  /* -- 8: the curve, the cards return lit along it */
  const c8 = p(t, L[7] - 0.2, L[7] + 0.4) * (1 - p(t, L[8] - 0.4, L[8] + 0.5, inOut));
  const draw = p(t, wt(7, 1), wt(7, 6) + 0.4, (x) => x * x * (3 - 2 * x));
  const back = [0.38, 0.72, 0.93].map((k, i) => ({k, at: lerp(wt(7, 1), wt(7, 6) + 0.4, k) - 0.1, i}));

  const glowA = 0.25 * (1 - dim) + 0.4 * ign * (1 - toGuide) - 0.15 * hard + 0.5 * gIn * (1 - gOut) + 0.35 * c7 + 0.45 * draw * c8;

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={t} cam={cam} glow={{x: 540, y: 1060, r: 680, a: Math.max(0, glowA)}} />

      {/* the floor appears with the guide, stays under the curve */}
      {(() => {
        const a = p(t, L[5], L[5] + 1) * (1 - p(t, L[8] - 0.3, L[8] + 0.5, inOut));
        return a > 0.01 && (
          <>
            <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR, height: 1, background: 'linear-gradient(90deg, rgba(141,181,255,0), rgba(141,181,255,.45) 50%, rgba(141,181,255,0))', opacity: a}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR, bottom: 0, background: 'linear-gradient(180deg, rgba(6,8,13,.5), rgba(5,6,10,.9))', opacity: a}} />
          </>
        );
      })()}

      {/* 1 · 2 · 3 the pile: far cards first so near ones overlap them */}
      {[...PILE.keys()].sort((a, b) => PILE[b][6] - PILE[a][6]).map((i) => {
        const [x, y, w, ry, icon, label, d] = PILE[i];
        const k = p(t, cardAt[i] - 0.15, cardAt[i] + 0.6);
        const s = lerp(0.7, 1, k) * lerp(1, 0.72, d);
        const yy = y + (1 - k) * 60 + fall * (300 + 200 * d) + 8 * Math.sin(t * 0.7 + i);
        const blur = d * 7 + (1 - k) * 16 + fall * 18;
        const a = k * lerp(1, 0.6, d) * (1 - 0.65 * dim) * (1 - fall);
        return <Card key={i} x={x + 10 * Math.sin(t * 0.4 + i * 2)} y={yy} w={w} ry={ry} s={s} a={a} blur={blur} icon={icon} label={label} mark={p(t, cardAt[i] + 0.25, cardAt[i] + 0.55)} />;
      })}
      {cntA > 0.01 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1660, textAlign: 'center', opacity: cntA * (1 - 0.5 * dim), fontFamily: SANS}}>
          <span style={{fontWeight: 300, fontSize: 72, color: C.card, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums'}}>{savedN.toLocaleString('en-GB')}</span>
          <span style={{fontWeight: 500, fontSize: 22, letterSpacing: '0.34em', color: '#6E7A93', marginLeft: 18, verticalAlign: 16}}>SAVED</span>
        </div>
      )}
      {flat > 0.01 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: flat}}>
          <line x1={140} y1={1580} x2={140 + 800 * flat} y2={1580} stroke="#4A5670" strokeWidth={3} strokeLinecap="round" />
          <circle cx={140 + 800 * flat} cy={1580} r={6} fill="#4A5670" />
        </svg>
      )}

      {/* 5 the days */}
      {rowA > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: rowA, filter: rowA < 1 ? `blur(${(1 - rowA) * 10}px)` : undefined}}>
          <div style={{position: 'absolute', left: nx(0), top: NY - 2, width: nx(NODES - 1) - nx(0), height: 4, borderRadius: 2, background: C.dim}} />
          <div style={{position: 'absolute', left: nx(0), top: NY - 3, height: 6, borderRadius: 3, width: Math.max(0, lx - nx(0)) * (t > dayAt[0] - 0.3 ? 1 : 0), background: 'linear-gradient(90deg, #397DFF, #CFE0FF)', boxShadow: '0 0 24px #397DFF'}} />
          {range(NODES).map((i) => {
            const k = p(t, dayAt[i], dayAt[i] + 0.3);
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: nx(i) - 28, top: NY - 28, width: 56, height: 56, borderRadius: '50%', transform: `scale(${1 + 0.18 * Math.sin(Math.PI * k)})`,
                  background: k > 0.02 ? `radial-gradient(circle at 35% 30%, #DCE8FF, #397DFF 60%, #1F4FB8)` : '#0B0E14', border: k > 0.02 ? 'none' : `2px solid ${C.dim}`,
                  boxShadow: k > 0.02 ? `0 0 ${46 * k}px rgba(57,125,255,${0.8 * k})` : undefined, opacity: k > 0.02 ? 0.4 + 0.6 * k : 1}}>
                  {k > 0.02 && <svg width={56} height={56} viewBox="0 0 56 56"><path d="M17 29l7 7 14-16" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - k)} /></svg>}
                </div>
                <div style={{position: 'absolute', left: nx(i) - 40, top: NY + 46, width: 80, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 19, letterSpacing: '0.2em', color: '#6E7A93'}}>{`DAY ${i + 1}`}</div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* 6 the guide */}
      {gA > 0.01 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: gA}}>
          {[0, 1].map((r) => {
            const d = p(t, L[5] + 0.5 + r * 0.25, L[5] + 1.8 + r * 0.25, inOut);
            const rx = 480 - r * 80, ry = 130 - r * 34, len = Math.PI * (rx + ry) * 1.5;
            return <ellipse key={r} cx={540} cy={1080} rx={rx} ry={ry} transform={`rotate(${r ? -6 : 8} 540 1080)`} fill="none" stroke="#8DB5FF" strokeOpacity={r ? 0.14 : 0.24} strokeDasharray={len} strokeDashoffset={len * (1 - d)} />;
          })}
        </svg>
      )}
      <Guide x={540} y={1080} s={lerp(0.7, 1, gIn) * (1 - 0.2 * gOut)} a={gA} blur={(1 - gIn) * 24 + gOut * 14} glow={gIn} t={t} />

      {/* 7 SAVED struck through → one finished ring */}
      {c7 > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: c7}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: SANS, opacity: 1 - 0.75 * strike, filter: strike > 0 ? `blur(${strike * 4}px)` : undefined}}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              <span style={{fontWeight: 300, fontSize: 96, color: C.card}}>1,284</span>
              <span style={{fontWeight: 500, fontSize: 26, letterSpacing: '0.34em', color: '#6E7A93', marginLeft: 18, verticalAlign: 24}}>SAVED</span>
              <span style={{position: 'absolute', left: -10, top: '52%', height: 4, width: `${(100 + 6) * strike}%`, background: C.glow, borderRadius: 2, boxShadow: '0 0 16px #397DFF'}} />
            </span>
          </div>
          <svg width={1080} height={700} style={{position: 'absolute', left: 0, top: 960}}>
            <defs><filter id="rg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
            <circle cx={540} cy={290} r={150} fill="none" stroke={C.dim} strokeWidth={8} />
            <circle cx={540} cy={290} r={150} fill="none" stroke="#8DB5FF" strokeWidth={8} strokeLinecap="round" strokeDasharray={942} strokeDashoffset={942 * (1 - ring)} transform="rotate(-90 540 290)" filter="url(#rg)" />
            <path d="M478 292l42 42 84-92" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={200} strokeDashoffset={200 * (1 - tick)} filter="url(#rg)" />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1490, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 26, letterSpacing: '0.34em', color: C.glow, opacity: tick}}>FINISHED</div>
        </div>
      )}

      {/* 8 the curve: flat for a long time, then it compounds; the old cards come back lit along it */}
      {c8 > 0.01 && (() => {
        const n = 60, pts = range(n + 1).map((i) => CURVE((i / n) * draw));
        const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ');
        const tip = pts[pts.length - 1];
        return (
          <div style={{position: 'absolute', inset: 0, opacity: c8}}>
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              <defs>
                <linearGradient id="cg" x1="0" x2="1"><stop offset={0} stopColor="#397DFF" stopOpacity={0.35} /><stop offset={1} stopColor="#DCE8FF" /></linearGradient>
                <linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#397DFF" stopOpacity={0.26} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></linearGradient>
                <filter id="cgl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              <path d={`${d} L${tip.x} ${FLOOR} L120 ${FLOOR} Z`} fill="url(#cf)" />
              <path d={d} fill="none" stroke="url(#cg)" strokeWidth={6} strokeLinecap="round" filter="url(#cgl)" />
            </svg>
            <LightSprite x={tip.x} y={tip.y} s={0.55} a={draw > 0.02 ? 1 : 0} id="tip" />
            {back.map(({k, at, i}) => {
              const q = CURVE(k), kk = p(t, at, at + 0.7);
              const src = [PILE[0], PILE[2], PILE[4]][i];
              return <Card key={i} x={q.x - (i === 2 ? 220 : 40)} y={q.y - 120} w={430} ry={i % 2 ? -10 : 10} s={lerp(0.8, 1, kk)} a={kk} blur={(1 - kk) * 14} icon={src[4]} label={['Habits', 'Productivity', 'Goals'][i]} mark={1} lit={kk} />;
            })}
          </div>
        );
      })()}

      {/* the light */}
      <LightSprite x={lx} y={ly} s={ls} a={la} id="ad10" />

      {/* headlines, written word by word as they are said */}
      <Line t={t} l={0} parts={[["You've", 0], ['watched', 1], ['the', 2], ['videos.', 3]]} out={L[1] - 0.35} y={300} size={80} />
      <Line t={t} l={0} parts={[['Saved', 4], ['the', 5], ['posts.', 6]]} out={L[1] - 0.35} y={392} size={80} />
      <Line t={t} l={0} parts={[['Bought', 7, true], ['the', 8, true], ['course.', 9, true]]} out={L[1] - 0.35} y={484} size={80} />
      <Line t={t} l={1} parts={[['And', 0], ['nothing', 1, true], ['has', 2, true], ['changed.', 3, true]]} out={L[2] - 0.35} y={400} size={92} />
      <Line t={t} l={2} parts={[['You', 0], ["don't", 1], ['need', 2], ['more', 3, true], ['information.', 4, true]]} out={L[3] - 0.35} y={400} size={86} />
      <Line t={t} l={3} parts={[['You', 0], ['need', 1], ['the', 2], ['one', 3, true], ['skill', 4, true], ['that', 5], ['makes', 6], ['it', 7], ['all', 8], ['work.', 9]]} out={L[4] - 0.35} y={360} size={84} />
      <Line t={t} l={4} parts={[['Doing', 0], ['it.', 1]]} out={L[5] - 0.35} y={380} size={110} />
      <Line t={t} l={4} parts={[['Even', 2], ['when', 3], ['you', 4], ["don't", 5, true], ['feel', 6, true], ['like', 7, true], ['it.', 8, true]]} out={L[5] - 0.35} y={520} size={64} sub />
      <Line t={t} l={5} parts={[['This', 0], ['is', 1], ['The', 2, true], ['Invisible', 3, true], ['Skill', 4, true], ["You're", 5, true], ['Missing.', 6, true]]} out={L[6] - 0.35} y={300} size={80} />
      <Line t={t} l={6} parts={[['Stop', 0], ['collecting.', 1]]} out={L[7] - 0.35} y={380} size={96} />
      <Line t={t} l={6} parts={[['Start', 2, true], ['finishing.', 3, true]]} out={L[7] - 0.35} y={490} size={96} />
      <Line t={t} l={7} parts={[['And', 0], ['watch', 1], ['everything', 2], ['you', 3], ['know', 4], ['finally', 5, true], ['pay', 6, true], ['off.', 7, true]]} out={L[8] - 0.4} y={300} size={84} />

      {/* CTA: the only thing after it is the hold */}
      {t >= L[8] - 0.4 && (() => {
        const k = p(t, L[8] - 0.3, L[8] + 0.6);
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 140}}>
            <svg width={1080} height={400} style={{position: 'absolute', top: 640, opacity: k * 0.9}}>
              <ellipse cx={540} cy={200} rx={330 * (0.85 + 0.15 * k)} ry={80} fill="none" stroke="#8DB5FF" strokeOpacity={0.2} />
              <ellipse cx={540} cy={200} rx={430 * (0.85 + 0.15 * k)} ry={110} fill="none" stroke="#8DB5FF" strokeOpacity={0.1} />
            </svg>
            <Img src={staticFile('quiet2/crown.png')} style={{width: 260, height: 260, objectFit: 'contain', opacity: k, transform: `scale(${0.9 + 0.1 * k})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.6))'}} />
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 24, letterSpacing: '0.42em', color: '#8A96AD', marginTop: 18, opacity: k}}>MILLIONAIRE HABITS OS</div>
            <div style={{...H, fontSize: 116, marginTop: 70, textAlign: 'center'}}>
              <Rise t={t} at={wt(8, 0)} dur={0.38}>{'Click '}</Rise>
              <Rise t={t} at={wt(8, 1)} dur={0.38} style={BLUE}>{'See '}</Rise><Rise t={t} at={wt(8, 2)} dur={0.38} style={BLUE}>{'Details.'}</Rise>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* the hard days dim the frame a touch; a gentle fade at the very end */}
      <AbsoluteFill style={{background: '#020306', opacity: 0.3 * hard + 0.25 * dim * (1 - fall), pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: p(t, END - 0.5, END, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad10;
