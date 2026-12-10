/* Objects for THE FIRST VERSION IS SUPPOSED TO BE BAD. Cryothum-style, objects only, house palette. Same conventions as
 * ../looking2/draw.ts: world units on a plane the caller has set up, y = the floor the object stands on (up is negative),
 * key light from the upper left. */
import * as D from '../looking2/draw';

type G = D.G;
const {col, K, TAU, clamp, mix, rrect, glowDot, hsh} = D;
export const lighter = (g: G, fn: () => void) => { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; };
export const text = (g: G, s: string, x: number, y: number, size: number, fill: string, w = 600, spacing = 0) => {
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
export const star4 = (g: G, x: number, y: number, s: number) => {
  g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.08, y - s * 0.3, x + s * 0.3, y - s * 0.08, x + s, y); g.bezierCurveTo(x + s * 0.3, y + s * 0.08, x + s * 0.08, y + s * 0.3, x, y + s);
  g.bezierCurveTo(x - s * 0.08, y + s * 0.3, x - s * 0.3, y + s * 0.08, x - s, y); g.bezierCurveTo(x - s * 0.3, y - s * 0.08, x - s * 0.08, y - s * 0.3, x, y - s);
};

/* ---------------------------------------------------------------- the idea: a light bulb in a socket, gathering dust */
/** glow = filament (0..1.3); dust = 0..1 (the glass greys over, specks settle) */
export const bulb = (g: G, x: number, y: number, s: number, lum: number, glow: number, dust: number, t = 0) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const gl = clamp(glow, 0, 1.4) * (1 - 0.55 * dust);
  if (gl > 0.01) lighter(g, () => { glowDot(g, 0, -205, 260, 0.34 * gl); glowDot(g, 0, -205, 90, 0.5 * gl, '200,220,255'); });
  // the socket
  g.fillStyle = lacquer(g, -60, -60, 60, 0, lum); rrect(g, -56, -56, 112, 56, 12); g.fill();
  g.fillStyle = col(K.line, lum, 0.25); g.fillRect(-50, -54, 100, 2.5);
  // the screw base
  for (let i = 0; i < 5; i++) {
    const yy = -60 - i * 15;
    g.fillStyle = metal(g, -36, 36, lum * (0.85 + 0.03 * i)); rrect(g, -35 + i * 0.6, yy - 13, 70 - i * 1.2, 13, 6); g.fill();
    g.fillStyle = col(K.navy, 1, 0.35); g.fillRect(-34, yy - 1.5, 68, 1.5);
  }
  // the glass: neck into a round bulb
  const cy = -205, R = 78;
  g.beginPath(); g.moveTo(-32, -134); g.bezierCurveTo(-34, -150, -66, -160, -R + 4, cy + 26); g.arc(0, cy, R, Math.PI * 0.8, Math.PI * 0.2);
  g.bezierCurveTo(66, -160, 34, -150, 32, -134); g.closePath();
  const gg = g.createRadialGradient(-26, cy - 28, 6, 0, cy, R * 1.1);
  gg.addColorStop(0, col(K.white, lum * (0.7 - 0.25 * dust), 0.55)); gg.addColorStop(0.45, col(K.line, lum * 0.6, 0.18 + 0.2 * dust));
  gg.addColorStop(1, col(K.mid, lum * 0.8, 0.42 + 0.25 * dust));
  g.fillStyle = gg; g.fill();
  g.strokeStyle = col(K.line, lum * 0.8, 0.5); g.lineWidth = 2.5; g.stroke();
  // the filament: two posts and a coil
  g.strokeStyle = col(K.mid, lum, 0.8); g.lineWidth = 3;
  g.beginPath(); g.moveTo(-12, -134); g.lineTo(-18, cy + 8); g.moveTo(12, -134); g.lineTo(18, cy + 8); g.stroke();
  g.lineWidth = 3.5; g.strokeStyle = gl > 0.05 ? col(K.white, 0.6 + 0.4 * gl) : col(K.mid, lum);
  g.beginPath();
  for (let i = 0; i <= 24; i++) { const u = i / 24, px = -18 + 36 * u, py = cy + 8 - Math.abs(Math.sin(u * Math.PI * 6)) * 12; if (i) g.lineTo(px, py); else g.moveTo(px, py); }
  g.stroke();
  if (gl > 0.05) lighter(g, () => { g.strokeStyle = `rgba(141,181,255,${0.5 * gl})`; g.lineWidth = 12; g.stroke(); });
  // highlight
  g.fillStyle = col(K.white, 1, 0.35 * (1 - 0.6 * dust)); g.beginPath(); g.ellipse(-36, cy - 34, 10, 24, -0.5, 0, TAU); g.fill();
  // dust specks
  if (dust > 0.02) for (let i = 0; i < 46; i++) {
    if (hsh(i * 3.3) > dust) continue;
    const a = hsh(i * 1.7) * Math.PI - Math.PI, r = R * Math.sqrt(hsh(i * 2.9)) * 0.95;
    g.fillStyle = col(K.mid, lum, 0.5 * dust); g.beginPath(); g.arc(Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, 1.6 + 1.6 * hsh(i * 5.1), 0, TAU); g.fill();
  }
  void t;
  g.restore();
};
/** a cobweb spun across a corner: k 0..0.45 the spokes, 0.45..1 the spiral; (x, y) its hub */
export const cobweb = (g: G, x: number, y: number, r: number, k: number, lum: number, sway = 0) => {
  if (k <= 0.003) return;
  g.save(); g.translate(x, y); g.rotate(sway * 0.02);
  g.strokeStyle = col(K.line, lum, 0.42); g.lineWidth = 1.6; g.lineCap = 'round';
  const N = 9, ks = clamp(k / 0.45);
  for (let i = 0; i < N; i++) {
    const a = -Math.PI * 0.05 + (Math.PI * 1.1 * i) / (N - 1), u = clamp(ks * N - i * 0.6);
    if (u <= 0) continue;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * u, Math.sin(a) * r * u); g.stroke();
  }
  const kp = clamp((k - 0.45) / 0.55);
  if (kp > 0) {
    g.beginPath();
    const turns = 6, steps = Math.floor(turns * (N - 1) * kp);
    for (let j = 0; j <= steps; j++) {
      const ring = Math.floor(j / (N - 1)), i = ring % 2 ? N - 1 - (j % (N - 1)) : j % (N - 1);
      const a = -Math.PI * 0.05 + (Math.PI * 1.1 * i) / (N - 1), rr = r * (0.18 + 0.8 * (j / (turns * (N - 1))));
      if (j) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr + 3 * Math.sin(j)); else g.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    g.stroke();
  }
  g.lineCap = 'butt'; g.restore();
};

