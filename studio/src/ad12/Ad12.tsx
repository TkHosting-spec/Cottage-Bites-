/**
 * AD 12 v2 · MAKE YOUR FIRST ONLINE DOLLAR, told as one real-feeling text chat (client: "a realistic chat conversation…
 * someone shares they recently bought a digital product… sends the link… the other person opens it… two weeks later they
 * come back to the same chat: quit their job after making $500… a believable store dashboard").
 * Music only, ~44 s, 1080x1920 60 fps. The $500 result is a FICTIONAL, ILLUSTRATIVE scenario: the dashboard and the end card
 * carry "Dramatization. Fictional example. Results vary." The dashboard is a generic store admin (no third-party logo).
 * Story: chat (friend admits they bought a guide, made a first sale, sends the link) → the link preview opens into the
 * product page (real cover) → "2 weeks later" → back in the same chat: "just hit $500", "handed in my notice today" →
 * a screenshot bubble opens into the dashboard ($500.00 counting up, 40 orders, a 14-day chart) → cover + Click See Details.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {expo, inOut, lerp, measure, p, range, useReelFonts} from '../reel/kit';

export const AD12_SECONDS = 44.0;
const F = '"InterTightR", "Inter", -apple-system, Helvetica, Arial, sans-serif';
const BLUE = '#1A8CFF', GREY = '#2C2C2E';
const COVER_W = 2125, COVER_H = 1198; // ad12/cover.jpg, the guide's real cover
const DISCLAIMER = 'Dramatization. Fictional example. Results vary.';

/* beats in seconds (mirrored in tools/soundtrack_ad12.py) */
export const T = {
  c1: [0.6, 2.4, 3.8, 5.4, 7.4, 9.2, 10.8], tap1: 12.6, open: 13.0, page: 13.6, later: 21.2, back: 24.0,
  c2: [24.8, 26.3, 27.9, 29.6, 31.2], tap2: 32.6, dash: 33.0, end: 39.8,
};

type Msg = {me: boolean; text?: string; at: number; kind?: 'link' | 'shot'};
const CHAT1: Msg[] = [
  {me: true, text: 'how are you always online lately 😂', at: T.c1[0]},
  {me: false, text: "ok don't laugh", at: T.c1[1]},
  {me: false, text: 'i bought this guide last week', at: T.c1[2]},
  {me: false, text: 'it walks you through making a digital product with AI', at: T.c1[3]},
  {me: false, text: 'made my first sale yesterday', at: T.c1[4]},
  {me: true, text: 'wait what. send it', at: T.c1[5]},
  {me: false, kind: 'link', at: T.c1[6]},
];
const CHAT2: Msg[] = [
  {me: true, text: 'remember that guide you sent me?', at: T.c2[0]},
  {me: true, text: 'just hit $500 in sales', at: T.c2[1]},
  {me: true, text: 'handed in my notice today 😅', at: T.c2[2]},
  {me: false, text: 'NO WAY', at: T.c2[3]},
  {me: true, kind: 'shot', at: T.c2[4]},
];

const FS = 46, LH = 60, PADX = 34, PADY = 22, MAXW = 700;
const size = (m: Msg) => {
  if (m.kind === 'link') return {w: 700, h: 700 * COVER_H / COVER_W + 150};
  if (m.kind === 'shot') return {w: 420, h: 520};
  const tw = measure(m.text!, `400 ${FS}px InterTightR`);
  const lines = Math.ceil(tw / MAXW);
  return {w: Math.min(tw, MAXW) + PADX * 2 + 4, h: lines * LH + PADY * 2};
};
const GAP = 22;

