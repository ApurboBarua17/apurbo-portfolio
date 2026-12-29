import * as THREE from 'three';
import { HASH, INK, RAZOR, SKY } from './shaders';
import { GROUPS, type WorldUniforms } from './uniforms';

/** A brick is 1.2 studs tall, a plate a third of that. Heights are counted in plates. */
export const PLATE = 0.4;
/** Seconds a brick takes to come down, and how far it comes, in studs. */
export const FLIGHT = 0.8;
const DROP = 11;

export interface Brick {
  /** Lowest corner (y in plates), then size (height in plates). */
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  /** 0 wall, 1 window, 2 lamp, 3 a single block that can light up, 4 a ledge with a glowing rim. */
  kind: 0 | 1 | 2 | 3 | 4;
  group: number;
  /** No studs on top. */
  plain?: boolean;
}

const vertexShader = /* glsl */ `
attribute vec3 iAt; attribute vec3 iSize; attribute float iTime; attribute vec4 iMeta;
uniform vec4 uGroup[${GROUPS}];
uniform float uClock;
uniform float uTime;
${HASH}
varying vec3 vCell; varying vec3 vHalf; varying vec3 vFace; varying vec3 vWorld; flat varying vec4 vState; flat varying vec2 vLevel;
void main() {
  float since = uClock - iTime;
  float p = clamp(1. + since / ${FLIGHT.toFixed(2)}, 0., 1.);
  float fall = pow(1. - p, 3.);
  vec4 group = iMeta.x < -.5 ? vec4(0., 0., 0., 1.) : uGroup[int(iMeta.x + .5)];
  vec3 local = position * iSize * smoothstep(0., .22, p);
  vec3 at = iAt + group.xyz + local + vec3(0., fall * ${DROP.toFixed(1)} + sin(uTime * 1.4 + iMeta.z) * .22 * (1. - p), 0.);
  vCell = position * iSize;
  vHalf = iSize * .5;
  vFace = normal;
  vLevel = vec2(.025 + pow(hash(iMeta.z + 7.), 9.), min(group.w, 1.) * .7 + .3);
  float lit = smoothstep(0., .5, since - .8 - hash(iMeta.z) * 2.4);
  lit *= smoothstep(0., .12, group.w * 1.1 - hash(iMeta.z + 3.));
  vState = vec4(iMeta.y, since < 0. ? smoothstep(0., .5, p) : exp(-since * 1.5), lit, iMeta.w);
  vec4 world = modelMatrix * vec4(at, 1.);
  vWorld = world.xyz;
  gl_Position = p <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * world;
}`;

