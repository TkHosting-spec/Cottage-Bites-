import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Easing, interpolate} from 'remotion';

/**
 * AUTOPILOT IS BUILDING YOUR LIFE — 70 s, 9:16, glow-genre motion graphics in the Daily Habits & Routines guide identity
 * (current brand edition): page #0A0C14, cards #182840 with periwinkle outlines, accent #6090F0 / #98B8F8, pale #E0E8F8,
 * bold grotesque headings (Barlow), progress rings, numbered timeline circles, highlighted phrases, sunrise/mountain/stair imagery.
 * One metaphor: a track. The orb rides a closed loop on autopilot; repetition deepens the groove; the switch is thrown; it leaves
 * the loop on a new line. No human figures (project rule). `branded` adds the Tk♛ watermark and a 3 s crown card (off by default:
 * the brief asks for no logos or end card).
 */
import WARP from './warp.json';
/** Re-timed to the faster (1.12x) voiceover: scene timings below stay on the original 70 s clock and toOrig() maps real
 *  time onto it; BEATS (sentence starts in the voice) drive a quick camera punch so something moves every ~2 s. */
export const AP_SECONDS = Math.round(WARP.duration * 60) / 60;
const KN = WARP.knots as [number, number][];
const BEATS = WARP.beats as number[];
const toOrig = (tn: number) => { let i = 0; while (i < KN.length - 2 && KN[i + 1][1] <= tn) i++; const [o0, n0] = KN[i], [o1, n1] = KN[i + 1]; return o0 + ((tn - n0) / (n1 - n0)) * (o1 - o0); };
/** a new framing on every beat: like a cut to a different camera angle, so no composition holds longer than ~2 s */
const framing = (tn: number) => {
  let i = -1; while (i < BEATS.length - 1 && BEATS[i + 1] <= tn) i++;
  const f = (k: number) => (k < 0 ? {dx: 0, dy: 0, dz: 1} : {dx: (hash(k * 7.3) - 0.5) * 170, dy: (hash(k * 3.1) - 0.5) * 220, dz: 1 + hash(k * 5.7) * 0.22});
  const A = f(i - 1), B = f(i), k = i < 0 ? 1 : inOut(clamp((tn - BEATS[i]) / 0.28));
  return {dx: lerp(A.dx, B.dx, k), dy: lerp(A.dy, B.dy, k), dz: lerp(A.dz, B.dz, k)};
};
const punch = (tn: number) => BEATS.reduce((a, b) => { const d = tn - b; return d >= 0 && d < 0.6 ? Math.max(a, Math.sin(Math.min(1, d / 0.12) * Math.PI / 2) * Math.exp(-d * 6)) : a; }, 0);
const W = 1080;
const H = 1920;
const F = '"Barlow", "Outfit", Helvetica, Arial, sans-serif';
const C = {bg: '#090B12', bg2: '#0D1120', card: '#182840', card2: '#1E3050', line: '#2B3D62', blue: '#6090F0', blue2: '#98B8F8', pale: '#E0E8F8', mute: '#8A9BBE', dim: '#3A4A6E', warm: '#DDE6FA'};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const snap = Easing.bezier(0.3, 1.5, 0.5, 1);
const lin = (x: number) => x;
const p = (t: number, a: number, b: number, e: (x: number) => number = out) => e(clamp((t - a) / (b - a)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const kf = (t: number, xs: number[], ys: number[], e: (x: number) => number = inOut) => interpolate(t, xs, ys, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const range = (n: number) => Array.from({length: n}, (_, i) => i);
const win = (t: number, a: number, b: number, f = 0.4) => p(t, a, a + f) * (1 - p(t, b - f, b));

const Tx: React.FC<{x: number; y: number; s: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; ls?: number; o?: number; glow?: boolean; children: React.ReactNode}> = ({x, y, s, w = 600, c = C.pale, a = 'middle', ls = 0, o = 1, glow, children}) => (
  <text x={x} y={y} fontFamily={F} fontSize={s} fontWeight={w} fill={c} textAnchor={a} letterSpacing={ls} opacity={o} filter={glow ? 'url(#apS)' : undefined}>{children}</text>
);
const Pill: React.FC<{x: number; y: number; text: string; o?: number; blue?: boolean; s?: number}> = ({x, y, text, o = 1, blue, s = 26}) => {
  const w = text.length * s * 0.6 + 64;
  return o <= 0 ? null : (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * o})`}>
      <rect x={-w / 2} y={-s} width={w} height={s * 2} rx={s} fill={blue ? C.blue : C.pale} filter="url(#ap)" />
      <Tx x={0} y={s * 0.36} s={s} w={700} c={blue ? '#fff' : C.bg} ls={s * 0.08}>{text}</Tx>
    </g>
  );
};
/** guide card: navy panel, periwinkle outline */
const Card: React.FC<{x: number; y: number; w: number; h: number; o?: number; hot?: boolean; children?: React.ReactNode}> = ({x, y, w, h, o = 1, hot, children}) => o <= 0 ? null : (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={18} fill={C.card} stroke={hot ? C.blue2 : C.blue} strokeWidth={hot ? 3 : 2} filter={hot ? 'url(#ap)' : undefined} />
    {children}
  </g>
);
/** guide progress ring */
const Ring: React.FC<{x: number; y: number; r: number; k: number; label: string; value: string; o?: number}> = ({x, y, r, k, label, value, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="none" stroke={C.line} strokeWidth={10} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={C.blue2} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * r * clamp(k)} ${2 * Math.PI * r}`} transform={`rotate(-90 ${x} ${y})`} filter="url(#ap)" />
    <Tx x={x} y={y + r * 0.2} s={r * 0.5} w={700}>{value}</Tx>
    <Tx x={x} y={y + r + 50} s={22} w={600} c={C.mute} ls={4}>{label}</Tx>
  </g>
);
const Orb: React.FC<{x: number; y: number; t: number; s?: number; o?: number; trail?: number}> = ({x, y, t, s = 1, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill="url(#apHalo)" />
    <circle r={38 + Math.sin(t * 6) * 1.5} fill="url(#apOrb)" filter="url(#ap)" />
  </g>
);
const Icon: React.FC<{k: string; x: number; y: number; s?: number; c?: string; o?: number}> = ({k, x, y, s = 1, c = C.pale, o = 1}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 3 / s, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const sh: Record<string, React.ReactNode> = {
    alarm: <><circle r={18} {...st} /><path d="M0,-9 V0 L7,5 M-16,-18 L-22,-12 M16,-18 L22,-12 M-12,16 L-16,22 M12,16 L16,22" {...st} /></>,
    phone: <><rect x={-13} y={-22} width={26} height={44} rx={5} {...st} /><path d="M-4,16 H4" {...st} /></>,
    task: <><rect x={-18} y={-22} width={36} height={44} rx={4} {...st} /><path d="M-10,-10 H10 M-10,-2 H10 M-10,6 H4" {...st} /></>,
    bell: <><path d="M-14,10 V-2 A14,14 0 0 1 14,-2 V10 L18,14 H-18 Z" {...st} /><path d="M-4,18 A4,4 0 0 0 4,18" {...st} /></>,
    moon: <path d="M8,-18 A18,18 0 1 0 18,8 A14,14 0 1 1 8,-18 Z" {...st} />,
    sun: <><circle r={10} {...st} /><path d="M0,-20 V-15 M0,15 V20 M-20,0 H-15 M15,0 H20 M-14,-14 L-11,-11 M11,11 L14,14 M-14,14 L-11,11 M11,-11 L14,-14" {...st} /></>,
    book: <><path d="M-20,-14 Q-10,-18 0,-12 Q10,-18 20,-14 V16 Q10,12 0,18 Q-10,12 -20,16 Z M0,-12 V18" {...st} /></>,
    run: <><circle cx={4} cy={-16} r={5} {...st} /><path d="M-12,20 L-4,6 L6,10 L12,20 M-10,-4 L2,-8 L10,0" {...st} /></>,
    focus: <><circle r={18} {...st} /><circle r={9} {...st} /><circle r={2} fill={c} /></>,
    flag: <><path d="M-12,22 V-22 M-12,-20 H14 L8,-12 L14,-4 H-12" {...st} /></>,
  };
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} filter="url(#ap)">{sh[k]}</g>;
};
/** rail: double line with sleepers along a polyline/curve given as points */
const Rail: React.FC<{pts: [number, number][]; o?: number; hot?: boolean; w?: number}> = ({pts, o = 1, hot, w = 1}) => {
  if (pts.length < 2) return null;
  const d = 'M' + pts.map((q) => q.join(',')).join(' L');
  const sleepers = pts.filter((_, i) => i % 3 === 0).map((q, i) => {
    const j = Math.min(pts.length - 1, pts.indexOf(q) + 1), q2 = pts[j], dx = q2[0] - q[0], dy = q2[1] - q[1], L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * 26, ny = dx / L * 26;
    return <line key={i} x1={q[0] - nx} y1={q[1] - ny} x2={q[0] + nx} y2={q[1] + ny} stroke={C.line} strokeWidth={6} />;
  });
  return (
    <g opacity={o}>
      {sleepers}
      <path d={d} fill="none" stroke={hot ? C.blue2 : C.blue} strokeWidth={6 * w} strokeLinejoin="round" filter="url(#ap)" />
      <path d={d} fill="none" stroke={hot ? C.pale : C.blue2} strokeWidth={1.6 * w} strokeLinejoin="round" opacity={0.7} />
    </g>
  );
};
const loopPts = (cx: number, cy: number, rx: number, ry: number, n = 96, a0 = 0, a1 = Math.PI * 2): [number, number][] => range(n + 1).map((i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

/* ---------------- starfield (house signature) ---------------- */
const STARS = range(220).map((i) => ({x: hash(i * 1.7), y: hash(i * 3.3), z: 0.15 + hash(i * 5.9) * 0.85, r: 0.6 + hash(i * 7.1) * 1.7, ph: hash(i * 9.3) * 6.28, sp: hash(i * 2.2) > 0.94, blue: hash(i * 4.4) > 0.85}));
const Starfield: React.FC<{t: number; cx: number; cy: number}> = ({t, cx, cy}) => (
  <g>{STARS.map((s, i) => {
    const x = (((s.x * W * 3 - cx * s.z * 0.3) % (W * 1.2)) + W * 1.2) % (W * 1.2) - W * 0.1;
    const y = (((s.y * H * 1.6 - cy * s.z * 0.22) % (H * 1.1)) + H * 1.1) % (H * 1.1) - H * 0.05;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (0.8 + s.z * 1.6) + s.ph)), col = s.blue ? C.blue2 : C.pale, r = s.r * (0.6 + s.z);
    if (s.sp) { const q = r * 4.5 * (0.7 + 0.3 * tw); return <path key={i} d={`M${x},${y - q} L${x + q * .18},${y} L${x},${y + q} L${x - q * .18},${y} Z M${x - q},${y} L${x},${y + q * .18} L${x + q},${y} L${x},${y - q * .18} Z`} fill={col} opacity={tw * 0.85} />; }
    return <circle key={i} cx={x} cy={y} r={r} fill={col} opacity={tw * (0.22 + s.z * 0.55)} />;
  })}</g>
);

/* ---------------- world layout + camera ---------------- */
const SX = {A: 0, B: 1700, C: 6200, D: 7800, E: 9400, F: 11000};
const LOOP = {cx: 540, cy: 1000, rx: 330, ry: 330};
const CAM: [number, number, number, number][] = [
  [0, 540, 1000, 2.1], [2.6, 540, 1000, 1.3], [6.0, 540, 980, 0.98], [8.7, 540, 980, 0.96],
  [9.6, SX.B + 300, 980, 1.1], [18.6, SX.B + 3100, 980, 1.1],
  [19.4, SX.C + 540, 900, 1.0], [29.6, SX.C + 540, 880, 1.04],
  [30.4, SX.D + 540, 960, 1.15], [40.6, SX.D + 540, 960, 0.98],
  [41.4, SX.E + 540, 940, 1.05], [51.6, SX.E + 540, 940, 1.05],
  [52.4, SX.F + 540, 960, 1.0], [62.4, SX.F + 540, 940, 1.04],
  [62.9, 6000, 940, 0.2], [63.5, 540, 960, 0.9], [66.0, 540, 860, 0.98], [70, 540, 800, 1.04],
];
const camAt = (t: number) => { let i = 0; while (i < CAM.length - 2 && CAM[i + 1][0] <= t) i++; const [t0, x0, y0, z0] = CAM[i], [t1, x1, y1, z1] = CAM[i + 1], k = inOut(clamp((t - t0) / (t1 - t0))); return {x: lerp(x0, x1, k), y: lerp(y0, y1, k), z: lerp(z0, z1, k)}; };

/* ============ scene A + G: the loop (opening and return) ============ */
const STOPS = [['alarm', 'WAKE + SCROLL'], ['task', 'DELAY'], ['bell', 'DISTRACT'], ['phone', 'SCROLL AGAIN'], ['moon', 'LATE NIGHT']] as const;
const SceneLoop: React.FC<{t: number}> = ({t}) => {
  const final = t > 62.5;
  const loopSpeed = final ? 0 : kf(t, [0, 3, 8], [2.4, 1.2, 0.9], lin);
  const laps = t * loopSpeed * 0.45;
  const ang = final ? -Math.PI / 2 : laps * Math.PI * 2 - Math.PI / 2;
  // final: the switch throws and the orb leaves on a new rising line
  const sw = p(t, 64.2, 65.0, snap), go = p(t, 65.2, 69.2, inOut);
  const exitPts: [number, number][] = range(40).map((i) => { const u = i / 39; return [LOOP.cx + Math.pow(u, 1.6) * 260, LOOP.cy - LOOP.ry - u * 820]; });
  const op = final ? exitPts[Math.min(39, Math.floor(go * 39))] : [LOOP.cx + Math.cos(ang) * LOOP.rx, LOOP.cy + Math.sin(ang) * LOOP.ry];
  const lit = final ? 1 - go * 0.6 : 1;
  return (
    <g>
      {final && <g opacity={p(t, 63.4, 64.4)}>
        <g transform="translate(0 200)"><circle cx={800} cy={60} r={330} fill="url(#apSun)" opacity={0.25 + go * 0.75} />
        <path d="M-200,380 L160,60 L300,170 L540,-80 L760,150 L900,40 L1280,380 Z" fill="url(#apMtn)" opacity={0.9} /></g>
        <Rail pts={exitPts} hot o={sw} w={1.15} />
      </g>}
      <Rail pts={loopPts(LOOP.cx, LOOP.cy, LOOP.rx, LOOP.ry)} o={lit} />
      {STOPS.map(([k, l], i) => {
        const a = -Math.PI / 2 + (i + 0.5) / STOPS.length * Math.PI * 2, x = LOOP.cx + Math.cos(a) * (LOOP.rx + 125), y = LOOP.cy + Math.sin(a) * (LOOP.ry + 125);
        const o = (final ? 1 - p(t, 64.6, 65.6) : p(t, 2.6 + i * 0.3, 3.1 + i * 0.3)) * 1;
        const near = !final && Math.abs(((ang + Math.PI / 2) % (Math.PI * 2)) - (i + 0.5) / STOPS.length * Math.PI * 2) < 0.35;
        return <g key={l} opacity={o}><circle cx={x} cy={y} r={58} fill={C.card} stroke={near ? C.blue2 : C.blue} strokeWidth={near ? 4 : 2} filter={near ? 'url(#ap)' : undefined} /><Icon k={k} x={x} y={y} s={1.3} c={near ? C.blue2 : C.pale} /><Tx x={x} y={y + 96} s={20} w={700} c={C.mute} ls={3}>{l}</Tx></g>;
      })}
      {/* the points: a switch at the top of the loop */}
      <g transform={`translate(${LOOP.cx} ${LOOP.cy - LOOP.ry})`} opacity={final ? p(t, 63.6, 64.2) : 0}>
        <rect x={-56} y={-40} width={112} height={80} rx={14} fill={C.card} stroke={C.blue2} strokeWidth={3} filter="url(#ap)" />
        <line x1={0} y1={22} x2={lerp(-30, 30, sw)} y2={-24} stroke={C.pale} strokeWidth={8} strokeLinecap="round" />
      </g>
      {!final && range(10).map((j) => { const aa = ang - (j + 1) * 0.06 * loopSpeed; return <circle key={j} cx={LOOP.cx + Math.cos(aa) * LOOP.rx} cy={LOOP.cy + Math.sin(aa) * LOOP.ry} r={30 - j * 2.4} fill={C.blue2} opacity={0.35 * (1 - j / 10)} />; })}
      <Orb x={op[0]} y={op[1]} t={t} />
      {/* autopilot badge in the middle of the loop */}
      <g opacity={final ? 1 - p(t, 63.6, 64.2) : p(t, 0.3, 1.0)} transform={`translate(${LOOP.cx} ${LOOP.cy})`}>
        <rect x={-150} y={-60} width={300} height={120} rx={60} fill={C.card} stroke={C.blue} strokeWidth={2} />
        <circle cx={-90} cy={0} r={14} fill={C.blue2} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3))} filter="url(#ap)" />
        <Tx x={20} y={12} s={34} w={700} ls={4}>AUTO</Tx>
      </g>
    </g>
  );
};

