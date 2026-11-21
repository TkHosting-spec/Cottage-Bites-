import React from 'react';
import {random} from 'remotion';
import T from './timeline.json';
import {C, E, F, H, W} from './theme';
import {clamp, DOOR, EDGES, kf, lapsAt, lerp, LOOP, loopRadius, NODES, nodeTime, prog, STATIONS, stationAngle, STOP_Y, toScreen} from './motion';

// ---------------------------------------------------------------- icons (guide-style line icons)
const Icon: React.FC<{name: string; size: number; color: string}> = ({name, size, color}) => {
  const p: Record<string, string> = {
    ACTION: 'M13 2 L4 14 H11 L10 22 L20 9 H13 Z',
    EXPERIENCE: 'M2 12 C5 6 9 4 12 4 C15 4 19 6 22 12 C19 18 15 20 12 20 C9 20 5 18 2 12 Z M12 9 A3 3 0 1 1 11.99 9',
    EVIDENCE: 'M4 12.5 L9.5 18 L20 6.5',
    BELIEF: 'M12 2 L20 5 V11 C20 16 16.5 20 12 22 C7.5 20 4 16 4 11 V5 Z',
    'GREATER ACTION': 'M6 13 L12 7 L18 13 M6 19 L12 13 L18 19',
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
      <path d={p[name]} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Check: React.FC<{p: number; size: number}> = ({p, size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flex: 'none'}}>
    <circle cx={12} cy={12} r={10.5} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray={66} strokeDashoffset={66 * (1 - clamp(p * 1.6))} transform="rotate(-90 12 12)" />
    <path d="M7 12.4 L10.6 16 L17.2 8.6" fill="none" stroke={C.blue} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={16} strokeDashoffset={16 * (1 - clamp((p - 0.45) * 2.2))} />
  </svg>
);

const Card: React.FC<{x: number; y: number; label: string; p: number; o?: number; scale?: number; glow?: number}> = ({x, y, label, p, o = 1, scale = 1, glow = 0}) => {
  const e = E.snap(clamp(p));
  if (p <= 0 || o <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${lerp(0.72, 1, e) * scale})`,
        opacity: clamp(p * 2.5) * o,
        filter: p < 1 ? `blur(${(1 - clamp(p * 1.4)) * 6}px)` : undefined,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 22px 14px 16px',
        borderRadius: 14,
        background: C.pale,
        boxShadow: `0 14px 34px rgba(8,24,80,0.12), 0 0 ${30 * glow}px rgba(8,104,200,${0.45 * glow})`,
        border: `1.5px solid rgba(8,104,200,${0.15 + 0.6 * glow})`,
        whiteSpace: 'nowrap',
      }}
    >
      <Check p={p} size={30} />
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 23, letterSpacing: '0.04em', color: C.navy}}>{label}</div>
    </div>
  );
};

// ---------------------------------------------------------------- the evidence space + the loop
export const Evidence: React.FC<{t: number}> = ({t}) => {
  if (t < T.s3.card - 0.05 || t > T.s5.collapse[1] + 0.3) return null;
  const [m0, m1] = T.s5.morph;
  const morph = prog(t, m0, m1, E.inOut);
  const [c0, c1] = T.s5.collapse;
  const collapse = prog(t, c0, c1, E.inOut);
  const bgK = prog(t, T.s3.lift[0], T.s3.lift[1], E.inOut) * (1 - prog(t, 60.6, 61.4));

  // card 0 rises out of the snapped line
  const sp = toScreen(T.s3.card, 540, STOP_Y);
  const rise = prog(t, T.s3.card, T.s3.card + 1.5, E.out);
  const c0x = 540;
  const c0y = lerp(sp.y - 30, NODES[0].y, rise);

  const L = lapsAt(t);
  const R = loopRadius(L);
  const stationPos = (i: number, r = R) => ({x: LOOP.cx + r * Math.cos(stationAngle(i)), y: LOOP.cy + r * Math.sin(stationAngle(i))});

  const nodes = NODES.map((n, i) => {
    const nt = nodeTime(i);
    const p = clamp((t - nt) / 0.55);
    let x = i === 0 && t < T.s4.nodeStart ? c0x : n.x;
    let y = i === 0 && t < T.s4.nodeStart ? c0y : n.y;
    // gentle breathing of the network
    const br = prog(t, T.s4.nodeStart, T.s4.nodeStart + 1);
    x += Math.sin(t * 0.7 + i * 1.3) * 5 * br;
    y += Math.cos(t * 0.6 + i * 0.9) * 5 * br;
    // morph onto the loop
    let tx: number;
    let ty: number;
    if (i < 5) {
      const s = stationPos(i, loopRadius(0));
      tx = s.x;
      ty = s.y;
    } else {
      const a = stationAngle(i - 5) + Math.PI / 5;
      tx = LOOP.cx + loopRadius(0) * Math.cos(a);
      ty = LOOP.cy + loopRadius(0) * Math.sin(a);
    }
    return {x: lerp(x, tx, morph), y: lerp(y, ty, morph), p, i};
  });

  const lastNode = NODES.map((_, i) => nodeTime(i)).filter((nt) => nt <= t).pop() ?? -9;
  const netGlow = Math.exp(-(t - lastNode) / 0.35);

  // edges (evidence flows between results)
  const edgeK = 1 - prog(t, m0, m0 + 1.0);
  const edges = EDGES.map(([a, b], k) => {
    const start = nodeTime(a) + 0.12;
    const d = prog(t, start, start + 0.4, E.out);
    if (d <= 0 || edgeK <= 0.001) return null;
    const A = nodes[a];
    const B = nodes[b];
    const ex = lerp(A.x, B.x, d);
    const ey = lerp(A.y, B.y, d);
    const flowP = ((t * 0.55 + random(`ef${k}`)) % 1);
    const fx = lerp(B.x, A.x, flowP);
    const fy = lerp(B.y, A.y, flowP);
    const thick = 1.6 + 1.6 * prog(t, start, T.s4.nodeEnd + 0.5);
    return (
      <g key={k} opacity={edgeK}>
        <line x1={A.x} y1={A.y} x2={ex} y2={ey} stroke={C.blue} strokeWidth={thick} opacity={0.55} />
        {d >= 1 && <circle cx={fx} cy={fy} r={4} fill={C.blue} opacity={0.75} />}
      </g>
    );
  });

  // ---- loop elements
  const loopK = prog(t, m0 + 0.6, m1, E.out) * (1 - collapse);
  const stationsK = prog(t, m0 + 1.0, m1 + 0.2, E.out) * (1 - prog(t, c0, c0 + 0.7));
  const lapSpeed = 0.2 + 2 * 0.0146 * Math.max(0, t - T.s5.lapStart);

  // ring → door morph points
  const doorTop = toScreen(61.0, 0, DOOR.bottom - DOOR.h).y;
  const doorBot = toScreen(61.0, 0, DOOR.bottom).y;
  const doorL = 540 - DOOR.w / 2;
  const doorR = 540 + DOOR.w / 2;
  const rectPoint = (u: number) => {
    // perimeter param u∈[0,1) starting at top-centre, clockwise
    const w = doorR - doorL;
    const h = doorBot - doorTop;
    const per = 2 * (w + h);
    let d = ((u % 1) + 1) % 1 * per;
    const segs: [number, number, number, number, number][] = [
      [w / 2, 540, doorTop, 1, 0],
      [h, doorR, doorTop, 0, 1],
      [w, doorR, doorBot, -1, 0],
      [h, doorL, doorBot, 0, -1],
      [w / 2, doorL, doorTop, 1, 0],
    ];
    for (const [len, x0, y0, dx, dy] of segs) {
      if (d <= len) return {x: x0 + dx * d, y: y0 + dy * d};
      d -= len;
    }
    return {x: 540, y: doorTop};
  };
  const ringPts: string[] = [];
  const NP = 120;
  for (let k = 0; k <= NP; k++) {
    const u = k / NP;
    const a = -Math.PI / 2 + u * Math.PI * 2;
    const cx = LOOP.cx + R * Math.cos(a);
    const cy = LOOP.cy + R * Math.sin(a);
    const rp = rectPoint(u);
    ringPts.push(`${lerp(cx, rp.x, collapse)},${lerp(cy, rp.y, collapse)}`);
  }

  // comet trail along the spiral
  const trail: React.ReactNode[] = [];
  if (t >= T.s5.lapStart && collapse < 1) {
    const segs = 70;
    for (let k = 0; k < segs; k++) {
      const l0 = L - 0.75 * (1 - k / segs);
      const l1 = L - 0.75 * (1 - (k + 1) / segs);
      if (l1 < 0) continue;
      const a0 = -Math.PI / 2 + l0 * Math.PI * 2;
      const a1 = -Math.PI / 2 + l1 * Math.PI * 2;
      const r0 = loopRadius(Math.max(0, l0));
      const r1 = loopRadius(l1);
      trail.push(
        <line key={k} x1={LOOP.cx + r0 * Math.cos(a0)} y1={LOOP.cy + r0 * Math.sin(a0)} x2={LOOP.cx + r1 * Math.cos(a1)} y2={LOOP.cy + r1 * Math.sin(a1)} stroke={C.blue} strokeWidth={2 + 6 * (k / segs)} strokeLinecap="round" opacity={(k / segs) * 0.9 * (1 - collapse)} />,
      );
    }
  }
  const headA = -Math.PI / 2 + L * Math.PI * 2;
  const head = {x: LOOP.cx + R * Math.cos(headA), y: LOOP.cy + R * Math.sin(headA)};
  const conf = Math.round(kf(t, [m1, 59.4], [64, 100]));

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* the clean evidence space (guide white) */}
      <div style={{position: 'absolute', inset: 0, opacity: bgK, background: `radial-gradient(ellipse 80% 55% at 50% 45%, #FFFFFF 0%, ${C.ice} 60%, #E6EEF7 100%)`}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: bgK}}>
        {new Array(13).fill(0).map((_, i) =>
          new Array(23).fill(0).map((__, j) => <circle key={`${i}-${j}`} cx={60 + i * 80} cy={60 + j * 80} r={1.4} fill={C.mist} opacity={0.55} />),
        )}
      </svg>

      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {edges}
        {loopK > 0.001 && (
          <g opacity={loopK}>
            {/* living orbit: dashed flow, faint previous laps */}
            <circle cx={LOOP.cx} cy={LOOP.cy} r={R} fill="none" stroke={C.pale2} strokeWidth={10} opacity={0.6} />
            <circle cx={LOOP.cx} cy={LOOP.cy} r={R} fill="none" stroke={C.blue} strokeWidth={2} strokeDasharray="4 14" strokeDashoffset={-t * 60} opacity={0.6} />
            {[1, 2, 3].map((k) => (L - k > 0 ? <circle key={k} cx={LOOP.cx} cy={LOOP.cy} r={loopRadius(L - k)} fill="none" stroke={C.mist} strokeWidth={1} opacity={0.5 / k} /> : null))}
            {/* direction chevrons between stations */}
            {STATIONS.map((_, i) => {
              const a = stationAngle(i) + Math.PI / 5;
              const x = LOOP.cx + R * Math.cos(a);
              const y = LOOP.cy + R * Math.sin(a);
              const ang = (a * 180) / Math.PI + 90;
              return <path key={i} d="M-9,-8 L5,0 L-9,8" fill="none" stroke={C.blue} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${ang - 90})`} />;
            })}
            {/* orbiting particles: the system is alive */}
            {new Array(28).fill(0).map((_, k) => {
              const a = -Math.PI / 2 + (k / 28) * Math.PI * 2 + t * (0.25 + random(`op${k}`) * 0.3);
              const rr = R + (random(`or${k}`) - 0.5) * 34;
              return <circle key={`p${k}`} cx={LOOP.cx + rr * Math.cos(a)} cy={LOOP.cy + rr * Math.sin(a)} r={1.6 + random(`os${k}`) * 1.6} fill={C.blue} opacity={0.35} />;
            })}
            {/* centre: confidence reading with guide-style progress ring */}
            <circle cx={LOOP.cx} cy={LOOP.cy} r={112} fill="none" stroke={C.pale} strokeWidth={14} />
            <circle cx={LOOP.cx} cy={LOOP.cy} r={112} fill="none" stroke={C.blue} strokeWidth={14} strokeDasharray={2 * Math.PI * 112} strokeDashoffset={2 * Math.PI * 112 * (1 - conf / 100)} transform={`rotate(-90 ${LOOP.cx} ${LOOP.cy})`} strokeLinecap="round" />
          </g>
        )}
        {trail}
        {t >= T.s5.lapStart && collapse < 1 && (
          <g opacity={1 - collapse}>
            <circle cx={head.x} cy={head.y} r={26} fill={C.blue} opacity={0.18} />
            <circle cx={head.x} cy={head.y} r={9} fill={C.blue} />
            <circle cx={head.x} cy={head.y} r={4} fill="#FFFFFF" />
          </g>
        )}
        {collapse > 0 && <polyline points={ringPts.join(' ')} fill="none" stroke={C.blue} strokeWidth={lerp(2, 3, collapse)} opacity={1} />}
      </svg>

      {/* centre readout */}
      {loopK > 0.01 && (
        <div style={{position: 'absolute', left: LOOP.cx - 150, top: LOOP.cy - 62, width: 300, textAlign: 'center', opacity: loopK}}>
          <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 18, letterSpacing: '0.3em', color: C.slate, paddingLeft: '0.3em'}}>CONFIDENCE</div>
          <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 76, color: C.navy, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums'}}>{conf}%</div>
        </div>
      )}

      {/* evidence cards (scene 4) */}
      {nodes.map((n) => (
        <Card key={n.i} x={n.x} y={n.y} label={NODES[n.i].label} p={n.p} o={1 - prog(t, m0 + 0.5, m0 + 1.4)} scale={lerp(1, 0.6, morph)} glow={n.i === NODES.findIndex((_, j) => nodeTime(j) === lastNode) ? netGlow : 0} />
      ))}

      {/* stations of the loop (scene 5) */}
      {stationsK > 0.001 &&
        STATIONS.map((name, i) => {
          const s = stationPos(i);
          const f = (((L - i / 5) % 1) + 1) % 1;
          const pulse = t >= T.s5.lapStart && L >= i / 5 ? Math.exp(-f * 14) : 0;
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: s.x,
                top: s.y,
                transform: `translate(-50%, -50%) scale(${1 + pulse * 0.08})`,
                opacity: stationsK,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 20px 12px 12px',
                borderRadius: 999,
                background: pulse > 0.1 ? '#FFFFFF' : C.pale,
                border: `2px solid ${C.blue}`,
                boxShadow: `0 10px 28px rgba(8,24,80,0.14), 0 0 ${40 * pulse}px rgba(8,104,200,${0.6 * pulse})`,
                whiteSpace: 'nowrap',
              }}
            >
              <div style={{width: 40, height: 40, borderRadius: 20, background: pulse > 0.1 ? C.blue : '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name={name} size={24} color={pulse > 0.1 ? '#FFFFFF' : C.blue} />
              </div>
              <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 22, letterSpacing: '0.08em', color: C.navy}}>{name}</div>
            </div>
          );
        })}
      <div style={{display: 'none'}}>{lapSpeed}</div>
    </div>
  );
};
