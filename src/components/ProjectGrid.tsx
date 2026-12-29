import { useState } from 'react';
import type { Project } from '../data/projects';
import { Modal } from './Modal';
import { Picture } from './Picture';
import { ProjectCard, ProjectLinks } from './ProjectCard';

interface Props {
  projects: Project[];
  /** Two large cards in a row instead of three small ones. */
  big?: boolean;
  /** A last card of another kind. */
  children?: React.ReactNode;
}

/** Projects side by side. Those with a full story open it in a dialog. */
export function ProjectGrid({ projects, big, children }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const stories = projects.filter((p) => p.details);
  const story = open === null ? null : stories[open];

  return (
    <>
      <ul className={`grid gap-5 lg:gap-6 ${big ? 'md:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {projects.map((project) => (
          <li key={project.id} className="fresh">
            <ProjectCard project={project} big={big} onOpen={project.details && (() => setOpen(stories.indexOf(project)))} />
          </li>
        ))}
        {children}
      </ul>
      {story && (
        <Modal
          label={story.title}
          item="project"
          onStep={(by) => setOpen((open! + by + stories.length) % stories.length)}
          onClose={() => setOpen(null)}
          picture={
            <>
              <Picture key={story.id} src={story.image} alt={story.imageAlt} frame="aspect-[16/9]" className={`object-cover ${story.imageCentered ? '' : 'object-left-top'}`} />
              <div className="p-6 pb-0 md:p-8">
                <h2 className="panel-title">{story.title}</h2>
                <p className="mt-3 text-dim">{story.description}</p>
                <p className="mt-3 text-[0.9375rem]">{story.tech.join(', ')}</p>
                <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 empty:hidden">
                  <ProjectLinks project={story} />
                </div>
              </div>
            </>
          }
        >
          <dl className="space-y-4">
            {story.details?.map((d) => (
              <div key={d.label}>
                <dt className="font-semibold">{d.label}</dt>
                <dd className="text-dim">{d.text}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      )}
    </>
  );
}
