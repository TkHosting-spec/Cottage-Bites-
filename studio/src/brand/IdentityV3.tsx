import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {Post} from '../switching/Post';
import MONO from './monogram.json';
import {starfieldCanvas} from './Emblem';

/**
 * Tk♛ identity v3: lifestyle-brand direction. The Bodoni Tk monogram as an object of craft (silver relief,
 * electric-blue enamel spire) set in black marble, and five banner concepts.
 */
export const K = {obsidian: '#090B10', graphite: '#171D29', silver: '#D9E3F2', blue: '#397DFF'};
export type V3Kind = 'profile' | 'c1-monolith' | 'c2-editorial' | 'c3-ascent' | 'c4-eclipse' | 'c5-summit' | 'banner' | 'banner-x';

// ------------------------------------------------------------------ fonts
let fontsOk = false;
const useFonts = () => {
  const [ok, setOk] = useState(fontsOk);
  const [h] = useState(() => (fontsOk ? null : delayRender('editorial fonts')));
  useEffect(() => {
    if (fontsOk) return;
    (async () => {
      const faces: [string, string, string, string][] = [
        ['Bodoni Moda', 'bodoni-moda-latin-400-normal', '400', 'normal'],
        ['Bodoni Moda', 'bodoni-moda-latin-500-normal', '500', 'normal'],
        ['Bodoni Moda', 'bodoni-moda-latin-400-italic', '400', 'italic'],
        ['Cormorant Garamond', 'cormorant-garamond-latin-500-normal', '500', 'normal'],
        ['Cormorant Garamond', 'cormorant-garamond-latin-300-italic', '300', 'italic'],
        ['Italiana', 'italiana-latin-400-normal', '400', 'normal'],
      ];
      for (const [fam, file, w, st] of faces) {
        const ff = new FontFace(fam, `url(${staticFile(`fonts-editorial/${file}.woff2`)})`, {weight: w, style: st});
        await ff.load();
        document.fonts.add(ff);
      }
      fontsOk = true;
      setOk(true);
      if (h !== null) continueRender(h);
    })();
  }, [h]);
  return ok;
};

// ------------------------------------------------------------------ monogram geometry (1 unit = mark height)
type Ring = {outer: number[][]; holes: number[][][]};
const [mx0, my0, mx1, my1] = MONO.bounds as number[];
const MH = my1 - my0;
export const MONO_ASPECT = (mx1 - mx0) / MH;
const toShape = (r: Ring) => {
  const P = ([x, y]: number[]) => new THREE.Vector2((x - (mx0 + mx1) / 2) / MH, -(y - (my0 + my1) / 2) / MH);
  const s = new THREE.Shape(r.outer.map(P));
  s.holes = r.holes.map((h) => new THREE.Path(h.map(P)));
  return s;
};
const monoGeo = (rings: Ring[], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(rings.map(toShape), {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 4, curveSegments: 1});
  g.computeVertexNormals();
  return g;
};

