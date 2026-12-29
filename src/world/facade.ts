import * as THREE from 'three';
import { HASH, INK, RAZOR, SKY } from './shaders';
import type { WorldUniforms } from './uniforms';

export interface Block {
  x: number;
  z: number;
  w: number;
  d: number;
  /** Bottom and top, in studs. */
  low: number;
  high: number;
}

/** The skyline: hundreds of towers whose lines are drawn on plain boxes. It repeats sideways without an end. */
export class Skyline {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;

  constructor(blocks: Block[], uniforms: WorldUniforms, width: number) {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = box.index;
    geometry.setAttribute('position', box.attributes.position);
    geometry.setAttribute('normal', box.attributes.normal);
    const put = (name: string, size: number, values: (b: Block, i: number) => number[]) =>
      geometry.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(blocks.flatMap(values)), size));
    put('iAt', 4, (b, i) => [b.x, b.low, b.z, (i * 0.618034) % 1]);
    put('iSize', 3, (b) => [b.w, b.high - b.low, b.d]);
    geometry.instanceCount = blocks.length;
    const material = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uRise: { value: 1 }, uCentre: { value: 0 }, uValley: { value: new THREE.Vector2() } },
      vertexShader: /* glsl */ `
        attribute vec4 iAt; attribute vec3 iSize;
        uniform float uRise; uniform float uCentre; uniform vec2 uValley;
        varying vec3 vCell; varying vec3 vSize; varying vec3 vFace; varying vec3 vWorld; flat varying float vSeed;
        void main() {
          float grown = smoothstep(iAt.w * .6, iAt.w * .6 + .4, uRise);
          grown = 1. - pow(1. - grown, 3.);
          float x = mod(iAt.x - uCentre + ${(width / 2).toFixed(1)}, ${width.toFixed(1)}) - ${(width / 2).toFixed(1)} + uCentre;
          grown *= mix(1., .16 + .84 * smoothstep(24., 170., abs(x - uValley.x)), uValley.y);
          vSize = vec3(iSize.x, iSize.y * grown, iSize.z);
          vCell = vec3(position.x + .5, position.y + .5, position.z + .5) * vSize;
          vFace = normal;
          vSeed = floor(iAt.w * 997.);
          float foot = -14. + (iAt.y + 14.) * grown;
          vec4 world = modelMatrix * vec4(vec3(x, foot, iAt.z) + vec3(position.x, position.y + .5, position.z) * vSize, 1.);
          vWorld = world.xyz;
          gl_Position = projectionMatrix * viewMatrix * world;
        }`,
      fragmentShader: /* glsl */ `
        ${INK}${SKY}${RAZOR}${HASH}
        varying vec3 vCell; varying vec3 vSize; varying vec3 vFace; varying vec3 vWorld; flat varying float vSeed;
        uniform mat4 modelMatrix; uniform float uFlash; uniform vec2 uFar;
        void main() {
          vec3 ray = vWorld - cameraPosition;
          float away = length(ray);
          vec3 view = ray / away;
          vec3 a = abs(vFace);
          vec2 p, size;
          if (a.y > .5) { p = vCell.xz; size = vSize.xz; }
          else if (a.x > .5) { p = vCell.zy; size = vSize.zy; }
          else { p = vCell.xy; size = vSize.xy; }
          vec2 px = fwidth(p) + 1e-5;
          vec3 n = normalize(mat3(modelMatrix) * vFace);
          vec3 r = reflect(view, n);
          r.z = -abs(r.z);
          float fresnel = .04 + .96 * pow(1. - min(abs(dot(n, view)), 1.), 5.);
          vec3 c = vec3(.0030, .0009, .0080) + skySoft(skyUv(normalize(r))) * fresnel;

          vec2 d = min(p, size - p) / px;
          float side = razor(d.x, 1.1), roof = razor((size.y - p.y) / px.y, 1.2);
          float light = max(side * .55, roof * .95);
          float inner = spill(d.x, 10.) * .5 + spill((size.y - p.y) / px.y, 16.);
          if (a.y < .5) {
            vec2 bay = vec2(2., 3.6);
            vec2 g = p / bay, gx = px / bay;
            vec2 room = 1. - smoothstep(vec2(.10), vec2(.32), gx * uRatio);
            float style = hash(vSeed);
            float mullion = razor(abs(fract(g.x + .5) - .5) / gx.x, .8) * room.x * (style > .35 ? .085 : .0);
            float slab = razor(abs(fract(g.y + .5) - .5) / gx.y, .8) * room.y * (style > .75 ? .08 : .15);
            light = max(light, max(mullion, slab));
            vec2 id = floor(g);
            float on = step(.88, hash2(id + vSeed));
            vec2 q = fract(g);
            float pane = step(.16, q.x) * step(q.x, .84) * step(.30, q.y) * step(q.y, .86) * min(room.x, room.y);
            float level = .12 + .88 * pow(hash2(id * 1.7 + vSeed + 5.), 6.);
            c += mix(HALO * .5, VOLT * 1.2, q.y) * on * pane * level * .55;
          } else light = max(light, razor(d.y, 1.1) * .62);
          light *= 1. + 1.6 * charge();
          c += mix(VOLT, HOT, clamp(light * .5, 0., .6)) * light * .9 + HALO * inner * .10;
          c += VOLT * uFlash * light * .5;

          vec2 at = skyUv(view);
          c = mix(c, skySoft(at) * HAZE, 1. - exp(-max(away - uFar.x, 0.) / uFar.y));
          float wisp = texture2D(uSky, vec2(dot(vWorld.xz, vec2(.013, .009)) + uTime * .002, vWorld.y * .024 + .2), 2.5).b * 9.;
          c = mix(c, skyAt(at, 0.), 1. - smoothstep(-10., 12., vWorld.y - wisp));
          gl_FragColor = vec4(c, 1.);
        }`,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
  }

  /** How much of the skyline stands, from 0 to 1. */
  set rise(value: number) {
    this.mesh.material.uniforms.uRise.value = value;
  }

  /** Follows the camera, and keeps the towers low around `middle` by `open`, from 0 to 1. */
  centre(x: number, middle: number, open: number) {
    this.mesh.material.uniforms.uCentre.value = x;
    this.mesh.material.uniforms.uValley.value.set(middle, open);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
