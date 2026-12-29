/**
 * AD 12 · MAKE YOUR FIRST ONLINE DOLLAR — a 1:1 recreation of the client's reference (a text chat whose last message opens
 * a ride-hailing style app: logo, search, places, an option card, requested / found / arriving cards, a map with a car
 * (client follow-up: replace the car/map visuals that don't fit with clear ones about making money online with AI: the option
 * card shows an AI sparkle, and the map is a route with three steps that an AI marker climbs to "Your first online dollar")
 * driving to the blue dot, a notification, a white wordmark end screen, a black end line). Client: "don't change ANYTHING,
 * just the messages" — so the layout, sizes, colours, timing and transitions follow the reference; only the words change
 * (and the third-party brand's name is replaced by ours). 1920x1080 like the reference, 60 fps, ~23 s, music + UI sound only.
 * Positions are measured on the 1024x576 reference and scaled by K.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {inOut, expo, lerp, measure, p, range, useReelFonts} from '../reel/kit';

const K = 1920 / 1024;
const F = '"InterTightR", "Inter", -apple-system, Helvetica, Arial, sans-serif';
const BLUE = '#1A8CFF', GREY = '#3A3A3C';
export const AD12_SECONDS = 28.6;
const S = 1.45; // the reference's UI is small for a phone screen: everything up to the route is shown 1.45x larger

/* the reference's beats, in seconds (mirrored in tools/soundtrack_ad12.py) */
export const T = {
  m1: 0.25, d2: 1.35, m2: 1.95, d3: 2.85, m3: 3.35, d4: 4.35, m4: 4.85, m4b: 5.35,
  toggle: 6.35, wipe: 6.85, logo: 7.55, search: 8.15, place: [8.95, 9.45, 9.95], dark: 10.4, option: 10.8, press: 11.85,
  req: 12.0, found: 12.9, arriving: 13.5, map: 14.35, notif: 19.0, word: 20.0, endline: 26.6, end: 28.6,
};

const PAGES = ['p03', 'p05', 'p06', 'p07', 'p08', 'p09'];
const PAGE_LABELS = ['Pick your niche', 'Write it with AI', 'Make it look professional', 'Create your cover', 'Set up your store', 'Get your first sales'];

const MSG = {
  m1: "u good? you've been quiet all week",
  m2: 'honestly i hate my job',
  m3: "but i can't quit, it's my only income",
  m4a: 'make your first online', m4b: 'dollar',
};

/* words appear one by one (fade + small rise), the reference's typing look */
const Typed: React.FC<{t: number; at: number; text: string; dur?: number; gap?: number}> = ({t, at, text, dur = 0.18, gap = 0.07}) => (
  <>{text.split(' ').map((w, i) => { const k = p(t, at + i * gap, at + i * gap + dur); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, transform: `translateY(${(1 - k) * -8}px)`, filter: k < 1 ? `blur(${(1 - k) * 4}px)` : undefined}}>{w + (i < text.split(' ').length - 1 ? ' ' : '')}</span>; })}</>
);

