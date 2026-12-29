import { PLATE, type Brick, type Tone, type Vec } from './bricks';
import type { Line } from './lines';

/** One setback of a tower. Widths are 6, 10, 14 or 18 studs, so columns and windows always line up. */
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
  tone: Tone;
  trim: Tone;
  /** Ribbed columns, a flat grid, or bands of windows. */
  style: 'column' | 'grid' | 'ribbon';
  crown?: 'mast' | 'block' | 'flat';
  group?: number;
  /** Height it starts at, in plates. The feet stand in the clouds. */
  base?: number;
  /** Still being built when the page opens. */
  open?: boolean;
}

/** Plates in one floor: a solid course, then two courses with windows. */
export const FLOOR = 9;
const RIB = 0.3;

/** Roofs are a shade lighter than the walls below them. */
const ROOF: Record<Tone, Tone> = { deep: 'violet', violet: 'bright', bright: 'bright', pale: 'pale' };

/** Lists the bricks of a tower in the order they are laid. */
export function raise(plan: Plan): Brick[] {
  const { tone, trim, style } = plan;
  const bricks: Brick[] = [];
  let y = plan.base ?? -18;
  const rib = style === 'column' ? RIB : 0;

  plan.tiers.forEach((tier, t) => {
    const { w, d } = tier;
    const group = tier.group ?? plan.group ?? -1;
    const x0 = plan.at[0] - w / 2;
    const z0 = plan.at[1] - d / 2;

    /** One stretch of wall: `from` to `to` studs along side 0 front, 1 right, 2 back, 3 left. */
    const lay = (side: number, from: number, to: number, at: number, h: number, kind: 0 | 1, colour: Tone, out: number, corner: number) => {
      const long = to - from;
      const turn = corner === 0 ? 0 : corner * out;
      if (side === 0) bricks.push({ x: x0 + from, y: at, z: z0 + d - 1, w: long, h, d: 1, tone: colour, kind, group, out: [turn, out] });
      if (side === 1) bricks.push({ x: x0 + w - 1, y: at, z: z0 + d - to, w: 1, h, d: long, tone: colour, kind, group, out: [out, -turn] });
      if (side === 2) bricks.push({ x: x0 + w - to, y: at, z: z0, w: long, h, d: 1, tone: colour, kind, group, out: [-turn, -out] });
      if (side === 3) bricks.push({ x: x0, y: at, z: z0 + from, w: 1, h, d: long, tone: colour, kind, group, out: [-out, turn] });
    };

    for (let floor = 0; floor < tier.floors; floor++)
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
            const from = first ? c + owns : c;
            const to = end ? c + 2 - owns : c + 2;
            const corner = owns ? 0 : first ? -1 : end ? 1 : 0;
            if (pier && (style !== 'ribbon' || first || end)) lay(side, from, to, at, 3, 0, tone, rib, corner);
            else if (course === 0) lay(side, c, c + 2, at, 3, 0, style === 'ribbon' ? trim : tone, 0, 0);
            else if (course === 1) lay(side, c, c + 2, at, 6, 1, tone, 0, 0);
          }
        }
      }
    y += tier.floors * FLOOR;

    // A pale cornice closes each setback. Studs only where it stays open to the sky.
    const next = plan.tiers[t + 1];
    for (let x = -1; x < w + 1; x += 4)
      for (let z = -1; z < d + 1; z += 4) {
        const hidden = next && Math.abs(x + 2 - w / 2) < next.w / 2 - 1 && Math.abs(z + 2 - d / 2) < next.d / 2 - 1;
        bricks.push({ x: x0 + x, y, z: z0 + z, w: 4, h: 1, d: 4, tone: ROOF[tone], kind: 4, group, smooth: hidden });
      }
    y += 1;
  });

  const [cx, cz] = plan.at;
  const group = plan.tiers[plan.tiers.length - 1].group ?? plan.group ?? -1;
  if (plan.crown === 'mast' || plan.crown === 'block') {
    for (let c = 0; c < 2; c++) {
      bricks.push({ x: cx - 2, y, z: cz - 2, w: 4, h: 3, d: 2, tone, kind: 0, group });
      bricks.push({ x: cx - 2, y, z: cz, w: 4, h: 3, d: 2, tone, kind: 0, group });
      y += 3;
    }
  }
  if (plan.crown === 'mast') {
    bricks.push({ x: cx - 1, y, z: cz - 1, w: 2, h: 3, d: 2, tone, kind: 0, group });
    bricks.push({ x: cx - 0.17, y: y + 3, z: cz - 0.17, w: 0.34, h: 15, d: 0.34, tone: 'pale', kind: 5, group, smooth: true });
    bricks.push({ x: cx - 0.4, y: y + 18, z: cz - 0.4, w: 0.8, h: 2, d: 0.8, tone: 'pale', kind: 2, group, smooth: true });
  }
  return bricks;
}

