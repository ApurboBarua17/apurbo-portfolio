import * as THREE from 'three';
import { INK, RAZOR, SKY } from './shaders';
import type { WorldUniforms } from './uniforms';

export type Vec = [number, number, number];

export interface Line {
  a: Vec;
  b: Vec;
  /** Brightness. From about 1 on it glows. */
  light: number;
  /** Thickness in CSS pixels. */
  width?: number;
  /** When it starts to draw itself, on its owner's clock, and how long that takes. */
  at?: number;
  long?: number;
  /** Light that runs along it: studs per second. */
  flow?: number;
  /** An item on the page that dims or lights it. */
  group?: number;
}

/** Razor-thin lines with a glow around them. */
export class Lines {
  mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  clock: { value: number } = { value: 0 };

  constructor(lines: Line[], uniforms: WorldUniforms, { bolt = false, dim = 1 } = {}) {
    const geometry = new THREE.InstancedBufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
    geometry.setIndex([0, 1, 2, 0, 2, 3]);
    const material = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uClock: this.clock, uPower: { value: dim } },
      vertexShader: /* glsl */ `
        attribute vec3 iA; attribute vec3 iB; attribute vec4 iLine; attribute vec3 iMore;
        uniform vec2 uScreen; uniform float uClock; uniform float uRatio; uniform vec4 uGroup[8]; uniform float uFlash;
        varying vec3 vPlace; varying float vLong; varying float vLight; varying float vWide; varying float vReach;
        varying vec3 vWorld; varying vec3 vFlow; varying float vTip;
        void main() {
          float grown = iLine.w <= 0. ? 1. : clamp((uClock - iLine.z) / iLine.w, 0., 1.);
          vec4 group = iMore.y < -.5 ? vec4(0., 0., 0., 1.) : uGroup[int(iMore.y + .5)];
          vec4 wa = modelMatrix * vec4(iA + group.xyz, 1.), wb = modelMatrix * vec4(mix(iA, iB, grown) + group.xyz, 1.);
          vec4 a = viewMatrix * wa, b = viewMatrix * wb;
          // Cut off whatever is behind the camera.
          float near = -1.;
          if (a.z > near && b.z <= near) a = mix(a, b, (near - a.z) / (b.z - a.z));
          else if (b.z > near && a.z <= near) b = mix(b, a, (near - b.z) / (a.z - b.z));
          // A hair closer to the camera than the wall they lie on. This does not move them on the screen.
          a.xyz *= .9994; b.xyz *= .9994;
          vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
          vec2 pa = ca.xy / ca.w * uScreen * .5, pb = cb.xy / cb.w * uScreen * .5;
          float len = length(pb - pa);
          vec2 dir = len > 1e-4 ? (pb - pa) / len : vec2(1., 0.);
          vLight = iLine.x * group.w * (1. + uFlash * .8);
          vWide = iLine.y;
          vReach = (vLight > .45 ? 9. : 1.5) * uRatio + iLine.y * uRatio;
          vec4 p = position.x < .5 ? ca : cb;
          vec2 off = (vec2(-dir.y, dir.x) * position.y + dir * (position.x * 2. - 1.)) * vReach;
          p.xy += off / uScreen * 2. * p.w;
          float along = position.x < .5 ? -vReach : len + vReach;
          vPlace = vec3(along, position.y * vReach, 1.) * p.w;
          vLong = len;
          vWorld = mix(wa, wb, position.x).xyz;
          vTip = grown < 1. ? 1. : 0.;
          vFlow = vec3(iMore.x, length(iB - iA) * grown, iMore.z);
          gl_Position = grown <= 0. || (a.z > near && b.z > near) || vLight < .004 ? vec4(2., 2., 2., 1.) : p;
        }`,
      fragmentShader: /* glsl */ `
        ${INK}${SKY}${RAZOR}
        varying vec3 vPlace; varying float vLong; varying float vLight; varying float vWide; varying float vReach;
        varying vec3 vWorld; varying vec3 vFlow; varying float vTip;
        uniform float uPower; uniform vec2 uFar;
        void main() {
          vec2 p = vPlace.xy / vPlace.z;
          float past = max(max(-p.x, p.x - vLong), 0.);
          float d = length(vec2(past, p.y));
          float light = vLight;
          float u = clamp(p.x / max(vLong, 1.), 0., 1.);
          // The tip is white-hot while the line is still drawing itself.
          light += vTip * 2.4 * exp(-(1. - u) * vLong / (26. * uRatio));
          if (vFlow.x != 0.) {
            float s = (fract((u * vFlow.y - uTime * vFlow.x) / 46. + vFlow.z) - .5) * 46.;
            light += 2.6 * exp(-s * s / 1.7) + .5 * exp(-abs(s) / 5.);
          }
          float core = razor(d, vWide);
          float halo = pow(max(0., 1. - d / vReach), 3.);
          #ifdef BOLT
            vec3 c = (HOT * core * 1.8 + VOLT * halo * .5) * light * uPower;
          #else
            light *= uPower * (1. + 1.7 * charge());
            vec3 c = mix(VOLT, HOT, clamp(light * .42, 0., .9)) * core * light + HALO * halo * light * .34;
            float far = length(vWorld - cameraPosition);
            c *= exp(-max(far - uFar.x, 0.) / uFar.y);
            c *= smoothstep(-7., 7., vWorld.y);
          #endif
          gl_FragColor = vec4(c, 0.);
        }`,
      defines: bolt ? { BOLT: '' } : {},
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      // The short pieces of a bolt overlap. Taking the brightest keeps it thin.
      blendEquation: bolt ? THREE.MaxEquation : THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = bolt ? -5 : 5;
    this.set(lines);
  }

  set(lines: Line[]) {
    const g = this.mesh.geometry;
    const n = lines.length;
    const from = new Float32Array(n * 3);
    const to = new Float32Array(n * 3);
    const look = new Float32Array(n * 4);
    const more = new Float32Array(n * 3);
    for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
      const l = lines[i];
      from.set(l.a, j);
      to.set(l.b, j);
      look[k] = l.light;
      look[k + 1] = l.width ?? 1;
      look[k + 2] = l.at ?? 0;
      look[k + 3] = l.long ?? 0;
      more[j] = l.flow ?? 0;
      more[j + 1] = l.group ?? -1;
      more[j + 2] = (i * 0.618) % 1;
    }
    const put = (name: string, values: Float32Array, per: number) => g.setAttribute(name, new THREE.InstancedBufferAttribute(values, per));
    put('iA', from, 3);
    put('iB', to, 3);
    put('iLine', look, 4);
    put('iMore', more, 3);
    g.instanceCount = n;
    this.mesh.visible = n > 0;
  }

  set power(value: number) {
    this.mesh.material.uniforms.uPower.value = value;
    this.mesh.visible = value > 0.02;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
