/** A solid section. It comes out of the dark, covers the city and goes back into the dark. */
export function Ground({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className="floor" data-solid data-cover data-shot>
      <div className={`wrap relative ${className}`}>{children}</div>
    </section>
  );
}
