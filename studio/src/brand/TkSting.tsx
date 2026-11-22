import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {E, kf, prog, hash} from '../morning/theme';
import {FONTS, Type3D} from '../switching/Type3D';
import {Post} from '../switching/Post';
import CROWN from './crown.json';

/**
 * Tk♛ opening sting: a chrome crown assembles in an obsidian architectural space, its Electric Blue
 * jewel locks in, then the Tk♛ wordmark and MILLIONAIRE HABITS OS resolve. Master palette only.
 * Every value is a function of time t (seconds), so it renders identically at any frame rate.
 */
export const B = {obsidian: '#090B10', graphite: '#171D29', silver: '#D9E3F2', blue: '#397DFF'};
export const STING_DURATION = 4.2;
const LOCK = 1.7; // the moment the jewel locks into the crown
const FONT_FILES = {
  light: 'fonts3d/Outfit_300Light.ttf',
  medium: 'fonts3d/Outfit_500Medium.ttf',
  bold: 'fonts3d/Outfit_700Bold.ttf',
  heavy: 'fonts3d/Outfit_800ExtraBold.ttf',
};

let ready = false;
const useAssets = () => {
  const [ok, setOk] = useState(ready);
  const [h] = useState(() => (ready ? null : delayRender('brand assets')));
  useEffect(() => {
    if (ready) return;
    (async () => {
      const ttf = new TTFLoader();
      for (const [k, f] of Object.entries(FONT_FILES)) {
        if (FONTS[k]) continue;
        const buf = await (await fetch(staticFile(f))).arrayBuffer();
        FONTS[k] = new Font(ttf.parse(buf) as never);
      }
      ready = true;
      setOk(true);
      if (h !== null) continueRender(h);
    })();
  }, [h]);
  return ok;
};

// ------------------------------------------------------------------ geometry
export const U = 1 / 120; // construction unit → metres (crown is 1 m wide)
export const CH = CROWN.height * U;
const toShape = (ring: number[][]) => {
  const s = new THREE.Shape();
  ring.forEach(([x, y], i) => (i ? s.lineTo(x * U - 0.5, CH - y * U) : s.moveTo(x * U - 0.5, CH - y * U)));
  return s;
};
export const extrude = (ring: number[][], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(toShape(ring), {depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 4, curveSegments: 1});
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
};

const glyphAdv = (font: string, ch: string, size: number) => {
  const d = (FONTS[font] as unknown as {data: {glyphs: Record<string, {ha: number}>; resolution: number}}).data;
  return ((d.glyphs[ch]?.ha ?? 500) * size) / d.resolution;
};

/** Lockup layout + camera distance over time (fonts must be loaded). */
const layout = (aspect: number) => {
  const size = CH / 0.74 / 0.7; // cap height = crown height / 0.74 ; Outfit cap height = 0.7 em
  const tkW = glyphAdv('bold', 'T', size) + glyphAdv('bold', 'k', size) - 0.035 * size;
  const gap = 0.09 * size;
  const total = tkW + gap + 1.0;
  const tanH = Math.tan((15 * Math.PI) / 180);
  const dist = (w: number) => w / (2 * tanH * aspect); // distance at which width w fills the frame
  const far = Math.max(dist(total / 0.86), 3.0);
  const hero = Math.max(dist(1.0 / 0.72), 1.9);
  const camZ = (t: number) => kf(t, [0, 1.3, 1.85, 2.65, STING_DURATION], [hero * 0.62, hero * 0.95, hero, far, far * 0.94], E.inOut);
  return {size, tkW, gap, total, camZ};
};

// ------------------------------------------------------------------ scene setup: neutral studio reflections + blue accent strips
export const Setup: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    RectAreaLightUniformsLib.init();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const env = new RoomEnvironment() as unknown as THREE.Scene;
    const box = (c: string, i: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)}));
      m.position.set(...p);
      env.add(m);
    };
    box(B.silver, 3.0, [0, 7, -1], [10, 0.1, 1.2]);
    box(B.blue, 2.0, [4, 1.0, -6], [3, 0.12, 0.1]);
    box(B.blue, 1.6, [-5, 3.5, -4], [0.1, 2.5, 0.3]);
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(env, 0.015).texture;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = 0.75;
    scene.background = new THREE.Color(B.obsidian);
    scene.fog = new THREE.FogExp2(B.obsidian, 0.06);
  }, [gl, scene]);
  return null;
};

