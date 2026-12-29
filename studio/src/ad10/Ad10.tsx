/**
 * AD 10 (v5, client: "a straightforward, high-converting advertisement… strong hook, clear value proposition, persuasive
 * messaging, an effective product showcase… selling the product over making the ad look overly branded").
 * THE INVISIBLE SKILL YOU'RE MISSING, voiced (Algenib) + light score, ~34 s, 1080x1920 60 fps.
 * Direct-response structure: hook (big caption) → the three rules everyone knows (a checklist that ticks) → "so why aren't
 * you doing it?" (the ticks go grey) → knowing vs following through (two bars: full vs nearly empty) → the product, big
 * and centred (the real cover) → three outcomes ticking in under it → CTA: cover + a "See Details" button.
 * Plain dark background, big readable captions with the spoken word lit, no decoration.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, expo, inOut, lerp, p, range, useReelFonts} from '../reel/kit';
import words from './words.json';

type Wd = [string, number, number];
const W = words as unknown as Wd[][];
export const VO_OFF = 0.4;
const wt = (l: number, i: number) => W[l][i][1] + VO_OFF - 0.04;
const we = (l: number) => W[l][W[l].length - 1][2] + VO_OFF;
const L = range(9).map((l) => wt(l, 0));
export const AD10_SECONDS = we(8) + 2.6;

const BLUE = C.b3;
const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const IW = 2875, IH = 1620; // the real cover (guide PDF page 1)

/* a caption: words appear as they are spoken; the word being said is lit blue, accent words stay blue */
const Caption: React.FC<{t: number; l: number; from?: number; to?: number; y: number; size?: number; out: number; acc?: number[]}> = ({t, l, from = 0, to, y, size = 96, out, acc = []}) => {
  const ws = W[l].slice(from, to ?? W[l].length);
  const at = wt(l, from);
  const o = 1 - p(t, out, out + 0.3, inOut);
  if (t < at - 0.05 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 64, right: 64, top: y, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.035em', color: '#fff', opacity: o, transform: `translateY(${-(1 - o) * 20}px)`}}>
      {ws.map(([w], k) => {
        const i = from + k, s = wt(l, i), e = W[l][i][2] + VO_OFF;
        const k1 = p(t, s, s + 0.16, expo);
        const live = t >= s && t < e + 0.08;
        return <span key={k} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k1, transform: `translateY(${(1 - k1) * 18}px) scale(${lerp(0.92, 1, k1)})`, color: acc.includes(i) || live ? BLUE : '#fff'}}>{w + (k < ws.length - 1 ? ' ' : '')}</span>;
      })}
    </div>
  );
};

const Tick: React.FC<{k: number; on: boolean; size?: number}> = ({k, on, size = 64}) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <circle cx={32} cy={32} r={29} fill={on ? BLUE : 'none'} stroke={on ? BLUE : C.grey} strokeWidth={3} />
    <path d="M18 33 L28 43 L47 22" fill="none" stroke={on ? '#fff' : C.grey} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - k)} />
  </svg>
);

/* the cover as a product: soft shadow, slight 3D tilt, a floor glow */
const Cover: React.FC<{x: number; y: number; w: number; o: number; tilt?: number}> = ({x, y, w, o, tilt = 0}) => {
  const h = w * IH / IW;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, perspective: 1600}}>
      <div style={{position: 'absolute', left: '8%', right: '8%', bottom: -h * 0.16, height: h * 0.2, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(57,125,255,.35), transparent)', filter: 'blur(10px)'}} />
      <Img src={staticFile('ad10/cover.jpg')} style={{width: w, height: h, borderRadius: 14, display: 'block', transform: `rotateY(${tilt}deg) rotateX(${tilt * 0.25}deg)`,
        boxShadow: '0 40px 90px rgba(0,0,0,.7), 0 0 0 1px rgba(201,209,222,.18)'}} />
    </div>
  );
};

