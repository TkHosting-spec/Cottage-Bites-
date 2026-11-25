import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';
import {C, GlobalDefs, H, SANS, SERIF, Themed, W, clamp, hash, inOut, out, p, setTheme} from './kit';
import {R1} from './R1';
import {R2} from './R2';
import {R3} from './R3';
import {R4} from './R4';
import {resolve} from './aliases';

/**
 * THE ARCHITECTURE OF SUCCESS — How Your Daily Habits Shape Your Destiny.
 * ~13-minute documentary, 1920×1080 design space rendered at 3840×2160 (scale 2) and native 120 fps.
 * Daily Habits & Routines guide language; narration recorded separately by the client.
 */
const RS: Record<string, (u: number, d: number, q: any) => React.ReactNode> = {...R1, ...R2, ...R3, ...R4};
type Shot = {t0: number; t1: number; scene: string; p: any; tr: string; sec: string};
const SHOTS = TL.shots as Shot[];
export const DOC3_DURATION = TL.duration;
const TRD: Record<string, number> = {none: 0, cut: 0, match: 0, whipX: 0.2, whipY: 0.2, iris: 0.26, zoom: 0.24, wipe: 0.24, flash: 0.18, slide: 0.24};

/** colour worlds per chapter: [primary, secondary, tertiary] — primary carries most shots, the others give each scene its own atmosphere */
const WORLDS: Record<string, string[]> = {
  ch1: ['midnight', 'lagoon', 'ocean'],
  ch2: ['ocean', 'midnight', 'ivory'],
  ch3: ['lilac', 'midnight', 'dusk'],
  ch4: ['forest', 'lagoon', 'ivory'],
  ch5: ['lagoon', 'ivory', 'ocean'],
  ch6: ['aurora', 'midnight', 'forest'],
  ch7: ['dusk', 'lilac', 'midnight'],
  ch8: ['ocean', 'forest', 'aurora'],
  ch9: ['aurora', 'lagoon', 'ivory'],
  cta: ['midnight', 'midnight', 'midnight'],
};
const PATTERN = [0, 1, 0, 2, 0, 1, 2, 0];
const SEC_START: Record<string, number> = {};
SHOTS.forEach((s, i) => {
  if (SEC_START[s.sec] === undefined) SEC_START[s.sec] = i;
});
const ENV = new Set(['city', 'land', 'two', 'room', 'street', 'title', 'finale', 'chess', 'brain', 'runner', 'siblings', 'snowball', 'tread', 'cta', 'scene', 'phoneCue', 'workspace', 'envEx', 'lives', 'stairs', 'routine', 'small']);
export const themeOf = (i: number) => {
  const s = SHOTS[i];
  const w = WORLDS[s.sec];
  const th = w[PATTERN[(i - SEC_START[s.sec]) % PATTERN.length]];
  if (th === 'ivory' && ENV.has(resolve(s.scene, s.p)[0])) return w.find((x) => x !== 'ivory') || 'midnight';
  return th;
};
/** cinematic grade per colour world (soft-light colour + light direction + vignette) */
const GRADE: Record<string, [string, string, number]> = {
  midnight: ['radial-gradient(ellipse 70% 60% at 30% 25%, rgba(79,214,192,0.22), transparent 70%)', 'rgba(2,1,10,0.55)', 0.07],
  lagoon: ['linear-gradient(170deg, rgba(127,232,214,0.28) 0%, rgba(10,60,80,0.10) 55%, rgba(255,213,79,0.12) 100%)', 'rgba(1,12,18,0.5)', 0.07],
  forest: ['radial-gradient(ellipse 80% 70% at 70% 20%, rgba(184,238,158,0.26), rgba(10,40,20,0.12) 70%)', 'rgba(1,8,4,0.55)', 0.07],
  aurora: ['linear-gradient(160deg, rgba(217,242,122,0.22) 0%, rgba(80,60,160,0.16) 60%, rgba(10,8,30,0.2) 100%)', 'rgba(3,2,14,0.55)', 0.08],
  ivory: ['radial-gradient(ellipse 80% 70% at 30% 20%, rgba(255,255,240,0.35), rgba(120,210,190,0.16) 80%)', 'rgba(20,60,70,0.2)', 0.05],
  dusk: ['linear-gradient(180deg, rgba(255,160,122,0.26) 0%, rgba(240,106,138,0.14) 55%, rgba(30,10,30,0.25) 100%)', 'rgba(14,4,16,0.55)', 0.08],
  lilac: ['radial-gradient(ellipse 80% 70% at 70% 25%, rgba(244,154,193,0.22), rgba(110,88,200,0.14) 70%)', 'rgba(6,4,20,0.55)', 0.07],
  ocean: ['linear-gradient(180deg, rgba(124,196,245,0.22) 0%, rgba(20,60,120,0.18) 100%)', 'rgba(1,6,16,0.55)', 0.07],
};
export const ShotView3: React.FC<{s: Shot; i: number; t: number}> = ({s, i, t}) => {
  const th = themeOf(i);
  setTheme(th);
  const u = t - s.t0;
  const d = s.t1 - s.t0;
  const k = clamp(u / d);
  const [rn, q] = resolve(s.scene, s.p);
  const fn = RS[rn];
  const mode = i % 4;
  const push = mode === 0 ? 1 + 0.05 * inOut(k) : mode === 1 ? 1.05 - 0.05 * inOut(k) : 1.025;
  const dx = mode === 2 ? (i % 8 < 4 ? 1 : -1) * 36 * (k - 0.5) : 0;
  const dy = mode === 3 ? (i % 8 < 4 ? 1 : -1) * 22 * (k - 0.5) : 0;
  const punch = (s.tr === 'cut' || s.tr === 'match' ? 0.018 : 0.006) * Math.exp(-Math.max(0, u) / 0.14);
  const body = fn ? fn(u, d, q) : null;
  const [grade, vig, grain] = GRADE[th];
  const gi = Math.floor(t * 24) % 6;
  return (
    <Themed th={th}>
      <AbsoluteFill>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'hidden'}}>
          <g transform={`translate(960 540) scale(${push + punch}) translate(${-960 + dx} ${-540 + dy})`}>{body}</g>
        </svg>
        <AbsoluteFill style={{background: grade, mixBlendMode: 'soft-light'}} />
        <AbsoluteFill style={{background: `radial-gradient(ellipse 78% 72% at 50% 48%, transparent 55%, ${vig} 100%)`}} />
        <Img src={staticFile(`grain-l/g${gi}.png`)} style={{position: 'absolute', width: W, height: H, opacity: grain, mixBlendMode: 'overlay'}} />
      </AbsoluteFill>
    </Themed>
  );
};

