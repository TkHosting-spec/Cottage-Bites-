import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {Post} from '../switching/Post';
import SEAM from './seam.json';

/**
 * Tk♛ identity stills: the Seam symbol (profile picture) and the matching banner environment.
 * Real-time PBR (satin silver, emissive blue seam) on Obsidian; typography in Outfit.
 */
export const C = {obsidian: '#090B10', graphite: '#171D29', silver: '#D9E3F2', blue: '#397DFF'};
export type IdentityKind = 'profile' | 'banner' | 'banner-x';

let fontsOk = false;
const useFonts = () => {
  const [ok, setOk] = useState(fontsOk);
  const [h] = useState(() => (fontsOk ? null : delayRender('outfit')));
  useEffect(() => {
    if (fontsOk) return;
    (async () => {
      for (const [w, f] of [['300', 'Outfit_300Light'], ['500', 'Outfit_500Medium']]) {
        const ff = new FontFace('Outfit', `url(${staticFile(`fonts3d/${f}.ttf`)})`, {weight: w});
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

// ------------------------------------------------------------------ symbol geometry (1 unit = symbol width)
const [bx0, by0, bx1, by1] = SEAM.bounds as number[];
const SW = bx1 - bx0;
const SH = (by1 - by0) / SW; // symbol height in units
type Ring = {outer: number[][]; holes: number[][][]};
const toV = ([x, y]: number[]) => new THREE.Vector2((x - (bx0 + bx1) / 2) / SW, -(y - (by0 + by1) / 2) / SW);
const shape = (r: Ring) => {
  const s = new THREE.Shape(r.outer.map(toV));
  s.holes = r.holes.map((h) => new THREE.Path(h.map(toV)));
  return s;
};
const extrude = (rings: Ring[], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(rings.map(shape), {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: 5, curveSegments: 1});
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
};

// symmetric studio: a wide overhead softbox, mirrored side strips, and a graded front wall (bright → dark)
const Studio: React.FC<{k: number}> = ({k}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    RectAreaLightUniformsLib.init();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    const env = new THREE.Scene();
    env.background = new THREE.Color('#030406');
    const box = (c: string, i: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)}));
      m.position.set(...p);
      env.add(m);
    };
    box('#ffffff', 4.2, [0, 7, 0.5], [7, 0.1, 2.4]);
    box('#eaf0fa', 2.2, [-6.5, 2, 1.5], [0.1, 3.5, 1.4]);
    box('#eaf0fa', 2.2, [6.5, 2, 1.5], [0.1, 3.5, 1.4]);
    // graded front wall behind the camera: what the flat faces reflect, bright at the top fading down
    for (let i = 0; i < 10; i++) box('#dde6f4', 3.2 * Math.pow(1 - i / 10, 1.8), [0, 5.2 - i * 0.9, 7], [16, 0.9, 0.1]);
    // shine streaks: two narrow hard strips running diagonally across the front, so a bright highlight sweeps the metal
    for (const [x, r, k] of [[-1.6, 0.55, 2.5], [2.4, 0.55, 1.4]] as [number, number, number][]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 14, 0.1), new THREE.MeshBasicMaterial({color: new THREE.Color('#ffffff').multiplyScalar(k)}));
      m.position.set(x, 1.5, 6.9);
      m.rotation.z = r;
      env.add(m);
    }
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(env, 0.008).texture;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = k;
    scene.background = new THREE.Color(C.obsidian);
  }, [gl, scene, k]);
  return null;
};

const Symbol3D: React.FC<{position?: [number, number, number]; scale?: number; glow?: number; env?: number; tilt?: number}> = ({position = [0, 0, 0], scale = 1, glow = 0.85, env = 1, tilt = 0}) => {
  const geo = useMemo(
    () => ({halves: [extrude(SEAM.body as Ring[], 0.11, 0.005)], seam: extrude(SEAM.seam as Ring[], 0.06, 0)}),
    [],
  );
  const m = useMemo(
    () => ({
      silver: new THREE.MeshPhysicalMaterial({color: '#eef3fa', metalness: 1, roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: env}),
      seam: new THREE.MeshStandardMaterial({color: '#0a1430', emissive: C.blue, emissiveIntensity: glow, roughness: 0.3}),
    }),
    [glow, env],
  );
  return (
    <group position={position} scale={scale} rotation={[tilt, 0, 0]}>
      {geo.halves.map((g, i) => (
        <mesh key={i} geometry={g} material={m.silver} />
      ))}
      <mesh geometry={geo.seam} material={m.seam} position={[0, 0, -0.012]} />
    </group>
  );
};

