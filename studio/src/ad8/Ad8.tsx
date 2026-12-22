/**
 * AD 8 · MILLIONAIRE MINDSET (free guide), music only, ~21 s, 1080x1920 60 fps.
 * One connected story: a plain hook written on the banner sky → the guide itself as a real book (Higgsfield product
 * still, brand palette) rising out of depth → three real pages of the guide floating forward in soft 3D, one idea each
 * → back to the book, "10 pages. Free." → "Click Learn More." (ad CTA rule: nothing after it).
 * One gliding camera on the LiveSky, focus pulls between scenes, no people. Score: tools/soundtrack_ad8.py.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LiveSky, Words, inOut, kv, lerp, p, tiltCss, useReelFonts} from '../reel/kit';

/* keep in sync with tools/soundtrack_ad8.py */
export const T = {hook1: 0.35, hook2: 2.85, book: 5.3, title: 6.3, pages: 9.9, page2: 11.8, page3: 13.7, free: 15.7, cta: 18.3, end: 21.6};
export const AD8_SECONDS = T.end;

const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const H: React.CSSProperties = {fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.035em', color: '#fff', lineHeight: 1.02};
const BLUE: React.CSSProperties = {color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.55)'};

/** a headline written word by word, with an optional blue accent tail */
const Line: React.FC<{t: number; at: number; out: number; text: string; accent?: string; y: number; size?: number}> = ({t, at, out, text, accent, y, size = 84}) => {
  const o = 1 - p(t, out, out + 0.4, inOut);
  if (t < at - 0.05 || o <= 0) return null;
  const n = text.split(' ').length;
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: y, textAlign: 'center', ...H, fontSize: size, opacity: o, filter: o < 1 ? `blur(${(1 - o) * 12}px)` : undefined, transform: `translateY(${-(1 - o) * 30}px)`}}>
      <Words t={t} at={at} text={text} gap={0.075} />
      {accent && <> <Words t={t} at={at + n * 0.075 + 0.05} text={accent} gap={0.075} style={BLUE} /></>}
    </div>
  );
};

const PAGES = [
  {src: 'ad8/p-longterm.jpg', at: T.pages, label: 'Think', accent: 'long-term.'},
  {src: 'ad8/p-opps.jpg', at: T.page2, label: 'Spot', accent: 'opportunities.'},
  {src: 'ad8/p-wealth.jpg', at: T.page3, label: 'Build wealth,', accent: 'not just income.'},
];

