import * as THREE from 'three';
import type { Vec } from './builds';

const box = (parent: THREE.Object3D, size: Vec, at: Vec, color: string) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0.32 }));
  mesh.position.set(...at);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
};

/** The small figure in a suit and striped tie that moves between items. */
export class Figure {
  group = new THREE.Group();
  private head = new THREE.Group();
  private left: THREE.Group;
  private right: THREE.Group;
  private from = new THREE.Vector3();
  private to = new THREE.Vector3();
  private leap = { start: -9, length: 1, height: 0 };

  constructor() {
    const g = this.group;
    box(g, [0.5, 1.15, 0.55], [-0.3, 0.57, 0], '#322d42');
    box(g, [0.5, 1.15, 0.55], [0.3, 0.57, 0], '#322d42');
    box(g, [1.15, 1.25, 0.62], [0, 1.77, 0], '#4c4660');
    box(g, [0.4, 1.05, 0.04], [0, 1.86, 0.32], '#f2ecff');
    for (let i = 0; i < 4; i++) box(g, [0.17, 0.23, 0.05], [0, 2.22 - i * 0.23, 0.35], i % 2 ? '#ffb545' : '#d9354a');
    this.left = this.arm(-0.8);
    this.right = this.arm(0.8);
    this.head.position.y = 2.42;
    g.add(this.head);
    box(this.head, [0.95, 0.92, 0.92], [0, 0.48, 0], '#c08a64');
    const hair = '#312838';
    box(this.head, [1.08, 0.3, 1.06], [0, 1.02, 0], hair);
    box(this.head, [0.86, 0.2, 0.86], [-0.04, 1.25, -0.04], hair);
    box(this.head, [0.34, 0.2, 0.2], [0.3, 0.84, 0.46], hair);
    box(this.head, [0.26, 0.14, 0.2], [-0.38, 0.87, 0.46], hair);
    box(this.head, [1.08, 0.8, 0.34], [0, 0.66, -0.38], hair);
    box(this.head, [0.34, 0.06, 0.03], [0, 0.24, 0.47], '#f2ecff');
    for (const x of [-1, 1]) box(g, [0.1, 0.8, 0.05], [x * 0.25, 1.95, 0.33], '#5e5776');
    for (const x of [-0.22, 0.22]) box(this.head, [0.12, 0.15, 0.03], [x, 0.52, 0.47], '#1d1420');
    g.scale.setScalar(1.55);
  }

  private arm(x: number) {
    const arm = new THREE.Group();
    arm.position.set(x, 2.32, 0);
    box(arm, [0.4, 1.02, 0.52], [0, -0.5, 0], '#4c4660');
    box(arm, [0.4, 0.26, 0.52], [0, -1.12, 0], '#c08a64');
    this.group.add(arm);
    return arm;
  }

  place(x: number, y: number, z: number) {
    this.group.position.set(x, y, z);
  }

  go(to: Vec, start: number, length: number, height: number) {
    this.from.copy(this.group.position);
    this.to.set(...to);
    this.leap = { start, length, height };
  }

  update(time: number, heading: number, look: number, calm: boolean) {
    const { start, length, height } = this.leap;
    const t = Math.min(1, Math.max(0, (time - start) / length));
    const ease = t * t * (3 - 2 * t);
    const p = this.group.position.lerpVectors(this.from, this.to, ease);
    p.y += Math.sin(ease * Math.PI) * height;
    const flying = t > 0 && t < 1;
    this.group.rotation.y = heading + look * 0.6;
    this.head.rotation.y = look * 0.7;
    const sway = calm ? 0 : Math.sin(time * 1.6) * 0.06;
    this.left.rotation.x = flying ? -2.4 : sway;
    this.right.rotation.x = flying ? -2.4 : -sway;
  }
}
