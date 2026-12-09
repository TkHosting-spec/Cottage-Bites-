/**
 * Motion-reel kit (client, 9 Dec 2026): the clean reel style the client approved, with their corrections:
 * - nothing at the edges of the frame: no HUD, labels, timecode, corner brackets, progress timeline or intro text;
 * - the background is the profile banner's sky (dense fine starfield over a navy haze with dark corners and a blue glow),
 *   edge to edge, in the banner's own colours (layers from tools/banner_stars.py in public/sky/);
 * - the outro is the old posts' end card (crown + Tk♛ + MILLIONAIRE HABITS OS), nothing else.
 * Crown: the current video crown public/quiet2/crown.png only.
 */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile} from 'remotion';

export const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
export const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
export const SERIF = '"InstrumentR", Georgia, serif';
export const MONO = '"JetMonoR", ui-monospace, monospace';
export const OUTFIT = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const expo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const back = Easing.bezier(0.34, 1.45, 0.64, 1);
export const p = (t: number, a: number, b: number, e: (x: number) => number = expo) => e(clamp((t - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** in/out window: snappy in, soft out */
export const win = (t: number, s: number, e: number, fin = 0.45, fout = 0.35) => Math.min(p(t, s, s + fin), 1 - p(t, e - fout, e, inOut));

export const useReelFonts = () => {
  const [handle] = useState(() => delayRender('reel fonts'));
  useEffect(() => {
    const F: [string, string, FontFaceDescriptors][] = [
      ['InterTightR', 'inter-tight-latin-600-normal.woff2', {weight: '600'}], ['InterTightR', 'inter-tight-latin-700-normal.woff2', {weight: '700'}], ['InterTightR', 'inter-tight-latin-800-normal.woff2', {weight: '800'}],
      ['InstrumentR', 'instrument-serif-latin-400-italic.woff2', {style: 'italic'}], ['InstrumentR', 'instrument-serif-latin-400-normal.woff2', {style: 'normal'}],
      ['JetMonoR', 'jetbrains-mono-latin-500-normal.woff2', {weight: '500'}], ['JetMonoR', 'jetbrains-mono-latin-700-normal.woff2', {weight: '700'}]];
    Promise.all(F.map(([n, file, d]) => new FontFace(n, `url(${staticFile('fonts-reel/' + file)})`, d).load().then((ff) => (document as any).fonts.add(ff))))
      .then(() => (document as any).fonts.ready).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
};

/** vertical motion-blur filters for rolling numbers (#vb1..#vb3) */
export const BlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id="vb1"><feGaussianBlur stdDeviation="0 3" /></filter>
      <filter id="vb2"><feGaussianBlur stdDeviation="0 7" /></filter>
      <filter id="vb3"><feGaussianBlur stdDeviation="0 12" /></filter>
    </defs>
  </svg>
);

/** a word or line that rises out of a blur */
export const Rise: React.FC<{t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({t, at, children, style, dur = 0.5}) => {
  const k = p(t, at, at + dur);
  return <span style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, transform: `translateY(${(1 - k) * 40}px)`, ...style}}>{children}</span>;
};
/** a line whose words rise one after another */
export const Words: React.FC<{t: number; at: number; text: string; gap?: number; style?: React.CSSProperties}> = ({t, at, text, gap = 0.07, style}) => (
  <>{text.split(' ').map((w, i, a) => <Rise key={i} t={t} at={at + i * gap} style={style}>{w + (i < a.length - 1 ? ' ' : '')}</Rise>)}</>
);
/** a highlighter swipe behind a phrase */
export const Mark: React.FC<{t: number; at: number; children: React.ReactNode}> = ({t, at, children}) => {
  const k = p(t, at, at + 0.4, inOut);
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{position: 'absolute', left: -10, right: -10, top: '18%', bottom: '6%', background: C.b3, borderRadius: 6, transformOrigin: 'left', transform: `scaleX(${k}) skewX(-8deg)`, boxShadow: `0 0 30px rgba(57,125,255,${0.35 * k})`}} />
      <span style={{position: 'relative', color: k > 0.6 ? '#fff' : undefined}}>{children}</span>
    </span>
  );
};
/** a number that rolls with vertical motion blur while it changes */
export const Roll: React.FC<{v: number; dv: number; dec?: number; prefix?: string; suffix?: string; style?: React.CSSProperties}> = ({v, dv, dec = 0, prefix = '', suffix = '', style}) => {
  const b = Math.min(3, Math.round(Math.abs(dv) * 3));
  const txt = v.toLocaleString('en-GB', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  return <span style={{display: 'inline-block', fontVariantNumeric: 'tabular-nums', filter: b ? `url(#vb${b})` : undefined, ...style}}>{prefix}{txt}{suffix}</span>;
};

/* ---------------------------------------------------------------- the banner sky */
const GLINTS = range(46).map((i) => ({x: 30 + hash(i * 3.1) * 1020, y: 30 + hash(i * 7.7) * 1860, r: 1.3 + hash(i * 1.9) * 1.5, ph: hash(i * 5.3) * 6.28, sp: 0.6 + hash(i * 2.9) * 1.4, z: 0.3 + hash(i * 9.1) * 0.7, flare: hash(i * 4.2) > 0.84}));
/** The profile banner's night sky, full frame: navy haze (dark corners), two parallax star layers and twinkling glints.
 *  cam: the camera offset in px (parallax); glow: an optional Electric Blue bloom like the one behind the banner's crown. */
export const BannerSky: React.FC<{t: number; cam?: {x: number; y: number}; glow?: {x: number; y: number; r: number; a: number}}> = ({t, cam = {x: 0, y: 0}, glow}) => {
  const fx = -80 + Math.sin(t * 0.05) * 24 - cam.x * 0.12, fy = -150 - t * 1.4 - cam.y * 0.12;
  const nx = -80 + Math.sin(t * 0.05 + 1) * 34 - cam.x * 0.25, ny = -70 - t * 2.6 - cam.y * 0.25;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <Img src={staticFile('sky/haze.png')} style={{position: 'absolute', left: -80, top: -140, width: 1240, height: 2200}} />
      {glow && glow.a > 0.001 && <div style={{position: 'absolute', left: glow.x - glow.r, top: glow.y - glow.r, width: glow.r * 2, height: glow.r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(57,125,255,${0.34 * glow.a}) 0%, rgba(57,125,255,${0.13 * glow.a}) 38%, rgba(57,125,255,0) 70%)`}} />}
      <Img src={staticFile('sky/far.png')} style={{position: 'absolute', left: fx, top: fy, width: 1240, height: 2200}} />
      <Img src={staticFile('sky/near.png')} style={{position: 'absolute', left: nx, top: ny, width: 1240, height: 2200}} />
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
        <defs><radialGradient id="glint"><stop offset={0} stopColor="#fff" stopOpacity={1} /><stop offset={0.35} stopColor={C.star} stopOpacity={0.5} /><stop offset={1} stopColor={C.star} stopOpacity={0} /></radialGradient></defs>
        {GLINTS.map((g, i) => {
          const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * g.sp + g.ph));
          const x = g.x - cam.x * 0.25 * g.z, y = ((g.y - t * 2.6 * g.z - cam.y * 0.25 * g.z) % 1920 + 1920) % 1920;
          return (
            <g key={i} opacity={tw}>
              <circle cx={x} cy={y} r={g.r * 3.2} fill="url(#glint)" />
              <circle cx={x} cy={y} r={g.r * 0.62} fill="#fff" />
              {g.flare && <path d={`M${x},${y - g.r * 6} L${x + g.r * 0.5},${y} L${x},${y + g.r * 6} L${x - g.r * 0.5},${y} Z M${x - g.r * 6},${y} L${x},${y + g.r * 0.5} L${x + g.r * 6},${y} L${x},${y - g.r * 0.5} Z`} fill={C.star} opacity={0.75} />}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** The old posts' end card, exactly: the crown with its blue glow, Tk♛, MILLIONAIRE HABITS OS. Nothing else. */
export const CrownOutro: React.FC<{t: number; at: number}> = ({t, at}) => {
  if (t < at) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, at + 0.2, at + 1.0)}}>
      <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, at + 0.2, at + 2)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
      <div style={{fontFamily: OUTFIT, color: '#D9E3F2', fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
      <div style={{fontFamily: OUTFIT, color: '#8A96AD', fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
    </AbsoluteFill>
  );
};
