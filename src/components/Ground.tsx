const steps = [3, 3, 4, 4, 2, 2, 2, 1, 0, 0, 1, 2, 2, 3, 3, 3, 2, 1, 1, 0, 0, 0, 1, 1, 3, 4, 4, 3, 2, 2, 1, 1, 0, 0, 1, 1, 2, 3, 3, 2];

/** A solid section. Its top edge is cut in blocks where it meets the world. */
export function Ground({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className="relative" data-solid>
      <div className="overflow-hidden">
        <svg viewBox="0 0 40 4" className="block h-auto w-full min-w-[640px]" shapeRendering="crispEdges" aria-hidden="true">
          <path fill="#07040f" d={`M0 4${steps.map((s, x) => `L${x} ${4 - s}H${x + 1}`).join('')}V4Z`} />
        </svg>
      </div>
      <div className="-mt-px bg-night" data-cover>
        <div className={`wrap ${className}`}>{children}</div>
      </div>
    </section>
  );
}
