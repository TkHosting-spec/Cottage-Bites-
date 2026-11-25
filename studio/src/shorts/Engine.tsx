import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, hash, inOut, out, p} from '../firsthour/lib';

/** Shared short-form engine: shot timeline, per-shot camera, varied transitions, captions, grade, grain, HUD. */
export const W = 1080;
export const H = 1920;
export type Scene = (u: number, d: number, v: string) => React.ReactNode;
export type Shot = {t0: number; t1: number; scene: string; v: string; tr: string};
export type Cap = [number, number, string, string[], number];
const TRD: Record<string, number> = {none: 0, cut: 0, whipX: 0.15, whipY: 0.15, iris: 0.2, zoom: 0.18, wipe: 0.18, flash: 0.14, slide: 0.18, glitch: 0.16};

export const ShotView: React.FC<{SC: Record<string, Scene>; s: Shot; i: number; t: number}> = ({SC, s, i, t}) => {
  const u = t - s.t0;
  const d = s.t1 - s.t0;
  const k = clamp(u / d);
  const fn = SC[s.scene];
  const push = i % 3 === 0 ? 1 + 0.08 * inOut(k) : i % 3 === 1 ? 1.08 - 0.08 * inOut(k) : 1.04;
  const drift = i % 3 === 2 ? (i % 2 ? 1 : -1) * 46 * (k - 0.5) : 0;
  const tilt = i % 4 === 1 ? (k - 0.5) * 1.6 : 0;
  const punch = 0.03 * Math.exp(-Math.max(0, u) / 0.11) * (s.tr === 'cut' ? 1 : 0.4);
  // v = "cu:scale:x:y[:dt]" → a close-up insert framed on (x,y), optionally sampling the scene dt seconds later
  const cu = s.v.startsWith('cu:') ? s.v.split(':').slice(1).map(Number) : null;
  const inner = fn ? fn(u + (cu?.[3] ?? 0), d, s.v) : null;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', overflow: 'hidden'}}>
      <g transform={`translate(540 960) rotate(${tilt}) scale(${push + punch}) translate(${-540 + drift} -960)`}>
        {cu ? <g transform={`translate(540 960) scale(${cu[0]}) translate(${-cu[1]} ${-cu[2]})`}>{inner}</g> : inner}
      </g>
    </svg>
  );
};

const Transition: React.FC<{SC: Record<string, Scene>; SH: Shot[]; t: number; i: number; flash: string}> = ({SC, SH, t, i, flash}) => {
  const s = SH[i];
  const prev = i > 0 ? SH[i - 1] : null;
  const dur = TRD[s.tr] ?? 0;
  const q = dur > 0 ? clamp((t - s.t0) / dur) : 1;
  const cur = <ShotView SC={SC} s={s} i={i} t={t} />;
  if (!prev || q >= 1) return <AbsoluteFill>{cur}</AbsoluteFill>;
  const old = <ShotView SC={SC} s={prev} i={i - 1} t={t} />;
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
          <AbsoluteFill style={{transform: `translateY(${(1 - out(q)) * H}px)`, boxShadow: '0 -40px 80px rgba(0,0,0,0.5)'}}>{cur}</AbsoluteFill>
        </AbsoluteFill>
      );
    case 'glitch': {
      // horizontal slices of the incoming shot snap into place — a pattern interrupted
      const n = 8;
      return (
        <AbsoluteFill>
          {old}
          {Array.from({length: n}, (_, j) => {
            const kk = out(clamp(q * 1.6 - (hash(j + i) * 0.6)));
            return (
              <AbsoluteFill key={j} style={{clipPath: `inset(${(j / n) * 100}% 0 ${100 - ((j + 1) / n) * 100}% 0)`, transform: `translateX(${(1 - kk) * (j % 2 ? 1 : -1) * 600}px)`, opacity: kk > 0 ? 1 : 0}}>{cur}</AbsoluteFill>
            );
          })}
        </AbsoluteFill>
      );
    }
    case 'flash':
      return (
        <AbsoluteFill>
          {q < 0.35 ? old : cur}
          <AbsoluteFill style={{background: flash, opacity: Math.sin(q * Math.PI) * 0.9}} />
        </AbsoluteFill>
      );
    default:
      return <AbsoluteFill>{cur}</AbsoluteFill>;
  }
};

export type CapStyle = {font: string; weight: number; size: [number, number]; bg: string; fg: string; accBg: string; accFg: string; radius: number; stretch?: string; upper?: boolean};
const Caption: React.FC<{t: number; caps: Cap[]; st: CapStyle}> = ({t, caps, st}) => {
  const cap = caps.find(([a, b]) => t >= a - 0.05 && t < b + 0.16);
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
          <span key={i} style={{display: 'inline-block', padding: big ? '10px 26px 16px' : '8px 20px 13px', borderRadius: st.radius, fontFamily: st.font, fontWeight: st.weight, fontStretch: st.stretch, fontSize: big ? st.size[0] : st.size[1], lineHeight: 1.05,
            background: isAcc ? st.accBg : st.bg, color: isAcc ? st.accFg : st.fg, boxShadow: '0 14px 40px rgba(0,0,0,0.35)',
            transform: `translateY(${(1 - k) * 40}px) scale(${0.9 + 0.1 * k})`, opacity: k, clipPath: `inset(0 ${(1 - k) * 100}% 0 0 round ${st.radius}px)`}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const Engine: React.FC<{SC: Record<string, Scene>; SH: Shot[]; caps: Cap[]; cap: CapStyle; flash: string; bg: string; grade: string; vignette: string; grain?: number; audio?: string; Hud?: React.FC<{t: number; i: number}>; fadeC?: string}> = ({SC, SH, caps, cap, flash, bg, grade, vignette, grain = 0.16, audio, Hud, fadeC = '#000'}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = frame / fps;
  const D = durationInFrames / fps;
  let i = SH.findIndex((s) => t >= s.t0 && t < s.t1);
  if (i < 0) i = SH.length - 1;
  const gi = Math.floor(t * 24) % 6;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <Transition SC={SC} SH={SH} t={t} i={i} flash={flash} />
      <AbsoluteFill style={{background: grade, mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: vignette}} />
      <Img src={staticFile(`grain-l/g${gi}.png`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', opacity: grain, mixBlendMode: 'overlay'}} />
      <Caption t={t} caps={caps} st={cap} />
      {Hud && <Hud t={t} i={i} />}
      <AbsoluteFill style={{background: fadeC, opacity: 1 - p(t, 0, 0.2) + p(t, D - 0.6, D, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};

/** QC sheet: every shot at 60 % of its length, 11 columns */
export const Sheet: React.FC<{SC: Record<string, Scene>; SH: Shot[]}> = ({SC, SH}) => (
  <AbsoluteFill style={{background: '#111'}}>
    {SH.map((s, i) => (
      <div key={i} style={{position: 'absolute', left: (i % 11) * 216, top: Math.floor(i / 11) * 384, width: 1080, height: 1920, transform: 'scale(0.2)', transformOrigin: '0 0', overflow: 'hidden'}}>
        <ShotView SC={SC} s={s} i={i} t={s.t0 + (s.t1 - s.t0) * 0.6} />
      </div>
    ))}
  </AbsoluteFill>
);
