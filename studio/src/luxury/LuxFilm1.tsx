/**
 * LUXURY FILM 01 · "Discipline is the rarest luxury." (client, 8 Dec 2026: "genuinely premium, luxurious, visually
 * striking … like a world-class luxury brand, not a generic template").
 * Photoreal Cycles hero shots (tools/blender/lux_film.py): a platinum watch movement, a coin landing on its stack, coin
 * stacks doubling 1→32, a black brushed-metal member card. Remotion adds the luxury typography (Bodoni caps with wide
 * tracking that settle out of a blur, a silver light sweep), fluid dissolves, grain, vignette, edge stars and the resolve
 * on the current crown public/quiet2/crown.png. Music + sound design only (tools/soundtrack_lux1.py). 24 fps, house palette.
 * Frames: out/luxury/frames/<shot>/ upscaled into public/luxury/seq/<shot>/ (see tools/lux_prep.sh).
 */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

export const LUX1_FPS = 24;
export const LUX1_SECONDS = 23.5;
const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
const SERIF = '"BodoniLX", "Bodoni Moda", Georgia, serif';
const GARA = '"CormorantLX", "Cormorant Garamond", Georgia, serif';
const SANS = '"Outfit", Helvetica, Arial, sans-serif';
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const p = (t: number, a: number, b: number, e: (x: number) => number = ease) => e(clamp((t - a) / (b - a)));
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------------------------------------------------------------- the cut list (frames at 24 fps) */
const XF = 8; // dissolve length
const SHOTS = [
  {id: 'movement', start: 0, from: 1, len: 66},
  {id: 'movement', start: 58, from: 84, len: 67},
  {id: 'coin', start: 117, from: 1, len: 90},
  {id: 'stacks', start: 199, from: 1, len: 90},
  {id: 'card', start: 281, from: 1, len: 90},
];
const WORDS = 15.4; // "Discipline is the rarest luxury." on black
const CROWN = 18.8; // the resolve

/* ---------------------------------------------------------------- one line of luxury type: it settles out of a blur while
   its tracking closes in, then a silver light sweeps across it */
