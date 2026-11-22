import React, {useEffect, useMemo, useState} from 'react';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Font} from 'three/examples/jsm/loaders/FontLoader.js';
import {TTFLoader} from 'three/examples/jsm/loaders/TTFLoader.js';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {cameraAt} from './camera';
import {cellGeometry, voronoi} from './fracture';
import {AppWindow, DESK, Desk, Keyboard, Lamp, MON, Monitor, Mug, NoteCard, Notebook, Person, Phone, Room, mats} from './models';
import {Post} from './Post';
import {drawDocument, drawPhone, drawWindow, makeCanvasTex} from './textures';
import {E, FONT, P, clamp, hash, kf, lerp, noise, prog} from './theme';
import {FONTS, Type3D} from './Type3D';
import T from './timeline.json';

const S1 = T.s1;
const S2 = T.s2;
const S3 = T.s3;
const S4 = T.s4;
const S5 = T.s5;
const S6 = T.s6;

// ---------------------------------------------------------------- one-off asset loading (fonts for canvas UI + 3D type)
let loaded = false;
const useAssets = () => {
  const [ready, setReady] = useState(loaded);
  const [handle] = useState(() => (loaded ? null : delayRender('3D assets')));
  useEffect(() => {
    if (loaded) return;
    (async () => {
      const faces = [
        ['300', FONT.light],
        ['500', FONT.medium],
        ['700', FONT.bold],
        ['800', FONT.heavy],
      ];
      for (const [w, f] of faces) {
        const ff = new FontFace('Outfit', `url(${staticFile(f)})`, {weight: w});
        await ff.load();
        document.fonts.add(ff);
      }
      // 200 weight for the phone clock falls back to 300
      const ttf = new TTFLoader();
      for (const [k, f] of Object.entries(FONT)) {
        const buf = await (await fetch(staticFile(f))).arrayBuffer();
        FONTS[k] = new Font(ttf.parse(buf) as never);
      }
      loaded = true;
      setReady(true);
      if (handle !== null) continueRender(handle);
    })();
  }, [handle]);
  return ready;
};

// ---------------------------------------------------------------- environment + renderer setup
const Setup: React.FC = () => {
  const {gl, scene} = useThree();
  useMemo(() => {
    RectAreaLightUniformsLib.init();
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    // brand-coloured reflection environment: a dark studio with violet, lavender and pink softboxes
    const env = new THREE.Scene();
    env.background = new THREE.Color('#05041a');
    const box = (c: string, i: number, p: [number, number, number], s: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(...s), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i)}));
      m.position.set(...p);
      env.add(m);
    };
    box(P.lavender, 3.2, [0, 6, 0], [6, 0.1, 3]);
    box(P.violet2, 4, [-6, 2, 0], [0.1, 3, 6]);
    box(P.pink, 3, [6, 2.5, -2], [0.1, 2, 3]);
    box('#ffffff', 1.4, [0, 2, 6], [4, 2, 0.1]);
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(env, 0.02).texture;
    (scene as unknown as {environmentIntensity: number}).environmentIntensity = 0.32;
    scene.background = new THREE.Color(P.night);
    scene.fog = new THREE.FogExp2(P.night, 0.11);
  }, [gl, scene]);
  return null;
};

// ---------------------------------------------------------------- live UI textures
const useUI = () =>
  useMemo(() => {
    const doc = makeCanvasTex(1600, 946);
    const phone = makeCanvasTex(600, 1300);
    const card = makeCanvasTex(940, 220);
    const wins = new Array(8).fill(0).map(() => makeCanvasTex(640, 440));
    return {doc, phone, card, wins};
  }, []);

