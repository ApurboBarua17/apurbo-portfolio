import * as THREE from 'three';
import type { Vec, WorldUniforms } from './bricks';
import { Lines, type Line } from './lines';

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
  points.slice(1).map((p, i) => ({ a: points[i].toArray() as Vec, b: p.toArray() as Vec, width: width * (1 - (0.55 * i) / points.length), light }));

export class Lightning {
  bolt: Lines;
  private last = -99;
  private glow = new THREE.Vector3();
  private strength = 1;

  constructor(private uniforms: WorldUniforms, screen: THREE.IUniform<THREE.Vector2>) {
    this.bolt = new Lines([], uniforms, screen, true);
  }

  /** A bolt from the clouds above down to `end`. */
  strike(time: number, end: THREE.Vector3, near: boolean, centre: number) {
    if (time - this.last < GAP) return false;
    this.last = time;
    const from = end.clone();
    from.x += (Math.random() - 0.5) * 26;
    from.y += near ? 44 : 70;
    const trunk = jagged(from, end, near ? 9 : 19, 6);
    const width = near ? 0.3 : 0.62;
    const lines = joined(trunk, width, 5);
    for (let k = 0; k < 5; k++) {
      const at = trunk[8 + Math.floor(Math.random() * trunk.length * 0.6)];
      const to = at.clone();
      to.x += (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 16) * (near ? 0.5 : 1);
      to.y -= (8 + Math.random() * 16) * (near ? 0.5 : 1);
      lines.push(...joined(jagged(at, to, 7, 4), width * 0.42, 2.6));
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
    this.uniforms.uBolt.value.copy(this.glow).multiplyScalar(light * this.strength);
    this.uniforms.uFlash.value = light * this.strength;
  }
}
