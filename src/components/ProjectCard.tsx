import { ArrowUpRight, Github, Plus } from 'lucide-react';
import type { Project } from '../data/projects';
import { Picture } from './Picture';

/** Where a project can be seen. */
export function ProjectLinks({ project }: { project: Project }) {
  return (
    <>
      {project.liveUrl && (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link relative z-10" aria-label={`Visit website, ${project.title}`}>
          Visit website
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
      {project.githubUrl && (
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="link relative z-10" aria-label={`GitHub, ${project.title}`}>
          <Github size={16} aria-hidden="true" />
          GitHub
        </a>
      )}
    </>
  );
}

interface Props {
  project: Project;
  big?: boolean;
  /** Opens the full story. The whole card is the button then. */
  onOpen?: () => void;
}

export function ProjectCard({ project, big, onOpen }: Props) {
  // On phones the small cards are flat: the text runs around a small picture.
  const [card, frame, text] = big
    ? ['flex flex-col', 'aspect-[16/9]', 'flex px-3 pb-3 pt-5']
    : ['flex flex-col max-sm:block', 'aspect-[16/10] max-sm:float-left max-sm:mb-2 max-sm:mr-4 max-sm:aspect-square max-sm:w-[104px]', 'flex px-2 pb-2.5 pt-5 max-sm:block max-sm:px-1 max-sm:py-1'];
  return (
    <article className={`panel card h-full ${card}`}>
      <Picture src={project.image} alt={project.imageAlt} loading="lazy" frame={`rounded-lg ${frame}`} className={`object-cover ${project.imageCentered ? '' : 'object-left-top'}`} />
      <div className={`flex-1 flex-col ${text}`}>
        <h3 className={big ? 'panel-title' : 'subheading'}>{project.title}</h3>
        <p className={`mt-2.5 text-dim ${big ? 'md:text-lg md:leading-relaxed' : ''}`}>{project.description}</p>
        <p className="mb-5 mt-3 text-[0.9375rem]">{project.tech.join(', ')}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2">
          {onOpen && (
            <button type="button" className="link after:absolute after:inset-0" aria-label={`Details, ${project.title}`} onClick={onOpen}>
              <Plus size={16} aria-hidden="true" />
              Details
            </button>
          )}
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}
