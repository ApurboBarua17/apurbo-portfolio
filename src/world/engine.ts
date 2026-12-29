import * as THREE from 'three';
import { BrickSet, createBrickMaterial } from './bricks';
import { rnd } from './city';
import { compile } from './compile';
import { Skyline, type Block } from './facade';
import { createGrid } from './grid';
import { Lightning } from './lightning';
import { Lines } from './lines';
import { Pace } from './pace';
import type { Painting } from './paintings';
import { Place } from './place';
import { LOT, ORDER, type Shot, type WorldPage } from './places';
import { Post } from './post';
import { createSky, hang } from './sky';
import { createUniforms, type WorldUniforms } from './uniforms';

/** How far apart two places are while the camera flies from one to the next. */
const STEP = LOT * 10;
/** From this width on, text stands beside the city instead of in front of it. */
const WIDE = 1024;
/** The most pixels drawn in a frame: a laptop with a high-resolution screen gets all of its own. */
const PIXELS = 6e6;
/** Milliseconds between two frames at least. Displays above 100 Hz show every second frame, which saves battery. */
const REST = 9.5;
/** The skyline repeats after this many studs. */
const HORIZON = LOT * 46;
/** The direction the sky was painted in, and how much of a turn it follows. */
const SKY_YAW = 0.192;
const SKY_FOLLOWS = 0.78;
/** Seconds after the start when the city behind the other pages is prepared, and milliseconds a frame may spend on it. */
const SETTLED = 4;
const SPARE = 2;

export interface EngineOptions {
  /** The storm, and the light in it. */
  paintings: Promise<Painting[]>;
  /** For visitors who asked for less motion: a finished city that stands still. */
  calm: boolean;
  /** Called when the machine cannot keep up at any size, or stops drawing altogether. */
  tooSlow: () => void;
}

const VIEW = { x: 0, y: 19, z: 0, distance: 150, pitch: 0, heading: 0, shift: 0, valley: 0 };
type View = typeof VIEW;
const KEYS = Object.keys(VIEW) as (keyof View)[];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hundreds of towers on the lots behind the places. */
function horizon() {
  const blocks: Block[] = [];
  const half = HORIZON / LOT / 2;
  for (let j = 6; j <= 21; j++)
    for (let i = -half; i < half; i++) {
      const r = rnd(i, 11, j);
      if (r < 0.26) continue;
      const w = 9 + Math.floor(rnd(i, 12, j) * 4) * 2;
      const high = 12 + r ** 2.4 * 104 + j * 1.6;
      blocks.push({ x: i * LOT, z: -j * LOT, w, d: 12, low: -14, high });
      if (r > 0.72) blocks.push({ x: i * LOT, z: -j * LOT, w: w - 5, d: 7, low: high - 1, high: high + 5 + r * 9 });
    }
  return blocks;
}

export class Engine {
  readonly renderer: THREE.WebGLRenderer;
  readonly camera = new THREE.PerspectiveCamera(34, 1, 2, 1400);
  time = 0;
  /** Where the camera is right now, and how fast each part of that changes. */
  readonly view: View = { ...VIEW };
  private speed: View = { ...VIEW };

  private post: Post;
  private scene = new THREE.Scene();
  private uniforms: WorldUniforms = createUniforms();
  private lightning = new Lightning(this.uniforms);
  private sky = createSky(this.uniforms);
  private skyline = new Skyline(horizon(), this.uniforms, HORIZON);
  private grid = createGrid(this.uniforms, LOT / 2, -1.6);
  /** When the skyline and the streets joined in. */
  private joined = Infinity;
  /** Nothing to see: they hold the programs that all buildings share. */
  private samples = [new BrickSet([], [], createBrickMaterial(this.uniforms)).mesh, new Lines([], this.uniforms).mesh] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[];
  private places = new Map<WorldPage, Place>();
  private here: Place | null = null;
  /** The item the page asked for, and the one that is lit. */
  private chosen: number | null = null;
  private lit: number | null = null;
  /** Position on the page, counted in shots: for the camera, and for the construction. */
  private at = { shot: 0, build: 0 };
  private pointer = new THREE.Vector2();
  private lean = new THREE.Vector2();
  private touched = -9;
  private nextBolt = 5;
  private aim: { at: number; index: number } | null = null;
  private frame = 0;
  private last = 0;
  private ready = false;
  /** True once the city behind every page is there. */
  private prepared = false;
  private gone = false;
  private pace = new Pace();
  private paused = false;
  private width = 0;
  private height = 0;
  private density = 0;
  /** Pixels per CSS pixel at full resolution. */
  private full = 1;

