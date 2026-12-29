/** Page title. The letters rise into place once. */
export function Title({ children, className = '' }: { children: string; className?: string }) {
  let n = 0;
  return (
    <h1 className={`title ${className}`} aria-label={children}>
      {children.split(' ').map((word, w) => (
        <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...word].map((letter, i) => (
            <span key={i} className="letter" style={{ animationDelay: `${80 + n++ * 26}ms` }}>
              {letter}
            </span>
          ))}
          {'\u00a0'}
        </span>
      ))}
    </h1>
  );
}
