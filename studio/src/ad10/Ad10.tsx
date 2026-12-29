/**
 * AD 10 (v2, client: "use the actual product cover page as the main visual, keep everything minimal") · THE INVISIBLE SKILL YOU'RE MISSING, voiced (Algenib) + score, ~35 s, 1080x1920 60 fps.
 * The cover is the only visual: the camera climbs inside its illustration (clouds -> mountain -> summit and moon) while the
 * doubt and the turn are said, dims on "nothing has changed", lifts at the summit, then the window opens out into the whole
 * cover on "This is The Invisible Skill You're Missing", which floats on the banner sky with a slow push-in through the
 * outcome lines -> crown + "Click See Details." (nothing after it). Score: tools/soundtrack_ad10.py.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LiveSky, Rise, inOut, kv, lerp, p, range, useReelFonts} from '../reel/kit';
import words from './words.json';

type Wd = [string, number, number];
const W = words as unknown as Wd[][];
export const VO_OFF = 0.4;
const wt = (l: number, i: number) => W[l][i][1] + VO_OFF - 0.06;
const we = (l: number) => W[l][W[l].length - 1][2] + VO_OFF;
const L = range(9).map((l) => wt(l, 0));
export const AD10_SECONDS = we(8) + 2.6;
const END = AD10_SECONDS;

const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const H: React.CSSProperties = {fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.035em', color: '#fff', lineHeight: 1.04};
const BLUE: React.CSSProperties = {color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.6)'};

type Part = [string, number, boolean?];
const Line: React.FC<{t: number; l: number; parts: Part[]; out: number; y: number; size?: number; sub?: boolean}> = ({t, l, parts, out, y, size = 88, sub}) => {
  const at = wt(l, parts[0][1]);
  const o = 1 - p(t, out, out + 0.45, inOut);
  if (t < at - 0.05 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', ...H, fontSize: size, ...(sub ? {fontWeight: 500, color: C.line, letterSpacing: '-0.02em'} : {}),
      opacity: o, filter: o < 1 ? `blur(${(1 - o) * 12}px)` : undefined, transform: `translateY(${-(1 - o) * 26}px)`}}>
      {parts.map(([w, i, acc], k) => <Rise key={k} t={t} at={wt(l, i)} dur={0.38} style={acc ? BLUE : undefined}>{w + (k < parts.length - 1 ? ' ' : '')}</Rise>)}
    </div>
  );
};

/* the real cover page (guides PDF page 1, 2875x1620). Its illustration fills x 0..1077. */
const IW = 2875, IH = 1620;
/* the window: a tall frame onto the cover's illustration (stars stay visible around it), which becomes the whole cover card */
const FULL = {x: 56, y: 56, w: 968, h: 1808, r: 30};
const CARD = {x: 70, y: 1080 - 264, w: 940, h: 529.6, r: 16};

