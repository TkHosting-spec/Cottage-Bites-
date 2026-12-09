/* Objects for WHEN SUCCESS MAKES YOU UNCOMFORTABLE (Cryothum-style, objects only, house palette). Same conventions as
 * ../looking2/draw.ts: world units on a plane the caller has set up, y = the floor the object stands on (up is negative). */
import * as D from '../looking2/draw';

type G = D.G;
const {col, K, TAU, clamp, mix, rrect, glowDot, smooth} = D;
const lighter = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
/** solid four-point star (the brand star's shape) */
export const star4 = (g: G, x: number, y: number, s: number, fill: string) => {
  g.fillStyle = fill;
  g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.08, y - s * 0.3, x + s * 0.3, y - s * 0.08, x + s, y); g.bezierCurveTo(x + s * 0.3, y + s * 0.08, x + s * 0.08, y + s * 0.3, x, y + s);
  g.bezierCurveTo(x - s * 0.08, y + s * 0.3, x - s * 0.3, y + s * 0.08, x - s, y); g.bezierCurveTo(x - s * 0.3, y - s * 0.08, x - s * 0.08, y - s * 0.3, x, y - s); g.fill();
};
const metal = (g: G, x0: number, x1: number, lum: number, blue = 0) => {
  const mg = g.createLinearGradient(x0, 0, x1, 0);
  mg.addColorStop(0, col(K.grey, lum, 1, blue)); mg.addColorStop(0.22, col(K.line, lum, 1, blue)); mg.addColorStop(0.38, col(K.white, lum * 1.04, 1, blue));
  mg.addColorStop(0.62, col(K.mid, lum, 1, blue)); mg.addColorStop(1, col(K.dim, lum, 1, blue));
  return mg;
};

/* ---------------------------------------------------------------- plinth: the display pedestal (returns the top y) */
export const plinth = (g: G, x: number, y: number, w: number, h: number, lum = 1) => {
  g.fillStyle = col(K.deep, lum); rrect(g, x - w / 2 - 16, y - 24, w + 32, 24, 6); g.fill();
  g.fillStyle = col(K.line, lum, 0.6); g.fillRect(x - w / 2 - 16, y - 24, w + 32, 2);
  const cg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  cg.addColorStop(0, col(K.deep, lum)); cg.addColorStop(0.3, col(K.grey, lum * 0.95)); cg.addColorStop(0.55, col(K.dim, lum)); cg.addColorStop(1, col(K.navy, lum * 1.4));
  g.fillStyle = cg; g.fillRect(x - w / 2, y - h + 18, w, h - 42);
  const vg = g.createLinearGradient(0, y - h, 0, y - h + 120); vg.addColorStop(0, `rgba(210,225,255,${0.16 * lum})`); vg.addColorStop(1, 'rgba(210,225,255,0)');
  g.fillStyle = vg; g.fillRect(x - w / 2, y - h + 18, w, 120);
  g.fillStyle = col(K.mid, lum); rrect(g, x - w / 2 - 12, y - h, w + 24, 18, 5); g.fill();
  g.fillStyle = col(K.white, lum, 0.85); g.fillRect(x - w / 2 - 12, y - h, w + 24, 2.5);
  return y - h;
};

