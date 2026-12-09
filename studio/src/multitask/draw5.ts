/* Objects for MULTITASKING IS A TERRIBLE FLEX (Cryothum-style, objects only, house palette). Same conventions as
 * ../looking2/draw.ts: world units on a plane the caller has set up, y = the floor the object stands on (up is negative). */
import * as D from '../looking2/draw';

type G = D.G;
const {col, K, TAU, clamp, mix, rrect, glowDot} = D;
const lighter = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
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
const glass = (g: G, y0: number, y1: number, lum: number, a = 0.92) => {
  const gg = g.createLinearGradient(0, y0, 0, y1);
  gg.addColorStop(0, col(K.dim, lum * 1.15, a)); gg.addColorStop(1, col(K.deep, lum, a));
  return gg;
};
export const star4 = (g: G, x: number, y: number, s: number, fill: string) => {
  g.fillStyle = fill;
  g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.08, y - s * 0.3, x + s * 0.3, y - s * 0.08, x + s, y); g.bezierCurveTo(x + s * 0.3, y + s * 0.08, x + s * 0.08, y + s * 0.3, x, y + s);
  g.bezierCurveTo(x - s * 0.08, y + s * 0.3, x - s * 0.3, y + s * 0.08, x - s, y); g.bezierCurveTo(x - s * 0.3, y - s * 0.08, x - s * 0.08, y - s * 0.3, x, y - s); g.fill();
};