// soft radial backdrop (graphite core → obsidian), drawn in display space
const backdrop = (cx: number, cy: number, r: number, core: string, aspect: number) =>
  new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {c: {value: new THREE.Vector2(cx, cy)}, r: {value: r}, a: {value: new THREE.Color(core)}, b: {value: new THREE.Color('#06080c')}, asp: {value: aspect}},
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec2 c; uniform float r, asp; uniform vec3 a, b; varying vec2 vUv; void main(){ float d = length((vUv - c) * vec2(asp, 1.0)) / r; vec3 col = mix(a, b, smoothstep(0.0, 1.0, d)); gl_FragColor = vec4(col * col * 1.5, 1.0); }`,
  });

// additive soft glow quad (gaussian falloff), used for the seam's light on the wall and floor
const glowMat = (color: string, k: number, sx: number, sy: number) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {col: {value: new THREE.Color(color)}, k: {value: k}, s: {value: new THREE.Vector2(sx, sy)}},
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 col; uniform float k; uniform vec2 s; varying vec2 vUv; void main(){ vec2 p = (vUv - 0.5) / s; float g = exp(-dot(p, p)); gl_FragColor = vec4(col * g * k, 1.0); }`,
  });


// quiet star layer (from the client's starfield), drawn additively so black = nothing
const useStars = (file: string) => {
  const [h] = useState(() => delayRender('stars ' + file));
  const [mat, setMat] = useState<THREE.MeshBasicMaterial | null>(null);
  useEffect(() => {
    new THREE.TextureLoader().load(
      staticFile(file),
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        setMat(new THREE.MeshBasicMaterial({map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false}));
        // let the scene re-render with the texture before the frame is captured
        requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)));
      },
      undefined,
      () => continueRender(h),
    );
  }, [file, h]);
  return mat;
};

// ------------------------------------------------------------------ profile picture scene
const ProfileScene: React.FC<{noSymbol?: boolean}> = ({noSymbol}) => {
  const {camera, size} = useThree();
  const fov = 30;
  const frac = 0.56; // symbol width as a fraction of the frame
  const d = 1 / frac / (2 * Math.tan(((fov / 2) * Math.PI) / 180));
  camera.position.set(0, d * 0.16, d);
  camera.lookAt(0, 0, 0);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  const back = useMemo(() => backdrop(0.5, 0.56, 0.6, '#3c4a64', size.width / size.height), [size.width, size.height]);
  const visH = 2 * (d + 6) * Math.tan(((fov / 2) * Math.PI) / 180);
  return (
    <>
      <Studio k={1.0} />
      <ambientLight intensity={0.04} />
      <rectAreaLight position={[0, 1.6, 1.4]} width={2.4} height={0.4} intensity={1.5} color={'#f2f6ff'} onUpdate={(s) => s.lookAt(0, 0, 0)} />
      <mesh position={[0, 0, -6]} material={back}>
        <planeGeometry args={[visH * 2, visH * 2]} />
      </mesh>
      {/* optical centre: the crown's mass sits low, so lift it slightly */}
      {!noSymbol && <Symbol3D position={[0, SH * 0.04, 0]} />}
    </>
  );
};

