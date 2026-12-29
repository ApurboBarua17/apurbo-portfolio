import { PLATE, type Brick } from './bricks';
import { FLOOR, join, raise, rnd, type Plan, type Structure, type Tier } from './city';
import type { Line, Vec } from './lines';

/** Distance between two lots. */
export const LOT = 26;

/** What the camera sees at one point of the page. */
export interface Shot {
  /** The spot it looks at. */
  at: Vec;
  distance: number;
  /** How far it looks down and how far it has walked around the spot, in radians. */
  pitch: number;
  heading: number;
  /** Where that spot is on a wide screen: 0 in the middle, 0.2 a fifth of the width to the right. */
  shift: number;
  /** The share of each landmark that stands. One number counts for all. */
  build: number | number[];
  /** The item on the page that is lit. */
  focus?: number;
  /** What is different on phones and tablets. */
  narrow?: Partial<Pick<Shot, 'at' | 'distance' | 'pitch' | 'heading'>>;
}

export interface PlacePlan {
  /** What this page is about. Scrolling builds it. */
  landmarks: Structure[];
  /** One shot for each `data-shot` section of the page. */
  shots: Shot[];
  /** Finished towers around it. */
  around: Plan[];
  /** Lots where one tower after another goes up and comes down. */
  crews: Plan[];
  /** How low the middle of the skyline is, from 0 to 1. */
  valley: number;
  /** A crane beside a landmark: where it stands and how many sections taller than the building it gets. */
  crane?: { at: [x: number, z: number]; landmark: number; floors: number };
  /** Items light up one at a time. */
  solo?: boolean;
  /** An item that stays lit whatever is chosen. */
  always?: number;
  /** How far the chosen item moves out. */
  slide?: Vec;
  /** Lightning targets. */
  hits?: Vec[];
}

const STYLES: Plan['style'][] = ['pier', 'grid', 'band'];
/** Height in studs of the roof of a tower. */
const roof = (tiers: Tier[], base = -18) => (base + tiers.reduce((sum, t) => sum + t.floors * FLOOR + 1, 0)) * PLATE;

/** An ordinary tower on lot (i, j), `floors` high. */
function house(i: number, j: number, floors: number, seed: number): Plan {
  const r = (k: number) => rnd(i * 3 + seed, k, j * 5);
  const w = r(1) > 0.4 ? 14 : 10;
  const d = r(2) > 0.4 ? 14 : 10;
  const split = floors > 4 && w > 10 && d > 10 && r(3) > 0.35;
  return {
    at: [i * LOT, j * LOT],
    tiers: split ? [{ w, d, floors: floors - 2 }, { w: w - 4, d: d - 4, floors: 2 }] : [{ w, d, floors }],
    style: STYLES[Math.floor(r(4) * 3)],
    crown: floors > 6 ? (r(5) > 0.45 ? 'spire' : 'block') : 'flat',
  };
}

/** Towers on every lot from column `from` to `to`, except the free ones. `tall` gives the floors. */
function rows(seed: number, from: [number, number], to: [number, number], free: string[], tall: (i: number, j: number, r: number) => number) {
  const plans: Plan[] = [];
  for (let j = to[1]; j >= from[1]; j--)
    for (let i = from[0]; i <= to[0]; i++) {
      const floors = Math.round(tall(i, j, rnd(i + seed, 9, j)));
      if (floors > 0 && !free.includes(`${i},${j}`)) plans.push(house(i, j, floors, seed));
    }
  return plans;
}