/** The same pseudo-random number for the same input. */
export const rnd = (x: number, y = 0, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

export interface District {
  /** How far the street grid is turned from the camera, in radians. */
  turn: number;
  /** Landmarks that stay. */
  towers: Plan[];
  /** The lots around them, where one tower after another goes up. */
  lots: Plan[];
  bricks?: Brick[];
  lines?: Line[];
  /** Height the camera looks at, distance and downward angle. On phones `narrow` scales the distance and `lift` raises the camera, which leaves room for text above the city. */
  view: { y: number; distance: number; pitch: number; narrow?: number; lift?: number };
  /** Where the camera leans for each item on the page. */
  stops?: Vec[];
  /** Items light up one at a time. */
  solo?: boolean;
  /** An item that stays lit whatever is chosen. */
  always?: number;
  /** How far the chosen item moves out. */
  slide?: Vec;
  /** Lightning targets. */
  hits?: Vec[];
  /** Fades everything out between these two places along the street. */
  veil?: [from: number, to: number];
}

const LOT = 22;
export const TONE: Tone[] = ['violet', 'deep', 'bright', 'violet', 'deep'];
const STYLE: Plan['style'][] = ['column', 'grid', 'ribbon', 'column'];

/** Where the left side of a lot lands on a wide screen, from 0 to 1. */
function leftEdge(x: number, z: number, turn: number) {
  const across = x * Math.cos(turn) + z * Math.sin(turn);
  const depth = z * Math.cos(turn) - x * Math.sin(turn);
  return { across, depth, left: 0.69 + (across - 9) / (100 - depth) / 0.98 };
}

/** Fills the lots around a landmark: low in front, tall behind, and nothing where the text sits. */
function around(seed: number, turn: number, taken: string[], open: string[]) {
  const lots: Plan[] = [];
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 2; j++) {
      const key = `${i},${j}`;
      if (key === '0,0' || taken.includes(key)) continue;
      const x = i * LOT;
      const z = j * LOT;
      const { across, depth, left } = leftEdge(x, z, turn);
      if (depth > 27 || depth < -64 || Math.abs(across) > 74 || left < (depth > 8 ? 0.36 : 0.52)) continue;
      const r = rnd(i, seed, j);
      const wide = rnd(j, seed, i) > 0.45 ? 14 : 10;
      const deep = rnd(i, seed + 9, j) > 0.45 ? 14 : 10;
      const tone = TONE[Math.floor(rnd(i, seed + 3, j) * TONE.length)];
      const style = STYLE[Math.floor(rnd(i, seed + 5, j) * STYLE.length)];
      const trim: Tone = tone === 'bright' ? 'pale' : rnd(i, seed + 7, j) > 0.4 ? 'pale' : 'bright';
      const front = depth > 8;
      const floors = front ? 2 + Math.floor(r * 2) : 4 + Math.floor(r * 3 + 2 * Math.max(0, 1 - Math.abs(across - 26) / 40));
      const tiers = [{ w: wide, d: deep, floors }];
      if (!front && r > 0.35) tiers.push({ w: wide - 4, d: deep - 4, floors: 1 + Math.floor(r * 2.4) });
      lots.push({ at: [x, z], tiers, tone, trim, style, crown: front ? 'flat' : r > 0.7 ? 'mast' : 'block', open: open.includes(key) });
    }
  return lots;
}