export const Ad10: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  /* checklist (line 1, greyed on line 2, gone on line 3) */
  const RULES: [string, number][] = [['Spend less than you earn', 0], ['Invest the difference', 5], ['Leave it alone', 8]];
  const listOut = p(t, L[3] - 0.3, L[3], inOut);
  const grey = p(t, wt(2, 1), wt(2, 1) + 0.4, inOut);

  /* knowing vs following through (line 3) */
  const barsIn = p(t, L[3] - 0.1, L[3] + 0.3, expo) * (1 - p(t, L[4] - 0.35, L[4] - 0.05, inOut));
  const kFill = p(t, wt(3, 0), wt(3, 0) + 0.8, inOut);
  const fFill = p(t, wt(3, 5), wt(3, 5) + 1.0, inOut) * 0.14;

  /* the product */
  const coverIn = p(t, L[4] - 0.1, L[4] + 0.6, expo);
  const toTop = p(t, L[5] - 0.4, L[5] + 0.2, inOut);
  const toCta = p(t, L[8] - 0.45, L[8] + 0.15, inOut);
  const cw = lerp(lerp(920, 700, toTop), 860, toCta);
  const cy = lerp(lerp(900, 560, toTop), 780, toCta);
  const coverTilt = lerp(-10, 0, coverIn) + Math.sin(t * 0.6) * 1.2;

  /* outcomes (lines 5–7) */
  const OUT: [string, number][] = [['Stop restarting every Monday', 5], ['Act on your plan, even when you don’t feel like it', 6], ['Get results from what you already know', 7]];
  const outsOut = p(t, L[8] - 0.45, L[8] - 0.1, inOut);

  const btn = p(t, L[8] + 0.05, L[8] + 0.5, expo);
  const press = Math.sin(Math.PI * p(t, wt(8, 1), wt(8, 1) + 0.25));
  const fadeEnd = p(t, AD10_SECONDS - 0.6, AD10_SECONDS, inOut);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden', fontFamily: SANS}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 45% at 50% 42%, #141a26 0%, rgba(9,11,16,0) 70%)'}} />

      {/* 1 · hook */}
      <Caption t={t} l={0} y={820} size={118} out={L[1] - 0.3} acc={[5, 6]} />

      {/* 2 · the three rules everyone knows */}
      {t > L[1] - 0.2 && listOut < 1 && (
        <div style={{position: 'absolute', left: 120, right: 100, top: 760, opacity: 1 - listOut}}>
          {RULES.map(([txt, wi], i) => {
            const k = p(t, wt(1, wi), wt(1, wi) + 0.35, expo);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 34, height: 150, opacity: k, transform: `translateX(${(1 - k) * -40}px)`}}>
                <Tick k={p(t, wt(1, wi) + 0.15, wt(1, wi) + 0.5)} on={grey < 0.5} />
                <div style={{fontSize: 66, fontWeight: 600, letterSpacing: '-0.03em', color: grey > 0.5 ? C.grey : '#fff', textDecoration: grey > 0.5 ? 'line-through' : 'none', textDecorationThickness: 4}}>{txt}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3 · the question */}
      <Caption t={t} l={2} y={330} size={104} out={L[3] - 0.3} acc={[2, 3, 4]} />

      {/* 4 · knowing vs following through */}
      {barsIn > 0.01 && (
        <div style={{position: 'absolute', left: 120, right: 120, top: 880, opacity: barsIn, transform: `translateY(${(1 - barsIn) * 40}px)`}}>
          {([['Knowing', kFill, C.line], ['Following through', fFill, BLUE]] as [string, number, string][]).map(([lab, f, col], i) => (
            <div key={i} style={{marginBottom: 90}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 52, fontWeight: 600, color: '#fff', marginBottom: 22, letterSpacing: '-0.02em'}}>
                <span>{lab}</span><span style={{fontWeight: 300, color: col}}>{Math.round(f * 100)}%</span>
              </div>
              <div style={{height: 34, borderRadius: 17, background: C.deep}}><div style={{width: `${f * 100}%`, height: '100%', borderRadius: 17, background: col, boxShadow: i ? '0 0 30px rgba(57,125,255,.6)' : undefined}} /></div>
            </div>
          ))}
        </div>
      )}
      <Caption t={t} l={3} y={330} size={92} out={L[4] - 0.3} acc={[5, 6]} />

      {/* 5 · the product */}
      {coverIn > 0.01 && <Cover x={540} y={cy} w={cw} o={coverIn * (1 - fadeEnd)} tilt={coverTilt} />}
      <Caption t={t} l={4} y={1340} size={84} out={L[5] - 0.3} acc={[1, 2, 3, 4]} />

      {/* 6 · three outcomes */}
      {t > L[5] - 0.2 && outsOut < 1 && (
        <div style={{position: 'absolute', left: 90, right: 80, top: 940, opacity: 1 - outsOut}}>
          {OUT.map(([txt, l], i) => {
            const k = p(t, L[l] - 0.05, L[l] + 0.35, expo);
            const now = t >= L[l] && t < (l < 7 ? L[l + 1] : L[8]);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, minHeight: 190, opacity: k * (now ? 1 : 0.55), transform: `translateY(${(1 - k) * 30}px)`}}>
                <div style={{flex: 'none'}}><Tick k={p(t, L[l] + 0.2, L[l] + 0.55)} on size={72} /></div>
                <div style={{fontSize: 60, fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.03em', color: '#fff'}}>{txt}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7 · CTA */}
      {btn > 0.01 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 58, fontWeight: 600, letterSpacing: '-0.025em', color: '#fff', opacity: btn * (1 - fadeEnd)}}>
            The Invisible Skill You&rsquo;re Missing
          </div>
          <div style={{position: 'absolute', left: 190, right: 190, top: 1300, height: 150, borderRadius: 75, background: BLUE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 62, fontWeight: 700, letterSpacing: '-0.02em', opacity: btn * (1 - fadeEnd), transform: `translateY(${(1 - btn) * 40}px) scale(${1 - 0.03 * press})`, boxShadow: '0 20px 60px rgba(57,125,255,.45)'}}>
            See Details &rarr;
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', fontSize: 44, fontWeight: 500, color: C.line, opacity: btn * (1 - fadeEnd)}}>Click See Details.</div>
        </>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad10;
