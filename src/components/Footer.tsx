import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Github, Linkedin, Mail } from 'lucide-react';
import { nav } from '../data/nav';
import { availability, links } from '../data/profile';
import { BlockName } from './BlockName';
import { Plate } from './Ground';

const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Phoenix', hour: 'numeric', minute: '2-digit' });

function TucsonTime() {
  const [time, setTime] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const id = window.setInterval(() => setTime(clock.format(new Date())), 5000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time}</span>;
}

export function Footer() {
  const { pathname } = useLocation();
  // On these pages the footer meets the city itself, so it brings its own edge.
  const alone = pathname === '/contact' || pathname === '/resume';
  return (
    <footer className="relative" data-solid>
      {alone && <Plate />}
      <div className={alone ? 'floor' : 'bg-ground'} data-cover>
        <div className={`wrap pb-10 ${alone ? 'pt-16' : ''}`}>
          <div className={`grid gap-10 md:grid-cols-[1fr_auto] md:items-end ${alone ? '' : 'border-t border-line pt-14'}`}>
            <div>
              <p className="subheading">{availability.headline}.</p>
              <p className="mt-1.5 text-dim">{availability.detail}</p>
              <Link to="/contact" className="button mt-6">
                Get In Touch
              </Link>
            </div>
            <div className="md:text-right">
              <ul className="flex flex-wrap gap-x-6 gap-y-3 md:justify-end">
                {nav.map((item) => (
                  <li key={item.path}>
                    <Link to={item.path} className="link">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex gap-2 md:justify-end">
                {[
                  { Icon: Linkedin, href: links.linkedin, label: 'LinkedIn' },
                  { Icon: Github, href: links.github, label: 'GitHub' },
                  { Icon: Mail, href: `mailto:${links.email}`, label: 'Email' },
                ].map(({ Icon, href, label }) => (
                  <li key={label}>
                    <a href={href} aria-label={label} className="icon-button" {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
                      <Icon size={18} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-14">
            <BlockName />
          </div>
          <div className="mt-6 flex flex-wrap justify-between gap-x-8 gap-y-2 text-[0.9375rem] text-dim">
            <span>© {new Date().getFullYear()} Apurbo Barua</span>
            <span>
              Tucson, Arizona, <TucsonTime />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
