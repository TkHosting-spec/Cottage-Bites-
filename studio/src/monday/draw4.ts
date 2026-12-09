/* Objects for MONDAY DOESN'T CREATE MOMENTUM (Cryothum-style, objects only, house palette). Same conventions as
 * ../looking2/draw.ts: world units on a plane the caller has set up, y = the floor the object stands on (up is negative). */
import * as D from '../looking2/draw';

type G = D.G;
const {col, K, TAU, clamp, mix, rrect, glowDot, hsh} = D;
const lighter = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
const font = (w: number, s: number) => `${w} ${Math.round(s)}px InterTightR`;
const text = (g: G, s: string, x: number, y: number, size: number, fill: string, w = 600, spacing = 0) => {
  g.font = font(w, size); g.fillStyle = fill; g.textAlign = 'center'; g.textBaseline = 'middle';
  (g as unknown as {letterSpacing: string}).letterSpacing = `${spacing}px`; g.fillText(s, x, y); (g as unknown as {letterSpacing: string}).letterSpacing = '0px';
};
const metal = (g: G, x0: number, x1: number, lum: number) => {
  const mg = g.createLinearGradient(x0, 0, x1, 0);
  mg.addColorStop(0, col(K.grey, lum)); mg.addColorStop(0.24, col(K.line, lum)); mg.addColorStop(0.4, col(K.white, lum * 1.03));
  mg.addColorStop(0.64, col(K.mid, lum)); mg.addColorStop(1, col(K.dim, lum));
  return mg;
};
/** solid four-point star (the brand star's shape) */
export const star4 = (g: G, x: number, y: number, s: number, fill: string) => {
  g.fillStyle = fill;
  g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.08, y - s * 0.3, x + s * 0.3, y - s * 0.08, x + s, y); g.bezierCurveTo(x + s * 0.3, y + s * 0.08, x + s * 0.08, y + s * 0.3, x, y + s);
  g.bezierCurveTo(x - s * 0.08, y + s * 0.3, x - s * 0.3, y + s * 0.08, x - s, y); g.bezierCurveTo(x - s * 0.3, y - s * 0.08, x - s * 0.08, y - s * 0.3, x, y - s); g.fill();
};
const moon = (g: G, x: number, y: number, r: number, fill: string) => {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.arc(x + r * 0.45, y - r * 0.3, r * 0.85, 0, TAU, true); g.fillStyle = fill; g.fill('evenodd'); g.restore();
};

