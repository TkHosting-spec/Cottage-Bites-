/**
 * AD 10 (v7, client: "use the reference video as creative inspiration… its storytelling approach, pacing and presentation…
 * an original voiceover… build curiosity before the product… clearly communicate what the skill is and what buyers learn").
 * THE INVISIBLE SKILL YOU'RE MISSING, voiced (Algenib) + score, ~53.5 s, 1080x1920 60 fps.
 * From the reference: each spoken phrase is written on screen as it is said (words drift in from scattered, blurred
 * positions and settle into a line), ONE clean object per idea in the centre that turns into the next, a bold colour block
 * (Electric Blue) for the key moment, the product shown on that colour with small floating labels, a short end.
 * Story: you already know what to do (a ring of three goals) → so why doesn't it happen → not money, not motivation →
 * blue: one skill nobody talks about (one dot) → doing the work when it's hard (the dot holds a line through rough water)
 * → its name → same plan, two people: one line stops, one keeps going → small actions stack up into income → the real
 * cover with what's inside floating round it → See Details.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, expo, inOut, lerp, p, range, useReelFonts} from '../reel/kit';
import words from './words.json';

type Wd = [string, number, number];
const W = words as unknown as Wd[][];
export const VO_OFF = 0.5;
const wt = (l: number, i: number) => W[l][i][1] + VO_OFF - 0.05;
const we = (l: number) => W[l][W[l].length - 1][2] + VO_OFF;
const L = range(13).map((l) => wt(l, 0));
export const AD10_SECONDS = we(12) + 2.6;

const BLUE = C.b3;
const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const IW = 2875, IH = 1620;
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* kinetic line: each word drifts in from a scattered, blurred spot and settles as it is spoken (the reference's type) */
const KLine: React.FC<{t: number; l: number; from?: number; to?: number; y: number; size?: number; out: number; acc?: number[]; color?: string; accCol?: string}> = ({t, l, from = 0, to, y, size = 92, out, acc = [], color = '#fff', accCol = C.glow}) => {
  const idx = range((to ?? W[l].length) - from).map((k) => from + k);
  const o = 1 - p(t, out - 0.35, out, inOut);
  if (t < wt(l, from) - 0.1 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.1, letterSpacing: '-0.035em', opacity: o, filter: o < 1 ? `blur(${(1 - o) * 10}px)` : undefined}}>
      {idx.map((i, k) => {
        const s = wt(l, i), kk = p(t, s - 0.05, s + 0.5, expo);
        const dx = (h1(i + l * 13) - 0.5) * 120, dy = (h1(i * 7 + l) - 0.5) * 90;
        return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: kk, color: acc.includes(i) ? accCol : color,
          transform: `translate(${(1 - kk) * dx}px, ${(1 - kk) * dy}px) scale(${lerp(0.85, 1, kk)})`, filter: kk < 1 ? `blur(${(1 - kk) * 10}px)` : undefined}}>{W[l][i][0] + (k < idx.length - 1 ? ' ' : '')}</span>;
      })}
    </div>
  );
};

/* icons */
const Ico: React.FC<{k: 'coin' | 'store' | 'play' | 'battery'; s: number; col: string; lvl?: number}> = ({k, s, col, lvl = 4}) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    {k === 'coin' && <><circle cx={50} cy={50} r={40} fill="none" stroke={col} strokeWidth={6} /><text x={50} y={66} textAnchor="middle" fontFamily="InterTightR, Inter" fontWeight={700} fontSize={44} fill={col}>$</text></>}
    {k === 'store' && <><path d="M18 40 L24 20 H76 L82 40 Z" fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" /><path d="M24 40 V80 H76 V40" fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" /><rect x={42} y={56} width={16} height={24} fill={col} /></>}
    {k === 'play' && <><rect x={12} y={24} width={76} height={52} rx={12} fill="none" stroke={col} strokeWidth={6} /><path d="M43 38 L62 50 L43 62 Z" fill={col} /></>}
    {k === 'battery' && <><rect x={10} y={30} width={74} height={40} rx={7} fill="none" stroke={col} strokeWidth={6} /><rect x={86} y={42} width={7} height={16} rx={2} fill={col} />{range(4).map((i) => <rect key={i} x={18 + i * 16} y={38} width={12} height={24} rx={2} fill={col} opacity={i < lvl ? 1 : 0.15} />)}</>}
  </svg>
);

const Cover: React.FC<{x: number; y: number; w: number; o: number; tilt?: number}> = ({x, y, w, o, tilt = 0}) => {
  const h = w * IH / IW;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, perspective: 1600}}>
      <Img src={staticFile('ad10/cover.jpg')} style={{width: w, height: h, borderRadius: 16, display: 'block', transform: `rotateY(${tilt}deg) rotateX(${tilt * 0.25}deg)`, boxShadow: '0 50px 100px rgba(5,10,30,.55), 0 0 0 1px rgba(255,255,255,.15)'}} />
    </div>
  );
};