/* ---------------------------------------------------------------- "properly good, first time": an empty gallery frame */
/** (x, y) = top centre of the frame on the wall; glow lights the empty canvas */
export const frame = (g: G, x: number, y: number, w: number, h: number, lum: number, glow = 0) => {
  const L = x - w / 2, b = 34;
  // wire
  g.strokeStyle = col(K.mid, lum, 0.6); g.lineWidth = 2; g.beginPath(); g.moveTo(L + w * 0.25, y + 10); g.lineTo(x, y - 46); g.lineTo(L + w * 0.75, y + 10); g.stroke();
  g.fillStyle = col(K.line, lum); g.beginPath(); g.arc(x, y - 48, 6, 0, TAU); g.fill();
  // moulding: four bevelled sides
  const side = (pts: number[][], c1: string, c2: string, x0: number, y0: number, x1: number, y1: number) => {
    const lg = g.createLinearGradient(x0, y0, x1, y1); lg.addColorStop(0, c1); lg.addColorStop(1, c2);
    g.fillStyle = lg; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
  };
  const R = L + w, B = y + h;
  side([[L, y], [R, y], [R - b, y + b], [L + b, y + b]], col(K.white, lum * 0.92), col(K.mid, lum * 0.9), 0, y, 0, y + b);
  side([[L, y], [L + b, y + b], [L + b, B - b], [L, B]], col(K.line, lum * 0.95), col(K.grey, lum), L, 0, L + b, 0);
  side([[R, y], [R, B], [R - b, B - b], [R - b, y + b]], col(K.grey, lum), col(K.dim, lum), R, 0, R - b, 0);
  side([[L, B], [L + b, B - b], [R - b, B - b], [R, B]], col(K.dim, lum), col(K.grey, lum), 0, B, 0, B - b);
  g.strokeStyle = col(K.white, lum, 0.25); g.lineWidth = 2; g.strokeRect(L + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
  // the empty canvas behind glass
  const cg = g.createLinearGradient(L + b, y + b, R - b, B - b);
  cg.addColorStop(0, col(K.deep, lum * 1.2 + 0.3 * glow, 1, 0.3)); cg.addColorStop(1, col(K.navy, 1));
  g.fillStyle = cg; g.fillRect(L + b, y + b, w - 2 * b, h - 2 * b);
  if (glow > 0.01) lighter(g, () => glowDot(g, x, y + h / 2, w * 0.45, 0.22 * glow));
  g.fillStyle = col(K.white, 1, 0.06); g.beginPath(); g.moveTo(L + b, y + b); g.lineTo(L + b + w * 0.32, y + b); g.lineTo(L + b, y + b + h * 0.5); g.closePath(); g.fill();
  // an empty plaque under it
  g.fillStyle = metal(g, x - 60, x + 60, lum * 0.8); rrect(g, x - 56, B + 26, 112, 30, 4); g.fill();
};
/** a velvet-rope stanchion; (x, y) on the floor */
export const stanchion = (g: G, x: number, y: number, lum: number) => {
  g.fillStyle = col(K.dim, lum * 1.2); g.beginPath(); g.ellipse(x, y - 6, 40, 9, 0, 0, TAU); g.fill();
  g.fillStyle = metal(g, x - 8, x + 8, lum); g.fillRect(x - 6, y - 220, 12, 214);
  g.beginPath(); g.arc(x, y - 226, 14, 0, TAU); g.fillStyle = metal(g, x - 14, x + 14, lum); g.fill();
};
export const rope = (g: G, x0: number, x1: number, y: number, sag: number, lum: number) => {
  g.strokeStyle = col(K.b3, lum * 0.75, 1, 0.4); g.lineWidth = 11; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo((x0 + x1) / 2, y + sag, x1, y); g.stroke();
  g.strokeStyle = col(K.glow, lum * 0.8, 0.4); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y - 3); g.quadraticCurveTo((x0 + x1) / 2, y + sag - 3, x1, y - 3); g.stroke(); g.lineCap = 'butt';
};

