import * as THREE from 'three';
import { Lines, type Line, type Vec } from './lines';
import type { WorldUniforms } from './uniforms';

/** Never closer together than this, which keeps it well under three flashes a second. */
const GAP = 1.6;

/** Splits a line again and again, moving each new middle point a little. */
function jagged(a: THREE.Vector3, b: THREE.Vector3, spread: number, passes: number) {
  let points = [a, b];
  for (let pass = 0; pass < passes; pass++) {
    const next = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const middle = points[i - 1].clone().lerp(points[i], 0.5);
      middle.x += (Math.random() - 0.5) * spread;
      middle.y += (Math.random() - 0.5) * spread * 0.35;
      next.push(middle, points[i]);
    }
    points = next;
    spread *= 0.52;
  }
  return points;
}

const joined = (points: THREE.Vector3[], width: number, light: number): Line[] =>
  points.slice(1).map((p, i) => ({ a: points[i].toArray() as Vec, b: p.toArray() as Vec, width: width * (1 - (0.45 * i) / points.length), light: light * (1 - (0.4 * i) / points.length) }));

export class Lightning {
  bolt: Lines;
  private last = -99;
  private glow = new THREE.Vector3();
  private strength = 1;
  private calm = new THREE.Vector3();

  constructor(private uniforms: WorldUniforms) {
    this.bolt = new Lines([], uniforms, { bolt: true });
  }

  /** A bolt from the clouds above down to `end`. */
  strike(time: number, end: THREE.Vector3, near: boolean, centre: number) {
    if (time - this.last < GAP) return false;
    this.last = time;
    const from = end.clone();
    from.x += (Math.random() - 0.5) * 26;
    from.y += near ? 60 : 130;
    const trunk = jagged(from, end, near ? 12 : 30, 7);
    const lines = joined(trunk, 1.7, 2.6);
    for (let k = 0; k < 5; k++) {
      const at = trunk[20 + Math.floor(Math.random() * trunk.length * 0.6)];
      const to = at.clone();
      to.x += (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 22) * (near ? 0.5 : 1);
      to.y -= (10 + Math.random() * 24) * (near ? 0.5 : 1);
      lines.push(...joined(jagged(at, to, 7, 4), 0.9, 1));
    }
    this.bolt.set(lines);
    const side = (end.x - centre) / 60;
    this.glow.set(0.55 + Math.max(0, side) * 0.7, 0.9, Math.max(0, -side) * 0.8);
    this.strength = 1;
    return true;
  }

  /** Lightning inside the clouds, with no bolt to see. */
  rumble(time: number) {
    if (time - this.last < GAP) return;
    this.last = time;
    this.bolt.set([]);
    const pick = Math.random();
    this.glow.set(pick < 0.4 ? 0.8 : 0.15, pick >= 0.4 && pick < 0.8 ? 0.8 : 0.2, pick >= 0.8 ? 0.45 : 0.05);
    this.strength = 0.6;
  }

  update(time: number) {
    const s = time - this.last;
    const pulse = (at: number, fade: number) => (s < at ? 0 : Math.exp(-(s - at) * fade));
    const light = s > 1.6 ? 0 : Math.max(pulse(0, 9), pulse(0.16, 6) * 0.85, pulse(0.42, 3.4) * 0.4);
    this.bolt.power = s > 0.75 ? 0 : Math.max(pulse(0, 7), pulse(0.16, 5) * 0.9);
    // Between two strikes the storm keeps simmering: slow light that wanders from cloud to cloud.
    const simmer = (speed: number, shift: number) => 0.07 + 0.11 * Math.max(0, Math.sin(time * speed + shift)) ** 3;
    this.uniforms.uBolt.value.copy(this.glow).multiplyScalar(light * this.strength).add(this.calm.set(simmer(0.53, 1), simmer(0.41, 3.6), simmer(0.61, 5)));
    this.uniforms.uFlash.value = light * this.strength;
  }
}
