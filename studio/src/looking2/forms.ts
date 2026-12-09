/* The objects of THE PRICE OF LOOKING SUCCESSFUL as light-thread geometry (local units ≈ px at focus, floor at y = 0,
 * up is −y). One metaphor per shot, no human figures. */
import crownData from './crown_polys.json';
import {Poly, V3, boxEdges, circleXY, circleXZ, hsh, line, P, path2, rect, rrect, smooth2} from './engine';

/** a stack of coins lying flat: the top rim of every coin (and the bottom rim of the lowest), milled edge ticks or the
 *  stack's silhouette; `on(j)` lets each coin arrive on its own (from src) */
export const coinStack = (n: number, R = 150, h = 24, o: {on?: (j: number) => number; src?: (j: number) => V3; b?: number; inner?: boolean; ticks?: number; sil?: boolean} = {}): Poly[] => {
  const out: Poly[] = [];
  const rev = (j: number) => (o.on ? {on: o.on(j), dOn: 0.7, b0: 0, src: o.src ? o.src(j) : undefined} : {});
  out.push(circleXZ(0, -2, 0, R, {b: (o.b ?? 0.9) * 0.7, ...rev(0)}, 48));
  for (let j = 0; j < n; j++) {
    const yb = -j * h - 2, yt = -(j + 1) * h + 2;
    out.push(circleXZ(0, yt, 0, R, {b: o.b ?? 0.95, ...rev(j)}, 48));
    if (o.ticks) for (let k = 0; k < o.ticks; k++) { const a = (k / o.ticks) * Math.PI * 2; out.push(line([Math.cos(a) * R, yb - 3, Math.sin(a) * R], [Math.cos(a) * R, yt + 3, Math.sin(a) * R], {b: 0.5, ...rev(j)})); }
    if (j === n - 1 && o.inner !== false) out.push(circleXZ(0, yt, 0, R * 0.68, {b: 1.05, c: 1, ...rev(j)}, 40));
  }
  if (o.sil) for (const s of [-1, 1]) for (let j = 0; j < n; j++) out.push(line([s * R, -j * h - 2, 0], [s * R, -(j + 1) * h + 2, 0], {b: 0.7, ...rev(j)}));
  return out;
};

/** a grand classical house front, perfectly flat (z = 0), with the two sticks that hold it up behind it */
export const facade = (sticksOn = 1e9): Poly[] => {
  const z = 0, out: Poly[] = [];
  out.push(rect(-400, 0, 400, -40, z, {b: 0.8}), rect(-370, -40, 370, -70, z, {b: 0.7}));
  for (const x of [-300, -180, 180, 300]) {
    out.push(line([x - 24, -70, z], [x - 24, -560, z], {b: 0.9}), line([x + 24, -70, z], [x + 24, -560, z], {b: 0.9}), rect(x - 34, -560, x + 34, -585, z, {b: 0.8}));
  }
  out.push(line([-84, -70, z], [-84, -560, z], {b: 0.9}), line([-36, -70, z], [-36, -560, z], {b: 0.9}), line([36, -70, z], [36, -560, z], {b: 0.9}), line([84, -70, z], [84, -560, z], {b: 0.9}));
  out.push(rect(-390, -585, 390, -640, z, {b: 0.9}));
  out.push(path2([[-420, -640], [0, -830], [420, -640]], z, {b: 1}), path2([[-330, -660], [0, -790], [330, -660]], z, {b: 0.6, c: 1}));
  out.push(circleXY(0, -705, z, 34, {b: 0.9, c: 1}, 28));
  for (const x of [-240, 240]) out.push(rect(x - 30, -230, x + 30, -390, z, {b: 0.55, c: 1}), line([x, -230, z], [x, -390, z], {b: 0.4}));
  out.push(path2([[-30, -70], [-30, -250], ...Array.from({length: 9}, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return [Math.cos(a) * 30, -250 + Math.sin(a) * 30] as [number, number]; }), [30, -70]], z, {b: 0.8}));
  /* the sticks: revealed only when it turns (they grow down from the back of the board) */
  for (const s of [-1, 1]) {
    out.push(line([s * 230, -520, 6], [s * 330, 0, 420], {b: 0.9, c: 1, on: sticksOn, dOn: 0.9, b0: 0, src: [s * 230, -520, 6]}));
    out.push(line([s * 250, -10, 6], [s * 330, 0, 420], {b: 0.6, c: 1, on: sticksOn + 0.25, dOn: 0.7, b0: 0, src: [s * 250, -10, 6]}));
  }
  return out;
};

