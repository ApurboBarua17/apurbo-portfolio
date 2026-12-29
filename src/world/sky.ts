import * as THREE from 'three';
import { SKY } from './shaders';

/** How the painting was made: half width and half height as tangents, pitch and yaw in radians. */
const FIT = new THREE.Vector4(0.7813, 0.4243, 0.0698, 0.1920);

export interface SkyUniforms {
  [name: string]: THREE.IUniform;
  uSky: THREE.IUniform<THREE.Texture | null>;
  uSkyLight: THREE.IUniform<THREE.Texture | null>;
  uSkyFit: THREE.IUniform<THREE.Vector4>;
  uBolt: THREE.IUniform<THREE.Vector3>;
  uTime: THREE.IUniform<number>;
}

export const skyUniforms = (): SkyUniforms => ({
  uSky: { value: null },
  uSkyLight: { value: null },
  uSkyFit: { value: FIT },
  uBolt: { value: new THREE.Vector3() },
  uTime: { value: 0 },
});

/** The painted storm, drawn behind everything on one triangle that covers the screen. */
export function createSky(uniforms: SkyUniforms) {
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
      void main() { gl_FragColor = vec4(skyAt(skyUv(normalize(vRay)), 0.), 1.); }`,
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

export function loadSky(url: string, colour: boolean, renderer: THREE.WebGLRenderer) {
  return new THREE.TextureLoader().loadAsync(url).then((texture) => {
    texture.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.wrapS = texture.wrapT = THREE.MirroredRepeatWrapping;
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return texture;
  });
}