export const Ad8: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  /* the one camera: a slow downward glide through the sky, pushing forward at each reveal */
  const cam = (tt: number) => ({x: kv(tt, [[0, 0], [T.book, 60], [T.pages, -80], [T.free, 40], [T.end, 0]]), y: kv(tt, [[0, 0], [T.book, 420], [T.pages, 700], [T.free, 980], [T.end, 1200]]), z: kv(tt, [[0, 0], [T.book - 0.4, 0], [T.book + 0.8, 0.5], [T.pages, 0.6], [T.pages + 0.8, 1.1], [T.free, 1.2], [T.free + 0.8, 1.6], [T.end, 1.8]])});

  /* the book: rises out of a focus pull, breathes forward, steps back while the pages come through, returns, then recedes behind the CTA */
  const bIn = p(t, T.book, T.book + 1.1);
  const bScale = kv(t, [[T.book, 1.22], [T.book + 1.1, 1.0], [T.pages - 0.3, 1.06], [T.pages + 0.6, 0.62], [T.free - 0.4, 0.62], [T.free + 0.5, 0.98], [T.cta - 0.2, 1.02], [T.cta + 0.7, 0.8], [T.end, 0.84]]);
  const bY = kv(t, [[T.book, 1040], [T.book + 1.1, 1010], [T.pages - 0.3, 1000], [T.pages + 0.6, 1040], [T.free - 0.4, 1040], [T.free + 0.5, 1030], [T.cta - 0.2, 1030], [T.cta + 0.7, 1090]]);
  const bDim = kv(t, [[T.pages - 0.3, 1], [T.pages + 0.6, 0.28], [T.free - 0.4, 0.28], [T.free + 0.5, 1], [T.cta - 0.2, 1], [T.cta + 0.7, 0.42]]);
  const ctaFade = p(t, T.cta - 0.1, T.cta + 0.8, inOut); // the book steps back out of the way of the CTA
  const bBlur = (1 - bIn) * 26 + (1 - bDim) * 10 + ctaFade * 14;

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={t} cam={cam} glow={{x: 540, y: bY - 60, r: 620, a: 0.55 * bIn * bDim}} />

      {/* the book (Higgsfield product still), its own dark sky faded into ours */}
      {t >= T.book - 0.05 && (
        <div style={{position: 'absolute', left: 540 - 650, top: bY - 812, width: 1300, height: 1625, opacity: bIn * (0.25 + 0.75 * bDim) * (1 - 0.88 * ctaFade), transform: `scale(${bScale})`, filter: bBlur > 0.3 ? `blur(${bBlur}px)` : undefined,
          WebkitMaskImage: 'radial-gradient(ellipse 46% 44% at 50% 52%, #000 62%, transparent 100%)', maskImage: 'radial-gradient(ellipse 46% 44% at 50% 52%, #000 62%, transparent 100%)'}}>
          <Img src={staticFile('ad8/book.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      )}

      {/* the pages: each floats forward out of depth in a soft tilt, then steps back up and away for the next */}
      {PAGES.map((pg, i) => {
        const next = i < 2 ? PAGES[i + 1].at : T.free - 0.3;
        if (t < pg.at - 0.1 || t > next + 0.9) return null;
        const k = p(t, pg.at, pg.at + 0.9), away = p(t, next - 0.15, next + 0.7, inOut);
        const z = lerp(0.55, 1, k) * (1 - 0.35 * away);
        const y = lerp(1180, 1010, k) - 340 * away;
        const ry = lerp(i % 2 ? -18 : 18, i % 2 ? -6 : 6, k) + 8 * away * (i % 2 ? -1 : 1);
        const op = k * (1 - away);
        return (
          <div key={i} style={{position: 'absolute', left: 540 - 470, top: y - 265, width: 940, height: 530, opacity: op, transform: `${tiltCss(lerp(10, 4, k), ry, i % 2 ? 1.5 : -1.5)} scale(${z})`, filter: k < 1 || away > 0 ? `blur(${(1 - k) * 18 + away * 10}px)` : undefined,
            borderRadius: 18, overflow: 'hidden', boxShadow: `0 60px 120px rgba(0,0,0,.75), 0 0 0 1px rgba(141,181,255,.28), 0 0 90px rgba(57,125,255,${0.25 * op})`}}>
            <Img src={staticFile(pg.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}

      {/* headlines (top third), written by the light word by word */}
      <Line t={t} at={T.hook1} out={T.hook2 - 0.35} text="Most people try to earn their way to" accent="wealth." y={760} size={92} />
      <Line t={t} at={T.hook2} out={T.book + 0.2} text="But wealth starts" accent="in your mind." y={780} size={104} />
      <Line t={t} at={T.title} out={T.pages - 0.3} text="Millionaire Mindset." accent="Free." y={250} size={84} />
      {PAGES.map((pg, i) => <Line key={i} t={t} at={pg.at + 0.25} out={(i < 2 ? PAGES[i + 1].at : T.free - 0.3) - 0.25} text={pg.label} accent={pg.accent} y={360} size={88} />)}
      <Line t={t} at={T.free + 0.2} out={T.cta - 0.3} text="10 pages." accent="Free to download." y={250} size={84} />

      {/* CTA: the only thing after it is the hold */}
      {t >= T.cta && (() => {
        const k = p(t, T.cta + 0.1, T.cta + 0.9);
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 140}}>
            <Img src={staticFile('quiet2/crown.png')} style={{width: 150, height: 150, objectFit: 'contain', opacity: k, transform: `scale(${0.9 + 0.1 * k})`, filter: 'drop-shadow(0 0 30px rgba(57,125,255,.5))'}} />
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 22, letterSpacing: '0.42em', color: '#8A96AD', marginTop: 14, opacity: k}}>MILLIONAIRE HABITS OS</div>
            <div style={{...H, fontSize: 112, marginTop: 60, textAlign: 'center'}}>
              <Words t={t} at={T.cta + 0.35} text="Click" gap={0.08} />{' '}
              <Words t={t} at={T.cta + 0.45} text="Learn More." gap={0.08} style={BLUE} />
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* a gentle fade at the very end only */}
      <AbsoluteFill style={{background: '#000', opacity: p(t, T.end - 0.5, T.end, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad8;