/* the store dashboard (fictional figures) */
const SALES = [0, 12.5, 0, 25, 12.5, 37.5, 25, 50, 37.5, 62.5, 50, 62.5, 50, 75]; // 14 days, sums to 500
const Dashboard: React.FC<{t: number; at: number; live?: boolean}> = ({t, at, live = false}) => {
  const total = 500, orders = 40;
  const cum = SALES.map((_, i) => SALES.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const W = 900, H = 420;
  const pts = cum.map((v, i) => [i * W / 13, H - (v / 500) * (H - 30)]);
  const shown = pts;
  const d = shown.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
  const pulse = live ? ((t - at) % 1.6 + 1.6) % 1.6 / 1.6 : 1;
  const toast = live ? p(t, at + 2.85, at + 3.55, expo) : 0;
  const sweep = live ? p(t, at + 0.8, at + 2.4, inOut) : 0;
  return (
    <AbsoluteFill style={{background: '#F1F2F4', fontFamily: F, color: '#111'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: '#1F2124', display: 'flex', alignItems: 'flex-end', padding: '0 60px 34px', boxSizing: 'border-box', color: '#fff', fontSize: 44, fontWeight: 600}}>
        <div style={{width: 56, height: 56, borderRadius: 14, background: '#3A3D42', marginRight: 24}} />My store
      </div>
      <div style={{position: 'absolute', left: 60, top: 230, fontSize: 56, fontWeight: 700, letterSpacing: '-0.02em'}}>Analytics</div>
      <div style={{position: 'absolute', right: 60, top: 236, padding: '10px 26px', borderRadius: 14, background: '#fff', border: '2px solid #D5D8DD', fontSize: 34, fontWeight: 500}}>Last 14 days</div>
      {/* total sales */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 340, height: 800, borderRadius: 28, background: '#fff', boxShadow: '0 2px 0 #E1E3E6'}}>
        <div style={{position: 'absolute', left: 50, top: 46, fontSize: 38, fontWeight: 500, color: '#555'}}>Total sales</div>
        <div style={{position: 'absolute', left: 50, top: 100, fontSize: 124, fontWeight: 700, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums'}}>${total.toFixed(2)}</div>
        <div style={{position: 'absolute', left: 50, top: 260, padding: '6px 18px', borderRadius: 10, background: '#E3F6EA', color: '#0A7D3B', fontSize: 32, fontWeight: 600}}>&#8599; first sale 14 days ago</div>
        <div style={{position: 'absolute', left: 50, top: 236, height: 6, width: 560 * sweep, borderRadius: 3, background: BLUE, opacity: 0.85 * (1 - p(sweep, 0.85, 1) * 0.0)}} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 30, top: 340, overflow: 'visible'}}>
          {range(5).map((i) => <line key={i} x1={0} x2={W} y1={30 + i * (H - 30) / 4} y2={30 + i * (H - 30) / 4} stroke="#ECEEF1" strokeWidth={2} />)}
          <path d={d + ` L ${shown[shown.length - 1][0]} ${H} L 0 ${H} Z`} fill="rgba(26,140,255,.12)" />
          <path d={d} fill="none" stroke={BLUE} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={shown[shown.length - 1][0]} cy={shown[shown.length - 1][1]} r={11 + 26 * pulse} fill={BLUE} opacity={0.35 * (1 - pulse)} />
          <circle cx={shown[shown.length - 1][0]} cy={shown[shown.length - 1][1]} r={11} fill={BLUE} />
        </svg>
      </div>
      {/* orders + conversion */}
      {[['Orders', `${orders}`], ['Avg. order', '$12.50']].map(([a, b], i) => (
        <div key={i} style={{position: 'absolute', left: 60 + i * 490, top: 1180, width: 470, height: 230, borderRadius: 28, background: '#fff', boxShadow: '0 2px 0 #E1E3E6'}}>
          <div style={{position: 'absolute', left: 44, top: 40, fontSize: 36, fontWeight: 500, color: '#555'}}>{a}</div>
          <div style={{position: 'absolute', left: 44, top: 96, fontSize: 84, fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}>{b}</div>
        </div>
      ))}
      {/* milestone notification, arrives in the live view */}
      {toast > 0.001 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1460, height: 150, borderRadius: 28, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.08)', opacity: toast, transform: `translateY(${(1 - toast) * 40}px) scale(${lerp(0.97, 1, toast)})`, display: 'flex', alignItems: 'center', padding: '0 44px', gap: 28, boxSizing: 'border-box'}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: '#E3F6EA', color: '#0A7D3B', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700}}>$</div>
          <div><div style={{fontSize: 38, fontWeight: 600}}>You reached $500 in sales 🎉</div><div style={{fontSize: 30, color: '#777', marginTop: 4}}>just now</div></div>
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', fontSize: 32, fontWeight: 500, color: '#6B6F76'}}>{DISCLAIMER}</div>
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{m: Msg; t: number; x: number; y: number; w: number; h: number}> = ({m, t, x, y, w, h}) => {
  const k = p(t, m.at, m.at + 0.45, expo);
  if (k <= 0.001) return null;
  const bg = m.me ? BLUE : GREY;
  const left = m.me ? x - w : x;
  const style: React.CSSProperties = {position: 'absolute', left, top: y, width: w, height: h, opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${lerp(0.92, 1, k)})`, transformOrigin: m.me ? 'right bottom' : 'left bottom'};
  if (m.kind === 'link') {
    const ih = w * COVER_H / COVER_W;
    return (
      <div style={{...style, borderRadius: 34, overflow: 'hidden', background: GREY}}>
        <Img src={staticFile('ad12/cover.jpg')} style={{width: w, height: ih, display: 'block'}} />
        <div style={{padding: '22px 30px', color: '#fff'}}>
          <div style={{fontSize: 34, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>Make Your First Online Dollar…</div>
          <div style={{fontSize: 30, color: '#9A9AA0', marginTop: 8}}>mh-os-store.myshopify.com</div>
        </div>
      </div>
    );
  }
  if (m.kind === 'shot') {
    return (
      <div style={{...style, borderRadius: 30, overflow: 'hidden', background: '#F1F2F4', border: `6px solid ${BLUE}`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${(w - 12) / 1080})`, transformOrigin: '0 0'}}><Dashboard t={99} at={0} /></div>
      </div>
    );
  }
  return (
    <div style={{...style, borderRadius: 32, background: bg, color: '#fff', fontFamily: F, fontSize: FS, lineHeight: `${LH}px`, padding: `${PADY}px ${PADX}px`, boxSizing: 'border-box'}}>{m.text}</div>
  );
};