/* ---------------------------------------------------------------- the tear-off calendar (floating, centred at x, cy) */
type Page = {label: string; moon?: number; blue?: number};
const page = (g: G, w: number, h: number, P: Page, lum: number, back = false) => {
  const top = -h / 2 + h * 0.2; // pages hang below the binding
  rrect(g, -w / 2, top, w, h / 2 - top, 16);
  if (back) { g.fillStyle = col(K.dim, lum * 0.8); g.fill(); g.strokeStyle = col(K.line, lum, 0.35); g.lineWidth = 2; g.stroke(); return; }
  const pg = g.createLinearGradient(0, top, 0, h / 2); pg.addColorStop(0, col(K.deep, lum * 1.15)); pg.addColorStop(1, col(K.navy, lum * 1.2));
  g.fillStyle = pg; g.fill(); g.strokeStyle = col(K.line, lum, 0.75); g.lineWidth = 2.5; g.stroke();
  const bl = P.blue || 0;
  g.save(); rrect(g, -w / 2, top, w, h / 2 - top, 16); g.clip();
  g.fillStyle = bl > 0.01 ? col(K.b3, lum * (0.55 + 0.45 * bl), 0.25 + 0.7 * bl) : col(K.grey, lum, 0.45); g.fillRect(-w / 2, top, w, h * 0.13);
  g.restore();
  const cy = top + h * 0.13 + (h / 2 - top - h * 0.13) / 2;
  text(g, P.label, 0, cy + h * 0.01, h * 0.27, bl > 0.01 ? col(K.white, lum) : col(K.card, lum), 600, h * 0.012);
  if (P.moon && P.moon > 0.01) moon(g, w / 2 - 34, top + h * 0.065, 11, col(K.glow, lum, P.moon));
};
/** flip in 0..1: the current page lifts over the binding and is torn away, revealing `next` */
export const tearCal = (g: G, x: number, cy: number, w: number, h: number, cur: Page, lum = 1, flip = 0, next?: Page, glow = 0) => {
  g.save(); g.translate(x, cy);
  // backing board and binding
  rrect(g, -w / 2 - 10, -h / 2, w + 20, h + 12, 20); g.fillStyle = col(K.navy, lum * 1.3); g.fill();
  g.strokeStyle = col(K.dim, lum * 1.4); g.lineWidth = 2; g.stroke();
  if (glow > 0.003) lighter(g, () => { g.shadowColor = `rgba(141,181,255,${0.55 * glow})`; g.shadowBlur = 60; rrect(g, -w / 2, -h / 2 + h * 0.2, w, h * 0.8, 16); g.strokeStyle = `rgba(141,181,255,${0.6 * glow})`; g.lineWidth = 3; g.stroke(); g.shadowBlur = 0; });
  if (flip > 0 && next) page(g, w, h, next, lum);
  if (flip < 1) {
    const bind = -h / 2 + h * 0.2, a = flip * Math.PI, sy = Math.cos(a);
    g.save(); g.translate(0, bind); g.scale(1, sy); g.translate(0, -bind);
    g.globalAlpha *= flip < 0.55 ? 1 : 1 - (flip - 0.55) / 0.45;
    page(g, w, h, cur, lum * (1 - 0.3 * Math.sin(a)), sy < 0);
    g.restore();
  }
  // the binding bar and two rings
  g.fillStyle = metal(g, -w / 2, w / 2, lum * 0.9); rrect(g, -w / 2 - 4, -h / 2 + h * 0.13, w + 8, h * 0.08, 6); g.fill();
  for (const sx of [-0.27, 0.27]) {
    g.strokeStyle = metal(g, sx * w - 14, sx * w + 14, lum); g.lineWidth = 7; g.beginPath(); g.ellipse(sx * w, -h / 2 + h * 0.14, 11, 24, 0, Math.PI * 1.05, Math.PI * 1.95 + Math.PI); g.stroke();
  }
  g.restore();
};
/** a ghost outline of a page (last Friday), a = opacity */
export const ghostPage = (g: G, x: number, cy: number, w: number, h: number, label: string, a: number) => {
  if (a <= 0.003) return;
  g.save(); g.translate(x, cy); g.globalAlpha *= a;
  const top = -h / 2 + h * 0.2;
  g.setLineDash([10, 9]); rrect(g, -w / 2, top, w, h / 2 - top, 16); g.strokeStyle = col(K.glow, 1, 0.9); g.lineWidth = 2.5; g.stroke(); g.setLineDash([]);
  text(g, label, 0, top + h * 0.13 + (h / 2 - top - h * 0.13) / 2 + h * 0.01, h * 0.27, col(K.glow, 1, 0.75), 600, h * 0.012);
  g.restore();
};

