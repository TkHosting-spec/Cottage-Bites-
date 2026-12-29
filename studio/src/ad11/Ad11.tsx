/**
 * AD 11 · MAKE YOUR FIRST ONLINE DOLLAR, music + UI sound only (no narrator), ~29.5 s, 1080x1920 60 fps.
 * Format from the client's reference (a text chat whose last message opens an app, then the app's own steps), with our
 * own messages, our palette and no third-party branding:
 * chat ("i hate my job / can't quit / everyone online is making money except me" → the friend: "bought this last month",
 * the guide, "look at my dashboard" + a photo of it) → the photo opens full screen: a PROGRESS dashboard (no earnings: ad
 * policy + house rule) → "your turn": search "my first online dollar", results, the guide's card with See Details,
 * status cards, a dot travelling to "Your first online dollar", a notification → crown + "Click See Details." (nothing after).
 * Score + SFX: tools/soundtrack_ad11.py (timings in T are mirrored there).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, LiveSky, Rise, back, expo, inOut, lerp, p, range, useReelFonts} from '../reel/kit';

const SANS = '"InterTightR", "Inter", Helvetica, Arial, "Noto Color Emoji", sans-serif';

/* every beat, in seconds (mirrored in tools/soundtrack_ad11.py) */
export const T = {
  m: [0.5, 2.3, 3.6, 4.9, 7.2, 8.3, 9.4, 10.2], // chat messages land
  dots: [[1.6, 2.3], [6.0, 7.2]] as [number, number][], // typing indicators [from, to]
  open: 11.6, // the dashboard photo opens full screen
  checks: [12.6, 13.2, 13.8], pending: 14.4,
  turn: 15.6, // "your turn": search bar
  typeFrom: 16.1, typeTo: 17.3,
  results: [17.6, 18.1, 18.6],
  pick: 19.1, press: 20.2,
  status: [20.7, 21.9, 23.0],
  road: 23.4, arrive: 25.6,
  notif: 25.0,
  cta: 26.8, end: 29.6,
};
export const AD11_SECONDS = T.end;

type Msg = {who: 'them' | 'me'; text?: string; kind?: 'guide' | 'photo'};
const MSGS: Msg[] = [
  {who: 'them', text: "u good? you've been quiet all week"},
  {who: 'me', text: 'honestly i hate my job 😮‍💨'},
  {who: 'me', text: "but i can't quit. it's my only income"},
  {who: 'me', text: 'and everyone online is making money except me'},
  {who: 'them', text: 'lol i was there. bought this last month 👇'},
  {who: 'them', kind: 'guide'},
  {who: 'them', text: 'look at my dashboard now'},
  {who: 'them', kind: 'photo'},
];

const BUB = {them: '#1E2533', me: '#397DFF'};
const FS = 40;