/* ---------------------------------------------------------------- the trophy (y = its base on the plinth); returns its star */
export const trophy = (g: G, x: number, y: number, s: number, lum = 1, shine = 0, blue = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  // base: two tiers and a plate
  g.fillStyle = col(K.deep, lum); rrect(g, -78, -42, 156, 42, 6); g.fill();
  g.fillStyle = col(K.line, lum, 0.8); g.fillRect(-78, -42, 156, 2.5);
  g.fillStyle = metal(g, -40, 40, lum * 0.9, blue); rrect(g, -38, -30, 76, 16, 3); g.fill();
  g.fillStyle = col(K.dim, lum); rrect(g, -56, -64, 112, 22, 5); g.fill();
  g.fillStyle = col(K.line, lum, 0.7); g.fillRect(-56, -64, 112, 2);
  // stem with a knot
  g.fillStyle = metal(g, -16, 16, lum, blue);
  g.beginPath(); g.moveTo(-24, -64); g.quadraticCurveTo(-8, -84, -9, -112); g.lineTo(9, -112); g.quadraticCurveTo(8, -84, 24, -64); g.closePath(); g.fill();
  g.fillStyle = metal(g, -22, 22, lum, blue); g.beginPath(); g.ellipse(0, -114, 22, 11, 0, 0, TAU); g.fill();
  g.fillStyle = metal(g, -12, 12, lum, blue); g.fillRect(-9, -140, 18, 26);
  // handles
  g.strokeStyle = metal(g, -150, 150, lum, blue); g.lineWidth = 13; g.lineCap = 'round';
  for (const k of [-1, 1]) {
    g.beginPath(); g.moveTo(k * 80, -282); g.bezierCurveTo(k * 150, -292, k * 150, -196, k * 46, -176); g.stroke();
  }
  g.lineCap = 'butt';
  // bowl
  const bowl = () => { g.beginPath(); g.moveTo(-16, -140); g.bezierCurveTo(-74, -150, -96, -236, -92, -300); g.lineTo(92, -300); g.bezierCurveTo(96, -236, 74, -150, 16, -140); g.closePath(); };
  bowl(); g.fillStyle = metal(g, -96, 96, lum, blue); g.fill();
  // a soft vertical shade and a bright band near the rim
  g.save(); bowl(); g.clip();
  const sh = g.createLinearGradient(0, -300, 0, -140); sh.addColorStop(0, 'rgba(255,255,255,0.10)'); sh.addColorStop(0.65, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = sh; g.fillRect(-100, -300, 200, 160);
  g.fillStyle = col(K.white, lum, 0.35); g.fillRect(-100, -288, 200, 5);
  g.restore();
  // rim and its inner shadow
  g.fillStyle = col(K.deep, lum); g.beginPath(); g.ellipse(0, -300, 92, 14, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.white, lum, 0.9); g.lineWidth = 3; g.beginPath(); g.ellipse(0, -300, 92, 14, 0, 0, TAU); g.stroke();
  g.strokeStyle = col(K.b3, lum, 0.7 + 0.3 * blue); g.lineWidth = 2; g.beginPath(); g.ellipse(0, -298, 80, 9, 0, 0.15, Math.PI - 0.15); g.stroke();
  // the emblem: the brand star
  star4(g, 0, -222, 26, col(K.b3, Math.max(0.6, lum), 1));
  lighter(g, () => glowDot(g, 0, -222, 46, 0.22 * lum + 0.4 * blue));
  g.restore();
  if (shine > 0.003) D.glint(g, x + 62 * s, y - 296 * s, 34 * s * (0.6 + 0.4 * shine), shine);
  return {x, y: y - 222 * s};
};

/* ---------------------------------------------------------------- the candle: worked for ages */
export const candle = (g: G, x: number, y: number, w: number, h: number, lum = 1, flame = 1, t = 0) => {
  const top = y - h;
  // wax pool at the base
  g.fillStyle = col(K.line, lum * 0.8); g.beginPath(); g.ellipse(x, y - 3, w * 0.72, 9, 0, 0, TAU); g.fill();
  if (h > 4) {
    const wg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    wg.addColorStop(0, col(K.mid, lum)); wg.addColorStop(0.35, col(K.white, lum)); wg.addColorStop(1, col(K.grey, lum));
    g.fillStyle = wg; g.fillRect(x - w / 2, top, w, h);
    // drips down the side
    g.fillStyle = col(K.card, lum);
    for (const [dx, len] of [[-0.32, 0.28], [0.12, 0.42], [0.36, 0.18]]) {
      const L = Math.min(h - 6, h * len + 18), xx = x + dx * w;
      rrect(g, xx - 6, top, 12, L, 6); g.fill();
    }
    // the warm glow on the wax under the flame
    const gg = g.createLinearGradient(0, top, 0, top + 90); gg.addColorStop(0, `rgba(230,238,255,${0.4 * flame * lum})`); gg.addColorStop(1, 'rgba(230,238,255,0)');
    g.fillStyle = gg; g.fillRect(x - w / 2, top, w, Math.min(h, 90));
    g.fillStyle = col(K.white, lum); g.beginPath(); g.ellipse(x, top, w / 2, 9, 0, 0, TAU); g.fill();
    g.fillStyle = col(K.line, lum); g.beginPath(); g.ellipse(x, top + 1, w / 2 - 8, 5, 0, 0, TAU); g.fill();
  }
  // wick
  g.strokeStyle = col(K.deep, 1); g.lineWidth = 3; g.beginPath(); g.moveTo(x, top); g.quadraticCurveTo(x + 2, top - 10, x + 1, top - 16); g.stroke();
  if (flame > 0.003) {
    const fh = 56 * flame, sway = Math.sin(t * 9) * 3 + Math.sin(t * 23) * 1.5, fy = top - 14;
    lighter(g, () => {
      glowDot(g, x, fy - fh * 0.45, 140 * flame, 0.35 * flame);
      glowDot(g, x, fy - fh * 0.4, 50 * flame, 0.6 * flame, '220,232,255');
    });
    smooth(g, [[x, fy - fh + sway], [x + 11 * flame, fy - fh * 0.38], [x + 7 * flame, fy], [x - 7 * flame, fy], [x - 11 * flame, fy - fh * 0.38]], true, 0.65);
    g.fillStyle = `rgba(214,228,255,${0.95 * flame})`; g.fill();
    smooth(g, [[x, fy - fh * 0.62 + sway * 0.6], [x + 5 * flame, fy - fh * 0.2], [x, fy - 2], [x - 5 * flame, fy - fh * 0.2]], true, 0.65);
    g.fillStyle = `rgba(57,125,255,${0.9 * flame})`; g.fill();
  }
  return {x, y: top - 14 - 28 * flame};
};

/* ---------------------------------------------------------------- the glass display case */
export const glassCase = (g: G, x: number, y: number, w: number, h: number, a = 1, lum = 1) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a;
  const L = x - w / 2, R = x + w / 2, T = y - h, dep = 26;
  g.fillStyle = 'rgba(205,222,255,0.06)'; g.fillRect(L, T, w, h);
  g.beginPath(); g.moveTo(L, T); g.lineTo(L + dep, T - dep * 0.6); g.lineTo(R + dep, T - dep * 0.6); g.lineTo(R, T); g.closePath(); g.fillStyle = 'rgba(220,232,255,0.10)'; g.fill();
  g.strokeStyle = col(K.white, lum, 0.55); g.lineWidth = 3; g.strokeRect(L, T, w, h);
  g.beginPath(); g.moveTo(L, T); g.lineTo(L + dep, T - dep * 0.6); g.lineTo(R + dep, T - dep * 0.6); g.lineTo(R, T); g.moveTo(R + dep, T - dep * 0.6); g.lineTo(R + dep, y - dep * 0.6); g.lineTo(R, y); g.stroke();
  lighter(g, () => {
    g.fillStyle = `rgba(235,242,255,${0.10 * lum})`;
    g.beginPath(); g.moveTo(L + w * 0.1, T); g.lineTo(L + w * 0.26, T); g.lineTo(L + w * 0.02, y); g.lineTo(L, y); g.lineTo(L, T + h * 0.3); g.closePath(); g.fill();
    g.fillStyle = `rgba(235,242,255,${0.05 * lum})`;
    g.beginPath(); g.moveTo(L + w * 0.34, T); g.lineTo(L + w * 0.4, T); g.lineTo(L + w * 0.12, y); g.lineTo(L + w * 0.06, y); g.closePath(); g.fill();
    g.strokeStyle = `rgba(235,242,255,${0.55 * lum})`; g.lineWidth = 4; g.beginPath(); g.moveTo(L + 3, T + 3); g.lineTo(R - 3, T + 3); g.stroke();
  });
  g.restore();
};
/** a laser post with emitter nodes (y = floor); returns the node heights */
export const laserPost = (g: G, x: number, y: number, h: number, lum = 1, on = 0, n = 4) => {
  g.fillStyle = col(K.deep, lum); rrect(g, x - 26, y - 14, 52, 14, 5); g.fill();
  const pg = g.createLinearGradient(x - 9, 0, x + 9, 0); pg.addColorStop(0, col(K.grey, lum)); pg.addColorStop(0.4, col(K.line, lum)); pg.addColorStop(1, col(K.dim, lum));
  g.fillStyle = pg; g.fillRect(x - 9, y - h, 18, h - 14);
  g.fillStyle = col(K.mid, lum); rrect(g, x - 13, y - h - 10, 26, 14, 5); g.fill();
  const ys: number[] = [];
  for (let i = 0; i < n; i++) {
    const yy = y - h * (0.2 + 0.72 * (i / (n - 1))); ys.push(yy);
    g.fillStyle = col(K.navy, 1.6); g.beginPath(); g.arc(x, yy, 9, 0, TAU); g.fill();
    g.fillStyle = on > 0.01 ? `rgba(141,181,255,${0.4 + 0.6 * on})` : col(K.dim, lum); g.beginPath(); g.arc(x, yy, 5, 0, TAU); g.fill();
    if (on > 0.01) lighter(g, () => glowDot(g, x, yy, 30, 0.55 * on));
  }
  return ys;
};
/** a laser beam: a hot core and a soft glow */
export const beam = (g: G, x0: number, y0: number, x1: number, y1: number, a: number) => {
  if (a <= 0.003) return;
  lighter(g, () => {
    g.lineCap = 'round';
    g.strokeStyle = `rgba(57,125,255,${0.16 * a})`; g.lineWidth = 16; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = `rgba(110,160,255,${0.45 * a})`; g.lineWidth = 5; g.stroke();
    g.strokeStyle = `rgba(225,236,255,${0.85 * a})`; g.lineWidth = 1.6; g.stroke();
    g.lineCap = 'butt';
  });
};