/* ---------------------------------------------------------------- researching the tools: a pegboard of tools never taken down */
const tool = (g: G, i: number, x: number, y: number, s: number, fill: string) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = fill;
  if (i === 0) { rrect(g, -6, -60, 12, 110, 5); g.fill(); rrect(g, -30, -78, 60, 26, 6); g.fill(); } // hammer
  else if (i === 1) { rrect(g, -6, -40, 12, 100, 5); g.fill(); g.beginPath(); g.arc(0, -52, 22, 0, TAU); g.fill(); g.fillStyle = col(K.navy, 1); g.fillRect(-7, -76, 14, 22); } // wrench
  else if (i === 2) { rrect(g, -11, -70, 22, 56, 9); g.fill(); g.fillRect(-3.5, -16, 7, 76); } // screwdriver
  else if (i === 3) { g.beginPath(); g.moveTo(-14, -70); g.lineTo(14, -70); g.lineTo(18, 30); g.lineTo(-18, 30); g.closePath(); g.fill(); rrect(g, -14, -98, 28, 32, 6); g.fill(); } // saw
  else if (i === 4) { rrect(g, -5, -80, 10, 90, 5); g.fill(); g.beginPath(); g.moveTo(-13, 6); g.lineTo(13, 6); g.lineTo(8, 52); g.lineTo(-8, 52); g.closePath(); g.fill(); } // brush
  else { rrect(g, -12, -80, 24, 160, 3); g.fill(); g.fillStyle = col(K.navy, 1, 0.5); for (let k = 0; k < 9; k++) g.fillRect(-12, -70 + k * 17, k % 2 ? 7 : 12, 2); } // ruler
  g.restore();
};
/** (x, y) = floor; lit[i] = how much each tool is being looked at (0..1) */
export const pegboard = (g: G, x: number, y: number, w: number, h: number, lum: number, lit: number[]) => {
  const L = x - w / 2, T = y - h - 160;
  g.fillStyle = metal(g, x - 6, x + 6, lum * 0.7); g.fillRect(L + 30, T + h, 10, 160); g.fillRect(L + w - 40, T + h, 10, 160);
  g.fillStyle = lacquer(g, L, T, L + w, T + h, lum); rrect(g, L, T, w, h, 12); g.fill();
  for (let r = 0; r < 9; r++) for (let k = 0; k < 13; k++) { g.fillStyle = col(K.navy, 1, 0.6); g.beginPath(); g.arc(L + 26 + (k * (w - 52)) / 12, T + 24 + (r * (h - 48)) / 8, 3.2, 0, TAU); g.fill(); }
  lit.forEach((k, i) => {
    const tx = L + w * (0.14 + 0.144 * i), ty = T + h * 0.52;
    if (k > 0.01) lighter(g, () => glowDot(g, tx, ty - 10, 90, 0.28 * k));
    tool(g, i, tx, ty, 1, col(k > 0.01 ? K.line : K.mid, lum * (0.75 + 0.35 * k), 1, 0.5 * k));
  });
  g.fillStyle = col(K.white, lum, 0.08); g.fillRect(L + 8, T + 6, w - 16, 3);
};

/* ---------------------------------------------------------------- another tutorial: a screen whose progress bar keeps looping */
export const screen = (g: G, x: number, y: number, w: number, h: number, lum: number, prog: number, loop: number) => {
  const T = y - h - 70;
  g.fillStyle = lacquer(g, x - 30, y - 70, x + 30, y, lum); g.fillRect(x - 12, y - 72, 24, 66);
  g.fillStyle = col(K.dim, lum * 1.2); rrect(g, x - 90, y - 12, 180, 12, 6); g.fill();
  g.fillStyle = lacquer(g, x - w / 2, T, x + w / 2, T + h, lum); rrect(g, x - w / 2, T, w, h, 16); g.fill();
  const sx = x - w / 2 + 14, sy = T + 14, sw = w - 28, sh = h - 28;
  const sg = g.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, col(K.deep, 1.25, 1, 0.4)); sg.addColorStop(1, col(K.navy, 1));
  g.fillStyle = sg; rrect(g, sx, sy, sw, sh, 8); g.fill();
  lighter(g, () => glowDot(g, x, sy + sh * 0.45, sw * 0.4, 0.18 * lum));
  // play triangle
  g.fillStyle = col(K.card, lum * 0.92); g.beginPath(); g.moveTo(x - 26, sy + sh * 0.45 - 32); g.lineTo(x + 34, sy + sh * 0.45); g.lineTo(x - 26, sy + sh * 0.45 + 32); g.closePath(); g.fill();
  // progress
  const by = sy + sh - 26;
  g.fillStyle = col(K.grey, lum); rrect(g, sx + 22, by, sw - 44, 7, 3.5); g.fill();
  g.fillStyle = col(K.b3, 1); rrect(g, sx + 22, by, (sw - 44) * clamp(prog), 7, 3.5); g.fill();
  g.beginPath(); g.arc(sx + 22 + (sw - 44) * clamp(prog), by + 3.5, 8, 0, TAU); g.fillStyle = col(K.white, 1); g.fill();
  // the loop arrow
  if (loop > 0.01) {
    g.save(); g.globalAlpha *= loop; g.translate(sx + sw - 40, sy + 36); g.rotate(-loop * 2.4);
    g.strokeStyle = col(K.glow, 1); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 16, 0.3, Math.PI * 1.75); g.stroke();
    g.fillStyle = col(K.glow, 1); g.beginPath(); g.moveTo(15, -6); g.lineTo(26, 6); g.lineTo(6, 8); g.closePath(); g.fill();
    g.restore();
  }
};