/* ---------------------------------------------------------------- the bedside alarm clock (y = floor) */
export const alarm = (g: G, x: number, y: number, s: number, digits: string, lum = 1, ring = 0, shake = 0, t = 0, roll = 0, nextDigits = '') => {
  g.save(); g.translate(x + Math.sin(t * 71) * shake * 7, y); g.rotate(Math.sin(t * 53) * shake * 0.035); g.scale(s, s);
  const W = 230, H = 128;
  // feet and body
  g.fillStyle = col(K.dim, lum); rrect(g, -W / 2 + 18, -10, 34, 10, 4); g.fill(); rrect(g, W / 2 - 52, -10, 34, 10, 4); g.fill();
  rrect(g, -W / 2, -H - 8, W, H, 30);
  const bg = g.createLinearGradient(0, -H - 8, 0, -8); bg.addColorStop(0, col(K.line, lum)); bg.addColorStop(0.18, col(K.mid, lum)); bg.addColorStop(1, col(K.grey, lum * 0.9));
  g.fillStyle = bg; g.fill();
  g.fillStyle = col(K.white, lum, 0.55); rrect(g, -W / 2 + 22, -H - 7, W - 44, 3, 1.5); g.fill();
  // snooze bar
  g.fillStyle = metal(g, -60, 60, lum); rrect(g, -58, -H - 22, 116, 16, 7); g.fill();
  // screen
  rrect(g, -W / 2 + 18, -H + 10, W - 36, H - 36, 16); g.fillStyle = col(K.navy, 1); g.fill();
  const on = 0.55 + 0.45 * lum;
  g.save(); rrect(g, -W / 2 + 18, -H + 10, W - 36, H - 36, 16); g.clip();
  const dy = roll * 70, cyS = -H + 10 + (H - 36) / 2 + 3;
  lighter(g, () => glowDot(g, 0, cyS, 120, 0.16 * on + 0.25 * ring, '57,125,255'));
  text(g, digits, 0, cyS - dy, 58, col(K.glow, on * (1 + 0.15 * ring)), 300, 2);
  if (roll > 0 && nextDigits) text(g, nextDigits, 0, cyS - dy + 70, 58, col(K.glow, on), 300, 2);
  g.restore();
  g.restore();
  // sound waves either side
  if (ring > 0.003) {
    lighter(g, () => {
      for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
        const ph = ((t * 2.6 + k / 3) % 1), r = (60 + ph * 110 * (0.7 + 0.5 * ring)) * s;
        g.strokeStyle = `rgba(141,181,255,${ring * (1 - ph) * 0.85})`; g.lineWidth = 4 * s * (0.6 + 0.6 * ring);
        g.beginPath(); g.arc(x + sd * 118 * s, y - 72 * s, r, sd > 0 ? -0.6 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 0.6); g.stroke();
      }
    });
  }
};

/* ---------------------------------------------------------------- the dumbbell (y = floor) */
export const dumbbell = (g: G, x: number, y: number, s: number, lum = 1, shine = 0) => {
  // side view, resting on its plates: bar, knurled grip, collars, two plates and an end cap each side
  g.save(); g.translate(x, y); g.scale(s, s);
  const cy = -78;
  const vg = (y0: number, y1: number, l = lum) => {
    const m = g.createLinearGradient(0, y0, 0, y1);
    m.addColorStop(0, col(K.line, l)); m.addColorStop(0.28, col(K.mid, l)); m.addColorStop(0.62, col(K.grey, l * 0.9)); m.addColorStop(1, col(K.navy, l * 1.6));
    return m;
  };
  g.fillStyle = vg(cy - 11, cy + 11); rrect(g, -168, cy - 11, 336, 22, 8); g.fill();
  g.save(); g.beginPath(); g.rect(-62, cy - 11, 124, 22); g.clip();
  g.strokeStyle = col(K.navy, lum * 1.4, 0.55); g.lineWidth = 1.6;
  for (let k = -62; k <= 62; k += 6) { g.beginPath(); g.moveTo(k, cy - 11); g.lineTo(k + 5, cy + 11); g.stroke(); }
  g.restore();
  g.fillStyle = col(K.white, lum, 0.35); g.fillRect(-160, cy - 8, 320, 2.5);
  for (const sd of [-1, 1]) {
    const px = (a: number, b: number) => (sd < 0 ? [-b, -a] : [a, b]);
    let [a, b] = px(70, 86); g.fillStyle = vg(cy - 24, cy + 24); rrect(g, a, cy - 24, b - a, 48, 5); g.fill();
    [a, b] = px(86, 124); g.fillStyle = vg(cy - 78, cy + 78, lum * 0.95); rrect(g, a, cy - 78, b - a, 156, 12); g.fill();
    g.strokeStyle = col(K.white, lum, 0.22); g.lineWidth = 2; g.stroke();
    g.fillStyle = col(K.b3, Math.max(0.6, lum), 0.85); g.fillRect(a + 4, cy - 2, b - a - 8, 4);
    [a, b] = px(124, 146); g.fillStyle = vg(cy - 58, cy + 58, lum * 0.9); rrect(g, a, cy - 58, b - a, 116, 9); g.fill();
    g.strokeStyle = col(K.white, lum, 0.16); g.lineWidth = 1.5; g.stroke();
    [a, b] = px(146, 160); g.fillStyle = vg(cy - 20, cy + 20); rrect(g, a, cy - 20, b - a, 40, 5); g.fill();
  }
  g.restore();
  if (shine > 0.003) D.glint(g, x - 105 * s, y - 140 * s, 26 * s, shine);
};