/** the pay rise: last month's level (dim ghost) and the new, taller column rising from the floor */
export const payBar = (riseAt: number, H0 = 480, H1 = 860): Poly[] => {
  const w = 130, out: Poly[] = [];
  out.push(...boxEdges(-w, 0, -w, w, -H0, w, {b: 0.32}));
  const rise = (q: Poly): Poly => ({...q, on: riseAt, dOn: 1.25, b0: 0.25, srcFn: ([x, , z]) => [x, 0, z]});
  for (const q of boxEdges(-w - 26, 0, -w - 26, w + 26, -H1, w + 26, {b: 1})) out.push(rise(q));
  out.push(rise(path2([[-60, -H1 - 60], [0, -H1 - 120], [60, -H1 - 60]], 0, {b: 1.1, c: 1})));
  return out;
};

/** the fill inside the column: horizontal levels (the money) */
export const payFill = (riseAt: number, H1 = 860, n = 14): Poly[] => Array.from({length: n}, (_, i) => {
  const y = -((i + 0.5) / n) * (H1 - 30);
  return P([[-130, y, -130], [130, y, -130], [130, y, 130], [-130, y, 130]], {closed: true, b: 0.75, c: i % 3 === 0 ? 1 : 0, on: riseAt + 0.05 * i, dOn: 0.9, b0: 0.2, src: [0, y * 0.5, 0]});
});

/** the bigger flat: a tall block with a grid of windows, some lit */
export const tower = (W = 200, D = 150, H = 1050): Poly[] => {
  const out: Poly[] = [...boxEdges(-W, 0, -D, W, -H, D, {b: 0.95})];
  out.push(rect(-W - 14, -H, W + 14, -H - 26, -D - 6, {b: 0.7}));
  for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) {
    const x = -W + 38 + c * 92, y = -110 - r * 92, lit = hsh(r * 7 + c * 3.3) < 0.36;
    out.push(rect(x, y, x + 50, y - 60, -D, {b: lit ? 1.15 : 0.32, c: lit ? 1 : 0, dens: 0.7}));
  }
  out.push(rect(-40, 0, 40, -90, -D, {b: 0.8}));
  return out;
};

