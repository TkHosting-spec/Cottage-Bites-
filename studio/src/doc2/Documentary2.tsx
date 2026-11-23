import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';
import {C, GlobalDefs, H, SANS, SERIF, Themed, W, clamp, hash, inOut, out, p, setTheme} from './kit';
import {R1} from './R1';
import {R2} from './R2';
import {R3} from './R3';
import {resolve} from './aliases';

/**
 * THE PSYCHOLOGY OF GETTING RICH — Why Most People Never Build Wealth.
 * ~17-minute documentary, 1920×1080 design space rendered at 3840×2160 (scale 2) and native 120 fps.
 * 323 shots (new composition every ~3 s), Millionaire Mindset guide language, narration recorded separately by the client.
 */
const RS: Record<string, (u: number, d: number, q: any) => React.ReactNode> = {...R1, ...R2, ...R3};
type Shot = {t0: number; t1: number; scene: string; p: any; tr: string; sec: string};
const SHOTS = TL.shots as Shot[];
export const DOC2_DURATION = TL.duration;
const TRD: Record<string, number> = {none: 0, cut: 0, match: 0, whipX: 0.2, whipY: 0.2, iris: 0.26, zoom: 0.24, wipe: 0.24, flash: 0.18, slide: 0.24};

/** colour worlds per chapter: [primary, secondary, tertiary] — primary carries most shots, the others give each scene its own atmosphere */
const WORLDS: Record<string, string[]> = {
  open: ['slate', 'midnight', 'graphite'],
  ch1: ['umber', 'ivory', 'midnight'],
  ch2: ['midnight', 'umber', 'ivory'],
  ch3: ['ivory', 'slate', 'umber'],
  ch4: ['graphite', 'olive', 'slate'],
  ch5: ['slate', 'midnight', 'dusk'],
  ch6: ['olive', 'ivory', 'graphite'],
  ch7: ['ivory', 'umber', 'olive'],
  close: ['dusk', 'slate', 'olive'],
  cta: ['slate', 'slate', 'slate'],
};
const PATTERN = [0, 1, 0, 2, 0, 1, 2, 0];
const SEC_START: Record<string, number> = {};
SHOTS.forEach((s, i) => {
  if (SEC_START[s.sec] === undefined) SEC_START[s.sec] = i;
});
const ENV = new Set(['city', 'land', 'two', 'room', 'street', 'title', 'finale', 'chess', 'brain', 'runner', 'siblings', 'snowball', 'tread', 'cta']);
export const themeOf = (i: number) => {
  const s = SHOTS[i];
  const w = WORLDS[s.sec];
  const th = w[PATTERN[(i - SEC_START[s.sec]) % PATTERN.length]];
  if (th === 'ivory' && ENV.has(resolve(s.scene, s.p)[0])) return w.find((x) => x !== 'ivory') || 'graphite';
  return th;
};
/** cinematic grade per colour world (soft-light colour + light direction + vignette) */
const GRADE: Record<string, [string, string, number]> = {
  graphite: ['radial-gradient(ellipse 70% 60% at 30% 25%, rgba(212,176,74,0.20), transparent 70%)', 'rgba(0,0,0,0.5)', 0.07],
  slate: ['linear-gradient(170deg, rgba(120,150,190,0.30) 0%, rgba(40,60,90,0.10) 50%, rgba(211,177,90,0.22) 100%)', 'rgba(4,8,14,0.55)', 0.07],
  umber: ['radial-gradient(ellipse 80% 70% at 75% 20%, rgba(240,170,80,0.32), rgba(60,30,10,0.12) 70%)', 'rgba(14,8,4,0.55)', 0.08],
  olive: ['linear-gradient(160deg, rgba(214,192,96,0.26) 0%, rgba(40,50,20,0.14) 60%, rgba(10,12,6,0.2) 100%)', 'rgba(6,8,3,0.55)', 0.07],
  ivory: ['radial-gradient(ellipse 80% 70% at 30% 20%, rgba(255,250,235,0.35), rgba(200,180,140,0.18) 80%)', 'rgba(90,70,40,0.22)', 0.05],
  midnight: ['linear-gradient(180deg, rgba(233,195,90,0.14) 0%, rgba(60,80,140,0.24) 100%)', 'rgba(0,0,6,0.6)', 0.08],
  dusk: ['linear-gradient(180deg, rgba(248,178,74,0.30) 0%, rgba(120,50,20,0.20) 55%, rgba(30,10,5,0.25) 100%)', 'rgba(16,6,3,0.55)', 0.08],
};
const ShotView: React.FC<{s: Shot; i: number; t: number}> = ({s, i, t}) => {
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
  const cur = <ShotView s={s} i={i} t={t} />;
  if (!prev || q >= 1) return <AbsoluteFill>{cur}</AbsoluteFill>;
  const old = <ShotView s={prev} i={i - 1} t={t} />;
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
          <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #FFF8DC 0%, ${C.gold2} 50%, ${C.gold0} 100%)`, opacity: Math.sin(q * Math.PI) * 0.85}} />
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
      {!light && <div style={{position: 'absolute', left: -60, top: -40, width: 900, height: 200, background: 'radial-gradient(ellipse 60% 70% at 30% 55%, rgba(10,10,12,0.55), transparent 75%)'}} />}
      <div style={{position: 'relative', fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: 6, color: light ? '#7E6020' : '#D4B04A'}}>{c.num}</div>
      <div style={{position: 'relative', height: 3, width: 120 * k, margin: '12px 0 14px', background: 'linear-gradient(90deg, #6E5418, #D4B04A, #EBDCA6)'}} />
      <div style={{position: 'relative', fontFamily: SERIF, fontSize: 44, color: light ? '#2A2618' : '#F9ED85', textShadow: light ? 'none' : '0 2px 18px rgba(0,0,0,0.7)'}}>{c.name}</div>
    </div>
  );
};

export const Documentary2: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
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
        <AbsoluteFill style={{background: '#000', opacity: 1 - p(t, 0, 0.3) + p(t, DOC2_DURATION - 0.5, DOC2_DURATION)}} />
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile('audio/getting-rich.wav')} />}
    </AbsoluteFill>
  );
};
