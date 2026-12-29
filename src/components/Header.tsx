import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { nav } from '../data/nav';
import { useScroll } from '../hooks/useScroll';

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
  const menu = useRef<HTMLDialogElement>(null);
  const progress = useRef<HTMLElement>(null);
  const line = useRef<HTMLElement>(null);
  const close = () => menu.current?.close();
  useEffect(close, [pathname]);

  const read = useCallback(() => {
    const rest = document.documentElement.scrollHeight - window.innerHeight;
    progress.current!.style.transform = `scaleX(${rest > 0 ? Math.min(1, window.scrollY / rest) : 0})`;
  }, []);
  useScroll(read);

  // One line for all tabs: it slides over when the page changes.
  useLayoutEffect(() => {
    const place = () => {
      const tab = line.current!.parentElement!.querySelector<HTMLElement>('[aria-current] span');
      if (!tab) return;
      line.current!.style.left = `${tab.offsetLeft}px`;
      line.current!.style.width = `${tab.offsetWidth}px`;
    };
    place();
    document.fonts.ready.then(place);
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [pathname]);

  return (
    <header className="topbar" data-solid>
      <Name />
      <nav className="relative hidden lg:flex" aria-label="Main">
        {nav.map((item) => (
          <Link key={item.path} to={item.path} aria-current={item.path === pathname ? 'page' : undefined} className="tab">
            <span>{item.label}</span>
          </Link>
        ))}
        <i ref={line} aria-hidden="true" className="tab-line" />
      </nav>
      <button type="button" className="tab gap-2 lg:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        <Menu size={20} aria-hidden="true" />
        <span>Menu</span>
      </button>
      <i ref={progress} aria-hidden="true" className="progress" />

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
