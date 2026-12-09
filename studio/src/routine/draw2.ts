/* Objects for YOUR ROUTINE IS EXPOSING YOU (Cryothum-style, objects only, house palette). Same conventions as
 * ../looking2/draw.ts: world units on a plane the caller has set up, y = the floor the object stands on (up is negative). */
import * as D from '../looking2/draw';

type G = D.G;
const {col, K, TAU, clamp, mix, hsh, rrect, glowDot, smooth} = D;
const lighter = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };

/* ---------------------------------------------------------------- small icons (solid, crisp) */
export const iconPhone = (g: G, x: number, y: number, s: number, c: string) => {
  rrect(g, x - 11 * s, y - 19 * s, 22 * s, 38 * s, 5 * s); g.fillStyle = c; g.fill();
  rrect(g, x - 8 * s, y - 15 * s, 16 * s, 28 * s, 2.5 * s); g.fillStyle = 'rgba(11,14,20,0.85)'; g.fill();
};
export const iconBook = (g: G, x: number, y: number, s: number, c: string) => {
  g.fillStyle = c;
  g.beginPath(); g.moveTo(x - 2 * s, y - 13 * s); g.quadraticCurveTo(x - 12 * s, y - 18 * s, x - 22 * s, y - 15 * s); g.lineTo(x - 22 * s, y + 13 * s); g.quadraticCurveTo(x - 12 * s, y + 10 * s, x - 2 * s, y + 15 * s); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x + 2 * s, y - 13 * s); g.quadraticCurveTo(x + 12 * s, y - 18 * s, x + 22 * s, y - 15 * s); g.lineTo(x + 22 * s, y + 13 * s); g.quadraticCurveTo(x + 12 * s, y + 10 * s, x + 2 * s, y + 15 * s); g.closePath(); g.fill();
};
export const iconRocket = (g: G, x: number, y: number, s: number, c: string) => {
  g.fillStyle = c;
  smooth(g, [[x, y - 20 * s], [x + 8 * s, y - 6 * s], [x + 7 * s, y + 10 * s], [x - 7 * s, y + 10 * s], [x - 8 * s, y - 6 * s]], true, 0.6); g.fill();
  g.beginPath(); g.moveTo(x - 7 * s, y + 2 * s); g.lineTo(x - 14 * s, y + 14 * s); g.lineTo(x - 6 * s, y + 11 * s); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x + 7 * s, y + 2 * s); g.lineTo(x + 14 * s, y + 14 * s); g.lineTo(x + 6 * s, y + 11 * s); g.closePath(); g.fill();
  g.fillStyle = 'rgba(11,14,20,0.85)'; g.beginPath(); g.arc(x, y - 4 * s, 3.5 * s, 0, TAU); g.fill();
};
export const iconKey = (g: G, x: number, y: number, s: number, c: string) => {
  g.strokeStyle = c; g.lineWidth = 5 * s; g.lineCap = 'round';
  g.beginPath(); g.arc(x - 10 * s, y, 8 * s, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(x - 2 * s, y); g.lineTo(x + 20 * s, y); g.moveTo(x + 13 * s, y); g.lineTo(x + 13 * s, y + 7 * s); g.moveTo(x + 19 * s, y); g.lineTo(x + 19 * s, y + 8 * s); g.stroke();
  g.lineCap = 'butt';
};
export const iconDoor = (g: G, x: number, y: number, s: number, c: string) => {
  g.strokeStyle = c; g.lineWidth = 4.5 * s; g.strokeRect(x - 11 * s, y - 18 * s, 22 * s, 36 * s);
  g.fillStyle = c; g.beginPath(); g.moveTo(x - 11 * s, y - 18 * s); g.lineTo(x + 3 * s, y - 13 * s); g.lineTo(x + 3 * s, y + 21 * s); g.lineTo(x - 11 * s, y + 18 * s); g.closePath(); g.fill();
};

/* ---------------------------------------------------------------- the speech bubble: what you say */
export const bubble = (g: G, x: number, y: number, w: number, h: number, lum = 1, sc = 1) => {
  if (sc <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(sc, sc);
  const r = h * 0.38;
  g.beginPath();
  rrect(g, -w / 2, -h / 2, w, h, r);
  g.moveTo(-w * 0.22, h / 2 - 4); g.quadraticCurveTo(-w * 0.27, h / 2 + h * 0.3, -w * 0.36, h / 2 + h * 0.36); g.quadraticCurveTo(-w * 0.12, h / 2 + h * 0.22, -w * 0.06, h / 2 - 4); g.closePath();
  const bg = g.createLinearGradient(0, -h / 2, 0, h / 2 + h * 0.36);
  bg.addColorStop(0, col(K.white, lum)); bg.addColorStop(0.45, col(K.line, lum)); bg.addColorStop(1, col(K.mid, lum));
  g.fillStyle = bg; g.fill();
  rrect(g, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, r - 8); g.strokeStyle = col(K.white, lum, 0.55); g.lineWidth = 2; g.stroke();
  g.strokeStyle = col(K.white, 1, 0.5 * lum); g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-w / 2 + r * 0.7, -h / 2 + 16); g.lineTo(-w / 2 + r * 1.6, -h / 2 + 12); g.stroke(); g.lineCap = 'butt';
  g.restore();
};

/* ---------------------------------------------------------------- the day ring: 24 hours, standing on the floor */
export type Seg = {c: string; lum: number; glow?: number; off?: number; a?: number; s?: number};
/** ring centred (x, cy) of radius R and band width bw; seg(i) styles hour i (0 = midnight, at the top); hand in hours */
export const dayRing = (g: G, x: number, cy: number, R: number, bw: number, seg: (i: number) => Seg, hand: number, lum = 1, center?: (g: G) => void, handA = 1, rot = 0, stand = true) => {
  // stand
  const foot = cy + R + bw / 2;
  if (stand) {
  g.fillStyle = col(K.deep, lum); g.beginPath(); g.moveTo(x - 26, foot - 10); g.lineTo(x + 26, foot - 10); g.lineTo(x + 70, 0); g.lineTo(x - 70, 0); g.closePath(); g.fill();
  g.fillStyle = col(K.line, lum, 0.9); g.fillRect(x - 70, -3, 140, 3);
  }
  // bezel (a thick dark disc with a lit edge), then the depth lip
  const ro = R + bw / 2 + 16, ri = R - bw / 2 - 16;
  g.beginPath(); g.arc(x, cy + 10, ro, 0, TAU); g.arc(x, cy + 10, ri, 0, TAU, true); g.fillStyle = col(K.navy, 1, 0.95); g.fill();
  g.beginPath(); g.arc(x, cy, ro, 0, TAU); g.arc(x, cy, ri, 0, TAU, true);
  const bz = g.createLinearGradient(x, cy - ro, x, cy + ro); bz.addColorStop(0, col(K.dim, lum)); bz.addColorStop(1, col(K.deep, lum * 0.8));
  g.fillStyle = bz; g.fill();
  g.strokeStyle = col(K.line, lum, 0.9); g.lineWidth = 2.5; g.beginPath(); g.arc(x, cy, ro, 0, TAU); g.stroke();
  g.strokeStyle = col(K.white, lum, 0.4); g.lineWidth = 2; g.beginPath(); g.arc(x, cy, ro - 3, Math.PI * 1.08, Math.PI * 1.6); g.stroke();
  g.strokeStyle = col(K.line, lum, 0.35); g.lineWidth = 1.5; g.beginPath(); g.arc(x, cy, ri, 0, TAU); g.stroke();
  // the hours
  const gap = 0.022;
  for (let i = 0; i < 24; i++) {
    const s = seg(i); const a = s.a ?? 1; if (a <= 0.003) continue;
    const a0 = rot - Math.PI / 2 + (i / 24) * TAU + gap, a1 = rot - Math.PI / 2 + ((i + 1) / 24) * TAU - gap, am = (a0 + a1) / 2;
    const off = s.off ?? 0, sc = s.s ?? 1, cx = x + Math.cos(am) * off, cyy = cy + Math.sin(am) * off;
    const r0 = R - (bw / 2) * sc, r1 = R + (bw / 2) * sc;
    g.save(); g.globalAlpha *= a;
    g.beginPath(); g.arc(cx, cyy, r1, a0, a1); g.arc(cx, cyy, r0, a1, a0, true); g.closePath();
    const sg = g.createRadialGradient(cx, cyy, r0, cx, cyy, r1); sg.addColorStop(0, col(s.c, s.lum * lum * 0.78)); sg.addColorStop(0.55, col(s.c, s.lum * lum)); sg.addColorStop(1, col(s.c, s.lum * lum * 0.86));
    g.fillStyle = sg; g.fill();
    g.strokeStyle = col(K.white, s.lum * lum, 0.28); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cyy, r1 - 1, a0, a1); g.stroke();
    if ((s.glow ?? 0) > 0.003) lighter(g, () => glowDot(g, cx + Math.cos(am) * R, cyy + Math.sin(am) * R, bw * 1.5, 0.55 * (s.glow ?? 0)));
    g.restore();
  }
  // hour marks
  g.fillStyle = col(K.line, lum, 0.7);
  for (let i = 0; i < 4; i++) { const am = rot - Math.PI / 2 + i * Math.PI / 2; g.save(); g.translate(x + Math.cos(am) * (ro + 16), cy + Math.sin(am) * (ro + 16)); g.rotate(am + Math.PI / 2); g.fillRect(-2, -8, 4, 16); g.restore(); }
  // centre disc
  const cr = ri - 14;
  const cg = g.createRadialGradient(x - cr * 0.3, cy - cr * 0.4, 4, x, cy, cr); cg.addColorStop(0, col(K.dim, lum)); cg.addColorStop(1, col(K.navy, 1));
  g.fillStyle = cg; g.beginPath(); g.arc(x, cy, cr, 0, TAU); g.fill();
  g.strokeStyle = col(K.line, lum, 0.5); g.lineWidth = 2; g.stroke();
  if (center) { g.save(); g.translate(x, cy); g.rotate(rot); center(g); g.restore(); }
  // the hand
  if (handA > 0.003) {
    const ha = rot - Math.PI / 2 + (hand / 24) * TAU, hl = R + bw / 2 + 4;
    g.save(); g.globalAlpha *= handA;
    g.strokeStyle = col(K.white, lum); g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - Math.cos(ha) * 26, cy - Math.sin(ha) * 26); g.lineTo(x + Math.cos(ha) * hl, cy + Math.sin(ha) * hl); g.stroke(); g.lineCap = 'butt';
    g.fillStyle = col(K.white, lum); g.beginPath(); g.arc(x, cy, 13, 0, TAU); g.fill();
    g.fillStyle = col(K.b3, 1); g.beginPath(); g.arc(x, cy, 5, 0, TAU); g.fill();
    lighter(g, () => glowDot(g, x + Math.cos(ha) * hl, cy + Math.sin(ha) * hl, 44, 0.7 * lum));
    g.restore();
  }
};

