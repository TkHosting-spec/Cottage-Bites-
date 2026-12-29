/**
 * AD 13 · THE INVISIBLE SKILL YOU'RE MISSING, recreated in the visual language of the client's reference ad (a bold
 * motion graphic "filmed" on a laptop in a dark purple room, a TikTok caption on top). Music + sound only, ~49 s, 1080x1920.
 * Reference devices kept: the laptop-in-a-room frame with a slight handheld drift, a light grey-white screen with small
 * glossy spheres at its edges, ONE glossy 3D blob with a number and a face at the centre that melts and gets "bitten" by
 * little characters (each with a minus number), a huge heavy punch word ("LYING."), quiet small captions written word by
 * word with one leaning accent word, a dark night beat (a clock, a pile of tabs), the product wordmark, things "melting into
 * one", feature micro-stories (a toggle, a morning at 7:02, a row that fills), a short "Less X." line, a dark pill CTA.
 * Adapted: Electric Blue replaces the reference's orange (house palette; it also matches the cover), accent words lean in
 * Inter Tight italic (no serif). Copy comes from the guide: the traps it names (waiting for motivation, another course
 * first, more money first), "Consistent Execution Under Pressure", the four-step framework (one micro-action daily, measure
 * it, decide in advance, adjust weekly) and the seven-day skill test (fail once, restart).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {expo, inOut, lerp, p, range, useReelFonts} from '../reel/kit';

export const AD13_SECONDS = 49.0;
const F = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const B = '#397DFF', BL = '#8DB5FF', BD = '#1E4FC9', INK = '#0E1320', SOFT = '#EEF1F6';
const IW = 2875, IH = 1620;
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* beats (mirrored in tools/soundtrack_ad13.py) */
export const T = {
  plan: 0.0, lying: 3.0, burst: 5.2, says: 6.0, did: 7.8, q: 9.8,
  bites: [11.4, 13.4, 15.4, 17.4], night: 19.4, clock: 20.4, tabs: 23.0, tabsMore: 24.2,
  mark: 26.2, cover: 28.0, melt: 30.6, skill: 31.8, f1: 34.0, f2: 36.6, f3: 39.4, f4: 42.0, less: 44.4, cta: 46.0, end: 49.0,
};

/* screen space: 1600 x 1000, drawn inside the laptop */
const SW = 1600, SH = 1000;

/* a caption on the screen, words written one by one; *word* leans (italic) in blue */
const Cap: React.FC<{t: number; at: number; out: number; text: string; y?: number; size?: number; col?: string}> = ({t, at, out, text, y = 70, size = 60, col = INK}) => {
  const o = 1 - p(t, out - 0.3, out, inOut);
  if (t < at - 0.05 || o <= 0) return null;
  const ws = text.split(' ');
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', fontFamily: F, fontSize: size, fontWeight: 500, letterSpacing: '-0.02em', color: col, opacity: o}}>
      {ws.map((w, i) => {
        const k = p(t, at + i * 0.11, at + i * 0.11 + 0.35, expo);
        const acc = w.startsWith('*');
        return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, transform: `translateY(${(1 - k) * 16}px)`, filter: k < 1 ? `blur(${(1 - k) * 5}px)` : undefined,
          ...(acc ? {fontStyle: 'italic', fontWeight: 400, color: B, fontSize: size * 1.25} : {})}}>{w.replace(/\*/g, '') + (i < ws.length - 1 ? ' ' : '')}</span>;
      })}
    </div>
  );
};

/* glossy sphere / blob */
const Glossy: React.FC<{x: number; y: number; r: number; o?: number; sq?: number; children?: React.ReactNode; face?: 'none' | 'happy' | 'sad'; col?: [string, string, string]}> = ({x, y, r, o = 1, sq = 1, children, face = 'none', col = [BL, B, BD]}) => (
  <div style={{position: 'absolute', left: x - r, top: y - r * sq, width: r * 2, height: r * 2 * sq, borderRadius: '50%', opacity: o,
    background: `radial-gradient(circle at 34% 28%, #fff 0%, ${col[0]} 9%, ${col[1]} 45%, ${col[2]} 100%)`, boxShadow: `inset -${r * 0.12}px -${r * 0.16}px ${r * 0.3}px rgba(10,20,60,.35), 0 ${r * 0.25}px ${r * 0.5}px rgba(30,60,150,.25)`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: F, fontWeight: 800, fontSize: r * 0.5, letterSpacing: '-0.03em'}}>
    {face !== 'none' && (
      <div style={{position: 'absolute', top: '26%', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: r * 0.28}}>
        {[0, 1].map((i) => <div key={i} style={{width: r * 0.22, height: r * (face === 'sad' ? 0.18 : 0.26), borderRadius: '50%', background: '#fff', position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: '30%', top: face === 'sad' ? '40%' : '30%', width: '48%', height: '55%', borderRadius: '50%', background: INK}} /></div>)}
      </div>
    )}
    <div style={{marginTop: face !== 'none' ? r * 0.35 : 0}}>{children}</div>
  </div>
);

