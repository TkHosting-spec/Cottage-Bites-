import {useFrame, useThree} from '@react-three/fiber';
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const Grade = {
  uniforms: {tDiffuse: {value: null}, time: {value: 0}, vig: {value: 0.35}, grain: {value: 0.018}, ca: {value: 0.0008}, blurDir: {value: new THREE.Vector2(0, 0)}, flash: {value: 0}, flashCol: {value: new THREE.Color('#fff')}, fade: {value: 0}, fadeCol: {value: new THREE.Color('#080820')}},
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vig, grain, ca, flash, fade; uniform vec2 blurDir; uniform vec3 flashCol, fadeCol; varying vec2 vUv;
  float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*13.1)*43758.5453); }
  vec3 tap(vec2 uv){ vec2 d = (uv-0.5)*ca; return vec3(texture2D(tDiffuse, uv+d).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv-d).b); }
  void main(){
    vec3 c = vec3(0.0);
    if (length(blurDir) > 0.0001) { for (int i=0;i<16;i++){ float k = float(i)/15.0 - 0.5; c += tap(vUv + blurDir*k); } c /= 16.0; }
    else c = tap(vUv);
    float v = smoothstep(1.15, 0.35, length((vUv-0.5)*vec2(1.0, 1.25)));
    c *= mix(1.0 - vig, 1.0, v);
    c += (rnd(vUv*vec2(1080.0,1920.0)) - 0.5) * grain;
    c = mix(c, flashCol, flash);
    c = mix(c, fadeCol, fade);
    gl_FragColor = vec4(c, 1.0);
  }`,
};

export type PostParams = {focus: number; aperture: number; maxblur: number; bloom: number; bloomRadius: number; threshold: number; blurDir: [number, number]; flash: number; flashCol?: string; fade: number; ca: number; t: number; fadeCol?: string; grain?: number; vig?: number};

/** Cinematic post: depth of field → bloom → grade (vignette, grain, chromatic aberration, whip blur, flashes) → output. */
export const Post: React.FC<{p: PostParams}> = ({p}) => {
  const {gl, scene, camera, size} = useThree();
  const chain = useMemo(() => {
    const composer = new EffectComposer(gl);
    composer.setPixelRatio(1);
    composer.setSize(size.width, size.height);
    composer.addPass(new RenderPass(scene, camera));
    const bokeh = new BokehPass(scene, camera, {focus: 1.5, aperture: 0.002, maxblur: 0.008});
    composer.addPass(bokeh);
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width / 2, size.height / 2), 0.7, 0.6, 0.75);
    composer.addPass(bloom);
    const grade = new ShaderPass(Grade);
    composer.addPass(grade);
    composer.addPass(new OutputPass());
    return {composer, bokeh, bloom, grade};
  }, [gl, scene, camera, size.width, size.height]);
  const bu = (chain.bokeh as unknown as {uniforms: Record<string, {value: number}>}).uniforms;
  bu.focus.value = p.focus;
  bu.aperture.value = p.aperture;
  bu.maxblur.value = p.maxblur;
  chain.bloom.strength = p.bloom;
  chain.bloom.radius = p.bloomRadius;
  chain.bloom.threshold = p.threshold;
  const g = chain.grade.uniforms;
  g.time.value = p.t;
  g.blurDir.value.set(p.blurDir[0], p.blurDir[1]);
  g.flash.value = p.flash;
  g.flashCol.value.set(p.flashCol ?? '#ffffff');
  g.fade.value = p.fade;
  g.ca.value = p.ca;
  g.fadeCol.value.set(p.fadeCol ?? '#080820');
  g.grain.value = p.grain ?? 0.018;
  g.vig.value = p.vig ?? 0.35;
  useFrame(() => {
    chain.composer.render();
  }, 1);
  return null;
};
