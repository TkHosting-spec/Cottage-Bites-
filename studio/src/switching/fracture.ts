import * as THREE from 'three';
import {hash} from './theme';

type V2 = [number, number];

/** Clip polygon by half-plane { p : (p - m)·n <= 0 }. */
const clip = (poly: V2[], m: V2, n: V2): V2[] => {
  const out: V2[] = [];
  const side = (p: V2) => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa <= 0) out.push(a);
    if (sa * sb < 0) {
      const k = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  }
  return out;
};

export type Cell = {seed: V2; poly: V2[]; centroid: V2; area: number};

/** Voronoi cells of jittered seeds within a rectangle (x0..x1, z0..z1), denser near the centre. */
export const voronoi = (x0: number, z0: number, x1: number, z1: number, n: number, seedBase: number): Cell[] => {
  const seeds: V2[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.pow(hash(i * 1.37 + seedBase), 0.85);
    const a = hash(i * 7.11 + seedBase) * Math.PI * 2;
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    seeds.push([cx + Math.cos(a) * r * (x1 - x0) * 0.55, cz + Math.sin(a) * r * (z1 - z0) * 0.55]);
  }
  return seeds.map((s, i) => {
    let poly: V2[] = [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ];
    seeds.forEach((o, j) => {
      if (i === j || poly.length < 3) return;
      const m: V2 = [(s[0] + o[0]) / 2, (s[1] + o[1]) / 2];
      poly = clip(poly, m, [o[0] - s[0], o[1] - s[1]]);
    });
    let A = 0;
    let cx = 0;
    let cz = 0;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k];
      const b = poly[(k + 1) % poly.length];
      const cr = a[0] * b[1] - b[0] * a[1];
      A += cr;
      cx += (a[0] + b[0]) * cr;
      cz += (a[1] + b[1]) * cr;
    }
    A /= 2;
    return {seed: s, poly, centroid: [cx / (6 * A), cz / (6 * A)] as V2, area: Math.abs(A)};
  }).filter((c) => c.poly.length >= 3);
};

/** Extruded slab piece, local to its centroid, top face at y=0, thickness downward. Groups: 0 = caps, 1 = sides. */
export const cellGeometry = (cell: Cell, depth: number, inset = 0.006) => {
  const [cx, cz] = cell.centroid;
  const shape = new THREE.Shape();
  cell.poly.forEach(([x, z], i) => {
    // shrink slightly toward the centroid so seams read as real cracks
    const px = cx + (x - cx) * (1 - inset / Math.sqrt(cell.area + 1e-6));
    const pz = cz + (z - cz) * (1 - inset / Math.sqrt(cell.area + 1e-6));
    if (i === 0) shape.moveTo(px - cx, -(pz - cz));
    else shape.lineTo(px - cx, -(pz - cz));
  });
  const g = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 1});
  g.rotateX(-Math.PI / 2); // shape XY → XZ, extrude along +Y
  g.translate(0, -depth, 0);
  g.computeVertexNormals();
  return g;
};