const Transition: React.FC<{t: number; i: number}> = ({t, i}) => {
  const s = SHOTS[i];
  const prev = i > 0 ? SHOTS[i - 1] : null;
  const dur = TRD[s.tr] ?? 0;
  const q = dur > 0 ? clamp((t - s.t0) / dur) : 1;
  const cur = <ShotView3 s={s} i={i} t={t} />;
  if (!prev || q >= 1) return <AbsoluteFill>{cur}</AbsoluteFill>;
  const old = <ShotView3 s={prev} i={i - 1} t={t} />;
  const e = inOut(q);
  const blur = Math.sin(q * Math.PI);
  switch (s.tr) {
    case 'whipX':
    case 'whipY': {
      const X = s.tr === 'whipX';
      const dir = hash(i) > 0.5 ? 1 : -1;
      const tf = (o: number) => (X ? `translateX(${o}px)` : `translateY(${o}px)`);
      const bl = `blur(${blur * 18}px)`;
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: tf(-dir * e * (X ? W : H) * 0.45), filter: bl}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: tf(dir * (1 - e) * (X ? W : H) * 0.45), filter: bl, opacity: clamp(q * 2.2)}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case 'iris':
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1 + 0.06 * e})`}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{clipPath: `circle(${out(q) * 1150}px at ${hash(i) > 0.5 ? 42 : 58}% 50%)`}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'zoom':
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1 + 0.4 * e})`, filter: `blur(${e * 12}px)`, opacity: 1 - e}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1.25 - 0.25 * out(q)})`, filter: `blur(${(1 - q) * 10}px)`, opacity: clamp(q * 1.6)}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'wipe': {
      const x = out(q) * 140 - 20;
      const left = hash(i + 1) > 0.5;
      const poly = left ? `polygon(0 0, ${x + 20}% 0, ${x}% 100%, 0 100%)` : `polygon(${100 - x - 20}% 0, 100% 0, 100% 100%, ${100 - x}% 100%)`;
      return (
        <AbsoluteFill>
          {old}
          <AbsoluteFill style={{clipPath: poly}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case 'slide':
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: `translateX(${-e * W * 0.22}px) scale(${1 - 0.05 * e})`, opacity: 1 - 0.6 * e}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: `translateX(${(1 - out(q)) * W}px)`, boxShadow: '-40px 0 80px rgba(0,0,0,0.6)'}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'flash':
      return (
        <AbsoluteFill>
          {q < 0.35 ? old : cur}
          <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #F4FFF8 0%, ${C.gold2} 50%, ${C.gold0} 100%)`, opacity: Math.sin(q * Math.PI) * 0.85}} />
        </AbsoluteFill>
      );
    default:
      return <AbsoluteFill>{cur}</AbsoluteFill>;
  }
};