/* the progress dashboard (also shown small inside the photo bubble) */
const Dashboard: React.FC<{t: number; w: number; live: boolean}> = ({t, w, live}) => {
  const s = w / 860;
  const rows: [string, string][] = [['Idea picked', 'Day 1'], ['Product made with AI', 'Day 1'], ['Store live', 'Day 2']];
  return (
    <div style={{width: 860, height: 1000, transform: `scale(${s})`, transformOrigin: '0 0', position: 'relative', fontFamily: SANS, color: C.card}}>
      <div style={{position: 'absolute', left: 60, top: 60, fontWeight: 500, fontSize: 24, letterSpacing: '0.32em', color: '#6E7A93'}}>DASHBOARD</div>
      <div style={{position: 'absolute', left: 60, top: 104, fontWeight: 600, fontSize: 58, letterSpacing: '-0.03em'}}>My first online dollar</div>
      <div style={{position: 'absolute', left: 60, top: 188, width: 740, height: 10, borderRadius: 5, background: C.dim}}>
        <div style={{width: `${(live ? 75 * p(t, T.checks[0], T.checks[2] + 0.4) : 75)}%`, height: '100%', borderRadius: 5, background: 'linear-gradient(90deg, #397DFF, #8DB5FF)', boxShadow: '0 0 18px rgba(57,125,255,.8)'}} />
      </div>
      {rows.map(([label, day], i) => {
        const k = live ? p(t, T.checks[i], T.checks[i] + 0.35) : 1;
        return (
          <div key={i} style={{position: 'absolute', left: 60, top: 260 + i * 150, width: 740, height: 120, borderRadius: 26, background: 'rgba(23,29,41,.9)', border: `1px solid rgba(141,181,255,${0.15 + 0.25 * k})`}}>
            <div style={{position: 'absolute', left: 32, top: 30, width: 60, height: 60, borderRadius: '50%', background: k > 0.02 ? 'radial-gradient(circle at 35% 30%, #DCE8FF, #397DFF 62%, #1F4FB8)' : C.dim, boxShadow: `0 0 ${30 * k}px rgba(57,125,255,.8)`, transform: `scale(${1 + 0.2 * Math.sin(Math.PI * k)})`}}>
              <svg width={60} height={60} viewBox="0 0 60 60"><path d="M18 31l8 8 16-18" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={44} strokeDashoffset={44 * (1 - k)} /></svg>
            </div>
            <div style={{position: 'absolute', left: 120, top: 38, fontWeight: 500, fontSize: 38}}>{label}</div>
            <div style={{position: 'absolute', right: 34, top: 44, fontWeight: 500, fontSize: 26, color: '#6E7A93'}}>{day}</div>
          </div>
        );
      })}
      {(() => {
        const k = live ? p(t, T.pending, T.pending + 0.4) : 1, pulse = 0.5 + 0.5 * Math.sin(t * 5);
        return (
          <div style={{position: 'absolute', left: 60, top: 710, width: 740, height: 120, borderRadius: 26, background: 'rgba(23,29,41,.9)', border: '1px dashed rgba(141,181,255,.4)', opacity: 0.4 + 0.6 * k}}>
            <div style={{position: 'absolute', left: 50, top: 48, width: 24, height: 24, borderRadius: '50%', background: C.glow, boxShadow: `0 0 ${10 + 20 * pulse}px #397DFF`, opacity: 0.6 + 0.4 * pulse}} />
            <div style={{position: 'absolute', left: 120, top: 38, fontWeight: 500, fontSize: 38}}>First sale</div>
            <div style={{position: 'absolute', right: 34, top: 44, fontWeight: 500, fontSize: 26, color: C.glow}}>on the way</div>
          </div>
        );
      })()}
    </div>
  );
};

/* a white-free, on-brand glass card for the app steps */
const Glass: React.FC<{x: number; y: number; w: number; h: number; k: number; out?: number; children: React.ReactNode; r?: number}> = ({x, y, w, h, k, out = 0, children, r = 30}) => {
  if (k <= 0.01 || out >= 0.99) return null;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: r, opacity: k * (1 - out),
      transform: `translateY(${(1 - k) * 40 - out * 40}px) scale(${lerp(0.92, 1, k)})`, filter: k < 1 || out > 0 ? `blur(${(1 - k) * 10 + out * 10}px)` : undefined,
      background: 'linear-gradient(160deg, rgba(57,125,255,.16), rgba(23,29,41,.9) 45%, rgba(11,14,20,.94))', border: '1px solid rgba(141,181,255,.32)',
      boxShadow: '0 50px 100px rgba(0,0,0,.65), 0 0 60px rgba(57,125,255,.18), inset 0 1px 0 rgba(255,255,255,.14)', fontFamily: SANS, color: C.card, overflow: 'hidden'}}>
      {children}
    </div>
  );
};

const QUERY = 'my first online dollar';

