import { useMemo, useState } from 'react';
import { ArrowUpRight, Github, Search } from 'lucide-react';
import { PageHead } from '../components/PageHead';
import { ProjectGrid } from '../components/ProjectGrid';
import { links } from '../data/profile';
import { categories, featuredProjects, projects } from '../data/projects';

const others = projects.filter((p) => !p.featured);

export function PortfolioPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const all = category === 'All' && !words.length;

  const found = useMemo(
    () =>
      projects.filter((p) => {
        const text = [p.title, p.description, p.category, ...p.tech].join(' ').toLowerCase();
        return (category === 'All' || p.category === category) && words.every((w) => text.includes(w));
      }),
    [category, words.join(' ')],
  );

  const reset = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <>
      <PageHead title="Projects" lead="Four featured projects first, then everything else. Open a featured one for the problem, the work and the result." />

      <section className="wrap veil" data-shot>
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <div className="pills" role="group" aria-label="Category">
            {categories.map((c) => (
              <button key={c} type="button" className="pill !px-3.5" aria-pressed={category === c} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
          <label className="relative block min-w-[13.5rem] flex-1">
            <span className="sr-only">Search projects</span>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" />
            <input type="search" className="field !py-2 pl-11" placeholder="Name or technology" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        <p role="status" className={all ? 'sr-only' : 'mb-6'}>
          {found.length} of {projects.length} projects
          {!all && (
            <button type="button" className="link ml-4" onClick={reset}>
              Show all
            </button>
          )}
        </p>
        {all ? <ProjectGrid projects={featuredProjects} big /> : <ProjectGrid projects={found} />}
        {!found.length && <p className="lead py-16">No project matches that search.</p>}
      </section>

      {/* Stays when it is empty, because the city has a shot for it. */}
      <section className={all ? 'wrap part' : ''} data-shot>
        {all && (
          <>
            <h2 className="heading mb-8">More Projects</h2>
            <ProjectGrid projects={others}>
              {/* Fills the last row of three. */}
              <li className="max-lg:hidden">
                <a href={links.github} target="_blank" rel="noopener noreferrer" className="panel card flex h-full flex-col">
                  <span className="picture grid aspect-[16/10] place-items-center rounded-lg text-glow">
                    <Github size={76} strokeWidth={1} aria-hidden="true" />
                  </span>
                  <span className="flex flex-1 flex-col px-2 pb-2.5 pt-5">
                    <span className="subheading">All my public code</span>
                    <span className="mb-5 mt-2.5 text-dim">Coursework, experiments and the source of this site are on GitHub.</span>
                    <span className="link mt-auto self-start">
                      github.com/ApurboBarua17
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </span>
                  </span>
                </a>
              </li>
            </ProjectGrid>
          </>
        )}
      </section>
    </>
  );
}