/* ---------------------------------------------------------------- the phone in its stand (y = floor); turn 0 = facing you, PI = facing away */
export const phoneStand = (g: G, x: number, y: number, s: number, turn: number, lum = 1, screen = 1, t = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  // the stand
  g.fillStyle = col(K.dim, lum); rrect(g, -78, -22, 156, 22, 8); g.fill();
  g.fillStyle = col(K.line, lum, 0.55); g.fillRect(-70, -22, 140, 2);
  g.fillStyle = col(K.grey, lum); rrect(g, -50, -44, 100, 24, 8); g.fill();
  const c = Math.cos(turn), W = 132, H = 252;
  g.save(); g.translate(0, -36); g.scale(Math.max(0.02, Math.abs(c)), 1);
  if (c >= 0) {
    if (screen > 0.01) lighter(g, () => { glowDot(g, 0, -H / 2, 230, 0.25 * screen, '120,165,255'); });
    D.phone(g, 0, 0, W, H, lum, (g2, w, h) => {
      const on = screen;
      const sg = g2.createLinearGradient(0, 0, 0, h); sg.addColorStop(0, col(K.b3, 0.35 + 0.65 * on, on)); sg.addColorStop(1, col(K.deep, 1, on)); g2.fillStyle = sg; g2.fillRect(0, 0, w, h);
      if (on > 0.01) { // a feed scrolling past
        const off = (t * 150) % 96;
        for (let k = -1; k < 6; k++) {
          const yy = k * 96 - off + 34;
          g2.fillStyle = col(K.card, 1, 0.75 * on); rrect(g2, 12, yy, w - 24, 52, 9); g2.fill();
          g2.fillStyle = col(K.b3, 1, 0.8 * on); g2.beginPath(); g2.arc(30, yy + 26, 10, 0, TAU); g2.fill();
          g2.fillStyle = col(K.grey, 1, 0.8 * on); g2.fillRect(48, yy + 16, (w - 70) * (0.55 + 0.4 * hsh(k + Math.floor((t * 150) / 96))), 7); g2.fillRect(48, yy + 30, (w - 70) * 0.45, 6);
        }
      }
    });
  } else { // its back
    g.save(); g.translate(-W / 2, -H); rrect(g, 0, 0, W, H, W * 0.16);
    const bk = g.createLinearGradient(0, 0, W, 0); bk.addColorStop(0, col(K.dim, lum)); bk.addColorStop(0.35, col(K.grey, lum)); bk.addColorStop(1, col(K.deep, lum));
    g.fillStyle = bk; g.fill(); g.strokeStyle = col(K.line, lum, 0.55); g.lineWidth = 2.5; g.stroke();
    g.fillStyle = col(K.navy, lum * 1.4); rrect(g, 14, 14, 46, 68, 14); g.fill(); g.strokeStyle = col(K.mid, lum, 0.6); g.lineWidth = 1.5; g.stroke();
    for (const [cx, cy] of [[37, 33], [37, 62]]) { g.fillStyle = col(K.deep, 1); g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.fill(); g.strokeStyle = col(K.mid, lum, 0.7); g.lineWidth = 2; g.stroke(); }
    star4(g, W / 2, H * 0.55, 13, col(K.mid, lum, 0.7));
    g.restore();
  }
  g.restore();
  g.restore();
};

