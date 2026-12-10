/* Objects for AUTOMATE THE ORDINARY (Zero-Decision Living). Cryothum-style, objects only, house palette. Same conventions
 * as ../looking2/draw.ts: world units on a plane the caller has set up, y = the floor the object stands on (up is negative). */
import * as D from '../looking2/draw';

type G = D.G;
const {col, K, TAU, clamp, mix, rrect, glowDot} = D;
export const lighter = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
const text = (g: G, s: string, x: number, y: number, size: number, fill: string, w = 600, spacing = 0) => {
  g.font = `${w} ${Math.round(size)}px InterTightR`; g.fillStyle = fill; g.textAlign = 'center'; g.textBaseline = 'middle';
  (g as unknown as {letterSpacing: string}).letterSpacing = `${spacing}px`; g.fillText(s, x, y); (g as unknown as {letterSpacing: string}).letterSpacing = '0px';
};
const metal = (g: G, x0: number, x1: number, lum: number) => {
  const mg = g.createLinearGradient(x0, 0, x1, 0);
  mg.addColorStop(0, col(K.grey, lum)); mg.addColorStop(0.24, col(K.line, lum)); mg.addColorStop(0.4, col(K.white, lum * 1.03));
  mg.addColorStop(0.64, col(K.mid, lum)); mg.addColorStop(1, col(K.dim, lum));
  return mg;
};
/** dark lacquer, lit from the upper left */
const lacquer = (g: G, x0: number, y0: number, x1: number, y1: number, lum: number, blue = 0) => {
  const lg = g.createLinearGradient(x0, y0, x1, y1);
  lg.addColorStop(0, col(K.grey, lum * 1.05, 1, blue)); lg.addColorStop(0.45, col(K.dim, lum, 1, blue)); lg.addColorStop(1, col(K.deep, lum, 1, blue));
  return lg;
};
export const star4 = (g: G, x: number, y: number, s: number, fill: string) => {
  g.fillStyle = fill;
  g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.08, y - s * 0.3, x + s * 0.3, y - s * 0.08, x + s, y); g.bezierCurveTo(x + s * 0.3, y + s * 0.08, x + s * 0.08, y + s * 0.3, x, y + s);
  g.bezierCurveTo(x - s * 0.08, y + s * 0.3, x - s * 0.3, y + s * 0.08, x - s, y); g.bezierCurveTo(x - s * 0.3, y - s * 0.08, x - s * 0.08, y - s * 0.3, x, y - s); g.fill();
};

/* ---------------------------------------------------------------- the wardrobe: a rail post and a shirt on a hanger */
/** a rail upright with a foot; y = floor, h = height of the bar */
export const post = (g: G, x: number, y: number, h: number, lum: number) => {
  g.fillStyle = metal(g, x - 7, x + 7, lum * 0.9); g.fillRect(x - 6, y - h, 12, h - 10);
  g.fillStyle = col(K.dim, lum * 1.2); rrect(g, x - 60, y - 14, 120, 14, 7); g.fill();
  g.fillStyle = col(K.line, lum, 0.35); g.fillRect(x - 56, y - 14, 112, 2);
  g.beginPath(); g.arc(x, y - h, 11, 0, TAU); g.fillStyle = metal(g, x - 11, x + 11, lum); g.fill();
};
export type Tone = {body: string; lum: number; blue: number};
/** a shirt on a hanger, hook at (x, y) on the rail; sw = swing about the hook, s = scale */
export const shirt = (g: G, x: number, y: number, s: number, lum: number, tone: Tone, sw = 0, glow = 0) => {
  g.save(); g.translate(x, y); g.rotate(sw); g.scale(s, s);
  // hook + hanger
  g.strokeStyle = metal(g, -10, 10, lum); g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 26); g.lineTo(0, 6); g.arc(-9, 6, 9, 0, Math.PI, true); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(-118, 70); g.lineTo(0, 26); g.lineTo(118, 70); g.stroke(); g.lineCap = 'butt';
  const L = lum * tone.lum, b = tone.blue;
  // sleeves (behind the body)
  const sg = g.createLinearGradient(-150, 60, 150, 260);
  sg.addColorStop(0, col(tone.body, L * 0.95, 1, b)); sg.addColorStop(1, col(tone.body, L * 0.62, 1, b));
  g.fillStyle = sg;
  g.beginPath(); g.moveTo(-96, 64); g.lineTo(-138, 104); g.lineTo(-150, 250); g.lineTo(-112, 254); g.lineTo(-100, 140); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(96, 64); g.lineTo(138, 104); g.lineTo(150, 250); g.lineTo(112, 254); g.lineTo(100, 140); g.closePath(); g.fill();
  // body
  const bg = g.createLinearGradient(-110, 60, 110, 380);
  bg.addColorStop(0, col(tone.body, L * 1.08, 1, b)); bg.addColorStop(0.55, col(tone.body, L * 0.86, 1, b)); bg.addColorStop(1, col(tone.body, L * 0.66, 1, b));
  g.fillStyle = bg;
  g.beginPath(); g.moveTo(-96, 64); g.quadraticCurveTo(-30, 52, 0, 56); g.quadraticCurveTo(30, 52, 96, 64);
  g.lineTo(104, 120); g.lineTo(100, 372); g.quadraticCurveTo(0, 388, -100, 372); g.lineTo(-104, 120); g.closePath(); g.fill();
  // folds: soft light and shade streaks
  g.fillStyle = col(K.white, L, 0.07); g.beginPath(); g.moveTo(-70, 120); g.quadraticCurveTo(-58, 250, -66, 370); g.lineTo(-48, 372); g.quadraticCurveTo(-44, 250, -54, 122); g.closePath(); g.fill();
  g.fillStyle = col(K.navy, 1, 0.18); g.beginPath(); g.moveTo(52, 130); g.quadraticCurveTo(62, 250, 56, 372); g.lineTo(78, 370); g.quadraticCurveTo(80, 250, 70, 128); g.closePath(); g.fill();
  // placket + buttons
  g.fillStyle = col(K.navy, 1, 0.22); g.fillRect(-3, 92, 6, 280);
  for (let i = 0; i < 5; i++) { g.fillStyle = col(K.line, L, 0.7); g.beginPath(); g.arc(0, 112 + i * 56, 4.5, 0, TAU); g.fill(); }
  // collar
  g.fillStyle = col(K.line, L * 0.95, 1, b * 0.6);
  g.beginPath(); g.moveTo(-40, 54); g.lineTo(0, 96); g.lineTo(-8, 106); g.lineTo(-52, 74); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(40, 54); g.lineTo(0, 96); g.lineTo(8, 106); g.lineTo(52, 74); g.closePath(); g.fill();
  g.fillStyle = col(K.navy, 1, 0.5); g.beginPath(); g.moveTo(-36, 56); g.quadraticCurveTo(0, 64, 36, 56); g.lineTo(0, 92); g.closePath(); g.fill();
  if (glow > 0.01) lighter(g, () => glowDot(g, 0, 210, 260, 0.22 * glow));
  g.restore();
};
/** the same shirt, folded, lying on a pile; y = bottom of this fold */
export const folded = (g: G, x: number, y: number, w: number, lum: number, tone: Tone, kind: 'shirt' | 'trousers' = 'shirt', top = false) => {
  const h = w * 0.17, L = lum * tone.lum, b = tone.blue, th = h * 0.62;
  // the top face, seen slightly from above (only the top of a pile shows it)
  if (top) {
    const tg = g.createLinearGradient(0, y - h - th, 0, y - h);
    tg.addColorStop(0, col(tone.body, L * 0.95, 1, b)); tg.addColorStop(1, col(tone.body, L * 1.12, 1, b));
    g.fillStyle = tg; g.beginPath(); g.moveTo(x - w / 2 + 6, y - h + 2); g.lineTo(x - w / 2 + 22, y - h - th); g.lineTo(x + w / 2 - 22, y - h - th); g.lineTo(x + w / 2 - 6, y - h + 2); g.closePath(); g.fill();
    if (kind === 'shirt') {
      const cy = y - h - th * 0.66, cw = w * 0.15;
      // collar band (a half ring, fabric tone, a touch lighter), then the two collar points
      g.strokeStyle = col(tone.body, L * 1.3, 1, b); g.lineWidth = th * 0.16; g.lineCap = 'round';
      g.beginPath(); g.ellipse(x, cy, cw, th * 0.26, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.lineCap = 'butt';
      g.fillStyle = col(tone.body, L * 1.22, 1, b);
      g.beginPath(); g.moveTo(x - cw * 1.02, cy); g.lineTo(x - 2, cy + th * 0.1); g.lineTo(x - cw * 0.5, cy + th * 0.44); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(x + cw * 1.02, cy); g.lineTo(x + 2, cy + th * 0.1); g.lineTo(x + cw * 0.5, cy + th * 0.44); g.closePath(); g.fill();
      g.strokeStyle = col(K.navy, 1, 0.3); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, cy + th * 0.12); g.lineTo(x, y - h - 2); g.stroke();
      for (let i = 0; i < 2; i++) { g.fillStyle = col(K.line, L * 0.9, 0.75); g.beginPath(); g.arc(x + 5, cy + th * 0.5 + i * th * 0.24, 2.2, 0, TAU); g.fill(); }
    } else {
      g.fillStyle = col(K.navy, 1, 0.3); g.fillRect(x - w / 2 + 26, y - h - th * 0.7, w - 52, 3);
    }
  }
  // the folded front edge: soft fabric, the sleeves tucked in at both sides
  const fg = g.createLinearGradient(0, y - h, 0, y);
  fg.addColorStop(0, col(tone.body, L * 1.0, 1, b)); fg.addColorStop(1, col(tone.body, L * 0.62, 1, b));
  g.fillStyle = fg; g.beginPath(); g.moveTo(x - w / 2 + 4, y - h); g.quadraticCurveTo(x, y - h - 3, x + w / 2 - 4, y - h);
  g.quadraticCurveTo(x + w / 2 + 3, y - h / 2, x + w / 2 - 4, y); g.quadraticCurveTo(x, y + 2, x - w / 2 + 4, y); g.quadraticCurveTo(x - w / 2 - 3, y - h / 2, x - w / 2 + 4, y - h); g.fill();
  g.strokeStyle = col(K.navy, 1, 0.28); g.lineWidth = 2;
  g.beginPath(); g.moveTo(x - w * 0.31, y - h + 4); g.quadraticCurveTo(x - w * 0.33, y - h / 2, x - w * 0.31, y - 4); g.moveTo(x + w * 0.31, y - h + 4); g.quadraticCurveTo(x + w * 0.33, y - h / 2, x + w * 0.31, y - 4); g.stroke();
  g.fillStyle = col(K.white, L, 0.1); g.fillRect(x - w / 2 + 12, y - h + 2, w - 24, 2.5);
};

