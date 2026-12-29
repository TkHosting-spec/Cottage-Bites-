/**
 * AD 10 (v6, client: "complete creative improvement… establish the problem, create curiosity, show why the skill matters
 * before the product… clearly explain what the invisible skill is… make the value of the guide obvious… no voiceover,
 * visuals must carry the message"). THE INVISIBLE SKILL YOU'RE MISSING, music only, ~50 s, 1080x1920 60 fps.
 * The skill, as the guide names it: CONSISTENT EXECUTION UNDER PRESSURE.
 * Story, one object per idea, each turning into the next:
 *  1 a pile of books / saved videos / courses drops onto the floor → "Still stuck?"
 *  2 a coin, a battery, a book appear and are struck out → not money, not motivation, not knowledge
 *  3 a field of 100 dots → 90% know what to do → 10% do it → 1% do it when it's hard (one dot stays lit)
 *  4 that dot becomes a steady line through rough waves → the skill's name
 *  5 two staircases: grey climbs and falls back to zero, blue takes small steps and never stops
 *  6 a field of lines runs into a rough band; the grey ones drop out, one blue line carries on → your edge
 *  7 the real cover → what's inside (the guide's four steps + the 7-day test) → See Details.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, expo, inOut, lerp, p, range, useReelFonts} from '../reel/kit';

export const AD10_SECONDS = 50.5;
const BLUE = C.b3;
const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const IW = 2875, IH = 1620; // the real cover (guide page 1)
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* the beats, in seconds (mirrored in tools/soundtrack_ad10.py) */
export const T = {
  pile: 0.3, stuck: 3.6, s1out: 5.0,
  money: 5.5, motiv: 7.0, know: 8.5, s2out: 10.2,
  nobody: 10.6, p90: 13.0, p10: 15.6, p1: 18.0,
  skill: 20.6, name: 21.6, s4out: 25.0,
  restart: 25.5, compound: 28.2, s5out: 31.0,
  quit: 31.4, edge: 33.4, s6out: 35.2,
  cover: 35.6, inside: 38.6, items: [39.3, 40.6, 41.9, 43.2, 44.5], cta: 46.2,
};

/* a headline: big, centred, words rise in one after another; *word* is blue */
const Head: React.FC<{t: number; at: number; out: number; text: string; y?: number; size?: number}> = ({t, at, out, text, y = 300, size = 96}) => {
  const o = 1 - p(t, out - 0.4, out, inOut);
  if (t < at - 0.05 || o <= 0) return null;
  const ws = text.split(' ');
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.035em', color: '#fff',
      opacity: o, filter: o < 1 ? `blur(${(1 - o) * 10}px)` : undefined}}>
      {ws.map((w, i) => {
        const k = p(t, at + i * 0.09, at + i * 0.09 + 0.45, expo);
        const acc = w.startsWith('*');
        return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, transform: `translateY(${(1 - k) * 28}px)`, color: acc ? BLUE : '#fff', filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined}}>{w.replace(/\*/g, '') + (i < ws.length - 1 ? ' ' : '')}</span>;
      })}
    </div>
  );
};

