import type { Project } from '../data/projects';
import { Picture } from './Picture';
import { ProjectLinks } from './ProjectLinks';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="panel card flex h-full flex-col">
      <Picture src={project.image} alt={project.imageAlt} loading="lazy" frame="aspect-[16/10] rounded-lg" className="object-cover object-left-top" />
      <div className="flex flex-1 flex-col px-2 pb-2.5 pt-5">
        <h3 className="subheading">{project.title}</h3>
        <p className="mt-2 text-dim">{project.description}</p>
        <p className="mt-3 text-[0.9375rem]">{project.tech.join(', ')}</p>
        <div className="mt-auto">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}
