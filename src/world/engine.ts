import * as THREE from 'three';
import { GROUPS, type WorldUniforms } from './bricks';
import { ORDER, type WorldPage } from './city';
import { createClouds } from './clouds';
import { Lightning } from './lightning';
import { Pace } from './pace';
import { Post } from './post';
import { Quarter } from './quarter';
import { createSky, loadSky, skyUniforms } from './sky';

/** How far apart two districts are while the camera flies from one to the next. */
const STEP = 170;
/** From this width on, text stands beside the city instead of above it. */
const WIDE = 1024;
/** The most pixels drawn in a frame: a laptop with a high-resolution screen gets all of its own. */
const PIXELS = 6e6;
/** Milliseconds between two frames at least. Displays above 100 Hz show every second frame, which saves battery. */
const REST = 9.5;

export interface EngineOptions {
  base: string;
  /** File name of the sky painting. */
  sky: string;
  /** For visitors who asked for less motion: a finished city that stands still. */
  calm: boolean;
  /** Called when the machine cannot keep up at any size, or stops drawing altogether. */
  tooSlow: () => void;
}

export class Engine {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(34, 1, 4, 900);
  time = 0;
  /** What the camera looks at, and how it gets there. */
  readonly view = { x: 0, y: 14, distance: 92, pitch: 0.13, heading: 0 };

  private post: Post;
  private scene = new THREE.Scene();
  private screen = { value: new THREE.Vector2(1, 1) };
  private uniforms: WorldUniforms = {
    ...skyUniforms(),
    uGroup: { value: Array.from({ length: GROUPS }, () => new THREE.Vector4()) },
    uFlash: { value: 0 },
    uFar: { value: new THREE.Vector2(96, 150) },
    uVeil: { value: new THREE.Vector2(-1e6, -1e5) },
  };
  private sun = new THREE.DirectionalLight('#fff', 1);
  private clouds: ReturnType<typeof createClouds> | null = null;
  private lightning = new Lightning(this.uniforms, this.screen);
  private quarters = new Map<WorldPage, Quarter>();
  private here: Quarter | null = null;
  private focus: number | null = null;
  private speed = { x: 0 };
  private pointer = new THREE.Vector2();
  private lean = new THREE.Vector2();
  private nextBolt = 4;
  private frame = 0;
  private last = 0;
  private ready = false;
  private gone = false;
  private pace = new Pace();
  private paused = false;
  private width = 0;
  private height = 0;
  private density = 0;
  /** Pixels per CSS pixel at full resolution. */
  private full = 1;

