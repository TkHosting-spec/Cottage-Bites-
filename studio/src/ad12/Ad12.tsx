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
const Dashboard: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = p(t, at + 0.3, at + 2.2, inOut);
  const total = 500 * k, orders = Math.round(40 * k);
  const cum = SALES.map((_, i) => SALES.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const W = 900, H = 420;
  const pts = cum.map((v, i) => [i * W / 13, H - (v / 500) * (H - 30)]);
  const n = 1 + k * 13;
  const shown = pts.slice(0, Math.floor(n) + 1);
  const d = shown.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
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
        <div style={{position: 'absolute', left: 50, top: 260, padding: '6px 18px', borderRadius: 10, background: '#E3F6EA', color: '#0A7D3B', fontSize: 32, fontWeight: 600, opacity: p(t, at + 2.2, at + 2.6)}}>&#8599; first sale 14 days ago</div>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 30, top: 340, overflow: 'visible'}}>
          {range(5).map((i) => <line key={i} x1={0} x2={W} y1={30 + i * (H - 30) / 4} y2={30 + i * (H - 30) / 4} stroke="#ECEEF1" strokeWidth={2} />)}
          <path d={d + ` L ${shown[shown.length - 1][0]} ${H} L 0 ${H} Z`} fill="rgba(26,140,255,.12)" />
          <path d={d} fill="none" stroke={BLUE} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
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
      {/* latest order toast */}
      {(() => { const kk = p(t, at + 3.0, at + 3.5, expo); return (
        <div style={{position: 'absolute', left: 60, right: 60, top: 1460, height: 150, borderRadius: 28, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,.08)', opacity: kk, transform: `translateY(${(1 - kk) * 30}px)`, display: 'flex', alignItems: 'center', padding: '0 44px', gap: 28, boxSizing: 'border-box'}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: '#E3F6EA', color: '#0A7D3B', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700}}>$</div>
          <div><div style={{fontSize: 38, fontWeight: 600}}>New order · $12.50</div><div style={{fontSize: 30, color: '#777', marginTop: 4}}>just now</div></div>
        </div>
      ); })()}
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

const Chat: React.FC<{t: number; msgs: Msg[]; stamp: string; stampAt: number; prior?: Msg[]}> = ({t, msgs, stamp, stampAt, prior = []}) => {
  const xL = 60, xR = 1020;
  const all = [...prior.map((m) => ({...m, at: -1})), {me: false, at: stampAt, text: '__stamp'} as Msg, ...msgs];
  let y = 0;
  const pos = all.map((m) => { const s = m.text === '__stamp' ? {w: 0, h: 70} : size(m); const r = {y, ...s}; y += s.h + GAP + (m.text === '__stamp' ? 10 : 0); return r; });
  /* scroll so the newest visible message sits above y = 1650 */
  let last = 0;
  all.forEach((m, i) => { if (t >= m.at - 0.1) last = i; });
  const target = Math.max(0, pos[last].y + pos[last].h - 1500);
  // smooth scroll: ease from previous target over 0.5 s after each message
  const prevI = Math.max(0, last - 1);
  const prevT = Math.max(0, pos[prevI].y + pos[prevI].h - 1500);
  const sk = p(t, all[last].at - 0.1, all[last].at + 0.45, inOut);
  const off = lerp(prevT, target, sk) - 260;
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: F}}>
      {all.map((m, i) => {
        if (m.text === '__stamp') {
          const k = p(t, m.at, m.at + 0.4);
          return <div key={i} style={{position: 'absolute', left: 0, right: 0, top: pos[i].y - off + 12, textAlign: 'center', color: '#8E8E93', fontSize: 32, fontWeight: 500, opacity: k}}>{stamp}</div>;
        }
        const nextAt = m.at;
        const typing = !m.me && t > nextAt - 1.0 && t < nextAt && m.at > 0;
        return (
          <React.Fragment key={i}>
            {typing && (
              <div style={{position: 'absolute', left: xL, top: pos[i].y - off, width: 130, height: 84, borderRadius: 42, background: GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12}}>
                {range(3).map((j) => <div key={j} style={{width: 16, height: 16, borderRadius: 8, background: '#9A9AA0', opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 9 - j * 1.1))}} />)}
              </div>
            )}
            <Bubble m={m} t={m.at < 0 ? 99 : t} x={m.me ? xR : xL} y={pos[i].y - off} w={pos[i].w} h={pos[i].h} />
          </React.Fragment>
        );
      })}
      {/* top bar, like a messaging app */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 230, background: 'linear-gradient(#000 80%, rgba(0,0,0,0))', height: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 40, boxSizing: 'border-box'}}>
        <div style={{width: 92, height: 92, borderRadius: 46, background: 'linear-gradient(#6B7280, #4B5563)', color: '#fff', fontSize: 44, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>J</div>
        <div style={{color: '#fff', fontSize: 30, marginTop: 10, fontWeight: 500}}>Jordan &rsaquo;</div>
      </div>
    </AbsoluteFill>
  );
};

