/** The edge of a section: a long plate with studs and a glowing rim. */
export const Plate = () => <div className="plate" aria-hidden="true" data-cover />;

/** A solid section that slides up over the city. */
export function Ground({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section data-solid>
      <Plate />
      <div className="floor" data-cover>
        <div className={`wrap ${className}`}>{children}</div>
      </div>
    </section>
  );
}