/* ---------------------------------------------------------------- the rocket that never launches */
export const rocket = (g: G, x: number, y: number, s: number, lum = 1, dust = 0, flick = 1) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  // pad
  const pg = g.createLinearGradient(0, -46, 0, 0); pg.addColorStop(0, col(K.dim, lum)); pg.addColorStop(1, col(K.deep, lum * 0.8));
  g.fillStyle = pg; g.fillRect(-170, -46, 340, 46); g.fillStyle = col(K.line, lum, 0.9); g.fillRect(-170, -46, 340, 3);
  for (let i = 0; i < 6; i++) { g.fillStyle = col(K.glow, lum * (0.3 + 0.7 * flick * (i % 2 ? 1 : 0.6)), 0.9); g.fillRect(-150 + i * 58, -26, 22, 6); }
  // gantry
  g.strokeStyle = col(K.grey, lum, 0.95); g.lineWidth = 5;
  g.beginPath(); g.moveTo(118, -46); g.lineTo(118, -470); g.moveTo(160, -46); g.lineTo(160, -470); g.stroke();
  g.lineWidth = 2.5; g.beginPath();
  for (let yy = -46; yy > -470; yy -= 53) { g.moveTo(118, yy); g.lineTo(160, yy - 53); g.moveTo(160, yy); g.lineTo(118, yy - 53); }
  g.moveTo(118, -330); g.lineTo(52, -330); g.stroke();
  g.fillStyle = col(K.glow, lum * (0.4 + 0.6 * flick)); g.beginPath(); g.arc(139, -478, 6, 0, TAU); g.fill();
  if (flick > 0.5) lighter(g, () => glowDot(g, 139, -478, 40, 0.5 * lum * flick));
  // fins behind
  const fin = (k: number) => { g.beginPath(); g.moveTo(k * 40, -170); g.quadraticCurveTo(k * 92, -120, k * 96, -56); g.lineTo(k * 46, -78); g.closePath(); };
  const fg = g.createLinearGradient(-96, 0, 96, 0); fg.addColorStop(0, col(K.grey, lum)); fg.addColorStop(0.5, col(K.mid, lum)); fg.addColorStop(1, col(K.dim, lum));
  g.fillStyle = fg; fin(-1); g.fill(); fin(1); g.fill();
  // nozzle
  g.fillStyle = col(K.grey, lum); g.beginPath(); g.moveTo(-26, -70); g.lineTo(26, -70); g.lineTo(34, -48); g.lineTo(-34, -48); g.closePath(); g.fill();
  // body
  const body = [[0, -440], [30, -400], [48, -320], [52, -220], [46, -120], [34, -72], [-34, -72], [-46, -120], [-52, -220], [-48, -320], [-30, -400]];
  const bg = g.createLinearGradient(-52, 0, 52, 0);
  bg.addColorStop(0, col(K.dim, lum)); bg.addColorStop(0.24, col(K.line, lum)); bg.addColorStop(0.42, col(K.white, lum)); bg.addColorStop(0.7, col(K.mid, lum)); bg.addColorStop(1, col(K.deep, lum));
  smooth(g, body, true, 0.5); g.fillStyle = bg; g.fill();
  g.strokeStyle = col(K.grey, lum, 0.7); g.lineWidth = 2; g.beginPath(); g.moveTo(-50, -300); g.quadraticCurveTo(0, -292, 50, -300); g.moveTo(-46, -118); g.quadraticCurveTo(0, -110, 46, -118); g.stroke();
  // nose band
  g.save(); smooth(g, body, true, 0.5); g.clip(); g.fillStyle = col(K.b3, lum * 0.85); g.fillRect(-60, -470, 120, 72); g.restore();
  // window
  g.fillStyle = col(K.line, lum); g.beginPath(); g.arc(0, -238, 27, 0, TAU); g.fill();
  const wg = g.createRadialGradient(-7, -246, 2, 0, -238, 21); wg.addColorStop(0, col(K.glow, lum * 0.9)); wg.addColorStop(1, col(K.navy, 1));
  g.fillStyle = wg; g.beginPath(); g.arc(0, -238, 20, 0, TAU); g.fill();
  // centre fin
  g.fillStyle = col(K.grey, lum); g.fillRect(-5, -150, 10, 96);
  // dust: specks on every upward surface, a cobweb between fin and pad
  if (dust > 0.01) {
    for (let i = 0; i < 70; i++) {
      const u = hsh(i * 1.7), k = clamp(dust * 1.4 - hsh(i * 3.3) * 0.6);
      if (k <= 0) continue;
      const px = i < 40 ? (u - 0.5) * 330 : (u - 0.5) * 90, py = i < 40 ? -46 - 2 : -440 + 30 + hsh(i * 5) * 360;
      if (i >= 40) { const half = 46 * Math.sin(Math.PI * clamp((py + 440) / 380)); if (Math.abs(px) > half) continue; }
      g.fillStyle = `rgba(201,209,222,${0.55 * k})`; g.beginPath(); g.arc(px, py - hsh(i * 7) * 3, 1.2 + hsh(i * 9) * 1.6, 0, TAU); g.fill();
    }
    const cw = clamp((dust - 0.55) / 0.45);
    if (cw > 0.01) {
      g.strokeStyle = `rgba(217,227,242,${0.5 * cw})`; g.lineWidth = 1;
      const ax = 96, ay = -56, bx = 150, by = -46, hx = 60, hy = -110;
      g.beginPath();
      for (let k = 0; k < 6; k++) { const a = k / 5; g.moveTo(hx + (bx - hx) * 0.15, hy + (by - hy) * 0.15); g.lineTo(mix(ax, bx, a), mix(ay, by, a)); }
      for (let r = 1; r <= 3; r++) { const f = r / 3.5; g.moveTo(mix(hx, ax, f), mix(hy, ay, f)); g.quadraticCurveTo(mix(hx, (ax + bx) / 2, f) + 4, mix(hy, (ay + by) / 2, f) + 6, mix(hx, bx, f), mix(hy, by, f)); }
      g.stroke();
    }
  }
  g.restore();
};

