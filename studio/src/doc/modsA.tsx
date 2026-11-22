import React from 'react';
import {random} from 'remotion';
import {Box, C, Cam, clamp, Drift, Dust, E, Eyebrow, F, GOLD, Ground, kf, lerp, ModProps, P3, prog, Reveal, SH, SW, Words} from './kit';

// ================================================================ backgrounds for statements
const Colonnade: React.FC<{lt: number}> = ({lt}) => {
  // a receding hall of columns, lit from the far end
  const c: Cam = {ox: 960, oy: 700 + Math.sin(lt * 0.1) * 4, s: 1, pitch: 12, yaw: 0};
  const cols: React.ReactNode[] = [];
  for (let k = 9; k >= 0; k--) {
    const depth = -k * 260 + ((lt * 40) % 260);
    const sc = 900 / (900 - depth);
    for (const side of [-1, 1]) {
      const x = 960 + side * 520 * sc;
      const top = 700 - 620 * sc;
      const bot = 700 + 380 * sc;
      const w = 46 * sc;
      const o = clamp(0.15 + sc * 0.5);
      cols.push(
        <g key={`${k}${side}`} opacity={o}>
          <rect x={x - w / 2} y={top} width={w} height={bot - top} fill="url(#colg)" />
          <rect x={x - w / 2 - 6 * sc} y={top - 14 * sc} width={w + 12 * sc} height={14 * sc} fill="#2A2A2C" />
          <line x1={x + side * -w / 2} y1={top} x2={x + side * -w / 2} y2={bot} stroke={C.goldMid} strokeWidth={0.8} opacity={0.5 * sc} />
        </g>,
      );
    }
  }
  void c;
  return (
    <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="colg" x1="0" x2="1">
          <stop offset="0%" stopColor="#141415" />
          <stop offset="50%" stopColor="#2C2C2F" />
          <stop offset="100%" stopColor="#101011" />
        </linearGradient>
        <radialGradient id="far" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F4E2A8" stopOpacity={0.35} />
          <stop offset="100%" stopColor="#F4E2A8" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={960} cy={640} rx={520} ry={360} fill="url(#far)" />
      <rect x={0} y={700} width={SW} height={380} fill="#0E0E0F" opacity={0.6} />
      {cols}
    </svg>
  );
};

const Stairs: React.FC<{lt: number}> = ({lt}) => {
  const c: Cam = {ox: 960 + Math.sin(lt * 0.08) * 20, oy: 980, s: 0.95, pitch: 28, yaw: 38 + lt * 0.6};
  const steps: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) steps.push(<Box key={i} c={c} x={-420 + i * 56} z={0} w={56} d={520} h0={0} h1={20 + i * 34} top="#262628" side="#18181A" strokeO={0.35} />);
  return (
    <svg width={SW} height={SH} style={{position: 'absolute', inset: 0, opacity: 0.55}}>
      {steps}
    </svg>
  );
};

