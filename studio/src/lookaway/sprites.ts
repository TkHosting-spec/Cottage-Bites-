/* Solid lit objects for YOU STOPPED LOOKING, in the Cryothum way: bright, simple, solid shapes lit from above, drawn once as
 * sprites so a scene can hold thousands of them. House palette only. Origin of every sprite: bottom centre (floor contact). */
export type G = CanvasRenderingContext2D;
export const K = {card: '#E9EEF6', line: '#C9D1DE', mid: '#8C97AB', grey: '#4A5670', dim: '#2A3448', deep: '#171D29', navy: '#0B0E14', bg: '#090B10', blue: '#397DFF', glow: '#8DB5FF'};
export const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
const lit = (g: G, y0: number, y1: number, hi = K.card, lo = K.mid) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, hi); gr.addColorStop(0.55, K.line); gr.addColorStop(1, lo); return gr; };

export type Kind = 'phone' | 'wallet' | 'cup' | 'tile0' | 'tile1' | 'tile2' | 'tile3' | 'card' | 'num' | 'cal' | 'calS' | 'coin' | 'eyeC'
  | 'laptop' | 'env' | 'bubble' | 'shop' | 'note' | 'clock' | 'bed' | 'chair' | 'clip' | 'gift' | 'block' | 'moon';
/** world size (w, h) of each kind */
export const SIZE: Record<Kind, [number, number]> = {phone: [120, 236], wallet: [230, 150], cup: [150, 176], tile0: [150, 150], tile1: [150, 150], tile2: [150, 150], tile3: [150, 150], card: [300, 190], num: [300, 180], cal: [110, 124], calS: [110, 124], coin: [130, 40], eyeC: [200, 60],
  laptop: [280, 190], env: [210, 140], bubble: [220, 160], shop: [240, 230], note: [160, 200], clock: [170, 190], bed: [320, 150], chair: [150, 230], clip: [170, 230], gift: [190, 180], block: [200, 120], moon: [120, 120]};