/* ---------------------------------------------------------------- the door to a different life */
/** door in its frame standing on y; open 0..1 swings it inward, light 0..1 is what is behind it */
export const door = (g: G, x: number, y: number, w: number, h: number, lum = 1, open = 0, light = 0) => {
  const x0 = x - w / 2, top = y - h;
  // opening: the light behind
  g.fillStyle = col(K.navy, 1); g.fillRect(x0, top, w, h);
  if (light > 0.003) {
    const lg = g.createLinearGradient(0, top, 0, y); lg.addColorStop(0, `rgba(141,181,255,${0.55 * light})`); lg.addColorStop(0.6, `rgba(205,222,255,${0.9 * light})`); lg.addColorStop(1, `rgba(240,246,255,${light})`);
    g.fillStyle = lg; g.fillRect(x0, top, w, h);
    lighter(g, () => {
      glowDot(g, x, y - h * 0.45, h * 0.9, 0.35 * light);
      g.save(); g.translate(x, y); g.scale(1, 0.16); glowDot(g, 0, 0, w * 2.4, 0.55 * light, '205,222,255'); g.restore();
    });
  }
  // the slab, hinged on the left
  const k = open, ww = w * Math.cos(k * 1.35), dy = h * 0.05 * Math.sin(k * 1.35);
  if (ww > 1) {
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0 + ww, top + dy); g.lineTo(x0 + ww, y - dy * 0.4); g.lineTo(x0, y); g.closePath();
    const sg = g.createLinearGradient(x0, 0, x0 + ww, 0); sg.addColorStop(0, col(K.dim, lum)); sg.addColorStop(1, col(K.deep, lum * (1 - 0.4 * k)));
    g.fillStyle = sg; g.fill();
    g.strokeStyle = col(K.line, lum, 0.35); g.lineWidth = 2;
    const pin = (fx: number, fy0: number, fy1: number) => { g.strokeRect(x0 + ww * fx, mix(top, top + dy, fx) + (h - dy * 1.4) * fy0, ww * 0.7, (h - dy * 1.4) * (fy1 - fy0)); };
    pin(0.15, 0.08, 0.44); pin(0.15, 0.52, 0.92);
    g.fillStyle = col(K.line, lum); g.beginPath(); g.arc(x0 + ww * 0.86, y - h * 0.48, 7, 0, TAU); g.fill();
  }
  // frame
  const fr = 26;
  const fg = g.createLinearGradient(x0 - fr, 0, x0 + w + fr, 0); fg.addColorStop(0, col(K.mid, lum)); fg.addColorStop(0.3, col(K.white, lum)); fg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = fg;
  g.fillRect(x0 - fr, top - fr, w + fr * 2, fr); g.fillRect(x0 - fr, top, fr, h); g.fillRect(x0 + w, top, fr, h);
  g.fillStyle = col(K.white, lum, 0.5); g.fillRect(x0 - fr, top - fr, w + fr * 2, 2);
};