/* ---------------------------------------------------------------- redo the logo: an easel, a star drawn and wiped */
/** draw = how much of the star is drawn (0..1); wipe = how much has been erased from the left (0..1); ex = eraser position 0..1 or <0 hidden */
export const easel = (g: G, x: number, y: number, s: number, lum: number, draw: number, wipe: number, ex: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const wood = (x0: number, x1: number) => lacquer(g, x0, -600, x1, 0, lum * 1.1, 0.15);
  // back leg, front legs
  g.strokeStyle = col(K.dim, lum); g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -600); g.lineTo(40, 0); g.stroke();
  g.strokeStyle = wood(-200, 200); g.lineWidth = 20;
  g.beginPath(); g.moveTo(-30, -640); g.lineTo(-150, 0); g.moveTo(30, -640); g.lineTo(150, 0); g.stroke(); g.lineCap = 'butt';
  // the ledge
  g.fillStyle = lacquer(g, -190, -250, 190, -220, lum * 1.15); rrect(g, -190, -250, 380, 24, 6); g.fill();
  // the canvas
  const cx0 = -160, cy0 = -580, cw = 320, ch = 330;
  g.fillStyle = col(K.dim, lum); g.fillRect(cx0 + 6, cy0 + 6, cw, ch);
  const cg = g.createLinearGradient(cx0, cy0, cx0 + cw, cy0 + ch); cg.addColorStop(0, col(K.line, lum * 0.82)); cg.addColorStop(1, col(K.mid, lum * 0.78));
  g.fillStyle = cg; g.fillRect(cx0, cy0, cw, ch);
  g.fillStyle = col(K.dim, lum * 1.3); rrect(g, -30, cy0 - 22, 60, 30, 5); g.fill();
  // the star, drawn as a line (dash trick), wiped from the left
  if (draw > 0.003) {
    g.save(); g.beginPath(); g.rect(cx0 + cw * clamp(wipe), cy0, cw, ch); g.clip();
    const L = 1150; g.setLineDash([L * clamp(draw), L]);
    star4(g, 0, cy0 + ch / 2, 120); g.strokeStyle = col(K.deep, 1); g.lineWidth = 9; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]);
    g.restore();
    // smudge where it was wiped
    if (wipe > 0.01) { g.fillStyle = col(K.grey, lum, 0.18); g.fillRect(cx0 + 10, cy0 + ch / 2 - 110, cw * clamp(wipe) - 10, 220); }
  }
  // the eraser
  if (ex >= 0) {
    const exx = cx0 + cw * ex, exy = cy0 + ch / 2 + Math.sin(ex * 30) * 50;
    g.save(); g.translate(exx, exy); g.rotate(-0.4);
    g.fillStyle = col(K.card, lum * 0.95); rrect(g, -26, -50, 52, 70, 8); g.fill();
    g.fillStyle = col(K.b3, lum, 1, 0.3); rrect(g, -26, -50, 52, 34, 8); g.fill();
    g.restore();
  }
  g.restore();
};

/* ---------------------------------------------------------------- a desk with a drawer the idea goes into */
/** open = 0 shut .. 1 pulled out; contents() is drawn inside the open drawer; leak = light escaping the crack */
export const desk = (g: G, x: number, y: number, w: number, lum: number, open: number, leak: number, contents?: () => void) => {
  const top = y - 330, L = x - w / 2;
  // legs / side panels
  g.fillStyle = lacquer(g, L, top, L + 60, y, lum * 0.9); g.fillRect(L + 18, top + 30, 46, 300);
  g.fillStyle = lacquer(g, L + w - 60, top, L + w, y, lum * 0.85); g.fillRect(L + w - 64, top + 30, 46, 300);
  // the drawer: when it opens, its box shows above the front and the front comes forward (a touch lower, larger)
  const dx = x + w * 0.12, dw = w * 0.5, dh = 96, o = clamp(open);
  if (o > 0.003) {
    const ih = 120 * o;
    g.fillStyle = col(K.navy, 1); g.fillRect(dx - dw / 2 + 10, top + 34 - ih, dw - 20, ih + 8);
    g.save(); g.beginPath(); g.rect(dx - dw / 2 + 10, top + 34 - ih - 400, dw - 20, ih + 400 + 8); g.clip();
    contents?.();
    g.restore();
    g.fillStyle = lacquer(g, dx - dw / 2, top + 30 - ih, dx + dw / 2, top + 40, lum * 1.1); g.fillRect(dx - dw / 2 + 4, top + 30 - ih, 10, ih); g.fillRect(dx + dw / 2 - 14, top + 30 - ih, 10, ih);
  }
  // the desktop
  g.fillStyle = lacquer(g, L, top, L + w, top + 34, lum * 1.15); rrect(g, L, top, w, 34, 8); g.fill();
  g.fillStyle = col(K.white, lum, 0.12); g.fillRect(L + 8, top + 3, w - 16, 3);
  // the drawer front
  const fy = top + 40 + 10 * o, fs = 1 + 0.06 * o;
  g.fillStyle = lacquer(g, dx - dw / 2, fy, dx + dw / 2, fy + dh, lum * 1.05); rrect(g, dx - (dw / 2) * fs, fy, dw * fs, dh * fs, 8); g.fill();
  g.fillStyle = metal(g, dx - 50, dx + 50, lum); rrect(g, dx - 50, fy + dh * fs / 2 - 7, 100, 14, 7); g.fill();
  if (leak > 0.01) lighter(g, () => { g.fillStyle = `rgba(141,181,255,${0.7 * leak})`; g.fillRect(dx - dw / 2 + 12, fy - 4, dw - 24, 3); glowDot(g, dx, fy - 2, dw * 0.4, 0.25 * leak); });
};

