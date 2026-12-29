import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { nav } from '../data/nav';

const Name = () => (
  <Link to="/" className="whitespace-nowrap pt-[3px] font-display text-xl font-semibold leading-none tracking-tight">
    Apurbo Barua
  </Link>
);

export function Header() {
  const { pathname } = useLocation();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  useEffect(close, [pathname]);

  return (
    <header className="topbar" data-solid>
      <Name />
      <nav className="hidden gap-0.5 lg:flex" aria-label="Main">
        {nav.map((item) => {
          const active = item.path === pathname;
          return (
            <Link key={item.path} to={item.path} aria-current={active ? 'page' : undefined} className="tab">
              {active && <motion.span layoutId="tab" className="tab-frame" transition={{ type: 'spring', stiffness: 380, damping: 36 }} />}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <button type="button" className="tab gap-2 lg:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        <Menu size={20} aria-hidden="true" />
        <span>Menu</span>
      </button>

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="flex h-[60px] items-center justify-between pl-5 pr-2">
          <Name />
          <button type="button" className="tab gap-2" onClick={close}>
            <X size={20} aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>
        <nav aria-label="Main" className="mt-5 grid px-5">
          {nav.map((item) => (
            <Link key={item.path} to={item.path} aria-current={item.path === pathname ? 'page' : undefined} className="menu-link" onClick={close}>
              {item.label}
            </Link>
          ))}
        </nav>
      </dialog>
    </header>
  );
}