/* ---------------------------------------------------------------- the glass dome: protecting the habit */
export const jar = (g: G, x: number, y: number, w: number, h: number, a = 1, lum = 1, base = true) => {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a;
  if (base) {
    const bw = w * 0.62 + 30;
    g.fillStyle = col(K.deep, lum); rrect(g, x - bw, y - 26, bw * 2, 26, 8); g.fill();
    g.fillStyle = col(K.line, lum, 0.85); g.fillRect(x - bw, y - 26, bw * 2, 2.5);
  }
  const yb = y - (base ? 26 : 0), hw = w / 2, sh = h * 0.45;
  const path = () => { g.beginPath(); g.moveTo(x - hw, yb); g.lineTo(x - hw, yb - sh); g.bezierCurveTo(x - hw, yb - h - 10, x + hw, yb - h - 10, x + hw, yb - sh); g.lineTo(x + hw, yb); };
  path(); g.fillStyle = 'rgba(205,222,255,0.11)'; g.fill();
  path(); g.strokeStyle = col(K.white, lum, 0.75); g.lineWidth = 4; g.stroke();
  lighter(g, () => {
    g.lineCap = 'round';
    g.strokeStyle = `rgba(235,242,255,${0.45 * lum})`; g.lineWidth = 9;
    g.beginPath(); g.moveTo(x - hw + 22, yb - 30); g.lineTo(x - hw + 22, yb - sh); g.bezierCurveTo(x - hw + 22, yb - h * 0.82, x - hw * 0.4, yb - h * 0.98, x - hw * 0.1, yb - h + 6); g.stroke();
    g.strokeStyle = `rgba(235,242,255,${0.18 * lum})`; g.lineWidth = 4;
    g.beginPath(); g.moveTo(x + hw - 18, yb - 40); g.lineTo(x + hw - 18, yb - sh); g.stroke();
    g.lineCap = 'butt';
  });
  // knob
  const kg = g.createRadialGradient(x - 6, yb - h - 26, 2, x, yb - h - 18, 18); kg.addColorStop(0, col(K.white, lum)); kg.addColorStop(1, col(K.mid, lum));
  g.fillStyle = kg; g.beginPath(); g.arc(x, yb - h - 18, 16, 0, TAU); g.fill();
  g.restore();
};

