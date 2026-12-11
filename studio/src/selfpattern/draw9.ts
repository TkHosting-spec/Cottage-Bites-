/* Objects for A PATTERN IS NOT A PERSONALITY (Why You Keep Self-Sabotaging Yourself). Cryothum-style, objects only, house
 * palette, same conventions as ../firstver/draw7.ts: world units on a plane the caller has set up, y = the floor the object
 * stands on (up is negative), key light from the upper left. A record that repeats, a label maker and a glass jar, a
 * worn groove, the things that go on the pile, a rail switch, a blank record. */
import * as D from '../looking2/draw';
import {lighter, text} from '../firstver/draw7';

type G = D.G;
const {col, K, TAU, clamp, mix, rrect, glowDot, hsh} = D;
const ell = (g: G, x: number, y: number, rx: number, ry: number) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); };
const lacq = (g: G, x0: number, y0: number, x1: number, y1: number, lum: number, blue = 0) => {
  const lg = g.createLinearGradient(x0, y0, x1, y1);
  lg.addColorStop(0, col(K.grey, lum * 1.05, 1, blue)); lg.addColorStop(0.45, col(K.dim, lum, 1, blue)); lg.addColorStop(1, col(K.deep, lum, 1, blue));
  return lg;
};
const metal = (g: G, x0: number, x1: number, lum: number) => {
  const mg = g.createLinearGradient(x0, 0, x1, 0);
  mg.addColorStop(0, col(K.grey, lum)); mg.addColorStop(0.24, col(K.line, lum)); mg.addColorStop(0.4, col(K.white, lum * 1.03)); mg.addColorStop(0.64, col(K.mid, lum)); mg.addColorStop(1, col(K.dim, lum));
  return mg;
};
const sphere = (g: G, x: number, y: number, r: number, lum: number, glow = 0) => {
  if (glow > 0.01) lighter(g, () => glowDot(g, x, y, r * 4.2, 0.5 * glow));
  const rg = g.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.1, x, y, r);
  rg.addColorStop(0, col(K.white, lum * 1.05)); rg.addColorStop(0.45, col(K.line, lum)); rg.addColorStop(1, col(K.grey, lum * 0.75, 1, 0.3));
  g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
};

/* ---------------------------------------------------------------- the record player: a pattern on repeat */
export const DECK = {cx: -40, cy: -150, rx: 236, ry: 66};
/** spin = turns; arm 0 (parked) .. 1 (needle in the groove); groove = the played ring glows (history); blank = a record with no grooves
 *  (sheen only); spiral = a new blue groove drawn from the rim in (0..1) */
