import { AMBER } from './palette';

export type Vec = [number, number, number];

/** The camera's compass direction. The layouts are drawn for this angle. */
export const HEADING = 0.67;

export interface Block {
  at: Vec;
  colour: string;
  /** Light the block gives off, 0 for none. */
  glow: number;
  /** Which item the block belongs to, or -1. */
  group: number;
}

export interface Build {
  blocks: Block[];
  /** Ground height at x, z. */
  ground: (x: number, z: number) => number;
  /** Where the figure stands when nothing is in focus, and for each item. */
  home: Vec;
  stops: Vec[];
  /** Lightning targets. */
  hits: Vec[];
  /** How far the focused group moves out. */
  slide?: Vec;
  /** Height the camera looks at, camera distance, and camera elevation in radians. */
  eye: number;
  distance: number;
  tilt: number;
  floats?: boolean;
  /** On a narrow screen: extra distance, and whether the world moves up as the page scrolls. */
  narrow?: number;
  rises?: boolean;
}

export const rnd = (x: number, y = 0, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const noise = (x: number, z: number) => {
  const i = Math.floor(x);
  const j = Math.floor(z);
  const u = smooth(0, 1, x - i);
  const v = smooth(0, 1, z - j);
  return mix(mix(rnd(i, 0, j), rnd(i + 1, 0, j), u), mix(rnd(i, 0, j + 1), rnd(i + 1, 0, j + 1), u), v);
};
const fbm = (x: number, z: number) => noise(x, z) * 0.55 + noise(x * 2.1 + 9, z * 2.1) * 0.3 + noise(x * 4.3, z * 4.3 + 5) * 0.15;

/** Flat in the middle and towards the camera, stepped mountains behind. `seed` gives each page its own skyline. */
const range = (seed: number, height: number, flat = 20) => (x: number, z: number) => {
  const d = Math.hypot(x, z);
  const ridge = Math.max(0, fbm(x * 0.045 + seed * 13.7, z * 0.045 + seed * 7.3) - 0.34) / 0.5;
  // Distance towards the camera, and to its right.
  const near = x * Math.sin(HEADING) + z * Math.cos(HEADING);
  const side = x * Math.cos(HEADING) - z * Math.sin(HEADING);
  const open = smooth(4, -26, near) * mix(0.55, 1, smooth(-60, 10, side));
  const dunes = fbm(x * 0.13 + seed, z * 0.13) > 0.56 && d > 13 ? 1 : 0;
  return Math.round(dunes * smooth(12, 20, d) + ridge ** 1.35 * height * open * smooth(flat, flat + 34, d));
};

const pick = (a: string[], x: number, y = 0, z = 0) => a[Math.floor(rnd(x, y, z) * a.length)];
const STONE = ['#66429a', '#5e3c90', '#6d49a4'];
const DARK = ['#472d70', '#412966', '#4e327a'];
const PALE = ['#b8a4ea', '#ad98e0', '#c3b1f0'];
const CACTUS = ['#3c6b6b', '#366262', '#427473'];

type Paint = (x: number, y: number, z: number) => string;

class Grid {
  private cells = new Map<string, Block>();

  put(x: number, y: number, z: number, colour: string, glow = 0, group = -1) {
    this.cells.set(`${x},${y},${z}`, { at: [x, y, z], colour, glow, group });
  }

  box(a: Vec, b: Vec, paint: string[] | Paint, group = -1, glow = 0) {
    for (let x = a[0]; x <= b[0]; x++)
      for (let y = a[1]; y <= b[1]; y++)
        for (let z = a[2]; z <= b[2]; z++) this.put(x, y, z, Array.isArray(paint) ? pick(paint, x, y, z) : paint(x, y, z), glow, group);
  }

  all() {
    return [...this.cells.values()];
  }

  /** Only the blocks that can be seen: the inside of a solid is left out. */
  shell() {
    const has = (x: number, y: number, z: number) => this.cells.has(`${x},${y},${z}`);
    return this.all().filter(
      ({ at: [x, y, z] }) =>
        !(has(x + 1, y, z) && has(x - 1, y, z) && has(x, y + 1, z) && (y === 1 || has(x, y - 1, z)) && has(x, y, z + 1) && has(x, y, z - 1)),
    );
  }
}

function saguaro(g: Grid, x: number, z: number, h: number, y = 1, group = -1) {
  g.box([x, y, z], [x, y + h, z], CACTUS, group);
  g.box([x + 1, y + 2, z], [x + 2, y + 2, z], CACTUS, group);
  g.box([x + 2, y + 3, z], [x + 2, y + h - 1, z], CACTUS, group);
  g.box([x - 2, y + 3, z], [x - 1, y + 3, z], CACTUS, group);
  g.box([x - 2, y + 4, z], [x - 2, y + h, z], CACTUS, group);
}

/** A mesa, a lit house and saguaros in the desert. */
function home(): Build {
  const g = new Grid();
  for (let x = -15; x <= 7; x++)
    for (let z = -19; z <= -4; z++) {
      const d = Math.max(Math.abs(x + 4) / 10.5, Math.abs(z + 11.5) / 7.6) + rnd(x, 5, z) * 0.12;
      const h = d < 0.5 ? 17 : d < 0.66 ? 14 : d < 0.8 ? 9 : d < 0.94 ? 5 : d < 1.06 ? 2 : 0;
      for (let y = 1; y <= h; y++) g.put(x, y, z, y % 5 === 0 ? pick(PALE, x, y, z) : y % 5 > 2 ? pick(DARK, x, y, z) : pick(STONE, x, y, z));
    }
  g.box([8, 1, -3], [15, 4, 3], DARK);
  g.box([7, 5, -4], [16, 5, 4], PALE);
  for (const x of [9, 10, 13, 14]) g.box([x, 2, 3], [x, 3, 3], () => AMBER, -1, 1.7);
  g.box([15, 2, -1], [15, 3, 1], () => AMBER, -1, 1.7);
  g.box([13, 6, -2], [13, 10, -2], PALE);
  g.put(13, 11, -2, '#ff5f6d', 2);
  saguaro(g, -9, 3, 7);
  saguaro(g, 2, 9, 4);
  saguaro(g, 19, 0, 5);
  return {
    blocks: g.shell(),
    ground: range(1, 34),
    home: [5, 0.5, 8],
    stops: [[11, 5.5, 1], [-4, 17.5, -9], [9, 5.5, -1]],
    hits: [[13, 12, -2], [-4, 18, -11], [13, 12, -2]],
    eye: 8,
    distance: 62,
    tilt: 0.16,
  };
}

/** A skyline with one tower per project (18). The four tallest are the featured ones. */
function projects(): Build {
  const g = new Grid();
  const featured: Record<string, [group: number, height: number]> = { '1,2': [0, 27], '2,1': [1, 24], '3,1': [2, 20], '2,3': [3, 16] };
  const empty = new Set(['3,4', '1,4']);
  const hits: Vec[] = [];
  const stops: Vec[] = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 5; j++) {
      const key = `${i},${j}`;
      if (empty.has(key)) continue;
      const x = -12 + i * 7;
      const z = -16 + j * 7;
      const star = featured[key];
      const [group, h] = star ?? [-1, 3 + Math.floor(rnd(i, 7, j) * 7)];
      g.box([x, 1, z], [x + 3, h, z + 3], star ? STONE : DARK, group);
      for (let y = 2; y < h; y += 2)
        for (const [a, b] of [[1, 3], [2, 3], [3, 1], [3, 2]]) if (rnd(x + a, y, z + b) > (star ? 0.34 : 0.72)) g.put(x + a, y, z + b, AMBER, star ? 0.95 : 0.5, group);
      if (!star) continue;
      g.box([x, h + 1, z], [x + 3, h + 1, z + 3], PALE, group);
      g.box([x + 1, h + 2, z + 1], [x + 1, h + 5, z + 1], PALE, group);
      hits[group] = [x + 1, h + 6, z + 1];
      stops[group] = [x + 2.9, h + 1.5, z + 1.2];
    }
  return { blocks: g.shell(), ground: range(2, 22, 26), home: [13, 0.5, 13], stops, hits, eye: 11, distance: 72, tilt: 0.2 };
}