export const Ad11: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  /* ---- chat layout: messages stack from the top, the list scrolls up as it grows */
  const heights = MSGS.map((m) => (m.kind === 'guide' ? 300 : m.kind === 'photo' ? 520 : m.text && m.text.length > 30 ? 150 : 96));
  const tops: number[] = []; let acc = 0;
  heights.forEach((h, i) => { tops.push(acc); acc += h + 22 + (i > 0 && MSGS[i].who !== MSGS[i - 1].who ? 20 : 0); });
  const shown = MSGS.map((_, i) => p(t, T.m[i] - 0.05, T.m[i] + 0.35, back));
  const scrollTo = (i: number) => Math.max(0, tops[i] + heights[i] - 1150);
  const scroll = MSGS.reduce((s, _, i) => lerp(s, scrollTo(i), p(t, T.m[i] - 0.1, T.m[i] + 0.45, inOut)), 0);
  const chatOut = p(t, T.open, T.open + 0.9, inOut);

  /* the photo bubble's rectangle, for the open-up transition */
  const PH = {x: 120, y: 260 + tops[7] - scroll, w: 470, h: 520};
  const DASH = {x: 110, y: 420, w: 860, h: 1000};
  const op = p(t, T.open, T.open + 0.9, inOut);
  const dashOut = p(t, T.turn - 0.3, T.turn + 0.4, inOut);
  const dr = {x: lerp(PH.x, DASH.x, op), y: lerp(PH.y, DASH.y, op), w: lerp(PH.w, DASH.w, op), h: lerp(PH.h, DASH.h, op)};

  /* ---- app steps */
  const appOut = p(t, T.cta - 0.4, T.cta + 0.3, inOut);
  const typed = QUERY.slice(0, Math.round(QUERY.length * p(t, T.typeFrom, T.typeTo, (x) => x)));
  const searchK = p(t, T.turn, T.turn + 0.5) * (1 - p(t, T.pick - 0.2, T.pick + 0.3, inOut));
  const pickK = p(t, T.pick, T.pick + 0.5);
  const pickOut = p(t, T.status[0] - 0.3, T.status[0] + 0.2, inOut);
  const pressed = Math.sin(Math.PI * p(t, T.press, T.press + 0.3));
  const roadK = p(t, T.road, T.road + 0.6);

  const timeTag = p(t, 0, 0.5) * (1 - chatOut);
  const glowA = 0.25 + 0.35 * op * (1 - dashOut) + 0.3 * roadK * (1 - appOut);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden', fontFamily: SANS}}>
      <LiveSky t={t} cam={{x: 0, y: t * 30, z: t * 0.03}} glow={{x: 540, y: 1000, r: 700, a: glowA}} />

      {/* ---------------- the chat */}
      {chatOut < 1 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - chatOut * 0.9}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontSize: 24, fontWeight: 500, color: '#6E7A93', letterSpacing: '0.04em', opacity: timeTag}}>Today 9:41 PM</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 260, transform: `translateY(${-scroll}px)`}}>
            {MSGS.map((m, i) => {
              const k = shown[i];
              if (k <= 0.001) return null;
              const me = m.who === 'me';
              const style: React.CSSProperties = {position: 'absolute', top: tops[i], [me ? 'right' : 'left']: 80, maxWidth: 720, opacity: Math.min(1, k * 1.4),
                transform: `translateY(${(1 - k) * 30}px) scale(${lerp(0.85, 1, k)})`, transformOrigin: me ? '100% 100%' : '0 100%'};
              if (m.kind === 'guide') return (
                <div key={i} style={{...style, width: 470, height: 300, borderRadius: 32, overflow: 'hidden', background: BUB.them, border: '1px solid rgba(141,181,255,.25)'}}>
                  <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 30%, rgba(57,125,255,.35), transparent 60%)'}} />
                  <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 34, top: 30, width: 70, height: 70, objectFit: 'contain', filter: 'drop-shadow(0 0 14px rgba(57,125,255,.7))'}} />
                  <div style={{position: 'absolute', left: 34, top: 118, right: 30, fontWeight: 600, fontSize: 38, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff'}}>Make Your First<br /><span style={{color: C.glow}}>Online Dollar</span></div>
                  <div style={{position: 'absolute', left: 34, bottom: 26, fontWeight: 500, fontSize: 20, letterSpacing: '0.3em', color: '#6E7A93'}}>MILLIONAIRE HABITS OS</div>
                </div>
              );
              if (m.kind === 'photo') return op > 0.001 ? null : (
                <div key={i} style={{...style, width: PH.w, height: PH.h, borderRadius: 32, overflow: 'hidden', background: C.navy, border: '1px solid rgba(141,181,255,.25)'}}>
                  <Dashboard t={t} w={PH.w} live={false} />
                </div>
              );
              return (
                <div key={i} style={{...style, padding: '24px 34px', borderRadius: 40, [me ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 12, background: me ? BUB.me : BUB.them,
                  color: '#fff', fontSize: FS, lineHeight: 1.25, fontWeight: 500, boxShadow: me ? '0 0 40px rgba(57,125,255,.35)' : undefined}}>{m.text}</div>
              );
            })}
            {/* typing indicators */}
            {T.dots.map(([a, b], j) => {
              const k = p(t, a, a + 0.25) * (1 - p(t, b - 0.15, b, inOut));
              if (k <= 0.01) return null;
              const next = j === 0 ? 1 : 4, me = MSGS[next].who === 'me';
              return (
                <div key={j} style={{position: 'absolute', top: tops[next], [me ? 'right' : 'left']: 80, padding: '30px 34px', borderRadius: 40, background: me ? BUB.me : BUB.them, opacity: k, display: 'flex', gap: 12}}>
                  {range(3).map((d) => <div key={d} style={{width: 16, height: 16, borderRadius: 8, background: '#fff', opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - d * 0.9))}} />)}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- the photo opens into the dashboard */}
      {op > 0.001 && dashOut < 1 && (
        <div style={{position: 'absolute', left: dr.x, top: dr.y, width: dr.w, height: dr.h, borderRadius: lerp(32, 44, op), overflow: 'hidden', background: C.navy,
          border: '1px solid rgba(141,181,255,.3)', boxShadow: `0 60px 140px rgba(0,0,0,.75), 0 0 ${100 * op}px rgba(57,125,255,.3)`, opacity: 1 - dashOut, filter: dashOut > 0 ? `blur(${dashOut * 14}px)` : undefined,
          transform: `scale(${1 - 0.06 * dashOut})`}}>
          <Dashboard t={t} w={dr.w} live />
        </div>
      )}

      {/* ---------------- your turn: the app steps */}
      {t > T.turn - 0.2 && appOut < 1 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - appOut}}>
          <Rise t={t} at={T.turn} dur={0.5} style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontWeight: 600, fontSize: 84, letterSpacing: '-0.035em', color: '#fff', opacity: t > T.cta - 0.4 ? 0 : undefined}}>
            {t < T.road ? <>Your <span style={{color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.6)'}}>turn.</span></> : <>Start <span style={{color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.6)'}}>tonight.</span></>}
          </Rise>

          {/* search */}
          <Glass x={540} y={760} w={860} h={130} k={searchK} r={65}>
            <svg width={40} height={40} viewBox="0 0 24 24" style={{position: 'absolute', left: 44, top: 45}}><circle cx={10} cy={10} r={7} fill="none" stroke="#8DB5FF" strokeWidth={2.4} /><path d="M15 15l6 6" stroke="#8DB5FF" strokeWidth={2.4} strokeLinecap="round" /></svg>
            <div style={{position: 'absolute', left: 110, top: 40, fontSize: 42, fontWeight: 500, color: typed ? C.card : '#6E7A93'}}>
              {typed || 'What do you want to start?'}
              {t > T.typeFrom - 0.3 && <span style={{display: 'inline-block', width: 3, height: 46, marginLeft: 4, verticalAlign: -8, background: C.glow, opacity: Math.floor(t * 2.4) % 2 ? 1 : 0.2}} />}
            </div>
          </Glass>
          {/* results */}
          {['Sell a template', 'Sell a short guide', 'Make Your First Online Dollar'].map((r, i) => {
            const k = p(t, T.results[i], T.results[i] + 0.35) * (1 - p(t, T.pick - 0.2, T.pick + 0.3, inOut));
            const hi = i === 2 ? p(t, T.results[2] + 0.2, T.results[2] + 0.5) : 0;
            return (
              <Glass key={i} x={540} y={940 + i * 150} w={860} h={120} k={k} r={28}>
                <div style={{position: 'absolute', inset: 0, background: `rgba(57,125,255,${0.22 * hi})`}} />
                <div style={{position: 'absolute', left: 40, top: 34, width: 52, height: 52, borderRadius: 14, background: C.deep, border: '1px solid rgba(141,181,255,.3)'}} />
                <div style={{position: 'absolute', left: 120, top: 36, fontSize: 38, fontWeight: 500, color: hi > 0.5 ? '#fff' : C.line}}>{r}</div>
              </Glass>
            );
          })}

          {/* the pick: the guide's card */}
          <Glass x={540} y={1000} w={880} h={520} k={pickK} out={pickOut}>
            <div style={{position: 'absolute', left: 44, top: 44, width: 180, height: 230, borderRadius: 16, background: 'linear-gradient(150deg, #1E2740, #0D111B)', border: '1px solid rgba(141,181,255,.4)', boxShadow: '0 0 40px rgba(57,125,255,.3)'}}>
              <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 55, top: 28, width: 70, height: 70, objectFit: 'contain'}} />
              <div style={{position: 'absolute', left: 14, right: 14, top: 112, textAlign: 'center', fontWeight: 600, fontSize: 22, lineHeight: 1.1, color: '#fff'}}>Make Your First <span style={{color: C.glow}}>Online Dollar</span></div>
            </div>
            <div style={{position: 'absolute', left: 260, top: 50, right: 40, fontWeight: 600, fontSize: 46, lineHeight: 1.08, letterSpacing: '-0.02em', color: '#fff'}}>Make Your First Online Dollar</div>
            <div style={{position: 'absolute', left: 260, top: 180, display: 'flex', gap: 14}}>
              {['24 hours', 'AI tools', 'No upfront cost'].map((c) => <div key={c} style={{padding: '10px 20px', borderRadius: 30, background: 'rgba(57,125,255,.16)', border: '1px solid rgba(141,181,255,.35)', fontSize: 24, fontWeight: 500, color: C.glow}}>{c}</div>)}
            </div>
            <div style={{position: 'absolute', left: 44, right: 44, bottom: 44, height: 120, borderRadius: 60, background: `radial-gradient(circle at 50% 0%, #8FB6FF, #397DFF 70%)`, transform: `scale(${1 - 0.05 * pressed})`,
              boxShadow: `0 0 ${40 + 60 * pressed}px rgba(57,125,255,.7)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 600, color: '#fff', letterSpacing: '-0.01em'}}>See Details</div>
          </Glass>

          {/* status cards */}
          {[['Plan requested', 'Finding your first idea'], ['Idea found!', 'Start where you are'], ['Your first dollar is on the way', 'Keep going']].map(([a, b], i) => {
            const k = p(t, T.status[i], T.status[i] + 0.4), out = i < 2 ? p(t, T.status[i + 1] - 0.2, T.status[i + 1] + 0.1, inOut) : p(t, T.road - 0.2, T.road + 0.3, inOut);
            const bar = p(t, T.status[i] + 0.2, (i < 2 ? T.status[i + 1] : T.road) - 0.1, (x) => x);
            return (
              <Glass key={i} x={540} y={900} w={760} h={190} k={k} out={out} r={30}>
                <div style={{position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center', fontSize: 44, fontWeight: 600, color: '#fff'}}>{a}</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 100, textAlign: 'center', fontSize: 28, fontWeight: 500, color: '#8A96AD'}}>{b}</div>
                <div style={{position: 'absolute', left: 50, right: 50, bottom: 22, height: 6, borderRadius: 3, background: C.dim}}><div style={{width: `${bar * 100}%`, height: '100%', borderRadius: 3, background: i === 1 ? C.glow : C.b3, boxShadow: '0 0 12px #397DFF'}} /></div>
              </Glass>
            );
          })}

          {/* the road: a dot travels to the pin */}
          {roadK > 0.01 && (() => {
            const go = p(t, T.road + 0.4, T.arrive, inOut);
            const path = (k: number) => ({x: lerp(220, 860, k), y: 1450 - 520 * k + 120 * Math.sin(Math.PI * k)});
            const n = 50, pts = range(n + 1).map((i) => path(i / n)), d = pts.map((q, i) => `${i ? 'L' : 'M'}${q.x} ${q.y}`).join(' ');
            const lit = pts.slice(0, Math.max(1, Math.round(go * n)) + 1).map((q, i) => `${i ? 'L' : 'M'}${q.x} ${q.y}`).join(' ');
            const me = path(go), pin = path(1), arrived = p(t, T.arrive - 0.1, T.arrive + 0.4);
            return (
              <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: roadK}}>
                <defs><filter id="rgl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
                <path d={d} stroke={C.deep} strokeWidth={46} fill="none" strokeLinecap="round" />
                <path d={d} stroke={C.dim} strokeWidth={4} strokeDasharray="18 22" fill="none" />
                <path d={lit} stroke="#8DB5FF" strokeWidth={8} fill="none" strokeLinecap="round" filter="url(#rgl)" />
                <g transform={`translate(${pin.x} ${pin.y - 20})`}>
                  <path d="M0 0c-26-34-40-52-40-74a40 40 0 0 1 80 0c0 22-14 40-40 74z" fill={arrived > 0.5 ? C.glow : '#2A3448'} stroke="#8DB5FF" strokeWidth={2} filter={arrived > 0.5 ? 'url(#rgl)' : undefined} />
                  <circle cx={0} cy={-74} r={14} fill={C.bg} />
                </g>
                <text x={pin.x - 20} y={pin.y - 150} textAnchor="end" fontFamily={SANS} fontWeight={500} fontSize={30} fill={C.card}>Your first online dollar</text>
                <circle cx={me.x} cy={me.y} r={24 + 6 * Math.sin(t * 6)} fill="rgba(57,125,255,.25)" />
                <circle cx={me.x} cy={me.y} r={15} fill="#fff" stroke={C.b3} strokeWidth={6} filter="url(#rgl)" />
              </svg>
            );
          })()}

          {/* notification */}
          {(() => {
            const k = p(t, T.notif, T.notif + 0.5, back);
            if (k <= 0.01) return null;
            return (
              <div style={{position: 'absolute', left: 60, right: 60, top: lerp(-200, 120, Math.min(1, k)), height: 160, borderRadius: 36, background: 'rgba(23,29,41,.94)', border: '1px solid rgba(141,181,255,.3)',
                boxShadow: '0 30px 80px rgba(0,0,0,.6)', fontFamily: SANS}}>
                <div style={{position: 'absolute', left: 30, top: 32, width: 96, height: 96, borderRadius: 24, background: C.navy, border: '1px solid rgba(141,181,255,.3)'}}>
                  <Img src={staticFile('quiet2/crown.png')} style={{width: 80, height: 80, margin: 8, objectFit: 'contain'}} />
                </div>
                <div style={{position: 'absolute', left: 150, top: 30, fontSize: 26, fontWeight: 600, color: '#fff'}}>Millionaire Habits OS <span style={{fontWeight: 500, color: '#6E7A93', marginLeft: 10}}>now</span></div>
                <div style={{position: 'absolute', left: 150, top: 72, right: 30, fontSize: 30, fontWeight: 500, color: C.line, lineHeight: 1.25}}>You don&apos;t need to quit first. Start tonight.</div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ---------------- CTA: the only thing after it is the hold */}
      {t >= T.cta - 0.2 && (() => {
        const k = p(t, T.cta, T.cta + 0.8, expo);
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 140}}>
            <svg width={1080} height={400} style={{position: 'absolute', top: 640, opacity: k * 0.9}}>
              <ellipse cx={540} cy={200} rx={330 * (0.85 + 0.15 * k)} ry={80} fill="none" stroke="#8DB5FF" strokeOpacity={0.2} />
              <ellipse cx={540} cy={200} rx={430 * (0.85 + 0.15 * k)} ry={110} fill="none" stroke="#8DB5FF" strokeOpacity={0.1} />
            </svg>
            <Img src={staticFile('quiet2/crown.png')} style={{width: 260, height: 260, objectFit: 'contain', opacity: k, transform: `scale(${0.9 + 0.1 * k})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.6))'}} />
            <div style={{fontWeight: 500, fontSize: 24, letterSpacing: '0.42em', color: '#8A96AD', marginTop: 18, opacity: k}}>MILLIONAIRE HABITS OS</div>
            <div style={{fontWeight: 600, letterSpacing: '-0.035em', color: '#fff', fontSize: 116, marginTop: 70, textAlign: 'center'}}>
              <Rise t={t} at={T.cta + 0.35} dur={0.4}>{'Click '}</Rise>
              <Rise t={t} at={T.cta + 0.55} dur={0.4} style={{color: C.glow, textShadow: '0 0 34px rgba(57,125,255,.6)'}}>{'See Details.'}</Rise>
            </div>
          </AbsoluteFill>
        );
      })()}

      <AbsoluteFill style={{background: '#000', opacity: p(t, T.end - 0.5, T.end, inOut)}} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad11;
