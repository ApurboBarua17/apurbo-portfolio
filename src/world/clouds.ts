import * as THREE from 'three';
import type { WorldUniforms } from './bricks';

/** Clouds that drift past in front of the city. Two pictures in one sheet. A negative width mirrors one. */
const PLACES: [x: number, y: number, z: number, width: number, picture: number, speed: number, shade: number][] = [
  [4, -3, 42, 42, 1, 0.9, 1],
  [42, -3, 45, -38, 0, 1, 1],
  [-32, -5, 45, 44, 0, 0.85, 0.85],
  [72, -4, 41, 38, 1, 0.95, 1],
];
const SPAN = 150;

export function createClouds(uniforms: WorldUniforms, sheet: THREE.Texture) {
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('iAt', new THREE.InstancedBufferAttribute(new Float32Array(PLACES.flatMap(([x, y, z, w]) => [x, y, z, w])), 4));
  geometry.setAttribute('iLook', new THREE.InstancedBufferAttribute(new Float32Array(PLACES.flatMap(([, , , , p, s, a]) => [p, s, a])), 3));
  geometry.instanceCount = PLACES.length;
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: uniforms.uTime, uFlash: uniforms.uFlash, uSheet: { value: sheet }, uCentre: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 iAt; attribute vec3 iLook;
      uniform float uTime; uniform float uCentre;
      varying vec2 vUv; varying float vShade;
      void main() {
        // Each cloud wraps around the middle of the view, far off to the side where it is faded out.
        float x = mod(iAt.x + uTime * iLook.y - uCentre + ${SPAN / 2}.0, ${SPAN}.0) - ${SPAN / 2}.0;
        vShade = iLook.z * (1. - smoothstep(${SPAN / 2 - 26}.0, ${SPAN / 2 - 4}.0, abs(x)));
        vUv = vec2(position.x + .5, (1. - iLook.x + position.y) * .5);
        vec3 p = vec3(uCentre + x + position.x * iAt.w, iAt.y + (position.y * .5 - .1) * abs(iAt.w), iAt.z);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uSheet; uniform float uFlash;
      varying vec2 vUv; varying float vShade;
      void main() {
        vec4 c = texture2D(uSheet, vUv);
        c.rgb += vec3(.22, .19, .3) * uFlash;
        gl_FragColor = vec4(c.rgb, c.a * vShade);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  return { mesh, centre: (x: number) => (material.uniforms.uCentre.value = x) };
}