/* ---------------------------------------------------------------- breakfast: a bowl; the gym: a trainer; and a coin */
export const bowl = (g: G, x: number, y: number, s: number, lum: number, spoon = 1) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  // spoon handle behind the rim
  if (spoon > 0.01) { g.strokeStyle = metal(g, 40, 140, lum); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(40, -100); g.lineTo(130, -190); g.stroke(); g.lineCap = 'butt'; }
  // contents: a mound of cereal above the rim
  for (let i = 0; i < 16; i++) {
    const u = (i + 0.5) / 16, px = -100 + 200 * u + Math.sin(i * 2.3) * 6, py = -104 - 18 * Math.sin(Math.PI * u) - (i % 3) * 5;
    g.fillStyle = col(i % 3 ? K.line : K.mid, lum * 0.92); g.beginPath(); g.ellipse(px, py, 14, 9, i, 0, TAU); g.fill();
  }
  // body
  const bg = g.createLinearGradient(-120, 0, 120, 0);
  bg.addColorStop(0, col(K.line, lum * 0.8)); bg.addColorStop(0.3, col(K.card, lum)); bg.addColorStop(0.7, col(K.mid, lum * 0.9)); bg.addColorStop(1, col(K.grey, lum * 0.8));
  g.fillStyle = bg; g.beginPath(); g.moveTo(-122, -100); g.bezierCurveTo(-118, -30, -60, -6, -40, -4); g.lineTo(40, -4); g.bezierCurveTo(60, -6, 118, -30, 122, -100); g.closePath(); g.fill();
  g.fillStyle = col(K.b3, Math.max(0.7, lum), 0.85); g.fillRect(-112, -66, 224, 6); // the blue band
  g.fillStyle = col(K.dim, lum); rrect(g, -46, -6, 92, 8, 4); g.fill();
  // rim
  g.strokeStyle = col(K.white, lum, 0.8); g.lineWidth = 4; g.beginPath(); g.ellipse(0, -100, 122, 12, 0, Math.PI, TAU); g.stroke();
  g.restore();
};
export const trainer = (g: G, x: number, y: number, s: number, lum: number, dir = 1) => {
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  // sole
  g.fillStyle = col(K.card, lum * 0.95); g.beginPath(); g.moveTo(-150, 0); g.lineTo(150, 0); g.quadraticCurveTo(176, -6, 170, -30); g.lineTo(-150, -30); g.quadraticCurveTo(-162, -16, -150, 0); g.fill();
  g.fillStyle = col(K.grey, lum); g.fillRect(-150, -6, 316, 6);
  // upper
  const ug = g.createLinearGradient(0, -160, 0, -30);
  ug.addColorStop(0, col(K.grey, lum * 1.15)); ug.addColorStop(1, col(K.dim, lum));
  g.fillStyle = ug;
  g.beginPath(); g.moveTo(-150, -30); g.lineTo(-146, -128); g.quadraticCurveTo(-140, -160, -106, -152); g.lineTo(-40, -126);
  g.quadraticCurveTo(40, -110, 110, -78); g.quadraticCurveTo(170, -58, 168, -30); g.closePath(); g.fill();
  // collar opening
  g.fillStyle = col(K.navy, 1); g.beginPath(); g.moveTo(-136, -140); g.quadraticCurveTo(-110, -158, -60, -132); g.quadraticCurveTo(-100, -128, -136, -132); g.closePath(); g.fill();
  // the blue stripe
  g.strokeStyle = col(K.b3, Math.max(0.75, lum)); g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-120, -50); g.quadraticCurveTo(-20, -60, 60, -100); g.stroke();
  // laces
  g.strokeStyle = col(K.line, lum, 0.85); g.lineWidth = 5;
  for (let i = 0; i < 4; i++) { const lx = -36 + i * 30, ly = -122 + i * 11; g.beginPath(); g.moveTo(lx - 10, ly - 4); g.lineTo(lx + 12, ly + 6); g.stroke(); }
  g.lineCap = 'butt';
  g.fillStyle = col(K.white, lum, 0.12); g.beginPath(); g.moveTo(-140, -120); g.quadraticCurveTo(-60, -128, 100, -84); g.lineTo(100, -80); g.quadraticCurveTo(-60, -122, -140, -114); g.closePath(); g.fill();
  g.restore();
};
/** a coin: tumble = rotation about the horizontal axis (a flip), wob = rotation about the vertical axis (a coin on its edge) */
export const coin = (g: G, x: number, cy: number, r: number, tumble: number, wob: number, lum: number) => {
  const ky = Math.cos(tumble), kx = Math.cos(wob), th = r * 0.13;
  const ey = Math.sin(tumble) * th, ex = Math.sin(wob) * th;
  g.save(); g.translate(x, cy);
  // edge
  g.fillStyle = col(K.mid, lum * 0.8);
  g.beginPath(); g.ellipse(ex, ey, Math.max(0.6, r * Math.abs(kx)), Math.max(0.6, r * Math.abs(ky)), 0, 0, TAU); g.fill();
  if (Math.abs(ex) > 0.5) g.fillRect(Math.min(0, ex), -r * Math.abs(ky), Math.abs(ex), 2 * r * Math.abs(ky));
  if (Math.abs(ey) > 0.5) g.fillRect(-r * Math.abs(kx), Math.min(0, ey), 2 * r * Math.abs(kx), Math.abs(ey));
  // face
  const rx = Math.max(0.6, r * Math.abs(kx)), ry = Math.max(0.6, r * Math.abs(ky));
  const fg = g.createLinearGradient(-rx, -ry, rx, ry);
  fg.addColorStop(0, col(K.white, lum)); fg.addColorStop(0.45, col(K.line, lum)); fg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = fg; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.8); g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, rx * 0.8, ry * 0.8, 0, 0, TAU); g.stroke();
  g.save(); g.scale(Math.abs(kx), Math.abs(ky)); star4(g, 0, 0, r * 0.42, col(K.b3, Math.max(0.7, lum), 0.9)); g.restore();
  g.restore();
};