const Line: React.FC<{t: number; at: number; out: number; text: string; italic?: boolean; size: number; top: number; track?: number}> = ({t, at, out, text, italic, size, top, track = 0.3}) => {
  const k = p(t, at, at + 1.1);
  const o = Math.min(k, 1 - p(t, out - 0.45, out, inOut));
  if (o <= 0.001) return null;
  const sweep = p(t, at + 0.5, at + 2.2, inOut);
  const ls = italic ? 0.01 : track + (1 - k) * 0.22;
  return (
    <div style={{position: 'absolute', top, left: 0, width: 1080, textAlign: 'center', opacity: o, filter: `blur(${(1 - k) * 16 + (1 - o) * 10}px) drop-shadow(0 0 22px rgba(9,11,16,.85))`, transform: `translateY(${(1 - k) * 14}px)`}}>
      <span style={{fontFamily: italic ? GARA : SERIF, fontStyle: italic ? 'italic' : 'normal', fontWeight: 500, fontSize: size, letterSpacing: `${ls}em`, paddingLeft: italic ? 0 : `${ls}em`, whiteSpace: 'nowrap',
        backgroundImage: `linear-gradient(100deg, ${C.line} 0%, ${C.line} 38%, #ffffff 48%, ${C.card} 52%, ${C.line} 62%, ${C.line} 100%)`, backgroundSize: '320% 100%', backgroundPosition: `${100 - sweep * 100}% 0`,
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>{text}</span>
    </div>
  );
};

/* ---------------------------------------------------------------- the frame */
export const LuxFilm1: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const L: [string, string, string][] = [['BodoniLX', 'bodoni-moda-latin-500-normal.woff', 'normal'], ['CormorantLX', 'cormorant-garamond-latin-300-italic.woff', 'italic'], ['CormorantLX', 'cormorant-garamond-latin-500-normal.woff', 'normal']];
    const o = [...L.map(([n, file, st]) => new FontFace(n, `url(${staticFile('brandfilm/' + file)})`, {style: st})), new FontFace('Outfit', `url(${staticFile('fonts3d/Outfit_700Bold.ttf')})`, {weight: '700'})];
    Promise.all(o.map((x) => x.load().then((ff) => (document as any).fonts.add(ff)))).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);

  /* the end: black, a thin horizon of blue light, the words, then the crown */
  const endOn = p(t, (SHOTS[4].start + SHOTS[4].len - XF) / fps, (SHOTS[4].start + SHOTS[4].len) / fps, inOut);
  const hz = endOn * (0.75 + 0.25 * p(t, CROWN - 0.6, CROWN + 1.4)) * (0.9 + 0.1 * Math.sin(t * 0.9));
  const cr = p(t, CROWN, CROWN + 1.6);
  const crSweep = p(t, CROWN + 0.9, CROWN + 2.6, inOut);
  const drift = (t - WORDS) * 4; // the end card keeps gliding

  /* brand stars, kept to the edges and quiet */
  const STARS = range(26).map((i) => { const x = hash(i * 1.7), y = hash(i * 3.3); const xx = x < 0.5 ? x * 0.2 : 1 - (1 - x) * 0.2; return {x: xx * 1080, y: 120 + y * 1680, r: 0.7 + hash(i * 7.1) * 1.3, ph: hash(i) * 6.28, sp: hash(i * 2.2) > 0.75}; });

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* ---------------- the photoreal shots, each dissolving in over the last */}
      {SHOTS.map((s, i) => {
        if (f < s.start || f > s.start + s.len - 1 + (i === SHOTS.length - 1 ? 0 : XF)) return null;
        const cf = Math.min(s.from + s.len - 1, s.from + (f - s.start));
        const fin = i === 0 ? p(f, 0, 12, inOut) : p(f, s.start, s.start + XF, inOut);
        return (
          <AbsoluteFill key={i} style={{opacity: fin, filter: fin < 1 ? `blur(${(1 - fin) * 10}px) brightness(${1 + (1 - fin) * 0.35})` : undefined}}>
            <Img src={staticFile(`luxury/seq/${s.id}/${String(cf).padStart(5, '0')}.jpg`)} style={{width: 1080, height: 1920}} />
          </AbsoluteFill>
        );
      })}

      {/* a soft dark scrim at the top so the words sit on shadow, never on metal */}
      <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(5,6,9,.78) 0px, rgba(5,6,9,.45) 420px, rgba(5,6,9,0) 760px)'}} />

      {/* ---------------- the end card ground: black with a thin horizon of light */}
      {endOn > 0.001 && (
        <AbsoluteFill style={{opacity: endOn}}>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute'}}>
            <defs>
              <radialGradient id="lxhz" cx="50%" cy="50%" r="50%"><stop offset={0} stopColor={C.glow} stopOpacity={0.9} /><stop offset={0.25} stopColor={C.b3} stopOpacity={0.55} /><stop offset={0.7} stopColor={C.b3} stopOpacity={0.08} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
              <linearGradient id="lxfl" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor={C.navy} stopOpacity={1} /><stop offset={1} stopColor="#000" stopOpacity={1} /></linearGradient>
              <filter id="lxs"><feGaussianBlur stdDeviation={26} /></filter>
            </defs>
            <rect width={1080} height={1920} fill={C.bg} />
            <rect y={1420} width={1080} height={500} fill="url(#lxfl)" />
            <g opacity={hz} filter="url(#lxs)"><ellipse cx={540 + Math.sin(t * 0.4) * 30} cy={1420} rx={720} ry={120} fill="url(#lxhz)" /></g>
            <line x1={60} y1={1420} x2={1020} y2={1420} stroke={C.glow} strokeWidth={1.5} opacity={0.55 * hz} />
            <line x1={300} y1={1420} x2={780} y2={1420} stroke="#fff" strokeWidth={2} opacity={0.5 * hz} />
          </svg>
        </AbsoluteFill>
      )}

      {/* ---------------- words (each line says one plain thing) */}
      <Line t={t} at={0.45} out={4.55} text="WEALTH IS BUILT" size={66} top={250} />
      <Line t={t} at={2.75} out={4.55} text="where no one is watching." italic size={76} top={348} />
      <Line t={t} at={5.55} out={8.05} text="ONE SMALL ACT." size={66} top={250} />
      <Line t={t} at={8.95} out={11.45} text="REPEATED" size={66} top={250} />
      <Line t={t} at={9.75} out={11.45} text="for years." italic size={76} top={348} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-drift * 0.6}px)`}}>
        <Line t={t} at={WORDS} out={CROWN - 0.25} text="DISCIPLINE" size={92} top={760} track={0.26} />
        <Line t={t} at={WORDS + 0.85} out={CROWN - 0.25} text="is the rarest luxury." italic size={78} top={890} />
      </div>

      {/* ---------------- the resolve: the current crown with a silver sweep across it */}
      {cr > 0.001 && (
        <AbsoluteFill style={{opacity: cr, filter: cr < 1 ? `blur(${(1 - cr) * 18}px)` : undefined, transform: `translateY(${(1 - cr) * 20 - (t - CROWN) * 3}px)`}}>
          <div style={{position: 'absolute', left: 540 - 190, top: 560, width: 380, height: 380}}>
            <Img src={staticFile('quiet2/crown.png')} style={{width: 380, height: 380, filter: 'drop-shadow(0 0 44px rgba(57,125,255,.5))'}} />
            <div style={{position: 'absolute', inset: 0, WebkitMaskImage: `url(${staticFile('quiet2/crown.png')})`, maskImage: `url(${staticFile('quiet2/crown.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
              background: `linear-gradient(105deg, transparent ${crSweep * 140 - 40}%, rgba(255,255,255,.85) ${crSweep * 140 - 25}%, transparent ${crSweep * 140 - 10}%)`, mixBlendMode: 'screen'}} />
          </div>
          <div style={{position: 'absolute', top: 1010, width: 1080, textAlign: 'center', fontFamily: SERIF, fontWeight: 500, fontSize: 50, letterSpacing: '0.3em', paddingLeft: '0.3em', color: C.star, opacity: p(t, CROWN + 0.6, CROWN + 1.7)}}>MILLIONAIRE HABITS OS</div>
          <div style={{position: 'absolute', top: 1100, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, opacity: p(t, CROWN + 1.2, CROWN + 2.3)}}>
            <div style={{width: 56, height: 1.5, background: C.b3}} />
            <div style={{fontFamily: GARA, fontStyle: 'italic', fontWeight: 300, fontSize: 48, color: C.line}}>Engineer your own greatness.</div>
            <div style={{width: 56, height: 1.5, background: C.b3}} />
          </div>
          <div style={{position: 'absolute', top: 1230, width: 1080, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.star, opacity: 0.75 * p(t, CROWN + 1.8, CROWN + 2.8)}}>Tk♛</div>
        </AbsoluteFill>
      )}

      {/* ---------------- brand stars at the edges, grain, vignette */}
      <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', pointerEvents: 'none'}}>
        <defs>
          <radialGradient id="lxvig" cx="50%" cy="50%" r="75%"><stop offset={0.5} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.6} /></radialGradient>
          <filter id="lxgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} /><feColorMatrix type="saturate" values="0" /></filter>
        </defs>
        {STARS.map((s, i) => { const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.6 + (i % 5) * 0.2) + s.ph)); return s.sp
          ? <path key={i} d={`M${s.x},${s.y - s.r * 5} L${s.x + s.r},${s.y} L${s.x},${s.y + s.r * 5} L${s.x - s.r},${s.y} Z M${s.x - s.r * 5},${s.y} L${s.x},${s.y + s.r} L${s.x + s.r * 5},${s.y} L${s.x},${s.y - s.r} Z`} fill={C.star} opacity={tw * 0.6} />
          : <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.75} fill={i % 4 ? C.star : C.glow} opacity={tw * 0.35} />; })}
        <rect width={1080} height={1920} fill="url(#lxvig)" />
        <rect width={1080} height={1920} filter="url(#lxgrain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: p(t, LUX1_SECONDS - 1.2, LUX1_SECONDS - 0.1, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