/* small object drawings */
const Book: React.FC<{w: number; col?: string}> = ({w, col = C.line}) => (
  <svg width={w} height={w * 0.3} viewBox="0 0 100 30"><rect x={1} y={1} width={98} height={28} rx={3} fill={C.deep} stroke={col} strokeWidth={2} /><rect x={8} y={1} width={4} height={28} fill={col} opacity={0.5} /><line x1={20} y1={15} x2={70} y2={15} stroke={col} strokeWidth={2} opacity={0.5} /></svg>
);
const Video: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><rect x={1} y={1} width={98} height={58} rx={8} fill={C.deep} stroke={C.line} strokeWidth={2} /><path d="M42 18 L64 30 L42 42 Z" fill={C.line} /></svg>
);
const Mark: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><rect x={1} y={1} width={98} height={58} rx={8} fill={C.deep} stroke={C.line} strokeWidth={2} /><path d="M40 12 h20 v34 l-10 -8 l-10 8 Z" fill={C.line} /></svg>
);
const Coin: React.FC<{s: number; col: string}> = ({s, col}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><circle cx={50} cy={50} r={44} fill="none" stroke={col} strokeWidth={5} /><circle cx={50} cy={50} r={34} fill="none" stroke={col} strokeWidth={2} opacity={0.5} /><text x={50} y={66} textAnchor="middle" fontFamily="InterTightR, Inter" fontWeight={700} fontSize={46} fill={col}>$</text></svg>
);
const Battery: React.FC<{s: number; col: string; lvl: number}> = ({s, col, lvl}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><rect x={10} y={30} width={74} height={40} rx={7} fill="none" stroke={col} strokeWidth={5} /><rect x={86} y={42} width={7} height={16} rx={2} fill={col} />{range(4).map((i) => <rect key={i} x={18 + i * 16} y={38} width={12} height={24} rx={2} fill={col} opacity={i < lvl ? 1 : 0.15} />)}</svg>
);
const BookOpen: React.FC<{s: number; col: string}> = ({s, col}) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M50 30 C 38 22, 20 22, 10 26 V 76 C 20 72, 38 72, 50 80 C 62 72, 80 72, 90 76 V 26 C 80 22, 62 22, 50 30 Z M50 30 V 80" fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" /></svg>
);

/* the dot field: 10 x 10 */
const DOT = range(100).map((i) => ({x: 225 + (i % 10) * 70, y: 760 + Math.floor(i / 10) * 70}));
const ONE = 54;                                                      // the dot that stays lit
const TEN = [3, 17, 22, 38, 41, ONE, 66, 79, 85, 92];                // the ten that act
const NINETY = range(100).filter((i) => ![7, 31, 48, 60, 73, 88, 95, 12, 26, 57].includes(i));

const Cover: React.FC<{x: number; y: number; w: number; o: number; tilt?: number}> = ({x, y, w, o, tilt = 0}) => {
  const h = w * IH / IW;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, perspective: 1600}}>
      <div style={{position: 'absolute', left: '6%', right: '6%', bottom: -h * 0.18, height: h * 0.22, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(57,125,255,.4), transparent)', filter: 'blur(12px)'}} />
      <Img src={staticFile('ad10/cover.jpg')} style={{width: w, height: h, borderRadius: 14, display: 'block', transform: `rotateY(${tilt}deg) rotateX(${tilt * 0.2}deg)`, boxShadow: '0 40px 90px rgba(0,0,0,.7), 0 0 0 1px rgba(201,209,222,.18)'}} />
    </div>
  );
};