/** The far skyline, lost in haze: tall behind the landmark, low behind the text. */
export function skyline(seed: number, turn: number): Plan[] {
  const plans: Plan[] = [];
  for (let i = -2; i <= 7; i++)
    for (let j = 0; j < 3; j++) {
      const r = rnd(i, seed + 20, j);
      if (r < 0.25) continue;
      const x = i * 24 + Math.round(rnd(i, seed + 22, j) * 9);
      const z = -78 - j * 30;
      const { left } = leftEdge(x, z, turn);
      if (left < 0.53) continue;
      const tall = Math.max(0, 1 - Math.abs(left - 0.8) / 0.34);
      const wide = rnd(i, seed + 21, j) > 0.5 ? 14 : 10;
      const floors = 3 + Math.floor(r * 3 + tall * (4 + j * 1.5));
      plans.push({
        at: [x, z],
        tiers: r > 0.55 ? [{ w: wide, d: 10, floors }, { w: wide - 4, d: 6, floors: 2 }] : [{ w: wide, d: 10, floors }],
        tone: TONE[Math.floor(r * 50) % 5],
        trim: 'pale',
        style: STYLE[Math.floor(r * 77) % 4],
        crown: r > 0.75 ? 'mast' : 'block',
        base: -9,
      });
    }
  return plans;
}

/** Height in studs of the top of a tier, for a tower that starts in the clouds. */
const top = (tiers: Tier[], t: number) => (-18 + tiers.slice(0, t + 1).reduce((sum, tier) => sum + tier.floors * FLOOR + 1, 0)) * PLATE;

function home(): District {
  const turn = 0.55;
  const lots = around(1, turn, ['0,1'], ['-1,0', '1,-1', '2,0']);
  return {
    turn,
    towers: [
      { at: [0, 0], tiers: [{ w: 14, d: 14, floors: 5 }, { w: 10, d: 10, floors: 3 }, { w: 6, d: 6, floors: 2 }], tone: 'violet', trim: 'pale', style: 'column', crown: 'mast' },
    ],
    lots,
    view: { y: 16.5, distance: 100, pitch: 0.13, lift: 9 },
  };
}

function projects(): District {
  const turn = 0.5;
  const spots: [number, number][] = [[0, 0], [22, 0], [0, -22], [22, -22]];
  const shapes: Tier[][] = [
    [{ w: 14, d: 14, floors: 5 }, { w: 10, d: 10, floors: 2 }, { w: 6, d: 6, floors: 1 }],
    [{ w: 14, d: 10, floors: 7 }],
    [{ w: 14, d: 14, floors: 8 }, { w: 10, d: 10, floors: 2 }],
    [{ w: 10, d: 10, floors: 9 }, { w: 6, d: 6, floors: 2 }],
  ];
  const looks: Pick<Plan, 'tone' | 'style' | 'crown' | 'trim'>[] = [
    { tone: 'violet', style: 'column', crown: 'mast', trim: 'pale' },
    { tone: 'bright', style: 'ribbon', crown: 'block', trim: 'pale' },
    { tone: 'deep', style: 'column', crown: 'block', trim: 'pale' },
    { tone: 'violet', style: 'grid', crown: 'mast', trim: 'pale' },
  ];
  const lots = around(2, turn, ['1,0', '0,-1', '1,-1', '0,1', '1,1'], ['-1,-1', '2,-1']);
  const at = (i: number): Vec => [spots[i][0], top(shapes[i], shapes[i].length - 1), spots[i][1]];
  return {
    turn,
    towers: spots.map((spot, i) => ({ at: spot, tiers: shapes[i], group: i, ...looks[i] })),
    lots,
    view: { y: 15.5, distance: 104, pitch: 0.15, narrow: 1.35 },
    stops: spots.map((_, i) => at(i)),
    solo: true,
    hits: spots.map((_, i) => [at(i)[0], at(i)[1] + (looks[i].crown === 'mast' ? 12 : 3), at(i)[2]]),
  };
}

function experience(): District {
  const turn = 0.62;
  const tiers: Tier[] = [22, 18, 14, 10, 6].map((w, i) => ({ w, d: w, floors: 2, group: i }));
  const lots = around(3, turn, ['0,1', '-1,0', '0,-1', '1,0', '1,1', '-1,1'], ['1,-1', '2,-1']);
  return {
    turn,
    towers: [{ at: [0, 0], tiers, tone: 'violet', trim: 'pale', style: 'column', crown: 'mast' }],
    lots,
    view: { y: 16.5, distance: 100, pitch: 0.17 },
    stops: tiers.map((_, i) => [0, top(tiers, i) - 4, 0]),
    solo: true,
    hits: tiers.map(() => [0, top(tiers, 4) + 12, 0]),
  };
}

export const SKILL_LAYERS = 7;

