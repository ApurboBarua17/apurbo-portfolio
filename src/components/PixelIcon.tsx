export function PixelIcon({ rows, size = 21 }: { rows: string[]; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true" className="shrink-0">
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => (c === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === '+' ? '#ffb545' : 'currentColor'} />)),
      )}
    </svg>
  );
}
