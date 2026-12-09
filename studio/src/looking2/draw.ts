/* Canvas drawing kit for the Cryothum-style scenes (objects only, no figures): solid, lit objects in the house palette
 * (porcelain/silver with Electric Blue light), crisp icons, spotlights, floor, pills. Everything is drawn in world
 * units on a plane the caller has already set up (see Looking2.tsx `plane`). */
export type G = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const hsh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------------------------------------------------------------- colour */
const HEX: Record<string, number[]> = {};
const rgb = (h: string) => HEX[h] || (HEX[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const DARK = [11, 14, 20];
const BLUE = [141, 181, 255];
/** a palette colour lit by `lum` (0 = night, 1 = as is, >1 toward white), tinted toward the house glow by `blue` */
export const col = (h: string, lum = 1, a = 1, blue = 0) => {
  const c = rgb(h);
  const o = c.map((v, i) => {
    let x = v + (BLUE[i] - v) * blue * 0.6;
    x = lum <= 1 ? DARK[i] + (x - DARK[i]) * Math.max(0, lum) : x + (255 - x) * Math.min(1, lum - 1);
    return Math.round(clamp(x, 0, 255));
  });
  return `rgba(${o[0]},${o[1]},${o[2]},${clamp(a)})`;
};
export const K = {white: '#F4F7FC', card: '#E9EEF6', star: '#D9E3F2', line: '#C9D1DE', mid: '#8A96AD', grey: '#4A5670', dim: '#2A3448', deep: '#171D29', navy: '#0B0E14', bg: '#090B10', b3: '#397DFF', glow: '#8DB5FF'};

/* ---------------------------------------------------------------- shapes */
export const rrect = (g: G, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
/** closed Catmull-Rom path through points (smooth silhouettes) */
export const smooth = (g: G, pts: number[][], closed = true, ten = 0.5) => {
  const n = pts.length; const P = (i: number) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)];
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * ten / 3, p1[1] + (p2[1] - p0[1]) * ten / 3, p2[0] - (p3[0] - p1[0]) * ten / 3, p2[1] - (p3[1] - p1[1]) * ten / 3, p2[0], p2[1]);
  }
  if (closed) g.closePath();
};
export const glowDot = (g: G, x: number, y: number, r: number, a: number, c = '141,181,255') => {
  if (a <= 0.003 || r <= 0) return;
  const rg = g.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, `rgba(${c},${a})`); rg.addColorStop(0.35, `rgba(${c},${a * 0.35})`); rg.addColorStop(1, `rgba(${c},0)`);
  g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
};
/** four-point glint (the brand star's shape), for flashes and shine */
export const glint = (g: G, x: number, y: number, s: number, a: number) => {
  if (a <= 0.003) return;
  const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  glowDot(g, x, y, s * 2.2, 0.5 * a, '210,226,255');
  g.fillStyle = `rgba(244,248,255,${a})`;
  g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.06, y - s * 0.27, x + s * 0.27, y - s * 0.06, x + s, y); g.bezierCurveTo(x + s * 0.27, y + s * 0.06, x + s * 0.06, y + s * 0.27, x, y + s);
  g.bezierCurveTo(x - s * 0.06, y + s * 0.27, x - s * 0.27, y + s * 0.06, x - s, y); g.bezierCurveTo(x - s * 0.27, y - s * 0.06, x - s * 0.06, y - s * 0.27, x, y - s); g.fill();
  g.globalCompositeOperation = prev;
};
export const floorShadow = (g: G, x: number, y: number, rx: number, a: number) => {
  if (a <= 0.003) return;
  g.save(); g.translate(x, y); g.scale(1, 0.16);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, rx); rg.addColorStop(0, `rgba(0,0,0,${0.75 * a})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
};

/* ---------------------------------------------------------------- coins */
/** one coin seen slightly from above; y = the bottom of its edge. lum = light, blue = inner glow tint */
export const coin = (g: G, x: number, y: number, r: number, th: number, lum = 1, blue = 0, top = true) => {
  const ry = r * 0.3, yt = y - th;
  const sg = g.createLinearGradient(x - r, 0, x + r, 0);
  sg.addColorStop(0, col(K.dim, lum, 1, blue)); sg.addColorStop(0.22, col(K.line, lum, 1, blue)); sg.addColorStop(0.42, col(K.white, lum, 1, blue));
  sg.addColorStop(0.68, col(K.mid, lum, 1, blue)); sg.addColorStop(1, col(K.deep, lum, 1, blue));
  g.fillStyle = sg;
  g.beginPath(); g.moveTo(x + r, yt); g.lineTo(x + r, y); g.ellipse(x, y, r, ry, 0, 0, Math.PI, false); g.lineTo(x - r, yt); g.ellipse(x, yt, r, ry, 0, Math.PI, 0, true); g.closePath(); g.fill();
  if (th > 5 && r > 30) { // milled edge
    g.strokeStyle = col(K.deep, lum, 0.35, blue); g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 1; i < 18; i++) { const a = Math.PI * (i / 18); const cx = x - Math.cos(a) * r, cy = Math.sin(a) * ry; g.moveTo(cx, yt + cy + 1.5); g.lineTo(cx, y + cy - 1.5); }
    g.stroke();
  }
  if (!top) return;
  const tg = g.createRadialGradient(x - r * 0.3, yt - ry * 0.4, r * 0.05, x, yt, r * 1.05);
  tg.addColorStop(0, col(K.white, lum * 1.05, 1, blue)); tg.addColorStop(0.55, col(K.line, lum, 1, blue)); tg.addColorStop(1, col(K.mid, lum, 1, blue));
  g.fillStyle = tg; g.beginPath(); g.ellipse(x, yt, r, ry, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.7, blue); g.lineWidth = Math.max(1, r * 0.03);
  g.beginPath(); g.ellipse(x, yt, r * 0.78, ry * 0.78, 0, 0, TAU); g.stroke();
  g.strokeStyle = col(K.white, lum, 0.5, blue); g.lineWidth = 1.2;
  g.beginPath(); g.ellipse(x, yt, r * 0.97, ry * 0.97, 0, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
};
/** a stack of n coins (fraction allowed: the top one drops in). squash scales the thickness (pressure) */
export const stack = (g: G, x: number, y: number, n: number, r: number, th: number, lum = 1, blue = 0, squash = 1, seed = 0, glowUp = -1) => {
  const whole = Math.floor(n), fr = n - whole;
  const t2 = th * squash;
  for (let i = 0; i < whole; i++) {
    const jx = (hsh(i * 3.1 + seed) - 0.5) * r * 0.09 * (1 + (1 - squash) * 6);
    const b = glowUp < 0 ? blue : blue * clamp((glowUp * (whole + 2) - i) / 3);
    coin(g, x + jx, y - i * t2, r, t2, lum, b, i === whole - 1 && fr <= 0.001);
  }
  if (fr > 0.001) { // falling coin: from 90 up, lands at its slot
    const k = fr, e = 1 - Math.pow(1 - k, 3);
    const yy = y - whole * t2 - (1 - e) * 90;
    g.globalAlpha = clamp(k * 3);
    coin(g, x + (hsh(whole * 3.1 + seed) - 0.5) * r * 0.09, yy, r, t2, lum, blue, true);
    g.globalAlpha = 1;
  }
};

/* ---------------------------------------------------------------- the grand house front (and what it really is) */
/** facade standing on y. ry: turn about its vertical axis (0 front, > 90° its bare back: a flat board on a frame) */
export const facade = (g: G, x: number, y: number, w: number, h: number, lum = 1, ry = 0, flash = 0) => {
  const c = Math.cos(ry), edge = Math.sin(ry) * 9;
  g.save(); g.translate(x, y);
  if (Math.abs(c) > 0.015) {
    g.save(); g.scale(c, 1);
    if (c > 0) facadeFront(g, w, h, lum * (1 + 0.25 * flash)); else facadeBack(g, w, h, lum);
    g.restore();
  }
  // board edge: it is paper thin
  if (Math.abs(edge) > 0.4) {
    const ex = (w / 2) * c, py = -h * 0.73;
    const side = [[ex, 0], [ex, py], [ex * 1.04, py], [0, -h]];
    g.fillStyle = col(K.mid, lum * 0.8); g.beginPath();
    side.forEach(([px, pY], i) => (i ? g.lineTo(px, pY) : g.moveTo(px, pY)));
    for (let i = side.length - 1; i >= 0; i--) g.lineTo(side[i][0] + edge, side[i][1] - 3);
    g.closePath(); g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1;
  }
  g.restore();
};
const facadeFront = (g: G, w: number, h: number, lum: number) => {
  const hw = w / 2, colTop = -h * 0.66, entH = h * 0.07, base = h * 0.045;
  // recessed wall
  const wg = g.createLinearGradient(0, -h, 0, 0); wg.addColorStop(0, col(K.dim, lum)); wg.addColorStop(1, col(K.deep, lum));
  g.fillStyle = wg; g.fillRect(-hw * 0.9, colTop, w * 0.9, -colTop - base);
  // door + windows (lit from inside)
  const dw = w * 0.17, dh = h * 0.36;
  rrect(g, -dw / 2, -base - dh, dw, dh, dw * 0.5); g.fillStyle = col(K.navy, lum); g.fill(); g.strokeStyle = col(K.line, lum, 0.8); g.lineWidth = 2.5; g.stroke();
  for (const sx of [-1, 1]) {
    const wx = sx * w * 0.3, ww = w * 0.1, wh = h * 0.2;
    const lg = g.createLinearGradient(0, -base - h * 0.42, 0, -base - h * 0.42 + wh); lg.addColorStop(0, col(K.glow, lum, 0.9)); lg.addColorStop(1, col(K.b3, lum, 0.55));
    g.fillStyle = lg; g.fillRect(wx - ww / 2, -base - h * 0.42, ww, wh);
    g.strokeStyle = col(K.line, lum, 0.9); g.lineWidth = 2; g.strokeRect(wx - ww / 2, -base - h * 0.42, ww, wh);
    g.beginPath(); g.moveTo(wx, -base - h * 0.42); g.lineTo(wx, -base - h * 0.42 + wh); g.moveTo(wx - ww / 2, -base - h * 0.42 + wh / 2); g.lineTo(wx + ww / 2, -base - h * 0.42 + wh / 2); g.stroke();
  }
  // columns (round: lit from the front-left)
  const cw = w * 0.085;
  for (let i = 0; i < 4; i++) {
    const cx = -hw * 0.82 + i * (hw * 1.64 / 3);
    const cg = g.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
    cg.addColorStop(0, col(K.grey, lum)); cg.addColorStop(0.35, col(K.white, lum)); cg.addColorStop(0.7, col(K.line, lum)); cg.addColorStop(1, col(K.mid, lum));
    g.fillStyle = cg; g.fillRect(cx - cw / 2, colTop, cw, -colTop - base);
    g.fillStyle = col(K.card, lum); g.fillRect(cx - cw * 0.7, colTop, cw * 1.4, h * 0.022); g.fillRect(cx - cw * 0.7, -base - h * 0.022, cw * 1.4, h * 0.022);
  }
  // steps
  for (let i = 0; i < 2; i++) { g.fillStyle = col(i ? K.line : K.mid, lum); g.fillRect(-hw * (1 - i * 0.04), -base * (i + 1) / 2 - base / 2 + base / 2 - (i ? base / 2 : 0), w * (1 - i * 0.04), base / 2); }
  // entablature + pediment
  const eg = g.createLinearGradient(0, colTop - entH, 0, colTop); eg.addColorStop(0, col(K.white, lum)); eg.addColorStop(1, col(K.line, lum));
  g.fillStyle = eg; g.fillRect(-hw, colTop - entH, w, entH);
  const py = colTop - entH;
  const pg = g.createLinearGradient(0, -h, 0, py); pg.addColorStop(0, col(K.white, lum)); pg.addColorStop(1, col(K.line, lum));
  g.fillStyle = pg; g.beginPath(); g.moveTo(-hw * 1.04, py); g.lineTo(0, -h); g.lineTo(hw * 1.04, py); g.closePath(); g.fill();
  g.strokeStyle = col(K.mid, lum, 0.9); g.lineWidth = 2; g.beginPath(); g.moveTo(-hw * 0.8, py - 8); g.lineTo(0, -h + 26); g.lineTo(hw * 0.8, py - 8); g.closePath(); g.stroke();
  g.fillStyle = col(K.glow, lum, 0.8); g.beginPath(); g.arc(0, py - (py + h) * 0.38, h * 0.028, 0, TAU); g.fill();
};
const facadeBack = (g: G, w: number, h: number, lum: number) => {
  const hw = w / 2, py = -h * 0.66 - h * 0.07;
  // the same silhouette, bare board
  g.beginPath(); g.moveTo(-hw, 0); g.lineTo(-hw, py); g.lineTo(-hw * 1.04, py); g.lineTo(0, -h); g.lineTo(hw * 1.04, py); g.lineTo(hw, py); g.lineTo(hw, 0); g.closePath();
  g.fillStyle = col(K.deep, lum * 0.9); g.fill();
  g.strokeStyle = col(K.grey, lum); g.lineWidth = 3; g.stroke();
  // the frame that props it up
  g.strokeStyle = col(K.mid, lum * 0.85); g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-hw + 14, -10); g.lineTo(-hw + 14, py + 4); g.moveTo(hw - 14, -10); g.lineTo(hw - 14, py + 4);
  g.moveTo(-hw + 14, py * 0.5); g.lineTo(hw - 14, py * 0.5);
  g.moveTo(-hw + 14, -14); g.lineTo(hw - 14, py * 0.5); g.moveTo(-hw + 14, py * 0.5); g.lineTo(hw - 14, py + 6);
  g.stroke();
  g.lineCap = 'butt';
};

/* ---------------------------------------------------------------- objects */
/** sleek car, side view, facing right, wheels on y. shine: extra gloss (the new one) */
export const car = (g: G, x: number, y: number, s: number, lum = 1, shine = 0, blue = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const body = [[-128, -18], [-131, -40], [-118, -54], [-72, -60], [-42, -88], [28, -92], [64, -63], [116, -56], [131, -42], [128, -18]];
  const bg = g.createLinearGradient(0, -92, 0, -10);
  bg.addColorStop(0, col(K.white, lum, 1, blue)); bg.addColorStop(0.42, col(K.line, lum, 1, blue)); bg.addColorStop(0.55, col(K.mid, lum, 1, blue)); bg.addColorStop(1, col(K.dim, lum, 1, blue));
  smooth(g, body, true, 0.42); g.fillStyle = bg; g.fill();
  // glass
  smooth(g, [[-38, -82], [24, -86], [52, -63], [-60, -61]], true, 0.2);
  const gg = g.createLinearGradient(-60, -86, 52, -60); gg.addColorStop(0, col(K.deep, lum)); gg.addColorStop(0.5, col(K.dim, lum)); gg.addColorStop(1, col(K.navy, lum));
  g.fillStyle = gg; g.fill();
  g.strokeStyle = col(K.white, lum, 0.35 + 0.4 * shine); g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -80); g.lineTo(6, -64); g.stroke();
  // shoulder light line
  g.strokeStyle = col(K.white, lum * (1 + 0.3 * shine), 0.7); g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(-120, -50); g.bezierCurveTo(-60, -55, 60, -56, 124, -50); g.stroke();
  // wheels
  for (const wx of [-78, 80]) {
    g.fillStyle = col(K.navy, 1); g.beginPath(); g.arc(wx, -22, 25, Math.PI, 0); g.fill();
    g.fillStyle = col(K.deep, lum); g.beginPath(); g.arc(wx, -22, 22, 0, TAU); g.fill();
    const rg = g.createRadialGradient(wx - 4, -26, 2, wx, -22, 14); rg.addColorStop(0, col(K.white, lum)); rg.addColorStop(1, col(K.mid, lum));
    g.fillStyle = rg; g.beginPath(); g.arc(wx, -22, 13, 0, TAU); g.fill();
    g.strokeStyle = col(K.grey, lum, 0.9); g.lineWidth = 1.6; g.beginPath();
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + x * 0.01; g.moveTo(wx, -22); g.lineTo(wx + Math.cos(a) * 12, -22 + Math.sin(a) * 12); }
    g.stroke();
  }
  // lights
  g.fillStyle = col(K.glow, 1, 0.9 * lum); g.beginPath(); g.ellipse(124, -45, 6, 3.5, -0.2, 0, TAU); g.fill();
  if (shine > 0) { g.globalCompositeOperation = 'lighter'; glowDot(g, 126, -45, 60, 0.5 * shine * lum); g.globalCompositeOperation = 'source-over'; }
  g.fillStyle = col(K.mid, lum, 0.8); g.fillRect(-131, -46, 5, 8);
  g.restore();
};
/** wristwatch standing on its strap; hands at time h (hours, fractional) */
export const watch = (g: G, x: number, y: number, r: number, lum = 1, hrs = 10.1, shine = 0) => {
  g.save(); g.translate(x, y - r * 1.25);
  // strap loop behind
  g.strokeStyle = col(K.deep, lum); g.lineWidth = r * 0.62;
  g.beginPath(); g.ellipse(0, r * 0.35, r * 0.62, r * 0.9, 0, 0, TAU); g.stroke();
  g.strokeStyle = col(K.grey, lum, 0.6); g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, r * 0.35, r * 0.93, r * 1.21, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  // case
  const cg = g.createLinearGradient(-r, -r, r, r); cg.addColorStop(0, col(K.white, lum)); cg.addColorStop(0.45, col(K.line, lum)); cg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = cg; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  g.fillStyle = col(K.line, lum); g.fillRect(r * 0.92, -r * 0.12, r * 0.16, r * 0.24);
  // face
  const fg = g.createRadialGradient(-r * 0.2, -r * 0.3, 2, 0, 0, r * 0.85); fg.addColorStop(0, col(K.dim, lum)); fg.addColorStop(1, col(K.navy, lum));
  g.fillStyle = fg; g.beginPath(); g.arc(0, 0, r * 0.82, 0, TAU); g.fill();
  g.strokeStyle = col(K.line, lum, 0.9);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.lineWidth = i % 3 ? 1.5 : 3; g.beginPath(); g.moveTo(Math.sin(a) * r * 0.66, -Math.cos(a) * r * 0.66); g.lineTo(Math.sin(a) * r * 0.76, -Math.cos(a) * r * 0.76); g.stroke(); }
  const ha = (hrs % 12) / 12 * TAU, ma = (hrs % 1) * TAU;
  g.lineCap = 'round'; g.strokeStyle = col(K.white, lum); g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * r * 0.42, -Math.cos(ha) * r * 0.42); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * r * 0.62, -Math.cos(ma) * r * 0.62); g.stroke();
  g.strokeStyle = col(K.glow, lum); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma * 7) * r * 0.7, -Math.cos(ma * 7) * r * 0.7); g.stroke();
  g.lineCap = 'butt';
  // crystal sweep
  if (shine > 0) {
    g.save(); g.beginPath(); g.arc(0, 0, r * 0.82, 0, TAU); g.clip();
    const sx = mix(-r * 1.6, r * 1.6, shine);
    const sg = g.createLinearGradient(sx - 30, -r, sx + 30, r); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, `rgba(235,242,255,${0.35 * Math.sin(Math.PI * shine)})`); sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  g.restore();
};
/** apartment block: dark body, crisp outline, windows that light in a cascade (lit 0..1) */
export const flat = (g: G, x: number, y: number, w: number, h: number, lum = 1, lit = 1) => {
  const bx = x - w / 2, by = y - h;
  const bg = g.createLinearGradient(0, by, 0, y); bg.addColorStop(0, col(K.dim, lum)); bg.addColorStop(1, col(K.deep, lum));
  g.fillStyle = bg; g.fillRect(bx, by, w, h);
  g.strokeStyle = col(K.line, lum, 0.95); g.lineWidth = 3; g.strokeRect(bx, by, w, h);
  g.fillStyle = col(K.line, lum); g.fillRect(bx - 8, by - 8, w + 16, 8);
  const cols = Math.max(2, Math.round(w / 46)), rows = Math.max(2, Math.round((h - 60) / 52));
  const cw = (w - 24) / cols, rh = (h - 70) / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const idx = (rows - 1 - r) * cols + c, on = clamp(lit * (rows * cols + 2) - idx);
    const wx = bx + 12 + c * cw + cw * 0.18, wy = by + 16 + r * rh + rh * 0.16, ww = cw * 0.64, wh = rh * 0.62;
    g.fillStyle = on > 0.01 ? col(K.glow, lum * mix(0.25, 1, on), 0.95) : col(K.navy, lum); g.fillRect(wx, wy, ww, wh);
  }
  g.fillStyle = col(K.navy, lum); g.fillRect(x - 14, y - 40, 28, 40); g.strokeStyle = col(K.line, lum, 0.8); g.lineWidth = 2; g.strokeRect(x - 14, y - 40, 28, 40);
};
/** small house icon; win = window light 0..1 */
export const house = (g: G, x: number, y: number, w: number, lum = 1, win = 0) => {
  const h = w * 0.62, rh = w * 0.42;
  g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h); g.lineTo(x - w * 0.58, y - h); g.lineTo(x, y - h - rh); g.lineTo(x + w * 0.58, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w / 2, y); g.closePath();
  g.fillStyle = col(K.deep, lum); g.fill(); g.strokeStyle = col(K.line, lum, 0.9); g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
  for (const sx of [-0.24, 0.24]) {
    const wx = x + sx * w, wy = y - h * 0.72, s = w * 0.2;
    g.fillStyle = win > 0.01 ? col(K.glow, mix(0.3, 1.05, win), 0.95) : col(K.navy, lum); g.fillRect(wx - s / 2, wy, s, s);
    g.strokeStyle = col(K.line, lum, 0.7); g.lineWidth = 1.5; g.strokeRect(wx - s / 2, wy, s, s);
    if (win > 0.01) { g.globalCompositeOperation = 'lighter'; glowDot(g, wx, wy + s / 2, s * 2.2, 0.35 * win); g.globalCompositeOperation = 'source-over'; }
  }
  g.fillStyle = col(K.navy, lum); g.fillRect(x - w * 0.08, y - h * 0.45, w * 0.16, h * 0.45);
};
/** theatre seat seen from behind/front; rim = how much the light catches its top */
export const seat = (g: G, x: number, y: number, s: number, lum = 1, rim = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  rrect(g, -34, -78, 68, 54, 14); const sg = g.createLinearGradient(0, -78, 0, -24); sg.addColorStop(0, col(K.dim, lum * (1 + rim))); sg.addColorStop(1, col(K.deep, lum));
  g.fillStyle = sg; g.fill();
  rrect(g, -38, -30, 76, 16, 6); g.fillStyle = col(K.deep, lum); g.fill();
  g.fillStyle = col(K.navy, lum); g.fillRect(-30, -16, 8, 16); g.fillRect(22, -16, 8, 16);
  g.strokeStyle = col(K.line, Math.max(0.25, lum) * (0.35 + rim), 0.4 + 0.6 * rim); g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(-26, -78); g.quadraticCurveTo(0, -82, 26, -78); g.stroke();
  g.restore();
};
/** phone slab; screen(g, w, h) draws in screen coords (0,0 top-left), clipped */
export const phone = (g: G, x: number, y: number, w: number, h: number, lum: number, screen?: (g: G, w: number, h: number) => void) => {
  g.save(); g.translate(x - w / 2, y - h);
  rrect(g, 0, 0, w, h, w * 0.16);
  const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, col(K.line, lum)); bg.addColorStop(0.5, col(K.mid, lum)); bg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = bg; g.fill();
  const m = w * 0.06; rrect(g, m, m, w - 2 * m, h - 2 * m, w * 0.11); g.fillStyle = col(K.navy, 1); g.fill();
  if (screen) { g.save(); rrect(g, m, m, w - 2 * m, h - 2 * m, w * 0.11); g.clip(); g.translate(m, m); screen(g, w - 2 * m, h - 2 * m); g.restore(); }
  rrect(g, w * 0.38, m + 8, w * 0.24, 9, 4.5); g.fillStyle = col(K.navy, 1); g.fill();
  g.restore();
};
export const heart = (g: G, x: number, y: number, s: number, fill: string) => {
  g.beginPath(); g.moveTo(x, y + s * 0.9);
  g.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  g.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  g.fillStyle = fill; g.fill();
};
export const briefcase = (g: G, x: number, y: number, s: number, c: string) => {
  g.strokeStyle = c; g.lineWidth = 2.5 * s; g.lineJoin = 'round';
  rrect(g, x - 20 * s, y - 12 * s, 40 * s, 28 * s, 4 * s); g.stroke();
  rrect(g, x - 8 * s, y - 19 * s, 16 * s, 8 * s, 3 * s); g.stroke();
  g.beginPath(); g.moveTo(x - 20 * s, y); g.lineTo(x + 20 * s, y); g.stroke();
};
/** liquid capsule: level 0..1 of glowing blue */
export const bar = (g: G, x: number, y: number, w: number, h: number, level: number, lum: number, t: number, a = 1) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha = a;
  const bx = x - w / 2, by = y - h;
  rrect(g, bx, by, w, h, w / 2); g.fillStyle = col(K.navy, 1, 0.85); g.fill();
  if (level > 0.002) {
    g.save(); rrect(g, bx + 6, by + 6, w - 12, h - 12, (w - 12) / 2); g.clip();
    const top = y - 6 - (h - 12) * level;
    const lg = g.createLinearGradient(0, top, 0, y); lg.addColorStop(0, col(K.glow, lum * 1.05)); lg.addColorStop(0.25, col(K.b3, lum)); lg.addColorStop(1, col(K.b3, lum * 0.55));
    g.fillStyle = lg; g.beginPath(); g.moveTo(bx, y);
    for (let i = 0; i <= 16; i++) { const xx = bx + (w * i) / 16; g.lineTo(xx, top + Math.sin(i * 0.8 + t * 5) * 3 + Math.sin(i * 1.7 - t * 3.3) * 2); }
    g.lineTo(bx + w, y); g.closePath(); g.fill();
    g.strokeStyle = col(K.white, lum, 0.8); g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 16; i++) { const xx = bx + (w * i) / 16, yy = top + Math.sin(i * 0.8 + t * 5) * 3 + Math.sin(i * 1.7 - t * 3.3) * 2; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); }
    g.stroke();
    for (let i = 0; i < 6; i++) { // bubbles
      const ph = (t * (0.35 + hsh(i) * 0.4) + hsh(i * 7)) % 1; const bxx = bx + 14 + hsh(i * 3) * (w - 28), byy = y - 10 - ph * (y - 10 - top);
      g.fillStyle = col(K.white, lum, 0.35 * (1 - ph)); g.beginPath(); g.arc(bxx, byy, 2 + hsh(i * 5) * 2.5, 0, TAU); g.fill();
    }
    g.restore();
  }
  rrect(g, bx, by, w, h, w / 2); g.strokeStyle = col(K.line, Math.max(lum, 0.4), 0.95); g.lineWidth = 3; g.stroke();
  g.strokeStyle = col(K.white, 1, 0.25 * lum); g.lineWidth = 4; g.beginPath(); g.moveTo(bx + 12, by + w * 0.6); g.lineTo(bx + 12, y - w * 0.6); g.stroke();
  g.restore();
};
/** a solid step/plinth block standing on y */
export const block = (g: G, x0: number, x1: number, top: number, y: number, lum: number) => {
  const bg = g.createLinearGradient(0, top, 0, y); bg.addColorStop(0, col(K.dim, lum)); bg.addColorStop(1, col(K.deep, lum * 0.8));
  g.fillStyle = bg; g.fillRect(x0, top, x1 - x0, y - top);
  g.fillStyle = col(K.line, lum, 0.9); g.fillRect(x0, top, x1 - x0, 2.5);
};
/** calendar card with a day number */
export const calendar = (g: G, x: number, y: number, w: number, h: number, day: number, lum: number, flip = 0) => {
  g.save(); g.translate(x, y);
  rrect(g, -w / 2, -h / 2, w, h, 14); g.fillStyle = col(K.deep, lum); g.fill(); g.strokeStyle = col(K.line, lum, 0.85); g.lineWidth = 2.5; g.stroke();
  g.save(); rrect(g, -w / 2, -h / 2, w, h, 14); g.clip(); g.fillStyle = col(K.b3, lum, 0.9); g.fillRect(-w / 2, -h / 2, w, h * 0.24); g.restore();
  for (const sx of [-0.25, 0.25]) { g.fillStyle = col(K.line, lum); g.fillRect(sx * w - 3, -h / 2 - 10, 6, 20); }
  g.fillStyle = col(K.card, lum); g.font = `300 ${Math.round(h * 0.46)}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(day), 0, h * 0.12);
  if (flip > 0 && flip < 1) { // a page tearing away
    g.save(); g.translate(0, -h * 0.26); g.rotate(-flip * 0.9); g.globalAlpha = 1 - flip;
    rrect(g, -w / 2, 0, w, h * 0.76, 10); g.fillStyle = col(K.dim, lum); g.fill(); g.restore();
  }
  g.restore();
};
/** label pill (small caps / numbers); s = pop scale */
export const pill = (g: G, x: number, y: number, text: string, a: number, s = 1, size = 30, accent = false) => {
  if (a <= 0.003 || s <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a;
  g.font = `600 ${size}px InterTightR`; const tw = g.measureText(text).width;
  const w = tw + size * 1.2, h = size * 1.75;
  rrect(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = 'rgba(11,14,20,0.92)'; g.fill();
  g.strokeStyle = accent ? 'rgba(141,181,255,0.95)' : 'rgba(201,209,222,0.75)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = accent ? K.glow : K.card; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * 0.04);
  g.restore();
};
/** spotlight in screen space: source (sx, sy) to a pool centred (px, py) with half-width pw; a = intensity */
export const spot = (g: G, sx: number, sy: number, px: number, py: number, pw: number, a: number, t: number, seed = 0, tw = 26) => {
  if (a <= 0.003) return;
  const prev = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const f = 1 - k * 0.28, al = a * [0.07, 0.07, 0.09][k];
    const lg = g.createLinearGradient(sx, sy, px, py); lg.addColorStop(0, `rgba(200,216,245,${al * 0.2})`); lg.addColorStop(0.7, `rgba(200,216,245,${al * 0.75})`); lg.addColorStop(1, `rgba(215,228,250,${al})`);
    g.fillStyle = lg; g.beginPath(); g.moveTo(sx - tw * f, sy); g.lineTo(sx + tw * f, sy); g.lineTo(px + pw * f, py); g.lineTo(px - pw * f, py); g.closePath(); g.fill();
  }
  g.save(); g.translate(px, py); g.scale(1, 0.2);
  const rg = g.createRadialGradient(0, 0, 0, 0, 0, pw * 1.25); rg.addColorStop(0, `rgba(225,235,252,${0.42 * a})`); rg.addColorStop(0.55, `rgba(160,190,240,${0.16 * a})`); rg.addColorStop(1, 'rgba(141,181,255,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(0, 0, pw * 1.25, 0, TAU); g.fill(); g.restore();
  for (let i = 0; i < 22; i++) { // dust in the beam
    const u = (hsh(i * 1.3 + seed) + t * (0.02 + 0.03 * hsh(i * 2.1 + seed))) % 1, v = hsh(i * 4.7 + seed) * 2 - 1;
    const yy = mix(sy, py, 0.15 + 0.8 * u), half = mix(tw, pw, (yy - sy) / (py - sy || 1));
    const xx = mix(sx, px, (yy - sy) / (py - sy || 1)) + v * half * 0.8 + Math.sin(t * 0.7 + i) * 4;
    g.fillStyle = `rgba(230,238,255,${a * 0.5 * Math.sin(Math.PI * u) * (0.4 + 0.6 * hsh(i * 9 + seed))})`; g.beginPath(); g.arc(xx, yy, 1 + hsh(i * 11 + seed) * 1.6, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = prev;
};