// ------------------------------------------------------------------ procedural black marble (canvas)
const hash2 = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi);
  const b = hash2(xi + 1, yi);
  const c = hash2(xi, yi + 1);
  const d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x: number, y: number) => {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < 6; i++) {
    s += vnoise(x, y) * a;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.2;
    a *= 0.5;
  }
  return s;
};
const marbleCache: Record<string, {map: THREE.CanvasTexture; rough: THREE.CanvasTexture}> = {};
export const marble = (seed = 1, size = 1024, veinK = 1) => {
  const key = `${seed}-${size}-${veinK}`;
  if (marbleCache[key]) return marbleCache[key];
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const r = document.createElement('canvas');
  r.width = r.height = size;
  const ctx = c.getContext('2d')!;
  const rtx = r.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rim = rtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 3.2 + seed * 11;
      const v = (y / size) * 3.2 + seed * 7;
      const w = fbm(u * 0.8, v * 0.8) * 4.2;
      // veins: thin bright lines where a warped sine crosses zero
      const vein = Math.pow(1 - Math.abs(Math.sin((u * 0.9 + v * 0.45 + w) * 1.6)), 14) * veinK * (0.35 + 0.65 * fbm(u * 1.7 + 3.1, v * 1.7));
      const fine = Math.pow(1 - Math.abs(Math.sin((u * 2.1 - v * 1.1 + w * 1.4) * 2.4)), 40) * 0.28 * veinK;
      const cloud = fbm(u * 2.5, v * 2.5);
      const base = 0.028 + cloud * 0.03;
      const val = base + vein * 0.2 + fine * 0.14;
      const i = (y * size + x) * 4;
      img.data[i] = Math.min(255, val * 255 * 0.94);
      img.data[i + 1] = Math.min(255, val * 255 * 0.97);
      img.data[i + 2] = Math.min(255, val * 255 * 1.06);
      img.data[i + 3] = 255;
      const ro = 0.16 + cloud * 0.18 - vein * 0.08;
      rim.data[i] = rim.data[i + 1] = rim.data[i + 2] = Math.max(0, Math.min(255, ro * 255));
      rim.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  rtx.putImageData(rim, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  const rough = new THREE.CanvasTexture(r);
  rough.wrapS = rough.wrapT = THREE.RepeatWrapping;
  marbleCache[key] = {map, rough};
  return marbleCache[key];
};

// low-key gallery studio: soft overhead, a raking key strip from the left, deep shadow everywhere else
const Gallery: React.FC<{k?: number; blueKick?: boolean}> = ({k = 1, blueKick = false}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    RectAreaLightUniformsLib.init();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const env = new THREE.Scene();
    env.background = new THREE.Color('#020203');
    const box = (c: string, i: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)}));
      m.position.set(...p);
      env.add(m);
    };
    box('#ffffff', 3.4, [-5, 4.5, 3], [0.6, 4, 5]);
    box('#e8eef8', 1.6, [0, 7, 0], [6, 0.1, 3]);
    for (let i = 0; i < 8; i++) box('#dfe6f2', 1.4 * Math.pow(1 - i / 8, 2), [0, 4.5 - i * 0.8, 7], [14, 0.8, 0.1]);
    if (blueKick) box(K.blue, 2.2, [6, 0.5, -2], [0.2, 3, 2]);
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(env, 0.02).texture;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = k;
    scene.background = new THREE.Color('#040507');
  }, [gl, scene, k, blueKick]);
  return null;
};

const useMats = () =>
  useMemo(
    () => ({
      silver: new THREE.MeshPhysicalMaterial({color: '#e6ecf5', metalness: 1, roughness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.15}),
      enamel: new THREE.MeshPhysicalMaterial({color: K.blue, emissive: K.blue, emissiveIntensity: 0.35, metalness: 0.0, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02}),
    }),
    [],
  );

const Monogram: React.FC<{h: number; position?: [number, number, number]; rotation?: [number, number, number]; depth?: number; cast?: boolean}> = ({h, position = [0, 0, 0], rotation = [0, 0, 0], depth = 0.06, cast = true}) => {
  const m = useMats();
  const g = useMemo(() => ({body: monoGeo(MONO.body as Ring[], depth, depth * 0.22), spire: monoGeo(MONO.spire as Ring[], depth * 1.05, depth * 0.18)}), [depth]);
  return (
    <group position={position} rotation={rotation} scale={h}>
      <mesh geometry={g.body} material={m.silver} castShadow={cast} />
      <mesh geometry={g.spire} material={m.enamel} castShadow={cast} />
    </group>
  );
};

const setCam = (camera: THREE.Camera, pos: [number, number, number], look: [number, number, number], fov: number) => {
  camera.position.set(...pos);
  camera.lookAt(...look);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
};

// ------------------------------------------------------------------ PROFILE: silver monogram in relief on a black-marble plaque, raking light
const Profile: React.FC = () => {
  const {camera} = useThree();
  const fov = 22;
  const d = 1 / (2 * Math.tan(((fov / 2) * Math.PI) / 180));
  setCam(camera, [0, 0.03, d], [0, 0, 0], fov);
  const mb = marble(3, 1024, 0.38);
  const stone = useMemo(() => new THREE.MeshPhysicalMaterial({map: mb.map, roughnessMap: mb.rough, roughness: 1, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25}), [mb]);
  return (
    <>
      <Gallery k={1.05} />
      <ambientLight intensity={0.02} />
      <directionalLight position={[-2.0, 1.8, 1.9]} intensity={2.7} color={'#f2f5fb'} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.002}>
        <orthographicCamera attach="shadow-camera" args={[-1, 1, 1, -1, 0.1, 10]} />
      </directionalLight>
      <spotLight position={[0.6, 1.6, 2.2]} angle={0.5} penumbra={1} intensity={7} color={'#dfe7f5'} target-position={[0, 0, 0]} />
      <mesh position={[0, 0, -0.001]} material={stone} receiveShadow>
        <planeGeometry args={[1.4, 1.4]} />
      </mesh>
      <Monogram h={0.56} position={[0.005, 0.005, 0]} depth={0.05} />
    </>
  );
};