/* ---------------------------------------------------------------- willpower: a matchbox standing on end, and its matches */
/** tray = how far the drawer has slid up (0..1); heads[i] = 1 while match i is still in the tray */
export const matchbox = (g: G, x: number, y: number, w: number, h: number, lum: number, tray: number, heads: number[]) => {
  const top = y - h, out = tray * h * 0.62;
  // the drawer, slid up out of the sleeve by `out`: back wall, the matches standing in it, a low front wall
  const dx = x - w / 2 + 12, dw = w - 24, dTop = top - out;
  g.fillStyle = col(K.dim, lum * 1.1); g.fillRect(dx, dTop, dw, out + 20);
  g.fillStyle = col(K.navy, 1); g.fillRect(dx + 8, dTop + 6, dw - 16, out + 14);
  const n = heads.length;
  heads.forEach((k, i) => {
    if (k <= 0.01) return;
    const hx = dx + 22 + ((dw - 44) * (i + 0.5)) / n, hy = dTop - 16 + (1 - k) * 40;
    g.globalAlpha = clamp(k);
    const sg = g.createLinearGradient(hx - 4, 0, hx + 4, 0); sg.addColorStop(0, col(K.line, lum * 0.55)); sg.addColorStop(0.5, col(K.line, lum * 0.78)); sg.addColorStop(1, col(K.line, lum * 0.5));
    g.fillStyle = sg; g.fillRect(hx - 4, hy, 8, out + 30);
    g.fillStyle = col(K.b3, Math.max(0.75, lum)); g.beginPath(); g.ellipse(hx, hy - 4, 9, 13, 0, 0, TAU); g.fill();
    g.fillStyle = col(K.white, 1, 0.35); g.beginPath(); g.ellipse(hx - 3, hy - 9, 3, 4, 0, 0, TAU); g.fill();
    g.globalAlpha = 1;
  });
  const fw0 = Math.min(out * 0.42, 70);
  const fg0 = g.createLinearGradient(0, top - fw0, 0, top); fg0.addColorStop(0, col(K.grey, lum * 1.05)); fg0.addColorStop(1, col(K.dim, lum * 1.1));
  g.fillStyle = fg0; g.fillRect(dx, top - fw0, dw, fw0 + 4);
  g.fillStyle = col(K.white, lum, 0.1); g.fillRect(dx, top - fw0, dw, 2.5);
  // the sleeve
  g.fillStyle = lacquer(g, x - w / 2, top, x + w / 2, y, lum * 1.05);
  rrect(g, x - w / 2, top, w, h, 10); g.fill();
  // striker strips
  for (const sx of [x - w / 2 + 4, x + w / 2 - 20]) {
    g.fillStyle = col(K.navy, 1, 0.85); g.fillRect(sx, top + 14, 16, h - 28);
    for (let j = 0; j < 22; j++) { g.fillStyle = col(K.grey, lum, 0.5); g.fillRect(sx + 3 + (j % 3) * 4, top + 20 + j * ((h - 40) / 22), 2, 2); }
  }
  // the label: the brand star
  g.strokeStyle = col(K.line, lum, 0.35); g.lineWidth = 2; rrect(g, x - w / 2 + 34, top + 30, w - 68, h - 60, 8); g.stroke();
  star4(g, x, top + h * 0.47, w * 0.2, col(K.glow, Math.max(0.6, lum), 0.85));
  g.fillStyle = col(K.white, lum, 0.1); g.fillRect(x - w / 2 + 6, top + 4, w - 12, 3);
};
/** a struck match, held at its base (x, y), pointing along `ang`; lit = flame (0..1), burnt = how charred */
export const match = (g: G, x: number, y: number, len: number, ang: number, lit: number, burnt: number, t: number, seed = 0) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = col(K.line, 0.9 * (1 - 0.5 * burnt)); g.fillRect(-4, -len, 8, len);
  if (burnt > 0.01) { g.fillStyle = col(K.navy, 1, 0.9 * burnt); g.fillRect(-4, -len, 8, len * 0.35 * burnt); }
  g.fillStyle = burnt > 0.5 ? col(K.dim, 1) : col(K.b3, 0.9); g.beginPath(); g.ellipse(0, -len - 4, 9, 13, 0, 0, TAU); g.fill();
  if (lit > 0.01) {
    const fl = 1 + 0.08 * Math.sin(t * 31 + seed) + 0.05 * Math.sin(t * 17 + seed * 2), H = 64 * lit * fl;
    lighter(g, () => {
      glowDot(g, 0, -len - 22, 150 * lit, 0.42 * lit, '170,200,255');
      const fg = g.createLinearGradient(0, -len - 4 - H, 0, -len + 6);
      fg.addColorStop(0, 'rgba(141,181,255,0)'); fg.addColorStop(0.35, `rgba(200,222,255,${0.85 * lit})`); fg.addColorStop(1, `rgba(244,248,255,${lit})`);
      g.fillStyle = fg; g.beginPath(); g.moveTo(0, -len - 4 - H);
      g.bezierCurveTo(16, -len - H * 0.5, 16, -len + 4, 0, -len + 6); g.bezierCurveTo(-16, -len + 4, -16, -len - H * 0.5, 0, -len - 4 - H); g.fill();
    });
  }
  g.restore();
};
/** a thin wisp of smoke rising from (x, y), k = 0..1 through its life */
export const smoke = (g: G, x: number, y: number, k: number, t: number, seed = 0) => {
  if (k <= 0.003 || k >= 0.997) return;
  const a = Math.sin(Math.PI * k) * 0.35;
  g.strokeStyle = `rgba(201,209,222,${a})`; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i <= 16; i++) { const u = i / 16, yy = y - u * 160 * (0.4 + k), xx = x + Math.sin(u * 7 + t * 3 + seed) * 14 * u; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
  g.stroke(); g.lineCap = 'butt';
};

