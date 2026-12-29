import { useCallback, useRef } from 'react';
import { useScroll } from '../hooks/useScroll';

/** How far down the window the light has come, as a share of its height. */
const FRONT = 0.62;

export interface Stop {
  key: string;
  /** Shown beside the line, or above the card on small screens. */
  when?: React.ReactNode;
  card: React.ReactNode;
}

/** Cards on one line. Light runs down the line as the page scrolls and switches on the brick at each card. */
export function Timeline({ stops }: { stops: Stop[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const read = useCallback(() => {
    const front = window.innerHeight * FRONT;
    const list = Array.from(ref.current!.children) as HTMLElement[];
    // Read everything first, then write, so the browser works out the layout only once.
    const bricks = list.map((stop) => stop.querySelector('.brick')!.getBoundingClientRect());
    list.forEach((stop, i) => {
      const from = bricks[i].top + bricks[i].height / 2;
      const next = bricks[i + 1];
      const way = next ? (front - from) / (next.top + next.height / 2 - from) : Number(front > from);
      stop.style.setProperty('--lit', String(Math.min(1, Math.max(0, way))));
      stop.classList.toggle('is-lit', way > 0);
      stop.classList.toggle('is-now', way > 0 && way < 1);
    });
  }, []);
  useScroll(read);

  return (
    <ol ref={ref} className="timeline">
      {stops.map((stop) => (
        <li key={stop.key} className="stop" data-shot>
          <div className="when">{stop.when}</div>
          <svg viewBox="0 0 30 24" className="brick" aria-hidden="true">
            <path d="M1 8.5h28v14H1zM5 8.5V3.2h7v5.3M18 8.5V3.2h7v5.3" />
          </svg>
          {stop.card}
        </li>
      ))}
    </ol>
  );
}