/* ---------------------------------------------------------------- a paper plane */
/** side-on, nose toward +x; fold 0 = a flat sheet .. 1 = a plane; crumple 0..1; ang = pitch */
export const plane = (g: G, x: number, y: number, s: number, ang: number, lum: number, fold = 1, crumple = 0, seed = 0, glow = 0) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  const f = clamp(fold), cr = clamp(crumple);
  const P = (sheet: number[], pl: number[], k: number) => {
    const j = cr * 16;
    return [mix(sheet[0], pl[0], f) + (hsh(seed + k * 3.1) - 0.5) * j * 2, mix(sheet[1], pl[1], f) + (hsh(seed + k * 7.7) - 0.5) * j * 2];
  };
  const N = P([70, -80], [120, 0], 1), W1 = P([-70, -80], [-104, -50], 2), C = P([0, 0], [-104, -6], 3), W2 = P([-70, 80], [-92, 30], 4), Kb = P([70, 80], [-74, 24], 5);
  const tri = (a: number[], b: number[], c: number[], fill: string | CanvasGradient) => { g.fillStyle = fill; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath(); g.fill(); };
  if (glow > 0.01) lighter(g, () => glowDot(g, 0, 0, 170, 0.25 * glow));
  tri(N, W1, C, col(K.line, lum * 0.78));
  tri(N, C, Kb, col(K.mid, lum * 0.72));
  const ng = g.createLinearGradient(-90, -20, 110, 20); ng.addColorStop(0, col(K.card, lum * 0.9)); ng.addColorStop(1, col(K.line, lum * 0.8));
  tri(N, W2, C, ng);
  g.strokeStyle = col(K.grey, lum, 0.6); g.lineWidth = 2; g.beginPath(); g.moveTo(N[0], N[1]); g.lineTo(C[0], C[1]); g.stroke();
  if (cr > 0.05) { // creases of a crumpled sheet
    g.strokeStyle = col(K.grey, lum, 0.55 * cr); g.lineWidth = 1.6;
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(mix(N[0], W2[0], hsh(seed + k)), mix(N[1], W2[1], hsh(seed + k))); g.lineTo(mix(C[0], W2[0], hsh(seed + k * 2.3)), mix(C[1], W2[1], hsh(seed + k * 2.3))); g.stroke(); }
  }
  g.restore();
};