/* ============ scene B: the daily pattern (a day along the track) ============ */
const DAY = [
  {x: 300, t: 9.6, icon: 'alarm', time: '06:47', label: 'Alarm. Phone. 40 minutes gone.'},
  {x: 900, t: 11.6, icon: 'phone', time: '07:30', label: 'Scroll before getting up'},
  {x: 1500, t: 13.3, icon: 'task', time: '09:15', label: 'Important task: LATER'},
  {x: 2100, t: 15.0, icon: 'bell', time: '14:40', label: 'Work gets hard → distraction'},
  {x: 2700, t: 16.6, icon: 'moon', time: '01:12', label: 'Bed late. Tomorrow suffers.'},
];
const SceneB: React.FC<{t: number}> = ({t}) => {
  const ox = kf(t, [9.6, 18.6], [300, 3100], lin);
  return (
    <g>
      <Rail pts={range(70).map((i) => [-200 + i * 54, 1180])} />
      {DAY.map((d, i) => {
        const o = p(t, d.t - 0.4, d.t + 0.2), hot = Math.abs(ox - d.x) < 260;
        return (
          <g key={d.time} opacity={o}>
            <line x1={d.x} y1={1180} x2={d.x} y2={1010} stroke={hot ? C.blue2 : C.line} strokeWidth={3} />
            <Card x={d.x - 230} y={640} w={460} h={360} hot={hot}>
              <Tx x={d.x - 196} y={706} s={30} w={700} c={C.blue2} a="start" ls={2}>{d.time}</Tx>
              <Icon k={d.icon} x={d.x} y={810} s={2.6} c={hot ? C.blue2 : C.pale} />
              <Tx x={d.x} y={930} s={28} w={600}>{d.label}</Tx>
              {d.icon === 'task' && hot && range(3).map((j) => <Tx key={j} x={d.x + 150} y={760 + j * 36} s={20} w={700} c={C.mute} o={p(t, d.t + 0.3 + j * 0.3, d.t + 0.5 + j * 0.3)}>LATER</Tx>)}
            </Card>
          </g>
        );
      })}
      <Orb x={ox} y={1180} t={t} s={0.8} />
    </g>
  );
};

