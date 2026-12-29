import * as THREE from 'three';
import { BrickSet, createBrickMaterial } from './bricks';
import { raise, rnd, type Plan, type Structure } from './city';
import { Crane } from './crane';
import { Lines } from './lines';
import { places, type PlacePlan, type WorldPage } from './places';
import { GROUPS, type WorldUniforms } from './uniforms';

/** Floors a landmark can gain in a second while it catches up with the page. */
const FAST = 6.5;
/** Floors a second at which a landmark goes on by itself while the page stands still, and how far. */
const CREEP = 0.16;
const AHEAD = 2.4;
/** Floors a second for the crews around it: going up, and coming down again. */
const UP = 0.55;
const DOWN = 3;
/** Seconds a finished tower stands before its crew takes it down. */
const STAND = 7;

/** Bricks and lines on the same clock. */
class Building {
  clock = 0;
  readonly done: number;
  private set: BrickSet;
  private lines: Lines;

  constructor(structure: Structure, uniforms: WorldUniforms, material: THREE.ShaderMaterial, private parent: THREE.Object3D, glow = 1) {
    this.done = structure.done;
    this.set = new BrickSet(structure.bricks, structure.land, material, glow);
    this.lines = new Lines(structure.lines, uniforms, { dim: glow });
    parent.add(this.set.mesh, this.lines.mesh);
  }

  /** Near buildings are drawn first, so the graphics card can skip what they hide. */
  set order(value: number) {
    this.set.mesh.renderOrder = value;
  }

  show(clock: number) {
    this.clock = clock;
    this.set.clock = this.lines.clock.value = clock;
  }

  dispose() {
    this.parent.remove(this.set.mesh, this.lines.mesh);
    this.set.dispose();
    this.lines.dispose();
  }
}

/** A lot where one tower after another goes up. */
interface Crew {
  plan: Plan;
  building: Building;
  round: number;
  /** When the tower was finished. */
  since: number;
  down: boolean;
}

/** One part of the city: the landmark that belongs to a page and the streets around it. */
export class Place {
  group = new THREE.Group();
  readonly plan: PlacePlan;
  /** True once its page has been opened. */
  open = false;
  private uniforms: WorldUniforms;
  private material: THREE.ShaderMaterial;
  private landmarks: { building: Building; extra: number }[] = [];
  private around: Building[] = [];
  private crews: Crew[] = [];
  private crane: Crane | null = null;
  /** What is still missing: one step for each building. */
  private missing: (() => void)[];
  private level: number[] = Array(GROUPS).fill(1);

  constructor(readonly page: WorldPage, uniforms: WorldUniforms) {
    this.plan = places[page]();
    this.uniforms = { ...uniforms, uGroup: { value: Array.from({ length: GROUPS }, () => new THREE.Vector4(0, 0, 0, 1)) } };
    this.material = createBrickMaterial(this.uniforms);
    const { landmarks, around, crews, crane } = this.plan;
    const stand = (structure: Structure, glow: number, order: number) => {
      const building = new Building(structure, this.uniforms, this.material, this.group, glow);
      building.order = order;
      return building;
    };
    this.missing = [
      ...landmarks.map((structure) => () => void this.landmarks.push({ building: stand(structure, 1, 0), extra: 0 })),
      ...around.map((plan) => () => void this.around.push(stand(raise(plan), 0.5, 2 - plan.at[1] / 26))),
      ...crews.map((plan, i) => () => void this.crews.push({ plan, building: stand(raise(plan), 0.8, 1), round: i, since: 0, down: false })),
    ];
    if (crane)
      this.missing.push(() => {
        this.crane = new Crane(-7.2, crane.floors + 5, this.uniforms, this.material);
        this.crane.group.position.set(crane.at[0], 0, crane.at[1]);
        this.group.add(this.crane.group);
      });
  }

  /** True once every building is there. */
  get complete() {
    return !this.missing.length;
  }

  /** Makes the next building and returns its parts. */
  grow() {
    const before = this.group.children.length;
    this.missing.shift()?.();
    return this.group.children.slice(before);
  }