/** a newer car: side profile on both sides, joined at the key lines, wheels on both sides */
const CAR: [number, number][] = [[-380, -46], [-392, -82], [-350, -112], [-160, -128], [-60, -200], [100, -206], [235, -140], [365, -124], [392, -92], [384, -48]];
const carBody = (): [number, number][] => smooth2(CAR, 6);
export const car = (s = 1, sides = true, o: {b?: number} = {}): Poly[] => {
  const out: Poly[] = []; const b = o.b ?? 1;
  const zs = sides ? [-150, 150] : [0];
  for (const z of zs) {
    out.push(path2(carBody().map(([x, y]) => [x * s, y * s]), z * s, {b}));
    out.push(path2([[384, -48], [316, -48]].map(([x, y]) => [x * s, y * s]), z * s, {b}), path2([[184, -48], [-184, -48]].map(([x, y]) => [x * s, y * s]), z * s, {b}), path2([[-316, -48], [-380, -46]].map(([x, y]) => [x * s, y * s]), z * s, {b}));
    out.push(circleXY(250 * s, -58 * s, z * s, 66 * s, {b}, 22, Math.PI, 2 * Math.PI), circleXY(-250 * s, -58 * s, z * s, 66 * s, {b}, 22, Math.PI, 2 * Math.PI));
    out.push(circleXY(250 * s, -58 * s, z * s, 54 * s, {b: b * 1.05, c: 1}, 30), circleXY(-250 * s, -58 * s, z * s, 54 * s, {b: b * 1.05, c: 1}, 30));
    out.push(circleXY(250 * s, -58 * s, z * s, 22 * s, {b: b * 0.6}, 14), circleXY(-250 * s, -58 * s, z * s, 22 * s, {b: b * 0.6}, 14));
    out.push(path2(smooth2([[-135, -132], [-58, -190], [92, -194], [205, -140]], 5).map(([x, y]) => [x * s, y * s]), z * s, {b: b * 0.7, c: 1}), path2([[-135, -132], [205, -140]].map(([x, y]) => [x * s, y * s]), z * s, {b: b * 0.5}));
    out.push(path2([[372, -96], [392, -92]].map(([x, y]) => [x * s, y * s]), z * s, {b: 1.3, c: 1}));
  }
  if (sides) for (const [x, y] of [[-392, -82], [-350, -112], [-160, -128], [-60, -200], [100, -206], [235, -140], [365, -124], [392, -92]]) out.push(line([x * s, y * s, -150 * s], [x * s, y * s, 150 * s], {b: b * 0.55}));
  return out;
};

/** a nicer watch: case with depth, bezel, hour marks, hands, crown and straps; it floats like a product shot */
export const watch = (cy = -560, R = 190): Poly[] => {
  const out: Poly[] = [];
  out.push(circleXY(0, cy, 0, R, {b: 1}, 64), circleXY(0, cy, 34, R, {b: 0.55}, 64), circleXY(0, cy, -4, R * 0.86, {b: 0.75, c: 1}, 56));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r0 = i % 3 === 0 ? R * 0.62 : R * 0.7, r1 = R * 0.79; out.push(line([Math.cos(a) * r0, cy + Math.sin(a) * r0, -6], [Math.cos(a) * r1, cy + Math.sin(a) * r1, -6], {b: i % 3 === 0 ? 1.1 : 0.7})); }
  out.push(line([0, cy, -8], [Math.cos(-2.1) * R * 0.45, cy + Math.sin(-2.1) * R * 0.45, -8], {b: 1.1}), line([0, cy, -10], [Math.cos(-0.75) * R * 0.66, cy + Math.sin(-0.75) * R * 0.66, -10], {b: 1.1}), circleXY(0, cy, -10, 8, {b: 1, c: 1}, 10));
  out.push(rect(R + 4, cy - 18, R + 30, cy + 18, 10, {b: 0.8}));
  for (const s of [-1, 1]) {
    const y0 = cy + s * R * 0.92, y1 = cy + s * (R + 300);
    out.push(path2(smooth2([[-R * 0.52, y0], [-R * 0.5, y0 + s * 120], [-R * 0.44, y1]], 6), 10, {b: 0.75}), path2(smooth2([[R * 0.52, y0], [R * 0.5, y0 + s * 120], [R * 0.44, y1]], 6), 10, {b: 0.75}));
    out.push(line([-R * 0.44, y1, 10], [R * 0.44, y1, 10], {b: 0.6}));
    for (let k = 1; k <= 3; k++) { const y = y0 + s * k * 70; out.push(line([-R * 0.46, y, 10], [R * 0.46, y, 10], {b: 0.25, dens: 0.6})); }
  }
  return out;
};

