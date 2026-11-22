import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from 'three/examples/jsm/geometries/TextGeometry.js';
import {E, clamp, hash, prog} from './theme';

// fonts are parsed once (see Switching.tsx) and registered here
export const FONTS: Record<string, Font> = {};

const geoCache = new Map<string, {geo: THREE.BufferGeometry; adv: number}>();
const glyph = (font: string, ch: string, size: number, depth: number) => {
  const key = `${font}|${ch}|${size}|${depth}`;
  let g = geoCache.get(key);
  if (!g) {
    const f = FONTS[font];
    const data = (f as unknown as {data: {glyphs: Record<string, {ha: number}>; resolution: number}}).data;
    const adv = ((data.glyphs[ch]?.ha ?? data.glyphs['n']?.ha ?? 500) * size) / data.resolution;
    const geo =
      ch === ' '
        ? new THREE.BufferGeometry()
        : new TextGeometry(ch, {font: f, size, depth, curveSegments: 6, bevelEnabled: true, bevelThickness: depth * 0.18, bevelSize: size * 0.012, bevelSegments: 3});
    geo.computeVertexNormals();
    g = {geo, adv};
    geoCache.set(key, g);
  }
  return g;
};

export type TypeMode = 'rise' | 'slam' | 'drop' | 'spin' | 'assemble';
export type TypeOut = 'fall' | 'fragment' | 'fade' | 'away';

/**
 * Extruded, bevelled 3D type. Laid out in its own space (1 unit = 1 m), centred or left-aligned.
 * Each glyph animates on its own: entry staggered by letter, exit by letter.
 */
export const Type3D: React.FC<{
  t: number;
  at: number;
  out?: number;
  text: string;
  font?: string;
  size: number;
  depth?: number;
  color?: string;
  emissive?: string;
  emissiveIntensity?: number;
  metal?: number;
  rough?: number;
  align?: 'left' | 'center';
  mode?: TypeMode;
  outMode?: TypeOut;
  stagger?: number;
  tracking?: number;
  position?: [number, number, number];
  seed?: number;
  maxWidth?: number;
}> = ({t, at, out = 1e9, text, font = 'heavy', size, depth, color = '#F4F0FA', emissive = '#3a2a80', emissiveIntensity = 0.25, metal = 0.35, rough = 0.28, align = 'left', mode = 'rise', outMode = 'fall', stagger = 0.028, tracking = 0, position = [0, 0, 0], seed = 0, maxWidth = 0.8}) => {
  const d = depth ?? size * 0.22;
  const mats = useMemo(
    () => [...text].map(() => new THREE.MeshPhysicalMaterial({color, emissive, emissiveIntensity, metalness: metal, roughness: rough, clearcoat: 0.8, clearcoatRoughness: 0.15})),
    [text, color, emissive, emissiveIntensity, metal, rough],
  );
  const glyphs = useMemo(() => {
    let x = 0;
    const out: {ch: string; x: number; geo: THREE.BufferGeometry; w: number}[] = [];
    for (const ch of text) {
      const g = glyph(font, ch, size, d);
      out.push({ch, x, geo: g.geo, w: g.adv});
      x += g.adv + tracking * size;
    }
    return {list: out, width: x - tracking * size};
  }, [text, font, size, d, tracking]);
  if (t < at - 0.01) return null;
  const off = align === 'center' ? -glyphs.width / 2 : 0;
  const fit = Math.min(1, maxWidth / glyphs.width);
  return (
    <group position={position} scale={fit}>
      {glyphs.list.map((g, i) => {
        if (g.ch === ' ') return null;
        const a0 = at + i * stagger;
        const dur = mode === 'slam' ? 0.38 : 0.6;
        const p = prog(t, a0, a0 + dur, mode === 'slam' ? E.snap : E.out);
        const o0 = out + i * stagger * 0.6;
        const q = prog(t, o0, o0 + 0.55, E.in);
        if (p <= 0 || q >= 1) return null;
        let px = off + g.x;
        let py = 0;
        let pz = 0;
        let rx = 0;
        let ry = 0;
        let rz = 0;
        let s = 1;
        if (mode === 'rise') {
          py = -(1 - p) * size * 1.1;
          rx = (1 - p) * 1.4;
        } else if (mode === 'drop') {
          py = (1 - p) * size * 1.4;
          rx = -(1 - p) * 1.2;
        } else if (mode === 'slam') {
          pz = (1 - p) * size * 6;
          s = 1 + (1 - p) * 0.4;
        } else if (mode === 'spin') {
          ry = (1 - p) * Math.PI;
          pz = (1 - p) * size;
        } else if (mode === 'assemble') {
          const h1 = hash(i * 3.1 + seed) - 0.5;
          const h2 = hash(i * 5.7 + seed) - 0.5;
          px += h1 * size * 6 * (1 - p);
          py += h2 * size * 4 * (1 - p);
          pz += (hash(i + seed) - 0.3) * size * 5 * (1 - p);
          rx = h2 * 3 * (1 - p);
          ry = h1 * 3 * (1 - p);
        }
        if (q > 0) {
          if (outMode === 'fall') {
            py -= q * q * size * 3;
            rx += q * 1.2;
          } else if (outMode === 'fragment') {
            const h1 = hash(i * 9.1 + seed + 4) - 0.5;
            const h2 = hash(i * 2.3 + seed + 8) - 0.5;
            px += h1 * size * 5 * q;
            py += h2 * size * 4 * q;
            pz += (hash(i * 4.4 + seed) - 0.2) * size * 6 * q;
            rx += h2 * 5 * q;
            rz += h1 * 4 * q;
          } else if (outMode === 'away') {
            pz -= q * size * 8;
          } else {
            s *= 1 - q * 0.3;
          }
        }
        const fade = clamp(p * 4) * (outMode === 'fade' || outMode === 'away' ? 1 - q : 1);
        const mm = mats[i];
        mm.transparent = fade < 0.999;
        mm.opacity = fade;
        return <mesh key={i} geometry={g.geo} material={mm} position={[px, py, pz]} rotation={[rx, ry, rz]} scale={s} castShadow />;
      })}
    </group>
  );
};
