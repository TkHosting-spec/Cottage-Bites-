import React from 'react';
import {random} from 'remotion';
import {C, clamp, Drift, Dust, E, Eyebrow, F, GOLD, Ground, lerp, ModProps, prog, Reveal, SH, SW, Words} from './kit';

const Frame: React.FC<{lt: number; dur: number; children: React.ReactNode; seed: string; ky?: number}> = ({lt, dur, children, seed, ky = 50}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <Ground lt={lt} ky={ky} amt={0.14} />
    <Drift lt={lt} dur={dur} from={1.035} to={1.0}>
      {children}
    </Drift>
    <Dust lt={lt} seed={seed} n={24} />
  </div>
);
const G = (t: string) => <span style={{backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'}}>{t}</span>;

// ================================================================ charts
const fv = (months: number, r = 0.05 / 12, P = 100) => (P * (Math.pow(1 + r, months) - 1)) / r;

export const Chart: React.FC<ModProps> = ({lt, dur, p}) => {
  const kind = p.kind as string;
  const X0 = 220, X1 = 1500, Y0 = 860, Y1 = 220;
  const els: React.ReactNode[] = [];
  const html: React.ReactNode[] = [];
  const axis = (xl: string, yl: string) => {
    els.push(<line key="ax" x1={X0} y1={Y0} x2={X1} y2={Y0} stroke={C.steel} strokeWidth={1.2} opacity={prog(lt, 0.2, 0.8)} />);
    els.push(<line key="ay" x1={X0} y1={Y0} x2={X0} y2={Y1} stroke={C.steel} strokeWidth={1.2} opacity={prog(lt, 0.2, 0.8)} />);
    html.push(<div key="xl" style={{position: 'absolute', left: X1 - 300, top: Y0 + 26, width: 300, textAlign: 'right'}}><Eyebrow color={C.mute} style={{fontSize: 14}}>{xl}</Eyebrow></div>);
    html.push(<div key="yl" style={{position: 'absolute', left: X0 - 10, top: Y1 - 50}}><Eyebrow color={C.mute} style={{fontSize: 14}}>{yl}</Eyebrow></div>);
  };
  const line = (fn: (u: number) => number, draw: number, col: string, w = 2.4, key = 'l', dash?: string) => {
    let d = '';
    const n = 160;
    for (let i = 0; i <= n * draw; i++) {
      const u = i / n;
      d += `${i ? 'L' : 'M'}${(X0 + u * (X1 - X0)).toFixed(1)},${(Y0 - fn(u) * (Y0 - Y1)).toFixed(1)} `;
    }
    els.push(<path key={key} d={d} fill="none" stroke={col} strokeWidth={w} strokeDasharray={dash} />);
  };

  if (kind === 'compound' || kind === 'compound-decade') {
    const max = fv(360);
    const draw = kind === 'compound' ? prog(lt, 0.8, Math.min(dur - 3, 12), E.inOutSoft) : 1;
    axis('YEARS  0 — 30', 'BALANCE (£)');
    // contributions area vs growth area
    let dc = '';
    let dg = '';
    const n = 120;
    const lastI = Math.floor(n * draw);
    for (let i = 0; i <= lastI; i++) {
      const u = i / n;
      const x = X0 + u * (X1 - X0);
      dc += `${i ? 'L' : 'M'}${x},${Y0 - ((u * 36000) / max) * (Y0 - Y1)} `;
      dg += `${i ? 'L' : 'M'}${x},${Y0 - (fv(u * 360) / max) * (Y0 - Y1)} `;
    }
    const xe = X0 + (lastI / n) * (X1 - X0);
    els.push(<path key="ga" d={`${dg} L${xe},${Y0} L${X0},${Y0} Z`} fill={C.gold} opacity={0.12} />);
    els.push(<path key="ca" d={`${dc} L${xe},${Y0} L${X0},${Y0} Z`} fill={C.steel} opacity={0.35} />);
    els.push(<path key="gl" d={dg} fill="none" stroke={C.gold} strokeWidth={2.6} />);
    els.push(<path key="cl" d={dc} fill="none" stroke={C.ash} strokeWidth={1.6} strokeDasharray="5 6" />);
    if (kind === 'compound-decade') {
      const k = prog(lt, 0.6, 2, E.out);
      const xa = X0 + (20 / 30) * (X1 - X0);
      els.push(<rect key="dec" x={xa} y={Y1 - 20} width={(X1 - xa) * k} height={Y0 - Y1 + 20} fill={C.gold} opacity={0.07} />);
      els.push(<line key="decl" x1={xa} y1={Y1 - 20} x2={xa} y2={Y0} stroke={C.goldMid} strokeDasharray="3 6" opacity={k} />);
      html.push(<div key="dect" style={{position: 'absolute', left: xa + 24, top: Y1 - 10, opacity: k}}><Eyebrow color={C.gold}>YEARS 21–30: ~64% OF ALL GROWTH</Eyebrow></div>);
      html.push(<div key="slow" style={{position: 'absolute', left: X0 + 60, top: 420, opacity: prog(lt, 2.5, 3.5)}}><Reveal t={lt} at={2.5} size={58}>Slow, then {G('sudden.')}</Reveal></div>);
    }
    const yrs = Math.round(draw * 30);
    const bal = Math.round(fv(draw * 360) / 100) * 100;
    html.push(
      <div key="read" style={{position: 'absolute', left: 1560, top: 300, width: 300}}>
        <Eyebrow color={C.mute}>{`YEAR ${yrs}`}</Eyebrow>
        <div style={{fontFamily: F.serif, fontSize: 56, color: C.gold, marginTop: 10}}>£{bal.toLocaleString('en-GB')}</div>
        <div style={{marginTop: 24}}><Eyebrow color={C.ash} style={{fontSize: 14}}>{`PAID IN £${Math.round(draw * 36000).toLocaleString('en-GB')}`}</Eyebrow></div>
        <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 10}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 26, height: 3, background: C.gold}} /><Eyebrow color={C.gold} style={{fontSize: 13}}>BALANCE</Eyebrow></div>
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 26, height: 0, borderTop: `2px dashed ${C.ash}`}} /><Eyebrow color={C.ash} style={{fontSize: 13}}>CONTRIBUTIONS</Eyebrow></div>
        </div>
      </div>,
    );
    html.push(<div key="cav" style={{position: 'absolute', left: X0, top: Y0 + 70}}><Eyebrow color={C.mute} style={{fontSize: 13}}>ILLUSTRATION ONLY · £100/MONTH · ASSUMED 5% A YEAR · NO FEES OR INFLATION · NOT A FORECAST</Eyebrow></div>);
  }

  if (kind === 'fan') {
    axis('YEARS', 'VALUE');
    const draw = prog(lt, 0.5, dur * 0.7, E.inOutSoft);
    for (let k = 0; k < 14; k++) {
      let v = 0;
      const pts: number[] = [];
      for (let i = 0; i <= 160; i++) {
        const shock = (random(`fan${k}-${i}`) - 0.5) * 0.06;
        v += 0.0042 + shock * (1 + k * 0.05);
        pts.push(v);
      }
      line((u) => clamp(0.08 + pts[Math.floor(u * 160)] * 0.9, 0, 1.05), draw, k === 6 ? C.gold : C.steel, k === 6 ? 2.4 : 1.2, `f${k}`);
    }
    html.push(<div key="ft" style={{position: 'absolute', left: 1535, top: 320, width: 340}}><Reveal t={lt} at={1.2} size={40}>An illustration,</Reveal><Reveal t={lt} at={1.7} size={40}>{G('not a promise.')}</Reveal></div>);
    html.push(<div key="fn" style={{position: 'absolute', left: 1535, top: 520, width: 330, display: 'flex', flexDirection: 'column', gap: 14}}>{['RETURNS VARY', 'CAN BE NEGATIVE', 'FEES REDUCE THEM', 'INFLATION ERODES THEM'].map((t, i) => <div key={t} style={{opacity: prog(lt, 2.4 + i * 0.5, 3 + i * 0.5)}}><Eyebrow color={C.ash} style={{fontSize: 13, letterSpacing: '0.3em'}}>{t}</Eyebrow></div>)}</div>);
  }

  if (kind === 'discount') {
    axis('DELAY →', 'HOW MUCH IT FEELS WORTH');
    const draw = prog(lt, 0.6, 4, E.inOutSoft);
    line((u) => 0.9 / (1 + 6 * u), draw, C.gold, 2.6, 'hyp');
    line((u) => 0.9 * Math.pow(0.55, u), prog(lt, 3, 6, E.inOutSoft), C.steel, 1.6, 'exp', '5 6');
    html.push(<div key="pb" style={{position: 'absolute', left: 1120, top: 300, width: 600}}><Reveal t={lt} at={1} size={52}>{G('Present bias')}</Reveal><div style={{marginTop: 20}}><Words t={lt} at={1.6} text="Rewards available now loom far larger than the same rewards later, even when we know better." size={26} width={560} /></div></div>);
    html.push(<div key="pl" style={{position: 'absolute', left: X0 + 30, top: Y1 + 20, opacity: prog(lt, 1.5, 2.3)}}><Eyebrow color={C.gold} style={{fontSize: 14}}>NOW</Eyebrow></div>);
    html.push(<div key="pr" style={{position: 'absolute', left: X0, top: Y0 + 70}}><Eyebrow color={C.mute} style={{fontSize: 13}}>STYLISED · LAIBSON (1997) · O'DONOGHUE & RABIN (1999)</Eyebrow></div>);
  }

  if (kind === 'value') {
    const ox = 860, oy = 540;
    const draw = prog(lt, 0.6, 3.6, E.inOutSoft);
    els.push(<line key="vx" x1={260} y1={oy} x2={1460} y2={oy} stroke={C.steel} strokeWidth={1.2} />);
    els.push(<line key="vy" x1={ox} y1={180} x2={ox} y2={900} stroke={C.steel} strokeWidth={1.2} />);
    let dg = '';
    let dl = '';
    for (let i = 0; i <= 100 * draw; i++) {
      const u = i / 100;
      dg += `${i ? 'L' : 'M'}${ox + u * 560},${oy - Math.pow(u, 0.88) * 210} `;
      dl += `${i ? 'L' : 'M'}${ox - u * 560},${oy + 2.25 * Math.pow(u, 0.88) * 210 * 0.6} `;
    }
    els.push(<path key="g" d={dg} fill="none" stroke={C.ash} strokeWidth={2.4} />);
    els.push(<path key="l" d={dl} fill="none" stroke={C.gold} strokeWidth={2.8} />);
    html.push(<div key="gl" style={{position: 'absolute', left: 1250, top: 300, opacity: prog(lt, 2, 3)}}><Eyebrow color={C.ash}>GAINS</Eyebrow></div>);
    html.push(<div key="ll" style={{position: 'absolute', left: 320, top: 780, opacity: prog(lt, 2.4, 3.4)}}><Eyebrow color={C.gold}>LOSSES ≈ 2× AS HEAVY</Eyebrow></div>);
    html.push(<div key="vt" style={{position: 'absolute', left: 1130, top: 640, width: 640}}><Reveal t={lt} at={3.2} size={44}>Losing £50 hurts more</Reveal><Reveal t={lt} at={3.6} size={44}>than finding £50 {G('pleases.')}</Reveal></div>);
    html.push(<div key="vs" style={{position: 'absolute', left: 120, top: 120, opacity: prog(lt, 0.5, 1.3)}}><Eyebrow color={C.goldMid}>PROSPECT THEORY · KAHNEMAN & TVERSKY (1979, 1992)</Eyebrow></div>);
  }

  if (kind === 'habit') {
    axis('DAYS', 'AUTOMATICITY');
    const draw = prog(lt, 0.6, 5, E.inOutSoft);
    line((u) => 0.85 * (1 - Math.exp(-u * 5.2)), draw, C.gold, 2.6, 'h');
    const xd = (d: number) => X0 + (d / 260) * (X1 - X0);
    const k = prog(lt, 3.5, 4.5);
    els.push(<line key="d66" x1={xd(66)} y1={Y0} x2={xd(66)} y2={Y1} stroke={C.goldMid} strokeDasharray="4 6" opacity={k} />);
    els.push(<rect key="rng" x={xd(18)} y={Y0 + 8} width={(xd(254) - xd(18)) * prog(lt, 4.5, 6, E.inOut)} height={8} fill={C.steel} opacity={0.8} />);
    els.push(<line key="d21" x1={xd(21)} y1={Y0} x2={xd(21)} y2={Y1 + 200} stroke="#E3A35B" strokeWidth={1.4} opacity={prog(lt, 6, 7)} />);
    html.push(<div key="t66" style={{position: 'absolute', left: xd(66) + 16, top: Y1 + 10, opacity: k}}><Eyebrow color={C.gold}>MEDIAN · 66 DAYS</Eyebrow></div>);
    html.push(<div key="trg" style={{position: 'absolute', left: xd(18), top: Y0 + 30, opacity: prog(lt, 5, 6)}}><Eyebrow color={C.ash} style={{fontSize: 14}}>RANGE · 18 TO 254 DAYS</Eyebrow></div>);
    html.push(<div key="t21" style={{position: 'absolute', left: xd(21) + 14, top: Y1 + 190, opacity: prog(lt, 6.2, 7.2)}}><Eyebrow color="#E3A35B" style={{fontSize: 14}}>MYTH · "21 DAYS"</Eyebrow></div>);
    html.push(<div key="src" style={{position: 'absolute', left: 120, top: 120, opacity: prog(lt, 0.5, 1.3)}}><Eyebrow color={C.goldMid}>LALLY ET AL. · UNIVERSITY COLLEGE LONDON (2010)</Eyebrow></div>);
  }

  return (
    <Frame lt={lt} dur={dur} seed={`ch${kind}`}>
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>{els}</svg>
      {html}
    </Frame>
  );
};