/** An avenue to the horizon, with the tower that this site is about on the right. */
function home(): PlacePlan {
  const tiers: Tier[] = [{ w: 18, d: 18, floors: 8 }, { w: 14, d: 14, floors: 6 }, { w: 10, d: 10, floors: 5 }, { w: 6, d: 6, floors: 3 }];
  const [x, z] = [1.6 * LOT, -1 * LOT];
  const tower = raise({ at: [x, z], tiers, style: 'pier', crown: 'spire' });
  const high = roof(tiers);
  /** Height of the construction when that share of the tower stands. */
  const front = (build: number) => (-18 + build * tower.done * FLOOR) * PLATE;
  return {
    landmarks: [tower],
    crane: { at: [x + 15, z - 2], landmark: 0, floors: 22 },
    around: rows(1, [-5, -6], [6, -1], ['1,-1', '2,-1', '1,-2', '-1,-1', '0,-1', '0,-2', '0,-3', '0,-4', '0,-5', '0,-6', '-2,-1', '3,-2', '-3,-3', '4,-1'], (i, j, r) => {
      const side = Math.abs(i);
      if (side < 1) return 0;
      return 2 + r * 4 + side * 1.1 + (i < 0 ? 0 : 1) - (j > -2 ? 1.5 : 0);
    }),
    crews: [house(-2, -1, 7, 2), house(3, -2, 9, 3), house(-3, -3, 10, 4), house(4, -1, 6, 5)],
    valley: 0.85,
    shots: [
      { at: [0, 19, -40], distance: 150, pitch: 0.02, heading: 0, shift: 0, build: 0.36 },
      { at: [x + 2, front(0.5) - 1, z], distance: 106, pitch: 0.1, heading: -0.5, shift: 0.25, build: 0.5 },
      { at: [x + 2, front(0.68) - 1, z], distance: 96, pitch: 0.16, heading: -0.14, shift: 0.22, build: 0.68 },
      { at: [x - 4, front(0.84) - 2, z], distance: 112, pitch: 0.26, heading: 0.26, shift: 0.1, build: 0.84 },
      { at: [x + 2, high - 6, z], distance: 92, pitch: 0.02, heading: 0.46, shift: 0.22, build: 0.96 },
      { at: [x * 0.5, 44, z], distance: 176, pitch: 0.09, heading: 0.1, shift: 0, build: 1 },
    ],
    hits: [[x, high + 12, z]],
  };
}

/** Four towers, each shaped after its project. */
function projects(): PlacePlan {
  const spots: [number, number][] = [[0, 0], [38, -14], [76, 0], [114, -14]];
  const slim = (dx: number, dz: number, floors: number, i: number, more: Partial<Plan> = {}): Plan => ({ at: [spots[i][0] + dx, spots[i][1] + dz], tiers: [{ w: 6, d: 6, floors }], style: 'grid', group: i, crown: 'flat', ...more });
  // The coupon analysis: a bar chart.
  const bars = join([4, 7, 5, 11, 8].map((f, k) => raise(slim(-14 + k * 7, k % 2 ? 0 : 0, f, 0))));
  // A website with 13 pages: 13 floors.
  const pages = raise({ at: spots[1], tiers: [{ w: 18, d: 10, floors: 13 }], style: 'band', group: 1, crown: 'block' });
  // Five services joined by one queue.
  const hub: [number, number, number][] = [[0, 0, 13], [-11, 8, 7], [11, 8, 9], [-11, -8, 9], [11, -8, 7]];
  const queue: Line[] = [];
  hub.slice(1).forEach(([dx, dz, f], k) => {
    const y = (-18 + (f - 1) * FLOOR) * PLATE;
    for (const o of [-1, 1]) queue.push({ a: [spots[2][0] + dx * 0.72, y + o * 0.7, spots[2][1] + dz * 0.64], b: [spots[2][0] + dx * 0.28, y + o * 0.7, spots[2][1] + dz * 0.38], light: 1.2, at: f + 1 + k * 0.2, long: 1, flow: 9, group: 2 });
  });
  const five = join([...hub.map(([dx, dz, f], k) => raise(slim(dx, dz, f, 2, { crown: k ? 'flat' : 'spire' }))), { bricks: [], land: [], lines: queue, done: 12 }]);
  // The alumni portal: two towers joined by bridges.
  const link: Line[] = [];
  const deck: Brick[] = [];
  for (const f of [4, 8]) {
    const y = -18 + f * FLOOR;
    for (let k = -2; k < 2; k++) for (const dz of [-2, 0]) deck.push({ x: spots[3][0] + k * 2, y, z: spots[3][1] + dz, w: 2, h: 3, d: 2, kind: 4, group: 3 });
    for (const dz of [-2, 2]) link.push({ a: [spots[3][0] - 4, (y + 3) * PLATE, spots[3][1] + dz], b: [spots[3][0] + 4, (y + 3) * PLATE, spots[3][1] + dz], light: 1.2, at: f + 1.4, long: 0.6, flow: 7, group: 3 });
  }
  const twins = join([
    raise({ at: [spots[3][0] - 9, spots[3][1]], tiers: [{ w: 10, d: 14, floors: 10 }, { w: 6, d: 10, floors: 2 }], style: 'pier', group: 3, crown: 'flat' }),
    raise({ at: [spots[3][0] + 9, spots[3][1]], tiers: [{ w: 10, d: 14, floors: 9 }], style: 'pier', group: 3, crown: 'spire' }),
    { bricks: deck, land: deck.map((_, k) => 6 + k * 0.12 + (k > 7 ? 3.4 : 0)), lines: link, done: 12 },
  ]);
  const tops = [38, 41, 44, 40];
  const start = 0.3;
  const shot = (i: number, heading: number): Shot => ({
    at: [spots[i][0], 17, spots[i][1]],
    distance: 96,
    pitch: 0.13,
    heading,
    shift: 0.21,
    build: spots.map((_, k) => (k <= i ? 1 : start)),
    focus: i,
  });
  return {
    landmarks: [bars, pages, five, twins],
    around: rows(2, [-4, -5], [9, -2], [], (_i, j, r) => 3 + r * 7 - j * 0.7),
    crews: [house(-2, -1, 7, 2), house(6, -1, 7, 3)],
    valley: 0.25,
    solo: true,
    shots: [
      { at: [52, 14, -10], distance: 142, pitch: 0.12, heading: -0.38, shift: 0.16, build: [0.62, start, start, start] },
      shot(0, -0.4),
      shot(1, -0.14),
      shot(2, 0.12),
      shot(3, 0.36),
      { at: [57, 20, -8], distance: 150, pitch: 0.2, heading: 0.1, shift: 0, build: 1 },
      { at: [57, 30, -8], distance: 170, pitch: 0.06, heading: -0.12, shift: 0, build: 1 },
    ],
    hits: spots.map(([x, z], i) => [x, tops[i], z]),
  };
}