  /** Puts everything where it is when the page opens. `standing` skips the construction. */
  begin(time: number, standing: boolean) {
    while (!this.complete) this.grow();
    this.open = true;
    this.landmarks.forEach((l) => l.building.show(standing ? l.building.done : 0));
    this.around.forEach((b) => b.show(standing ? b.done : b.done * 0.4));
    this.crews.forEach((crew, i) => {
      crew.building.show(standing ? crew.building.done : crew.building.done * (0.15 + 0.6 * rnd(i, 8)));
      crew.since = time;
    });
  }

  /**
   * `build` is the share of each landmark that should stand, `focus` the item that is lit.
   * `quick` jumps straight to the end of every change.
   */
  update(time: number, dt: number, quick: boolean, build: number[], focus: number | null) {
    const { solo, slide, always, crane } = this.plan;
    const near = quick ? 1 : 1 - Math.exp(-dt * 5);
    this.uniforms.uGroup.value.forEach((v: THREE.Vector4, i: number) => {
      const goal = !solo || i === always ? 1 : focus === null ? (always === undefined || i === 0 ? 0.8 : 0) : i === focus ? 1.7 : always === undefined ? 0.3 : 0;
      this.level[i] += (goal - this.level[i]) * near;
      v.w = this.level[i];
      const out = slide && focus === i ? 1 : 0;
      v.x += ((slide?.[0] ?? 0) * out - v.x) * near;
      v.y += ((slide?.[1] ?? 0) * out - v.y) * near;
      v.z += ((slide?.[2] ?? 0) * out - v.z) * near;
    });

    this.landmarks.forEach((l, i) => {
      const { building } = l;
      if (quick) return building.show(building.done);
      l.extra = Math.min(AHEAD, l.extra + dt * CREEP);
      const goal = Math.min(building.done, (build[i] ?? build[0]) * building.done + l.extra);
      const step = (goal - building.clock) * (1 - Math.exp(-dt * 2.4));
      building.show(building.clock + THREE.MathUtils.clamp(step, -FAST * 1.5 * dt, FAST * dt));
    });
    if (crane) this.crane?.update(Math.min(crane.floors, this.landmarks[crane.landmark].building.clock) + 4.5, time);
    if (quick) return;

    for (const b of this.around) if (b.clock < b.done) b.show(Math.min(b.done, b.clock + dt * 5));
    for (const crew of this.crews) this.work(crew, time, dt);
  }

  private work(crew: Crew, time: number, dt: number) {
    const { building } = crew;
    if (!crew.down) {
      if (building.clock < building.done) {
        building.show(Math.min(building.done, building.clock + dt * UP));
        crew.since = time;
      } else if (time > crew.since + STAND + rnd(crew.round, 4) * 12) crew.down = true;
      return;
    }
    building.show(building.clock - dt * DOWN);
    if (building.clock > 0) return;
    // The next tower is a little different.
    building.dispose();
    crew.round += 5;
    crew.down = false;
    const r = (k: number) => rnd(crew.round, k, crew.plan.at[0]);
    const floors = crew.plan.tiers.reduce((sum, t) => sum + t.floors, 0);
    const [w, d] = [r(1) > 0.5 ? 14 : 10, r(2) > 0.5 ? 14 : 10];
    const split = r(4) > 0.35 && w + d > 24;
    const plan: Plan = {
      ...crew.plan,
      tiers: split ? [{ w, d, floors: floors - 2 }, { w: w - 4, d: d - 4, floors: 2 }] : [{ w, d, floors }],
      style: (['pier', 'grid', 'band'] as const)[Math.floor(r(6) * 3)],
      crown: r(7) > 0.5 ? 'spire' : 'block',
    };
    crew.building = new Building(raise(plan), this.uniforms, this.material, this.group, 0.8);
    crew.building.order = 1;
  }

  /** Turns a spot in this place into a place in the world. */
  spot([x, y, z]: [number, number, number]) {
    return new THREE.Vector3(this.group.position.x + x, y, z);
  }

  dispose() {
    [...this.landmarks.map((l) => l.building), ...this.around, ...this.crews.map((c) => c.building)].forEach((b) => b.dispose());
    this.crane?.dispose();
    this.material.dispose();
  }
}
