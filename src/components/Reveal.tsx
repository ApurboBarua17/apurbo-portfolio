import { useCallback, useEffect, useRef, useState } from 'react';
import { useScroll } from '../hooks/useScroll';

/** Section heading. Its words rise out of a slot the first time it comes into view. */
export function Heading({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true));
    if (!seen && ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return (
    <h2 ref={ref} className={`heading ${className}`} aria-label={children}>
      {children.split(' ').map((word, i, words) => (
        <span key={i} aria-hidden="true">
          <span className="slot">
            <span className={seen ? 'word' : 'invisible'} style={{ animationDelay: `${i * 45}ms` }}>
              {word}
            </span>
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </h2>
  );
}

/** A paragraph that lights up word by word as the page scrolls. It is simply there for visitors who asked for less motion. */
export function LitText({ children, className = '' }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  // From the moment its first line comes in until its last line is well inside the window.
  const read = useCallback(() => {
    const { top, height } = ref.current!.getBoundingClientRect();
    const screen = window.innerHeight;
    ref.current!.style.setProperty('--read', ((screen * 0.88 - top) / (height + screen * 0.22)).toFixed(3));
  }, []);
  useScroll(read);
  return (
    <p ref={ref} className={`lit ${className}`}>
      {children.split(' ').map((word, i, words) => (
        <span key={i} style={{ '--at': ((i / words.length) * 0.86).toFixed(3) } as React.CSSProperties}>
          {word}{' '}
        </span>
      ))}
    </p>
  );
}