/** One tower with a section for each role. The camera climbs around it. */
function experience(): PlacePlan {
  const tiers: Tier[] = [22, 18, 14, 10, 6].map((w, i) => ({ w, d: w, floors: 3, group: i }));
  const middle = (i: number) => (roof(tiers.slice(0, i)) + roof(tiers.slice(0, i + 1))) / 2;
  return {
    landmarks: [raise({ at: [0, 0], tiers, style: 'pier', crown: 'spire' })],
    crane: { at: [17, -4], landmark: 0, floors: 15 },
    around: rows(3, [-4, -5], [5, -1], ['0,-1', '1,-1', '-1,-1', '-2,-1', '2,-2'], (i, j, r) => 2 + r * 6 + Math.abs(i) * 0.6 - j * 0.5),
    crews: [house(-2, -1, 6, 2), house(2, -2, 8, 3)],
    valley: 0.3,
    solo: true,
    shots: [
      { at: [0, 20, 0], distance: 112, pitch: 0.1, heading: -0.55, shift: 0.18, build: 0.16 },
      ...tiers.map((_, i): Shot => ({ at: [0, middle(i) + 4, 0], distance: 84 - i * 2, pitch: 0.2 - i * 0.03, heading: -0.42 + i * 0.22, shift: 0.21, build: (i + 1.15) / 5.4, focus: i })),
      { at: [0, 30, 0], distance: 130, pitch: 0.08, heading: 0.5, shift: 0.2, build: 1 },
      { at: [0, 34, 0], distance: 158, pitch: 0.05, heading: 0.2, shift: 0, build: 1 },
    ],
    hits: tiers.map(() => [0, roof(tiers) + 12, 0]),
  };
}

export const SKILL_LAYERS = 7;