/** Rock terraces, one per role. The oldest is the lowest. */
function experience(): Build {
  const g = new Grid();
  const hits: Vec[] = [];
  const stops: Vec[] = [];
  for (let i = 0; i < 5; i++) {
    const u = -15 + i * 7.2;
    const v = i % 2 ? 4 : -3;
    const X = Math.round(u * 0.78 + v * 0.62);
    const Z = Math.round(-u * 0.62 + v * 0.78);
    const h = 3 + i * 4;
    for (let p = -3; p <= 3; p++)
      for (let q = -3; q <= 3; q++) {
        const d = Math.hypot(p, q) + rnd(p + i, 3, q) * 0.4;
        if (d > 3.5) continue;
        const top = h - (d > 2.9 ? 1 + Math.floor(rnd(p, i, q) * 3) : 0);
        for (let y = 1; y <= top; y++) g.put(X + p, y, Z + q, y === h ? pick(PALE, p, i, q) : pick(y % 4 ? STONE : DARK, p, y, q), 0, i);
      }
    g.box([X - 2, h + 1, Z + 1], [X - 2, h + 7, Z + 1], PALE, i);
    g.box([X - 1, h + 6, Z + 1], [X + 1, h + 7, Z + 1], () => AMBER, i, 1);
    hits.push([X - 2, h + 8, Z + 1]);
    stops.push([X + 1.2, h + 0.5, Z - 0.4]);
  }
  saguaro(g, -14, 15, 4);
  return { blocks: g.shell(), ground: range(3, 30, 24), home: stops[4], stops, hits, eye: 11, distance: 66, tilt: 0.18, narrow: 1.28 };
}

