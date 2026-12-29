/**
 * AD 13 v2 · THE INVISIBLE SKILL YOU'RE MISSING, a full-screen recreation of the motion graphic playing on the laptop in
 * the client's reference ad (client: "use the laptop screen as the primary visual focus… the video content must receive all
 * the visual attention… replicate the original motion faithfully… add our voiceover"). No laptop, no room: the frame IS the
 * screen. Voiced (Algenib, house pace) + score, 1080x1920 60 fps.
 * Beat for beat with the reference, adapted to the guide (orange → Electric Blue; Inter Tight upright + italic accents):
 *  tilted card on a colour field, spheres pop in → card shatters into "LYING. to you." → letters fall, white burst, a drop
 *  falls and splashes into the number sphere, ripple → "You actually…" the sphere melts into a puddle → it grows eyes,
 *  looks around, zips to the corner; the puddle's beads build a "?" with arc text → the sphere re-forms; four little
 *  characters take bites, each with a big minus number → a dark wave brings night, a clock spins to 11:47 → saved posts
 *  multiply and fly off → a dot becomes the white screen, the mark draws, the wordmark, the real cover → floating layered
 *  cards ("Every book." "Every course." "Every plan.") turn into balls and melt into one bar → the bar is the skill, circled
 *  and stamped → a switch swipes, morphs into a check → sun, coffee, 7:02 → a phone with the streak → the 7-day check →
 *  planning cards fly away, "Less planning." → night: "More doing." → cover + dark CTA pill.
 * The copy is from the guide (the traps it names, Consistent Execution Under Pressure, the daily micro-action, deciding the
 * night before, measuring it, the seven-day skill test).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {back, expo, inOut, lerp, p, range, useReelFonts} from '../reel/kit';
import words from './words.json';

type Wd = [string, number, number];
const W = words as unknown as Wd[][];
export const VO_OFF = 0.35;
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const wi = (l: number, key: string | number) => typeof key === 'number' ? key : Math.max(0, W[l].findIndex((w) => norm(w[0]).startsWith(norm(key))));
const wt = (l: number, key: string | number = 0) => W[l][wi(l, key)][1] + VO_OFF - 0.04;
const we = (l: number) => W[l][W[l].length - 1][2] + VO_OFF;
const NL = W.length;
const L = range(NL).map((l) => wt(l, 0));
export const AD13_SECONDS = we(NL - 1) + 2.2;
export const ad13Times = () => ({L, ends: range(NL).map(we), words: W.map((r) => r.map((w) => [w[0], w[1] + VO_OFF, w[2] + VO_OFF]))});

const F = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const B = '#397DFF', BL = '#8DB5FF', BD = '#1E4FC9', INK = '#0E1320', SOFT = '#EEF1F6', NIGHT = '#070A12';
const IW = 2875, IH = 1620;
const CX = 540, CY = 1000;
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.3) => p(t, a, a + fi, expo) * (1 - p(t, b - fo, b, inOut));

/* ---------- caption: the spoken words written one by one; acc = leaning italic accent ---------- */
const Cap: React.FC<{t: number; l: number; from?: number; to?: number; y?: number; size?: number; col?: string; acc?: number[]; out?: number; accCol?: string}> =
  ({t, l, from = 0, to, y = 300, size = 64, col = INK, acc = [], out, accCol = B}) => {
    const end = out ?? (l + 1 < NL ? L[l + 1] - 0.1 : AD13_SECONDS);
    const o = 1 - p(t, end - 0.3, end, inOut);
    const idx = range((to ?? W[l].length) - from).map((k) => from + k);
    if (!idx.length || t < wt(l, from) - 0.05 || o <= 0) return null;
    return (
      <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', fontFamily: F, fontSize: size, fontWeight: 500, lineHeight: 1.18, letterSpacing: '-0.02em', color: col, opacity: o, filter: o < 1 ? `blur(${(1 - o) * 6}px)` : undefined}}>
        {idx.map((i, k) => {
          const s = wt(l, i), kk = p(t, s - 0.03, s + 0.32, expo), a = acc.includes(i);
          return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: kk, transform: `translateY(${(1 - kk) * 18}px)`, filter: kk < 1 ? `blur(${(1 - kk) * 6}px)` : undefined,
            ...(a ? {fontStyle: 'italic', fontWeight: 300, color: accCol, fontSize: size * 1.3} : {})}}>{W[l][i][0] + (k < idx.length - 1 ? ' ' : '')}</span>;
        })}
      </div>
    );
  };

/* ---------- glossy sphere with optional face and a bite (wedge) ---------- */
type Face = 'none' | 'eyes' | 'sad';
const Glossy: React.FC<{x: number; y: number; r: number; o?: number; sx?: number; sy?: number; face?: Face; look?: number; bite?: number; biteAng?: number; col?: [string, string, string]; children?: React.ReactNode; fs?: number}> =
  ({x, y, r, o = 1, sx = 1, sy = 1, face = 'none', look = 0, bite = 0, biteAng = 180, col = [BL, B, BD], children, fs}) => {
    if (r < 0.5 || o <= 0.001) return null;
    const mask = bite > 0.001 ? `conic-gradient(from ${biteAng - bite * 40}deg, transparent 0deg ${bite * 80}deg, #000 ${bite * 80}deg 360deg)` : undefined;
    return (
      <div style={{position: 'absolute', left: x - r * sx, top: y - r * sy, width: r * 2 * sx, height: r * 2 * sy, opacity: o, WebkitMaskImage: mask, maskImage: mask}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 34% 27%, #fff 0%, ${col[0]} 10%, ${col[1]} 46%, ${col[2]} 100%)`,
          boxShadow: `inset -${r * 0.12}px -${r * 0.18}px ${r * 0.32}px rgba(10,20,60,.35), 0 ${r * 0.22}px ${r * 0.45}px rgba(30,60,150,.22)`}} />
        {face !== 'none' && (
          <div style={{position: 'absolute', top: '24%', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: r * 0.22}}>
            {[0, 1].map((i) => <div key={i} style={{width: r * 0.3, height: r * (face === 'sad' ? 0.22 : 0.34), borderRadius: '50%', background: '#fff', position: 'relative', overflow: 'hidden', boxShadow: 'inset 0 -3px 6px rgba(0,0,0,.15)'}}>
              <div style={{position: 'absolute', left: `${28 + look * 22}%`, top: face === 'sad' ? '38%' : '30%', width: '46%', height: '52%', borderRadius: '50%', background: INK}} /></div>)}
          </div>
        )}
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: face !== 'none' ? r * 0.55 : 0, color: '#fff', fontFamily: F, fontWeight: 800,
          fontSize: fs ?? r * (face !== 'none' ? 0.42 : 0.62), letterSpacing: '-0.03em', textShadow: '0 2px 6px rgba(10,20,60,.3)'}}>{children}</div>
      </div>
    );
  };

/* little scenery spheres at the frame edges */
const EDGE = range(9).map((i) => {
  const side = i % 2, a = h1(i * 3 + 1);
  return {x: side ? 990 + a * 70 : 20 + a * 70, y: 180 + h1(i * 5 + 2) * 1560, r: 12 + h1(i * 7) * 18};
});
const Edges: React.FC<{t: number; o: number; light?: boolean}> = ({t, o, light}) => o <= 0.01 ? null : (
  <>{EDGE.map((s, i) => <Glossy key={i} x={s.x + Math.sin(t * 0.6 + i) * 12} y={s.y + Math.cos(t * 0.5 + i * 2) * 14} r={s.r} o={o * 0.9}
    col={light ? ['#fff', '#DCE6FF', '#9FB8EE'] : [BL, B, BD]} />)}</>
);

