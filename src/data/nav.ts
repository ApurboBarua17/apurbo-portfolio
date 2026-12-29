import type { WorldPage } from '../world/places';

export interface NavItem {
  path: string;
  label: string;
  title: string;
  /** The part of the city behind the page. */
  world: WorldPage;
}

export const nav: NavItem[] = [
  { path: '/', label: 'Home', title: 'Software Engineer and Graduate Researcher', world: 'home' },
  { path: '/portfolio', label: 'Projects', title: 'Projects', world: 'projects' },
  { path: '/experience', label: 'Experience', title: 'Experience', world: 'experience' },
  { path: '/skills', label: 'Skills', title: 'Skills', world: 'skills' },
  { path: '/journal', label: 'Journal', title: 'Journal', world: 'journal' },
  { path: '/resume', label: 'Resume', title: 'Resume', world: 'resume' },
  { path: '/contact', label: 'Contact', title: 'Contact', world: 'contact' },
];
