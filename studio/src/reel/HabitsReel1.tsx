/**
 * HABITS REEL 01 · "You don't need Monday. You need a system." Cinematic cut (client, 9 Dec 2026: "I want it to move this
 * smooth", with a product-launch reference: a glowing light that writes the words, a camera that follows it and pushes
 * through the text, focus pulls, glass UI cards in soft 3D, bloom; "and maintain my stars design").
 * - the light is the brand star (the four-point star on the crown); it writes every line, ticks the habits, draws the curves,
 *   and at the end flies up into the crown's star;
 * - one camera the whole way: slow drift, push-in through "Monday" (focus pull), a whip pan, a light-bloom morph, a tilt up,
 *   a glide left; real motion blur on every camera move (kit MotionBlur), the light's own comet tail;
 * - background: the profile banner's sky, alive (kit LiveSky), edge to edge; nothing else at the frame edges;
 * - outro: the old posts' crown card only. Music + sound design (tools/soundtrack_reel1.py). No people.
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, CrownOutro, LightSprite, LiveSky, MotionBlur, SERIF, Slot, clamp, easeIn, einv, expo, glideE, inOut, kv, lerp, measure, p, qb, range, tiltCss, tiltPt, useReelFonts} from './kit';

const BEAT = 60 / 110;
export const S = {spark: 0, someday: 3 * BEAT, head: 9 * BEAT, f1: 13 * BEAT, f2: 18 * BEAT, sys: 22 * BEAT, pct: 28 * BEAT, mot: 31 * BEAT, end: 35 * BEAT, total: 43 * BEAT + 0.4};
export const REEL1_SECONDS = S.total;

type Pt = {x: number; y: number};
const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
const fSerif = (z: number) => `italic 400 ${z}px InstrumentR`;
const fThin = (z: number) => `300 ${z}px InterTightR`;
const fUi = (w: number, z: number) => `${w} ${z}px InterTightR`;
const writeE = Easing.bezier(0.35, 0, 0.65, 1);
const outE = Easing.bezier(0.2, 0.7, 0.3, 1);
const off = (o: Pt, q: Pt): Pt => ({x: o.x + q.x, y: o.y + q.y});

/* scene origins in the world (the camera travels between them) */
const OA = {x: 0, y: 0}, OB = {x: 0, y: 4000}, OC = {x: 1300, y: 4000}, OE = {x: 1300, y: 2300}, OF = {x: 0, y: 2300};

/** the largest size (up to z0) at which every line fits in maxW */
const fit = (lines: string[], z0: number, maxW = 900) => z0 * Math.min(1, ...lines.map((l) => maxW / measure(l, fSerif(z0))));
/** lay a line of words out, centred on cx */
const lay = (words: string[], font: string, cx: number) => {
  const sp = measure(' ', font); const w = words.map((x) => measure(x, font));
  const total = w.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  const x: number[] = []; let acc = cx - total / 2;
  w.forEach((wi) => { x.push(acc); acc += wi + sp; });
  return {x, w, left: cx - total / 2, right: cx + total / 2};
};

/* ---------------------------------------------------------------- the light's path */
type Seg = {a: number; b: number; f: (u: number) => Pt; e?: (x: number) => number};
const line = (p0: Pt, p1: Pt) => (u: number) => ({x: lerp(p0.x, p1.x, u), y: lerp(p0.y, p1.y, u)});
const curve = (p0: Pt, c: Pt, p1: Pt) => (u: number) => ({x: qb(p0.x, c.x, p1.x, u), y: qb(p0.y, c.y, p1.y, u)});
const hop = (p0: Pt, p1: Pt, h: number) => curve(p0, {x: (p0.x + p1.x) / 2, y: Math.min(p0.y, p1.y) - h}, p1);
const write = (x0: number, x1: number, y: number) => (u: number) => ({x: lerp(x0, x1, u), y: y + Math.sin(u * Math.PI * 2.5) * 5});
const runPath = (t: number, segs: Seg[]): Pt => {
  let last = segs[0].f(0);
  for (const s of segs) {
    if (t < s.a) break;
    if (t <= s.b) { last = s.f((s.e || inOut)((t - s.a) / (s.b - s.a))); return last; }
    last = s.f(1);
  }
  return last;
};
/** when the light (on a writing segment) passes x */
const passAt = (s: Seg, x0: number, x1: number, x: number) => s.a + (s.b - s.a) * einv(s.e || writeE, clamp((x - x0) / (x1 - x0)));