/* each painter draws in a w x h box, top-left origin */
export const paint: Record<Kind, (g: G, w: number, h: number, o?: any) => void> = {
  phone: (g, w, h, o = {}) => {
    rr(g, 0, 0, w, h, w * 0.18); g.fillStyle = lit(g, 0, h); g.fill();
    rr(g, w * 0.07, h * 0.05, w * 0.86, h * 0.9, w * 0.12); g.fillStyle = o.screen ?? K.navy; g.fill();
    g.fillStyle = K.dim; rr(g, w * 0.36, h * 0.075, w * 0.28, h * 0.025, 3); g.fill();
    if (o.badge !== false) { g.fillStyle = K.blue; g.beginPath(); g.arc(w * 0.68, h * 0.28, w * 0.09, 0, Math.PI * 2); g.fill(); }
    if (o.play) { g.fillStyle = K.dim; rr(g, w * 0.07, h * 0.3, w * 0.86, h * 0.36, 4); g.fill(); g.fillStyle = K.card; g.beginPath(); g.moveTo(w * 0.42, h * 0.4); g.lineTo(w * 0.62, h * 0.48); g.lineTo(w * 0.42, h * 0.56); g.closePath(); g.fill(); }
    if (o.apps !== false && !o.play) { g.fillStyle = 'rgba(74,86,112,0.9)'; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { if (r === 0 && c === 1) continue; rr(g, w * (0.17 + c * 0.24), h * (0.2 + r * 0.13), w * 0.18, w * 0.18, 5); g.fill(); } g.fillStyle = K.line; rr(g, w * 0.41, h * 0.2, w * 0.18, w * 0.18, 5); g.fill(); }
  },
  wallet: (g, w, h) => {
    rr(g, 0, 0, w, h, h * 0.16); g.fillStyle = lit(g, 0, h); g.fill();
    rr(g, w * 0.6, h * 0.3, w * 0.42, h * 0.4, h * 0.1); g.fillStyle = lit(g, h * 0.3, h * 0.7, K.line, K.grey); g.fill();
    g.fillStyle = K.navy; g.beginPath(); g.arc(w * 0.74, h * 0.5, h * 0.07, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(42,52,72,0.35)'; g.fillRect(0, h * 0.18, w * 0.6, h * 0.04);
  },
  cup: (g, w, h) => {
    g.beginPath(); g.moveTo(w * 0.06, h * 0.12); g.lineTo(w * 0.16, h * 0.96); g.quadraticCurveTo(w * 0.42, h, w * 0.68, h * 0.96); g.lineTo(w * 0.78, h * 0.12); g.closePath(); g.fillStyle = lit(g, 0, h); g.fill();
    g.strokeStyle = K.line; g.lineWidth = w * 0.07; g.beginPath(); g.ellipse(w * 0.82, h * 0.48, w * 0.12, h * 0.17, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
    rr(g, 0, h * 0.04, w * 0.84, h * 0.12, h * 0.05); g.fillStyle = K.card; g.fill();
    g.fillStyle = 'rgba(42,52,72,0.5)'; g.fillRect(w * 0.14, h * 0.4, w * 0.56, h * 0.14);
  },
  tile0: (g, w, h) => { tileBase(g, w, h); g.fillStyle = K.navy; g.beginPath(); g.moveTo(w * 0.4, h * 0.32); g.lineTo(w * 0.68, h * 0.5); g.lineTo(w * 0.4, h * 0.68); g.closePath(); g.fill(); },
  tile1: (g, w, h) => { tileBase(g, w, h); g.fillStyle = K.navy; g.beginPath(); g.arc(w * 0.42, h * 0.64, w * 0.1, 0, Math.PI * 2); g.fill(); g.fillRect(w * 0.49, h * 0.3, w * 0.05, h * 0.36); g.fillRect(w * 0.49, h * 0.3, w * 0.2, h * 0.07); },
  tile2: (g, w, h) => { tileBase(g, w, h); g.fillStyle = K.navy; g.beginPath(); g.arc(w * 0.42, h * 0.55, w * 0.15, Math.PI, 0); g.arc(w * 0.6, h * 0.58, w * 0.11, Math.PI * 1.3, Math.PI * 0.5); g.lineTo(w * 0.3, h * 0.69); g.arc(w * 0.3, h * 0.6, w * 0.09, Math.PI / 2, Math.PI * 1.5); g.fill(); },
  tile3: (g, w, h) => { tileBase(g, w, h); g.fillStyle = K.navy; g.fillRect(w * 0.3, h * 0.42, w * 0.4, h * 0.3); g.beginPath(); g.moveTo(w * 0.26, h * 0.42); g.lineTo(w * 0.5, h * 0.28); g.lineTo(w * 0.74, h * 0.42); g.closePath(); g.fill(); },
  card: (g, w, h) => {
    rr(g, 0, 0, w, h, h * 0.12); g.fillStyle = lit(g, 0, h); g.fill();
    rr(g, w * 0.1, h * 0.32, w * 0.17, h * 0.24, 6); g.fillStyle = K.mid; g.fill();
    g.fillStyle = 'rgba(42,52,72,0.6)'; g.fillRect(w * 0.1, h * 0.72, w * 0.5, h * 0.06);
  },
  num: (g, w, h, o = {}) => {
    rr(g, 0, 0, w, h, h * 0.16); g.fillStyle = lit(g, 0, h); g.fill();
    g.fillStyle = K.navy; g.font = `600 ${h * 0.48}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text ?? '$•••', w / 2, h * 0.53);
  },
  cal: (g, w, h, o = {}) => {
    rr(g, 0, 0, w, h, w * 0.16); g.fillStyle = lit(g, 0, h); g.fill();
    g.fillStyle = K.grey; g.fillRect(0, h * 0.14, w, h * 0.05);
    g.fillStyle = K.navy; g.font = `600 ${h * 0.4}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text ?? '', w / 2, h * 0.6);
  },
  calS: (g, w, h, o = {}) => {
    rr(g, 0, 0, w, h, w * 0.16); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, K.glow); gr.addColorStop(1, K.blue); g.fillStyle = gr; g.fill();
    g.fillStyle = K.card; g.font = `600 ${h * 0.4}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text ?? 'S', w / 2, h * 0.6);
  },
  eyeC: (g, w, h) => { g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w / 2, h * 0.05, w, h * 0.5); g.quadraticCurveTo(w / 2, h * 0.95, 0, h * 0.5); g.fillStyle = lit(g, 0, h); g.fill(); g.strokeStyle = K.navy; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.12, h * 0.5); g.quadraticCurveTo(w / 2, h * 0.72, w * 0.88, h * 0.5); g.stroke(); },
  laptop: (g, w, h, o = {}) => {
    rr(g, w * 0.08, 0, w * 0.84, h * 0.82, 10); g.fillStyle = lit(g, 0, h * 0.82); g.fill();
    rr(g, w * 0.12, h * 0.05, w * 0.76, h * 0.7, 6); g.fillStyle = o.screen ?? K.navy; g.fill();
    if (o.bars !== false) { g.fillStyle = 'rgba(74,86,112,0.9)'; for (let i = 0; i < 4; i++) g.fillRect(w * 0.2, h * (0.17 + i * 0.12), w * (i % 2 ? 0.34 : 0.52), h * 0.05); }
    g.beginPath(); g.moveTo(0, h * 0.86); g.lineTo(w, h * 0.86); g.lineTo(w * 0.95, h); g.lineTo(w * 0.05, h); g.closePath(); g.fillStyle = lit(g, h * 0.84, h, K.line, K.grey); g.fill();
  },
  env: (g, w, h) => {
    rr(g, 0, 0, w, h, 10); g.fillStyle = lit(g, 0, h); g.fill();
    g.strokeStyle = K.mid; g.lineWidth = 4; g.beginPath(); g.moveTo(6, 8); g.lineTo(w / 2, h * 0.58); g.lineTo(w - 6, 8); g.stroke();
  },
  bubble: (g, w, h) => {
    rr(g, 0, 0, w, h * 0.8, h * 0.22); g.fillStyle = lit(g, 0, h); g.fill();
    g.beginPath(); g.moveTo(w * 0.2, h * 0.78); g.lineTo(w * 0.16, h); g.lineTo(w * 0.38, h * 0.78); g.closePath(); g.fill();
    g.fillStyle = K.mid; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * (0.32 + i * 0.18), h * 0.4, w * 0.045, 0, Math.PI * 2); g.fill(); }
  },
  shop: (g, w, h, o = {}) => {
    g.fillStyle = lit(g, h * 0.25, h); g.fillRect(w * 0.06, h * 0.28, w * 0.88, h * 0.72);
    g.fillStyle = K.card; g.beginPath(); g.moveTo(0, h * 0.3); g.lineTo(w * 0.08, h * 0.12); g.lineTo(w * 0.92, h * 0.12); g.lineTo(w, h * 0.3); g.closePath(); g.fill();
    g.fillStyle = K.mid; for (let i = 0; i < 6; i++) if (i % 2) g.fillRect(w * (0.08 + i * 0.14), h * 0.12, w * 0.14, h * 0.18);
    g.fillStyle = K.navy; g.fillRect(w * 0.14, h * 0.42, w * 0.38, h * 0.34); g.fillRect(w * 0.6, h * 0.42, w * 0.26, h * 0.58);
    rr(g, w * 0.18, h * 0.5, w * 0.3, h * 0.12, 4); g.fillStyle = o.lit ? K.blue : K.grey; g.fill();
  },
  note: (g, w, h) => {
    rr(g, 0, 0, w, h, 10); g.fillStyle = lit(g, 0, h); g.fill();
    g.fillStyle = K.mid; g.fillRect(w * 0.1, 0, w * 0.06, h);
    g.fillStyle = 'rgba(74,86,112,0.55)'; for (let i = 0; i < 6; i++) g.fillRect(w * 0.26, h * (0.18 + i * 0.12), w * (i % 3 === 2 ? 0.4 : 0.6), h * 0.03);
  },
  clock: (g, w, h, o = {}) => {
    g.fillStyle = K.line; g.beginPath(); g.arc(w * 0.22, h * 0.16, w * 0.16, 0, Math.PI * 2); g.arc(w * 0.78, h * 0.16, w * 0.16, 0, Math.PI * 2); g.fill();
    g.fillStyle = lit(g, h * 0.1, h); g.beginPath(); g.arc(w / 2, h * 0.52, w * 0.46, 0, Math.PI * 2); g.fill();
    g.fillStyle = K.navy; g.beginPath(); g.arc(w / 2, h * 0.52, w * 0.37, 0, Math.PI * 2); g.fill();
    const hr = o.h ?? 6, mn = o.m ?? 0, a1 = ((hr % 12) + mn / 60) / 12 * Math.PI * 2 - Math.PI / 2, a2 = mn / 60 * Math.PI * 2 - Math.PI / 2;
    g.strokeStyle = K.card; g.lineCap = 'round'; g.lineWidth = w * 0.05; g.beginPath(); g.moveTo(w / 2, h * 0.52); g.lineTo(w / 2 + Math.cos(a1) * w * 0.18, h * 0.52 + Math.sin(a1) * w * 0.18); g.stroke();
    g.lineWidth = w * 0.035; g.beginPath(); g.moveTo(w / 2, h * 0.52); g.lineTo(w / 2 + Math.cos(a2) * w * 0.28, h * 0.52 + Math.sin(a2) * w * 0.28); g.stroke();
    g.fillStyle = K.mid; g.fillRect(w * 0.2, h * 0.94, w * 0.1, h * 0.06); g.fillRect(w * 0.7, h * 0.94, w * 0.1, h * 0.06);
  },
  bed: (g, w, h) => {
    g.fillStyle = lit(g, 0, h, K.line, K.grey); rr(g, 0, 0, w * 0.1, h, 6); g.fill();
    rr(g, 0, h * 0.45, w, h * 0.35, 10); g.fillStyle = lit(g, h * 0.45, h * 0.8); g.fill();
    rr(g, w * 0.13, h * 0.3, w * 0.24, h * 0.2, 12); g.fillStyle = K.card; g.fill();
    rr(g, w * 0.4, h * 0.38, w * 0.58, h * 0.14, 10); g.fillStyle = K.line; g.fill();
    g.fillStyle = K.grey; g.fillRect(w * 0.04, h * 0.8, w * 0.04, h * 0.2); g.fillRect(w * 0.92, h * 0.8, w * 0.04, h * 0.2);
  },
  chair: (g, w, h) => {
    rr(g, w * 0.12, 0, w * 0.76, h * 0.5, 14); g.fillStyle = lit(g, 0, h * 0.5); g.fill();
    rr(g, 0, h * 0.48, w, h * 0.16, 10); g.fillStyle = lit(g, h * 0.48, h * 0.64, K.card, K.line); g.fill();
    g.fillStyle = K.grey; g.fillRect(w * 0.1, h * 0.64, w * 0.08, h * 0.36); g.fillRect(w * 0.82, h * 0.64, w * 0.08, h * 0.36);
  },
  clip: (g, w, h) => {
    rr(g, 0, h * 0.04, w, h * 0.96, 12); g.fillStyle = lit(g, 0, h); g.fill();
    rr(g, w * 0.3, 0, w * 0.4, h * 0.1, 6); g.fillStyle = K.grey; g.fill();
    for (let i = 0; i < 5; i++) { g.strokeStyle = K.mid; g.lineWidth = 3; g.strokeRect(w * 0.14, h * (0.2 + i * 0.15), w * 0.1, w * 0.1); g.fillStyle = 'rgba(74,86,112,0.6)'; g.fillRect(w * 0.32, h * (0.215 + i * 0.15), w * 0.5, h * 0.03); }
  },
  gift: (g, w, h) => {
    rr(g, w * 0.04, h * 0.3, w * 0.92, h * 0.7, 10); g.fillStyle = lit(g, h * 0.3, h); g.fill();
    rr(g, 0, h * 0.2, w, h * 0.16, 8); g.fillStyle = K.card; g.fill();
    g.fillStyle = K.blue; g.fillRect(w * 0.44, h * 0.2, w * 0.12, h * 0.8);
    g.strokeStyle = K.blue; g.lineWidth = w * 0.06; g.beginPath(); g.ellipse(w * 0.36, h * 0.12, w * 0.13, h * 0.08, 0.3, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(w * 0.64, h * 0.12, w * 0.13, h * 0.08, -0.3, 0, Math.PI * 2); g.stroke();
  },
  block: (g, w, h, o = {}) => {
    rr(g, 0, 0, w, h, 14); g.fillStyle = o.blue ? (() => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, K.glow); gr.addColorStop(1, K.blue); return gr; })() : lit(g, 0, h); g.fill();
    if (o.text) { g.fillStyle = o.blue ? K.card : K.navy; g.font = `600 ${h * 0.34}px InterTightR`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text, w / 2, h * 0.53); }
  },
  moon: (g, w, h) => {
    g.fillStyle = K.card; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(w * 0.68, h * 0.38, w * 0.38, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
  },
  coin: (g, w, h) => {
    g.fillStyle = lit(g, 0, h, K.line, K.grey); g.beginPath(); g.ellipse(w / 2, h * 0.62, w / 2, h * 0.38, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = K.card; g.beginPath(); g.ellipse(w / 2, h * 0.4, w / 2, h * 0.38, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = K.mid; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, h * 0.4, w * 0.36, h * 0.25, 0, 0, Math.PI * 2); g.stroke();
  },
};
function tileBase(g: G, w: number, h: number) { rr(g, 0, 0, w, h, w * 0.2); g.fillStyle = lit(g, 0, h); g.fill(); }

/* sprite cache: each kind painted once at 3x its world size */
const cache = new Map<string, HTMLCanvasElement>();
export const sprite = (k: Kind, o?: any) => {
  const key = k + (o ? JSON.stringify(o) : '');
  let c = cache.get(key);
  if (!c) {
    const [w, h] = SIZE[k], R = 3;
    c = document.createElement('canvas'); c.width = Math.ceil(w * R); c.height = Math.ceil(h * R);
    const g = c.getContext('2d')!; g.scale(R, R); paint[k](g, w, h, o);
    cache.set(key, c);
  }
  return c;
};