/* ============ scene C: the contradiction ============ */
const SceneC: React.FC<{t: number}> = ({t}) => {
  const up = p(t, 20.4, 22.0, inOut), loopK = p(t, 24.6, 27.0, inOut);
  const lap = (t - 25.6) * 0.6;
  const a = lap * Math.PI * 2 + Math.PI / 2;
  return (
    <g>
      <g transform="translate(0 260)"><path d="M140,760 L360,420 L470,520 L640,260 L860,560 L960,760 Z" fill="url(#apMtn)" />
      <Icon k="flag" x={650} y={230} s={2.2} c={C.blue2} /></g>
      {/* intended path: dashed line up the mountain */}
      <path d={`M540,1500 C540,1250 600,1000 ${lerp(540, 650, up)},${lerp(1500, 550, up)}`} fill="none" stroke={C.blue2} strokeWidth={4} strokeDasharray="14 14" opacity={up} filter="url(#ap)" />
      <Tx x={760} y={1120} s={22} w={700} c={C.blue2} ls={4} o={up}>WHERE YOU WANT TO GO</Tx>
      {/* actual track: bends back into a loop at the bottom */}
      <Rail pts={[...range(20).map((i) => [540, 1700 - i * 12] as [number, number]), ...loopPts(540, 1340, 200, 160, 64, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * loopK)]} o={p(t, 24.2, 24.8)} />
      <Orb x={loopK > 0.99 ? 540 + Math.cos(a) * 200 : 540} y={loopK > 0.99 ? 1340 + Math.sin(a) * 160 : lerp(1700, 1500, p(t, 24.4, 25.4))} t={t} s={0.8} />
      <Tx x={540} y={1610} s={22} w={700} c={C.mute} ls={4} o={p(t, 26.4, 27.0)}>WHERE YOUR HABITS GO</Tx>
    </g>
  );
};