  constructor(private canvas: HTMLCanvasElement, context: WebGL2RenderingContext, private options: EngineOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, context });
    // Asking for errors would hold up the page. The start checks whether all programs work.
    this.renderer.debug.checkShaderErrors = import.meta.env.DEV;
    this.renderer.toneMapping = THREE.NoToneMapping;
    // The renderer remembers this answer. Asked for later, it would have to wait until all programs are compiled.
    this.renderer.capabilities.getMaxAnisotropy();
    this.post = new Post(this.renderer);
    KEYS.forEach((key) => (this.speed[key] = 0));
    this.scene.add(this.sky, this.lightning.bolt.mesh, this.skyline.mesh, this.grid);
    this.skyline.mesh.renderOrder = 9;
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('pointermove', this.point, { passive: true });
    canvas.addEventListener('webglcontextlost', this.lost);
  }

  /** Gets everything for the first picture ready side by side, then starts the loop. */
  async start(page: WorldPage, focus: number | null) {
    const programs = this.compile();
    const textures = this.options.paintings.then((paintings) => paintings.map((painting) => hang(painting, this.renderer)));
    // The towers are made while the graphics card is busy with its programs.
    const place = this.place(page);
    while (!place.complete) place.grow();
    const [fine, [sky, light]] = await Promise.all([programs, textures]);
    if (this.gone || !fine) throw new Error('The city cannot be drawn here.');
    this.uniforms.uSky.value = sky;
    this.uniforms.uSkyLight.value = light;
    this.ready = true;
    this.setPage(page);
    this.setFocus(focus);
    this.pause(this.paused);
  }

  /**
   * Hands over all programs at once, those for the first picture first. Answers whether that picture can be drawn.
   * The skyline and the streets grow from nothing anyway, so they may join in a little later.
   */
  private async compile() {
    const works = (mesh: THREE.Mesh) => compile(this.renderer, mesh, this.camera, this.post.pixel);
    const first = [...[this.sky, ...this.samples].map(works), ...this.post.compile()];
    const far = [this.skyline.mesh, this.grid].map(async (mesh) => {
      mesh.visible = false;
      mesh.visible = await works(mesh);
    });
    const rest = Promise.all(far).then(() => (this.joined = this.time));
    void works(this.lightning.bolt.mesh);
    if (this.options.calm) await rest;
    return (await Promise.all(first)).every(Boolean);
  }

  /** The part of the city behind a page. */
  private place(page: WorldPage) {
    let place = this.places.get(page);
    if (!place) {
      place = new Place(page, this.uniforms);
      place.group.visible = false;
      this.places.set(page, place);
      this.scene.add(place.group);
    }
    return place;
  }

  /** Builds some of the towers behind the other pages and hands them to the graphics card, so that flying there costs no frames later. */
  private prepare() {
    const end = performance.now() + SPARE;
    this.renderer.setRenderTarget(this.post.pixel);
    do {
      const page = ORDER.find((p) => !this.places.get(p)?.complete);
      if (!page) {
        this.prepared = true;
        break;
      }
      this.place(page).grow().forEach((part) => this.renderer.render(part, this.camera));
    } while (performance.now() < end);
    this.renderer.setRenderTarget(null);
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
    const next = this.place(page);
    if (from && !next.group.visible) next.group.position.x = from.group.position.x + way * STEP;
    if (!next.open) next.begin(this.time, this.options.calm);
    next.group.visible = true;
    this.chosen = this.lit = null;
    this.aim = null;
    this.at.shot = this.at.build = 0;
    this.here = next;
    if (!from) Object.assign(this.view, this.goal());
    this.changed();
  }

  /** Follows the page. Both numbers count shots: 1.5 is halfway between the second and the third. */
  scroll(shot: number, build: number) {
    this.at.shot = shot;
    this.at.build = build;
  }

  setFocus(index: number | null) {
    this.chosen = index;
    this.changed();
  }

  /** Lightning on one item of the page, or anywhere in the clouds. */
  strike(index?: number) {
    const hits = this.here?.plan.hits;
    if (this.options.calm || !this.here) return;
    if (hits && index !== undefined && hits[index]) {
      if (this.lightning.strike(this.time, this.here.spot(hits[index]), true, this.view.x)) this.nextBolt = this.time + 7;
    } else this.far();
  }

  strikeAt(x: number, y: number) {
    if (this.options.calm || !this.ready) return;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2), this.camera);
    const at = ray.ray.at(this.view.distance + 100, new THREE.Vector3());
    at.y = Math.max(at.y, -4);
    if (this.lightning.strike(this.time, at, false, this.view.x)) this.nextBolt = this.time + 7;
  }

  /** A bolt somewhere behind the city. */
  private far() {
    const { x, z, heading } = this.view;
    const depth = 110 + Math.random() * 60;
    const side = (Math.random() - 0.4) * 130;
    const at = new THREE.Vector3(x - Math.sin(heading) * depth + Math.cos(heading) * side, -4, z - Math.cos(heading) * depth - Math.sin(heading) * side);
    if (this.lightning.strike(this.time, at, false, x)) this.nextBolt = this.time + 6 + Math.random() * 5;
  }

  /** The graphics card gave up. */
  private lost = () => this.options.tooSlow();

  private point = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    this.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    this.touched = this.time;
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
    this.full = Math.min(this.density, w >= WIDE ? 2 : 2.5, Math.sqrt(PIXELS / (w * h)));
    const ratio = this.full * this.pace.scale;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)];
    this.post.size(pw, ph);
    this.uniforms.uScreen.value.set(pw, ph);
    this.uniforms.uRatio.value = ratio;
    this.uniforms.uSkyGain.value = w < WIDE ? 0.66 : 0.86;
    this.camera.aspect = w / h;
    if (this.options.calm) this.changed();
    else if (this.ready && this.paused) this.draw();
  }

  /** A shot as it looks on this screen. */
  private frameOf(shot: Shot): View {
    const aspect = this.width / this.height;
    const wide = this.width >= WIDE;
    const s = wide || !shot.narrow ? shot : { ...shot, ...shot.narrow };
    const zoom = wide ? Math.max(1, 1.5 / aspect) : THREE.MathUtils.clamp(0.86 / aspect, 1, 1.5);
    const { x } = this.here!.group.position;
    return { x: x + s.at[0], y: s.at[1], z: s.at[2], distance: s.distance * zoom, pitch: s.pitch, heading: s.heading, shift: wide ? s.shift : 0, valley: this.here!.plan.valley };
  }

  /** Where the camera should be for this point of the page. */
  private goal() {
    const { shots } = this.here!.plan;
    const t = this.options.calm ? 0 : THREE.MathUtils.clamp(this.at.shot, 0, shots.length - 1);
    const i = Math.min(Math.floor(t), shots.length - 2);
    const a = this.frameOf(shots[i]);
    const b = this.frameOf(shots[i + 1]);
    const f = THREE.MathUtils.smoothstep(t - i, 0, 1);
    KEYS.forEach((key) => (a[key] = mix(a[key], b[key], f)));
    return a;
  }

  /** The share of each landmark that should stand at this point of the page. */
  private built() {
    const { shots, landmarks } = this.here!.plan;
    const t = THREE.MathUtils.clamp(this.at.build, 0, shots.length - 1);
    const i = Math.min(Math.floor(t), shots.length - 2);
    const of = (shot: Shot, k: number) => (typeof shot.build === 'number' ? shot.build : shot.build[k]);
    return landmarks.map((_, k) => mix(of(shots[i], k), of(shots[i + 1], k), t - i));
  }

  private step(dt: number) {
    const { view, speed, options, time } = this;
    const here = this.here!;
    const goal = this.goal();
    if (options.calm) Object.assign(view, goal);
    else {
      // Critically damped springs: quick to answer, soft to arrive.
      const k = 3.6;
      const pull = Math.exp(-k * dt);
      for (const key of KEYS) {
        const off = view[key] - goal[key];
        const c = (speed[key] + k * off) * dt;
        speed[key] = (speed[key] - k * c) * pull;
        view[key] = goal[key] + (off + c) * pull;
      }
      this.lean.lerp(this.pointer, 1 - Math.exp(-dt * 2));
    }

    // The page may choose an item. Otherwise the shot does, and lightning marks the change.
    const { shots, solo, hits } = here.plan;
    const shot = shots[THREE.MathUtils.clamp(Math.round(this.at.shot), 0, shots.length - 1)];
    const lit = this.chosen ?? shot.focus ?? null;
    if (lit !== this.lit) {
      this.lit = lit;
      this.aim = solo && hits && lit !== null && this.chosen === null ? { at: time + 1.1, index: lit } : null;
    }
    if (this.aim && time > this.aim.at) {
      this.strike(this.aim.index);
      this.aim = null;
    }
    if (!options.calm && time > this.nextBolt) {
      if (Math.random() < 0.55) this.far();
      else {
        this.lightning.rumble(time);
        this.nextBolt = time + 3 + Math.random() * 3;
      }
    }
    this.lightning.update(time);

    const built = this.built();
    for (const place of this.places.values()) {
      if (place !== here && Math.abs(place.group.position.x - view.x) > STEP * 0.7) place.group.visible = false;
      if (place === here) place.update(time, dt, options.calm, built, lit);
    }
    this.grid.position.x = view.x;
    this.grid.position.z = view.z;
    const since = Math.max(0, time - this.joined);
    this.grid.material.uniforms.uDrawn.value = options.calm ? 1 : THREE.MathUtils.smoothstep(since, 0.1, 2.6);
    this.skyline.rise = options.calm ? 1 : THREE.MathUtils.clamp((since - 0.2) / 3.4, 0, 1);
    this.skyline.centre(view.x, here.group.position.x, view.valley);

    const strength = options.calm ? 0 : Math.exp(-Math.max(0, time - this.touched - 1.2) * 1.4);
    const { value: p } = this.uniforms.uPointer;
    const { x: pw, y: ph } = this.uniforms.uScreen.value;
    const chase = 1 - Math.exp(-dt * 9);
    p.set(mix(p.x, (this.pointer.x * 0.5 + 0.5) * pw, chase), mix(p.y, (0.5 - this.pointer.y * 0.5) * ph, chase), mix(p.z, strength, chase));
  }

  draw() {
    const v = this.view;
    const { width: w, height: h, camera, uniforms, lean } = this;
    const sway = this.options.calm ? 0 : Math.sin(this.time * 0.11) * 0.012;
    const heading = v.heading + lean.x * 0.03 + sway;
    const pitch = v.pitch + lean.y * 0.016;
    uniforms.uTime.value = this.time;
    uniforms.uFar.value.x = v.distance - 4;
    uniforms.uSkyFit.value.w = SKY_YAW + heading * SKY_FOLLOWS;
    camera.setViewOffset(w, h, -v.shift * w, w < WIDE ? -0.12 * h : 0, w, h);
    camera.position.set(v.x + Math.sin(heading) * Math.cos(pitch) * v.distance, v.y + Math.sin(pitch) * v.distance, v.z + Math.cos(heading) * Math.cos(pitch) * v.distance);
    camera.position.y = Math.max(camera.position.y, 4);
    camera.lookAt(v.x, v.y, v.z);
    camera.updateMatrixWorld();
    this.post.render(this.scene, camera);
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
    if (!this.prepared && this.time > SETTLED && this.pace.easy) this.prepare();
  };

  dispose() {
    this.gone = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.point);
    this.canvas.removeEventListener('webglcontextlost', this.lost);
    this.places.forEach((place) => place.dispose());
    this.samples.forEach(({ geometry, material }) => {
      geometry.dispose();
      material.dispose();
    });
    this.skyline.dispose();
    this.lightning.bolt.dispose();
    this.post.dispose();
    this.renderer.dispose();
  }
}
