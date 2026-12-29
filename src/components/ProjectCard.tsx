import type { Project } from '../data/projects';
import { Picture } from './Picture';
import { ProjectLinks } from './ProjectLinks';

export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  return (
    <article className="card flex h-full flex-col">
      <Picture src={project.image} alt={project.imageAlt} loading="lazy" frame="aspect-[16/10] rounded-xl" className="object-cover object-top" />
      <div className={`flex flex-1 flex-col ${large ? 'px-3 pb-4 pt-6 md:px-4' : 'px-2 pb-3 pt-5'}`}>
        <h3 className={large ? 'subheading' : 'font-display text-xl font-semibold leading-tight tracking-tight'}>{project.title}</h3>
        <p className="mt-2 text-dim">{project.description}</p>
        <p className="mt-3 text-[0.9375rem] font-medium">{project.tech.join(', ')}</p>
        <div className="mt-auto">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}