// ------------------------------------------------------------------ banner scene
const BannerScene: React.FC<{kind: IdentityKind; seamTopPx: number; seamEndPx: number; markPx: number; noSymbol?: boolean}> = ({kind, seamEndPx, noSymbol}) => {
  const {camera, size} = useThree();
  const W = size.width;
  const H = size.height;
  const fov = kind === 'banner' ? 26 : 20;
  const d = 9;
  camera.position.set(0, 0, d);
  camera.lookAt(0, 0, 0);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  const wallZ = -5;
  const mb = markBox(W, H, kind);
  const u0 = (2 * d * Math.tan(((fov / 2) * Math.PI) / 180)) / H; // world units per pixel at z = 0
  const tanH = Math.tan(((fov / 2) * Math.PI) / 180);
  const visHWall = 2 * (d - wallZ) * tanH;
  const visWWall = visHWall * (W / H);
  const yAt = (py: number) => (0.5 - py / H) * visHWall; // pixel row → wall y
  const floorY = -visHWall * 0.5 + visHWall * 0.12;
  const seamEnd = yAt(seamEndPx);
  const seamTop = visHWall * 0.5 + 0.2;
  const seamLen = seamTop - seamEnd;
  const m = useMemo(
    () => ({
      panel: new THREE.MeshPhysicalMaterial({color: '#1a202b', metalness: 0.8, roughness: 0.38}),
      joint: new THREE.MeshStandardMaterial({color: '#05070a', roughness: 0.9}),
      floor: new THREE.MeshPhysicalMaterial({color: '#07090d', metalness: 0.9, roughness: 0.3, envMapIntensity: 0.35}),
      seam: new THREE.MeshBasicMaterial({color: new THREE.Color(C.blue).multiplyScalar(2.2)}),
      seamFade: new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {col: {value: new THREE.Color(C.blue)}},
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
        // brightest just above the mark, fading out toward the top of the frame
        fragmentShader: `uniform vec3 col; varying vec2 vUv; void main(){ float a = pow(1.0 - vUv.y, 1.4) * 0.85 + 0.15; float e = smoothstep(0.0, 0.03, vUv.y); gl_FragColor = vec4(col * 1.8 * a * e, 1.0); }`,
      }),
    }),
    [],
  );
  const back = useMemo(() => backdrop(0.5, 0.62, 0.5, '#1c2433', W / H), [W, H]);

  const wallGlow = useMemo(() => glowMat(C.blue, 0.1, 0.025, 0.4), []);
  const floorGlow = useMemo(() => glowMat(C.blue, 0.07, 0.012, 0.3), []);
  // vertical architectural panels: wide, low contrast, recessed joints
  const panelW = 1.25;
  const n = Math.ceil(visWWall / panelW) + 4;
  return (
    <>
      <Studio k={0.7} />
      <ambientLight intensity={0.05} />
      <rectAreaLight position={[0, visHWall * 0.45, wallZ + 2.5]} width={visWWall * 0.6} height={0.5} intensity={3.2} color={'#dfe8f7'} onUpdate={(s) => s.lookAt(0, 0, wallZ)} />
      <mesh position={[0, 0, wallZ - 1]} material={back}>
        <planeGeometry args={[visWWall * 1.4, visHWall * 1.4]} />
      </mesh>
      {/* wall of brushed-graphite panels, split on the centre axis (the seam) */}
      {new Array(n).fill(0).map((_, i) => {
        const k = i - Math.floor(n / 2);
        if (k === 0) return null;
        const x = (k - Math.sign(k) * 0.5) * panelW + Math.sign(k) * 0.03;
        return (
          <mesh key={i} position={[x, 0, wallZ - Math.abs(k) * 0.0]} material={m.panel}>
            <boxGeometry args={[panelW - 0.035, visHWall * 1.3, 0.12]} />
          </mesh>
        );
      })}
      <mesh position={[0, 0, wallZ - 0.1]} material={m.joint}>
        <boxGeometry args={[0.07, visHWall * 1.3, 0.05]} />
      </mesh>
      {/* the polished 3D crown (same model and finish as the profile picture) */}
      <rectAreaLight position={[(mb.cx - W / 2) * u0, (H / 2 - mb.cy) * u0 + 1.2, 1.8]} width={1.6} height={0.25} intensity={6} color={'#f2f6ff'} onUpdate={(l) => l.lookAt((mb.cx - W / 2) * u0, (H / 2 - mb.cy) * u0, 0)} />
      {!noSymbol && <Symbol3D position={[(mb.cx - W / 2) * u0, (H / 2 - mb.cy) * u0, 0]} scale={mb.w * u0} glow={0.9} env={2.2} tilt={-0.16} />}
      {/* the seam of light, ending just above the mark */}
      <mesh position={[0, seamEnd + seamLen / 2, wallZ + 0.07]} material={m.seamFade}>
        <planeGeometry args={[0.022, seamLen]} />
      </mesh>
      <mesh position={[0, seamEnd + seamLen * 0.35, wallZ + 0.08]} material={wallGlow}>
        <planeGeometry args={[visWWall * 0.5, seamLen * 1.4]} />
      </mesh>
      {/* floor: dark brushed metal with the seam's faint reflection running toward us */}
      <mesh position={[0, floorY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.floor}>
        <planeGeometry args={[visWWall * 3, 30]} />
      </mesh>
      <mesh position={[0, floorY + 0.002, wallZ + 3]} rotation={[-Math.PI / 2, 0, 0]} material={floorGlow}>
        <planeGeometry args={[visWWall * 0.6, 8]} />
      </mesh>
    </>
  );
};