/* a soft tap ripple, no hands */
const Tap: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const k = p(t, at, at + 0.5, (v) => v);
  if (k <= 0 || k >= 1) return null;
  return <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, background: 'rgba(255,255,255,.35)', transform: `scale(${0.4 + k})`, opacity: 1 - k}} />;
};

export const Ad12: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const open = p(t, T.open, T.page, inOut);            // the link preview grows into the product page
  const laterK = p(t, T.later, T.later + 0.5, inOut) * (1 - p(t, T.back - 0.5, T.back, inOut));
  const dash = p(t, T.tap2 + 0.2, T.dash + 0.4, inOut);
  const endK = p(t, T.end, T.end + 0.8, expo);

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden', fontFamily: F}}>
      {/* 1 · the first chat */}
      {t < T.page + 0.1 && <Chat t={t} msgs={CHAT1} stamp="Tue 9:14 PM" stampAt={0.2} />}
      <Tap t={t} at={T.tap1} x={410} y={1420} />

      {/* 2 · the link opens into the product page */}
      {t >= T.open && t < T.later + 0.6 && (() => {
        const w = lerp(700, 1080, open), x = lerp(60, 0, open), y = lerp(1180, 0, open), h = lerp(700 * COVER_H / COVER_W + 150, 1920, open);
        const scroll = p(t, T.page + 2.6, T.later - 0.8, inOut) * 380;
        const out = p(t, T.later - 0.3, T.later + 0.3, inOut);
        const rows = ['Pick a niche people pay for', 'Create the product with AI', 'Launch your store'];
        return (
          <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: lerp(34, 0, open), overflow: 'hidden', background: '#fff', opacity: 1 - out}}>
            <div style={{position: 'absolute', left: 0, top: -scroll, width: 1080}}>
              <div style={{height: 150, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 26, boxSizing: 'border-box', fontSize: 30, color: '#666', borderBottom: '1px solid #eee'}}>mh-os-store.myshopify.com</div>
              <Img src={staticFile('ad12/cover.jpg')} style={{width: 1000, margin: '50px 40px 0', borderRadius: 18, display: 'block', boxShadow: '0 20px 50px rgba(0,0,0,.15)'}} />
              <div style={{padding: '50px 60px 0', fontSize: 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#111'}}>Make Your First Online Dollar Effortlessly in 24 Hours Using AI</div>
              <div style={{padding: '40px 60px 0'}}>
                {rows.map((r, i) => {
                  const k = p(t, T.page + 3.2 + i * 0.7, T.page + 3.8 + i * 0.7, expo);
                  return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, height: 100, opacity: k}}>
                    <div style={{width: 54, height: 54, borderRadius: 27, background: BLUE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 700}}>{i + 1}</div>
                    <div style={{fontSize: 46, fontWeight: 600, color: '#222'}}>{r}</div>
                  </div>;
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* 3 · two weeks later */}
      {laterK > 0.01 && (
        <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center', opacity: laterK}}>
          <div style={{color: '#fff', fontSize: 110, fontWeight: 700, letterSpacing: '-0.03em', transform: `scale(${lerp(0.96, 1.02, p(t, T.later, T.back, (v) => v))})`}}>2 weeks later</div>
        </AbsoluteFill>
      )}

      {/* 4 · back in the same chat */}
      {t >= T.back - 0.1 && t < T.dash + 0.5 && (
        <div style={{position: 'absolute', inset: 0, opacity: p(t, T.back - 0.1, T.back + 0.4)}}>
          <Chat t={t} msgs={CHAT2} stamp="Tue 7:02 PM" stampAt={T.back + 0.1} prior={CHAT1.slice(4)} />
          <Tap t={t} at={T.tap2} x={810} y={1500} />
        </div>
      )}

      {/* 5 · the screenshot opens into the dashboard */}
      {dash > 0.001 && t < T.end + 0.8 && (
        <div style={{position: 'absolute', left: lerp(600, 0, dash), top: lerp(1240, 0, dash), width: lerp(420, 1080, dash), height: lerp(520, 1920, dash), borderRadius: lerp(30, 0, dash), overflow: 'hidden', opacity: 1 - p(t, T.end, T.end + 0.6, inOut)}}>
          <div style={{width: 1080, height: 1920, transform: `scale(${lerp(420, 1080, dash) / 1080})`, transformOrigin: '0 0'}}><Dashboard t={t} at={T.dash} /></div>
        </div>
      )}

      {/* 6 · end card */}
      {endK > 0.01 && (
        <AbsoluteFill style={{background: '#000', opacity: endK * (1 - p(t, AD12_SECONDS - 0.6, AD12_SECONDS, inOut))}}>
          <Img src={staticFile('ad12/cover.jpg')} style={{position: 'absolute', left: 90, top: 560, width: 900, borderRadius: 18, boxShadow: '0 30px 80px rgba(0,0,0,.6)', transform: `translateY(${(1 - endK) * 40}px)`}} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', color: '#fff', fontSize: 80, fontWeight: 700, letterSpacing: '-0.02em'}}>Click See Details.</div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center', color: '#8E8E93', fontSize: 30}}>{DISCLAIMER}</div>
        </AbsoluteFill>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad12;
