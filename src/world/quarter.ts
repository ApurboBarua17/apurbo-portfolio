import * as THREE from 'three';
import { BrickMaterials, BrickSet, FLIGHT, GROUPS, PLATE, type WorldUniforms } from './bricks';
import { districts, raise, rnd, skyline, TONE, type District, type Plan, type WorldPage } from './city';
import { Lines } from './lines';

/** Towers under construction at any time. */
const CREWS = 4;
/** Bricks each crew lays in a second. */
const PACE = 18;
/** Seconds a finished tower stands at least before it makes room for the next one. */
const STAND = 9;
/** Seconds a tower takes to sink into the clouds. */
const SINK = 7;
/** Plates below this height are hidden in the clouds. */
const HIDDEN = -9;

const ease = (t: number) => t * t * (3 - 2 * t);

/** A place in the street grid where one tower after another goes up, for as long as you watch. */
interface Lot {
  plan: Plan;
  /** Towers near the front are replaced more often, because there the work can be seen. */
  weight: number;
  round: number;
  set: BrickSet;
  /** When the tower is finished, and when it starts to leave. */
  done: number;
  leaves: number;
}

/** One part of the city: the district that belongs to a page, with the skyline behind it. */
export class Quarter {
  group = new THREE.Group();
  readonly district: District;
  private streets = new THREE.Group();
  private uniforms: WorldUniforms;
  private materials: BrickMaterials;
  private towers: { set: BrickSet; at: number; long: number }[] = [];
  private lots: Lot[] = [];
  private lines: Lines | null = null;
  private level: number[] = Array(GROUPS).fill(1);
  private focus: number | null = null;
  private begun = false;
  private nextMove = 0;

  /** `sides` is how round the studs are. */
  constructor(readonly page: WorldPage, uniforms: WorldUniforms, screen: THREE.IUniform<THREE.Vector2>, private sides: number) {
    this.district = districts[page]();
    this.uniforms = { ...uniforms, uGroup: { value: Array.from({ length: GROUPS }, () => new THREE.Vector4(0, 0, 0, 1)) } };
    if (this.district.veil) this.uniforms.uVeil = { value: new THREE.Vector2(...this.district.veil) };
    this.materials = new BrickMaterials(this.uniforms);
    const { turn, towers, lots, bricks, lines } = this.district;
    this.streets.rotation.y = turn;
    this.group.add(this.streets);

    if (bricks) this.stay(new BrickSet(bricks, this.materials, { sides }));
    towers.forEach((plan) => this.stay(new BrickSet(raise(plan), this.materials, { sides })));
    this.lots = lots.map((plan, i) => ({ plan, weight: this.depth(plan) > -26 ? 3 : 1, round: i * 7, set: this.stand(plan, !plan.open), done: 0, leaves: Infinity }));
    if (lines) {
      this.lines = new Lines(lines, this.uniforms, screen);
      this.streets.add(this.lines.mesh);
    }

    const far = new THREE.Group();
    far.rotation.y = turn * 0.4;
    const rows = skyline(towers.length + lots.length, turn * 0.4).flatMap(raise);
    const back = new BrickSet(rows.sort((a, b) => a.y - b.y), this.materials, { sides: 8, roofsOnly: true });
    back.mesh.castShadow = false;
    back.mesh.renderOrder = back.studs.renderOrder = 2;
    this.towers.push({ set: back, at: 0, long: 5 });
    far.add(back.mesh, back.studs);
    this.group.add(far);
  }

  /** Puts a landmark up for good. */
  private stay(set: BrickSet) {
    this.towers.push({ set, at: 0, long: 6.5 });
    this.streets.add(set.mesh, set.studs);
  }

  /** How far in front of the landmark a tower stands, seen from the camera. */
  private depth({ at: [x, z] }: Plan) {
    return z * Math.cos(this.district.turn) - x * Math.sin(this.district.turn);
  }

  /** Puts a tower on its lot. Near ones are drawn first, so the graphics card can skip what they hide. */
  private stand(plan: Plan, roofsOnly: boolean) {
    const set = new BrickSet(raise(plan), this.materials, { sides: this.sides, roofsOnly });
    set.mesh.renderOrder = set.studs.renderOrder = this.depth(plan) < 0 ? 1 : 0;
    this.streets.add(set.mesh, set.studs);
    return set;
  }

  /** Starts building. `standing` is the share that is already up. */
  begin(time: number, standing: number) {
    if (this.begun) return;
    this.begun = true;
    const raiseIn = (set: BrickSet, at: number, long: number) => {
      const n = set.bricks.length;
      set.schedule((i) => time + (i / n < standing ? -60 : FLIGHT + at + ((i / n - standing) / (1 - standing)) * long));
      return time + FLIGHT + at + long;
    };
    this.towers.forEach(({ set, at, long }) => raiseIn(set, at, long));
    this.lots.forEach((lot, i) => {
      if (lot.plan.open && standing < 1) this.build(lot, time + i * 0.1, 0.3 + 0.3 * rnd(i, 8));
      else lot.done = raiseIn(lot.set, 0.3 + rnd(i, 5) * 1.6, 4 + rnd(i, 6) * 2) + rnd(i, 7) * 30;
    });
    this.lines?.begin(standing < 1 ? time : time - 60);
    this.nextMove = time + 14;
  }

