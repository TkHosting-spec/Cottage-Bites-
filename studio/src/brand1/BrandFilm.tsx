/**
 * BRAND FILM 01 · "You built it." (client, 16 Dec 2026: "recreate this vid … but unique in my way, like brand").
 * The reference was a fintech launch film (fast kinetic type swapping word by word, dark glass app cards popping in, a menu
 * tap, a flash to a colour panel, a logo end card). This is our own version of that energy for Millionaire Habits OS:
 * - the story is ours: nobody sees the 5am or claps for day 41; you built it, kept it, earned it; the habits stack up as
 *   notifications, the hours you got back roll up, then "Systemise it." and a tour of the OS (menu → library → start);
 * - our brand: house palette (Electric Blue instead of the reference's orange), Inter Tight upright, the banner sky alive
 *   behind everything (LiveSky), the brand star as the light that taps the UI (no hands, no people, no faces), and the
 *   shutdown outro (crown + MILLIONAIRE HABITS OS);
 * - no money, trading or income claims; music + UI sound only (tools/soundtrack_brand1.py), 120 BPM, cuts on the beat.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, SHUT, ShutdownOutro, Slot, back, easeIn, expo, inOut, kv, lerp, measure, p, range, shutOff, shutWarp, useReelFonts} from '../reel/kit';

const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
export const BEAT = 0.5;
/* scene boundaries (s); keep in sync with tools/soundtrack_brand1.py */
export const T = {a: 0, b: 3, c: 6, d: 9, e: 12.5, f: 15.5, g1: 17.5, g2: 19.5, h: 22.5, h2: 24.5, i: 26.5, out: 29.0};
export const BRAND1_SECONDS = T.out + SHUT.end;

const W = '#F2F5FA';
const glass: React.CSSProperties = {
  background: 'linear-gradient(180deg, rgba(30,38,54,0.86), rgba(17,22,32,0.9))', border: '1.5px solid rgba(201,209,222,0.13)', borderRadius: 34,
  boxShadow: '0 40px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.07)', color: W, fontFamily: SANS,
};

/* ---------------------------------------------------------------- the camera: every scene enters from a soft focus,
   drifts forward, and the camera pushes through it into the next (focus pull), so it reads as one continuous move */
const Scene: React.FC<{t: number; a: number; b: number; children: React.ReactNode; z0?: number; z1?: number; ox?: number; oy?: number}> = ({t, a, b, children, z0 = 0.86, z1 = 1.32, ox = 540, oy = 960}) => {
  if (t < a - 0.35 || t > b + 0.35) return null;
  const e = p(t, a - 0.3, a + 0.38, expo), x = p(t, b - 0.22, b + 0.3, easeIn);
  const drift = 1 + 0.045 * Math.max(0, (t - a) / (b - a));
  const s = lerp(z0, 1, e) * drift * lerp(1, z1, x);
  const blur = (1 - e) * 14 + x * 18;
  return (
    <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${ox}px ${oy}px`, opacity: e * (1 - x), filter: blur > 0.3 ? `blur(${blur}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

/* a word (or short line) that rises out of soft focus and leaves upwards */
const Word: React.FC<{t: number; at: number; out?: number; children: React.ReactNode; size?: number; y?: number; weight?: number; color?: string; ls?: number}> = ({t, at, out, children, size = 150, y = 960, weight = 600, color = W, ls = -3}) => {
  const k = p(t, at - 0.03, at + 0.32), o = out === undefined ? 0 : p(t, out - 0.05, out + 0.2, easeIn);
  if (k <= 0 || o >= 1) return null;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y - size * 0.62, textAlign: 'center', fontFamily: SANS, fontWeight: weight, fontSize: size, letterSpacing: ls, color, whiteSpace: 'nowrap',
      opacity: k * (1 - o), transform: `translateY(${(1 - k) * 46 - o * 60}px) scale(${0.94 + 0.06 * k})`, filter: k < 0.98 || o > 0.02 ? `blur(${(1 - k) * 12 + o * 14}px)` : undefined}}>
      {children}
    </div>
  );
};
const Blue: React.FC<{children: React.ReactNode; glow?: number}> = ({children, glow = 1}) => <span style={{color: C.glow, textShadow: `0 0 ${36 * glow}px rgba(57,125,255,0.75)`}}>{children}</span>;