/** an empty seat seen from behind (the audience: nobody in it) */
export const seat = (x: number, z: number, o: {b?: number; on?: number; b0?: number} = {}): Poly[] => {
  const b = o.b ?? 0.7, rev = o.on !== undefined ? {on: o.on, dOn: 0.8, b0: o.b0 ?? 0} : {};
  return [
    rrect(x - 95, -430, x + 95, -215, z, 34, {b, ...rev}),
    line([x - 112, -205, z], [x + 112, -205, z], {b: b * 0.8, ...rev}),
    line([x - 80, -205, z], [x - 80, 0, z], {b: b * 0.6, ...rev}), line([x + 80, -205, z], [x + 80, 0, z], {b: b * 0.6, ...rev}),
  ];
};
export const seatRows = (rows: number, per: number, z0: number, dz: number, gap = 270, o: {b?: number; onAt?: (r: number, k: number) => number; b0?: number} = {}): Poly[] => {
  const out: Poly[] = [];
  for (let r = 0; r < rows; r++) for (let k = 0; k < per; k++) out.push(...seat((k - (per - 1) / 2) * gap + (r % 2) * gap * 0.5, z0 - r * dz, {b: o.b, on: o.onAt ? o.onAt(r, k) : undefined, b0: o.b0}));
  return out;
};

/** the neighbours: a row of houses behind; their windows light up one after another */
export const houses = (onAt: (i: number) => number): Poly[] => {
  const out: Poly[] = [];
  [-760, -260, 260, 760].forEach((x, i) => {
    out.push(path2([[x - 170, 0], [x - 170, -270], [x, -410], [x + 170, -270], [x + 170, 0]], 0, {b: 0.4}));
    out.push(rect(x - 30, 0, x + 30, -110, 0, {b: 0.3}));
    [-95, 95].forEach((dx, k) => out.push(rect(x + dx - 34, -170, x + dx + 34, -240, 0, {b: 1.25, c: 1, on: onAt(i * 2 + k), dOn: 0.35, b0: 0.12})));
  });
  return out;
};

/** the holiday: a phone with a sunset photo on it, and a like */
export const phone = (likeAt: number): Poly[] => {
  const out: Poly[] = [];
  out.push(rrect(-230, -1030, 230, -110, 0, 56, {b: 1}), rrect(-204, -990, 204, -150, 0, 34, {b: 0.4}));
  out.push(rect(-176, -930, 176, -470, 0, {b: 0.75}));
  out.push(line([-176, -640, 0], [176, -640, 0], {b: 0.8}));
  out.push(circleXY(70, -640, 0, 70, {b: 1.1, c: 1}, 26, Math.PI, 2 * Math.PI));
  for (let k = 0; k < 3; k++) out.push(path2(Array.from({length: 18}, (_, i) => [-176 + (i / 17) * 352, -610 + k * 38 + Math.sin(i * 0.9 + k) * 6] as [number, number]), 0, {b: 0.55 - k * 0.12, c: 1}));
  out.push(path2(smooth2([[-120, -640], [-112, -720], [-92, -800], [-84, -850]], 5), 0, {b: 0.85}));
  for (const [dx, dy] of [[-70, -10], [-40, 30], [20, 20], [50, -20], [-110, 40]] as [number, number][]) out.push(path2(smooth2([[-84, -850], [-84 + dx * 0.5, -850 - 20 + dy * 0.2], [-84 + dx, -850 + 20 + dy]], 4), 0, {b: 0.85}));
  /* the like: a heart that pops on */
  const heart = Array.from({length: 40}, (_, i) => { const a = (i / 40) * Math.PI * 2; const x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); return [-90 + x * 3.2, -360 + y * 3.2, 0] as V3; });
  out.push(P(heart, {closed: true, b: 1.3, c: 2, on: likeAt, dOn: 0.45, b0: 0, src: [-90, -360, 0]}));
  for (let k = 0; k < 3; k++) out.push(line([20, -385 + k * 26, 0], [140 - k * 40, -385 + k * 26, 0], {b: 0.35, on: likeAt + 0.1, dOn: 0.4, b0: 0}));
  return out;
};