/* an iMessage-style bubble with a tail */
const Bubble: React.FC<{me?: boolean; x: number; y: number; w: number; tail?: boolean; k: number; children?: React.ReactNode; blur?: number}> = ({me, x, y, w, tail = true, k, children, blur = 0}) => {
  if (k <= 0.001) return null;
  const h = 50 * K, bg = me ? BLUE : GREY;
  const ww = lerp(64 * K, w, k);
  const left = me ? x - ww : x;
  return (
    <div style={{position: 'absolute', left, top: y, width: ww, height: h, filter: blur > 0.2 ? `blur(${blur}px)` : undefined}}>
      {tail && <svg width={30 * K} height={20 * K} viewBox="0 0 30 20" style={{position: 'absolute', [me ? 'right' : 'left']: -9 * K, bottom: -2 * K, transform: me ? 'scaleX(-1)' : undefined}}><path d="M30 0 C 26 10, 14 18, 0 20 C 10 14, 14 8, 14 0 Z" fill={bg} /></svg>}
      <div style={{position: 'absolute', inset: 0, borderRadius: h / 2, background: bg, color: '#fff', fontFamily: F, fontWeight: 400, fontSize: 21 * K, lineHeight: `${h}px`, padding: `0 ${20 * K}px`, whiteSpace: 'nowrap', overflow: 'hidden', textAlign: me ? 'right' : 'left'}}>{children}</div>
    </div>
  );
};
const Dots: React.FC<{me?: boolean; x: number; y: number; k: number; t: number}> = ({me, x, y, k, t}) => {
  if (k <= 0.01) return null;
  const w = 64 * K, h = 40 * K;
  return (
    <div style={{position: 'absolute', left: me ? x - w : x, top: y + 5 * K, width: w, height: h, borderRadius: h / 2, background: me ? BLUE : GREY, opacity: k, transform: `scale(${lerp(0.6, 1, k)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 * K}}>
      {range(3).map((i) => <div key={i} style={{width: 9 * K, height: 9 * K, borderRadius: '50%', background: '#fff', opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 10 - i * 1.1))}} />)}
    </div>
  );
};

/* an AI sparkle (a four-point star with a small one beside it) */
const Spark: React.FC<{w: number; color?: string}> = ({w, color = '#2F80ED'}) => (
  <svg width={w} height={w} viewBox="0 0 24 24">
    <path d="M10 2 C 10.8 7.2, 12.8 9.2, 18 10 C 12.8 10.8, 10.8 12.8, 10 18 C 9.2 12.8, 7.2 10.8, 2 10 C 7.2 9.2, 9.2 7.2, 10 2 Z" fill={color} />
    <path d="M19 14 C 19.3 16.2, 19.8 16.7, 22 17 C 19.8 17.3, 19.3 17.8, 19 20 C 18.7 17.8, 18.2 17.3, 16 17 C 18.2 16.7, 18.7 16.2, 19 14 Z" fill={color} />
  </svg>
);

export const Ad12: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const X = (v: number) => v * K;

  /* ------------------------------------------------ chat (black) */
  const chatOn = t < T.wipe + 0.6;
  const yMsg = [X(135), X(218), X(294), X(375)];
  const xL = X(354), xR = X(692);
  const k1 = p(t, T.m1 - 0.25, T.m1 + 0.2, expo);
  const blur1 = (1 - p(t, T.m1 - 0.25, T.m1 + 0.15)) * 14;
  const dk = (a: number, b: number) => p(t, a, a + 0.15) * (1 - p(t, b - 0.05, b, inOut));
  const grow = (a: number) => p(t, a, a + 0.3, expo);
  const tog = p(t, T.toggle, T.toggle + 0.45, inOut);            // the last bubble shrinks into a white toggle pill
  const knob = p(t, T.toggle + 0.3, T.wipe, inOut);
  const wipe = p(t, T.wipe, T.wipe + 0.6, (x) => x * x);          // a white circle grows from the pill
  const bw = (txt: string) => measure(txt, `400 ${21 * K}px InterTightR`) + 40 * K + 4;
  const m4w = bw(MSG.m4a + ' ' + MSG.m4b);

  /* ------------------------------------------------ app (white) */
  const cx = 960, cy = X(288);
  const logoK = p(t, T.logo, T.logo + 0.35, expo);
  const toSearch = p(t, T.search, T.search + 0.3, inOut);
  const toPlace = p(t, T.place[0] - 0.05, T.place[0] + 0.25, inOut);
  const toDark = p(t, T.dark, T.dark + 0.25, inOut);
  const toOption = p(t, T.option, T.option + 0.4, expo);
  const optOut = p(t, T.req - 0.05, T.req + 0.25, inOut);
  const pressed = Math.sin(Math.PI * p(t, T.press, T.press + 0.2));
  const mapK = p(t, T.map, T.map + 0.4, inOut);

  /* a morphing box: logo square → search bar → place card → dark pill → option card → status cards */
  const box = (() => {
    const L = {w: X(106), h: X(106), r: X(22), bg: '#000', bd: 'none'};
    const S = {w: X(400), h: X(60), r: X(30), bg: '#E8E8EA', bd: 'none'};
    const P = {w: X(420), h: X(76), r: X(14), bg: '#EEEEF0', bd: `${X(2.2)}px solid #A3A6AC`};
    const D = {w: X(110), h: X(30), r: X(15), bg: '#2B2B2E', bd: 'none'};
    let a = L, b = L, k = 0;
    if (t < T.search) { a = L; b = L; k = 0; } else if (t < T.place[0] - 0.05) { a = L; b = S; k = toSearch; } else if (t < T.dark) { a = S; b = P; k = toPlace; } else { a = P; b = D; k = toDark; }
    return {w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k), r: lerp(a.r, b.r, k), bg: k < 0.5 ? a.bg : b.bg, bd: k < 0.5 ? a.bd : b.bd, k};
  })();
  const morphBlur = (k: number) => Math.sin(Math.PI * k) * 10;
  const PLACES: [string, string][] = [['Templates', 'Notion, Canva, Google Sheets'], ['Short guides', 'PDF, eBook, checklist'], ['First Online Dollar', 'Effortlessly in 24 hours using AI']];
  const pi = t < T.place[1] ? 0 : t < T.place[2] ? 1 : 2;

  /* status cards */
  const STAT = [
    {at: T.req, to: T.found, a: 'Plan requested', b: 'Finding your first idea', bar: '#276EF1', outline: false},
    {at: T.found, to: T.arriving, a: 'Idea found!', b: 'Start at your current level', bar: '#05A357', outline: false},
    {at: T.arriving, to: T.map, a: 'First dollar arriving now', b: 'Stay ready to meet it', bar: '', outline: true},
  ];

  /* route: slow zoom on the goal while the AI marker climbs to it */
  const zoom = lerp(1, 1.06, p(t, T.map, T.word, (x) => x));
  const mkY = lerp(620, 300, p(t, T.map + 0.5, T.notif - 0.3, inOut));   // the AI marker climbs the route (reference units)
  const STOPS: [number, string, string][] = [[540, 'Pick a niche people pay for', 'one clear problem to solve'], [450, 'Create it with free AI tools', 'no writing or design skills'], [360, 'Launch your store', 'set up in minutes, start selling']];
  const mapBlur = p(t, T.notif - 0.1, T.notif + 0.5) * 6;
  const notifK = p(t, T.notif, T.notif + 0.35, expo);
  const endK = p(t, T.endline, T.endline + 0.4) * (1 - p(t, T.end - 0.5, T.end, inOut));

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden', fontFamily: F}}>
      <AbsoluteFill style={{transform: `translateY(${t < T.wipe + 0.55 ? 55 : 0}px) scale(${S})`}}>
      {/* ---------------- chat */}
      {chatOn && (
        <AbsoluteFill>
          <div style={{position: 'absolute', left: 0, width: X(1024), top: X(107), textAlign: 'center', color: '#E5E5EA', fontSize: X(12.5), fontWeight: 500, opacity: k1}}>Now 5:46</div>
          <Bubble x={xL} y={yMsg[0]} w={bw(MSG.m1)} k={k1} blur={blur1}><Typed t={t} at={T.m1 + 0.05} text={MSG.m1} /></Bubble>
          <Dots me x={xR} y={yMsg[1]} k={dk(T.d2, T.m2)} t={t} />
          <Bubble me x={xR} y={yMsg[1]} w={bw(MSG.m2)} tail={false} k={grow(T.m2)}><Typed t={t} at={T.m2 + 0.12} text={MSG.m2} /></Bubble>
          <Dots me x={xR} y={yMsg[2]} k={dk(T.d3, T.m3)} t={t} />
          <Bubble me x={xR} y={yMsg[2]} w={bw(MSG.m3)} k={grow(T.m3)}><Typed t={t} at={T.m3 + 0.12} text={MSG.m3} /></Bubble>
          <Dots x={xL} y={yMsg[3]} k={dk(T.d4, T.m4)} t={t} />
          {/* the last message: types, then shrinks into a white toggle pill, then a white circle takes over from it */}
          {grow(T.m4) > 0.001 && (
            <div style={{position: 'absolute', left: xL, top: yMsg[3]}}>
              <div style={{position: 'absolute', left: 0, top: lerp(0, X(10), tog), width: lerp(lerp(X(64), m4w, grow(T.m4)), X(104), tog), height: lerp(X(50), X(30), tog), borderRadius: X(25),
                background: tog > 0.5 ? '#fff' : GREY, color: tog > 0.5 ? '#000' : '#fff', fontSize: lerp(X(21), X(11), tog), lineHeight: `${lerp(X(50), X(30), tog)}px`, padding: `0 ${lerp(X(20), X(10), tog)}px`, whiteSpace: 'nowrap', overflow: 'hidden',
                filter: tog > 0 && tog < 1 ? `blur(${Math.sin(Math.PI * tog) * 6}px)` : undefined}}>
                <Typed t={t} at={T.m4 + 0.1} text={MSG.m4a} />{' '}
                <span style={{display: 'inline-block', opacity: p(t, T.m4b, T.m4b + 0.25), transform: `translateY(${(1 - p(t, T.m4b, T.m4b + 0.25)) * -X(10)}px)`, color: tog > 0.5 ? '#000' : '#fff'}}>{MSG.m4b}</span>
                {tog > 0.4 && <div style={{position: 'absolute', right: X(4), top: X(4), width: X(22), height: X(22), borderRadius: '50%', background: '#111', transform: `translateX(${lerp(-X(8), 0, knob)}px)`}} />}
              </div>
              {tog < 0.5 && <svg width={30 * K} height={20 * K} viewBox="0 0 30 20" style={{position: 'absolute', left: -9 * K, top: X(32)}}><path d="M30 0 C 26 10, 14 18, 0 20 C 10 14, 14 8, 14 0 Z" fill={GREY} /></svg>}
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ---------------- the white circle wipe, then the app */}
      {wipe > 0 && (
        <div style={{position: 'absolute', left: xL + X(90) - 2400 * wipe, top: yMsg[3] + X(25) - 2400 * wipe, width: 4800 * wipe, height: 4800 * wipe, borderRadius: '50%', background: '#fff'}} />
      )}
      {t > T.wipe && t < T.logo + 0.2 && (() => {
        const k = p(t, T.wipe, T.logo + 0.1);
        return (
          <div style={{position: 'absolute', left: xL + X(60) + k * X(120), top: yMsg[3] - k * X(120), padding: `0 ${X(16)}px`, height: X(34), lineHeight: `${X(34)}px`, borderRadius: X(17), background: '#222', color: '#bbb', fontSize: X(12), transform: `rotate(${-14 * k}deg) scale(${1 + 0.4 * k})`, filter: `blur(${4 + 10 * k}px)`, opacity: 1 - k}}>
            {MSG.m4a} {MSG.m4b}
          </div>
        );
      })()}

      {t > T.logo - 0.05 && t < T.option + 0.2 && (
        <div style={{position: 'absolute', left: cx - box.w / 2, top: cy - box.h / 2, width: box.w, height: box.h, borderRadius: box.r, background: box.bg, border: box.bd, boxSizing: 'border-box',
          opacity: logoK * (1 - toOption), transform: `scale(${lerp(0.7, 1, logoK)})`, filter: `blur(${morphBlur(toSearch) + morphBlur(toPlace) + morphBlur(toDark) + toOption * 10}px)`, overflow: 'hidden'}}>
          {/* logo */}
          {t < T.search + 0.15 && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: X(22), letterSpacing: '-0.01em', opacity: 1 - toSearch}}>MHOS</div>}
          {/* search bar */}
          {t > T.search && t < T.place[0] && (
            <>
              <svg width={X(20)} height={X(20)} viewBox="0 0 24 24" style={{position: 'absolute', left: X(18), top: X(20)}}><circle cx={10} cy={10} r={7} fill="none" stroke="#000" strokeWidth={2.6} /><path d="M15 15l6 6" stroke="#000" strokeWidth={2.6} strokeLinecap="round" /></svg>
              <div style={{position: 'absolute', left: X(52), top: 0, lineHeight: `${X(60)}px`, fontSize: X(22), color: '#5E5E66'}}><Typed t={t} at={T.search + 0.25} text="What to sell?" gap={0.16} dur={0.25} /></div>
              <div style={{position: 'absolute', right: X(8), top: X(10), height: X(40), padding: `0 ${X(14)}px`, borderRadius: X(20), background: '#fff', display: 'flex', alignItems: 'center', gap: X(6), fontSize: X(16), color: '#000', opacity: p(t, T.search + 0.3, T.search + 0.6)}}>
                <svg width={X(14)} height={X(14)} viewBox="0 0 16 16"><circle cx={8} cy={8} r={7} fill="#000" /><path d="M8 4v4l3 2" stroke="#fff" strokeWidth={1.6} fill="none" /></svg>Now
              </div>
            </>
          )}
          {/* place cards */}
          {t > T.place[0] && t < T.dark + 0.1 && (
            <>
              <div style={{position: 'absolute', left: X(14), top: X(22), width: X(30), height: X(30), borderRadius: '50%', background: '#E2E3E6', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={X(14)} height={X(18)} viewBox="0 0 14 18"><path d="M7 17C3 12 1 9.5 1 7a6 6 0 0 1 12 0c0 2.5-2 5-6 10z" fill="#555" /><circle cx={7} cy={7} r={2.2} fill="#E2E3E6" /></svg>
              </div>
              <div key={pi} style={{position: 'absolute', left: X(62), top: X(17), fontSize: X(16), fontWeight: 500, color: '#000', whiteSpace: 'nowrap'}}><Typed t={t} at={T.place[pi] + 0.02} text={PLACES[pi][0]} /></div>
              <div key={'s' + pi} style={{position: 'absolute', left: X(62), top: X(42), fontSize: X(12.5), color: '#7A7D83', whiteSpace: 'nowrap'}}><Typed t={t} at={T.place[pi] + 0.12} text={PLACES[pi][1]} gap={0.03} /></div>
            </>
          )}
          {t > T.dark + 0.15 && <div style={{position: 'absolute', right: X(4), top: X(4), width: X(22), height: X(22), borderRadius: '50%', background: '#fff'}} />}
        </div>
      )}

      {/* option card */}
      {toOption > 0.01 && optOut < 1 && (
        <div style={{position: 'absolute', left: X(274), top: X(172), width: X(468), height: X(227), opacity: toOption * (1 - optOut), filter: `blur(${(1 - toOption) * 12 + optOut * 12}px)`, transform: `translateY(${optOut * X(60)}px) scale(${lerp(0.9, 1, toOption)})`}}>
          <div style={{position: 'absolute', left: X(10), top: X(2), width: X(62), height: X(62), borderRadius: X(14), background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Spark w={X(34)} color="#fff" /></div>
          <div style={{position: 'absolute', left: X(100), top: X(4), fontSize: X(19), fontWeight: 600, color: '#000'}}>First Online Dollar</div>
          <div style={{position: 'absolute', left: X(100), top: X(30), fontSize: X(13), color: '#555'}}>Made with AI · 24 hours</div>
          <div style={{position: 'absolute', left: X(100), top: X(46), padding: `${X(1)}px ${X(6)}px`, borderRadius: X(3), background: '#276EF1', color: '#fff', fontSize: X(11.5)}}>&#9889; Easier</div>
          <div style={{position: 'absolute', right: 0, top: X(6), fontSize: X(14), color: '#000'}}>Instant</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: X(84), height: X(34), display: 'flex', alignItems: 'center', gap: X(12), fontSize: X(15), color: '#000'}}>
            <div style={{width: X(22), height: X(14), borderRadius: X(2), background: '#3DBB61'}} />Card<span style={{marginLeft: 'auto', fontSize: X(16)}}>&#8250;</span>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: X(124), height: X(44), borderRadius: X(6), background: '#000', color: '#fff', fontSize: X(16), fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 - 0.04 * pressed})`}}>See Details</div>
        </div>
      )}

      {/* status cards */}
      {STAT.map((s, i) => {
        const k = p(t, s.at - 0.05, s.at + 0.3, expo), out = p(t, s.to - 0.05, s.to + 0.15, inOut);
        if (k <= 0.01 || out >= 1) return null;
        const w = s.outline ? X(360) : X(380), h = s.outline ? X(70) : X(110);
        const bar = i === 0 ? p(t, s.at + 0.2, s.to - 0.05, (x) => x) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: X(14), background: s.outline ? '#fff' : '#EFEFF1', border: s.outline ? `${X(1.5)}px solid #9A9CA2` : 'none', boxSizing: 'border-box',
            opacity: k * (1 - out), filter: `blur(${(1 - k) * 8 + out * 8}px)`, transform: `scale(${lerp(0.94, 1, k)})`, textAlign: 'center', color: '#000'}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: s.outline ? X(10) : X(22), fontSize: s.outline ? X(17) : X(19), fontWeight: 600}}><Typed t={t} at={s.at + 0.05} text={s.a} /></div>
            <div style={{position: 'absolute', left: 0, right: 0, top: s.outline ? X(38) : X(48), fontSize: s.outline ? X(13) : X(14), color: '#333'}}><Typed t={t} at={s.at + 0.2} text={s.b} gap={0.05} /></div>
            {!s.outline && <div style={{position: 'absolute', left: X(14), right: X(14), bottom: X(22), height: X(4), borderRadius: X(2), background: '#D8D9DD'}}><div style={{width: `${bar * 100}%`, height: '100%', borderRadius: X(2), background: s.bar}} /></div>}
          </div>
        );
      })}

      </AbsoluteFill>

      {/* ---------------- map */}
      {mapK > 0.01 && t < T.word && (
        <div style={{position: 'absolute', inset: 0, opacity: mapK, background: '#F4F5F7'}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${X(508)}px ${X(284)}px`, filter: mapBlur > 0.2 ? `blur(${mapBlur}px)` : undefined}}>
            <svg width={1920} height={1080} viewBox="0 0 1024 576" style={{position: 'absolute', inset: 0}}>
              <defs>
                <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.9" fill="#D3D7DE" /></pattern>
                <radialGradient id="cone" cx="0.5" cy="1" r="1"><stop offset="0" stopColor="#2F80ED" stopOpacity="0.5" /><stop offset="1" stopColor="#2F80ED" stopOpacity="0" /></radialGradient>
              </defs>
              <rect width="1024" height="576" fill="#F4F5F7" />
              <rect width="1024" height="576" fill="url(#grid)" />
              {/* the route: grey track, blue where the AI marker has been */}
              <line x1="508" y1="640" x2="508" y2="284" stroke="#D8DCE3" strokeWidth="14" strokeLinecap="round" />
              <line x1="508" y1="640" x2="508" y2={mkY} stroke="#2F80ED" strokeWidth="14" strokeLinecap="round" />
              <path d="M508 284 L 470 216 A 78 78 0 0 1 546 216 Z" fill="url(#cone)" opacity={0.4 + 0.3 * Math.sin(t * 4)} />
              {STOPS.map(([y, a, b2], i) => {
                const done = mkY <= y + 2;
                const k = p(t, T.map + 0.2 + i * 0.15, T.map + 0.6 + i * 0.15);
                return (
                  <g key={i} opacity={k}>
                    <circle cx="508" cy={y} r="9" fill={done ? '#2F80ED' : '#fff'} stroke={done ? '#2F80ED' : '#B9BEC7'} strokeWidth="3" />
                    {done && <path d={`M503.5 ${y} l3 3 l6 -6`} fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />}
                    <text x="534" y={y + 1} fontFamily="InterTightR, Inter, sans-serif" fontSize="25" fontWeight="600" fill={done ? '#000' : '#8A8D93'}>{a}</text>
                    <text x="534" y={y + 24} fontFamily="InterTightR, Inter, sans-serif" fontSize="16" fill="#8A8D93">{b2}</text>
                  </g>
                );
              })}
              <circle cx="508" cy="284" r="21" fill="#fff" />
              <circle cx="508" cy="284" r="17" fill="#2F80ED" />
              <text x="474" y="293" textAnchor="end" fontFamily="InterTightR, Inter, sans-serif" fontSize="26" fontWeight="700" fill="#000">Your first online dollar</text>
            </svg>
            {/* the moving marker: an AI sparkle on a white tile */}
            <div style={{position: 'absolute', left: X(508) - X(17), top: X(mkY) - X(17), width: X(34), height: X(34), borderRadius: X(9), background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p(t, T.map + 0.5, T.map + 0.8) * (1 - p(t, T.notif - 0.4, T.notif - 0.1))}}>
              <Spark w={X(20)} />
            </div>
          </div>
          {/* notification */}
          {notifK > 0.01 && (
            <div style={{position: 'absolute', left: X(192), top: X(214) - (1 - notifK) * X(40), width: X(640), height: X(118), borderRadius: X(20), background: 'rgba(255,255,255,.82)', boxShadow: '0 10px 30px rgba(0,0,0,.08)', opacity: notifK, filter: notifK < 1 ? `blur(${(1 - notifK) * 6}px)` : undefined, color: '#000'}}>
              <div style={{position: 'absolute', left: X(14), top: X(14), width: X(26), height: X(26), borderRadius: X(6), background: '#000', color: '#fff', fontSize: X(7.5), fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>MHOS</div>
              <div style={{position: 'absolute', left: X(50), top: X(18), fontSize: X(14), fontWeight: 600, letterSpacing: '0.02em'}}>MHOS</div>
              <div style={{position: 'absolute', right: X(18), top: X(18), fontSize: X(13), color: '#8A8D93'}}>Now</div>
              <div style={{position: 'absolute', left: X(18), top: X(50), fontSize: X(22), fontWeight: 600}}>Message from Millionaire Habits OS</div>
              <div style={{position: 'absolute', left: X(18), top: X(80), fontSize: X(18), color: '#55585E'}}>You don&apos;t need to quit first.</div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- the product: what you get (white, like the reference's wordmark screen) */}
      {t >= T.word && t < T.endline && (() => {
        const k = p(t, T.word, T.word + 0.4, expo);
        const TEACH = ['Find a niche people will pay for', 'Create your product with free AI tools', 'Turn it into a polished guide in minutes', 'Launch your store and land your first sale'];
        const per = (T.endline - 0.4 - (T.word + 0.6)) / PAGES.length;
        const cur = Math.min(PAGES.length - 1, Math.max(0, Math.floor((t - T.word - 0.6) / per)));
        const out = p(t, T.endline - 0.35, T.endline, inOut);
        return (
          <AbsoluteFill style={{background: '#fff', opacity: 1 - out}}>
            <div style={{position: 'absolute', left: 110, top: 150, width: 820, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
              <div style={{fontSize: 30, fontWeight: 600, letterSpacing: '0.12em', color: '#276EF1'}}>THE GUIDE</div>
              <div style={{marginTop: 18, fontSize: 70, fontWeight: 700, lineHeight: 1.04, letterSpacing: '-0.03em', color: '#000'}}>Make Your First Online Dollar Effortlessly in 24 Hours <span style={{color: '#276EF1'}}>Using AI</span></div>
              <div style={{marginTop: 50}}>
                {TEACH.map((tx, i) => {
                  const ki = p(t, T.word + 0.7 + i * 0.55, T.word + 1.1 + i * 0.55, expo);
                  return (
                    <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, height: 86, opacity: ki, transform: `translateX(${(1 - ki) * -30}px)`}}>
                      <div style={{flex: 'none', width: 50, height: 50, borderRadius: 25, background: '#276EF1', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                        <svg width={28} height={28} viewBox="0 0 24 24"><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </div>
                      <div style={{fontSize: 42, fontWeight: 600, letterSpacing: '-0.02em', color: '#111'}}>{tx}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            {/* the real pages, one after another, on a small stack */}
            <div style={{position: 'absolute', left: 1000, top: 250, width: 820, height: 462, opacity: k, transform: `translateX(${(1 - k) * 60}px)`}}>
              {[2, 1].map((d) => <div key={d} style={{position: 'absolute', inset: 0, borderRadius: 14, background: '#E6E8EC', transform: `translate(${d * 16}px, ${d * 16}px)`, boxShadow: '0 10px 30px rgba(0,0,0,.08)'}} />)}
              {PAGES.map((pg, i) => {
                const ki = i === 0 ? 1 : p(t, T.word + 0.6 + i * per - 0.25, T.word + 0.6 + i * per + 0.1, inOut);
                if (i > cur + 1 || i < cur - 1) return null;
                return <Img key={pg} src={staticFile(`ad12/${pg}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', borderRadius: 14,
                  boxShadow: '0 30px 70px rgba(0,0,0,.18), 0 0 0 1px rgba(0,0,0,.08)', opacity: ki, transform: `translateX(${(1 - ki) * 80}px)`}} />;
              })}
            </div>
            <div style={{position: 'absolute', left: 1000, width: 820, top: 770, textAlign: 'center', fontSize: 34, fontWeight: 600, color: '#111', opacity: k}}>{PAGE_LABELS[cur]}</div>
            <div style={{position: 'absolute', left: 1000, width: 820, top: 830, display: 'flex', justifyContent: 'center', gap: 14, opacity: k}}>
              {PAGES.map((_, i) => <div key={i} style={{width: i === cur ? 40 : 14, height: 14, borderRadius: 7, background: i === cur ? '#276EF1' : '#D0D3D9'}} />)}
            </div>
          </AbsoluteFill>
        );
      })()}
      {/* ---------------- black end line */}
      {t >= T.endline && (
        <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontSize: 76, fontWeight: 600, letterSpacing: '-0.02em', color: '#fff', opacity: endK}}>Click See Details.</div>
        </AbsoluteFill>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad12;