/* small line icons (no people) */
const Ico: React.FC<{k: string; c?: string; s?: number}> = ({k, c = W, s = 44}) => {
  const P = {fill: 'none', stroke: c, strokeWidth: 2.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" style={{flex: 'none'}}>
      {k === 'home' && <path {...P} d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5" />}
      {k === 'habits' && <><circle {...P} cx={12} cy={12} r={8.5} /><path {...P} d="m8.2 12.3 2.6 2.6 5-5.4" /></>}
      {k === 'money' && <><rect {...P} x={3} y={6.5} width={18} height={11} rx={2.5} /><circle {...P} cx={12} cy={12} r={2.6} /></>}
      {k === 'focus' && <><circle {...P} cx={12} cy={12} r={8.5} /><circle {...P} cx={12} cy={12} r={4.2} /><circle cx={12} cy={12} r={1.3} fill={c} /></>}
      {k === 'mind' && <path {...P} d="M12 3.5 14.2 9.8 20.5 12 14.2 14.2 12 20.5 9.8 14.2 3.5 12 9.8 9.8Z" />}
      {k === 'alarm' && <><circle {...P} cx={12} cy={13} r={7.5} /><path {...P} d="M12 9.5V13l2.5 1.6M4.5 5.5l3-2.2M19.5 5.5l-3-2.2" /></>}
    </svg>
  );
};
const Check: React.FC<{s?: number; on?: number}> = ({s = 64, on = 1}) => (
  <div style={{width: s, height: s, borderRadius: s / 2, flex: 'none', background: `radial-gradient(circle at 35% 30%, #5B95FF, ${C.b3} 60%, #2457C8)`, boxShadow: `0 0 ${26 * on}px rgba(57,125,255,${0.7 * on})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <svg width={s * 0.5} height={s * 0.5} viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - on)} /></svg>
  </div>
);

/* ---------------------------------------------------------------- A · nobody sees the 5am */
const SceneA: React.FC<{t: number}> = ({t}) => {
  const on = p(t, 2.15, 2.45, inOut);
  const card = p(t, 1.75, 2.15, back);
  return (
    <Scene t={t} a={T.a} b={T.b} z0={1}>
      <Word t={t} at={0.2} out={0.72}>Nobody</Word>
      <Word t={t} at={0.75} out={1.25}>sees</Word>
      <Word t={t} at={1.28} y={830}>the <Blue>5am.</Blue></Word>
      <div style={{...glass, position: 'absolute', left: 190, top: 1000, width: 700, height: 220, display: 'flex', alignItems: 'center', padding: '0 44px', gap: 30,
        opacity: Math.min(1, card * 1.4), transform: `translateY(${(1 - card) * 120}px) scale(${0.9 + 0.1 * card})`}}>
        <Ico k="alarm" s={58} c={on > 0.5 ? C.glow : W} />
        <div style={{flex: 1}}>
          <div style={{fontWeight: 300, fontSize: 104, letterSpacing: -2, lineHeight: 1}}>05:00</div>
          <div style={{fontWeight: 500, fontSize: 24, letterSpacing: 5, color: '#8A96AD', marginTop: 10}}>ALARM · EVERY DAY</div>
        </div>
        <div style={{width: 118, height: 66, borderRadius: 33, background: on > 0 ? `rgba(57,125,255,${0.25 + 0.75 * on})` : C.dim, position: 'relative', boxShadow: `0 0 ${30 * on}px rgba(57,125,255,${0.6 * on})`}}>
          <div style={{position: 'absolute', top: 7, left: 7 + 52 * on, width: 52, height: 52, borderRadius: 26, background: W}} />
        </div>
      </div>
    </Scene>
  );
};

/* ---------------------------------------------------------------- B · nobody claps for day 41 */
const SceneB: React.FC<{t: number}> = ({t}) => {
  const n = 1 + 40 * p(t, 3.8, 4.95, inOut);
  const grid = p(t, 3.55, 3.95);
  return (
    <Scene t={t} a={T.b} b={T.c}>
      <Word t={t} at={3.12} y={640} size={118}>Nobody claps</Word>
      <Word t={t} at={3.62} y={790} size={118}>for day <Blue><Slot v={n} max={41} /></Blue>.</Word>
      <div style={{position: 'absolute', left: 230, top: 930, width: 620, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 22, opacity: grid, transform: `translateY(${(1 - grid) * 60}px)`}}>
        {range(42).map((i) => {
          const lit = clamp01(n - i);
          return <div key={i} style={{width: 66, height: 66, borderRadius: 18, background: lit > 0 ? `rgba(57,125,255,${0.25 + 0.75 * lit})` : 'rgba(42,52,72,0.55)', border: '1.5px solid rgba(201,209,222,0.08)',
            boxShadow: lit > 0.5 ? `0 0 ${i === Math.floor(n) - 1 ? 36 : 12}px rgba(57,125,255,0.55)` : undefined, transform: `scale(${0.85 + 0.15 * lit})`}} />;
        })}
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1500, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 26, letterSpacing: 8, color: '#8A96AD', opacity: grid}}>STREAK</div>
    </Scene>
  );
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ---------------------------------------------------------------- C · you built it → kept it → earned it */
const SceneC: React.FC<{t: number}> = ({t}) => {
  const words = ['built', 'kept', 'earned'], at = [6.1, 7.0, 8.0];
  const font = '600 150px InterTightR';
  const ws = words.map((w) => measure(w, font));
  // width of the middle slot glides between the words
  let wv = ws[0];
  for (let i = 1; i < 3; i++) wv = lerp(wv, ws[i], p(t, at[i] - 0.12, at[i] + 0.3, inOut));
  const sp = measure(' ', font), wy = measure('You', font), wi = measure('it', font);
  const total = wy + sp + wv + sp + wi, x0 = 540 - total / 2;
  const k0 = p(t, 6.05, 6.4);
  const blueIt = p(t, 8.0, 8.3);
  const base: React.CSSProperties = {position: 'absolute', top: 960 - 93, fontFamily: SANS, fontWeight: 600, fontSize: 150, letterSpacing: 0, color: W, whiteSpace: 'nowrap', lineHeight: '150px'};
  return (
    <Scene t={t} a={T.c} b={T.d} z1={1.12}>
      <div style={{...base, left: x0, opacity: k0, filter: k0 < 0.98 ? `blur(${(1 - k0) * 12}px)` : undefined}}>You</div>
      <div style={{position: 'absolute', left: x0 + wy + sp, top: 960 - 110, width: wv + 10, height: 190, overflow: 'hidden'}}>
        {words.map((w, i) => {
          const inK = i === 0 ? k0 : p(t, at[i] - 0.1, at[i] + 0.28, expo), outK = i < 2 ? p(t, at[i + 1] - 0.1, at[i + 1] + 0.2, easeIn) : 0;
          if (inK <= 0 || outK >= 1) return null;
          return <div key={i} style={{...base, top: 17, left: 0, color: i === 2 ? C.glow : W, textShadow: i === 2 ? '0 0 36px rgba(57,125,255,0.7)' : undefined,
            transform: `translateY(${(1 - inK) * 150 - outK * 150}px)`, filter: inK < 0.98 || outK > 0.02 ? `blur(${(1 - inK) * 10 + outK * 10}px)` : undefined}}>{w}</div>;
        })}
      </div>
      <div style={{...base, left: x0 + wy + sp + wv + sp, opacity: k0, color: blueIt > 0 ? undefined : W}}>
        <span style={{color: `rgb(${lerp(242, 141, blueIt)},${lerp(245, 181, blueIt)},${lerp(250, 255, blueIt)})`}}>it</span>
      </div>
    </Scene>
  );
};

/* ---------------------------------------------------------------- D · the habits come in as notifications */
const NOTES = [
  {t: 9.25, title: 'Habit done', sub: 'Read 10 pages'},
  {t: 10.25, title: 'Habit done', sub: 'Budget checked'},
  {t: 10.75, title: 'Habit done', sub: 'Phone down by 10 pm'},
  {t: 11.25, title: 'Habit done', sub: 'Walked 8,000 steps'},
];
const Note: React.FC<{title: string; sub: string; w?: number; on: number}> = ({title, sub, w = 760, on}) => (
  <div style={{...glass, width: w, height: 150, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', boxSizing: 'border-box'}}>
    <Check s={74} on={on} />
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{fontWeight: 600, fontSize: 34, letterSpacing: -0.3}}>{title}</div>
      <div style={{fontWeight: 400, fontSize: 28, color: '#A9B4C8', marginTop: 4, whiteSpace: 'nowrap'}}>{sub}</div>
    </div>
    <div style={{fontWeight: 500, fontSize: 22, color: '#6C7890', alignSelf: 'flex-start', marginTop: 34}}>now</div>
  </div>
);
const SceneD: React.FC<{t: number}> = ({t}) => {
  const split = p(t, 9.85, 10.3, inOut); // the words step aside, the stack takes the stage
  const font = '600 132px InterTightR';
  const wy = measure('You', font), wi = measure('it.', font);
  const gap = 34, total = wy + gap + 560 + gap + wi, x0 = 540 - total / 2;
  const word = (s: string, x: number, dir: number) => (
    <div style={{position: 'absolute', left: x, top: 960 - 82, fontFamily: SANS, fontWeight: 600, fontSize: 132, color: W, lineHeight: '132px', whiteSpace: 'nowrap',
      opacity: p(t, 9.05, 9.35) * (1 - split), transform: `translateX(${dir * split * 160}px)`, filter: split > 0.02 ? `blur(${split * 12}px)` : undefined}}>{s}</div>
  );
  // stack: the newest sits on top, the older ones are pushed down and dim
  const shown = NOTES.filter((n) => t >= n.t - 0.05);
  return (
    <Scene t={t} a={T.d} b={T.e}>
      {word('You', x0, -1)}
      {word('it.', x0 + wy + gap + 560 + gap, 1)}
      {shown.map((n, i) => {
        const e = p(t, n.t - 0.05, n.t + 0.35, back);
        const depth = NOTES.filter((m) => t >= m.t + 0.05).length - 1 - i; // 0 = newest
        const d = Math.max(0, depth);
        const y0 = lerp(960 - 75, 700, split);
        const y = y0 + d * 178;
        const sc = (i === 0 ? lerp(560 / 760, 1, split) : 1) * (1 - d * 0.035);
        const cx = i === 0 ? lerp(x0 + wy + gap + 280, 540, split) : 540;
        return (
          <div key={i} style={{position: 'absolute', left: cx - 380, top: y, width: 760, opacity: Math.min(1, e * 1.5) * (1 - d * 0.16),
            transform: `translateY(${(1 - e) * -70}px) scale(${sc * (0.9 + 0.1 * e)})`, transformOrigin: '380px 75px', filter: d > 0 ? `blur(${d * 0.8}px)` : undefined}}>
            <Note title={n.title} sub={n.sub} on={p(t, n.t + 0.15, n.t + 0.5, inOut)} />
          </div>
        );
      })}
    </Scene>
  );
};

/* ---------------------------------------------------------------- E · the hours you got back */
const SceneE: React.FC<{t: number}> = ({t}) => {
  const v = 38.5 * p(t, 12.8, 14.3, inOut);
  const draw = p(t, 12.9, 14.5, inOut);
  const pts = range(25).map((i) => {
    const x = 160 + i * 31.7;
    const y = 1400 - i * 6 - Math.sin(i * 0.9) * 18 - (i > 16 ? (i - 16) * 7 : 0);
    return [x, y];
  });
  const nVis = Math.max(2, Math.floor(1 + draw * (pts.length - 1)));
  const vis = pts.slice(0, nVis);
  const d = vis.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
  const last = vis[vis.length - 1];
  return (
    <Scene t={t} a={T.e} b={T.f}>
      <Word t={t} at={12.6} y={720} size={46} weight={500} ls={0}>Hours back this month</Word>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 790, textAlign: 'center', fontFamily: SANS, fontWeight: 300, fontSize: 230, letterSpacing: -6, color: W, opacity: p(t, 12.7, 13.0),
        textShadow: '0 0 60px rgba(57,125,255,0.35)'}}>
        <Slot v={v} max={38.5} dec={1} /><span style={{fontSize: 120, color: C.glow, marginLeft: 12}}>h</span>
      </div>
      <Word t={t} at={13.0} y={1095} size={44} weight={400} color="#6C7890" ls={0}>Reclaimed, one habit at a time</Word>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><linearGradient id="bfa" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor={C.b3} stopOpacity={0.35} /><stop offset={1} stopColor={C.b3} stopOpacity={0} /></linearGradient></defs>
        {draw > 0 && <path d={`${d} L${last[0]},1470 L160,1470 Z`} fill="url(#bfa)" />}
        {draw > 0 && <path d={d} fill="none" stroke={C.glow} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 10px rgba(57,125,255,0.9))'}} />}
        {draw > 0 && <circle cx={last[0]} cy={last[1]} r={11} fill={W} style={{filter: 'drop-shadow(0 0 14px rgba(141,181,255,1))'}} />}
      </svg>
    </Scene>
  );
};

/* ---------------------------------------------------------------- F · systemise it */
const SceneF: React.FC<{t: number}> = ({t}) => {
  const bar = p(t, 15.6, 15.95, back);
  const text = 'Systemise it.';
  const font = '600 124px InterTightR';
  const tw = measure(text, font), x0 = 540 - tw / 2 + 20;
  const nChars = Math.floor(clamp01((t - 15.9) / 0.55) * text.length);
  const blink = t > 16.5 ? (Math.floor((t - 16.5) * 3) % 2 === 0 ? 1 : 0.25) : 1;
  return (
    <Scene t={t} a={T.f} b={T.g1}>
      <div style={{position: 'absolute', left: x0 - 40, top: 960 - 80 * bar, width: 16, height: 160 * bar, borderRadius: 8, background: C.b3, boxShadow: '0 0 40px rgba(57,125,255,0.9)', opacity: blink}} />
      <div style={{position: 'absolute', left: x0, top: 960 - 88, fontFamily: SANS, fontWeight: 600, fontSize: 124, letterSpacing: 0, color: W, whiteSpace: 'pre', lineHeight: '176px'}}>
        {Array.from(text).map((ch, i) => <span key={i} style={{opacity: i < nChars ? 1 : 0, color: i >= 10 ? C.glow : W}}>{ch}</span>)}
      </div>
    </Scene>
  );
};

/* ---------------------------------------------------------------- G1 · the OS menu; the brand star taps "Habits" */
const MENU = [{k: 'home', l: 'Home'}, {k: 'habits', l: 'Habits'}, {k: 'money', l: 'Money'}, {k: 'focus', l: 'Focus'}, {k: 'mind', l: 'Mindset'}];
const MENU_Y = (i: number) => 760 + i * 120;
const TAP1 = 18.55;
const SceneG1: React.FC<{t: number}> = ({t}) => {
  const sel = p(t, TAP1, TAP1 + 0.3, inOut);
  const card = p(t, T.g1 - 0.1, T.g1 + 0.4, expo);
  return (
    <Scene t={t} a={T.g1} b={T.g2} z1={1.7} oy={MENU_Y(1)} ox={460}>
      <div style={{...glass, position: 'absolute', left: 210, top: 560, width: 660, height: 820, opacity: card, transform: `translateY(${(1 - card) * 80}px)`}}>
        <div style={{position: 'absolute', left: 40, top: 34, display: 'flex', alignItems: 'center', gap: 16}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: 76, height: 76}} />
          <div style={{fontWeight: 600, fontSize: 24, letterSpacing: 6, color: '#A9B4C8'}}>HABITS OS</div>
        </div>
        <div style={{position: 'absolute', left: 30, right: 30, top: 150, height: 1, background: 'rgba(201,209,222,0.1)'}} />
      </div>
      {/* the selection pill glides from Home to Habits and turns blue */}
      <div style={{position: 'absolute', left: 240, top: lerp(MENU_Y(0), MENU_Y(1), sel) - 48, width: 600, height: 96, borderRadius: 26, opacity: card,
        background: sel > 0 ? `rgba(57,125,255,${0.12 + 0.88 * sel})` : 'rgba(42,52,72,0.6)', boxShadow: `0 0 ${50 * sel}px rgba(57,125,255,${0.55 * sel})`, transform: `scale(${1 + 0.05 * sel * (1 - p(t, TAP1 + 0.3, TAP1 + 0.7))})`}} />
      {MENU.map((m, i) => {
        const e = p(t, T.g1 + 0.08 * i, T.g1 + 0.08 * i + 0.4);
        const big = i === 1 ? sel : 0;
        return (
          <div key={i} style={{position: 'absolute', left: 280, top: MENU_Y(i) - 30, display: 'flex', alignItems: 'center', gap: 30, fontFamily: SANS, fontWeight: i === 1 ? 600 : 500, fontSize: 46 + 6 * big, color: W,
            opacity: e * (i === 1 || sel < 0.5 ? 1 : 0.55 + 0.45 * (1 - sel)), transform: `translateX(${(1 - e) * 40}px)`}}>
            <Ico k={m.k} s={50} />{m.l}
          </div>
        );
      })}
    </Scene>
  );
};

/* ---------------------------------------------------------------- G2 · the library; the star taps Focus, then a guide, then Start */
const TABS = ['All', 'Morning', 'Focus', 'Money'];
const TAB_X = [190, 350, 560, 760];
const ROWS = [{t: 'The Focus OS', s: 'Deep work without willpower'}, {t: 'Morning Mastery', s: 'Own the first hour'}, {t: 'Daily Habits', s: 'Small wins, every day'}];
const TAP2 = 20.15, TAP3 = 20.85, TAP4 = 21.85;
const ROW_Y = (i: number) => 830 + i * 170;
const SceneG2: React.FC<{t: number}> = ({t}) => {
  const card = p(t, T.g2 - 0.15, T.g2 + 0.35, expo);
  const tab = p(t, TAP2, TAP2 + 0.35, inOut);
  const ux = lerp(TAB_X[0], TAB_X[2], tab), uw = lerp(measure('All', '500 36px InterTightR'), measure('Focus', '500 36px InterTightR'), tab);
  const pick = p(t, TAP3, TAP3 + 0.3, inOut);
  const sheet = p(t, TAP3 + 0.3, TAP3 + 0.75, expo);
  const press = p(t, TAP4, TAP4 + 0.12) * (1 - p(t, TAP4 + 0.12, TAP4 + 0.5));
  const go = p(t, TAP4, TAP4 + 0.4, inOut);
  const slider = p(t, TAP3 + 0.6, TAP4 - 0.1, inOut);
  return (
    <Scene t={t} a={T.g2} b={T.h} z0={0.9}>
      <div style={{...glass, position: 'absolute', left: 120, top: 560, width: 840, height: 800, opacity: card, transform: `translateY(${(1 - card) * 80}px)`, overflow: 'hidden'}}>
        {TABS.map((l, i) => <div key={i} style={{position: 'absolute', left: TAB_X[i] - 120, top: 54, fontWeight: 500, fontSize: 36, color: i === Math.round(tab * 2) ? W : '#7C879C'}}>{l}</div>)}
        <div style={{position: 'absolute', left: ux - 120, top: 112, width: uw, height: 4, borderRadius: 2, background: C.b3, boxShadow: '0 0 14px rgba(57,125,255,0.9)'}} />
        <div style={{position: 'absolute', left: 30, right: 30, top: 130, height: 1, background: 'rgba(201,209,222,0.1)'}} />
      </div>
      {ROWS.map((r, i) => {
        const e = p(t, T.g2 + 0.1 + 0.09 * i, T.g2 + 0.5 + 0.09 * i);
        const hi = i === 0 ? pick : 0;
        const dim = i === 0 ? 1 : 1 - 0.5 * pick;
        return (
          <div key={i} style={{position: 'absolute', left: 150, top: ROW_Y(i) - 70, width: 780, height: 140, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 28, padding: '0 28px', boxSizing: 'border-box',
            background: `rgba(57,125,255,${0.16 * hi})`, border: `1.5px solid rgba(141,181,255,${0.45 * hi})`, opacity: e * dim, transform: `translateX(${(1 - e) * 50}px) scale(${1 + 0.03 * hi})`, fontFamily: SANS, color: W}}>
            <div style={{width: 92, height: 92, borderRadius: 22, flex: 'none', background: 'linear-gradient(145deg, #1E2A44, #0E1320)', border: '1.5px solid rgba(141,181,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Ico k={['focus', 'alarm', 'habits'][i]} s={46} c={C.glow} />
            </div>
            <div style={{flex: 1}}>
              <div style={{fontWeight: 600, fontSize: 38}}>{r.t}</div>
              <div style={{fontWeight: 400, fontSize: 27, color: '#8A96AD', marginTop: 4}}>{r.s}</div>
            </div>
            <svg width={40} height={40} viewBox="0 0 24 24"><path d="m9 5 7 7-7 7" fill="none" stroke="#6C7890" strokeWidth={2.4} strokeLinecap="round" /></svg>
          </div>
        );
      })}
      {/* the start sheet slides up over the list */}
      {sheet > 0 && (
        <div style={{...glass, position: 'absolute', left: 150, top: lerp(1500, 1010, sheet), width: 780, height: 330, opacity: Math.min(1, sheet * 1.6), boxShadow: '0 -20px 80px rgba(0,0,0,0.6), 0 0 80px rgba(57,125,255,0.18)'}}>
          <div style={{position: 'absolute', left: 40, top: 34, fontWeight: 500, fontSize: 26, letterSpacing: 5, color: '#8A96AD'}}>YOUR 30-DAY RUN</div>
          <div style={{position: 'absolute', left: 40, right: 40, top: 98, height: 8, borderRadius: 4, background: C.dim}}>
            <div style={{width: `${4 + 26 * slider}%`, height: 8, borderRadius: 4, background: C.b3, boxShadow: '0 0 14px rgba(57,125,255,0.8)'}} />
            <div style={{position: 'absolute', left: `calc(${4 + 26 * slider}% - 15px)`, top: -11, width: 30, height: 30, borderRadius: 15, background: W, boxShadow: '0 0 18px rgba(141,181,255,0.9)'}} />
          </div>
          <div style={{position: 'absolute', left: 40, right: 40, top: 128, display: 'flex', justifyContent: 'space-between', fontWeight: 500, fontSize: 24, color: '#6C7890'}}><span>Day 1</span><span>Day 30</span></div>
          <div style={{position: 'absolute', left: 40, right: 40, top: 200, height: 96, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 38,
            background: `rgba(57,125,255,${0.25 + 0.75 * go})`, color: W, boxShadow: `0 0 ${20 + 60 * press}px rgba(57,125,255,${0.4 + 0.5 * press})`, transform: `scale(${1 - 0.04 * press})`}}>
            {go > 0.5 ? 'Day 1 · started' : 'Start today'}
          </div>
        </div>
      )}
    </Scene>
  );
};

/* ---------------------------------------------------------------- H · from your first habit to your first system */
const SceneH: React.FC<{t: number}> = ({t}) => (
  <Scene t={t} a={T.h} b={T.i}>
    <Word t={t} at={22.7} out={T.h2 - 0.05} size={104}>From your first <Blue>habit</Blue></Word>
    <Word t={t} at={T.h2 + 0.05} y={900} size={104}>to your first</Word>
    <Word t={t} at={T.h2 + 0.55} y={1040} size={150}><Blue>system.</Blue></Word>
  </Scene>
);

/* ---------------------------------------------------------------- I · a blue panel blooms out of the star, then back in */
const SceneI: React.FC<{t: number; sx: number; sy: number}> = ({t, sx, sy}) => {
  const open = p(t, T.i + 0.05, T.i + 0.55, expo), close = p(t, 28.05, 28.5, inOut);
  const r = 1300 * open * (1 - close);
  if (t < T.i || t > 28.6) return null;
  const tx = p(t, T.i + 0.45, T.i + 0.8) * (1 - p(t, 27.85, 28.1));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: sx - r, top: sy - r, width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle, #4F8DFF 0%, ${C.b3} 55%, #2A63DE 100%)`}} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 900, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 92, letterSpacing: -1.5, color: '#fff', lineHeight: 1.08,
        opacity: tx, transform: `translateY(${(1 - tx) * 30}px)`, filter: tx < 0.98 ? `blur(${(1 - tx) * 10}px)` : undefined}}>
        Do more with<br />your hours.
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- the brand star: it taps the UI and flies into the crown */
const CROWN_STAR = {x: 540 + (1023.5 / 2048 - 0.5) * 340, y: 880 + (204.6 / 2048 - 0.5) * 340};
const starPath = (t: number) => {
  const x = kv(t, [[17.9, 1200], [18.45, 780], [TAP1, 760], [19.4, 760], [19.9, 920], [TAP2 - 0.08, TAB_X[2] + 40], [TAP2 + 0.25, TAB_X[2] + 40], [TAP3 - 0.08, 820], [TAP3 + 0.3, 820], [TAP4 - 0.1, 600], [TAP4 + 0.3, 600], [22.5, 900], [26.15, 540], [28.5, 540], [28.95, CROWN_STAR.x]]);
  const y = kv(t, [[17.9, 700], [18.45, MENU_Y(1)], [TAP1, MENU_Y(1)], [19.4, MENU_Y(1)], [19.9, 560], [TAP2 - 0.08, 630], [TAP2 + 0.25, 630], [TAP3 - 0.08, ROW_Y(0)], [TAP3 + 0.3, ROW_Y(0)], [TAP4 - 0.1, 1260], [TAP4 + 0.3, 1260], [22.5, 1500], [26.15, 1450], [26.5, 960], [28.5, 960], [28.95, CROWN_STAR.y]]);
  return {x, y};
};
const Star: React.FC<{t: number}> = ({t}) => {
  if (t < 17.85 || t > 29.4) return null;
  const a = p(t, 17.85, 18.2) * (1 - p(t, 22.4, 22.75)) + p(t, 26.15, 26.4) * (1 - p(t, 29.0, 29.4));
  if (a <= 0.01) return null;
  const q = starPath(t);
  const trail = range(7).map((i) => starPath(t - i * 0.016));
  const tap = [TAP1, TAP2, TAP3, TAP4].reduce((m, tt) => Math.max(m, p(t, tt - 0.04, tt + 0.06) * (1 - p(t, tt + 0.06, tt + 0.45))), 0);
  const ring = [TAP1, TAP2, TAP3, TAP4].map((tt) => clamp01((t - tt) / 0.5)).find((v) => v > 0 && v < 1);
  const pre = t < 26.2 ? 0 : p(t, 26.2, 26.5) * (1 - p(t, T.i + 0.05, T.i + 0.3));
  return (
    <>
      {ring !== undefined && <div style={{position: 'absolute', left: q.x - 90 * ring, top: q.y - 90 * ring, width: 180 * ring, height: 180 * ring, borderRadius: '50%', border: `3px solid rgba(141,181,255,${0.8 * (1 - ring)})`}} />}
      <LightSprite x={q.x} y={q.y} s={(0.8 + 0.35 * tap + 0.5 * pre) * (t > 28.5 ? lerp(1, 0.55, p(t, 28.5, 28.95)) : 1)} a={a} trail={trail} id="bf" />
    </>
  );
};

/* ---------------------------------------------------------------- the film */
export const BrandFilm: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  useReelFonts();
  const tc = shutWarp(t, T.out);
  const off = shutOff(t, T.out);
  const skyCam = (tt: number) => ({x: Math.sin(tt * 0.21) * 60, y: -tt * 26, z: 0});
  const q = starPath(t);
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={tc} cam={skyCam} off={off} />
      <SceneA t={t} />
      <SceneB t={t} />
      <SceneC t={t} />
      <SceneD t={t} />
      <SceneE t={t} />
      <SceneF t={t} />
      <SceneG1 t={t} />
      <SceneG2 t={t} />
      <SceneH t={t} />
      <SceneI t={t} sx={q.x} sy={q.y} />
      <Star t={t} />
      <ShutdownOutro t={t} at={T.out} fadeIn={0.7} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