// ------------------------------------------------------------------ BANNER CONCEPTS
// 1. Monolith: a black-marble monolith in a dark hall, struck by a single shaft of light; the monogram inlaid near its crown
const Monolith: React.FC = () => {
  const {camera} = useThree();
  setCam(camera, [0, 1.2, 9.5], [0, 2.1, 0], 30);
  const mb = marble(5, 1024, 0.7);
  const stone = useMemo(() => new THREE.MeshPhysicalMaterial({map: mb.map, roughnessMap: mb.rough, roughness: 1, clearcoat: 0.7, clearcoatRoughness: 0.2}), [mb]);
  const floor = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#050608', metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08}), []);
  const shaft = useMemo(() => beam('#cfdaf0', 0.08), []);
  return (
    <>
      <Gallery k={0.5} />
      <spotLight position={[1.6, 9, 2.4]} angle={0.2} penumbra={0.5} intensity={140} distance={20} color={'#eef3fb'} castShadow target-position={[0, 1.5, 0]} />
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow>
        <planeGeometry args={[60, 60]} />
      </mesh>
      <mesh position={[0, 2.6, 0]} material={stone} castShadow receiveShadow>
        <boxGeometry args={[1.5, 5.2, 0.55]} />
      </mesh>
      <Monogram h={0.42} position={[0, 4.55, 0.276]} depth={0.02} />
      <mesh position={[1.0, 5.5, 1.2]} rotation={[0.18, 0, 0.17]} material={shaft}>
        <cylinderGeometry args={[0.08, 1.1, 9, 48, 1, true]} />
      </mesh>
    </>
  );
};

// 3. Ascent: a monumental stair rising into a lit aperture
const Ascent: React.FC = () => {
  const {camera} = useThree();
  setCam(camera, [3.2, 1.0, 9], [0, 2.6, -4], 34);
  const mb = marble(7, 512, 0.45);
  const stone = useMemo(() => new THREE.MeshPhysicalMaterial({map: mb.map, roughnessMap: mb.rough, roughness: 1, clearcoat: 0.5}), [mb]);
  const glow = useMemo(() => new THREE.MeshBasicMaterial({color: new THREE.Color('#eaf0ff').multiplyScalar(3)}), []);
  const steps = 26;
  return (
    <>
      <Gallery k={0.4} />
      <pointLight position={[0, 6.6, -12.5]} intensity={40} distance={30} color={'#e6eeff'} />
      <spotLight position={[-4, 10, 4]} angle={0.4} penumbra={0.8} intensity={60} color={'#dfe7f5'} castShadow target-position={[0, 2, -4]} />
      {new Array(steps).fill(0).map((_, i) => (
        <mesh key={i} position={[0, i * 0.26 + 0.13, -i * 0.5]} material={stone} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.26, 0.5]} />
        </mesh>
      ))}
      <mesh position={[-2.6, 4, -6]} material={stone} receiveShadow>
        <boxGeometry args={[2, 12, 16]} />
      </mesh>
      <mesh position={[0, steps * 0.26 + 1.6, -steps * 0.5 - 0.3]} material={glow}>
        <planeGeometry args={[1.7, 3.2]} />
      </mesh>
      <Monogram h={0.5} position={[0, steps * 0.26 + 1.6, -steps * 0.5 - 0.25]} depth={0.03} />
    </>
  );
};