export const deck = (g: G, x: number, y: number, s: number, lum: number, o: {spin: number; arm: number; glow?: number; groove?: number; blank?: number; spiral?: number; label?: number}) => {
  const {spin, arm, glow = 0, groove = 0, blank = 0, spiral = 0, label = 0} = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -300, -110, 600, 110, 10); g.fillStyle = lacq(g, -300, -110, 300, 0, lum); g.fill();
  g.strokeStyle = col(K.line, lum, 0.2); g.lineWidth = 2; g.beginPath(); g.moveTo(-292, -108); g.lineTo(292, -108); g.stroke();
  rrect(g, -300, -196, 600, 94, 16); g.fillStyle = lacq(g, -300, -196, 300, -100, lum * 1.12); g.fill();
  g.strokeStyle = col(K.white, lum, 0.2); g.lineWidth = 2; rrect(g, -299, -195, 598, 92, 16); g.stroke();
  const {cx, cy, rx, ry} = DECK;
  ell(g, cx, cy + 4, rx, ry); g.fillStyle = metal(g, cx - rx, cx + rx, lum * 0.75); g.fill();
  // the record
  ell(g, cx, cy, rx - 14, ry - 4); g.fillStyle = col(K.navy, lum * 1.0, 1, 0.1); g.fill();
  g.save(); ell(g, cx, cy, rx - 14, ry - 4); g.clip();
  if (!blank) for (let i = 0; i < 14; i++) { const f = 0.36 + 0.043 * i; ell(g, cx, cy, (rx - 14) * f, (ry - 4) * f); g.strokeStyle = col(K.mid, lum, 0.11 + (i === 7 ? 0.0 : 0)); g.lineWidth = 1.2; g.stroke(); }
  g.translate(cx, cy); g.scale(1, (ry - 4) / (rx - 14));
  const cg = (g as unknown as {createConicGradient: (a: number, x: number, y: number) => CanvasGradient}).createConicGradient(spin * TAU, 0, 0);
  cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.08, `rgba(217,227,242,${0.2 * lum + 0.05})`); cg.addColorStop(0.16, 'rgba(0,0,0,0)');
  cg.addColorStop(0.5, 'rgba(0,0,0,0)'); cg.addColorStop(0.58, `rgba(217,227,242,${0.12 * lum + 0.03})`); cg.addColorStop(0.66, 'rgba(0,0,0,0)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = cg; g.beginPath(); g.arc(0, 0, rx - 14, 0, TAU); g.fill();
  g.restore();
  // the played ring glows (a history you can see), a new groove draws itself
  if (groove > 0.01) lighter(g, () => { for (const f of [0.62, 0.66, 0.7]) { ell(g, cx, cy, (rx - 14) * f, (ry - 4) * f); g.strokeStyle = `rgba(141,181,255,${0.5 * groove})`; g.lineWidth = 3; g.stroke(); } ell(g, cx, cy, (rx - 14) * 0.66, (ry - 4) * 0.66); g.strokeStyle = `rgba(214,228,255,${0.7 * groove})`; g.lineWidth = 1.4; g.stroke(); });
  if (spiral > 0.003) lighter(g, () => {
    const N = Math.round(120 * spiral);
    g.beginPath();
    for (let i = 0; i <= N; i++) { const u = i / 120, ang = u * 5 * TAU + 0.5, f = 0.95 - 0.48 * u; const px = cx + Math.cos(ang) * (rx - 14) * f, py = cy + Math.sin(ang) * (ry - 4) * f; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.lineCap = 'round'; g.strokeStyle = 'rgba(57,125,255,0.4)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = 'rgba(214,228,255,0.85)'; g.lineWidth = 2.4; g.stroke(); g.lineCap = 'butt';
  });
  // label + spindle
  ell(g, cx, cy, 64, 18); g.fillStyle = label > 0.5 ? col(K.b3, lum * 0.95) : col(K.b3, lum * 0.6, 1, 0.2); g.fill();
  ell(g, cx, cy, 8, 2.6); g.fillStyle = col(K.white, lum); g.fill();
  if (glow > 0.01) lighter(g, () => glowDot(g, cx, cy - 10, rx * 1.1, 0.22 * glow));
  // tonearm: pivot back right, needle parked (arm 0) or in the groove (arm 1)
  const px = 252, py = -186, nx = mix(190, cx + 96, arm), ny = mix(-120, cy - 2, arm);
  g.lineCap = 'round'; g.strokeStyle = col(K.dim, lum * 0.9); g.lineWidth = 15; g.beginPath(); g.arc(px, py, 22, 0, TAU); g.fillStyle = metal(g, px - 22, px + 22, lum); g.fill();
  g.strokeStyle = metal(g, nx, px, lum); g.lineWidth = 8; g.beginPath(); g.moveTo(px, py); g.lineTo(nx + 6, ny - 8); g.stroke();
  rrect(g, nx - 16, ny - 16, 30, 18, 4); g.fillStyle = col(K.line, lum); g.fill(); g.lineCap = 'butt';
  if (arm > 0.9) lighter(g, () => glowDot(g, nx, ny, 34, 0.5 * Math.max(glow, groove, spiral > 0 ? 1 : 0)));
  g.restore();
};

/* ---------------------------------------------------------------- the label maker, and the jar that takes the labels */
export const labelMaker = (g: G, x: number, y: number, s: number, lum: number, glow: number, out: number, txt: string) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -190, -150, 380, 150, 26); g.fillStyle = lacq(g, -190, -150, 190, 0, lum * 1.05); g.fill();
  g.strokeStyle = col(K.white, lum, 0.22); g.lineWidth = 2; rrect(g, -189, -149, 378, 148, 26); g.stroke();
  rrect(g, -160, -132, 190, 54, 10); g.fillStyle = col(K.navy, 1); g.fill();
  if (glow > 0.01) lighter(g, () => glowDot(g, -65, -105, 150, 0.22 * glow));
  text(g, txt, -65, -105, 22, col(K.glow, 1, 0.95), 600, 3);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { g.fillStyle = col(K.line, lum * (0.5 + 0.35 * hsh(r * 9 + c)), 0.85); g.beginPath(); g.arc(-150 + c * 25, -50 + r * 17, 6, 0, TAU); g.fill(); }
  g.fillStyle = col(K.b3, lum, 1, 0.1); g.beginPath(); g.arc(150, -66, 18, 0, TAU); g.fill();
  rrect(g, 70, -168, 104, 26, 6); g.fillStyle = col(K.deep, 1); g.fill();   // the slot
  if (out > 0.003) { // the strip comes up out of the slot
    const h = 120 * out; g.fillStyle = col(K.card, lum * 0.95); g.fillRect(78, -168 - h, 88, h + 4);
    g.fillStyle = col(K.mid, lum, 0.5); for (let k = 0; k < 3; k++) g.fillRect(88, -168 - h + 14 + k * 14, 52 - k * 10, 3);
  }
  g.restore();
};
/** a label stuck on the jar, drawn at (0, 0) of the caller's translate */
const labelStrip = (g: G, w: number, lum: number, txt: string, k: number) => {
  rrect(g, -w / 2, -26, w, 52, 5); g.fillStyle = col(K.card, lum * (0.9 + 0.1 * k)); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.5); g.lineWidth = 1.5; g.stroke();
  text(g, txt, 0, 2, 25, col(K.deep, 1, 0.92), 700, 2.5);
};
export type JLabel = {txt: string; k: number; rot: number; y: number};
/** a glass jar, labels (k 0..1 = stuck on), tape layers over them, and a peel (0..1) that lifts label + tape off in one sheet */
export const jar = (g: G, x: number, y: number, s: number, lum: number, o: {glow?: number; labels?: JLabel[]; tape?: number; peel?: number; seal?: number}) => {
  const {glow = 0, labels = [], tape = 0, peel = 0, seal = 0} = o;
  g.save(); g.translate(x, y); g.scale(s, s);
  if (glow > 0.01) lighter(g, () => glowDot(g, 0, -210, 360, 0.3 * glow));
  rrect(g, -150, -380, 300, 380, 46);
  const gg = g.createLinearGradient(-150, 0, 150, 0);
  gg.addColorStop(0, col(K.line, lum * 0.55, 0.26 + 0.1 * glow)); gg.addColorStop(0.18, col(K.white, lum * 0.5, 0.1)); gg.addColorStop(0.55, col(K.card, lum * 0.32, 0.05)); gg.addColorStop(1, col(K.line, lum * 0.42, 0.2));
  g.fillStyle = gg; g.fill();
  g.strokeStyle = col(K.line, lum, 0.55); g.lineWidth = 3; g.stroke();
  g.strokeStyle = col(K.white, lum, 0.32); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-118, -330); g.lineTo(-118, -120); g.stroke(); g.lineCap = 'butt';
  const sheet = () => {
    labels.forEach((L) => {
      if (L.k <= 0.003) return;
      g.save(); g.translate(0, L.y); g.rotate(L.rot); const sc = 0.82 + 0.18 * L.k; g.scale(sc, sc); g.globalAlpha *= clamp(L.k * 2); labelStrip(g, 232, lum, L.txt, L.k); g.restore();
    });
    // layers of clear tape wrapped over the labels
    const n = Math.floor(tape), part = tape - n;
    for (let i = 0; i < Math.ceil(tape); i++) {
      const a = (i < n ? 1 : part) * 0.2;
      g.fillStyle = `rgba(214,228,255,${a})`; const ty = -300 + i * 52; g.save(); g.translate(0, ty); g.rotate(-0.04 + i * 0.03);
      g.fillRect(-160, 0, 320, 70); g.fillStyle = `rgba(255,255,255,${a * 0.9})`; g.fillRect(-160, 6, 320, 3); g.restore();
    }
  };
  if (peel > 0.003) { g.save(); g.translate(peel * 170, -peel * 330); g.rotate(peel * 0.55); g.globalAlpha *= 1 - clamp((peel - 0.72) / 0.28); sheet(); g.restore(); } else sheet();
  // neck + lid
  rrect(g, -108, -418, 216, 46, 10); g.fillStyle = metal(g, -108, 108, lum); g.fill();
  g.strokeStyle = col(K.white, lum, 0.25); g.lineWidth = 2; g.stroke();
  if (seal > 0.01) lighter(g, () => glowDot(g, 0, -210, 230, 0.2 * seal));
  g.restore();
};

