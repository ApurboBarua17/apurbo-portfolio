import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/** Distance in pixels at which a letter starts to feel the pointer. */
const REACH = 240;

/** Letters grow heavier while the pointer is near them. */
function useFluidWeight(calm: boolean) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const title = ref.current;
    if (!title || calm || !window.matchMedia('(pointer: fine)').matches) return;
    const letters = Array.from(title.querySelectorAll<HTMLElement>('.letter'));
    const light = Number(getComputedStyle(title).fontWeight);
    const weights = letters.map(() => light);
    let pointer = { x: -9999, y: -9999 };
    let frame = 0;
    const draw = () => {
      frame = 0;
      const boxes = letters.map((letter) => letter.getBoundingClientRect());
      let busy = false;
      letters.forEach((letter, i) => {
        const { left, right, top, bottom } = boxes[i];
        const away = Math.hypot(pointer.x - (left + right) / 2, pointer.y - (top + bottom) / 2);
        const goal = light + 430 * Math.max(0, 1 - away / REACH) ** 2;
        weights[i] += (goal - weights[i]) * 0.13;
        if (Math.abs(goal - weights[i]) > 1) busy = true;
        letter.style.fontWeight = weights[i].toFixed(0);
      });
      if (busy) frame = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || window.scrollY > window.innerHeight) return;
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(draw);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
    };
  }, [calm]);
  return ref;
}

/** Page title. The letters rise out of a slot once, and react to the pointer after that. */
export function Title({ children, className = '', stacked = false }: { children: string; className?: string; stacked?: boolean }) {
  const ref = useFluidWeight(!!useReducedMotion());
  let n = 0;
  return (
    <h1 ref={ref} className={`title ${className}`} aria-label={children}>
      {children.split(' ').map((word, w, words) => (
        <span key={w} aria-hidden="true" className={stacked ? 'block' : ''}>
          <span className="slot whitespace-nowrap">
            {[...word].map((letter, i) => (
              <span key={i} className="letter" style={{ animationDelay: `${90 + n++ * 38}ms` }}>
                {letter}
              </span>
            ))}
          </span>
          {!stacked && w < words.length - 1 && ' '}
        </span>
      ))}
    </h1>
  );
}