/* ---------------------------------------------------------------- the rosette: "well done" (centred at x, y) */
export const rosette = (g: G, x: number, y: number, s: number, rot = 0, lum = 1, tails = 1) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (tails > 0.01) for (const k of [-1, 1]) {
    g.save(); g.rotate(k * 0.22);
    const L = 120 * tails;
    g.beginPath(); g.moveTo(-22, 10); g.lineTo(22, 10); g.lineTo(24, L); g.lineTo(0, L - 22); g.lineTo(-24, L); g.closePath();
    const tg = g.createLinearGradient(-24, 0, 24, 0); tg.addColorStop(0, col(K.b3, lum * 0.75)); tg.addColorStop(0.45, col(K.b3, lum)); tg.addColorStop(1, col(K.b3, lum * 0.6));
    g.fillStyle = tg; g.fill();
    g.fillStyle = col(K.white, lum, 0.35); g.fillRect(-22, 10, 44, 3);
    g.restore();
  }
  const N = 28; g.beginPath();
  for (let i = 0; i <= N * 2; i++) { const a = (i / (N * 2)) * TAU, r = i % 2 ? 58 : 66; const px = Math.cos(a) * r, py = Math.sin(a) * r; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
  g.closePath();
  const rg = g.createRadialGradient(-18, -22, 6, 0, 0, 70); rg.addColorStop(0, col(K.white, lum)); rg.addColorStop(1, col(K.line, lum * 0.8));
  g.fillStyle = rg; g.fill();
  g.fillStyle = col(K.b3, lum); g.beginPath(); g.arc(0, 0, 40, 0, TAU); g.fill();
  g.strokeStyle = col(K.white, lum, 0.8); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 33, 0, TAU); g.stroke();
  star4(g, 0, 0, 20, col(K.white, lum * 1.05));
  g.restore();
};