export const Ad10: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  /* the climb: inside the illustration the camera rises from the clouds at the foot of the mountain to the summit and the moon */
  const sA = kv(t, [[0, 1.62], [L[3], 1.5], [L[5] - 0.2, 1.38]]);
  const climb = kv(t, [[0, 0], [L[1], 0.22], [L[2], 0.32], [L[3], 0.55], [L[4], 0.78], [L[5] - 0.2, 1]], (x) => x);
  const fx = 560; // centre of the mountain in image pixels
  const axL = FULL.x + FULL.w / 2 - fx * sA;
  const axT = FULL.y - (IH * sA - FULL.h) * (1 - climb);

  /* the reveal: the window opens out into the whole cover, which then floats on the sky */
  const rev = p(t, L[5] - 0.25, L[5] + 1.5, inOut);
  const push = p(t, L[6], L[8], (x) => x); // a slow push-in while the outcome is said
  const out = p(t, L[8] - 0.5, L[8] + 0.5, inOut);
  const sC = (CARD.w / IW) * (1 + 0.07 * push);
  const lerpW = (a: number, b: number) => lerp(a, b, rev);
  const win = {x: lerpW(FULL.x, CARD.x - (CARD.w * 0.07 * push) / 2), y: lerpW(FULL.y, CARD.y - (CARD.h * 0.07 * push) / 2), w: lerpW(FULL.w, CARD.w * (1 + 0.07 * push)), h: lerpW(FULL.h, CARD.h * (1 + 0.07 * push)), r: lerpW(FULL.r, CARD.r)};
  const sc = Math.exp(lerp(Math.log(sA), Math.log(sC), rev));
  const imL = lerp(axL - FULL.x, 0, rev), imT = lerp(axT - FULL.y, 0, rev);

  /* light: dims on "nothing has changed", lifts at the summit, brightest on the reveal */
  const dim = p(t, L[2], L[2] + 1.2, inOut) * (1 - p(t, L[4] - 0.2, L[4] + 0.8, inOut));
  const bright = 0.78 - 0.3 * dim + 0.22 * p(t, L[4], L[5]);
  const shade = 1 - rev; // the top shade keeps the headlines clear over the illustration
  const glowA = 0.15 + 0.55 * rev * (1 - out) + 0.15 * push;

  const cam = (tt: number) => ({x: kv(tt, [[0, 0], [END, 30]]), y: kv(tt, [[0, 0], [END, 900]]), z: kv(tt, [[0, 0], [L[5], 0.5], [END, 1.2]])});

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={t} cam={cam} glow={{x: 540, y: 1080, r: 720, a: glowA}} />

      {/* the cover */}
      {out < 1 && (
        <div style={{position: 'absolute', left: win.x, top: win.y, width: win.w, height: win.h, borderRadius: win.r, overflow: 'hidden', opacity: 1 - out,
          transform: `translateY(${-60 * out}px) scale(${1 - 0.08 * out})`, filter: out > 0 ? `blur(${out * 16}px)` : undefined,
          boxShadow: `0 60px 140px rgba(0,0,0,.8), 0 0 0 1px rgba(141,181,255,${0.18 + 0.12 * rev}), 0 0 ${120 * rev}px rgba(57,125,255,${0.35 * rev})`}}>
          <Img src={staticFile('ad10/cover.jpg')} style={{position: 'absolute', left: imL, top: imT, width: IW * sc, height: IH * sc, maxWidth: 'none', filter: `brightness(${lerp(bright, 1, rev)})`}} />
          {shade > 0.01 && <div style={{position: 'absolute', inset: 0, opacity: shade, background: 'linear-gradient(180deg, rgba(9,11,16,.92) 0%, rgba(9,11,16,.6) 30%, rgba(9,11,16,0) 52%)'}} />}
        </div>
      )}

      {/* headlines, written word by word as they are said */}
      <Line t={t} l={0} parts={[['You', 0], ["don't", 1], ['have', 2], ['an', 3], ['information', 4], ['problem.', 5]]} out={L[1] - 0.3} y={260} size={78} />
      <Line t={t} l={1} parts={[['You', 0], ['have', 1], ['a', 2], ['follow-through', 3, true], ['problem.', 4, true]]} out={L[2] - 0.35} y={260} size={82} />
      <Line t={t} l={2} parts={[['Investors', 2], ['earn', 3], ['less', 4, true], ['than', 5, true], ['the', 6], ['funds', 7], ['they', 8], ['own.', 9]]} out={L[3] - 0.3} y={260} size={80} />
      <Line t={t} l={3} parts={[['Buy', 1], ['when', 2], ['it', 3], ['feels', 4], ['safe.', 5, true]]} out={L[4] - 0.35} y={240} size={84} />
      <Line t={t} l={3} parts={[['Sell', 7], ['when', 8], ['it', 9], ['feels', 10], ['scary.', 11, true]]} out={L[4] - 0.35} y={340} size={84} />
      <Line t={t} l={4} parts={[['Compounding', 0], ['rewards', 5], ['uninterrupted', 6, true], ['time.', 7, true]]} out={L[5] - 0.35} y={250} size={80} />
      <Line t={t} l={5} parts={[['This', 0], ['is', 1], ['The', 2, true], ['Invisible', 3, true], ['Skill', 4, true], ["You're", 5, true], ['Missing.', 6, true]]} out={L[6] - 0.35} y={420} size={80} />
      <Line t={t} l={6} parts={[['Holding', 0], ['the', 1], ['plan', 2]]} out={L[7] - 0.35} y={420} size={86} />
      <Line t={t} l={6} parts={[['when', 3], ['every', 4], ['instinct', 5, true], ['says', 6, true], ['change', 7, true], ['it.', 8, true]]} out={L[7] - 0.35} y={520} size={70} sub />
      <Line t={t} l={7} parts={[['Knowledge', 0], ['is', 1], ['cheap.', 2]]} out={L[8] - 0.4} y={420} size={86} />
      <Line t={t} l={7} parts={[['Follow-through', 3, true], ['is', 4], ['the', 5], ['scarce', 6, true], ['asset.', 7, true]]} out={L[8] - 0.4} y={524} size={76} />

      {/* CTA: the only thing after it is the hold */}
      {t >= L[8] - 0.4 && (() => {
        const k = p(t, L[8] - 0.3, L[8] + 0.6);
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 140}}>
            <svg width={1080} height={400} style={{position: 'absolute', top: 640, opacity: k * 0.9}}>
              <ellipse cx={540} cy={200} rx={330 * (0.85 + 0.15 * k)} ry={80} fill="none" stroke="#8DB5FF" strokeOpacity={0.2} />
              <ellipse cx={540} cy={200} rx={430 * (0.85 + 0.15 * k)} ry={110} fill="none" stroke="#8DB5FF" strokeOpacity={0.1} />
            </svg>
            <Img src={staticFile('quiet2/crown.png')} style={{width: 260, height: 260, objectFit: 'contain', opacity: k, transform: `scale(${0.9 + 0.1 * k})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.6))'}} />
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 24, letterSpacing: '0.42em', color: '#8A96AD', marginTop: 18, opacity: k}}>MILLIONAIRE HABITS OS</div>
            <div style={{...H, fontSize: 116, marginTop: 70, textAlign: 'center'}}>
              <Rise t={t} at={wt(8, 0)} dur={0.38}>{'Click '}</Rise>
              <Rise t={t} at={wt(8, 1)} dur={0.38} style={BLUE}>{'See '}</Rise><Rise t={t} at={wt(8, 2)} dur={0.38} style={BLUE}>{'Details.'}</Rise>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* a gentle fade at the very end */}
      <AbsoluteFill style={{background: '#000', opacity: p(t, END - 0.5, END, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad10;
