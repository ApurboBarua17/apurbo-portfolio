import * as THREE from 'three';
import { HASH, SKY } from './shaders';
import type { SkyUniforms } from './sky';

export type Vec = [number, number, number];

/** A brick is 1.2 studs tall, a plate a third of that. Heights are counted in plates. */
export const PLATE = 0.4;
/** Seconds a brick takes to come down, and how far it comes. */
export const FLIGHT = 0.7;
const RISE = 7;
export const GROUPS = 8;

const linear = (hex: string) => {
  const c = new THREE.Color(hex);
  return `vec3(${[c.r, c.g, c.b].map((v) => v.toFixed(4)).join()})`;
};

export const TONES = {
  violet: '#7a2bff',
  bright: '#9446ff',
  deep: '#5a22f2',
  pale: '#c2a2ff',
} as const;
export type Tone = keyof typeof TONES;

export interface Brick {
  /** Lowest corner (y in plates), then size (height in plates). */
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  tone: Tone;
  /** 0 solid, 1 window, 2 lamp, 3 a single lit block, 4 a plate with a glowing rim, 5 a glowing rod. */
  kind: 0 | 1 | 2 | 3 | 4 | 5;
  group: number;
  /** How far the brick stands out from the wall on each side: x and z. */
  out?: [number, number];
  smooth?: boolean;
}

export interface WorldUniforms extends SkyUniforms {
  /** Offset and extra light for each group of bricks. */
  uGroup: THREE.IUniform<THREE.Vector4[]>;
  uFlash: THREE.IUniform<number>;
  uFar: THREE.IUniform<THREE.Vector2>;
  /** Everything left of this fades into the clouds. Used where the bridge leaves the picture. */
  uVeil: THREE.IUniform<THREE.Vector2>;
}

/** Where a brick is right now. Shared by the picture and its shadow. */
const MOVE = /* glsl */ `
attribute vec3 iAt;
attribute vec3 iSize;
attribute vec4 iTint;
attribute float iTime;
attribute vec3 iMeta;
uniform vec4 uGroup[${GROUPS}];
#ifndef SKY_TIME
uniform float uTime;
#endif
vec4 groupOf() { return iMeta.x < -.5 ? vec4(0.) : uGroup[int(iMeta.x + .5)]; }

vec3 brickAt(vec3 local, out float turn) {
  float p = clamp(1. + (uTime - iTime) / ${FLIGHT.toFixed(2)}, 0., 1.);
  float fall = pow(1. - p, 2.6);
  turn = fall * 1.1;
  local *= smoothstep(0., .3, p);
  local.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * local.xz;
  return iAt + groupOf().xyz + local + vec3(0., fall * ${RISE.toFixed(1)}, 0.);
}
`;

const vertexShader = /* glsl */ `
#include <common>
#include <shadowmap_pars_vertex>
${MOVE}
${HASH}
varying vec3 vCell;
varying vec3 vHalf;
varying vec3 vFace;
varying vec3 vWorld;
varying vec4 vTint;
varying vec3 vState;
varying float vTurn;
varying float vVeil;
uniform vec2 uVeil;
#ifdef STUD
attribute float iCover;
varying float vRing;
#endif
void main() {
  float turn;
  #ifdef STUD
    vec3 local = position;
    vRing = uv.x;
    if (uTime > iCover) local *= 0.;
  #else
    vec3 local = position * iSize;
  #endif
  vCell = position * iSize;
  vHalf = iSize * .5;
  vFace = normal;
  vTint = iTint;
  float since = uTime - iTime;
  float lit = smoothstep(0., .6, since - .5 - hash(iMeta.z) * 2.2);
  // A group can dim its windows. Each one follows in its own time.
  float level = iMeta.x < -.5 ? 1. : uGroup[int(iMeta.x + .5)].w;
  lit *= iMeta.y > 2.5 ? smoothstep(0., .1, level * 1.1 - hash(iMeta.z + 3.)) : smoothstep(0., .07, level * .86 - hash(iMeta.z + 3.));
  vState = vec3(iMeta.y, since < 0. ? 1. : exp(-since * 3.2), lit);
  vec3 at = brickAt(local, turn);
  vTurn = turn;
  vVeil = 1. - smoothstep(uVeil.x, uVeil.y, at.x);
  vec4 worldPosition = modelMatrix * vec4(at, 1.);
  vWorld = worldPosition.xyz;
  vec3 n = normal;
  n.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * n.xz;
  vec3 transformedNormal = normalMatrix * n;
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}`;