/** the meeting: a briefcase */
export const briefcase = (): Poly[] => {
  const out: Poly[] = [];
  out.push(rrect(-250, -330, 250, 0, 0, 26, {b: 0.9}), rrect(-250, -330, 250, 0, 110, 26, {b: 0.4}));
  for (const [x, y] of [[-250, -304], [250, -304], [-250, -26], [250, -26]] as [number, number][]) out.push(line([x, y, 0], [x, y, 110], {b: 0.4}));
  out.push(line([-250, -230, 0], [250, -230, 0], {b: 0.6}));
  out.push(path2(smooth2([[-80, -330], [-74, -400], [74, -400], [80, -330]], 6), 55, {b: 0.9}));
  out.push(rect(-170, -246, -120, -212, -2, {b: 1, c: 1}), rect(120, -246, 170, -212, -2, {b: 1, c: 1}));
  return out;
};

/** the parking lot: everyone's own car, from above */
export const parking = (rows: number, per: number, z0: number, dz: number, gap: number, s = 0.36): Poly[] => {
  const out: Poly[] = [];
  for (let r = 0; r < rows; r++) for (let k = 0; k < per; k++) {
    const x = (k - (per - 1) / 2) * gap + (r % 2) * gap * 0.3, z = z0 - r * dz;
    for (const q of car(s, false, {b: 0.75})) out.push({...q, pts: q.pts.map(([px, py, pz]) => [px + x, py, pz + z] as V3)});
    out.push(line([x - gap * 0.45, 0, z + 40], [x + gap * 0.45, 0, z + 40], {b: 0.18}));
  }
  return out;
};

/** the numbers that matter: a long flat line, two more receding behind it (all flat), ticks, one faint guide above */
export const flatLine = (x0: number, x1: number, y: number): Poly[] => {
  const out: Poly[] = [line([x0, y, 0], [x1, y, 0], {b: 1.05, c: 1})];
  out.push(line([x0, y, 480], [x1, y, 480], {b: 0.6, c: 1}), line([x0, y, 960], [x1, y, 960], {b: 0.38, c: 1}), line([x0, y - 330, 480], [x1, y - 330, 480], {b: 0.12, dens: 0.5}));
  for (let x = x0 + 200; x < x1; x += 200) out.push(line([x, y + 14, 0], [x, y + 34, 0], {b: 0.3}));
  return out;
};
/** the same line, but someone kept the money: it starts to compound */
export const curve = (x0: number, xk: number, x1: number, y: number, rise: number, grow?: [number, number]): Poly[] => {
  const n = 90, pts: V3[] = [];
  for (let i = 0; i <= n; i++) { const x = xk + (i / n) * (x1 - xk); const u = (x - xk) / (x1 - xk); pts.push([x, y - rise * (Math.exp(u * 3.1) - 1) / (Math.exp(3.1) - 1), 0]); }
  return [line([x0, y, 0], [xk, y, 0], {b: 1.05, c: 1}), P(pts, {b: 1.15, c: 1, ...(grow ? {draw: grow} : {})})];
};

/** the crown, traced from the current crown image (public/quiet2/crown.png). units: crown 600 wide; top at y = top */
export const crown = (scale: number, top: number): Poly[][] => {
  const d = crownData as {polys: number[][][]; star: number[]; size: number};
  const k = (scale * 600) / 600;
  const toV = (p: number[][]) => p.map(([x, y]) => [x * k, top + y * k, 0] as V3);
  const outer = [P(toV(d.polys[0]), {closed: true, b: 1.1})];
  const jewels = [1, 2, 3, 4].map((i) => P(toV(d.polys[i]), {closed: true, b: 1.1}));
  const band = [5, 6].map((i) => P(toV(d.polys[i]), {closed: true, b: i === 6 ? 0.8 : 1, c: i === 6 ? 1 : 0}));
  const small = [P(toV(d.polys[7]), {closed: true, b: 1, c: 1})];
  const halo = [8, 9].map((i) => P(toV(d.polys[i]), {closed: true, b: 1, c: 1}));
  return [outer, band, halo, [...jewels, ...small]];
};
export const CROWN = crownData as {polys: number[][][]; star: number[]; size: number};