// ================================================================ bars
export const Bars: React.FC<ModProps> = ({lt, dur, p}) => {
  const v = p.variant as string;
  const html: React.ReactNode[] = [];
  const bar = (key: string, x: number, label: string, frac: number, display: string, col: string, at: number) => {
    const k = prog(lt, at, at + 1.6, E.out);
    html.push(
      <div key={key} style={{position: 'absolute', left: x, top: 260, width: 220, height: 560}}>
        <div style={{position: 'absolute', bottom: 0, width: 220, height: 560 * frac * k, background: col === C.gold ? GOLD : col, opacity: col === C.gold ? 0.9 : 0.75}} />
        <div style={{position: 'absolute', bottom: 560 * frac * k + 16, width: 220, textAlign: 'center', fontFamily: F.serif, fontSize: 52, color: col === C.gold ? C.gold : C.bone, opacity: k}}>{display}</div>
        <div style={{position: 'absolute', top: 580, width: 220, textAlign: 'center'}}><Eyebrow color={C.ash} style={{fontSize: 14, whiteSpace: 'normal', lineHeight: 1.6}}>{label}</Eyebrow></div>
      </div>,
    );
  };
  if (v === 'default') {
    bar('a', 520, 'OPT-IN ENROLMENT', 0.37, '37%', C.steel, 0.8);
    bar('b', 860, 'AUTOMATIC ENROLMENT', 0.86, '86%', C.gold, 2.6);
    html.push(<div key="t" style={{position: 'absolute', left: 1180, top: 360, width: 660}}><Reveal t={lt} at={4} size={44}>The people had not changed.</Reveal><Reveal t={lt} at={5} size={44}>The {G('default')} had.</Reveal></div>);
    html.push(<div key="s" style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>401(K) PARTICIPATION, NEW EMPLOYEES · MADRIAN & SHEA (2001)</Eyebrow></div>);
  }
  if (v === 'barber') {
    bar('a', 520, 'MARKET RETURN', 0.179 / 0.2, '17.9%', C.steel, 0.8);
    bar('b', 860, 'MOST ACTIVE TRADERS (NET)', 0.114 / 0.2, '11.4%', C.gold, 2.4);
    html.push(<div key="t" style={{position: 'absolute', left: 1200, top: 380, width: 620}}><Reveal t={lt} at={3.6} size={48}>Decisive is not</Reveal><Reveal t={lt} at={4.1} size={48}>the same as {G('wise.')}</Reveal></div>);
    html.push(<div key="s" style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>ANNUAL RETURNS, US HOUSEHOLDS 1991–96 · BARBER & ODEAN (2000)</Eyebrow></div>);
  }
  if (v === 'bandwidth') {
    // a mind's capacity filling with immediate demands
    const demands = ['RENT', 'BILLS', 'DEBT', 'UNCERTAINTY', 'URGENT COSTS'];
    html.push(<div key="cap" style={{position: 'absolute', left: 680, top: 220, width: 560, height: 640, border: `1.5px solid ${C.steel}`}} />);
    demands.forEach((d, i) => {
      const k = prog(lt, 0.8 + i * 1.1, 1.8 + i * 1.1, E.out);
      html.push(
        <div key={d} style={{position: 'absolute', left: 682, top: 858 - (i + 1) * 110 * k, width: 556, height: 104, background: i % 2 ? '#2A2A2D' : '#323236', opacity: k, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Eyebrow color={C.ash}>{d}</Eyebrow>
        </div>,
      );
    });
    html.push(<div key="left" style={{position: 'absolute', left: 682, top: 228, width: 556, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(lt, 6, 7)}}><Eyebrow color={C.gold}>ROOM LEFT TO PLAN AHEAD</Eyebrow></div>);
    html.push(<div key="t" style={{position: 'absolute', left: 1330, top: 380, width: 520}}><Reveal t={lt} at={dur * 0.55} size={46}>Discipline is shaped</Reveal><Reveal t={lt} at={dur * 0.55 + 0.4} size={46}>by {G('circumstances.')}</Reveal></div>);
    html.push(<div key="s" style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>SCARCITY & BANDWIDTH · MANI ET AL. (2013) · FINDINGS DEBATED</Eyebrow></div>);
  }
  return <Frame lt={lt} dur={dur} seed={`bar${v}`}>{html}</Frame>;
};

// ================================================================ now vs later
export const Balance: React.FC<ModProps> = ({lt, dur, p}) => {
  const reliable = p.mode === 'reliable';
  const tilt = reliable ? lerp(-8, 10, prog(lt, dur * 0.45, dur * 0.75, E.inOut)) : lerp(0, -8, prog(lt, 1.5, 4, E.inOut));
  const cx = 820, cy = 460;
  const a = (tilt * Math.PI) / 180;
  const L = 360;
  const left = {x: cx - L * Math.cos(a), y: cy - L * Math.sin(a)};
  const right = {x: cx + L * Math.cos(a), y: cy + L * Math.sin(a)};
  const pan = (q: {x: number; y: number}, n: number, label: string, gold: boolean) => (
    <g>
      <line x1={q.x} y1={q.y} x2={q.x - 70} y2={q.y + 150} stroke={C.steel} strokeWidth={1} />
      <line x1={q.x} y1={q.y} x2={q.x + 70} y2={q.y + 150} stroke={C.steel} strokeWidth={1} />
      <path d={`M${q.x - 100},${q.y + 150} Q${q.x},${q.y + 200} ${q.x + 100},${q.y + 150} Z`} fill="#26262A" stroke={gold ? C.goldMid : C.steel} />
      {new Array(n).fill(0).map((_, i) => (
        <circle key={i} cx={q.x - (n - 1) * 22 + i * 44} cy={q.y + 135} r={18} fill={gold ? C.gold : C.ash} opacity={0.9} />
      ))}
      <text x={q.x} y={q.y + 250} textAnchor="middle" fontFamily="Raleway" fontWeight={600} fontSize={15} letterSpacing={4} fill={gold ? C.gold : C.ash}>{label}</text>
    </g>
  );
  return (
    <Frame lt={lt} dur={dur} seed={`bal${p.mode}`}>
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <line x1={cx} y1={cy} x2={cx} y2={900} stroke={C.steel} strokeWidth={2} />
        <path d={`M${cx - 80},900 L${cx + 80},900`} stroke={C.steel} strokeWidth={3} />
        <line x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke={C.ash} strokeWidth={3} />
        <circle cx={cx} cy={cy} r={8} fill={C.gold} />
        {pan(left, 1, 'ONE NOW', false)}
        {pan(right, 2, 'TWO LATER', true)}
      </svg>
      <div style={{position: 'absolute', left: 1300, top: 330, width: 560}}>
        {reliable ? (
          <>
            <div style={{display: 'flex', gap: 12, marginBottom: 26}}>
              <div style={{border: '1px solid #E3A35B', padding: '8px 14px 8px 18px'}}><Eyebrow color="#E3A35B" style={{fontSize: 14}}>MYTH CHECK</Eyebrow></div>
            </div>
            <Reveal t={lt} at={0.6} size={46}>Waiting depends on</Reveal>
            <Reveal t={lt} at={1.0} size={46}>whether the future</Reveal>
            <Reveal t={lt} at={1.4} size={46}>can be {G('trusted.')}</Reveal>
            <div style={{marginTop: 30}}><Words t={lt} at={2.4} text="Watts, Duncan & Quan (2018): weaker links after accounting for background. Kidd, Palmeri & Aslin (2013): children waited far longer when the adult was reliable." size={22} width={540} color={C.mute} /></div>
          </>
        ) : (
          <>
            <Eyebrow color={C.goldMid}>DELAY OF GRATIFICATION · MISCHEL ET AL.</Eyebrow>
            <div style={{marginTop: 26}}><Reveal t={lt} at={0.8} size={50}>One treat now,</Reveal><Reveal t={lt} at={1.2} size={50}>or {G('two')} if you wait.</Reveal></div>
          </>
        )}
      </div>
    </Frame>
  );
};

// ================================================================ money flow: designing the environment
export const Flow: React.FC<ModProps> = ({lt, dur}) => {
  const html: React.ReactNode[] = [];
  const pipes = [
    {y: 340, label: 'SAVINGS · STANDING ORDER ON PAYDAY', col: C.gold, at: 1.2},
    {y: 540, label: 'BILLS', col: C.ash, at: 2.2},
    {y: 740, label: 'SPENDING · 48-HOUR RULE FOR LARGE PURCHASES', col: C.steel, at: 3.2},
  ];
  const parts: React.ReactNode[] = [];
  pipes.forEach((pp, i) => {
    const k = prog(lt, pp.at, pp.at + 1.2, E.inOut);
    parts.push(<path key={`p${i}`} d={`M520,540 C760,540 760,${pp.y} 1000,${pp.y} L1500,${pp.y}`} fill="none" stroke={pp.col} strokeWidth={i === 0 ? 4 : 2} strokeDasharray={1300} strokeDashoffset={1300 * (1 - k)} opacity={0.9} />);
    for (let j = 0; j < 6; j++) {
      const u = ((lt * 0.22 + j / 6 + i * 0.13) % 1);
      if (k < 1) continue;
      const x = u < 0.35 ? lerp(520, 1000, u / 0.35) : lerp(1000, 1500, (u - 0.35) / 0.65);
      const y = u < 0.35 ? lerp(540, pp.y, E.inOut(u / 0.35)) : pp.y;
      parts.push(<circle key={`d${i}${j}`} cx={x} cy={y} r={i === 0 ? 6 : 4} fill={pp.col} />);
    }
    html.push(<div key={`l${i}`} style={{position: 'absolute', left: 1530, top: pp.y - 12, opacity: k}}><Eyebrow color={pp.col === C.steel ? C.ash : pp.col} style={{fontSize: 15, whiteSpace: 'normal', width: 340, lineHeight: 1.6}}>{pp.label}</Eyebrow></div>);
  });
  return (
    <Frame lt={lt} dur={dur} seed="flow">
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <circle cx={460} cy={540} r={60} fill="none" stroke={C.bone} strokeWidth={1.5} opacity={prog(lt, 0.3, 1)} />
        {parts}
      </svg>
      <div style={{position: 'absolute', left: 400, top: 625, width: 120, textAlign: 'center', opacity: prog(lt, 0.4, 1.2)}}><Eyebrow color={C.bone}>INCOME</Eyebrow></div>
      <div style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>DESIGN THE ENVIRONMENT · NOT JUST WILLPOWER</Eyebrow></div>
      <div style={{position: 'absolute', left: 120, bottom: 110}}><Reveal t={lt} at={dur * 0.55} size={46}>Give temptation fewer chances to {G('win.')}</Reveal></div>
    </Frame>
  );
};

// ================================================================ typeset lists
export const List: React.FC<ModProps> = ({lt, dur, p}) => {
  const v = p.variant as string;
  const items: string[] = p.items ?? [];
  if (v === 'questions' || v === 'reframe') {
    return (
      <Frame lt={lt} dur={dur} seed={`ls${v}`}>
        <div style={{position: 'absolute', left: 260, top: 230, display: 'flex', flexDirection: 'column', gap: 46}}>
          <Eyebrow color={C.goldMid} o={prog(lt, 0.3, 1)}>{v === 'questions' ? 'WHEN EMOTION IS DOING THE REASONING' : 'DESTRUCTIVE QUESTION  →  USEFUL QUESTIONS'}</Eyebrow>
          {items.map((q, i) => {
            const at = 0.8 + i * (v === 'reframe' ? 1.6 : 2.2);
            const destructive = v === 'reframe' && i === 0;
            const strike = destructive ? prog(lt, 2.6, 3.4, E.inOut) : 0;
            return (
              <div key={q} style={{display: 'flex', alignItems: 'baseline', gap: 30, position: 'relative', opacity: destructive ? lerp(1, 0.4, strike) : 1}}>
                <div style={{fontFamily: F.sans, fontWeight: 300, fontSize: 24, color: C.mute, width: 40, opacity: prog(lt, at, at + 0.6)}}>{String(i + 1).padStart(2, '0')}</div>
                <div style={{position: 'relative'}}>
                  <Reveal t={lt} at={at} size={50} color={destructive ? C.ash : C.bone}>{q}</Reveal>
                  {destructive && <div style={{position: 'absolute', left: 0, right: 0, top: '52%', height: 2, background: '#E3A35B', transformOrigin: 'left', transform: `scaleX(${strike})`}} />}
                </div>
              </div>
            );
          })}
        </div>
      </Frame>
    );
  }
  if (v === 'gap') {
    const k = prog(lt, 0.5, 1.5);
    return (
      <Frame lt={lt} dur={dur} seed="gap">
        <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
          <rect x={160} y={300} width={360} height={480} fill="#1E1E20" stroke={C.steel} opacity={k} />
          <rect x={1400} y={300} width={360} height={480} fill="#1E1E20" stroke={C.goldMid} opacity={k} />
          <line x1={520} y1={540} x2={1400} y2={540} stroke={C.steel} strokeDasharray="6 10" opacity={k} />
        </svg>
        <div style={{position: 'absolute', left: 160, top: 520, width: 360, textAlign: 'center', opacity: k}}><Eyebrow color={C.ash} style={{fontSize: 22}}>{p.left}</Eyebrow></div>
        <div style={{position: 'absolute', left: 1400, top: 520, width: 360, textAlign: 'center', opacity: k}}><Eyebrow color={C.gold} style={{fontSize: 22}}>{p.right}</Eyebrow></div>
        {items.map((it, i) => {
          const at = 1.8 + i * 1.6;
          const tested = prog(lt, dur * 0.7 + i * 0.3, dur * 0.7 + 0.8 + i * 0.3);
          return (
            <div key={it} style={{position: 'absolute', left: 600, top: 330 + i * 130, width: 720, height: 90, border: `1px solid ${C.steel}`, background: '#222225', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: prog(lt, at, at + 0.8) * lerp(1, 0.35, tested), transform: `translateY(${(1 - prog(lt, at, at + 0.8, E.out)) * 30}px)`}}>
              <Eyebrow color={C.bone}>{it}</Eyebrow>
              <div style={{position: 'absolute', right: 20, opacity: tested}}><Eyebrow color={C.gold} style={{fontSize: 13}}>UNTESTED</Eyebrow></div>
            </div>
          );
        })}
      </Frame>
    );
  }
  if (v === 'ifthen') {
    return (
      <Frame lt={lt} dur={dur} seed="ifthen">
        <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60}}>
          <div style={{textAlign: 'right'}}>
            <Eyebrow color={C.mute} o={prog(lt, 0.6, 1.2)}>IF</Eyebrow>
            <Reveal t={lt} at={1.0} size={52}>Monday, 7 pm</Reveal>
          </div>
          <div style={{fontFamily: F.serif, fontSize: 70, color: C.gold, opacity: prog(lt, 2, 2.6)}}>→</div>
          <div>
            <Eyebrow color={C.mute} o={prog(lt, 2.4, 3)}>THEN</Eyebrow>
            <Reveal t={lt} at={2.8} size={52}>30 minutes on my course</Reveal>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 620, display: 'flex', justifyContent: 'center'}}>
          <Words t={lt} at={4.5} text="Across 94 tests, deciding in advance when and where to act made people noticeably more likely to follow through." size={30} width={1100} align="center" />
        </div>
        <div style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>IMPLEMENTATION INTENTIONS · GOLLWITZER & SHEERAN (2006)</Eyebrow></div>
      </Frame>
    );
  }
  if (v === 'dials') {
    const rows: [string, string][] = [['PERMANENT', 'TEMPORARY'], ['PERVASIVE', 'SPECIFIC'], ['ENTIRELY PERSONAL', 'PARTLY CIRCUMSTANTIAL']];
    return (
      <Frame lt={lt} dur={dur} seed="dials">
        <div style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>EXPLANATORY STYLE · PETERSON & SELIGMAN (1984)</Eyebrow></div>
        {rows.map(([a, b], i) => {
          const at = 1 + i * 1.2;
          const k = prog(lt, at, at + 0.8);
          const slide = prog(lt, dur * 0.55 + i * 0.4, dur * 0.55 + 1.4 + i * 0.4, E.inOut);
          const x = lerp(0.12, 0.88, slide);
          return (
            <div key={a} style={{position: 'absolute', left: 300, top: 300 + i * 190, width: 1320, opacity: k}}>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <Eyebrow color={lerp(1, 0, slide) > 0.5 ? C.bone : C.mute}>{a}</Eyebrow>
                <Eyebrow color={slide > 0.5 ? C.gold : C.mute}>{b}</Eyebrow>
              </div>
              <div style={{position: 'relative', marginTop: 24, height: 2, background: C.steel}}>
                <div style={{position: 'absolute', left: `${x * 100}%`, top: -11, width: 24, height: 24, borderRadius: 12, background: slide > 0.5 ? C.gold : C.ash, transform: 'translateX(-50%)'}} />
              </div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 300, bottom: 110, opacity: prog(lt, dur * 0.6, dur * 0.6 + 1)}}><Eyebrow color={C.ash}>MORE LIKELY TO GIVE UP  ←→  MORE LIKELY TO PERSIST AND ADAPT</Eyebrow></div>
      </Frame>
    );
  }
  return null;
};

// ================================================================ loops
export const Loop: React.FC<ModProps> = ({lt, dur, p}) => {
  const labels: string[] = p.labels;
  const cx = 960, cy = 540, R = 300;
  const run = lt * 0.35;
  return (
    <Frame lt={lt} dur={dur} seed={`loop${labels[0]}`}>
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.steel} strokeWidth={1.2} opacity={prog(lt, 0.3, 1.2)} />
        {new Array(40).fill(0).map((_, i) => {
          const u = (i / 40 + run) % 1;
          const a = u * Math.PI * 2 - Math.PI / 2;
          return <circle key={i} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={i % 10 === 0 ? 6 : 2} fill={C.gold} opacity={i % 10 === 0 ? 1 : 0.4} />;
        })}
        {labels.map((_, i) => {
          const a = (i / labels.length) * Math.PI * 2 - Math.PI / 2;
          return <circle key={i} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={12} fill={C.ink} stroke={C.goldMid} strokeWidth={2} opacity={prog(lt, 0.6 + i * 0.5, 1.2 + i * 0.5)} />;
        })}
      </svg>
      {labels.map((l, i) => {
        const a = (i / labels.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + (R + 90) * Math.cos(a);
        const y = cy + (R + 60) * Math.sin(a);
        const side = Math.cos(a) > 0.3 ? 'l' : Math.cos(a) < -0.3 ? 'r' : 'c';
        const lx = side === 'c' ? x : cx + (R + 34) * Math.cos(a);
        return <div key={l} style={{position: 'absolute', left: lx, top: y, transform: side === 'l' ? 'translate(0,-50%)' : side === 'r' ? 'translate(-100%,-50%)' : 'translate(-50%,-50%)', opacity: prog(lt, 0.8 + i * 0.5, 1.4 + i * 0.5)}}><Eyebrow color={i === labels.length - 1 ? C.gold : C.bone}>{l}</Eyebrow></div>;
      })}
      <div style={{position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', textAlign: 'center', opacity: prog(lt, 2.8, 3.8)}}>
        <div style={{fontFamily: F.serif, fontSize: 30, color: C.bone, whiteSpace: 'nowrap'}}>{p.center}</div>
      </div>
    </Frame>
  );
};

// ================================================================ decision quality vs outcome
export const Matrix: React.FC<ModProps> = ({lt, dur}) => {
  const cells = [
    {x: 0, y: 0, t: 'SKILL REWARDED', c: C.gold},
    {x: 1, y: 0, t: 'DUMB LUCK', c: C.ash},
    {x: 0, y: 1, t: 'BAD LUCK', c: C.ash},
    {x: 1, y: 1, t: 'EARNED LESSON', c: C.steel},
  ];
  const X = 560, Y = 220, S = 300;
  return (
    <Frame lt={lt} dur={dur} seed="mx">
      <div style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>OUTCOME BIAS · BARON & HERSHEY (1988)</Eyebrow></div>
      <div style={{position: 'absolute', left: X, top: Y - 50, width: S * 2, display: 'flex', justifyContent: 'space-around', opacity: prog(lt, 0.4, 1)}}>
        <Eyebrow color={C.bone}>GOOD DECISION</Eyebrow>
        <Eyebrow color={C.mute}>POOR DECISION</Eyebrow>
      </div>
      <div style={{position: 'absolute', left: X - 230, top: Y, height: S * 2, display: 'flex', flexDirection: 'column', justifyContent: 'space-around', opacity: prog(lt, 0.4, 1)}}>
        <Eyebrow color={C.bone}>GOOD OUTCOME</Eyebrow>
        <Eyebrow color={C.mute}>BAD OUTCOME</Eyebrow>
      </div>
      {cells.map((c, i) => {
        const k = prog(lt, 1 + i * 0.7, 1.8 + i * 0.7, E.out);
        const hi = (i === 1 || i === 2) && lt > dur * 0.55;
        return (
          <div key={c.t} style={{position: 'absolute', left: X + c.x * S + 6, top: Y + c.y * S + 6, width: S - 12, height: S - 12, background: '#1F1F22', border: `1.5px solid ${hi ? C.gold : '#333'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: k, transform: `scale(${lerp(0.94, 1, k)})`}}>
            <Eyebrow color={c.c}>{c.t}</Eyebrow>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 1280, top: 360, width: 560}}>
        <Reveal t={lt} at={dur * 0.55} size={46}>Judge the process,</Reveal>
        <Reveal t={lt} at={dur * 0.55 + 0.4} size={46}>not only the {G('result.')}</Reveal>
      </div>
    </Frame>
  );
};

// ================================================================ incomplete information
export const Fog: React.FC<ModProps> = ({lt, dur}) => {
  const cols = 22, rows = 11;
  const reveal = prog(lt, 0.5, dur * 0.85, E.inOutSoft);
  const px = 300 + reveal * 1320;
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const x = 240 + i * 66;
      const y = 200 + j * 66;
      const d = Math.hypot(x - px, y - 540);
      const known = Math.max(clamp(1 - (d - 240) / 200), x < px - 40 ? 0.55 : 0);
      const isRisk = random(`fg${i}-${j}`) < 0.12;
      cells.push(<rect key={`${i}-${j}`} x={x} y={y} width={56} height={56} fill={known > 0.3 && isRisk ? '#3A2E1E' : '#1C1C1E'} stroke={known > 0.3 ? (isRisk ? C.goldMid : C.steel) : '#222'} strokeWidth={1} opacity={0.25 + 0.75 * known} />);
    }
  return (
    <Frame lt={lt} dur={dur} seed="fog">
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        {cells}
        <circle cx={px} cy={540} r={10} fill={C.gold} />
        <path d={`M${300},540 L${px},540`} stroke={C.gold} strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>DECIDING WITH INCOMPLETE INFORMATION</Eyebrow></div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, display: 'flex', justifyContent: 'center'}}><Reveal t={lt} at={dur * 0.4} size={46}>Not certainty. A reasonable judgement, {G('updated.')}</Reveal></div>
    </Frame>
  );
};

// ================================================================ ideas vs execution
export const Abundance: React.FC<ModProps> = ({lt, dur}) => {
  const dots = new Array(420).fill(0).map((_, i) => ({x: 160 + random(`ab${i}`) * 1600, y: 180 + random(`ac${i}`) * 700, built: i % 70 === 0}));
  const k = prog(lt, dur * 0.4, dur * 0.65, E.inOut);
  return (
    <Frame lt={lt} dur={dur} seed="abund">
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        {dots.map((d, i) =>
          d.built ? (
            <g key={i}>
              <rect x={d.x - 14} y={d.y - 60 * k} width={28} height={60 * k} fill="#2E2A20" stroke={C.gold} strokeWidth={1.4} />
              <circle cx={d.x} cy={d.y} r={4} fill={C.gold} />
            </g>
          ) : (
            <circle key={i} cx={d.x} cy={d.y} r={2.4} fill={C.ash} opacity={lerp(0.6, 0.2, k) * prog(lt, 0.2 + (i % 40) * 0.03, 0.8 + (i % 40) * 0.03)} />
          ),
        )}
      </svg>
      <div style={{position: 'absolute', left: 120, top: 120, display: 'flex', gap: 60}}>
        <Eyebrow color={C.ash}>IDEAS · ABUNDANT</Eyebrow>
        <Eyebrow color={C.gold} o={k}>EXECUTED · RARE</Eyebrow>
      </div>
    </Frame>
  );
};

// ================================================================ setbacks: comparison and rerouting
export const Route: React.FC<ModProps> = ({lt, dur, p}) => {
  if (p.mode === 'comparison') {
    const highlights = [{x: 1260, y: 280, t: 'PROMOTION'}, {x: 1540, y: 420, t: 'NEW HOUSE'}, {x: 1280, y: 620, t: 'LAUNCH'}];
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      if (u > prog(lt, 0.5, 6, E.inOutSoft)) break;
      const y = 700 - u * 280 + Math.sin(u * 14) * 60 + Math.sin(u * 31) * 20;
      pts.push(`${i ? 'L' : 'M'}${180 + u * 860},${y}`);
    }
    return (
      <Frame lt={lt} dur={dur} seed="cmp">
        <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
          <path d={pts.join(' ')} fill="none" stroke={C.gold} strokeWidth={2.4} />
          <line x1={1100} y1={200} x2={1100} y2={860} stroke={C.steel} strokeDasharray="4 8" />
        </svg>
        <div style={{position: 'absolute', left: 180, top: 860}}><Eyebrow color={C.gold}>YOUR WHOLE STORY · DIPS INCLUDED</Eyebrow></div>
        {highlights.map((h, i) => (
          <div key={h.t} style={{position: 'absolute', left: h.x, top: h.y, padding: '22px 34px', background: '#222225', border: `1px solid #3A3A3E`, opacity: prog(lt, 1.5 + i * 0.6, 2.2 + i * 0.6), transform: `translateY(${Math.sin(lt * 0.5 + i) * 6}px)`}}>
            <Eyebrow color={C.bone}>{h.t}</Eyebrow>
          </div>
        ))}
        <div style={{position: 'absolute', left: 1260, top: 860}}><Eyebrow color={C.mute}>OTHER PEOPLE'S HIGHLIGHTS</Eyebrow></div>
        <div style={{position: 'absolute', left: 120, top: 120}}><Eyebrow color={C.goldMid}>RELATIVE INCOME & WELL-BEING · LUTTMER (2005)</Eyebrow></div>
      </Frame>
    );
  }
  // reroute: goal stays fixed; the route adapts around an obstacle
  const k = prog(lt, 0.6, dur * 0.8, E.inOutSoft);
  const blocked = prog(lt, 1.6, 2.4);
  return (
    <Frame lt={lt} dur={dur} seed="route">
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <circle cx={1580} cy={540} r={34} fill="none" stroke={C.gold} strokeWidth={2} />
        <circle cx={1580} cy={540} r={8} fill={C.gold} />
        <path d="M340,540 L900,540" stroke={C.ash} strokeWidth={2.4} strokeDasharray={600} strokeDashoffset={600 * (1 - Math.min(1, k * 3))} />
        <rect x={930} y={430} width={140} height={220} fill="#2A2224" stroke="#E3A35B" strokeWidth={1.4} opacity={blocked} />
        <path d="M900,540 C960,300 1100,300 1160,420 C1220,540 1380,540 1546,540" fill="none" stroke={C.gold} strokeWidth={2.6} strokeDasharray={900} strokeDashoffset={900 * (1 - clamp(k * 1.5 - 0.5))} />
      </svg>
      <div style={{position: 'absolute', left: 1500, top: 600, width: 160, textAlign: 'center'}}><Eyebrow color={C.gold}>THE GOAL</Eyebrow></div>
      <div style={{position: 'absolute', left: 930, top: 670, width: 140, textAlign: 'center', opacity: blocked}}><Eyebrow color="#E3A35B" style={{fontSize: 13}}>SETBACK</Eyebrow></div>
      <div style={{position: 'absolute', left: 960, top: 250, display: 'flex', flexDirection: 'column', gap: 10, opacity: prog(lt, dur * 0.5, dur * 0.5 + 1)}}>
        {['A DIFFERENT MARKET', 'A DIFFERENT SKILL', 'A SLOWER TIMELINE', 'A SMALLER FIRST STEP'].map((t) => <Eyebrow key={t} color={C.ash} style={{fontSize: 14}}>{t}</Eyebrow>)}
      </div>
    </Frame>
  );
};

// ================================================================ patterns: days become a weave
export const Pattern: React.FC<ModProps> = ({lt, dur}) => {
  const cols = 52, rows = 7;
  const fill = prog(lt, 0.6, dur * 0.85, E.inOutSoft);
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const idx = i * rows + j;
      const on = idx / (cols * rows) < fill;
      const good = random(`pt${idx}`) < 0.5 + 0.35 * (i / cols);
      cells.push(<rect key={idx} x={180 + i * 30} y={380 + j * 34} width={22} height={26} rx={3} fill={on ? (good ? C.goldMid : '#3A3A3E') : '#1E1E20'} opacity={on ? (good ? 0.9 : 0.8) : 0.6} />);
    }
  return (
    <Frame lt={lt} dur={dur} seed="pattern">
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>{cells}</svg>
      <div style={{position: 'absolute', left: 180, top: 300}}><Eyebrow color={C.mute}>ONE YEAR OF ORDINARY DECISIONS</Eyebrow></div>
      <div style={{position: 'absolute', left: 180, top: 680, display: 'flex', flexDirection: 'column', gap: 12}}>
        {['WHAT WE DO WITH A PAY RISE', 'HOW WE MEET AN UNEXPECTED BILL', 'HOW OFTEN WE LOOK HONESTLY'].map((t, i) => (
          <div key={t} style={{opacity: prog(lt, 2 + i * 1.6, 2.8 + i * 1.6)}}><Eyebrow color={C.ash}>{t}</Eyebrow></div>
        ))}
      </div>
      <div style={{position: 'absolute', right: 160, top: 690, textAlign: 'right'}}><Reveal t={lt} at={dur * 0.55} size={54}>Not one decision.</Reveal><Reveal t={lt} at={dur * 0.55 + 0.4} size={54}>A {G('pattern.')}</Reveal></div>
    </Frame>
  );
};