/* ---------------------------------------------------------------- one torn-off page (front-facing card), centred at x, cy */
export const tornPage = (g: G, x: number, cy: number, w: number, label: string, lum = 1, rot = 0, a = 1) => {
  if (a <= 0.003) return;
  const h = w * 0.72;
  g.save(); g.translate(x, cy); g.rotate(rot); g.globalAlpha *= a;
  rrect(g, -w / 2, -h / 2, w, h, w * 0.06);
  const pg = g.createLinearGradient(0, -h / 2, 0, h / 2); pg.addColorStop(0, col(K.deep, lum * 1.2)); pg.addColorStop(1, col(K.navy, lum * 1.3));
  g.fillStyle = pg; g.fill(); g.strokeStyle = col(K.line, lum, 0.7); g.lineWidth = w * 0.012; g.stroke();
  g.save(); rrect(g, -w / 2, -h / 2, w, h, w * 0.06); g.clip(); g.fillStyle = col(K.b3, lum * 0.8, 0.75); g.fillRect(-w / 2, -h / 2, w, h * 0.17);
  // the torn top edge
  g.fillStyle = col(K.navy, 1);
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-w / 2 + (i + 0.5) * (w / 9), -h / 2, w * 0.018, 0, TAU); g.fill(); }
  g.restore();
  text(g, label, 0, h * 0.09, h * 0.36, col(K.card, lum), 600, h * 0.015);
  g.restore();
};
/** the pile of torn Mondays: n pages stacked from the floor (front view), returns the top y */
export const pagePile = (g: G, x: number, y: number, n: number, w: number, lum = 1) => {
  const h = w * 0.72, step = 11, N = Math.floor(n), fr = n - N;
  for (let k = 0; k < N + (fr > 0 ? 1 : 0); k++) {
    const last = k === N, jx = (hsh(k * 3.1) - 0.5) * 26, rot = (hsh(k * 5.3) - 0.5) * 0.07;
    const cy = y - h / 2 - k * step - (last ? (1 - fr) * 260 : 0);
    tornPage(g, x + jx, cy, w, 'MON', lum * (k === N - 1 || last ? 1 : 0.72 + 0.12 * hsh(k)), rot + (last ? (1 - fr) * 0.4 : 0), last ? fr : 1);
  }
  return y - h - Math.max(0, N - 1) * step;
};

