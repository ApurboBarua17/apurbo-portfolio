import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { world } from '../world/world';

interface Props {
  label: string;
  /** What the arrows move between, such as "photo". */
  item: string;
  /** Moves to the next (1) or the previous (-1) one. */
  onStep: (by: number) => void;
  onClose: () => void;
  /** The larger side: a picture and what belongs to it. */
  picture: React.ReactNode;
  children: React.ReactNode;
}

/** A dialog with a picture and the text that belongs to it. The page behind it stands still until it closes. */
export function Modal({ label, item, onStep, onClose, picture, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.showModal();
    body.current?.focus();
    document.documentElement.style.overflow = 'hidden';
    world.rest(true);
    return () => {
      document.documentElement.style.overflow = '';
      world.rest(false);
    };
  }, []);

  const step = (by: number) => {
    ref.current?.scrollTo(0, 0);
    onStep(by);
  };

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      }}
    >
      {/* On phones the buttons stay at the top while the rest scrolls. */}
      <div ref={body} tabIndex={-1} className="grid outline-none md:grid-cols-[1.5fr_1fr] md:grid-rows-[auto_1fr]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-ground p-3 md:static md:col-start-2 md:p-8 md:pb-0">
          <div className="flex gap-2">
            <button type="button" className="icon-button" aria-label={`Previous ${item}`} onClick={() => step(-1)}>
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <button type="button" className="icon-button" aria-label={`Next ${item}`} onClick={() => step(1)}>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
          <button type="button" className="icon-button" aria-label="Close" onClick={() => ref.current?.close()}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="md:col-start-1 md:row-span-2 md:row-start-1">{picture}</div>
        <div className="p-6 md:p-8 md:pt-6">{children}</div>
      </div>
    </dialog>
  );
}
