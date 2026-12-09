/**
 * Motion-reel kit (client, 9 Dec 2026): the clean reel style the client approved, with their corrections:
 * - nothing at the edges of the frame: no HUD, labels, timecode, corner brackets, progress timeline or intro text;
 * - the background is the profile banner's sky (dense fine starfield over a navy haze with dark corners and a blue glow),
 *   edge to edge, in the banner's own colours (layers from tools/banner_stars.py in public/sky/);
 * - the outro is the old posts' end card (crown + Tk♛ + MILLIONAIRE HABITS OS), nothing else.
 * Crown: the current video crown public/quiet2/crown.png only.
 */
import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Easing, Img, continueRender, delayRender, staticFile} from 'remotion';

export const C = {bg: '#090B10', navy: '#0B0E14', deep: '#171D29', b3: '#397DFF', glow: '#8DB5FF', card: '#E9EEF6', line: '#C9D1DE', grey: '#4A5670', dim: '#2A3448', star: '#D9E3F2'};
export const SANS = '"InterTightR", "Inter", Helvetica, Arial, sans-serif';
export const SERIF = '"InstrumentR", Georgia, serif';
export const MONO = '"JetMonoR", ui-monospace, monospace';
export const OUTFIT = '"Outfit", "Plus Jakarta Sans", Helvetica, Arial, sans-serif';
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const expo = Easing.bezier(0.16, 1, 0.3, 1);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);
export const back = Easing.bezier(0.34, 1.45, 0.64, 1);
export const p = (t: number, a: number, b: number, e: (x: number) => number = expo) => e(clamp((t - a) / (b - a)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const range = (n: number) => Array.from({length: n}, (_, i) => i);
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** in/out window: snappy in, soft out */
export const win = (t: number, s: number, e: number, fin = 0.45, fout = 0.35) => Math.min(p(t, s, s + fin), 1 - p(t, e - fout, e, inOut));

let fontsReady = false;
/** loads the reel fonts (render waits for them); returns true once they are in, so text can be measured */
export const useReelFonts = () => {
  const [handle] = useState(() => delayRender('reel fonts'));
  const [ready, setReady] = useState(fontsReady);
  useEffect(() => {
    if (fontsReady) { continueRender(handle); return; }
    const F: [string, string, FontFaceDescriptors][] = [
      ['InterTightR', 'inter-tight-latin-300-normal.woff2', {weight: '300'}], ['InterTightR', 'inter-tight-latin-300-italic.woff2', {weight: '300', style: 'italic'}],
      ['InterTightR', 'inter-tight-latin-400-normal.woff2', {weight: '400'}], ['InterTightR', 'inter-tight-latin-400-italic.woff2', {weight: '400', style: 'italic'}],
      ['InterTightR', 'inter-tight-latin-500-normal.woff2', {weight: '500'}],
      ['InterTightR', 'inter-tight-latin-600-normal.woff2', {weight: '600'}], ['InterTightR', 'inter-tight-latin-700-normal.woff2', {weight: '700'}], ['InterTightR', 'inter-tight-latin-800-normal.woff2', {weight: '800'}],
      ['InstrumentR', 'instrument-serif-latin-400-italic.woff2', {style: 'italic'}], ['InstrumentR', 'instrument-serif-latin-400-normal.woff2', {style: 'normal'}],
      ['JetMonoR', 'jetbrains-mono-latin-500-normal.woff2', {weight: '500'}], ['JetMonoR', 'jetbrains-mono-latin-700-normal.woff2', {weight: '700'}]];
    Promise.all(F.map(([n, file, d]) => new FontFace(n, `url(${staticFile('fonts-reel/' + file)})`, d).load().then((ff) => (document as any).fonts.add(ff))))
      .then(() => (document as any).fonts.ready).then(() => { fontsReady = true; setReady(true); continueRender(handle); }).catch(() => continueRender(handle));
  }, [handle]);
  return ready;
};
let measureCtx: CanvasRenderingContext2D | null = null;
const measureCache = new Map<string, number>();
/** width of a string in a CSS font (e.g. "italic 400 140px InstrumentR"), measured once the fonts are in */
export const measure = (text: string, font: string) => {
  const key = font + '|' + text;
  const hit = measureCache.get(key); if (hit !== undefined) return hit;
  if (typeof document === 'undefined') return text.length * 50;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  measureCtx!.font = font;
  const w = measureCtx!.measureText(text).width;
  if (fontsReady) measureCache.set(key, w);
  return w;
};

/** vertical motion-blur filters for rolling numbers (#vb1..#vb3) */
export const BlurDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id="vb1"><feGaussianBlur stdDeviation="0 3" /></filter>
      <filter id="vb2"><feGaussianBlur stdDeviation="0 7" /></filter>
      <filter id="vb3"><feGaussianBlur stdDeviation="0 12" /></filter>
    </defs>
  </svg>
);

/** a word or line that rises out of a blur */
export const Rise: React.FC<{t: number; at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({t, at, children, style, dur = 0.5}) => {
  const k = p(t, at, at + dur);
  return <span style={{display: 'inline-block', whiteSpace: 'pre', opacity: k, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined, transform: `translateY(${(1 - k) * 40}px)`, ...style}}>{children}</span>;
};
/** a line whose words rise one after another */
export const Words: React.FC<{t: number; at: number; text: string; gap?: number; style?: React.CSSProperties}> = ({t, at, text, gap = 0.07, style}) => (
  <>{text.split(' ').map((w, i, a) => <Rise key={i} t={t} at={at + i * gap} style={style}>{w + (i < a.length - 1 ? ' ' : '')}</Rise>)}</>
);
/** a highlighter swipe behind a phrase */
export const Mark: React.FC<{t: number; at: number; children: React.ReactNode}> = ({t, at, children}) => {
  const k = p(t, at, at + 0.4, inOut);
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{position: 'absolute', left: -10, right: -10, top: '18%', bottom: '6%', background: C.b3, borderRadius: 6, transformOrigin: 'left', transform: `scaleX(${k}) skewX(-8deg)`, boxShadow: `0 0 30px rgba(57,125,255,${0.35 * k})`}} />
      <span style={{position: 'relative', color: k > 0.6 ? '#fff' : undefined}}>{children}</span>
    </span>
  );
};
/** a number that rolls with vertical motion blur while it changes */
export const Roll: React.FC<{v: number; dv: number; dec?: number; prefix?: string; suffix?: string; style?: React.CSSProperties}> = ({v, dv, dec = 0, prefix = '', suffix = '', style}) => {
  const b = Math.min(3, Math.round(Math.abs(dv) * 3));
  const txt = v.toLocaleString('en-GB', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  return <span style={{display: 'inline-block', fontVariantNumeric: 'tabular-nums', filter: b ? `url(#vb${b})` : undefined, ...style}}>{prefix}{txt}{suffix}</span>;
};

/* ---------------------------------------------------------------- the live banner sky */
/* Client, 9 Dec 2026: "that background is just too still". The banner's sky now lives: a real 3D starfield (depth, parallax,
 * a slow forward drift, twinkle, motion streaks when the camera glides, a rare shooting star at the edges) over two cloud
 * planes that drift at different depths (tools/sky_clouds.py), with the banner's dark corners as a fixed overlay. Same
 * colours as the banner, edge to edge, stars right out to the frame edges. */
type Cam = {x: number; y: number; z?: number};
type Star = {x: number; y: number; z: number; L: number; r: number; tw: number; sp: number; ph: number; cool: boolean; flare: boolean};
const ZMIN = 0.55, ZMAX = 6.5, ZR = ZMAX - ZMIN, MX = 1.3, HW = 540 * MX, HH = 960 * MX;
const STARS: Star[] = (() => {
  const out: Star[] = [];
  const N = 9800;
  for (let i = 0; i < N; i++) {
    const h = (k: number) => hash(i * 13.37 + k * 101.9);
    const z = Math.cbrt(ZMIN ** 3 + (ZMAX ** 3 - ZMIN ** 3) * h(1)); // uniform in the 3D frustum: most stars far and faint
    const m = Math.pow(h(4), 5.5); // a few bright, most faint (like the banner)
    out.push({x: (h(2) * 2 - 1) * HW * z, y: (h(3) * 2 - 1) * HH * z, z, L: 0.3 + m * 2.6, r: 0.38 + m * 1.5, tw: 0.15 + 0.55 * h(5) * (0.4 + m), sp: 0.5 + h(6) * 2.2, ph: h(7) * 6.283, cool: h(8) < 0.12, flare: m > 0.42 && h(9) < 0.5});
  }
  return out;
})();
const SHOOTERS = [2.9, 9.6, 16.4, 23.1, 30.2, 37.5, 44.1, 51.6, 58.3].map((at, i) => ({at, left: i % 2 === 0, y: 140 + hash(i * 3.3) * 420, len: 220 + hash(i * 5.1) * 140, ang: 0.42 + hash(i * 7.9) * 0.22}));
const mod = (a: number, n: number) => ((a % n) + n) % n;
const makeSprite = (kind: 'glow' | 'flare') => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.12, 'rgba(235,242,255,0.85)'); rg.addColorStop(0.35, 'rgba(217,227,242,0.22)'); rg.addColorStop(1, 'rgba(217,227,242,0)');
  g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
  if (kind === 'flare') {
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(217,227,242,0.8)';
    g.beginPath(); g.moveTo(32, 1); g.lineTo(33.4, 32); g.lineTo(32, 63); g.lineTo(30.6, 32); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(1, 32); g.lineTo(32, 33.4); g.lineTo(63, 32); g.lineTo(32, 30.6); g.closePath(); g.fill();
  }
  return c;
};
/** The profile banner's night sky, full frame and alive. cam: the camera glide in px (or a function of time, which also gives
 *  the stars motion streaks while it moves); the near stars shift with it, the far ones barely. glow: the optional blue bloom. */