/* ---------------------------------------------------------------- the bedroom: a bed, a gavel and its block, a window */
/** a bed seen side-on, headboard on the left. `under` is drawn between the mattress and the duvet (something in bed) */
export const bed = (g: G, x: number, y: number, w: number, lum: number, puff: number, under?: () => void) => {
  const L = x - w / 2, R = x + w / 2;
  // legs + frame
  g.fillStyle = col(K.deep, lum * 1.3); g.fillRect(L + 10, y - 40, 22, 40); g.fillRect(R - 32, y - 40, 22, 40);
  g.fillStyle = lacquer(g, L, y - 120, L, y - 40, lum); rrect(g, L, y - 120, w, 82, 10); g.fill();
  // headboard + footboard
  g.fillStyle = lacquer(g, L - 20, y - 420, L + 60, y, lum * 1.05); rrect(g, L - 26, y - 410, 48, 410, 18); g.fill();
  g.fillStyle = lacquer(g, R - 20, y - 220, R + 30, y, lum); rrect(g, R - 22, y - 210, 40, 210, 16); g.fill();
  g.fillStyle = col(K.white, lum, 0.12); g.fillRect(L - 20, y - 404, 3, 380);
  // mattress
  g.fillStyle = col(K.line, lum * 0.6); rrect(g, L + 20, y - 176, w - 44, 60, 16); g.fill();
  g.fillStyle = col(K.mid, lum * 0.8); g.fillRect(L + 24, y - 130, w - 52, 4);
  // pillow
  const pg = g.createLinearGradient(0, y - 250, 0, y - 176);
  pg.addColorStop(0, col(K.card, lum * 0.78)); pg.addColorStop(1, col(K.line, lum * 0.6));
  g.fillStyle = pg; D.smooth(g, [[L + 30, y - 178], [L + 40, y - 226], [L + 120, y - 252], [L + 210, y - 236], [L + 224, y - 186]]); g.fill();
  if (under) under();
  // duvet: puffs up when it's warm
  const top = y - 214 - 26 * puff;
  const dg = g.createLinearGradient(0, top - 30, 0, y - 70);
  dg.addColorStop(0, col(K.grey, lum * 1.02, 1, 0.5)); dg.addColorStop(0.5, col(K.grey, lum * 0.78, 1, 0.5)); dg.addColorStop(1, col(K.dim, lum * 0.95, 1, 0.45));
  g.fillStyle = dg;
  g.beginPath(); g.moveTo(L + 170, y - 176);
  g.bezierCurveTo(L + 190, top - 10, L + 260, top - 18, L + 330, top);
  g.bezierCurveTo(L + 400, top + 14, L + 450, top - 22 - 10 * puff, R - 150, top - 6);
  g.bezierCurveTo(R - 80, top + 6, R - 36, y - 196, R - 30, y - 150);
  g.lineTo(R - 34, y - 84); g.quadraticCurveTo(x, y - 62, L + 180, y - 84); g.closePath(); g.fill();
  // quilting
  g.strokeStyle = col(K.navy, 1, 0.25); g.lineWidth = 3;
  for (let i = 1; i < 4; i++) { const qx = L + 170 + ((w - 200) * i) / 4; g.beginPath(); g.moveTo(qx, top + 12); g.quadraticCurveTo(qx + 10, y - 140, qx, y - 86); g.stroke(); }
  g.fillStyle = col(K.white, lum, 0.1); g.beginPath(); g.moveTo(L + 200, top + 4); g.bezierCurveTo(L + 300, top - 10, L + 420, top - 6, R - 120, top + 2); g.lineTo(R - 120, top + 8); g.bezierCurveTo(L + 420, top, L + 300, top - 4, L + 200, top + 10); g.closePath(); g.fill();
  if (puff > 0.01) lighter(g, () => glowDot(g, x + 40, top + 60, 330, 0.12 * puff, '233,238,246'));
};
/** a gavel: head centred at (x, y), handle along `ang` (0 = straight down) */
export const gavel = (g: G, x: number, y: number, s: number, ang: number, lum: number, shine = 0) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  // handle
  const hg = g.createLinearGradient(-10, 0, 10, 0); hg.addColorStop(0, col(K.grey, lum)); hg.addColorStop(0.4, col(K.line, lum)); hg.addColorStop(1, col(K.dim, lum));
  g.fillStyle = hg; g.beginPath(); g.moveTo(-8, 20); g.lineTo(8, 20); g.lineTo(12, 210); g.quadraticCurveTo(0, 226, -12, 210); g.closePath(); g.fill();
  // head: a short cylinder seen side-on
  g.fillStyle = lacquer(g, 0, -40, 0, 40, lum * 1.15); rrect(g, -78, -38, 156, 76, 18); g.fill();
  g.fillStyle = metal(g, -78, 78, lum * 0.85); g.fillRect(-52, -38, 10, 76); g.fillRect(42, -38, 10, 76);
  g.fillStyle = col(K.card, lum * 0.9); rrect(g, -88, -30, 14, 60, 6); g.fill(); rrect(g, 74, -30, 14, 60, 6); g.fill();
  g.fillStyle = col(K.white, lum, 0.18); g.fillRect(-70, -32, 140, 5);
  if (shine > 0.01) lighter(g, () => glowDot(g, 0, 0, 170, 0.3 * shine));
  g.restore();
};
/** the sound block the gavel strikes; y = floor */
export const block = (g: G, x: number, y: number, r: number, lum: number, glow = 0) => {
  const h = r * 0.34, ry = r * 0.22;
  g.fillStyle = lacquer(g, x - r, y - h, x + r, y, lum); g.beginPath(); g.moveTo(x - r, y - h); g.lineTo(x - r, y); g.ellipse(x, y, r, ry, 0, Math.PI, 0, true); g.lineTo(x + r, y - h); g.closePath(); g.fill();
  g.fillStyle = col(K.grey, lum * 1.2); g.beginPath(); g.ellipse(x, y - h, r, ry, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.line, lum, 0.4); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - h, r * 0.7, ry * 0.7, 0, 0, TAU); g.stroke();
  if (glow > 0.01) lighter(g, () => glowDot(g, x, y - h, r * 2.2, 0.35 * glow));
};
/** a window frame floating in the dark: morning light (night = 0) turning to night with a moon rising (moon 0..1) */
export const windowPane = (g: G, x: number, y: number, w: number, h: number, lum: number, night: number, moon: number, t: number) => {
  const L = x - w / 2, T = y - h;
  g.save(); rrect(g, L, T, w, h, 14); g.clip();
  const sg = g.createLinearGradient(0, T, 0, y);
  const n = clamp(night);
  sg.addColorStop(0, `rgba(${mix(120, 12, n)},${mix(150, 16, n)},${mix(200, 26, n)},${0.5 * lum})`);
  sg.addColorStop(1, `rgba(${mix(200, 18, n)},${mix(214, 24, n)},${mix(236, 38, n)},${0.55 * lum})`);
  g.fillStyle = sg; g.fillRect(L, T, w, h);
  if (n > 0.01) for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(217,227,242,${0.6 * n * (0.5 + 0.5 * Math.sin(t * 2 + i * 3))})`; g.beginPath(); g.arc(L + w * D.hsh(i * 3.1), T + h * 0.7 * D.hsh(i * 5.7), 1.6 + D.hsh(i) * 1.6, 0, TAU); g.fill(); }
  if (moon > 0.01) {
    const mx = x + w * 0.16, my = mix(y + 80, T + h * 0.32, moon), mr = w * 0.13;
    lighter(g, () => glowDot(g, mx, my, mr * 4, 0.35 * n, '200,216,245'));
    g.fillStyle = col(K.card, 1); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.92, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
  }
  g.restore();
  // frame + mullions
  g.strokeStyle = lacquer(g, L, T, x + w / 2, y, lum * 1.2); g.lineWidth = 16; rrect(g, L, T, w, h, 14); g.stroke();
  g.lineWidth = 9; g.beginPath(); g.moveTo(x, T); g.lineTo(x, y); g.moveTo(L, T + h * 0.5); g.lineTo(L + w, T + h * 0.5); g.stroke();
  g.fillStyle = col(K.grey, lum * 1.1); rrect(g, L - 24, y + 4, w + 48, 18, 6); g.fill();
};

/* ---------------------------------------------------------------- the night before: a chair, a turntable of bowls, a shoe rack */
export const chair = (g: G, x: number, y: number, s: number, lum: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  // back legs (further: shorter, dimmer)
  g.fillStyle = col(K.deep, lum * 1.4); g.fillRect(-96, -250, 16, 236); g.fillRect(84, -250, 16, 236);
  // backrest
  g.fillStyle = lacquer(g, -120, -560, 120, -250, lum * 1.05);
  g.fillRect(-112, -560, 18, 312); g.fillRect(94, -560, 18, 312);
  rrect(g, -120, -566, 240, 70, 16); g.fill();
  rrect(g, -100, -470, 200, 22, 8); g.fill();
  g.fillStyle = col(K.white, lum, 0.14); g.fillRect(-112, -562, 230, 4);
  // seat
  g.fillStyle = col(K.grey, lum * 1.15); g.beginPath(); g.moveTo(-130, -262); g.lineTo(130, -262); g.lineTo(150, -236); g.lineTo(-150, -236); g.closePath(); g.fill();
  g.fillStyle = lacquer(g, -150, -236, 150, -206, lum); rrect(g, -152, -238, 304, 32, 8); g.fill();
  // front legs
  g.fillStyle = lacquer(g, -150, -210, -120, 0, lum); g.fillRect(-140, -210, 20, 210); g.fillRect(120, -210, 20, 210);
  g.fillStyle = col(K.deep, lum * 1.3); g.fillRect(-120, -110, 240, 10);
  g.restore();
};
export const SEAT_Y = -262;
/** a lazy susan carrying three bowls; rot = turn of the disc (radians); y = floor */
export const lazySusan = (g: G, x: number, y: number, r: number, rot: number, lum: number, glow = 0, stand = 100) => {
  const top = y - stand, ry = r * 0.26;
  g.fillStyle = lacquer(g, x - 40, top, x + 40, y, lum); rrect(g, x - 26, top + 10, 52, stand - 10, 10); g.fill();
  g.fillStyle = col(K.dim, lum * 1.2); g.beginPath(); g.ellipse(x, y - 4, 90, 18, 0, 0, TAU); g.fill();
  // disc edge + top
  g.fillStyle = lacquer(g, x - r, top, x + r, top + 24, lum * 1.05); g.beginPath(); g.ellipse(x, top + 14, r, ry, 0, 0, Math.PI); g.lineTo(x - r, top); g.ellipse(x, top, r, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  g.fillStyle = col(K.grey, lum * 1.25); g.beginPath(); g.ellipse(x, top, r, ry, 0, 0, TAU); g.fill();
  // tick marks that show the turn
  for (let i = 0; i < 24; i++) {
    const a = rot + (i / 24) * TAU, cx = x + Math.sin(a) * r * 0.9, cy = top + Math.cos(a) * ry * 0.9;
    g.fillStyle = col(K.line, lum, 0.25 + 0.25 * (Math.cos(a) > 0 ? 1 : 0)); g.beginPath(); g.arc(cx, cy, 3, 0, TAU); g.fill();
  }
  if (glow > 0.01) lighter(g, () => glowDot(g, x, top, r * 1.2, 0.18 * glow));
  // three bowls, back to front
  const B = [0, 1, 2].map((k) => { const a = rot + (k / 3) * TAU; return {a, d: Math.cos(a)}; }).sort((p, q) => p.d - q.d);
  B.forEach(({a, d}) => {
    const bx = x + Math.sin(a) * r * 0.58, by = top + d * ry * 0.58 + 4, k = 0.86 + 0.14 * d;
    bowl(g, bx, by, 0.52 * k, lum * (0.82 + 0.18 * d), 0);
  });
};
export const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
/** a low shoe rack of seven cubbies; booked[i] = 0..1 a trainer sliding into that day; lock = padlock closing */
export const shoeRack = (g: G, x: number, y: number, w: number, lum: number, booked: number[], lock: number, glow: number[]) => {
  const h = 210, L = x - w / 2, T = y - h - 24, cw = (w - 30) / 7;
  g.fillStyle = col(K.deep, lum * 1.3); g.fillRect(L + 14, y - 26, 16, 26); g.fillRect(L + w - 30, y - 26, 16, 26);
  g.fillStyle = lacquer(g, L, T, L + w, y, lum); rrect(g, L, T, w, h, 14); g.fill();
  g.fillStyle = col(K.white, lum, 0.12); g.fillRect(L + 8, T + 4, w - 16, 3);
  for (let i = 0; i < 7; i++) {
    const cx = L + 15 + cw * i, cy = T + 18;
    g.fillStyle = col(K.navy, 1); rrect(g, cx + 6, cy, cw - 12, 128, 8); g.fill();
    const gl = glow[i] || 0;
    if (gl > 0.01) lighter(g, () => { g.fillStyle = `rgba(57,125,255,${0.35 * gl})`; rrect(g, cx + 6, cy + 108, cw - 12, 20, 6); g.fill(); glowDot(g, cx + cw / 2, cy + 106, cw * 0.9, 0.3 * gl); });
    const k = booked[i] || 0;
    if (k > 0.01) {
      g.save(); g.beginPath(); g.rect(cx + 6, cy - 400, cw - 12, 528); g.clip();
      g.globalAlpha = clamp(k * 2);
      trainer(g, cx + cw / 2 - 2, cy + 116 - (1 - k) * 300, (cw - 14) / 330, lum * 0.9, 1);
      g.globalAlpha = 1; g.restore();
    }
    text(g, DAYS[i], cx + cw / 2, cy + 158, 28, gl > 0.3 ? col(K.glow, 1) : col(K.mid, lum), 500);
  }
  // padlock on the top right
  if (lock > 0.003) padlock(g, L + w - 60, T - 4, 0.9, lum, lock);
};
export const padlock = (g: G, x: number, y: number, s: number, lum: number, close: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= clamp(close * 3);
  const sh = 26 * (1 - clamp(close));
  g.strokeStyle = metal(g, -30, 30, lum); g.lineWidth = 10; g.beginPath(); g.moveTo(-22, -40); g.lineTo(-22, -70 - sh); g.arc(0, -70 - sh, 22, Math.PI, 0); g.lineTo(22, -40 - sh * 0.3); g.stroke();
  g.fillStyle = lacquer(g, -40, -48, 40, 0, lum * 1.2, 0.4); rrect(g, -40, -50, 80, 64, 12); g.fill();
  g.fillStyle = col(K.b3, 1); g.beginPath(); g.arc(0, -24, 8, 0, TAU); g.fill(); g.fillRect(-3, -24, 6, 18);
  if (close > 0.95) lighter(g, () => glowDot(g, 0, -24, 90, 0.4));
  g.restore();
};

/* ---------------------------------------------------------------- before you sleep: a nightstand, a tent card, a dome lamp */
export const nightstand = (g: G, x: number, y: number, w: number, h: number, lum: number) => {
  g.fillStyle = col(K.deep, lum * 1.3); g.fillRect(x - w / 2 + 12, y - 24, 14, 24); g.fillRect(x + w / 2 - 26, y - 24, 14, 24);
  g.fillStyle = lacquer(g, x - w / 2, y - h, x + w / 2, y, lum); rrect(g, x - w / 2, y - h, w, h - 20, 12); g.fill();
  g.fillStyle = col(K.grey, lum * 1.15); g.beginPath(); g.moveTo(x - w / 2 - 6, y - h); g.lineTo(x + w / 2 + 6, y - h); g.lineTo(x + w / 2, y - h + 12); g.lineTo(x - w / 2, y - h + 12); g.closePath(); g.fill();
  g.strokeStyle = col(K.navy, 1, 0.6); g.lineWidth = 3; g.strokeRect(x - w / 2 + 18, y - h + 40, w - 36, (h - 80) / 2);
  g.fillStyle = col(K.line, lum, 0.8); rrect(g, x - 22, y - h + 40 + (h - 80) / 4 - 4, 44, 8, 4); g.fill();
};
/** a folded card standing on a surface; ink = how much of tomorrow's first task is written (0..1) */
export const tentCard = (g: G, x: number, y: number, w: number, h: number, lum: number, ink: number, glow = 0) => {
  const T = y - h;
  g.fillStyle = col(K.mid, lum * 0.7); g.beginPath(); g.moveTo(x - w / 2 + 10, T + 6); g.lineTo(x + w / 2 - 10, T + 6); g.lineTo(x + w / 2 + 4, y); g.lineTo(x - w / 2 - 4, y); g.closePath(); g.fill();
  const cg = g.createLinearGradient(0, T, 0, y); cg.addColorStop(0, col(K.card, lum * 0.95)); cg.addColorStop(1, col(K.line, lum * 0.78));
  g.fillStyle = cg; g.beginPath(); g.moveTo(x - w / 2 + 14, T); g.lineTo(x + w / 2 - 14, T); g.lineTo(x + w / 2, y - 2); g.lineTo(x - w / 2, y - 2); g.closePath(); g.fill();
  // a check box and the written line
  g.strokeStyle = col(K.grey, lum); g.lineWidth = 3.5; g.strokeRect(x - w / 2 + 34, T + h * 0.38, 30, 30);
  const k = clamp(ink);
  if (k > 0.003) {
    g.save(); g.beginPath(); g.rect(x - w / 2 + 76, T, (w - 110) * k, h); g.clip();
    g.strokeStyle = col(K.b3, 0.95); g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= 60; i++) { const u = i / 60, px = x - w / 2 + 80 + (w - 120) * u, py = T + h * 0.38 + 16 + Math.sin(u * 38) * 9 * (0.6 + 0.4 * Math.sin(u * 7)) - (u * 31 % 1 < 0.15 ? 8 : 0); if (i) g.lineTo(px, py); else g.moveTo(px, py); }
    g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(x - w / 2 + 80, T + h * 0.72); g.quadraticCurveTo(x, T + h * 0.68, x + w * 0.1, T + h * 0.72); g.stroke(); g.lineCap = 'butt';
    g.restore();
  }
  if (glow > 0.01) lighter(g, () => glowDot(g, x, T + h * 0.5, w * 0.8, 0.18 * glow));
};
export const domeLamp = (g: G, x: number, y: number, s: number, lum: number, on: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (on > 0.01) lighter(g, () => glowDot(g, 0, -70, 300, 0.32 * on, '220,230,250'));
  g.fillStyle = col(K.dim, lum * 1.3); rrect(g, -56, -22, 112, 22, 8); g.fill();
  const dg = g.createRadialGradient(-20, -96, 4, 0, -60, 110);
  dg.addColorStop(0, col(K.card, mix(0.42, 0.85, on) * lum)); dg.addColorStop(0.6, col(K.line, mix(0.3, 0.72, on) * lum)); dg.addColorStop(1, col(K.grey, mix(0.3, 0.7, on) * lum));
  g.fillStyle = dg; g.beginPath(); g.moveTo(-74, -22); g.bezierCurveTo(-74, -150, 74, -150, 74, -22); g.closePath(); g.fill();
  g.restore();
};

/* ---------------------------------------------------------------- the default: a big toggle switch console */
/** flip: +1 lever up, -1 lever down (through 0 it points straight at you); pips = the tally lights; lock = the blue collar */
export const toggle = (g: G, x: number, y: number, s: number, flip: number, lum: number, pips: number[], lock: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const W = 300, H = 400;
  g.fillStyle = col(K.deep, lum * 1.3); g.fillRect(-120, -26, 30, 26); g.fillRect(90, -26, 30, 26);
  g.fillStyle = lacquer(g, -W / 2, -H, W / 2, 0, lum * 1.05); rrect(g, -W / 2, -H - 20, W, H - 4, 22); g.fill();
  g.fillStyle = col(K.white, lum, 0.12); g.fillRect(-W / 2 + 14, -H - 16, W - 28, 4);
  const cy = -H * 0.5 - 10;
  // the plate
  g.fillStyle = col(K.navy, 1); rrect(g, -100, cy - 130, 200, 260, 18); g.fill();
  if (lock > 0.01) lighter(g, () => { g.strokeStyle = `rgba(57,125,255,${0.9 * lock})`; g.lineWidth = 5; rrect(g, -100, cy - 130, 200, 260, 18); g.stroke(); glowDot(g, 0, cy, 220, 0.22 * lock); });
  else { g.strokeStyle = col(K.grey, lum, 0.8); g.lineWidth = 3; rrect(g, -100, cy - 130, 200, 260, 18); g.stroke(); }
  // tally pips
  pips.forEach((k, i) => {
    const px = -24 + i * 48, py = -H - 2 + 40;
    g.fillStyle = col(K.dim, lum * 1.4); g.beginPath(); g.arc(px, py, 12, 0, TAU); g.fill();
    if (k > 0.01) { g.fillStyle = col(K.glow, 1, k); g.beginPath(); g.arc(px, py, 9, 0, TAU); g.fill(); lighter(g, () => glowDot(g, px, py, 60, 0.45 * k)); }
  });
  // bezel
  g.fillStyle = metal(g, -46, 46, lum * 0.9); g.beginPath(); g.arc(0, cy, 46, 0, TAU); g.fill();
  g.fillStyle = col(K.deep, lum); g.beginPath(); g.arc(0, cy, 30, 0, TAU); g.fill();
  // the lever: foreshortened as it swings through you
  const f = clamp(flip, -1, 1), len = 120 * Math.abs(f), tip = 26 + 14 * (1 - Math.abs(f)), ty = cy - Math.sign(f || 1) * len;
  g.strokeStyle = metal(g, -14, 14, lum); g.lineWidth = 18 + 6 * (1 - Math.abs(f)); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, cy); g.lineTo(0, ty); g.stroke(); g.lineCap = 'butt';
  const tg = g.createRadialGradient(-tip * 0.3, ty - tip * 0.3, 2, 0, ty, tip);
  tg.addColorStop(0, col(K.white, lum * 1.05, 1, lock * 0.8)); tg.addColorStop(1, col(K.grey, lum, 1, lock * 0.8));
  g.fillStyle = tg; g.beginPath(); g.arc(0, ty, tip, 0, TAU); g.fill();
  // the lock collar
  if (lock > 0.01) {
    const cyc = mix(cy - 150, cy, clamp(lock));
    g.fillStyle = col(K.b3, 1, clamp(lock * 2)); rrect(g, -34, cyc - 16, 68, 32, 10); g.fill();
    g.fillStyle = col(K.white, 1, 0.3 * lock); g.fillRect(-28, cyc - 12, 56, 4);
  }
  g.restore();
};
/** a small switch tile for the wall of everyday choices */
export const tile = (g: G, x: number, y: number, s: number, flip: number, lum: number, on: number, lock = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lacquer(g, -60, -80, 60, 80, lum); rrect(g, -60, -80, 120, 160, 14); g.fill();
  g.strokeStyle = lock > 0.01 ? `rgba(57,125,255,${0.85 * lock})` : col(K.grey, lum, 0.7); g.lineWidth = 3; rrect(g, -60, -80, 120, 160, 14); g.stroke();
  g.fillStyle = col(K.navy, 1); rrect(g, -18, -44, 36, 88, 10); g.fill();
  const f = clamp(flip, -1, 1), ty = -f * 26;
  g.fillStyle = col(K.line, lum * (0.8 + 0.3 * on), 1, lock * 0.8); rrect(g, -14, ty - 16, 28, 32, 8); g.fill();
  if (on > 0.01) lighter(g, () => glowDot(g, 0, -60, 46, 0.5 * on));
  g.fillStyle = on > 0.01 ? col(K.glow, 1, 0.4 + 0.6 * on) : col(K.dim, lum * 1.4); g.beginPath(); g.arc(0, -62, 6, 0, TAU); g.fill();
  g.restore();
};

/* ---------------------------------------------------------------- where the energy goes: a book, a build, a telescope */
export const book = (g: G, x: number, y: number, s: number, lum: number, lit: number, turn: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (lit > 0.01) lighter(g, () => glowDot(g, 0, -150, 340, 0.16 * lit));
  // cover
  g.fillStyle = lacquer(g, -220, -280, 220, 0, lum, 0.5);
  g.beginPath(); g.moveTo(-230, -40); g.quadraticCurveTo(-120, -10, 0, 0); g.quadraticCurveTo(120, -10, 230, -40); g.lineTo(226, -60); g.quadraticCurveTo(110, -30, 0, -20); g.quadraticCurveTo(-110, -30, -226, -60); g.closePath(); g.fill();
  const pageL = lum * (0.6 + 0.16 * lit);
  // pages
  for (const sd of [-1, 1]) {
    const pg = g.createLinearGradient(0, -300, sd * 220, -20);
    pg.addColorStop(0, col(K.line, pageL)); pg.addColorStop(1, col(K.mid, pageL * 0.9));
    g.fillStyle = pg; g.beginPath(); g.moveTo(0, -20);
    g.quadraticCurveTo(sd * 110, -36, sd * 214, -64); g.lineTo(sd * 206, -296); g.quadraticCurveTo(sd * 100, -270, 0, -262); g.closePath(); g.fill();
    g.strokeStyle = col(K.mid, pageL, 0.55); g.lineWidth = 4;
    for (let i = 0; i < 7; i++) { const yy = -238 + i * 26; g.beginPath(); g.moveTo(sd * 26, yy + 2); g.quadraticCurveTo(sd * 100, yy - 6 + i * 0.4, sd * (170 - (i % 3) * 18), yy - 14 + i * 1.8); g.stroke(); }
  }
  g.fillStyle = col(K.navy, 1, 0.35); g.fillRect(-3, -262, 6, 242);
  // a page turning
  const u = clamp(turn);
  if (u > 0.01 && u < 0.99) {
    const kx = Math.cos(u * Math.PI);
    g.fillStyle = col(K.white, pageL * 0.95); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(kx * 110, -40 - 30 * Math.sin(u * Math.PI), kx * 206, -70 - 20 * Math.sin(u * Math.PI)); g.lineTo(kx * 200, -300 - 20 * Math.sin(u * Math.PI)); g.quadraticCurveTo(kx * 100, -280, 0, -262); g.closePath(); g.fill();
  }
  g.restore();
};
/** a dark glass block with a lit edge (the project, assembling); y = bottom */
export const brick = (g: G, x: number, y: number, w: number, h: number, lum: number, lit: number, a = 1) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= clamp(a);
  const d = w * 0.18;
  g.fillStyle = col(K.grey, lum * 1.2, 1, 0.3 + 0.4 * lit); g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x - w / 2 + d, y - h - d * 0.6); g.lineTo(x + w / 2 + d, y - h - d * 0.6); g.lineTo(x + w / 2, y - h); g.closePath(); g.fill();
  g.fillStyle = col(K.deep, lum * 1.2, 1, 0.3); g.beginPath(); g.moveTo(x + w / 2, y - h); g.lineTo(x + w / 2 + d, y - h - d * 0.6); g.lineTo(x + w / 2 + d, y - d * 0.6); g.lineTo(x + w / 2, y); g.closePath(); g.fill();
  g.fillStyle = lacquer(g, x - w / 2, y - h, x + w / 2, y, lum * 1.1, 0.35); g.fillRect(x - w / 2, y - h, w, h);
  g.strokeStyle = lit > 0.01 ? `rgba(141,181,255,${0.35 + 0.55 * lit})` : col(K.line, lum, 0.3); g.lineWidth = 2.5; g.strokeRect(x - w / 2 + 1, y - h + 1, w - 2, h - 2);
  if (lit > 0.01) lighter(g, () => { g.fillStyle = `rgba(57,125,255,${0.16 * lit})`; g.fillRect(x - w / 2, y - h, w, h); });
  g.restore();
};
/** a telescope on a tripod, the tube aimed along `ang` (radians from horizontal, negative = up) */
export const telescope = (g: G, x: number, y: number, s: number, ang: number, lum: number, lit: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const my = -330;
  g.strokeStyle = metal(g, -120, 120, lum * 0.9); g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, my); g.lineTo(-150, 0); g.moveTo(0, my); g.lineTo(150, 0); g.stroke();
  g.strokeStyle = col(K.dim, lum * 1.3); g.beginPath(); g.moveTo(0, my); g.lineTo(26, -10); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = col(K.grey, lum * 1.1); g.beginPath(); g.arc(0, my, 20, 0, TAU); g.fill();
  g.save(); g.translate(0, my - 14); g.rotate(ang);
  // tube: tapers toward the eyepiece
  const tg = g.createLinearGradient(0, -40, 0, 40); tg.addColorStop(0, col(K.line, lum)); tg.addColorStop(0.45, col(K.grey, lum * 1.05)); tg.addColorStop(1, col(K.deep, lum));
  g.fillStyle = tg; g.beginPath(); g.moveTo(-170, -24); g.lineTo(230, -40); g.lineTo(230, 40); g.lineTo(-170, 24); g.closePath(); g.fill();
  g.fillStyle = col(K.b3, Math.max(0.7, lum)); g.fillRect(150, -38, 16, 76);
  g.fillStyle = metal(g, 0, 0, lum); g.fillRect(-206, -14, 40, 28);
  g.fillStyle = col(K.dim, lum * 1.2); g.fillRect(40, -66, 90, 18); g.fillRect(70, -48, 10, 12);
  g.fillStyle = col(K.navy, 1); g.beginPath(); g.ellipse(232, 0, 10, 40, 0, 0, TAU); g.fill();
  if (lit > 0.01) lighter(g, () => { g.fillStyle = `rgba(200,222,255,${0.8 * lit})`; g.beginPath(); g.ellipse(232, 0, 8, 34, 0, 0, TAU); g.fill(); glowDot(g, 236, 0, 120, 0.4 * lit); });
  g.restore();
  g.restore();
};

/** a stream of light flowing along a quadratic curve from (x0, y0) to (x1, y1); k = how far it has travelled */
export const stream = (g: G, x0: number, y0: number, x1: number, y1: number, bend: number, k: number, a: number, t: number, seed = 0) => {
  if (a <= 0.003 || k <= 0.003) return;
  const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - bend;
  const P = (u: number) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  lighter(g, () => {
    g.beginPath();
    for (let i = 0; i <= 40; i++) { const q = P((k * i) / 40); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
    g.strokeStyle = `rgba(57,125,255,${0.28 * a})`; g.lineWidth = 16; g.lineCap = 'round'; g.stroke();
    g.strokeStyle = `rgba(210,226,255,${0.7 * a})`; g.lineWidth = 3.5; g.stroke(); g.lineCap = 'butt';
    for (let i = 0; i < 9; i++) {
      const u = ((hshT(i, seed) + t * 0.55) % 1) * k, q = P(u);
      glowDot(g, q[0], q[1], 16, 0.8 * a, '210,226,255');
    }
    const e = P(k); glowDot(g, e[0], e[1], 50, 0.7 * a);
  });
};
const hshT = (i: number, s: number) => D.hsh(i * 3.7 + s * 11.3);