const fragmentShader = /* glsl */ `
${INK}${SKY}${RAZOR}
varying vec3 vCell; varying vec3 vHalf; varying vec3 vFace; varying vec3 vWorld; flat varying vec4 vState; flat varying vec2 vLevel;
uniform mat4 modelMatrix;
uniform float uFlash;
uniform vec2 uFar;
uniform float uGlow;

void main() {
  vec3 ray = vWorld - cameraPosition;
  float away = length(ray);
  vec3 view = ray / away;
  vec3 a = abs(vFace);
  vec2 p, h;
  if (a.y > .5) { p = vCell.xz; h = vHalf.xz; }
  else if (a.x > .5) { p = vCell.zy; h = vHalf.zy; }
  else { p = vCell.xy; h = vHalf.xy; }
  vec2 px = fwidth(p) + 1e-5;
  vec2 d = (h - abs(p)) / px;
  // Lines that would run together in the distance fade out before they do.
  vec2 room = smoothstep(vec2(4.), vec2(16.), 2. * h / (px * uRatio));
  vec2 lines = vec2(razor(d.x, .9), razor(d.y, .9)) * room;
  float edge = max(lines.x, lines.y);
  float inner = max(spill(d.x, 13.) * room.x, spill(d.y, 13.) * room.y);

  // Black glass that mirrors the glow behind the city.
  vec3 n = normalize(mat3(modelMatrix) * vFace);
  vec3 r = reflect(view, n);
  r.z = -abs(r.z);
  float facing = min(abs(dot(n, view)), 1.);
  float fresnel = .045 + .955 * pow(1. - facing, 5.);
  vec3 c = vec3(.0016, .0005, .0045) + skySoft(skyUv(normalize(r))) * fresnel;

  float kind = vState.x;
  float line = .105;
  if (kind > .5 && kind < 1.5 && a.y < .5) {
    vec2 q = p / h;
    vec2 in2 = clamp(((h - abs(p)) - .16) / px + .5, 0., 1.);
    float pane = in2.x * in2.y;
    float bar = razor(abs(p.x) / px.x, .9) * room.x;
    vec3 lamp = mix(HALO * .35, VOLT * 1.15 + .10, smoothstep(-1.1, 1., q.y)) * vLevel.x;
    c += lamp * vState.z * pane * (1. - .6 * bar);
    line = .16;
    edge = max(edge, bar * .5);
  }
  if (kind > 1.5 && kind < 2.5) c = HOT * 2.6;
  if (kind > 2.5 && kind < 3.5) {
    vec2 in2 = clamp(((h - abs(p)) - .10) / px + .5, 0., 1.);
    c += mix(VOLT, HOT, .35) * 1.25 * vState.z * in2.x * in2.y;
    line = .15;
  }
  if (kind > 3.5) line = a.y > .5 ? .30 : 1.1;
  if (a.y > .5 && vState.w < .5) {
    // Studs, drawn as rings.
    vec2 cell = fract(p + h) - .5;
    float round = length(cell), wide = fwidth(round) + 1e-5;
    edge = max(edge, razor(abs(round - .31) / wide, .9) * (1. - smoothstep(.07, .2, wide * uRatio)) * step(max(abs(cell.x), abs(cell.y)), .47) * .8);
  }

  // A brick that has just landed is white-hot along its edges, then cools down.
  float heat = vState.y;
  line *= uGlow * vLevel.y * (1. + 1.6 * charge());
  c += mix(VOLT, HOT, clamp(heat * .9, 0., 1.)) * edge * (line + heat * 1.9);
  c += HALO * inner * (line * .22 + heat * .55);
  c += VOLT * heat * .035;
  c += VOLT * uFlash * (.10 * edge + .02);

  // The haze takes what is far, and the smoke takes the feet of the towers.
  vec2 at = skyUv(view);
  c = mix(c, skySoft(at) * HAZE, 1. - exp(-max(away - uFar.x, 0.) / uFar.y));
  float wisp = storm(vec2(dot(vWorld.xz, vec2(.013, .009)) + uTime * .002, vWorld.y * .024 + .2), 2.5).b * 9.;
  c = mix(c, skyAt(at, 0.), 1. - smoothstep(-8., 6., vWorld.y - wisp));
  gl_FragColor = vec4(c, 1.);
}`;

export function createBrickMaterial(uniforms: WorldUniforms) {
  return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...uniforms, uClock: { value: 0 }, uGlow: { value: 1 } } });
}

const box = new THREE.BoxGeometry(1, 1, 1);

/** Bricks that land one after another, each at its own time in `land`. All movement happens on the graphics card. */
export class BrickSet {
  mesh: THREE.Mesh;
  /** Bricks land as this passes their time. It can run backwards. */
  clock = 0;

  constructor(bricks: Brick[], land: number[], material: THREE.ShaderMaterial, glow = 1) {
    const n = bricks.length;
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.index = box.index;
    geometry.setAttribute('position', box.attributes.position);
    geometry.setAttribute('normal', box.attributes.normal);
    const at = new Float32Array(n * 3);
    const size = new Float32Array(n * 3);
    const meta = new Float32Array(n * 4);
    // Plain loops, because there are thousands of bricks and a visitor is waiting.
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
      const b = bricks[i];
      at[j] = b.x + b.w / 2;
      at[j + 1] = (b.y + b.h / 2) * PLATE;
      at[j + 2] = b.z + b.d / 2;
      size[j] = b.w;
      size[j + 1] = b.h * PLATE;
      size[j + 2] = b.d;
      meta[k] = b.group;
      meta[k + 1] = b.kind;
      meta[k + 2] = (Math.abs(Math.sin(b.z * 12.9898 + b.x * 78.233 + b.y * 37.719) * 43758.5453) % 1) * 100;
      meta[k + 3] = b.plain ? 1 : 0;
    }
    const set = (name: string, values: Float32Array, per: number) => geometry.setAttribute(name, new THREE.InstancedBufferAttribute(values, per));
    set('iAt', at, 3);
    set('iSize', size, 3);
    set('iMeta', meta, 4);
    set('iTime', new Float32Array(land), 1);
    geometry.instanceCount = n;
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.onBeforeRender = () => {
      material.uniforms.uClock.value = this.clock;
      material.uniforms.uGlow.value = glow;
      material.uniformsNeedUpdate = true;
    };
  }

  dispose() {
    this.mesh.geometry.dispose();
  }
}