/** A stack of seven floors. The chosen one slides out. */
function skills(): PlacePlan {
  const layers: Tier[] = Array.from({ length: SKILL_LAYERS }, (_, i) => ({ w: 18, d: 14, floors: 1, group: SKILL_LAYERS - 1 - i }));
  const tiers = [{ w: 18, d: 14, floors: 1 }, ...layers];
  const base = -20;
  return {
    landmarks: [raise({ at: [0, 0], tiers, style: 'pier', crown: 'spire', base })],
    around: rows(4, [-4, -5], [5, -1], ['0,-1', '1,-1', '-1,-1', '-2,-1', '2,-2'], (i, j, r) => 2 + r * 6 + Math.abs(i) * 0.6 - j * 0.5),
    crews: [house(-2, -1, 6, 2), house(2, -2, 8, 3)],
    valley: 0.3,
    solo: true,
    slide: [0, 0, 8],
    shots: [
      { at: [0, 12, 0], distance: 84, pitch: 0.17, heading: -0.62, shift: 0.21, build: 1 },
      { at: [0, 22, 0], distance: 120, pitch: 0.1, heading: -0.2, shift: 0.2, build: 1 },
      { at: [0, 26, 0], distance: 150, pitch: 0.05, heading: 0.1, shift: 0, build: 1 },
    ],
    hits: [[0, roof(tiers, base) + 12, 0]],
  };
}

/** A suspension bridge like the ones in the travel photos. Its cables are spun first, then the deck is laid. */
function journal(): PlacePlan {
  const lines: Line[] = [];
  const bricks: Brick[] = [];
  const land: number[] = [];
  const DECK = 26;
  const reach = 104;
  const span = 38;
  const top = 100;
  const put = (x: number, y: number, z: number, w: number, h: number, d: number, at: number, kind: Brick['kind'] = 0) => {
    bricks.push({ x, y, z, w, h, d, kind, group: -1, plain: kind !== 4 });
    land.push(at);
  };
  for (const side of [-1, 1]) {
    const x = side * span - 2;
    for (let y = -18, c = 0; y < top; y += 3, c++) {
      const at = 1 + c * 0.16;
      for (const z of [-7, 4]) {
        if (c % 2) put(x, y, z, 4, 3, 3, at);
        else for (const k of [0, 2]) put(x + k, y, z, 2, 3, 3, at + k * 0.05);
      }
      if ((y >= 0 && y < 3) || (y >= 57 && y < 63) || y > top - 9) for (let z = -4; z < 4; z += 4) put(x, y, z, 4, 3, 4, at + 0.2);
    }
    for (const z of [-8, 0]) put(x - 1, top, z, 6, 1, 8, 7.8, 4);
    for (const z of [-7, -4, 4, 7]) for (const dx of [-2, 2]) lines.push({ a: [side * span + dx, -7, z], b: [side * span + dx, top * PLATE, z], light: Math.abs(z) > 5 ? 1 : 0.5, at: 1, long: 6.4 });
  }
  const high = (top + 1) * PLATE;
  const low = (DECK + 5) * PLATE;
  const cable = (x: number) => {
    const u = Math.abs(x);
    return u <= span ? low + (high - low) * (u / span) ** 2 : high - (high - low) * Math.min(1, (u - span) / (reach - span)) ** 0.86;
  };
  // The deck grows out from both towers.
  const when = (x: number) => 11 + Math.abs(Math.abs(x) - span) * 0.12;
  for (let x = -reach; x < reach; x += 4) {
    for (const z of [-5, 0]) put(x, DECK - 3, z, 4, 3, 5, when(x + 2));
    for (const z of [-6, 5]) put(x, DECK - 4, z, 4, 5, 1, when(x + 2) + 0.2, 4);
  }
  for (const z of [-5.5, 5.5]) {
    for (let x = -reach; x < reach; x += 2) lines.push({ a: [x, cable(x), z], b: [x + 2, cable(x + 2), z], light: 1.7, width: 1.5, at: 8 + Math.abs(Math.abs(x + 1) - span) * 0.04, long: 0.2 });
    for (let x = -reach + 2; x < reach; x += 2) if (Math.abs(Math.abs(x) - span) > 2) lines.push({ a: [x, cable(x), z], b: [x, DECK * PLATE, z], light: 0.5, at: 10 + Math.abs(Math.abs(x) - span) * 0.1, long: 0.8 });
    for (const side of [-1, 1]) for (const [a, b] of [[0, 1], [1, 0]]) lines.push({ a: [side * span + (a ? reach - span : 0) * side, DECK * PLATE + 0.5, z + 0.6], b: [side * span + (b ? reach - span : 0) * side, DECK * PLATE + 0.5, z + 0.6], light: 0.6, at: 16, long: 2, flow: 16 });
    lines.push({ a: [-span, DECK * PLATE + 0.5, z + 0.6], b: [span, DECK * PLATE + 0.5, z + 0.6], light: 0.6, at: 16, long: 2, flow: 16 });
  }
  return {
    landmarks: [{ bricks, land, lines, done: 20 }],
    around: rows(5, [-5, -6], [6, -3], [], (i, j, r) => 2 + r * 6 + Math.abs(i) * 0.7 - j * 0.4),
    crews: [house(-3, -2, 8, 2), house(4, -2, 9, 3)],
    valley: 0.5,
    shots: [
      { at: [8, 17, 0], distance: 128, pitch: 0.07, heading: 0.85, shift: 0.14, build: 1 },
      { at: [0, 22, 0], distance: 140, pitch: 0.12, heading: 0.45, shift: 0, build: 1 },
      { at: [0, 26, 0], distance: 150, pitch: 0.05, heading: 0.2, shift: 0, build: 1 },
    ],
  };
}

