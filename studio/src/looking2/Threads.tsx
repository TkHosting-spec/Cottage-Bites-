/* Renders the light-thread sculptures: threads between consecutive particles (bloom + core), glowing particles with
 * depth of field (circle of confusion from the camera's focus), real motion streaks (each particle drawn from where it
 * was half a frame ago), and a soft mirror reflection in the dark floor. */
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill} from 'remotion';
import {Cam, N, PState, Proj, State, clamp, particle, project} from './engine';

export type Draw = (g: CanvasRenderingContext2D, cam: Cam, t: number) => void;
const PAL: [number, number, number][] = [[226, 234, 246], [141, 181, 255], [57, 125, 255]];
const DT = 1 / 120; // 180° shutter
const sprite = (rgb: [number, number, number]) => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')!;
  const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.16, `rgba(${rgb.join(',')},0.9)`); rg.addColorStop(0.42, `rgba(${rgb.join(',')},0.2)`); rg.addColorStop(1, `rgba(${rgb.join(',')},0)`);
  g.fillStyle = rg; g.fillRect(0, 0, 64, 64); return c;
};
const AB = 10; // alpha buckets

export const Threads: React.FC<{t: number; states: State[]; cam: (t: number) => Cam; power?: number; refl?: number; under?: Draw; over?: Draw; tPrev?: number}> = ({t, states, cam, power = 1, refl = 0.2, under, over, tPrev}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const sprites = useMemo(() => (typeof document === 'undefined' ? null : PAL.map(sprite)), []);
  const buf = useMemo(() => ({sx: new Float32Array(N), sy: new Float32Array(N), px: new Float32Array(N), py: new Float32Array(N), dep: new Float32Array(N), b: new Float32Array(N), ci: new Uint8Array(N), conn: new Float32Array(N), ok: new Uint8Array(N), wy: new Float32Array(N), rx: new Float32Array(N), ry: new Float32Array(N), rok: new Uint8Array(N), fly: new Float32Array(N)}), []);
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv || !sprites) return;
    const g = cv.getContext('2d')!;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1080, 1920);
    const tp = tPrev ?? t - DT;
    const cN = cam(t), cP = cam(tp);
    const s: PState = {x: 0, y: 0, z: 0, b: 0, c0: 0, c1: 0, kc: 0, conn: 0, fly: 0}, q: PState = {...s};
    const a: Proj = {sx: 0, sy: 0, depth: 1, ok: true}, b: Proj = {...a}, r: Proj = {...a};
    for (let i = 0; i < N; i++) {
      particle(states, i, t, s); particle(states, i, tp, q);
      project(cN, s.x, s.y, s.z, a); project(cP, q.x, q.y, q.z, b);
      buf.sx[i] = a.sx; buf.sy[i] = a.sy; buf.dep[i] = a.depth; buf.ok[i] = a.ok && b.ok ? 1 : 0; buf.px[i] = b.sx; buf.py[i] = b.sy;
      buf.b[i] = s.b * power; buf.ci[i] = s.kc > 0.5 ? s.c1 : s.c0; buf.conn[i] = s.conn; buf.wy[i] = s.y; buf.fly[i] = s.fly;
      if (refl > 0 && s.y < 0) { project(cN, s.x, -s.y, s.z, r); buf.rx[i] = r.sx; buf.ry[i] = r.sy; buf.rok[i] = r.ok ? 1 : 0; } else buf.rok[i] = 0;
    }
    g.globalCompositeOperation = 'lighter';
    if (under) under(g, cN, t);
    const coc = (dep: number) => cN.ap * cN.F * Math.abs(1 / cN.dist - 1 / dep);
    const exp = (dep: number) => (5.5 * cN.F) / dep;
    /* threads, bucketed by colour, alpha and softness */
    const drawThreads = (X: Float32Array, Y: Float32Array, OK: Uint8Array, mul: number, glow: boolean) => {
      const paths: Path2D[][][] = PAL.map(() => [0, 1].map(() => Array.from({length: AB}, () => new Path2D())));
      const used: boolean[] = new Array(PAL.length * 2 * AB).fill(false);
      for (let i = 1; i < N; i++) {
        const cn = buf.conn[i]; if (cn < 0.02 || !OK[i] || !OK[i - 1]) continue;
        const L = Math.hypot(X[i] - X[i - 1], Y[i] - Y[i - 1]); const e = exp(buf.dep[i]);
        const f = clamp(1 - (L - e * 3) / (e * 4)); if (f <= 0) continue;
        const c = coc(buf.dep[i]);
        const al = cn * Math.min(buf.b[i], buf.b[i - 1]) * f * mul / (1 + c / 3);
        if (al < 0.01) continue;
        const ab = Math.min(AB - 1, Math.floor(al * AB)), soft = c > 3.5 ? 1 : 0, ci = buf.ci[i];
        const pth = paths[ci][soft][ab]; pth.moveTo(X[i - 1], Y[i - 1]); pth.lineTo(X[i], Y[i]); used[(ci * 2 + soft) * AB + ab] = true;
      }
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (let ci = 0; ci < PAL.length; ci++) for (let soft = 0; soft < 2; soft++) for (let ab = 0; ab < AB; ab++) {
        if (!used[(ci * 2 + soft) * AB + ab]) continue;
        const al = (ab + 0.5) / AB, col = PAL[ci].join(','), pth = paths[ci][soft][ab];
        if (glow) { g.strokeStyle = `rgba(${col},${al * 0.13})`; g.lineWidth = soft ? 16 : 9; g.stroke(pth); }
        g.strokeStyle = `rgba(${col},${Math.min(1, al * (soft ? 0.5 : 0.95))})`; g.lineWidth = soft ? 6 : 1.7; g.stroke(pth);
      }
    };
    /* reflection: threads and particles mirrored in the floor, fading with height */
    if (refl > 0) {
      const save = buf.b.slice();
      for (let i = 0; i < N; i++) buf.b[i] = save[i] * refl * Math.exp(buf.wy[i] / 420);
      drawThreads(buf.rx, buf.ry, buf.rok, 1, false);
      for (let i = 0; i < N; i++) {
        if (!buf.rok[i] || buf.b[i] < 0.01 || buf.conn[i] > 0.5) continue;
        const R = 5; g.globalAlpha = Math.min(1, buf.b[i]); g.drawImage(sprites[buf.ci[i]], buf.rx[i] - R, buf.ry[i] - R, 2 * R, 2 * R);
      }
      g.globalAlpha = 1; buf.b.set(save);
    }
    const mx = new Float32Array(N), my = new Float32Array(N);
    let mv = 0;
    for (let i = 0; i < N; i++) { mx[i] = (buf.sx[i] + buf.px[i]) / 2; my[i] = (buf.sy[i] + buf.py[i]) / 2; if (i % 7 === 0) mv = Math.max(mv, Math.hypot(buf.sx[i] - buf.px[i], buf.sy[i] - buf.py[i])); }
    if (mv > 1.6) { drawThreads(buf.px, buf.py, buf.ok, 1 / 3, true); drawThreads(mx, my, buf.ok, 1 / 3, true); drawThreads(buf.sx, buf.sy, buf.ok, 1 / 3, true); }
    else drawThreads(buf.sx, buf.sy, buf.ok, 1, true);
    /* particles: depth of field + motion streaks */
    g.lineCap = 'round';
    for (let i = 0; i < N; i++) {
      if (!buf.ok[i]) continue;
      const bb = buf.b[i]; if (bb < 0.015) continue;
      const X = buf.sx[i], Y = buf.sy[i]; if (X < -80 || X > 1160 || Y < -80 || Y > 2000) continue;
      const c = coc(buf.dep[i]);
      const steady = buf.conn[i] > 0.5 && buf.fly[i] < 0.05;
      const r0 = (0.9 + 1.2 * Math.min(1, bb)) * Math.pow(cN.F / buf.dep[i], 0.6);
      const rr = r0 + c * 0.55;
      let al = Math.min(1, bb) * (steady ? 0.26 : 0.95) * Math.min(1, (r0 * r0) / (rr * rr) * 1.6);
      if (al < 0.01) continue;
      const dx = X - buf.px[i], dy = Y - buf.py[i], d = Math.hypot(dx, dy);
      if (!steady && d > 2.2 && d < 600) {
        al *= Math.min(1, (2.4 * rr) / (d + rr)) * Math.min(1, 240 / d);
        const col = PAL[buf.ci[i]];
        g.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${Math.min(1, al * 1.3)})`; g.lineWidth = Math.max(1, rr * 1.1);
        g.beginPath(); g.moveTo(buf.px[i], buf.py[i]); g.lineTo(X, Y); g.stroke();
        continue;
      }
      const R = rr * 3.2; g.globalAlpha = al; g.drawImage(sprites[buf.ci[i]], X - R, Y - R, 2 * R, 2 * R);
    }
    g.globalAlpha = 1;
    if (over) over(g, cN, t);
    g.globalCompositeOperation = 'source-over';
  }, [t, states, cam, power, refl, under, over, sprites, buf, tPrev]);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />
    </AbsoluteFill>
  );
};
