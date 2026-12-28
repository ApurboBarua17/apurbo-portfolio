import { useEffect, useRef, useState } from 'react';

/** Reports which [data-step] child is crossing the middle of the screen, or null. */
export function useSteps<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    const inside = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const n = Number((e.target as HTMLElement).dataset.step);
          if (e.isIntersecting) inside.add(n);
          else inside.delete(n);
        });
        setStep(inside.size ? Math.min(...inside) : null);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    ref.current?.querySelectorAll('[data-step]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return [ref, step] as const;
}
