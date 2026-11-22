import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';
import {useThree} from '@react-three/fiber';
import {Post} from '../switching/Post';
import {hash} from '../morning/theme';
import CROWN from './crown.json';
import {B, CH, Setup, U, beamMat, extrude} from './TkSting';

/**
 * Static brand art: profile picture + channel banners. Real-time PBR 3D (chrome crown, obsidian
 * architecture, one Electric Blue accent) with crisp Outfit typography and the vector Tk♛ mark on top.
 */
export type ArtKind = 'avatar' | 'banner-yt' | 'banner-x';

let fontsReady = false;
const useOutfit = () => {
  const [ok, setOk] = useState(fontsReady);
  const [h] = useState(() => (fontsReady ? null : delayRender('outfit')));
  useEffect(() => {
    if (fontsReady) return;
    (async () => {
      for (const [w, f] of [['300', 'Outfit_300Light'], ['500', 'Outfit_500Medium'], ['700', 'Outfit_700Bold']]) {
        const ff = new FontFace('Outfit', `url(${staticFile(`fonts3d/${f}.ttf`)})`, {weight: w});
        await ff.load();
        document.fonts.add(ff);
      }
      fontsReady = true;
      setOk(true);
      if (h !== null) continueRender(h);
    })();
  }, [h]);
  return ok;
};