export const LiveSky: React.FC<{t: number; cam?: Cam | ((t: number) => Cam); glow?: {x: number; y: number; r: number; a: number}; drift?: number; off?: number}> = ({t, cam, glow, drift = 1, off = 0}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const sprites = useMemo(() => (typeof document === 'undefined' ? null : {glow: makeSprite('glow'), flare: makeSprite('flare')}), []);
  const camAt = (tt: number): Cam => (typeof cam === 'function' ? cam(tt) : cam || {x: 0, y: 0});
  /* the sky's own slow camera: forward drift + a lazy sideways wander, plus the scene's glide (scaled for parallax) */
  const view = (tt: number) => { const c = camAt(tt); return {x: c.x + (Math.sin(tt * 0.071) * 160 + tt * 7) * drift, y: c.y + (-tt * 16 + Math.cos(tt * 0.053) * 120) * drift, z: tt * 0.045 * drift + (c.z || 0)}; };
  const v = view(t);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !sprites) return;
    const g = cv.getContext('2d')!; g.clearRect(0, 0, 1080, 1920);
    const vp = view(t - 1 / 60); // one frame back: the streak a 360° shutter would see
    const proj = (s: Star, w: {x: number; y: number; z: number}) => {
      const dz = ZMIN + mod(s.z - w.z - ZMIN, ZR);
      const X = mod(s.x - w.x + HW * dz, 2 * HW * dz) - HW * dz, Y = mod(s.y - w.y + HH * dz, 2 * HH * dz) - HH * dz;
      return {sx: 540 + X / dz, sy: 960 + Y / dz, dz};
    };
    g.lineCap = 'round';
    for (const s of STARS) {
      const a = proj(s, v);
      if (a.sx < -20 || a.sx > 1100 || a.sy < -20 || a.sy > 1940) continue;
      const fade = clamp((ZMAX - a.dz) / 0.9) * clamp((a.dz - ZMIN) / 0.35);
      const tw = 1 - s.tw * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
      const near = Math.pow(1.6 / a.dz, 0.55);
      let alpha = clamp(s.L * near * tw * fade * 0.62, 0, 1);
      if (off > 0) { const rr = Math.hypot((a.sx - 540) / 540, (a.sy - 960) / 960) / 1.42, thr = 1.02 - 0.72 * rr - 0.14 * hash(s.ph * 7.1); alpha *= clamp((thr - off) / 0.1) * (1 - 0.35 * off); }
      if (alpha < 0.03) continue;
      const r = s.r * near;
      const b = proj(s, vp);
      const dx = a.sx - b.sx, dy = a.sy - b.sy, len = Math.hypot(dx, dy);
      const col = s.cool ? '190,212,255' : '226,234,246';
      if (len > 1.4 && len < 400) { // motion streak, energy-preserving
        g.strokeStyle = `rgba(${col},${alpha * Math.min(1, (2 * r + 1) / (len + 2 * r))})`; g.lineWidth = Math.max(0.8, 2 * r);
        g.beginPath(); g.moveTo(b.sx, b.sy); g.lineTo(a.sx, a.sy); g.stroke();
        continue;
      }
      if (r > 1.05) {
        const R = r * (s.flare ? 7.5 : 4.6);
        g.globalAlpha = alpha; g.drawImage(s.flare ? sprites.flare : sprites.glow, a.sx - R, a.sy - R, R * 2, R * 2); g.globalAlpha = 1;
      } else {
        g.fillStyle = `rgba(${col},${alpha})`; g.fillRect(a.sx - r, a.sy - r, 2 * r, 2 * r);
      }
    }
    for (const sh of SHOOTERS) { // a rare shooting star, high up at the edges, never across the content
      const u = (t - sh.at) / 0.85; if (u < 0 || u > 1 || off > 0.05) continue;
      const dir = sh.left ? 1 : -1, x0 = sh.left ? 40 : 1040, k = expo(u) * 520;
      const hx = x0 + dir * Math.cos(sh.ang) * k, hy = sh.y + Math.sin(sh.ang) * k;
      const tx = hx - dir * Math.cos(sh.ang) * sh.len * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.4))), ty = hy - Math.sin(sh.ang) * sh.len * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.4)));
      const lg = g.createLinearGradient(tx, ty, hx, hy); const al = Math.sin(Math.PI * u) * 0.85;
      lg.addColorStop(0, 'rgba(217,227,242,0)'); lg.addColorStop(1, `rgba(235,242,255,${al})`);
      g.strokeStyle = lg; g.lineWidth = 1.6; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx, hy); g.stroke();
      g.globalAlpha = al; g.drawImage(sprites.glow, hx - 7, hy - 7, 14, 14); g.globalAlpha = 1;
    }
  }, [t, sprites, off]);
  /* cloud planes: far haze (depth ~10) and nearer wisps (depth ~3.5), each drifting and growing slowly with the forward drift */
  const hzS = 1 + v.z * 0.02, nbS = 1.02 + v.z * 0.07;
  const hzX = -v.x / 10, hzY = -v.y / 10, nbX = -v.x / 3.5 + Math.sin(t * 0.09) * 40, nbY = -v.y / 3.5 + Math.cos(t * 0.07) * 30;
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{opacity: 1 - off}}>
      <Img src={staticFile('sky/clouds.png')} style={{position: 'absolute', left: -260, top: -390, width: 1600, height: 2700, transform: `translate(${clamp(hzX, -240, 240)}px, ${clamp(hzY, -360, 360)}px) scale(${hzS})`}} />
      <Img src={staticFile('sky/nebula.png')} style={{position: 'absolute', left: -260, top: -390, width: 1600, height: 2700, opacity: 0.9, transform: `translate(${mod(nbX + 240, 480) - 240}px, ${mod(nbY + 360, 720) - 360}px) rotate(${Math.sin(t * 0.04) * 2}deg) scale(${nbS})`}} />
      {glow && glow.a > 0.001 && <div style={{position: 'absolute', left: glow.x - glow.r, top: glow.y - glow.r, width: glow.r * 2, height: glow.r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(57,125,255,${0.34 * glow.a}) 0%, rgba(57,125,255,${0.13 * glow.a}) 38%, rgba(57,125,255,0) 70%)`}} />}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 72% 62% at 50% 50%, rgba(3,5,8,0) 40%, rgba(3,5,8,0.5) 82%, rgba(3,5,8,0.72) 100%)'}} />
      <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />
    </AbsoluteFill>
  );
};
/** kept for older compositions: the banner sky, now alive */
export const BannerSky = LiveSky;

/* ---------------------------------------------------------------- smooth-motion tools (the reference reel's feel) */
/** Real motion blur: the scene is rendered at several instants inside one frame's shutter and averaged, so anything that
 *  moves fast smears along its own path (like the client's reference), and anything still stays sharp. */
/** sub-frame motion blur. `samples` renders of the scene inside the shutter, averaged with plus-lighter.
 *  `dir` = extra gaussian along the motion axis [sx, sy] px (SVG filter, sRGB): it fills the gaps between samples on
 *  very fast moves, so sample counts stay low (many 1/N layers drift the hue of dark colours through 8-bit rounding). */
export const MotionBlur: React.FC<{t: number; samples?: number; shutter?: number; dir?: [number, number]; children: (t: number) => React.ReactNode}> = ({t, samples = 8, shutter = 1 / 60, dir, children}) => {
  if (samples <= 1) return <AbsoluteFill>{children(t)}</AbsoluteFill>;
  const useDir = !!dir && Math.max(dir[0], dir[1]) > 0.3;
  return (
    <AbsoluteFill style={{isolation: 'isolate', filter: useDir ? 'url(#mbdir)' : undefined}}>
      {useDir && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id="mbdir" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={`${dir![0].toFixed(2)} ${dir![1].toFixed(2)}`} />
          </filter>
        </svg>
      )}
      {range(samples).map((i) => (
        <AbsoluteFill key={i} style={{mixBlendMode: 'plus-lighter', opacity: 1 / samples}}>{children(t - shutter * (i / (samples - 1) - 0.5))}</AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
/** camera glide easing: quick to leave, long soft landing */
export const glideE = Easing.bezier(0.72, 0, 0.16, 1);
export const easeIn = Easing.bezier(0.55, 0, 0.9, 0.45);
/** a point on a quadratic curve (curved flight paths) */
export const qb = (a: number, c: number, b: number, k: number) => (1 - k) * (1 - k) * a + 2 * (1 - k) * k * c + k * k * b;
/** odometer digits: each digit is a real strip that rolls (so motion blur smears it), carrying like a mechanical counter */
export const Slot: React.FC<{v: number; max: number; dec?: number; prefix?: string; suffix?: string; comma?: boolean; style?: React.CSSProperties}> = ({v, max, dec = 0, prefix = '', suffix = '', comma = true, style}) => {
  const n = Math.max(0, v) * Math.pow(10, dec);
  const digits = Math.max(dec + 1, String(Math.round(max * Math.pow(10, dec))).length);
  const cols: React.ReactNode[] = [];
  for (let i = digits - 1; i >= 0; i--) {
    const P = Math.pow(10, i);
    const lower = mod(n, P), base = mod(Math.floor(n / P), 10);
    const pos = i === 0 ? mod(n, 10) : base + Math.max(0, lower - (P - 1));
    const lead = i > dec && n < P; // a leading zero: hidden until the counter reaches it
    const vis = i > dec ? clamp((n - (P - 1)) / 1 + 0.0001) : 1;
    cols.push(
      <span key={'d' + i} style={{display: 'inline-block', height: '1em', overflow: 'hidden', verticalAlign: 'top', opacity: lead ? vis : 1, width: lead && vis <= 0 ? 0 : undefined}}>
        <span style={{display: 'block', transform: `translateY(${-pos}em)`}}>{range(11).map((d) => <span key={d} style={{display: 'block', height: '1em', lineHeight: '1em'}}>{d % 10}</span>)}</span>
      </span>,
    );
    if (i === dec && dec > 0) cols.push(<span key="pt" style={{display: 'inline-block'}}>.</span>);
    else if (comma && i > dec && (i - dec) % 3 === 0 && n >= P) cols.push(<span key={'c' + i} style={{display: 'inline-block'}}>,</span>);
  }
  return <span style={{display: 'inline-flex', lineHeight: '1em', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', ...style}}>{prefix}{cols}{suffix}</span>;
};
/** letters (or words) that rise out of a mask one after another, like the reference's "Deadline"; out = they fly up and away */
export const Letters: React.FC<{t: number; at: number; text: string; by?: 'char' | 'word'; gap?: number; dur?: number; out?: number; outGap?: number; style?: React.CSSProperties; pad?: number}> = ({t, at, text, by = 'char', gap = 0.04, dur = 0.6, out, outGap = 0.025, style, pad = 0.18}) => {
  const parts = by === 'char' ? Array.from(text) : text.split(/(\s+)/);
  let idx = 0;
  return (
    <span style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
      {parts.map((ch, i) => {
        if (/^\s+$/.test(ch)) return <span key={i}>{ch}</span>;
        const j = idx++;
        const k = p(t, at + j * gap, at + j * gap + dur);
        const o = out === undefined ? 0 : p(t, out + j * outGap, out + j * outGap + 0.45, easeIn);
        return (
          <span key={i} style={{display: 'inline-block', overflow: o > 0 || k >= 1 ? 'visible' : 'hidden', padding: `${pad}em 0.12em`, margin: `-${pad}em -0.12em`, verticalAlign: 'bottom'}}>
            <span style={{display: 'inline-block', transform: `translateY(${(1 - k) * 110 - o * 160}%) rotate(${(1 - k) * 7 - o * 10}deg)`, opacity: o > 0 ? 1 - o * o : 1}}>{ch}</span>
          </span>
        );
      })}
    </span>
  );
};

/** The old posts' end card, exactly: the crown with its blue glow, Tk♛, MILLIONAIRE HABITS OS. Nothing else. */
export const CrownOutro: React.FC<{t: number; at: number}> = ({t, at}) => {
  if (t < at) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: p(t, at + 0.2, at + 1.0)}}>
      <Img src={staticFile('quiet2/crown.png')} style={{width: 300, height: 300, objectFit: 'contain', transform: `scale(${0.92 + 0.08 * p(t, at + 0.2, at + 2)})`, filter: 'drop-shadow(0 0 40px rgba(57,125,255,.55))'}} />
      <div style={{fontFamily: OUTFIT, color: '#D9E3F2', fontSize: 64, fontWeight: 800, marginTop: 24}}>Tk♛</div>
      <div style={{fontFamily: OUTFIT, color: '#8A96AD', fontSize: 26, fontWeight: 700, letterSpacing: 10, marginTop: 12}}>MILLIONAIRE HABITS OS</div>
    </AbsoluteFill>
  );
};

/** THE SHUTDOWN (client, 9 Dec 2026): the end card is the system powering down, not a logo reveal or a cut to black.
 *  Only the crown and MILLIONAIRE HABITS OS (no Tk♛). Times are relative to `at` (the moment the crown is whole):
 *  the wordmark powers on letter by letter, a short living hold, then everything winds down: motion decelerates to a
 *  standstill (shutWarp: feed it to the sky and the scene clock), the stars switch off from the edges inward (shutOff),
 *  the letters go dark right to left, the crown dims, and the blue star on top takes one last slow breath of light,
 *  contracts to a pinpoint and goes out. Then black. */
export const SHUT = {on: 0.45, down: 2.1, warpEnd: 4.5, lettersOff: [2.5, 3.6] as [number, number], dim: [2.9, 4.4] as [number, number], swell: [4.3, 5.0] as [number, number], pin: [5.0, 5.55] as [number, number], black: [4.5, 5.4] as [number, number], end: 6.3};
/** the clock that slows to a standstill (speed eases 1 → 0 between down and warpEnd) */
export const shutWarp = (t: number, at: number) => {
  const s0 = at + SHUT.down, L = SHUT.warpEnd - SHUT.down;
  if (t <= s0) return t;
  const u = Math.min(1, (t - s0) / L);
  return s0 + L * (u / 2 + Math.sin(Math.PI * u) / (2 * Math.PI));
};
/** 0 → 1: stars and lights switching off */
export const shutOff = (t: number, at: number) => p(t, at + SHUT.down + 0.2, at + SHUT.warpEnd + 0.2, inOut);
const WORD = 'MILLIONAIRE HABITS OS';
export const ShutdownOutro: React.FC<{t: number; at: number; cx?: number; cy?: number; size?: number; fadeIn?: number}> = ({t, at, cx = 540, cy = 880, size = 340, fadeIn = 0.7}) => {
  if (t < at - fadeIn) return null;
  const tt = t - at;
  const show = p(t, at - fadeIn, at + 0.1, inOut);
  const dim = p(tt, SHUT.dim[0], SHUT.dim[1], inOut);
  const slowT = shutWarp(t, at) - at; // the crown's own drift slows with the clock
  const sc = 0.975 + 0.025 * show + 0.012 * Math.min(slowT, 3.3);
  const black = p(tt, SHUT.black[0], SHUT.black[1], inOut);
  /* the blue star on the crown: one last breath, a pinpoint, out */
  const sx = cx + (1023.5 / 2048 - 0.5) * size * sc, sy = cy + (204.6 / 2048 - 0.5) * size * sc;
  const swell = p(tt, SHUT.swell[0], SHUT.swell[0] + 0.45, inOut) * (1 - p(tt, SHUT.swell[1] - 0.15, SHUT.pin[1], inOut));
  const pin = p(tt, SHUT.pin[0] - 0.1, SHUT.pin[1], Easing.bezier(0.6, 0, 0.9, 0.4));
  const starS = (1 + 0.5 * swell) * (1 - 0.94 * pin);
  const starA = (tt < SHUT.swell[0] ? 0.55 * show * (1 - 0.5 * dim) : 1) * (1 - p(tt, SHUT.pin[1] - 0.05, SHUT.pin[1] + 0.5, inOut));
  const ty = cy + size * 0.5 * sc + 46;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Img src={staticFile('quiet2/crown.png')} style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, opacity: show * (1 - black), transform: `scale(${sc})`,
        filter: `brightness(${1 - 0.8 * dim}) saturate(${1 - 0.6 * dim}) drop-shadow(0 0 ${40 * (1 - dim)}px rgba(57,125,255,${0.55 * (1 - dim)}))`}} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: ty, textAlign: 'center', fontFamily: OUTFIT, fontSize: 26, fontWeight: 700, letterSpacing: 10, whiteSpace: 'pre', opacity: 1 - black}}>
        {WORD.split('').map((ch, i) => {
          const n = WORD.length, on = p(tt, SHUT.on + i * 0.035, SHUT.on + i * 0.035 + 0.35, inOut), flash = p(tt, SHUT.on + i * 0.035, SHUT.on + i * 0.035 + 0.12) * (1 - p(tt, SHUT.on + i * 0.035 + 0.12, SHUT.on + i * 0.035 + 0.7, inOut));
          const o0 = SHUT.lettersOff[0] + ((n - 1 - i) / (n - 1)) * (SHUT.lettersOff[1] - SHUT.lettersOff[0]);
          const off = p(tt, o0, o0 + 0.45, inOut);
          const k = on * (1 - off);
          return <span key={i} style={{color: '#8A96AD', opacity: k * 0.95 + 0.05 * on * (1 - p(tt, o0, o0 + 1.2, inOut)), textShadow: `0 0 ${10 + 14 * flash}px rgba(141,181,255,${0.25 * k + 0.5 * flash})`}}>{ch}</span>;
        })}
      </div>
      <AbsoluteFill style={{background: '#000', opacity: black}} />
      {starA > 0.003 && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <defs>
            <radialGradient id="shutH"><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.7} /><stop offset={0.35} stopColor="#397DFF" stopOpacity={0.25} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></radialGradient>
            <radialGradient id="shutC"><stop offset={0} stopColor="#FFFFFF" stopOpacity={1} /><stop offset={0.4} stopColor="#DCE8FF" stopOpacity={0.9} /><stop offset={1} stopColor="#8DB5FF" stopOpacity={0} /></radialGradient>
          </defs>
          <g opacity={starA}>
            <circle cx={sx} cy={sy} r={(120 + 160 * swell) * (1 - 0.85 * pin)} fill="url(#shutH)" opacity={0.35 + 0.5 * swell} />
            <circle cx={sx} cy={sy} r={14 * starS + 3} fill="url(#shutC)" />
            <path transform={`translate(${sx} ${sy}) scale(${starS * size / 340})`} d="M0,-30 C1.8,-8 8,-1.8 30,0 C8,1.8 1.8,8 0,30 C-1.8,8 -8,1.8 -30,0 C-8,-1.8 -1.8,-8 0,-30 Z" fill="#EEF4FF" />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- cinematic tools (client reference, 9 Dec 2026) */
/** scalar keyframes [[t, v], ...] with eased segments */
export const kv = (t: number, keys: [number, number][], e: (x: number) => number = inOut) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1] = keys[i], [t0, v0] = keys[i - 1];
    if (t <= t1) return t1 === t0 ? v1 : lerp(v0, v1, e((t - t0) / (t1 - t0)));
  }
  return keys[keys.length - 1][1];
};
/** CSS 3D tilt and the matching point projection (so a light can sit exactly on a tilted card) */
export const PERSP = 1800;
export const tiltCss = (rx: number, ry: number, rz: number) => `perspective(${PERSP}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
export const tiltPt = (x: number, y: number, ox: number, oy: number, rx: number, ry: number, rz: number) => {
  const d = Math.PI / 180; let X = x - ox, Y = y - oy, Z = 0, c = Math.cos(rz * d), s = Math.sin(rz * d);
  [X, Y] = [X * c - Y * s, X * s + Y * c];
  c = Math.cos(ry * d); s = Math.sin(ry * d); [X, Z] = [X * c + Z * s, -X * s + Z * c];
  c = Math.cos(rx * d); s = Math.sin(rx * d); [Y, Z] = [Y * c - Z * s, Y * s + Z * c];
  const w = 1 - Z / PERSP;
  return {x: ox + X / w, y: oy + Y / w};
};
/** inverse of an easing on [0,1] (bisection), to know when a light passes a point */
export const einv = (e: (x: number) => number, y: number) => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (e(m) < y) a = m; else b = m; } return (a + b) / 2; };
/** The brand star as a light: a four-point star core (like the one on the crown) with bloom, and a comet tail along its path. */
export const LightSprite: React.FC<{x: number; y: number; s?: number; a?: number; trail?: {x: number; y: number}[]; id?: string}> = ({x, y, s = 1, a = 1, trail = [], id = 'lt'}) => {
  if (a <= 0.002) return null;
  const n = trail.length;
  return (
    <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={id + 'h'}><stop offset={0} stopColor="#8DB5FF" stopOpacity={0.55} /><stop offset={0.3} stopColor="#397DFF" stopOpacity={0.2} /><stop offset={1} stopColor="#397DFF" stopOpacity={0} /></radialGradient>
        <radialGradient id={id + 'c'}><stop offset={0} stopColor="#FFFFFF" stopOpacity={1} /><stop offset={0.35} stopColor="#DCE8FF" stopOpacity={0.9} /><stop offset={1} stopColor="#8DB5FF" stopOpacity={0} /></radialGradient>
      </defs>
      <g opacity={a}>
        <circle cx={x} cy={y} r={230 * s} fill={`url(#${id}h)`} opacity={0.32} />
        {range(n - 1).map((i) => {
          const p0 = trail[i], p1 = trail[i + 1]; const len = Math.hypot(p1.x - p0.x, p1.y - p0.y); if (len < 0.6) return null;
          const k = 1 - i / (n - 1);
          return (
            <g key={i}>
              <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#397DFF" strokeOpacity={0.35 * k} strokeWidth={22 * s * k + 2} strokeLinecap="round" />
              <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#DCE8FF" strokeOpacity={0.85 * k} strokeWidth={6 * s * k + 0.8} strokeLinecap="round" />
            </g>
          );
        })}
        <circle cx={x} cy={y} r={62 * s} fill={`url(#${id}h)`} />
        <circle cx={x} cy={y} r={20 * s} fill={`url(#${id}c)`} />
        <path transform={`translate(${x} ${y}) scale(${s})`} d="M0,-26 C1.6,-7 7,-1.6 26,0 C7,1.6 1.6,7 0,26 C-1.6,7 -7,1.6 -26,0 C-7,-1.6 -1.6,-7 0,-26 Z" fill="#EEF4FF" />
      </g>
    </svg>
  );
};