/* little scenery spheres at the screen edges, drifting */
const Spheres: React.FC<{t: number; o: number; n?: number}> = ({t, o, n = 9}) => (
  <>{range(n).map((i) => {
    const edge = i % 4, a = h1(i * 3) * 1, r = 12 + h1(i * 5) * 22;
    const x = edge === 0 ? 60 + a * 200 : edge === 1 ? SW - 60 - a * 200 : a * SW;
    const y = edge === 2 ? 70 + a * 120 : edge === 3 ? SH - 80 - a * 120 : 200 + h1(i * 7) * 600;
    return <Glossy key={i} x={x + Math.sin(t * 0.7 + i) * 14} y={y + Math.cos(t * 0.6 + i * 2) * 12} r={r} o={o * 0.9} />;
  })}</>
);

/* small object drawings for the bites */
const Sleepy: React.FC<{s: number}> = ({s}) => (
  <div style={{width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, #fff 0%, #B9C3D6 10%, #7C8AA6 50%, #4A5670 100%)', position: 'relative', boxShadow: '0 10px 30px rgba(40,50,80,.25)'}}>
    {[0, 1].map((i) => <div key={i} style={{position: 'absolute', top: '40%', left: i ? '56%' : '24%', width: '20%', height: '5%', borderRadius: 4, background: INK}} />)}
    <div style={{position: 'absolute', right: -s * 0.25, top: -s * 0.2, fontFamily: F, fontWeight: 800, color: '#7C8AA6', fontSize: s * 0.28}}>z<span style={{fontSize: s * 0.2}}>z</span></div>
  </div>
);
const Books: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">{[['#2A3448', 70], ['#4A5670', 54], ['#397DFF', 38], ['#C9D1DE', 22]].map(([c, y], i) => <rect key={i} x={14 + (i % 2) * 6} y={y as number} width={68} height={15} rx={3} fill={c as string} />)}</svg>
);
const Coin: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><defs><radialGradient id="cg" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFF6D8" /><stop offset="0.4" stopColor="#E9C46A" /><stop offset="1" stopColor="#A9792A" /></radialGradient></defs>
    <circle cx={50} cy={50} r={42} fill="url(#cg)" /><circle cx={50} cy={50} r={32} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} /><text x={50} y={64} textAnchor="middle" fontFamily="InterTightR, Inter" fontWeight={800} fontSize={40} fill="#fff">$</text></svg>
);
const Cal: React.FC<{s: number}> = ({s}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><rect x={14} y={20} width={72} height={66} rx={10} fill="#fff" stroke="#C9D1DE" strokeWidth={3} /><rect x={14} y={20} width={72} height={20} rx={10} fill={B} /><rect x={14} y={30} width={72} height={10} fill={B} />
    <text x={50} y={74} textAnchor="middle" fontFamily="InterTightR, Inter" fontWeight={800} fontSize={26} fill={INK}>MON</text></svg>
);

