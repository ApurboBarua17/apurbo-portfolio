import * as THREE from 'three';
import { BrickSet } from './bricks';
import { Lines, type Line, type Vec } from './lines';
import type { WorldUniforms } from './uniforms';

const JIB = 34;
const TAIL = 12;
/** Height of one mast section. */
const SECTION = 3.6;

/** A tower crane made of hairlines. Its mast climbs with the tower beside it, and it carries one brick after another. */
export class Crane {
  group = new THREE.Group();
  private top = new THREE.Group();
  private load = new THREE.Group();
  private mast: Lines;
  private arm: Lines;
  private rope: Lines;
  private brick: BrickSet;

  constructor(private from: number, sections: number, uniforms: WorldUniforms, material: THREE.ShaderMaterial) {
    const mast: Line[] = [];
    const r = 1.1;
    const corners: [number, number][] = [[-r, -r], [r, -r], [r, r], [-r, r]];
    for (let k = 0; k < sections; k++) {
      const y = from + k * SECTION;
      corners.forEach(([x, z], i) => {
        const [nx, nz] = corners[(i + 1) % 4];
        mast.push({ a: [x, y, z], b: [x, y + SECTION, z], light: 0.55, at: k, long: 0.6 });
        mast.push({ a: [x, y + SECTION, z], b: [nx, y + SECTION, nz], light: 0.4, at: k + 0.5, long: 0.3 });
        mast.push(k % 2 ? { a: [x, y, z], b: [nx, y + SECTION, nz], light: 0.28, at: k + 0.2, long: 0.6 } : { a: [nx, y, nz], b: [x, y + SECTION, z], light: 0.28, at: k + 0.2, long: 0.6 });
      });
    }
    this.mast = new Lines(mast, uniforms);

    const arm: Line[] = [];
    const add = (a: Vec, b: Vec, light = 0.5) => arm.push({ a, b, light });
    const deck = 1.6;
    for (let x = -TAIL; x < JIB; x += 2.6) {
      const next = Math.min(JIB, x + 2.6);
      for (const z of [-0.8, 0.8]) {
        add([x, deck, z], [next, deck, z], 0.75);
        if (x >= 0) add([x, deck, z], [(x + next) / 2, deck + 1.6, 0], 0.3);
        if (x >= 0) add([(x + next) / 2, deck + 1.6, 0], [next, deck, z], 0.3);
      }
      if (x >= 0) add([(x + next) / 2, deck + 1.6, 0], [Math.min(JIB, next + 1.3), deck + 1.6, 0], 0.7);
      add([x, deck, -0.8], [x, deck, 0.8], 0.3);
    }
    const peak: Vec = [0, deck + 7.5, 0];
    for (const z of [-0.8, 0.8]) for (const x of [-1, 1]) add([x, deck, z], peak, 0.6);
    add(peak, [JIB * 0.62, deck + 1.6, 0], 0.6);
    add(peak, [JIB * 0.95, deck + 1.6, 0], 0.5);
    add(peak, [-TAIL, deck, 0], 0.6);
    for (const [x0, x1] of [[-TAIL, -TAIL + 3]])
      for (const z of [-1, 1]) {
        add([x0, deck, z], [x0, deck - 2.4, z], 0.7);
        add([x1, deck, z], [x1, deck - 2.4, z], 0.7);
        add([x0, deck - 2.4, z], [x1, deck - 2.4, z], 0.7);
      }
    this.arm = new Lines(arm, uniforms);
    this.top.add(this.arm.mesh);

    this.rope = new Lines([{ a: [0, 0, 0], b: [0, 1, 0], light: 0.8 }], uniforms);
    this.brick = new BrickSet([{ x: -2, y: -3, z: -1, w: 4, h: 3, d: 2, kind: 0, group: -1 }], [-9], material, 5);
    this.load.add(this.brick.mesh);
    this.top.add(this.rope.mesh, this.load);
    this.group.add(this.mast.mesh, this.top);
  }

  /** `height` is how many sections stand. The arm swings and the load travels by themselves. */
  update(height: number, time: number) {
    this.mast.clock.value = height;
    const y = this.from + Math.max(1, Math.floor(height) + THREE.MathUtils.smoothstep(height % 1, 0.1, 0.7)) * SECTION;
    this.top.position.y = y;
    // Pick up, swing over, lower, swing back.
    const t = (time * 0.055) % 1;
    const swing = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
    this.top.rotation.y = 2.4 + swing * 0.75;
    const reach = 13 + 15 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2));
    const hang = 5 + 9 * (0.5 + 0.5 * Math.cos(t * Math.PI * 4));
    this.load.position.set(reach, 1.6 - hang, 0);
    this.load.rotation.y = Math.sin(time * 0.35) * 0.5;
    this.rope.mesh.position.set(reach, 1.6 - hang, 0);
    this.rope.mesh.scale.set(1, hang, 1);
    this.brick.clock = 0;
  }

  dispose() {
    [this.mast, this.arm, this.rope, this.brick].forEach((part) => part.dispose());
  }
}