/* ---------------------------------------------------------------- the laptop with a browser full of tabs (y = floor) */
export type Browser = {tabs: number[]; active: number; content: number; cursor: number; flash?: number[]};
export const laptop = (g: G, x: number, y: number, s: number, lid: number, lum: number, b: Browser, t: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  // deck: a thin slab seen from the front
  g.beginPath(); g.moveTo(-320, 0); g.lineTo(320, 0); g.lineTo(296, -22); g.lineTo(-296, -22); g.closePath();
  g.fillStyle = metal(g, -320, 320, lum * 0.9); g.fill();
  g.fillStyle = col(K.navy, lum * 1.4); g.fillRect(-60, -6, 120, 4);
  g.fillStyle = col(K.white, lum, 0.35); g.fillRect(-296, -22, 592, 2);
  // the lid: hinge at y = -22, foreshortened by `lid`
  const H = 372, W = 572;
  g.save(); g.translate(0, -22); g.scale(1, Math.max(0.02, lid));
  rrect(g, -W / 2, -H, W, H, 20); g.fillStyle = metal(g, -W / 2, W / 2, lum * 0.8); g.fill();
  rrect(g, -W / 2 + 12, -H + 12, W - 24, H - 30, 10); g.fillStyle = col(K.navy, 1); g.fill();
  // the screen
  const sx = -W / 2 + 22, sy = -H + 22, sw = W - 44, sh = H - 50, sl = lum * (0.55 + 0.45 * lid);
  g.save(); rrect(g, sx, sy, sw, sh, 6); g.clip(); g.translate(sx, sy);
  g.fillStyle = col(K.deep, sl * 1.1); g.fillRect(0, 0, sw, sh);
  // tab strip
  g.fillStyle = col(K.navy, sl * 1.6); g.fillRect(0, 0, sw, 46);
  const tot = b.tabs.reduce((q, v) => q + v, 0), tw0 = Math.min(150, (sw - 60) / Math.max(1, tot));
  let tx = 10;
  b.tabs.forEach((v, i) => {
    if (v <= 0.004) return;
    const w = tw0 * v - 3, on = i === b.active, fl = b.flash ? b.flash[i] || 0 : 0;
    g.save(); g.globalAlpha *= clamp(v * 1.4);
    g.beginPath(); g.moveTo(tx, 46); g.lineTo(tx, 18); g.arcTo(tx, 10, tx + 8, 10, 8); g.lineTo(tx + w - 8, 10); g.arcTo(tx + w, 10, tx + w, 18, 8); g.lineTo(tx + w, 46); g.closePath();
    g.fillStyle = on ? col(K.grey, sl * (1 + 0.3 * fl)) : col(K.dim, sl * (1 + 0.6 * fl)); g.fill();
    if (on) { g.fillStyle = col(K.b3, Math.max(0.7, sl)); g.fillRect(tx + 4, 10, w - 8, 3); }
    if (w > 22) { g.fillStyle = [col(K.mid, sl), col(K.glow, sl), col(K.line, sl)][i % 3]; g.beginPath(); g.arc(tx + 13, 29, 5, 0, TAU); g.fill(); }
    if (w > 56) { g.fillStyle = col(K.mid, sl, 0.75); rrect(g, tx + 24, 26, Math.min(w - 34, 80), 6, 3); g.fill(); }
    g.restore();
    tx += tw0 * v;
  });
  // address bar
  g.fillStyle = col(K.grey, sl * 0.55); rrect(g, 12, 56, sw - 24, 28, 14); g.fill();
  g.fillStyle = col(K.mid, sl, 0.8); g.beginPath(); g.arc(30, 70, 5, 0, TAU); g.fill(); rrect(g, 44, 67, 150, 6, 3); g.fill();
  // the page
  const ca = clamp(b.content);
  if (ca > 0.003) {
    g.globalAlpha *= ca;
    g.fillStyle = col(K.line, sl); rrect(g, 28, 108, sw * 0.52, 18, 6); g.fill();
    g.fillStyle = col(K.b3, Math.max(0.6, sl), 0.85); rrect(g, 28, 140, sw * 0.36, 112, 10); g.fill();
    g.fillStyle = col(K.glow, sl, 0.35); g.beginPath(); g.arc(28 + sw * 0.18, 196, 26, 0, TAU); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = col(K.mid, sl, 0.6); rrect(g, 28 + sw * 0.4, 146 + i * 18, sw * (0.48 - (i % 3) * 0.06), 8, 4); g.fill(); }
    for (let i = 0; i < 2; i++) { g.fillStyle = col(K.mid, sl, 0.5); rrect(g, 28, 270 + i * 18, sw * (0.82 - i * 0.2), 8, 4); g.fill(); }
    g.globalAlpha /= ca;
  }
  if (b.cursor > 0.003 && Math.sin(t * 9) > -0.2) { g.fillStyle = col(K.glow, 1, b.cursor); g.fillRect(28, 106, 4, 24); }
  g.restore();
  // glass sheen
  lighter(g, () => {
    const sh = g.createLinearGradient(-W / 2, -H, W / 2, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.48, `rgba(210,226,255,${0.05 * lid})`); sh.addColorStop(0.56, 'rgba(255,255,255,0)');
    g.fillStyle = sh; g.fillRect(-W / 2 + 22, -H + 22, W - 44, H - 50);
  });
  g.restore();
  g.restore();
};

