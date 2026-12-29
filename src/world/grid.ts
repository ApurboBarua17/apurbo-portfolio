import * as THREE from 'three';
import { HASH, INK, RAZOR, SKY } from './shaders';
import type { WorldUniforms } from './uniforms';

/** The street grid: hairlines that lie on the smoke like a sheet of laser light, with current running along them. */
export function createGrid(uniforms: WorldUniforms, block: number, level: number) {
  const geometry = new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2);
  const material = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uDrawn: { value: 1 }, uDim: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.);
        vWorld = world.xyz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      ${INK}${SKY}${RAZOR}${HASH}
      varying vec3 vWorld;
      uniform float uDrawn; uniform float uDim; uniform vec2 uFar;
      void main() {
        vec2 g = vWorld.xz / ${block.toFixed(1)} + .5;
        vec2 px = fwidth(g) + 1e-6;
        vec2 off = abs(fract(g - .5) - .5);
        vec2 d = off / px;
        vec2 room = 1. - smoothstep(vec2(.02), vec2(.16), px * uRatio);
        vec2 core = vec2(razor(d.x, 1.), razor(d.y, 1.)) * room;
        vec2 halo = vec2(spill(d.x, 7.), spill(d.y, 7.)) * room;

        // Current: points of light that run along each street.
        vec2 id = floor(g + .5);
        vec2 speed = vec2(hash(id.x * 3.1), hash(id.y * 5.3 + 9.)) - .5;
        speed = sign(speed) * (.35 + abs(speed)) * .30;
        vec2 run = (fract(vec2(g.y, g.x) * .22 - uTime * speed + vec2(hash(id.x), hash(id.y + 31.))) - .5) / .22;
        vec2 dash = exp(-run * run * 41.);
        vec2 pulse = exp(-run * run * 81.);

        float light = max(core.x * (.34 + 1.6 * dash.x), core.y * (.34 + 1.6 * dash.y));
        float glow = max(halo.x * (.10 + 1.2 * pulse.x), halo.y * (.10 + 1.2 * pulse.y));
        // A small ring where two streets cross, like a stud on a plate.
        vec2 near = (abs(fract(g - .5) - .5)) * ${block.toFixed(1)};
        float round = length(near), wide = fwidth(round) + 1e-5;
        light = max(light, razor(abs(round - .9) / wide, 1.) * (1. - smoothstep(.10, .30, wide * uRatio)) * .8);

        vec3 ray = vWorld - cameraPosition;
        float away = length(ray);
        float far = exp(-max(away - 60., 0.) / 120.);
        float smoke = texture2D(uSky, vWorld.xz * .0031 + vec2(uTime * .0016, .5), 3.).b;
        float veil = 1. - .65 * smoothstep(.02, .30, smoke);
        float drawn = 1. - smoothstep(uDrawn * 420. - 40., uDrawn * 420., length(vWorld.xz));
        vec3 c = mix(VOLT, HOT, clamp(light * .45, 0., .75)) * light * .85 + HALO * glow * .55;
        gl_FragColor = vec4(c * far * veil * drawn * uDim, 0.);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = level;
  mesh.renderOrder = -4;
  mesh.frustumCulled = false;
  return mesh;
}