  constructor(private canvas: HTMLCanvasElement, private options: EngineOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.post = new Post(this.renderer);
    this.scene.add(createSky(this.uniforms));
    this.scene.add(this.lightning.bolt.mesh);
    this.sun.position.set(60, 56, 57);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(2048);
    Object.assign(this.sun.shadow.camera, { left: -46, right: 46, top: 46, bottom: -40, near: 1, far: 220 });
    this.sun.shadow.normalBias = 0.12;
    this.sun.shadow.bias = -0.0008;
    this.scene.add(this.sun, this.sun.target);
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.point, { passive: true });
    canvas.addEventListener('webglcontextlost', this.lost);
  }

  /** Loads the pictures, prepares the shaders, then starts the loop. */
  async start(page: WorldPage, focus: number | null) {
    const { base } = this.options;
    const [sky, light, puffs] = await Promise.all([this.options.sky, 'light', 'puffs'].map((name) => loadSky(`${base}world/${name}.webp`, true, this.renderer)));
    if (this.gone) return;
    this.uniforms.uSky.value = sky;
    this.uniforms.uSkyLight.value = light;
    this.clouds = createClouds(this.uniforms, puffs);
    this.scene.add(this.clouds.mesh);
    this.ready = true;
    this.setPage(page);
    this.setFocus(focus);
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.gone) return;
    this.pause(this.paused);
  }

  pause(on: boolean) {
    this.paused = on;
    cancelAnimationFrame(this.frame);
    if (on || !this.ready || this.gone) return;
    this.last = performance.now();
    this.pace.restart();
    this.frame = requestAnimationFrame(this.options.calm ? this.still : this.loop);
  }

  /** In calm mode there is no loop. One new picture is drawn when something changes. */
  private still = () => {
    this.step(0);
    this.draw();
  };

  private changed() {
    if (this.options.calm) this.pause(this.paused);
  }

  setPage(page: WorldPage) {
    if (!this.ready || this.here?.page === page) return;
    const from = this.here;
    const way = from && ORDER.indexOf(page) < ORDER.indexOf(from.page) ? -1 : 1;
    let next = this.quarters.get(page);
    if (!next) {
      next = new Quarter(page, this.uniforms, this.screen, this.width < WIDE ? 9 : 14);
      this.quarters.set(page, next);
    }
    if (from && !next.group.visible) next.group.position.x = from.group.position.x + way * STEP;
    if (from && !next.group.parent) next.group.position.x = from.group.position.x + way * STEP;
    this.scene.add(next.group);
    next.group.visible = true;
    next.begin(this.time, this.options.calm ? 1 : from ? 0.45 : 0.12);
    next.setFocus(null);
    this.focus = null;
    this.here = next;
    if (!from) Object.assign(this.view, this.goal());
    this.changed();
  }

  setFocus(index: number | null) {
    this.focus = index;
    this.here?.setFocus(index);
    this.changed();
  }

  /** Lightning on one item of the page, or anywhere in the clouds. */
  strike(index?: number) {
    const hits = this.here?.district.hits;
    if (this.options.calm || !this.here) return;
    if (hits && index !== undefined && hits[index]) {
      this.lightning.strike(this.time, this.here.place(hits[index]), true, this.view.x);
      this.nextBolt = this.time + 6;
    } else this.far();
  }

  strikeAt(x: number, y: number) {
    if (this.options.calm || !this.ready) return;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.camera);
    const { origin, direction } = ray.ray;
    const t = (-85 - origin.z) / direction.z;
    const at = origin.addScaledVector(direction, t);
    at.y = Math.max(at.y, -8);
    if (this.lightning.strike(this.time, at, false, this.view.x)) this.nextBolt = this.time + 6;
  }

  private far() {
    const x = this.view.x + (Math.random() - 0.32) * 110;
    if (this.lightning.strike(this.time, new THREE.Vector3(x, -10, -95 - Math.random() * 50), false, this.view.x)) this.nextBolt = this.time + 5 + Math.random() * 4;
  }

  /** The graphics card gave up. */
  private lost = () => this.options.tooSlow();

  private point = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };

  private resize = () => {
    // Phones report a new window height whenever the address bar slides away. The canvas keeps its size.
    const { clientWidth: w, clientHeight: h } = this.canvas;
    const density = window.devicePixelRatio;
    if (!w || (w === this.width && h === this.height && density === this.density)) return;
    this.width = w;
    this.height = h;
    this.density = density;
    this.fit();
  };

  private fit() {
    const { width: w, height: h } = this;
    const wide = w >= WIDE;
    this.full = Math.min(this.density, wide ? 2 : 2.5, Math.sqrt(PIXELS / (w * h)));
    const ratio = this.full * this.pace.scale;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
    this.post.size(pw, ph);
    this.screen.value.set(pw, ph);
    this.camera.aspect = w / h;
    this.camera.setViewOffset(w, h, wide ? -w * 0.19 : 0, wide ? 0 : -h * 0.2, w, h);
    this.camera.updateProjectionMatrix();
    if (this.options.calm) this.changed();
    else if (this.ready && this.paused) this.draw();
  }

  /** Where the camera should be for the page and item that are open. */
  private goal() {
    const { view, stops } = this.here!.district;
    const x = this.here!.group.position.x;
    const aspect = this.width / this.height;
    const phone = THREE.MathUtils.clamp((0.75 - aspect) / 0.29, 0, 1);
    const zoom = this.width < WIDE ? 1 + ((view.narrow ?? 1.15) - 1) * phone : Math.max(1, 1.5 / aspect);
    const goal = { x, y: view.y + (view.lift ?? 0) * phone, distance: view.distance * zoom, pitch: view.pitch };
    if (stops && this.focus !== null && stops[this.focus]) {
      const at = this.here!.place(stops[this.focus]);
      goal.x += (at.x - x) * (phone ? 0.7 : 0.3);
      goal.y += (at.y - view.y) * 0.22;
      goal.distance *= 0.93;
    }
    return goal;
  }

  private step(dt: number) {
    const { view, options } = this;
    const goal = this.goal();
    if (options.calm) Object.assign(view, goal);
    else {
      // A critically damped spring: quick to answer, soft to arrive.
      const k = 3.4;
      const pull = Math.exp(-k * dt);
      const off = view.x - goal.x;
      const c = (this.speed.x + k * off) * dt;
      this.speed.x = (this.speed.x - k * c) * pull;
      view.x = goal.x + (off + c) * pull;
      const near = 1 - Math.exp(-dt * 2.2);
      view.y += (goal.y - view.y) * near;
      view.distance += (goal.distance - view.distance) * near;
      view.pitch += (goal.pitch - view.pitch) * near;
      this.lean.lerp(this.pointer, 1 - Math.exp(-dt * 2));
      view.heading = this.lean.x * 0.035 + Math.sin(this.time * 0.11) * 0.012;
      if (this.time > this.nextBolt) {
        if (Math.random() < 0.6) this.far();
        else {
          this.lightning.rumble(this.time);
          this.nextBolt = this.time + 2.4 + Math.random() * 2.6;
        }
      }
    }
    this.lightning.update(this.time);
    for (const quarter of this.quarters.values()) {
      if (quarter !== this.here && Math.abs(quarter.group.position.x - view.x) > STEP * 0.9) quarter.group.visible = false;
      if (quarter.group.visible) quarter.update(this.time, dt, options.calm);
    }
    this.sun.position.set(view.x + 60, 56, 57);
    this.sun.target.position.set(view.x, 0, 0);
    this.clouds?.centre(view.x);
  }

  draw() {
    const v = this.view;
    const pitch = v.pitch + this.lean.y * 0.02;
    this.uniforms.uTime.value = this.time;
    this.uniforms.uFar.value.x = v.distance - 4;
    this.camera.position.set(v.x + Math.sin(v.heading) * Math.cos(pitch) * v.distance, v.y + Math.sin(pitch) * v.distance, Math.cos(v.heading) * Math.cos(pitch) * v.distance);
    this.camera.lookAt(v.x, v.y, 0);
    this.camera.updateMatrixWorld();
    this.post.render(this.scene, this.camera);
  }

  /** Moves the world on by a number of seconds without waiting for them. Used for pictures and tests. */
  skip(seconds: number, frames = Math.ceil(seconds * 10)) {
    for (let i = 0; i < frames; i++) {
      this.time += seconds / frames;
      this.step(seconds / frames);
    }
    this.draw();
  }

  private loop = (now: number) => {
    this.frame = requestAnimationFrame(this.loop);
    const gap = now - this.last;
    if (gap < REST) return;
    this.last = now;
    if (gap > 400) return;
    // A new size clears the canvas, so it has to come before the drawing.
    const verdict = this.pace.frame(gap, this.full);
    if (verdict === 'stop') return this.options.tooSlow();
    if (verdict === 'resize') this.fit();
    const dt = Math.min(gap, 60) / 1000;
    this.time += dt;
    this.step(dt);
    this.draw();
  };

  dispose() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.point);
    this.canvas.removeEventListener('webglcontextlost', this.lost);
    this.quarters.forEach((quarter) => quarter.dispose());
    this.lightning.bolt.dispose();
    this.post.dispose();
    this.renderer.dispose();
  }
}
