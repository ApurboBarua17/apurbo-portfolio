import { useEffect } from 'react';

/** Tells every panel where the pointer is, so the part of its edge that is nearby lights up. */
export function useCurrent() {
  useEffect(() => {
    let frame = 0;
    let x = -999;
    let y = -999;
    const paint = () => {
      frame = 0;
      const near = Array.from(document.querySelectorAll<HTMLElement>('.panel'), (el) => ({ el, box: el.getBoundingClientRect() })).filter(
        ({ box }) => box.bottom > -240 && box.top < window.innerHeight + 240,
      );
      near.forEach(({ el, box }) => {
        el.style.setProperty('--x', `${Math.round(x - box.left)}px`);
        el.style.setProperty('--y', `${Math.round(y - box.top)}px`);
      });
    };
    const queue = () => {
      if (!frame && x > -999) frame = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      queue();
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', queue);
    };
  }, []);
}
