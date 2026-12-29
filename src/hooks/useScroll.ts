import { useLayoutEffect } from 'react';

/**
 * Calls `read` right away, and then once for every frame in which the page scrolls or changes its size. Keep `read` stable.
 * A layout effect stops together with the page it belongs to, so `read` never finds its elements gone.
 */
export function useScroll(read: () => void) {
  useLayoutEffect(() => {
    let frame = 0;
    const queue = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          read();
        });
    };
    read();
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
  }, [read]);
}