/* ---------------------------------------------------------------- text */
type Word = {w: string; accent?: boolean; dim?: number};
/** a line of words in SVG at an exact baseline; each word lights up and comes into focus when its time comes */
const TextLine: React.FC<{t: number; words: Word[]; font: string; size: number; family: string; style?: string; weight?: number; cx: number; base: number; at: (i: number, x0: number) => number; out?: number; outDur?: number; fill?: string; dim?: number}> = ({t, words, font, size, family, style = 'italic', weight = 400, cx, base, at, out, outDur = 0.4, fill = '#F2F5FA', dim = 1}) => {
  const L = lay(words.map((w) => w.w), font, cx);
  const o = out === undefined ? 0 : p(t, out, out + outDur, inOut);
  if (o >= 1) return null;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      {words.map((w, i) => {
        const tr = at(i, L.x[i]);
        const k = p(t, tr - 0.04, tr + 0.5);
        if (k <= 0) return null;
        const g = p(t, tr, tr + 1.1);
        const T = (props: React.SVGProps<SVGTextElement>, key: string) => <text key={key} x={L.x[i]} y={base} fontFamily={family} fontStyle={style} fontWeight={weight} fontSize={size} {...props}>{w.w}</text>;
        return (
          <g key={i} opacity={k * (1 - o) * dim * (w.dim ?? 1)} style={{filter: k < 0.98 || o > 0.01 ? `blur(${(1 - k) * 9 + o * 10}px)` : undefined}} transform={`translate(${(1 - k) * -10} 0)`}>
            {w.accent && T({fill: C.b3, opacity: 0.55, style: {filter: 'blur(16px)'}}, 'g')}
            {g < 1 && T({fill: '#CFE0FF', opacity: 0.85 * (1 - g), style: {filter: 'blur(9px)'}}, 'i')}
            {T({fill: w.accent ? C.glow : fill}, 't')}
          </g>
        );
      })}
    </svg>
  );
};
/** a hand-drawn stroke revealed as the light draws it (u = 0..1) */
const Stroke: React.FC<{d: string; u: number; color?: string; width?: number; o?: number}> = ({d, u, color = C.b3, width = 6, o = 1}) => u <= 0 || o <= 0 ? null : (
  <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width * 3} strokeLinecap="round" strokeDasharray={`${u} 2`} opacity={0.3 * o} style={{filter: 'blur(8px)'}} />
    <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${u} 2`} opacity={o} />
  </svg>
);
const qd = (p0: Pt, c: Pt, p1: Pt) => `M${p0.x},${p0.y} Q${c.x},${c.y} ${p1.x},${p1.y}`;

/* ---------------------------------------------------------------- UI pieces */
const glass: React.CSSProperties = {position: 'absolute', borderRadius: 44, background: 'linear-gradient(160deg, rgba(31,39,56,.80), rgba(11,14,21,.86))', border: '1.5px solid rgba(201,209,222,.14)', boxShadow: '0 50px 140px rgba(0,0,0,.65), inset 0 1px 0 rgba(255,255,255,.08)', boxSizing: 'border-box', overflow: 'hidden'};
/** absolutely placed text by baseline (Inter Tight metrics: baseline at 0.863 em in a 1 em line box) */
const Tx: React.FC<{x: number; base: number; size: number; w?: number; color?: string; right?: boolean; children: React.ReactNode; style?: React.CSSProperties}> = ({x, base, size, w = 400, color = '#F2F5FA', right, children, style}) => (
  <div style={{position: 'absolute', ...(right ? {right: x} : {left: x}), top: base - 0.863 * size, fontFamily: SANS, fontWeight: w, fontSize: size, lineHeight: `${size}px`, color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const StarGlyph: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="-30 -30 60 60"><path d="M0,-26 C1.6,-7 7,-1.6 26,0 C7,1.6 1.6,7 0,26 C-1.6,7 -7,1.6 -26,0 C-7,-1.6 -1.6,-7 0,-26 Z" fill={color} /></svg>
);
const reveal = (t: number, at: number, d = 0.5): React.CSSProperties => { const k = p(t, at, at + d); return {opacity: k, filter: k < 0.98 ? `blur(${(1 - k) * 10}px)` : undefined, transform: `translateY(${(1 - k) * 10}px)`}; };

/* ---------------------------------------------------------------- the film */
const useFilm = (ready: boolean) => useMemo(() => {
  /* ===== A: "I'll start / on Monday." + three reminders */
  const zA = fit(["I'll start", 'on Monday.'], 150), A1 = lay(["I'll", 'start'], fSerif(zA), 540), A2 = lay(['on', 'Monday.'], fSerif(zA), 540);
  const bA1 = 800, bA2 = 975, yA1 = bA1 - zA * 0.24, yA2 = bA2 - zA * 0.24;
  const M = {x0: A2.x[1], x1: A2.x[1] + A2.w[1]}, yS = bA2 - zA * 0.27;
  const cards = [{t: 'Start the gym', d: 'Monday'}, {t: 'Start saving', d: 'After payday'}, {t: 'Wake up at 6', d: 'Tomorrow'}].map((c, i) => ({...c, cy: 1180 + i * 150, land: 3.02 + i * 0.28}));
  const icon = (i: number) => ({x: 210, y: cards[i].cy});
  const ulA = {p0: {x: M.x1 - 6, y: bA2 + 30}, c: {x: (M.x0 + M.x1) / 2, y: bA2 + 50}, p1: {x: M.x0 + 4, y: bA2 + 36}};
  const sA = {
    in: {a: 0, b: 0.72, f: curve({x: -150, y: 330}, {x: 40, y: 640}, {x: A1.left - 26, y: yA1}), e: outE} as Seg,
    w1: {a: 0.72, b: 1.32, f: write(A1.left - 26, A1.right + 16, yA1), e: writeE} as Seg,
    w2: {a: 1.56, b: 2.34, f: write(A2.left - 26, A2.right + 14, yA2), e: writeE} as Seg,
    ul: {a: 2.4, b: 2.78, f: curve(ulA.p0, ulA.c, ulA.p1), e: inOut} as Seg,
    st: {a: 3.98, b: 4.2, f: line({x: M.x0 - 24, y: yS}, {x: M.x1 + 18, y: yS - 4}), e: inOut} as Seg,
  };
  /* ===== B: "You don't need / Monday. / You need a system." */
  const zB = fit(["You don't need", 'You need a system.'], 130), B1 = lay(['You', "don't", 'need'], fSerif(zB), 540), B2 = lay(['Monday.'], fSerif(zB), 540), B3 = lay(['You', 'need', 'a', 'system.'], fSerif(zB), 540);
  const bB1 = 760, bB2 = 905, bB3 = 1135, yB3 = bB3 - zB * 0.24;
  const sysA = {x0: B3.x[2], x1: B3.x[3] + B3.w[3]};
  const ulB = {p0: {x: sysA.x1 - 6, y: bB3 + 28}, c: {x: (sysA.x0 + sysA.x1) / 2, y: bB3 + 48}, p1: {x: sysA.x0 + 4, y: bB3 + 34}};
  const sB = {w3: {a: 5.72, b: 6.5, f: (u: number) => off(OB, write(B3.left - 26, B3.right + 14, yB3)(u)), e: writeE} as Seg};
  /* ===== C: the maths card (tilted glass) */
  const cardC = {x: 90, y: 780, w: 900, h: 840};
  const tiltC = (t: number) => { const k = p(t, 7.0, 11.6, inOut); return {rx: lerp(9, 4, k), ry: lerp(-11, 7, k), rz: lerp(-1.5, 0.5, k)}; };
  const zN = 104, zR = 112, zSup = 46, zEq = 84;
  const dig = Math.max(...range(10).map((d) => measure(String(d), fThin(zR))));
  const slotW = (nd: number) => nd * dig + measure('.', fThin(zR)) + measure('×', fThin(zR));
  const e1 = {n: 64, sup: 64 + measure('1.01', fThin(zN)) + 8}; const e1end = e1.sup + measure('365', fThin(zSup));
  const e2 = {n: 64, sup: 64 + measure('0.99', fThin(zN)) + 8}; const e2end = e2.sup + measure('365', fThin(zSup));
  const res1L = cardC.w - 64 - slotW(4), res2L = cardC.w - 64 - slotW(3);
  const eq1 = (e1end + res1L) / 2 - measure('=', fThin(zEq)) / 2, eq2 = (e2end + res2L) / 2 - measure('=', fThin(zEq)) / 2;
  const growY = (u: number) => 700 - 120 * (Math.pow(1.01, 365 * u) - 1) / 36.78, decayY = (u: number) => 700 + 60 * (1 - Math.pow(0.99, 365 * u)) / 0.9745;
  const chartX = (u: number) => lerp(64, cardC.w - 64, u);
  const rollE = Easing.bezier(0.55, 0, 0.75, 1), decE = Easing.bezier(0.2, 0.6, 0.35, 1);
  const wC1: Seg = {a: 7.55, b: 8.15, f: () => ({x: 0, y: 0}), e: writeE}, wC2: Seg = {a: 9.95, b: 10.5, f: () => ({x: 0, y: 0}), e: writeE};
  /* ===== D: the habit panel */
  const cardD = {x: 110, y: 600, w: 860, h: 1040};
  const tiltD = (t: number) => { const k = p(t, 12.2, 15.0, inOut); return {rx: lerp(8, 3, k), ry: lerp(-9, 7, k), rz: lerp(-1.2, 0.6, k)}; };
  const rows = [['06:00', 'Wake up'], ['06:05', 'Glass of water'], ['06:15', 'Read 10 pages'], ['06:45', 'Move 20 minutes']].map(([h, w], i) => ({h, w, mid: 180 + i * 128 + 64, land: 12.66 + i * 0.42}));
  const dots = range(7).map((j) => ({x: 470 + j * 56, y: 850}));
  /* the morph C → D (rect + tilt) */
  const morph = (t: number) => {
    const k = p(t, 11.75, 12.3, Easing.bezier(0.7, 0, 0.25, 1));
    const a = tiltC(t), b = tiltD(t);
    return {r: {x: lerp(cardC.x, cardD.x, k), y: lerp(cardC.y, cardD.y, k), w: lerp(cardC.w, cardD.w, k), h: lerp(cardC.h, cardD.h, k)}, tl: {rx: lerp(a.rx, b.rx, k), ry: lerp(a.ry, b.ry, k), rz: lerp(a.rz, b.rz, k)}, k};
  };
  /** a point on the (morphing, tilted) card, in world coordinates */
  const onCard = (t: number, x: number, y: number) => { const m = morph(t); const q = tiltPt(m.r.x + x, m.r.y + y, m.r.x + m.r.w / 2, m.r.y + m.r.h / 2, m.tl.rx, m.tl.ry, m.tl.rz); return off(OC, q); };
  /* ===== E: 1 % */
  const ringC = {x: 540, y: 880}, ringR = 430;
  /* ===== F: motivation fades / discipline compounds */
  const zF = fit(['Motivation fades.', 'Discipline compounds.'], 130, 880), F1 = lay(['Motivation', 'fades.'], fSerif(zF), 540), F2 = lay(['Discipline', 'compounds.'], fSerif(zF), 540);
  const bF1 = 790, bF2 = 965, yF2 = bF2 - zF * 0.24;
  const cmp = {x0: F2.x[1], x1: F2.x[1] + F2.w[1]};
  const ulF = {p0: {x: cmp.x1 - 6, y: bF2 + 28}, c: {x: (cmp.x0 + cmp.x1) / 2, y: bF2 + 48}, p1: {x: cmp.x0 + 4, y: bF2 + 34}};
  const sF = {w2: {a: 17.42, b: 18.08, f: (u: number) => off(OF, write(F2.left - 26, F2.right + 14, yF2)(u)), e: writeE} as Seg};
  const STAR = {x: 540, y: 775};

  /* the light's whole journey (world coordinates; the card parts are live functions of t) */
  const segsAt = (t: number): Seg[] => [
    sA.in, sA.w1,
    {a: 1.32, b: 1.56, f: curve({x: A1.right + 16, y: yA1}, {x: 540, y: (yA1 + yA2) / 2 + 40}, {x: A2.left - 26, y: yA2}), e: inOut},
    sA.w2,
    {a: 2.34, b: 2.4, f: line({x: A2.right + 14, y: yA2}, ulA.p0)},
    sA.ul,
    {a: 2.8, b: 3.02, f: hop(ulA.p1, icon(0), 30)}, {a: 3.06, b: 3.3, f: hop(icon(0), icon(1), 50)}, {a: 3.34, b: 3.58, f: hop(icon(1), icon(2), 50)},
    {a: 3.64, b: 3.98, f: curve(icon(2), {x: 60, y: 1080}, {x: M.x0 - 24, y: yS}), e: inOut},
    sA.st,
    {a: 4.22, b: 4.8, f: curve({x: M.x1 + 18, y: yS - 4}, {x: 760, y: 900}, {x: 640, y: 880})},
    {a: 5.3, b: 5.72, f: (u) => off(OB, curve({x: -130, y: 1380}, {x: 150, y: 1260}, {x: B3.left - 26, y: yB3})(u)), e: outE},
    sB.w3,
    {a: 6.5, b: 6.54, f: (u) => off(OB, line({x: B3.right + 14, y: yB3}, ulB.p0)(u))},
    {a: 6.54, b: 6.86, f: (u) => off(OB, curve(ulB.p0, ulB.c, ulB.p1)(u))},
    {a: 6.88, b: 7.4, f: (u) => { const s0 = off(OB, ulB.p1), s1 = onCard(7.5, e1.n - 22, 205); return {x: qb(s0.x, (s0.x + s1.x) / 2, s1.x, u), y: qb(s0.y, Math.min(s0.y, s1.y) - 260, s1.y, u)}; }, e: inOut},
    {a: 7.55, b: 8.15, f: (u) => onCard(t, lerp(e1.n - 22, eq1 + 60, u), 205 + Math.sin(u * 7) * 4), e: writeE},
    {a: 8.15, b: 8.3, f: (u) => { const s0 = onCard(t, eq1 + 60, 205), s1 = onCard(t, chartX(0), growY(0)); return line(s0, s1)(u); }},
    {a: 8.3, b: 9.6, f: (u) => onCard(t, chartX(u), growY(u)), e: rollE},
    {a: 9.65, b: 9.95, f: (u) => { const s0 = onCard(t, chartX(1), growY(1)), s1 = onCard(t, e2.n - 22, 515); return curve(s0, {x: (s0.x + s1.x) / 2, y: s0.y - 120}, s1)(u); }},
    {a: 9.95, b: 10.5, f: (u) => onCard(t, lerp(e2.n - 22, eq2 + 60, u), 515 + Math.sin(u * 7) * 4), e: writeE},
    {a: 10.5, b: 10.6, f: (u) => line(onCard(t, eq2 + 60, 515), onCard(t, chartX(0), decayY(0)))(u)},
    {a: 10.6, b: 11.45, f: (u) => onCard(t, chartX(u), decayY(u)), e: decE},
    {a: 11.55, b: 11.9, f: (u) => line(onCard(t, chartX(1), decayY(1)), onCard(t, 440, 430))(u)},
    {a: 12.35, b: 12.66, f: (u) => line(onCard(t, 430, 520), onCard(t, 772, rows[0].mid))(u)},
    ...rows.slice(1).map((r, i) => ({a: rows[i].land + 0.1, b: r.land, f: (u: number) => { const s0 = onCard(t, 772, rows[i].mid), s1 = onCard(t, 772, r.mid); return curve(s0, {x: (s0.x + s1.x) / 2 + 90, y: (s0.y + s1.y) / 2}, s1)(u); }} as Seg)),
    {a: 14.0, b: 14.25, f: (u) => curve(onCard(t, 772, rows[3].mid), onCard(t, 700, 800), onCard(t, dots[0].x, dots[0].y))(u)},
    {a: 14.25, b: 14.9, f: (u) => onCard(t, lerp(dots[0].x, dots[6].x, u), dots[0].y), e: writeE},
    {a: 14.95, b: 15.42, f: (u) => { const s0 = onCard(t, dots[6].x, dots[6].y), s1 = off(OE, {x: ringC.x, y: ringC.y - ringR}); return curve(s0, {x: s0.x + 260, y: (s0.y + s1.y) / 2}, s1)(u); }, e: inOut},
    {a: 15.45, b: 16.3, f: (u) => { const an = -Math.PI / 2 + u * Math.PI * 2; return off(OE, {x: ringC.x + Math.cos(an) * ringR, y: ringC.y + Math.sin(an) * ringR}); }, e: inOut},
    {a: 16.5, b: 17.42, f: (u) => { const s0 = off(OE, {x: ringC.x, y: ringC.y - ringR}), s1 = off(OF, {x: F2.left - 26, y: yF2}); return curve(s0, {x: (s0.x + s1.x) / 2, y: s0.y - 200}, s1)(u); }, e: inOut},
    sF.w2,
    {a: 18.08, b: 18.1, f: (u) => off(OF, line({x: F2.right + 14, y: yF2}, ulF.p0)(u))},
    {a: 18.1, b: 18.36, f: (u) => off(OF, curve(ulF.p0, ulF.c, ulF.p1)(u))},
    {a: 18.38, b: 18.5, f: (u) => off(OF, line(ulF.p1, {x: 540, y: 1135})(u))},
    {a: 19.12, b: 19.5, f: (u) => off(OF, line({x: 540, y: 1135}, STAR)(u)), e: easeIn},
  ];
  const light = (t: number) => { const q = runPath(t, segsAt(t)); const hv = 1 - p(t, 18.9, 19.4); return {x: q.x + Math.sin(t * 2.1) * 3 * hv, y: q.y + Math.cos(t * 1.7) * 3 * hv}; };
  const lightA = (t: number) => kv(t, [[0, 1], [4.45, 1], [4.8, 0], [5.3, 0], [5.48, 1], [18.5, 1], [18.62, 0], [19.3, 0], [19.42, 1], [19.62, 1], [20.1, 0]]);
  const lightS = (t: number) => kv(t, [[0, 1], [8.3, 1], [9.6, 1.55], [9.9, 1.1], [10.6, 1], [11.45, 0.62], [11.6, 0.7], [11.95, 2.3], [12.35, 1], [19.4, 1], [19.62, 0.8]]);

  /* ===== the camera: one continuous camera (centre in the world, zoom, roll, focus blur) */
  type K = {t: number; x: number; y: number; z: number; b?: number; e?: (x: number) => number};
  const mA = {x: (M.x0 + M.x1) / 2, y: yS}, mB = {x: 540, y: OB.y + bB2 - zB * 0.27};
  const CK: K[] = [
    {t: 0, x: 575, y: 860, z: 1.12, b: 4}, {t: 1.0, x: 545, y: 900, z: 1.04, b: 0, e: outE}, {t: 2.7, x: 540, y: 960, z: 1.0}, {t: 3.9, x: 540, y: 1090, z: 0.97}, {t: 4.28, x: 560, y: 1050, z: 1.0},
    {t: 4.95, x: mA.x, y: mA.y, z: 3.4, b: 18, e: Easing.bezier(0.6, 0, 0.95, 0.5)}, {t: 4.95, x: mB.x, y: mB.y, z: 3.4 * 150 / 130, b: 18}, {t: 5.7, x: 540, y: OB.y + 930, z: 1.0, b: 0, e: Easing.bezier(0.1, 0.8, 0.25, 1)},
    {t: 6.75, x: 540, y: OB.y + 950, z: 1.05}, {t: 7.45, x: OC.x + 540, y: OC.y + 980, z: 1.0, e: glideE},
    {t: 9.6, x: OC.x + 540, y: OC.y + 1000, z: 1.05}, {t: 10.2, x: OC.x + 540, y: OC.y + 1170, z: 1.05}, {t: 11.6, x: OC.x + 540, y: OC.y + 1150, z: 1.08}, {t: 12.3, x: OC.x + 540, y: OC.y + 1050, z: 0.98},
    {t: 14.95, x: OC.x + 540, y: OC.y + 1170, z: 1.05}, {t: 15.55, x: OE.x + 540, y: OE.y + 960, z: 1.0, e: glideE}, {t: 16.6, x: OE.x + 540, y: OE.y + 950, z: 1.07},
    {t: 17.25, x: OF.x + 540, y: OF.y + 940, z: 1.0, e: glideE}, {t: 18.6, x: OF.x + 540, y: OF.y + 950, z: 1.05}, {t: 19.4, x: OF.x + 540, y: OF.y + 960, z: 1.0},
  ];
  const cam = (t: number) => {
    let c = {x: CK[CK.length - 1].x, y: CK[CK.length - 1].y, z: CK[CK.length - 1].z, b: CK[CK.length - 1].b ?? 0};
    if (t <= CK[0].t) c = {x: CK[0].x, y: CK[0].y, z: CK[0].z, b: CK[0].b ?? 0};
    else for (let i = 1; i < CK.length; i++) {
      const k0 = CK[i - 1], k1 = CK[i];
      if (k1.t === k0.t || t >= k1.t) continue;
      const u = (k1.e || inOut)((t - k0.t) / (k1.t - k0.t));
      c = {x: lerp(k0.x, k1.x, u), y: lerp(k0.y, k1.y, u), z: lerp(k0.z, k1.z, u), b: lerp(k0.b ?? 0, k1.b ?? 0, u)};
      break;
    }
    const still = 1 - p(t, 18.9, 19.4);
    const sw = (a: number, b: number) => Math.sin(Math.PI * p(t, a, b, inOut));
    const r = (Math.sin(t * 0.29) * 0.3 + 1.3 * sw(6.75, 7.45) - 1.1 * sw(14.95, 15.55) - 1.0 * sw(16.6, 17.25)) * still;
    return {x: c.x + (Math.sin(t * 0.53) * 7 + Math.sin(t * 0.21) * 5) * still, y: c.y + Math.cos(t * 0.41) * 6 * still, z: c.z, b: c.b, r};
  };
  /* the sky's camera: the same moves, without the cut, scaled for parallax, plus a forward drift on the push-ins */
  const skyCam = (t: number) => ({x: 200 * p(t, 6.75, 7.45, glideE) - 200 * p(t, 16.6, 17.25, glideE), y: -340 * p(t, 14.95, 15.55, glideE) + (t < 4.95 ? (cam(t).y - 960) * 0.12 : 0), z: 0.55 * p(t, 4.3, 5.7, inOut) + 0.25 * p(t, 11.6, 12.4, inOut)});

  return {zA, A1, A2, bA1, bA2, M, yS, cards, icon, ulA, sA, zB, B1, B2, B3, bB1, bB2, bB3, ulB, sB, cardC, tiltC, zN, zR, zSup, e1, e2, res1L, res2L, eq1, eq2, growY, decayY, chartX, rollE, decE, wC1, wC2, zEq, cardD, rows, dots, morph, onCard, ringC, ringR, zF, F1, F2, bF1, bF2, ulF, sF, light, lightA, lightS, cam, skyCam};
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [ready]);
type Film = ReturnType<typeof useFilm>;

/* ---------------------------------------------------------------- one rendered instant (MotionBlur renders a few per frame) */
const Scene: React.FC<{t: number; m: Film}> = ({t, m}) => {
  const c = m.cam(t);

  /* ---------- A */
  const showA = t < 5.0;
  const strikeA = p(t, m.sA.st.a, m.sA.st.b, inOut);
  const dimMonday = 1 - 0.42 * p(t, 4.0, 4.4);
  /* ---------- B */
  const showB = t > 4.9 && t < 7.6;
  /* ---------- C / D */
  const showC = t > 6.8 && t < 15.7;
  const mo = m.morph(t), tl = mo.tl, R = mo.r;
  const cIn = p(t, 7.05, 7.6), cOut = p(t, 11.55, 11.85, inOut), dIn = p(t, 12.1, 12.5);
  const roll1 = p(t, 8.3, 9.6, m.rollE), roll2 = p(t, 10.6, 11.45, m.decE);
  const flash = Math.exp(-Math.pow((t - 12.0) / 0.13, 2));
  /* ---------- E / F */
  const showE = t > 14.9 && t < 17.4, showF = t > 16.5 && t < 19.6;
  const fOut = p(t, 19.0, 19.4, inOut);

  const pass = (s: Seg, x0: number, x1: number, off0 = 0) => (i: number, x: number) => passAt(s, x0, x1, x + off0);

  return (
    <AbsoluteFill style={{filter: c.b > 0.2 ? `blur(${c.b}px)` : undefined}}>
      <AbsoluteFill style={{transformOrigin: '540px 960px', transform: `scale(${c.z}) rotate(${c.r}deg) translate(${540 - c.x}px, ${960 - c.y}px)`}}>

        {/* ================= A */}
        {showA && (
          <div style={{position: 'absolute', left: OA.x, top: OA.y}}>
            <TextLine t={t} words={[{w: "I'll"}, {w: 'start'}]} font={fSerif(m.zA)} size={m.zA} family="InstrumentR" cx={540} base={m.bA1} at={pass(m.sA.w1, m.A1.left - 26, m.A1.right + 16)} />
            <TextLine t={t} words={[{w: 'on'}, {w: 'Monday.', accent: true, dim: dimMonday}]} font={fSerif(m.zA)} size={m.zA} family="InstrumentR" cx={540} base={m.bA2} at={pass(m.sA.w2, m.A2.left - 26, m.A2.right + 14)} />
            <Stroke d={qd(m.ulA.p0, m.ulA.c, m.ulA.p1)} u={p(t, m.sA.ul.a, m.sA.ul.b, inOut)} o={1 - p(t, 3.9, 4.1)} width={5} />
            <Stroke d={`M${m.M.x0 - 24},${m.yS} L${m.M.x1 + 18},${m.yS - 4}`} u={strikeA} width={8} />
            {m.cards.map((cd, i) => { const k = p(t, cd.land - 0.06, cd.land + 0.5); const fl = Math.exp(-Math.pow((t - cd.land - 0.05) / 0.16, 2)); if (k <= 0) return null; return (
              <div key={i} style={{...glass, left: 140, top: cd.cy - 62, width: 800, height: 124, borderRadius: 30, opacity: k, filter: k < 0.98 ? `blur(${(1 - k) * 12}px)` : undefined, transform: `scale(${0.94 + 0.06 * k}) translateY(${Math.sin(t * 1.1 + i) * 3}px)`, borderColor: `rgba(141,181,255,${0.14 + 0.6 * fl})`, boxShadow: `0 30px 90px rgba(0,0,0,.6), 0 0 ${50 * fl}px rgba(57,125,255,${0.5 * fl}), inset 0 1px 0 rgba(255,255,255,.08)`}}>
                <div style={{position: 'absolute', left: 34, top: 28, width: 68, height: 68, borderRadius: 20, background: C.b3, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 ${20 + 30 * fl}px rgba(57,125,255,.6)`}}><StarGlyph size={30} /></div>
                <Tx x={128} base={76} size={40} w={600}>{cd.t}</Tx>
                <Tx x={36} base={76} size={30} w={500} color={i === 0 ? C.glow : '#9AA6BC'} right>{cd.d}</Tx>
              </div>); })}
          </div>
        )}

        {/* ================= B */}
        {showB && (
          <div style={{position: 'absolute', left: OB.x, top: OB.y}}>
            <TextLine t={t} words={[{w: 'You'}, {w: "don't"}, {w: 'need'}]} font={fSerif(m.zB)} size={m.zB} family="InstrumentR" cx={540} base={m.bB1} at={(i) => 5.2 + i * 0.09} out={7.0} outDur={0.35} />
            <TextLine t={t} words={[{w: 'Monday.', accent: true}]} font={fSerif(m.zB)} size={m.zB} family="InstrumentR" cx={540} base={m.bB2} at={() => 4.9} dim={0.58} out={7.05} outDur={0.35} />
            <Stroke d={`M${m.B2.left - 22},${m.bB2 - m.zB * 0.27} L${m.B2.right + 16},${m.bB2 - m.zB * 0.27 - 4}`} u={1} width={7} o={1 - p(t, 7.05, 7.4)} />
            <TextLine t={t} words={[{w: 'You'}, {w: 'need'}, {w: 'a', accent: true}, {w: 'system.', accent: true}]} font={fSerif(m.zB)} size={m.zB} family="InstrumentR" cx={540} base={m.bB3} at={(i, x) => passAt(m.sB.w3, m.B3.left - 26, m.B3.right + 14, x)} out={7.1} outDur={0.35} />
            <Stroke d={qd(m.ulB.p0, m.ulB.c, m.ulB.p1)} u={p(t, 6.54, 6.86, inOut)} width={5} o={1 - p(t, 7.1, 7.4)} />
          </div>
        )}

        {/* ================= C → D: one glass card that becomes the habit panel */}
        {showC && (
          <div style={{position: 'absolute', left: OC.x, top: OC.y, width: 1080, height: 1920}}>
            {/* headings */}
            {t < 12.0 && <>
              <TextLine t={t} words={[{w: 'Habits'}, {w: 'are'}, {w: 'maths,'}]} font={fSerif(110)} size={110} family="InstrumentR" cx={540} base={540} at={(i) => 7.2 + i * 0.08} out={11.5} />
              <TextLine t={t} words={[{w: 'not'}, {w: 'magic.', accent: true}]} font={fSerif(110)} size={110} family="InstrumentR" cx={540} base={660} at={(i) => 7.45 + i * 0.09} out={11.55} />
            </>}
            {t > 11.9 && <>
              <TextLine t={t} words={[{w: 'Every'}, {w: 'habit,'}]} font={fSerif(110)} size={110} family="InstrumentR" cx={540} base={410} at={(i) => 12.15 + i * 0.08} out={14.95} outDur={0.3} />
              <TextLine t={t} words={[{w: 'one'}, {w: 'system.', accent: true}]} font={fSerif(110)} size={110} family="InstrumentR" cx={540} base={530} at={(i) => 12.35 + i * 0.09} out={15.0} outDur={0.3} />
            </>}
            {/* the card */}
            <div style={{...glass, left: R.x, top: R.y, width: R.w, height: R.h, transformOrigin: 'center', transform: tiltCss(tl.rx, tl.ry, tl.rz), opacity: cIn, filter: cIn < 0.98 ? `blur(${(1 - cIn) * 14}px)` : undefined,
              borderColor: `rgba(141,181,255,${0.14 + 0.7 * flash})`, boxShadow: `0 50px 140px rgba(0,0,0,.65), 0 0 ${120 * flash}px rgba(57,125,255,${0.7 * flash}), inset 0 1px 0 rgba(255,255,255,.08)`}}>
              {/* maths content */}
              {cOut < 1 && (
                <div style={{position: 'absolute', inset: 0, opacity: 1 - cOut, filter: cOut > 0.01 ? `blur(${cOut * 10}px)` : undefined}}>
                  <Tx x={64} base={100} size={30} w={500} color="#9AA6BC" style={reveal(t, 7.4)}>1% better, every day</Tx>
                  <Tx x={m.e1.n} base={250} size={m.zN} w={300} style={reveal(t, passAt(m.wC1, m.e1.n - 22, m.eq1 + 60, m.e1.n))}>1.01</Tx>
                  <Tx x={m.e1.sup} base={196} size={m.zSup} w={300} color={C.glow} style={reveal(t, passAt(m.wC1, m.e1.n - 22, m.eq1 + 60, m.e1.sup))}>365</Tx>
                  <Tx x={m.eq1} base={244} size={m.zEq} w={300} color="#9AA6BC" style={reveal(t, passAt(m.wC1, m.e1.n - 22, m.eq1 + 60, m.eq1))}>=</Tx>
                  <div style={{position: 'absolute', right: 64, top: 250 - 0.863 * m.zR, fontFamily: SANS, fontWeight: 300, fontSize: m.zR, color: C.glow, textShadow: `0 0 ${20 + 40 * roll1}px rgba(57,125,255,${0.3 + 0.5 * roll1})`, ...reveal(t, 8.2, 0.4)}}>
                    <Slot v={lerp(1, 37.78, roll1 >= 1 ? 1 : (Math.pow(1.01, 365 * roll1) - 1) / 36.78)} max={37.78} dec={2} suffix="×" comma={false} />
                  </div>
                  <div style={{position: 'absolute', left: 64, right: 64, top: 330, height: 1.5, background: 'rgba(201,209,222,.12)', opacity: p(t, 9.6, 10.0)}} />
                  <Tx x={64} base={410} size={30} w={500} color="#9AA6BC" style={reveal(t, 9.8)}>1% worse, every day</Tx>
                  <Tx x={m.e2.n} base={560} size={m.zN} w={300} style={reveal(t, passAt(m.wC2, m.e2.n - 22, m.eq2 + 60, m.e2.n))}>0.99</Tx>
                  <Tx x={m.e2.sup} base={506} size={m.zSup} w={300} color={C.glow} style={reveal(t, passAt(m.wC2, m.e2.n - 22, m.eq2 + 60, m.e2.sup))}>365</Tx>
                  <Tx x={m.eq2} base={554} size={m.zEq} w={300} color="#9AA6BC" style={reveal(t, passAt(m.wC2, m.e2.n - 22, m.eq2 + 60, m.eq2))}>=</Tx>
                  <div style={{position: 'absolute', right: 64, top: 560 - 0.863 * m.zR, fontFamily: SANS, fontWeight: 300, fontSize: m.zR, color: '#8A96AD', ...reveal(t, 10.55, 0.4)}}>
                    <Slot v={roll2 >= 1 ? 0.03 : Math.max(0.03, Math.pow(0.99, 365 * roll2))} max={1} dec={2} suffix="×" comma={false} />
                  </div>
                  {/* the two curves the light draws */}
                  <svg width={m.cardC.w} height={m.cardC.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                    <line x1={64} y1={700} x2={m.cardC.w - 64} y2={700} stroke="rgba(201,209,222,.10)" strokeWidth={1.5} strokeDasharray="4 8" opacity={p(t, 8.2, 8.5)} />
                    <polyline points={range(61).filter((j) => j / 60 <= roll1 + 1e-6).map((j) => `${m.chartX(j / 60)},${m.growY(j / 60)}`).join(' ')} fill="none" stroke={C.b3} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 10px rgba(57,125,255,.7))'}} />
                    <polyline points={range(61).filter((j) => j / 60 <= roll2 + 1e-6).map((j) => `${m.chartX(j / 60)},${m.decayY(j / 60)}`).join(' ')} fill="none" stroke="#6B7891" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
              {/* habit-panel content */}
              {dIn > 0 && (
                <div style={{position: 'absolute', inset: 0, opacity: dIn, filter: dIn < 0.98 ? `blur(${(1 - dIn) * 10}px)` : undefined}}>
                  <div style={{position: 'absolute', left: 52, top: 52, width: 76, height: 76, borderRadius: 22, background: C.b3, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(57,125,255,.55)'}}><StarGlyph size={34} /></div>
                  <Tx x={152} base={104} size={46} w={600}>Morning routine</Tx>
                  <Tx x={52} base={100} size={28} w={500} color={C.glow} right>Day 47</Tx>
                  {m.rows.map((r, i) => { const ck = p(t, r.land - 0.02, r.land + 0.3, expo); const fl = Math.exp(-Math.pow((t - r.land - 0.05) / 0.15, 2)); return (
                    <React.Fragment key={i}>
                      <div style={{position: 'absolute', left: 52, right: 52, top: r.mid - 64, height: 1.5, background: 'rgba(201,209,222,.08)'}} />
                      <Tx x={52} base={r.mid + 11} size={30} color="#7F8BA3">{r.h}</Tx>
                      <Tx x={196} base={r.mid + 14} size={40} w={500} color={ck > 0.5 ? '#F2F5FA' : '#C9D1DE'}>{r.w}</Tx>
                      <svg width={70} height={70} style={{position: 'absolute', left: 772 - 35, top: r.mid - 35, overflow: 'visible'}}>
                        <circle cx={35} cy={35} r={27} fill={ck > 0 ? `rgba(57,125,255,${ck})` : 'none'} stroke={ck > 0.2 ? C.b3 : 'rgba(201,209,222,.35)'} strokeWidth={2.5} style={{filter: fl > 0.02 ? `drop-shadow(0 0 ${24 * fl}px rgba(141,181,255,.9))` : undefined}} />
                        <path d="M23,36 L32,45 L48,27" fill="none" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${p(t, r.land, r.land + 0.25, inOut)} 2`} />
                      </svg>
                    </React.Fragment>); })}
                  <div style={{position: 'absolute', left: 52, right: 52, top: 700, height: 1.5, background: 'rgba(201,209,222,.08)'}} />
                  <Tx x={52} base={772} size={28} w={500} color="#7F8BA3">Streak</Tx>
                  <div style={{position: 'absolute', left: 52, top: 930 - 0.863 * 130, fontFamily: SANS, fontWeight: 300, fontSize: 130, color: '#F2F5FA'}}><Slot v={47 * p(t, 14.15, 14.9)} max={47} /></div>
                  <Tx x={52 + measure('47', fThin(130)) + 18} base={930} size={38} color="#7F8BA3">days</Tx>
                  <svg width={m.cardD.w} height={m.cardD.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                    {m.dots.map((d, j) => { const tj = 14.25 + 0.65 * einv(Easing.bezier(0.35, 0, 0.65, 1), j / 6); const k = p(t, tj - 0.02, tj + 0.3); return (
                      <g key={j}>
                        <circle cx={d.x} cy={d.y} r={17} fill={k > 0 ? `rgba(57,125,255,${k})` : 'none'} stroke={k > 0.2 ? C.b3 : 'rgba(201,209,222,.3)'} strokeWidth={2} style={{filter: k > 0 && k < 1 ? `drop-shadow(0 0 ${14 * (1 - k)}px rgba(141,181,255,.9))` : undefined}} />
                        <text x={d.x} y={d.y + 52} textAnchor="middle" fontFamily={SANS} fontWeight={500} fontSize={22} fill="#7F8BA3">{'MTWTFSS'[j]}</text>
                      </g>); })}
                  </svg>
                </div>
              )}
              {/* the bloom that turns one card into the other */}
              {flash > 0.01 && <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(220,232,255,${0.85 * flash}) 0%, rgba(57,125,255,${0.55 * flash}) 45%, rgba(57,125,255,${0.15 * flash}) 100%)`}} />}
            </div>
          </div>
        )}

        {/* ================= E: 1 % */}
        {showE && (
          <div style={{position: 'absolute', left: OE.x, top: OE.y}}>
            <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <defs><linearGradient id="pctg" x1="0" y1="0" x2="0" y2="1"><stop offset={0} stopColor="#FFFFFF" /><stop offset={1} stopColor={C.glow} /></linearGradient></defs>
              {(() => { const k = p(t, 15.3, 15.95); const o = p(t, 16.65, 17.05, inOut); const w = measure('1%', fThin(520)); return (
                <g opacity={k * (1 - o)} style={{filter: k < 0.98 || o > 0 ? `blur(${(1 - k) * 22 + o * 12}px)` : undefined}} transform={`translate(540 880) scale(${0.94 + 0.06 * k + 0.03 * p(t, 15.9, 16.9, inOut)}) translate(-540 -880)`}>
                  <text x={540 - w / 2} y={1060} fontFamily="InterTightR" fontWeight={300} fontSize={520} fill={C.b3} opacity={0.5} style={{filter: 'blur(40px)'}}>1%</text>
                  <text x={540 - w / 2} y={1060} fontFamily="InterTightR" fontWeight={300} fontSize={520} fill="url(#pctg)">1%</text>
                </g>); })()}
              <circle cx={m.ringC.x} cy={m.ringC.y} r={m.ringR} fill="none" stroke={C.glow} strokeWidth={2.5} pathLength={1} strokeDasharray={`${p(t, 15.45, 16.3, inOut)} 2`} transform={`rotate(-90 ${m.ringC.x} ${m.ringC.y})`} opacity={0.75 * (1 - p(t, 16.65, 17.0))} style={{filter: 'drop-shadow(0 0 10px rgba(57,125,255,.8))'}} />
            </svg>
            <TextLine t={t} words={[{w: 'better,'}, {w: 'every'}, {w: 'day.'}]} font={fSerif(100)} size={100} family="InstrumentR" cx={540} base={1460} at={(i) => 15.85 + i * 0.1} out={16.7} outDur={0.35} />
          </div>
        )}

        {/* ================= F */}
        {showF && (
          <div style={{position: 'absolute', left: OF.x, top: OF.y, opacity: 1 - fOut, filter: fOut > 0.01 ? `blur(${fOut * 10}px)` : undefined}}>
            {/* "Motivation fades." — each letter fades out, literally */}
            {(() => { const f = fSerif(m.zF); const txt = 'Motivation fades.'; const x0 = 540 - measure(txt, f) / 2; return (
              <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                {Array.from(txt).map((ch, j) => { if (ch === ' ') return null; const k = p(t, 16.95 + (j > 10 ? 0.12 : 0), 17.45 + (j > 10 ? 0.12 : 0)); const fd = p(t, 17.5 + j * 0.035, 18.1 + j * 0.035, inOut); return (
                  <text key={j} x={x0 + measure(txt.slice(0, j), f)} y={m.bF1 - fd * 14} fontFamily="InstrumentR" fontStyle="italic" fontSize={m.zF} fill="#F2F5FA" opacity={k * (1 - 0.78 * fd)} style={{filter: k < 0.98 || fd > 0.02 ? `blur(${(1 - k) * 9 + fd * 5}px)` : undefined}}>{ch}</text>); })}
              </svg>); })()}
            <TextLine t={t} words={[{w: 'Discipline'}, {w: 'compounds.', accent: true}]} font={fSerif(m.zF)} size={m.zF} family="InstrumentR" cx={540} base={m.bF2} at={(i, x) => passAt(m.sF.w2, m.F2.left - 26, m.F2.right + 14, x)} />
            <Stroke d={qd(m.ulF.p0, m.ulF.c, m.ulF.p1)} u={p(t, 18.1, 18.36, inOut)} width={5} />
          </div>
        )}

      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** the lights, once per frame through the same camera (soft halos must not be multi-sampled: they band) */
const LightLayer: React.FC<{t: number; m: Film}> = ({t, m}) => {
  const c = m.cam(t);
  const L = m.light(t), la = m.lightA(t), ls = m.lightS(t);
  const trail = range(12).map((i) => m.light(t - i * 0.011));
  return (
    <AbsoluteFill style={{filter: c.b > 0.2 ? `blur(${c.b}px)` : undefined, pointerEvents: 'none'}}>
      <AbsoluteFill style={{transformOrigin: '540px 960px', transform: `scale(${c.z}) rotate(${c.r}deg) translate(${540 - c.x}px, ${960 - c.y}px)`}}>
        {/* one light copies itself: 1 → 2 → 4 → 8 → 16, then they all fly into the crown's star */}
        {t > 18.45 && t < 19.6 && range(16).map((i) => {
          const fx = (lo: number, n: number) => 200 + (lo + (n - 1) / 2) * (680 / 15);
          let x = 540;
          for (let g = 1; g <= 4; g++) { const n = 16 >> g; const lo = Math.floor(i / n) * n; const k = p(t, 18.5 + (g - 1) * 0.13, 18.7 + (g - 1) * 0.13); x = lerp(x, fx(lo, n), k); }
          const conv = p(t, 19.12, 19.5, easeIn);
          return <LightSprite key={i} id={'cl' + i} x={OF.x + lerp(x, 540, conv)} y={OF.y + lerp(1135, 775, conv)} s={0.42} a={p(t, 18.45, 18.6) * (1 - p(t, 19.35, 19.5))} />;
        })}
        <LightSprite x={L.x} y={L.y} s={ls} a={la} trail={trail} id="main" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const HabitsReel1: React.FC<{audio?: string}> = ({audio}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const ready = useReelFonts();
  const m = useFilm(ready);

  /* motion blur only where the camera moves fast (the light draws its own tail) */
  const sp = (() => {
    const a = m.cam(t), b = m.cam(t - 1 / fps);
    const pts = [[540, 960], [60, 120], [1020, 1800]].map(([sx, sy]) => {
      const rr = (-a.r * Math.PI) / 180, dx = (sx - 540) / a.z, dy = (sy - 960) / a.z;
      const wx = a.x + dx * Math.cos(rr) - dy * Math.sin(rr), wy = a.y + dx * Math.sin(rr) + dy * Math.cos(rr);
      const r2 = (b.r * Math.PI) / 180, ux = (wx - b.x) * b.z, uy = (wy - b.y) * b.z;
      return Math.hypot(540 + ux * Math.cos(r2) - uy * Math.sin(r2) - sx, 960 + ux * Math.sin(r2) + uy * Math.cos(r2) - sy);
    });
    return Math.max(...pts);
  })();
  const samples = sp < 1.5 ? 1 : Math.min(10, 2 + Math.ceil(sp / 6));
  // on very fast moves the gap between sub-frames is filled with a blur along the motion, so cards smear instead of stacking
  const dir = ((): [number, number] => {
    if (samples < 2) return [0, 0];
    const a = m.cam(t), b = m.cam(t - 1 / fps);
    const vx = Math.abs(a.x - b.x) * a.z, vy = Math.abs(a.y - b.y) * a.z, v = Math.hypot(vx, vy) || 1;
    const gap = Math.max(0, sp / (samples - 1) - 2) * 0.55;
    return [(gap * vx) / v, (gap * vy) / v];
  })();

  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <LiveSky t={t} cam={m.skyCam} glow={{x: 540, y: 870, r: 560, a: 0.75 * p(t, S.end, S.end + 1)}} />
      <MotionBlur t={t} samples={samples} dir={dir}>{(tt) => <Scene t={tt} m={m} />}</MotionBlur>
      <LightLayer t={t} m={m} />
      <CrownOutro t={t} at={S.end} />
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
