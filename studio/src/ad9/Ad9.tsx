/**
 * AD 9 · CONFIDENCE ACCELERATOR, voiced (Algenib) + score, ~31.5 s, 1080x1920 60 fps.
 * Sells the shift, not the contents. One light (the brand star) carries the story:
 * a message typed then deleted (the doubt) → the frame goes dark → the star ignites and climbs glass steps that light
 * one by one (confidence is built) → it lands on the guide → the same message sent as light (speak up), a path chosen
 * (decide), a doorway of light opening (walk in like you belong) → crown + "Click See Details." (nothing after it).
 * One gliding camera on the LiveSky, depth by scale/blur/parallax, the glow leads the eye. Score: tools/soundtrack_ad9.py.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LightSprite, LiveSky, Rise, inOut, kv, lerp, p, range, tiltCss, useReelFonts} from '../reel/kit';
import words from './words.json';

type Wd = [string, number, number];
const W = words as unknown as Wd[][];
export const VO_OFF = 0.4;
const wt = (l: number, i: number) => W[l][i][1] + VO_OFF - 0.06;
const we = (l: number) => W[l][W[l].length - 1][2] + VO_OFF;
const L = range(9).map((l) => wt(l, 0));
export const AD9_SECONDS = we(8) + 2.6;
const END = AD9_SECONDS;

const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const H: React.CSSProperties = {fontFamily: SANS, fontWeight: 600, letterSpacing: '-0.035em', color: '#fff', lineHeight: 1.04};
const BLUE: React.CSSProperties = {color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.6)'};
const FLOOR = 1500;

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

/* the message: typed on line 1, deleted on line 2, sent as light on line 6 */
const MSG = 'I think we should try a different approach';
const Composer: React.FC<{t: number; chars: number; send: number; pressed: number; x: number; y: number; s: number; blur: number; a: number; rx: number; ry: number}> = ({t, chars, send, pressed, x, y, s, blur, a, rx, ry}) => {
  if (a <= 0.01) return null;
  const blink = Math.floor(t * 2.2) % 2 === 0 ? 1 : 0.15;
  const txt = MSG.slice(0, Math.round(chars));
  const press = Math.sin(Math.PI * pressed);
  return (
    <div style={{position: 'absolute', left: x - 400, top: y - 150, width: 800, height: 300, opacity: a, transform: `${tiltCss(rx, ry, -1.5)} scale(${s})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      borderRadius: 36, background: 'linear-gradient(160deg, rgba(57,125,255,.17), rgba(23,29,41,.84) 45%, rgba(11,14,20,.92))', border: '1px solid rgba(141,181,255,.34)',
      boxShadow: `0 60px 120px rgba(0,0,0,.7), 0 0 ${60 + 60 * send}px rgba(57,125,255,${0.12 + 0.2 * send}), inset 0 1px 0 rgba(255,255,255,.16)`}}>
      <div style={{position: 'absolute', left: 46, top: 46, fontFamily: SANS, fontWeight: 500, fontSize: 21, letterSpacing: '0.32em', color: '#6E7A93'}}>MESSAGE</div>
      <div style={{position: 'absolute', left: 46, top: 102, right: 150, fontFamily: SANS, fontWeight: 500, fontSize: 46, lineHeight: 1.22, color: C.card, letterSpacing: '-0.01em'}}>
        {txt}<span style={{display: 'inline-block', width: 4, height: 50, marginLeft: 6, verticalAlign: -9, background: C.glow, opacity: blink, boxShadow: '0 0 14px #397DFF'}} />
      </div>
      <div style={{position: 'absolute', right: 42, bottom: -40, width: 96, height: 96, borderRadius: '50%', transform: `scale(${1 - 0.12 * press})`,
        background: `radial-gradient(circle at 35% 30%, ${send > 0.5 ? '#8FB6FF' : '#3A4560'}, ${send > 0.5 ? '#397DFF' : '#232B3D'} 62%, ${send > 0.5 ? '#1F4FB8' : '#171D29'})`,
        boxShadow: `0 0 ${20 + 70 * send + 80 * press}px rgba(57,125,255,${0.2 + 0.7 * send}), 0 0 0 ${8 + 18 * press}px rgba(57,125,255,${0.06 + 0.14 * send})`}}>
        <svg viewBox="0 0 24 24" width={42} height={42} style={{margin: 27}}><path d="M3 12 L21 4 L14 21 L11 13 Z" fill={send > 0.5 ? '#fff' : '#6E7A93'} /></svg>
      </div>
    </div>
  );
};

/* the guide, drawn as an object of light (the printed cover shows a person, so it is not used) */
const Guide: React.FC<{x: number; y: number; s: number; a: number; blur: number; glow: number; t: number}> = ({x, y, s, a, blur, glow, t}) => {
  if (a <= 0.01) return null;
  const breathe = 1 + 0.012 * Math.sin(t * 1.6);
  return (
    <div style={{position: 'absolute', left: x - 250, top: y - 320, width: 500, height: 640, opacity: a, transform: `${tiltCss(4, -14 + 3 * Math.sin(t * 0.5), 0)} scale(${s * breathe})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      borderRadius: '14px 22px 22px 14px', background: 'linear-gradient(150deg, #1E2740, #0D111B 60%, #090B10)', border: '1px solid rgba(141,181,255,.42)',
      boxShadow: `-18px 0 0 #0B0E14, -20px 0 0 rgba(141,181,255,.3), 0 80px 140px rgba(0,0,0,.8), 0 0 ${80 + 90 * glow}px rgba(57,125,255,${0.2 + 0.3 * glow}), inset 0 1px 0 rgba(255,255,255,.2)`}}>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 190, top: 92, width: 120, height: 120, objectFit: 'contain', filter: 'drop-shadow(0 0 20px rgba(57,125,255,.7))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 252, textAlign: 'center', ...H, fontSize: 64, lineHeight: 1}}>Confidence</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 324, textAlign: 'center', ...H, ...BLUE, fontSize: 64, lineHeight: 1}}>Accelerator</div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 432, height: 1, background: 'linear-gradient(90deg, transparent, #C9D1DE, transparent)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 562, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 16, letterSpacing: '0.42em', color: '#6E7A93'}}>MILLIONAIRE HABITS OS</div>
    </div>
  );
};

/* the steps: lit one by one as the light lands, the stack slides down so the camera seems to climb */
const NS = 6;
const STEP = (i: number) => ({cx: 330 + i * 84, y: 1560 - i * 150, w: 380 - i * 22});

export const Ad9: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  /* the one camera: drifts down through the sky as the story climbs, pushes in at the reveals */
  const cam = (tt: number) => ({x: kv(tt, [[0, 0], [L[3], -40], [L[4], 30], [L[8], 0]]), y: kv(tt, [[0, 0], [L[2], 120], [L[3], 220], [L[4], 760], [L[5], 900], [END, 1300]]),
    z: kv(tt, [[0, 0], [L[1], 0.15], [L[2], 0.05], [L[4] - 0.3, 0.4], [L[4] + 0.9, 0.9], [L[8], 1.3], [END, 1.5]])});

  /* -- 1 · 2: the message, typed then deleted; the frame dims with it */
  const chars = MSG.length * p(t, L[0] + 0.25, we(0) - 0.1, (x) => x) - MSG.length * p(t, L[1] + 0.55, we(1) - 0.2, (x) => x);
  const sendLit = p(t, L[0] + 1.6, we(0) - 0.2) * (1 - p(t, L[1] + 0.3, L[1] + 1.2, inOut));
  const cIn = p(t, L[0] - 0.2, L[0] + 0.9);
  const cBack = p(t, L[1] + 1.4, L[2] + 0.4, inOut);
  const dark = p(t, L[1] + 0.8, L[2], inOut) * (1 - p(t, L[2] + 0.4, L[3], inOut)); // the dip into darkness after the doubt

  /* -- 6: the message returns, already written, and is sent as light */
  const c6In = p(t, L[5] - 0.2, L[5] + 0.8);
  const pressAt = wt(5, 1) + 0.15;
  const pressed = p(t, pressAt, pressAt + 0.35, inOut);
  const launch = p(t, pressAt + 0.2, pressAt + 1.1);
  const c6Out = p(t, L[6] - 0.3, L[6] + 0.4, inOut);

  /* -- 4: steps */
  const stepAt = range(NS).map((i) => L[3] + 0.15 + i * ((we(3) - L[3] + 0.2) / NS));
  const lit = range(NS).map((i) => p(t, stepAt[i], stepAt[i] + 0.35));
  const climb = kv(t, [[L[3], 0], ...stepAt.map((a, i) => [a + 0.3, i * 150] as [number, number]), [L[4] + 0.6, 1100]], inOut);
  const stepsA = p(t, L[3] - 0.5, L[3] + 0.3) * (1 - p(t, L[4], L[4] + 0.8, inOut));

  /* -- 5: the guide forms out of the glow, then steps back for the outcomes and returns small under the CTA */
  const gIn = p(t, L[4] + 0.2, L[4] + 1.3);
  const gBack = p(t, L[5] - 0.4, L[5] + 0.5, inOut);
  const gOut = p(t, L[8] - 0.5, L[8] + 0.4, inOut);
  const gS = lerp(lerp(0.7, 1, gIn), 0.62, gBack);
  const gY = lerp(1080, 1180, gBack);
  const gA = gIn * (1 - gBack) * (1 - gOut);
  const gBlur = (1 - gIn) * 24 + gBack * 9;

  /* -- the light: ignites in the dark, hops the steps, flies into the guide, then leads each outcome */
  const ign = p(t, L[2] + 0.25, L[2] + 1.4);
  let lx = 540, ly = 1120, ls = 0.2 + 0.8 * ign, la = ign;
  if (t > stepAt[0] - 0.35) {
    // hop from step to step on an arc
    let j = 0; while (j < NS - 1 && t > stepAt[j + 1] - 0.35) j++;
    const from = j === 0 && t < stepAt[0] ? {x: 540, y: 1120} : (() => { const s = STEP(Math.max(0, j - (t < stepAt[j] ? 1 : 0))); return {x: s.cx, y: s.y - 34 + climb}; })();
    const s = STEP(j); const to = {x: s.cx, y: s.y - 34 + climb};
    const k = p(t, stepAt[j] - 0.35, stepAt[j], inOut);
    lx = lerp(from.x, to.x, k); ly = lerp(from.y, to.y, k) - Math.sin(Math.PI * k) * 70; ls = 0.85;
  }
  const toGuide = p(t, L[4] - 0.1, L[4] + 0.9, inOut);
  if (toGuide > 0) { lx = lerp(lx, 700, toGuide); ly = lerp(ly, 790, toGuide) - Math.sin(Math.PI * toGuide) * 120; ls = lerp(0.85, 0.7, toGuide); }
  const lFade = p(t, L[5] - 0.3, L[5] + 0.3, inOut);
  la *= 1 - lFade;

  /* -- 7: the decision: two paths of light rise, one is chosen and burns bright, the other fades */
  const d7 = p(t, L[6] - 0.1, L[6] + 0.9);
  const choose = p(t, wt(6, 3), wt(6, 3) + 0.6);
  const d7Out = p(t, L[7] - 0.3, L[7] + 0.4, inOut);

  /* -- 8: the doorway of light opens */
  const d8 = p(t, L[7] - 0.2, L[7] + 0.6);
  const open = p(t, wt(7, 1), wt(7, 1) + 1.6, inOut);
  const d8Out = p(t, L[8] - 0.4, L[8] + 0.5, inOut);

  const glowA = (0.25 + 0.3 * sendLit * (1 - cBack)) * (1 - dark) + 0.35 * ign * (1 - toGuide) + 0.5 * gIn * (1 - gBack) + 0.4 * open * (1 - d8Out);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={t} cam={cam} glow={{x: 540, y: 1080, r: 680, a: glowA}} />

      {/* floor: a hairline horizon with a soft pool, only once there is something to stand on */}
      {(() => {
        const a = p(t, L[4], L[4] + 1) * (1 - p(t, L[8] - 0.3, L[8] + 0.5, inOut));
        return a > 0.01 && (
          <>
            <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR, height: 1, background: 'linear-gradient(90deg, rgba(141,181,255,0), rgba(141,181,255,.45) 50%, rgba(141,181,255,0))', opacity: a}} />
            <div style={{position: 'absolute', left: 140, right: 140, top: FLOOR - 40, height: 80, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(141,181,255,.28), transparent 70%)', opacity: a}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: FLOOR, bottom: 0, background: 'linear-gradient(180deg, rgba(6,8,13,.55), rgba(5,6,10,.9))', opacity: a}} />
          </>
        );
      })()}

      {/* 1 · 2 the message typed, then deleted */}
      <Composer t={t} chars={chars} send={sendLit} pressed={0} x={540 + 20 * Math.sin(t * 0.6)} y={lerp(1260, 1180, cIn) - 40 * cBack} s={lerp(0.92, 1, cIn) * (1 - 0.18 * cBack)}
        blur={(1 - cIn) * 20 + cBack * 16} a={cIn * (1 - cBack)} rx={lerp(16, 10, cIn)} ry={-12 + 4 * Math.sin(t * 0.4)} />

      {/* 4 the steps */}
      {stepsA > 0.01 && range(NS).map((i) => {
        const s = STEP(i), y = s.y + climb, k = lit[i];
        const depthBlur = Math.max(0, (y < 700 ? (700 - y) / 60 : 0)) + (y > 1700 ? (y - 1700) / 40 : 0);
        return (
          <div key={i} style={{position: 'absolute', left: s.cx - s.w / 2, top: y, width: s.w, height: 120, opacity: stepsA * (0.6 + 0.4 * k), filter: depthBlur > 0.3 ? `blur(${Math.min(depthBlur, 14)}px)` : undefined}}>
            <div style={{position: 'absolute', inset: '0 0 auto 0', height: 64, transform: 'perspective(1400px) rotateX(58deg)', borderRadius: 10,
              background: k > 0.02 ? `linear-gradient(180deg, rgba(207,224,255,${k}), rgba(57,125,255,${0.4 + 0.6 * k}))` : 'linear-gradient(180deg, #2A3448, #171D29)',
              boxShadow: k > 0.02 ? `0 0 ${70 * k}px rgba(57,125,255,${0.6 * k}), inset 0 2px 0 rgba(207,224,255,.9)` : 'inset 0 1px 0 rgba(255,255,255,.12)'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 36, height: 58, borderRadius: '0 0 10px 10px', background: 'linear-gradient(180deg, #1A2235, #0B0E14)', borderTop: '1px solid rgba(141,181,255,.4)'}} />
          </div>
        );
      })}

      {/* 5 the guide, with faint orbit rings like the banner */}
      {gA > 0.01 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: gA}}>
          {[0, 1].map((r) => {
            const draw = p(t, L[4] + 0.5 + r * 0.25, L[4] + 1.8 + r * 0.25, inOut);
            const rx = (480 - r * 80) * gS, ry = (130 - r * 34) * gS;
            const len = Math.PI * (rx + ry) * 1.5;
            return <ellipse key={r} cx={540} cy={gY} rx={rx} ry={ry} transform={`rotate(${r ? 6 : -8} 540 ${gY})`} fill="none" stroke="#8DB5FF" strokeOpacity={r ? 0.14 : 0.24} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />;
          })}
        </svg>
      )}
      <Guide x={540} y={gY} s={gS} a={gA} blur={gBlur} glow={gIn * (1 - gBack)} t={t} />

      {/* 6 the message, sent as light */}
      {c6In > 0.01 && c6Out < 1 && (
        <>
          <Composer t={t} chars={MSG.length * (1 - launch)} send={1} pressed={pressed} x={540} y={lerp(1360, 1250, c6In)} s={lerp(0.9, 1, c6In) * (1 - 0.1 * c6Out)} blur={(1 - c6In) * 18 + c6Out * 14} a={c6In * (1 - c6Out)} rx={8} ry={-8} />
          {launch > 0 && launch < 1 && (
            <div style={{position: 'absolute', left: 540 - 3, top: lerp(1130, 380, launch), width: 6, height: 260 * (1 - launch) + 40, borderRadius: 3,
              background: 'linear-gradient(180deg, #fff, rgba(141,181,255,.8) 30%, rgba(57,125,255,0))', boxShadow: '0 0 30px #397DFF, 0 0 60px rgba(57,125,255,.7)', opacity: 1 - launch * 0.6}} />
          )}
        </>
      )}

      {/* 7 two paths, one chosen */}
      {d7 > 0.01 && d7Out < 1 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: d7 * (1 - d7Out), filter: d7Out > 0 ? `blur(${d7Out * 12}px)` : undefined}}>
          <defs><filter id="pg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          {(() => {
            const trunk = 'M540 1480 L540 1250';
            const left = 'M540 1250 C540 1130 360 1100 330 950';
            const right = 'M540 1250 C540 1130 720 1100 760 880';
            const dt = p(t, L[6] - 0.1, L[6] + 0.6), db = p(t, L[6] + 0.4, L[6] + 1.2);
            return (
              <>
                <path d={trunk} stroke="#8DB5FF" strokeWidth={4} fill="none" strokeDasharray={240} strokeDashoffset={240 * (1 - dt)} filter="url(#pg)" />
                <path d={left} stroke="#8DB5FF" strokeOpacity={0.9 - 0.75 * choose} strokeWidth={4 - 2 * choose} fill="none" strokeDasharray={420} strokeDashoffset={420 * (1 - db)} />
                <path d={right} stroke={choose > 0.5 ? '#DCE8FF' : '#8DB5FF'} strokeWidth={4 + 3 * choose} fill="none" strokeDasharray={460} strokeDashoffset={460 * (1 - db)} filter="url(#pg)" />
                <circle cx={760} cy={880} r={10 + 14 * choose} fill="#DCE8FF" opacity={choose} filter="url(#pg)" />
                <circle cx={330} cy={950} r={7} fill="#4A5670" opacity={db * (1 - choose * 0.7)} />
              </>
            );
          })()}
        </svg>
      )}

      {/* 8 the doorway of light */}
      {d8 > 0.01 && d8Out < 1 && (() => {
        const a = d8 * (1 - d8Out), dw = 300, dh = 600, x0 = 540 - dw / 2, y0 = FLOOR - dh;
        return (
          <div style={{position: 'absolute', inset: 0, opacity: a, filter: d8Out > 0 ? `blur(${d8Out * 14}px)` : undefined}}>
            {/* light spilling onto the floor: a soft pool, wider as the door opens */}
            <div style={{position: 'absolute', left: 540 - 420 * (0.3 + 0.7 * open), top: FLOOR - 30, width: 840 * (0.3 + 0.7 * open), height: 260, borderRadius: '50%',
              background: `radial-gradient(ellipse at 50% 12%, rgba(207,224,255,${0.45 * open}), rgba(57,125,255,${0.18 * open}) 40%, transparent 70%)`, filter: 'blur(8px)'}} />
            {/* the opening */}
            <div style={{position: 'absolute', left: x0, top: y0, width: dw, height: dh, background: `radial-gradient(ellipse at 50% 60%, rgba(255,255,255,${0.95 * open}), rgba(141,181,255,${0.75 * open}) 45%, rgba(57,125,255,${0.35 * open}))`,
              boxShadow: `0 0 ${140 * open}px rgba(57,125,255,${0.7 * open}), 0 0 ${300 * open}px rgba(57,125,255,${0.3 * open})`}} />
            {/* the two panels part */}
            {[0, 1].map((side) => (
              <div key={side} style={{position: 'absolute', top: y0, height: dh, width: (dw / 2) * (1 - open * 0.92), left: side ? x0 + dw - (dw / 2) * (1 - open * 0.92) : x0,
                background: 'linear-gradient(180deg, #1A2235, #0D111B)', borderLeft: side ? '1px solid rgba(141,181,255,.5)' : undefined, borderRight: side ? undefined : '1px solid rgba(141,181,255,.5)'}} />
            ))}
            {/* the frame */}
            <div style={{position: 'absolute', left: x0 - 14, top: y0 - 14, width: dw + 28, height: dh + 14, border: '2px solid rgba(201,209,222,.55)', borderBottom: 'none', borderRadius: '6px 6px 0 0', boxShadow: '0 0 30px rgba(57,125,255,.3)'}} />
          </div>
        );
      })()}

      {/* the light */}
      <LightSprite x={lx} y={ly} s={ls} a={la} id="ad9" />

      {/* headlines, written word by word as they are said */}
      <Line t={t} l={0} parts={[['You', 0], ['know', 1], ['exactly', 2, true], ['what', 3], ['you', 4], ['want', 5], ['to', 6], ['say.', 7]]} out={L[1] - 0.35} y={430} size={92} />
      <Line t={t} l={1} parts={[['Then', 0], ['you', 1], ['talk', 2], ['yourself', 3], ['out', 4, true], ['of', 5, true], ['it.', 6, true]]} out={L[2] - 0.4} y={430} size={92} />
      <Line t={t} l={2} parts={[['Confidence', 0], ["isn't", 1], ['something', 2], ['you', 3], ['wait', 4, true], ['to', 5, true], ['feel.', 6, true]]} out={L[3] - 0.35} y={430} size={88} />
      <Line t={t} l={3} parts={[["It's", 0], ['built.', 1, true]]} out={L[4] - 0.35} y={330} size={112} />
      <Line t={t} l={3} parts={[['One', 2], ['small', 3], ['action', 4], ['at', 5], ['a', 6], ['time.', 7]]} out={L[4] - 0.35} y={472} size={64} sub />
      <Line t={t} l={4} parts={[['This', 0], ['is', 1], ['Confidence', 2, true], ['Accelerator.', 3, true]]} out={L[5] - 0.35} y={320} size={88} />
      <Line t={t} l={5} parts={[['Speak', 0, true], ['up', 1, true], ['without', 2], ['rehearsing', 3], ['it', 4], ['ten', 5], ['times.', 6]]} out={L[6] - 0.35} y={400} size={84} />
      <Line t={t} l={6} parts={[['Make', 0], ['a', 1], ['decision', 2, true], ['and', 3], ['stand', 4, true], ['by', 5, true], ['it.', 6, true]]} out={L[7] - 0.35} y={400} size={88} />
      <Line t={t} l={7} parts={[['Walk', 0], ['into', 1], ['the', 2], ['room', 3], ['like', 4], ['you', 5, true], ['belong', 6, true], ['there.', 7, true]]} out={L[8] - 0.4} y={400} size={88} />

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

      {/* the dip into darkness after the doubt, and a gentle fade at the very end */}
      <AbsoluteFill style={{background: '#020306', opacity: 0.55 * dark, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: p(t, END - 0.5, END, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad9;