/* ---------- characters for the bites ---------- */
const Eyes: React.FC<{s: number; look: number; sleepy?: boolean}> = ({s, look, sleepy}) => (
  <div style={{display: 'flex', gap: s * 0.12, justifyContent: 'center'}}>
    {[0, 1].map((i) => sleepy
      ? <div key={i} style={{width: s * 0.2, height: s * 0.05, borderRadius: 6, background: INK, marginTop: s * 0.08}} />
      : <div key={i} style={{width: s * 0.2, height: s * 0.24, borderRadius: '50%', background: '#fff', position: 'relative', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,.2)'}}>
        <div style={{position: 'absolute', left: `${28 + look * 22}%`, top: '30%', width: '46%', height: '52%', borderRadius: '50%', background: INK}} /></div>)}
  </div>
);
const Sleepy: React.FC<{s: number; t: number}> = ({s, t}) => (
  <div style={{width: s, height: s * 0.86, borderRadius: '50% 50% 46% 46%', background: 'radial-gradient(circle at 34% 28%, #fff 0%, #C6CEDC 12%, #7C8AA6 55%, #4A5670 100%)', position: 'relative', boxShadow: '0 14px 30px rgba(40,50,80,.25)', paddingTop: s * 0.3, boxSizing: 'border-box'}}>
    <Eyes s={s} look={0} sleepy />
    <div style={{position: 'absolute', right: -s * 0.3, top: -s * 0.3 - Math.sin(t * 2) * 8, fontFamily: F, fontWeight: 800, color: '#7C8AA6', fontSize: s * 0.3}}>z<span style={{fontSize: s * 0.2}}>z</span></div>
  </div>
);
const Books: React.FC<{s: number; look: number}> = ({s, look}) => (
  <div style={{width: s, height: s, position: 'relative'}}>
    {[['#2A3448', 0.62, -3], ['#4A5670', 0.42, 4], [B, 0.22, -2]].map(([c, y, r], i) => (
      <div key={i} style={{position: 'absolute', left: s * 0.06 + i * 4, top: s * (y as number), width: s * 0.86, height: s * 0.2, borderRadius: 8, background: `linear-gradient(${c as string}, ${c as string} 70%, rgba(0,0,0,.25))`, transform: `rotate(${r}deg)`, boxShadow: '0 6px 14px rgba(0,0,0,.18)'}}>
        <div style={{position: 'absolute', right: s * 0.04, top: '18%', bottom: '18%', width: s * 0.1, background: '#F4F1E8', borderRadius: 3}} />
      </div>
    ))}
    <div style={{position: 'absolute', left: 0, right: 0, top: s * 0.24}}><Eyes s={s * 0.9} look={look} /></div>
  </div>
);
const CoinGuy: React.FC<{s: number; look: number}> = ({s, look}) => (
  <div style={{width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, #FFF6D8 0%, #F0CD6E 30%, #C8962E 75%, #8E6418 100%)', boxShadow: 'inset 0 0 0 8px rgba(255,255,255,.25), 0 14px 30px rgba(120,80,10,.3)', paddingTop: s * 0.24, boxSizing: 'border-box', position: 'relative'}}>
    <Eyes s={s} look={look} />
    <div style={{textAlign: 'center', fontFamily: F, fontWeight: 800, color: '#fff', fontSize: s * 0.34, marginTop: -s * 0.02, textShadow: '0 2px 4px rgba(120,80,10,.4)'}}>$</div>
  </div>
);
const CalBox: React.FC<{s: number; look: number; lid: number}> = ({s, look, lid}) => (
  <div style={{width: s * 1.2, height: s, position: 'relative'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: s * 0.18, bottom: 0, borderRadius: 18, background: '#fff', boxShadow: '0 16px 34px rgba(20,40,100,.2)', border: '3px solid #D5DAE3'}}>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: s * 0.1, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: s * 0.28, color: INK, letterSpacing: '-0.02em'}}>MON</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: s * 0.14}}><Eyes s={s * 0.8} look={look} /></div>
    </div>
    <div style={{position: 'absolute', left: -4, right: -4, top: s * 0.08, height: s * 0.2, borderRadius: 16, background: `linear-gradient(${BL}, ${B})`, transformOrigin: '0% 100%', transform: `rotate(${-lid * 38}deg)`}} />
  </div>
);

