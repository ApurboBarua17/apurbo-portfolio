import * as THREE from 'three';
import { SKY } from './shaders';
import type { Vec, WorldUniforms } from './bricks';

export interface Line {
  a: Vec;
  b: Vec;
  /** Thickness in studs. */
  width: number;
  /** Brightness. Above 1 it glows. */
  light: number;
  /** Violet instead of white, so it stands out against the glow in the sky. */
  deep?: boolean;
  /** When it draws itself, in seconds after the build starts. */
  at?: number;
}

/** Thin glowing lines: cables, lattice and lightning. They never get thinner than a pixel, they fade instead. */
export class Lines {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private start: { value: number } = { value: -1e6 };

  constructor(lines: Line[], uniforms: WorldUniforms, screen: THREE.IUniform<THREE.Vector2>, private bolt = false) {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const material = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uScreen: screen, uStart: this.start, uPower: { value: 1 } },
      vertexShader: /* glsl */ `
        attribute vec3 iA; attribute vec3 iB; attribute vec4 iLine;
        uniform vec2 uScreen; uniform float uStart;
        varying float vLight; varying float vThin; varying vec3 vWorld; varying float vSide; varying float vDeep; varying float vVeil;
        uniform float uTime; uniform vec2 uVeil;
        void main() {
          float grown = clamp((uTime - uStart - iLine.z) / .5, 0., 1.);
          vec3 b = mix(iA, iB, grown);
          vec4 wa = modelMatrix * vec4(iA, 1.), wb = modelMatrix * vec4(b, 1.);
          vec4 a = projectionMatrix * viewMatrix * wa, e = projectionMatrix * viewMatrix * wb;
          vec2 dir = (e.xy / e.w - a.xy / a.w) * uScreen;
          dir = normalize(dir + vec2(1e-5, 0.));
          vec4 p = mix(a, e, position.x);
          float px = iLine.x * projectionMatrix[1][1] / p.w * uScreen.y * .5;
          float wide = max(px, 1.25);
          vThin = min(1., px / 1.25);
          vSide = position.y;
          vLight = iLine.y;
          vDeep = iLine.w;
          vVeil = 1. - smoothstep(uVeil.x, uVeil.y, mix(iA.x, b.x, position.x));
          vWorld = mix(wa, wb, position.x).xyz;
          vec2 out2 = vec2(-dir.y, dir.x) * position.y + dir * (position.x * 2. - 1.) * .5;
          p.xy += out2 * wide / uScreen * p.w;
          gl_Position = grown <= 0. ? vec4(2., 2., 2., 1.) : p;
        }`,
      fragmentShader: /* glsl */ `
        ${SKY}
        varying float vLight; varying float vThin; varying vec3 vWorld; varying float vSide; varying float vDeep; varying float vVeil;
        uniform float uPower; uniform vec2 uFar;
        void main() {
          vec3 ray = vWorld - cameraPosition;
          vec2 at = skyUv(normalize(ray));
          #ifdef BOLT
            gl_FragColor = vec4(vec3(1., .93, 1.12) * vLight * uPower, 1.);
          #else
            vec3 c = mix(mix(vec3(.62, .48, 1.), vec3(1.), .35 * (1. - abs(vSide))), vec3(.13, .02, .62), vDeep) * vLight;
            c = mix(c, skySoft(at), 1. - exp(-max(length(ray) - uFar.x, 0.) / uFar.y));
            float mist = 1. - smoothstep(-9., 5., vWorld.y);
            gl_FragColor = vec4(c, vThin * (1. - max(mist, vVeil)));
          #endif
        }`,
      defines: bolt ? { BOLT: '' } : {},
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      ...(bolt && { blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }),
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = bolt ? -5 : 5;
    this.set(lines);
  }

  set(lines: Line[]) {
    const g = this.mesh.geometry;
    const put = (name: string, values: number[], size = 3) => g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(values), size));
    put('iA', lines.flatMap((l) => l.a));
    put('iB', lines.flatMap((l) => l.b));
    put('iLine', lines.flatMap((l) => [l.width, l.light, l.at ?? 0, l.deep ? 1 : 0]), 4);
    g.instanceCount = lines.length;
    this.mesh.visible = lines.length > 0;
  }

  begin(time: number) {
    this.start.value = time;
  }

  set power(value: number) {
    this.mesh.material.uniforms.uPower.value = value;
    if (this.bolt) this.mesh.visible = value > 0.02;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