/* ---------------------------------------------------------------- a chat bubble (centred at x, cy) */
export const bubble = (g: G, x: number, cy: number, w: number, h: number, lum: number, side: number, blue = 0, typing = 0, t = 0, ticks = 0, lines = 2) => {
  g.save(); g.translate(x, cy);
  rrect(g, -w / 2, -h / 2, w, h, Math.min(26, h / 2));
  g.moveTo(side * (w / 2 - 34), h / 2 - 2); g.lineTo(side * (w / 2 - 6), h / 2 + 18); g.lineTo(side * (w / 2 - 60), h / 2 - 2);
  if (blue > 0.01) {
    const bg = g.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, col(K.b3, lum * (0.8 + 0.2 * blue))); bg.addColorStop(1, col('#2A5BC4', lum));
    g.fillStyle = bg;
  } else g.fillStyle = glass(g, -h / 2, h / 2, lum);
  g.fill();
  g.strokeStyle = blue > 0.01 ? col(K.glow, lum, 0.7) : col(K.line, lum, 0.45); g.lineWidth = 2; g.stroke();
  if (typing > 0.01) {
    for (let i = 0; i < 3; i++) { const b = Math.max(0, Math.sin(t * 8 - i * 0.8)); g.fillStyle = col(K.card, lum, typing * (0.55 + 0.45 * b)); g.beginPath(); g.arc(-26 + i * 26, -b * 6, 8, 0, TAU); g.fill(); }
  } else {
    for (let i = 0; i < lines; i++) { g.fillStyle = blue > 0.01 ? col(K.white, lum, 0.85) : col(K.mid, lum, 0.9); rrect(g, -w / 2 + 24, -h / 2 + 24 + i * 22, (w - 48) * (i === lines - 1 ? 0.6 : 1), 10, 5); g.fill(); }
  }
  if (ticks > 0.01) {
    g.strokeStyle = col(K.white, lum, ticks); g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const dx of [0, 14]) { g.beginPath(); g.moveTo(w / 2 - 58 + dx, h / 2 - 22); g.lineTo(w / 2 - 50 + dx, h / 2 - 14); g.lineTo(w / 2 - 36 + dx, h / 2 - 30); g.stroke(); }
    g.lineCap = 'butt';
  }
  g.restore();
};

/* ---------------------------------------------------------------- an envelope with an unread badge (centred) */
export const envelope = (g: G, x: number, cy: number, w: number, lum: number, badge = 0) => {
  const h = w * 0.64;
  g.save(); g.translate(x, cy);
  rrect(g, -w / 2, -h / 2, w, h, 12);
  const bg = g.createLinearGradient(0, -h / 2, 0, h / 2); bg.addColorStop(0, col(K.card, lum * 0.95)); bg.addColorStop(1, col(K.line, lum * 0.8));
  g.fillStyle = bg; g.fill();
  g.fillStyle = col(K.mid, lum, 0.35); g.beginPath(); g.moveTo(-w / 2, h / 2); g.lineTo(0, 0); g.lineTo(w / 2, h / 2); g.closePath(); g.fill();
  g.fillStyle = col(K.white, lum * 1.02); g.beginPath(); g.moveTo(-w / 2 + 4, -h / 2 + 4); g.lineTo(0, h * 0.12); g.lineTo(w / 2 - 4, -h / 2 + 4); g.closePath(); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.6); g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + 4, -h / 2 + 4); g.lineTo(0, h * 0.12); g.lineTo(w / 2 - 4, -h / 2 + 4); g.stroke();
  if (badge > 0.01) {
    const r = w * 0.13 * (0.6 + 0.4 * badge);
    glowDot(g, w / 2 - 6, -h / 2 + 6, r * 2.6, 0.4 * badge);
    g.fillStyle = col(K.b3, 1, badge); g.beginPath(); g.arc(w / 2 - 6, -h / 2 + 6, r, 0, TAU); g.fill();
    text(g, '1', w / 2 - 6, -h / 2 + 7, r * 1.25, `rgba(244,247,252,${badge})`, 700);
  }
  g.restore();
};

/* ---------------------------------------------------------------- a notification bell hanging from its pivot (x, ty) */
export const bell = (g: G, x: number, ty: number, s: number, lum: number, ang: number, badge = 0) => {
  g.save(); g.translate(x, ty); g.rotate(ang); g.scale(s, s);
  g.fillStyle = metal(g, -40, 40, lum); g.beginPath(); g.arc(0, 8, 10, 0, TAU); g.fill();
  // clapper (swings a little behind)
  g.save(); g.rotate(-ang * 0.6); g.fillStyle = col(K.line, lum); g.beginPath(); g.arc(0, 128, 15, 0, TAU); g.fill(); g.restore();
  g.beginPath(); g.moveTo(0, 16);
  g.bezierCurveTo(44, 16, 54, 50, 56, 86); g.bezierCurveTo(58, 104, 72, 110, 80, 116); g.lineTo(-80, 116); g.bezierCurveTo(-72, 110, -58, 104, -56, 86); g.bezierCurveTo(-54, 50, -44, 16, 0, 16); g.closePath();
  g.fillStyle = metal(g, -80, 80, lum); g.fill();
  g.fillStyle = col(K.navy, lum * 1.5, 0.5); rrect(g, -82, 112, 164, 10, 5); g.fill();
  g.fillStyle = col(K.white, lum, 0.3); g.beginPath(); g.ellipse(-24, 56, 7, 26, 0.2, 0, TAU); g.fill();
  if (badge > 0.01) {
    glowDot(g, 50, 30, 46, 0.45 * badge);
    g.fillStyle = col(K.b3, 1, badge); g.beginPath(); g.arc(50, 30, 16 * (0.6 + 0.4 * badge), 0, TAU); g.fill();
  }
  g.restore();
};