/* ---------------------------------------------------------------- the worn groove */
/** a plank with a groove along its top and a ball that runs it: depth 0 (a scratch) .. 1 (a trench), u = ball along it (0..1) */
export const groove = (g: G, x: number, y: number, w: number, lum: number, depth: number, u: number, glow = 0) => {
  g.save(); g.translate(x, y);
  g.fillStyle = lacq(g, -w / 2, -80, w / 2, 0, lum); rrect(g, -w / 2, -76, w, 76, 8); g.fill();
  g.strokeStyle = col(K.white, lum, 0.18); g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + 6, -74); g.lineTo(w / 2 - 6, -74); g.stroke();
  const tg = g.createLinearGradient(0, -176, 0, -76); tg.addColorStop(0, col(K.dim, lum * 1.1)); tg.addColorStop(1, col(K.grey, lum * 1.05));
  g.beginPath(); g.moveTo(-w / 2 + 70, -176); g.lineTo(w / 2 - 70, -176); g.lineTo(w / 2, -76); g.lineTo(-w / 2, -76); g.closePath(); g.fillStyle = tg; g.fill();
  const gy = -124, gw = w * 0.84, gh = 8 + 30 * depth;
  rrect(g, -gw / 2, gy - gh / 2, gw, gh, gh / 2); g.fillStyle = col(K.bg, 1, 0.6 + 0.4 * depth); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.18 + 0.2 * depth); g.lineWidth = 1.5; g.stroke();
  lighter(g, () => { rrect(g, -gw / 2, gy - gh / 2, gw, gh, gh / 2); g.strokeStyle = `rgba(141,181,255,${0.1 + 0.5 * depth * Math.max(0.3, glow)})`; g.lineWidth = 2.5; g.stroke(); });
  const bx = mix(-gw / 2 + 30, gw / 2 - 30, u), by = gy - 14 - 16 * depth * 0.4;
  sphere(g, bx, by - 2, 30, lum, glow);
  g.restore();
};

