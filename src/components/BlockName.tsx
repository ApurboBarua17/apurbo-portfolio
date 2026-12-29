import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const FONT: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
};

interface Brick {
  x: number;
  y: number;
  /** Length in studs. */
  long: number;
  /** Studs with nothing on top of them. */
  studs: number[];
  /** When it lands, in seconds after the name comes into view. */
  at: number;
  lit: number;
}

/** Rows from the top of one line of text to the top of the next. */
const ROW = 9;
const HIGH = 0.9;
const STUD = 0.2;

function lay(lines: string[]) {
  const bricks: Brick[] = [];
  lines.forEach((line, l) => {
    let n = 0;
    // Bottom row first, left to right, the way a wall goes up.
    for (let y = 6; y >= 0; y--)
      [...line].forEach((letter, i) => {
        const row = FONT[letter]?.[y] ?? '';
        const above = FONT[letter]?.[y - 1] ?? '';
        for (let x = 0; x < row.length; ) {
          if (row[x] !== '#') {
            x++;
            continue;
          }
          // Joints never sit on top of each other: every second row starts with a short brick.
          let long = 1;
          const most = (x === 0 || row[x - 1] !== '#') && y % 2 ? 1 : 2;
          while (long < most && row[x + long] === '#') long++;
          const studs = Array.from({ length: long }, (_, k) => k).filter((k) => above[x + k] !== '#');
          bricks.push({ x: i * 6 + x, y: l * ROW + y, long, studs, at: 0.1 + n++ * 0.011, lit: 0 });
          x += long;
        }
      });
  });
  return { bricks, columns: Math.max(...lines.map((l) => l.length)) * 6 - 1, rows: lines.length * ROW - 2 };
}

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join();

const BODY = [13, 6, 24];
const VOLT = [150, 44, 255];
const LINE = [201, 152, 255];
const HOT = [255, 246, 255];

/** The name in bricks drawn with hairlines. It is laid row by row when it comes into view, and bricks light up under the pointer. */
export function BlockName() {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let { bricks, columns, rows } = lay(['APURBO BARUA']);
    let two = false;
    let cell = 0;
    let ratio = 1;
    let start = calm ? -99 : 0;
    let last = 0;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    const draw = (now: number) => {
      frame = 0;
      const time = now / 1000;
      const dt = Math.min(0.04, time - last || 0.016);
      last = time;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let busy = false;
      const line = Math.max(1, Math.round(ratio * 1.15));
      const half = (line % 2) / 2;
      const px = (v: number) => Math.round(v) + half;
      for (const b of bricks) {
        const age = start === 0 ? -1 : time - start - b.at;
        if (start !== 0 && age < 1.2) busy = true;
        if (age <= 0) continue;
        const t = Math.min(1, age / 0.5);
        const x = line + b.x * cell;
        const rest = (b.y * HIGH + STUD) * cell + line;
        const near = pointer ? Math.max(0, 1 - Math.hypot(pointer.x - x - (cell * b.long) / 2, pointer.y - rest - cell / 2) / (cell * 4)) : 0;
        b.lit += (near - b.lit) * Math.min(1, dt * 10);
        if (Math.abs(near - b.lit) > 0.01) busy = true;
        // Fresh bricks arrive white-hot and cool down.
        const heat = Math.max(b.lit, 1 - Math.max(0, age - 0.32) / 0.75);
        const y = rest - (1 - t) ** 3 * cell * 2.6;
        const [x0, x1, y0, y1] = [px(x), px(x + b.long * cell), px(y), px(y + HIGH * cell)];
        const shape = new Path2D();
        shape.rect(x0, y0, x1 - x0, y1 - y0);
        for (const k of b.studs) {
          const s0 = px(x + (k + 0.24) * cell);
          const s1 = px(x + (k + 0.76) * cell);
          shape.rect(s0, px(y - STUD * cell), s1 - s0, y0 - px(y - STUD * cell));
        }
        ctx.globalAlpha = Math.min(1, t * 2.5);
        ctx.fillStyle = `rgb(${mix(BODY, VOLT, heat * 0.9)})`;
        ctx.fill(shape);
        // Two wide faint strokes make the glow, a thin bright one the edge.
        const light = `rgb(${mix(LINE, HOT, heat)})`;
        ctx.strokeStyle = `rgb(${VOLT.join()})`;
        for (const [width, alpha] of [[7, 0.09], [3.4, 0.22]]) {
          ctx.globalAlpha = alpha * (1 + heat * 1.6) * t;
          ctx.lineWidth = width * ratio;
          ctx.stroke(shape);
        }
        ctx.globalAlpha = Math.min(1, t * 2.5);
        ctx.strokeStyle = light;
        ctx.lineWidth = line;
        ctx.stroke(shape);
      }
      ctx.globalAlpha = 1;
      if (busy) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const width = canvas.clientWidth;
      ratio = Math.min(2.5, window.devicePixelRatio);
      if (width < 640 !== two) {
        two = !two;
        ({ bricks, columns, rows } = lay(two ? ['APURBO', 'BARUA'] : ['APURBO BARUA']));
      }
      canvas.width = Math.round(width * ratio);
      cell = (canvas.width - Math.max(1, Math.round(ratio * 1.15)) * 2) / columns;
      canvas.height = Math.ceil((rows * HIGH + STUD) * cell + ratio * 5);
      canvas.style.height = `${canvas.height / ratio}px`;
      // Draw in the same frame, so the name never blinks.
      cancelAnimationFrame(frame);
      draw(performance.now());
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer = { x: (e.clientX - box.left) * ratio, y: (e.clientY - box.top) * ratio };
      wake();
    };
    const leave = () => {
      pointer = null;
      wake();
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || start !== 0) return;
        start = performance.now() / 1000;
        wake();
      },
      { threshold: 0.35 },
    );

    resize();
    seen.observe(canvas);
    const watch = new ResizeObserver(resize);
    watch.observe(canvas.parentElement!);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      watch.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [calm]);

  return <canvas ref={ref} role="img" aria-label="Apurbo Barua" className="block w-full" />;
}