/* ---------------------------------------------------------------- dice: "I just got lucky" (centred at x, y) */
const PIPS: Record<number, number[][]> = {1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]};
export const die = (g: G, x: number, y: number, s: number, ang = 0, face = 6, lum = 1) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  const h = s / 2;
  // the side face, so it reads as a cube
  g.fillStyle = col(K.mid, lum); g.beginPath(); g.moveTo(-h, -h); g.lineTo(-h + s * 0.16, -h - s * 0.13); g.lineTo(h + s * 0.16, -h - s * 0.13); g.lineTo(h + s * 0.16, h - s * 0.13); g.lineTo(h, h); g.lineTo(h, -h); g.closePath(); g.fill();
  const fg = g.createLinearGradient(-h, -h, h, h); fg.addColorStop(0, col(K.white, lum)); fg.addColorStop(1, col(K.line, lum * 0.9));
  rrect(g, -h, -h, s, s, s * 0.16); g.fillStyle = fg; g.fill();
  g.strokeStyle = col(K.white, lum, 0.8); g.lineWidth = 2; g.stroke();
  g.fillStyle = col(K.deep, 1);
  for (const [px, py] of PIPS[face] || PIPS[6]) { g.beginPath(); g.arc(px * s * 0.26, py * s * 0.26, s * 0.085, 0, TAU); g.fill(); }
  g.restore();
};

