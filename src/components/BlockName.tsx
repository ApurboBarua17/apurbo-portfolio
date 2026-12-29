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

interface Cell {
  x: number;
  y: number;
  /** When it lands, in seconds after the name comes into view. */
  at: number;
  lit: number;
}

const ROW = 9;

function lay(lines: string[]) {
  const cells: Cell[] = [];
  lines.forEach((line, l) => {
    let n = 0;
    // Bottom row first, left to right, the way a wall goes up.
    for (let y = 6; y >= 0; y--)
      [...line].forEach((letter, i) => [...(FONT[letter]?.[y] ?? '')].forEach((c, x) => c === '#' && cells.push({ x: i * 6 + x, y: l * ROW + y, at: 0.1 + n++ * 0.0075, lit: 0 })));
  });
  return { cells, columns: Math.max(...lines.map((l) => l.length)) * 6 - 1, rows: lines.length * ROW - 2 };
}

const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join()})`;

/** The name in bricks. It is laid row by row when it comes into view, and bricks light up under the pointer. */
export function BlockName() {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let { cells, columns, rows } = lay(['APURBO BARUA']);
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
      const h = cell * 0.92;
      const gap = Math.max(ratio * 0.75, cell * 0.035);
      const line = Math.max(ratio, cell * 0.045);
      // Lower bricks first, so each one covers the stud below it.
      for (const c of cells) {
        const t = start === 0 ? 0 : Math.min(1, Math.max(0, (time - start - c.at) / 0.5));
        if (t < 1 && start !== 0) busy = true;
        if (t === 0) continue;
        const x = c.x * cell;
        const rest = c.y * h + cell * 0.3;
        const near = pointer ? Math.max(0, 1 - Math.hypot(pointer.x - x - cell / 2, pointer.y - rest - h / 2) / (cell * 4)) : 0;
        c.lit += (near - c.lit) * Math.min(1, dt * 10);
        if (Math.abs(near - c.lit) > 0.01) busy = true;
        const y = rest - (1 - t) ** 3 * cell * 2.6;
        const w = cell - gap;
        const tall = h - gap;
        ctx.globalAlpha = Math.min(1, t * 2.5);
        // Stud.
        ctx.fillStyle = mix([196, 168, 255], [255, 196, 84], c.lit);
        ctx.fillRect(x + w * 0.22, y - cell * 0.17, w * 0.56, cell * 0.2);
        ctx.fillStyle = mix([255, 255, 255], [255, 240, 205], c.lit);
        ctx.fillRect(x + w * 0.22, y - cell * 0.17, w * 0.56, line);
        // Face, lit from above.
        const face = ctx.createLinearGradient(0, y, 0, y + tall);
        face.addColorStop(0, mix([250, 246, 255], [255, 222, 150], c.lit));
        face.addColorStop(1, mix([205, 182, 255], [255, 176, 44], c.lit));
        ctx.fillStyle = face;
        ctx.fillRect(x, y, w, tall);
        ctx.fillStyle = '#fff';
        ctx.fillRect(x, y, w, line);
        ctx.fillStyle = mix([160, 124, 246], [214, 130, 10], c.lit);
        ctx.fillRect(x, y + tall - line * 1.4, w, line * 1.4);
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
        ({ cells, columns, rows } = lay(two ? ['APURBO', 'BARUA'] : ['APURBO BARUA']));
      }
      cell = (width / columns) * ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round((rows * 0.92 + 0.34) * cell);
      canvas.style.height = `${canvas.height / ratio}px`;
      wake();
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