/* ---------------------------------------------------------------- the receipt printer */
export const printer = (g: G, x: number, y: number, lum = 1, blink = 0) => {
  const w = 300, h = 170;
  rrect(g, x - w / 2, y - h, w, h, 22);
  const bg = g.createLinearGradient(0, y - h, 0, y); bg.addColorStop(0, col(K.line, lum)); bg.addColorStop(0.25, col(K.mid, lum)); bg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = bg; g.fill();
  g.strokeStyle = col(K.white, lum, 0.5); g.lineWidth = 2; g.beginPath(); g.moveTo(x - w / 2 + 22, y - h + 2); g.lineTo(x + w / 2 - 22, y - h + 2); g.stroke();
  g.fillStyle = col(K.navy, 1); rrect(g, x - 120, y - h - 6, 240, 18, 9); g.fill();
  g.fillStyle = col(K.deep, lum); rrect(g, x - 110, y - 70, 220, 40, 10); g.fill();
  g.fillStyle = col(K.glow, 0.5 + 0.6 * blink); g.beginPath(); g.arc(x + 112, y - 128, 7, 0, TAU); g.fill();
  if (blink > 0.05) lighter(g, () => glowDot(g, x + 112, y - 128, 34, 0.6 * blink));
};
/** paper rising out of the slot at (x, slotY): len = how much is out; rows drawn by the caller in paper coords (top-left 0,0) */
export const paper = (g: G, x: number, slotY: number, w: number, len: number, lum = 1, rows?: (g: G, w: number, len: number) => void, sway = 0) => {
  if (len <= 1) return;
  g.save(); g.translate(x, slotY); g.rotate(sway);
  const top = -len;
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, top);
  const n = 12; for (let i = 0; i < n; i++) { const xx = -w / 2 + (w * (i + 0.5)) / n, xr = -w / 2 + (w * (i + 1)) / n; g.lineTo(xx, top - 9); g.lineTo(xr, top); }
  g.lineTo(w / 2, 0); g.closePath();
  const pg = g.createLinearGradient(-w / 2, 0, w / 2, 0); pg.addColorStop(0, col(K.line, lum)); pg.addColorStop(0.35, col(K.white, lum)); pg.addColorStop(1, col(K.mid, lum));
  g.fillStyle = pg; g.fill();
  if (rows) { g.save(); g.beginPath(); g.rect(-w / 2, top, w, len); g.clip(); g.translate(-w / 2, top); rows(g, w, len); g.restore(); }
  const sh = g.createLinearGradient(0, -40, 0, 0); sh.addColorStop(0, 'rgba(11,14,20,0)'); sh.addColorStop(1, 'rgba(11,14,20,0.55)');
  g.fillStyle = sh; g.fillRect(-w / 2, -40, w, 40);
  g.restore();
};