const BannerType: React.FC<{kind: IdentityKind}> = ({kind}) => {
  const {width: W, height: H} = useVideoConfig();
  const yt = kind === 'banner';
  const L = yt
    ? {mark: 70, gap1: 30, name: 64, gap2: 28, tag: 27, track: 0.2}
    : {mark: 44, gap1: 18, name: 44, gap2: 17, tag: 18, track: 0.2};
  const block = L.mark + L.gap1 + L.name + L.gap2 + L.tag;
  const top = H / 2 - block / 2;
  return (
    <AbsoluteFill style={{fontFamily: 'Outfit', color: C.silver}}>
      <div style={{position: 'absolute', top: top + L.mark + L.gap1, width: '100%', textAlign: 'center', fontWeight: 500, fontSize: L.name, lineHeight: 1, letterSpacing: `${L.track}em`, paddingLeft: `${L.track}em`, whiteSpace: 'nowrap'}}>
        MILLIONAIRE HABITS OS
      </div>
      <div style={{position: 'absolute', top: top + L.mark + L.gap1 + L.name + L.gap2, width: '100%', textAlign: 'center', fontWeight: 500, fontSize: L.tag, lineHeight: 1, letterSpacing: '0.32em', paddingLeft: '0.32em', opacity: 0.96, textShadow: '0 0 12px rgba(0,0,0,0.9)', whiteSpace: 'nowrap'}}>
        ENGINEER YOUR OWN GREATNESS.
      </div>
    </AbsoluteFill>
  );
};

const markBox = (W: number, H: number, kind: IdentityKind) => {
  const yt = kind === 'banner';
  const L = yt ? {mark: 70, gap1: 30, name: 64, gap2: 28, tag: 27} : {mark: 44, gap1: 18, name: 44, gap2: 17, tag: 18};
  const block = L.mark + L.gap1 + L.name + L.gap2 + L.tag;
  const top = H / 2 - block / 2;
  const size = (L.mark * 100) / 48;
  const left = W / 2 - size / 2;
  const imgTop = top - size * 0.26;
  return {cx: left + (size * (bx0 + bx1)) / 2 / 100, cy: imgTop + (size * (by0 + by1)) / 2 / 100, w: (size * SW) / 100};
};

export const Identity: React.FC<{kind: IdentityKind; noSymbol?: boolean}> = ({kind, noSymbol = false}) => {
  const {width, height} = useVideoConfig();
  const ok = useFonts();
  const yt = kind === 'banner';
  const markH = yt ? 70 : 44;
  const block = yt ? 70 + 30 + 64 + 28 + 27 : 44 + 18 + 44 + 17 + 18;
  const seamEndPx = height / 2 - block / 2 - markH * 0.55;
  return (
    <AbsoluteFill style={{backgroundColor: C.obsidian}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 20, near: 0.05, far: 100, position: [0, 0, 5]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        {kind === 'profile' ? <ProfileScene noSymbol={noSymbol} /> : <BannerScene kind={kind} seamTopPx={0} seamEndPx={seamEndPx} markPx={markH} noSymbol={noSymbol} />}
        <Post p={{focus: 5, aperture: 0.00001, maxblur: 0.001, bloom: kind === 'profile' ? 0.14 : 0.4, bloomRadius: 0.25, threshold: kind === 'profile' ? 0.97 : 0.82, blurDir: [0, 0], flash: 0, fade: 0, ca: 0, t: 0, fadeCol: C.obsidian, grain: 0.004, vig: 0.22}} />
      </ThreeCanvas>
      {ok && kind !== 'profile' && <BannerType kind={kind} />}
    </AbsoluteFill>
  );
};
