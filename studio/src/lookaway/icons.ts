/* Outline icon set for YOU STOPPED LOOKING (motion after the client's viral reference): thin glowing strokes in the house
 * card colour on the night sky, Electric Blue for the one thing that matters in a shot. All drawn in world units. */
export type G = CanvasRenderingContext2D;
export const K = {card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', blue: '#397DFF', glow: '#8DB5FF', bg: '#090B10'};
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const ease = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const outBack = (u: number) => { u = clamp(u); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
export const hsh = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

const rgba = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
/** stroke with the house glow; a = opacity, blue = accent colour */
export const ink = (g: G, a: number, w = 5, blue = false, glow = 1) => {
  g.strokeStyle = rgba(blue ? K.glow : K.card, a); g.fillStyle = rgba(blue ? K.blue : K.card, a);
  g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round';
  g.shadowColor = rgba(blue ? K.blue : K.glow, 0.55 * a * glow); g.shadowBlur = 22 * glow;
};
export const noGlow = (g: G) => { g.shadowBlur = 0; g.shadowColor = 'transparent'; };
export const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
export const fillDark = (g: G, a = 1) => { const sb = g.shadowBlur; g.shadowBlur = 0; g.fillStyle = rgba(K.bg, 0.92 * a); g.fill(); g.shadowBlur = sb; };
/** a solid lit body (the shape in the current path): light from above, the house glow around it */
export const body = (g: G, a: number, y0: number, y1: number, blue = false) => {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  if (blue) { gr.addColorStop(0, rgba('#8DB5FF', a)); gr.addColorStop(1, rgba('#397DFF', a)); }
  else { gr.addColorStop(0, rgba('#F4F7FC', a)); gr.addColorStop(0.6, rgba('#D5DCE8', a)); gr.addColorStop(1, rgba('#9AA6BA', a)); }
  g.fillStyle = gr; g.shadowColor = rgba(blue ? K.blue : K.glow, 0.5 * a); g.shadowBlur = 36; g.fill(); g.shadowBlur = 0;
};
/** a dark detail line on a lit body */
export const det = (g: G, a: number, w = 5) => { g.strokeStyle = rgba('#171D29', 0.85 * a); g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.shadowBlur = 0; };
export const detFill = (g: G, a: number) => { g.fillStyle = rgba('#171D29', 0.9 * a); g.shadowBlur = 0; g.fill(); };
/** a spotlight from above onto a floor line, with a pool of light on the floor */
export const spot = (g: G, x: number, fy: number, w: number, a: number) => {
  if (a <= 0.003) return;
  g.save(); g.shadowBlur = 0;
  const top = fy - 1500, gr = g.createLinearGradient(0, top, 0, fy);
  gr.addColorStop(0, `rgba(200,215,240,${0.0 * a})`); gr.addColorStop(0.35, `rgba(200,215,240,${0.05 * a})`); gr.addColorStop(1, `rgba(200,215,240,${0.13 * a})`);
  g.fillStyle = gr; g.beginPath(); g.moveTo(x - w * 0.16, top); g.lineTo(x + w * 0.16, top); g.lineTo(x + w / 2, fy); g.lineTo(x - w / 2, fy); g.closePath(); g.fill();
  const pg = g.createRadialGradient(x, fy, 0, x, fy, w * 0.75); pg.addColorStop(0, `rgba(170,195,240,${0.26 * a})`); pg.addColorStop(1, 'rgba(170,195,240,0)');
  g.fillStyle = pg; g.save(); g.translate(x, fy); g.scale(1, 0.16); g.translate(-x, -fy); g.beginPath(); g.arc(x, fy, w * 0.75, 0, Math.PI * 2); g.fill(); g.restore();
  const lg = g.createLinearGradient(x - 900, 0, x + 900, 0); lg.addColorStop(0, 'rgba(201,209,222,0)'); lg.addColorStop(0.5, `rgba(201,209,222,${0.5 * a})`); lg.addColorStop(1, 'rgba(201,209,222,0)');
  g.strokeStyle = lg; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 900, fy); g.lineTo(x + 900, fy); g.stroke();
  g.restore();
};

export const txt = (g: G, s: string, x: number, y: number, size: number, a: number, o: {w?: number; blue?: boolean; align?: CanvasTextAlign; track?: number; glow?: number} = {}) => {
  if (a <= 0.003) return;
  g.font = `${o.w ?? 600} ${size}px InterTightR`; g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle';
  (g as any).letterSpacing = `${o.track ?? 0}px`;
  g.fillStyle = rgba(o.blue ? K.glow : K.card, a);
  g.shadowColor = rgba(o.blue ? K.blue : K.glow, 0.6 * a * (o.glow ?? 1)); g.shadowBlur = 26 * (o.glow ?? 1);
  g.fillText(s, x, y); (g as any).letterSpacing = '0px';
};
/** small wide-tracked caps label */
export const label = (g: G, s: string, x: number, y: number, a: number, size = 26, blue = false) => txt(g, s.toUpperCase(), x, y, size, a * 0.8, {w: 500, track: size * 0.22, blue, glow: 0.4});
export const money = (v: number, dec = 0) => '$' + v.toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});