/* ============ scene D: repetition (the groove deepens into a pattern) ============ */
const SceneD: React.FC<{t: number}> = ({t}) => {
  const reps = p(t, 30.6, 40.0, (x) => x * x) * 60;
  const n = Math.floor(reps);
  const petal = (k: number) => range(73).map((i) => { const u = i / 72 * Math.PI * 2; const r = 330 * Math.sin(u * 0.5 + 0.02); const rot = k * 0.31; return [540 + Math.cos(u + rot) * r * 0.9, 900 + Math.sin(u + rot) * r * 0.9] as [number, number]; });
  const autoK = p(t, 30.6, 40.2, lin);
  return (
    <g>
      {range(Math.min(n, 60)).map((k) => <path key={k} d={'M' + petal(k).map((q) => q.join(',')).join(' L')} fill="none" stroke={k === n - 1 ? C.pale : C.blue} strokeWidth={k === n - 1 ? 4 : 1.6} opacity={k === n - 1 ? 1 : 0.35 + 0.4 * (k / 60)} filter={k === n - 1 ? 'url(#ap)' : undefined} />)}
      <circle cx={540} cy={900} r={30} fill="url(#apOrb)" filter="url(#ap)" />
      <Ring x={300} y={1460} r={110} k={lerp(1, 0.08, autoK)} value={`${Math.round(lerp(100, 8, autoK))}%`} label="EFFORT NEEDED" />
      <Ring x={780} y={1460} r={110} k={autoK * 0.96} value={`${Math.round(autoK * 96)}%`} label="AUTOMATIC" />
      <Pill x={540} y={1760} text={autoK < 0.6 ? 'A DECISION' : 'A ROUTINE'} blue={autoK >= 0.6} o={p(t, 31, 31.6) * (1 - p(t, 40.4, 40.9))} />
    </g>
  );
};

