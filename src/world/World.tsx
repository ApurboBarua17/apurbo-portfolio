import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useReducedMotion } from 'framer-motion';
import { assetPath } from '../utils/assetPath';
import { SKY, paintings } from './paintings';
import { world } from './world';

/** Opens the canvas for drawing. Answers null when no graphics card is available, so the processor would have to draw every frame. */
function contextOf(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl || new URLSearchParams(window.location.search).get('world') === '3d') return gl;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  if (!/swiftshader|llvmpipe|basic render|software/i.test(name)) return gl;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return null;
}

/** Pictures of the finished city, for machines that cannot draw it live. */
function Stills() {
  const page = useSyncExternalStore(world.listen, () => world.page);
  return (
    <div className="stills">
      <picture key={page}>
        <source media="(min-width: 1024px)" srcSet={assetPath(`world/${page}.webp`)} />
        <img src={assetPath(`world/${page}-tall.webp`)} alt="" />
      </picture>
      <i className="glow" />
    </div>
  );
}

/** The storm and the city behind every page. Its code is downloaded along with the page and starts as soon as that has painted. */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'sky' | 'live' | 'still'>('sky');
  const calm = useReducedMotion();

  useEffect(() => {
    let engine: { dispose(): void } | null = null;
    let gone = false;
    const load = async () => {
      const context = canvas.current && contextOf(canvas.current);
      if (!context) return setMode('still');
      try {
        const { Engine } = await import('./engine');
        if (gone || !canvas.current) return;
        const next = new Engine(canvas.current, context, {
          paintings,
          calm: !!calm,
          tooSlow: () => {
            world.connect(null);
            next.dispose();
            setMode('still');
          },
        });
        engine = next;
        if (import.meta.env.DEV) Object.assign(window, { engine: next });
        await next.start(world.page, world.target);
        if (gone) return;
        world.connect(next);
        setMode('live');
      } catch {
        if (gone) return;
        engine?.dispose();
        setMode('still');
      }
    };
    const id = window.setTimeout(load);
    return () => {
      gone = true;
      window.clearTimeout(id);
      world.connect(null);
      engine?.dispose();
    };
  }, [calm]);

  // The sections marked `data-shot` have one camera shot each, in the same order. The camera rests while a section
  // fills the middle of the window and moves between two of them. The construction follows the page all the way.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const height = window.innerHeight;
      const middle = height / 2;
      const marks = Array.from(document.querySelectorAll('[data-shot]'), (el) => {
        const box = el.getBoundingClientRect();
        const reach = Math.min(box.height, height) / 2;
        return { from: box.top + reach, to: box.bottom - reach };
      });
      const next = marks.findIndex((m) => m.from > middle);
      if (next === 0 || !marks.length) return world.scroll(0, 0);
      const n = (next < 0 ? marks.length : next) - 1;
      const way = (from: number) => (next < 0 ? 0 : Math.min(1, Math.max(0, (middle - from) / Math.max(1, marks[next].from - from))));
      world.scroll(n + way(marks[n].to), n + way(marks[n].from));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    queue();
    const observer = new ResizeObserver(queue);
    observer.observe(document.body);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  // Nothing is drawn while solid sections cover the whole window.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const height = window.innerHeight;
      let covered = 0;
      document.querySelectorAll('[data-cover]').forEach((el) => {
        const box = el.getBoundingClientRect();
        covered += Math.max(0, Math.min(height, box.bottom) - Math.max(0, box.top));
      });
      world.hide(covered >= height - 1);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [mode]);

  // A click on the sky calls down lightning there.
  useEffect(() => {
    const strike = (e: MouseEvent) => {
      if ((e.target as Element).closest('a, button, input, textarea, select, label, dialog, [data-solid]')) return;
      if (window.getSelection()?.toString()) return;
      world.strikeAt(e.clientX, e.clientY);
    };
    window.addEventListener('click', strike);
    return () => window.removeEventListener('click', strike);
  }, []);

  return (
    <div className="world" aria-hidden="true" style={{ backgroundImage: `url(${assetPath(`world/${SKY}.webp`)})` }}>
      {mode === 'still' ? <Stills /> : <canvas ref={canvas} className={mode === 'live' ? 'is-ready' : ''} />}
    </div>
  );
}