/* ---------------------------------------------------------------- the quiet desk: lamp, notebook, mug */
export const desk = (g: G, x: number, y: number, w: number, lum = 1) => {
  const top = y - 290;
  g.fillStyle = col(K.deep, lum); g.fillRect(x - w / 2 + 24, top + 26, 18, 264); g.fillRect(x + w / 2 - 42, top + 26, 18, 264);
  g.fillStyle = col(K.navy, 1); g.fillRect(x - w / 2 + 60, top + 26, w - 120, 90);
  g.strokeStyle = col(K.line, lum, 0.35); g.lineWidth = 2; g.strokeRect(x - w / 2 + 60, top + 26, w - 120, 90);
  g.fillStyle = col(K.line, lum, 0.6); g.fillRect(x - 24, top + 66, 48, 6);
  const tg = g.createLinearGradient(0, top, 0, top + 26); tg.addColorStop(0, col(K.line, lum)); tg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = tg; g.fillRect(x - w / 2, top, w, 26);
  g.fillStyle = col(K.white, lum, 0.6); g.fillRect(x - w / 2, top, w, 2);
  return top;
};
/** desk lamp standing on y; returns the bulb position */
export const lamp = (g: G, x: number, y: number, s: number, lum = 1, on = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col(K.grey, lum); rrect(g, -50, -16, 100, 16, 8); g.fill();
  g.strokeStyle = col(K.mid, lum); g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -14); g.lineTo(-40, -150); g.lineTo(38, -228); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = col(K.line, lum); g.beginPath(); g.arc(-40, -150, 9, 0, TAU); g.fill();
  g.save(); g.translate(38, -228); g.rotate(0.62);
  const hg = g.createLinearGradient(-50, 0, 50, 0); hg.addColorStop(0, col(K.mid, lum)); hg.addColorStop(0.4, col(K.white, lum)); hg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = hg; g.beginPath(); g.moveTo(-16, -18); g.lineTo(16, -18); g.lineTo(52, 42); g.lineTo(-52, 42); g.closePath(); g.fill();
  g.fillStyle = on > 0.01 ? col(K.white, 1.05) : col(K.dim, 1); g.beginPath(); g.ellipse(0, 42, 50, 9, 0, 0, TAU); g.fill();
  g.restore();
  g.restore();
  return {x: x + (38 + Math.cos(0.62 + Math.PI / 2) * 42) * s, y: y + (-228 + Math.sin(0.62 + Math.PI / 2) * 42) * s};
};
export const notebook = (g: G, x: number, y: number, w: number, lum = 1, lines = 1) => {
  const h = w * 0.16;
  g.fillStyle = col(K.deep, lum); g.beginPath(); g.moveTo(x - w / 2 - 6, y); g.lineTo(x + w / 2 + 6, y); g.lineTo(x + w / 2, y - h); g.lineTo(x - w / 2, y - h); g.closePath(); g.fill();
  for (const k of [-1, 1]) {
    g.beginPath(); g.moveTo(x, y - 6); g.quadraticCurveTo(x + k * w * 0.25, y - h - 10, x + k * w / 2, y - h + 2); g.lineTo(x + k * w / 2, y - h - 4); g.quadraticCurveTo(x + k * w * 0.25, y - h - 16, x, y - 12); g.closePath();
    g.fillStyle = col(K.card, lum); g.fill();
  }
  g.strokeStyle = col(K.b3, lum, 0.8); g.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const k = clamp(lines * 3 - i); if (k <= 0) continue; g.beginPath(); g.moveTo(x + 12, y - h - 8 + i * 3); g.lineTo(x + 12 + (w * 0.36) * k, y - h - 9 + i * 3); g.stroke(); }
};
export const mug = (g: G, x: number, y: number, s: number, lum = 1, t = 0, steam = 1) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const mg = g.createLinearGradient(-26, 0, 26, 0); mg.addColorStop(0, col(K.mid, lum)); mg.addColorStop(0.35, col(K.white, lum)); mg.addColorStop(1, col(K.grey, lum));
  g.strokeStyle = col(K.mid, lum); g.lineWidth = 7; g.beginPath(); g.arc(28, -34, 14, -Math.PI / 2, Math.PI / 2); g.stroke();
  g.fillStyle = mg; rrect(g, -26, -66, 52, 66, 8); g.fill();
  g.fillStyle = col(K.navy, 1); g.beginPath(); g.ellipse(0, -64, 22, 5, 0, 0, TAU); g.fill();
  if (steam > 0.01) {
    g.strokeStyle = `rgba(217,227,242,${0.35 * steam})`; g.lineWidth = 3; g.lineCap = 'round';
    for (let k = -1; k <= 1; k += 2) { g.beginPath(); for (let i = 0; i <= 10; i++) { const yy = -72 - i * 7, xx = k * 8 + Math.sin(i * 0.7 + t * 2.4 + k) * 6; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); }
    g.lineCap = 'butt';
  }
  g.restore();
};

