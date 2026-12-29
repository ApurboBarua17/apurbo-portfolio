import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin, Mail } from 'lucide-react';
import { nav } from '../data/nav';
import { availability, links } from '../data/profile';
import { BlockName } from './BlockName';
import { Rule } from './Reveal';

const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit' });

function TucsonTime() {
  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setTime(clock.format(new Date())), 5000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
}

const social = [
  { Icon: Linkedin, href: links.linkedin, label: 'LinkedIn' },
  { Icon: Github, href: links.github, label: 'GitHub' },
  { Icon: Mail, href: `mailto:${links.email}`, label: 'Email' },
];

/** The last shot: the finished city, with the way to get in touch below it. */
export function Footer() {
  return (
    <footer className="finale relative flex min-h-svh flex-col justify-end pt-[58svh] md:pt-[44svh]" data-shot>
      <div className="wrap relative pb-9" data-solid>
        <div className="grid gap-10 pb-12 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="panel-title">{availability.headline}.</p>
            <p className="mt-2 text-lg text-dim">{availability.detail}</p>
            <Link to="/contact" className="button mt-7">
              Get In Touch
            </Link>
          </div>
          <div className="md:text-right">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 md:justify-end">
              {nav.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="font-medium text-dim transition-colors hover:text-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-6 flex gap-2.5 md:justify-end">
              {social.map(({ Icon, href, label }) => (
                <li key={label}>
                  <a href={href} aria-label={label} className="icon-button" {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                    <Icon size={18} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <BlockName />
        <div className="mt-8">
          <Rule />
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-2 text-[0.9375rem] text-dim">
          <span>© {new Date().getFullYear()} Apurbo Barua</span>
          <span>
            Tucson, Arizona, <TucsonTime />
          </span>
        </div>
      </div>
    </footer>
  );
}