/* ---------------------------------------------------------------- the things that go on the pile */
export const birdhouse = (g: G, x: number, y: number, s: number, lum: number) => { // half built: no roof, a missing plank
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lacq(g, -90, -150, 90, 0, lum * 1.05); g.fillRect(-90, -130, 180, 130);
  g.fillStyle = col(K.bg, 1, 0.9); g.fillRect(-90, -130, 62, 26); g.fillRect(34, -90, 56, 22);
  g.strokeStyle = col(K.mid, lum, 0.35); g.lineWidth = 2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(-90, -130 + i * 26); g.lineTo(90, -130 + i * 26); g.stroke(); }
  g.strokeStyle = col(K.line, lum); g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-100, -130); g.lineTo(0, -214); g.moveTo(100, -130); g.lineTo(0, -214); g.stroke(); g.lineCap = 'butt';
  ell(g, 0, -62, 20, 24); g.fillStyle = col(K.bg, 1); g.fill(); g.strokeStyle = col(K.line, lum, 0.6); g.lineWidth = 3; g.stroke();
  g.fillStyle = metal(g, 52, 120, lum); g.save(); g.translate(86, -34); g.rotate(-0.5); g.fillRect(-4, -34, 8, 68); g.restore(); // the hammer left leaning
  g.restore();
};
export const parcel = (g: G, x: number, y: number, s: number, lum: number) => { // the midnight order
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lacq(g, -100, -140, 100, 0, lum * 1.05); rrect(g, -100, -140, 200, 140, 6); g.fill();
  g.fillStyle = col(K.card, lum * 0.8); g.fillRect(-14, -140, 28, 140);
  g.fillStyle = col(K.white, lum, 0.18); g.fillRect(-100, -140, 200, 8);
  g.save(); g.translate(58, -78); g.fillStyle = col(K.line, lum); g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill(); g.fillStyle = col(K.deep, 1); g.beginPath(); g.arc(9, -5, 21, 0, TAU); g.fill(); g.restore(); // a moon: gone midnight
  lighter(g, () => glowDot(g, 58, -78, 70, 0.16));
  g.restore();
};
/** a wax seal on a promise; crack 0 whole .. 1 snapped in two */
export const seal = (g: G, x: number, y: number, s: number, lum: number, crack: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const half = (side: number) => {
    g.save(); g.translate(side * 16 * crack, side * 5 * crack); g.rotate(side * 0.16 * crack);
    g.beginPath(); g.moveTo(side * -4, -60); g.lineTo(side * 4 + side * 2, -22); g.lineTo(side * -6, 8); g.lineTo(side * 2, 40); g.lineTo(side * -2, 60); g.lineTo(side * 62, 60); g.lineTo(side * 62, -60); g.closePath();
    g.clip(); const rg = g.createRadialGradient(-20, -24, 6, 0, 0, 76); rg.addColorStop(0, col(K.b3, lum * 1.12, 1, 0.2)); rg.addColorStop(1, col(K.dim, lum * 0.9, 1, 0.4));
    g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 62, 0, TAU); g.fill();
    g.strokeStyle = col(K.glow, lum, 0.5); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.stroke();
    g.fillStyle = col(K.card, lum, 0.85); g.beginPath(); g.moveTo(0, -26); g.lineTo(7, -7); g.lineTo(26, 0); g.lineTo(7, 7); g.lineTo(0, 26); g.lineTo(-7, 7); g.lineTo(-26, 0); g.lineTo(-7, -7); g.closePath(); g.fill();
    g.restore();
  };
  half(-1); half(1);
  g.restore();
};
/** the pile: dark rounded lumps; n 0..1 how big (grows as things land) */
export const heap = (g: G, x: number, y: number, w: number, lum: number, n: number) => {
  if (n <= 0.003) return;
  g.save(); g.translate(x, y);
  const bump = (cx: number, r: number, h: number) => { g.beginPath(); g.moveTo(cx - r, 0); g.bezierCurveTo(cx - r * 0.8, -h * 1.1, cx + r * 0.8, -h * 1.1, cx + r, 0); g.closePath(); const lg = g.createLinearGradient(cx - r, -h, cx + r, 0); lg.addColorStop(0, col(K.grey, lum * 0.95)); lg.addColorStop(1, col(K.deep, lum)); g.fillStyle = lg; g.fill(); g.strokeStyle = col(K.mid, lum, 0.25); g.lineWidth = 2; g.stroke(); };
  bump(-w * 0.18, w * 0.34, 120 * n); bump(w * 0.2, w * 0.3, 96 * n); bump(0, w * 0.26, 160 * n);
  g.restore();
};