/* ---------------------------------------------------------------- the first product: a lopsided pot on a potter's wheel */
/** lop = how lopsided (0 = true); spin = wheel angle; wob = sway */
export const wheel = (g: G, x: number, y: number, s: number, lum: number, spin: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = lacquer(g, -170, -150, 170, 0, lum); rrect(g, -160, -150, 320, 150, 18); g.fill();
  g.fillStyle = col(K.white, lum, 0.1); g.fillRect(-150, -146, 300, 3);
  g.fillStyle = metal(g, -20, 20, lum * 0.8); g.fillRect(-18, -190, 36, 42);
  // wheel head
  g.fillStyle = col(K.dim, lum * 1.3); g.beginPath(); g.ellipse(0, -196, 150, 30, 0, 0, TAU); g.fill();
  g.fillStyle = metal(g, -150, 150, lum * 0.9); g.beginPath(); g.ellipse(0, -204, 150, 30, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.navy, 1, 0.35); g.lineWidth = 2;
  for (let k = 0; k < 4; k++) { const a = spin + k * Math.PI / 2; g.beginPath(); g.ellipse(0, -204, 150 * 0.85, 30 * 0.85, 0, a, a + 0.5); g.stroke(); }
  g.restore();
};
export const WHEEL_TOP = -204;
export const pot = (g: G, x: number, y: number, s: number, lum: number, lop: number, wob = 0, seed = 0, glow = 0) => {
  g.save(); g.translate(x, y); g.rotate(wob * 0.06); g.scale(s, s);
  const H = 250, bump = (u: number, k: number) => lop * 26 * Math.sin(u * 9 + seed + k) * Math.sin(u * Math.PI);
  const rad = (u: number) => 52 + 58 * Math.sin(Math.min(1, u / 0.55) * Math.PI * 0.5) * (1 - 0.5 * Math.max(0, (u - 0.55) / 0.45)) - 26 * Math.max(0, (u - 0.72) / 0.28) + 18 * Math.max(0, (u - 0.92) / 0.08);
  const lean = lop * 34;
  const ptsL: number[][] = [], ptsR: number[][] = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, yy = -u * H * (1 - 0.12 * lop * (u > 0.95 ? 1 : 0)), cx = lean * u * u;
    ptsL.push([cx - rad(u) * (1 + 0.25 * lop) - bump(u, 0), yy + (u === 1 ? -lop * 26 : 0)]);
    ptsR.push([cx + rad(u) * (1 - 0.18 * lop) + bump(u, 2), yy + (u === 1 ? lop * 18 : 0)]);
  }
  if (glow > 0.01) lighter(g, () => glowDot(g, 0, -H * 0.5, 220, 0.2 * glow));
  const pg = g.createLinearGradient(-130, 0, 130, 0);
  pg.addColorStop(0, col(K.line, lum * 0.8, 1, 0.25)); pg.addColorStop(0.3, col(K.mid, lum * 0.95, 1, 0.3)); pg.addColorStop(0.75, col(K.grey, lum, 1, 0.3)); pg.addColorStop(1, col(K.dim, lum, 1, 0.3));
  g.fillStyle = pg; g.beginPath();
  ptsL.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  for (let i = ptsR.length - 1; i >= 0; i--) g.lineTo(ptsR[i][0], ptsR[i][1]);
  g.closePath(); g.fill();
  // throwing rings
  g.strokeStyle = col(K.navy, 1, 0.16); g.lineWidth = 1.5;
  for (let i = 3; i < 23; i += 3) { g.beginPath(); g.moveTo(ptsL[i][0] + 4, ptsL[i][1]); g.quadraticCurveTo((ptsL[i][0] + ptsR[i][0]) / 2, ptsL[i][1] + 6, ptsR[i][0] - 4, ptsR[i][1]); g.stroke(); }
  // the mouth
  const a = ptsL[24], b = ptsR[24];
  g.fillStyle = col(K.navy, 1); g.beginPath(); g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2 - 4, 12, Math.atan2(b[1] - a[1], b[0] - a[0]), 0, TAU); g.fill();
  g.strokeStyle = col(K.line, lum * 0.9, 0.7); g.lineWidth = 3; g.stroke();
  if (lop > 0.3) { // a crack
    g.strokeStyle = col(K.navy, 1, 0.6 * lop); g.lineWidth = 2.2; g.beginPath(); g.moveTo(ptsR[20][0] - 8, ptsR[20][1]); g.lineTo(ptsR[17][0] - 24, ptsR[17][1] + 6); g.lineTo(ptsR[15][0] - 16, ptsR[15][1] - 4); g.lineTo(ptsR[12][0] - 30, ptsR[12][1]); g.stroke();
  }
  g.restore();
};

/* ---------------------------------------------------------------- the first offer: a hand tally counter */
export const tally = (g: G, x: number, y: number, s: number, lum: number, n: number, press: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  const cy = -150;
  // finger ring
  g.strokeStyle = metal(g, 50, 150, lum * 0.85); g.lineWidth = 14; g.beginPath(); g.arc(110, cy + 30, 38, -1.2, 2.2); g.stroke();
  // plunger
  const py = cy - 108 + 16 * clamp(press);
  g.fillStyle = metal(g, 50, 110, lum); rrect(g, 58, py, 46, 40, 8); g.fill();
  g.fillStyle = metal(g, 66, 96, lum * 0.8); g.fillRect(70, py + 38, 22, cy - 70 - py);
  // body
  const bg = g.createRadialGradient(-40, cy - 50, 10, 0, cy, 115);
  bg.addColorStop(0, col(K.white, lum * 0.95)); bg.addColorStop(0.5, col(K.mid, lum * 0.9)); bg.addColorStop(1, col(K.dim, lum));
  g.fillStyle = bg; g.beginPath(); g.arc(0, cy, 108, 0, TAU); g.fill();
  g.strokeStyle = col(K.line, lum, 0.5); g.lineWidth = 3; g.stroke();
  // the window and digits (the last one rolls)
  g.fillStyle = col(K.navy, 1); rrect(g, -78, cy - 34, 156, 68, 10); g.fill();
  const whole = Math.floor(n), fr = n - whole;
  for (let d = 0; d < 4; d++) {
    const dx = -57 + d * 38;
    g.fillStyle = col(K.card, 0.95); rrect(g, dx - 16, cy - 26, 32, 52, 5); g.fill();
    g.save(); g.beginPath(); g.rect(dx - 16, cy - 26, 32, 52); g.clip();
    const digit = (v: number) => Math.floor(v / 10 ** (3 - d)) % 10;
    const roll = d === 3 ? fr : 0;
    text(g, String(digit(whole)), dx, cy + 1 - roll * 52, 38, col(K.deep, 1), 500);
    text(g, String(digit(whole + 1)), dx, cy + 53 - roll * 52, 38, col(K.deep, 1), 500);
    g.restore();
  }
  g.fillStyle = col(K.white, 1, 0.25); g.beginPath(); g.ellipse(-50, cy - 66, 26, 12, -0.5, 0, TAU); g.fill();
  g.restore();
};
/** a mouse pointer; (x, y) = its tip */
export const cursor = (g: G, x: number, y: number, s: number, lum: number, press = 0) => {
  g.save(); g.translate(x, y); g.scale(s * (1 - 0.12 * press), s * (1 - 0.12 * press));
  lighter(g, () => glowDot(g, 14, 30, 70, 0.25 + 0.3 * press));
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 78); g.lineTo(19, 60); g.lineTo(33, 90); g.lineTo(46, 84); g.lineTo(32, 55); g.lineTo(57, 55); g.closePath();
  g.fillStyle = col(K.white, lum); g.fill(); g.strokeStyle = col(K.deep, 1); g.lineWidth = 5; g.lineJoin = 'round'; g.stroke();
  g.restore();
};

