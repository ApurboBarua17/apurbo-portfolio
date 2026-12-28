import { useCalm } from '../hooks/useCalm';

/** Page title. The letters drop in narrow and widen as they land. */
export function Title({ children, className = '' }: { children: string; className?: string }) {
  const [calm] = useCalm();
  let n = 0;
  return (
    <h1 className={`title ${calm ? '' : 'title-drop'} ${className}`} aria-label={children}>
      {children.split(' ').map((word, w) => (
        <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...word].map((letter, i) => (
            <span key={i} className="letter" style={{ animationDelay: `${120 + n++ * 38}ms` }}>
              {letter}
            </span>
          ))}
          {'\u00a0'}
        </span>
      ))}
    </h1>
  );
}
