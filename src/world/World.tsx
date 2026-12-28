import { useEffect, useRef, useState } from 'react';
import { savedCalm, useCalm } from '../hooks/useCalm';
import { world } from './world';

/** True when there is no graphics card behind WebGL, so every frame is drawn by the processor. */
function drawnByProcessor() {
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|basic render|software/i.test(name);
}

/** The storm and the block world behind every page. Loads after the page itself has painted. */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [calm, setCalm] = useCalm();
  const calmNow = useRef(calm);
  calmNow.current = calm;

  useEffect(() => {
    let engine: { dispose(): void } | null = null;
    let gone = false;
    const load = async () => {
      try {
        const { Engine } = await import('./engine');
        if (gone || !canvas.current) return;
        // On a slow machine the storm pauses itself. The button starts it again.
        const pause = () => savedCalm() === null && setCalm(true, false);
        const weak = savedCalm() === null && drawnByProcessor();
        if (weak) pause();
        const next = new Engine(canvas.current, calmNow.current || weak, pause);
        engine = next;
        world.connect(next);
        if (import.meta.env.DEV) Object.assign(window, { engine: next });
        setReady(true);
      } catch {
        // No WebGL: the painted sky in CSS stays.
      }
    };
    const id = window.setTimeout(load, 60);
    return () => {
      gone = true;
      window.clearTimeout(id);
      world.connect(null);
      engine?.dispose();
    };
    // Loads once. The current setting is read from a ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => world.calm(calm), [calm]);

  // A click on empty sky or land calls down lightning there.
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
    <div className="world" aria-hidden="true">
      <canvas ref={canvas} className={ready ? 'is-ready' : ''} />
      <div className="world-shade" />
    </div>
  );
}
