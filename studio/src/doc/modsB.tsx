import React from 'react';
import {random} from 'remotion';
import {C, clamp, Drift, Dust, E, Eyebrow, F, GOLD, Ground, lerp, ModProps, prog, Reveal, SH, SW, Words} from './kit';

const TAG_COL: Record<string, string> = {RESEARCH: C.goldMid, 'MYTH CHECK': '#E3A35B', INTERPRETATION: C.ash};

// ================================================================ research card with bespoke mini-figures
const Figure: React.FC<{lt: number; f: any}> = ({lt, f}) => {
  const cx = 1340;
  const cy = 540;
  const p = prog(lt, 1.4, 4.0, E.out);
  if (f.type === 'donut') {
    const r = 170;
    const circ = 2 * Math.PI * r;
    const pct = (f.pct as number) / 100;
    return (
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.card} strokeWidth={34} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.gold} strokeWidth={34} strokeDasharray={`${circ * pct * p} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} />
        <text x={cx} y={cy + 18} textAnchor="middle" fontFamily="Prata" fontSize={72} fill={C.bone} opacity={p}>
          ~{Math.round((f.pct as number) * p)}%
        </text>
        <text x={cx} y={cy + 60} textAnchor="middle" fontFamily="Raleway" fontWeight={600} fontSize={15} letterSpacing={4} fill={C.mute} opacity={p}>
          OF PERFORMANCE DIFFERENCES
        </text>
        <text x={cx} y={cy + r + 80} textAnchor="middle" fontFamily="Raleway" fontWeight={600} fontSize={15} letterSpacing={4} fill={C.ash} opacity={prog(lt, 3.5, 4.5)}>
          THE REST: TEACHING · FEEDBACK · STARTING POINT · FIELD
        </text>
      </svg>
    );
  }
  if (f.type === 'exposure') {
    // two neighbourhoods: dense vs sparse exposure, children nodes light up near exposure
    const nodes = new Array(40).fill(0).map((_, i) => ({x: random(`ex${i}`), y: random(`ey${i}`), g: i < 20}));
    return (
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        {[0, 1].map((side) => (
          <g key={side} transform={`translate(${1110 + side * 300} ${330})`}>
            <rect x={0} y={0} width={240} height={420} fill="none" stroke={C.steel} strokeWidth={1} opacity={0.6 * p} />
            {nodes.filter((n) => (side === 0 ? n.g : !n.g)).map((n, i) => {
              const lit = side === 0 ? i % 2 === 0 : i % 7 === 0;
              return <circle key={i} cx={20 + n.x * 200} cy={20 + n.y * 380} r={lit ? 7 : 4} fill={lit ? C.gold : C.steel} opacity={prog(lt, 1.6 + i * 0.05, 2.2 + i * 0.05)} />;
            })}
            <text x={120} y={460} textAnchor="middle" fontFamily="Raleway" fontWeight={600} fontSize={14} letterSpacing={3} fill={side === 0 ? C.gold : C.mute} opacity={p}>
              {side === 0 ? 'HIGH EXPOSURE' : 'LOW EXPOSURE'}
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (f.type === 'ostrich') {
    // a statement whose lines dim as attention looks away
    const rows = ['BALANCE', 'DIRECT DEBITS', 'INTEREST CHARGED', 'PENSION VALUE', 'OVERDRAFT'];
    return (
      <div style={{position: 'absolute', left: 1120, top: 330, width: 460}}>
        {rows.map((r, i) => {
          const dim = prog(lt, 3 + i * 0.3, 4.5 + i * 0.3);
          return (
            <div key={r} style={{display: 'flex', justifyContent: 'space-between', borderBottom: `1px solid ${C.card}`, padding: '18px 0', opacity: lerp(1, 0.38, dim) * prog(lt, 1.4 + i * 0.15, 2 + i * 0.15), filter: `blur(${dim * 2}px)`}}>
              <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 17, letterSpacing: '0.2em', color: C.ash}}>{r}</span>
              <span style={{fontFamily: F.sans, fontWeight: 300, fontSize: 22, color: C.bone}}>£ — — —</span>
            </div>
          );
        })}
        <div style={{marginTop: 30, opacity: prog(lt, 5, 6)}}>
          <Eyebrow color={C.goldMid}>LOOKING AWAY HAS A COST</Eyebrow>
        </div>
      </div>
    );
  }
  if (f.type === 'myth') {
    const strike = prog(lt, 2.5, 3.4, E.inOut);
    return (
      <div style={{position: 'absolute', left: 1080, top: 400, width: 560, textAlign: 'center'}}>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: F.serif, fontSize: 40, color: C.ash, opacity: prog(lt, 1.4, 2.4)}}>
          — A. Einstein
          <div style={{position: 'absolute', left: -10, right: -10, top: '55%', height: 3, background: '#E3A35B', transformOrigin: 'left', transform: `scaleX(${strike})`}} />
        </div>
        <div style={{marginTop: 40, opacity: prog(lt, 3.6, 4.6)}}>
          <Eyebrow color="#E3A35B">ATTRIBUTION UNSUPPORTED</Eyebrow>
        </div>
      </div>
    );
  }
  if (f.type === 'sunk') {
    // a falling line with a 'hold' anchor; spent cost stacked behind
    const pts: string[] = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      if (u > p) break;
      const y = 380 + u * 260 + Math.sin(u * 22) * 18;
      pts.push(`${i ? 'L' : 'M'}${1110 + u * 460},${y}`);
    }
    return (
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <line x1={1110} y1={380} x2={1570} y2={380} stroke={C.steel} strokeDasharray="4 8" opacity={0.6} />
        <text x={1110} y={360} fontFamily="Raleway" fontWeight={600} fontSize={14} letterSpacing={3} fill={C.mute}>PRICE PAID</text>
        <path d={pts.join(' ')} fill="none" stroke={C.ash} strokeWidth={2.4} />
        <text x={1450} y={720} fontFamily="Raleway" fontWeight={600} fontSize={14} letterSpacing={3} fill={C.gold} opacity={prog(lt, 3.6, 4.4)}>STILL HOLDING</text>
      </svg>
    );
  }
  return null;
};

export const Research: React.FC<ModProps> = ({lt, dur, p}) => {
  const tag = p.tag as string;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} kx={30} ky={45} amt={0.14} />
      <Drift lt={lt} dur={dur} from={1.0} to={1.03} x={10}>
        <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
          <line x1={980} y1={250 + 0 * prog(lt, 0.2, 1)} x2={980} y2={250 + 580 * prog(lt, 0.3, 1.5, E.inOut)} stroke={C.steel} strokeWidth={1} opacity={0.6} />
        </svg>
        <div style={{position: 'absolute', left: 150, top: 300, width: 760}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: prog(lt, 0.2, 0.9)}}>
            <div style={{border: `1px solid ${TAG_COL[tag]}`, padding: '8px 14px 8px 18px'}}>
              <Eyebrow color={TAG_COL[tag]} style={{fontSize: 14}}>{tag}</Eyebrow>
            </div>
            <Eyebrow color={C.mute} style={{fontSize: 14}}>{`${p.authors}  ·  ${p.year}`}</Eyebrow>
          </div>
          <div style={{marginTop: 34}}>
            <Reveal t={lt} at={0.5} size={46} wrap style={{width: 760}}>
              {p.title}
            </Reveal>
          </div>
          <div style={{marginTop: 30}}>
            <Words t={lt} at={1.3} text={p.finding} size={30} color={C.ash} width={720} />
          </div>
        </div>
        <Figure lt={lt} f={p.figure} />
      </Drift>
      <Dust lt={lt} seed={`rs${p.ref}`} n={26} />
    </div>
  );
};

// ================================================================ perception: one object, two readings
export const Duality: React.FC<ModProps> = ({lt, dur}) => {
  const turn = prog(lt, dur * 0.35, dur * 0.7, E.inOut);
  const yaw = lerp(0, 45, turn) + Math.sin(lt * 0.3) * 1.5;
  const pitch = lerp(0, 35.26, turn);
  const s = 150;
  const verts: [number, number, number][] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) verts.push([x, y, z]);
  const proj = (v: [number, number, number]) => {
    const yr = (yaw * Math.PI) / 180;
    const pr = (pitch * Math.PI) / 180;
    const x1 = v[0] * Math.cos(yr) - v[2] * Math.sin(yr);
    const z1 = v[0] * Math.sin(yr) + v[2] * Math.cos(yr);
    const y1 = v[1] * Math.cos(pr) - z1 * Math.sin(pr);
    return {x: 960 + x1 * s, y: 520 - y1 * s};
  };
  const edges: [number, number][] = [];
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const a = verts[i];
    const b = verts[j];
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 2) edges.push([i, j]);
  }
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} ky={45} amt={0.16} />
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        {edges.map(([i, j], k) => {
          const a = proj(verts[i]);
          const b = proj(verts[j]);
          return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={turn > 0.5 ? C.gold : C.ash} strokeWidth={2} opacity={prog(lt, 0.3, 1.2)} />;
        })}
        {verts.map((v, i) => {
          const q = proj(v);
          return <circle key={i} cx={q.x} cy={q.y} r={4} fill={C.bone} opacity={prog(lt, 0.5, 1.4)} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 800, display: 'flex', justifyContent: 'center', gap: 120}}>
        <div style={{opacity: lerp(1, 0.25, turn) * prog(lt, 0.8, 1.6)}}>
          <Eyebrow color={C.ash} style={{fontSize: 22}}>A PROBLEM</Eyebrow>
        </div>
        <div style={{opacity: turn}}>
          <Eyebrow color={C.gold} style={{fontSize: 22}}>A POSSIBILITY</Eyebrow>
        </div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 120, opacity: prog(lt, 0.5, 1.4)}}>
        <Eyebrow color={C.goldMid}>THE SAME SITUATION · A DIFFERENT INTERPRETATION</Eyebrow>
      </div>
      <Dust lt={lt} seed="dual" />
    </div>
  );
};

// ================================================================ attention: a lens reveals what was always there
export const Attention: React.FC<ModProps> = ({lt, dur}) => {
  const lx = 960 + Math.sin(lt * 0.35) * 520;
  const ly = 540 + Math.sin(lt * 0.23 + 1) * 220;
  const R = 230;
  const dots = new Array(260).fill(0).map((_, i) => ({x: 140 + random(`ax${i}`) * 1640, y: 160 + random(`ay${i}`) * 760, hidden: random(`ah${i}`) < 0.1}));
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} ky={50} amt={0.12} />
      <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="lens" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={C.gold} stopOpacity={0.12} />
            <stop offset="100%" stopColor={C.gold} stopOpacity={0} />
          </radialGradient>
        </defs>
        {dots.map((d, i) => {
          const dist = Math.hypot(d.x - lx, d.y - ly);
          const inLens = clamp(1 - (dist - R * 0.7) / (R * 0.3));
          if (d.hidden) {
            return (
              <g key={i} opacity={inLens}>
                <rect x={d.x - 9} y={d.y - 9} width={18} height={18} fill="none" stroke={C.gold} strokeWidth={1.6} transform={`rotate(45 ${d.x} ${d.y})`} />
              </g>
            );
          }
          return <circle key={i} cx={d.x} cy={d.y} r={2.2} fill={C.steel} opacity={0.6 * prog(lt, 0.2, 1.2)} />;
        })}
        <circle cx={lx} cy={ly} r={R} fill="url(#lens)" />
        <circle cx={lx} cy={ly} r={R} fill="none" stroke={C.goldMid} strokeWidth={1.4} opacity={0.8} />
      </svg>
      <div style={{position: 'absolute', left: 120, top: 120, opacity: prog(lt, 0.5, 1.4)}}>
        <Eyebrow color={C.goldMid}>INATTENTIONAL BLINDNESS · SIMONS & CHABRIS (1999)</Eyebrow>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, display: 'flex', justifyContent: 'center'}}>
        <Reveal t={lt} at={dur * 0.45} size={56}>
          We see what we are <span style={{backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'}}>looking for.</span>
        </Reveal>
      </div>
    </div>
  );
};

// ================================================================ node systems
export const Nodes: React.FC<ModProps> = ({lt, dur, p}) => {
  const layout = p.layout as string;
  const labels: string[] = p.labels ?? [];
  const cx = 960;
  const cy = 540;
  const els: React.ReactNode[] = [];
  const html: React.ReactNode[] = [];
  const centre = (txt: string, k = 1, col = C.gold) =>
    html.push(
      <div key="ctr" style={{position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', opacity: k, textAlign: 'center'}}>
        <div style={{fontFamily: F.serif, fontSize: 34, color: col, letterSpacing: '0.05em', whiteSpace: 'nowrap'}}>{txt}</div>
      </div>,
    );

  if (layout === 'network') {
    const pos = labels.map((_, i) => {
      const a = (i / labels.length) * Math.PI * 2 + 0.3 + lt * 0.015;
      const r = 300 + 90 * Math.sin(i * 2.3);
      return {x: cx + Math.cos(a) * r * 1.35, y: cy + Math.sin(a) * r * 0.8};
    });
    // cross-connections appear over time: curiosity links distant domains
    for (let i = 0; i < pos.length; i++) {
      for (let j = i + 1; j < pos.length; j++) {
        if ((i * 7 + j * 3) % 4 !== 0) continue;
        const k = prog(lt, 2 + (i + j) * 0.25, 3 + (i + j) * 0.25, E.out);
        if (k <= 0) continue;
        els.push(<line key={`e${i}${j}`} x1={pos[i].x} y1={pos[i].y} x2={lerp(pos[i].x, pos[j].x, k)} y2={lerp(pos[i].y, pos[j].y, k)} stroke={C.goldMid} strokeWidth={1.2} opacity={0.55} />);
      }
      els.push(<line key={`c${i}`} x1={cx} y1={cy} x2={pos[i].x} y2={pos[i].y} stroke={C.steel} strokeWidth={1} opacity={0.5 * prog(lt, 0.4 + i * 0.12, 1 + i * 0.12)} />);
      els.push(<circle key={`n${i}`} cx={pos[i].x} cy={pos[i].y} r={6} fill={C.ash} opacity={prog(lt, 0.4 + i * 0.12, 1 + i * 0.12)} />);
      html.push(
        <div key={`l${i}`} style={{position: 'absolute', left: pos[i].x, top: pos[i].y + 26, transform: 'translateX(-50%)', opacity: prog(lt, 0.6 + i * 0.12, 1.2 + i * 0.12)}}>
          <Eyebrow color={C.ash}>{labels[i]}</Eyebrow>
        </div>,
      );
    }
    centre(p.center, prog(lt, 0.2, 1));
  }

  if (layout === 'tree') {
    const root = {x: 560, y: cy};
    centre('', 0);
    html.push(
      <div key="root" style={{position: 'absolute', left: root.x - 40, top: root.y - 22, transform: 'translateX(-100%)', opacity: prog(lt, 0.3, 1)}}>
        <div style={{fontFamily: F.serif, fontSize: 30, color: C.ash, whiteSpace: 'nowrap'}}>{p.center}</div>
      </div>,
    );
    els.push(<circle key="r" cx={root.x} cy={root.y} r={9} fill="none" stroke={C.ash} strokeWidth={2} opacity={prog(lt, 0.3, 1)} />);
    labels.forEach((lab, i) => {
      const y = cy + (i - 1) * 220;
      const mid = {x: 900, y};
      const k = prog(lt, 1 + i * 0.8, 2.2 + i * 0.8, E.inOut);
      els.push(<path key={`b${i}`} d={`M${root.x},${root.y} C${root.x + 250},${root.y} ${mid.x - 250},${y} ${mid.x},${y}`} fill="none" stroke={C.goldMid} strokeWidth={1.6} strokeDasharray={900} strokeDashoffset={900 * (1 - k)} />);
      els.push(<circle key={`m${i}`} cx={mid.x} cy={y} r={7} fill={C.gold} opacity={k} />);
      html.push(
        <div key={`ml${i}`} style={{position: 'absolute', left: mid.x + 26, top: y - 12, opacity: k}}>
          <Eyebrow color={C.bone}>{lab}</Eyebrow>
        </div>,
      );
      const k2 = prog(lt, 4.5 + i * 0.4, 5.6 + i * 0.4, E.inOut);
      els.push(<path key={`c${i}`} d={`M${mid.x + 330},${y} C${mid.x + 500},${y} ${1450},${cy} ${1600},${cy}`} fill="none" stroke={C.steel} strokeWidth={1.2} strokeDasharray={800} strokeDashoffset={800 * (1 - k2)} />);
    });
    const kL = prog(lt, 6.4, 7.4);
    els.push(<circle key="leaf" cx={1600} cy={cy} r={12} fill={C.gold} opacity={kL} />);
    html.push(
      <div key="leafl" style={{position: 'absolute', left: 1600, top: cy + 34, transform: 'translateX(-50%)', opacity: kL}}>
        <Eyebrow color={C.gold}>{p.leaf}</Eyebrow>
      </div>,
    );
  }

  if (layout === 'branches') {
    // every fork chooses one path; small choices compound into a direction
    const depth = 7;
    const drawn = prog(lt, 0.5, dur * 0.8, E.inOutSoft) * depth;
    let x = 240;
    let y = 820;
    for (let d = 0; d < depth; d++) {
      const k = clamp(drawn - d);
      if (k <= 0) break;
      const nx = x + 200;
      const up = y - 52 - d * 5;
      const dn = y + 52 + d * 5;
      els.push(<line key={`u${d}`} x1={x} y1={y} x2={lerp(x, nx, k)} y2={lerp(y, up, k)} stroke={C.gold} strokeWidth={2.2} />);
      els.push(<line key={`d${d}`} x1={x} y1={y} x2={lerp(x, nx, k)} y2={lerp(y, dn, k)} stroke={C.steel} strokeWidth={1.2} strokeDasharray="4 6" opacity={0.7} />);
      els.push(<circle key={`p${d}`} cx={x} cy={y} r={5} fill={C.bone} />);
      x = nx;
      y = up;
    }
    html.push(
      <div key="bl" style={{position: 'absolute', left: 120, bottom: 120, opacity: prog(lt, 2, 3)}}>
        <Eyebrow color={C.goldMid}>OPPORTUNITY COST · THE PATH NOT TAKEN</Eyebrow>
      </div>,
    );
  }

  if (layout === 'venn') {
    const k = prog(lt, 0.5, 3.5, E.inOut);
    const off = lerp(330, 150, k);
    els.push(<circle key="a" cx={cx - off} cy={cy} r={240} fill={C.steel} fillOpacity={0.12} stroke={C.ash} strokeWidth={1.4} />);
    els.push(<circle key="b" cx={cx + off} cy={cy} r={240} fill={C.steel} fillOpacity={0.12} stroke={C.ash} strokeWidth={1.4} />);
    html.push(
      <div key="la" style={{position: 'absolute', left: cx - off - 120, top: cy - 300, transform: 'translateX(-50%)'}}><Eyebrow color={C.ash}>{labels[0]}</Eyebrow></div>,
      <div key="lb" style={{position: 'absolute', left: cx + off + 120, top: cy - 300, transform: 'translateX(-50%)'}}><Eyebrow color={C.ash}>{labels[1]}</Eyebrow></div>,
    );
    centre(p.center, prog(lt, 3.2, 4.2), C.gold);
  }

  if (layout === 'value') {
    const k = prog(lt, 0.5, 1.6);
    labels.forEach((lab, i) => {
      const a = (i / labels.length) * Math.PI * 2 - Math.PI / 4;
      const x = cx + Math.cos(a) * 420;
      const y = cy + Math.sin(a) * 280;
      const flow = (lt * 0.35 + i * 0.25) % 1;
      els.push(<line key={`l${i}`} x1={cx} y1={cy} x2={x} y2={y} stroke={C.steel} strokeWidth={1} opacity={0.6 * k} />);
      els.push(<circle key={`f${i}`} cx={lerp(cx, x, flow)} cy={lerp(cy, y, flow)} r={5} fill={C.gold} opacity={k} />);
      els.push(<circle key={`back${i}`} cx={lerp(x, cx, (flow + 0.5) % 1)} cy={lerp(y, cy, (flow + 0.5) % 1)} r={3} fill={C.ash} opacity={0.7 * k} />);
      html.push(
        <div key={`v${i}`} style={{position: 'absolute', left: x, top: y + (y > cy ? 20 : -40), transform: 'translateX(-50%)', opacity: prog(lt, 1 + i * 0.4, 1.8 + i * 0.4)}}>
          <Eyebrow color={C.bone}>{lab}</Eyebrow>
        </div>,
      );
    });
    els.push(<circle key="you" cx={cx} cy={cy} r={60} fill="none" stroke={C.gold} strokeWidth={1.6} opacity={k} />);
    centre(p.center, k, C.gold);
    html.push(
      <div key="vq" style={{position: 'absolute', left: 0, right: 0, bottom: 110, display: 'flex', justifyContent: 'center'}}>
        <Words t={lt} at={dur * 0.5} text="What could I do that others would genuinely value?" size={34} color={C.bone} width={1200} align="center" font={F.serif} />
      </div>,
    );
  }

  if (layout === 'rings') {
    const outer: string[] = p.outer;
    const k = prog(lt, 0.4, 1.6, E.out);
    els.push(<circle key="o" cx={cx} cy={cy} r={360} fill="none" stroke={C.steel} strokeWidth={1} strokeDasharray="3 8" opacity={0.7 * k} />);
    els.push(<circle key="i" cx={cx} cy={cy} r={180} fill={C.gold} fillOpacity={0.06} stroke={C.goldMid} strokeWidth={1.6} opacity={prog(lt, 1.6, 2.6)} />);
    outer.forEach((lab, i) => {
      const a = (i / outer.length) * Math.PI * 2 - Math.PI / 2 + 0.4;
      html.push(
        <div key={`o${i}`} style={{position: 'absolute', left: cx + Math.cos(a) * 420, top: cy + Math.sin(a) * 330, transform: 'translate(-50%,-50%)', opacity: prog(lt, 0.6 + i * 0.3, 1.2 + i * 0.3)}}>
          <Eyebrow color={C.mute}>{lab}</Eyebrow>
        </div>,
      );
    });
    html.push(
      <div key="inner" style={{position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10, opacity: prog(lt, 2, 3)}}>
        <div style={{fontFamily: F.serif, fontSize: 30, color: C.gold}}>{p.center}</div>
        {labels.map((l) => (
          <Eyebrow key={l} color={C.bone}>{l}</Eyebrow>
        ))}
      </div>,
    );
    html.push(
      <div key="rl" style={{position: 'absolute', left: 120, top: 120, opacity: prog(lt, 1, 2)}}>
        <Eyebrow color={C.goldMid}>OWN WHAT YOU CAN INFLUENCE</Eyebrow>
      </div>,
    );
  }

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Ground lt={lt} ky={50} amt={0.14} />
      <Drift lt={lt} dur={dur} from={1.04} to={1.0}>
        <svg width={SW} height={SH} style={{position: 'absolute', inset: 0}}>
          {els}
        </svg>
        {html}
      </Drift>
      <Dust lt={lt} seed={`nd${layout}${labels[0] ?? ''}`} n={30} />
    </div>
  );
};