type ChatData = {all: Msg[]; pos: {y: number; w: number; h: number}[]; ev: [number, number][]};
const typingOf = (m: Msg) => !m.me && m.at > 0 && m.text !== '__stamp';
const buildChat = (msgs: Msg[], stampAt: number, prior: Msg[] = []): ChatData => {
  const all = [...prior.map((m) => ({...m, at: -1})), {me: false, at: stampAt, text: '__stamp'} as Msg, ...msgs];
  let y = 0;
  const pos = all.map((m) => { const s = m.text === '__stamp' ? {w: 0, h: 70} : size(m); const r = {y, ...s}; y += s.h + GAP + (m.text === '__stamp' ? 10 : 0); return r; });
  /* scroll keyframes: the typing indicator scrolls into view first, then the message itself */
  const ev: [number, number][] = [];
  let cur = 0;
  all.forEach((m, i) => {
    if (typingOf(m)) { const v = Math.max(cur, pos[i].y + 84 - 1500); ev.push([m.at - 1.0, v]); cur = v; }
    const v = Math.max(cur, pos[i].y + pos[i].h - 1500); ev.push([m.at - 0.12, v]); cur = v;
  });
  return {all, pos, ev};
};
/* scroll offset: a sum of eased steps, so the motion never jumps, even when steps overlap */
const chatOff = (t: number, c: ChatData) => {
  let off = 0, prev = 0;
  for (const [at, v] of c.ev) { off += (v - prev) * p(t, at, at + 0.6, inOut); prev = v; }
  return off - 260;
};
const chatRect = (t: number, c: ChatData, i: number) => {
  const m = c.all[i], r = c.pos[i];
  return {x: m.me ? 1020 - r.w : 60, y: r.y - chatOff(t, c), w: r.w, h: r.h};
};

const Chat: React.FC<{t: number; c: ChatData; stamp: string; hide?: number}> = ({t, c, stamp, hide = -1}) => {
  const xL = 60, xR = 1020;
  const off = chatOff(t, c);
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: F}}>
      {c.all.map((m, i) => {
        const pos = c.pos;
        if (m.text === '__stamp') {
          const k = p(t, m.at, m.at + 0.5, inOut);
          return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: pos[i].y - off + 12, textAlign: 'center', color: '#8E8E93', fontSize: 32, fontWeight: 500, opacity: k}}>{stamp}</div>;
        }
        if (i === hide) return null;
        const tyK = typingOf(m) ? p(t, m.at - 1.0, m.at - 0.75, inOut) * (1 - p(t, m.at - 0.05, m.at + 0.2, inOut)) : 0;
        return (
          <React.Fragment key={i}>
            {tyK > 0.001 && (
              <div style={{position: 'absolute', left: xL, top: pos[i].y - off, width: 130, height: 84, borderRadius: 42, background: GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                opacity: tyK, transform: `scale(${lerp(0.85, 1, tyK)})`, transformOrigin: 'left bottom'}}>
                {range(3).map((j) => { const w = 0.5 + 0.5 * Math.sin(t * 7 - j * 0.9); return <div key={j} style={{width: 16, height: 16, borderRadius: 8, background: '#9A9AA0', opacity: 0.4 + 0.6 * w, transform: `translateY(${-5 * w}px)`}} />; })}
              </div>
            )}
            <Bubble m={m} t={m.at < 0 ? 99 : t} x={m.me ? xR : xL} y={pos[i].y - off} w={pos[i].w} h={pos[i].h} />
          </React.Fragment>
        );
      })}
      {/* top bar, like a messaging app */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 260, background: 'linear-gradient(#000 80%, rgba(0,0,0,0))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 40, boxSizing: 'border-box'}}>
        <div style={{width: 92, height: 92, borderRadius: 46, background: 'linear-gradient(#6B7280, #4B5563)', color: '#fff', fontSize: 44, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>J</div>
        <div style={{color: '#fff', fontSize: 30, marginTop: 10, fontWeight: 500}}>Jordan &rsaquo;</div>
      </div>
    </AbsoluteFill>
  );
};

/* a soft tap ripple, no hands */
const Tap: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const k = p(t, at, at + 0.55, expo);
  if (k <= 0 || k >= 1) return null;
  return <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, background: 'rgba(255,255,255,.35)', transform: `scale(${0.4 + k})`, opacity: 1 - k}} />;
};