/* ---------------------------------------------------------------- a framed jigsaw, 4 x 3, standing on a small foot (y = floor) */
export type Piece = {k: number; dx: number; dy: number; rot: number};
export const puzzle = (g: G, x: number, y: number, s: number, lum: number, pieces: Piece[], glow = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const P = 84, W = 4 * P + 36, H = 3 * P + 36, top = -H - 40;
  g.fillStyle = col(K.deep, lum); rrect(g, -70, -40, 140, 40, 8); g.fill();
  g.fillStyle = col(K.grey, lum, 0.8); g.fillRect(-12, -46, 24, 10);
  rrect(g, -W / 2, top, W, H, 16); g.fillStyle = metal(g, -W / 2, W / 2, lum * 0.75); g.fill();
  rrect(g, -W / 2 + 14, top + 14, W - 28, H - 28, 8); g.fillStyle = col(K.navy, lum * 1.3); g.fill();
  if (glow > 0.01) lighter(g, () => glowDot(g, 0, top + H / 2, W * 0.75, 0.32 * glow));
  const ox = -2 * P, oy = top + 18;
  // empty slots
  g.setLineDash([8, 7]); g.strokeStyle = col(K.mid, lum, 0.45); g.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const cx = ox + (i % 4) * P, cy = oy + Math.floor(i / 4) * P; rrect(g, cx + 5, cy + 5, P - 10, P - 10, 8); g.stroke(); }
  g.setLineDash([]);
  pieces.forEach((pc, i) => {
    if (pc.k <= 0.003) return;
    const cx = ox + (i % 4) * P + P / 2 + pc.dx, cy = oy + Math.floor(i / 4) * P + P / 2 + pc.dy;
    g.save(); g.translate(cx, cy); g.rotate(pc.rot); g.globalAlpha *= clamp(pc.k * 1.5);
    const q = P / 2 - 3;
    g.beginPath(); g.moveTo(-q, -q); g.lineTo(-10, -q);
    if (Math.floor(i / 4) > 0) g.arc(0, -q, 10, Math.PI, 0, false); g.lineTo(q, -q); g.lineTo(q, -10);
    if (i % 4 < 3) g.arc(q, 0, 10, -Math.PI / 2, Math.PI / 2, false); g.lineTo(q, q); g.lineTo(-q, q); g.closePath();
    const pg = g.createLinearGradient(-q, -q, q, q);
    pg.addColorStop(0, col(K.card, lum * (1 + 0.04 * glow))); pg.addColorStop(1, col(K.line, lum * 0.82));
    g.fillStyle = pg; g.fill();
    g.strokeStyle = col(K.navy, 1, 0.35); g.lineWidth = 2; g.stroke();
    // a strand of the picture: a blue curve running across the board
    const gx = (i % 4) * P - 2 * P + P / 2, gy = Math.floor(i / 4) * P;
    g.save(); g.clip(); g.translate(-gx, -gy - P / 2);
    g.strokeStyle = col(K.b3, Math.max(0.7, lum), 0.9); g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-2 * P, 2.4 * P); g.bezierCurveTo(-P, 0.4 * P, P * 0.6, 2.6 * P, 2 * P, 0.3 * P); g.stroke();
    g.restore();
    g.restore();
  });
  g.restore();
};