/** The resume as a tower: its windows draw a name, text lines and a picture that changes with the version. */
function resume(): PlacePlan {
  const bricks: Brick[] = [];
  const land: number[] = [];
  const COLUMNS = 17;
  const ROWS = 25;
  const x0 = -10;
  const w = COLUMNS + 2;
  const d = 8;
  const z1 = 4;
  const glyph: Record<'swe' | 'mis', string[]> = {
    swe: ['....#......#.....', '...#.......#..#..', '..#.......#....#.', '.#........#.....#', '..#......#.....#.', '...#.....#....#..', '....#...#....#...'],
    mis: ['..............##.', '.........##...##.', '.........##...##.', '....##...##...##.', '....##...##...##.', '##..##...##...##.', '##..##...##...##.'],
  };
  const lit = (c: number, r: number) => {
    const line = (row: number, long: number) => r === row && c >= 1 && c <= long;
    if (line(2, 9) || line(3, 9) || line(5, 13) || line(18, 15) || line(20, 12) || line(22, 14)) return 2;
    if (r < 8 || r > 14) return -1;
    const a = glyph.swe[r - 8][c] === '#';
    const b = glyph.mis[r - 8][c] === '#';
    return a && b ? 2 : a ? 0 : b ? 1 : -1;
  };
  const put = (b: Omit<Brick, 'group'>, at: number, group = -1) => {
    bricks.push({ group, plain: true, ...b });
    land.push(at);
  };
  let y = -18;
  let course = 0;
  const shell = (odd: number) => {
    for (let z = z1 - d + (odd ? 1 : 0); z < z1; z += 2) for (const x of [x0, x0 + w - 1]) put({ x, y, z, w: 1, h: 3, d: Math.min(2, z1 - z), kind: 0 }, 0.8 + course * 0.34 + rnd(x, z) * 0.3);
    for (let x = x0 + 1 + (odd ? 2 : 0); x < x0 + w - 1; x += 4) put({ x, y, z: z1 - d, w: Math.min(4, x0 + w - 1 - x), h: 3, d: 1, kind: 0 }, 0.8 + course * 0.34);
  };
  for (let c = 0; c < 5; c++, y += 3, course++) {
    shell(c % 2);
    for (let x = x0 + 1; x < x0 + w - 1; x += 4) put({ x, y, z: z1 - 1, w: Math.min(4, x0 + w - 1 - x), h: 3, d: 1, kind: 0 }, 0.8 + course * 0.34);
  }
  const foot = y;
  for (let r = ROWS - 1; r >= 0; r--, y += 3, course++) {
    shell(r % 2);
    for (let c = 0; c < COLUMNS; c++) {
      const on = lit(c, r);
      put({ x: x0 + 1 + c, y, z: z1 - 1, w: 1, h: 3, d: 1, kind: on < 0 ? 0 : 3 }, 0.8 + course * 0.34 + (c / COLUMNS) * 0.5, on < 0 ? -1 : on);
    }
  }
  const done = 1 + course * 0.34;
  for (let x = x0 - 1; x < x0 + w + 1; x += 3) for (const z of [z1 - d - 1, z1 - d + 4]) put({ x, y, z, w: 3, h: 1, d: 5, kind: 4, plain: false }, done + 0.8);
  const lines: Line[] = [];
  const [xa, xb, za, zb] = [x0 - 0.03, x0 + w + 0.03, z1 - d - 0.03, z1 + 0.03];
  for (const [x, z] of [[xa, zb], [xb, zb], [xa, za], [xb, za]]) lines.push({ a: [x, -7, z], b: [x, y * PLATE, z], light: 1.1, at: 0.4, long: done });
  for (const h of [foot, y, y + 1]) {
    const o = h === foot ? 0 : 1;
    const at: Vec[] = [[xa - o, h * PLATE, zb + o], [xb + o, h * PLATE, zb + o], [xb + o, h * PLATE, za - o], [xa - o, h * PLATE, za - o]];
    at.forEach((a, i) => lines.push({ a, b: at[(i + 1) % 4], light: h === foot ? 0.6 : 1.4, at: h === foot ? 2 : done + 0.6, long: 0.6 }));
  }
  return {
    landmarks: [{ bricks, land, lines, done: done + 2 }],
    around: rows(6, [-4, -5], [5, -1], ['0,-1', '1,-1', '-1,-1', '-2,-1', '2,-2'], (i, j, r) => 2 + r * 6 + Math.abs(i) * 0.6 - j * 0.5),
    crews: [house(-2, -1, 6, 2), house(2, -2, 8, 3)],
    valley: 0.3,
    solo: true,
    always: 2,
    shots: [
      { at: [0, 14, 0], distance: 92, pitch: 0.08, heading: -0.34, shift: 0.21, build: 1 },
      { at: [0, 22, 0], distance: 120, pitch: 0.05, heading: -0.1, shift: 0, build: 1 },
      { at: [0, 28, 0], distance: 150, pitch: 0.03, heading: 0.1, shift: 0, build: 1 },
    ],
  };
}