const fragmentShader = /* glsl */ `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
${SKY}
varying vec3 vCell;
varying vec3 vHalf;
varying vec3 vFace;
varying vec3 vWorld;
varying vec4 vTint;
varying vec3 vState;
varying float vTurn;
varying float vVeil;
uniform mat4 modelMatrix;
uniform float uFlash;
uniform vec2 uFar;
#ifdef STUD
varying float vRing;
#endif

const vec3 KEY = vec3(.60, .56, .57);
const vec3 BACK = vec3(-.45, .30, -.84);
const vec3 EDGE = ${linear('#d3c4ff')};

/** A line of the given width along an edge. Below one pixel it fades instead of flickering. */
float line(float d, float w, float px) {
  float wide = max(w, px * .5);
  return (1. - smoothstep(wide - px * .5, wide + px * .5, d)) * min(1., w / (px * .5));
}

void main() {
  vec3 view = normalize(cameraPosition - vWorld);
  vec3 n = vFace;
  float edge = 0., pane = 0.;
  vec2 q = vec2(0.);

  #ifdef STUD
    edge = clamp(vRing, 0., 1.);
  #else
    vec3 a = abs(vFace), t, b;
    vec2 p, h;
    if (a.y > .5) { p = vCell.xz; h = vHalf.xz; t = vec3(1., 0., 0.); b = vec3(0., 0., 1.); }
    else if (a.x > .5) { p = vCell.zy; h = vHalf.zy; t = vec3(0., 0., 1.); b = vec3(0., 1., 0.); }
    else { p = vCell.xy; h = vHalf.xy; t = vec3(1., 0., 0.); b = vec3(0., 1., 0.); }
    vec2 d = h - abs(p), px = fwidth(p) + 1e-4;
    q = p / h;
    vec2 bevel = (1. - smoothstep(vec2(0.), vec2(.075) + px, d)) * min(vec2(1.), .075 / px);
    n = normalize(n + t * sign(p.x) * bevel.x * .8 + b * sign(p.y) * bevel.y * .8);
    edge = max(line(d.x, .028, px.x), line(d.y, .028, px.y));
    if (((vState.x > 2.5 && vState.x < 3.5) || (vState.x > .5 && vState.x < 1.5)) && a.y < .5) {
      vec2 in2 = smoothstep(vec2(.13), vec2(.13) + px, d);
      pane = in2.x * in2.y;
      if (vState.x < 2.) pane *= mix(1., smoothstep(.035, .035 + px.x, abs(p.x)), min(1., .07 / px.x));
    }
  #endif

  n.xz = mat2(cos(vTurn), -sin(vTurn), sin(vTurn), cos(vTurn)) * n.xz;
  n = normalize(mat3(modelMatrix) * n);

  float sh = 1.;
  #if NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow ds = directionalLightShadows[0];
    sh = getShadow(directionalShadowMap[0], ds.shadowMapSize, ds.shadowIntensity, ds.shadowBias, ds.shadowRadius, vDirectionalShadowCoord[0]);
  #endif

  // Blue-violet in the shade, electric violet in the light.
  vec3 base = vTint.rgb;
  float key = max(dot(n, KEY), 0.) * sh;
  float back = pow(max(dot(n, BACK), 0.), 1.4);
  vec3 light = n.y > 0. ? mix(vec3(.26, .30, .58), vec3(.44, .52, .82), n.y) : mix(vec3(.26, .30, .58), vec3(.12, .16, .42), -n.y);
  light += vec3(1.24, 1.02, .52) * key + vec3(.42, .40, .40) * back;
  vec3 c = base * light;

  // Smooth plastic: a soft highlight, and the bright sky at grazing angles.
  float fres = .04 + .96 * pow(1. - max(dot(n, view), 0.), 5.);
  vec3 r = reflect(-view, n);
  vec3 room = mix(vec3(.12, .06, .62), vec3(.80, .66, 1.05), smoothstep(-.3, .8, r.y));
  c += room * fres * .7;
  c += vec3(.95, .85, 1.) * pow(max(dot(n, normalize(KEY + view)), 0.), 48.) * .55 * sh;
  c += vec3(.50, .42, .95) * uFlash * (.2 + .8 * back);
  c *= 1. - .42 * edge;
  c *= 1. / max(1., max(c.r, max(c.g, c.b)));

  // Windows: dark glass until the light comes on.
  vec3 glass = vec3(.035, .015, .26) + room * (fres * 1.4 + .07 + .10 * smoothstep(-.2, 1., q.y));
  vec3 lamp = mix(vec3(1.0, .49, .06), vec3(1.10, .76, .27), smoothstep(-1., .8, q.y)) * (.9 + vTint.a * .4);
  if (vState.x > 2.5) c = mix(c, lamp * 1.25, vState.z * pane);
  else c = mix(c, mix(glass, lamp, vState.z), pane);
  if (vState.x > 1.5 && vState.x < 2.5) c = vec3(1.25, .78, .2);
  if (vState.x > 4.5) c = vec3(1.4, .94, 2.4);
  #ifndef STUD
    if (vState.x > 3.5 && vState.x < 4.5 && abs(vFace.y) < .5) c = mix(vec3(.62, .26, 1.7), vec3(1.5, 1.02, 2.5), 1. - smoothstep(.2, .7, abs(q.y)));
  #endif

  // A brick that has just landed glows along its edges, then settles.
  float heat = vState.y;
  c += EDGE * edge * heat * 2.2 * (1. - pane) + base * heat * .55;

  // Far things fade into the haze, and the feet of the towers into the clouds.
  vec3 ray = vWorld - cameraPosition;
  vec2 at = skyUv(normalize(ray));
  float far = 1. - exp(-max(length(ray) - uFar.x, 0.) / uFar.y);
  // Lit windows shine through the haze a little longer than the walls do.
  float shine = vState.x > 2.5 && vState.x < 3.5 || vState.x < 1.5 ? pane * vState.z : 0.;
  c = mix(c, skySoft(at), far * (1. - .5 * shine));
  float wisp = texture2D(uSky, vec2(dot(vWorld.xz, vec2(.013, .009)) + uTime * .002, vWorld.y * .024 + .2), 2.5).r * 7.;
  float mist = 1. - smoothstep(-9., 5., vWorld.y + wisp - 3.);
  mist = max(mist, vVeil);
  c = mix(c, skyAt(at, 0.), mist * (1. - .3 * shine * (1. - mist)));
  gl_FragColor = vec4(c, 1.);
}`;