/* ---------------------------------------------------------------- the DONE tray (y = floor); contents drawn between its walls */
export const tray = (g: G, x: number, y: number, w: number, lum: number, inside?: () => void, lit = 0) => {
  const h = w * 0.3;
  g.save(); g.translate(x, y);
  // back wall
  g.fillStyle = col(K.dim, lum * 0.9); rrect(g, -w / 2 + 18, -h - 26, w - 36, h + 26, 12); g.fill();
  g.fillStyle = col(K.navy, lum * 1.3); g.fillRect(-w / 2 + 30, -h - 14, w - 60, h);
  g.restore();
  if (inside) inside();
  g.save(); g.translate(x, y);
  // front face
  g.beginPath(); g.moveTo(-w / 2, -h); g.lineTo(w / 2, -h); g.lineTo(w / 2 - 16, 0); g.lineTo(-w / 2 + 16, 0); g.closePath();
  g.fillStyle = metal(g, -w / 2, w / 2, lum * 0.85); g.fill();
  g.fillStyle = col(K.white, lum, 0.35); g.fillRect(-w / 2 + 2, -h, w - 4, 3);
  // label plate
  rrect(g, -w * 0.2, -h * 0.72, w * 0.4, h * 0.44, 8); g.fillStyle = col(K.navy, 1, 0.92); g.fill();
  g.strokeStyle = lit > 0.01 ? col(K.glow, 1, 0.5 + 0.5 * lit) : col(K.line, lum, 0.5); g.lineWidth = 2; g.stroke();
  text(g, 'DONE', 0, -h * 0.5, h * 0.24, lit > 0.01 ? col(K.glow, 1 + 0.2 * lit) : col(K.card, lum), 600, 6);
  g.restore();
};

/* ---------------------------------------------------------------- attention: a ball of liquid light (centred) */
export const orb = (g: G, x: number, y: number, r: number, a: number, t: number) => {
  if (a <= 0.003 || r <= 0.5) return;
  lighter(g, () => {
    glowDot(g, x, y, r * 4.2, 0.32 * a);
    glowDot(g, x, y, r * 2.0, 0.55 * a, '170,200,255');
  });
  const rg = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.05, x, y, r);
  rg.addColorStop(0, `rgba(250,252,255,${a})`); rg.addColorStop(0.35, `rgba(170,200,255,${a})`); rg.addColorStop(0.8, `rgba(57,125,255,${a})`); rg.addColorStop(1, `rgba(40,90,200,${0.9 * a})`);
  g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  lighter(g, () => {
    g.strokeStyle = `rgba(220,235,255,${0.35 * a})`; g.lineWidth = Math.max(1, r * 0.06);
    for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(x, y, r * 0.78, r * 0.3, t * (0.9 + i * 0.5) + i * 1.3, 0, TAU); g.stroke(); }
  });
};