/* ============ scene E: the intervention ============ */
const SceneE: React.FC<{t: number}> = ({t}) => {
  const off = p(t, 41.8, 42.6, snap);
  const lens = kf(t, [45.4, 51.2], [-260, 260]);
  const labels = ['Phone by the bed', 'No plan for the morning', 'Tasks without a start time', 'Screens until 1am'];
  return (
    <g>
      {/* the autopilot switch */}
      <g transform="translate(540 600)">
        <rect x={-210} y={-90} width={420} height={180} rx={90} fill={C.card} stroke={off > 0.5 ? C.pale : C.blue} strokeWidth={3} filter="url(#ap)" />
        <circle cx={lerp(110, -110, off)} cy={0} r={66} fill={off > 0.5 ? C.pale : C.blue2} filter="url(#ap)" />
        <Tx x={lerp(-80, 80, off)} y={14} s={38} w={800} c={off > 0.5 ? C.pale : C.blue2} ls={3}>{off > 0.5 ? 'OFF' : 'AUTO'}</Tx>
      </g>
      <Tx x={540} y={430} s={24} w={700} c={C.mute} ls={5}>AUTOPILOT</Tx>
      {/* examine the ordinary day */}
      {labels.map((l, i) => { const y = 980 + i * 150, o = p(t, 44.9 + i * 0.25, 45.4 + i * 0.25); const inLens = Math.abs(y - (1205 + lens)) < 110; return (
        <Card key={l} x={150} y={y - 55} w={780} h={110} o={o} hot={inLens}>
          <circle cx={220} cy={y} r={24} fill="none" stroke={C.blue2} strokeWidth={3} />
          <Tx x={220} y={y + 9} s={24} w={700} c={C.blue2}>{i + 1}</Tx>
          <Tx x={270} y={y + 10} s={30} w={inLens ? 700 : 500} a="start" c={inLens ? C.pale : C.mute}>{l}</Tx>
        </Card>
      ); })}
      <g transform={`translate(860 ${1205 + lens})`} opacity={p(t, 45.2, 45.8)}>
        <circle r={86} fill="none" stroke={C.pale} strokeWidth={6} filter="url(#ap)" />
        <line x1={60} y1={60} x2={130} y2={130} stroke={C.pale} strokeWidth={12} strokeLinecap="round" />
      </g>
      <Pill x={540} y={1700} text="WHAT IS YOUR DAY TEACHING YOU?" s={24} o={win(t, 47.8, 51.6)} />
    </g>
  );
};