/* ---------------------------------------------------------------- the rating card: "people say you're good at this" */
export const starCard = (g: G, x: number, cy: number, w: number, n: number, lum = 1, a = 1) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a;
  const h = w * 0.3;
  rrect(g, x - w / 2, cy - h / 2, w, h, 22); g.fillStyle = 'rgba(14,18,27,0.86)'; g.fill();
  g.strokeStyle = col(K.line, lum, 0.55); g.lineWidth = 2.5; g.stroke();
  for (let i = 0; i < 5; i++) {
    const k = clamp(n - i), sx = x + (i - 2) * w * 0.17, s = w * 0.055 * (1 + 0.25 * Math.sin(Math.PI * k));
    star5(g, sx, cy, s, k > 0.5 ? K.glow : K.dim);
    if (k > 0.01) lighter(g, () => glowDot(g, sx, cy, s * 3, 0.45 * k));
  }
  g.restore();
};
const star5 = (g: G, x: number, y: number, r: number, fill: string) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
  g.closePath(); g.fillStyle = fill; g.fill();
};

/* ---------------------------------------------------------------- the hourglass: "give it a month" (centred at x, cy) */
export const hourglass = (g: G, x: number, cy: number, s: number, ang = 0, top = 0, bot = 1, lum = 1, t = 0) => {
  g.save(); g.translate(x, cy); g.rotate(ang); g.scale(s, s);
  const bulb = (sgn: number) => { g.beginPath(); g.moveTo(-58, sgn * 112); g.bezierCurveTo(-62, sgn * 40, -8, sgn * 22, -7, 0); g.lineTo(7, 0); g.bezierCurveTo(8, sgn * 22, 62, sgn * 40, 58, sgn * 112); g.closePath(); };
  // sand, drawn only when roughly upright (screen-space up/down)
  const up = Math.abs(Math.sin(ang)) < 0.2;
  if (up) {
    const flipped = Math.cos(ang) < 0;
    const sandTop = flipped ? bot : top, sandBot = flipped ? top : bot; // the caller's top/bottom are in screen space
    g.save(); g.fillStyle = col(K.b3, lum * 0.95);
    // the upper bulb (local -y when upright, +y when flipped): sand sits at its neck
    const drawPile = (sgn: number, amt: number, atNeck: boolean) => {
      if (amt <= 0.01) return;
      g.save(); bulb(sgn); g.clip();
      const ext = 112 * Math.sqrt(amt);
      if (atNeck) g.fillRect(-70, sgn > 0 ? 0 : -ext, 140, ext);
      else { g.beginPath(); g.moveTo(-70, sgn * 112); g.lineTo(-70, sgn * (112 - ext * 0.8)); g.quadraticCurveTo(0, sgn * (112 - ext * 1.25), 70, sgn * (112 - ext * 0.8)); g.lineTo(70, sgn * 112); g.closePath(); g.fill(); }
      g.restore();
    };
    const upSign = flipped ? 1 : -1;
    drawPile(upSign, sandTop, true);
    drawPile(-upSign, sandBot, false);
    if (sandTop > 0.01 && sandBot < 0.99) { // the falling stream
      lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.9 * lum})`; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(t * 40) * 0.6, -upSign * 100); g.stroke(); });
    }
    g.restore();
  }
  for (const sgn of [-1, 1]) {
    bulb(sgn); g.fillStyle = 'rgba(205,222,255,0.07)'; g.fill(); g.strokeStyle = col(K.white, lum, 0.6); g.lineWidth = 3; g.stroke();
  }
  lighter(g, () => { g.strokeStyle = `rgba(235,242,255,${0.3 * lum})`; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-40, -96); g.quadraticCurveTo(-36, -50, -14, -24); g.stroke(); g.lineCap = 'butt'; });
  for (const sgn of [-1, 1]) {
    g.fillStyle = metal(g, -80, 80, lum); rrect(g, -78, sgn > 0 ? 112 : -130, 156, 18, 6); g.fill();
    g.fillStyle = col(K.mid, lum); g.fillRect(-70, -112, 8, 224); g.fillRect(62, -112, 8, 224);
  }
  g.restore();
};

/* ---------------------------------------------------------------- the magnifying glass: "they'll work it out" */
export const magnifier = (g: G, x: number, y: number, r: number, ang = 0.8, lum = 1) => {
  g.save(); g.translate(x, y);
  g.save(); g.rotate(ang);
  g.fillStyle = metal(g, -16, 16, lum); rrect(g, r + 4, -11, 34, 22, 6); g.fill();
  g.fillStyle = col(K.deep, lum); rrect(g, r + 36, -15, r * 1.25, 30, 15); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.8); g.lineWidth = 2; g.stroke();
  g.restore();
  g.fillStyle = 'rgba(190,212,255,0.10)'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.strokeStyle = metal(g, -r, r, lum); g.lineWidth = 16; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
  lighter(g, () => {
    g.strokeStyle = `rgba(235,242,255,${0.45 * lum})`; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.arc(0, 0, r * 0.72, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); g.lineCap = 'butt';
  });
  g.restore();
};

/* ---------------------------------------------------------------- party: confetti cannon and the level meter */
export const cannon = (g: G, x: number, y: number, s: number, ang = 0, lum = 1, kick = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col(K.deep, lum); rrect(g, -44, -18, 88, 18, 6); g.fill();
  g.translate(0, -18); g.rotate(ang);
  g.translate(0, kick * 10);
  const cg = g.createLinearGradient(-30, 0, 30, 0); cg.addColorStop(0, col(K.grey, lum)); cg.addColorStop(0.4, col(K.white, lum)); cg.addColorStop(1, col(K.mid, lum));
  g.fillStyle = cg; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(40, -130); g.lineTo(-40, -130); g.closePath(); g.fill();
  g.fillStyle = col(K.b3, lum); g.fillRect(-26, -76, 52, 14);
  g.fillStyle = col(K.deep, 1); g.beginPath(); g.ellipse(0, -130, 40, 9, 0, 0, TAU); g.fill();
  g.restore();
};
export const meter = (g: G, x: number, y: number, h: number, level: number, lum = 1, n = 14) => {
  const w = 54, sg = (h - 30) / n;
  rrect(g, x - w / 2, y - h, w, h, 12); g.fillStyle = col(K.deep, lum); g.fill(); g.strokeStyle = col(K.line, lum, 0.55); g.lineWidth = 2; g.stroke();
  for (let i = 0; i < n; i++) {
    const on = level * n - i, yy = y - 15 - (i + 1) * sg;
    const lit = clamp(on);
    g.fillStyle = lit > 0.01 ? (i >= n - 3 ? `rgba(244,247,252,${0.3 + 0.7 * lit})` : `rgba(57,125,255,${0.3 + 0.7 * lit})`) : col(K.dim, lum);
    rrect(g, x - w / 2 + 10, yy + 2, w - 20, sg - 5, 3); g.fill();
    if (lit > 0.01 && i >= n - 4) lighter(g, () => glowDot(g, x, yy + sg / 2, 40, 0.3 * lit));
  }
};

/* ---------------------------------------------------------------- the results card (front: a rising line; back: written wins) */
export const chartCard = (g: G, x: number, cy: number, w: number, h: number, k: number, lum = 1, t = 0) => {
  rrect(g, x - w / 2, cy - h / 2, w, h, 24); g.fillStyle = 'rgba(14,18,27,0.9)'; g.fill(); g.strokeStyle = col(K.line, lum, 0.55); g.lineWidth = 2.5; g.stroke();
  const L = x - w / 2 + 34, R = x + w / 2 - 34, T = cy - h / 2 + 40, B = cy + h / 2 - 34;
  g.strokeStyle = 'rgba(201,209,222,0.10)'; g.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) { const yy = mix(B, T, i / 3); g.beginPath(); g.moveTo(L, yy); g.lineTo(R, yy); g.stroke(); }
  const P = [[0, 0.06], [0.12, 0.1], [0.22, 0.08], [0.34, 0.2], [0.46, 0.18], [0.58, 0.36], [0.7, 0.42], [0.8, 0.62], [0.9, 0.74], [1, 0.95]];
  const N = Math.max(1, Math.floor(k * (P.length - 1) * 8));
  const pts: number[][] = [];
  for (let i = 0; i <= N; i++) {
    const u = (i / ((P.length - 1) * 8)) * (P.length - 1), j = Math.min(P.length - 2, Math.floor(u)), f = u - j;
    pts.push([mix(L, R, mix(P[j][0], P[j + 1][0], f)), mix(B, T, mix(P[j][1], P[j + 1][1], f))]);
  }
  if (k > 0.002) {
    const ag = g.createLinearGradient(0, T, 0, B); ag.addColorStop(0, 'rgba(57,125,255,0.32)'); ag.addColorStop(1, 'rgba(57,125,255,0)');
    g.beginPath(); g.moveTo(pts[0][0], B); for (const p of pts) g.lineTo(p[0], p[1]); g.lineTo(pts[pts.length - 1][0], B); g.closePath(); g.fillStyle = ag; g.fill();
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.strokeStyle = K.glow; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
    const hd = pts[pts.length - 1];
    lighter(g, () => glowDot(g, hd[0], hd[1], 46, 0.8));
    g.fillStyle = K.white; g.beginPath(); g.arc(hd[0], hd[1], 7 + Math.sin(t * 6) * 0.8, 0, TAU); g.fill();
  }
};
export const winsCard = (g: G, x: number, cy: number, w: number, h: number, rows: number, lum = 1, glow = 0) => {
  rrect(g, x - w / 2, cy - h / 2, w, h, 24); g.fillStyle = 'rgba(14,18,27,0.9)'; g.fill();
  g.strokeStyle = glow > 0.01 ? `rgba(141,181,255,${0.55 + 0.4 * glow})` : col(K.line, lum, 0.55); g.lineWidth = 2.5 + 1.5 * glow; g.stroke();
  if (glow > 0.01) lighter(g, () => glowDot(g, x, cy, w * 0.9, 0.22 * glow));
  const L = x - w / 2 + 44, rh = (h - 70) / 3;
  for (let i = 0; i < 3; i++) {
    const k = clamp(rows * 3 - i); if (k <= 0) continue;
    const yy = cy - h / 2 + 52 + rh * (i + 0.5);
    g.fillStyle = `rgba(57,125,255,${0.35 + 0.65 * k})`; g.beginPath(); g.arc(L, yy, 15, 0, TAU); g.fill();
    g.strokeStyle = K.white; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
    const ck = clamp(k * 2.5);
    if (ck > 0) { g.beginPath(); g.moveTo(L - 7, yy); g.lineTo(L - 2, yy + 5 * Math.min(1, ck * 2)); if (ck > 0.5) g.lineTo(L - 2 + 11 * (ck - 0.5) * 2, yy + 5 - 11 * (ck - 0.5) * 2); g.stroke(); }
    const lw = (w - 120) * [0.86, 0.64, 0.76][i] * clamp(k * 1.4 - 0.2);
    if (lw > 0) { g.strokeStyle = `rgba(233,238,246,${0.85})`; g.lineWidth = 7; g.beginPath(); g.moveTo(L + 34, yy); g.lineTo(L + 34 + lw, yy); g.stroke(); }
    g.lineCap = 'butt';
  }
  return glow;
};

/* ---------------------------------------------------------------- the standing mirror (y = floor); inner draws the reflection */
export const mirror = (g: G, x: number, y: number, w: number, h: number, lum = 1, inner?: (g: G, cx: number, cy: number, rx: number, ry: number) => void, glow = 0) => {
  const cy = y - 90 - h / 2, rx = w / 2, ry = h / 2;
  // stand: two legs and a cross bar
  g.strokeStyle = col(K.grey, lum); g.lineWidth = 12; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - rx * 0.55, y); g.lineTo(x - rx * 0.9, cy); g.moveTo(x + rx * 0.55, y); g.lineTo(x + rx * 0.9, cy); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.moveTo(x - rx * 0.62, y - 70); g.lineTo(x + rx * 0.62, y - 70); g.stroke(); g.lineCap = 'butt';
  // glass
  g.save(); g.beginPath(); g.ellipse(x, cy, rx, ry, 0, 0, TAU); g.clip();
  const bg = g.createLinearGradient(x - rx, cy - ry, x + rx, cy + ry); bg.addColorStop(0, col(K.deep, 0.95)); bg.addColorStop(0.6, col(K.navy, 1)); bg.addColorStop(1, col(K.deep, 0.7));
  g.fillStyle = bg; g.fillRect(x - rx, cy - ry, w, h);
  if (inner) inner(g, x, cy, rx, ry);
  lighter(g, () => {
    g.fillStyle = `rgba(225,236,255,${0.07 * lum})`;
    g.beginPath(); g.moveTo(x - rx, cy - ry * 0.2); g.lineTo(x - rx * 0.1, cy - ry); g.lineTo(x + rx * 0.25, cy - ry); g.lineTo(x - rx, cy + ry * 0.45); g.closePath(); g.fill();
    if (glow > 0.01) glowDot(g, x, cy, rx * 1.4, 0.25 * glow);
  });
  g.restore();
  // frame
  g.strokeStyle = metal(g, x - rx, x + rx, lum); g.lineWidth = 16; g.beginPath(); g.ellipse(x, cy, rx + 8, ry + 8, 0, 0, TAU); g.stroke();
  g.strokeStyle = col(K.white, lum, 0.5); g.lineWidth = 2; g.beginPath(); g.ellipse(x, cy, rx + 1, ry + 1, 0, 0, TAU); g.stroke();
  if (glow > 0.01) lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.6 * glow})`; g.lineWidth = 6; g.beginPath(); g.ellipse(x, cy, rx + 8, ry + 8, 0, 0, TAU); g.stroke(); });
  return {cx: x, cy, rx, ry};
};

/* ---------------------------------------------------------------- a doubt cloud */
export const cloud = (g: G, x: number, y: number, s: number, a = 1, lum = 1) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  const puffs = [[-90, 10, 52], [-40, -24, 66], [30, -34, 74], [92, -4, 56], [40, 22, 56], [-30, 24, 52]];
  const cg = g.createLinearGradient(0, -110, 0, 80); cg.addColorStop(0, col(K.grey, lum)); cg.addColorStop(1, col(K.dim, lum * 0.8));
  g.fillStyle = cg;
  for (const [px, py, r] of puffs) { g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill(); }
  g.fillStyle = col(K.mid, lum, 0.25); g.beginPath(); g.arc(30, -52, 46, Math.PI * 1.1, Math.PI * 1.7); g.lineTo(30, -52); g.fill();
  g.restore();
};