/* ---------------------------------------------------------------- small glass cards with one icon each (centred) */
export type Kind = 'tab' | 'chat' | 'mail' | 'bell';
export const card = (g: G, x: number, cy: number, s: number, kind: Kind, lum: number, lit = 0) => {
  g.save(); g.translate(x, cy); g.scale(s, s);
  rrect(g, -90, -70, 180, 140, 22); g.fillStyle = glass(g, -70, 70, lum); g.fill();
  g.strokeStyle = lit > 0.01 ? col(K.glow, 1, 0.4 + 0.5 * lit) : col(K.line, lum, 0.45); g.lineWidth = 2.5; g.stroke();
  const ic = col(K.card, lum * (0.9 + 0.2 * lit)), ib = col(K.b3, Math.max(0.65, lum));
  if (kind === 'tab') {
    rrect(g, -52, -34, 104, 70, 8); g.fillStyle = col(K.grey, lum); g.fill();
    g.fillStyle = ib; g.fillRect(-52, -34, 40, 12); g.fillStyle = ic; for (let i = 0; i < 3; i++) { rrect(g, -40, -6 + i * 13, 80 - i * 18, 6, 3); g.fill(); }
  } else if (kind === 'chat') {
    rrect(g, -50, -36, 100, 58, 20); g.fillStyle = ic; g.fill();
    g.beginPath(); g.moveTo(-30, 18); g.lineTo(-40, 38); g.lineTo(-10, 20); g.fill();
    g.fillStyle = ib; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-22 + i * 22, -7, 6, 0, TAU); g.fill(); }
  } else if (kind === 'mail') {
    rrect(g, -50, -32, 100, 64, 8); g.fillStyle = ic; g.fill();
    g.strokeStyle = col(K.grey, lum); g.lineWidth = 4; g.beginPath(); g.moveTo(-46, -28); g.lineTo(0, 6); g.lineTo(46, -28); g.stroke();
    g.fillStyle = ib; g.beginPath(); g.arc(44, -30, 11, 0, TAU); g.fill();
  } else {
    g.beginPath(); g.moveTo(0, -38); g.bezierCurveTo(26, -38, 32, -16, 33, 6); g.bezierCurveTo(34, 18, 44, 22, 48, 26); g.lineTo(-48, 26); g.bezierCurveTo(-44, 22, -34, 18, -33, 6); g.bezierCurveTo(-32, -16, -26, -38, 0, -38); g.fillStyle = ic; g.fill();
    g.beginPath(); g.arc(0, 36, 9, 0, TAU); g.fill();
    g.fillStyle = ib; g.beginPath(); g.arc(30, -28, 11, 0, TAU); g.fill();
  }
  g.restore();
};

/* ---------------------------------------------------------------- a glass tube, filled to `level` (y = floor) */
export const tube = (g: G, x: number, y: number, w: number, h: number, level: number, lum: number, t: number, seed: number, glow = 0) => {
  g.save(); g.translate(x, y);
  const r = w / 2, top = -h;
  // base
  g.fillStyle = metal(g, -r - 12, r + 12, lum * 0.8); rrect(g, -r - 12, -16, w + 24, 16, 6); g.fill();
  // back glass
  g.fillStyle = col(K.dim, lum, 0.35); rrect(g, -r, top, w, h - 16, r); g.fill();
  // liquid
  const lv = clamp(level), ly = -16 - (h - 16 - r * 0.6) * lv;
  if (lv > 0.003) {
    g.save(); rrect(g, -r + 4, top + 4, w - 8, h - 24, r - 4); g.clip();
    const lg = g.createLinearGradient(0, ly, 0, -16); lg.addColorStop(0, col(K.glow, Math.max(0.75, lum) * (1 + 0.1 * glow))); lg.addColorStop(0.25, col(K.b3, Math.max(0.7, lum))); lg.addColorStop(1, col('#1E4CB0', lum));
    g.fillStyle = lg;
    g.beginPath(); g.moveTo(-r, -10);
    for (let i = 0; i <= 12; i++) { const xx = -r + (w * i) / 12; g.lineTo(xx, ly + Math.sin(t * 3.2 + i * 0.9 + seed) * 2.2); }
    g.lineTo(r, -10); g.closePath(); g.fill();
    lighter(g, () => { g.fillStyle = 'rgba(200,222,255,0.35)'; g.fillRect(-r, ly - 2, w, 4); });
    g.restore();
  }
  // glass front: rim and highlights
  g.strokeStyle = col(K.line, lum, 0.55); g.lineWidth = 2.5; rrect(g, -r, top, w, h - 16, r); g.stroke();
  g.fillStyle = col(K.white, lum, 0.22); rrect(g, -r + 7, top + r * 0.6, 5, h - 16 - r * 1.4, 2.5); g.fill();
  g.fillStyle = col(K.white, lum, 0.5); g.beginPath(); g.ellipse(0, top + 3, r - 2, 4, 0, 0, TAU); g.fill();
  g.restore();
};