/** A radio mast on a tower. Lightning strikes it when a message is sent. */
function contact(): PlacePlan {
  const base: Tier[] = [{ w: 14, d: 14, floors: 4 }, { w: 10, d: 10, floors: 1 }];
  const from = roof(base);
  const lines: Line[] = [];
  const levels = 11;
  const high = 40;
  const ring = (k: number) => {
    const t = k / levels;
    const r = 4 * (1 - t) ** 1.25 + 0.35;
    const y = from + high * t;
    return [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]] as Vec[];
  };
  for (let k = 0; k < levels; k++) {
    const a = ring(k);
    const b = ring(k + 1);
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      const at = 6.4 + k * 0.6;
      lines.push({ a: a[i], b: b[i], light: 1.3, at, long: 0.6, flow: 14 });
      lines.push({ a: a[i], b: b[n], light: 0.5, at: at + 0.2, long: 0.5 }, { a: a[n], b: b[i], light: 0.5, at: at + 0.2, long: 0.5 });
      lines.push({ a: b[i], b: b[n], light: 0.8, at: at + 0.5, long: 0.3 });
    }
  }
  const tip = from + high + 9;
  lines.push({ a: [0, from + high, 0], b: [0, tip, 0], light: 2.4, width: 1.5, at: 13, long: 0.8 });
  // Guy ropes down to the roof next door and the street.
  for (const [x, z] of [[-24, 14], [24, 14], [22, -20], [-22, -20]]) for (const t of [0.55, 0.95]) lines.push({ a: [0, from + high * t, 0], b: [x * (0.6 + t * 0.4), -2, z * (0.6 + t * 0.4)], light: 0.35, at: 13, long: 1 });
  return {
    landmarks: [join([raise({ at: [0, 0], tiers: base, style: 'pier', crown: 'flat' }), { bricks: [], land: [], lines, done: 14.5 }])],
    around: rows(7, [-4, -5], [5, -1], ['0,-1', '1,-1', '-1,-1', '-2,-1', '2,-2'], (i, j, r) => 2 + r * 5 + Math.abs(i) * 0.6 - j * 0.5),
    crews: [house(-2, -1, 5, 2), house(2, -2, 7, 3)],
    valley: 0.45,
    shots: [
      { at: [0, 26, 0], distance: 116, pitch: 0.03, heading: -0.5, shift: 0.21, build: 1 },
      { at: [0, 30, 0], distance: 150, pitch: 0.03, heading: -0.1, shift: 0, build: 1 },
    ],
    hits: [[0, tip, 0]],
  };
}

export const places = { home, projects, experience, skills, journal, resume, contact };
export type WorldPage = keyof typeof places;
export const ORDER = Object.keys(places) as WorldPage[];