  /** Lays a tower brick by brick. `standing` is the share that is there from the start. */
  private build(lot: Lot, time: number, standing = 0) {
    const { bricks } = lot.set;
    const first = bricks.findIndex((b) => b.y >= HIDDEN);
    const from = Math.max(first, Math.floor(bricks.length * standing));
    lot.set.schedule((i) => (i < from ? time - 60 : time + FLIGHT + (i - from) / PACE));
    lot.done = time + FLIGHT + (bricks.length - from) / PACE;
    lot.leaves = Infinity;
  }

  /** Clears a lot and starts the next tower there, a little different from the last. */
  private replace(lot: Lot, time: number) {
    this.clear(lot);
    lot.round++;
    const r = (k: number) => rnd(lot.round, k, lot.plan.at[0]);
    const { tiers, crown } = lot.plan;
    const low = crown === 'flat';
    const wide = r(1) > 0.5 ? 14 : 10;
    const deep = r(2) > 0.5 ? 14 : 10;
    const floors = tiers.reduce((sum, t) => sum + t.floors, 0) + (r(3) > 0.6 && !low ? 1 : 0);
    const split = r(4) > 0.35 && floors > 3;
    const plan: Plan = {
      ...lot.plan,
      tiers: split ? [{ w: wide, d: deep, floors: floors - 2 }, { w: wide - 4, d: deep - 4, floors: 2 }] : [{ w: wide, d: deep, floors }],
      tone: TONE[Math.floor(r(5) * TONE.length)],
      style: (['column', 'grid', 'ribbon'] as const)[Math.floor(r(6) * 3)],
      trim: 'pale',
      crown: low ? 'flat' : r(7) > 0.5 ? 'mast' : 'block',
    };
    lot.set = this.stand(plan, false);
    this.build(lot, time);
  }

  private clear(lot: Lot) {
    this.streets.remove(lot.set.mesh, lot.set.studs);
    lot.set.dispose();
  }

  setFocus(index: number | null) {
    this.focus = index;
  }

  /** `quick` jumps straight to the end of every change. */
  update(time: number, dt: number, quick: boolean) {
    const { solo, slide, always } = this.district;
    const near = quick ? 1 : 1 - Math.exp(-dt * 5);
    this.uniforms.uGroup.value.forEach((v, i) => {
      const on = this.focus === null ? !solo || always === undefined || i !== 1 : i === this.focus;
      const goal = !solo || i === always ? 1 : this.focus === null ? (on ? 1 : 0) : on ? 1.6 : always === undefined ? 0.16 : 0;
      this.level[i] += (goal - this.level[i]) * near;
      v.w = this.level[i];
      const out = slide && this.focus === i ? 1 : 0;
      v.x += ((slide?.[0] ?? 0) * out - v.x) * near;
      v.y += ((slide?.[1] ?? 0) * out - v.y) * near;
      v.z += ((slide?.[2] ?? 0) * out - v.z) * near;
    });
    if (!quick) this.work(time);
  }

  /** Keeps the crews busy: when a tower is finished, one that has stood for long makes room. */
  private work(time: number) {
    let busy = 0;
    let next: Lot | null = null;
    const age = (lot: Lot) => (time - lot.done) * lot.weight;
    for (const lot of this.lots) {
      if (time < lot.done || lot.leaves < Infinity) busy++;
      else if (time > lot.done + STAND && (!next || age(lot) > age(next))) next = lot;
      const gone = (time - lot.leaves) / SINK;
      if (gone <= 0) continue;
      const top = lot.set.bricks[lot.set.bricks.length - 1];
      lot.set.mesh.position.y = lot.set.studs.position.y = -ease(Math.min(1, gone)) * ((top.y + top.h + 18) * PLATE);
      if (gone >= 1) this.replace(lot, time + 0.3);
    }
    if (busy < CREWS && next && time > this.nextMove) {
      next.leaves = time;
      this.nextMove = time + 5;
    }
  }

  /** Turns a spot in this district into a place in the world. */
  place(spot: [number, number, number]) {
    this.group.updateMatrixWorld();
    return this.streets.localToWorld(new THREE.Vector3(...spot));
  }

  dispose() {
    this.towers.forEach(({ set }) => set.dispose());
    this.lots.forEach((lot) => this.clear(lot));
    this.lines?.dispose();
    this.materials.dispose();
  }
}