/* ---------------------------------------------------------------- the balloon on a weight (y = floor). k = how full (1 = new) */
export const balloon = (g: G, x: number, y: number, k: number, lum = 1, t = 0, tag = '', tagA = 1, shine = 0) => {
  const lift = clamp((k - 0.18) / 0.82), sway = Math.sin(t * 1.3) * 14 * lift;
  const r = 30 + 82 * k, bx = x + sway, knotY = y - 60 - 420 * lift ** 0.8 - (1 - lift) * 0, by = knotY - r * 1.15;
  // weight
  g.fillStyle = col(K.grey, lum); rrect(g, x - 26, y - 34, 52, 34, 8); g.fill(); g.fillStyle = col(K.line, lum, 0.6); g.fillRect(x - 22, y - 34, 44, 2);
  // string (slack when it is low)
  g.strokeStyle = col(K.line, lum, 0.7); g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y - 34);
  const slack = 1 - lift;
  g.bezierCurveTo(x + 40 * slack + sway * 0.2, mix(y - 34, knotY, 0.35), bx - 30 * slack, mix(y - 34, knotY, 0.7), bx, knotY); g.stroke();
  // tag
  if (tag && tagA > 0.01) {
    const tx = mix(x, bx, 0.25) + 26, ty = mix(y - 34, knotY, 0.22);
    g.save(); g.globalAlpha *= tagA; g.translate(tx, ty); g.rotate(0.08 + Math.sin(t * 1.7) * 0.05);
    rrect(g, 0, -22, 96, 44, 10); g.fillStyle = 'rgba(11,14,20,0.94)'; g.fill(); g.strokeStyle = col(K.line, 1, 0.8); g.lineWidth = 2; g.stroke();
    text(g, tag, 48, 1, 24, K.card, 600, 1.5); g.restore();
    g.strokeStyle = col(K.line, lum, 0.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(mix(x, bx, 0.22), ty); g.lineTo(tx, ty); g.stroke();
  }
  // the balloon: round when full, creased and limp when empty
  const pts: number[][] = [];
  const crease = (1 - k) ** 1.5;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU, n = 1 + crease * 0.22 * Math.sin(a * 5 + 1.3) + crease * 0.1 * Math.sin(a * 9 + 0.4);
    pts.push([bx + Math.cos(a) * r * 0.86 * n, by + Math.sin(a) * r * 1.08 * n * (1 - 0.25 * crease) + (Math.sin(a) > 0 ? Math.sin(a) * r * 0.12 : 0)]);
  }
  D.smooth(g, pts);
  const bg = g.createRadialGradient(bx - r * 0.35, by - r * 0.45, r * 0.05, bx, by, r * 1.15);
  bg.addColorStop(0, col(K.white, lum, 1)); bg.addColorStop(0.18, col(K.glow, lum * (0.7 + 0.3 * k))); bg.addColorStop(0.55, col(K.b3, lum * (0.55 + 0.45 * k))); bg.addColorStop(1, col(K.deep, lum * 1.2));
  g.fillStyle = bg; g.fill();
  // knot
  g.fillStyle = col(K.b3, lum * 0.8); g.beginPath(); g.moveTo(bx, knotY - 8); g.lineTo(bx - 9, knotY + 4); g.lineTo(bx + 9, knotY + 4); g.closePath(); g.fill();
  if (k > 0.5) lighter(g, () => glowDot(g, bx, by, r * 2.0, 0.18 * (k - 0.5) * 2 * lum, '57,125,255'));
  if (shine > 0.003) D.glint(g, bx - r * 0.38, by - r * 0.48, 30, shine);
  return {x: bx, y: by};
};

