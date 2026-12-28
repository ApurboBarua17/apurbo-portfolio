import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CloudLightning, Menu, Pause, X } from 'lucide-react';
import { nav } from '../data/nav';
import { useCalm } from '../hooks/useCalm';
import { PixelIcon } from './PixelIcon';

function StormButton() {
  const [calm, setCalm] = useCalm();
  return (
    <button type="button" className="chip-button" onClick={() => setCalm(!calm)} aria-label={calm ? 'Start storm' : 'Pause storm'}>
      {calm ? <CloudLightning size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      <span className="hidden sm:inline">{calm ? 'Start storm' : 'Pause storm'}</span>
    </button>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const menu = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [tucked, setTucked] = useState(false);

  useEffect(() => menu.current?.close(), [pathname]);
  useEffect(() => {
    let last = window.scrollY;
    // The bottom bar gets out of the way while reading down, and returns on the way up or at the end.
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      const end = y + window.innerHeight > document.documentElement.scrollHeight - 120;
      if (y < 200 || end) setTucked(false);
      else if (Math.abs(y - last) > 6) setTucked(y > last);
      last = y;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header>
      <div className={`topbar ${scrolled ? 'is-scrolled' : ''}`}>
        <Link
          to="/"
          className={`whitespace-nowrap font-display text-lg font-semibold tracking-tight transition-opacity ${pathname === '/' && !scrolled ? 'pointer-events-none opacity-0' : ''}`}
          tabIndex={pathname === '/' && !scrolled ? -1 : undefined}
        >
          Apurbo Barua
        </Link>
        <div className="flex items-center gap-2">
          <StormButton />
          <button type="button" className="chip-button lg:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <Menu size={16} aria-hidden="true" />
            Menu
          </button>
        </div>
      </div>

      <nav className={`hotbar ${tucked ? 'is-tucked' : ''}`} aria-label="Main">
        {nav.map((item) => {
          const active = item.path === pathname;
          return (
            <Link key={item.path} to={item.path} aria-current={active ? 'page' : undefined} className="slot">
              {active && <motion.span layoutId="slot" className="slot-frame" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <PixelIcon rows={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="flex items-center justify-between">
          <span className="font-display text-lg font-semibold tracking-tight">Apurbo Barua</span>
          <button type="button" className="chip-button" onClick={() => menu.current?.close()}>
            <X size={16} aria-hidden="true" />
            Close
          </button>
        </div>
        <nav aria-label="Main" className="mt-8 grid">
          {nav.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              aria-current={item.path === pathname ? 'page' : undefined}
              className="menu-link"
              onClick={() => menu.current?.close()}
            >
              <PixelIcon rows={item.icon} size={28} />
              {item.label}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
