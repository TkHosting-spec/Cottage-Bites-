import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import TL from './timeline.json';
import {C, GlobalDefs, H, SANS, SERIF, W, clamp, hash, inOut, out, p} from './kit';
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

const ShotView: React.FC<{s: Shot; i: number; t: number}> = ({s, i, t}) => {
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
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'hidden'}}>
      <g transform={`translate(960 540) scale(${push + punch}) translate(${-960 + dx} ${-540 + dy})`}>{fn ? fn(u, d, q) : null}</g>
    </svg>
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
const Chapter: React.FC<{t: number}> = ({t}) => {
  const c = [...TL.chapters].reverse().find((x) => t >= x.t && t < x.t + 4.2);
  if (!c) return null;
  const u = t - c.t;
  const k = p(u, 0.25, 0.8);
  const o = k * (1 - p(u, 3.5, 4.2, inOut));
  return (
    <div style={{position: 'absolute', left: 96, bottom: 84, opacity: o, transform: `translateX(${(1 - k) * -30}px)`}}>
      <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: 6, color: C.gold2}}>{c.num}</div>
      <div style={{height: 3, width: 120 * k, margin: '12px 0 14px', background: `linear-gradient(90deg, ${C.gold0}, ${C.gold2}, ${C.gold3})`}} />
      <div style={{fontFamily: SERIF, fontSize: 44, color: C.butter, textShadow: '0 2px 18px rgba(0,0,0,0.7)'}}>{c.name}</div>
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
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, transparent 60%, rgba(0,0,0,0.45) 100%)'}} />
        <Chapter t={t} />
        <AbsoluteFill style={{background: '#000', opacity: 1 - p(t, 0, 0.3) + p(t, DOC2_DURATION - 0.5, DOC2_DURATION)}} />
      </AbsoluteFill>
      {withAudio && <Audio src={staticFile('audio/getting-rich.wav')} />}
    </AbsoluteFill>
  );
};