// 4. Eclipse: an obsidian sphere eclipsing a silver light over still black water; a blue rim at the moment of totality
const Eclipse: React.FC = () => {
  const {camera} = useThree();
  setCam(camera, [0, 0.5, 10], [0, 1.4, 0], 26);
  const water = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#030405', metalness: 0.9, roughness: 0.12, envMapIntensity: 1.4}), []);
  const orb = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#020203', metalness: 0.3, roughness: 0.25, clearcoat: 1}), []);
  const corona = useMemo(() => glowDisc('#dbe6ff', 1.4), []);
  const rim = useMemo(() => glowDisc(K.blue, 0.9), []);
  return (
    <>
      <Gallery k={0.25} blueKick />
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={water}>
        <planeGeometry args={[80, 80]} />
      </mesh>
      <mesh position={[0, 2.1, -4.05]} material={corona}>
        <planeGeometry args={[6, 6]} />
      </mesh>
      <mesh position={[0.06, 2.06, -4.02]} material={rim}>
        <planeGeometry args={[3.2, 3.2]} />
      </mesh>
      <mesh position={[0, 2.1, -4]} material={orb}>
        <sphereGeometry args={[1.18, 96, 64]} />
      </mesh>
    </>
  );
};

// additive soft light materials
const glowDisc = (c: string, k: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {col: {value: new THREE.Color(c)}, k: {value: k}},
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 col; uniform float k; varying vec2 vUv; void main(){ float r = length(vUv - 0.5) * 2.0; float g = exp(-pow(max(r - 0.38, 0.0) * 6.0, 1.3)) * smoothstep(0.30, 0.40, r); gl_FragColor = vec4(col * g * k, 1.0); }`,
  });
const beam = (c: string, k: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {col: {value: new THREE.Color(c)}, k: {value: k}},
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN, vV)), 1.8); float a = smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y)); gl_FragColor = vec4(col * e * a * k, 1.0); }`,
  });

// ------------------------------------------------------------------ typography layers
const Name: React.FC<{size: number; color?: string; track?: number; style?: React.CSSProperties}> = ({size, color = K.silver, track = 0.14, style}) => (
  <div style={{fontFamily: 'Bodoni Moda', fontWeight: 400, fontSize: size, letterSpacing: `${track}em`, paddingLeft: `${track}em`, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>MILLIONAIRE HABITS OS</div>
);
const Tag: React.FC<{size: number; color?: string; track?: number; style?: React.CSSProperties}> = ({size, color = K.silver, track = 0.42, style}) => (
  <div style={{fontFamily: 'Cormorant Garamond', fontWeight: 500, fontSize: size, letterSpacing: `${track}em`, paddingLeft: `${track}em`, color, lineHeight: 1, whiteSpace: 'nowrap', ...style}}>ENGINEER YOUR OWN GREATNESS.</div>
);
const Mark: React.FC<{h: number; style?: React.CSSProperties; variant?: string}> = ({h, style, variant = 'color'}) => (
  <Img src={staticFile(`brand/identity/tk-monogram-${variant}.svg`)} style={{width: h * 1.25, height: h * 1.25, ...style}} />
);

const TypeOverlay: React.FC<{kind: V3Kind}> = ({kind}) => {
  const {width: W, height: H} = useVideoConfig();
  const s = W / 2560;
  const centre: React.CSSProperties = {position: 'absolute', left: 0, width: '100%', display: 'flex', justifyContent: 'center'};
  if (kind === 'c1-monolith')
    return (
      <AbsoluteFill>
        <div style={{...centre, top: H / 2 - 46 * s}}><Name size={92 * s} track={0.2} style={{textShadow: '0 0 40px rgba(0,0,0,0.6)'}} /></div>
        <div style={{...centre, top: H / 2 + 76 * s}}><Tag size={26 * s} /></div>
      </AbsoluteFill>
    );
  if (kind === 'c3-ascent')
    return (
      <AbsoluteFill>
        <div style={{position: 'absolute', left: W / 2 - 760 * s, top: H / 2 - 70 * s}}>
          <Name size={70 * s} track={0.12} style={{paddingLeft: 0}} />
          <div style={{height: 34 * s}} />
          <Tag size={24 * s} style={{paddingLeft: 0}} />
        </div>
      </AbsoluteFill>
    );
  if (kind === 'c4-eclipse')
    return (
      <AbsoluteFill>
        <div style={{...centre, top: H / 2 + 120 * s}}><Name size={64 * s} track={0.32} /></div>
        <div style={{...centre, top: H / 2 + 210 * s}}><Tag size={22 * s} track={0.5} /></div>
      </AbsoluteFill>
    );
  return null;
};

// 2. Editorial: pure typography as artwork. Monumental Bodoni in brushed-silver foil, cropped by the frame, the mark set like a hallmark
const Editorial: React.FC = () => {
  const {width: W, height: H} = useVideoConfig();
  const s = W / 2560;
  const foil = `linear-gradient(176deg, #f4f7fc 0%, #aeb8c8 34%, #ffffff 47%, #7d8797 63%, #dfe6f1 100%)`;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #12161f 0%, #07080b 62%, #040507 100%)'}}>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 - 210 * s, textAlign: 'center', fontFamily: 'Bodoni Moda', fontWeight: 400, fontSize: 300 * s, letterSpacing: '-0.02em', lineHeight: 1, whiteSpace: 'nowrap', background: foil, WebkitBackgroundClip: 'text', color: 'transparent', opacity: 0.1}}>
        GREATNESS
      </div>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 - 62 * s, display: 'flex', justifyContent: 'center'}}>
        <div style={{fontFamily: 'Bodoni Moda', fontWeight: 400, fontSize: 124 * s, letterSpacing: '0.04em', lineHeight: 1, whiteSpace: 'nowrap', background: foil, WebkitBackgroundClip: 'text', color: 'transparent'}}>MILLIONAIRE HABITS OS</div>
      </div>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 + 98 * s, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28 * s}}>
        <div style={{width: 120 * s, height: 1, background: K.blue}} />
        <Tag size={24 * s} track={0.5} />
        <div style={{width: 120 * s, height: 1, background: K.blue}} />
      </div>
      <Mark h={64 * s} style={{position: 'absolute', left: W / 2 - 40 * s, top: H / 2 - 190 * s}} />
    </AbsoluteFill>
  );
};