/* ---------------------------------------------------------------- the first video: a small player, one heart */
export const player = (g: G, x: number, y: number, w: number, h: number, lum: number, likes: number) => {
  const T = y - h;
  g.fillStyle = lacquer(g, x - w / 2, T, x + w / 2, y, lum); rrect(g, x - w / 2, T, w, h, 22); g.fill();
  const sx = x - w / 2 + 16, sy = T + 16, sw = w - 32, sh = h - 100;
  const sg = g.createLinearGradient(0, sy, 0, sy + sh); sg.addColorStop(0, col(K.deep, 1.2, 1, 0.4)); sg.addColorStop(1, col(K.navy, 1));
  g.fillStyle = sg; rrect(g, sx, sy, sw, sh, 12); g.fill();
  g.fillStyle = col(K.card, lum * 0.85); g.beginPath(); g.moveTo(x - 22, sy + sh / 2 - 28); g.lineTo(x + 30, sy + sh / 2); g.lineTo(x - 22, sy + sh / 2 + 28); g.closePath(); g.fill();
  // the like row
  const ly = y - 44;
  D.heart(g, x - 40, ly, 17, likes >= 0.5 ? col(K.b3, 1) : col(K.grey, lum));
  text(g, String(Math.round(likes)), x + 16, ly + 2, 40, col(K.card, lum * 0.95), 500);
};

/* ---------------------------------------------------------------- a balance scale */
export const scalePans = (x: number, y: number, s: number, tilt: number) => {
  const by = y - 520 * s, a = 230 * s;
  return [[x - Math.cos(tilt) * a, by - Math.sin(tilt) * a], [x + Math.cos(tilt) * a, by + Math.sin(tilt) * a]].map(([px, py]) => [px, py + 250 * s]);
};
export const scale = (g: G, x: number, y: number, s: number, tilt: number, lum: number) => {
  const by = y - 520 * s, a = 230 * s;
  // base and pillar
  g.fillStyle = lacquer(g, x - 120 * s, y - 50 * s, x + 120 * s, y, lum); g.beginPath(); g.moveTo(x - 130 * s, y); g.lineTo(x - 90 * s, y - 48 * s); g.lineTo(x + 90 * s, y - 48 * s); g.lineTo(x + 130 * s, y); g.closePath(); g.fill();
  g.fillStyle = metal(g, x - 14 * s, x + 14 * s, lum); g.fillRect(x - 12 * s, by, 24 * s, y - 48 * s - by);
  // beam
  g.save(); g.translate(x, by); g.rotate(tilt);
  g.fillStyle = metal(g, -a, a, lum); rrect(g, -a - 10 * s, -9 * s, 2 * a + 20 * s, 18 * s, 9 * s); g.fill();
  g.restore();
  g.beginPath(); g.arc(x, by, 22 * s, 0, TAU); g.fillStyle = metal(g, x - 22 * s, x + 22 * s, lum); g.fill();
  // chains and pans
  const ends = [[x - Math.cos(tilt) * a, by - Math.sin(tilt) * a], [x + Math.cos(tilt) * a, by + Math.sin(tilt) * a]];
  ends.forEach(([ex, ey]) => {
    const py = ey + 250 * s;
    g.strokeStyle = col(K.mid, lum, 0.85); g.lineWidth = 2.5 * s;
    g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 110 * s, py); g.moveTo(ex, ey); g.lineTo(ex + 110 * s, py); g.stroke();
    g.fillStyle = metal(g, ex - 120 * s, ex + 120 * s, lum * 0.95); g.beginPath(); g.ellipse(ex, py, 120 * s, 18 * s, 0, 0, Math.PI); g.fill();
    g.fillStyle = col(K.grey, lum); g.beginPath(); g.ellipse(ex, py, 120 * s, 12 * s, 0, 0, TAU); g.fill();
  });
};