const depthVertex = /* glsl */ `
${MOVE}
varying vec2 vDepth;
void main() {
  float turn;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(brickAt(position * iSize, turn), 1.);
  vDepth = gl_Position.zw;
}`;

const depthFragment = /* glsl */ `
#include <packing>
varying vec2 vDepth;
void main() { gl_FragColor = packDepthToRGBA(.5 * vDepth.x / vDepth.y + .5); }`;

/** A stud: a short cylinder with a softened rim. `uv.x` marks the rim, which glows. */
function studGeometry(sides: number) {
  const profile: [r: number, y: number, slope: number, rim: number][] = [
    [0.3, 0, 0, 0],
    [0.3, 0.16, 0, 0.1],
    [0.265, 0.2, 0.8, 1],
    [0.22, 0.205, 1, 0],
  ];
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (const [r, y, slope, rim] of profile)
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI * 2;
      const flat = Math.sqrt(1 - slope * slope);
      position.push(Math.cos(a) * r, y, Math.sin(a) * r);
      normal.push(Math.cos(a) * flat, slope, Math.sin(a) * flat);
      uv.push(rim, 0);
    }
  position.push(0, 0.205, 0);
  normal.push(0, 1, 0);
  uv.push(0, 0);
  for (let row = 0; row < profile.length - 1; row++)
    for (let i = 0; i < sides; i++) {
      const a = row * sides + i;
      const b = row * sides + ((i + 1) % sides);
      index.push(a, a + sides, b, b, a + sides, b + sides);
    }
  const top = (profile.length - 1) * sides;
  for (let i = 0; i < sides; i++) index.push(top + i, position.length / 3 - 1, top + ((i + 1) % sides));
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

const boxGeometry = () => {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.index = box.index;
  geometry.setAttribute('position', box.attributes.position);
  geometry.setAttribute('normal', box.attributes.normal);
  geometry.setAttribute('uv', box.attributes.uv);
  return geometry;
};

export class BrickMaterials {
  brick: THREE.ShaderMaterial;
  stud: THREE.ShaderMaterial;
  shadow: THREE.ShaderMaterial;

  constructor(uniforms: WorldUniforms) {
    const make = (defines: Record<string, string>) => {
      const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, defines, lights: true });
      material.uniforms = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...uniforms };
      return material;
    };
    this.brick = make({});
    this.stud = make({ STUD: '' });
    this.shadow = new THREE.ShaderMaterial({ vertexShader: depthVertex, fragmentShader: depthFragment, uniforms: { uTime: uniforms.uTime, uGroup: uniforms.uGroup } });
  }

  dispose() {
    [this.brick, this.stud, this.shadow].forEach((m) => m.dispose());
  }
}

interface Stud {
  x: number;
  y: number;
  z: number;
  brick: number;
  cover: number;
}

/** A set of bricks that land and light up. All movement happens on the graphics card. */
export class BrickSet {
  mesh: THREE.Mesh;
  studs: THREE.Mesh;
  private time: THREE.InstancedBufferAttribute;
  private studTime: THREE.InstancedBufferAttribute;
  private studCover: THREE.InstancedBufferAttribute;
  private studList: Stud[] = [];

