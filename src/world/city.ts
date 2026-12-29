import { FLIGHT, PLATE, type Brick } from './bricks';
import type { Line, Vec } from './lines';

/** One setback of a tower. Widths are 6, 10, 14 or 18 studs, so piers and windows always line up. */
export interface Tier {
  w: number;
  d: number;
  floors: number;
  /** The item on the page this part stands for. */
  group?: number;
}

export interface Plan {
  /** Centre, in studs. */
  at: [x: number, z: number];
  tiers: Tier[];
  /** Piers with windows between them, a plain grid, or bands of windows. */
  style: 'pier' | 'grid' | 'band';
  crown?: 'spire' | 'block' | 'flat';
  group?: number;
  /** Height it starts at, in plates. The feet stand in the smoke. */
  base?: number;
}

/** Something that builds itself. Times count floors: at 12 the twelfth floor is done. */
export interface Structure {
  bricks: Brick[];
  /** When each brick has landed. */
  land: number[];
  lines: Line[];
  /** When the last piece is in place. */
  done: number;
}

/** Makes one structure of several. */
export const join = (parts: Structure[]): Structure => ({
  bricks: parts.flatMap((p) => p.bricks),
  land: parts.flatMap((p) => p.land),
  lines: parts.flatMap((p) => p.lines),
  done: Math.max(...parts.map((p) => p.done)),
});

/** Plates in one floor: a solid course, then two courses with windows. */
export const FLOOR = 9;
/** How many floors the steel frame runs ahead of the walls. */
const AHEAD = 3;

