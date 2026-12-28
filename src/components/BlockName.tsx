import { useEffect, useRef } from 'react';
import { useCalm } from '../hooks/useCalm';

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
  lift: number;
  speed: number;
  lit: number;
}

const lay = (lines: string[]) => {
  const cells: Cell[] = [];
  lines.forEach((line, l) =>
    [...line].forEach((letter, i) =>
      FONT[letter]?.forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (c === '#') cells.push({ x: i * 6 + x, y: l * 9 + y, at: (6 - y) * 0.07 + i * 0.05 + Math.random() * 0.16, lift: 0, speed: 0, lit: 0 });
        }),
      ),
    ),
  );
  return { cells, columns: Math.max(...lines.map((l) => l.length)) * 6 - 1, rows: lines.length * 9 - 2 };
};

/** The name in blocks. They stack up when it comes into view, and jump and light up under the pointer. */
export function BlockName() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [calm] = useCalm();

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let { cells, columns, rows } = lay(['APURBO BARUA']);
    let two = false;
    let cell = 0;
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
      const depth = cell * 0.24;
      for (const c of cells) {
        const t = start === 0 ? 0 : Math.min(1, Math.max(0, (time - start - c.at) / 0.42));
        if (t < 1) busy = start !== 0;
        if (t === 0) continue;
        const x = c.x * cell;
        const y = c.y * cell + cell * 1.4;
        const near = pointer && !calm ? Math.max(0, 1 - Math.hypot(pointer.x - x - cell / 2, pointer.y - y - cell / 2) / (cell * 5)) : 0;
        c.speed += ((near * cell * 1.1 - c.lift) * 190 - c.speed * 15) * dt;
        c.lift += c.speed * dt;
        c.lit += (near - c.lit) * Math.min(1, dt * 9);
        if (Math.abs(c.speed) > 0.4 || c.lit > 0.01) busy = true;
        const drop = (1 - t * t) * cell * 9;
        const top = y - drop - c.lift;
        const s = cell - Math.max(1, cell * 0.07);
        const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * c.lit)).join()})`;
        ctx.globalAlpha = Math.min(1, t * 3);
        ctx.fillStyle = mix([148, 120, 214], [255, 222, 158]);
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x + depth, top - depth);
        ctx.lineTo(x + s + depth, top - depth);
        ctx.lineTo(x + s, top);
        ctx.fill();
        ctx.fillStyle = mix([38, 24, 68], [150, 88, 18]);
        ctx.beginPath();
        ctx.moveTo(x + s, top);
        ctx.lineTo(x + s + depth, top - depth);
        ctx.lineTo(x + s + depth, top + s - depth);
        ctx.lineTo(x + s, top + s);
        ctx.fill();
        ctx.fillStyle = mix([92, 66, 150], [255, 181, 69]);
        ctx.fillRect(x, top, s, s);
      }
      ctx.globalAlpha = 1;
      if (busy) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const width = canvas.clientWidth;
      const ratio = Math.min(2, window.devicePixelRatio);
      if (width < 640 !== two) {
        two = !two;
        ({ cells, columns, rows } = lay(two ? ['APURBO', 'BARUA'] : ['APURBO BARUA']));
      }
      cell = (width / (columns + 0.4)) * ratio;
      canvas.width = width * ratio;
      canvas.height = (rows + 1.6) * cell;
      canvas.style.height = `${canvas.height / ratio}px`;
      wake();
    };
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const ratio = canvas.width / box.width;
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
      { threshold: 0.4 },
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
