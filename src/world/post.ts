import * as THREE from 'three';
import { compile } from './compile';

const LEVELS = 5;

const vertexShader = 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';

/** Keeps only what is brighter than white, then shrinks it. */
const down = /* glsl */ `
varying vec2 vUv;uniform sampler2D uMap;uniform vec2 uPx;uniform float uFirst;
vec3 s(float x,float y){vec3 c=texture2D(uMap,vUv+vec2(x,y)*uPx).rgb;return uFirst>.5?min(max(c-1.,0.),vec3(6.)):c;}
void main(){
  vec3 e=s(0.,0.),a=s(-2.,2.),b=s(0.,2.),c=s(2.,2.),d=s(-2.,0.),f=s(2.,0.),g=s(-2.,-2.),h=s(0.,-2.),i=s(2.,-2.);
  vec3 j=s(-1.,1.),k=s(1.,1.),l=s(-1.,-1.),m=s(1.,-1.);
  gl_FragColor=vec4(e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125,1.);
}`;

const up = /* glsl */ `
varying vec2 vUv;uniform sampler2D uMap;uniform vec2 uPx;
vec3 s(float x,float y){return texture2D(uMap,vUv+vec2(x,y)*uPx).rgb;}
void main(){gl_FragColor=vec4((s(0.,0.)*4.+(s(-1.,0.)+s(1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(-1.,1.)+s(1.,1.)+s(-1.,-1.)+s(1.,-1.))/16.,1.);}`;

/** Adds the glow, rolls off highlights towards a white with some lavender in it, and dithers so gradients show no bands. */
const last = /* glsl */ `
varying vec2 vUv;uniform sampler2D uMap;uniform sampler2D uGlow;uniform float uStrength;
float n(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec3 c=texture2D(uMap,vUv).rgb+texture2D(uGlow,vUv).rgb*uStrength;
  float m=max(c.r,max(c.g,c.b)),k=m<.8?m:.8+.2*(1.-exp(-(m-.8)/.2));
  c=mix(c*k/max(m,1e-4),k*vec3(.9,.75,1.),clamp((m-1.1)*.42,0.,1.)*.9);
  c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
  gl_FragColor=vec4(c+(n(gl_FragCoord.xy)-.5)/255.,1.);
}`;

/** Draws the scene at full quality, then adds a soft glow around everything brighter than white. */
export class Post {
  /** One pixel of the same kind as the scene, which nobody sees. What is drawn there once is ready when it is needed. */
  readonly pixel: THREE.WebGLRenderTarget;
  private scene: THREE.WebGLRenderTarget;
  private chain: THREE.WebGLRenderTarget[] = [];
  private quad = new THREE.Mesh(new THREE.BufferGeometry());
  private flat = new THREE.Scene();
  private eye = new THREE.Camera();
  private shrink = this.pass(down, { uFirst: { value: 0 } });
  private grow = this.pass(up, {}, THREE.AdditiveBlending);
  private final = this.pass(last, { uGlow: { value: null }, uStrength: { value: 0.5 } });

  constructor(private renderer: THREE.WebGLRenderer) {
    this.quad.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.quad.frustumCulled = false;
    this.flat.add(this.quad);
    // Nearly every device can smooth edges and keep light brighter than white at once. The rest get what they can do.
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const deep = !!(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'));
    const type = deep ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const steps = Array.from((gl.getInternalformatParameter(gl.RENDERBUFFER, deep ? gl.RGBA16F : gl.RGBA8, gl.SAMPLES) as Int32Array | null) ?? []);
    this.scene = new THREE.WebGLRenderTarget(1, 1, { type, samples: Math.min(4, Math.max(0, ...steps)) });
    this.pixel = this.scene.clone();
    for (let i = 0; i < LEVELS; i++) this.chain.push(new THREE.WebGLRenderTarget(1, 1, { type, depthBuffer: false }));
  }

  size(width: number, height: number) {
    this.scene.setSize(width, height);
    this.chain.forEach((t, i) => t.setSize(Math.max(1, width >> (i + 1)), Math.max(1, height >> (i + 1))));
  }

  /** Compiles the programs of all passes in the background. Each one answers whether it works. */
  compile() {
    return [this.shrink, this.grow, this.final].map((material) => {
      this.quad.material = material;
      return compile(this.renderer, this.quad, this.eye, material === this.final ? null : this.pixel);
    });
  }

  render(scene: THREE.Scene, camera: THREE.Camera) {
    this.renderer.setRenderTarget(this.scene);
    this.renderer.render(scene, camera);
    this.chain.forEach((target, i) => {
      this.shrink.uniforms.uFirst.value = i === 0 ? 1 : 0;
      this.draw(this.shrink, i === 0 ? this.scene : this.chain[i - 1], target);
    });
    this.renderer.autoClear = false;
    for (let i = LEVELS - 1; i > 0; i--) this.draw(this.grow, this.chain[i], this.chain[i - 1]);
    this.renderer.autoClear = true;
    this.final.uniforms.uGlow.value = this.chain[0].texture;
    this.draw(this.final, this.scene, null);
  }

  dispose() {
    [this.scene, this.pixel, ...this.chain].forEach((t) => t.dispose());
    [this.shrink, this.grow, this.final].forEach((m) => m.dispose());
    this.quad.geometry.dispose();
  }

  private pass(fragmentShader: string, uniforms: Record<string, THREE.IUniform>, blending: THREE.Blending = THREE.NoBlending) {
    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { uMap: { value: null }, uPx: { value: new THREE.Vector2() }, ...uniforms },
      blending,
      depthTest: false,
      depthWrite: false,
    });
  }

  private draw(material: THREE.ShaderMaterial, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget | null) {
    material.uniforms.uMap.value = from.texture;
    material.uniforms.uPx.value.set(1 / from.width, 1 / from.height);
    this.quad.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.flat, this.eye);
  }
}