export const SKILL_LAYERS = 7;

/** A monolith with one seam of ore per skill group. The focused seam slides out and lights up. */
function skills(): Build {
  const g = new Grid();
  const top = SKILL_LAYERS * 3;
  g.box([-5, 1, -5], [5, top, 5], (x, y, z) => pick(Math.floor((top - y) / 3) % 2 ? DARK : STONE, x, y, z));
  const has = (x: number, y: number, z: number) => Math.abs(x) <= 5 && Math.abs(z) <= 5 && y > 0;
  const blocks = g.all().map((b) => {
    const [x, y, z] = b.at;
    const layer = Math.floor((top - y) / 3);
    const ore = Math.sin(x * 1.15 + layer * 2.1 + 1) + Math.cos(z * 0.95 + layer * 1.3) + rnd(x, y, z) * 1.6 > (layer % 2 ? 1.5 : 1.25);
    return ore ? { ...b, colour: AMBER, glow: 0.55, group: layer } : { ...b, group: layer };
  });
  // Keep the outside, plus the floor and ceiling of each layer, which show when it slides out.
  const seen = blocks.filter(({ at: [x, y, z] }) => !has(x + 1, y, z) || !has(x - 1, y, z) || !has(x, y, z + 1) || !has(x, y, z - 1) || (top - y) % 3 !== 1);
  return { blocks: seen, ground: range(4, 26), home: [11, 0.5, 4], stops: [], hits: [[0, top + 1, 0]], slide: [4.2, 0, 4.2], eye: 10, distance: 58, tilt: 0.2, rises: true };
}