/* ---------------------------------------------------------------- megaphone (announcing) */
export const megaphone = (g: G, x: number, y: number, s: number, lum = 1, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = col(K.grey, lum); rrect(g, -88, -16, 26, 54, 8); g.fill();
  const hg = g.createLinearGradient(0, -80, 0, 80); hg.addColorStop(0, col(K.white, lum)); hg.addColorStop(0.45, col(K.line, lum)); hg.addColorStop(1, col(K.grey, lum));
  g.fillStyle = hg; g.beginPath(); g.moveTo(-70, -22); g.lineTo(60, -82); g.lineTo(60, 82); g.lineTo(-70, 22); g.closePath(); g.fill();
  g.fillStyle = col(K.deep, lum); g.beginPath(); g.ellipse(60, 0, 20, 82, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.white, lum, 0.7); g.lineWidth = 3; g.beginPath(); g.ellipse(60, 0, 20, 82, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
  g.fillStyle = col(K.b3, lum); g.fillRect(-60, -16, 30, 32);
  g.restore();
};

/* ---------------------------------------------------------------- an hour cube */
export const cube = (g: G, x: number, y: number, s: number, lum = 1, blue = 0, a = 1) => {
  if (a <= 0.003) return;
  const d = s * 0.32;
  g.save(); g.globalAlpha *= a;
  g.fillStyle = col(K.white, lum * 1.02, 1, blue); g.beginPath(); g.moveTo(x - s / 2, y - s); g.lineTo(x - s / 2 + d, y - s - d * 0.7); g.lineTo(x + s / 2 + d, y - s - d * 0.7); g.lineTo(x + s / 2, y - s); g.closePath(); g.fill();
  g.fillStyle = col(K.grey, lum, 1, blue); g.beginPath(); g.moveTo(x + s / 2, y - s); g.lineTo(x + s / 2 + d, y - s - d * 0.7); g.lineTo(x + s / 2 + d, y - d * 0.7); g.lineTo(x + s / 2, y); g.closePath(); g.fill();
  const fg = g.createLinearGradient(0, y - s, 0, y); fg.addColorStop(0, col(K.line, lum, 1, blue)); fg.addColorStop(1, col(K.mid, lum, 1, blue));
  g.fillStyle = fg; g.fillRect(x - s / 2, y - s, s, s);
  g.strokeStyle = col(K.white, lum, 0.35); g.lineWidth = 1.2; g.strokeRect(x - s / 2 + 0.5, y - s + 0.5, s - 1, s - 1);
  g.restore();
};