/** lower-third chapter marker (overlay, never interrupts the story) */
const Chapter: React.FC<{t: number; light: boolean}> = ({t, light}) => {
  const c = [...TL.chapters].reverse().find((x) => t >= x.t && t < x.t + 4.2);
  if (!c) return null;
  const u = t - c.t;
  const k = p(u, 0.25, 0.8);
  const o = k * (1 - p(u, 3.5, 4.2, inOut));
  return (
    <div style={{position: 'absolute', left: 96, bottom: 84, opacity: o, transform: `translateX(${(1 - k) * -30}px)`}}>
      {!light && <div style={{position: 'absolute', left: -60, top: -40, width: 900, height: 200, background: 'radial-gradient(ellipse 60% 70% at 30% 55%, rgba(4,3,16,0.6), transparent 75%)'}} />}
      <div style={{position: 'relative', fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: 6, color: light ? '#0E6E66' : '#55CDCB'}}>{c.num}</div>
      <div style={{position: 'relative', height: 3, width: 120 * k, margin: '12px 0 14px', background: 'linear-gradient(90deg, #0E6E66, #36CBB4, #C3EECA)'}} />
      <div style={{position: 'relative', fontFamily: SERIF, fontWeight: 600, fontSize: 46, color: light ? '#0B1F3A' : '#F2FFF9', textShadow: light ? 'none' : '0 2px 18px rgba(0,0,0,0.7)'}}>{c.name}</div>
    </div>
  );
};

export const Documentary3: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1);
  if (i < 0) i = SHOTS.length - 1;
  return (
    <AbsoluteFill style={{background: C.char, overflow: 'hidden'}}>
      <GlobalDefs />
      <AbsoluteFill style={{width: W, height: H, transformOrigin: '0 0', transform: `scale(${1})`}}>
        <Transition t={t} i={i} />
        <Chapter t={t} light={themeOf(i) === 'ivory'} />
        <AbsoluteFill style={{background: '#000', opacity: 1 - p(t, 0, 0.3) + p(t, DOC3_DURATION - 0.5, DOC3_DURATION)}} />
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile('audio/daily-habits.wav')} />}
    </AbsoluteFill>
  );
};
