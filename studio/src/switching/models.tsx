import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {P, clamp, hash, lerp} from './theme';
import {noiseTexture} from './textures';

// ---------------------------------------------------------------- materials (shared, built once)
let M: ReturnType<typeof buildMaterials> | null = null;
const buildMaterials = () => {
  const rough = noiseTexture(256, 3, 3, 0.25, 0.55);
  const brushed = noiseTexture(256, 7, 40, 0.18, 0.42, 1);
  const grain = noiseTexture(256, 11, 9, 0.35, 0.7, 1);
  rough.repeat.set(6, 6);
  grain.repeat.set(2, 1);
  return {
    floor: new THREE.MeshPhysicalMaterial({color: '#100c2c', roughness: 0.45, roughnessMap: rough, metalness: 0.1, clearcoat: 0.55, clearcoatRoughness: 0.25}),
    crackSide: new THREE.MeshStandardMaterial({color: '#140c30', emissive: P.violet, emissiveIntensity: 0.6, roughness: 0.6}),
    desk: new THREE.MeshPhysicalMaterial({color: '#221a3e', roughness: 0.42, roughnessMap: grain, metalness: 0.0, clearcoat: 0.7, clearcoatRoughness: 0.18}),
    deskEdge: new THREE.MeshStandardMaterial({color: '#0d0a1e', roughness: 0.5}),
    alu: new THREE.MeshPhysicalMaterial({color: '#bab5cc', metalness: 1, roughness: 0.32, roughnessMap: brushed}),
    darkAlu: new THREE.MeshPhysicalMaterial({color: '#2b2840', metalness: 1, roughness: 0.38, roughnessMap: brushed}),
    blackGlass: new THREE.MeshPhysicalMaterial({color: '#040409', metalness: 0.2, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.04}),
    ceramic: new THREE.MeshPhysicalMaterial({color: '#e7e1f3', roughness: 0.32, clearcoat: 0.6}),
    coffee: new THREE.MeshPhysicalMaterial({color: '#1a0e08', roughness: 0.08, clearcoat: 1}),
    keycap: new THREE.MeshPhysicalMaterial({color: '#1b1834', roughness: 0.55, sheen: 0.3, sheenColor: new THREE.Color('#5a4fa8')}),
    keyAccent: new THREE.MeshPhysicalMaterial({color: P.plum, roughness: 0.5}),
    fabric: new THREE.MeshPhysicalMaterial({color: '#262043', roughness: 0.85, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8f7fd8')}),
    skin: new THREE.MeshPhysicalMaterial({color: '#6e5560', roughness: 0.55, sheen: 0.4, sheenColor: new THREE.Color('#ffb5c0'), clearcoat: 0.08}),
    hair: new THREE.MeshPhysicalMaterial({color: '#0f0b18', roughness: 0.5, sheen: 1, sheenColor: new THREE.Color('#6a5ab8')}),
    chair: new THREE.MeshPhysicalMaterial({color: '#141126', roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color('#4e4396')}),
    notebook: new THREE.MeshPhysicalMaterial({color: P.plum, roughness: 0.75, sheen: 0.5, sheenColor: new THREE.Color(P.pink)}),
    paper: new THREE.MeshStandardMaterial({color: '#e9e4f2', roughness: 0.9}),
    wall: new THREE.MeshPhysicalMaterial({color: '#0b0924', roughness: 0.6, roughnessMap: rough, metalness: 0.15}),
    strip: new THREE.MeshStandardMaterial({color: '#000', emissive: P.violet2, emissiveIntensity: 2.2}),
    stripPink: new THREE.MeshStandardMaterial({color: '#000', emissive: P.pink, emissiveIntensity: 2.0}),
    chamberGlass: new THREE.MeshPhysicalMaterial({color: '#cfc4ff', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.07, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false}),
    chamberEdge: new THREE.MeshStandardMaterial({color: '#000', emissive: P.lavender, emissiveIntensity: 0.5}),
    block: new THREE.MeshPhysicalMaterial({color: '#4a3aa0', roughness: 0.28, metalness: 0.25, clearcoat: 0.9, emissive: P.violet, emissiveIntensity: 0.35}),
    blockTop: new THREE.MeshPhysicalMaterial({color: P.lavender, roughness: 0.25, metalness: 0.1, emissive: P.violet2, emissiveIntensity: 0.4}),
  };
};
export const mats = () => (M ??= buildMaterials());

const rbox = (w: number, h: number, d: number, r: number, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, r);

// ---------------------------------------------------------------- desk
export const DESK = {top: 0.74, w: 1.6, d: 0.78};
export const Desk: React.FC = () => {
  const m = mats();
  const top = useMemo(() => rbox(DESK.w, 0.045, DESK.d, 0.012), []);
  const leg = useMemo(() => rbox(0.05, DESK.top - 0.045, 0.6, 0.01), []);
  return (
    <group>
      <mesh geometry={top} material={m.desk} position={[0, DESK.top - 0.022, 0]} castShadow receiveShadow />
      <mesh geometry={leg} material={m.darkAlu} position={[-DESK.w / 2 + 0.08, (DESK.top - 0.045) / 2, 0]} castShadow />
      <mesh geometry={leg} material={m.darkAlu} position={[DESK.w / 2 - 0.08, (DESK.top - 0.045) / 2, 0]} castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- monitor
export const MON = {x: 0, y: 1.1, z: -0.24, w: 0.66, h: 0.39};
export const Monitor: React.FC<{tex: THREE.Texture; glow?: number}> = ({tex, glow = 1.5}) => {
  const m = mats();
  const screenMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#000', emissive: '#fff', emissiveMap: tex, roughness: 0.25, metalness: 0}), [tex]);
  screenMat.emissiveIntensity = glow;
  const body = useMemo(() => rbox(MON.w + 0.024, MON.h + 0.024, 0.022, 0.008), []);
  const back = useMemo(() => rbox(MON.w * 0.7, MON.h * 0.6, 0.05, 0.02), []);
  return (
    <group position={[MON.x, MON.y, MON.z]}>
      <mesh geometry={body} material={m.blackGlass} castShadow />
      <mesh geometry={back} material={m.alu} position={[0, -0.02, -0.03]} castShadow />
      <mesh material={screenMat} position={[0, 0, 0.0115]}>
        <planeGeometry args={[MON.w, MON.h]} />
      </mesh>
      {/* stand */}
      <mesh material={m.alu} position={[0, -0.24, -0.07]} rotation={[-0.12, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.36, 0.02]} />
      </mesh>
      <mesh geometry={useMemo(() => rbox(0.26, 0.012, 0.2, 0.005), [])} material={m.alu} position={[0, MON.y * -1 + DESK.top + 0.006 + 0, -0.06]} castShadow receiveShadow />
    </group>
  );
};

// ---------------------------------------------------------------- keyboard: 70 instanced keycaps that actually press
export const KB = {x: -0.02, z: 0.1};
export const Keyboard: React.FC<{t: number; typing: number}> = ({t, typing}) => {
  const m = mats();
  const base = useMemo(() => rbox(0.44, 0.016, 0.15, 0.006), []);
  const cap = useMemo(() => rbox(0.0255, 0.008, 0.0255, 0.004, 2), []);
  const inst = useMemo(() => {
    const im = new THREE.InstancedMesh(cap, m.keycap, 70);
    im.castShadow = true;
    return im;
  }, [cap, m]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  let k = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      const id = r * 14 + c;
      // typing: a key goes down when its hashed schedule fires
      const beat = Math.floor(t * 11 + hash(id) * 50);
      const local = t * 11 + hash(id) * 50 - beat;
      const pressed = typing > 0 && hash(beat * 1.7 + id * 0.37) > 0.9 ? Math.sin(Math.PI * clamp(local * 2.5)) : 0;
      dummy.position.set(-0.2 + c * 0.0305 + r * 0.004, 0.012 - pressed * 0.0035 * typing, -0.058 + r * 0.029);
      dummy.updateMatrix();
      inst.setMatrixAt(k++, dummy.matrix);
    }
  }
  inst.instanceMatrix.needsUpdate = true;
  return (
    <group position={[KB.x, DESK.top + 0.008, KB.z]}>
      <mesh geometry={base} material={m.darkAlu} castShadow receiveShadow />
      <primitive object={inst} />
    </group>
  );
};

// ---------------------------------------------------------------- phone
export const Phone: React.FC<{tex: THREE.Texture; glow: number}> = ({tex, glow}) => {
  const m = mats();
  const body = useMemo(() => rbox(0.074, 0.008, 0.155, 0.006), []);
  const screenMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#000', emissive: '#fff', emissiveMap: tex, roughness: 0.12}), [tex]);
  screenMat.emissiveIntensity = glow;
  return (
    <group>
      <mesh geometry={body} material={m.alu} castShadow />
      <mesh material={screenMat} position={[0, 0.0042, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.068, 0.149]} />
      </mesh>
      <mesh material={m.blackGlass} position={[0.018, -0.005, -0.055]}>
        <boxGeometry args={[0.026, 0.003, 0.026]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- mug, notebook
export const Mug: React.FC = () => {
  const m = mats();
  const geo = useMemo(() => {
    const pts = [0, 0.04, 0.042, 0.043, 0.044, 0.044, 0.04].map((r, i) => new THREE.Vector2(r, i * 0.016));
    pts.push(new THREE.Vector2(0.037, 0.096), new THREE.Vector2(0.036, 0.01), new THREE.Vector2(0, 0.012));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  return (
    <group>
      <mesh geometry={geo} material={m.ceramic} castShadow receiveShadow />
      <mesh material={m.coffee} position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.036, 32]} />
      </mesh>
      <mesh material={m.ceramic} position={[0.048, 0.05, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.024, 0.0065, 12, 24, Math.PI]} />
      </mesh>
    </group>
  );
};
export const Notebook: React.FC = () => {
  const m = mats();
  return (
    <group>
      <mesh geometry={useMemo(() => rbox(0.15, 0.014, 0.21, 0.004), [])} material={m.notebook} castShadow receiveShadow />
      <mesh material={m.paper} position={[0.004, 0, 0]}>
        <boxGeometry args={[0.146, 0.01, 0.204]} />
      </mesh>
      <mesh material={m.alu} position={[0.04, 0.009, 0.01]} rotation={[0, 0.5, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.0045, 0.0045, 0.14, 12]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- desk lamp with a volumetric beam
const beamVert = `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(normalMatrix*normal); vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const beamFrag = `uniform vec3 col; uniform float strength; uniform float time; uniform float len; varying vec3 vP; varying vec3 vN; varying vec3 vW;
float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
float n3(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){ vec3 V = normalize(cameraPosition - vW); float fr = pow(abs(dot(normalize(vN), V)), 1.6);
  float along = clamp(( -vP.y / len) + 0.5, 0.0, 1.0); float fall = (1.0 - along*0.75);
  float dust = 0.65 + 0.35*n3(vW*7.0 + vec3(0.0, time*0.12, time*0.05));
  gl_FragColor = vec4(col * strength * fr * fall * dust, 1.0); }`;
export const Lamp: React.FC<{t: number; on: number; color?: string; beamK?: number}> = ({t, on, color = '#cdbcff', beamK = 1}) => {
  const m = mats();
  const beam = useMemo(
    () => new THREE.ShaderMaterial({uniforms: {col: {value: new THREE.Color(color)}, strength: {value: 0.18}, time: {value: 0}, len: {value: 0.62}}, vertexShader: beamVert, fragmentShader: beamFrag, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide}),
    [color],
  );
  beam.uniforms.time.value = t;
  beam.uniforms.strength.value = 0.085 * on * beamK;
  // lamp geometry: base on desk at (-0.62, -0.26), head over the keyboard
  const head = new THREE.Vector3(-0.26, 1.33, -0.02);
  const elbow = new THREE.Vector3(-0.58, 1.22, -0.3);
  const baseP = new THREE.Vector3(-0.62, DESK.top + 0.015, -0.28);
  const seg = (a: THREE.Vector3, b: THREE.Vector3) => {
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const len = a.distanceTo(b);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return {mid, len, q};
  };
  const s1 = seg(baseP, elbow);
  const s2 = seg(elbow, head);
  return (
    <group>
      <mesh material={m.darkAlu} position={baseP} castShadow receiveShadow>
        <cylinderGeometry args={[0.075, 0.08, 0.018, 48]} />
      </mesh>
      <mesh material={m.alu} position={s1.mid} quaternion={s1.q} castShadow>
        <cylinderGeometry args={[0.008, 0.008, s1.len, 16]} />
      </mesh>
      <mesh material={m.alu} position={s2.mid} quaternion={s2.q} castShadow>
        <cylinderGeometry args={[0.008, 0.008, s2.len, 16]} />
      </mesh>
      <mesh material={m.darkAlu} position={elbow}>
        <sphereGeometry args={[0.016, 16, 16]} />
      </mesh>
      <group position={head} rotation={[0.25, 0, -0.18]}>
        <mesh material={m.darkAlu} castShadow>
          <cylinderGeometry args={[0.03, 0.07, 0.09, 40, 1, true]} />
        </mesh>
        <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.06, 32]} />
          <meshStandardMaterial color="#000" emissive={color} emissiveIntensity={3 * on * beamK} />
        </mesh>
        {/* volumetric cone */}
        <mesh material={beam} position={[0, -0.36, 0]}>
          <cylinderGeometry args={[0.06, 0.42, 0.62, 48, 1, true]} />
        </mesh>
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- chair + seated person (two-bone IK arms)
const limb = (a: THREE.Vector3, b: THREE.Vector3) => {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return {mid, len, q};
};
const ik = (sh: THREE.Vector3, hand: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3) => {
  const d = Math.min(hand.distanceTo(sh), l1 + l2 - 1e-4);
  const dir = hand.clone().sub(sh).normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const base = sh.clone().add(dir.clone().multiplyScalar(a));
  const side = pole.clone().sub(base);
  side.sub(dir.clone().multiplyScalar(side.dot(dir))).normalize();
  return base.add(side.multiplyScalar(h));
};
export type Pose = {typing: number; headYaw: number; headPitch: number; lean: number; reach: number; t: number; arms?: boolean};
export const Person: React.FC<{pose: Pose}> = ({pose}) => {
  const m = mats();
  const handGeo = useMemo(() => rbox(0.085, 0.03, 0.105, 0.013), []);
  const lean = pose.lean;
  const chest = new THREE.Vector3(0, 1.0 - 0.02 * lean, 0.6 - 0.07 * lean);
  const pelvis = new THREE.Vector3(0, 0.56, 0.7);
  const shL = chest.clone().add(new THREE.Vector3(-0.19, 0.0, 0.0));
  const shR = chest.clone().add(new THREE.Vector3(0.19, 0.0, 0.0));
  const tap = (s: number) => Math.max(0, Math.sin(pose.t * 13 + s)) * 0.008 * pose.typing;
  const handL = new THREE.Vector3(-0.12, DESK.top + 0.04 + tap(0), KB.z + 0.03);
  // right hand: on the keyboard, or reaching for the phone
  const kbR = new THREE.Vector3(0.1, DESK.top + 0.04 + tap(2), KB.z + 0.03);
  const phoneP = new THREE.Vector3(0.44, DESK.top + 0.04, 0.12);
  const handR = kbR.clone().lerp(phoneP, pose.reach);
  const elL = ik(shL, handL, 0.29, 0.27, new THREE.Vector3(-0.5, 0.6, 0.9));
  const elR = ik(shR, handR, 0.29, 0.27, new THREE.Vector3(0.5, 0.6, 0.9));
  const torso = limb(pelvis, chest);
  const neckTop = chest.clone().add(new THREE.Vector3(0, 0.13, -0.02));
  const head = neckTop.clone().add(new THREE.Vector3(0, 0.1, -0.01));
  const parts = [limb(shL, elL), limb(elL, handL), limb(shR, elR), limb(elR, handR)];
  const legs: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [-1, 1].map((s) => [new THREE.Vector3(0.09 * s, 0.52, 0.7), new THREE.Vector3(0.12 * s, 0.52, 0.28), new THREE.Vector3(0.13 * s, 0.06, 0.32)]);
  return (
    <group>
      {/* chair */}
      <mesh geometry={useMemo(() => rbox(0.5, 0.07, 0.48, 0.03), [])} material={m.chair} position={[0, 0.47, 0.72]} castShadow receiveShadow />
      <mesh geometry={useMemo(() => rbox(0.46, 0.62, 0.06, 0.03), [])} material={m.chair} position={[0, 0.86, 0.97]} rotation={[-0.1, 0, 0]} castShadow />
      <mesh material={m.darkAlu} position={[0, 0.24, 0.72]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.42, 16]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} material={m.darkAlu} position={[Math.cos((i / 5) * Math.PI * 2) * 0.16, 0.04, 0.72 + Math.sin((i / 5) * Math.PI * 2) * 0.16]} rotation={[0, -(i / 5) * Math.PI * 2, 0]} castShadow>
          <boxGeometry args={[0.32, 0.025, 0.035]} />
        </mesh>
      ))}
      {/* torso */}
      <mesh material={m.fabric} position={torso.mid} quaternion={torso.q} scale={[1.45, 1, 0.82]} castShadow>
        <capsuleGeometry args={[0.15, torso.len * 0.7, 8, 24]} />
      </mesh>
      <mesh material={m.fabric} position={chest.clone().add(new THREE.Vector3(0, -0.01, 0))} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.072, 0.3, 8, 20]} />
      </mesh>
      {/* neck + head */}
      <mesh material={m.skin} position={chest.clone().add(new THREE.Vector3(0, 0.08, -0.01))} castShadow>
        <cylinderGeometry args={[0.048, 0.055, 0.12, 20]} />
      </mesh>
      <group position={head} rotation={[pose.headPitch, pose.headYaw, 0]}>
        <mesh material={m.skin} scale={[0.92, 1.1, 1.0]} castShadow>
          <sphereGeometry args={[0.1, 48, 48]} />
        </mesh>
        <mesh material={m.hair} position={[0, 0.022, 0.012]} scale={[0.98, 1.0, 1.04]} castShadow>
          <sphereGeometry args={[0.1, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        </mesh>
        <mesh material={m.skin} position={[-0.092, -0.005, 0.0]} scale={[0.4, 0.7, 0.5]}>
          <sphereGeometry args={[0.03, 16, 16]} />
        </mesh>
        <mesh material={m.skin} position={[0.092, -0.005, 0.0]} scale={[0.4, 0.7, 0.5]}>
          <sphereGeometry args={[0.03, 16, 16]} />
        </mesh>
      </group>
      {/* arms */}
      {pose.arms !== false && parts.map((p, i) => (
        <mesh key={i} material={m.fabric} position={p.mid} quaternion={p.q} castShadow>
          <capsuleGeometry args={[i % 2 === 0 ? 0.045 : 0.038, p.len * 0.82, 6, 16]} />
        </mesh>
      ))}
      {pose.arms !== false && <mesh geometry={handGeo} material={m.skin} position={handL} rotation={[0.1, 0.25, 0]} castShadow />}
      {pose.arms !== false && <mesh geometry={handGeo} material={m.skin} position={handR} rotation={[0.1, -0.25, 0]} castShadow />}
      {/* legs */}
      {legs.map(([h, k, f], i) => {
        const a = limb(h, k);
        const b = limb(k, f);
        return (
          <group key={i}>
            <mesh material={m.fabric} position={a.mid} quaternion={a.q} castShadow>
              <capsuleGeometry args={[0.065, a.len * 0.85, 6, 16]} />
            </mesh>
            <mesh material={m.fabric} position={b.mid} quaternion={b.q} castShadow>
              <capsuleGeometry args={[0.05, b.len * 0.85, 6, 16]} />
            </mesh>
            <mesh material={m.chair} position={f.clone().add(new THREE.Vector3(0, -0.02, -0.05))} castShadow>
              <boxGeometry args={[0.09, 0.06, 0.24]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- the room: back wall of panels with light strips
export const Room: React.FC<{lights: number; pink: number}> = ({lights, pink}) => {
  const m = mats();
  m.strip.emissiveIntensity = 2.2 * lights;
  m.stripPink.emissiveIntensity = 2.0 * pink;
  const panel = useMemo(() => rbox(0.74, 3.4, 0.08, 0.01), []);
  return (
    <group>
      {new Array(9).fill(0).map((_, i) => (
        <group key={i} position={[-3.2 + i * 0.8, 1.6, -2.4]}>
          <mesh geometry={panel} material={m.wall} receiveShadow />
          {i % 2 === 1 && (
            <mesh material={i === 5 ? m.stripPink : m.strip} position={[0.385, 0, 0.03]}>
              <boxGeometry args={[0.02, 3.2, 0.02]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- floating app window (glass slab + live UI)
export const AppWindow: React.FC<{tex: THREE.Texture; w: number; h: number; opacity?: number; glow?: number}> = ({tex, w, h, opacity = 1, glow = 1.3}) => {
  const m = mats();
  const slab = useMemo(() => rbox(w + 0.02, h + 0.02, 0.012, 0.008), [w, h]);
  const face = useMemo(() => new THREE.MeshStandardMaterial({color: '#000', emissive: '#fff', emissiveMap: tex, transparent: true, roughness: 0.2}), [tex]);
  const glass = useMemo(() => (m.blackGlass.clone() as THREE.MeshPhysicalMaterial), [m]);
  face.opacity = opacity;
  face.emissiveIntensity = glow;
  glass.transparent = opacity < 1;
  glass.opacity = opacity;
  return (
    <group>
      <mesh geometry={slab} material={glass} castShadow={opacity > 0.5} />
      <mesh material={face} position={[0, 0, 0.0065]}>
        <planeGeometry args={[w, h]} />
      </mesh>
    </group>
  );
};

/** A notification card: thick plum glass tile with pink edge light. */
export const NoteCard: React.FC<{tex: THREE.Texture; s?: number}> = ({tex, s = 1}) => {
  const slab = useMemo(() => rbox(0.5, 0.13, 0.02, 0.03), []);
  const face = useMemo(() => new THREE.MeshStandardMaterial({color: '#000', emissive: '#fff', emissiveMap: tex, roughness: 0.2}), [tex]);
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({color: P.plum, roughness: 0.15, metalness: 0.1, clearcoat: 1, emissive: P.pink, emissiveIntensity: 0.15}), []);
  return (
    <group scale={s}>
      <mesh geometry={slab} material={body} castShadow />
      <mesh material={face} position={[0, 0, 0.0105]}>
        <planeGeometry args={[0.47, 0.11]} />
      </mesh>
    </group>
  );
};

export const lerp3 = (a: number[], b: number[], k: number) => a.map((v, i) => lerp(v, b[i], k)) as [number, number, number];
