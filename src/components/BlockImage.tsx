import { useEffect, useMemo, useRef, useState } from 'react';
import { useCalm } from '../hooks/useCalm';

interface Props extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  columns?: number;
  rows?: number;
  frame?: string;
}

/** An image that starts covered in blocks, which clear away once it is loaded and in view. */
export function BlockImage({ columns = 10, rows = 6, frame = '', className = '', ...img }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [calm] = useCalm();
  const [loaded, setLoaded] = useState(false);
  const [seen, setSeen] = useState(false);
  const [done, setDone] = useState(false);
  const blocks = useMemo(
    () =>
      Array.from({ length: columns * rows }, (_, i) => ({
        delay: (i % columns) * 34 + Math.floor(i / columns) * 26 + Math.random() * 200,
        shade: 13 + Math.random() * 7,
      })),
    [columns, rows],
  );

  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.15 });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  const open = loaded && seen;
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => setDone(true), 1300);
    return () => window.clearTimeout(id);
  }, [open]);

  return (
    <div ref={box} className={`relative overflow-hidden bg-panel ${frame}`}>
      <img
        {...img}
        className={className}
        ref={(el) => {
          if (el?.complete) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
      />
      {!calm && !done && (
        <div aria-hidden="true" className={`blocks ${open ? 'is-open' : ''}`} style={{ gridTemplate: `repeat(${rows}, 1fr) / repeat(${columns}, 1fr)` }}>
          {blocks.map((b, i) => (
            <i key={i} style={{ background: `hsl(262 46% ${b.shade}%)`, transitionDelay: `${b.delay}ms` }} />
          ))}
        </div>
      )}
    </div>
  );
}
