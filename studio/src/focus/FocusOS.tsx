import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import T from './timeline.json';
import {clamp, hash, inOut, kf, out, p} from '../firsthour/lib';
import {C, FONT, GRAD_CSS as SUN_CSS, H, W} from './kit';
import {FScenesA} from './FScenesA';
import {FScenesB} from './FScenesB';

/**
 * THE FOCUS OS — YOUR ATTENTION IS BEING STOLEN. 66 illustrated shots in the guide's indigo/violet/plum language,
 * silhouettes through fragmented attention → recognition → control → deep focus → execution.
 * HUD: a live FOCUS meter and an interruption counter that stops the moment attention is protected.
 */
const SC = {...FScenesA, ...FScenesB};
type Shot = {t0: number; t1: number; scene: string; v: string; tr: string};
const SHOTS = T.shots as Shot[];
const TRD: Record<string, number> = {none: 0, cut: 0, whipX: 0.16, whipY: 0.16, iris: 0.22, zoom: 0.2, wipe: 0.2, flash: 0.14, slide: 0.2};

const ShotView: React.FC<{s: Shot; i: number; t: number}> = ({s, i, t}) => {
  const u = t - s.t0;
  const d = s.t1 - s.t0;
  const k = clamp(u / d);
  const fn = SC[s.scene];
  // per-shot camera: alternating push / pull with a slow drift, punch on the cut
  const push = i % 3 === 0 ? 1 + 0.07 * inOut(k) : i % 3 === 1 ? 1.07 - 0.07 * inOut(k) : 1.03;
  const drift = i % 3 === 2 ? (i % 2 ? 1 : -1) * 40 * (k - 0.5) : 0;
  const punch = 0.025 * Math.exp(-Math.max(0, u) / 0.12) * (s.tr === 'cut' ? 1 : 0.4);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'hidden'}}>
      <g transform={`translate(540 960) scale(${push + punch}) translate(${-540 + drift} -960)`}>{fn ? fn(u, d, s.v) : null}</g>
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
      const bl = `blur(${blur * 22}px)`;
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: tf(-dir * e * (X ? W : H) * 0.5), filter: bl}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: tf(dir * (1 - e) * (X ? W : H) * 0.5), filter: bl, opacity: clamp(q * 2.2)}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    }
    case 'iris':
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1 + 0.08 * e})`}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{clipPath: `circle(${out(q) * 1150}px at 50% ${hash(i) > 0.5 ? 44 : 56}%)`}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'zoom':
      return (
        <AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1 + 0.5 * e})`, filter: `blur(${e * 16}px)`, opacity: 1 - e}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1.35 - 0.35 * out(q)})`, filter: `blur(${(1 - q) * 14}px)`, opacity: clamp(q * 1.6)}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'wipe': {
      const x = out(q) * 160 - 30; // diagonal edge in %
      const left = hash(i + 1) > 0.5;
      const poly = left ? `polygon(0 0, ${x + 30}% 0, ${x}% 100%, 0 100%)` : `polygon(${100 - x - 30}% 0, 100% 0, 100% 100%, ${100 - x}% 100%)`;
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
          <AbsoluteFill style={{transform: `translateY(${-e * H * 0.25}px) scale(${1 - 0.06 * e})`, opacity: 1 - 0.6 * e}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: `translateY(${(1 - out(q)) * H}px)`, boxShadow: '0 -40px 80px rgba(0,0,0,0.6)'}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'flash':
      return (
        <AbsoluteFill>
          {q < 0.35 ? old : cur}
          <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, ${C.white} 0%, ${C.lav} 45%, ${C.vio2} 100%)`, opacity: Math.sin(q * Math.PI) * 0.95}} />
        </AbsoluteFill>
      );
    default:
      return <AbsoluteFill>{cur}</AbsoluteFill>;
  }
};

/** kinetic caption (key phrase of the voiceover) */
const Caption: React.FC<{t: number}> = ({t}) => {
  const cap = (T.captions as [number, number, string, string[], number][]).find(([a, b]) => t >= a - 0.05 && t < b + 0.2);
  if (!cap) return null;
  const [a, b, text, acc, y] = cap;
  const vis = 1 - p(t, b, b + 0.18, inOut);
  const words = text.split(' ');
  const big = words.length <= 2;
  return (
    <div style={{position: 'absolute', top: y - (t - a) * 5, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: big ? 110 : 76, lineHeight: 1.04, letterSpacing: '-0.01em', color: C.white, opacity: vis}}>
      {words.map((w, i) => {
        const k = p(t, a + i * 0.06, a + i * 0.06 + 0.3);
        const isAcc = acc.includes(w.replace(/[.,]/g, ''));
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.22em', transform: `translateY(${(1 - k) * 34}px)`, opacity: k, filter: `blur(${(1 - k) * 7}px)`,
            ...(isAcc ? {background: SUN_CSS, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {textShadow: '0 4px 26px rgba(0,0,0,0.7), 0 1px 3px rgba(0,0,0,0.6)'})}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** HUD: live FOCUS level + interruption count (frozen once attention is protected at 0:41) */
const Hud: React.FC<{t: number}> = ({t}) => {
  const hide = (t > 1.85 && t < 3.7) || t > 63.95;
  const o = (hide ? 0 : 1) * p(t, 0.3, 0.8);
  const f = Math.round(kf(t, [0, 9, 19, 30, 41, 46, 53, 70], [100, 62, 31, 18, 14, 55, 96, 100]));
  const n = Math.floor(Math.min(t, 40.5) * 1.95);
  const col = f > 70 ? C.lav : f > 35 ? C.pink2 : C.hot;
  return (
    <div style={{position: 'absolute', top: 92, left: 70, right: 70, opacity: o, fontFamily: FONT, color: C.white, display: 'flex', alignItems: 'center', gap: 20}}>
      <div style={{fontWeight: 800, fontSize: 22, letterSpacing: 6, color: C.lav}}>FOCUS</div>
      <div style={{flex: 1, height: 6, background: 'rgba(220,211,245,0.18)', borderRadius: 3, overflow: 'hidden'}}>
        <div style={{width: `${f}%`, height: '100%', background: col}} />
      </div>
      <div style={{fontWeight: 800, fontSize: 30, minWidth: 82, textAlign: 'right', color: col}}>{f}%</div>
      <div style={{fontWeight: 700, fontSize: 20, letterSpacing: 3, color: t > 40.5 ? C.lav : C.pink2, minWidth: 210, textAlign: 'right'}}>{`INTERRUPTIONS ${n}`}</div>
    </div>
  );
};

export const FocusOS: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1);
  if (i < 0) i = SHOTS.length - 1;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Transition t={t} i={i} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 48%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 14%, transparent 70%, rgba(0,0,0,0.45) 100%)'}} />
      <Caption t={t} />
      <Hud t={t} />
      <AbsoluteFill style={{background: '#000', opacity: 1 - p(t, 0, 0.25) + p(t, 69.2, 70, inOut)}} />
      {withAudio && <Audio src={staticFile('audio/focus-os.wav')} />}
    </AbsoluteFill>
  );
};