/* ============ scene F: the new direction (redesign) ============ */
const NEW = [['sun', '06:30', 'Wake, phone stays in the kitchen'], ['run', '06:45', 'Move for 10 minutes'], ['task', '07:15', 'Top 3 priorities written'], ['focus', '09:00', '60-minute focus block'], ['book', '21:30', 'Read 5 pages'], ['moon', '22:30', 'Lights out']] as const;
const SceneF: React.FC<{t: number}> = ({t}) => {
  const order = p(t, 53.4, 56.0, inOut);
  return (
    <g>
      {/* distractions collapse out of the way */}
      {range(18).map((i) => { const x0 = 140 + hash(i) * 800, y0 = 520 + hash(i + 9) * 1100; const x = lerp(x0, 1100 + i * 20, order), y = lerp(y0, 300 + i * 40, order); return <g key={i} opacity={1 - order}><circle cx={x} cy={y} r={30} fill={C.card} stroke={C.dim} strokeWidth={2} /><Icon k={i % 2 ? 'bell' : 'phone'} x={x} y={y} s={0.8} c={C.mute} /></g>; })}
      <Pill x={540} y={420} text="REMOVE THE FRICTION" o={win(t, 52.6, 56.0)} />
      {/* new routine on the guide's numbered timeline */}
      <line x1={190} y1={600} x2={190} y2={lerp(600, 1580, p(t, 55.6, 60.0, lin))} stroke={C.blue} strokeWidth={3} filter="url(#ap)" />
      {NEW.map(([k, tm, l], i) => { const y = 620 + i * 190, at = 55.8 + i * 0.7, o = p(t, at, at + 0.4), done = p(t, at + 0.5, at + 0.8, snap); return (
        <g key={tm} opacity={o} transform={`translate(${(1 - o) * 30} 0)`}>
          <circle cx={190} cy={y} r={30} fill={done > 0.5 ? C.blue : C.bg} stroke={C.blue2} strokeWidth={3} filter="url(#ap)" />
          {done > 0.5 ? <path d={`M${178},${y} l9,9 l15,-17`} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" /> : <Tx x={190} y={y + 9} s={24} w={700} c={C.blue2}>{i + 1}</Tx>}
          <Card x={250} y={y - 70} w={680} h={140}>
            <Icon k={k} x={320} y={y} s={1.4} c={C.blue2} />
            <Tx x={380} y={y - 12} s={24} w={700} c={C.blue2} a="start" ls={2}>{tm}</Tx>
            <Tx x={380} y={y + 28} s={30} w={600} a="start">{l}</Tx>
          </Card>
        </g>
      ); })}
      <Ring x={810} y={1780} r={70} k={p(t, 58.0, 62.4, lin)} value={`${Math.round(p(t, 58.0, 62.4, lin) * 30)}`} label="DAYS" o={p(t, 57.6, 58.2)} />
    </g>
  );
};

const World: React.FC<{t: number}> = ({t}) => {
  const vis = (a: number, b: number) => t > a - 1.4 && t < b + 1.4;
  return (
    <>
      {(t < 10.2 || t > 62.4) && <g opacity={t < 10 ? 1 - p(t, 9.0, 9.8) : p(t, 62.8, 63.4)}><SceneLoop t={t} /></g>}
      {vis(9.4, 18.8) && <g transform={`translate(${SX.B} 0)`} opacity={p(t, 9.0, 9.7) * (1 - p(t, 18.8, 19.4))}><SceneB t={t} /></g>}
      {vis(19, 29.8) && <g transform={`translate(${SX.C} 0)`} opacity={p(t, 18.9, 19.5) * (1 - p(t, 29.8, 30.4))}><SceneC t={t} /></g>}
      {vis(30, 40.8) && <g transform={`translate(${SX.D} 0)`} opacity={p(t, 29.9, 30.5) * (1 - p(t, 40.8, 41.4))}><SceneD t={t} /></g>}
      {vis(41, 51.8) && <g transform={`translate(${SX.E} 0)`} opacity={p(t, 40.9, 41.5) * (1 - p(t, 51.8, 52.4))}><SceneE t={t} /></g>}
      {vis(52, 62.6) && <g transform={`translate(${SX.F} 0)`} opacity={p(t, 51.9, 52.5) * (1 - p(t, 62.4, 62.9))}><SceneF t={t} /></g>}
    </>
  );
};

/* on-screen text from the brief, as bold guide typography in screen space */
const TITLES: [number, number, string[], boolean?][] = [
  [3.2, 8.8, ['YOUR LIFE IS', 'ON AUTOPILOT.']],
  [19.6, 24.0, ['YOUR GOALS SAY', 'ONE THING.']],
  [24.2, 29.6, ['YOUR HABITS SAY', 'ANOTHER.'], true],
  [63.6, 66.4, ['YOUR HABITS ARE TAKING', 'YOU SOMEWHERE.']],
  [66.6, 70.5, ['CHOOSE THE', 'DIRECTION.'], true],
];
const HUD: [number, number, string, (t: number) => string][] = [
  [9.8, 18.6, 'CONSCIOUS DECISIONS TODAY', (t) => (t < 17.2 ? '0' : '0')],
  [30.6, 40.6, 'REPETITIONS', (t) => String(Math.round(p(t, 30.6, 40.0, (x) => x * x) * 365))],
];

export const Autopilot: React.FC<{withAudio?: boolean; audio?: string; branded?: boolean}> = ({withAudio = true, audio = 'autopilot/mix.wav', branded = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const tn = frame / fps;
  const t = toOrig(tn);
  const c0 = camAt(t);
  const fr = tn > AP_SECONDS - 3.2 ? {dx: 0, dy: 0, dz: 1} : framing(tn);
  const cam = {x: c0.x + fr.dx, y: c0.y + fr.dy, z: c0.z * fr.dz * (1 + 0.045 * punch(tn))};
  const endFade = branded ? p(t, 69.9, 70.7, inOut) : p(t, 69.25, 70.0, inOut);
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id="ap" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={7} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.75 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="apS" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation={10} result="b" /><feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.5 0" result="g" /><feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="apHalo"><stop offset={0} stopColor={C.blue} stopOpacity={0.55} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
          <radialGradient id="apOrb" cx="38%" cy="35%"><stop offset={0} stopColor="#fff" /><stop offset={0.5} stopColor={C.blue2} /><stop offset={1} stopColor={C.blue} /></radialGradient>
          <radialGradient id="apSun"><stop offset={0} stopColor="#fff" stopOpacity={0.95} /><stop offset={0.35} stopColor={C.blue2} stopOpacity={0.6} /><stop offset={1} stopColor={C.blue} stopOpacity={0} /></radialGradient>
          <linearGradient id="apMtn" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#3C5490" /><stop offset={1} stopColor="#0D1120" /></linearGradient>
          <radialGradient id="apVig" cx="50%" cy="45%" r="75%"><stop offset={0.55} stopColor="#000" stopOpacity={0} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></radialGradient>
          <radialGradient id="apNeb" cx="50%" cy="35%" r="70%"><stop offset={0} stopColor="#14203A" stopOpacity={0.9} /><stop offset={1} stopColor={C.bg} stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#apNeb)" />
        <Starfield t={t} cx={cam.x} cy={cam.y} />
        <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}><World t={t} /></g>
        {HUD.map(([a, b, label, v], i) => { const o = win(t, a, b, 0.3); return o <= 0 ? null : <g key={i} opacity={o}><Tx x={540} y={250} s={22} w={700} c={C.mute} ls={6}>{label}</Tx><Tx x={540} y={350} s={110} w={700} glow>{v(t)}</Tx></g>; })}
        {TITLES.map(([a, b, lines, blue], i) => { const o = win(t, a, b, 0.35); if (o <= 0) return null; const k = p(t, a, a + 0.6, snap); return (
          <g key={i} opacity={o} transform={`translate(540 ${240}) scale(${0.92 + 0.08 * k})`}>
            {lines.map((l, j) => <Tx key={j} x={0} y={j * 92} s={84} w={800} c={blue && j === lines.length - 1 ? C.blue2 : C.pale} ls={1} glow>{l}</Tx>)}
          </g>
        ); })}
        <rect width={W} height={H} fill="url(#apVig)" />
        {branded && <g opacity={0.55 * (1 - endFade)}><Tx x={128} y={168} s={26} w={700} a="start">Tk♛</Tx><Tx x={128} y={194} s={13} w={600} c={C.mute} a="start" ls={4}>MILLIONAIRE HABITS OS</Tx></g>}
        {endFade > 0 && <rect width={W} height={H} fill={C.bg} opacity={endFade} />}
      </svg>
      {branded && <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: 52, top: 128, width: 66, height: 66, objectFit: 'contain', opacity: 0.55 * (1 - endFade)}} />}
      {branded && endFade > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, 70.3, 71.2)}}>
          <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', filter: 'drop-shadow(0 0 40px rgba(96,144,240,.55))'}} />
          <div style={{fontFamily: F, color: C.pale, fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
          <div style={{fontFamily: F, color: C.mute, fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
        </AbsoluteFill>
      )}
      {withAudio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
