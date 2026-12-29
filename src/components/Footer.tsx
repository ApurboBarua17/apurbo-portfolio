import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Github, Linkedin, Mail } from 'lucide-react';
import { nav } from '../data/nav';
import { availability, links } from '../data/profile';
import { BlockName } from './BlockName';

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

/** The end of every page: the finished city, with the way to get in touch in front of it. */
export function Footer() {
  const contacting = useLocation().pathname === '/contact';
  return (
    <footer className="finale relative" data-shot>
      <div className="wrap relative pb-8" data-solid>
        <div className="grid gap-x-10 gap-y-9 pb-10 md:grid-cols-[1fr_auto] md:items-end">
          {!contacting && (
            <div>
              <p className="panel-title">{availability.headline}.</p>
              <p className="mt-2 text-lg text-dim">{availability.detail}</p>
              <Link to="/contact" className="button mt-6">
                Get In Touch
              </Link>
            </div>
          )}
          <div className={contacting ? 'flex flex-wrap items-center justify-between gap-5 md:col-span-2' : 'md:text-right'}>
            <ul className="flex flex-wrap gap-x-6 gap-y-3 md:justify-end">
              {nav.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="font-medium text-dim transition-colors hover:text-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className={`flex gap-2.5 md:justify-end ${contacting ? '' : 'mt-6'}`}>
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
        <div className="mt-7 flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line pt-5 text-[0.9375rem] text-dim">
          <span>© {new Date().getFullYear()} Apurbo Barua</span>
          <span>
            Tucson, Arizona, <TucsonTime />
          </span>
        </div>
      </div>
    </footer>
  );
}