// backdrop: graphite radial glow fading to obsidian, so the chrome has something to read against
const backdropMat = (cx: number, cy: number, r: number) =>
  new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: {c: {value: new THREE.Vector2(cx, cy)}, r: {value: r}, a: {value: new THREE.Color('#3b4a66')}, b: {value: new THREE.Color('#05070b')}},
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec2 c; uniform float r; uniform vec3 a, b; varying vec2 vUv; void main(){ float d = length((vUv - c) * vec2(1.0, 1.0)) / r; vec3 col = mix(a, b, smoothstep(0.0, 1.0, d)); gl_FragColor = vec4(col * col * 1.6, 1.0); }`,
  });


// contrasty studio for true chrome: near-black room, a few hard softbox strips, one blue kicker
const ChromeEnv: React.FC<{k?: number}> = ({k = 1}) => {
  const {gl, scene} = useThree();
  useMemo(() => {
    const env = new THREE.Scene();
    env.background = new THREE.Color('#040507');
    const box = (c: string, i: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)}));
      m.position.set(...p);
      env.add(m);
    };
    box('#ffffff', 5.0, [0, 6, 1], [9, 0.1, 1.0]); // overhead strip
    box('#eef3ff', 3.2, [-6, 1.5, 3], [0.1, 4, 1.2]); // left vertical strip
    box('#eef3ff', 2.2, [6, 0.5, 4], [0.1, 3, 0.8]); // right vertical strip
    box('#e6edf8', 1.5, [0, 3.2, 7], [34, 4.4, 0.1]); // big front softbox (upper)
    box('#9aa6b8', 0.3, [0, -0.6, 7], [34, 3.0, 0.1]); // dim lower card → horizon line on the faces
    box('#ffffff', 4.0, [-6.2, 1.2, 6.5], [0.7, 6, 0.1]); // narrow hard strip for a crisp highlight band
    box('#1b2230', 1.0, [0, -5, 0], [20, 0.1, 20]); // graphite floor
    box(B.blue, 3.0, [5, 4, -4], [2.5, 0.25, 0.1]); // blue kicker
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(env, 0.01).texture;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = k;
  }, [gl, scene]);
  return null;
};

const Crown: React.FC<{position: [number, number, number]; rotation: [number, number, number]; scale?: number}> = ({position, rotation, scale = 1}) => {
  const geo = useMemo(() => {
    const parts = CROWN.crown.map((r) => extrude(r as number[][], 0.16, 0.014));
    return {spine: parts[0], band: parts[1], jewel: extrude(CROWN.jewel as number[][], 0.12, 0.03)};
  }, []);
  const m = useMemo(
    () => ({
      chrome: new THREE.MeshPhysicalMaterial({color: '#f2f6fc', metalness: 1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04}),
      jewel: new THREE.MeshPhysicalMaterial({color: B.blue, emissive: B.blue, emissiveIntensity: 0.55, metalness: 0.1, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0}),
    }),
    [],
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <group position={[0, -CH / 2, 0]}>
        <mesh geometry={geo.spine} material={m.chrome} castShadow />
        <mesh geometry={geo.band} material={m.chrome} castShadow />
        <mesh geometry={geo.jewel} material={m.jewel} />
      </group>
    </group>
  );
};

const Fins: React.FC<{count: number; spacing: number; z: number; y0?: number}> = ({count, spacing, z, y0 = -1.2}) => {
  const m = useMemo(
    () => ({
      fin: new THREE.MeshStandardMaterial({color: B.graphite, metalness: 0.55, roughness: 0.55}),
      edge: new THREE.MeshStandardMaterial({color: '#0d1018', emissive: B.silver, emissiveIntensity: 0.16, metalness: 0.5, roughness: 0.4}),
    }),
    [],
  );
  return (
    <>
      {new Array(count).fill(0).map((_, i) => {
        const h = 4 + hash(i * 3.3) * 3;
        const x = (i - (count - 1) / 2) * spacing;
        return (
          <group key={i} position={[x, y0 + h / 2, z - (i % 2) * 0.6]}>
            <mesh material={m.fin}>
              <boxGeometry args={[0.14, h, 0.8]} />
            </mesh>
            <mesh position={[0.071, 0, 0.26]} material={m.edge}>
              <boxGeometry args={[0.004, h, 0.012]} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

// pixel → world on the z=0 plane for a camera at (0, 0, d) looking down −z
const px2w = (px: number, py: number, W: number, H: number, d: number, fov: number) => {
  const visH = 2 * d * Math.tan(((fov / 2) * Math.PI) / 180);
  const visW = visH * (W / H);
  return [(px / W - 0.5) * visW, (0.5 - py / H) * visH] as const;
};

const Scene: React.FC<{kind: ArtKind}> = ({kind}) => {
  const {camera, size} = useThree();
  const W = size.width;
  const H = size.height;
  const fov = kind === 'avatar' ? 24 : 20;
  const d = kind === 'avatar' ? 4.1 : 6;
  camera.position.set(0, 0, d);
  camera.lookAt(0, 0, 0);
  (camera as THREE.PerspectiveCamera).fov = fov;
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();

  // where the crown sits, per format
  const crownPx: [number, number] = kind === 'avatar' ? [W / 2, H * 0.5] : kind === 'banner-yt' ? [W / 2 - 450, H / 2] : [W / 2 - 330, H / 2];
  const crownScale = kind === 'avatar' ? 1.0 : kind === 'banner-yt' ? 0.64 : 1.1;
  const [cx, cy] = px2w(crownPx[0], crownPx[1], W, H, d, fov);
  const back = useMemo(() => backdropMat(crownPx[0] / W, 1 - crownPx[1] / H, kind === 'avatar' ? 0.62 : 0.55), [kind, W, H, crownPx[0], crownPx[1]]);
  const beam = useMemo(() => {
    const b = beamMat(B.blue);
    b.uniforms.k.value = kind === 'avatar' ? 0.0 : 0.03;
    return b;
  }, [kind]);
  const visH = 2 * 9 * Math.tan(((fov / 2) * Math.PI) / 180);

  return (
    <>
      <ambientLight intensity={0.05} />
      <directionalLight position={[2.5, 4, 4]} intensity={1.5} color={'#e8effc'} />
      <rectAreaLight position={[cx, cy + 1.6, 2.4]} width={2.6} height={0.5} intensity={kind === 'avatar' ? 1.6 : 3.2} color={'#eef3ff'} onUpdate={(s) => s.lookAt(cx, cy, 0)} />
      {/* the one blue light: a rim from upper right behind the crown */}
      <pointLight position={[cx + 1.1, cy + 0.9, -0.8]} intensity={2.2} distance={3.2} color={B.blue} />

      {/* backdrop plane far behind, filling the frame */}
      <mesh position={[0, 0, -9]} material={back}>
        <planeGeometry args={[visH * 2 * (W / H) * 1.6, visH * 2 * 1.6]} />
      </mesh>
      {kind !== 'avatar' && <Fins count={kind === 'banner-yt' ? 22 : 16} spacing={0.75} z={-4.2} y0={-3.4} />}
      {kind !== 'avatar' && (
        <mesh position={[cx + 0.9, cy + 2.4, -2.6]} rotation={[0, 0, 0.35]} material={beam}>
          <cylinderGeometry args={[0.05, 1.0, 6, 48, 1, true]} />
        </mesh>
      )}
      <Crown position={[cx, cy, 0]} rotation={[0.12, -0.38 + Math.atan2(-cx, d), 0]} scale={crownScale} />
    </>
  );
};

const Typo: React.FC<{kind: ArtKind}> = ({kind}) => {
  const {width: W, height: H} = useVideoConfig();
  if (kind === 'avatar') return null;
  const yt = kind === 'banner-yt';
  const left = yt ? W / 2 - 175 : W / 2 - 110;
  const nameSize = yt ? 56 : 52;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left, top: H / 2, transform: 'translateY(-50%)', fontFamily: 'Outfit', color: B.silver}}>
        <Img src={staticFile('brand/tk-wordmark-silver-blue.svg')} style={{height: yt ? 46 : 34, display: 'block', marginBottom: yt ? 22 : 14, marginLeft: -6}} />
        <div style={{fontWeight: 500, fontSize: nameSize, letterSpacing: '0.16em', lineHeight: 1, whiteSpace: 'nowrap'}}>MILLIONAIRE HABITS OS</div>
        <div style={{position: 'relative', height: 2, marginTop: yt ? 26 : 18, marginBottom: yt ? 22 : 16, background: 'rgba(217,227,242,0.28)'}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: yt ? 90 : 64, height: 2, background: B.blue}} />
        </div>
        <div style={{fontWeight: 300, fontSize: yt ? 20 : 18.5, letterSpacing: '0.32em', opacity: 0.85, whiteSpace: 'nowrap'}}>DESIGN YOUR MIND. MASTER YOUR EXECUTION.</div>
      </div>
    </AbsoluteFill>
  );
};

export const BrandArt: React.FC<{kind: ArtKind}> = ({kind}) => {
  const {width, height} = useVideoConfig();
  const ok = useOutfit();
  return (
    <AbsoluteFill style={{backgroundColor: B.obsidian}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 22, near: 0.05, far: 80, position: [0, 0, 5]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <Setup />
        <ChromeEnv k={kind === 'avatar' ? 1 : 1.7} />
        <Scene kind={kind} />
        <Post p={{focus: kind === 'avatar' ? 4.1 : 6, aperture: 0.0004, maxblur: 0.004, bloom: 0.22, bloomRadius: 0.3, threshold: 0.94, blurDir: [0, 0], flash: 0, fade: 0, ca: 0.0002, t: 0, fadeCol: B.obsidian, grain: 0.006, vig: kind === 'avatar' ? 0.2 : 0.3}} />
      </ThreeCanvas>
      {ok && <Typo kind={kind} />}
    </AbsoluteFill>
  );
};