/* ---------------------------------------------------------------- the week wheel (flywheel). axle at (x, ay), outer radius R */
export const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export const wheelStand = (g: G, x: number, ay: number, R: number, lum = 1) => {
  g.fillStyle = col(K.deep, lum); rrect(g, x - R * 0.9, -22, R * 1.8, 22, 8); g.fill();
  g.fillStyle = col(K.line, lum, 0.55); g.fillRect(x - R * 0.9, -22, R * 1.8, 2);
  g.strokeStyle = metal(g, x - R * 0.7, x + R * 0.7, lum * 0.8); g.lineWidth = 26; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - R * 0.62, -20); g.lineTo(x, ay); g.lineTo(x + R * 0.62, -20); g.stroke(); g.lineCap = 'butt';
};
export const wheel = (g: G, x: number, ay: number, R: number, ang: number, lum = 1, lit: number[] = [], speed = 0, glow = 0) => {
  const rimW = R * 0.2, inner = R - rimW, hubR = R * 0.2;
  // motion: a frame's worth of rotation is smeared (n copies) once the wheel moves fast
  const span = Math.min(0.5, Math.abs(speed) / 60), n = span > 0.02 ? Math.ceil(span / 0.025) + 1 : 1;
  g.save(); g.translate(x, ay);
  // rim base
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, inner, 0, TAU, true);
  const rg = g.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.2, 0, 0, R * 1.05); rg.addColorStop(0, col(K.line, lum)); rg.addColorStop(0.6, col(K.grey, lum)); rg.addColorStop(1, col(K.navy, lum * 1.5));
  g.fillStyle = rg; g.fill('evenodd');
  for (let c = 0; c < n; c++) {
    const a0 = ang - (n > 1 ? span * (c / (n - 1)) * Math.sign(speed) : 0);
    g.save(); g.globalAlpha *= 1 / n * (n > 1 ? 1.25 : 1);
    // seven rim segments with their day
    for (let i = 0; i < 7; i++) {
      const s0 = a0 + (i / 7) * TAU + 0.025, s1 = a0 + ((i + 1) / 7) * TAU - 0.025, L = clamp(lit[i] || 0);
      g.beginPath(); g.arc(0, 0, R - 5, s0, s1); g.arc(0, 0, inner + 5, s1, s0, true); g.closePath();
      g.fillStyle = L > 0.01 ? col(K.b3, lum * (0.45 + 0.55 * L), 0.35 + 0.65 * L) : col(K.deep, lum * 1.25); g.fill();
      g.strokeStyle = col(L > 0.01 ? K.glow : K.line, lum, 0.35 + 0.4 * L); g.lineWidth = 2; g.stroke();
      const am = (s0 + s1) / 2, rr = (R + inner) / 2;
      g.save(); g.translate(Math.cos(am) * rr, Math.sin(am) * rr); g.rotate(am + Math.PI / 2);
      text(g, DAYS[i], 0, 1, rimW * 0.42, L > 0.01 ? col(K.white, lum, 0.75 + 0.25 * L) : col(K.mid, lum), 600, 1.5);
      g.restore();
    }
    // spokes
    g.strokeStyle = metal(g, -R, R, lum * 0.9); g.lineWidth = R * 0.075; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const a = a0 + (i / 7) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * hubR, Math.sin(a) * hubR); g.lineTo(Math.cos(a) * (inner - 4), Math.sin(a) * (inner - 4)); g.stroke(); }
    g.lineCap = 'butt';
    g.restore();
  }
  // rim edges
  g.strokeStyle = col(K.white, lum, 0.75); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  g.strokeStyle = col(K.line, lum, 0.5); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, inner, 0, TAU); g.stroke();
  // speed trails along the rim
  if (Math.abs(speed) > 1.2) lighter(g, () => {
    const a = clamp((Math.abs(speed) - 1.2) / 5);
    for (let k = 0; k < 7; k++) {
      const a0 = ang + (k / 7) * TAU, len = 0.25 + 0.55 * a;
      g.strokeStyle = `rgba(160,195,255,${0.32 * a})`; g.lineWidth = 6;
      g.beginPath(); g.arc(0, 0, R + 10, a0, a0 + len * Math.sign(speed)); g.stroke();
    }
  });
  // hub with the brand star
  g.fillStyle = metal(g, -hubR, hubR, lum); g.beginPath(); g.arc(0, 0, hubR, 0, TAU); g.fill();
  g.fillStyle = col(K.navy, lum * 1.4); g.beginPath(); g.arc(0, 0, hubR * 0.72, 0, TAU); g.fill();
  star4(g, 0, 0, hubR * 0.55, col(K.b3, Math.max(0.6, lum) * (1 + 0.3 * glow)));
  lighter(g, () => glowDot(g, 0, 0, hubR * (2.4 + 2 * glow), 0.25 * lum + 0.5 * glow));
  if (glow > 0.003) lighter(g, () => {
    g.shadowColor = `rgba(141,181,255,${0.8 * glow})`; g.shadowBlur = 50; g.strokeStyle = `rgba(141,181,255,${0.55 * glow})`; g.lineWidth = rimW * 0.5;
    g.beginPath(); g.arc(0, 0, (R + inner) / 2, 0, TAU); g.stroke(); g.shadowBlur = 0;
  });
  g.restore();
};