/* ------------------------------------------------------------------ objects: solid lit bodies, dark details */
export const phone = (g: G, x: number, y: number, w: number, h: number, a: number, blue = false) => {
  rr(g, x - w / 2, y - h / 2, w, h, w * 0.16); body(g, a, y - h / 2, y + h / 2, blue);
  const m = w * 0.06; rr(g, x - w / 2 + m, y - h / 2 + m * 1.6, w - 2 * m, h - m * 3.6, w * 0.1); g.fillStyle = rgba('#0B0E14', a); g.fill();
  rr(g, x - w * 0.12, y - h / 2 + m * 0.45, w * 0.24, m * 0.7, m * 0.35); detFill(g, a);
};
/** a bank: pediment, three columns, base (light, for a dark screen) */
export const bank = (g: G, x: number, y: number, s: number, a: number, blue = false) => {
  ink(g, a, 4.5, blue);
  g.beginPath(); g.moveTo(x - 40 * s, y - 18 * s); g.lineTo(x, y - 42 * s); g.lineTo(x + 40 * s, y - 18 * s); g.closePath(); g.fill();
  for (const k of [-1, 0, 1]) g.fillRect(x + k * 24 * s - 5 * s, y - 12 * s, 10 * s, 36 * s);
  g.fillRect(x - 46 * s, y + 28 * s, 92 * s, 9 * s);
};
export const badge = (g: G, x: number, y: number, r: number, n: string, a: number) => {
  if (a <= 0.003) return;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); body(g, a, y - r, y + r, true);
  txt(g, n, x, y + 1, r * 1.15, a, {w: 700, glow: 0.3});
};
export const coin = (g: G, x: number, y: number, r: number, a: number, blue = false) => {
  const e = r * 0.32, th = 16;
  g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r, y + th); g.ellipse(x, y + th, r, e, 0, Math.PI, 0, true); g.lineTo(x + r, y); g.closePath(); body(g, a * 0.9, y - e, y + th + e, blue);
  g.beginPath(); g.ellipse(x, y, r, e, 0, 0, Math.PI * 2); body(g, a, y - e, y + e, blue);
  det(g, a * 0.6, 3); g.beginPath(); g.ellipse(x, y, r * 0.72, e * 0.72, 0, 0, Math.PI * 2); g.stroke();
};
export const eye = (g: G, x: number, y: number, s: number, open: number, a: number, look = 0, star = 0) => {
  const w = 120 * s, h = 62 * s * clamp(open, 0.04, 1);
  const path = () => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - h * 1.6, x + w, y); g.quadraticCurveTo(x, y + 62 * s * 0.8 + h * 0.3, x - w, y); };
  path(); body(g, a, y - h, y + 62 * s, false);
  if (open > 0.2) {
    const pa = a * clamp((open - 0.2) / 0.4), px = x + look * 46 * s;
    g.save(); path(); g.clip();
    g.beginPath(); g.arc(px, y + 4 * s, 36 * s, 0, Math.PI * 2); g.fillStyle = rgba('#171D29', pa); g.fill();
    if (star > 0.01) star4(g, px, y + 4 * s, 30 * s * star, pa * star);
    else { g.beginPath(); g.arc(px - 10 * s, y - 6 * s, 8 * s, 0, Math.PI * 2); g.fillStyle = rgba('#E9EEF6', pa * 0.8); g.fill(); }
    g.restore();
  } else { det(g, a, 5); g.beginPath(); g.moveTo(x - w * 0.8, y + 4 * s); g.quadraticCurveTo(x, y + 30 * s, x + w * 0.8, y + 4 * s); g.stroke(); }
};
export const star4 = (g: G, x: number, y: number, r: number, a: number) => {
  if (a <= 0.003) return;
  g.save(); g.shadowColor = `rgba(57,125,255,${0.9 * a})`; g.shadowBlur = r * 1.6; g.fillStyle = `rgba(141,181,255,${a})`;
  g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill();
  g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, r * 0.16, 0, Math.PI * 2); g.fill(); g.restore();
};
export const lock = (g: G, x: number, y: number, s: number, closed: number, a: number, blue = false) => {
  const lift = (1 - closed) * 24 * s;
  ink(g, a, 16 * s, blue); g.shadowBlur = 18;
  g.beginPath(); g.moveTo(x - 30 * s, y - 16 * s - (closed < 1 ? lift : 0)); g.lineTo(x - 30 * s, y - 46 * s - lift); g.arc(x, y - 46 * s - lift, 30 * s, Math.PI, 0); g.lineTo(x + 30 * s, y - 16 * s); g.stroke();
  rr(g, x - 50 * s, y - 22 * s, 100 * s, 78 * s, 14 * s); body(g, a, y - 22 * s, y + 56 * s, blue);
  g.beginPath(); g.arc(x, y + 10 * s, 9 * s, 0, Math.PI * 2); detFill(g, a); g.fillRect(x - 4 * s, y + 12 * s, 8 * s, 22 * s);
};
export const cup = (g: G, x: number, y: number, s: number, a: number, t: number, steam = 1) => {
  ink(g, a, 16 * s); g.shadowBlur = 16; g.beginPath(); g.ellipse(x + 80 * s, y - 6 * s, 28 * s, 36 * s, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
  g.beginPath(); g.moveTo(x - 74 * s, y - 72 * s); g.lineTo(x - 58 * s, y + 70 * s); g.quadraticCurveTo(x, y + 86 * s, x + 58 * s, y + 70 * s); g.lineTo(x + 74 * s, y - 72 * s); g.closePath(); body(g, a, y - 72 * s, y + 86 * s);
  g.beginPath(); g.moveTo(x - 70 * s, y - 40 * s); g.lineTo(x + 70 * s, y - 40 * s); g.lineTo(x + 66 * s, y - 4 * s); g.lineTo(x - 66 * s, y - 4 * s); g.closePath(); detFill(g, a * 0.6);
  if (steam > 0.01) {
    ink(g, a * 0.55 * steam, 5);
    for (const k of [-1, 0, 1]) { g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, yy = y - 96 * s - u * 120 * s, xx = x + k * 32 * s + Math.sin(u * 6 + t * 3 + k) * 10 * s; if (i) g.lineTo(xx, yy); else g.moveTo(xx, yy); } g.stroke(); }
  }
};
export const bankCard = (g: G, x: number, y: number, w: number, a: number, blue = false) => {
  const h = w * 0.63; rr(g, x - w / 2, y - h / 2, w, h, 22); body(g, a, y - h / 2, y + h / 2, blue);
  rr(g, x - w / 2 + 34, y - h * 0.16, 62, 46, 8); g.fillStyle = rgba('#9AA6BA', a); g.fill(); det(g, a * 0.6, 3); g.stroke();
  det(g, a * 0.7, 6); g.beginPath(); g.moveTo(x - w / 2 + 34, y + h * 0.26); g.lineTo(x + w * 0.12, y + h * 0.26); g.stroke();
};
export const tick = (g: G, x: number, y: number, s: number, prog: number, a: number, ring = true) => {
  if (a <= 0.003 || prog <= 0) return;
  if (ring) { g.beginPath(); g.arc(x, y, 40 * s, 0, Math.PI * 2); body(g, a * clamp(prog * 2), y - 40 * s, y + 40 * s, true); }
  const u = clamp((prog - 0.3) / 0.7); if (u <= 0) return;
  g.strokeStyle = rgba(ring ? '#F4F7FC' : K.glow, a); g.lineWidth = 8 * s; g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = rgba(K.blue, 0.5 * a); g.shadowBlur = ring ? 0 : 18;
  const P = [[-16, 1], [-4, 13], [18, -12]].map(([px, py]) => [x + px * s, y + py * s]);
  g.beginPath(); g.moveTo(P[0][0], P[0][1]);
  const L1 = 1, L2 = 1.9, d = u * (L1 + L2);
  if (d <= L1) g.lineTo(mix(P[0][0], P[1][0], d / L1), mix(P[0][1], P[1][1], d / L1));
  else { g.lineTo(P[1][0], P[1][1]); const v = (d - L1) / L2; g.lineTo(mix(P[1][0], P[2][0], v), mix(P[1][1], P[2][1], v)); }
  g.stroke(); g.shadowBlur = 0;
};
export const cross = (g: G, x: number, y: number, s: number, prog: number, a: number, w = 6) => {
  if (a <= 0.003 || prog <= 0) return;
  ink(g, a, w); const u1 = clamp(prog * 2), u2 = clamp(prog * 2 - 1);
  g.beginPath(); g.moveTo(x - 30 * s, y - 30 * s); g.lineTo(x - 30 * s + 60 * s * u1, y - 30 * s + 60 * s * u1); g.stroke();
  if (u2 > 0) { g.beginPath(); g.moveTo(x + 30 * s, y - 30 * s); g.lineTo(x + 30 * s - 60 * s * u2, y - 30 * s + 60 * s * u2); g.stroke(); }
};
export const receipt = (g: G, x: number, top: number, w: number, h: number, a: number) => {
  g.beginPath(); g.moveTo(x - w / 2, top); g.lineTo(x + w / 2, top); g.lineTo(x + w / 2, top + h);
  const n = 8; for (let i = 0; i <= n; i++) g.lineTo(x + w / 2 - (w * i) / n, top + h + (i % 2 ? 14 : 0)); g.closePath(); body(g, a, top, top + h);
  det(g, a * 0.7, 5); for (let i = 0; i < Math.floor((h - 50) / 40); i++) { g.beginPath(); g.moveTo(x - w / 2 + 26, top + 36 + i * 40); g.lineTo(x + w / 2 - 26 - (i % 2) * 50, top + 36 + i * 40); g.stroke(); }
};
export const basket = (g: G, x: number, y: number, s: number, a: number) => {
  g.beginPath(); g.moveTo(x - 72 * s, y - 44 * s); g.lineTo(x + 104 * s, y - 44 * s); g.lineTo(x + 80 * s, y + 40 * s); g.lineTo(x - 50 * s, y + 40 * s); g.closePath(); body(g, a, y - 44 * s, y + 40 * s);
  det(g, a * 0.6, 4); for (const k of [-20, 20, 60]) { g.beginPath(); g.moveTo(x + k * s, y - 38 * s); g.lineTo(x + (k - 6) * s, y + 34 * s); g.stroke(); }
  ink(g, a, 9 * s); g.shadowBlur = 14; g.beginPath(); g.moveTo(x - 112 * s, y - 72 * s); g.lineTo(x - 82 * s, y - 72 * s); g.lineTo(x - 50 * s, y + 40 * s); g.stroke();
  for (const k of [-30, 60]) { g.beginPath(); g.arc(x + k * s, y + 64 * s, 14 * s, 0, Math.PI * 2); body(g, a, y + 50 * s, y + 78 * s); }
};
export const wallet = (g: G, x: number, y: number, s: number, a: number, blue = false) => {
  rr(g, x - 130 * s, y - 86 * s, 260 * s, 172 * s, 22 * s); body(g, a, y - 86 * s, y + 86 * s, blue);
  rr(g, x + 46 * s, y - 32 * s, 100 * s, 64 * s, 14 * s); g.fillStyle = rgba('#C3CCDA', a); g.fill(); det(g, a * 0.6, 4); g.stroke();
  g.beginPath(); g.arc(x + 80 * s, y, 9 * s, 0, Math.PI * 2); detFill(g, a);
  det(g, a * 0.35, 4); g.beginPath(); g.moveTo(x - 110 * s, y - 56 * s); g.lineTo(x + 30 * s, y - 56 * s); g.stroke();
};
export const ring = (g: G, x: number, y: number, r: number, frac: number, a: number) => {
  ink(g, a * 0.25, 10); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
  ink(g, a, 10, true); g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(frac)); g.stroke();
};
/** a subscription tile: a lit rounded square with a dark glyph */
export const subTile = (g: G, x: number, y: number, s: number, kind: number, a: number, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  rr(g, -80 * s, -80 * s, 160 * s, 160 * s, 30 * s); body(g, a, -80 * s, 80 * s);
  det(g, a, 7); g.fillStyle = rgba('#171D29', 0.85 * a);
  if (kind === 0) { g.beginPath(); g.moveTo(-18 * s, -28 * s); g.lineTo(30 * s, 0); g.lineTo(-18 * s, 28 * s); g.closePath(); g.fill(); }
  if (kind === 1) { g.beginPath(); g.arc(-14 * s, 24 * s, 15 * s, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(0, 24 * s); g.lineTo(0, -32 * s); g.lineTo(28 * s, -20 * s); g.stroke(); }
  if (kind === 2) { g.beginPath(); g.arc(-12 * s, 8 * s, 22 * s, Math.PI * 0.8, Math.PI * 1.9); g.arc(16 * s, 12 * s, 18 * s, Math.PI * 1.4, Math.PI * 0.5); g.lineTo(-30 * s, 30 * s); g.closePath(); g.fill(); }
  if (kind === 3) { g.fillRect(-30 * s, -12 * s, 60 * s, 44 * s); g.beginPath(); g.moveTo(-36 * s, -14 * s); g.lineTo(0, -34 * s); g.lineTo(36 * s, -14 * s); g.closePath(); g.fill(); }
  g.restore();
};
/** a day tile: lit square with a dark letter; the chosen day turns Electric Blue */
export const dayTile = (g: G, x: number, y: number, s: number, l: string, a: number, lit: number) => {
  if (a <= 0.003) return;
  rr(g, x - 54 * s, y - 64 * s, 108 * s, 128 * s, 18 * s); body(g, a, y - 64 * s, y + 64 * s, lit > 0.5);
  g.font = `600 ${44 * s}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowBlur = 0;
  g.fillStyle = lit > 0.5 ? rgba('#F4F7FC', a) : rgba('#171D29', 0.85 * a); g.fillText(l, x, y);
};
/** sparkle rays (a milestone flash: rays only, nothing grows) */
export const rays = (g: G, x: number, y: number, r: number, u: number, a: number) => {
  if (u <= 0 || u >= 1) return;
  ink(g, a * (1 - u), 4, true);
  for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2 + 0.3, r0 = r * (1 + u * 0.5), r1 = r0 + 40 * (1 - u * 0.5); g.beginPath(); g.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); g.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); g.stroke(); }
};
