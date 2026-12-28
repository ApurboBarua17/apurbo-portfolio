import type { WorldPage } from '../world/builds';

export interface NavItem {
  path: string;
  label: string;
  title: string;
  world: WorldPage;
  /** 7 by 7 pixel drawing. # is pale, + is amber. */
  icon: string[];
}

export const nav: NavItem[] = [
  { path: '/', label: 'Home', title: 'Software Engineer and Graduate Researcher', world: 'home', icon: ['...#...', '..###..', '.#####.', '#######', '.##+##.', '.##+##.', '.##+##.'] },
  { path: '/portfolio', label: 'Projects', title: 'Projects', world: 'projects', icon: ['....#..', '...###.', '...#+#.', '##.#+#.', '#+#####', '####+##', '#+##+##'] },
  { path: '/experience', label: 'Experience', title: 'Experience', world: 'experience', icon: ['.....++', '.....#.', '.....##', '...####', '...####', '.######', '#######'] },
  { path: '/skills', label: 'Skills', title: 'Skills', world: 'skills', icon: ['#######', '#+####+', '##+####', '#####+#', '###+###', '+####+#', '#######'] },
  { path: '/journal', label: 'Journal', title: 'Journal', world: 'journal', icon: ['..###..', '.#+#+#.', '#+#+#+#', '.#+#+#.', '..#.#..', '..#.#..', '..###..'] },
  { path: '/resume', label: 'Resume', title: 'Resume', world: 'resume-swe', icon: ['.#####.', '.#++##.', '.#####.', '.#+++#.', '.#####.', '.#+++#.', '.#####.'] },
  { path: '/contact', label: 'Contact', title: 'Contact', world: 'contact', icon: ['+..#..+', '.+.#.+.', '...#...', '..###..', '..#.#..', '.#####.', '.#...#.'] },
];
