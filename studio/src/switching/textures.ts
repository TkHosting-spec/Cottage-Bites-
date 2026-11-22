import * as THREE from 'three';
import {P, clamp, hash} from './theme';

const SANS = 'Outfit, Helvetica, Arial, sans-serif';

export const makeCanvasTex = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return {c, ctx: c.getContext('2d') as CanvasRenderingContext2D, tex};
};

const rr = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// ---------------------------------------------------------------- the document: deep work in progress
const DOC = [
  'The Focus OS — Q3 Strategy',
  '',
  'Our best quarter came from fewer projects, not more.',
  'Three priorities. Each one owned, scheduled and protected.',
  'Deep work happens in blocks of 60–90 minutes,',
  'with notifications off and one task on the screen.',
  '',
  'Priority 1 — ship the onboarding rebuild',
  'Priority 2 — close the two partnership deals',
  'Priority 3 — hire the second engineer',
  '',
  'What we stop doing:',
  '— meetings without a decision to make',
  '— checking channels between tasks',
  '— starting before deciding',
];
/** chars: how many characters have been typed; blur: px; tabs: extra tabs open; banner: notification banner progress 0..1 */
export const drawDocument = (ctx: CanvasRenderingContext2D, W: number, H: number, o: {chars: number; blur?: number; tabs?: number; banner?: number; bannerText?: string; dim?: number; caret?: boolean}) => {
  ctx.save();
  ctx.filter = o.blur && o.blur > 0.2 ? `blur(${o.blur}px)` : 'none';
  ctx.fillStyle = '#0d0b26';
  ctx.fillRect(0, 0, W, H);
  // title bar + tabs
  ctx.fillStyle = '#16123a';
  ctx.fillRect(0, 0, W, 64);
  const nt = 1 + (o.tabs ?? 0);
  for (let i = 0; i < nt; i++) {
    const tw = Math.max(70, Math.min(260, (W - 160) / nt - 8));
    ctx.fillStyle = i === 0 ? '#241c58' : '#1c1646';
    rr(ctx, 120 + i * (tw + 8), 14, tw, 44, 10);
    ctx.fill();
    ctx.fillStyle = i === 0 ? P.lavender : '#8f88c8';
    ctx.font = `500 20px ${SANS}`;
    ctx.fillText(i === 0 ? 'Strategy.doc' : ['Inbox (47)', 'Chat', 'News', 'Feed', 'Shop', 'Video', 'Calendar', 'Docs'][(i - 1) % 8], 120 + i * (tw + 8) + 18, 43, tw - 30);
  }
  ['#C453B9', '#7068B8', '#3a3470'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(30 + i * 28, 36, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  // sidebar
  ctx.fillStyle = '#110e30';
  ctx.fillRect(0, 64, 220, H - 64);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i === 2 ? '#2a2266' : '#1a1645';
    rr(ctx, 22, 100 + i * 58, 176, 38, 8);
    ctx.fill();
  }
  // text, typed
  let left = o.chars;
  ctx.textBaseline = 'alphabetic';
  let caretX = 270;
  let caretY = 150;
  DOC.forEach((line, i) => {
    const y = 150 + i * 50;
    if (left <= 0) return;
    const shown = line.slice(0, Math.max(0, left));
    left -= line.length + 4;
    ctx.font = i === 0 ? `700 38px ${SANS}` : `400 27px ${SANS}`;
    ctx.fillStyle = i === 0 ? P.white : line.startsWith('Priority') ? '#d9cff7' : '#b7afe0';
    ctx.fillText(shown, 270, y);
    caretX = 270 + ctx.measureText(shown).width + 4;
    caretY = y;
  });
  if (o.caret !== false) {
    ctx.fillStyle = P.pink;
    ctx.fillRect(caretX, caretY - 28, 3, 34);
  }
  ctx.restore();
  if (o.dim) {
    ctx.fillStyle = `rgba(5,4,18,${o.dim})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (o.banner && o.banner > 0) {
    const b = clamp(o.banner);
    const y = -140 + 170 * b;
    ctx.fillStyle = 'rgba(80,40,72,0.97)';
    rr(ctx, W - 560, y, 520, 120, 18);
    ctx.fill();
    ctx.strokeStyle = P.pink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = P.pink;
    ctx.beginPath();
    ctx.arc(W - 510, y + 60, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.white;
    ctx.font = `600 26px ${SANS}`;
    ctx.fillText(o.bannerText ?? 'New message', W - 470, y + 52);
    ctx.fillStyle = '#d8c6e4';
    ctx.font = `400 20px ${SANS}`;
    ctx.fillText('now · tap to reply', W - 470, y + 84);
  }
};

// ---------------------------------------------------------------- phone screen
export const drawPhone = (ctx: CanvasRenderingContext2D, W: number, H: number, o: {on: number; notes: number; chat?: number; time?: string}) => {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, W, H);
  if (o.on <= 0) return;
  ctx.globalAlpha = clamp(o.on);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1b0f4a');
  g.addColorStop(0.6, '#3a1d6e');
  g.addColorStop(1, '#5a2a78');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.white;
  ctx.textAlign = 'center';
  ctx.font = `200 150px ${SANS}`;
  ctx.fillText(o.time ?? '09:41', W / 2, 260);
  ctx.font = `400 30px ${SANS}`;
  ctx.fillText('Tuesday', W / 2, 310);
  ctx.textAlign = 'left';
  const notes = [
    ['Messages', 'Are you free for a quick call?'],
    ['Team chat', '3 new mentions in #launch'],
    ['Mail', 'RE: RE: Quick question'],
    ['News', 'Breaking: markets react to…'],
    ['Social', '12 people liked your post'],
    ['Calendar', 'Sync in 5 minutes'],
    ['Video', 'New upload from a channel you follow'],
  ];
  const n = Math.min(notes.length, Math.floor(o.notes));
  for (let i = 0; i < n; i++) {
    const k = n - 1 - i;
    const y = 380 + i * 132;
    const pop = clamp((o.notes - k) * 3);
    ctx.globalAlpha = clamp(o.on) * (k === n - 1 ? pop : 1);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    rr(ctx, 30, y, W - 60, 116, 26);
    ctx.fill();
    ctx.fillStyle = [P.pink, '#7068B8', '#9b6fe0'][k % 3];
    rr(ctx, 52, y + 24, 66, 66, 16);
    ctx.fill();
    ctx.fillStyle = P.white;
    ctx.font = `600 28px ${SANS}`;
    ctx.fillText(notes[k][0], 140, y + 50);
    ctx.fillStyle = '#e4dcf6';
    ctx.font = `400 24px ${SANS}`;
    ctx.fillText(notes[k][1], 140, y + 88, W - 190);
  }
  ctx.globalAlpha = 1;
  if (o.chat && o.chat > 0) {
    // the opened message thread
    ctx.globalAlpha = clamp(o.chat);
    ctx.fillStyle = '#0e0b28';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = P.white;
    ctx.font = `600 34px ${SANS}`;
    ctx.fillText('Alex', 50, 110);
    const bubbles = [
      [0, 'Hey, got a sec?'],
      [0, 'Quick question about the deck'],
      [1, 'Sure, what is it?'],
      [0, 'Can you look at slide 4?'],
      [0, 'And the numbers on 7'],
      [1, 'Give me a minute'],
    ];
    bubbles.forEach(([me, txt], i) => {
      const y = 200 + i * 120;
      const w = 30 + (txt as string).length * 17;
      ctx.fillStyle = me ? P.violet : '#2a2456';
      rr(ctx, me ? W - 40 - w : 40, y, w, 86, 30);
      ctx.fill();
      ctx.fillStyle = P.white;
      ctx.font = `400 28px ${SANS}`;
      ctx.fillText(txt as string, (me ? W - 40 - w : 40) + 24, y + 54);
    });
    ctx.globalAlpha = 1;
  }
};

// ---------------------------------------------------------------- floating app windows (the distractions)
export const WINDOW_KINDS = ['Inbox (47)', 'Team chat', 'Newsfeed', 'Breaking news', 'Calendar', 'Video', 'Shop: flash sale', 'Notifications'] as const;
export const drawWindow = (ctx: CanvasRenderingContext2D, W: number, H: number, kind: number, t: number) => {
  ctx.fillStyle = '#120f30';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = kind % 2 ? P.plum : '#221a56';
  ctx.fillRect(0, 0, W, 70);
  ctx.fillStyle = P.white;
  ctx.font = `600 30px ${SANS}`;
  ctx.fillText(WINDOW_KINDS[kind % WINDOW_KINDS.length], 30, 46);
  // badge
  ctx.fillStyle = P.pink;
  ctx.beginPath();
  ctx.arc(W - 46, 35, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `700 22px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(3 + ((kind * 7) % 40)), W - 46, 43);
  ctx.textAlign = 'left';
  const scroll = (t * 60 * (1 + (kind % 3))) % 140;
  for (let i = 0; i < 7; i++) {
    const y = 96 + i * 140 - scroll;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    rr(ctx, 24, y, W - 48, 120, 14);
    ctx.fill();
    ctx.fillStyle = ['#7068B8', P.pink, '#9b6fe0', '#4a3d9a'][(i + kind) % 4];
    rr(ctx, 44, y + 22, 76, 76, kind === 1 ? 38 : 12);
    ctx.fill();
    ctx.fillStyle = 'rgba(224,216,248,0.75)';
    ctx.fillRect(140, y + 34, (W - 220) * (0.5 + 0.5 * hash(i + kind * 9)), 16);
    ctx.fillStyle = 'rgba(224,216,248,0.4)';
    ctx.fillRect(140, y + 66, (W - 260) * (0.4 + 0.5 * hash(i * 3 + kind)), 12);
  }
};

// ---------------------------------------------------------------- surface detail
export const noiseTexture = (size: number, seed: number, scale: number, lo: number, hi: number, streak = 0) => {
  const {c, ctx, tex} = makeCanvasTex(size, size);
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * scale;
      const v = (y / size) * scale * (streak ? 0.04 : 1);
      let n = 0;
      let a = 0.5;
      let f = 1;
      for (let o = 0; o < 4; o++) {
        n += a * (Math.sin(u * f * 6.1 + seed + Math.sin(v * f * 4.3 + seed * 2)) * 0.5 + 0.5) * (Math.sin(v * f * 5.7 - seed + Math.sin(u * f * 3.1)) * 0.5 + 0.5);
        a *= 0.5;
        f *= 2.1;
      }
      const g = Math.floor((lo + (hi - lo) * Math.min(1, n * 1.4 + (Math.random() - 0.5) * 0.06)) * 255);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = g;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  void c;
  return tex;
};
