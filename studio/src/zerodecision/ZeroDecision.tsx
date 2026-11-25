import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import T from './timeline.json';
import {clamp, hash, inOut, kf, out, p} from '../firsthour/lib';
import {BODY, C, H, HEAD, W} from './kit';
import {ZScenesA} from './ZScenesA';
import {ZScenesB} from './ZScenesB';
import {ZScenesC} from './ZScenesC';

/**
 * ZERO-DECISION LIVING — THE COST OF OVERTHINKING. 77 illustrated shots (mean 0.9 s) in the guide's mint / navy / teal /
 * aqua language with art-directed colour worlds (sunlit teal room, deep-navy loop, cream, dusk teal, aqua, paper).
 * HUD: a live DECISIONS count that climbs through the negotiation and collapses once systems take over; ENERGY mirrors it.
 */
const SC = {...ZScenesA, ...ZScenesB, ...ZScenesC};
type Shot = {t0: number; t1: number; scene: string; v: string; tr: string};
export const SHOTS = T.shots as Shot[];
const TRD: Record<string, number> = {none: 0, cut: 0, whipX: 0.15, whipY: 0.15, iris: 0.2, zoom: 0.18, wipe: 0.18, flash: 0.14, slide: 0.18};

export const ShotView: React.FC<{s: Shot; i: number; t: number}> = ({s, i, t}) => {
  const u = t - s.t0;
  const d = s.t1 - s.t0;
  const k = clamp(u / d);
  const fn = SC[s.scene];
  const push = i % 3 === 0 ? 1 + 0.08 * inOut(k) : i % 3 === 1 ? 1.08 - 0.08 * inOut(k) : 1.04;
  const drift = i % 3 === 2 ? (i % 2 ? 1 : -1) * 46 * (k - 0.5) : 0;
  const tilt = i % 4 === 1 ? (k - 0.5) * 1.6 : 0;
  const punch = 0.03 * Math.exp(-Math.max(0, u) / 0.11) * (s.tr === 'cut' ? 1 : 0.4);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'hidden'}}>
      <g transform={`translate(540 960) rotate(${tilt}) scale(${push + punch}) translate(${-540 + drift} -960)`}>{fn ? fn(u, d, s.v) : null}</g>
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
      const bl = `blur(${blur * 20}px)`;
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
          <AbsoluteFill style={{transform: `scale(${1 + 0.5 * e})`, filter: `blur(${e * 14}px)`, opacity: 1 - e}}>{old}</AbsoluteFill>
          <AbsoluteFill style={{transform: `scale(${1.3 - 0.3 * out(q)})`, filter: `blur(${(1 - q) * 12}px)`, opacity: clamp(q * 1.6)}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'wipe': {
      const x = out(q) * 160 - 30;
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
          <AbsoluteFill style={{transform: `translateY(${(1 - out(q)) * H}px)`, boxShadow: '0 -40px 80px rgba(1,24,44,0.45)'}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'flash':
      return (
        <AbsoluteFill>
          {q < 0.35 ? old : cur}
          <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #FFFFFF 0%, ${C.mint} 45%, ${C.aqua} 100%)`, opacity: Math.sin(q * Math.PI) * 0.92}} />
        </AbsoluteFill>
      );
    default:
      return <AbsoluteFill>{cur}</AbsoluteFill>;
  }
};

/** kinetic caption — the guide's callout language: words set on paper blocks, the key word on system green */
const Caption: React.FC<{t: number}> = ({t}) => {
  const cap = (T.captions as [number, number, string, string[], number][]).find(([a, b]) => t >= a - 0.05 && t < b + 0.16);
  if (!cap) return null;
  const [a, b, text, acc, y] = cap;
  const vis = 1 - p(t, b, b + 0.16, inOut);
  const words = text.split(' ');
  const big = text.length <= 12;
  return (
    <div style={{position: 'absolute', top: y - (t - a) * 6, left: 50, right: 50, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '14px 14px', opacity: vis}}>
      {words.map((w, i) => {
        const k = p(t, a + i * 0.055, a + i * 0.055 + 0.28);
        const isAcc = acc.includes(w);
        return (
          <span key={i} style={{display: 'inline-block', padding: big ? '10px 26px 16px' : '8px 20px 13px', borderRadius: 10, fontFamily: HEAD, fontWeight: 800, fontSize: big ? 92 : 64, lineHeight: 1.05, letterSpacing: '-0.01em',
            background: isAcc ? C.green : C.paper, color: isAcc ? C.paper : C.navy, boxShadow: '0 14px 40px rgba(1,24,44,0.28)',
            transform: `translateY(${(1 - k) * 40}px) scale(${0.9 + 0.1 * k})`, opacity: k, clipPath: `inset(0 ${(1 - k) * 100}% 0 0 round 10px)`}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** HUD — decisions spent today, energy left */
const Hud: React.FC<{t: number}> = ({t}) => {
  const hide = (t > 7.6 && t < 9.0) || t > 66.6;
  const o = (hide ? 0 : 1) * p(t, 0.4, 0.9);
  const shotIdx = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1);
  const n = Math.round(kf(t, [0, 30, 33, 41, 70], [0, 35, 35, 3, 3], (x) => x)) + (t < 30 ? 0 : 0);
  const decisions = t < 30 ? Math.min(35, Math.max(0, shotIdx)) : n;
  const e = Math.round(kf(t, [0, 30, 41, 53, 62, 70], [100, 22, 34, 60, 100, 100]));
  const col = e > 65 ? C.green : e > 38 ? C.orange : C.coral2;
  return (
    <div style={{position: 'absolute', top: 88, left: 60, right: 60, opacity: o, display: 'flex', alignItems: 'center', gap: 18, padding: '14px 26px', borderRadius: 40,
      background: 'rgba(1,35,63,0.62)', boxShadow: '0 10px 30px rgba(1,24,44,0.25)'}}>
      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 21, letterSpacing: 4, color: C.mint}}>DECISIONS</div>
      <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: 32, minWidth: 56, color: decisions > 10 ? C.coral : C.aqua}}>{decisions}</div>
      <div style={{flex: 1}} />
      <div style={{fontFamily: BODY, fontWeight: 700, fontSize: 21, letterSpacing: 4, color: C.mint}}>ENERGY</div>
      <div style={{width: 230, height: 12, background: 'rgba(213,244,237,0.2)', borderRadius: 6, overflow: 'hidden'}}>
        <div style={{width: `${e}%`, height: '100%', background: col, borderRadius: 6}} />
      </div>
      <div style={{fontFamily: HEAD, fontWeight: 700, fontSize: 24, minWidth: 74, textAlign: 'right', color: col}}>{`${e}%`}</div>
    </div>
  );
};

export const ZeroDecision: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  let i = SHOTS.findIndex((s) => t >= s.t0 && t < s.t1);
  if (i < 0) i = SHOTS.length - 1;
  const gi = Math.floor(t * 24) % 6;
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      <Transition t={t} i={i} />
      {/* grade: lifted teal shadows, warm highlights, soft vignette */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,236,190,0.10) 0%, transparent 40%, rgba(1,47,83,0.14) 100%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 72% at 50% 46%, transparent 58%, rgba(1,24,44,0.42) 100%)'}} />
      <Img src={staticFile(`grain-l/g${gi}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', opacity: 0.16, mixBlendMode: 'overlay'}} />
      <Caption t={t} />
      <Hud t={t} />
      <AbsoluteFill style={{background: C.abyss, opacity: 1 - p(t, 0, 0.2) + p(t, 69.4, 70, inOut)}} />
      {withAudio && <Audio src={staticFile('audio/zero-decision.wav')} />}
    </AbsoluteFill>
  );
};
