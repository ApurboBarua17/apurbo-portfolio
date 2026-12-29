import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

const ease = [0.16, 1, 0.3, 1] as const;

/** Section heading. Its words rise out of a slot when it comes into view. */
export function Heading({ children, className = '' }: { children: string; className?: string }) {
  return (
    <motion.h2 className={`heading ${className}`} aria-label={children} initial="down" whileInView="up" viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ staggerChildren: 0.07 }}>
      {children.split(' ').map((word, i, words) => (
        <span key={i} aria-hidden="true">
          <span className="slot">
            <motion.span className="inline-block" variants={{ down: { y: '140%' }, up: { y: 0, transition: { duration: 1, ease } } }}>
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && ' '}
        </span>
      ))}
    </motion.h2>
  );
}

/** A hairline that draws itself when it comes into view. */
export function Rule({ wait = 0 }: { wait?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { rootMargin: '0px 0px -8% 0px' });
    if (!seen && ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return <i ref={ref} aria-hidden="true" className={`rule ${seen ? 'is-in' : ''}`} style={{ '--wait': `${wait}s` } as React.CSSProperties} />;
}

/** Fades and lifts its content into place when it comes into view. */
export function Rise({ children, className = '', wait = 0 }: { children: React.ReactNode; className?: string; wait?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -8% 0px' }} transition={{ duration: 0.9, ease, delay: wait }}>
      {children}
    </motion.div>
  );
}

function Word({ children, progress, from, to }: { children: string; progress: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(progress, [from, to], [0.24, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

function LitWords({ children, className }: { children: string; className: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.6'] });
  const words = children.split(' ');
  return (
    <p ref={ref} className={`relative ${className}`}>
      {words.map((word, i) => (
        <Word key={i} progress={scrollYProgress} from={(i / words.length) * 0.86} to={(i / words.length) * 0.86 + 0.14}>
          {word}
        </Word>
      ))}
    </p>
  );
}

/** A paragraph that lights up word by word as the page scrolls. It is simply there for visitors who asked for less motion. */
export function LitText({ children, className = '' }: { children: string; className?: string }) {
  return useReducedMotion() ? <p className={className}>{children}</p> : <LitWords className={className}>{children}</LitWords>;
}
