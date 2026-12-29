import * as THREE from 'three';
import type { Painting } from './paintings';
import { SKY } from './shaders';
import type { WorldUniforms } from './uniforms';

/** The painted storm, drawn behind everything on one triangle that covers the screen. */
export function createSky(uniforms: WorldUniforms) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const material = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uUnproject: { value: new THREE.Matrix4() } },
    vertexShader: /* glsl */ `
      uniform mat4 uUnproject;
      varying vec3 vRay;
      void main() {
        vec4 p = uUnproject * vec4(position.xy, 1., 1.);
        vRay = p.xyz / p.w;
        gl_Position = vec4(position.xy, 1., 1.);
      }`,
    fragmentShader: /* glsl */ `
      ${SKY}
      varying vec3 vRay;
      uniform float uSkyGain;
      void main() {
        vec3 r = normalize(vRay);
        // The clouds under the city stay in the shade.
        gl_FragColor = vec4(skyAt(skyUv(r), 0.) * mix(.38, 1., smoothstep(-.26, -.03, r.y)) * uSkyGain, 1.);
      }`,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  const turn = new THREE.Matrix4();
  mesh.onBeforeRender = (_r, _s, camera) => {
    turn.extractRotation(camera.matrixWorld);
    material.uniforms.uUnproject.value.multiplyMatrices(turn, camera.projectionMatrixInverse);
  };
  return mesh;
}

/** Hands a painting to the graphics card for the shaders to read. */
export function hang(painting: Painting, renderer: THREE.WebGLRenderer) {
  const texture = new THREE.Texture(painting);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
  texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  // Bitmaps cannot be turned over on the way, so the shaders read them from the top.
  texture.flipY = false;
  texture.needsUpdate = true;
  renderer.initTexture(texture);
  return texture;
}