function skills(): District {
  const turn = 0.6;
  const layers: Tier[] = Array.from({ length: SKILL_LAYERS }, (_, i) => ({ w: 14, d: 14, floors: 1, group: SKILL_LAYERS - 1 - i }));
  const tiers = [{ w: 14, d: 14, floors: 2 }, ...layers];
  const lots = around(4, turn, ['0,1', '-1,0', '1,1', '1,0'], ['0,-1', '2,-1']);
  return {
    turn,
    towers: [{ at: [0, 0], tiers, tone: 'violet', trim: 'pale', style: 'column', crown: 'block', base: -25 }],
    lots,
    view: { y: 13, distance: 78, pitch: 0.16 },
    solo: true,
    slide: [0, 0, 6],
  };
}

/** A bridge like the ones in the travel photos: two arched towers, a brick deck and glowing cables. */
function journal(): District {
  const turn = -0.9;
  const bricks: Brick[] = [];
  const lines: Line[] = [];
  const put = (x: number, y: number, z: number, w: number, h: number, d: number, tone: Tone, more: Partial<Brick> = {}) => bricks.push({ x, y, z, w, h, d, tone, kind: 0, group: -1, ...more });
  const DECK = 24;
  const reach = 74;
  const span = 26;
  for (const side of [-1, 1]) {
    const x = side * span - 2;
    let y = -18;
    for (let c = 0; y < 63; c++, y += 3)
      for (const [z, d] of [[-7, 3], [-1, 2], [4, 3]]) {
        // Near the top the openings close step by step into arches.
        const grow = y >= 60 ? 1 : 0;
        const a = z === -7 ? z : z - grow;
        const b = z === 4 ? z + d : z + d + grow;
        if (c % 2) put(x, y, a, 4, 3, b - a, 'violet');
        else for (const k of [0, 2]) put(x + k, y, a, 2, 3, b - a, 'violet');
      }
    for (let c = 0; c < 3; c++, y += 3) for (let z = -7; z < 7; z += c % 2 ? 7 : 3.5) put(x, y, z, 4, 3, c % 2 ? 7 : 3.5, 'violet', { smooth: true });
    put(x - 1, y, -8, 6, 1, 8, 'bright', { kind: 4 });
    put(x - 1, y, 0, 6, 1, 8, 'bright', { kind: 4 });
    y += 1;
    put(x, y, -6, 4, 3, 6, 'violet');
    put(x, y, 0, 4, 3, 6, 'violet');
  }
  for (let x = -reach; x < reach; x += 4) {
    put(x, DECK - 3, -5, 4, 3, 5, 'deep', { smooth: true });
    put(x, DECK - 3, 0, 4, 3, 5, 'deep', { smooth: true });
    for (const z of [-6, 5]) {
      put(x, DECK - 4, z, 4, 4, 1, 'violet', { smooth: true });
      put(x, DECK, z, 4, 1, 1, 'bright', { kind: 4, smooth: true });
    }
  }
  const high = 74 * PLATE;
  const low = (DECK + 4) * PLATE;
  const cable = (x: number) => {
    const u = Math.abs(x);
    return u <= span ? low + (high - low) * (u / span) ** 2 : high - (high - low) * Math.min(1, (u - span) / (reach - span)) ** 0.82;
  };
  for (const z of [-5.5, 5.5]) {
    for (let x = -reach; x < reach; x += 2) lines.push({ a: [x, cable(x), z], b: [x + 2, cable(x + 2), z], width: 0.34, light: 1.5, at: 2 + Math.abs(x) * 0.02 });
    for (let x = -reach + 2; x < reach; x += 2) if (Math.abs(Math.abs(x) - span) > 2) lines.push({ a: [x, cable(x), z], b: [x, DECK * PLATE, z], width: 0.09, light: 1.15, at: 2.6 + Math.abs(x) * 0.02 });
    for (const side of [-1, 1])
      for (let k = 3; k < 22; k += 3)
        for (const way of [-1, 1]) lines.push({ a: [side * span + way * 2, high - 1, z], b: [side * span + way * (k + 2), DECK * PLATE, z], width: 0.08, light: 1, at: 3 + k * 0.05 });
  }
  const lots = around(5, turn, ['0,0', '1,0', '-1,0', '2,0', '-2,0', '3,0', '-3,0', '0,1', '1,1', '2,1', '-1,1', '-2,1', '-3,1'], ['1,-1', '0,-2']);
  return { turn, towers: [], lots: lots.filter((t) => t.at[1] !== 0), bricks, lines, view: { y: 14, distance: 100, pitch: 0.12, narrow: 1.5 }, veil: [-72, -44] };
}

