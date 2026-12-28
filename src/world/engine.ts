import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { HEADING, makeBuilds, rnd, type Block, type Build, type Vec, type WorldPage } from './builds';
import { Figure } from './figure';
import { Lightning } from './lightning';
import { createSky } from './sky';

const FLIGHT = 0.9;
const FOG = '#150726';

/** Seams between blocks and a lit upper edge, worked out in the shader so tall columns need one instance. */
function blockMaterial() {
  const material = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float glow;varying float vGlow;varying vec3 vCell;varying vec3 vHalf;varying vec3 vFace;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vGlow=glow;vCell=position*size;vHalf=size*.5;vFace=abs(normal);`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;varying vec3 vCell;varying vec3 vHalf;varying vec3 vFace;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 away=vHalf-abs(vCell);
        float rows=fract(vHalf.y-vCell.y);
        away.y=vFace.y>.5?1e3:min(rows,1.-rows);
        if(vFace.x>.5)away.x=1e3;
        if(vFace.z>.5)away.z=1e3;
        float near=min(away.x,min(away.y,away.z));
        float px=fwidth(near)+1e-4;
        float fade=1.-smoothstep(.12,.5,px);
        float seam=(1.-smoothstep(.02,.02+px*1.4,near))*fade;
        diffuseColor.rgb*=1.-seam*.62;
        float rim=vFace.y>.5?0.:(1.-smoothstep(0.,.1+px,vHalf.y-vCell.y))*fade;`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*(vGlow*(1.-seam*.5)+rim*.22);');
  };
  return material;
}

interface Layer {
  mesh: THREE.InstancedMesh;
  glow: THREE.InstancedBufferAttribute;
}

