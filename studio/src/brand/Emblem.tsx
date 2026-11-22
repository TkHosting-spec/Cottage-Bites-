import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {Post} from '../switching/Post';
import EMB from './emblem.json';

/**
 * Millionaire Habits OS emblem, "The Diamond Ring" (no letters): a total-eclipse ring of constant weight; at 45°
 * the light breaks through as a four-point star. Profile picture render: satin silver + electric-blue enamel,
 * set against a night sky after the client's own starfield; inside the ring the eclipsed disc hides the stars.
 */
export const EK = {obsidian: '#090B10', silver: '#D9E3F2', blue: '#397DFF'};

// ------------------------------------------------------------------ starfield, after the client's reference: dense pin-point stars, cool white to blue-white
let rng = 1;
const rand = () => {
  rng = (rng * 16807) % 2147483647;
  return (rng - 1) / 2147483646;
};
export const starfieldCanvas = (W: number, H: number, seed = 7, density = 1) => {
  rng = seed * 7919 + 1;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#020204';
  g.fillRect(0, 0, W, H);
  const scale = Math.sqrt((W * H) / (1024 * 576)); // star size grows gently with resolution
  const area = (W * H) / (scale * scale);
  const cols = ['#ffffff', '#e8efff', '#cddcff', '#b9c9ff'];
  const dot = (x: number, y: number, r: number, a: number, col: string) => {
    g.globalAlpha = a;
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const n = Math.round((area / 260) * density);
  for (let i = 0; i < n; i++) dot(rand() * W, rand() * H, (0.35 + rand() * 0.45) * scale, 0.15 + rand() * 0.45, cols[Math.floor(rand() * 4)]);
  for (let i = 0; i < n / 9; i++) dot(rand() * W, rand() * H, (0.8 + rand() * 0.6) * scale, 0.45 + rand() * 0.45, cols[Math.floor(rand() * 4)]);
  for (let i = 0; i < n / 90; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = (1.3 + rand() * 0.9) * scale;
    const col = cols[Math.floor(rand() * 3)];
    const grd = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
    grd.addColorStop(0, col);
    grd.addColorStop(1, 'rgba(180,200,255,0)');
    g.globalAlpha = 0.35;
    g.fillStyle = grd;
    g.beginPath();
    g.arc(x, y, r * 3.2, 0, Math.PI * 2);
    g.fill();
    dot(x, y, r, 0.95, col);
  }
  g.globalAlpha = 1;
  return c;
};

// ------------------------------------------------------------------ emblem geometry (1 unit = emblem height)
type Ring = {outer: number[][]; holes: number[][][]};
const [ex0, ey0, ex1, ey1] = EMB.bounds as number[];
const EH = ey1 - ey0;
const eshape = (r: Ring) => {
  const P = ([x, y]: number[]) => new THREE.Vector2((x - (ex0 + ex1) / 2) / EH, -(y - (ey0 + ey1) / 2) / EH);
  const s = new THREE.Shape(r.outer.map(P));
  s.holes = r.holes.map((h) => new THREE.Path(h.map(P)));
  return s;
};
const egeo = (rings: Ring[], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(rings.map(eshape), {depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.75, bevelSegments: 5, curveSegments: 1});
  g.computeVertexNormals();
  return g;
};
// ring centre and inner radius in emblem units (the ring is the body's largest polygon)
const ringInfo = (() => {
  const pts = (EMB.body as Ring[]).flatMap((r) => r.outer);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = (Math.max(...ys) - Math.min(...ys)) / 2;
  return {cx: (cx - (ex0 + ex1) / 2) / EH, cy: -(cy - (ey0 + ey1) / 2) / EH, R: R / EH};
})();

const Studio: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    RectAreaLightUniformsLib.init();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    const env = new THREE.Scene();
    env.background = new THREE.Color('#020203');
    const box = (c: string, i: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)}));
      m.position.set(...p);
      env.add(m);
    };
    box('#ffffff', 3.6, [-4.5, 4.5, 3], [0.6, 3.6, 4]);
    box('#eef3ff', 2.0, [0, 7, 1], [7, 0.1, 2.4]);
    for (let i = 0; i < 9; i++) box('#dfe6f2', 2.4 * Math.pow(1 - i / 9, 1.7), [0, 4.6 - i * 0.85, 7], [16, 0.85, 0.1]);
    box('#9fb6e8', 0.9, [5, -1, 3], [0.3, 3, 3]);
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(env, 0.02).texture;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = 1.0;
    scene.background = new THREE.Color('#020204');
  }, [gl, scene]);
  return null;
};

const ProfileScene: React.FC<{W: number; H: number}> = ({W, H}) => {
  const {camera} = useThree();
  const fov = 24;
  const frac = 0.6; // emblem height as a fraction of the frame
  const d = 1 / frac / (2 * Math.tan(((fov / 2) * Math.PI) / 180));
  camera.position.set(0, d * 0.05, d);
  camera.lookAt(0, 0, 0);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  const skyZ = -4;
  const visH = 2 * (d - skyZ) * Math.tan(((fov / 2) * Math.PI) / 180);
  const sky = useMemo(() => {
    const t = new THREE.CanvasTexture(starfieldCanvas(W, H, 11, 0.7));
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({map: t, color: new THREE.Color(0.72, 0.74, 0.8), toneMapped: false});
  }, [W, H]);
  const g = useMemo(() => ({body: egeo(EMB.body as Ring[], 0.07, 0.016), star: egeo(EMB.spire as Ring[], 0.075, 0.014)}), []);
  const m = useMemo(
    () => ({
      silver: new THREE.MeshPhysicalMaterial({color: '#e7edf6', metalness: 1, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.1}),
      enamel: new THREE.MeshPhysicalMaterial({color: EK.blue, emissive: EK.blue, emissiveIntensity: 0.22, metalness: 0, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02}),
      disc: new THREE.MeshBasicMaterial({color: '#010102'}),
    }),
    [],
  );
  return (
    <>
      <Studio />
      <ambientLight intensity={0.03} />
      <directionalLight position={[-1.8, 2.2, 2.4]} intensity={2.2} color={'#f1f5fc'} />
      <rectAreaLight position={[0, 1.3, 1.6]} width={1.8} height={0.3} intensity={2.2} color={'#f3f6ff'} onUpdate={(l) => l.lookAt(0, 0, 0)} />
      <mesh position={[0, 0, skyZ]} material={sky}>
        <planeGeometry args={[visH * (W / H), visH]} />
      </mesh>
      {/* the eclipsed disc: inside the ring the stars disappear */}
      <mesh position={[ringInfo.cx, ringInfo.cy, -0.02]} material={m.disc}>
        <circleGeometry args={[ringInfo.R * 0.99, 160]} />
      </mesh>
      <mesh geometry={g.body} material={m.silver} />
      <mesh geometry={g.star} material={m.enamel} position={[0, 0, 0.004]} />
    </>
  );
};

export const EmblemProfile: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#020204'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 24, near: 0.05, far: 100, position: [0, 0, 5]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <ProfileScene W={width} H={height} />
        <Post p={{focus: 5, aperture: 0.00001, maxblur: 0.001, bloom: 0.18, bloomRadius: 0.25, threshold: 0.95, blurDir: [0, 0], flash: 0, fade: 0, ca: 0, t: 0, fadeCol: '#020204', grain: 0.004, vig: 0.3}} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