/* ---------- small UI cards ---------- */
const PostTile: React.FC<{i: number}> = ({i}) => (
  <div style={{padding: '14px 22px', borderRadius: 16, background: '#161C29', border: '1px solid #2B3448', color: '#C9D1DE', fontFamily: F, fontSize: 30, fontWeight: 500, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(0,0,0,.4)'}}>
    <span style={{display: 'inline-block', width: 14, height: 14, borderRadius: 4, background: [B, '#8DB5FF', '#C9D1DE', '#4A5670'][i % 4], marginRight: 12}} />
    {['How to finally stay disciplined', '5am routine that changed my life', 'Save this for later', 'The only budget you need', 'Watch this before 2027', 'Morning habits that work', 'Stop procrastinating (for real)', 'Read this twice'][i % 8]}
  </div>
);
const CHECK = 'M 10 52 L 38 78 L 92 20';

export const Ad13: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const els: React.ReactNode[] = [];
  const add = (n: React.ReactNode) => els.push(n);

  /* ===== backgrounds ===== */
  const whiteBurst = p(t, L[2] - 0.45, L[2] + 0.35, inOut);                       // blue → white
  const nightIn = p(t, L[9] - 0.25, L[9] + 0.55, inOut);                          // white → night (wave from the top)
  const dotT = L[11] - 0.45, whiteBack = p(t, L[11] - 0.05, L[11] + 0.55, inOut);  // night → white (circle from a dot)
  const moreT = wt(18, 'more') - 0.15, blueNight = p(t, moreT, moreT + 0.45, inOut);
  const endWhite = p(t, L[19] - 0.35, L[19] + 0.2, inOut);
  const isNight = t > L[9] && t < L[11] + 0.3;
  const edgeO = (1 - nightIn * (1 - whiteBack)) * (1 - blueNight * (1 - endWhite));

  return (
    <AbsoluteFill style={{background: SOFT, overflow: 'hidden', fontFamily: F}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 60% at 50% 45%, #fff 0%, #E9EDF4 70%, #DCE2EC 100%)'}} />
      {/* opening colour field, opened by a white burst from the centre */}
      {whiteBurst < 1 && (
        <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 70% at 50% 40%, #5C93FF 0%, ${B} 45%, ${BD} 100%)`,
          WebkitMaskImage: whiteBurst > 0 ? `radial-gradient(circle at 50% 52%, transparent ${whiteBurst * 1250}px, #000 ${whiteBurst * 1250 + 120}px)` : undefined}} />
      )}
      {/* night: a dark wave sweeps down, later a white circle opens from a dot */}
      {nightIn > 0 && whiteBack < 1 && (() => {
        const yy = nightIn * 2150 - 150;
        let d = 'M 0 -10 L 1080 -10 L 1080 ' + yy.toFixed(0);
        for (let x = 1080; x >= 0; x -= 40) d += ` L ${x} ${(yy + Math.sin(x * 0.012 + t * 3) * 60 * (1 - nightIn)).toFixed(1)}`;
        return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, WebkitMaskImage: whiteBack > 0 ? `radial-gradient(circle at 50% 52%, transparent ${whiteBack * 1250}px, #000 ${whiteBack * 1250 + 60}px)` : undefined}}>
          <defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1222" /><stop offset="1" stopColor={NIGHT} /></linearGradient></defs>
          <path d={d + ' Z'} fill="url(#ng)" />
          <path d={d.split(' L 1080 ' + yy.toFixed(0))[1] ? '' : ''} />
          {range(70).map((i) => <circle key={i} cx={h1(i) * 1080} cy={h1(i + 40) * 1920} r={1.4 + h1(i + 9) * 1.6} fill="#D9E3F2" opacity={(0.25 + 0.55 * h1(i + 3)) * (0.6 + 0.4 * Math.sin(t * 2 + i)) * p(t, L[9] + 0.3, L[9] + 1)} />)}
        </svg>;
      })()}
      {/* "More doing": night blue with stars */}
      {blueNight > 0 && endWhite < 1 && (
        <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 60% at 50% 35%, #1A3A8F 0%, #0F1E4A 55%, #070B1A 100%)`,
          WebkitMaskImage: `radial-gradient(circle at 50% 50%, #000 ${blueNight * 1300}px, transparent ${blueNight * 1300 + 80}px)`, opacity: 1 - endWhite}}>
          {range(60).map((i) => <div key={i} style={{position: 'absolute', left: h1(i + 7) * 1080, top: h1(i + 77) * 1920, width: 3, height: 3, borderRadius: 2, background: '#D9E3F2', opacity: 0.3 + 0.5 * h1(i) * (0.6 + 0.4 * Math.sin(t * 2 + i))}} />)}
        </AbsoluteFill>
      )}
      <Edges t={t} o={edgeO * (t < L[2] ? 1 : 1)} light={t < L[2] || (blueNight > 0.5 && endWhite < 0.5)} />

      {(() => {
        /* ============ 1 · the plan looks perfect (tilted card) ============ */
        if (t < L[2] + 0.2) {
          const k = p(t, 0.05, 0.9, expo), sh = p(t, wt(1, 'lying') - 0.15, wt(1, 'lying') + 0.15, inOut);
          const n = Math.round(lerp(3, 14, p(t, 0.5, L[1] - 0.4, inOut)));
          add(<Cap key="c0" t={t} l={0} y={330} size={72} col="#fff" acc={[wi(0, 'perfect')]} accCol="#fff" out={wt(1, 'lying')} />);
          if (sh < 1) add(
            <div key="card" style={{position: 'absolute', left: CX - 400, top: 720, width: 800, height: 600, perspective: 1600, opacity: k * (1 - sh), filter: sh > 0 ? `blur(${sh * 10}px)` : undefined}}>
              <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#fff', boxShadow: '0 50px 100px rgba(10,30,90,.35)', padding: 56, boxSizing: 'border-box',
                transform: `rotateX(${lerp(34, 12, k) + Math.sin(t * 0.9) * 2}deg) rotateY(${-16 + Math.sin(t * 0.7) * 5}deg) rotateZ(${lerp(-6, -2, k)}deg) translateY(${(1 - k) * 90}px) scale(${lerp(0.9, 1, k) + p(t, 1, L[1], inOut) * 0.04})`}}>
                <div style={{fontSize: 38, fontWeight: 600, color: '#7A8396'}}>My 2026 plan</div>
                <div style={{fontSize: 150, fontWeight: 800, color: INK, letterSpacing: '-0.05em', lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{n} goals</div>
                {['Start the side business', 'Read 20 books', 'Gym 4x a week'].map((g, i) => (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: 18, fontSize: 36, color: '#334', opacity: p(t, 0.7 + i * 0.22, 1.0 + i * 0.22)}}>
                    <div style={{width: 36, height: 36, borderRadius: 10, border: `4px solid ${B}`}} />{g}</div>
                ))}
              </div>
            </div>);
          /* spheres pop in around the card */
          range(7).forEach((i) => {
            const a = i / 7 * Math.PI * 2 + 0.4, pk = p(t, 0.5 + i * 0.16, 0.9 + i * 0.16, back), fall = p(t, L[2] - 0.7, L[2] - 0.1, (x) => x * x);
            add(<Glossy key={'sp' + i} x={CX + Math.cos(a) * 430 + Math.sin(t + i) * 10} y={1020 + Math.sin(a) * 470 + fall * 1100 * (0.6 + h1(i))} r={(34 + h1(i) * 30) * pk} col={['#fff', '#DCE6FF', '#9FB8EE']} />);
          });
          /* shards when the card breaks */
          if (sh > 0) range(30).forEach((i) => {
            const k2 = p(t, wt(1, 'lying') - 0.1, wt(1, 'lying') + 1.0, expo), a = h1(i) * Math.PI * 2, d = 200 + h1(i + 5) * 700;
            add(<div key={'sh' + i} style={{position: 'absolute', left: CX + Math.cos(a) * d * k2 - 30, top: 1020 + Math.sin(a) * d * k2 - 30, width: 40 + h1(i + 2) * 50, height: 30 + h1(i + 3) * 40,
              background: 'rgba(255,255,255,.9)', clipPath: 'polygon(0 0, 100% 30%, 40% 100%)', transform: `rotate(${h1(i + 8) * 720 * k2}deg)`, opacity: 1 - p(k2, 0.5, 1)}} />);
          });
          /* LYING. to you. */
          const lk = p(t, wt(1, 'lying'), wt(1, 'lying') + 0.35, expo), fallK = p(t, L[2] - 0.75, L[2] - 0.05, (x) => x * x);
          if (lk > 0) {
            const LW = [128, 150, 66, 168, 172, 62], LX = LW.map((_, i) => LW.slice(0, i).reduce((a, b) => a + b, 0)), LT = LW.reduce((a, b) => a + b, 0);
            'LYING.'.split('').forEach((ch, i) => {
              const fy = fallK * (900 + h1(i) * 500), rot = fallK * (h1(i + 3) - 0.5) * 120;
              add(<div key={'ly' + i} style={{position: 'absolute', left: CX - LT / 2 + LX[i], top: 720, width: LW[i], textAlign: 'center', fontSize: 250, fontWeight: 800, letterSpacing: '-0.05em', color: INK,
                opacity: lk * (1 - p(fallK, 0.6, 1)), transform: `translateY(${fy}px) rotate(${rot}deg) scale(${lerp(1.35, 1, lk)})`, filter: lk < 1 ? `blur(${(1 - lk) * 12}px)` : undefined}}>{ch}</div>);
            });
            const tk = p(t, wt(1, 'to'), wt(1, 'to') + 0.4, expo);
            add(<div key="toyou" style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', fontSize: 130, fontStyle: 'italic', fontWeight: 300, color: '#fff', opacity: tk * (1 - fallK), transform: `translateY(${(1 - tk) * 20 + fallK * 300}px)`}}>to you.</div>);
          }
        }

        /* ============ 2 · "It says you'll hit 14" → melts to 1 → eyes → zips to the corner ============ */
        const dropA = L[2] - 0.1, land = L[2] + 0.3;
        const zipA = wt(4, 'where') + 0.1, zipB = zipA + 0.55;
        if (t > dropA && t < L[5] + 0.3) {
          add(<Cap key="c2" t={t} l={2} to={wi(2, 'fourteen')} y={330} />);
          add(<Cap key="c3" t={t} l={3} to={wi(3, 'one')} y={330} acc={[wi(3, 'actually')]} />);
          /* the drop and splash */
          if (t < land + 0.1) {
            const fk = p(t, dropA, land, (x) => x * x);
            add(<div key="drop" style={{position: 'absolute', left: CX - 22, top: lerp(-120, CY - 120, fk), width: 44, height: lerp(90, 150, fk), borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: `linear-gradient(${BL}, ${B})`}} />);
          }
          const grow = p(t, land, land + 0.55, back);
          const ripple = p(t, land, land + 1.1, expo);
          if (ripple > 0 && ripple < 1) add(<div key="rip" style={{position: 'absolute', left: CX - 200 - ripple * 260, top: CY - 200 - ripple * 260, width: 400 + ripple * 520, height: 400 + ripple * 520, borderRadius: '50%', border: `3px solid ${BL}`, opacity: 1 - ripple}} />);
          range(8).forEach((i) => {
            const s = p(t, land, land + 0.8, (x) => x), a = -Math.PI * (0.1 + 0.8 * h1(i + 11));
            if (s > 0 && s < 1) add(<Glossy key={'dl' + i} x={CX + Math.cos(a) * 320 * s} y={CY + Math.sin(a) * 300 * s + 600 * s * s} r={10 + h1(i) * 10} o={1 - s} />);
          });
          add(<div key="goals" style={{position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center', fontSize: 120, fontStyle: 'italic', fontWeight: 300, color: B, opacity: win(t, wt(2, 'goals'), L[3])}}>goals.</div>);
          /* melt into a puddle */
          const meltA = wt(3, 'actually'), m = p(t, meltA, meltA + 1.1, inOut), lift = p(t, L[4] - 0.5, L[4], back), snap = p(t, L[4] - 0.55, L[4] - 0.2, inOut);
          const val = t < wt(2, 'fourteen') ? Math.round(lerp(30, 14, p(t, land, wt(2, 'fourteen'), inOut))) : t < wt(3, 'one') ? 14 : 1;
          const pop = 1 + 0.12 * Math.sin(Math.PI * p(t, wt(3, 'one'), wt(3, 'one') + 0.3));
          const zip = p(t, zipA, zipB, inOut);
          const sx = lerp(CX, 120, zip), sy = lerp(CY - lift * 60, 200, zip) - Math.sin(Math.PI * zip) * 120, sr = lerp(200 * grow * lerp(1, 0.9, m), 34, zip);
          const pud = m * (1 - p(t, wt(4, 'other'), wt(4, 'other') + 0.9, inOut));
          if (m > 0.001 && pud > 0.001) add(
            <svg key="melt" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
              {(1 - snap) > 0.01 && <path d={`M ${CX - 110 * m} ${CY + 120} C ${CX - 60} ${CY + 260}, ${CX - 40} ${CY + 330}, ${CX - 70 - 120 * m} ${CY + 360} L ${CX + 70 + 120 * m} ${CY + 360} C ${CX + 40} ${CY + 330}, ${CX + 60} ${CY + 260}, ${CX + 110 * m} ${CY + 120} Z`} fill={B} opacity={m * (1 - snap)} />}
              {range(5).map((i) => { const x = CX - 80 + i * 40, len = (60 + h1(i + 4) * 120) * m * (1 - snap); return <g key={i}><rect x={x - 8} y={CY + 170} width={16} height={len} rx={8} fill={B} /><circle cx={x} cy={CY + 170 + len} r={11} fill={B} /></g>; })}
              <ellipse cx={CX} cy={CY + 370} rx={(70 + 300 * m) * pud} ry={(10 + 26 * m) * pud} fill={B} />
              <ellipse cx={CX - 40} cy={CY + 362} rx={140 * m * pud} ry={7 * m * pud} fill={BL} opacity={0.7} />
              {t > L[4] && range(6).map((i) => <circle key={'b' + i} cx={CX - 200 + i * 80} cy={CY + 345 - Math.abs(Math.sin(t * 5 + i * 1.3)) * 40} r={9} fill={B} opacity={pud} />)}
            </svg>);
          /* trail while it zips */
          if (zip > 0 && zip < 1) range(6).forEach((g) => {
            const z2 = p(t - g * 0.035, zipA, zipB, inOut);
            add(<Glossy key={'tr' + g} x={lerp(CX, 120, z2)} y={lerp(CY - 60, 200, z2) - Math.sin(Math.PI * z2) * 120} r={lerp(180, 34, z2)} o={0.25 * (1 - g / 6)} />);
          });
          if (t < L[5] - 0.3 || zip > 0) {
            const face: Face = t > L[4] - 0.3 && zip < 0.5 ? 'eyes' : 'none';
            const look = Math.sin((t - L[4]) * 3) * (t > L[4] ? 1 : 0);
            add(<Glossy key="main" x={sx} y={sy} r={sr * pop} sy={lerp(1, 0.86, m * (1 - snap))} face={face} look={look} fs={zip > 0.5 ? 0 : undefined}>{zip < 0.6 ? val : ''}</Glossy>);
          }
          /* the question mark of beads + arc text */
          if (t > wt(4, 'other') - 0.1) {
            const qk = (i: number) => p(t, wt(4, 'other') + i * 0.05, wt(4, 'other') + 0.5 + i * 0.05, expo);
            const col = 1 - p(t, L[5] - 0.45, L[5] + 0.05, inOut);
            const Q: [number, number][] = [];
            for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.05 - i / 14 * 1.55); Q.push([CX + Math.cos(a) * 150, 880 - Math.sin(a) * 150]); }
            for (let i = 1; i <= 4; i++) Q.push([CX + 18 - i * 4, 1030 + i * 38]);
            Q.forEach(([x, y], i) => {
              const k = qk(i), c2 = p(t, L[5] - 0.45, L[5] + 0.05, inOut);
              add(<Glossy key={'q' + i} x={lerp(lerp(CX - 200 + i * 22, x, k), CX, c2)} y={lerp(lerp(CY + 360, y, k), CY, c2)} r={lerp(26, 10, c2)} o={k > 0.01 ? 1 : 0} />);
            });
            add(<Glossy key="qdot" x={CX + 2} y={lerp(1260, CY, p(t, L[5] - 0.45, L[5] + 0.05, inOut))} r={30 * qk(19)} />);
            const txt = 'where did the other 13 go?', n = Math.floor(p(t, wt(4, 'where'), we(4), (x) => x) * txt.length);
            add(<svg key="arc" width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: col}}>
              <defs><path id="arc13" d="M 290 900 A 260 260 0 0 1 790 900" /></defs>
              <text fontFamily="InterTightR, Inter" fontSize={52} fontWeight={500} fill={INK} letterSpacing="2"><textPath href="#arc13" startOffset="50%" textAnchor="middle">{txt.slice(0, n)}</textPath></text>
            </svg>);
          }
        }

        /* ============ 3 · four bites ============ */
        const VALS = [14, 10, 5, 2, 1];
        if (t > L[5] - 0.1 && t < L[9] + 0.6) {
          const bi = t < L[6] - 0.1 ? 0 : t < L[7] - 0.1 ? 1 : t < L[8] - 0.1 ? 2 : 3;
          const l = 5 + bi, biteT = wt(l, 'took'), numT = wt(l, W[l].length - 1);
          const biteK = p(t, biteT + 0.15, biteT + 0.35, inOut) * (1 - p(t, biteT + 0.5, biteT + 1.1, inOut));
          const v = t < biteT + 0.3 ? VALS[bi] : VALS[bi + 1];
          const shake = Math.sin(t * 60) * 8 * p(t, biteT + 0.2, biteT + 0.3) * (1 - p(t, biteT + 0.3, biteT + 0.7));
          const form = p(t, L[5] - 0.45, L[5] + 0.05, back);
          const shrink = p(t, L[9] - 0.25, L[9] + 0.35, inOut);
          const side = bi === 3 ? 0 : bi % 2 === 0 ? -1 : 1;
          const biteAng = bi === 3 ? 180 : side < 0 ? 270 : 90;
          add(<Cap key={'cb' + bi} t={t} l={l} to={W[l].length - 1} y={330} acc={[wi(l, ['motivated', 'course', 'money', 'monday'][bi])]} />);
          add(<Glossy key="bs" x={CX + shake} y={lerp(CY, 1010, shrink)} r={185 * form * lerp(1, 0.4, shrink) * (1 - p(t, L[9] + 0.2, L[9] + 0.55))} bite={biteK} biteAng={biteAng} fs={120}>{v}</Glossy>);
          /* the character */
          const inK = p(t, L[l] + 0.05, L[l] + 0.55, back), outK = p(t, (l + 1 < NL ? L[l + 1] : 99) - 0.4, (l + 1 < NL ? L[l + 1] : 99) - 0.1, inOut);
          const lunge = Math.sin(Math.PI * p(t, biteT, biteT + 0.55, inOut));
          const look = side ? -side * 0.8 : 0;
          const cs = 200;
          let cx = side < 0 ? 190 : side > 0 ? 890 : CX, cy = side ? CY - 20 : CY + 360;
          cx += side ? -side * (1 - inK) * 500 + -side * -lunge * 110 : 0;
          cy += side ? 0 : (1 - inK) * 500 - lunge * 70;
          const Ch = [<Sleepy key="z" s={cs} t={t} />, <Books key="b" s={cs} look={look} />, <CoinGuy key="c" s={cs * 0.9} look={look} />, <CalBox key="m" s={cs * 0.9} look={0} lid={lunge} />][bi];
          add(<div key={'ch' + bi} style={{position: 'absolute', left: cx - cs / 2, top: cy - cs / 2, opacity: (1 - outK) * Math.min(1, inK * 2), transform: `scale(${lerp(0.6, 1, Math.min(1, inK))}) rotate(${side * lunge * 8}deg)`}}>{Ch}</div>);
          const nk = p(t, numT, numT + 0.4, expo);
          const ncol = ['#4A5670', '#2A3448', '#B8892F', B][bi];
          add(<div key={'n' + bi} style={{position: 'absolute', left: side < 0 ? 90 : side > 0 ? 560 : 700, top: side ? 1250 : 1290, width: 430, textAlign: side < 0 ? 'left' : 'left', fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', color: ncol,
            opacity: nk * (1 - outK), transform: `translateY(${(1 - nk) * 40}px) scale(${lerp(1.3, 1, nk)})`}}>&minus;{VALS[bi] - VALS[bi + 1]}</div>);
          /* speed-line wipe between bites */
          if (bi < 3) {
            const sw = p(t, L[l + 1] - 0.35, L[l + 1] + 0.1, inOut);
            if (sw > 0 && sw < 1) range(9).forEach((i) => add(<div key={'sl' + i} style={{position: 'absolute', left: lerp(-700, 1300, sw) + h1(i) * 300, top: 200 + i * 190, width: 500, height: 4, borderRadius: 2, background: '#AEB9CC', opacity: 0.7, transform: 'rotate(-14deg)'}} />));
          }
        }
        /* the little sphere that zipped into the corner stays there */
        if (t > wt(4, 'where') + 0.65 && t < L[9] + 0.3) add(<Glossy key="corner" x={120} y={200} r={34} o={1 - p(t, L[9] - 0.2, L[9] + 0.2)} />);

        /* ============ 4 · night: clock → 11:47, Dec 31 → saved posts ============ */
        if (isNight) {
          const ck = p(t, L[9] + 0.3, L[9] + 0.9, back), cOut = p(t, L[10] - 0.3, L[10] + 0.05, inOut);
          const spin = p(t, L[9] + 0.3, wt(9, 'december') - 0.05, (x) => 1 - (1 - x) ** 3), dig = p(t, wt(9, 'december') - 0.1, wt(9, 'december') + 0.3, inOut);
          add(<Cap key="c9" t={t} l={9} to={wi(9, 'december')} y={330} col="#fff" />);
          if (cOut < 1) add(
            <div key="clock" style={{position: 'absolute', left: CX - 250, top: CY - 250, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #fff, #E6E9EF)', boxShadow: '0 0 90px rgba(141,181,255,.35), inset 0 -10px 30px rgba(0,0,0,.12)',
              transform: `scale(${ck * (1 - cOut * 0.6)})`, opacity: 1 - cOut}}>
              {range(12).map((i) => <div key={i} style={{position: 'absolute', left: 247, top: 18, width: 6, height: 26, borderRadius: 3, background: '#9AA3B5', transformOrigin: '3px 232px', transform: `rotate(${i * 30}deg)`}} />)}
              <div style={{position: 'absolute', left: 244, top: 70, width: 12, height: 180, borderRadius: 6, background: INK, transformOrigin: '6px 180px', transform: `rotate(${spin * 1440 + 282}deg)`, opacity: 1 - dig}} />
              <div style={{position: 'absolute', left: 245, top: 130, width: 10, height: 120, borderRadius: 5, background: '#E03E3E', transformOrigin: '5px 120px', transform: `rotate(${spin * 360 + 345}deg)`, opacity: 1 - dig}} />
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 700, color: INK, letterSpacing: '-0.04em', opacity: dig, filter: `blur(${(1 - dig) * 8}px)`}}>11:47</div>
            </div>);
          const dk = p(t, wt(9, 'thirty'), wt(9, 'thirty') + 0.4, expo);
          add(<div key="dec" style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontSize: 150, fontStyle: 'italic', fontWeight: 300, color: '#fff', opacity: dk * (1 - cOut), transform: `translateY(${(1 - dk) * 30}px)`}}>Dec 31.</div>);
          /* saved posts multiply, then everything flies off */
          const sA = L[10] - 0.1, many = p(t, wt(10, 'thirty'), wt(10, 'thirty') + 0.5, expo), fly = p(t, dotT - 0.35, dotT + 0.25, inOut);
          if (t > sA) {
            const n = Math.round(lerp(4, 37, many));
            add(<div key="tiles" style={{position: 'absolute', inset: 0, transform: `perspective(1400px) rotateZ(${-14 * fly}deg) rotateX(${22 * fly}deg) translate(${fly * 700}px, ${fly * 500}px) scale(${1 - fly * 0.3})`, opacity: 1 - fly, filter: fly > 0 ? `blur(${fly * 10}px)` : undefined}}>
              {range(24).map((i) => {
                const show = i < 4 ? p(t, sA + 0.1 + i * 0.12, sA + 0.45 + i * 0.12, back) : p(t, wt(10, 'thirty') + (i - 4) * 0.025, wt(10, 'thirty') + 0.35 + (i - 4) * 0.025, back);
                const x = 40 + h1(i * 3 + 1) * 640, y = 420 + h1(i * 5 + 2) * 1150;
                if (Math.abs(y - 960) < 150 && i >= 4) return null;
                return <div key={i} style={{position: 'absolute', left: x, top: y, transform: `rotate(${(h1(i * 7) - 0.5) * 20}deg) scale(${show}) translateY(${Math.sin(t + i) * 8}px)`, opacity: 0.92}}><PostTile i={i} /></div>;
              })}
              <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', whiteSpace: 'nowrap', opacity: p(t, sA, sA + 0.3)}}>
                <span style={{fontSize: 210, fontWeight: 800, letterSpacing: '-0.05em', color: B, fontVariantNumeric: 'tabular-nums'}}>{n} </span>
                <span style={{fontSize: 210, fontWeight: 800, letterSpacing: '-0.05em', color: '#fff'}}>SAVED</span>
              </div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 1090, textAlign: 'center', fontSize: 150, fontStyle: 'italic', fontWeight: 300, color: '#fff', opacity: p(t, wt(10, 'posts'), wt(10, 'posts') + 0.35)}}>posts.</div>
              <Cap t={t} l={10} from={wi(10, 'you')} y={1340} col="#C9D1DE" size={60} acc={[wi(10, 'opened')]} accCol={BL} out={dotT + 0.4} />
            </div>);
          }
          /* the dot that opens the white screen */
          const dk2 = p(t, dotT, L[11] - 0.05, inOut);
          if (dk2 > 0 && whiteBack < 0.3) {
            range(7).forEach((g) => { const d2 = p(t - g * 0.03, dotT, L[11] - 0.05, inOut); add(<div key={'dt' + g} style={{position: 'absolute', left: lerp(-60, CX, d2) - 18, top: lerp(1500, 1000, d2) - 18, width: 36, height: 36, borderRadius: 18, background: '#fff', opacity: 0.8 * (1 - g / 7)}} />); });
          }
        }

        /* ============ 5 · the product: mark, wordmark, cover ============ */
        if (t > L[11] - 0.1 && t < L[14] + 0.3) {
          const mk = p(t, wt(11, 'the') - 0.05, wt(11, 'the') + 0.6, back);
          const wk = (i: number) => p(t, wt(11, 'invisible') + i * 0.035, wt(11, 'invisible') + 0.3 + i * 0.035, expo);
          const missK = p(t, wt(11, 'missing') - 0.1, wt(11, 'missing') + 0.8, inOut);
          const toBg = p(t, L[12] - 0.2, L[12] + 0.6, inOut);
          const cOut = p(t, L[14] - 0.4, L[14], inOut);
          const wmY = lerp(900, 420, missK);
          const title = 'The Invisible Skill';
          add(<div key="wm" style={{position: 'absolute', left: 0, right: 0, top: wmY, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, opacity: 1 - toBg}}>
            <svg width={120} height={120} viewBox="0 0 24 24" style={{transform: `scale(${mk}) rotate(${(1 - mk) * -90}deg)`}}><path d="M12 1 C 12.8 8, 16 11.2, 23 12 C 16 12.8, 12.8 16, 12 23 C 11.2 16, 8 12.8, 1 12 C 8 11.2, 11.2 8, 12 1 Z" fill={B} /></svg>
            <div style={{fontSize: 92, fontWeight: 700, letterSpacing: '-0.035em', color: INK, whiteSpace: 'nowrap'}}>{title.split('').map((c, i) => <span key={i} style={{opacity: wk(i), display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - wk(i)) * 14}px)`}}>{c}</span>)}</div>
          </div>);
          add(<div key="miss" style={{position: 'absolute', left: 0, right: 0, top: wmY + 130, textAlign: 'center', fontSize: 92, fontStyle: 'italic', fontWeight: 300, color: B, opacity: missK * (1 - toBg)}}>You&rsquo;re Missing</div>);
          const cy = lerp(2200, 1180, p(t, wt(11, 'missing'), wt(11, 'missing') + 0.9, expo));
          const cw = lerp(940, 760, toBg), cyy = lerp(cy, 640, toBg);
          if (t > wt(11, 'missing') - 0.1) add(
            <div key="cov" style={{position: 'absolute', left: CX - cw / 2, top: cyy - cw * IH / IW / 2, width: cw, height: cw * IH / IW, perspective: 1600, opacity: lerp(1, 0.4, toBg) * (1 - cOut), filter: toBg > 0 ? `blur(${toBg * 5}px)` : undefined}}>
              <Img src={staticFile('ad10/cover.jpg')} style={{width: '100%', height: '100%', borderRadius: 22, boxShadow: '0 50px 100px rgba(20,40,100,.3)', transform: `rotateX(${lerp(30, 0, p(t, wt(11, 'missing'), wt(11, 'missing') + 1.0, inOut)) + Math.sin(t) * 1.5}deg) rotateY(${Math.sin(t * 0.7) * 3}deg)`}} />
            </div>);
        }
        /* layered cards → balls → one bar → the skill, circled and stamped */
        if (t > L[12] - 0.1 && t < L[14] + 0.3) {
          const meltT = wt(12, 'melted'), m = p(t, meltT, meltT + 0.7, inOut), roll = p(t, meltT + 0.3, meltT + 1.1, inOut), bar = p(t, meltT + 0.9, meltT + 1.6, back);
          const out = p(t, L[14] - 0.4, L[14], inOut);
          const CARDS: [string, number, number, number][] = [['book', 120, 760, -7], ['course', 560, 900, 6], ['plan', 170, 1180, 4]];
          CARDS.forEach(([kind, x, y, r], i) => {
            const at = wt(12, i === 0 ? 'every' : i === 1 ? 'course' : 'plan') - (i === 0 ? 0 : 0.25);
            const k = p(t, at, at + 0.5, back) * (1 - m);
            if (k <= 0.01) return;
            add(<div key={'cd' + i} style={{position: 'absolute', left: x, top: y + Math.sin(t * 1.2 + i) * 12, width: 400, height: 250, borderRadius: 26, background: 'rgba(255,255,255,.96)', boxShadow: '0 30px 60px rgba(20,40,100,.2)', padding: 28, boxSizing: 'border-box',
              transform: `perspective(1200px) rotateY(${(i - 1) * 14}deg) rotateZ(${r}deg) scale(${k})`, fontFamily: F}}>
              {kind === 'book' && <><div style={{fontSize: 26, color: '#7A8396', fontWeight: 600}}>Reading list</div>{range(3).map((j) => <div key={j} style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 16}}><div style={{width: 26, height: 40, borderRadius: 4, background: [B, '#4A5670', '#2A3448'][j]}} /><div style={{height: 14, width: 200 - j * 40, borderRadius: 7, background: '#DCE2EC'}} /></div>)}</>}
              {kind === 'course' && <><div style={{height: 130, borderRadius: 14, background: 'linear-gradient(135deg, #171D29, #2A3448)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><svg width={50} height={50} viewBox="0 0 10 10"><path d="M3 2 L8 5 L3 8 Z" fill="#fff" /></svg></div>
                <div style={{fontSize: 24, color: '#555', marginTop: 14, fontWeight: 600}}>Module 3 of 12</div><div style={{height: 8, borderRadius: 4, background: '#E3E7EE', marginTop: 10}}><div style={{width: '22%', height: 8, borderRadius: 4, background: B}} /></div></>}
              {kind === 'plan' && <><div style={{fontSize: 26, color: '#7A8396', fontWeight: 600}}>Plan v4</div>{range(3).map((j) => <div key={j} style={{display: 'flex', gap: 14, alignItems: 'center', marginTop: 18}}><div style={{width: 26, height: 26, borderRadius: 7, border: `3px solid ${B}`}} /><div style={{height: 14, width: 220 - j * 30, borderRadius: 7, background: '#DCE2EC'}} /></div>)}</>}
            </div>);
          });
          /* balls roll into a line and merge into one bar */
          if (m > 0.01 && bar < 0.98) CARDS.forEach(([, x, y], i) => {
            const bx = lerp(x + 200, CX - 260 + i * 260, roll), by = lerp(y + 125, 1050, roll);
            add(<Glossy key={'mb' + i} x={bx} y={by} r={lerp(0, 90, m) * (1 - bar)} col={i === 1 ? ['#8A96AE', '#4A5670', '#2A3448'] : i === 2 ? ['#E6EBF4', '#B9C3D6', '#7C8AA6'] : [BL, B, BD]} />);
          });
          if (bar > 0.01) {
            const sk = p(t, L[13] - 0.1, L[13] + 0.5, inOut);
            const h = lerp(180, 330, sk), w = lerp(820, 960, sk);
            add(<div key="bar" style={{position: 'absolute', left: CX - w / 2 * Math.min(1, bar), top: 1050 - h / 2 - lerp(0, 130, sk), width: w * Math.min(1, bar), height: h, borderRadius: h / 2, opacity: 1 - out,
              background: `linear-gradient(${BL}, ${B} 42%, ${BD})`, boxShadow: '0 30px 60px rgba(30,79,201,.35), inset 0 -12px 30px rgba(10,20,60,.3), inset 0 10px 20px rgba(255,255,255,.35)',
              transform: `translateY(${-out * 300}px) scale(${1 - out * 0.3})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 78, letterSpacing: '-0.03em', lineHeight: 1.05, textAlign: 'center'}}>
              {t > L[13] - 0.05 && <div>{[[0, 1], [2, 3]].map((row, ri) => <div key={ri}>{row.map((i) => { const kk = p(t, wt(13, i) - 0.03, wt(13, i) + 0.3, expo); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: kk, transform: `translateY(${(1 - kk) * 14}px)`}}>{W[13][i][0].replace('.', '') + (i % 2 === 0 ? ' ' : '')}</span>; })}</div>)}</div>}
            </div>);
            const ring = p(t, wt(13, 'under'), wt(13, 'under') + 0.6, inOut), stamp = p(t, wt(13, 'pressure') + 0.2, wt(13, 'pressure') + 0.45, expo);
            add(<svg key="ring" width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - out}}><ellipse cx={CX} cy={920} rx={530} ry={225} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeDasharray={2500} strokeDashoffset={2500 * (1 - ring)} transform={`rotate(-3 ${CX} 920)`} /></svg>);
            add(<div key="stamp" style={{position: 'absolute', left: 720, top: 700, padding: '10px 26px', border: `6px solid ${B}`, borderRadius: 14, color: B, fontSize: 58, fontWeight: 800, letterSpacing: '0.04em', background: 'rgba(255,255,255,.85)',
              opacity: stamp * (1 - out), transform: `rotate(-12deg) scale(${lerp(1.8, 1, stamp)})`}}>THE ONE</div>);
            const pk = p(t, we(13) - 0.1, we(13) + 0.3, expo);
            add(<div key="pill" style={{position: 'absolute', left: CX - 300, top: 1240, width: 600, padding: '20px 0', borderRadius: 50, background: INK, color: '#fff', textAlign: 'center', fontSize: 44, fontWeight: 600, opacity: pk * (1 - out), transform: `translateY(${(1 - pk) * 20}px)`}}>The one that matters.</div>);
          }
          const pillTxt = t < wt(12, 'course') - 0.1 ? ['Every book.'] : t < wt(12, 'plan') - 0.1 ? ['Every course.'] : t < meltT ? ['Every plan.'] : ['melted', ' into one skill.'];
          const pv = p(t, wt(12, 0), wt(12, 0) + 0.4, expo) * (1 - p(t, L[13] - 0.3, L[13], inOut));
          add(<div key="cpill" style={{position: 'absolute', left: 0, right: 0, top: 1560, display: 'flex', justifyContent: 'center', opacity: pv}}>
            <div style={{padding: '22px 44px', borderRadius: 50, background: INK, color: '#fff', fontSize: 50, fontWeight: 600}}>
              {pillTxt.length > 1 ? <><span style={{fontStyle: 'italic', fontWeight: 300, color: BL, fontSize: 60}}>{pillTxt[0]}</span>{pillTxt[1]}</> : pillTxt[0]}
            </div>
          </div>);
        }

        /* ============ 6 · one small action (switch → check) ============ */
        if (t > L[14] - 0.1 && t < L[15] + 0.6) {
          add(<Cap key="c14" t={t} l={14} to={wi(14, 'every')} y={330} />);
          const tk = p(t, L[14], L[14] + 0.5, back), sw = p(t, wt(14, 'action') - 0.05, wt(14, 'action') + 0.4, back);
          const morph = p(t, wt(14, 'every') - 0.15, wt(14, 'every') + 0.3, inOut), chk = p(t, wt(14, 'every'), wt(14, 'every') + 0.5, inOut);
          const out = p(t, L[15] - 0.1, L[15] + 0.5, inOut);
          if (morph < 1) add(<div key="tog" style={{position: 'absolute', left: CX - 330 * (1 - morph * 0.7), top: CY - 110, width: 660 * (1 - morph * 0.7), height: 220, borderRadius: 110, opacity: tk * (1 - morph),
            background: sw > 0.5 ? `linear-gradient(${BL}, ${B} 45%, ${BD})` : '#D3D9E3', boxShadow: 'inset 0 -10px 24px rgba(10,20,60,.2), 0 20px 40px rgba(20,40,100,.15)', transform: `scale(${tk})`}}>
            <div style={{position: 'absolute', left: lerp(18, 660 * (1 - morph * 0.7) - 202, Math.min(1, sw)), top: 18, width: 184, height: 184, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #E1E6EE)', boxShadow: '0 10px 20px rgba(0,0,0,.2)'}} />
          </div>);
          if (chk > 0) {
            const cs = lerp(1, 0.32, out), cxx = lerp(CX, 250, out), cyy = lerp(CY, 640, out);
            add(<svg key="chk" width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - p(out, 0.6, 1)}}>
              <g transform={`translate(${cxx - 230 * cs} ${cyy - 170 * cs}) scale(${4.6 * cs})`}>
                <path d={CHECK} fill="none" stroke={BD} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={150} strokeDashoffset={150 * (1 - chk)} transform="translate(1.5 3)" opacity={0.35} />
                <path d={CHECK} fill="none" stroke={B} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={150} strokeDashoffset={150 * (1 - chk)} />
                <path d={CHECK} fill="none" stroke={BL} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={150} strokeDashoffset={150 * (1 - chk)} transform="translate(-2 -4)" opacity={0.8} />
              </g>
              {range(14).map((i) => { const s = p(t, wt(14, 'every') + 0.35, wt(14, 'every') + 1.1, expo), a = h1(i) * Math.PI * 2; return <circle key={i} cx={CX + 120 + Math.cos(a) * 260 * s} cy={CY - 120 + Math.sin(a) * 260 * s} r={7} fill={i % 2 ? B : BL} opacity={(1 - s) * (1 - out)} />; })}
            </svg>);
            add(<div key="ed" style={{position: 'absolute', left: 0, right: 0, top: 1320, textAlign: 'center', fontSize: 140, fontStyle: 'italic', fontWeight: 300, color: B, opacity: p(t, wt(14, 'every'), wt(14, 'every') + 0.4) * (1 - out)}}>Every day.</div>);
          }
        }

        /* ============ 7 · decided the night before: moon sets, sun rises, 7:02, coffee ============ */
        if (t > L[15] - 0.1 && t < L[16] + 0.6) {
          add(<Cap key="c15" t={t} l={15} to={wi(15, 'so')} y={300} />);
          const night = wt(15, 'night'), morning = wt(15, 'morning');
          const warm = p(t, morning - 0.3, morning + 0.4, inOut) * (1 - p(t, L[16] - 0.2, L[16] + 0.4, inOut));
          add(<AbsoluteFill key="warm" style={{background: 'radial-gradient(ellipse 80% 60% at 25% 35%, rgba(255,226,170,.55), rgba(255,240,215,.2) 60%, rgba(255,255,255,0))', opacity: warm}} />);
          const moon = p(t, night - 0.1, night + 0.5, back) * (1 - p(t, morning - 0.5, morning, inOut));
          add(<div key="moon" style={{position: 'absolute', left: 760, top: 520 + p(t, morning - 0.5, morning, inOut) * 200, width: 170, height: 170, borderRadius: '50%', boxShadow: `-34px 20px 0 0 ${INK}`, transform: `scale(${moon}) rotate(-20deg)`, opacity: moon}} />);
          const sun = p(t, morning - 0.2, morning + 0.6, back), out = p(t, L[16] - 0.4, L[16] + 0.05, inOut);
          add(<div key="sun" style={{position: 'absolute', left: 150, top: lerp(860, 560, sun), width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF6C8, #FFCC40 52%, #E39C0A)', boxShadow: '0 0 90px rgba(255,200,60,.65)', opacity: sun * (1 - out), transform: `scale(${sun})`}} />);
          add(<div key="em" style={{position: 'absolute', left: 90, top: 900, fontSize: 76, fontWeight: 600, color: INK, opacity: p(t, wt(15, 'every'), wt(15, 'every') + 0.35) * (1 - out)}}>Every morning,</div>);
          add(<div key="t702" style={{position: 'absolute', left: 620, top: 580, fontSize: 190, fontWeight: 700, color: INK, letterSpacing: '-0.04em', opacity: p(t, morning + 0.2, morning + 0.6) * (1 - out)}}>7:02</div>);
          const cupK = p(t, wt(15, 'so'), wt(15, 'so') + 0.5, back);
          add(<svg key="cup" width={260} height={300} viewBox="0 0 26 30" style={{position: 'absolute', left: 690, top: 960, opacity: cupK * (1 - out), transform: `scale(${cupK})`}}>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${8 + i * 4} 10 C ${6 + i * 4} 7, ${10 + i * 4} 6, ${8 + i * 4} 2`} fill="none" stroke="#7C8AA6" strokeWidth={1.2} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} transform={`translate(0 ${Math.sin(t * 2 + i) * 0.8})`} />)}
            <path d="M5 12 H21 V24 Q21 28 17 28 H9 Q5 28 5 24 Z" fill="#fff" stroke={INK} strokeWidth={1.4} /><path d="M21 15 Q25 15 25 19 Q25 23 21 23" fill="none" stroke={INK} strokeWidth={1.4} /><rect x={5} y={14} width={16} height={1.4} fill={B} />
          </svg>);
          add(<div key="ak" style={{position: 'absolute', left: 80, right: 80, top: 1360, textAlign: 'right', fontSize: 72, fontWeight: 600, color: INK, opacity: p(t, wt(15, 'already'), wt(15, 'already') + 0.35) * (1 - out)}}>you already <span style={{fontStyle: 'italic', fontWeight: 300, color: B, fontSize: 92}}>know.</span></div>);
        }

        /* ============ 8 · the phone: track it daily, miss one, restart ============ */
        if (t > L[16] - 0.15 && t < L[17] + 0.6) {
          add(<Cap key="c16" t={t} l={16} y={300} acc={[wi(16, 'restart')]} />);
          const up = p(t, L[16] - 0.15, L[16] + 0.7, expo), out = p(t, L[17] - 0.1, L[17] + 0.5, inOut);
          const missT = wt(16, 'miss'), restartT = wt(16, 'restart');
          add(<div key="ph" style={{position: 'absolute', left: CX - 280, top: lerp(1950, 560, up) + out * 1300, width: 560, height: 1120, borderRadius: 90, background: '#0B0E14', padding: 18, boxSizing: 'border-box', boxShadow: '0 40px 90px rgba(10,20,60,.35)',
            transform: `rotate(${lerp(8, 0, up)}deg)`}}>
            <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 74, overflow: 'hidden', background: 'linear-gradient(#F5F7FB, #E7ECF5 60%, #DDE6F6)'}}>
              <div style={{position: 'absolute', left: '50%', top: 22, width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: '#0B0E14'}} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontSize: 120, fontWeight: 600, color: INK, letterSpacing: '-0.04em'}}>7:02</div>
              <div style={{position: 'absolute', left: 34, right: 34, top: 330, borderRadius: 34, background: 'rgba(255,255,255,.9)', padding: 30, boxShadow: '0 10px 30px rgba(20,40,100,.1)'}}>
                <div style={{fontSize: 30, fontWeight: 600, color: '#7A8396'}}>Daily action</div>
                <div style={{display: 'flex', gap: 10, marginTop: 22}}>
                  {range(7).map((i) => {
                    const on = p(t, L[16] + 0.25 + i * 0.13, L[16] + 0.4 + i * 0.13, back) * (i < 4 ? 1 : 0);
                    const miss = i === 4 ? p(t, missT, missT + 0.3, back) : 0;
                    const reset = p(t, restartT - 0.05, restartT + 0.35, inOut);
                    const lit = on * (1 - reset * (i > 0 ? 1 : 0));
                    return <div key={i} style={{flex: 1, height: 58, borderRadius: 16, background: lit > 0.5 ? `linear-gradient(${BL}, ${B})` : miss > 0.5 && reset < 0.5 ? '#C9D1DE' : '#EEF1F6', border: miss > 0.5 && reset < 0.5 ? '3px dashed #7C8AA6' : '2px solid #DCE2EC', boxSizing: 'border-box',
                      transform: `scale(${lerp(0.85, 1, Math.max(lit, miss))})`}} />;
                  })}
                </div>
                <div style={{fontSize: 34, fontWeight: 700, color: INK, marginTop: 22}}>{t < missT ? `Day ${Math.min(4, 1 + Math.floor(p(t, L[16] + 0.25, L[16] + 0.8) * 4))} of 7` : t < restartT ? 'Missed a day' : 'Day 1 of 7'}</div>
              </div>
              <div style={{position: 'absolute', left: 34, right: 34, top: 650, borderRadius: 28, background: 'rgba(255,255,255,.75)', padding: '22px 28px', fontSize: 28, color: '#4A5670', opacity: p(t, L[16] + 0.8, L[16] + 1.2)}}>Planned last night · 1 small action</div>
            </div>
          </div>);
        }

        /* ============ 9 · the seven-day skill test ============ */
        if (t > L[17] - 0.1 && t < L[18] + 0.3) {
          add(<Cap key="c17" t={t} l={17} y={300} acc={[wi(17, 'seven')]} />);
          const ring = (i: number) => p(t, L[17] + 0.4 + i * 0.16, L[17] + 0.6 + i * 0.16, back);
          const chk = p(t, wt(17, 'test') - 0.3, wt(17, 'test') + 0.3, inOut), out = p(t, L[18] - 0.35, L[18], inOut);
          add(<div key="cc" style={{position: 'absolute', left: CX - 230, top: CY - 230, width: 460, height: 460, borderRadius: '50%', background: '#fff', boxShadow: '0 40px 80px rgba(20,40,100,.15)', opacity: p(t, L[17], L[17] + 0.4) * (1 - out), transform: `scale(${p(t, L[17], L[17] + 0.5, back) * (1 - out * 0.3)})`}} />);
          add(<svg key="r7" width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
            {range(7).map((i) => { const a = -Math.PI / 2 + i / 7 * Math.PI * 2, k = ring(i); return <circle key={i} cx={CX + Math.cos(a) * 320} cy={CY + Math.sin(a) * 320} r={30 * k} fill={B} />; })}
            <g transform={`translate(${CX - 170} ${CY - 130}) scale(3.4)`}>
              <path d={CHECK} fill="none" stroke={B} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={150} strokeDashoffset={150 * (1 - chk)} />
              <path d={CHECK} fill="none" stroke={BL} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={150} strokeDashoffset={150 * (1 - chk)} transform="translate(-2 -3)" opacity={0.8} />
            </g>
          </svg>);
          add(<div key="d7" style={{position: 'absolute', left: 0, right: 0, top: 1380, textAlign: 'center', fontSize: 150, fontStyle: 'italic', fontWeight: 300, color: B, opacity: p(t, wt(17, 'test') + 0.1, wt(17, 'test') + 0.5) * (1 - out)}}>Day 7.</div>);
        }

        /* ============ 10 · Less planning. More doing. ============ */
        if (t > L[18] - 0.4 && t < L[19] + 0.2) {
          const out = endWhite;
          range(9).forEach((i) => {
            const k = p(t, L[18] - 0.4 + i * 0.04, L[18] + 0.9 + i * 0.04, (x) => x * x);
            const x0 = 160 + h1(i * 3) * 700, y0 = 600 + h1(i * 5) * 800;
            if (k < 1) add(<div key={'pc' + i} style={{position: 'absolute', left: x0 + (h1(i + 2) - 0.5) * 600 * k, top: y0 - 1600 * k, width: 230, height: 80, borderRadius: 18, background: [B, '#4A5670', '#2A3448', '#C9D1DE', BL][i % 5], color: '#fff', fontSize: 28, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `rotate(${(h1(i) - 0.5) * 40 + k * 90 * (h1(i + 1) - 0.5)}deg)`, opacity: p(t, L[18] - 0.4, L[18] - 0.2) * (1 - k)}}>{['Plan v4', 'New system', 'Goals.docx', 'Vision board', 'Setup day', 'Plan v5', 'Notion', 'Big list', 'Restart'][i]}</div>);
          });
          const lk = p(t, wt(18, 0) - 0.05, wt(18, 0) + 0.4, expo);
          add(<div key="lp" style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontSize: 150, fontWeight: 800, letterSpacing: '-0.05em', color: blueNight > 0.5 ? '#fff' : INK, opacity: lk * (1 - out), transform: `scale(${lerp(1.15, 1, lk)})`, filter: lk < 1 ? `blur(${(1 - lk) * 8}px)` : undefined}}>Less planning.</div>);
          const mk = p(t, moreT + 0.15, moreT + 0.55, expo);
          add(<div key="md" style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', fontSize: 170, fontStyle: 'italic', fontWeight: 300, color: BL, opacity: mk * (1 - out), transform: `translateY(${(1 - mk) * 30}px)`, textShadow: '0 0 40px rgba(141,181,255,.5)'}}>More doing.</div>);
          if (blueNight > 0) add(<svg key="bst" width={180} height={180} viewBox="0 0 24 24" style={{position: 'absolute', left: CX - 90, top: 540, opacity: mk * (1 - out), filter: 'drop-shadow(0 0 24px rgba(141,181,255,.9))', transform: `rotate(${t * 10}deg)`}}><path d="M12 1 C 12.8 8, 16 11.2, 23 12 C 16 12.8, 12.8 16, 12 23 C 11.2 16, 8 12.8, 1 12 C 8 11.2, 11.2 8, 12 1 Z" fill="#D9E3F2" /></svg>);
        }

        /* ============ 11 · CTA ============ */
        if (t > L[19] - 0.3) {
          const k = p(t, L[19] - 0.1, L[19] + 0.7, expo), pill = p(t, L[19] + 0.3, L[19] + 0.8, back), fade = 1 - p(t, AD13_SECONDS - 0.6, AD13_SECONDS, inOut);
          add(<div key="cta" style={{position: 'absolute', inset: 0, opacity: fade}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: k}}>
              <svg width={70} height={70} viewBox="0 0 24 24"><path d="M12 1 C 12.8 8, 16 11.2, 23 12 C 16 12.8, 12.8 16, 12 23 C 11.2 16, 8 12.8, 1 12 C 8 11.2, 11.2 8, 12 1 Z" fill={B} /></svg>
              <div style={{fontSize: 60, fontWeight: 700, letterSpacing: '-0.03em', color: INK}}>The Invisible Skill</div>
            </div>
            <Img src={staticFile('ad10/cover.jpg')} style={{position: 'absolute', left: CX - 470, top: 500, width: 940, borderRadius: 22, boxShadow: '0 40px 90px rgba(20,40,100,.28)', opacity: k, transform: `perspective(1500px) rotateX(${(1 - k) * 20}deg) rotateY(${Math.sin(t * 0.8) * 3}deg) translateY(${(1 - k) * 50}px)`}} />
            <div style={{position: 'absolute', left: CX - 400, top: 1180, width: 800, height: 180, borderRadius: 90, background: '#11151F', boxShadow: '0 24px 50px rgba(0,0,0,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20,
              fontSize: 76, fontWeight: 800, color: '#fff', opacity: Math.min(1, pill * 2), transform: `scale(${pill})`}}>Click <span style={{color: B}}>See Details</span></div>
            {range(7).map((i) => { const b = p(t, L[19] + 0.5 + i * 0.07, L[19] + 1.1 + i * 0.07, (x) => x); const y = lerp(900, 1180, Math.min(1, b * 1.6)) - Math.max(0, Math.sin(Math.PI * Math.max(0, b * 1.6 - 1) * 1.6)) * 60;
              return <Glossy key={'cs' + i} x={CX - 380 + i * 126} y={y} r={(16 + h1(i) * 12) * Math.min(1, b * 3)} />; })}
            {range(26).map((i) => { const s = p(t, L[19] + 0.75, L[19] + 2.0, expo), a = -Math.PI * h1(i + 30); return <div key={'cf' + i} style={{position: 'absolute', left: CX + Math.cos(a) * 520 * s * (0.4 + h1(i)), top: 1270 + Math.sin(a) * 380 * s + 300 * s * s, width: 14, height: 8, background: i % 3 ? B : BL, opacity: 1 - s, transform: `rotate(${h1(i) * 360 + s * 400}deg)`}} />; })}
          </div>);
        }
        return els;
      })()}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad13;
