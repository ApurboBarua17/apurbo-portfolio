import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { featuredProjects, type Project } from '../data/projects';
import { Picture } from './Picture';
import { ProjectLinks } from './ProjectLinks';

function Sheet({ project, index, count, progress }: { project: Project; index: number; count: number; progress: MotionValue<number> }) {
  const calm = useReducedMotion();
  // Each sheet steps back a little when the next ones slide over it.
  const scale = useTransform(progress, [index / count, 1], [1, 1 - (count - 1 - index) * 0.03]);
  return (
    <li className="sticky" style={{ top: `calc(max(92px, 50svh - 236px) + ${index * 14}px)` }}>
      <motion.article className="panel sheet grid origin-top gap-6 lg:grid-cols-[1fr_1.5fr] lg:gap-12" style={calm ? undefined : { scale }} data-solid>
        <div className="flex flex-col justify-center max-lg:order-2">
          <h3 className="panel-title">{project.title}</h3>
          <p className="mt-4 text-dim md:text-lg">{project.description}</p>
          <p className="mt-4 text-[0.9375rem]">{project.tech.join(', ')}</p>
          <ProjectLinks project={project} />
        </div>
        <Picture src={project.image} alt={project.imageAlt} loading="lazy" frame="aspect-[16/10] rounded-lg" className="object-cover object-left-top" />
      </motion.article>
    </li>
  );
}

/** Featured projects as sheets that stack up while you scroll. */
export function ProjectStack() {
  const ref = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <ul ref={ref} className="relative grid gap-[12svh]">
      {featuredProjects.map((project, i) => (
        <Sheet key={project.id} project={project} index={i} count={featuredProjects.length} progress={scrollYProgress} />
      ))}
    </ul>
  );
}