/** A hot-air balloon over the range, for the travel photos. */
function journal(): Build {
  const g = new Grid();
  const up = 9;
  for (let x = -9; x <= 9; x++)
    for (let z = -9; z <= 9; z++)
      for (let y = 1; y <= 19; y++) {
        const r = y >= 10 ? Math.sqrt(Math.max(0, 84 - (y - 10) ** 2)) : 2.4 + (y / 10) * 6.8;
        if (Math.hypot(x, z) > r) continue;
        const slice = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 12) % 3;
        const light = Math.max(0, 0.7 - y * 0.06);
        if (slice === 0) g.put(x, y + up, z, AMBER, 0.15 + light);
        else g.put(x, y + up, z, pick(slice === 1 ? STONE : PALE, x, y, z), light * 0.7);
      }
  for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.box([x, up - 5, z], [x, up, z], PALE);
  g.box([-2, up - 7, -2], [2, up - 7, 2], STONE);
  g.box([-3, up - 6, -3], [3, up - 6, 3], PALE);
  g.put(0, up - 1, 0, AMBER, 3);
  return { blocks: g.shell(), ground: range(5, 36, 16), home: [1.8, up - 5.5, -0.3], stops: [], hits: [[22, 26, -40]], eye: 13, distance: 66, tilt: 0.14, floats: true };
}

const CODE = ['..#...#.#..', '.#....#..#.', '#....#....#', '.#..#....#.', '..#.#...#..'];

/** The chosen resume as a standing slab, with a glyph for the version. */
function resume(version: 'swe' | 'mis'): Build {
  const g = new Grid();
  g.box([-8, 1, -2], [8, 24, 0], (x, y, z) => (Math.abs(x) === 8 || y === 24 || z < 0 ? pick(DARK, x, y, z) : pick(STONE, x, y, z)));
  for (const [y, w] of [[21, 9], [19, 13], [6, 12], [4, 8]]) g.box([-6, y, 0], [-6 + w, y, 0], PALE, 0, 0.25);
  if (version === 'swe') CODE.forEach((row, r) => [...row].forEach((c, i) => c === '#' && g.put(i - 5, 15 - r, 0, AMBER, 1.1, 0)));
  else [3, 5, 4, 8].forEach((h, i) => g.box([-6 + i * 3, 9, 0], [-5 + i * 3, 8 + h, 0], () => AMBER, 0, 1));
  saguaro(g, 14, 2, 5);
  return { blocks: g.shell(), ground: range(6, 28), home: [5, 0.5, 8], stops: [], hits: [[0, 25, -1]], eye: 11, distance: 60, tilt: 0.15 };
}

/** A radio mast. It takes a lightning strike when a message is sent. */
function contact(): Build {
  const g = new Grid();
  for (let y = 1; y <= 24; y++) {
    const r = Math.max(0, Math.round(5 - y / 4.8));
    for (const [a, b] of [[-r, -r], [r, -r], [-r, r], [r, r]]) g.put(a, y, b, pick(y % 6 < 3 ? STONE : PALE, a, y, b));
    if (y % 5 === 0)
      for (let k = -r; k <= r; k++) for (const [a, b] of [[k, -r], [k, r], [-r, k], [r, k]]) g.put(a, y, b, pick(PALE, a, y, b));
  }
  g.box([0, 25, 0], [0, 28, 0], PALE);
  g.put(0, 29, 0, '#ff5f6d', 2);
  for (let p = -4; p <= 4; p++)
    for (let q = -4; q <= 4; q++) {
      const d = Math.hypot(p, q);
      if (d < 4.3) g.put(d > 2.6 ? 4 : 3, 17 + p, q, pick(PALE, p, 1, q));
    }
  g.box([4, 17, 0], [6, 17, 0], PALE);
  g.put(7, 17, 0, AMBER, 1.4);
  g.box([-12, 1, 3], [-7, 3, 7], DARK);
  g.box([-13, 4, 2], [-6, 4, 8], PALE);
  g.box([-11, 2, 7], [-10, 2, 7], () => AMBER, -1, 1.7);
  saguaro(g, 11, 6, 5);
  return { blocks: g.shell(), ground: range(7, 30), home: [-1, 0.5, 10], stops: [], hits: [[0, 30, 0]], eye: 12, distance: 66, tilt: 0.16 };
}

export const makeBuilds = () => ({
  home: home(),
  projects: projects(),
  experience: experience(),
  skills: skills(),
  journal: journal(),
  'resume-swe': resume('swe'),
  'resume-mis': resume('mis'),
  contact: contact(),
});

export type WorldPage = keyof ReturnType<typeof makeBuilds>;
