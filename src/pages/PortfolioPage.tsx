import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Ground } from '../components/Ground';
import { Picture } from '../components/Picture';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectLinks } from '../components/ProjectLinks';
import { Title } from '../components/Title';
import { categories, featuredProjects, projects } from '../data/projects';
import { useSteps } from '../hooks/useSteps';
import { world } from '../world/world';

function AllProjects() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return projects.filter((p) => {
      const text = [p.title, p.description, p.category, ...p.tech].join(' ').toLowerCase();
      return (category === 'All' || p.category === category) && words.every((w) => text.includes(w));
    });
  }, [query, category]);

  const reset = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <>
      <h2 className="heading">All projects</h2>
      <div className="mt-8 flex flex-col gap-5">
        <label className="relative block max-w-xl">
          <span className="sr-only">Search projects</span>
          <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-dim" />
          <input type="search" className="field pl-11" placeholder="Search by name or technology" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Category">
          {categories.map((c) => (
            <button key={c} type="button" className="pill" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
        <p role="status">
          {shown.length} of {projects.length} projects
          {shown.length < projects.length && (
            <button type="button" className="link ml-4" onClick={reset}>
              Show all
            </button>
          )}
        </p>
      </div>

      <ul className="mt-10 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project) => (
            <motion.li
              key={project.id}
              layout="position"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProjectCard project={project} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!shown.length && <p className="lead py-16">No project matches that search.</p>}
    </>
  );
}

export function PortfolioPage() {
  const [ref, step] = useSteps<HTMLDivElement>();
  useEffect(() => world.focus(step, true), [step]);

  return (
    <>
      <section className="wrap flex min-h-svh flex-col pb-[46svh] pt-32 lg:justify-center lg:pb-24">
        <div className="veil">
          <Title>Projects</Title>
          <p className="lead mt-6 max-w-md">Four featured projects first, each with its own tower. Below them, search all {projects.length}.</p>
        </div>
      </section>

      <div ref={ref} className="wrap">
        {featuredProjects.map((project, i) => (
          <article key={project.id} data-step={i} className="flex min-h-svh items-center pb-[60svh] lg:pb-24">
            <div className="panel w-full lg:max-w-[560px]" data-solid>
              <Picture src={project.image} alt={project.imageAlt} loading="lazy" frame="aspect-[16/8] rounded-xl" className="object-cover object-top" />
              <h2 className="mt-6 font-display text-3xl font-semibold leading-[1.08] tracking-tight">{project.title}</h2>
              <dl className="mt-5 space-y-4">
                {project.details?.map((d) => (
                  <div key={d.label}>
                    <dt className="font-semibold">{d.label}</dt>
                    <dd className="text-dim">{d.text}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-[0.9375rem] font-medium">{project.tech.join(', ')}</p>
              <ProjectLinks project={project} />
            </div>
          </article>
        ))}
      </div>

      <Ground className="pb-24 pt-16 md:pb-32 md:pt-20">
        <AllProjects />
      </Ground>
    </>
  );
}