const Fracture: React.FC<{lt: number}> = ({lt}) => {
  const p = prog(lt, 0.3, 2.2, E.out);
  const pts: [number, number][] = [[960, 160], [930, 330], [990, 470], [940, 640], [1010, 800], [960, 980]];
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]},${q[1]}`).join(' ');
  return (
    <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
      <rect x={0} y={0} width={SW} height={SH} fill="#121213" />
      <path d={d} fill="none" stroke={C.goldMid} strokeWidth={2} strokeDasharray={1200} strokeDashoffset={1200 * (1 - p)} opacity={0.75} />
      <path d={d} fill="none" stroke={C.gold} strokeWidth={10} strokeDasharray={1200} strokeDashoffset={1200 * (1 - p)} opacity={0.08} />
    </svg>
  );
};

export const Statement: React.FC<ModProps> = ({lt, dur, p}) => {
  const lines: string[] = p.lines;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} ky={52} amt={0.16} />
      <Drift lt={lt} dur={dur} from={1.04} to={1.0}>
        {p.bg === 'colonnade' && <Colonnade lt={lt} />}
        {p.bg === 'stairs' && <Stairs lt={lt} />}
        {p.bg === 'fracture' && <Fracture lt={lt} />}
      </Drift>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 55% 45% at 50% 50%, rgba(10,10,11,0.75), rgba(10,10,11,0) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10}}>
        {p.eyebrow && <Eyebrow color={C.goldMid} o={prog(lt, 0.2, 1.0)} style={{marginBottom: 24}}>{p.eyebrow}</Eyebrow>}
        {lines.map((ln, i) => {
          const parts = p.accent && ln.includes(p.accent) ? ln.split(p.accent) : [ln];
          return (
            <Reveal key={i} t={lt} at={0.35 + i * 0.35} size={92}>
              {parts.length > 1 ? (
                <>
                  {parts[0]}
                  <span style={{backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'}}>{p.accent}</span>
                  {parts[1]}
                </>
              ) : (
                ln
              )}
            </Reveal>
          );
        })}
      </div>
      <Dust lt={lt} seed={`st${lines[0]}`} />
    </div>
  );
};

// ================================================================ two lives
export const TwoLives: React.FC<ModProps> = ({lt, dur, p}) => {
  const reprise = p.mode === 'reprise';
  const years = 10;
  const draw = prog(lt, 0.6, reprise ? 4 : Math.min(dur - 2, 12), E.inOutSoft);
  const W0 = 1300;
  const x0 = 210;
  const yMid = 560;
  // two paths: identical start, gentle divergence through many tiny decisions
  const pathPts = (sign: number) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const drift = sign * (Math.pow(u, 1.6) * 230) + Math.sin(u * 40 + sign) * 6 * u;
      pts.push([x0 + u * W0, yMid - drift]);
    }
    return pts;
  };
  const A = pathPts(1);
  const B = pathPts(-0.55);
  const toD = (pts: [number, number][]) => pts.slice(0, Math.max(2, Math.floor(pts.length * draw))).map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const ticks = new Array(years + 1).fill(0).map((_, i) => i);
  const decisions = new Array(60).fill(0).map((_, i) => ({u: (i + 0.5) / 60, a: random(`dA${i}`), b: random(`dB${i}`)}));
  const headA = A[Math.max(0, Math.floor((A.length - 1) * draw))];
  const headB = B[Math.max(0, Math.floor((B.length - 1) * draw))];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} kx={60} ky={45} amt={0.16} />
      <Drift lt={lt} dur={dur} from={1.0} to={1.05} x={-30}>
        <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
          {ticks.map((i) => {
            const x = x0 + (i / years) * W0;
            return (
              <g key={i} opacity={prog(lt, 0.3 + i * 0.06, 0.9 + i * 0.06)}>
                <line x1={x} y1={260} x2={x} y2={860} stroke={C.steel} strokeWidth={1} opacity={0.35} strokeDasharray="2 8" />
                <text x={x} y={900} textAnchor="middle" fontFamily="Raleway" fontWeight={600} fontSize={15} letterSpacing={4} fill={C.mute}>
                  {i === 0 ? 'TODAY' : `YEAR ${i}`}
                </text>
              </g>
            );
          })}
          {decisions.map((d, i) => {
            if (d.u > draw) return null;
            const xa = x0 + d.u * W0;
            const ia = Math.floor(d.u * 120);
            return (
              <g key={i}>
                <circle cx={xa} cy={A[ia][1]} r={2.4} fill={C.gold} opacity={0.55} />
                <circle cx={xa} cy={B[ia][1]} r={2.4} fill={C.ash} opacity={0.35} />
              </g>
            );
          })}
          <path d={toD(A)} fill="none" stroke={C.gold} strokeWidth={2.4} />
          <path d={toD(B)} fill="none" stroke={C.ash} strokeWidth={2} opacity={0.75} />
          <circle cx={headA[0]} cy={headA[1]} r={7} fill={C.gold} />
          <circle cx={headB[0]} cy={headB[1]} r={6} fill={C.ash} />
          <circle cx={x0} cy={yMid} r={9} fill="none" stroke={C.bone} strokeWidth={1.5} />
        </svg>
        <div style={{position: 'absolute', left: x0 - 40, top: yMid + 30, opacity: prog(lt, 0.6, 1.4)}}>
          <Eyebrow color={C.ash}>SAME AGE · SAME SALARY · SAME CITY</Eyebrow>
        </div>
        <div style={{position: 'absolute', left: headA[0] - 10, top: headA[1] - 52, transform: 'translateX(-100%)', opacity: prog(lt, reprise ? 2 : 8, reprise ? 3 : 9.5)}}>
          <Eyebrow color={C.gold}>SAVINGS · SKILLS · DIRECTION</Eyebrow>
        </div>
        <div style={{position: 'absolute', left: headB[0] - 10, top: headB[1] + 22, transform: 'translateX(-100%)', opacity: prog(lt, reprise ? 2.4 : 10, reprise ? 3.4 : 11.5)}}>
          <Eyebrow color={C.ash}>BUSY · STILL BEHIND</Eyebrow>
        </div>
      </Drift>
      {reprise && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center'}}>
          <Words t={lt} at={4.2} text="Thousands of ordinary decisions, made quietly, in the same direction." size={34} color={C.bone} width={1100} align="center" font={F.serif} />
        </div>
      )}
      <Dust lt={lt} seed="tl" />
    </div>
  );
};

// ================================================================ circumstances and choices
export const Factors: React.FC<ModProps> = ({lt, dur, p}) => {
  const both = p.mode === 'both';
  const outer = ['INCOME', 'FAMILY BACKGROUND', 'HEALTH', 'EDUCATION', 'THE ECONOMY', 'ACCESS', 'LUCK'];
  const inner = ['HOW WE THINK', 'WHAT WE DECIDE', 'WHAT WE REPEAT'];
  const cx = 960;
  const cy = 560;
  const innerK = both ? prog(lt, 0.4, 1.6, E.out) : prog(lt, dur * 0.62, dur * 0.62 + 1.4, E.out);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} ky={52} amt={0.15} />
      <Drift lt={lt} dur={dur} from={1.06} to={1.0}>
        <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
          <circle cx={cx} cy={cy} r={380} fill="none" stroke={C.steel} strokeWidth={1} opacity={0.5 * prog(lt, 0.2, 1.2)} strokeDasharray="3 9" transform={`rotate(${lt * 2} ${cx} ${cy})`} />
          <circle cx={cx} cy={cy} r={170} fill="none" stroke={C.goldMid} strokeWidth={1.4} opacity={0.8 * innerK} />
          <circle cx={cx} cy={cy} r={170} fill={C.gold} opacity={0.05 * innerK} />
          {outer.map((_, i) => {
            const a = (i / outer.length) * Math.PI * 2 - Math.PI / 2 + lt * 0.02;
            const x = cx + 380 * Math.cos(a);
            const y = cy + 380 * Math.sin(a);
            return <circle key={i} cx={x} cy={y} r={5} fill={C.ash} opacity={prog(lt, 0.4 + i * 0.25, 1.0 + i * 0.25)} />;
          })}
        </svg>
        {outer.map((name, i) => {
          const a = (i / outer.length) * Math.PI * 2 - Math.PI / 2 + lt * 0.02;
          const x = cx + 450 * Math.cos(a);
          const y = cy + 420 * Math.sin(a);
          return (
            <div key={name} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: prog(lt, 0.4 + i * 0.25, 1.1 + i * 0.25)}}>
              <Eyebrow color={C.ash}>{name}</Eyebrow>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: cx - 200, top: cy - 70, width: 400, textAlign: 'center', opacity: innerK, display: 'flex', flexDirection: 'column', gap: 12}}>
          {inner.map((t, i) => (
            <div key={t} style={{fontFamily: F.serif, fontSize: 26, letterSpacing: '0.04em', color: i === 1 ? C.gold : C.bone, opacity: prog(lt, (both ? 0.6 : dur * 0.62 + 0.3) + i * 0.3, (both ? 1.2 : dur * 0.62 + 0.9) + i * 0.3)}}>
              {t}
            </div>
          ))}
        </div>
      </Drift>
      <div style={{position: 'absolute', left: 120, bottom: 110, opacity: prog(lt, 1.5, 2.5)}}>
        <Eyebrow color={C.goldMid}>{both ? 'CIRCUMSTANCES AND CHOICES — BOTH MATTER' : 'CIRCUMSTANCES MATTER ENORMOUSLY'}</Eyebrow>
      </div>
      <Dust lt={lt} seed="fc" />
    </div>
  );
};

// ================================================================ the invisible foundation (architecture)
export const Architecture: React.FC<ModProps> = ({lt, dur, p}) => {
  const mode = p.mode as 'foundation' | 'reveal' | 'complete';
  const pitch = mode === 'foundation' ? lerp(52, 36, prog(lt, 0, dur, E.inOutSoft)) : lerp(30, 24, prog(lt, 0, dur, E.inOutSoft));
  const yaw = 32 + lt * 0.9;
  const c: Cam = {ox: 960, oy: mode === 'foundation' ? 640 : 720, s: mode === 'foundation' ? 0.95 : 0.78, pitch, yaw};
  const stones = 6;
  const labels: string[] = p.labels;
  const els: React.ReactNode[] = [];
  // foundation: a slab of stones below ground (h<0), each inscribed with a belief
  for (let i = 0; i < stones; i++) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    const appear = prog(lt, 0.4 + i * 0.35, 1.2 + i * 0.35, E.out);
    els.push(<Box key={`f${i}`} c={c} x={-260 + col * 260} z={-130 + row * 260} w={250} d={250} h0={-90 - (1 - appear) * 40} h1={-10 - (1 - appear) * 40} top="#2B2B2E" side="#19191B" o={appear} strokeO={0.55} />);
  }
  // upper structure (reveal / complete)
  const up = mode === 'foundation' ? 0 : mode === 'reveal' ? prog(lt, dur * 0.35, dur * 0.85, E.inOutSoft) : prog(lt, 0.3, 4.5, E.inOutSoft);
  const floors = 3;
  for (let f = 0; f < floors; f++) {
    const k = clamp(up * floors - f);
    if (k <= 0) continue;
    const h0 = f * 150;
    els.push(<Box key={`c${f}a`} c={c} x={-300} z={-150} w={40} d={40} h0={h0} h1={h0 + 130 * k} top="#333" side="#1E1E20" strokeO={0.6} />);
    els.push(<Box key={`c${f}b`} c={c} x={300} z={-150} w={40} d={40} h0={h0} h1={h0 + 130 * k} top="#333" side="#1E1E20" strokeO={0.6} />);
    els.push(<Box key={`c${f}c`} c={c} x={-300} z={150} w={40} d={40} h0={h0} h1={h0 + 130 * k} top="#333" side="#1E1E20" strokeO={0.6} />);
    els.push(<Box key={`c${f}d`} c={c} x={300} z={150} w={40} d={40} h0={h0} h1={h0 + 130 * k} top="#333" side="#1E1E20" strokeO={0.6} />);
    if (k >= 1) els.push(<Box key={`s${f}`} c={c} x={0} z={0} w={680} d={360} h0={h0 + 130} h1={h0 + 150} top={f === floors - 1 && mode === 'complete' ? '#3A3426' : '#2A2A2D'} side="#1A1A1C" strokeO={0.65} />);
  }
  // ground plane outline
  const g = [P3(c, -520, 0, -360), P3(c, 520, 0, -360), P3(c, 520, 0, 360), P3(c, -520, 0, 360)];
  const groundPath = `M${g[0].x},${g[0].y} L${g[1].x},${g[1].y} L${g[2].x},${g[2].y} L${g[3].x},${g[3].y} Z`;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} ky={mode === 'complete' ? 35 : 50} amt={mode === 'complete' ? 0.26 : 0.15} />
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        {els.slice(0, stones)}
        <path d={groundPath} fill="rgba(20,20,21,0.55)" stroke={C.goldMid} strokeWidth={1.2} opacity={mode === 'foundation' ? 0.35 : 0.8} />
        {els.slice(stones)}
      </svg>
      {/* inscriptions on the foundation */}
      {labels.slice(0, stones).map((lab, i) => {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const q = P3(c, -260 + col * 260, -10, -130 + row * 260);
        const o = prog(lt, 0.9 + i * 0.35, 1.6 + i * 0.35) * (mode === 'foundation' ? 1 : 0.85);
        return (
          <div key={lab} style={{position: 'absolute', left: q.x, top: q.y, transform: 'translate(-50%,-50%)', opacity: o, textAlign: 'center'}}>
            <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: mode === 'foundation' ? 15 : 17, letterSpacing: '0.24em', color: C.ash, whiteSpace: 'nowrap'}}>{lab}</div>
          </div>
        );
      })}
      {mode !== 'foundation' &&
        (p.upper as string[]).map((lab, i) => {
          const q = P3(c, 360, i * 150 + 140, 180);
          return (
            <div key={lab} style={{position: 'absolute', left: Math.max(q.x + 60, 1330), top: q.y - 20, transform: 'translateY(-50%)', opacity: clamp(up * 3 - i) }}>
              <Eyebrow color={i === 2 ? C.gold : C.bone}>{lab}</Eyebrow>
            </div>
          );
        })}
      <div style={{position: 'absolute', left: 120, top: 120, opacity: prog(lt, 0.5, 1.5)}}>
        <Eyebrow color={C.goldMid}>{mode === 'foundation' ? 'MONEY SCRIPTS · LEARNED EARLY' : mode === 'reveal' ? 'BENEATH EVERY DECISION' : 'BUILT OVER TIME'}</Eyebrow>
      </div>
      {mode === 'foundation' && (
        <div style={{position: 'absolute', left: 120, bottom: 120, opacity: prog(lt, 1.2, 2.2)}}>
          <Reveal t={lt} at={1.2} size={54}>
            Inherited, <span style={{backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'}}>unexamined.</span>
          </Reveal>
        </div>
      )}
      <Dust lt={lt} seed={`ar${mode}`} />
      {void kf}
    </div>
  );
};

// ================================================================ title + chapter cards + final + credits
export const Title: React.FC<ModProps & {title: string; subtitle: string}> = ({lt, title, subtitle}) => {
  const line = prog(lt, 0.4, 2.6, E.inOut);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.void}}>
      <Ground lt={lt} ky={48} amt={0.2 * prog(lt, 0, 2)} />
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <line x1={960 - 460 * line} y1={600} x2={960 + 460 * line} y2={600} stroke={C.goldMid} strokeWidth={1.4} />
        <rect x={960 - 3} y={600 - 3} width={6} height={6} fill={C.gold} transform={`rotate(45 960 600)`} opacity={line} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Reveal t={lt} at={1.0} size={104} dur={1.6} tracking="0.06em">
          {title.split(' ').slice(0, 2).join(' ')} <span style={{backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'}}>{title.split(' ').slice(2).join(' ')}</span>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', opacity: prog(lt, 2.4, 3.6)}}>
        <div style={{fontFamily: F.sans, fontWeight: 300, fontSize: 30, letterSpacing: '0.18em', color: C.ash}}>{subtitle}</div>
      </div>
      <Dust lt={lt} seed="title" n={60} />
    </div>
  );
};

export const Chapter: React.FC<ModProps> = ({lt, dur, p}) => {
  const emblem = (p.ch as number) - 1;
  const draw = prog(lt, 0.2, 2.4, E.inOut);
  const cx = 960;
  const cy = 430;
  // each chapter gets its own geometric emblem
  const shapes = [
    () => <rect x={cx - 70} y={cy - 70} width={140} height={140} />, // foundation square
    () => <circle cx={cx} cy={cy} r={78} />, // lens
    () => <path d={`M${cx - 90},${cy + 40} L${cx},${cy - 60} L${cx + 90},${cy + 40} M${cx - 120},${cy + 40} L${cx + 120},${cy + 40}`} />, // balance
    () => <path d={`M${cx - 100},${cy + 60} Q${cx + 10},${cy + 50} ${cx + 100},${cy - 80}`} />, // curve
    () => <path d={`M${cx},${cy + 80} L${cx},${cy} L${cx - 70},${cy - 70} M${cx},${cy} L${cx + 70},${cy - 70}`} />, // fork
    () => <path d={`M${cx - 80},${cy + 60} L${cx - 80},${cy + 10} L${cx - 20},${cy + 10} L${cx - 20},${cy - 30} L${cx + 40},${cy - 30} L${cx + 40},${cy - 70} L${cx + 90},${cy - 70}`} />, // steps
    () => <path d={`M${cx - 110},${cy} L${cx - 40},${cy} L${cx - 10},${cy + 50} L${cx + 30},${cy - 60} L${cx + 60},${cy} L${cx + 110},${cy}`} />, // setback
    () => <path d={`M${cx - 80},${cy + 70} L${cx - 80},${cy - 30} L${cx},${cy - 90} L${cx + 80},${cy - 30} L${cx + 80},${cy + 70} Z`} />, // house of identity
  ];
  const Shape = shapes[Math.max(0, Math.min(7, emblem))];
  const out = prog(lt, dur - 0.7, dur, E.in);
  return (
    <div style={{position: 'absolute', inset: 0, background: C.void, opacity: 1 - out * 0}}>
      <Ground lt={lt} ky={42} amt={0.12} />
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <g fill="none" stroke={C.goldMid} strokeWidth={2} strokeDasharray={900} strokeDashoffset={900 * (1 - draw)} opacity={0.9}>
          <Shape />
        </g>
        <line x1={960 - 140 * draw} y1={640} x2={960 + 140 * draw} y2={640} stroke={C.steel} strokeWidth={1} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', opacity: prog(lt, 0.6, 1.4)}}>
        <Eyebrow color={C.goldMid}>{`CHAPTER ${p.num}`}</Eyebrow>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 670, display: 'flex', justifyContent: 'center'}}>
        <Reveal t={lt} at={1.0} size={74} dur={1.4}>
          {p.name}
        </Reveal>
      </div>
      <Dust lt={lt} seed={`ch${emblem}`} />
    </div>
  );
};

export const Final: React.FC<ModProps> = ({lt}) => {
  const a = prog(lt, 0.6, 1.8, E.out);
  const bOut = 0;
  return (
    <div style={{position: 'absolute', inset: 0, background: C.void}}>
      <Ground lt={lt} ky={46} amt={0.14 + 0.08 * prog(lt, 4.5, 7)} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, opacity: 1 - bOut}}>
        <div style={{opacity: lerp(1, 0.55, prog(lt, 4.4, 5.6))}}>
          <Reveal t={lt} at={0.6} size={66} dur={1.5} tracking="0.05em">
            WEALTH IS NOT JUST WHAT YOU ACCUMULATE.
          </Reveal>
        </div>
        <Reveal t={lt} at={4.6} size={74} dur={1.6} tracking="0.05em">
          IT IS ALSO WHAT YOU LEARN TO <span style={{backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'}}>BUILD.</span>
        </Reveal>
      </div>
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0, opacity: a}}>
        <line x1={960 - 200 * prog(lt, 6.2, 8, E.inOut)} y1={700} x2={960 + 200 * prog(lt, 6.2, 8, E.inOut)} y2={700} stroke={C.goldMid} strokeWidth={1.2} />
      </svg>
      <Dust lt={lt} seed="final" n={50} />
    </div>
  );
};

export const Credits: React.FC<ModProps & {title: string}> = ({lt, title}) => (
  <div style={{position: 'absolute', inset: 0, background: C.void, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22}}>
    <div style={{opacity: prog(lt, 0.3, 1.2)}}>
      <Eyebrow color={C.goldMid}>MILLIONAIRE HABITS OS</Eyebrow>
    </div>
    <div style={{fontFamily: F.serif, fontSize: 40, color: C.bone, opacity: prog(lt, 0.6, 1.5), letterSpacing: '0.05em'}}>{title}</div>
    <div style={{fontFamily: F.sans, fontSize: 19, color: C.mute, opacity: prog(lt, 1.2, 2.2), textAlign: 'center', lineHeight: 1.7, maxWidth: 1000}}>
      Research sources are listed in the accompanying documentation.
      <br />
      This film is for general education and is not financial advice.
      <br />
      Original score and sound design created for this production.
    </div>
  </div>
);