export const Ad10: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const vis = (a: number, b: number, fi = 0.6, fo = 0.5) => p(t, a, a + fi, expo) * (1 - p(t, b - fo, b, inOut));

  /* blue colour block: in at line 5 (one skill), out at line 8 (two people); back in for the product (line 11) */
  const blueA = p(t, L[4] - 0.4, L[4] + 0.5, inOut) * (1 - p(t, L[7] - 0.5, L[7] + 0.1, inOut));
  const blueB = p(t, L[10] - 0.5, L[10] + 0.4, inOut) * (1 - p(t, L[12] - 0.5, L[12] + 0.1, inOut));
  const blueR = Math.max(blueA, blueB);

  /* the orbit of goals (lines 1–3) */
  const orbO = vis(L[0] + 0.6, L[3], 0.8, 0.5);
  const scatter = p(t, wt(2, 1), wt(2, 4) + 0.6, inOut);
  const GOALS: ['coin' | 'store' | 'play', number, string][] = [['coin', 0, 'Save'], ['store', 2, 'Start'], ['play', 6, 'Post']];

  /* not money / motivation (line 4) */
  const n1 = p(t, wt(3, 0), wt(3, 0) + 0.5, expo), x1 = p(t, wt(3, 2), wt(3, 2) + 0.4, inOut);
  const n2 = p(t, wt(3, 3), wt(3, 3) + 0.5, expo), x2 = p(t, wt(3, 6), wt(3, 6) + 0.4, inOut);
  const s4o = 1 - p(t, L[4] - 0.5, L[4], inOut);

  /* the dot + line through rough water (lines 5–7) */
  const dotK = p(t, L[4] + 0.2, L[4] + 0.8, expo);
  const lineK = p(t, L[5], L[5] + 1.6, inOut);
  const rough = p(t, L[5] + 0.3, L[7], (x) => x);
  const s5o = 1 - p(t, L[7] - 0.4, L[7], inOut);

  /* two people, same plan (lines 8–9) */
  const twoO = vis(L[7] - 0.1, L[9] + 0.3, 0.6, 0.4);
  const runK = p(t, L[8] - 0.2, we(8), inOut);
  const stopAt = wt(8, 5);                              // "uncomfortable"
  const dropK = p(t, stopAt, stopAt + 0.7, inOut);

  /* small actions stack up (line 10) */
  const stackO = vis(L[9] - 0.2, L[10] - 0.1, 0.4, 0.4);
  const nBlocks = Math.floor(p(t, wt(9, 1), wt(9, 3) + 0.6, (x) => x) * 14);
  const incomeK = p(t, wt(9, 8), wt(9, 8) + 0.6, expo);

  /* product (lines 11–12) */
  const coverIn = p(t, L[10] - 0.1, L[10] + 1.0, expo);
  const toCta = p(t, L[12] - 0.5, L[12] + 0.2, inOut);
  const cw = lerp(860, 900, toCta), cy = lerp(1020, 820, toCta);
  const PILLS: [string, number, number, number][] = [['One small action a day', 0, 140, 600], ['No decisions left to chance', 5, 160, 1420], ['7-day test', 10, 640, 1560]];
  const pillsOut = p(t, L[12] - 0.5, L[12], inOut);
  const btn = p(t, L[12], L[12] + 0.6, expo);
  const fadeEnd = p(t, AD10_SECONDS - 0.7, AD10_SECONDS, inOut);

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden', fontFamily: SANS}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 50% at 50% 55%, #121827 0%, rgba(9,11,16,0) 72%)'}} />
      {/* the blue colour block grows as a circle from the centre, like the reference */}
      {blueR > 0.001 && (
        <div style={{position: 'absolute', left: 540 - 1300 * blueR, top: 1000 - 1300 * blueR, width: 2600 * blueR, height: 2600 * blueR, borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #6E9DFF 0%, #397DFF 38%, #1E4FC9 100%)'}} />
      )}

      {/* 1 · you already know */}
      <KLine t={t} l={0} y={300} size={104} out={L[1] - 0.05} acc={[3, 4, 5]} />
      {/* 2 · the ring of goals */}
      {orbO > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: orbO}}>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <circle cx={540} cy={1060} r={300} fill="none" stroke={C.dim} strokeWidth={3} opacity={1 - scatter} />
            <circle cx={540} cy={1060} r={190} fill="none" stroke={C.dim} strokeWidth={2} opacity={0.6 * (1 - scatter)} />
            <circle cx={540} cy={1060} r={74} fill={C.deep} stroke={C.grey} strokeWidth={3} />
            <text x={540} y={1083} textAnchor="middle" fontFamily="InterTightR, Inter" fontWeight={700} fontSize={64} fill={scatter > 0.3 ? C.grey : C.line}>{scatter > 0.3 ? '?' : '✓'}</text>
          </svg>
          {GOALS.map(([k, wi, lab], i) => {
            const on = p(t, wt(1, wi), wt(1, wi) + 0.5, expo);
            const a = -Math.PI / 2 + i * (2 * Math.PI / 3) + t * 0.35 * (1 - scatter);
            const r = 300 + scatter * 260;
            const x = 540 + Math.cos(a) * r, y = 1060 + Math.sin(a) * r + scatter * 120;
            return (
              <div key={i} style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, textAlign: 'center', opacity: lerp(0.25, 1, on) * (1 - scatter * 0.75)}}>
                <div style={{width: 180, height: 180, borderRadius: 90, background: C.deep, border: `4px solid ${on > 0.5 ? BLUE : C.dim}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>
                  <Ico k={k} s={100} col={on > 0.5 ? '#fff' : C.grey} />
                </div>
                <div style={{marginTop: 14, fontSize: 48, fontWeight: 600, color: '#fff'}}>{lab}</div>
              </div>
            );
          })}
        </div>
      )}
      <KLine t={t} l={1} y={300} size={72} out={L[2] - 0.05} acc={[0, 2, 6]} />
      <KLine t={t} l={2} y={300} size={104} out={L[3] - 0.05} />

      {/* 3 · not money, not motivation */}
      {t > L[3] - 0.1 && s4o > 0 && [[n1, x1, 'coin', 330], [n2, x2, 'battery', 750]].map(([k, x, ic, cx], i) => (
        <div key={i} style={{position: 'absolute', left: (cx as number) - 130, top: 930, width: 260, height: 260, opacity: (k as number) * s4o * lerp(1, 0.5, x as number), transform: `translateY(${(1 - (k as number)) * 40}px)`}}>
          <Ico k={ic as 'coin' | 'battery'} s={260} col={(x as number) > 0.5 ? C.grey : '#fff'} lvl={Math.round(4 - 3 * (x as number))} />
          <svg width={280} height={280} viewBox="0 0 280 280" style={{position: 'absolute', left: -10, top: -10}}><line x1={20} y1={260} x2={20 + 240 * (x as number)} y2={260 - 240 * (x as number)} stroke={C.line} strokeWidth={9} strokeLinecap="round" /></svg>
        </div>
      ))}
      <KLine t={t} l={3} y={330} size={100} out={L[4] - 0.05} />

      {/* 4 · one skill (on blue): the dot, then the steady line through rough water */}
      {dotK > 0.01 && s5o > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: s5o}}>
          {range(5).map((j) => {
            const amp = (34 + j * 26) * rough, ph = t * (1.5 + j * 0.3) + j;
            let d = '';
            for (let x = 40; x <= 1040; x += 12) { const yy = 1060 + (j % 2 ? 1 : -1) * (50 + j * 24) * rough + Math.sin(x * 0.018 + ph) * amp * 0.5 + Math.sin(x * 0.043 - ph * 1.3) * amp * 0.25; d += (x === 40 ? 'M' : 'L') + x + ' ' + yy.toFixed(1) + ' '; }
            return <path key={j} d={d} fill="none" stroke="#fff" strokeWidth={3} opacity={0.22 * rough} />;
          })}
          <line x1={540 - 470 * lineK} y1={1060} x2={540 + 470 * lineK} y2={1060} stroke="#fff" strokeWidth={9} strokeLinecap="round" />
          <circle cx={540 + 470 * lineK} cy={1060} r={lerp(0, 26, dotK)} fill="#fff" style={{filter: 'drop-shadow(0 0 24px rgba(255,255,255,.9))'}} />
        </svg>
      )}
      <KLine t={t} l={4} y={360} size={100} out={L[5] - 0.05} acc={[1, 2]}  accCol="#0B1A3D" />
      <KLine t={t} l={5} y={360} size={110} out={L[6] - 0.05} acc={[5]}  accCol="#0B1A3D" />
      <KLine t={t} l={6} y={330} size={104} out={L[7] - 0.1} acc={[2, 3, 4, 5]}  accCol="#0B1A3D" />

      {/* 5 · same plan, two people */}
      {twoO > 0.01 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: twoO}}>
          {[0, 1].map((i) => {
            const y0 = 820 + i * 420, hero = i === 1;
            const xEnd = 140 + 800 * runK;
            const stopX = 140 + 800 * 0.45;
            const xe = hero ? xEnd : Math.min(xEnd, stopX);
            const drop = hero ? 0 : dropK;
            const climb = (x: number) => y0 + 200 - ((x - 140) / 800) * 180;
            return (
              <g key={i}>
                <rect x={100} y={y0 - 40} width={880} height={330} rx={30} fill={C.deep} stroke={C.dim} strokeWidth={2} />
                <text x={140} y={y0 + 20} fontFamily="InterTightR, Inter" fontSize={40} fontWeight={600} fill={C.line}>Same plan</text>
                <line x1={140} y1={y0 + 200} x2={xe} y2={climb(xe) + drop * 90} stroke={hero ? BLUE : C.grey} strokeWidth={hero ? 10 : 8} strokeLinecap="round" opacity={hero ? 1 : 1 - drop * 0.6}
                  style={hero ? {filter: 'drop-shadow(0 0 12px rgba(57,125,255,.9))'} : undefined} />
                <circle cx={xe} cy={climb(xe) + drop * 90} r={14} fill={hero ? '#fff' : C.grey} />
                {!hero && dropK > 0.3 && <text x={stopX + 30} y={climb(stopX) + 110} fontFamily="InterTightR, Inter" fontSize={40} fontWeight={600} fill={C.grey} opacity={dropK}>stopped</text>}
              </g>
            );
          })}
        </svg>
      )}
      <KLine t={t} l={7} y={360} size={100} out={L[8] - 0.05} />
      <KLine t={t} l={8} y={330} size={84} out={L[9] - 0.05} acc={[5, 7, 8]} />

      {/* 6 · small actions stack up into income */}
      {stackO > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: stackO}}>
          {range(14).map((i) => {
            const k = i < nBlocks ? 1 : 0;
            const col = i % 2, row = Math.floor(i / 2);
            return <div key={i} style={{position: 'absolute', left: 430 + col * 115, top: 1500 - row * 82, width: 105, height: 72, borderRadius: 14, background: incomeK > 0.5 ? BLUE : C.line, opacity: k,
              boxShadow: incomeK > 0.5 ? '0 0 24px rgba(57,125,255,.6)' : undefined}} />;
          })}
          <div style={{position: 'absolute', left: 540 - 90, top: 820 - (1 - incomeK) * 40, width: 180, height: 180, borderRadius: 90, background: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: incomeK, boxShadow: '0 0 60px rgba(57,125,255,.8)'}}>
            <Ico k="coin" s={130} col="#fff" />
          </div>
        </div>
      )}
      <KLine t={t} l={9} y={330} size={88} out={L[10] - 0.1} acc={[1, 2, 3, 8]} />

      {/* 7 · the product on blue, with what's inside floating round it */}
      {coverIn > 0.01 && <Cover x={540} y={cy} w={cw} o={coverIn * (1 - fadeEnd)} tilt={lerp(-14, 0, coverIn) + Math.sin(t * 0.7) * 2} />}
      <KLine t={t} l={10} y={330} size={84} out={L[11] - 0.1} acc={[1, 2, 3, 4]}  accCol="#0B1A3D" />
      {PILLS.map(([tx, wi, x, y], i) => {
        const k = p(t, wt(11, wi), wt(11, wi) + 0.6, expo) * (1 - pillsOut);
        if (k <= 0.01) return null;
        const fy = Math.sin(t * 1.2 + i * 2) * 10;
        return <div key={i} style={{position: 'absolute', left: x, top: y + fy, padding: '26px 44px', borderRadius: 60, background: 'rgba(255,255,255,.95)', color: '#0B1A3D', fontSize: 52, fontWeight: 700, letterSpacing: '-0.02em',
          boxShadow: '0 20px 50px rgba(5,10,30,.35)', opacity: k, transform: `translateY(${(1 - k) * 40}px) scale(${lerp(0.8, 1, k)})`}}>{tx}</div>;
      })}

      {/* 8 · CTA */}
      {btn > 0.01 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontSize: 66, fontWeight: 700, letterSpacing: '-0.03em', color: '#fff', opacity: btn * (1 - fadeEnd)}}>The Invisible Skill<br />You&rsquo;re Missing</div>
          <div style={{position: 'absolute', left: 180, right: 180, top: 1320, height: 160, borderRadius: 80, background: BLUE, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 700,
            opacity: btn * (1 - fadeEnd), transform: `translateY(${(1 - btn) * 40}px)`, boxShadow: '0 20px 60px rgba(57,125,255,.45)'}}>See Details &rarr;</div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1530, textAlign: 'center', fontSize: 50, fontWeight: 500, color: C.line, opacity: btn * (1 - fadeEnd)}}>Click See Details.</div>
        </>
      )}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
export default Ad10;