// 5. Summit: generative contour-line art. A mountain built from hundreds of silver hairlines; one blue line traces the path to the summit
const Summit: React.FC = () => {
  const {width: W, height: H} = useVideoConfig();
  const s = W / 2560;
  const lines = useMemo(() => {
    const out: string[] = [];
    const n = 120;
    const cx = W / 2;
    const base = H * 0.86;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y0 = base - t * H * 0.02;
      let d = '';
      for (let x = 0; x <= W; x += 8 * s) {
        const dx = (x - cx) / (W * 0.24);
        const peak = Math.exp(-dx * dx * 1.2) * (1 - t * 0.9);
        const ridge = Math.exp(-Math.pow((x - cx * 0.62) / (W * 0.16), 2)) * 0.35 * (1 - t) + Math.exp(-Math.pow((x - cx * 1.42) / (W * 0.14), 2)) * 0.28 * (1 - t);
        const n1 = (fbm(x / (260 * s), i * 0.07) - 0.5) * 0.12 * (1 - t);
        const y = y0 - (peak + ridge + n1) * H * 0.62 - t * H * 0.05;
        d += (x === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      out.push(d);
    }
    return out;
  }, [W, H, s]);
  return (
    <AbsoluteFill style={{background: '#050608'}}>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={K.silver} strokeOpacity={0.08 + (i / lines.length) * 0.35} strokeWidth={1.1 * s} />
        ))}
        <path d={lines[Math.floor(lines.length * 0.62)]} fill="none" stroke={K.blue} strokeWidth={2 * s} strokeOpacity={0.9} />
      </svg>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 - 140 * s, display: 'flex', justifyContent: 'center'}}><Mark h={60 * s} /></div>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 + 120 * s, display: 'flex', justifyContent: 'center'}}><Name size={66 * s} track={0.26} /></div>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 + 206 * s, display: 'flex', justifyContent: 'center'}}><Tag size={22 * s} track={0.5} /></div>
    </AbsoluteFill>
  );
};