/* the laptop in a dark room */
const Room: React.FC<{t: number; children: React.ReactNode; dark: number}> = ({t, children, dark}) => {
  const sx = Math.sin(t * 0.9) * 6 + Math.sin(t * 2.3) * 2, sy = Math.cos(t * 0.7) * 5, rot = Math.sin(t * 0.5) * 0.4;
  const scr = {x: 40, y: 520, w: 1000, h: 625};
  return (
    <AbsoluteFill style={{background: '#06040C', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: -60, transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg)`}}>
        {/* wall: deep purple light from the top, curtain folds */}
        <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 40% at 55% 8%, #3A1D6E 0%, #1A0D33 45%, #07050D 80%)'}} />
        <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 40px, rgba(255,255,255,.02) 40px 90px)', opacity: 0.5, maskImage: 'linear-gradient(#000 0%, transparent 45%)', WebkitMaskImage: 'linear-gradient(#000 0%, transparent 45%)'}} />
        {/* screen glow onto the room */}
        <div style={{position: 'absolute', left: scr.x + 60 - 200, top: scr.y + 60 - 150, width: scr.w + 400, height: scr.h + 700, borderRadius: '50%', background: `radial-gradient(closest-side, rgba(${dark > 0.5 ? '60,80,140' : '210,220,245'},${0.22 - dark * 0.12}), transparent)`}} />
        {/* laptop lid + screen */}
        <div style={{position: 'absolute', left: scr.x + 60, top: scr.y + 60, width: scr.w, height: scr.h, perspective: 2200}}>
          <div style={{position: 'absolute', inset: 0, transform: 'rotateX(6deg)', transformOrigin: '50% 100%', borderRadius: 26, background: '#0B0B0F', padding: 14, boxSizing: 'border-box', boxShadow: '0 0 0 2px #1d1d24'}}>
            <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 12, overflow: 'hidden', background: SOFT}}>
              <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transform: `scale(${(scr.w - 28) / SW})`, transformOrigin: '0 0'}}>{children}</div>
              {/* menu bar + dock, like a real desktop */}
              <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 14, background: 'rgba(255,255,255,.35)', backdropFilter: 'blur(4px)'}} />
              <div style={{position: 'absolute', left: '50%', bottom: 6, transform: 'translateX(-50%)', display: 'flex', gap: 3, padding: '3px 5px', borderRadius: 8, background: 'rgba(255,255,255,.35)'}}>
                {range(22).map((i) => <div key={i} style={{width: 15, height: 15, borderRadius: 4, background: ['#5B8CFF', '#FF6B6B', '#34C759', '#FFCC00', '#AF52DE', '#8E8E93', '#FF9500'][i % 7], opacity: 0.85}} />)}
              </div>
              {/* screen sheen + slight moire of a filmed screen */}
              <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 40%)'}} />
              <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.025) 0 2px, transparent 2px 4px)'}} />
            </div>
          </div>
        </div>
        {/* keyboard deck in perspective with a purple backlight */}
        <div style={{position: 'absolute', left: scr.x + 60 - 40, top: scr.y + 60 + scr.h - 6, width: scr.w + 80, height: 620, perspective: 900}}>
          <div style={{position: 'absolute', inset: 0, transform: 'rotateX(58deg)', transformOrigin: '50% 0%', borderRadius: 30, background: 'linear-gradient(#2a2a33, #15151b)', boxShadow: '0 -2px 0 #3a3a44 inset'}}>
            <div style={{position: 'absolute', left: 70, right: 70, top: 40, height: 330, display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 8}}>
              {range(14 * 6).map((i) => <div key={i} style={{borderRadius: 6, background: '#0f0f14', boxShadow: `0 0 10px rgba(120,80,255,${0.35 - dark * 0.1})`, border: '1px solid rgba(140,110,255,.25)'}} />)}
            </div>
            <div style={{position: 'absolute', left: '32%', right: '32%', top: 390, height: 190, borderRadius: 16, background: 'linear-gradient(#24242c, #1b1b22)', border: '1px solid #33333d'}} />
          </div>
        </div>
      </div>
      {/* TikTok-style caption */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: F, fontWeight: 600, fontSize: 64, color: '#fff', textShadow: '0 2px 10px rgba(0,0,0,.6)'}}>this guide called me out 😮‍💨</div>
    </AbsoluteFill>
  );
};

export const Ad13: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const win = (a: number, b: number, fi = 0.35, fo = 0.3) => p(t, a, a + fi, expo) * (1 - p(t, b - fo, b, inOut));
  const dark = p(t, T.night - 0.2, T.night + 0.3, inOut) * (1 - p(t, T.mark - 0.3, T.mark, inOut));

  /* screen backgrounds */
  const blueBg = 1 - p(t, T.burst, T.burst + 0.6, inOut);
  /* the number blob: 14 goals planned → 1 done */
  const BITES: [string, number, React.FC<{s: number}>][] = [['Waiting to feel *motivated*', 4, Sleepy], ['One more *course* first', 5, Books], ['When I have *more* money', 3, Coin], ['Starting *Monday*', 1, Cal]];
  let val = 14;
  BITES.forEach(([, n], i) => { val -= n * p(t, T.bites[i] + 0.9, T.bites[i] + 1.3, inOut); });
  const melt = p(t, T.did, T.did + 0.9, inOut);
  const blobO = win(T.says, T.night, 0.5, 0.4) * (1 - p(t, T.q - 0.2, T.q + 0.1) * (t < T.bites[0] ? 1 : 0));
  const blobBack = p(t, T.bites[0] - 0.3, T.bites[0] + 0.2, expo);
  const blobVis = t < T.q ? blobO : t < T.bites[0] ? 0 : blobO * blobBack;

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Room t={t} dark={dark}>
        <div style={{position: 'absolute', inset: 0, background: SOFT, fontFamily: F, overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 70% at 50% 45%, #fff 0%, #E8ECF3 70%, #DCE2EC 100%)'}} />

          {/* 1 · the plan looks perfect (blue screen) */}
          {blueBg > 0.01 && (
            <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 80% at 50% 40%, ${BL} 0%, ${B} 45%, ${BD} 100%)`, opacity: blueBg}}>
              <Spheres t={t} o={1} n={8} />
              {t < T.lying + 0.4 && (() => {
                const k = p(t, 0.1, 0.8, expo), out = p(t, T.lying - 0.2, T.lying + 0.3, inOut);
                return (
                  <div style={{position: 'absolute', left: 500, top: 250, width: 600, height: 420, borderRadius: 30, background: '#fff', boxShadow: '0 40px 80px rgba(10,30,90,.35)', opacity: k * (1 - out),
                    transform: `perspective(1400px) rotateX(${lerp(20, 8, k)}deg) rotateY(${-10 + Math.sin(t) * 3}deg) translateY(${(1 - k) * 60 - out * 80}px) scale(${1 - out * 0.2})`, padding: 44, boxSizing: 'border-box'}}>
                    <div style={{fontSize: 32, fontWeight: 600, color: '#7A8396'}}>My 2026 plan</div>
                    <div style={{fontSize: 110, fontWeight: 800, color: INK, letterSpacing: '-0.04em', marginTop: 4}}>14 goals</div>
                    {['Start the side business', 'Read 20 books', 'Gym 4x a week'].map((g, i) => (
                      <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 14, fontSize: 30, color: '#334', opacity: p(t, 0.8 + i * 0.25, 1.1 + i * 0.25)}}>
                        <div style={{width: 30, height: 30, borderRadius: 8, border: `3px solid ${B}`}} />{g}</div>
                    ))}
                  </div>
                );
              })()}
              <Cap t={t} at={0.3} out={T.lying - 0.1} text="Your plan looks *perfect.*" col="#fff" />
              {t > T.lying - 0.1 && (() => {
                const k = p(t, T.lying, T.lying + 0.35, expo);
                return <>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontSize: 330, fontWeight: 800, letterSpacing: '-0.05em', color: INK, transform: `scale(${lerp(1.4, 1, k)})`, opacity: k, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined}}>LYING.</div>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 650, textAlign: 'center', fontSize: 110, fontStyle: 'italic', fontWeight: 300, color: '#fff', opacity: p(t, T.lying + 0.6, T.lying + 1.0)}}>to you.</div>
                  <Cap t={t} at={T.lying + 0.05} out={T.burst} text="It's" y={190} col="#fff" />
                </>;
              })()}
            </div>
          )}

          {/* white screen spheres */}
          <Spheres t={t} o={(1 - blueBg) * (1 - dark)} n={10} />

          {/* 2 · it says you'll hit 14. you actually hit 1. */}
          <Cap t={t} at={T.says} out={T.did - 0.05} text="It says you'll hit" />
          <Cap t={t} at={T.did} out={T.q - 0.05} text="You *actually* hit" />
          {blobVis > 0.01 && (() => {
            const r = lerp(150, 120, melt) * lerp(1, 0.86, 1 - val / 14 * (t > T.bites[0] ? 1 : 0)) ;
            const shown = t < T.did + 0.5 ? 14 : t < T.bites[0] ? 1 : Math.max(1, Math.round(val));
            const label = t < T.bites[0] ? (t < T.did + 0.5 ? '14' : '1') : String(shown);
            const face = t > T.did + 0.6 && t < T.q ? 'sad' : t >= T.bites[0] ? 'happy' : 'none';
            const cx = t >= T.bites[0] ? 650 : 800;
            return <>
              {melt > 0.01 && t < T.q && (
                <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
                  {range(5).map((i) => { const x = 700 + i * 50, len = (40 + h1(i + 4) * 90) * melt; return <g key={i}><rect x={x - 10} y={575} width={20} height={len} rx={10} fill={B} /><circle cx={x} cy={575 + len} r={14} fill={B} /></g>; })}
                  <ellipse cx={800} cy={735} rx={60 + 260 * melt} ry={10 + 22 * melt} fill={B} opacity={melt} /><ellipse cx={760} cy={728} rx={120 * melt} ry={6 * melt} fill={BL} opacity={0.7 * melt} />
                </svg>
              )}
              <Glossy x={cx} y={lerp(500, 470, melt)} r={r} sq={lerp(1, 0.85, melt * (t < T.q ? 1 : 0))} o={blobVis} face={face as 'none' | 'happy' | 'sad'}>{label}</Glossy>
            </>;
          })()}

          {/* 3 · where did the other 13 go? */}
          {t > T.q - 0.1 && t < T.bites[0] + 0.2 && (() => {
            const k = p(t, T.q, T.q + 0.5, expo), o = 1 - p(t, T.bites[0] - 0.3, T.bites[0], inOut);
            return <div style={{position: 'absolute', inset: 0, opacity: o}}>
              <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', fontSize: 520, fontWeight: 800, lineHeight: 1, color: B, textShadow: `0 20px 50px rgba(30,79,201,.35)`, transform: `scale(${lerp(0.6, 1, k)}) rotate(${(1 - k) * -12}deg)`, opacity: k}}>?</div>
              <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
                <defs><path id="arc" d="M 480 560 A 330 330 0 0 1 1120 560" /></defs>
                <text fontFamily="InterTightR, Inter" fontSize={48} fontWeight={500} fill={INK} opacity={p(t, T.q + 0.4, T.q + 0.9)}><textPath href="#arc" startOffset="50%" textAnchor="middle">where did the other 13 go?</textPath></text>
              </svg>
            </div>;
          })()}

          {/* 4 · the bites */}
          {BITES.map(([cap, n, Obj], i) => {
            const at = T.bites[i], to = i < 3 ? T.bites[i + 1] : T.night;
            const k = win(at, to, 0.45, 0.3);
            if (k <= 0.01) return null;
            const bite = p(t, at + 0.7, at + 1.1, inOut);
            return <React.Fragment key={i}>
              <Cap t={t} at={at} out={to} text={cap} />
              <div style={{position: 'absolute', left: 960 - 130 + (1 - bite) * 60 - bite * 60, top: 360, opacity: k, transform: `scale(${lerp(0.6, 1, k)}) rotate(${Math.sin(t * 6) * 4 * bite}deg)`}}><Obj s={260} /></div>
              <div style={{position: 'absolute', left: 1080, top: 640, fontSize: 120, fontWeight: 800, letterSpacing: '-0.04em', color: i === 2 ? '#B8892F' : i === 0 ? '#4A5670' : i === 1 ? '#2A3448' : B, opacity: p(t, at + 0.9, at + 1.2) * k, transform: `translateY(${(1 - p(t, at + 0.9, at + 1.3, expo)) * 30}px)`}}>&minus;{n}</div>
            </React.Fragment>;
          })}

          {/* 5 · night: you only notice at 11:47 on Dec 31 */}
          {dark > 0.01 && (
            <div style={{position: 'absolute', inset: 0, background: '#07090F', opacity: dark}}>
              {range(40).map((i) => <div key={i} style={{position: 'absolute', left: h1(i) * SW, top: h1(i + 50) * SH, width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: 0.3 + 0.4 * h1(i + 9)}} />)}
              <Cap t={t} at={T.night + 0.1} out={T.tabs} text="And you only notice at" col="#fff" />
              {t < T.tabs && (() => {
                const k = p(t, T.night + 0.3, T.night + 0.9, expo), spin = p(t, T.clock - 0.5, T.clock + 0.5, inOut), dig = p(t, T.clock + 0.3, T.clock + 0.8);
                return <div style={{position: 'absolute', left: 800 - 170, top: 300, width: 340, height: 340, borderRadius: '50%', background: '#F6F7FA', boxShadow: '0 0 60px rgba(255,255,255,.2)', opacity: k * (1 - p(t, T.tabs - 0.3, T.tabs, inOut)), transform: `scale(${lerp(0.7, 1, k)})`}}>
                  {dig < 0.5 && <div style={{position: 'absolute', left: 166, top: 40, width: 8, height: 140, borderRadius: 4, background: '#E03E3E', transformOrigin: '50% 100%', transform: `rotate(${spin * 1080}deg)`}} />}
                  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 104, fontWeight: 700, color: INK, opacity: dig}}>11:47</div>
                </div>;
              })()}
              <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontSize: 120, fontStyle: 'italic', fontWeight: 300, color: '#fff', opacity: p(t, T.clock + 0.9, T.clock + 1.3) * (1 - p(t, T.tabs - 0.3, T.tabs, inOut))}}>on Dec 31.</div>
              {t > T.tabs - 0.1 && (() => {
                const many = p(t, T.tabsMore, T.tabsMore + 0.5, expo);
                const n = many > 0.5 ? 37 : 4;
                return <>
                  {range(26).map((i) => {
                    const show = i < 4 ? p(t, T.tabs + i * 0.12, T.tabs + i * 0.12 + 0.3) : many;
                    const x = 200 + h1(i * 3) * 1200, y = 120 + h1(i * 5) * 760, rot = (h1(i * 7) - 0.5) * 24;
                    return <div key={i} style={{position: 'absolute', left: x, top: y, padding: '10px 18px', borderRadius: 12, background: '#1B2230', border: '1px solid #2E384C', color: '#C9D1DE', fontSize: 24, fontWeight: 500, whiteSpace: 'nowrap',
                      opacity: show * 0.9, transform: `rotate(${rot}deg) translateY(${Math.sin(t + i) * 8}px)`}}>
                      <span style={{display: 'inline-block', width: 12, height: 12, borderRadius: 3, background: ['#5B8CFF', '#34C759', '#FF6B6B', '#FFCC00'][i % 4], marginRight: 10}} />
                      {['How to finally stay disciplined', '5am routine that changed my life', 'Save this for later', 'The only budget you need', 'Watch this before 2027', 'Morning habits of millionaires', 'Stop procrastinating (for real)'][i % 7]}</div>;
                  })}
                  <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', whiteSpace: 'nowrap', opacity: p(t, T.tabs, T.tabs + 0.3)}}>
                    <span style={{fontSize: 230, fontWeight: 800, letterSpacing: '-0.05em', color: B}}>{n} </span>
                    <span style={{fontSize: 230, fontWeight: 800, letterSpacing: '-0.05em', color: '#fff'}}>SAVED </span>
                    <span style={{fontSize: 150, fontStyle: 'italic', fontWeight: 300, color: '#fff', opacity: many}}>posts.</span>
                  </div>
                </>;
              })()}
            </div>
          )}

          {/* 6 · the product mark */}
          {t > T.mark - 0.1 && t < T.cover + 0.4 && (() => {
            const k = p(t, T.mark, T.mark + 0.6, expo), o = 1 - p(t, T.cover - 0.1, T.cover + 0.3, inOut);
            return <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, opacity: k * o, transform: `scale(${lerp(0.9, 1, k)})`}}>
              <svg width={110} height={110} viewBox="0 0 24 24"><path d="M12 1 C 12.8 8, 16 11.2, 23 12 C 16 12.8, 12.8 16, 12 23 C 11.2 16, 8 12.8, 1 12 C 8 11.2, 11.2 8, 12 1 Z" fill={B} /></svg>
              <div style={{fontSize: 96, fontWeight: 700, letterSpacing: '-0.03em', color: INK}}>The Invisible Skill</div>
            </div>;
          })()}

          {/* 7 · everything melts into one skill */}
          {t > T.cover - 0.1 && t < T.f1 + 0.2 && (() => {
            const k = p(t, T.cover, T.cover + 0.9, expo), o = 1 - p(t, T.f1 - 0.3, T.f1, inOut);
            const m = p(t, T.melt, T.melt + 0.9, inOut), sk = p(t, T.skill, T.skill + 0.6, expo);
            const items = [['Every book.', 260, 260], ['Every course.', 1080, 300], ['Every plan.', 320, 720]] as [string, number, number][];
            return <div style={{position: 'absolute', inset: 0, opacity: o}}>
              <Img src={staticFile('ad10/cover.jpg')} style={{position: 'absolute', left: 800 - 360, top: 500 - 203 - sk * 120, width: 720, borderRadius: 18, boxShadow: '0 40px 80px rgba(20,40,100,.3)', opacity: k * (1 - sk * 0.0),
                transform: `perspective(1400px) rotateY(${lerp(-16, 0, k) + Math.sin(t) * 2}deg) scale(${lerp(1, 0.72, sk)})`}} />
              {items.map(([tx, x, y], i) => {
                const ki = p(t, T.cover + 0.6 + i * 0.5, T.cover + 1.1 + i * 0.5, expo);
                return <div key={i} style={{position: 'absolute', left: lerp(x, 700, m), top: lerp(y, 460, m), padding: '18px 34px', borderRadius: 40, background: '#fff', boxShadow: '0 16px 40px rgba(20,40,100,.15)', fontSize: 40, fontWeight: 700, color: INK,
                  opacity: ki * (1 - m), transform: `scale(${lerp(1, 0.4, m)})`}}>{tx}</div>;
              })}
              {sk > 0.01 && <>
                <div style={{position: 'absolute', left: 800 - 520, top: 640, width: 1040, height: 150, borderRadius: 80, background: `linear-gradient(${BL}, ${B} 45%, ${BD})`, boxShadow: '0 20px 50px rgba(30,79,201,.4), inset 0 -8px 20px rgba(10,20,60,.3)', color: '#fff',
                  fontSize: 58, fontWeight: 800, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sk, transform: `scale(${lerp(0.7, 1, sk)})`}}>Consistent Execution Under Pressure</div>
                <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}><ellipse cx={800} cy={715} rx={590} ry={110} fill="none" stroke={INK} strokeWidth={5} strokeDasharray={2400} strokeDashoffset={2400 * (1 - p(t, T.skill + 0.6, T.skill + 1.3, inOut))} transform="rotate(-2 800 715)" /></svg>
                <div style={{position: 'absolute', left: 800 - 200, top: 860, width: 400, padding: '12px 0', borderRadius: 30, background: INK, color: '#fff', textAlign: 'center', fontSize: 34, fontWeight: 600, opacity: p(t, T.skill + 1.2, T.skill + 1.6)}}>The one that matters.</div>
              </>}
              <Cap t={t} at={T.melt} out={T.skill} text="*melted* into one skill." y={70} />
            </div>;
          })()}

          {/* 8 · feature micro-stories (the guide's four steps + the 7-day test) */}
          {/* f1: one micro-action, daily (a toggle) */}
          {t > T.f1 - 0.1 && t < T.f2 + 0.1 && (() => {
            const k = win(T.f1, T.f2), sw = p(t, T.f1 + 0.9, T.f1 + 1.4, inOut);
            return <div style={{position: 'absolute', inset: 0, opacity: k}}>
              <Cap t={t} at={T.f1} out={T.f2} text="One small action." />
              <div style={{position: 'absolute', left: 800 - 330, top: 400, width: 660, height: 190, borderRadius: 100, background: sw > 0.5 ? `linear-gradient(${BL}, ${B} 45%, ${BD})` : '#D5DAE3', boxShadow: 'inset 0 -8px 20px rgba(10,20,60,.2)'}}>
                <div style={{position: 'absolute', left: lerp(16, 660 - 174, sw), top: 16, width: 158, height: 158, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #E4E8EF)', boxShadow: '0 10px 20px rgba(0,0,0,.2)'}} />
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 660, textAlign: 'center', fontSize: 120, fontStyle: 'italic', fontWeight: 300, color: B, opacity: p(t, T.f1 + 1.3, T.f1 + 1.7)}}>Every day.</div>
            </div>;
          })()}
          {/* f2: decide the night before — every morning, 7:02, already decided */}
          {t > T.f2 - 0.1 && t < T.f3 + 0.1 && (() => {
            const k = win(T.f2, T.f3), sun = p(t, T.f2 + 0.3, T.f2 + 0.9, expo), tm = p(t, T.f2 + 0.9, T.f2 + 1.3);
            return <div style={{position: 'absolute', inset: 0, opacity: k, background: `rgba(255,236,200,${0.25 * sun})`}}>
              <div style={{position: 'absolute', left: 330, top: lerp(420, 240, sun), width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF4C2, #FFC93C 50%, #E8A20C)', boxShadow: '0 0 80px rgba(255,200,60,.6)', opacity: sun}} />
              <div style={{position: 'absolute', left: 240, top: 520, fontSize: 72, fontWeight: 600, color: INK, opacity: sun}}>Every morning,</div>
              <div style={{position: 'absolute', left: 980, top: 250, fontSize: 200, fontWeight: 700, color: INK, opacity: tm, letterSpacing: '-0.04em'}}>7:02</div>
              <div style={{position: 'absolute', left: 900, top: 520, fontSize: 72, fontWeight: 600, color: INK, opacity: p(t, T.f2 + 1.5, T.f2 + 1.9)}}>already <span style={{fontStyle: 'italic', fontWeight: 300, color: B, fontSize: 90}}>decided.</span></div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', fontSize: 44, fontWeight: 500, color: '#5A6478', opacity: p(t, T.f2 + 2.0, T.f2 + 2.4)}}>Planned the night before.</div>
            </div>;
          })()}
          {/* f3: measure it — seven days fill; miss one, restart */}
          {t > T.f3 - 0.1 && t < T.f4 + 0.1 && (() => {
            const k = win(T.f3, T.f4);
            return <div style={{position: 'absolute', inset: 0, opacity: k}}>
              <Cap t={t} at={T.f3} out={T.f4} text="Track it. *Every* day." />
              {range(7).map((i) => {
                const on = p(t, T.f3 + 0.5 + i * 0.22, T.f3 + 0.75 + i * 0.22, expo);
                return <div key={i} style={{position: 'absolute', left: 230 + i * 170, top: 360, width: 140, height: 140, borderRadius: 34, background: on > 0.5 ? `linear-gradient(${BL}, ${B} 50%, ${BD})` : '#fff', boxShadow: '0 12px 30px rgba(20,40,100,.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lerp(0.85, 1, on)})`}}>
                  <svg width={70} height={70} viewBox="0 0 24 24" style={{opacity: on}}><path d="M5 12.5 L10 17 L19 7" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <div style={{position: 'absolute', bottom: -60, fontSize: 34, fontWeight: 600, color: '#5A6478'}}>Day {i + 1}</div>
                </div>;
              })}
              <div style={{position: 'absolute', left: 0, right: 0, top: 680, textAlign: 'center', fontSize: 64, fontWeight: 700, color: INK, opacity: p(t, T.f3 + 2.1, T.f3 + 2.5)}}>Miss one? <span style={{fontStyle: 'italic', fontWeight: 300, color: B}}>Restart.</span></div>
            </div>;
          })()}
          {/* f4: the seven-day skill test */}
          {t > T.f4 - 0.1 && t < T.less + 0.1 && (() => {
            const k = win(T.f4, T.less), chk = p(t, T.f4 + 0.7, T.f4 + 1.3, inOut);
            return <div style={{position: 'absolute', inset: 0, opacity: k}}>
              <Cap t={t} at={T.f4} out={T.less} text="The 7-day skill test." />
              <div style={{position: 'absolute', left: 800 - 190, top: 260, width: 380, height: 380, borderRadius: '50%', background: '#fff', boxShadow: '0 30px 60px rgba(20,40,100,.15)'}} />
              <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}><path d="M 680 450 L 770 540 L 950 340" fill="none" stroke={B} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={420} strokeDashoffset={420 * (1 - chk)} style={{filter: 'drop-shadow(0 10px 14px rgba(30,79,201,.35))'}} /></svg>
              <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', fontSize: 120, fontStyle: 'italic', fontWeight: 300, color: B, opacity: p(t, T.f4 + 1.3, T.f4 + 1.7)}}>Day 7.</div>
            </div>;
          })()}
          {/* less planning. */}
          {t > T.less - 0.1 && t < T.cta + 0.2 && (() => {
            const k = win(T.less, T.cta, 0.4, 0.3), more = p(t, T.less + 0.8, T.less + 1.2, expo);
            return <div style={{position: 'absolute', inset: 0, opacity: k, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{fontSize: 170, fontWeight: 800, letterSpacing: '-0.05em', color: '#8A93A6'}}>Less planning.</div>
              <div style={{fontSize: 170, fontWeight: 800, letterSpacing: '-0.05em', color: B, opacity: more, transform: `translateY(${(1 - more) * 30}px)`}}>More doing.</div>
            </div>;
          })()}
          {/* CTA */}
          {t > T.cta - 0.1 && (() => {
            const k = p(t, T.cta, T.cta + 0.8, expo), pill = p(t, T.cta + 0.6, T.cta + 1.2, expo);
            return <div style={{position: 'absolute', inset: 0, opacity: k * (1 - p(t, T.end - 0.5, T.end, inOut))}}>
              <Img src={staticFile('ad10/cover.jpg')} style={{position: 'absolute', left: 800 - 440, top: 90, width: 880, borderRadius: 20, boxShadow: '0 40px 80px rgba(20,40,100,.3)', transform: `perspective(1400px) rotateY(${Math.sin(t * 0.8) * 3}deg) translateY(${(1 - k) * 40}px)`}} />
              <div style={{position: 'absolute', left: 800 - 420, top: 670, width: 840, height: 170, borderRadius: 90, background: '#11151F', boxShadow: '0 20px 50px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
                fontSize: 74, fontWeight: 800, color: '#fff', opacity: pill, transform: `scale(${lerp(0.8, 1, pill)})`}}>Click <span style={{color: B}}>See Details</span></div>
              {range(6).map((i) => <Glossy key={i} x={800 - 440 + h1(i) * 880} y={lerp(680, 650 + (h1(i + 3) - 0.5) * 220, pill)} r={14 + h1(i * 9) * 14} o={pill * (1 - p(t, T.cta + 1.2, T.cta + 2.4))} />)}
            </div>;
          })()}
        </div>
      </Room>
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad13;
