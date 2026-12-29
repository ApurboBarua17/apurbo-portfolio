import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useScroll } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { nav } from '../data/nav';

/** The name beside a brick made of hairlines. */
const Name = () => (
  <Link to="/" className="flex items-center gap-3 whitespace-nowrap">
    <svg viewBox="0 0 30 24" className="h-[22px] w-[27px] text-[#dcb8ff] drop-shadow-[0_0_6px_rgb(160_53_255)]" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
      <path d="M1 9.5h28v13H1zM5 9.5V4.2h7v5.3M18 9.5V4.2h7v5.3" />
    </svg>
    <span className="pt-px font-display text-[1.0625rem] font-[460] leading-none tracking-tight [font-stretch:122%]">Apurbo Barua</span>
  </Link>
);

export function Header() {
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();
  useEffect(close, [pathname]);

  return (
    <header className="topbar" data-solid>
      <Name />
      <nav className="hidden lg:flex" aria-label="Main">
        {nav.map((item) => {
          const active = item.path === pathname;
          return (
            <Link key={item.path} to={item.path} aria-current={active ? 'page' : undefined} className="tab">
              <span>{item.label}</span>
              {active && <motion.i layoutId="tab" aria-hidden="true" className="tab-line" transition={{ type: 'spring', stiffness: 340, damping: 34 }} />}
            </Link>
          );
        })}
      </nav>
      <button type="button" className="tab gap-2 lg:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        <Menu size={20} aria-hidden="true" />
        <span>Menu</span>
      </button>
      <motion.i aria-hidden="true" className="progress" style={{ scaleX: scrollYProgress }} />

      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="flex h-[60px] items-center justify-between pl-4 pr-2">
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
