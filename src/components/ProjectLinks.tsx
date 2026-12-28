import { ArrowUpRight, Github } from 'lucide-react';
import type { Project } from '../data/projects';

export function ProjectLinks({ project }: { project: Project }) {
  if (!project.githubUrl && !project.liveUrl) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
      {project.liveUrl && (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="link" aria-label={`Visit website, ${project.title}`}>
          Visit website
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
      {project.githubUrl && (
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="link" aria-label={`GitHub, ${project.title}`}>
          <Github size={16} aria-hidden="true" />
          GitHub
        </a>
      )}
    </div>
  );
}