const drawCard = (ctx: CanvasRenderingContext2D, title: string, body: string) => {
  ctx.fillStyle = '#2a1430';
  ctx.fillRect(0, 0, 940, 220);
  ctx.fillStyle = P.pink;
  ctx.beginPath();
  ctx.arc(110, 110, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 58px Outfit';
  ctx.fillText(title, 200, 96);
  ctx.fillStyle = '#e6d4ee';
  ctx.font = '500 40px Outfit';
  ctx.fillText(body, 200, 160, 700);
};

// ---------------------------------------------------------------- fracture field (Scene 3–5)
const CELLS = voronoi(-4.2, -3.2, 4.2, 3.2, 54, 3.7);
const sepAt = (t: number) => {
  if (t < S3.split) return 0;
  if (t < S4.reform) return prog(t, S3.split, S3.split + 2.6, E.inOut) + 0.25 * prog(t, S3.shatter, S4.reform, E.out);
  if (t < S5.chamber) return lerp(1.25, 0.22, prog(t, S4.reform, S4.reform + 3.2, (x) => 1 - Math.pow(1 - x, 3)));
  return 0.22 * (1 - prog(t, S5.chamber, S5.chamber + 1.4, E.inOut));
};
const cellOffset = (i: number, sep: number, t: number) => {
  const c = CELLS[i];
  const r = Math.hypot(c.centroid[0], c.centroid[1]);
  const dx = c.centroid[0] / (r + 0.3);
  const dz = c.centroid[1] / (r + 0.3);
  const lift = (hash(i * 4.1) - 0.35) * 1.6;
  const wob = noise(t * 0.35, i) * 0.08 * sep;
  return {
    x: dx * sep * (0.6 + hash(i) * 0.9),
    y: lift * sep + wob,
    z: dz * sep * (0.6 + hash(i * 2.2) * 0.9),
    rx: (hash(i * 3.3) - 0.5) * 0.6 * sep,
    rz: (hash(i * 5.5) - 0.5) * 0.6 * sep,
  };
};
const Shards: React.FC<{t: number; sep: number}> = ({t, sep}) => {
  const m = mats();
  const geos = useMemo(() => CELLS.map((c) => cellGeometry(c, 0.22)), []);
  const glowSide = useMemo(() => m.crackSide, [m]);
  glowSide.emissiveIntensity = 0.25 + 0.55 * clamp(sep * 1.5);
  return (
    <group>
      {CELLS.map((c, i) => {
        const o = cellOffset(i, sep, t);
        return <mesh key={i} geometry={geos[i]} material={[m.floor, glowSide]} position={[c.centroid[0] + o.x, o.y, c.centroid[1] + o.z]} rotation={[o.rx, 0, o.rz]} castShadow={sep > 0.05} receiveShadow />;
      })}
    </group>
  );
};
/** Glowing cracks spreading across the intact floor before it splits. */
const useCrackTex = () =>
  useMemo(() => {
    const ct = makeCanvasTex(2048, 1560);
    return ct;
  }, []);
const drawCracks = (ctx: CanvasRenderingContext2D, k: number) => {
  ctx.clearRect(0, 0, 2048, 1560);
  const sx = 2048 / 8.4;
  const sz = 1560 / 6.4;
  ctx.lineCap = 'round';
  CELLS.forEach((c) => {
    for (let j = 0; j < c.poly.length; j++) {
      const a = c.poly[j];
      const b = c.poly[(j + 1) % c.poly.length];
      const mid = Math.hypot((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      const vis = clamp((k * 5.2 - mid) * 1.4);
      if (vis <= 0) continue;
      const ex = a[0] + (b[0] - a[0]) * vis;
      const ez = a[1] + (b[1] - a[1]) * vis;
      ctx.strokeStyle = `rgba(150,110,255,${0.9 * vis})`;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo((a[0] + 4.2) * sx, (a[1] + 3.2) * sz);
      ctx.lineTo((ex + 4.2) * sx, (ez + 3.2) * sz);
      ctx.stroke();
    }
  });
};

// ---------------------------------------------------------------- distraction windows: where each one is at time t
const WIN_HOME: [number, number, number][] = [
  [-0.75, 1.3, 0.55],
  [0.85, 1.25, 0.25],
  [-0.55, 1.55, -0.55],
  [0.7, 1.6, -0.5],
  [-1.1, 1.05, 0.05],
  [1.15, 1.0, 0.75],
  [0.0, 1.85, -0.75],
  [-0.2, 1.75, 0.95],
];
const winState = (i: number, t: number) => {
  const spawn = i < 3 ? 12.4 + i * 0.5 : S2.more + 0.15 + (i - 3) * 0.22;
  if (t < spawn) return null;
  const pop = prog(t, spawn, spawn + 0.55, E.out);
  const from: [number, number, number] = [MON.x + (i - 1) * 0.1, MON.y, MON.z + 0.02];
  const h = WIN_HOME[i];
  // orbit around the person while the cycle runs
  const orbitA = (t - spawn) * 0.35 * (i % 2 ? 1 : -1);
  const rr = Math.hypot(h[0], h[2] - 0.2);
  const a0 = Math.atan2(h[0], h[2] - 0.2);
  let x = Math.sin(a0 + orbitA) * rr;
  let z = 0.2 + Math.cos(a0 + orbitA) * rr;
  let y = h[1] + Math.sin(t * 1.3 + i) * 0.04;
  // Scene 3: thrown outward into the void
  const sep = sepAt(t);
  if (t >= S3.split) {
    x *= 1 + sep * 0.9;
    z *= 1 + sep * 0.7;
    y += sep * (hash(i * 7) - 0.3) * 1.2;
  }
  let opacity = 1;
  let scale = lerp(0.2, 1, pop);
  // Scene 4: they linger as ghosts, closer than you want
  if (t >= S4.reform) opacity = kf(t, [S4.reform, S4.reform + 2], [1, 0.3]);
  // Scene 5: fold into the monitor and vanish, one by one
  const fold = prog(t, S5.windows + 0.2 + i * 0.24, S5.windows + 0.75 + i * 0.24, E.in);
  if (fold > 0) {
    x = lerp(x, MON.x, fold);
    y = lerp(y, MON.y, fold);
    z = lerp(z, MON.z, fold);
    scale *= 1 - fold;
  }
  if (fold >= 1) return null;
  x = lerp(from[0], x, pop);
  y = lerp(from[1], y, pop);
  z = lerp(from[2], z, pop);
  const look = Math.atan2(-x, 0.9 - z);
  return {x, y, z, ry: look + Math.sin(t + i) * 0.15, rx: Math.sin(t * 0.7 + i) * 0.08, scale, opacity};
};

// ---------------------------------------------------------------- phone choreography
const phoneState = (t: number) => {
  let pos = new THREE.Vector3(0.44, DESK.top + 0.005, 0.12);
  let rot = new THREE.Euler(0, 0.25, 0);
  let glow = 0.0;
  let notes = 0;
  let chat = 0;
  if (t >= S1.ping) {
    glow = 1.6;
    notes = 1 + prog(t, S1.ping, S1.ping + 0.3);
  }
  // buzz
  const buzzAt = [S1.ping, S2.msg, ...S2.cuts.filter((_, i) => i === 0 || i === 5)];
  let buzz = 0;
  buzzAt.forEach((b) => {
    if (t >= b && t < b + 0.45) buzz = Math.sin((t - b) * 140) * 0.0025 * (1 - (t - b) / 0.45);
  });
  pos.x += buzz;
  // Scene 2: lifts off the desk and turns to face you
  const lift = prog(t, S2.msg, S2.msg + 1.1, E.out) * (1 - prog(t, S2.check - 0.1, S2.check + 0.4, E.inOut));
  if (lift > 0) {
    pos = pos.lerp(new THREE.Vector3(0.44, 1.0, 0.26), lift);
    rot = new THREE.Euler(lerp(0, 1.25, lift), lerp(0.25, -0.35, lift), 0);
    chat = prog(t, S2.msg + 0.6, S2.msg + 1.0);
  }
  if (t >= S2.msg) notes = 2 + prog(t, S2.msg, S2.msg + 0.3) + S2.cuts.filter((c) => t >= c).length * 0.6;
  // Scene 3: floats away with the floor
  const sep = sepAt(t) * (t < S4.reform ? 1 : 1 - prog(t, S4.reform, S4.hands, E.out));
  if (sep > 0 && t < S5.phone) {
    pos.y += sep * 0.5;
    pos.x += sep * 0.4;
    rot.z += sep * 0.6;
  }
  // Scene 5: flipped face down, slid away
  const flip = prog(t, S5.phone + 0.1, S5.phone + 0.6, E.inOut);
  const slide = prog(t, S5.phone + 0.65, S5.phone + 1.35, E.in);
  if (flip > 0) {
    rot = new THREE.Euler(0, 0.25, Math.PI * flip);
    pos.y += Math.sin(Math.PI * flip) * 0.05;
    pos.x += slide * 0.9;
    pos.y -= slide * slide * 0.5;
    glow *= 1 - flip;
  }
  if (t >= S5.phone + 1.4) return null;
  return {pos, rot, glow, notes, chat};
};

// ---------------------------------------------------------------- the compounding tower (Scene 5)
const Tower: React.FC<{t: number}> = ({t}) => {
  const m = mats();
  const n = Math.floor(kf(t, [S5.tower, 54.4, 55.6, 56.6, 57.6], [0, 2, 7, 16, 30]));
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < Math.min(30, n + 1); i++) {
    const born = S5.tower + Math.pow(i / 30, 0.55) * 4.0;
    const p = prog(t, born, born + 0.35, E.out);
    if (p <= 0 || i > n) continue;
    blocks.push(
      <mesh key={i} material={i === n ? m.blockTop : m.block} position={[-1.05, 0.03 + i * 0.052 + (1 - p) * 0.25, 0.45]} rotation={[0, i * 0.11 + (1 - p) * 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.046, 0.26]} />
      </mesh>,
    );
  }
  return <group>{blocks}</group>;
};

// ---------------------------------------------------------------- the focus chamber (Scene 5–6)
const Chamber: React.FC<{t: number}> = ({t}) => {
  const m = mats();
  const N = 16;
  const R = 1.55;
  const panels: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const p = prog(t, S5.chamber + i * 0.06, S5.chamber + 1.2 + i * 0.06, E.out);
    if (p <= 0) continue;
    const y = lerp(-1.3, 1.3, p);
    panels.push(
      <group key={i} position={[Math.sin(a) * R, y, Math.cos(a) * R]} rotation={[0, a, 0]}>
        <mesh material={m.chamberGlass}>
          <planeGeometry args={[(2 * Math.PI * R) / N - 0.02, 2.6]} />
        </mesh>
        <mesh material={m.chamberEdge} position={[(Math.PI * R) / N - 0.01, 0, 0]}>
          <boxGeometry args={[0.008, 2.6, 0.008]} />
        </mesh>
      </group>,
    );
  }
  const ring = prog(t, S5.chamber + 1.0, S5.chamber + 1.8, E.out);
  return (
    <group>
      {panels}
      {ring > 0 && (
        <>
          <mesh material={m.chamberEdge} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={ring}>
            <ringGeometry args={[R - 0.01, R + 0.01, 128]} />
          </mesh>
          <mesh material={m.chamberEdge} position={[0, 2.6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={ring}>
            <ringGeometry args={[R - 0.01, R + 0.01, 128]} />
          </mesh>
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- dust in the lamp beam
const Dust: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(240 * 3), 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({color: '#d8ccff', size: 0.0035, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false}), []);
  const a = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < 240; i++) {
    const y = 0.78 + ((hash(i * 1.3) + t * 0.01 * (0.5 + hash(i))) % 1) * 0.55;
    const k = (y - 0.78) / 0.55;
    const r = (1 - k) * 0.3 * Math.sqrt(hash(i * 2.7));
    const ang = hash(i * 9.1) * 6.28 + t * 0.05;
    a.setXYZ(i, -0.22 + Math.cos(ang) * r + noise(t * 0.3, i) * 0.02, y, 0.04 + Math.sin(ang) * r);
  }
  a.needsUpdate = true;
  return <points geometry={geo} material={mat} />;
};

// ---------------------------------------------------------------- 3D type rig: lays text out in camera space
const CamText: React.FC<{cam: {pos: THREE.Vector3; tgt: THREE.Vector3; fov: number}; d: number; x: number; y: number; tilt?: number; children: React.ReactNode}> = ({cam, d, x, y, tilt = 0, children}) => {
  const fwd = cam.tgt.clone().sub(cam.pos).normalize();
  const right = fwd.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
  const up = right.clone().cross(fwd).normalize();
  const hh = Math.tan(((cam.fov / 2) * Math.PI) / 180) * d; // half-height of view at distance d
  const hw = hh * (9 / 16);
  const p = cam.pos.clone().add(fwd.clone().multiplyScalar(d)).add(right.clone().multiplyScalar(x * hw)).add(up.clone().multiplyScalar(y * hh));
  const m = new THREE.Matrix4().makeBasis(right, up, fwd.clone().negate());
  const q = new THREE.Quaternion().setFromRotationMatrix(m).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, tilt, 0)));
  // scale so that 1 unit of text = full frame width at distance d
  return (
    <group position={p} quaternion={q} scale={hw * 2}>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- the world
const World: React.FC<{t: number}> = ({t}) => {
  const ui = useUI();
  const crack = useCrackTex();
  const {camera} = useThree();
  const cam = cameraAt(t);
  const pc = camera as THREE.PerspectiveCamera;
  pc.position.copy(cam.pos);
  pc.up.set(Math.sin(cam.roll), Math.cos(cam.roll), 0);
  pc.lookAt(cam.tgt);
  pc.fov = cam.fov;
  pc.near = 0.02;
  pc.far = 60;
  pc.updateProjectionMatrix();

  // ---- live screens
  const typed = Math.floor(kf(t, [0, 5.6, S2.msg, S3.crack, S4.hands, S4.focus, 47, 60, 70], [140, 300, 300, 300, 300, 330, 360, 640, 760]));
  const blur = t >= S4.hands && t < 47 ? kf(t, [S4.hands, S4.focus, 45.6, 46.4, 47], [9, 6, 3, 1, 0]) : 0;
  const tabs = Math.floor(kf(t, [S2.check, S2.check + 1.6, S2.more, 21, S5.windows, S5.windows + 2], [0, 6, 7, 9, 9, 0]));
  drawDocument(ui.doc.ctx, 1600, 946, {chars: typed, blur, tabs, banner: t >= S2.check ? prog(t, S2.check + 0.15, S2.check + 0.45, E.out) * (1 - prog(t, S2.more, S2.more + 0.3)) : 0, bannerText: 'Quick question?', dim: t >= S3.crack && t < S4.reform ? 0.45 : 0, caret: Math.floor(t * 2.2) % 2 === 0});
  ui.doc.tex.needsUpdate = true;
  const ph = phoneState(t);
  if (ph) {
    drawPhone(ui.phone.ctx, 600, 1300, {on: ph.glow > 0 ? 1 : 0, notes: ph.notes, chat: ph.chat, time: '09:41'});
    ui.phone.tex.needsUpdate = true;
  }
  const wins = WIN_HOME.map((_, i) => winState(i, t));
  wins.forEach((w, i) => {
    if (!w) return;
    drawWindow(ui.wins[i].ctx, 640, 440, i, t);
    ui.wins[i].tex.needsUpdate = true;
  });
  const cardP = prog(t, S1.card, S1.card + 2.2, E.inOut);
  if (t >= S1.card && t < 9.05) {
    drawCard(ui.card.ctx, 'Alex', 'Are you free for a quick call?');
    ui.card.tex.needsUpdate = true;
  }

  // ---- fracture
  const sep = sepAt(t);
  const shardMode = t >= S3.split && t < S5.chamber + 1.5;
  const crackK = prog(t, S3.crack, S3.split, (x) => x);
  if (t >= S3.crack && t < S3.split + 0.1) {
    drawCracks(crack.ctx, crackK);
    crack.tex.needsUpdate = true;
  }
  // objects ride the floor: desk set drifts, items float off the desk
  const settle = t < S4.reform ? 1 : 1 - prog(t, S4.reform, S4.hands, E.out);
  const deskOff = shardMode && settle > 0 ? {x: -0.15 * sep * settle, y: 0.25 * sep * settle, z: -0.1 * sep * settle, rz: 0.05 * sep * settle} : {x: 0, y: 0, z: 0, rz: 0};
  const item = (k: number) => (shardMode ? {y: settle * sep * (0.25 + hash(k) * 0.5), r: settle * sep * (hash(k * 3) - 0.5) * 1.2, x: settle * sep * (hash(k * 5) - 0.5) * 0.5} : {y: 0, r: 0, x: 0});

  // ---- person
  const reach = kf(t, [S2.msg - 0.3, S2.msg + 0.4, S2.check - 0.2, S2.check + 0.3], [0, 0.85, 0.85, 0]) + kf(t, [44.55, 44.75, 44.95, 46.2], [0, 0.6, 0.6, 0]);
  const typing = t < S1.ping ? 1 : t < S4.hands ? 0.15 : kf(t, [S4.hands, S4.focus, 46, S5.phone, 70], [0.1, 0.25, 0.6, 1, 1]);
  const headYaw = kf(t, [S1.ping, S1.ping + 0.25, S2.msg, S2.check, S2.check + 0.3, S2.more, 17.6, 21, 23, 44.6, 44.75, 45.3, 46], [0, -0.55, -0.6, -0.4, 0.05, 0.3, -0.4, 0, 0, 0, -0.5, -0.5, 0]) + (t > 17.6 && t < 21 ? noise(t * 3, 4) * 0.4 : 0);
  const headPitch = kf(t, [0, S1.ping, S1.ping + 0.3, S2.check, 21, 47, 70], [0.05, 0.05, 0.25, 0.08, 0.08, 0.04, 0.04]);
  const lean = kf(t, [0, 5, S1.ping, 21, 47, 52, 70], [0.4, 0.55, 0.2, 0.2, 0.3, 0.6, 0.7]);

  // ---- lighting arc
  const chaos = kf(t, [0, S1.ping, S2.msg, S2.more, 21, 26, 34, 47, 52, 70], [0, 0.2, 0.5, 0.8, 1, 1, 0.5, 0.35, 0, 0]);
  const flick = chaos * (0.75 + 0.25 * noise(t * 9, 12));
  const lampOn = kf(t, [0, 21, 23.4, 34, 37, 51, 54, 70], [1, 1, 0.35, 0.4, 0.8, 1, 1.15, 1.15]);
  const roomLights = kf(t, [0, 9, 21, 26, 34, 47, 53, 60, 70], [0.55, 0.8, 1.1, 1.3, 0.8, 0.7, 0.25, 0.2, 0.15]);
  const pinkL = kf(t, [0, 5.6, 9, 21, 34, 47, 53, 70], [0.3, 1.0, 1.3, 1.6, 0.7, 0.5, 0.2, 0.1]);

  // ---- post
  const whip = (a: number, b: number) => (t >= a && t < b ? Math.sin(Math.PI * prog(t, a, b)) : 0);
  const blurX = 0.05 * whip(S1.whip, S1.card) + 0.04 * whip(44.6, 44.9);
  const cutFlash = (c: number, d = 0.12) => (t >= c && t < c + d ? 1 - (t - c) / d : 0);
  const flash = Math.max(cutFlash(S1.burst, 0.35) * 0.9, cutFlash(9.0, 0.15) * 0.5, ...S2.cuts.map((c) => cutFlash(c, 0.07) * 0.25), cutFlash(S3.split, 0.2) * 0.6, cutFlash(S3.shatter, 0.25) * 0.5);
  // focus hunting in Scene 4: depth of field struggles to settle
  let focus = cam.focus;
  if (t >= S4.txtA && t < 44.6) focus = cam.focus * (1 + 0.45 * Math.sin((t - S4.txtA) * 2.1) * (1 - prog(t, S4.focus, 44.6)));
  const fade = prog(t, 69.2, 70, E.inOut);

  const m = mats();
  return (
    <>
      <Post p={{focus, aperture: cam.aperture, maxblur: 0.01, bloom: kf(t, [0, 21, 34, 52, 70], [0.65, 0.9, 0.7, 0.6, 0.75]), bloomRadius: 0.55, threshold: 0.72, blurDir: [blurX, 0], flash, flashCol: t < 9.2 ? '#f3d6f0' : '#e9e0ff', fade, ca: 0.0006 + 0.0025 * chaos, t}} />
      {/* lights */}
      <ambientLight intensity={0.015} color="#6a5ab8" />
      <spotLight position={[-0.26, 1.33, -0.02]} target-position={[-0.12, DESK.top, 0.1]} angle={0.62} penumbra={0.9} intensity={9 * lampOn} distance={4} decay={2} color="#d9ccff" castShadow shadow-mapSize={[1536, 1536]} shadow-bias={-0.0004} />
      <rectAreaLight position={[MON.x, MON.y, MON.z + 0.03]} width={MON.w} height={MON.h} intensity={2.6} color={P.violet2} />
      <spotLight position={[1.8, 2.6, -1.6]} target-position={[0, 1.1, 0.5]} angle={0.5} penumbra={0.8} intensity={30 * pinkL} distance={8} color={P.pink} />
      <spotLight position={[-2.2, 2.4, 1.8]} target-position={[0, 0.9, 0]} angle={0.7} penumbra={1} intensity={10 + 18 * flick} distance={9} color={P.violet2} />
      <pointLight position={[0, 3, 2.5]} intensity={0.5} distance={10} color={P.lavender} />
      {t >= S3.split && t < S4.reform + 1 && (
        <>
          <pointLight position={[-0.6, 1.7, 0.4]} intensity={2.2 * prog(t, S3.split, S3.split + 1)} distance={4} color={P.pink} />
          <pointLight position={[1.3, 1.3, 1.1]} intensity={2.2 * prog(t, S3.split, S3.split + 1)} distance={4} color={P.violet2} />
          <pointLight position={[-1.6, 1.4, -0.4]} intensity={3 * prog(t, S3.fly - 0.5, S3.fly)} distance={3.5} color={P.lavender} />
        </>
      )}
      {t >= S5.chamber && <pointLight position={[0, 2.4, 0.3]} intensity={kf(t, [S5.chamber, S5.chamber + 1.5], [0, 3.2])} distance={4.5} color={P.lavender} />}
      {/* environment */}
      <Room lights={roomLights * (1 + 0.4 * flick)} pink={pinkL} />
      {!shardMode && (
        <mesh material={m.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
        </mesh>
      )}
      {t >= S3.crack && t < S3.split + 0.1 && (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8.4, 6.4]} />
          <meshBasicMaterial map={crack.tex} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {shardMode && <Shards t={t} sep={sep} />}
      {/* the workspace */}
      <group position={[deskOff.x, deskOff.y, deskOff.z]} rotation={[0, 0, deskOff.rz]}>
        <Desk />
        <group position={[0, item(1).y * 0.6, 0]} rotation={[item(1).r * 0.2, 0, 0]}>
          <Monitor tex={ui.doc.tex} glow={kf(t, [0, 21, 23.4, 34, 47, 52], [1.5, 1.5, 0.8, 1.0, 1.4, 1.6])} />
        </group>
        <group position={[item(2).x, item(2).y, 0]} rotation={[item(2).r * 0.4, 0, item(2).r * 0.2]}>
          <Keyboard t={t} typing={typing} />
        </group>
        <group position={[-0.5 + item(3).x, DESK.top + item(3).y, -0.02]} rotation={[item(3).r, 0, item(3).r * 0.5]}>
          <Mug />
        </group>
        <group position={[0.3 + item(4).x, DESK.top + 0.007 + item(4).y, -0.12]} rotation={[item(4).r * 0.6, 0.35, item(4).r]}>
          <Notebook />
        </group>
        <group position={[0, item(5).y * 0.5, 0]} rotation={[0, 0, item(5).r * 0.15]}>
          <Lamp t={t} on={lampOn} beamK={cam.pos.y > 2.4 ? 0.2 : 1} />
          {lampOn > 0.5 && t < S3.split && <Dust t={t} />}
        </group>
        <group position={[0, shardMode ? -sep * 0.1 * settle : 0, shardMode ? sep * 0.25 * settle : 0]}>
          <Person pose={{typing, headYaw, headPitch, lean, reach, t, arms: cam.pos.distanceTo(new THREE.Vector3(0, 0.85, 0.3)) > 0.75}} />
        </group>
      </group>
      {ph && (
        <group position={ph.pos} rotation={ph.rot}>
          <Phone tex={ui.phone.tex} glow={ph.glow} />
        </group>
      )}
      {/* the notification card erupting from the phone (Scene 1) */}
      {t >= S1.card && t < 9.05 && (
        <group position={[lerp(0.44, 0.5, cardP), lerp(0.78, 1.2, cardP), lerp(0.12, 0.42, cardP)]} rotation={[lerp(-1.4, 0.15, cardP), lerp(0.2, -0.5, cardP), lerp(0.3, -0.05, cardP)]}>
          <NoteCard tex={ui.card.tex} s={lerp(0.12, 0.42, prog(t, S1.card, S1.card + 0.9, E.out)) * (1 + 0.8 * prog(t, 8.2, 8.75, E.in))} />
        </group>
      )}
      {/* distraction windows */}
      {wins.map((w, i) =>
        w ? (
          <group key={i} position={[w.x, w.y, w.z]} rotation={[w.rx, w.ry, 0]} scale={w.scale}>
            <AppWindow tex={ui.wins[i].tex} w={0.42} h={0.29} opacity={w.opacity} />
          </group>
        ) : null,
      )}
      {t >= S5.chamber && <Chamber t={t} />}
      {t >= S5.tower && <Tower t={t} />}
      {t >= S5.tower && <pointLight position={[-0.6, 1.7, 1.0]} intensity={kf(t, [S5.tower, S5.tower + 1], [0, 2.2])} distance={3} color={P.lavender} />}
      {/* Scene 6: distractions kept outside the glass */}
      {t >= 57.0 &&
        new Array(10).fill(0).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + (t - 57) * (0.12 + 0.05 * hash(i)) * (i % 2 ? 1 : -1);
          const base = 2.15 + hash(i * 3) * 0.8;
          // drift inward, meet the glass, rebound
          const ph2 = (t * (0.45 + 0.3 * hash(i * 7)) + hash(i)) % 1;
          const inward = Math.sin(ph2 * Math.PI);
          const r = Math.max(1.66, base - inward * (base - 1.6) * 1.15);
          const appear = prog(t, 57 + i * 0.12, 57.6 + i * 0.12, E.out);
          return (
            <group key={i} position={[Math.sin(a) * r, 0.9 + hash(i * 5) * 1.2 + Math.sin(t + i) * 0.05, Math.cos(a) * r]} rotation={[0, a + Math.PI, Math.sin(t * 0.8 + i) * 0.2]} scale={appear}>
              <AppWindow tex={ui.wins[i % 8].tex} w={0.36} h={0.25} opacity={0.85} glow={1.1} />
            </group>
          );
        })}
      {t >= 57.0 &&
        ui.wins.forEach((w, i) => {
          drawWindow(w.ctx, 640, 440, i, t);
          w.tex.needsUpdate = true;
        })}
      {/* ------------------------------------------------ 3D typography */}
      {t >= S1.txtA && t < S1.ping + 0.4 && (
        <CamText cam={cam} d={0.9} x={-0.82} y={0.62} tilt={0.18}>
          <Type3D t={t} at={S1.txtA} out={S1.txtOut} text="YOU WERE JUST" size={0.085} mode="rise" outMode="fall" />
          <Type3D t={t} at={S1.txtB} out={S1.txtOut + 0.08} text="GETTING INTO IT." size={0.085} mode="rise" outMode="fall" color={P.lavender} emissive={P.pink} emissiveIntensity={0.35} position={[0, -0.11, 0]} />
        </CamText>
      )}
      {t >= S2.txt1 && t < S2.check && (
        <CamText cam={cam} d={0.65} x={-0.85} y={-0.55}>
          <Type3D t={t} at={S2.txt1} out={S2.check - 0.45} text="ONE" size={0.07} font="light" mode="drop" outMode="fragment" />
          <Type3D t={t} at={S2.txt1 + 0.15} out={S2.check - 0.45} text="MESSAGE." size={0.12} mode="slam" outMode="fragment" color={P.lavender} emissive={P.pink} emissiveIntensity={0.4} position={[0, -0.13, 0]} />
        </CamText>
      )}
      {t >= S2.txt2 && t < S2.more && (
        <CamText cam={cam} d={0.8} x={-0.85} y={0.62} tilt={-0.12}>
          <Type3D t={t} at={S2.txt2} out={S2.more - 0.45} text="ONE QUICK" size={0.09} mode="spin" outMode="fragment" />
          <Type3D t={t} at={S2.txt2 + 0.25} out={S2.more - 0.45} text="CHECK." size={0.14} mode="slam" outMode="fragment" color={P.lavender} emissive={P.pink} emissiveIntensity={0.4} position={[0, -0.155, 0]} />
        </CamText>
      )}
      {t >= S2.txt3 && t < S2.cuts[0] + 0.1 && (
        <CamText cam={cam} d={1.2} x={0} y={0.55}>
          <Type3D t={t} at={S2.txt3} out={S2.cuts[0] - 0.5} text="ONE MORE" size={0.1} mode="assemble" outMode="fragment" align="center" seed={3} />
          <Type3D t={t} at={S2.txt3 + 0.3} out={S2.cuts[0] - 0.5} text="DISTRACTION." size={0.098} mode="assemble" outMode="fragment" align="center" color={P.lavender} emissive={P.pink} emissiveIntensity={0.45} position={[0, -0.12, 0]} seed={5} />
        </CamText>
      )}
      {t >= S3.txt && t < S4.reform + 0.1 && (
        <CamText cam={cam} d={1.6} x={0} y={0.32}>
          <Type3D t={t} at={S3.txt} out={S3.shatter} text="YOUR ATTENTION" size={0.088} mode="assemble" outMode="fragment" align="center" seed={11} stagger={0.035} />
          <Type3D t={t} at={S3.txt + 0.5} out={S3.shatter + 0.1} text="GETS" size={0.06} font="light" mode="assemble" outMode="fragment" align="center" seed={13} position={[0, -0.1, 0]} />
          <Type3D t={t} at={S3.txt + 0.7} out={S3.shatter + 0.15} text="FRAGMENTED." size={0.112} mode="assemble" outMode="fragment" align="center" color={P.lavender} emissive={P.pink} emissiveIntensity={0.5} seed={17} position={[0, -0.235, 0]} />
        </CamText>
      )}
      {t >= S4.txtA && t < S5.phone && (
        <CamText cam={cam} d={0.95} x={-0.84} y={0.68} tilt={0.12}>
          <Type3D t={t} at={S4.txtA} out={S4.txtOut} text="RETURNING" size={0.1} mode="rise" outMode="fade" stagger={0.05} />
          <Type3D t={t} at={S4.txtA + 0.5} out={S4.txtOut} text="ISN'T THE SAME AS" size={0.058} font="medium" mode="rise" outMode="fade" stagger={0.04} position={[0, -0.09, 0]} />
          <Type3D t={t} at={S4.txtB + 0.4} out={S4.txtOut + 0.1} text="NEVER LEAVING." size={0.098} mode="rise" outMode="fade" stagger={0.06} color={P.lavender} emissive={P.pink} emissiveIntensity={0.45} position={[0, -0.2, 0]} />
        </CamText>
      )}
      {t >= S5.txtA && t < S5.txtAOut + 0.8 && (
        <CamText cam={cam} d={0.9} x={-0.84} y={0.62} tilt={0.12}>
          <group position={[0, 0, 0]}>
            <Type3D t={t} at={S5.txtA} out={S5.txtAOut} text="PROTECT" size={0.105} mode="drop" outMode="away" stagger={0.04} />
            <Type3D t={t} at={S5.txtA + 0.35} out={S5.txtAOut} text="YOUR ATTENTION." size={0.072} font="bold" mode="drop" outMode="away" color={P.lavender} emissive={P.pink} emissiveIntensity={0.4} position={[0, -0.1, 0]} stagger={0.03} />
          </group>
        </CamText>
      )}
      {t >= S5.txtB && t < S5.txtBOut + 0.6 && (
        <CamText cam={cam} d={0.9} x={-0.84} y={-0.5}>
          <Type3D t={t} at={S5.txtB} out={S5.txtBOut} text="LET YOUR WORK" size={0.08} font="bold" mode="rise" outMode="fall" />
          <Type3D t={t} at={S5.txtB + 0.4} out={S5.txtBOut} text="COMPOUND." size={0.12} mode="rise" outMode="fall" color={P.lavender} emissive={P.violet2} emissiveIntensity={0.5} position={[0, -0.135, 0]} />
        </CamText>
      )}
      {t >= S6.txtA && t < S6.txtAOut + 0.7 && (
        <CamText cam={cam} d={0.9} x={0} y={0.62}>
          <Type3D t={t} at={S6.txtA} out={S6.txtAOut} text="BE BUSY" size={0.1} mode="rise" outMode="fade" align="center" stagger={0.045} emissiveIntensity={0.6} />
          <Type3D t={t} at={S6.txtA + 0.35} out={S6.txtAOut} text="LESS OFTEN." size={0.1} mode="rise" outMode="fade" align="center" stagger={0.045} color={P.lavender} emissive={P.violet} emissiveIntensity={0.5} position={[0, -0.12, 0]} />
        </CamText>
      )}
      {t >= S6.txtB && (
        <CamText cam={cam} d={0.9} x={0} y={0.55}>
          <Type3D t={t} at={S6.txtB} out={69.0} text="BE FOCUSED" size={0.11} mode="slam" outMode="fade" align="center" stagger={0.04} />
          <Type3D t={t} at={S6.txtB + 0.45} out={69.0} text="MORE OFTEN." size={0.11} mode="slam" outMode="fade" align="center" stagger={0.04} color={P.lavender} emissive={P.pink} emissiveIntensity={0.55} position={[0, -0.135, 0]} />
        </CamText>
      )}
    </>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps; // every value is a continuous function of time → genuinely native 120 fps
  return (
    <>
      <Setup />
      <World t={t} />
    </>
  );
};

export const Switching: React.FC<{withAudio?: boolean}> = ({withAudio = true}) => {
  const {width, height} = useVideoConfig();
  const ready = useAssets();
  return (
    <AbsoluteFill style={{background: P.night}}>
      {ready && (
        <ThreeCanvas width={width} height={height} camera={{fov: 36, near: 0.02, far: 60, position: [0, 1.4, 2]}} gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
          <Scene />
        </ThreeCanvas>
      )}
      {withAudio && <Audio src={staticFile('audio/hidden-cost.wav')} />}
    </AbsoluteFill>
  );
};