/* ---------------------------------------------------------------- a stopwatch (centred) */
export const stopwatch = (g: G, x: number, cy: number, r: number, lum: number, frac: number, label: string, glow = 0) => {
  g.save(); g.translate(x, cy);
  g.fillStyle = metal(g, -24, 24, lum); rrect(g, -18, -r - 40, 36, 30, 6); g.fill(); rrect(g, -30, -r - 52, 60, 18, 8); g.fill();
  g.save(); g.rotate(0.75); g.fillStyle = metal(g, -14, 14, lum * 0.9); rrect(g, -12, -r - 26, 24, 22, 5); g.fill(); g.restore();
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fillStyle = metal(g, -r, r, lum * 0.85); g.fill();
  g.beginPath(); g.arc(0, 0, r - 16, 0, TAU); g.fillStyle = col(K.navy, 1); g.fill();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU - Math.PI / 2, l = i % 5 === 0 ? 18 : 8;
    g.strokeStyle = col(K.line, lum, i % 5 === 0 ? 0.8 : 0.4); g.lineWidth = i % 5 === 0 ? 3 : 1.5;
    g.beginPath(); g.moveTo(Math.cos(a) * (r - 26), Math.sin(a) * (r - 26)); g.lineTo(Math.cos(a) * (r - 26 - l), Math.sin(a) * (r - 26 - l)); g.stroke();
  }
  const f = clamp(frac);
  if (f > 0.002) {
    g.strokeStyle = col(K.b3, 1); g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.arc(0, 0, r - 58, -Math.PI / 2, -Math.PI / 2 + f * TAU); g.stroke(); g.lineCap = 'butt';
    if (glow > 0.01) lighter(g, () => glowDot(g, 0, 0, r * 1.2, 0.3 * glow));
  }
  const ha = -Math.PI / 2 + f * TAU;
  g.strokeStyle = col(K.card, lum * 1.05); g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-Math.cos(ha) * 18, -Math.sin(ha) * 18); g.lineTo(Math.cos(ha) * (r - 40), Math.sin(ha) * (r - 40)); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = col(K.b3, 1); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill();
  text(g, label, 0, r * 0.38, r * 0.2, col(K.card, lum), 300);
  g.restore();
};

/* ---------------------------------------------------------------- the goal: a lit flag on a two-step podium (y = floor) */
export const flag = (g: G, x: number, y: number, s: number, lum: number, t: number, lit = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = glass(g, -150, 0, lum); rrect(g, -110, -70, 220, 70, 10); g.fill(); rrect(g, -70, -140, 140, 76, 10); g.fill();
  g.strokeStyle = col(K.line, lum, 0.4); g.lineWidth = 2; rrect(g, -110, -70, 220, 70, 10); g.stroke(); rrect(g, -70, -140, 140, 76, 10); g.stroke();
  g.fillStyle = metal(g, -6, 6, lum); g.fillRect(-4, -420, 8, 284);
  g.beginPath(); g.arc(0, -424, 9, 0, TAU); g.fill();
  const fl = g.createLinearGradient(0, -410, 190, -330); fl.addColorStop(0, col(K.b3, Math.max(0.7, lum) * (1 + 0.15 * lit))); fl.addColorStop(1, col('#2A5BC4', lum));
  g.fillStyle = fl; g.beginPath(); g.moveTo(4, -412);
  for (let i = 0; i <= 10; i++) { const u = i / 10; g.lineTo(4 + 180 * u, -412 + Math.sin(t * 4 - u * 4) * 10 * u + 6 * u); }
  for (let i = 10; i >= 0; i--) { const u = i / 10; g.lineTo(4 + 180 * u, -312 + Math.sin(t * 4 - u * 4) * 10 * u - 6 * u); }
  g.closePath(); g.fill();
  star4(g, 90, -362 + Math.sin(t * 4 - 2) * 5, 20, col(K.white, 1, 0.9));
  if (lit > 0.01) lighter(g, () => glowDot(g, 90, -362, 240, 0.3 * lit));
  g.restore();
};