  /** `sides` is how round the studs are. `roofsOnly` leaves out studs that another brick will cover. */
  constructor(public bricks: Brick[], materials: BrickMaterials, { sides = 14, roofsOnly = false } = {}) {
    const n = bricks.length;
    const at = new Float32Array(n * 3);
    const size = new Float32Array(n * 3);
    const tint = new Float32Array(n * 4);
    const meta = new Float32Array(n * 3);
    const colour = new THREE.Color();
    const above = new Map<number, number>();
    const cell = (x: number, y: number, z: number) => (x + 2048) * 4194304 + (z + 1024) * 2048 + y + 1024;
    const cells = (b: Brick, visit: (x: number, z: number) => void) => {
      for (let x = Math.ceil(b.x - 0.01); x < b.x + b.w - 0.01; x++) for (let z = Math.ceil(b.z - 0.01); z < b.z + b.d - 0.01; z++) visit(x, z);
    };
    bricks.forEach((b, i) => {
      const [ox, oz] = b.out ?? [0, 0];
      at.set([b.x + b.w / 2 + ox / 2, (b.y + b.h / 2) * PLATE, b.z + b.d / 2 + oz / 2], i * 3);
      size.set([b.w + Math.abs(ox), b.h * PLATE, b.d + Math.abs(oz)], i * 3);
      const seed = Math.abs(Math.sin(b.z * 12.9898 + b.x * 78.233 + b.y * 37.719) * 43758.5453) % 1;
      colour.set(TONES[b.tone]).multiplyScalar(0.93 + seed * 0.14).toArray(tint, i * 4);
      tint[i * 4 + 3] = b.kind === 1 ? seed * 0.5 : 0;
      meta.set([b.group, b.kind, seed * 100], i * 3);
      cells(b, (x, z) => above.set(cell(x, b.y, z), i));
    });
    bricks.forEach((b, i) => {
      if (b.smooth) return;
      cells(b, (x, z) => {
        const cover = above.get(cell(x, b.y + b.h, z)) ?? -1;
        if (cover < 0 || !roofsOnly) this.studList.push({ x: x + 0.5, y: b.y + b.h, z: z + 0.5, brick: i, cover });
      });
    });

    const geometry = boxGeometry();
    const set = (g: THREE.BufferGeometry, name: string, array: Float32Array, k: number) => {
      const attribute = new THREE.InstancedBufferAttribute(array, k);
      g.setAttribute(name, attribute);
      return attribute;
    };
    set(geometry, 'iAt', at, 3);
    set(geometry, 'iSize', size, 3);
    set(geometry, 'iTint', tint, 4);
    set(geometry, 'iMeta', meta, 3);
    this.time = set(geometry, 'iTime', new Float32Array(n).fill(1e6), 1);
    geometry.instanceCount = n;

    const m = this.studList.length;
    const stud = studGeometry(sides);
    set(stud, 'iAt', new Float32Array(this.studList.flatMap((s) => [s.x, s.y * PLATE, s.z])), 3);
    set(stud, 'iSize', new Float32Array(m * 3).fill(1), 3);
    set(stud, 'iTint', new Float32Array(this.studList.flatMap((s) => [...tint.subarray(s.brick * 4, s.brick * 4 + 3), 0])), 4);
    set(stud, 'iMeta', new Float32Array(this.studList.flatMap((s) => [bricks[s.brick].group, 0, meta[s.brick * 3 + 2]])), 3);
    this.studTime = set(stud, 'iTime', new Float32Array(m).fill(1e6), 1);
    this.studCover = set(stud, 'iCover', new Float32Array(m).fill(1e6), 1);
    stud.instanceCount = m;

    this.mesh = new THREE.Mesh(geometry, materials.brick);
    this.mesh.customDepthMaterial = materials.shadow;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.studs = new THREE.Mesh(stud, materials.stud);
    this.studs.receiveShadow = true;
    this.mesh.frustumCulled = this.studs.frustumCulled = false;
  }

  /** When each brick lands, in seconds. Studs land with their brick and vanish under the one that covers them. */
  schedule(land: (index: number) => number) {
    const time = this.time.array;
    this.bricks.forEach((_, i) => (time[i] = land(i)));
    this.studList.forEach((s, i) => {
      this.studTime.array[i] = time[s.brick];
      if (s.cover >= 0) this.studCover.array[i] = time[s.cover];
    });
    this.time.needsUpdate = this.studTime.needsUpdate = this.studCover.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.studs.geometry.dispose();
  }
}