// volumetric light shaft: additive cone with soft falloff along its length and to its edges
export const beamMat = (color: string) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {col: {value: new THREE.Color(color)}, k: {value: 0}},
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float k; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 1.6); float along = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y)); gl_FragColor = vec4(col * edge * along * k, 1.0); }`,
  });

// ------------------------------------------------------------------ the world
const World: React.FC<{t: number; aspect: number}> = ({t, aspect}) => {
  const {camera} = useThree();
  const geo = useMemo(() => {
    const parts = CROWN.crown.map((r) => extrude(r as number[][], 0.16, 0.014));
    const jewel = extrude(CROWN.jewel as number[][], 0.12, 0.03);
    return {spine: parts[0], band: parts[1], jewel};
  }, []);
  const mats = useMemo(
    () => ({
      chrome: new THREE.MeshPhysicalMaterial({color: '#e8eef8', metalness: 1, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05}),
      brushed: new THREE.MeshPhysicalMaterial({color: '#a9b4c6', metalness: 1, roughness: 0.38}),
      jewel: new THREE.MeshPhysicalMaterial({color: B.blue, emissive: B.blue, emissiveIntensity: 0, metalness: 0.1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0}),
      floor: new THREE.MeshPhysicalMaterial({color: '#06080c', metalness: 0.85, roughness: 0.28, clearcoat: 0, envMapIntensity: 0.06}),
      fin: new THREE.MeshStandardMaterial({color: B.graphite, metalness: 0.55, roughness: 0.55}),
      finEdge: new THREE.MeshStandardMaterial({color: '#0d1018', emissive: B.silver, emissiveIntensity: 0.18, metalness: 0.5, roughness: 0.4}),
      ring: new THREE.MeshBasicMaterial({color: B.blue, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false}),
    }),
    [],
  );
  const beam = useMemo(() => beamMat(B.blue), []);
  const beamSilver = useMemo(() => beamMat('#9fb4d8'), []);
  const fins = useMemo(() => new Array(14).fill(0).map((_, i) => ({x: (i - 6.5) * 0.85, h: 3.2 + hash(i * 3.3) * 2.6, z: -3.4 - (i % 2) * 0.7})), []);

  // ---- choreography (seconds)
  const bandIn = prog(t, 0.15, 1.15, E.out); // band glides in from screen right
  const spineIn = prog(t, 0.45, 1.45, E.out); // spine rises and rotates up into place
  const jewelDrop = prog(t, 1.38, LOCK, E.in); // jewel falls and locks in
  const settle = t > LOCK ? Math.exp(-(t - LOCK) * 9) * Math.sin((t - LOCK) * 38) * 0.035 : 0; // damped bounce
  const pulse = t > LOCK ? Math.exp(-(t - LOCK) * 3.2) : 0;
  const wordIn = 2.4;
  const nameIn = 2.95;
  const tagIn = 3.25;

  // ---- layout: Tk + crown as one wordmark, centred; the crown starts as the centred hero and slides to its seat
  const {size, tkW, gap, total, camZ} = layout(aspect);
  const x0 = -total / 2;
  const crownX = x0 + tkW + gap + 0.5;
  const seat = prog(t, 1.85, 2.6, E.inOut);
  const cx = crownX * seat;
  const cy = 1.05;

  // ---- camera: low macro pass → front on the crown → pull back to the full lockup → slow push
  camera.position.set(kf(t, [0, 1.3, 1.85, 2.65], [0.55, 0.12, 0, 0], E.inOut), kf(t, [0, 1.3, 1.85, 2.65], [0.75, 1.0, 1.1, 1.0], E.inOut), camZ(t));
  camera.lookAt(kf(t, [0, 1.3, 1.85], [0.1, 0, 0], E.inOut), kf(t, [0, 1.3, 1.85, 2.65], [0.98, 1.06, 1.06, 0.9], E.inOut), 0);
  (camera as THREE.PerspectiveCamera).fov = 30;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();

  // ---- light: a specular sweep crosses the chrome after the lock; the jewel pulses once
  const sweep = prog(t, 1.75, 2.9, E.inOut);
  mats.jewel.emissiveIntensity = 0.25 + pulse * 0.9;
  mats.ring.opacity = pulse * 0.9;
  const ringS = 0.2 + (1 - Math.exp(-Math.max(0, t - LOCK) * 4)) * 2.4;
  beam.uniforms.k.value = 0.035 * prog(t, 0.0, 0.9, E.outSoft) * (1 - 0.6 * prog(t, 2.2, 3.2));
  beamSilver.uniforms.k.value = 0.02 * prog(t, 0.3, 1.2, E.outSoft);

  return (
    <>
      <ambientLight intensity={0.06} />
      <directionalLight position={[2.5, 5, 3]} intensity={1.6} color={'#e6eefc'} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <rectAreaLight position={[-3 + sweep * 6, 2.2, 2.2]} width={0.5} height={3.5} intensity={18 * (sweep > 0 && sweep < 1 ? 1 : 0.25)} color={'#ffffff'} onUpdate={(s) => s.lookAt(0, 1, 0)} />
      <rectAreaLight position={[0, 2.6, 3.2]} width={3.5} height={0.6} intensity={4.5} color={'#eaf1ff'} onUpdate={(s) => s.lookAt(0, 0.9, 0)} />
      <pointLight position={[cx, cy + 0.35, 0.35]} intensity={pulse * 1.2 + 0.1} distance={2} color={B.blue} />
      <spotLight position={[0, 5.5, -1.2]} angle={0.32} penumbra={0.9} intensity={22} distance={10} color={'#cfdcf5'} target-position={[0, 0, 0]} />

      {/* floor: polished obsidian, stepped brushed-metal plinth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mats.floor}>
        <planeGeometry args={[40, 40]} />
      </mesh>
      <mesh position={[0, 0.06, 0]} receiveShadow castShadow material={mats.brushed}>
        <cylinderGeometry args={[1.25, 1.3, 0.12, 96]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} receiveShadow castShadow material={mats.fin}>
        <cylinderGeometry args={[0.95, 0.98, 0.06, 96]} />
      </mesh>
      {/* architecture: graphite fins receding into fog, each with a lit silver edge */}
      {fins.map((f, i) => (
        <group key={i} position={[f.x, f.h / 2, f.z]}>
          <mesh material={mats.fin} castShadow receiveShadow>
            <boxGeometry args={[0.16, f.h, 0.9]} />
          </mesh>
          <mesh position={[0.081, 0, 0.3]} material={mats.finEdge}>
            <boxGeometry args={[0.004, f.h, 0.015]} />
          </mesh>
        </group>
      ))}
      {/* volumetric shafts: one blue, one silver */}
      <mesh position={[0.9, 3.2, -1.6]} rotation={[0, 0, 0.32]} material={beam}>
        <cylinderGeometry args={[0.05, 1.1, 6.4, 48, 1, true]} />
      </mesh>
      <mesh position={[-1.3, 3.0, -2.2]} rotation={[0, 0, -0.22]} material={beamSilver}>
        <cylinderGeometry args={[0.04, 0.9, 6, 48, 1, true]} />
      </mesh>

      {/* the crown */}
      <group position={[cx, cy - CH / 2, 0]} rotation={[0, Math.sin(t * 0.6) * 0.04 * (1 - seat), 0]}>
        <group position={[(1 - bandIn) * 2.6, 0, 0]} rotation={[0, (1 - bandIn) * -0.9, 0]}>
          <mesh geometry={geo.band} material={mats.chrome} castShadow />
        </group>
        <group position={[0, -(1 - spineIn) * 0.9, -(1 - spineIn) * 0.4]} rotation={[(1 - spineIn) * 1.25, 0, 0]}>
          <mesh geometry={geo.spine} material={mats.chrome} castShadow />
        </group>
        <group position={[0, (1 - jewelDrop) * 1.6 + settle, 0]} rotation={[0, (1 - jewelDrop) * 4, 0]} visible={t > 1.36}>
          <mesh geometry={geo.jewel} material={mats.jewel} />
        </group>
        <mesh position={[0, CH - 43.5 * U, 0.02]} scale={ringS} material={mats.ring} visible={t > LOCK && pulse > 0.02}>
          <torusGeometry args={[0.12, 0.0035, 8, 96]} />
        </mesh>
      </group>

      {/* Tk: chrome letters assemble from depth into the wordmark */}
      <group position={[x0, cy - CH / 2, 0]}>
        <Type3D t={t} at={wordIn} text="Tk" font="bold" size={size} depth={0.16} color={'#e8eef8'} emissive={'#000000'} emissiveIntensity={0} metal={1} rough={0.1} mode="rise" stagger={0.12} tracking={-0.035} seed={7} maxWidth={100} />
      </group>
      {/* brand line, hairline rule with the blue accent, tagline */}
      <group position={[0, cy - CH / 2 - 0.34, 0]}>
        <Type3D t={t} at={nameIn} text="MILLIONAIRE HABITS OS" font="medium" size={0.135} depth={0.012} color={B.silver} emissive={B.silver} emissiveIntensity={0.25} metal={0.6} rough={0.3} align="center" mode="rise" stagger={0.022} tracking={0.18} maxWidth={total} />
      </group>
      <mesh position={[0, cy - CH / 2 - 0.43, 0]} scale={[Math.max(0.0001, total * prog(t, nameIn + 0.1, nameIn + 0.8, E.out)), 1, 1]} material={mats.finEdge}>
        <boxGeometry args={[1, 0.003, 0.003]} />
      </mesh>
      <mesh position={[-total / 2 + 0.06, cy - CH / 2 - 0.43, 0.002]} scale={[Math.max(0.0001, 0.12 * prog(t, nameIn + 0.3, nameIn + 0.8, E.out)), 1, 1]} material={mats.jewel}>
        <boxGeometry args={[1, 0.005, 0.004]} />
      </mesh>
      <group position={[0, cy - CH / 2 - 0.52, 0]}>
        <Type3D t={t} at={tagIn} text="DESIGN YOUR MIND. MASTER YOUR EXECUTION." font="light" size={0.058} depth={0.004} color={B.silver} emissive={B.silver} emissiveIntensity={0.35} metal={0.2} rough={0.5} align="center" mode="rise" stagger={0.008} tracking={0.3} maxWidth={total * 0.92} />
      </group>
    </>
  );
};

export const TkSting: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const ok = useAssets();
  const aspect = width / height;
  const flash = t > LOCK ? Math.exp(-(t - LOCK) * 14) * 0.18 : 0;
  const fade = Math.max(1 - prog(t, 0, 0.35, E.outSoft), prog(t, STING_DURATION - 0.35, STING_DURATION, E.in));
  const focus = ok ? layout(aspect).camZ(t) : 3;
  return (
    <AbsoluteFill style={{backgroundColor: B.obsidian}}>
      {ok && (
        <ThreeCanvas width={width} height={height} camera={{fov: 30, near: 0.05, far: 80, position: [0, 1, 3]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
          <Setup />
          <World t={t} aspect={aspect} />
          <Post p={{focus, aperture: kf(t, [0, 1.3, 2.2], [0.006, 0.003, 0.0012]), maxblur: 0.012, bloom: 0.35 + flash, bloomRadius: 0.35, threshold: 0.9, blurDir: [0, 0], flash, flashCol: '#cfe0ff', fade, ca: 0.0004, t, fadeCol: B.obsidian, grain: 0.008, vig: 0.28}} />
        </ThreeCanvas>
      )}
      {withAudio && <Audio src={staticFile('audio/tk-sting.wav')} />}
    </AbsoluteFill>
  );
};