/* ---------------------------------------------------------------- a kitchen timer: a dial of 60 minutes (y = floor) */
export const timer = (g: G, x: number, y: number, r: number, lum: number, remain: number, glow = 0) => {
  g.save(); g.translate(x, y);
  const cy = -r - 18;
  g.fillStyle = col(K.deep, lum); rrect(g, -r * 0.7, -22, r * 1.4, 22, 8); g.fill();
  g.beginPath(); g.arc(0, cy, r, 0, TAU); g.fillStyle = metal(g, -r, r, lum * 0.9); g.fill();
  g.beginPath(); g.arc(0, cy, r - 14, 0, TAU); g.fillStyle = col(K.navy, 1); g.fill();
  const f = clamp(remain);
  if (f > 0.002) {
    g.beginPath(); g.moveTo(0, cy); g.arc(0, cy, r - 26, -Math.PI / 2, -Math.PI / 2 + f * TAU); g.closePath();
    const sg = g.createRadialGradient(0, cy, 0, 0, cy, r); sg.addColorStop(0, col(K.glow, 1, 0.9)); sg.addColorStop(1, col(K.b3, 1, 0.95));
    g.fillStyle = sg; g.fill();
    if (glow > 0.01) lighter(g, () => glowDot(g, 0, cy, r * 1.4, 0.28 * glow));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU - Math.PI / 2;
    g.strokeStyle = col(K.line, lum, 0.75); g.lineWidth = 3; g.beginPath(); g.moveTo(Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18)); g.lineTo(Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30)); g.stroke();
  }
  [['0', 0], ['15', 0.25], ['30', 0.5], ['45', 0.75]].forEach(([s, u]) => {
    const a = (u as number) * TAU - Math.PI / 2; text(g, s as string, Math.cos(a) * (r - 50), cy + Math.sin(a) * (r - 50), r * 0.15, col(K.card, lum, 0.85), 500);
  });
  g.fillStyle = col(K.card, lum); g.beginPath(); g.moveTo(0, cy - r - 2); g.lineTo(-12, cy - r - 22); g.lineTo(12, cy - r - 22); g.closePath(); g.fill();
  g.beginPath(); g.arc(0, cy, r * 0.2, 0, TAU); g.fillStyle = metal(g, -r * 0.2, r * 0.2, lum); g.fill();
  g.restore();
};

/* ---------------------------------------------------------------- a tether of light between two points, pulled taut or snapped */
export const tether = (g: G, x0: number, y0: number, x1: number, y1: number, a: number, sag: number, snap = 0, t = 0, seed = 0) => {
  if (a <= 0.003) return;
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag;
  const P = (u: number) => [(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1];
  const draw = (u0: number, u1: number, k: number) => {
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const u = u0 + (u1 - u0) * (i / 24), q = P(u), j = Math.sin(t * 22 + u * 18 + seed) * 2.5 * (1 - snap);
      if (i === 0) g.moveTo(q[0], q[1] + j); else g.lineTo(q[0], q[1] + j);
    }
    lighter(g, () => {
      g.strokeStyle = `rgba(57,125,255,${0.35 * a * k})`; g.lineWidth = 12; g.stroke();
      g.strokeStyle = `rgba(200,222,255,${0.85 * a * k})`; g.lineWidth = 3; g.stroke();
    });
  };
  if (snap <= 0.003) draw(0, 1, 1);
  else {
    const k = 1 - snap, rc = 0.5 * (1 - snap * 0.85);
    draw(0, rc * 0.98, k); draw(1 - rc * 0.98, 1, k);
    if (snap < 0.4) lighter(g, () => glowDot(g, mx, my, 60, 0.8 * (1 - snap / 0.4)));
  }
};

export const mixP = mix;