// ------------------------------------------------------------------ FINAL BANNER: "Zenith". An eclipse rising behind an engraved summit
const ECL = {cxF: 0.5, cyPx: 616, rPx: 104}; // in master pixels (2560 × 1440)
const EclipseZenith: React.FC<{W: number; H: number}> = ({W, H}) => {
  const {camera} = useThree();
  const fov = 26;
  const d = 14;
  setCam(camera, [0, 0, 10], [0, 0, 0], fov);
  const s = W / 2560;
  const visH = 2 * d * Math.tan(((fov / 2) * Math.PI) / 180);
  const u = visH / H;
  const cx = (ECL.cxF * W - W / 2) * u;
  const cy = (H / 2 - ECL.cyPx * s) * u;
  const r = ECL.rPx * s * u;
  const orb = useMemo(() => new THREE.MeshBasicMaterial({color: '#010102'}), []);
  const corona = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {r0: {value: 0.12}},
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        // corona: a thin incandescent ring, long silver streamers and a soft halo; slight asymmetry so it feels physical
        fragmentShader: `uniform float r0; varying vec2 vUv;
          float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
          float n(float a){ float i = floor(a); float f = fract(a); return mix(h(vec2(i, 1.0)), h(vec2(i + 1.0, 1.0)), smoothstep(0.0, 1.0, f)); }
          void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
            float rr = r / r0;
            float ring = exp(-pow(max(rr - 1.0, 0.0) * 22.0, 1.2)) * step(1.0, rr);
            float stream = (0.55 + 0.45 * n(a * 9.0) * n(a * 23.0 + 4.0)) * (1.0 + 0.35 * cos(a * 2.0 - 0.6));
            float halo = exp(-max(rr - 1.0, 0.0) * 2.4) * step(1.0, rr) * stream * (1.0 - smoothstep(0.75, 1.0, r));
            float wide = exp(-max(rr - 1.0, 0.0) * 1.15) * step(1.0, rr) * 0.22 * (1.0 - smoothstep(0.7, 1.0, r));
            vec3 col = vec3(0.86, 0.9, 1.0) * (ring * 2.4 + halo * 0.9 + wide);
            gl_FragColor = vec4(col, 1.0); }`,
      }),
    [],
  );
  // the "diamond ring": one electric-blue point of light breaking at the rim, lower right
  const ringFlare = useMemo(() => glowDisc(K.blue, 1.0), []);
  const flareCore = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {col: {value: new THREE.Color(K.blue)}},
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 col; varying vec2 vUv; void main(){ vec2 p = (vUv - 0.5) * 2.0; float core = exp(-dot(p, p) * 60.0); float star = exp(-abs(p.y) * 70.0) * exp(-abs(p.x) * 4.5) * 0.7 + exp(-abs(p.x) * 70.0) * exp(-abs(p.y) * 5.0) * 0.35; gl_FragColor = vec4(mix(col, vec3(1.0), core * 0.7) * (core * 3.4 + star * 1.0), 1.0); }`,
      }),
    [],
  );
  const fa = -0.62; // flare angle (radians, from +x, lower right)
  const skyZ = -30;
  const skyH = 2 * (10 - skyZ) * Math.tan(((fov / 2) * Math.PI) / 180);
  const sky = useMemo(() => {
    const t = new THREE.CanvasTexture(starfieldCanvas(W, H, 23, 0.85));
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({map: t, color: new THREE.Color(0.8, 0.82, 0.88), toneMapped: false});
  }, [W, H]);
  return (
    <>
      <Gallery k={0.35} />
      <mesh position={[0, 0, skyZ]} material={sky}>
        <planeGeometry args={[skyH * (W / H), skyH]} />
      </mesh>
      <directionalLight position={[cx, cy, -3]} intensity={0.6} color={'#dfe7ff'} />
      <mesh position={[cx, cy, -4.02]} material={corona}>
        <planeGeometry args={[r * 2 / 0.12, r * 2 / 0.12]} />
      </mesh>
      <mesh position={[cx, cy, -4]} material={orb}>
        <sphereGeometry args={[r, 128, 96]} />
      </mesh>
    </>
  );
};

// engraved summit: a stack of silver hairlines, like the guilloché of a banknote, rising to one peak; filled so it occludes the eclipse
const Engraving: React.FC<{W: number; H: number; peakPx: number}> = ({W, H, peakPx}) => {
  const s = W / 2560;
  const geo = useMemo(() => {
    const cx = W / 2;
    const peakY = peakPx * s;
    const top = (x: number) => {
      // monumental massif: a steep central summit, long falling shoulders, fine ridge noise
      const dx = (x - cx) / W;
      const massif = Math.exp(-Math.pow(dx / 0.22, 2)) * 0.64 + Math.exp(-Math.pow(dx / 0.5, 2)) * 0.3 + Math.exp(-Math.pow((dx + 0.12) / 0.07, 2)) * 0.08 + Math.exp(-Math.pow((dx + 0.3) / 0.1, 2)) * 0.07 + Math.exp(-Math.pow((dx - 0.2) / 0.06, 2)) * 0.035 + Math.exp(-Math.pow((dx - 0.33) / 0.09, 2)) * 0.06;
      const ridge = (fbm(x / (170 * s) + 3.0, 1.7) - 0.5) * 0.05 + (fbm(x / (48 * s), 9.3) - 0.5) * 0.012;
      const sharp = Math.exp(-Math.abs(dx) / 0.05) * 0.12;
      return H - (massif + ridge * Math.min(1, Math.abs(dx) / 0.02) + sharp) * (H - peakPx * s) / 1.06;
    };
    const step = 6 * s;
    const xs: number[] = [];
    for (let x = -10 * s; x <= W + 10 * s; x += step) xs.push(x);
    const silhouette = xs.map((x) => [x, top(x)] as const);
    const fill = 'M' + silhouette.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L') + ` L${W + 10} ${H + 10} L-10 ${H + 10} Z`;
    // contour hairlines: each a lower, smoothed copy of the silhouette, plus a gentle wave
    const lines: {d: string; o: number}[] = [];
    const N = 96;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const drop = Math.pow(t, 1.3) * (H - peakPx * s) * 1.05;
      const d = silhouette
        .map(([x, y], j) => {
          const yy = Math.min(H + 5, y + drop * (0.35 + 0.65 * Math.min(1, (H - y) / (H - peakPx * s))) + Math.sin(x / (150 * s) + i * 0.45) * 2.2 * s * t);
          return `${j ? 'L' : 'M'}${x.toFixed(1)} ${yy.toFixed(1)}`;
        })
        .join(' ');
      lines.push({d, o: 0.5 * (1 - t) + 0.06});
    }
    return {fill, lines, ridge: 'M' + silhouette.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')};
  }, [W, H, s, peakPx]);
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <linearGradient id="mt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d12" />
          <stop offset="1" stopColor="#040507" />
        </linearGradient>
        <radialGradient id="tmask" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" />
          <stop offset="0.75" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <mask id="carve">
          <rect width={W} height={H} fill="#fff" />
          <ellipse cx={W / 2} cy={H / 2 + 150 * s} rx={720 * s} ry={86 * s} fill="url(#tmask)" />
        </mask>
        <radialGradient id="textveil" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#030305" stopOpacity="0.97" />
          <stop offset="0.6" stopColor="#030305" stopOpacity="0.85" />
          <stop offset="1" stopColor="#040507" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={geo.fill} fill="url(#mt)" />
      <g mask="url(#carve)">
        {geo.lines.map((l, i) => (
          <path key={i} d={l.d} fill="none" stroke={K.silver} strokeOpacity={l.o} strokeWidth={1.05 * s} />
        ))}
        <path d={geo.ridge} fill="none" stroke="#eef3fb" strokeOpacity={0.85} strokeWidth={1.6 * s} />
      </g>
      <ellipse cx={W / 2} cy={H / 2 + 150 * s} rx={820 * s} ry={110 * s} fill="url(#textveil)" />
    </svg>
  );
};

const ZenithType: React.FC<{W: number; H: number; x?: boolean}> = ({W, H, x}) => {
  const s = W / 2560;
  const nameSize = x ? 64 * s : 58 * s;
  return (
    <>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 + (x ? 104 : 106) * s, display: 'flex', justifyContent: 'center'}}>
        <Name size={nameSize} track={0.3} />
      </div>
      <div style={{position: 'absolute', left: 0, width: '100%', top: H / 2 + (x ? 190 : 182) * s, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26 * s}}>
        <div style={{width: 64 * s, height: Math.max(1, 1.2 * s), background: 'rgba(217,227,242,0.45)'}} />
        <Tag size={(x ? 24 : 22) * s} track={0.52} />
        <div style={{width: 64 * s, height: Math.max(1, 1.2 * s), background: 'rgba(217,227,242,0.45)'}} />
      </div>
    </>
  );
};

const Zenith: React.FC<{kind: 'banner' | 'banner-x'}> = ({kind}) => {
  const {width: W, height: H} = useVideoConfig();
  const ok = useFonts();
  const s = W / 2560;
  // the X header is a wide crop of the same composition, scaled so the eclipse and type stay generous
  const peakPx = 694;
  const markPx = ECL.rPx * 0.95;
  return (
    <AbsoluteFill style={{backgroundColor: '#040507'}}>
      <ThreeCanvas width={W} height={H} camera={{fov: 26, near: 0.05, far: 200, position: [0, 0, 10]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <EclipseZenith W={W} H={H} />
        <Post p={{focus: 8, aperture: 0.00001, maxblur: 0.001, bloom: 0.55, bloomRadius: 0.55, threshold: 0.6, blurDir: [0, 0], flash: 0, fade: 0, ca: 0, t: 0, fadeCol: '#040507', grain: 0.006, vig: 0.38}} />
      </ThreeCanvas>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <radialGradient id="dr" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="0.12" stopColor="#8fb6ff" stopOpacity="1" />
            <stop offset="0.35" stopColor="#397DFF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#397DFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="drs" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#397DFF" stopOpacity="0" />
            <stop offset="0.5" stopColor="#bcd3ff" stopOpacity="0.9" />
            <stop offset="1" stopColor="#397DFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx={W / 2} cy={ECL.cyPx * s} r={ECL.rPx * s * 0.995} fill="#010102" />
        {(() => {
          // the "diamond ring": one point of electric-blue light breaking at the limb, lower right
          const a = -Math.PI / 4;
          const px = W / 2 + Math.cos(a) * ECL.rPx * s * 0.985;
          const py = ECL.cyPx * s + Math.sin(a) * ECL.rPx * s * 0.985;
          const R = ECL.rPx * s * 0.43;
          const pts = new Array(8).fill(0).map((_, i) => {
            const ang = (i * Math.PI) / 4 - Math.PI / 2;
            const rad = i % 2 === 0 ? R * (Math.abs(Math.sin(ang)) > 0.9 ? 1.22 : 1) : R * 0.19;
            return `${(px + Math.cos(ang) * rad).toFixed(2)},${(py + Math.sin(ang) * rad).toFixed(2)}`;
          });
          return (
            <g>
              <circle cx={px} cy={py} r={R * 0.95} fill="url(#dr)" opacity={0.55} style={{mixBlendMode: 'screen'}} />
              <polygon points={pts.join(' ')} fill="#397DFF" />
            </g>
          );
        })()}
      </svg>
      <Engraving W={W} H={H} peakPx={peakPx} />
      {ok && <ZenithType W={W} H={H} x={kind === 'banner-x'} />}
    </AbsoluteFill>
  );
};

export const IdentityV3: React.FC<{kind: V3Kind}> = ({kind}) => {
  if (kind === 'banner' || kind === 'banner-x') return <Zenith kind={kind} />;
  const {width, height} = useVideoConfig();
  const ok = useFonts();
  if (kind === 'c2-editorial') return ok ? <Editorial /> : <AbsoluteFill style={{background: '#000'}} />;
  if (kind === 'c5-summit') return ok ? <Summit /> : <AbsoluteFill style={{background: '#000'}} />;
  return (
    <AbsoluteFill style={{backgroundColor: '#040507'}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 30, near: 0.05, far: 200, position: [0, 0, 5]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        {kind === 'profile' && <Profile />}
        {kind === 'c1-monolith' && <Monolith />}
        {kind === 'c3-ascent' && <Ascent />}
        {kind === 'c4-eclipse' && <Eclipse />}
        <Post p={{focus: 8, aperture: 0.00001, maxblur: 0.001, bloom: 0.35, bloomRadius: 0.4, threshold: 0.8, blurDir: [0, 0], flash: 0, fade: 0, ca: 0, t: 0, fadeCol: '#040507', grain: 0.006, vig: 0.32}} />
      </ThreeCanvas>
      {ok && <TypeOverlay kind={kind} />}
    </AbsoluteFill>
  );
};