/** The resume as a tower: its windows draw a name, text lines and a picture that changes with the version. */
function resume(): District {
  const turn = 0.32;
  const bricks: Brick[] = [];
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
  let y = -18;
  const plain = (at: number, odd: number) => {
    for (let z = z1 - d + (odd ? 1 : 0); z < z1; z += 2) for (const x of [x0, x0 + w - 1]) bricks.push({ x, y: at, z, w: 1, h: 3, d: Math.min(2, z1 - z), tone: 'violet', kind: 0, group: -1, out: [x === x0 ? -0.2 : 0.2, 0] });
    for (let x = x0 + 1 + (odd ? 2 : 0); x < x0 + w - 1; x += 4) bricks.push({ x, y: at, z: z1 - d, w: Math.min(4, x0 + w - 1 - x), h: 3, d: 1, tone: 'deep', kind: 0, group: -1 });
  };
  for (let c = 0; c < 6; c++, y += 3) {
    plain(y, c % 2);
    for (let x = x0 + 1; x < x0 + w - 1; x += 4) bricks.push({ x, y, z: z1 - 1, w: Math.min(4, x0 + w - 1 - x), h: 3, d: 1, tone: 'violet', kind: 0, group: -1 });
  }
  for (let r = ROWS - 1; r >= 0; r--, y += 3) {
    plain(y, r % 2);
    for (let c = 0; c < COLUMNS; c++) {
      const on = lit(c, r);
      bricks.push({ x: x0 + 1 + c, y, z: z1 - 1, w: 1, h: 3, d: 1, tone: 'deep', kind: on < 0 ? 0 : 3, group: on < 0 ? -1 : on, smooth: true });
    }
  }
  for (let x = x0 - 1; x < x0 + w + 1; x += 3) for (const z of [z1 - d - 1, z1 - d + 4]) bricks.push({ x, y, z, w: 3, h: 1, d: 5, tone: 'bright', kind: 4, group: -1 });
  const lots = around(6, turn, ['0,1', '-1,0', '1,1', '-1,1'], ['1,0', '-1,-1']);
  return { turn, towers: [], lots, bricks, view: { y: 14, distance: 88, pitch: 0.1, lift: 3.5 }, solo: true, always: 2 };
}

/** A broadcast mast on a tower. It takes a lightning strike when a message is sent. */
function contact(): District {
  const turn = 0.5;
  const base: Tier[] = [{ w: 14, d: 14, floors: 4 }, { w: 10, d: 10, floors: 1 }];
  const from = top(base, 1);
  const lines: Line[] = [];
  const levels = 8;
  const high = 25;
  const ring = (k: number) => {
    const t = k / levels;
    const r = 3.6 * (1 - t) ** 1.2 + 0.3;
    const y = from + high * t;
    return [[-r, y, -r], [r, y, -r], [r, y, r], [-r, y, r]] as Vec[];
  };
  for (let k = 0; k < levels; k++) {
    const a = ring(k);
    const b = ring(k + 1);
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      const at = 2.2 + k * 0.22;
      lines.push({ a: a[i], b: b[i], width: 0.34, light: 1.3, at, deep: true });
      lines.push({ a: a[i], b: b[n], width: 0.13, light: 1.05, at: at + 0.1, deep: true }, { a: a[n], b: b[i], width: 0.13, light: 1.05, at: at + 0.1, deep: true });
      lines.push({ a: b[i], b: b[n], width: 0.2, light: 1.15, at: at + 0.2, deep: true });
    }
  }
  lines.push({ a: [0, from + high, 0], b: [0, from + high + 6, 0], width: 0.3, light: 1.3, at: 4.2, deep: true });
  const lots = around(7, turn, ['0,1', '1,1'], ['1,0', '-1,-1']);
  return {
    turn,
    towers: [{ at: [0, 0], tiers: base, tone: 'violet', trim: 'pale', style: 'column', crown: 'flat' }],
    lots,
    lines,
    view: { y: 18, distance: 104, pitch: 0.12 },
    hits: [[0, from + high + 6, 0]],
  };
}

export const districts = { home, projects, experience, skills, journal, resume, contact };
export type WorldPage = keyof typeof districts;
export const ORDER = Object.keys(districts) as WorldPage[];