export const Ad10: React.FC<{audio?: string}> = ({audio}) => {
  useReelFonts();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const vis = (a: number, b: number, fi = 0.6, fo = 0.5) => p(t, a, a + fi, expo) * (1 - p(t, b - fo, b, inOut));

  /* 1 · the pile */
  const pileO = vis(T.pile - 0.2, T.s1out, 0.2);
  const pileDim = lerp(1, 0.32, p(t, T.stuck, T.stuck + 0.6, inOut));
  /* 2 · not money / motivation / knowledge */
  const OBJ: [number, number][] = [[T.money, 250], [T.motiv, 540], [T.know, 830]];
  const s2 = 1 - p(t, T.s2out - 0.5, T.s2out, inOut);
  /* 3 · dots */
  const dotsO = vis(T.nobody, T.skill + 0.4, 0.8, 0.4);
  const k90 = p(t, T.p90, T.p90 + 0.8, inOut), k10 = p(t, T.p10, T.p10 + 0.8, inOut), k1 = p(t, T.p1, T.p1 + 0.8, inOut);
  /* 4 · the steady line */
  const lineK = p(t, T.skill - 0.2, T.skill + 1.2, inOut);
  const s4 = vis(T.skill - 0.2, T.s4out, 0.3);
  const rough = p(t, T.skill + 0.4, T.s4out, (x) => x);
  /* 5 · staircases */
  const s5 = vis(T.restart - 0.1, T.s5out);
  /* 6 · lines dropping out */
  const s6 = vis(T.quit - 0.1, T.s6out);
  /* 7 · product */
  const coverIn = p(t, T.cover, T.cover + 1.0, expo);
  const toTop = p(t, T.inside - 0.6, T.inside + 0.2, inOut), toCta = p(t, T.cta - 0.6, T.cta + 0.2, inOut);
  const cw = lerp(lerp(940, 640, toTop), 900, toCta), cy = lerp(lerp(1020, 560, toTop), 860, toCta);
  const listO = vis(T.inside - 0.1, T.cta, 0.5, 0.5);
  const btn = p(t, T.cta + 0.2, T.cta + 0.9, expo);
  const fadeEnd = p(t, AD10_SECONDS - 0.7, AD10_SECONDS, inOut);

  /* staircase paths (x from 160 to 920) */
  const stairs = (from: number, dur: number, steps: number, stepH: number, reset: number, y0: number) => {
    const k = Math.max(0, Math.min(1, (t - from) / dur));
    const n = Math.floor(k * steps);
    let d = `M 160 ${y0}`, y = y0, x = 160;
    const dx = 760 / steps;
    for (let i = 0; i < n; i++) {
      const lvl = reset ? (i % reset) + 1 : i + 1;
      const ny = y0 - lvl * stepH;
      d += ` H ${x + dx * 0.5} V ${ny}`;
      if (reset && (i % reset) === reset - 1) { d += ` H ${x + dx * 0.85} V ${y0}`; y = y0; } else y = ny;
      x += dx;
    }
    return {d, x, y};
  };

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden', fontFamily: SANS, opacity: 1 - fadeEnd * 0.0}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 50% at 50% 55%, #121827 0%, rgba(9,11,16,0) 72%)'}} />

      {/* 1 · you've read it all */}
      {pileO > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: pileO * pileDim}}>
          {range(11).map((i) => {
            const at = T.pile + i * 0.26, k = p(t, at, at + 0.55, (x) => 1 - Math.pow(1 - x, 3));
            const bounce = Math.sin(Math.PI * p(t, at + 0.5, at + 0.75)) * 10;
            const type = i % 3, w = type === 0 ? 420 : 300;
            const fx = 540 + (h1(i) - 0.5) * 120, fy = 1500 - i * 74;
            const y = lerp(fy - 380, fy, k) - bounce, rot = (h1(i + 9) - 0.5) * 10 * k + (1 - k) * 30;
            return (
              <div key={i} style={{position: 'absolute', left: fx - w / 2, top: y - 40, transform: `rotate(${rot}deg)`, opacity: p(t, at, at + 0.25)}}>
                {type === 0 ? <Book w={w} /> : type === 1 ? <Video w={w * 0.42} /> : <Mark w={w * 0.42} />}
              </div>
            );
          })}
          <div style={{position: 'absolute', left: 140, right: 140, top: 1600, height: 3, background: C.dim}} />
        </div>
      )}
      <Head t={t} at={T.pile + 0.1} out={T.stuck - 0.1} text="You've read it all." />
      <Head t={t} at={T.stuck} out={T.s1out} text="*Still* stuck?" size={150} y={700} />

      {/* 2 · it's not what you think */}
      {t > T.money - 0.1 && s2 > 0 && OBJ.map(([at, x], i) => {
        const k = p(t, at, at + 0.6, expo), strike = p(t, at + 0.9, at + 1.3, inOut);
        const col = strike > 0.5 ? C.grey : '#fff';
        return (
          <div key={i} style={{position: 'absolute', left: x - 110, top: 960, width: 220, height: 220, opacity: k * s2 * lerp(1, 0.55, strike), transform: `translateY(${(1 - k) * 40}px)`}}>
            {i === 0 ? <Coin s={220} col={col} /> : i === 1 ? <Battery s={220} col={col} lvl={Math.round(4 - 3 * p(t, at + 0.3, at + 0.9))} /> : <BookOpen s={220} col={col} />}
            <svg width={240} height={240} viewBox="0 0 240 240" style={{position: 'absolute', left: -10, top: -10}}><line x1={20} y1={220} x2={20 + 200 * strike} y2={220 - 200 * strike} stroke={C.line} strokeWidth={8} strokeLinecap="round" /></svg>
          </div>
        );
      })}
      <Head t={t} at={T.money} out={T.motiv - 0.05} text="It's not money." y={480} size={110} />
      <Head t={t} at={T.motiv} out={T.know - 0.05} text="Not motivation." y={480} size={110} />
      <Head t={t} at={T.know} out={T.s2out} text="Not knowledge." y={480} size={110} />

      {/* 3 · the dot field */}
      {dotsO > 0.01 && DOT.map((d, i) => {
        const appear = p(t, T.nobody + (i % 10) * 0.04 + Math.floor(i / 10) * 0.04, T.nobody + 0.5 + (i % 10) * 0.04 + Math.floor(i / 10) * 0.04);
        const know = NINETY.includes(i), acts = TEN.includes(i), one = i === ONE;
        let col = C.dim, r = 13, glow = 0;
        if (know) col = k90 > 0.5 ? C.line : C.dim;
        if (k10 > 0.5) col = acts ? BLUE : '#1d2433';
        if (k1 > 0.5) { col = one ? '#fff' : acts ? '#203258' : '#161c28'; if (one) { r = lerp(13, 22, k1); glow = k1; } }
        const leave = one ? lineK : 0;
        const x = lerp(d.x, 540, leave), y = lerp(d.y, 1100, leave);
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: col, opacity: appear * (one ? 1 : dotsO),
          boxShadow: glow ? `0 0 ${40 * glow}px rgba(141,181,255,${0.9 * glow}), 0 0 ${90 * glow}px rgba(57,125,255,${0.6 * glow})` : undefined, transition: 'none'}} />;
      })}
      <Head t={t} at={T.nobody} out={T.p90 - 0.05} text="It's a skill nobody sees." y={420} />
      <Head t={t} at={T.p90} out={T.p10 - 0.05} text="90% know what to do." y={420} />
      <Head t={t} at={T.p10} out={T.p1 - 0.05} text="10% *actually* do it." y={420} />
      <Head t={t} at={T.p1} out={T.skill - 0.1} text="1% do it *when it's hard.*" y={420} />

      {/* 4 · the steady line through rough water */}
      {s4 > 0.01 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: s4}}>
          {range(5).map((j) => {
            const amp = (30 + j * 26) * rough, ph = t * (1.6 + j * 0.3) + j;
            let d = '';
            for (let x = 60; x <= 1020; x += 12) { const yy = 1100 + (j % 2 ? 1 : -1) * (40 + j * 22) * rough + Math.sin(x * 0.018 + ph) * amp * 0.5 + Math.sin(x * 0.043 - ph * 1.3) * amp * 0.25; d += (x === 60 ? 'M' : 'L') + x + ' ' + yy.toFixed(1) + ' '; }
            return <path key={j} d={d} fill="none" stroke={C.grey} strokeWidth={3} opacity={0.35 + 0.1 * (4 - j) / 4} />;
          })}
          <line x1={540 - 480 * lineK} y1={1100} x2={540 + 480 * lineK} y2={1100} stroke={BLUE} strokeWidth={8} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 14px rgba(57,125,255,.9))'}} />
        </svg>
      )}
      <Head t={t} at={T.skill} out={T.name - 0.05} text="The invisible skill:" y={420} />
      <Head t={t} at={T.name} out={T.s4out} text="Consistent execution *under* *pressure.*" y={360} size={104} />

      {/* 5 · restart vs compound */}
      {s5 > 0.01 && (() => {
        const g = stairs(T.restart + 0.3, 5.2, 12, 52, 4, 1050);
        const b = stairs(T.compound, 2.6, 12, 40, 0, 1560);
        return (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: s5}}>
            <line x1={140} y1={1050} x2={940} y2={1050} stroke={C.dim} strokeWidth={3} />
            <line x1={140} y1={1560} x2={940} y2={1560} stroke={C.dim} strokeWidth={3} />
            <path d={g.d} fill="none" stroke={C.line} strokeWidth={7} strokeLinejoin="round" opacity={0.75} />
            <circle cx={g.x} cy={g.y} r={12} fill={C.line} />
            <text x={160} y={1120} fontFamily="InterTightR, Inter" fontSize={52} fontWeight={600} fill={C.grey}>Start. Stop. Restart.</text>
            {t > T.compound - 0.1 && <>
              <path d={b.d} fill="none" stroke={BLUE} strokeWidth={8} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 10px rgba(57,125,255,.8))'}} />
              <circle cx={b.x} cy={b.y} r={13} fill="#fff" />
              <text x={160} y={1630} fontFamily="InterTightR, Inter" fontSize={52} fontWeight={600} fill={C.glow} opacity={p(t, T.compound, T.compound + 0.6)}>Small steps. Every day.</text>
            </>}
          </svg>
        );
      })()}
      <Head t={t} at={T.restart} out={T.compound - 0.05} text="Restarting keeps you at zero." y={380} />
      <Head t={t} at={T.compound} out={T.s5out} text="Consistency *compounds.*" y={380} />

      {/* 6 · most people drop out where it gets hard */}
      {s6 > 0.01 && (() => {
        const run = p(t, T.quit + 0.2, T.s6out - 0.4, (x) => x);
        return (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: s6}}>
            <defs><linearGradient id="band" x1="0" x2="1"><stop offset="0" stopColor="#1a2233" stopOpacity="0" /><stop offset="0.5" stopColor="#1a2233" /><stop offset="1" stopColor="#1a2233" stopOpacity="0" /></linearGradient></defs>
            <rect x={420} y={760} width={260} height={760} fill="url(#band)" />
            <text x={550} y={740} textAnchor="middle" fontFamily="InterTightR, Inter" fontSize={52} fontWeight={600} fill={C.line}>it gets hard</text>
            {range(9).map((i) => {
              const y = 820 + i * 80, hero = i === 4;
              const stopX = 470 + h1(i * 3) * 160;
              const x = 120 + 860 * run;
              const xe = hero ? x : Math.min(x, stopX);
              const drop = hero ? 0 : p(x, stopX, stopX + 120, inOut);
              return <g key={i} opacity={hero ? 1 : 1 - drop * 0.85}>
                <line x1={120} y1={y} x2={xe} y2={y + drop * 60} stroke={hero ? BLUE : C.grey} strokeWidth={hero ? 8 : 5} strokeLinecap="round" style={hero ? {filter: 'drop-shadow(0 0 12px rgba(57,125,255,.9))'} : undefined} />
                <circle cx={xe} cy={y + drop * 60} r={hero ? 12 : 8} fill={hero ? '#fff' : C.grey} />
              </g>;
            })}
          </svg>
        );
      })()}
      <Head t={t} at={T.quit} out={T.edge - 0.05} text="When it gets hard, most people quit." y={380} />
      <Head t={t} at={T.edge} out={T.s6out} text="That's *your* *edge.*" y={380} size={120} />

      {/* 7 · the product */}
      {coverIn > 0.01 && <Cover x={540} y={cy} w={cw} o={coverIn * (1 - fadeEnd)} tilt={lerp(-12, 0, coverIn) + Math.sin(t * 0.6) * 1.2} />}
      <Head t={t} at={T.cover + 0.3} out={T.inside - 0.3} text="This guide *teaches* *it.*" y={1420} size={88} />
      {listO > 0.01 && (
        <div style={{position: 'absolute', left: 110, right: 90, top: 860, opacity: listO}}>
          <div style={{fontSize: 44, fontWeight: 600, letterSpacing: '0.14em', color: C.glow, marginBottom: 26, opacity: p(t, T.inside, T.inside + 0.5)}}>INSIDE</div>
          {['One small action a day', 'Track it every day', 'Remove the decision', 'Adjust every week', 'The 7-day skill test'].map((tx, i) => {
            const k = p(t, T.items[i], T.items[i] + 0.6, expo);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 34, height: 150, opacity: k, transform: `translateX(${(1 - k) * -40}px)`}}>
                <div style={{flex: 'none', width: 84, height: 84, borderRadius: 42, background: i === 4 ? 'transparent' : BLUE, border: i === 4 ? `4px solid ${BLUE}` : 'none', color: '#fff', fontSize: 42, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'}}>{i < 4 ? i + 1 : '+'}</div>
                <div style={{fontSize: 64, fontWeight: 600, letterSpacing: '-0.03em', color: '#fff'}}>{tx}</div>
              </div>
            );
          })}
        </div>
      )}
      {btn > 0.01 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontSize: 64, fontWeight: 700, letterSpacing: '-0.03em', color: '#fff', opacity: btn * (1 - fadeEnd)}}>Build the skill that makes<br />everything else work.</div>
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