/* ---------------------------------------------------------------- the plan: a blueprint roll; a compass that won't settle */
export const roll = (g: G, x: number, y: number, len: number, r: number, lum: number) => {
  const bg = g.createLinearGradient(0, y - 2 * r, 0, y); bg.addColorStop(0, col(K.b3, lum * 0.95, 1, 0.3)); bg.addColorStop(0.5, col(K.b3, lum * 0.7)); bg.addColorStop(1, col(K.deep, lum * 1.3, 1, 0.5));
  g.fillStyle = bg; rrect(g, x - len / 2, y - 2 * r, len, 2 * r, r); g.fill();
  g.strokeStyle = col(K.glow, lum, 0.35); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - len / 2 + r, y - r * 1.4); g.lineTo(x + len / 2 - r, y - r * 1.4); g.stroke();
  g.fillStyle = col(K.deep, 1); g.beginPath(); g.ellipse(x + len / 2 - r * 0.4, y - r, r * 0.4, r * 0.95, 0, 0, TAU); g.fill();
};
export const compass = (g: G, x: number, y: number, r: number, lum: number, needle: number) => {
  const cy = y - r * 0.5;
  g.fillStyle = col(K.dim, lum * 1.2); g.beginPath(); g.ellipse(x, cy + 10, r, r * 0.42, 0, 0, TAU); g.fill();
  g.fillStyle = metal(g, x - r, x + r, lum); g.beginPath(); g.ellipse(x, cy, r, r * 0.42, 0, 0, TAU); g.fill();
  g.fillStyle = col(K.card, lum * 0.82); g.beginPath(); g.ellipse(x, cy - 2, r * 0.84, r * 0.35, 0, 0, TAU); g.fill();
  g.strokeStyle = col(K.grey, lum, 0.6); g.lineWidth = 1.5;
  for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.74, cy - 2 + Math.sin(a) * r * 0.31); g.lineTo(x + Math.cos(a) * r * 0.82, cy - 2 + Math.sin(a) * r * 0.345); g.stroke(); }
  const nx = Math.cos(needle), ny = Math.sin(needle) * 0.42, px = -ny / 0.42 * 0.42, py = nx * 0.42;
  g.fillStyle = col(K.b3, 1); g.beginPath(); g.moveTo(x + nx * r * 0.7, cy - 2 + ny * r * 0.7); g.lineTo(x + px * 10, cy - 2 + py * 10); g.lineTo(x - px * 10, cy - 2 - py * 10); g.closePath(); g.fill();
  g.fillStyle = col(K.grey, lum); g.beginPath(); g.moveTo(x - nx * r * 0.7, cy - 2 - ny * r * 0.7); g.lineTo(x + px * 10, cy - 2 + py * 10); g.lineTo(x - px * 10, cy - 2 - py * 10); g.closePath(); g.fill();
  g.fillStyle = col(K.white, lum); g.beginPath(); g.arc(x, cy - 2, 5, 0, TAU); g.fill();
};

/* ---------------------------------------------------------------- "doesn't exist": a plinth, a chisel, a block that arrives */
export const plinth = (g: G, x: number, y: number, w: number, h: number, lum: number) => {
  g.fillStyle = lacquer(g, x - w / 2 - 20, y - 40, x + w / 2 + 20, y, lum); rrect(g, x - w / 2 - 22, y - 36, w + 44, 36, 6); g.fill();
  g.fillStyle = lacquer(g, x - w / 2, y - h, x + w / 2, y, lum * 1.02); g.fillRect(x - w / 2, y - h + 30, w, h - 66);
  g.fillStyle = lacquer(g, x - w / 2 - 20, y - h, x + w / 2 + 20, y - h + 30, lum * 1.15); rrect(g, x - w / 2 - 20, y - h, w + 40, 32, 6); g.fill();
  g.fillStyle = col(K.white, lum, 0.14); g.fillRect(x - w / 2 - 16, y - h + 3, w + 32, 3);
};
export const chisel = (g: G, x: number, y: number, ang: number, s: number, lum: number) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = metal(g, -8, 8, lum); g.beginPath(); g.moveTo(-6, 0); g.lineTo(6, 0); g.lineTo(9, -110); g.lineTo(-9, -110); g.closePath(); g.fill();
  g.fillStyle = col(K.white, lum, 0.8); g.fillRect(-6, -2, 12, 4);
  g.fillStyle = lacquer(g, -16, -230, 16, -110, lum * 1.2, 0.3); rrect(g, -15, -230, 30, 124, 10); g.fill();
  g.restore();
};
export const mallet = (g: G, x: number, y: number, ang: number, s: number, lum: number) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s);
  g.fillStyle = lacquer(g, -6, 0, 6, 180, lum * 1.1); rrect(g, -7, 0, 14, 190, 6); g.fill();
  g.fillStyle = lacquer(g, -60, -40, 60, 30, lum * 1.15, 0.2); rrect(g, -62, -46, 124, 64, 14); g.fill();
  g.fillStyle = col(K.white, lum, 0.12); g.fillRect(-56, -42, 112, 3);
  g.restore();
};
/** a block of clay on the plinth; carve 0..1 rounds it toward a form */
export const clay = (g: G, x: number, y: number, w: number, h: number, lum: number, carve: number) => {
  const k = clamp(carve), r = mix(10, w * 0.32, k);
  const cg = g.createLinearGradient(x - w / 2, y - h, x + w / 2, y);
  cg.addColorStop(0, col(K.line, lum * 0.8, 1, 0.3)); cg.addColorStop(0.5, col(K.mid, lum * 0.92, 1, 0.3)); cg.addColorStop(1, col(K.grey, lum, 1, 0.3));
  g.fillStyle = cg;
  g.beginPath(); g.moveTo(x - w / 2 + r * 0.4, y); g.lineTo(x - w / 2 + r * 0.1, y - h * 0.6);
  g.quadraticCurveTo(x - w / 2 + r, y - h, x, y - h - 8 * k); g.quadraticCurveTo(x + w / 2 - r, y - h, x + w / 2 - r * 0.1, y - h * 0.6);
  g.lineTo(x + w / 2 - r * 0.4, y); g.closePath(); g.fill();
  if (k > 0.02) { g.strokeStyle = col(K.navy, 1, 0.25 * k); g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - w * 0.3 + i * w * 0.18, y - h * 0.8); g.lineTo(x - w * 0.34 + i * w * 0.18, y - h * 0.3); g.stroke(); } }
};