export class Engine {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 1, 900);
  private root = new THREE.Group();
  private sky = createSky();
  private bolt = new Lightning();
  private figure = new Figure();
  private flash = new THREE.DirectionalLight('#cdbcff', 0);
  private rain: THREE.LineSegments;
  private drops: number[][] = [];

  private builds = makeBuilds();
  private page: WorldPage | null = null;
  private focus: number | null = null;
  private wanted: number | null = null;

  private blocks: Layer;
  private count: number;
  private from: Float32Array;
  private to: Float32Array;
  private now3: Float32Array;
  private sizeFrom: Float32Array;
  private sizeTo: Float32Array;
  private sizeNow: Float32Array;
  private tint: { from: Float32Array; to: Float32Array };
  private light: { from: Float32Array; to: Float32Array };
  private delay: Float32Array;
  private flying: { start: number; length: number; kind: 'page' | 'focus' } | null = null;

  private ground: Layer;
  private cells: { x: number; z: number; w: number; d: number }[] = [];
  private high: { from: Float32Array; to: Float32Array; now: Float32Array };
  private rising: { start: number } | null = null;

  private clock = new THREE.Clock();
  private time = 0;
  private nextStrike = 4.5;
  private calm: boolean;
  private frame = 0;
  private wide = true;
  private pointer = { x: 0, y: 0 };
  private view = { heading: HEADING, tilt: 0.16, eye: 8, distance: 62, x: 0, z: 0 };
  private slow = 0;
  private tier = 0;
  private covered = false;
  private stopped = false;
  /** While the storm is paused a frame is drawn only when this is set. */
  private stale = true;

  constructor(canvas: HTMLCanvasElement, calm: boolean, private onSlow?: () => void) {
    this.calm = calm;
    const small = window.innerWidth < 820;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    this.scene.fog = new THREE.Fog(FOG, 60, 190);
    this.scene.add(this.sky.mesh, this.root, this.bolt.group);

    // Dim sky light, and a strong violet light from behind that draws the edges.
    this.scene.add(new THREE.HemisphereLight('#9a6bd0', '#1c0e2e', 1.3));
    const front = new THREE.DirectionalLight('#b58be6', 1.15);
    front.position.set(-10, 26, 44);
    const back = new THREE.DirectionalLight('#cda6ff', 3.3);
    back.position.set(34, 30, -30);
    back.castShadow = true;
    back.shadow.mapSize.setScalar(small ? 1024 : 2048);
    Object.assign(back.shadow.camera, { left: -36, right: 36, top: 40, bottom: -24, near: 1, far: 130 });
    back.shadow.bias = -0.0006;
    back.shadow.normalBias = 0.05;
    this.flash.position.set(-20, 44, -20);
    this.scene.add(front, back, this.flash);

    this.count = Math.max(...Object.values(this.builds).map((b) => b.blocks.length));
    const n = this.count;
    this.blocks = this.layer(n);
    [this.from, this.to, this.now3] = [0, 0, 0].map(() => new Float32Array(n * 3));
    [this.sizeFrom, this.sizeTo, this.sizeNow, this.delay] = [0, 0, 0, 0].map(() => new Float32Array(n));
    this.tint = { from: new Float32Array(n * 3), to: new Float32Array(n * 3) };
    this.light = { from: new Float32Array(n), to: new Float32Array(n) };
    this.blocks.mesh.castShadow = this.blocks.mesh.receiveShadow = true;
    this.root.add(this.blocks.mesh, this.figure.group);

    this.layCells(small);
    this.ground = this.layer(this.cells.length);
    this.ground.mesh.receiveShadow = true;
    const c = this.cells.length;
    this.high = { from: new Float32Array(c), to: new Float32Array(c), now: new Float32Array(c) };
    this.scene.add(this.ground.mesh);

    const drops = small ? 240 : 620;
    for (let i = 0; i < drops; i++) this.drops.push([(Math.random() - 0.5) * 100, Math.random() * 60, (Math.random() - 0.5) * 100, 46 + Math.random() * 30]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(drops * 6), 3));
    this.rain = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#b9a2ff', transparent: true, opacity: 0.16, fog: false }));
    this.rain.frustumCulled = false;
    this.rain.visible = !calm;
    this.scene.add(this.rain);

    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, target);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.3, 0.55, 0.9);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.move, { passive: true });
    window.addEventListener('scroll', this.scrolled, { passive: true });
    document.addEventListener('visibilitychange', this.wake);
    this.wake();
  }

  /* ---- what the pages can ask for ---- */

  setPage(page: WorldPage) {
    if (page === this.page) return;
    const first = this.page === null;
    this.page = page;
    this.stale = true;
    this.focus = this.wanted = null;
    const build = this.builds[page];
    this.fly(first);

    this.high.from.set(this.high.now);
    this.cells.forEach((c, i) => (this.high.to[i] = build.ground(c.x, c.z)));
    this.rising = { start: this.time };

    if (first) this.figure.place(build.home[0], build.home[1] + 34, build.home[2]);
    this.figure.go(build.home, this.time + (this.calm ? -9 : first ? 2.1 : 0.9), 1.1, first ? 0 : 7);
    if (first) Object.assign(this.view, { eye: build.eye, distance: build.distance * 1.18, tilt: build.tilt + 0.12 });
    if (!first && !this.calm) window.setTimeout(() => this.strike(), 350);
  }

  setFocus(index: number | null) {
    this.wanted = index;
    this.stale = true;
  }

  /** Lightning. With no target it hits somewhere on the ridge. */
  strike(index?: number) {
    if (this.calm || !this.page || this.covered) return;
    const hit = index === undefined ? undefined : this.builds[this.page].hits[index];
    const side = this.right();
    const back = new THREE.Vector3(-Math.sin(this.view.heading), 0, -Math.cos(this.view.heading));
    const far = back.multiplyScalar(74 + Math.random() * 20).addScaledVector(side, -10 + Math.random() * 60);
    const end = hit ? new THREE.Vector3(...hit) : far.setY(6);
    if (this.bolt.strike(this.time, end, !!hit, this.camera)) this.sky.aim(this.bolt.middle.clone().sub(this.camera.position));
  }

  /** Lightning at a point on the screen. */
  strikeAt(x: number, y: number) {
    if (this.calm || this.covered) return;
    const { width, height } = this.renderer.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), this.camera);
    const end = ray.ray.at(this.view.distance + 26, new THREE.Vector3());
    if (this.bolt.strike(this.time, end, false, this.camera)) this.sky.aim(this.bolt.middle.clone().sub(this.camera.position));
  }

  setCalm(calm: boolean) {
    if (this.calm && !calm) this.nextStrike = this.time + 2;
    this.calm = calm;
    this.stale = true;
    this.rain.visible = !calm && this.tier < 3;
  }

  dispose() {
    this.stopped = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.move);
    window.removeEventListener('scroll', this.scrolled);
    document.removeEventListener('visibilitychange', this.wake);
    this.composer.dispose();
    this.renderer.dispose();
  }

  /** For tests: jump ahead. */
  skip(seconds: number) {
    this.time += seconds;
    this.settle(1);
  }

  /* ---- setup ---- */

  private layer(n: number): Layer {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const glow = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    geometry.setAttribute('glow', glow);
    const mesh = new THREE.InstancedMesh(geometry, blockMaterial(), n);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    mesh.frustumCulled = false;
    return { mesh, glow };
  }

  /** Small blocks in the middle, larger ones further out. Nothing behind the camera. */
  private layCells(small: boolean) {
    const add = (step: number, inner: number, outer: number) => {
      const r = Math.ceil(outer / step);
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j++) {
          const x = i * step;
          const z = j * step;
          const square = Math.max(Math.abs(x), Math.abs(z));
          if (square < inner || Math.hypot(x, z) > outer) continue;
          if (x * Math.sin(HEADING) + z * Math.cos(HEADING) > 54) continue;
          this.cells.push({ x, z, w: step, d: step });
        }
    };
    add(1, 0, 28.5);
    // 28.5 is the outer edge of the middle, so the next ring starts one and a half blocks later.
    this.cells = this.cells.filter((c) => Math.max(Math.abs(c.x), Math.abs(c.z)) <= 22);
    add(3, 24, small ? 100 : 132);
  }

  /* ---- moving blocks ---- */

  private fly(first = false) {
    const build: Build = this.builds[this.page!];
    const page = this.focus === null && this.flying === null ? 'page' : 'focus';
    const kind = first ? 'page' : page;
    this.start(build, kind, first);
  }

  private start(build: Build, kind: 'page' | 'focus', first: boolean) {
    const colour = new THREE.Color();
    const span = first ? 2.6 : kind === 'page' ? 1.35 : 0;
    this.from.set(this.now3);
    this.sizeFrom.set(this.sizeNow);
    this.tint.from.set(this.blocks.mesh.instanceColor!.array as Float32Array);
    this.light.from.set(this.blocks.glow.array as Float32Array);

    for (let i = 0; i < this.count; i++) {
      const j = i * 3;
      const block: Block | undefined = build.blocks[i];
      if (!block) {
        this.to[j] = this.from[j];
        this.to[j + 1] = -3;
        this.to[j + 2] = this.from[j + 2];
        this.tint.to.set(this.tint.from.subarray(j, j + 3), j);
        this.light.to[i] = this.sizeTo[i] = 0;
        this.delay[i] = kind === 'page' ? Math.random() * 0.4 : 0;
        continue;
      }
      const [x, y, z] = block.at;
      const chosen = this.focus !== null && block.group === this.focus;
      const dimmed = this.focus !== null && !chosen && block.group >= 0;
      const slide: Vec = chosen && build.slide ? build.slide : [0, 0, 0];
      this.to[j] = x + slide[0];
      this.to[j + 1] = y + slide[1];
      this.to[j + 2] = z + slide[2];
      this.sizeTo[i] = 1;
      colour.set(block.colour).toArray(this.tint.to, j);
      this.light.to[i] = block.glow * (chosen ? 1.9 : dimmed ? 0.22 : 1);
      // From the ground up, spreading outwards.
      this.delay[i] = kind === 'page' ? Math.min(1, (y * 1.1 + Math.hypot(x, z) * 0.5) / 34) * span + Math.random() * 0.22 : Math.random() * 0.12;
      if (this.sizeFrom[i] < 0.01) {
        this.from[j] = x + (rnd(i, 1) - 0.5) * 5;
        this.from[j + 1] = y + 14 + rnd(i, 2) * 14;
        this.from[j + 2] = z + (rnd(i, 3) - 0.5) * 5;
        this.sizeFrom[i] = 0;
        this.tint.from.set(this.tint.to.subarray(j, j + 3), j);
      }
    }
    this.flying = { start: this.calm ? this.time - 99 : this.time, length: span + 0.22 + FLIGHT, kind };
  }

  private moveBlocks() {
    if (!this.flying) return;
    const { start, length, kind } = this.flying;
    const elapsed = this.time - start;
    const matrix = this.blocks.mesh.instanceMatrix.array as Float32Array;
    const colours = this.blocks.mesh.instanceColor!.array as Float32Array;
    const glow = this.blocks.glow.array as Float32Array;
    const duration = kind === 'page' ? FLIGHT : 0.6;
    for (let i = 0; i < this.count; i++) {
      const j = i * 3;
      const t = Math.min(1, Math.max(0, (elapsed - this.delay[i]) / duration));
      const ease = 1 - (1 - t) ** 4;
      const landed = this.sizeFrom[i] > 0.5;
      const lift = kind === 'page' && landed ? Math.sin(t * Math.PI) * 5 : 0;
      for (let k = 0; k < 3; k++) {
        this.now3[j + k] = this.from[j + k] + (this.to[j + k] - this.from[j + k]) * ease;
        colours[j + k] = this.tint.from[j + k] + (this.tint.to[j + k] - this.tint.from[j + k]) * ease;
      }
      const size = landed ? this.sizeFrom[i] + (this.sizeTo[i] - this.sizeFrom[i]) * ease : Math.min(1, t * 4) * this.sizeTo[i];
      this.sizeNow[i] = size;
      glow[i] = this.light.from[i] + (this.light.to[i] - this.light.from[i]) * ease;
      const m = i * 16;
      matrix[m] = matrix[m + 5] = matrix[m + 10] = size;
      matrix[m + 12] = this.now3[j];
      matrix[m + 13] = this.now3[j + 1] + lift;
      matrix[m + 14] = this.now3[j + 2];
      matrix[m + 15] = 1;
    }
    this.blocks.mesh.instanceMatrix.needsUpdate = true;
    this.blocks.mesh.instanceColor!.needsUpdate = true;
    this.blocks.glow.needsUpdate = true;
    this.renderer.shadowMap.needsUpdate = true;
    if (elapsed > length) this.flying = null;
  }

  /** The land rises in a wave from the middle. */
  private moveGround() {
    if (!this.rising) return;
    const elapsed = this.calm ? 99 : this.time - this.rising.start;
    const matrix = this.ground.mesh.instanceMatrix.array as Float32Array;
    const colours = this.ground.mesh.instanceColor!.array as Float32Array;
    this.cells.forEach((c, i) => {
      const t = Math.min(1, Math.max(0, (elapsed - Math.hypot(c.x, c.z) * 0.013 - rnd(i) * 0.25) / 1.3));
      const back = 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
      const h = this.high.from[i] + (this.high.to[i] - this.high.from[i]) * back;
      this.high.now[i] = h;
      const tall = Math.max(0.2, h + 4);
      const m = i * 16;
      matrix[m] = c.w;
      matrix[m + 5] = tall;
      matrix[m + 10] = c.d;
      matrix[m + 12] = c.x;
      matrix[m + 13] = h + 0.5 - tall / 2;
      matrix[m + 14] = c.z;
      matrix[m + 15] = 1;
      const shade = 0.72 + rnd(c.x, 4, c.z) * 0.34;
      const up = Math.min(1, Math.max(0, h) / 26);
      colours[i * 3] = (0.05 + up * 0.07) * shade;
      colours[i * 3 + 1] = (0.028 + up * 0.036) * shade;
      colours[i * 3 + 2] = (0.083 + up * 0.115) * shade;
    });
    this.ground.mesh.instanceMatrix.needsUpdate = true;
    this.ground.mesh.instanceColor!.needsUpdate = true;
    if (elapsed > 4.4) this.rising = null;
  }

  /* ---- every frame ---- */

  private right() {
    return new THREE.Vector3(Math.cos(this.view.heading), 0, -Math.sin(this.view.heading));
  }

  private settle(k: number) {
    if (!this.page) return;
    const build = this.builds[this.page];
    const stop = this.focus !== null ? build.stops[this.focus] : undefined;
    if (this.calm) k = 1;
    const scroll = this.calm ? 0 : Math.min(1.6, window.scrollY / window.innerHeight);
    const v = this.view;
    const to = (key: keyof typeof v, value: number, rate = 0.035) => (v[key] += (value - v[key]) * (k === 1 ? 1 : rate));
    to('heading', HEADING + (this.calm ? 0 : this.pointer.x) * 0.16 - scroll * 0.13 + (this.calm ? 0 : Math.sin(this.time * 0.1) * 0.05));
    to('tilt', build.tilt + (this.calm ? 0 : this.pointer.y) * 0.05 + scroll * 0.05);
    to('eye', build.eye + (stop ? (stop[1] - build.eye) * 0.45 : 0));
    to('x', stop ? stop[0] * 0.45 : 0);
    to('z', stop ? stop[2] * 0.45 : 0);
    const narrow = this.wide ? Math.max(1.07, 1.62 / this.camera.aspect) : Math.min(1.75, 0.86 / this.camera.aspect) * (build.narrow ?? 1);
    to('distance', build.distance * narrow * (stop ? 0.86 : 1));
  }

  private tick = () => {
    if (this.stopped || document.hidden) return;
    this.frame = requestAnimationFrame(this.tick);
    const real = this.clock.getDelta();
    if (this.covered || (this.calm && !this.stale)) return;
    this.stale = false;
    const dt = Math.min(real, 0.05);
    this.time += dt;
    this.adapt(real);

    if (this.page && this.wanted !== this.focus && (!this.flying || this.flying.kind === 'focus')) {
      this.focus = this.wanted;
      const build = this.builds[this.page];
      this.start(build, 'focus', false);
      const stop = this.focus === null ? build.home : build.stops[this.focus];
      if (stop) this.figure.go(stop, this.calm ? this.time - 9 : this.time, 0.95, 5);
    }

    this.moveBlocks();
    this.moveGround();
    this.settle(0);
    if (!this.wide) this.place();

    const v = this.view;
    const flat = Math.cos(v.tilt) * v.distance;
    this.camera.position.set(v.x + Math.sin(v.heading) * flat, v.eye + Math.sin(v.tilt) * v.distance, v.z + Math.cos(v.heading) * flat);
    this.camera.lookAt(v.x, v.eye, v.z);
    const fog = this.scene.fog as THREE.Fog;
    fog.near = v.distance * 0.85;
    fog.far = v.distance + 118;

    this.root.position.y = this.page && this.builds[this.page].floats && !this.calm ? Math.sin(this.time * 0.7) * 0.8 : 0;
    this.figure.update(this.time, v.heading, this.calm ? 0 : this.pointer.x, this.calm);
    if (!this.calm && this.time > this.nextStrike) {
      this.strike(this.page === 'contact' && Math.random() < 0.6 ? 0 : undefined);
      this.nextStrike = this.time + 5 + Math.random() * 6;
    }
    const light = this.bolt.update(this.time);
    this.flash.intensity = light * 4;
    this.sky.update(this.calm ? 40 : this.time, light);
    this.fall(dt);

    if (this.tier === 0) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  };

  private fall(dt: number) {
    if (!this.rain.visible) return;
    const p = this.rain.geometry.attributes.position as THREE.BufferAttribute;
    this.drops.forEach((d, i) => {
      d[1] -= d[3] * dt;
      if (d[1] < 0) d[1] = 60;
      p.setXYZ(i * 2, d[0], d[1], d[2]);
      p.setXYZ(i * 2 + 1, d[0] + 0.22, d[1] + 1.7, d[2]);
    });
    p.needsUpdate = true;
  }

  /** On a slow device: drop the glow first, then resolution, then rain and shadows, then pause the storm. */
  private adapt(real: number) {
    if (this.time < 1 || this.calm || real > 2) return;
    this.slow = Math.max(0, this.slow + (real > 0.03 ? real : -real * 0.6));
    if (this.slow < 1.2) return;
    this.slow = 0;
    this.tier = Math.min(4, this.tier + (real > 0.1 ? 2 : 1));
    if (this.tier >= 3) {
      this.rain.visible = false;
      this.renderer.shadowMap.enabled = false;
      for (const { mesh } of [this.blocks, this.ground]) (mesh.material as THREE.Material).needsUpdate = true;
    }
    this.resize();
    if (this.tier === 4) this.onSlow?.();
  }

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.wide = w > 900;
    const ratio = Math.min(window.devicePixelRatio, this.tier > 1 ? 1 : this.wide ? 1.75 : 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.place();
    this.stale = true;
    this.scrolled();
  };

  /** Text sits on the left of a wide screen and at the top of a narrow one, so the world makes room. */
  private place() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rise = this.page && this.builds[this.page].rises ? Math.min(1, window.scrollY / (h * 0.45)) * 0.44 : 0;
    this.camera.setViewOffset(w, h, this.wide ? -w * 0.2 : 0, h * (this.wide ? 0.015 : rise - 0.23), w, h);
    this.camera.updateProjectionMatrix();
  }

  private move = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    this.pointer.x = e.clientX / window.innerWidth - 0.5;
    this.pointer.y = e.clientY / window.innerHeight - 0.5;
  };

  /** Rest while a solid section hides the whole canvas. */
  private scrolled = () => {
    const h = window.innerHeight;
    if (!this.wide) this.stale = true;
    this.covered = [...document.querySelectorAll('[data-cover]')].some((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= 0 && r.bottom >= h;
    });
  };

  private wake = () => {
    if (document.hidden || this.stopped) return;
    cancelAnimationFrame(this.frame);
    this.clock.getDelta();
    this.frame = requestAnimationFrame(this.tick);
  };
}