/** The same pseudo-random number for the same input. */
export const rnd = (x: number, y = 0, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

const ring = (cx: number, cz: number, w: number, d: number, y: number): [Vec, Vec][] => {
  const [x0, x1, z0, z1] = [cx - w / 2, cx + w / 2, cz - d / 2, cz + d / 2];
  return [
    [[x0, y, z1], [x1, y, z1]],
    [[x1, y, z1], [x1, y, z0]],
    [[x1, y, z0], [x0, y, z0]],
    [[x0, y, z0], [x0, y, z1]],
  ];
};

/** A tower: a steel frame that climbs ahead, and brick walls that follow it floor by floor. */
export function raise(plan: Plan): Structure {
  const { style } = plan;
  const bricks: Brick[] = [];
  const land: number[] = [];
  const lines: Line[] = [];
  const [cx, cz] = plan.at;
  let y = plan.base ?? -18;
  let storey = 0;

  plan.tiers.forEach((tier, t) => {
    const { w, d, floors } = tier;
    const group = tier.group ?? plan.group ?? -1;
    const x0 = cx - w / 2;
    const z0 = cz - d / 2;
    const y0 = y * PLATE;
    const high = (y + floors * FLOOR) * PLATE;

    for (let floor = 0; floor < floors; floor++) {
      const row: Brick[] = [];
      const wall = (side: number, from: number, to: number, at: number, h: number, kind: 0 | 1) => {
        const long = to - from;
        if (side === 0) row.push({ x: x0 + from, y: at, z: z0 + d - 1, w: long, h, d: 1, kind, group });
        if (side === 1) row.push({ x: x0 + w - 1, y: at, z: z0 + d - to, w: 1, h, d: long, kind, group });
        if (side === 2) row.push({ x: x0 + w - to, y: at, z: z0, w: long, h, d: 1, kind, group });
        if (side === 3) row.push({ x: x0, y: at, z: z0 + from, w: 1, h, d: long, kind, group });
      };
      for (let course = 0; course < 3; course++) {
        const at = y + floor * FLOOR + course * 3;
        const odd = (floor * 3 + course) % 2;
        for (let side = 0; side < 4; side++) {
          const n = side % 2 ? d : w;
          // Corners belong to the front and back on even courses and to the sides on odd ones, so the walls lock together.
          const owns = side % 2 === odd ? 0 : 1;
          for (let c = 0; c < n; c += 2) {
            const pier = c % 4 === 0;
            const first = c === 0;
            const end = c === n - 2;
            if (pier && (style !== 'band' || first || end)) wall(side, first ? c + owns : c, end ? c + 2 - owns : c + 2, at, 3, 0);
            else if (course === 0) wall(side, c, c + 2, at, 3, 0);
            else if (course === 1) wall(side, c, c + 2, at, 6, 1);
          }
        }
      }
      row.forEach((b, i) => {
        bricks.push(b);
        land.push(storey + floor + ((i + 1) / row.length) * 0.92 + FLIGHT);
      });

      // The frame.
      const from = storey + floor - AHEAD;
      const low = (y + floor * FLOOR) * PLATE;
      const top = low + FLOOR * PLATE;
      const [fw, fd] = [w - 1.2, d - 1.2];
      for (let c = 0; c <= w; c += 4) {
        const x = cx - fw / 2 + (fw * Math.min(c, w)) / w;
        for (const z of [cz - fd / 2, cz + fd / 2]) lines.push({ a: [x, low, z], b: [x, top, z], light: 0.5, at: from, long: 0.8, group });
      }
      for (let c = 4; c < d; c += 4) {
        const z = cz - fd / 2 + (fd * c) / d;
        for (const x of [cx - fw / 2, cx + fw / 2]) lines.push({ a: [x, low, z], b: [x, top, z], light: 0.5, at: from, long: 0.8, group });
      }
      ring(cx, cz, fw, fd, top).forEach(([a, b]) => lines.push({ a, b, light: 0.6, at: from + 0.7, long: 0.5, group }));
      const cross = floor % 2 ? 1 : -1;
      lines.push({ a: [cx - (fw / 2) * cross, low, cz + fd / 2], b: [cx + (fw / 2) * cross, top, cz + fd / 2], light: 0.25, at: from + 0.4, long: 0.7, group });
      lines.push({ a: [cx + fw / 2, low, cz + (fd / 2) * cross], b: [cx + fw / 2, top, cz - (fd / 2) * cross], light: 0.25, at: from + 0.4, long: 0.7, group });
      // The edge of each floor.
      ring(cx, cz, w + 0.06, d + 0.06, low).forEach(([a, b]) => lines.push({ a, b, light: 0.26, at: storey + floor + 0.6, long: 0.6, group }));
    }

    // The corners, drawn upwards as the walls rise.
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]])
      lines.push({ a: [cx + sx * (w / 2 + 0.03), y0, cz + sz * (d / 2 + 0.03)], b: [cx + sx * (w / 2 + 0.03), high, cz + sz * (d / 2 + 0.03)], light: 1.05, at: storey + 0.9, long: floors, group });

    y += floors * FLOOR;
    storey += floors;

    // A ledge with a glowing rim closes each setback.
    const next = plan.tiers[t + 1];
    for (let x = -1; x < w + 1; x += 4)
      for (let z = -1; z < d + 1; z += 4) {
        const hidden = next && Math.abs(x + 2 - w / 2) < next.w / 2 - 1 && Math.abs(z + 2 - d / 2) < next.d / 2 - 1;
        bricks.push({ x: x0 + x, y, z: z0 + z, w: 4, h: 1, d: 4, kind: 4, group, plain: hidden });
        land.push(storey + 0.9 + rnd(x, z, t) * 0.5);
      }
    for (const h of [0, PLATE]) ring(cx, cz, w + 2.04, d + 2.04, y * PLATE + h).forEach(([a, b]) => lines.push({ a, b, light: h ? 1.5 : 0.8, at: storey + 1, long: 0.7, group }));
    y += 1;
  });

  const group = plan.tiers[plan.tiers.length - 1].group ?? plan.group ?? -1;
  const put = (b: Omit<Brick, 'group'>, at: number) => {
    bricks.push({ ...b, group });
    land.push(at);
  };
  if (plan.crown === 'spire' || plan.crown === 'block')
    for (let c = 0; c < 2; c++) {
      put({ x: cx - 2, y, z: cz - 2, w: 4, h: 3, d: 2, kind: 0 }, storey + 1.5 + c * 0.2);
      put({ x: cx - 2, y, z: cz, w: 4, h: 3, d: 2, kind: 0 }, storey + 1.6 + c * 0.2);
      y += 3;
    }
  if (plan.crown === 'spire') {
    put({ x: cx - 1, y, z: cz - 1, w: 2, h: 3, d: 2, kind: 0 }, storey + 2);
    const foot = (y + 3) * PLATE;
    lines.push({ a: [cx, foot, cz], b: [cx, foot + 10, cz], light: 2.2, width: 1.4, at: storey + 2, long: 1.2, group });
  }
  return { bricks, land, lines, done: storey + 3.4 };
}