const OPEN_END = T.open + 0.75;                        // link → page morph
const DASH_A = T.tap2 + 0.2, DASH_B = T.tap2 + 1.0;    // screenshot → dashboard morph
const mix = (a: string, b: string, k: number) => {
  const h = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const x = h(a), y = h(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], k))).join(',')})`;
};

export const Ad12: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  /* laid out at render time, after the font has loaded, so bubbles fit their text */
  const C1 = buildChat(CHAT1, 0.2), C2 = buildChat(CHAT2, T.back + 0.1, CHAT1.slice(4));
  const LINK_I = C1.all.findIndex((m) => m.kind === 'link'), SHOT_I = C2.all.findIndex((m) => m.kind === 'shot');

  const open = p(t, T.open, OPEN_END, inOut);
  const dash = p(t, DASH_A, DASH_B, inOut);
  const linkR = chatRect(T.open, C1, LINK_I), shotR = chatRect(DASH_A, C2, SHOT_I);
  const RATIO = COVER_H / COVER_W;
  const fadeIn = p(t, 0, 0.5, inOut);

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden', fontFamily: F}}>
      {/* 1 · the first chat (dims as the link opens over it) */}
      {t < OPEN_END + 0.05 && (
        <div style={{position: 'absolute', inset: 0, opacity: fadeIn * (1 - 0.6 * open)}}>
          <Chat t={t} c={C1} stamp="Tue 9:14 PM" hide={t >= T.open ? LINK_I : -1} />
        </div>
      )}
      <Tap t={t} at={T.tap1} x={linkR.x + linkR.w * 0.5} y={linkR.y + linkR.h * 0.42} />

      {/* 2 · the link preview grows into the product page; its cover is the same image the whole way */}
      {t >= T.open && t < T.later + 0.6 && (() => {
        const scroll = p(t, OPEN_END + 0.3, T.later - 0.3, inOut) * 380;
        const out = p(t, T.later - 0.4, T.later + 0.3, inOut);
        const cx = lerp(linkR.x, 40, open), cy = lerp(linkR.y, 200, open) - scroll, cw = lerp(linkR.w, 1000, open);
        const pageIn = p(open, 0.55, 1, inOut);
        const rows = ['Pick a niche people pay for', 'Create the product with AI', 'Launch your store'];
        return (
          <div style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
            <div style={{position: 'absolute', left: lerp(linkR.x, 0, open), top: lerp(linkR.y, 0, open), width: lerp(linkR.w, 1080, open), height: lerp(linkR.h, 1920, open), borderRadius: lerp(34, 0, open), background: mix(GREY, '#FFFFFF', p(open, 0.1, 0.7, inOut)), overflow: 'hidden'}}>
              {/* the preview's caption, fading as the card grows */}
              <div style={{position: 'absolute', left: 30, top: linkR.w * RATIO + 22, color: '#fff', opacity: 1 - p(open, 0, 0.35, inOut)}}>
                <div style={{fontSize: 34, fontWeight: 600}}>Make Your First Online Dollar…</div>
                <div style={{fontSize: 30, color: '#9A9AA0', marginTop: 8}}>mh-os-store.myshopify.com</div>
              </div>
            </div>
            {/* page content, arriving in place */}
            <div style={{position: 'absolute', left: 0, top: -scroll, width: 1080, opacity: pageIn, transform: `translateY(${(1 - pageIn) * 24}px)`}}>
              <div style={{height: 150, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 26, boxSizing: 'border-box', fontSize: 30, color: '#666', borderBottom: '1px solid #eee'}}>mh-os-store.myshopify.com</div>
              <div style={{height: 1000 * RATIO + 50}} />
              <div style={{padding: '50px 60px 0', fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#111'}}>Make Your First Online Dollar Effortlessly in 24 Hours Using AI</div>
              <div style={{padding: '40px 60px 0'}}>
                {rows.map((r, i) => {
                  const k = p(t, OPEN_END + 0.9 + i * 0.55, OPEN_END + 1.6 + i * 0.55, inOut);
                  return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, height: 100, opacity: k, transform: `translateX(${(1 - k) * 30}px)`}}>
                    <div style={{width: 54, height: 54, borderRadius: 27, background: BLUE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700}}>{i + 1}</div>
                    <div style={{fontSize: 46, fontWeight: 600, color: '#222'}}>{r}</div>
                  </div>;
                })}
              </div>
            </div>
            <Img src={staticFile('ad12/cover.jpg')} style={{position: 'absolute', left: cx, top: cy, width: cw, height: cw * RATIO, borderRadius: lerp(0, 18, open),
              boxShadow: `0 20px 50px rgba(0,0,0,${0.15 * open})`}} />
          </div>
        );
      })()}

      {/* 3 · two weeks later (a clean dip through black) */}
      {(() => {
        const k = p(t, T.later + 0.1, T.later + 0.8, inOut) * (1 - p(t, T.back - 0.6, T.back - 0.05, inOut));
        if (k <= 0.001) return null;
        const z = lerp(0.97, 1.03, p(t, T.later, T.back, inOut));
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: k}}>
            <div style={{color: '#fff', fontSize: 110, fontWeight: 700, letterSpacing: '-0.03em', transform: `scale(${z})`, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined}}>2 weeks later</div>
          </AbsoluteFill>
        );
      })()}

      {/* 4 · back in the same chat (dims as the screenshot opens) */}
      {t >= T.back - 0.15 && t < DASH_B + 0.05 && (
        <div style={{position: 'absolute', inset: 0, opacity: p(t, T.back - 0.15, T.back + 0.45, inOut) * (1 - 0.6 * dash)}}>
          <Chat t={t} c={C2} stamp="Tue 7:02 PM" hide={t >= DASH_A ? SHOT_I : -1} />
        </div>
      )}
      <Tap t={t} at={T.tap2} x={shotR.x + shotR.w / 2} y={shotR.y + shotR.h / 2} />

      {/* 5 · the screenshot grows into the live dashboard, then a slow push-in toward the total */}
      {t >= DASH_A && t < T.end + 0.8 && (() => {
        const w = lerp(shotR.w, 1080, dash), h = lerp(shotR.h, 1920, dash), bw = lerp(6, 0, dash);
        const push = p(t, DASH_B, T.end + 0.6, inOut);
        return (
          <div style={{position: 'absolute', left: lerp(shotR.x, 0, dash), top: lerp(shotR.y, 0, dash), width: w, height: h, borderRadius: lerp(30, 0, dash), overflow: 'hidden', border: `${bw}px solid ${BLUE}`, boxSizing: 'border-box', background: '#F1F2F4'}}>
            <div style={{width: 1080, height: 1920, transform: `scale(${(w - 2 * bw) / 1080})`, transformOrigin: '0 0'}}>
              <div style={{width: 1080, height: 1920, transform: `scale(${lerp(1, 1.06, push)})`, transformOrigin: '320px 520px'}}><Dashboard t={t} at={DASH_B - 0.4} live /></div>
            </div>
          </div>
        );
      })()}

      {/* 6 · dip to black, then the end card */}
      {(() => {
        const dip = p(t, T.end, T.end + 0.6, inOut);
        const k = p(t, T.end + 0.45, T.end + 1.3, inOut);
        const fade = 1 - p(t, AD12_SECONDS - 0.6, AD12_SECONDS, inOut);
        if (dip <= 0.001) return null;
        return (
          <AbsoluteFill style={{background: `rgba(0,0,0,${dip})`}}>
            <div style={{position: 'absolute', inset: 0, opacity: k * fade}}>
              <Img src={staticFile('ad12/cover.jpg')} style={{position: 'absolute', left: 90, top: 560, width: 900, borderRadius: 18, boxShadow: '0 30px 80px rgba(0,0,0,.6)',
                transform: `translateY(${(1 - k) * 30}px) scale(${lerp(0.97, 1, k) * lerp(1, 1.02, p(t, T.end + 1.3, AD12_SECONDS, inOut))})`}} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', color: '#fff', fontSize: 80, fontWeight: 700, letterSpacing: '-0.02em', transform: `translateY(${(1 - p(t, T.end + 0.7, T.end + 1.5, inOut)) * 24}px)`, opacity: p(t, T.end + 0.7, T.end + 1.5, inOut)}}>Click See Details.</div>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', color: '#8E8E93', fontSize: 30}}>{DISCLAIMER}</div>
            </div>
          </AbsoluteFill>
        );
      })()}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad12;