/* ---------------------------------------------------------------- a day block (y = floor); lit = blue, rain = streaks over it */
/** a column of rain falling from y0 to y1 over a width w */
export const rain = (g: G, x: number, y0: number, y1: number, w: number, a: number, t: number) => {
  if (a <= 0.003) return;
  g.save();
  // a small storm cloud: three soft puffs with a lit rim
  const cw = w * 1.25, cy = y0;
  const puff = (px: number, py: number, r: number) => { g.moveTo(px + r, py); g.arc(px, py, r, 0, TAU); };
  g.globalAlpha = a; g.beginPath();
  puff(x - cw * 0.28, cy + 8, cw * 0.22); puff(x + 2, cy - cw * 0.08, cw * 0.3); puff(x + cw * 0.3, cy + 10, cw * 0.2);
  g.rect(x - cw * 0.5, cy + 8, cw, cw * 0.18);
  const cg = g.createLinearGradient(0, cy - cw * 0.4, 0, cy + cw * 0.26);
  cg.addColorStop(0, col(K.grey, 1)); cg.addColorStop(0.55, col(K.dim, 1)); cg.addColorStop(1, col(K.deep, 1));
  g.fillStyle = cg; g.fill();
  g.strokeStyle = 'rgba(201,209,222,0.35)'; g.lineWidth = 2; g.stroke();
  // streaks
  g.strokeStyle = 'rgba(170,195,235,1)'; g.lineWidth = 2.4; g.lineCap = 'round';
  const top = cy + cw * 0.24;
  for (let i = 0; i < 24; i++) {
    const u = (hsh(i * 2.3) + t * (1.5 + 0.5 * hsh(i))) % 1, xx = x - w * 0.42 + hsh(i * 7.7) * w * 0.84, yy = mix(top, y1 - 30, u);
    g.globalAlpha = a * 0.85 * Math.min(1, Math.sin(Math.PI * u) * 2.2);
    g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 7, yy + 30); g.stroke();
  }
  g.lineCap = 'butt'; g.restore();
};
export const dayBlock = (g: G, x: number, y: number, s: number, label: string, lum = 1, lit = 0, wet = 0, t = 0) => {
  const W = 110 * s;
  rain(g, x, y - W - 300, y - W, W * 1.5, wet, t);
  g.save(); g.translate(x, y);
  rrect(g, -W / 2, -W, W, W, 14 * s);
  const bg = g.createLinearGradient(0, -W, 0, 0);
  bg.addColorStop(0, lit > 0.01 ? col(K.b3, lum * (0.5 + 0.5 * lit), 0.4 + 0.6 * lit) : col(K.dim, lum * 1.1)); bg.addColorStop(1, col(K.deep, lum));
  g.fillStyle = bg; g.fill();
  g.strokeStyle = col(lit > 0.01 ? K.glow : K.line, lum, 0.55 + 0.4 * lit); g.lineWidth = 2.5; g.stroke();
  g.fillStyle = col(K.white, lum, 0.35); g.fillRect(-W / 2 + 12 * s, -W + 1, W - 24 * s, 2);
  text(g, label, 0, -W / 2 + 2, W * 0.27, col(lit > 0.01 ? K.white : K.card, lum), 600, 1.5 * s);
  g.restore();
  if (lit > 0.01) lighter(g, () => glowDot(g, x, y - W / 2, W * 1.3, 0.25 * lit));
};
/** sparks where something hits */
export const sparks = (g: G, x: number, y: number, k: number, seed: number, a = 1) => {
  if (k <= 0 || k >= 1 || a <= 0.003) return;
  lighter(g, () => {
    glowDot(g, x, y, 90 * (1 - k), 0.6 * (1 - k) * a, '200,220,255');
    for (let i = 0; i < 12; i++) {
      const ang = -Math.PI * (0.15 + 0.7 * hsh(i * 3.3 + seed)), v = 140 + 160 * hsh(i * 7.1 + seed);
      const px = x + Math.cos(ang) * v * k, py = y + Math.sin(ang) * v * k + 220 * k * k;
      g.fillStyle = `rgba(220,232,255,${(1 - k) * a})`; g.beginPath(); g.arc(px, py, 3.2 * (1 - k * 0.6), 0, TAU); g.fill();
    }
  });
};