/* ---------------------------------------------------------------- the circuit and the switch */
export const TR = {rx: 330, ry: 96, cy: -78};
/** the loop (centred x) and a branch off its right-hand end (to x + 840); (x, y) = on the floor */
export const track = (g: G, x: number, y: number, lum: number, branch: number) => {
  const cy = y + TR.cy;
  g.save();
  g.fillStyle = col(K.deep, lum, 0.9); ell(g, x, cy + 10, TR.rx + 40, TR.ry + 24); g.fill();
  for (const dd of [0, 18]) { ell(g, x, cy + dd * 0.35, TR.rx - dd, TR.ry - dd * 0.3); g.strokeStyle = col(K.white, lum, 0.95); g.lineWidth = 8; g.stroke(); }
  lighter(g, () => { ell(g, x, cy, TR.rx - 9, TR.ry - 3); g.strokeStyle = 'rgba(141,181,255,0.35)'; g.lineWidth = 16; g.stroke(); });
  g.strokeStyle = col(K.mid, lum, 0.5); g.lineWidth = 9; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; const ex = x + Math.cos(a) * (TR.rx - 6), ey = cy + Math.sin(a) * (TR.ry - 2); g.beginPath(); g.moveTo(ex - Math.cos(a) * 12, ey - Math.sin(a) * 4); g.lineTo(ex + Math.cos(a) * 12, ey + Math.sin(a) * 4); g.stroke(); }
  if (branch > 0.003) { // the new line: lights up outward
    const L = 840 * branch, bx = x + TR.rx;
    g.fillStyle = col(K.deep, lum, 0.9); g.fillRect(bx, cy - 18, L, 40);
    for (const dd of [-8, 8]) { g.strokeStyle = col(K.line, lum, 0.85); g.lineWidth = 5; g.beginPath(); g.moveTo(bx, cy + dd); g.lineTo(bx + L, cy + dd); g.stroke(); }
    lighter(g, () => { g.strokeStyle = 'rgba(141,181,255,0.5)'; g.lineWidth = 9; g.beginPath(); g.moveTo(bx, cy); g.lineTo(bx + L, cy); g.stroke(); });
  }
  g.restore();
};
/** the point lever: flip 0 (set to the loop) .. 1 (set to the new line) */
export const lever = (g: G, x: number, y: number, s: number, lum: number, flip: number, glow = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (glow > 0.01) lighter(g, () => glowDot(g, 0, -90, 150, 0.4 * glow));
  rrect(g, -42, -26, 84, 26, 6); g.fillStyle = lacq(g, -42, -26, 42, 0, lum); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.6); g.lineWidth = 3; g.stroke();
  const a = mix(-0.7, 0.7, flip);
  g.save(); g.translate(0, -20); g.rotate(a); g.strokeStyle = metal(g, -6, 6, lum); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -120); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = col(K.b3, lum * 1.05, 1, 0.1); g.beginPath(); g.arc(0, -126, 17, 0, TAU); g.fill(); g.restore();
  g.restore();
};
export const ball = (g: G, x: number, y: number, r: number, lum: number, glow = 0) => sphere(g, x, y, r, lum, glow);
