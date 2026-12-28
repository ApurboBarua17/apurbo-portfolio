import * as THREE from 'three';

/** Never closer together than this, which keeps it under three flashes a second. */
const GAP = 1.6;

const glowing = (color: string, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });

/** Split a line again and again, moving each new middle point a little. */
function jagged(a: THREE.Vector3, b: THREE.Vector3, spread: number) {
  let points = [a, b];
  for (let pass = 0; pass < 7; pass++) {
    const next = [points[0]];
    for (let i = 1; i < points.length; i++) {
      const middle = points[i - 1].clone().lerp(points[i], 0.5);
      middle.x += (Math.random() - 0.5) * spread;
      middle.y += (Math.random() - 0.5) * spread * 0.4;
      middle.z += (Math.random() - 0.5) * spread;
      next.push(middle, points[i]);
    }
    points = next;
    spread *= 0.53;
  }
  return points;
}

export class Lightning {
  group = new THREE.Group();
  middle = new THREE.Vector3();
  private core = glowing('#f3ecff', 1);
  private glow = glowing('#7c4dff', 0.3);
  private last = -9;

  strike(time: number, end: THREE.Vector3, near: boolean, camera: THREE.Camera) {
    if (time - this.last < GAP) return false;
    this.last = time;
    for (const child of [...this.group.children] as THREE.Mesh[]) {
      child.geometry.dispose();
      this.group.remove(child);
    }
    const side = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const from = end.clone().addScaledVector(side, (Math.random() - 0.5) * 30);
    from.y += near ? 46 : 62;
    const trunk = jagged(from, end, near ? 9 : 17);
    this.ribbon(trunk, near ? 0.1 : 0.17, this.core, side);
    this.ribbon(trunk, near ? 0.7 : 1.4, this.glow, side);
    for (let k = 0; k < 6; k++) {
      const at = trunk[10 + Math.floor(Math.random() * (trunk.length * 0.7))];
      const to = at.clone().addScaledVector(side, (Math.random() - 0.5) * 30);
      to.y -= 6 + Math.random() * 14;
      this.ribbon(jagged(at, to, 6), near ? 0.035 : 0.06, this.core, side);
    }
    this.middle.copy(from).lerp(end, 0.45);
    return true;
  }

  /** Two soft pulses. Returns how bright the flash is now, 0 to 1. */
  update(time: number) {
    const s = time - this.last;
    const light = s < 0 || s > 0.9 ? 0 : Math.max(Math.exp(-s * 8), s > 0.2 ? 0.75 * Math.exp(-(s - 0.2) * 6) : 0);
    this.group.visible = light > 0.03;
    this.core.opacity = Math.min(1, light * 1.7);
    this.glow.opacity = light * 0.3;
    return light;
  }

  private ribbon(points: THREE.Vector3[], width: number, material: THREE.Material, side: THREE.Vector3) {
    const v: number[] = [];
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const x = side.x * width * (1 - (0.6 * i) / points.length);
      const z = side.z * width * (1 - (0.6 * i) / points.length);
      v.push(a.x - x, a.y, a.z - z, a.x + x, a.y, a.z + z, b.x + x, b.y, b.z + z, a.x - x, a.y, a.z - z, b.x + x, b.y, b.z + z, b.x - x, b.y, b.z - z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    this.group.add(mesh);
  }
}
